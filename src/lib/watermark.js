/**
 * Client-side HTML5 Canvas Watermark Engine
 * Preserves original product image dimensions and aspect ratio.
 */

const SETTINGS_KEY = 'cebu_plumbing_watermark_v1';

export const DEFAULT_WATERMARK_SETTINGS = {
  enabled: true,
  logoUrl: '/watermark-logo.webp',
  position: 'bottom-right', // 'top-left' | 'top-right' | 'center' | 'bottom-left' | 'bottom-right'
  sizePercent: 28, // 10 - 50 (% of product image width)
  opacity: 0.78, // 0.1 - 1.0
};

export function getWatermarkSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_WATERMARK_SETTINGS;
    return { ...DEFAULT_WATERMARK_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_WATERMARK_SETTINGS;
  }
}

export function saveWatermarkSettings(next) {
  const merged = { ...DEFAULT_WATERMARK_SETTINGS, ...next };
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(merged));
  } catch {
    // Ignore storage quota errors
  }
  return merged;
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
    img.src = src;
  });
}

/**
 * Draws a product image + watermark logo onto a canvas and returns a PNG/JPEG Blob.
 * @param {File|string} source - File object or image URL
 * @param {object} settings - { logoUrl, position, sizePercent, opacity }
 * @returns {Promise<Blob>}
 */
export async function applyWatermarkToImage(source, settings = getWatermarkSettings()) {
  let objectUrl = null;
  try {
    const productSrc =
      source instanceof File || source instanceof Blob
        ? (objectUrl = URL.createObjectURL(source))
        : source;

    const [productImg, logoImg] = await Promise.all([
      loadImage(productSrc),
      loadImage(settings.logoUrl || DEFAULT_WATERMARK_SETTINGS.logoUrl),
    ]);

    const width = productImg.naturalWidth || productImg.width;
    const height = productImg.naturalHeight || productImg.height;

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    // Draw original product image at full resolution
    ctx.drawImage(productImg, 0, 0, width, height);

    // Compute watermark dimensions preserving logo aspect ratio
    const targetW = Math.max(40, Math.round((width * (settings.sizePercent || 28)) / 100));
    const logoRatio = (logoImg.naturalHeight || logoImg.height) / (logoImg.naturalWidth || logoImg.width || 1);
    const targetH = Math.round(targetW * logoRatio);

    const pad = Math.round(Math.min(width, height) * 0.06);
    let x = width - targetW - pad;
    let y = height - targetH - pad;

    switch (settings.position) {
      case 'top-left':
        x = pad;
        y = pad;
        break;
      case 'top-right':
        x = width - targetW - pad;
        y = pad;
        break;
      case 'bottom-left':
        x = pad;
        y = height - targetH - pad;
        break;
      case 'center':
        x = Math.round((width - targetW) / 2);
        y = Math.round((height - targetH) / 2);
        break;
      case 'bottom-right':
      default:
        x = width - targetW - pad;
        y = height - targetH - pad;
        break;
    }

    ctx.save();
    ctx.globalAlpha = Math.min(1, Math.max(0.1, Number(settings.opacity) || 0.78));
    ctx.drawImage(logoImg, x, y, targetW, targetH);
    ctx.restore();

    const blob = await new Promise((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('Canvas export failed'))),
        'image/jpeg',
        0.92
      );
    });

    return blob;
  } finally {
    if (objectUrl) URL.revokeObjectURL(objectUrl);
  }
}
