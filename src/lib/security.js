/**
 * Security utilities: HTML sanitization (XSS prevention), safe error mapping,
 * and client-side rate-limit helpers.
 */

const ALLOWED_TAGS = new Set([
  'B',
  'STRONG',
  'I',
  'EM',
  'U',
  'BR',
  'P',
  'DIV',
  'SPAN',
  'UL',
  'OL',
  'LI',
  'FONT',
  'IMG',
]);

const ALLOWED_ATTRS = new Set(['face', 'size', 'style', 'src', 'alt']);

/**
 * Sanitizes rich-text HTML before rendering with dangerouslySetInnerHTML.
 * Strips scripts, iframes, event handlers (on*), and javascript: URLs.
 */
export function sanitizeHtml(dirtyHtml) {
  if (!dirtyHtml || typeof dirtyHtml !== 'string') return '';

  if (typeof window === 'undefined' || typeof DOMParser === 'undefined') {
    return dirtyHtml.replace(/<[^>]+>/g, '');
  }

  const doc = new DOMParser().parseFromString(dirtyHtml, 'text/html');

  const cleanNode = (node) => {
    const children = Array.from(node.childNodes);
    for (const child of children) {
      if (child.nodeType === Node.ELEMENT_NODE) {
        const tag = child.tagName.toUpperCase();
        if (!ALLOWED_TAGS.has(tag)) {
          if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'IFRAME' || tag === 'OBJECT' || tag === 'EMBED') {
            child.remove();
            continue;
          }
          // Unwrap disallowed non-executable tags while keeping safe text
          cleanNode(child);
          while (child.firstChild) {
            node.insertBefore(child.firstChild, child);
          }
          child.remove();
          continue;
        }

        // Remove unsafe attributes
        for (const attr of Array.from(child.attributes)) {
          const name = attr.name.toLowerCase();
          const val = String(attr.value || '').toLowerCase();
          if (
            !ALLOWED_ATTRS.has(name) ||
            name.startsWith('on') ||
            val.includes('javascript:') ||
            val.includes('expression(') ||
            val.includes('url(')
          ) {
            child.removeAttribute(attr.name);
          }
        }

        cleanNode(child);
      }
    }
  };

  cleanNode(doc.body);
  return doc.body.innerHTML;
}

/**
 * Prevents leaking internal database table/column/constraint details to end users.
 */
export function toSafeErrorMessage(rawMessage, fallback = 'An error occurred. Please try again.') {
  if (!rawMessage) return fallback;
  const lower = String(rawMessage).toLowerCase();

  if (lower.includes('invalid login credentials')) {
    return 'Invalid email or password.';
  }
  if (lower.includes('rate limit') || lower.includes('too many requests')) {
    return 'Too many attempts. Please wait a moment and try again.';
  }
  if (lower.includes('duplicate key') || lower.includes('already exists')) {
    return 'A record with this value already exists.';
  }
  if (lower.includes('permission denied') || lower.includes('row-level security')) {
    return 'You do not have permission to perform this action.';
  }
  if (lower.includes('network') || lower.includes('fetch')) {
    return 'Network error. Please check your connection and try again.';
  }

  return fallback;
}
