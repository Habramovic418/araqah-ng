import express from 'express';
import cors from 'cors';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { openDatabase } from './db.js';
import { seedDatabase, DEFAULT_SITE_SETTINGS } from './seed.js';
import { hashPassword, verifyPassword, signToken, requireAuth, optionalAuth, requireAdmin } from './auth.js';
import {
  formatProduct,
  slugify,
  computeShippingFee,
  generateOrderNumber,
  generatePaymentRef,
  safeJson,
} from './helpers.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.join(__dirname, '..');

const db = openDatabase();
seedDatabase(db);

const app = express();
const PORT = Number(process.env.PORT || 3001);

const uploadsDir = process.env.UPLOADS_DIR
  ? path.resolve(process.env.UPLOADS_DIR)
  : process.env.DATA_DIR
  ? path.join(path.resolve(process.env.DATA_DIR), 'uploads')
  : path.join(__dirname, 'uploads');
fs.mkdirSync(uploadsDir, { recursive: true });

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use('/uploads', express.static(uploadsDir));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', brand: 'araqah.ng', currency: 'NGN' });
});

// ========================
// AUTH ROUTES
// ========================
app.post('/api/auth/register', (req, res) => {
  const { name, email, phone = '', password } = req.body || {};
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required.' });
  }
  if (String(password).length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  }
  const normalizedEmail = String(email).trim().toLowerCase();
  const exists = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);
  if (exists) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }
  const info = db
    .prepare('INSERT INTO users (name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, ?)')
    .run(String(name).trim(), normalizedEmail, String(phone).trim(), hashPassword(password), 'customer');

  const user = db
    .prepare(
      'SELECT id, name, email, phone, role, default_state, default_city, default_address, created_at FROM users WHERE id = ?'
    )
    .get(Number(info.lastInsertRowid));
  const token = signToken({ sub: user.id, role: user.role });
  res.status(201).json({ user, token });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }
  const normalizedEmail = String(email).trim().toLowerCase();
  const userRow = db.prepare('SELECT * FROM users WHERE email = ?').get(normalizedEmail);
  if (!userRow || !verifyPassword(password, userRow.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }
  const { password_hash: _, ...user } = userRow;
  const token = signToken({ sub: user.id, role: user.role });
  res.json({ user, token });
});

app.get('/api/auth/me', requireAuth(db), (req, res) => {
  const user = db
    .prepare(
      'SELECT id, name, email, phone, role, default_state, default_city, default_address, created_at FROM users WHERE id = ?'
    )
    .get(req.user.id);
  res.json({ user });
});

app.put('/api/auth/profile', requireAuth(db), (req, res) => {
  const { name, phone, default_state, default_city, default_address } = req.body || {};
  if (!name || !String(name).trim()) {
    return res.status(400).json({ error: 'Full name is required.' });
  }
  db.prepare(
    'UPDATE users SET name = ?, phone = ?, default_state = ?, default_city = ?, default_address = ? WHERE id = ?'
  ).run(
    String(name).trim(),
    String(phone || '').trim(),
    String(default_state || 'Lagos').trim(),
    String(default_city || '').trim(),
    String(default_address || '').trim(),
    req.user.id
  );
  const user = db
    .prepare(
      'SELECT id, name, email, phone, role, default_state, default_city, default_address, created_at FROM users WHERE id = ?'
    )
    .get(req.user.id);
  res.json({ user });
});

// ========================
// CATEGORIES
// ========================
app.get('/api/categories', (_req, res) => {
  const rows = db
    .prepare(`
      SELECT c.*, COUNT(p.id) as product_count
      FROM categories c
      LEFT JOIN products p ON p.category_id = c.id AND p.is_active = 1
      GROUP BY c.id
      ORDER BY c.sort_order ASC
    `)
    .all();
  res.json({ categories: rows });
});

