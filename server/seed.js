import { openDatabase } from './db.js';
import { hashPassword } from './auth.js';

export const DEFAULT_SITE_SETTINGS = {
  announcement_text: 'Complimentary nationwide delivery on orders over ₦250,000',
  announcement_code: 'ARAQAH10',
  announcement_code_label: 'for 10% off',
  hero_eyebrow: 'Autumn / Winter Atelier · Lagos & Abuja',
  hero_title: 'Quiet luxury,',
  hero_title_italic: 'rooted in grace.',
  hero_subtitle:
    'Silk-nida modest wear, hand-embroidered kaftans, high-concentration oud extraits, and sculptural home rituals — delivered across Nigeria.',
  hero_cta_label: 'Explore Collection',
  hero_secondary_label: 'Discover Oud',
  hero_image: '/images/hero-editorial.jpg',
  fragrance_eyebrow: 'Fine Perfumery',
  fragrance_title: 'Blended for warmth.',
  fragrance_title_italic: 'Remembered long after.',
  fragrance_body:
    'Every araqah.ng fragrance is macerated for eight weeks in small batches using aged agarwood, Taif rose absolute, crushed green cardamom, and golden amber — engineered for extraordinary longevity in West African warmth.',
  atelier_eyebrow: 'The Lagos Atelier',
  atelier_title: 'Garments & rituals designed to be kept for years.',
  atelier_body:
    'From breathable Korean nida and hand-loomed silk-linen kaftans to solid travertine mabkharas carved with natural veining, every piece leaves our Victoria Island studio inspected, steamed, and nestled in linen-textured keepsake packaging.',
  store_address: '14 Adeola Odeku Street, Victoria Island, Lagos',
  store_phone: '+234 809 000 1234',
  store_email: 'concierge@araqah.ng',
  store_hours: 'Mon – Sat · 10:00am – 7:00pm WAT',
  free_delivery_threshold: '250000',
  footer_tagline:
    'Contemporary Nigerian house of modest luxury, artisanal oud fragrances, and enduring lifestyle objects — crafted with quiet discipline between Victoria Island, Lagos and Abuja.',
};

export function ensureDefaultSettings(db) {
  const stmt = db.prepare('INSERT OR IGNORE INTO site_settings (key, value) VALUES (?, ?)');
  for (const [k, v] of Object.entries(DEFAULT_SITE_SETTINGS)) {
    stmt.run(k, String(v));
  }
}

