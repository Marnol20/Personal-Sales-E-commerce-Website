import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { CATEGORIES, PRODUCTS } from '../data/catalog';
import { SALES_REP } from '../data/salesRep';

/**
 * Fetches categories dynamically from Supabase (`categories` table).
 * Falls back to local placeholder categories if Supabase is not configured or empty.
 */
export async function getCategories() {
  if (!isSupabaseConfigured || !supabase) {
    return CATEGORIES;
  }

  try {
    const { data, error } = await supabase
      .from('categories')
      .select('id, name, image_url, description')
      .order('name', { ascending: true });

    if (error || !data || data.length === 0) {
      return CATEGORIES;
    }

    return data.map((row) => ({
      id: row.id,
      name: row.name,
      image: row.image_url || '',
      description: row.description || '',
    }));
  } catch {
    return CATEGORIES;
  }
}

/**
 * Fetches products dynamically from Supabase (`products` table joined with `categories`).
 * Falls back to local placeholder products if Supabase is not configured or empty.
 */
export async function getProducts() {
  if (!isSupabaseConfigured || !supabase) {
    return PRODUCTS;
  }

  try {
    const { data, error } = await supabase
      .from('products')
      .select(
        'id, name, description, price, image_url, category_id, availability, featured, specifications, created_at, categories(name)'
      )
      .order('created_at', { ascending: false });

    if (error || !data) {
      return [];
    }

    return data.map((row) => ({
      id: row.id,
      name: row.name,
      categoryId: row.category_id,
      categoryName: row.categories?.name || 'General Supplies',
      price: row.price,
      featured: Boolean(row.featured),
      availability: row.availability || 'Inquire for availability',
      shortDescription: row.description || '',
      description: row.description || '',
      image: row.image_url || '',
      gallery: Array.from(
        new Set([
          ...(row.image_url ? [row.image_url] : []),
          ...(Array.isArray(row.specifications)
            ? row.specifications
                .filter((s) => s?.label === 'GalleryImage' && s?.value)
                .map((s) => s.value)
            : []),
        ])
      ),
      models: Array.isArray(row.specifications)
        ? row.specifications
            .filter((s) => s?.label === 'Model' && s?.value)
            .map((s) => s.value)
        : [],
      sizes: Array.isArray(row.specifications)
        ? row.specifications
            .filter((s) => s?.label === 'Size' && s?.value)
            .map((s) => s.value)
        : [],
      microns: Array.isArray(row.specifications)
        ? row.specifications
            .filter((s) => s?.label === 'Micron' && s?.value)
            .map((s) => s.value)
        : [],
      colors: Array.isArray(row.specifications)
        ? row.specifications
            .filter((s) => s?.label === 'Color' && s?.value)
            .map((s) => s.value)
        : [],
      capacities: Array.isArray(row.specifications)
        ? row.specifications
            .filter((s) => s?.label === 'Capacity' && s?.value)
            .map((s) => s.value)
        : [],
      types: Array.isArray(row.specifications)
        ? row.specifications
            .filter((s) => s?.label === 'Type' && s?.value)
            .map((s) => s.value)
        : [],
      mountings: Array.isArray(row.specifications)
        ? row.specifications
            .filter((s) => s?.label === 'Mounting' && s?.value)
            .map((s) => s.value)
        : [],
      specifications: Array.isArray(row.specifications)
        ? row.specifications.filter(
            (s) =>
              s?.label !== 'Model' &&
              s?.label !== 'Size' &&
              s?.label !== 'Micron' &&
              s?.label !== 'Color' &&
              s?.label !== 'Capacity' &&
              s?.label !== 'Type' &&
              s?.label !== 'Mounting' &&
              s?.label !== 'GalleryImage' &&
              s?.label !== '_OriginalPrice' &&
              s?.label !== '_MarkupApplied' &&
              s?.label !== '_OriginalImage'
          )
        : [],
      createdAt: row.created_at,
    }));
  } catch {
    return PRODUCTS;
  }
}

/**
 * Fetches a single product by ID from Supabase or local fallback.
 */