// ========================
// PRODUCTS
// ========================
app.get('/api/products', (req, res) => {
  const { category, q, sort = 'featured', featured, minPrice, maxPrice, inStock, limit } = req.query;

  const where = ['p.is_active = 1'];
  const params = [];

  if (category && category !== 'all') {
    where.push('c.slug = ?');
    params.push(String(category));
  }
  if (q && String(q).trim()) {
    const like = `%${String(q).trim().toLowerCase()}%`;
    where.push('(LOWER(p.name) LIKE ? OR LOWER(p.subtitle) LIKE ? OR LOWER(p.description) LIKE ? OR LOWER(c.name) LIKE ?)');
    params.push(like, like, like, like);
  }
  if (featured === '1' || featured === 'true') {
    where.push('p.featured = 1');
  }
  if (minPrice !== undefined && minPrice !== '') {
    where.push('p.price_ngn >= ?');
    params.push(Number(minPrice));
  }
  if (maxPrice !== undefined && maxPrice !== '') {
    where.push('p.price_ngn <= ?');
    params.push(Number(maxPrice));
  }
  if (inStock === '1' || inStock === 'true') {
    where.push('p.stock > 0');
  }

  let orderBy = 'p.featured DESC, p.created_at DESC';
  switch (sort) {
    case 'price_asc':
      orderBy = 'p.price_ngn ASC';
      break;
    case 'price_desc':
      orderBy = 'p.price_ngn DESC';
      break;
    case 'newest':
      orderBy = 'p.created_at DESC, p.id DESC';
      break;
    case 'rating':
      orderBy = 'p.rating_avg DESC, p.rating_count DESC';
      break;
    default:
      orderBy = 'p.featured DESC, p.id ASC';
  }

  const limitClause = limit ? `LIMIT ${Math.max(1, Math.min(100, Number(limit) || 24))}` : '';

  const rows = db
    .prepare(`
      SELECT p.*, c.slug as category_slug, c.name as category_name
      FROM products p
      JOIN categories c ON c.id = p.category_id
      WHERE ${where.join(' AND ')}
      ORDER BY ${orderBy}
      ${limitClause}
    `)
    .all(...params);

  res.json({ products: rows.map(formatProduct) });
});

app.get('/api/products/:slug', (req, res) => {
  const row = db
    .prepare(`
      SELECT p.*, c.slug as category_slug, c.name as category_name
      FROM products p
      JOIN categories c ON c.id = p.category_id
      WHERE p.slug = ? AND p.is_active = 1
    `)
    .get(req.params.slug);

  if (!row) {
    return res.status(404).json({ error: 'Product not found.' });
  }

  const reviews = db
    .prepare('SELECT id, author_name, rating, title, comment, verified, created_at FROM reviews WHERE product_id = ? ORDER BY created_at DESC')
    .all(row.id);

  const relatedRows = db
    .prepare(`
      SELECT p.*, c.slug as category_slug, c.name as category_name
      FROM products p
      JOIN categories c ON c.id = p.category_id
      WHERE p.category_id = ? AND p.id != ? AND p.is_active = 1
      ORDER BY p.featured DESC, p.rating_avg DESC
      LIMIT 4
    `)
    .all(row.category_id, row.id);

  res.json({
    product: formatProduct(row),
    reviews,
    related: relatedRows.map(formatProduct),
  });
});