export function seedDatabase(db) {
  ensureDefaultSettings(db);
  const existingCats = db.prepare('SELECT COUNT(*) as c FROM categories').get().c;
  if (existingCats > 0) {
    return false;
  }

  const insertCat = db.prepare(
    'INSERT INTO categories (slug, name, description, image_url, sort_order) VALUES (?, ?, ?, ?, ?)'
  );

  const cats = [
    [
      'modest-wear',
      'Modest Wear',
      'Architectural silk abayas, pleated silhouettes, and breathable mulberry hijabs designed for quiet grace.',
      '/images/prod-abaya-sand.jpg',
      1,
    ],
    [
      'kaftans-rtw',
      'Kaftans & Ready-to-Wear',
      'Hand-finished kaftans, embroidered resort robes, and tailored contemporary menswear linen sets.',
      '/images/prod-kaftan-ivory.jpg',
      2,
    ],
    [
      'fragrances',
      'Oud & Fragrances',
      'High-concentration extraits de parfum, pure amber attars, and ceremonial Arabian bakhoor blends.',
      '/images/prod-oud-lagos.jpg',
      3,
    ],
    [
      'lifestyle',
      'Home & Lifestyle',
      'Sculptural travertine mabkharas, hand-poured stoneware candles, heirloom prayer mats, and leather goods.',
      '/images/prod-burner.jpg',
      4,
    ],
  ];

  const catIds = {};
  for (const c of cats) {
    const info = insertCat.run(...c);
    catIds[c[0]] = Number(info.lastInsertRowid);
  }

  const insertProd = db.prepare(`
    INSERT INTO products (
      slug, name, subtitle, category_id, description, details_json, notes_json,
      price_ngn, compare_at_ngn, stock, sku, sizes_json, colors_json, images_json,
      badge, featured, is_active, rating_avg, rating_count
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
  `);

  const products = [
    {
      slug: 'amina-silk-abaya-sand',
      name: 'Amina Silk Abaya',
      subtitle: 'Korean Nida & Japanese Silk Blend',
      cat: 'modest-wear',
      description:
        'Cut with generous movement and a fluid drape, the Amina Abaya pairs breathable silk-blend matte satin with hand-rolled cuffs and concealed press studs. Includes a tonal georgette shayla finished with delicate rolled hems.',
      details: [
        'Weightless champagne-sand silk-nida blend',
        'Includes matching full-length tonal hijab',
        'Concealed mother-of-pearl snap front closure',
        'Tailored in our Victoria Island, Lagos atelier',
      ],
      notes: { fabric: '60% Mulberry Silk, 40% Korean Nida', care: 'Dry clean or cold gentle steam', fit: 'Relaxed full length' },
      price: 128000,
      compare: 155000,
      stock: 18,
      sku: 'ARQ-ABY-001',
      sizes: ['52', '54', '56', '58', '60'],
      colors: [
        { name: 'Warm Sand', hex: '#D6C4AE' },
        { name: 'Ivory Cream', hex: '#EFE9DE' },
      ],
      images: ['/images/prod-abaya-sand.jpg', '/images/hero-editorial.jpg'],
      badge: 'Bestseller',
      featured: 1,
      rating: 4.9,
      count: 34,
    },
    {
      slug: 'zaynab-pleated-abaya-noir',
      name: 'Zaynab Pleated Abaya',
      subtitle: 'Sunburst Micro-Pleat Edition',
      cat: 'modest-wear',
      description:
        'Architectural micro-pleats cascade down the back and sleeves of the Zaynab Abaya, delivering effortless evening drama while remaining wonderfully cool for Lagos climates. Finished with slender buttoned cuffs.',
      details: [
        'Fine permanent heat-set micro-pleating',
        'Deep side-seam pockets for everyday ease',
        'Includes coordinating midnight chiffon shayla',
        'Designed for day-to-evening versatility',
      ],
      notes: { fabric: '100% Premium Matte Crepe', care: 'Hang dry, light vertical steam only', fit: 'A-line fluid drape' },
      price: 142000,
      compare: null,
      stock: 14,
      sku: 'ARQ-ABY-002',
      sizes: ['52', '54', '56', '58', '60'],
      colors: [
        { name: 'Midnight Noir', hex: '#181715' },
        { name: 'Espresso', hex: '#3D2E25' },
      ],
      images: ['/images/hero-editorial.jpg', '/images/prod-abaya-sand.jpg'],
      badge: 'New Arrival',
      featured: 1,
      rating: 4.9,
      count: 21,
    },
    {
      slug: 'medina-mulberry-silk-scarf-trio',
      name: 'Medina Silk Scarf Trio',
      subtitle: 'Gift-Boxed Neutral Palette',
      cat: 'modest-wear',
      description:
        'Three heirloom-soft mulberry silk blend scarves curated in our signature desert neutral palette: Champagne Sand, Soft Ivory, and Antique Bronze. Presented in a rigid linen-textured keepsake box ideal for gifting.',
      details: [
        'Set of 3 scarves (200cm × 75cm each)',
        'Soft luminous drape with non-slip finish',
        'Hand-finished rolled edges',
        'Arrives in signature araqah.ng gift box',
      ],
      notes: { fabric: '70% Mulberry Silk, 30% Bamboo Modal', care: 'Hand wash cold with silk soap', fit: 'Generous wrap length' },
      price: 54000,
      compare: 65000,
      stock: 32,
      sku: 'ARQ-ACC-003',
      sizes: ['One Size'],
      colors: [{ name: 'Desert Trio', hex: '#C6B094' }],
      images: ['/images/prod-abaya-sand.jpg'],
      badge: 'Gift Set',
      featured: 0,
      rating: 4.8,
      count: 46,
    },
    {
      slug: 'zaria-embroidered-kaftan-ivory',
      name: 'Zaria Embroidered Kaftan',
      subtitle: 'Hand-Loomed Ivory & Gold Thread',
      cat: 'kaftans-rtw',
      description:
        'An heirloom-inspired silhouette named after the historic craft capital. Cut from lustrous ivory silk-linen and traced with tonal champagne-gold geometric embroidery across the yoke, collar, and sweeping sleeves.',
      details: [
        'Over 14 hours of artisan metallic thread embroidery',
        'Optional inner silk slip included',
        'Breathable natural-fiber lining',
        'Ideal for Eid, nikah ceremonies, and intimate gatherings',
      ],
      notes: { fabric: 'Silk-Linen Organza Blend', care: 'Specialist dry clean', fit: 'Relaxed sculptural cut' },
      price: 165000,
      compare: null,
      stock: 9,
      sku: 'ARQ-KFT-004',
      sizes: ['S', 'M', 'L', 'XL'],
      colors: [
        { name: 'Ivory Gold', hex: '#EAE2D2' },
        { name: 'Warm Stone', hex: '#CFC3B0' },
      ],
      images: ['/images/prod-kaftan-ivory.jpg'],
      badge: 'Limited',
      featured: 1,
      rating: 5.0,
      count: 19,
    },
    {
      slug: 'saffiyah-velvet-kaftan-emerald',
      name: 'Saffiyah Silk Velvet Kaftan',
      subtitle: 'Deep Forest Evening Collection',
      cat: 'kaftans-rtw',
      description:
        'Sumptuous liquid silk velvet in a meditative emerald-forest hue, outlined delicately with muted antique gold piping. Effortlessly commands evening rooms with understated warmth and timeless modesty.',
      details: [
        'Plush yet breathable low-pile silk velvet',
        'Antique brass-gold braided neckline trim',
        'Concealed zip back closure with sash belt',
        'Tailored with French internal seams',
      ],
      notes: { fabric: 'Silk Viscose Velvet', care: 'Dry clean only', fit: 'Structured shoulder, relaxed hem' },
      price: 185000,
      compare: 210000,
      stock: 7,
      sku: 'ARQ-KFT-005',
      sizes: ['S', 'M', 'L', 'XL'],
      colors: [{ name: 'Deep Forest', hex: '#1E3F35' }],
      images: ['/images/prod-kaftan-ivory.jpg'],
      badge: 'Atelier',
      featured: 1,
      rating: 4.9,
      count: 15,
    },
    {
      slug: 'idris-tailored-linen-kaftan-espresso',
      name: 'Idris Linen Kaftan Set',
      subtitle: 'Menswear Two-Piece Resort & Heritage',
      cat: 'kaftans-rtw',
      description:
        'Sharp contemporary Nigerian menswear rendered in heavy Belgian-grade washed linen. Features an invisible placket, minimal tonal chest embroidery, and crisp tapered drawstring trousers tailored for effortless presence.',
      details: [
        'Two-piece tunic and tailored trouser set',
        'Pure heavyweight breathable washed linen',
        'Subtle tonal geometric neck stitching',
        'Side seam welt pockets on both pieces',
      ],
      notes: { fabric: '100% Washed Irish-Style Linen', care: 'Cold wash or dry clean', fit: 'Tailored modern straight fit' },
      price: 118000,
      compare: null,
      stock: 16,
      sku: 'ARQ-MEN-006',
      sizes: ['S', 'M', 'L', 'XL', 'XXL'],
      colors: [
        { name: 'Espresso', hex: '#3D2B22' },
        { name: 'Warm Stone', hex: '#B9AC99' },
      ],
      images: ['/images/prod-agbada-espresso.jpg'],
      badge: 'Menswear',
      featured: 1,
      rating: 4.8,
      count: 27,
    },
    {
      slug: 'kano-heritage-tunic-stone',
      name: 'Kano Heritage Tunic Set',
      subtitle: 'Lightweight Cotton-Linen Blend',
      cat: 'kaftans-rtw',
      description:
        'Inspired by northern architectural minimalism, the Kano Set balances crisp geometry with forgiving ease in warm-stone cotton linen. Built for Friday prayers, travel days, and relaxed dinners alike.',
      details: [
        'Soft pre-shrunk cotton-linen weave',
        'Mandarin collar with horn button closure',
        'Relaxed cropped trouser with ankle slit',
        'Breathable all-season comfort',
      ],
      notes: { fabric: '55% Linen, 45% Organic Cotton', care: 'Machine wash cold gentle', fit: 'Relaxed classic fit' },
      price: 96000,
      compare: 112000,
      stock: 22,
      sku: 'ARQ-MEN-007',
      sizes: ['S', 'M', 'L', 'XL', 'XXL'],
      colors: [{ name: 'Warm Stone', hex: '#C7BAA7' }],
      images: ['/images/prod-agbada-espresso.jpg'],
      badge: '',
      featured: 0,
      rating: 4.7,
      count: 14,
    },
    {
      slug: 'eko-nocturne-extrait-100ml',
      name: 'Eko Nocturne Extrait',
      subtitle: 'Oud, Smoked Amber & Cardamom · 100ml',
      cat: 'fragrances',
      description:
        'Our signature extrait de parfum blended at 32% oil concentration. Opening with bright crushed cardamom and bergamot, Eko Nocturne deepens into velvet rose and aged Assam oud, settling into a hypnotic trail of smoked amber and sandalwood.',
      details: [
        '32% pure parfum oil concentration',
        '12+ hour longevity engineered for warm climates',
        'Heavy amber glass bottle with solid brass cap',
        'Vegan, cruelty-free & IFRA certified',
      ],
      notes: {
        top: 'Green Cardamom, Bergamot Peel, Pink Pepper',
        heart: 'Smoked Oud, Turkish Rose, Incense Tears',
        base: 'Golden Amber, Mysore Sandalwood, Musk',
      },
      price: 95000,
      compare: null,
      stock: 26,
      sku: 'ARQ-FRG-008',
      sizes: ['50ml', '100ml'],
      colors: [{ name: 'Extrait de Parfum', hex: '#7A4A21' }],
      images: ['/images/prod-oud-lagos.jpg'],
      badge: 'Signature',
      featured: 1,
      rating: 5.0,
      count: 68,
    },
    {
      slug: 'taif-rose-saffron-edp',
      name: 'Taif Rose & Saffron',
      subtitle: 'Eau de Parfum · 100ml',
      cat: 'fragrances',
      description:
        'A luminous veil of high-altitude Taif rose wrapped in warm Kashmiri saffron threads and creamy white musk. Radiant, feminine, and refined without ever feeling heavy.',
      details: [
        '24% Eau de Parfum concentration',
        'Hand-macerated for 8 weeks before bottling',
        'Presented in linen embossed presentation box',
        'Travel atomizer compatible neck',
      ],
      notes: {
        top: 'Saffron, White Peach, Bergamot',
        heart: 'Taif Rose Absolute, Geranium, Jasmine Sambac',
        base: 'White Musk, Soft Cashmeran, Vanilla Bean',
      },
      price: 88000,
      compare: 102000,
      stock: 19,
      sku: 'ARQ-FRG-009',
      sizes: ['50ml', '100ml'],
      colors: [{ name: 'Eau de Parfum', hex: '#D8A89E' }],
      images: ['/images/prod-perfume-rose.jpg'],
      badge: 'Bestseller',
      featured: 1,
      rating: 4.9,
      count: 42,
    },
    {
      slug: 'sahara-amber-oud-oil',
      name: 'Sahara Amber Oud Oil',
      subtitle: 'Alcohol-Free Pure Attar · 15ml',
      cat: 'fragrances',
      description:
        'Rich golden attar crafted without a single drop of alcohol. One touch from the antique brass wand melts seamlessly into skin, radiating resinous amber, honeyed labdanum, and whisper-soft oud wood all day.',
      details: [
        '100% alcohol-free pure botanical oil',
        'Cut-glass crystal flacon with glass applicator',
        'Perfect base layer beneath any eau de parfum',
        'Lasts 16+ hours with intimate sillage',
      ],
      notes: {
        top: 'Wild Honey, Labdanum Resin',
        heart: 'Aged Cambodian Oud, Myrrh',
        base: 'Dark Ambergris Accord, Cedarwood',
      },
      price: 72000,
      compare: null,
      stock: 21,
      sku: 'ARQ-FRG-010',
      sizes: ['6ml', '15ml'],
      colors: [{ name: 'Pure Attar', hex: '#C08A3E' }],
      images: ['/images/prod-oud-lagos.jpg'],
      badge: 'Alcohol-Free',
      featured: 0,
      rating: 4.9,
      count: 31,
    },
    {
      slug: 'royal-oud-bakhoor-chips',
      name: 'Royal Oud Bakhoor',
      subtitle: 'Infused Agarwood Chips · 60g',
      cat: 'fragrances',
      description:
        'Fragrant dark agarwood chips slow-steeped in pure rose oil, sandalwood, musk, and ambergris. Releases warm, welcoming tendrils of heritage smoke that perfume living rooms, linen wardrobes, and evening gatherings.',
      details: [
        '60g hand-selected agarwood chips',
        'Steeped in pure botanical attar oils',
        'Clean slow burn with rich resinous aroma',
        'Sealed airtight smoked-amber jar',
      ],
      notes: {
        top: 'Saffron, Rose Water',
        heart: 'Agarwood, Frankincense, Clove Bud',
        base: 'Dark Amber, Creamy Sandalwood',
      },
      price: 38000,
      compare: null,
      stock: 35,
      sku: 'ARQ-FRG-011',
      sizes: ['60g', '120g'],
      colors: [{ name: 'Reserve Blend', hex: '#4A3728' }],
      images: ['/images/prod-burner.jpg'],
      badge: '',
      featured: 0,
      rating: 4.8,
      count: 23,
    },
    {
      slug: 'travertine-brass-mabkhara',
      name: 'Travertine Mabkhara Burner',
      subtitle: 'Solid Honed Stone & Brushed Brass',
      cat: 'lifestyle',
      description:
        'Carved from natural porous travertine and topped with a removable brushed brass charcoal chamber. Designed as a sculptural architectural object that honors daily incense rituals.',
      details: [
        'Hand-turned natural travertine marble base',
        'Heat-safe removable brushed brass insert',
        'Includes matching brass incense tongs',
        'Each piece features unique organic veining',
      ],
      notes: { material: 'Honed Travertine & Solid Brass', dimensions: '13cm H × 9cm W', care: 'Wipe stone dry with soft cloth' },
      price: 68000,
      compare: 79000,
      stock: 15,
      sku: 'ARQ-HOM-012',
      sizes: ['Standard'],
      colors: [{ name: 'Sandstone / Brass', hex: '#D8CDBB' }],
      images: ['/images/prod-burner.jpg'],
      badge: 'Signature',
      featured: 1,
      rating: 4.9,
      count: 29,
    },
    {
      slug: 'sandalwood-fig-soy-candle',
      name: 'Sandalwood & Fig Candle',
      subtitle: 'Hand-Poured Stoneware Vessel · 320g',
      cat: 'lifestyle',
      description:
        'Slow-burning coconut and soy wax poured into a reusable matte ceramic stoneware vessel. Fills quiet mornings with crisp green fig leaf, creamy coconut milk, and soft Australian sandalwood.',
      details: [
        '65-hour clean cotton-wick burn time',
        '100% natural soy & coconut wax blend',
        'Phthalate-free fine fragrance oils',
        'Reusable artisan matte ceramic cup',
      ],
      notes: {
        top: 'Green Fig Leaf, Bergamot',
        heart: 'White Tea, Coconut Milk',
        base: 'Creamy Sandalwood, Soft Cedar',
      },
      price: 42000,
      compare: null,
      stock: 28,
      sku: 'ARQ-HOM-013',
      sizes: ['320g'],
      colors: [{ name: 'Alabaster Matte', hex: '#EAE5DB' }],
      images: ['/images/prod-burner.jpg'],
      badge: '',
      featured: 0,
      rating: 4.8,
      count: 17,
    },
    {
      slug: 'heirloom-woven-prayer-mat',
      name: 'Heirloom Woven Prayer Mat',
      subtitle: 'Padded Chenille & Antique Gold Trim',
      cat: 'lifestyle',
      description:
        'Thoughtfully cushioned for serene comfort, our signature prayer mat is woven in warm sandstone chenille with tonal architectural arch motifs and hand-knotted tassels. Paired with matching tasbih pouch.',
      details: [
        'Extra-plush 10mm memory-foam inner cushion',
        'Minimalist woven geometric mihrab motif',
        'Non-slip suede backing for marble/tile floors',
        'Includes matching drawstring linen carry bag',
      ],
      notes: { material: 'Turkish Cotton Chenille', dimensions: '120cm × 70cm', care: 'Spot clean or gentle cold wash' },
      price: 58000,
      compare: null,
      stock: 24,
      sku: 'ARQ-HOM-014',
      sizes: ['Standard'],
      colors: [
        { name: 'Warm Sand', hex: '#DACAB5' },
        { name: 'Sage Mist', hex: '#9DA394' },
      ],
      images: ['/images/prod-kaftan-ivory.jpg'],
      badge: 'New Arrival',
      featured: 0,
      rating: 5.0,
      count: 38,
    },
    {
      slug: 'structured-leather-tote-cognac',
      name: 'Vela Structured Leather Tote',
      subtitle: 'Full-Grain Vegetable-Tanned Leather',
      cat: 'lifestyle',
      description:
        'Refined daily architecture crafted from supple cognac full-grain leather with brushed antique brass hardware, raw suede interior lining, and spacious compartments sized comfortably for a 15-inch laptop.',
      details: [
        '100% ethically sourced full-grain leather',
        'Interior zipped pocket & slip organizers',
        'Magnetic bridge closure with protective feet',
        'Develops a rich warm patina over time',
      ],
      notes: { material: 'Full-Grain Calfskin & Suede', dimensions: '38cm W × 29cm H × 14cm D', care: 'Store in included cotton dust bag' },
      price: 155000,
      compare: 180000,
      stock: 11,
      sku: 'ARQ-ACC-015',
      sizes: ['One Size'],
      colors: [
        { name: 'Cognac', hex: '#8C5230' },
        { name: 'Espresso', hex: '#30231B' },
      ],
      images: ['/images/prod-agbada-espresso.jpg'],
      badge: 'Atelier',
      featured: 0,
      rating: 4.9,
      count: 12,
    },
  ];

  const prodIds = {};
  for (const p of products) {
    const info = insertProd.run(
      p.slug,
      p.name,
      p.subtitle,
      catIds[p.cat],
      p.description,
      JSON.stringify(p.details),
      JSON.stringify(p.notes),
      p.price,
      p.compare,
      p.stock,
      p.sku,
      JSON.stringify(p.sizes),
      JSON.stringify(p.colors),
      JSON.stringify(p.images),
      p.badge,
      p.featured,
      p.rating,
      p.count
    );
    prodIds[p.slug] = Number(info.lastInsertRowid);
  }

  // Promo codes
  const insertPromo = db.prepare(
    'INSERT INTO promo_codes (code, discount_type, discount_value, min_order_ngn, active) VALUES (?, ?, ?, ?, 1)'
  );
  insertPromo.run('ARAQAH10', 'percent', 10, 50000);
  insertPromo.run('LAGOSVIP', 'fixed', 15000, 120000);

  // Users (Admin + Demo Customer)
  const insertUser = db.prepare(
    'INSERT INTO users (name, email, phone, password_hash, role, default_state, default_city, default_address) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  );
  insertUser.run(
    'Amina Adeyemi',
    'admin@araqah.ng',
    '+234 809 000 1234',
    hashPassword('Admin1234!'),
    'admin',
    'Lagos',
    'Victoria Island',
    '14 Adeola Odeku Street, Victoria Island'
  );
  const custInfo = insertUser.run(
    'Zainab Bello',
    'zainab@example.com',
    '+234 803 555 0198',
    hashPassword('Customer123!'),
    'customer',
    'FCT - Abuja',
    'Maitama',
    '22 Danube Street, Maitama'
  );
  const custId = Number(custInfo.lastInsertRowid);

  // Sample Reviews
  const insertReview = db.prepare(
    'INSERT INTO reviews (product_id, user_id, author_name, rating, title, comment, verified) VALUES (?, ?, ?, ?, ?, ?, ?)'
  );
  insertReview.run(
    prodIds['amina-silk-abaya-sand'],
    custId,
    'Zainab B.',
    5,
    'The drape is unreal',
    'Wore this to my sister’s nikah in Abuja and received endless compliments. The silk-nida stays cool even in the afternoon sun and the matching hijab sits effortlessly.',
    1
  );
  insertReview.run(
    prodIds['amina-silk-abaya-sand'],
    null,
    'Halima O.',
    5,
    'Quiet luxury at its finest',
    'Packaging alone feels like unwrapping a gift from Dubai or Paris, yet tailored right here in Lagos. Definitely coming back for the Noir version.',
    1
  );
  insertReview.run(
    prodIds['eko-nocturne-extrait-100ml'],
    null,
    'Tunde A.',
    5,
    'Easily my signature scent now',
    'Lasts all day through Lagos humidity. Warm, woody, subtle cardamom opening — expensive without being overpowering.',
    1
  );
  insertReview.run(
    prodIds['zaria-embroidered-kaftan-ivory'],
    null,
    'Maryam K.',
    5,
    'Exquisite embroidery',
    'The threadwork along the neckline is so delicate and neat. Delivery to Kano arrived in 3 days well protected in a garment bag.',
    1
  );
  insertReview.run(
    prodIds['travertine-brass-mabkhara'],
    null,
    'Damilola S.',
    5,
    'Elevates our entire living room',
    'Heavy natural stone with beautiful brass finishing. Looks stunning on our coffee table even when not burning bakhoor.',
    1
  );

  // Seed historical orders for rich admin dashboard
  const insertOrder = db.prepare(`
    INSERT INTO orders (
      order_number, user_id, customer_name, customer_email, customer_phone,
      shipping_state, shipping_city, shipping_address, shipping_landmark,
      delivery_method, promo_code, subtotal_ngn, discount_ngn, shipping_ngn, total_ngn,
      payment_status, payment_method, payment_reference, order_status, created_at, paid_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now', ?), datetime('now', ?))
  `);
  const insertOrderItem = db.prepare(`
    INSERT INTO order_items (
      order_id, product_id, product_name, product_image, sku, size, color,
      unit_price_ngn, quantity, line_total_ngn
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const sampleOrders = [
    {
      num: 'ARQ-26-8K2M1P',
      uid: custId,
      name: 'Zainab Bello',
      email: 'zainab@example.com',
      phone: '+234 803 555 0198',
      state: 'FCT - Abuja',
      city: 'Maitama',
      address: '22 Danube Street, Maitama',
      landmark: 'Opposite Transcorp Gate',
      method: 'standard',
      promo: 'ARAQAH10',
      sub: 223000,
      disc: 22300,
      ship: 7500,
      tot: 208200,
      pstat: 'paid',
      pmethod: 'paystack_card',
      pref: 'PSK_ARQ_SEED_1001',
      ostat: 'delivered',
      daysAgo: '-14 days',
      items: [
        { slug: 'amina-silk-abaya-sand', name: 'Amina Silk Abaya', img: '/images/prod-abaya-sand.jpg', sku: 'ARQ-ABY-001', size: '56', color: 'Warm Sand', price: 128000, qty: 1 },
        { slug: 'eko-nocturne-extrait-100ml', name: 'Eko Nocturne Extrait', img: '/images/prod-oud-lagos.jpg', sku: 'ARQ-FRG-008', size: '100ml', color: 'Extrait de Parfum', price: 95000, qty: 1 },
      ],
    },
    {
      num: 'ARQ-26-4N7R9L',
      uid: null,
      name: 'Ibrahim Musa',
      email: 'ibrahim.m@example.com',
      phone: '+234 812 440 8821',
      state: 'Lagos',
      city: 'Lekki Phase 1',
      address: '7 Admiralty Road, Lekki Phase 1',
      landmark: 'Near Ebeano Supermarket',
      method: 'express',
      promo: '',
      sub: 213000,
      disc: 0,
      ship: 8500,
      tot: 221500,
      pstat: 'paid',
      pmethod: 'paystack_transfer',
      pref: 'PSK_ARQ_SEED_1002',
      ostat: 'shipped',
      daysAgo: '-4 days',
      items: [
        { slug: 'idris-tailored-linen-kaftan-espresso', name: 'Idris Linen Kaftan Set', img: '/images/prod-agbada-espresso.jpg', sku: 'ARQ-MEN-006', size: 'L', color: 'Espresso', price: 118000, qty: 1 },
        { slug: 'eko-nocturne-extrait-100ml', name: 'Eko Nocturne Extrait', img: '/images/prod-oud-lagos.jpg', sku: 'ARQ-FRG-008', size: '100ml', color: 'Extrait de Parfum', price: 95000, qty: 1 },
      ],
    },
    {
      num: 'ARQ-26-9T3W5C',
      uid: null,
      name: 'Folake Ogunleye',
      email: 'folake.og@example.com',
      phone: '+234 805 229 3104',
      state: 'Lagos',
      city: 'Ikoyi',
      address: '18 Bourdillon Road, Old Ikoyi',
      landmark: 'Gate 2',
      method: 'standard',
      promo: '',
      sub: 307000,
      disc: 0,
      ship: 0,
      tot: 307000,
      pstat: 'paid',
      pmethod: 'paystack_card',
      pref: 'PSK_ARQ_SEED_1003',
      ostat: 'processing',
      daysAgo: '-1 day',
      items: [
        { slug: 'zaria-embroidered-kaftan-ivory', name: 'Zaria Embroidered Kaftan', img: '/images/prod-kaftan-ivory.jpg', sku: 'ARQ-KFT-004', size: 'M', color: 'Ivory Gold', price: 165000, qty: 1 },
        { slug: 'zaynab-pleated-abaya-noir', name: 'Zaynab Pleated Abaya', img: '/images/hero-editorial.jpg', sku: 'ARQ-ABY-002', size: '56', color: 'Midnight Noir', price: 142000, qty: 1 },
      ],
    },
    {
      num: 'ARQ-26-2H6D4X',
      uid: null,
      name: 'Chidinma Okafor',
      email: 'chidinma@example.com',
      phone: '+234 809 771 4520',
      state: 'Rivers',
      city: 'Port Harcourt',
      address: '9 Tombia Street, GRA Phase 2',
      landmark: 'Behind Genesis',
      method: 'standard',
      promo: '',
      sub: 198000,
      disc: 0,
      ship: 7500,
      tot: 205500,
      pstat: 'paid',
      pmethod: 'paystack_ussd',
      pref: 'PSK_ARQ_SEED_1004',
      ostat: 'delivered',
      daysAgo: '-9 days',
      items: [
        { slug: 'travertine-brass-mabkhara', name: 'Travertine Mabkhara Burner', img: '/images/prod-burner.jpg', sku: 'ARQ-HOM-012', size: 'Standard', color: 'Sandstone / Brass', price: 68000, qty: 1 },
        { slug: 'taif-rose-saffron-edp', name: 'Taif Rose & Saffron', img: '/images/prod-perfume-rose.jpg', sku: 'ARQ-FRG-009', size: '100ml', color: 'Eau de Parfum', price: 88000, qty: 1 },
        { slug: 'sandalwood-fig-soy-candle', name: 'Sandalwood & Fig Candle', img: '/images/prod-burner.jpg', sku: 'ARQ-HOM-013', size: '320g', color: 'Alabaster Matte', price: 42000, qty: 1 },
      ],
    },
    {
      num: 'ARQ-26-7B5V2Q',
      uid: null,
      name: 'Sadiq Abdullahi',
      email: 'sadiq.a@example.com',
      phone: '+234 802 918 6610',
      state: 'Kano',
      city: 'Nasarawa GRA',
      address: '15 Lodge Road, Nasarawa GRA',
      landmark: 'Close to Emir Palace Rd',
      method: 'standard',
      promo: '',
      sub: 168000,
      disc: 0,
      ship: 9500,
      tot: 177500,
      pstat: 'paid',
      pmethod: 'paystack_transfer',
      pref: 'PSK_ARQ_SEED_1005',
      ostat: 'delivered',
      daysAgo: '-21 days',
      items: [
        { slug: 'sahara-amber-oud-oil', name: 'Sahara Amber Oud Oil', img: '/images/prod-oud-lagos.jpg', sku: 'ARQ-FRG-010', size: '15ml', color: 'Pure Attar', price: 72000, qty: 1 },
        { slug: 'kano-heritage-tunic-stone', name: 'Kano Heritage Tunic Set', img: '/images/prod-agbada-espresso.jpg', sku: 'ARQ-MEN-007', size: 'L', color: 'Warm Stone', price: 96000, qty: 1 },
      ],
    },
  ];

  for (const o of sampleOrders) {
    const info = insertOrder.run(
      o.num,
      o.uid,
      o.name,
      o.email,
      o.phone,
      o.state,
      o.city,
      o.address,
      o.landmark,
      o.method,
      o.promo,
      o.sub,
      o.disc,
      o.ship,
      o.tot,
      o.pstat,
      o.pmethod,
      o.pref,
      o.ostat,
      o.daysAgo,
      o.daysAgo
    );
    const orderId = Number(info.lastInsertRowid);
    for (const item of o.items) {
      insertOrderItem.run(
        orderId,
        prodIds[item.slug],
        item.name,
        item.img,
        item.sku,
        item.size,
        item.color,
        item.price,
        item.qty,
        item.price * item.qty
      );
    }
  }

  return true;
}

// Allow direct execution: node server/seed.js
const isDirect = process.argv[1] && process.argv[1].endsWith('seed.js');
if (isDirect) {
  const db = openDatabase();
  const seeded = seedDatabase(db);
  console.log(seeded ? 'Database seeded successfully.' : 'Database already seeded.');
}
