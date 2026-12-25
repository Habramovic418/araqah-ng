export function formatProduct(row) {
  if (!row) return null;
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    subtitle: row.subtitle || '',
    category_id: row.category_id,
    category_slug: row.category_slug || '',
    category_name: row.category_name || '',
    description: row.description,
    details: safeJson(row.details_json, []),
    notes: safeJson(row.notes_json, {}),
    price_ngn: row.price_ngn,
    compare_at_ngn: row.compare_at_ngn || null,
    stock: row.stock,
    sku: row.sku,
    sizes: safeJson(row.sizes_json, []),
    colors: safeJson(row.colors_json, []),
    images: safeJson(row.images_json, []),
    badge: row.badge || '',
    featured: Boolean(row.featured),
    is_active: Boolean(row.is_active),
    rating_avg: Number(row.rating_avg || 0),
    rating_count: Number(row.rating_count || 0),
    created_at: row.created_at,
  };
}

export function safeJson(value, fallback) {
  try {
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function computeShippingFee(state, method, subtotalNgn) {
  const s = String(state || '').trim().toLowerCase();
  const isLagos = s === 'lagos';
  const isAbujaPh = ['fct - abuja', 'abuja', 'fct', 'rivers', 'ogun', 'oyo'].includes(s);

  if (method === 'pickup') return 0;

  // Complimentary standard delivery on orders ₦250,000+
  if (method !== 'express' && subtotalNgn >= 250000) return 0;

  if (method === 'express') {
    if (isLagos) return 8500;
    if (isAbujaPh) return 12500;
    return 16500;
  }

  if (isLagos) return 4500;
  if (isAbujaPh) return 7500;
  return 9500;
}

export function generateOrderNumber() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  const year = new Date().getFullYear().toString().slice(-2);
  return `ARQ-${year}-${suffix}`;
}

export function generatePaymentRef() {
  const rand = Math.random().toString(36).slice(2, 10).toUpperCase();
  return `PSK_ARQ_${Date.now()}_${rand}`;
}