app.post('/api/products/:id/reviews', optionalAuth(db), (req, res) => {
  const productId = Number(req.params.id);
  const prod = db.prepare('SELECT id FROM products WHERE id = ?').get(productId);
  if (!prod) return res.status(404).json({ error: 'Product not found.' });

  const { author_name, rating, title = '', comment } = req.body || {};
  const finalAuthor = req.user ? req.user.name : String(author_name || '').trim();
  const numRating = Number(rating);

  if (!finalAuthor || !comment || !Number.isInteger(numRating) || numRating < 1 || numRating > 5) {
    return res.status(400).json({ error: 'Name, rating (1–5), and review comment are required.' });
  }

  db.prepare(
    'INSERT INTO reviews (product_id, user_id, author_name, rating, title, comment, verified) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(productId, req.user ? req.user.id : null, finalAuthor, numRating, String(title).trim(), String(comment).trim(), req.user ? 1 : 0);

  const stats = db
    .prepare('SELECT ROUND(AVG(rating), 1) as avg_r, COUNT(*) as cnt FROM reviews WHERE product_id = ?')
    .get(productId);
  db.prepare('UPDATE products SET rating_avg = ?, rating_count = ? WHERE id = ?').run(stats.avg_r || 0, stats.cnt || 0, productId);

  const reviews = db
    .prepare('SELECT id, author_name, rating, title, comment, verified, created_at FROM reviews WHERE product_id = ? ORDER BY created_at DESC')
    .all(productId);

  res.status(201).json({ reviews, rating_avg: stats.avg_r, rating_count: stats.cnt });
});

// ========================
// WISHLIST
// ========================
app.get('/api/wishlist', requireAuth(db), (req, res) => {
  const rows = db
    .prepare(`
      SELECT p.*, c.slug as category_slug, c.name as category_name
      FROM wishlist w
      JOIN products p ON p.id = w.product_id
      JOIN categories c ON c.id = p.category_id
      WHERE w.user_id = ? AND p.is_active = 1
      ORDER BY w.created_at DESC
    `)
    .all(req.user.id);
  res.json({ products: rows.map(formatProduct) });
});

app.post('/api/wishlist/toggle', requireAuth(db), (req, res) => {
  const productId = Number(req.body?.product_id);
  if (!productId) return res.status(400).json({ error: 'Product ID is required.' });

  const exists = db
    .prepare('SELECT id FROM wishlist WHERE user_id = ? AND product_id = ?')
    .get(req.user.id, productId);

  if (exists) {
    db.prepare('DELETE FROM wishlist WHERE id = ?').run(exists.id);
    return res.json({ saved: false });
  }
  db.prepare('INSERT INTO wishlist (user_id, product_id) VALUES (?, ?)').run(req.user.id, productId);
  res.json({ saved: true });
});

// ========================
// PROMO CODES & SHIPPING
// ========================
app.post('/api/promos/validate', (req, res) => {
  const code = String(req.body?.code || '').trim().toUpperCase();
  const subtotal = Number(req.body?.subtotal_ngn || 0);
  if (!code) return res.status(400).json({ error: 'Enter a promo code.' });

  const promo = db.prepare('SELECT * FROM promo_codes WHERE UPPER(code) = ? AND active = 1').get(code);
  if (!promo) return res.status(404).json({ error: 'Invalid or expired promo code.' });
  if (subtotal < promo.min_order_ngn) {
    return res.status(400).json({
      error: `Minimum order of ₦${promo.min_order_ngn.toLocaleString()} required for ${promo.code}.`,
    });
  }
  const discount =
    promo.discount_type === 'percent'
      ? Math.round((subtotal * promo.discount_value) / 100)
      : promo.discount_value;

  res.json({
    code: promo.code,
    discount_type: promo.discount_type,
    discount_value: promo.discount_value,
    discount_ngn: Math.min(discount, subtotal),
  });
});

app.get('/api/shipping/quote', (req, res) => {
  const { state = 'Lagos', method = 'standard', subtotal = 0 } = req.query;
  const fee = computeShippingFee(state, method, Number(subtotal));
  res.json({ shipping_ngn: fee, free_threshold_ngn: 250000 });
});

// ========================
// ORDERS & PAYSTACK SIMULATION
// ========================
app.post('/api/orders', optionalAuth(db), (req, res) => {
  const {
    customer_name,
    customer_email,
    customer_phone,
    shipping_state,
    shipping_city,
    shipping_address,
    shipping_landmark = '',
    delivery_method = 'standard',
    promo_code = '',
    notes = '',
    items = [],
  } = req.body || {};

  if (!customer_name || !customer_email || !customer_phone || !shipping_state || !shipping_city || !shipping_address) {
    return res.status(400).json({ error: 'Please complete all required delivery details.' });
  }
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Your shopping bag is empty.' });
  }

  // Server-side price & stock validation
  let subtotal = 0;
  const validatedItems = [];
  for (const item of items) {
    const qty = Math.max(1, Math.floor(Number(item.quantity || 1)));
    const prod = db.prepare('SELECT * FROM products WHERE id = ? AND is_active = 1').get(Number(item.product_id));
    if (!prod) {
      return res.status(400).json({ error: 'One or more items in your bag are no longer available.' });
    }
    if (prod.stock < qty) {
      return res.status(400).json({ error: `Only ${prod.stock} left in stock for ${prod.name}.` });
    }
    const imgs = safeJson(prod.images_json, []);
    const lineTotal = prod.price_ngn * qty;
    subtotal += lineTotal;
    validatedItems.push({
      product_id: prod.id,
      product_name: prod.name,
      product_image: imgs[0] || '',
      sku: prod.sku,
      size: String(item.size || ''),
      color: String(item.color || ''),
      unit_price_ngn: prod.price_ngn,
      quantity: qty,
      line_total_ngn: lineTotal,
    });
  }

  // Validate promo
  let appliedPromo = '';
  let discount = 0;
  if (promo_code && String(promo_code).trim()) {
    const pCode = String(promo_code).trim().toUpperCase();
    const promo = db.prepare('SELECT * FROM promo_codes WHERE UPPER(code) = ? AND active = 1').get(pCode);
    if (promo && subtotal >= promo.min_order_ngn) {
      appliedPromo = promo.code;
      discount =
        promo.discount_type === 'percent'
          ? Math.round((subtotal * promo.discount_value) / 100)
          : promo.discount_value;
      discount = Math.min(discount, subtotal);
    }
  }

  const shippingFee = computeShippingFee(shipping_state, delivery_method, subtotal - discount);
  const total = Math.max(0, subtotal - discount + shippingFee);
  const orderNumber = generateOrderNumber();
  const paymentRef = generatePaymentRef();

  const insertOrder = db.prepare(`
    INSERT INTO orders (
      order_number, user_id, customer_name, customer_email, customer_phone,
      shipping_state, shipping_city, shipping_address, shipping_landmark,
      delivery_method, promo_code, subtotal_ngn, discount_ngn, shipping_ngn, total_ngn,
      payment_status, payment_method, payment_reference, order_status, notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', 'paystack_card', ?, 'pending_payment', ?)
  `);

  const info = insertOrder.run(
    orderNumber,
    req.user ? req.user.id : null,
    String(customer_name).trim(),
    String(customer_email).trim().toLowerCase(),
    String(customer_phone).trim(),
    String(shipping_state).trim(),
    String(shipping_city).trim(),
    String(shipping_address).trim(),
    String(shipping_landmark || '').trim(),
    String(delivery_method),
    appliedPromo,
    subtotal,
    discount,
    shippingFee,
    total,
    paymentRef,
    String(notes || '').trim()
  );

  const orderId = Number(info.lastInsertRowid);
  const insertItem = db.prepare(`
    INSERT INTO order_items (
      order_id, product_id, product_name, product_image, sku, size, color,
      unit_price_ngn, quantity, line_total_ngn
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const vi of validatedItems) {
    insertItem.run(
      orderId,
      vi.product_id,
      vi.product_name,
      vi.product_image,
      vi.sku,
      vi.size,
      vi.color,
      vi.unit_price_ngn,
      vi.quantity,
      vi.line_total_ngn
    );
  }

  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
  res.status(201).json({ order: { ...order, items: validatedItems } });
});

app.post('/api/orders/:orderNumber/pay', (req, res) => {
  const { payment_method = 'paystack_card', status = 'paid' } = req.body || {};
  const order = db.prepare('SELECT * FROM orders WHERE order_number = ?').get(req.params.orderNumber);
  if (!order) return res.status(404).json({ error: 'Order not found.' });

  if (order.payment_status === 'paid') {
    const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id);
    return res.json({ order: { ...order, items } });
  }

  if (status === 'paid') {
    // Deduct stock
    const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id);
    const decStock = db.prepare('UPDATE products SET stock = MAX(0, stock - ?) WHERE id = ?');
    for (const item of items) {
      if (item.product_id) decStock.run(item.quantity, item.product_id);
    }

    db.prepare(`
      UPDATE orders
      SET payment_status = 'paid',
          payment_method = ?,
          order_status = 'processing',
          paid_at = datetime('now')
      WHERE id = ?
    `).run(String(payment_method), order.id);
  } else {
    db.prepare("UPDATE orders SET payment_status = 'failed', order_status = 'cancelled' WHERE id = ?").run(order.id);
  }

  const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(order.id);
  const updatedItems = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id);
  res.json({ order: { ...updated, items: updatedItems } });
});

app.get('/api/orders/my', requireAuth(db), (req, res) => {
  const orders = db
    .prepare('SELECT * FROM orders WHERE user_id = ? OR LOWER(customer_email) = LOWER(?) ORDER BY created_at DESC')
    .all(req.user.id, req.user.email);

  const itemsStmt = db.prepare('SELECT * FROM order_items WHERE order_id = ?');
  const enriched = orders.map((o) => ({ ...o, items: itemsStmt.all(o.id) }));
  res.json({ orders: enriched });
});

app.get('/api/orders/:orderNumber', (req, res) => {
  const order = db.prepare('SELECT * FROM orders WHERE order_number = ?').get(req.params.orderNumber);
  if (!order) return res.status(404).json({ error: 'Order not found.' });
  const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id);
  res.json({ order: { ...order, items } });
});

// ========================
// SITE SETTINGS (CMS)
// ========================
function getAllSettings() {
  const rows = db.prepare('SELECT key, value FROM site_settings').all();
  const map = { ...DEFAULT_SITE_SETTINGS };
  for (const r of rows) map[r.key] = r.value;
  return map;
}

app.get('/api/settings', (_req, res) => {
  res.json({ settings: getAllSettings() });
});

app.put('/api/admin/settings', requireAdmin(db), (req, res) => {
  const updates = req.body?.settings || req.body || {};
  const stmt = db.prepare(
    `INSERT INTO site_settings (key, value, updated_at)
     VALUES (?, ?, datetime('now'))
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')`
  );
  for (const [key, val] of Object.entries(updates)) {
    if (typeof key === 'string' && key.length < 80) {
      stmt.run(key, String(val ?? ''));
    }
  }
  res.json({ settings: getAllSettings() });
});

