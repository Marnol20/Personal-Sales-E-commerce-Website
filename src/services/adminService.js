import { supabase, isSupabaseConfigured } from '../lib/supabase';
import {
  applyWatermarkToImage,
  getWatermarkSettings,
} from '../lib/watermark';

export const MARKUP_PERCENT = 80;
export const MARKUP_MULTIPLIER = 1.8;

export function calculateSellingPrice(originalPrice) {
  if (originalPrice === '' || originalPrice === null || originalPrice === undefined) {
    return null;
  }
  const num = Number(originalPrice);
  if (Number.isNaN(num) || num < 0) return null;
  return Math.round(num * MARKUP_MULTIPLIER * 100) / 100;
}

export function extractPricingMeta(product) {
  const specs = Array.isArray(product?.specifications) ? product.specifications : [];
  const origEntry = specs.find((s) => s?.label === '_OriginalPrice');
  const markedEntry = specs.find((s) => s?.label === '_MarkupApplied');
  const originalPrice =
    origEntry && origEntry.value !== null && origEntry.value !== undefined && origEntry.value !== ''
      ? Number(origEntry.value)
      : null;
  const markupApplied = Boolean(markedEntry?.value === true || markedEntry?.value === 'true');
  return { originalPrice, markupApplied };
}

function buildProductSpecs(payload, origNum, hasOriginal) {
  const specs = [
    ...(Array.isArray(payload.models)
      ? payload.models.map((m) => ({ label: 'Model', value: m }))
      : []),
    ...(Array.isArray(payload.sizes)
      ? payload.sizes.map((s) => ({ label: 'Size', value: s }))
      : []),
    ...(Array.isArray(payload.microns)
      ? payload.microns.map((mc) => ({ label: 'Micron', value: mc }))
      : []),
    ...(Array.isArray(payload.colors)
      ? payload.colors.map((c) => ({ label: 'Color', value: c }))
      : []),
    ...(Array.isArray(payload.capacities)
      ? payload.capacities.map((cap) => ({ label: 'Capacity', value: cap }))
      : []),
    ...(Array.isArray(payload.types)
      ? payload.types.map((t) => ({ label: 'Type', value: t }))
      : []),
    ...(Array.isArray(payload.mountings)
      ? payload.mountings.map((mt) => ({ label: 'Mounting', value: mt }))
      : []),
    ...(Array.isArray(payload.gallery)
      ? payload.gallery.map((url) => ({ label: 'GalleryImage', value: url }))
      : []),
  ];
  if (hasOriginal && origNum !== null) {
    specs.push({ label: '_OriginalPrice', value: origNum });
    specs.push({ label: '_MarkupApplied', value: true });
  }
  return specs;
}

function requireClient() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured.');
  }
  return supabase;
}

/**
 * Uploads an image file to the Supabase Storage `media` bucket.
 * When uploading to `products` with automatic watermark enabled,
 * applies the configured Cebu Plumbing logo watermark first.
 * Returns { url, error }.
 */
export async function uploadMediaImage(file, folder = 'products', options = {}) {
  try {
    const client = requireClient();
    let uploadPayload = file;
    let ext = (file.name?.split('.').pop() || 'jpg').toLowerCase();

    const wmSettings = getWatermarkSettings();
    const shouldWatermark =
      folder === 'products' &&
      !options.skipWatermark &&
      wmSettings.enabled;

    if (shouldWatermark) {
      try {
        uploadPayload = await applyWatermarkToImage(file, wmSettings);
        ext = 'jpg';
      } catch {
        // Fallback to original file if canvas watermarking fails
        uploadPayload = file;
      }
    }

    const fileName = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

    const { error: uploadError } = await client.storage
      .from('media')
      .upload(fileName, uploadPayload, {
        upsert: false,
        contentType: ext === 'jpg' ? 'image/jpeg' : file.type || undefined,
      });

    if (uploadError) {
      return {
        url: null,
        error: `${uploadError.message} (Run migration 0002 to create the 'media' storage bucket, or paste an image URL directly.)`,
      };
    }

    const { data } = client.storage.from('media').getPublicUrl(fileName);
    return { url: data?.publicUrl || null, error: null };
  } catch (err) {
    return { url: null, error: err.message };
  }
}