export async function getProductById(productId) {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('products')
        .select(
          'id, name, description, price, image_url, category_id, availability, featured, specifications, created_at, categories(name)'
        )
        .eq('id', productId)
        .maybeSingle();

      if (!error && data) {
        return {
          id: data.id,
          name: data.name,
          categoryId: data.category_id,
          categoryName: data.categories?.name || 'General Supplies',
          price: data.price,
          featured: Boolean(data.featured),
          availability: data.availability || 'Inquire for availability',
          shortDescription: data.description || '',
          description: data.description || '',
          image: data.image_url || '',
          gallery: Array.from(
            new Set([
              ...(data.image_url ? [data.image_url] : []),
              ...(Array.isArray(data.specifications)
                ? data.specifications
                    .filter((s) => s?.label === 'GalleryImage' && s?.value)
                    .map((s) => s.value)
                : []),
            ])
          ),
          models: Array.isArray(data.specifications)
            ? data.specifications
                .filter((s) => s?.label === 'Model' && s?.value)
                .map((s) => s.value)
            : [],
          sizes: Array.isArray(data.specifications)
            ? data.specifications
                .filter((s) => s?.label === 'Size' && s?.value)
                .map((s) => s.value)
            : [],
          microns: Array.isArray(data.specifications)
            ? data.specifications
                .filter((s) => s?.label === 'Micron' && s?.value)
                .map((s) => s.value)
            : [],
          colors: Array.isArray(data.specifications)
            ? data.specifications
                .filter((s) => s?.label === 'Color' && s?.value)
                .map((s) => s.value)
            : [],
          capacities: Array.isArray(data.specifications)
            ? data.specifications
                .filter((s) => s?.label === 'Capacity' && s?.value)
                .map((s) => s.value)
            : [],
          types: Array.isArray(data.specifications)
            ? data.specifications
                .filter((s) => s?.label === 'Type' && s?.value)
                .map((s) => s.value)
            : [],
          mountings: Array.isArray(data.specifications)
            ? data.specifications
                .filter((s) => s?.label === 'Mounting' && s?.value)
                .map((s) => s.value)
            : [],
          specifications: Array.isArray(data.specifications)
            ? data.specifications.filter(
                (s) =>
                  s?.label !== 'Model' &&
                  s?.label !== 'Size' &&
                  s?.label !== 'Micron' &&
                  s?.label !== 'Color' &&
                  s?.label !== 'Capacity' &&
                  s?.label !== 'Type' &&
                  s?.label !== 'Mounting' &&
                  s?.label !== 'GalleryImage' &&
                  s?.label !== '_OriginalPrice' &&
                  s?.label !== '_MarkupApplied' &&
                  s?.label !== '_OriginalImage'
              )
            : [],
          createdAt: data.created_at,
        };
      }
    } catch {
      // Fallback below
    }
  }

  const products = await getProducts();
  return products.find((item) => item.id === productId) || null;
}

/**
 * Fetches the salesperson profile from Supabase (`salesperson` table).
 * Falls back to local placeholder SALES_REP config if unset or empty.
 */
export async function getSalesperson() {
  if (!isSupabaseConfigured || !supabase) {
    return SALES_REP;
  }

  try {
    const { data, error } = await supabase
      .from('salesperson')
      .select(
        'id, full_name, position, phone, email, facebook_url, messenger_url, profile_image'
      )
      .limit(1)
      .maybeSingle();

    if (error || !data) {
      return SALES_REP;
    }

    const phone = data.phone || SALES_REP.phoneDisplay;
    const email = data.email || SALES_REP.email;
    const facebookUrl = data.facebook_url || SALES_REP.facebookUrl;
    const messengerUrl = data.messenger_url || SALES_REP.messengerUrl;

    return {
      ...SALES_REP,
      id: data.id,
      name: data.full_name || SALES_REP.name,
      position: data.position || SALES_REP.position,
      phoneDisplay: phone,
      phoneHref: `tel:${phone.replace(/[^+\d]/g, '')}`,
      email,
      emailHref: `mailto:${email}`,
      facebookUrl,
      facebookLabel: facebookUrl.replace(/^https?:\/\//, ''),
      messengerUrl,
      messengerLabel: messengerUrl.replace(/^https?:\/\//, ''),
      profileImage: data.profile_image || null,
    };
  } catch {
    return SALES_REP;
  }
}

/**
 * Submits a customer inquiry to Supabase (`inquiries` table) if configured.
 */
export async function submitInquiry(inquiry) {
  if (!isSupabaseConfigured || !supabase) {
    return { savedToDatabase: false };
  }

  try {
    const { error } = await supabase.from('inquiries').insert([
      {
        product_id: inquiry.productId || null,
        product_name: inquiry.productName || null,
        customer_name: inquiry.customerName,
        customer_contact: inquiry.customerContact,
        message: inquiry.message,
      },
    ]);

    if (error) {
      return { savedToDatabase: false, error: error.message };
    }
    return { savedToDatabase: true };
  } catch (err) {
    return { savedToDatabase: false, error: err.message };
  }
}