// ========================
// IMAGE UPLOAD (ADMIN)
// ========================
app.post('/api/admin/upload', requireAdmin(db), (req, res) => {
  const { dataUrl } = req.body || {};
  if (!dataUrl || typeof dataUrl !== 'string') {
    return res.status(400).json({ error: 'Image data is required.' });
  }
  const match = dataUrl.match(/^data:image\/(png|jpeg|jpg|webp|gif);base64,(.+)$/i);
  if (!match) {
    return res.status(400).json({ error: 'Only PNG, JPG, WEBP, or GIF images are supported.' });
  }
  const ext = match[1].toLowerCase() === 'jpeg' ? 'jpg' : match[1].toLowerCase();
  const buf = Buffer.from(match[2], 'base64');
  if (buf.length > 6 * 1024 * 1024) {
    return res.status(400).json({ error: 'Image must be smaller than 6MB.' });
  }
  const fileName = `araqah-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
  fs.writeFileSync(path.join(uploadsDir, fileName), buf);
  res.status(201).json({ url: `/uploads/${fileName}` });
});

// ========================
// ADMIN CATEGORIES CRUD
// ========================
app.post('/api/admin/categories', requireAdmin(db), (req, res) => {
  const { name, description = '', image_url = '/images/prod-abaya-sand.jpg', sort_order = 10 } = req.body || {};
  if (!name || !String(name).trim()) {
    return res.status(400).json({ error: 'Category name is required.' });
  }
  let slug = slugify(name);
  if (db.prepare('SELECT id FROM categories WHERE slug = ?').get(slug)) {
    slug = `${slug}-${Date.now().toString().slice(-3)}`;
  }
  const info = db
    .prepare('INSERT INTO categories (slug, name, description, image_url, sort_order) VALUES (?, ?, ?, ?, ?)')
    .run(slug, String(name).trim(), String(description).trim(), String(image_url).trim(), Number(sort_order || 10));
  const category = db.prepare('SELECT * FROM categories WHERE id = ?').get(Number(info.lastInsertRowid));
  res.status(201).json({ category });
});

app.put('/api/admin/categories/:id', requireAdmin(db), (req, res) => {
  const id = Number(req.params.id);
  const current = db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
  if (!current) return res.status(404).json({ error: 'Category not found.' });
  const b = req.body || {};
  db.prepare('UPDATE categories SET name = ?, description = ?, image_url = ?, sort_order = ? WHERE id = ?').run(
    b.name !== undefined ? String(b.name).trim() : current.name,
    b.description !== undefined ? String(b.description).trim() : current.description,
    b.image_url !== undefined ? String(b.image_url).trim() : current.image_url,
    b.sort_order !== undefined ? Number(b.sort_order) : current.sort_order,
    id
  );
  const category = db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
  res.json({ category });
});

app.delete('/api/admin/categories/:id', requireAdmin(db), (req, res) => {
  const id = Number(req.params.id);
  const used = db.prepare('SELECT COUNT(*) as c FROM products WHERE category_id = ?').get(id).c;
  if (used > 0) {
    return res.status(400).json({ error: `Move or delete the ${used} product(s) in this category first.` });
  }
  db.prepare('DELETE FROM categories WHERE id = ?').run(id);
  res.json({ ok: true });
});

// ========================
// ADMIN PROMO CODES CRUD
// ========================
app.get('/api/admin/promos', requireAdmin(db), (_req, res) => {
  const promos = db.prepare('SELECT * FROM promo_codes ORDER BY id DESC').all();
  res.json({ promos });
});

app.post('/api/admin/promos', requireAdmin(db), (req, res) => {
  const code = String(req.body?.code || '').trim().toUpperCase();
  const discount_type = req.body?.discount_type === 'fixed' ? 'fixed' : 'percent';
  const discount_value = Number(req.body?.discount_value || 0);
  const min_order_ngn = Math.max(0, Number(req.body?.min_order_ngn || 0));
  if (!code || discount_value <= 0) {
    return res.status(400).json({ error: 'Promo code and positive discount value are required.' });
  }
  try {
    const info = db
      .prepare('INSERT INTO promo_codes (code, discount_type, discount_value, min_order_ngn, active) VALUES (?, ?, ?, ?, 1)')
      .run(code, discount_type, discount_value, min_order_ngn);
    const promo = db.prepare('SELECT * FROM promo_codes WHERE id = ?').get(Number(info.lastInsertRowid));
    res.status(201).json({ promo });
  } catch {
    res.status(409).json({ error: 'That promo code already exists.' });
  }
});

app.patch('/api/admin/promos/:id', requireAdmin(db), (req, res) => {
  const id = Number(req.params.id);
  const current = db.prepare('SELECT * FROM promo_codes WHERE id = ?').get(id);
  if (!current) return res.status(404).json({ error: 'Promo code not found.' });
  const active = req.body?.active !== undefined ? (req.body.active ? 1 : 0) : current.active;
  db.prepare('UPDATE promo_codes SET active = ? WHERE id = ?').run(active, id);
  const promo = db.prepare('SELECT * FROM promo_codes WHERE id = ?').get(id);
  res.json({ promo });
});

app.delete('/api/admin/promos/:id', requireAdmin(db), (req, res) => {
  db.prepare('DELETE FROM promo_codes WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

// ========================
// NEWSLETTER
// ========================
app.post('/api/newsletter', (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  try {
    db.prepare('INSERT INTO newsletter_subscribers (email) VALUES (?)').run(email);
  } catch {
    // Already subscribed
  }
  res.json({ ok: true, message: 'Welcome to the araqah.ng private list.' });
});

// ========================
// ADMIN ROUTES
// ========================
app.get('/api/admin/stats', requireAdmin(db), (_req, res) => {
  const revenue = db
    .prepare("SELECT COALESCE(SUM(total_ngn), 0) as total FROM orders WHERE payment_status = 'paid'")
    .get().total;
  const totalOrders = db.prepare('SELECT COUNT(*) as c FROM orders').get().c;
  const pendingFulfillment = db
    .prepare("SELECT COUNT(*) as c FROM orders WHERE order_status IN ('processing', 'packed') AND payment_status = 'paid'")
    .get().c;
  const totalProducts = db.prepare('SELECT COUNT(*) as c FROM products WHERE is_active = 1').get().c;
  const lowStock = db.prepare('SELECT COUNT(*) as c FROM products WHERE is_active = 1 AND stock <= 10').get().c;
  const totalCustomers = db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'customer'").get().c;
  const subscribers = db.prepare('SELECT COUNT(*) as c FROM newsletter_subscribers').get().c;

  const revenueByState = db
    .prepare(`
      SELECT shipping_state as state, SUM(total_ngn) as revenue, COUNT(*) as orders
      FROM orders
      WHERE payment_status = 'paid'
      GROUP BY shipping_state
      ORDER BY revenue DESC
      LIMIT 6
    `)
    .all();

  const categoryBreakdown = db
    .prepare(`
      SELECT c.name as category, COALESCE(SUM(oi.line_total_ngn), 0) as revenue
      FROM categories c
      LEFT JOIN products p ON p.category_id = c.id
      LEFT JOIN order_items oi ON oi.product_id = p.id
      LEFT JOIN orders o ON o.id = oi.order_id AND o.payment_status = 'paid'
      GROUP BY c.id
      ORDER BY revenue DESC
    `)
    .all();

  const recentOrders = db
    .prepare('SELECT * FROM orders ORDER BY created_at DESC LIMIT 6')
    .all();

  const lowStockProducts = db
    .prepare(`
      SELECT p.id, p.name, p.sku, p.stock, p.price_ngn, p.images_json, c.name as category_name
      FROM products p
      JOIN categories c ON c.id = p.category_id
      WHERE p.is_active = 1 AND p.stock <= 12
      ORDER BY p.stock ASC
      LIMIT 6
    `)
    .all()
    .map((p) => ({ ...p, images: safeJson(p.images_json, []) }));

  res.json({
    kpis: {
      revenue_ngn: revenue,
      total_orders: totalOrders,
      pending_fulfillment: pendingFulfillment,
      total_products: totalProducts,
      low_stock: lowStock,
      total_customers: totalCustomers,
      subscribers,
    },
    revenueByState,
    categoryBreakdown,
    recentOrders,
    lowStockProducts,
  });
});

app.get('/api/admin/orders', requireAdmin(db), (req, res) => {
  const { status } = req.query;
  let rows;
  if (status && status !== 'all') {
    rows = db.prepare('SELECT * FROM orders WHERE order_status = ? ORDER BY created_at DESC').all(String(status));
  } else {
    rows = db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all();
  }
  const itemsStmt = db.prepare('SELECT * FROM order_items WHERE order_id = ?');
  res.json({ orders: rows.map((o) => ({ ...o, items: itemsStmt.all(o.id) })) });
});

app.patch('/api/admin/orders/:id/status', requireAdmin(db), (req, res) => {
  const allowed = ['pending_payment', 'processing', 'packed', 'shipped', 'delivered', 'cancelled'];
  const nextStatus = String(req.body?.order_status || '');
  if (!allowed.includes(nextStatus)) {
    return res.status(400).json({ error: 'Invalid order status.' });
  }
  db.prepare('UPDATE orders SET order_status = ? WHERE id = ?').run(nextStatus, Number(req.params.id));
  const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(Number(req.params.id));
  if (!updated) return res.status(404).json({ error: 'Order not found.' });
  const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(updated.id);
  res.json({ order: { ...updated, items } });
});

app.get('/api/admin/products', requireAdmin(db), (_req, res) => {
  const rows = db
    .prepare(`
      SELECT p.*, c.slug as category_slug, c.name as category_name
      FROM products p
      JOIN categories c ON c.id = p.category_id
      ORDER BY p.id DESC
    `)
    .all();
  res.json({ products: rows.map(formatProduct) });
});

app.post('/api/admin/products', requireAdmin(db), (req, res) => {
  const {
    name,
    subtitle = '',
    category_id,
    description = '',
    price_ngn,
    compare_at_ngn = null,
    stock = 0,
    sku,
    sizes = ['One Size'],
    colors = [],
    images = [],
    badge = '',
    featured = false,
    details = [],
    notes = {},
  } = req.body || {};

  if (!name || !category_id || !price_ngn || !sku) {
    return res.status(400).json({ error: 'Name, category, price, and SKU are required.' });
  }

  let slug = slugify(name);
  const existingSlug = db.prepare('SELECT id FROM products WHERE slug = ?').get(slug);
  if (existingSlug) slug = `${slug}-${Date.now().toString().slice(-4)}`;

  try {
    const info = db
      .prepare(`
        INSERT INTO products (
          slug, name, subtitle, category_id, description, details_json, notes_json,
          price_ngn, compare_at_ngn, stock, sku, sizes_json, colors_json, images_json,
          badge, featured, is_active
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
      `)
      .run(
        slug,
        String(name).trim(),
        String(subtitle).trim(),
        Number(category_id),
        String(description || 'Crafted by araqah.ng.'),
        JSON.stringify(Array.isArray(details) ? details : []),
        JSON.stringify(notes || {}),
        Number(price_ngn),
        compare_at_ngn ? Number(compare_at_ngn) : null,
        Math.max(0, Number(stock || 0)),
        String(sku).trim().toUpperCase(),
        JSON.stringify(Array.isArray(sizes) ? sizes : ['One Size']),
        JSON.stringify(Array.isArray(colors) ? colors : []),
        JSON.stringify(Array.isArray(images) && images.length > 0 ? images : ['/images/prod-oud-lagos.jpg']),
        String(badge || '').trim(),
        featured ? 1 : 0
      );

    const row = db
      .prepare(`
        SELECT p.*, c.slug as category_slug, c.name as category_name
        FROM products p JOIN categories c ON c.id = p.category_id
        WHERE p.id = ?
      `)
      .get(Number(info.lastInsertRowid));
    res.status(201).json({ product: formatProduct(row) });
  } catch (err) {
    res.status(400).json({ error: err.message || 'Could not create product.' });
  }
});

app.put('/api/admin/products/:id', requireAdmin(db), (req, res) => {
  const id = Number(req.params.id);
  const current = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
  if (!current) return res.status(404).json({ error: 'Product not found.' });

  const b = req.body || {};
  try {
    db.prepare(`
      UPDATE products
      SET name = ?, subtitle = ?, category_id = ?, description = ?,
          price_ngn = ?, compare_at_ngn = ?, stock = ?, sku = ?,
          sizes_json = ?, colors_json = ?, images_json = ?,
          badge = ?, featured = ?, is_active = ?
      WHERE id = ?
    `).run(
      b.name !== undefined ? String(b.name).trim() : current.name,
      b.subtitle !== undefined ? String(b.subtitle).trim() : current.subtitle,
      b.category_id !== undefined ? Number(b.category_id) : current.category_id,
      b.description !== undefined ? String(b.description) : current.description,
      b.price_ngn !== undefined ? Number(b.price_ngn) : current.price_ngn,
      b.compare_at_ngn !== undefined ? (b.compare_at_ngn ? Number(b.compare_at_ngn) : null) : current.compare_at_ngn,
      b.stock !== undefined ? Math.max(0, Number(b.stock)) : current.stock,
      b.sku !== undefined ? String(b.sku).trim().toUpperCase() : current.sku,
      b.sizes !== undefined ? JSON.stringify(b.sizes) : current.sizes_json,
      b.colors !== undefined ? JSON.stringify(b.colors) : current.colors_json,
      b.images !== undefined ? JSON.stringify(b.images) : current.images_json,
      b.badge !== undefined ? String(b.badge) : current.badge,
      b.featured !== undefined ? (b.featured ? 1 : 0) : current.featured,
      b.is_active !== undefined ? (b.is_active ? 1 : 0) : current.is_active,
      id
    );

    const row = db
      .prepare(`
        SELECT p.*, c.slug as category_slug, c.name as category_name
        FROM products p JOIN categories c ON c.id = p.category_id
        WHERE p.id = ?
      `)
      .get(id);
    res.json({ product: formatProduct(row) });
  } catch (err) {
    res.status(400).json({ error: err.message || 'Could not update product.' });
  }
});

app.delete('/api/admin/products/:id', requireAdmin(db), (req, res) => {
  const id = Number(req.params.id);
  db.prepare('DELETE FROM products WHERE id = ?').run(id);
  res.json({ ok: true });
});

app.get('/api/admin/customers', requireAdmin(db), (_req, res) => {
  const rows = db
    .prepare(`
      SELECT u.id, u.name, u.email, u.phone, u.default_state, u.created_at,
             COUNT(o.id) as order_count,
             COALESCE(SUM(CASE WHEN o.payment_status = 'paid' THEN o.total_ngn ELSE 0 END), 0) as total_spent_ngn
      FROM users u
      LEFT JOIN orders o ON o.user_id = u.id OR LOWER(o.customer_email) = LOWER(u.email)
      WHERE u.role = 'customer'
      GROUP BY u.id
      ORDER BY total_spent_ngn DESC
    `)
    .all();
  res.json({ customers: rows });
});

// Serve built frontend in production
const distDir = path.join(rootDir, 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('/{*splat}', (_req, res) => {
    res.sendFile('index.html', { root: distDir });
  });
}

app.listen(PORT, () => {
  console.log(`araqah.ng API running on http://localhost:${PORT}`);
});