/**
 * Bulk-applies the configured watermark logo to ALL existing products in Supabase.
 * Preserves each product's un-watermarked original URL in `specifications` (`_OriginalImage`)
 * so re-applying a new logo or position replaces the watermark cleanly without stacking.
 */
export async function adminBulkWatermarkProducts(settings, onProgress) {
  try {
    const client = requireClient();
    const { data: products, error: listErr } = await client
      .from('products')
      .select('id, name, image_url, specifications')
      .order('name', { ascending: true });

    if (listErr) {
      return { success: false, error: listErr.message };
    }

    const report = {
      total: (products || []).length,
      updated: 0,
      skipped: 0,
      failed: 0,
      items: [],
    };

    for (let i = 0; i < (products || []).length; i++) {
      const prod = products[i];
      if (onProgress) onProgress(i + 1, report.total, prod.name);

      const specs = Array.isArray(prod.specifications) ? prod.specifications : [];
      const origEntry = specs.find((s) => s?.label === '_OriginalImage');
      const sourceUrl = origEntry?.value || prod.image_url;

      if (!sourceUrl) {
        report.skipped += 1;
        report.items.push({ id: prod.id, name: prod.name, status: 'skipped' });
        continue;
      }

      try {
        const blob = await applyWatermarkToImage(sourceUrl, settings);
        const fileName = `products/wm-${prod.id}.jpg`;

        const { error: upErr } = await client.storage
          .from('media')
          .upload(fileName, blob, {
            upsert: true,
            contentType: 'image/jpeg',
          });

        if (upErr) {
          report.failed += 1;
          report.items.push({ id: prod.id, name: prod.name, status: 'failed', error: upErr.message });
          continue;
        }

        const { data: pub } = client.storage.from('media').getPublicUrl(fileName);
        const watermarkedUrl = `${pub.publicUrl}?v=${Date.now()}`;

        const nextSpecs = [
          ...specs.filter((s) => s?.label !== '_OriginalImage'),
          { label: '_OriginalImage', value: sourceUrl },
        ];

        const { error: dbErr } = await client
          .from('products')
          .update({
            image_url: watermarkedUrl,
            specifications: nextSpecs,
          })
          .eq('id', prod.id);

        if (dbErr) {
          report.failed += 1;
          report.items.push({ id: prod.id, name: prod.name, status: 'failed', error: dbErr.message });
        } else {
          report.updated += 1;
          report.items.push({ id: prod.id, name: prod.name, status: 'updated', url: watermarkedUrl });
        }
      } catch (err) {
        report.failed += 1;
        report.items.push({ id: prod.id, name: prod.name, status: 'failed', error: err.message });
      }
    }

    return { success: true, report, error: null };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

/**
 * Restores all watermarked products back to their saved `_OriginalImage` URL.
 */
export async function adminBulkRemoveWatermarks() {
  try {
    const client = requireClient();
    const { data: products, error: listErr } = await client
      .from('products')
      .select('id, name, image_url, specifications');

    if (listErr) {
      return { success: false, error: listErr.message };
    }

    let restored = 0;
    for (const prod of products || []) {
      const specs = Array.isArray(prod.specifications) ? prod.specifications : [];
      const origEntry = specs.find((s) => s?.label === '_OriginalImage');
      if (!origEntry?.value) continue;

      const nextSpecs = specs.filter((s) => s?.label !== '_OriginalImage');
      const { error: updErr } = await client
        .from('products')
        .update({
          image_url: origEntry.value,
          specifications: nextSpecs,
        })
        .eq('id', prod.id);

      if (!updErr) restored += 1;
    }

    return { success: true, restored, error: null };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

/* =========================== DASHBOARD OVERVIEW =========================== */

export async function fetchDashboardOverview() {
  try {
    const client = requireClient();
    const [productsRes, categoriesRes, inquiriesRes, reviewsRes] = await Promise.all([
      client
        .from('products')
        .select('id, name, price, availability, image_url, created_at, categories(name)')
        .order('created_at', { ascending: false }),
      client.from('categories').select('id, name'),
      client
        .from('inquiries')
        .select('id, customer_name, contact, message, status, product_id, created_at')
        .order('created_at', { ascending: false }),
      client
        .from('business_reviews')
        .select('id, customer_name, customer_email, rating, comment, status, created_at')
        .order('created_at', { ascending: false }),
    ]);

    const products = productsRes.data || [];
    const categories = categoriesRes.data || [];
    const inquiries = inquiriesRes.data || [];
    const reviews = reviewsRes.data || [];
    const approvedReviews = reviews.filter((r) => r.status === 'Approved');
    const averageRating =
      approvedReviews.length > 0
        ? Math.round(
            (approvedReviews.reduce((s, r) => s + Number(r.rating || 0), 0) /
              approvedReviews.length) *
              10
          ) / 10
        : 0;
    const dayAgo = Date.now() - 24 * 60 * 60 * 1000;

    return {
      stats: {
        totalProducts: products.length,
        totalCategories: categories.length,
        totalInquiries: inquiries.length,
        newInquiries: inquiries.filter(
          (i) => i.status === 'Pending' && new Date(i.created_at).getTime() >= dayAgo
        ).length,
        pendingInquiries: inquiries.filter((i) => i.status === 'Pending').length,
        contactedInquiries: inquiries.filter((i) => i.status === 'Contacted').length,
        completedInquiries: inquiries.filter((i) => i.status === 'Completed').length,
        totalReviews: reviews.length,
        averageRating,
        pendingReviews: reviews.filter((r) => r.status === 'Pending').length,
        approvedReviews: approvedReviews.length,
        rejectedReviews: reviews.filter((r) => r.status === 'Rejected').length,
      },
      recentInquiries: inquiries.slice(0, 6),
      recentProducts: products.slice(0, 5),
      recentReviews: reviews.slice(0, 5),
      error:
        productsRes.error?.message ||
        categoriesRes.error?.message ||
        inquiriesRes.error?.message ||
        null,
    };
  } catch (err) {
    return {
      stats: {
        totalProducts: 0,
        totalCategories: 0,
        totalInquiries: 0,
        newInquiries: 0,
        pendingInquiries: 0,
        contactedInquiries: 0,
        completedInquiries: 0,
      },
      recentInquiries: [],
      recentProducts: [],
      error: err.message,
    };
  }
}

/* =========================== PRODUCT MANAGEMENT =========================== */

export async function adminListProducts() {
  try {
    const client = requireClient();
    const { data, error } = await client
      .from('products')
      .select(
        'id, name, description, price, image_url, category_id, availability, featured, specifications, created_at, categories(name)'
      )
      .order('created_at', { ascending: false });

    const enriched = (data || []).map((row) => {
      const { originalPrice, markupApplied } = extractPricingMeta(row);
      return {
        ...row,
        original_price: originalPrice,
        markup_applied: markupApplied,
      };
    });

    return { data: enriched, error: error?.message || null };
  } catch (err) {
    return { data: [], error: err.message };
  }
}

export async function adminCreateProduct(payload) {
  try {
    const client = requireClient();
    const hasOriginal =
      payload.original_price !== '' &&
      payload.original_price !== null &&
      payload.original_price !== undefined;
    const origNum = hasOriginal ? Number(payload.original_price) : null;
    const sellingPrice = hasOriginal ? calculateSellingPrice(origNum) : null;

    const { data, error } = await client
      .from('products')
      .insert([
        {
          name: payload.name.trim(),
          description: payload.description?.trim() || null,
          price: sellingPrice,
          image_url: payload.image_url?.trim() || null,
          category_id: payload.category_id || null,
          availability: payload.availability?.trim() || 'Inquire for availability',
          featured: Boolean(payload.featured),
          specifications: buildProductSpecs(payload, origNum, hasOriginal),
        },
      ])
      .select('id, name, description, price, image_url, category_id, availability, featured, specifications, created_at, categories(name)')
      .single();
    return { data, error: error?.message || null };
  } catch (err) {
    return { data: null, error: err.message };
  }
}

export async function adminUpdateProduct(id, payload) {
  try {
    const client = requireClient();
    const hasOriginal =
      payload.original_price !== '' &&
      payload.original_price !== null &&
      payload.original_price !== undefined;
    const origNum = hasOriginal ? Number(payload.original_price) : null;
    const sellingPrice = hasOriginal ? calculateSellingPrice(origNum) : null;

    const { data, error } = await client
      .from('products')
      .update({
        name: payload.name.trim(),
        description: payload.description?.trim() || null,
        price: sellingPrice,
        image_url: payload.image_url?.trim() || null,
        category_id: payload.category_id || null,
        availability: payload.availability?.trim() || 'Inquire for availability',
        featured: Boolean(payload.featured),
        specifications: buildProductSpecs(payload, origNum, hasOriginal),
      })
      .eq('id', id)
      .select('id, name, description, price, image_url, category_id, availability, featured, specifications, created_at, categories(name)')
      .single();
    return { data, error: error?.message || null };
  } catch (err) {
    return { data: null, error: err.message };
  }
}

/**
 * Safely applies the 80% markup to all existing products in Supabase that
 * have not yet been marked up. Preserves original price separately in
 * `specifications` and prevents double markup.
 */
export async function adminBulkApplyMarkupToExistingProducts() {
  try {
    const client = requireClient();
    const { data: products, error: listErr } = await client
      .from('products')
      .select('id, name, price, specifications')
      .order('name', { ascending: true });

    if (listErr) {
      return { success: false, error: listErr.message };
    }

    const report = {
      totalProcessed: (products || []).length,
      updatedCount: 0,
      skippedAlreadyMarkedUp: 0,
      skippedMissingPrice: 0,
      items: [],
    };

    for (const product of products || []) {
      const { originalPrice, markupApplied } = extractPricingMeta(product);

      if (markupApplied) {
        report.skippedAlreadyMarkedUp += 1;
        report.items.push({
          id: product.id,
          name: product.name,
          status: 'already_marked_up',
          originalPrice,
          sellingPrice: product.price,
        });
        continue;
      }

      const baseCost =
        originalPrice !== null
          ? originalPrice
          : product.price !== null && product.price !== undefined && Number(product.price) > 0
          ? Number(product.price)
          : null;

      if (baseCost === null || Number.isNaN(baseCost)) {
        report.skippedMissingPrice += 1;
        report.items.push({
          id: product.id,
          name: product.name,
          status: 'missing_price',
          originalPrice: null,
          sellingPrice: null,
        });
        continue;
      }

      const newSellingPrice = calculateSellingPrice(baseCost);
      const existingSpecs = Array.isArray(product.specifications)
        ? product.specifications.filter(
            (s) => s?.label !== '_OriginalPrice' && s?.label !== '_MarkupApplied'
          )
        : [];

      const nextSpecs = [
        ...existingSpecs,
        { label: '_OriginalPrice', value: baseCost },
        { label: '_MarkupApplied', value: true },
      ];

      const { error: updErr } = await client
        .from('products')
        .update({
          price: newSellingPrice,
          specifications: nextSpecs,
        })
        .eq('id', product.id);

      if (!updErr) {
        report.updatedCount += 1;
        report.items.push({
          id: product.id,
          name: product.name,
          status: 'updated',
          originalPrice: baseCost,
          sellingPrice: newSellingPrice,
        });
      }
    }

    return { success: true, report, error: null };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function adminDeleteProduct(id) {
  try {
    const client = requireClient();
    const { error } = await client.from('products').delete().eq('id', id);
    return { success: !error, error: error?.message || null };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

/* =========================== CATEGORY MANAGEMENT ========================== */

export async function adminListCategories() {
  try {
    const client = requireClient();
    const [catsRes, prodsRes] = await Promise.all([
      client
        .from('categories')
        .select('id, name, image_url, description, created_at')
        .order('name', { ascending: true }),
      client.from('products').select('id, category_id'),
    ]);

    const counts = {};
    (prodsRes.data || []).forEach((p) => {
      if (p.category_id) counts[p.category_id] = (counts[p.category_id] || 0) + 1;
    });

    const data = (catsRes.data || []).map((c) => ({
      ...c,
      productCount: counts[c.id] || 0,
    }));

    return { data, error: catsRes.error?.message || null };
  } catch (err) {
    return { data: [], error: err.message };
  }
}

export async function adminGetCategoryWithProducts(categoryId) {
  try {
    const client = requireClient();
    const [catRes, prodsRes] = await Promise.all([
      client
        .from('categories')
        .select('id, name, image_url, description, created_at')
        .eq('id', categoryId)
        .maybeSingle(),
      client
        .from('products')
        .select(
          'id, name, description, price, image_url, category_id, availability, featured, specifications, created_at, categories(name)'
        )
        .eq('category_id', categoryId)
        .order('created_at', { ascending: false }),
    ]);

    return {
      category: catRes.data || null,
      products: prodsRes.data || [],
      error: catRes.error?.message || prodsRes.error?.message || null,
    };
  } catch (err) {
    return { category: null, products: [], error: err.message };
  }
}

export async function adminCreateCategory(payload) {
  try {
    const client = requireClient();
    const { data, error } = await client
      .from('categories')
      .insert([
        {
          name: payload.name.trim(),
          description: payload.description?.trim() || null,
          image_url: payload.image_url?.trim() || null,
        },
      ])
      .select('id, name, image_url, description, created_at')
      .single();
    return { data, error: error?.message || null };
  } catch (err) {
    return { data: null, error: err.message };
  }
}

export async function adminUpdateCategory(id, payload) {
  try {
    const client = requireClient();
    const { data, error } = await client
      .from('categories')
      .update({
        name: payload.name.trim(),
        description: payload.description?.trim() || null,
        image_url: payload.image_url?.trim() || null,
      })
      .eq('id', id)
      .select('id, name, image_url, description, created_at')
      .single();
    return { data, error: error?.message || null };
  } catch (err) {
    return { data: null, error: err.message };
  }
}

export async function adminDeleteCategory(id) {
  try {
    const client = requireClient();
    const { count, error: countError } = await client
      .from('products')
      .select('id', { count: 'exact', head: true })
      .eq('category_id', id);

    if (countError) {
      return { success: false, error: countError.message };
    }
    if ((count || 0) > 0) {
      return {
        success: false,
        error: `Cannot delete this category because ${count} product(s) are still assigned to it. Reassign those products first.`,
      };
    }

    const { error } = await client.from('categories').delete().eq('id', id);
    return { success: !error, error: error?.message || null };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

/* ========================= SALESPERSON MANAGEMENT ========================= */

export async function adminListSalespersons() {
  try {
    const client = requireClient();
    const { data, error } = await client
      .from('salesperson')
      .select('id, full_name, position, phone, email, facebook_url, messenger_url, profile_image')
      .order('full_name', { ascending: true });
    return { data: data || [], error: error?.message || null };
  } catch (err) {
    return { data: [], error: err.message };
  }
}

export async function adminSaveSalesperson(id, payload) {
  try {
    const client = requireClient();
    const record = {
      full_name: payload.full_name.trim(),
      position: payload.position?.trim() || 'Sales & Service Inquiries',
      phone: payload.phone?.trim() || null,
      email: payload.email?.trim() || null,
      facebook_url: payload.facebook_url?.trim() || null,
      messenger_url: payload.messenger_url?.trim() || null,
      profile_image: payload.profile_image?.trim() || null,
    };

    const query = id
      ? client.from('salesperson').update(record).eq('id', id)
      : client.from('salesperson').insert([record]);

    const { data, error } = await query
      .select('id, full_name, position, phone, email, facebook_url, messenger_url, profile_image')
      .single();

    return { data, error: error?.message || null };
  } catch (err) {
    return { data: null, error: err.message };
  }
}

export async function adminDeleteSalesperson(id) {
  try {
    const client = requireClient();
    const { error } = await client.from('salesperson').delete().eq('id', id);
    return { success: !error, error: error?.message || null };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

/* ========================== ADMIN USER MANAGEMENT ========================= */

export async function adminListUsers() {
  try {
    const client = requireClient();
    const { data, error } = await client
      .from('admin_users')
      .select('id, email, full_name, role, created_at')
      .order('created_at', { ascending: true });
    return { data: data || [], error: error?.message || null };
  } catch (err) {
    return { data: [], error: err.message };
  }
}

export async function adminAddUser({ email, full_name, role = 'admin' }) {
  try {
    const client = requireClient();
    const { data, error } = await client
      .from('admin_users')
      .insert([
        {
          email: email.trim().toLowerCase(),
          full_name: full_name?.trim() || null,
          role,
        },
      ])
      .select('id, email, full_name, role, created_at')
      .single();
    return { data, error: error?.message || null };
  } catch (err) {
    return { data: null, error: err.message };
  }
}

export async function adminUpdateUserRole(id, role) {
  try {
    const client = requireClient();
    const { error } = await client
      .from('admin_users')
      .update({ role })
      .eq('id', id);
    return { success: !error, error: error?.message || null };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function adminRemoveUser(id) {
  try {
    const client = requireClient();
    const { error } = await client.from('admin_users').delete().eq('id', id);
    return { success: !error, error: error?.message || null };
  } catch (err) {
    return { success: false, error: err.message };
  }
}
