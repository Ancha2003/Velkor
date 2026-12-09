import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { DEFAULT_PAGE_CONTENT } from '../src/defaultContent.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
export const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const dbPath = path.resolve(DATA_DIR, 'velkor.db');
export const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    product_type TEXT NOT NULL CHECK (product_type IN ('T-Shirts', 'Lowers')),
    fabric_type TEXT NOT NULL CHECK (fabric_type IN ('NS Terry', '4-Way Lycra NS', 'Nylon Spandex Terry', 'Cotton')),
    price INTEGER NOT NULL CHECK (price >= 1),
    description TEXT NOT NULL,
    colors TEXT NOT NULL,
    sizes TEXT NOT NULL,
    images TEXT NOT NULL,
    in_stock INTEGER NOT NULL DEFAULT 1,
    featured INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS enquiries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT NOT NULL DEFAULT '',
    product_requirement TEXT NOT NULL CHECK (product_requirement IN ('T-Shirts', 'Lowers', 'Both')),
    fabric_preference TEXT NOT NULL,
    estimated_quantity TEXT NOT NULL,
    product_name TEXT NOT NULL DEFAULT '',
    message TEXT NOT NULL DEFAULT '',
    source TEXT NOT NULL DEFAULT 'contact',
    status TEXT NOT NULL DEFAULT 'New' CHECK (status IN ('New', 'Contacted', 'Closed')),
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS site_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS admin_auth (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    admin_id TEXT NOT NULL DEFAULT 'velkor_admin',
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

// Safe migrations for existing databases
const productCols = db.prepare('PRAGMA table_info(products)').all() as { name: string }[];
if (!productCols.some((c) => c.name === 'video_url')) {
  db.exec(`ALTER TABLE products ADD COLUMN video_url TEXT NOT NULL DEFAULT ''`);
}

const adminCols = db.prepare('PRAGMA table_info(admin_auth)').all() as { name: string }[];
if (!adminCols.some((c) => c.name === 'admin_id')) {
  db.exec(`ALTER TABLE admin_auth ADD COLUMN admin_id TEXT NOT NULL DEFAULT 'velkor_admin'`);
}

const SEED_PRODUCTS = [
  {
    slug: 'velkor-core-ns-terry-tshirt',
    name: 'VELKOR Core NS Terry Crew T-Shirt',
    product_type: 'T-Shirts',
    fabric_type: 'NS Terry',
    price: 259,
    description:
      'Breathable loop-back NS Terry knit built for daily sportswear and team bulk orders. Reinforced collar ribbing with subtle VELKOR chest branding.',
    colors: ['Black', 'Charcoal Grey', 'Navy Blue'],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    images: ['/src/assets/images/tshirt_ns_terry_black_1796622987939.jpg'],
    in_stock: 1,
    featured: 1,
  },
  {
    slug: 'velkor-tapered-ns-terry-lower',
    name: 'VELKOR Tapered NS Terry Lower',
    product_type: 'Lowers',
    fabric_type: 'NS Terry',
    price: 279,
    description:
      'Structured NS Terry track pant with deep side pockets, ribbed ankle cuffs, and braided drawcord. Ideal for wholesale retail and gym supply.',
    colors: ['Charcoal Grey', 'Black', 'Navy Blue'],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    images: ['/src/assets/images/lower_terry_charcoal_1796622989465.jpg'],
    in_stock: 1,
    featured: 1,
  },
  {
    slug: 'velkor-aero-4way-lycra-tshirt',
    name: 'VELKOR Aero 4-Way Lycra NS T-Shirt',
    product_type: 'T-Shirts',
    fabric_type: '4-Way Lycra NS',
    price: 269,
    description:
      'High-recovery 4-Way Lycra NS athletic tee offering multi-directional stretch and fast moisture release. Ready for VELKOR or private-label neck tags.',
    colors: ['Navy Blue', 'Black', 'White', 'Olive Green'],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    images: ['/src/assets/images/tshirt_lycra_navy_1796622988703.jpg'],
    in_stock: 1,
    featured: 1,
  },
  {
    slug: 'velkor-pro-4way-lycra-lower',
    name: 'VELKOR Pro 4-Way Lycra NS Track Lower',
    product_type: 'Lowers',
    fabric_type: '4-Way Lycra NS',
    price: 289,
    description:
      'Lightweight 4-Way Lycra NS training lower with zippered utility pockets and articulated knee paneling. Engineered for active movement and bulk durability.',
    colors: ['Olive Green', 'Black', 'Navy Blue', 'Charcoal Grey'],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    images: ['/src/assets/images/lower_lycra_olive_1796622988892.jpg'],
    in_stock: 1,
    featured: 1,
  },
  {
    slug: 'velkor-flex-nylon-spandex-terry-tshirt',
    name: 'VELKOR Flex Nylon Spandex Terry T-Shirt',
    product_type: 'T-Shirts',
    fabric_type: 'Nylon Spandex Terry',
    price: 285,
    description:
      'Smooth-face Nylon Spandex Terry performance T-shirt combining soft interior loops with crisp outer drape. Double-stitched hems for repeat wash cycles.',
    colors: ['Black', 'Navy Blue', 'Charcoal Grey'],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    images: ['/src/assets/images/tshirt_ns_terry_black_1796622987939.jpg'],
    in_stock: 1,
    featured: 0,
  },
  {
    slug: 'velkor-zip-nylon-spandex-terry-lower',
    name: 'VELKOR Zip-Pocket Nylon Spandex Terry Lower',
    product_type: 'Lowers',
    fabric_type: 'Nylon Spandex Terry',
    price: 299,
    description:
      'Heavy-grade Nylon Spandex Terry track pant featuring lock-zipper pockets and high-elasticity waistband. Top wholesale seller for winter and all-season activewear.',
    colors: ['Olive Green', 'Charcoal Grey', 'Black'],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    images: ['/src/assets/images/lower_lycra_olive_1796622988892.jpg'],
    in_stock: 1,
    featured: 0,
  },
  {
    slug: 'velkor-combed-cotton-classic-tshirt',
    name: 'VELKOR Combed Cotton Classic T-Shirt',
    product_type: 'T-Shirts',
    fabric_type: 'Cotton',
    price: 250,
    description:
      'Bio-washed 100% combed cotton crew-neck T-shirt with soft matte hand-feel and breathable everyday comfort. Available for custom screen print or private label.',
    colors: ['Maroon', 'White', 'Black', 'Navy Blue'],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    images: ['/src/assets/images/tshirt_cotton_maroon_1796622988529.jpg'],
    in_stock: 1,
    featured: 1,
  },
  {
    slug: 'velkor-loop-knit-cotton-lower',
    name: 'VELKOR Loop-Knit Cotton Track Lower',
    product_type: 'Lowers',
    fabric_type: 'Cotton',
    price: 295,
    description:
      'Soft-touch cotton loop-knit lower with reinforced crotch gusset and wide elasticated waist. Designed for all-day lounge, travel, and wholesale retail racks.',
    colors: ['Charcoal Grey', 'Black', 'Maroon'],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    images: ['/src/assets/images/lower_terry_charcoal_1796622989465.jpg'],
    in_stock: 1,
    featured: 1,
  },
];

const productCountRow = db.prepare('SELECT COUNT(*) as count FROM products').get() as { count: number };
if (productCountRow.count === 0) {
  const insertProduct = db.prepare(`
    INSERT INTO products (slug, name, product_type, fabric_type, price, description, colors, sizes, images, in_stock, featured)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const seedTx = db.transaction(() => {
    for (const item of SEED_PRODUCTS) {
      insertProduct.run(
        item.slug,
        item.name,
        item.product_type,
        item.fabric_type,
        item.price,
        item.description,
        JSON.stringify(item.colors),
        JSON.stringify(item.sizes),
        JSON.stringify(item.images),
        item.in_stock,
        item.featured,
      );
    }
  });
  seedTx();
}

const DEFAULT_SETTINGS: Record<string, string> = {
  logoUrl: '',
  whatsappNumber: '919214071805',
  contactPhone: '+91 92140 71805',
  contactEmail: 'velkorgarments@gmail.com',
  announcementText:
    'Min 6 Pcs Bulk Order · 10% Bulk Discount (+ GST) · Delivery: 6–10 Days · 7-Day Defect Return',
  heroHeadline: 'VELKOR',
  heroSubheadline: 'T-Shirts & Lowers Manufacturer & Wholesaler',
  heroMediaMode: 'image',
  heroVideoUrl: '',
  heroImages: JSON.stringify([
    '/src/assets/images/hero_velkor_studio_1796622987566.jpg',
    '/src/assets/images/tshirt_lycra_navy_1796622988703.jpg',
    '/src/assets/images/lower_lycra_olive_1796622988892.jpg',
  ]),
  pageContent: JSON.stringify(DEFAULT_PAGE_CONTENT),
};

const insertSetting = db.prepare('INSERT OR IGNORE INTO site_settings (key, value) VALUES (?, ?)');
const settingsTx = db.transaction(() => {
  for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
    insertSetting.run(key, value);
  }
  // Upgrade old initial seed copy if untouched
  db.prepare(
    `UPDATE site_settings SET value = 'VELKOR' WHERE key = 'heroHeadline' AND value = 'VELKOR – T-Shirts & Lowers Manufacturer & Wholesaler'`,
  ).run();
  db.prepare(
    `UPDATE site_settings SET value = 'T-Shirts & Lowers Manufacturer & Wholesaler' WHERE key = 'heroSubheadline' AND value LIKE 'Factory-direct wholesale supply and custom private-label%'`,
  ).run();
  db.prepare(
    `UPDATE site_settings SET value = '919214071805' WHERE key = 'whatsappNumber' AND value = '919800000000'`,
  ).run();
  db.prepare(
    `UPDATE site_settings SET value = '+91 92140 71805' WHERE key = 'contactPhone' AND value = '+91 98000 00000'`,
  ).run();
  db.prepare(
    `UPDATE site_settings SET value = 'velkorgarments@gmail.com' WHERE key = 'contactEmail' AND value = 'sales@velkor.in'`,
  ).run();
  db.prepare(
    `UPDATE site_settings SET value = ? WHERE key = 'announcementText' AND (value = 'Direct Factory Wholesale · MOQ 50 pcs · Private Label Manufacturing' OR value LIKE '%6%–10% Bulk Discount%')`,
  ).run(DEFAULT_SETTINGS.announcementText);

  const pageRow = db.prepare(`SELECT value FROM site_settings WHERE key = 'pageContent'`).get() as
    | { value: string }
    | undefined;
  if (pageRow?.value) {
    try {
      const parsed = JSON.parse(pageRow.value) as typeof DEFAULT_PAGE_CONTENT;
      let changed = false;
      if (
        parsed.policies?.termsSummary?.includes('start from 50 pieces') ||
        parsed.policies?.termsSummary?.includes('6% to 10%') ||
        parsed.policies?.termsSummary?.includes('All orders placed with VELKOR')
      ) {
        parsed.policies = DEFAULT_PAGE_CONTENT.policies;
        changed = true;
      }
      if (
        parsed.wholesale?.turnaroundNote?.includes('24–48 hours dispatch') ||
        parsed.wholesale?.turnaroundNote?.includes('6%–10%') ||
        parsed.wholesale?.heading === 'Custom Manufacturing & Wholesale Program'
      ) {
        parsed.wholesale = DEFAULT_PAGE_CONTENT.wholesale;
        changed = true;
      }
      if (parsed.about?.heading === 'Focused Garment Manufacturing in Basti, Uttar Pradesh') {
        parsed.about = DEFAULT_PAGE_CONTENT.about;
        changed = true;
      }
      if (parsed.contact?.description?.startsWith('Reach out for wholesale orders')) {
        parsed.contact = DEFAULT_PAGE_CONTENT.contact;
        changed = true;
      }
      if (parsed.fabrics?.description?.startsWith('VELKOR manufactures T-Shirts')) {
        parsed.fabrics = DEFAULT_PAGE_CONTENT.fabrics;
        changed = true;
      }
      if (
        parsed.home?.whyItems?.[1]?.subtitle?.includes('50 Pieces') ||
        parsed.home?.whyItems?.[1]?.subtitle?.includes('6%–10%')
      ) {
        parsed.home.whyItems = DEFAULT_PAGE_CONTENT.home.whyItems;
        changed = true;
      }
      if (changed) {
        db.prepare(`UPDATE site_settings SET value = ? WHERE key = 'pageContent'`).run(JSON.stringify(parsed));
      }
    } catch {
      // ignore malformed JSON
    }
  }
});
settingsTx();
