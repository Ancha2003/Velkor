import 'dotenv/config';
import crypto from 'crypto';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import fs from 'fs';
import multer from 'multer';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { db, UPLOADS_DIR } from './server/db.ts';
import { DEFAULT_PAGE_CONTENT } from './src/defaultContent.ts';
import type { PageContent } from './src/types.ts';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;

const ALLOWED_PRODUCT_TYPES = new Set(['T-Shirts', 'Lowers']);
const ALLOWED_FABRICS = new Set(['NS Terry', '4-Way Lycra NS', 'Nylon Spandex Terry', 'Cotton']);
const ALLOWED_SIZES = new Set(['S', 'M', 'L', 'XL', 'XXL']);
const ALLOWED_REQUIREMENTS = new Set(['T-Shirts', 'Lowers', 'Both']);
const ALLOWED_STATUSES = new Set(['New', 'Contacted', 'Closed']);

interface ProductRow {
  id: number;
  slug: string;
  name: string;
  product_type: string;
  fabric_type: string;
  price: number;
  description: string;
  colors: string;
  sizes: string;
  images: string;
  video_url: string;
  in_stock: number;
  featured: number;
  created_at: string;
  updated_at: string;
}

interface EnquiryRow {
  id: number;
  customer_name: string;
  phone: string;
  email: string;
  product_requirement: string;
  fabric_preference: string;
  estimated_quantity: string;
  product_name: string;
  message: string;
  source: string;
  status: string;
  created_at: string;
}

function serializeProduct(row: ProductRow) {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    productType: row.product_type,
    fabricType: row.fabric_type,
    price: row.price,
    description: row.description,
    colors: JSON.parse(row.colors) as string[],
    sizes: JSON.parse(row.sizes) as string[],
    images: JSON.parse(row.images) as string[],
    videoUrl: row.video_url || '',
    inStock: Boolean(row.in_stock),
    featured: Boolean(row.featured),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function serializeEnquiry(row: EnquiryRow) {
  return {
    id: row.id,
    customerName: row.customer_name,
    phone: row.phone,
    email: row.email,
    productRequirement: row.product_requirement,
    fabricPreference: row.fabric_preference,
    estimatedQuantity: row.estimated_quantity,
    productName: row.product_name,
    message: row.message,
    source: row.source,
    status: row.status,
    createdAt: row.created_at,
  };
}

function mergePageContent(rawJson: string | undefined): PageContent {
  if (!rawJson) return DEFAULT_PAGE_CONTENT;
  try {
    const parsed = JSON.parse(rawJson) as Partial<PageContent>;
    return {
      home: { ...DEFAULT_PAGE_CONTENT.home, ...(parsed.home || {}) },
      about: { ...DEFAULT_PAGE_CONTENT.about, ...(parsed.about || {}) },
      wholesale: { ...DEFAULT_PAGE_CONTENT.wholesale, ...(parsed.wholesale || {}) },
      contact: { ...DEFAULT_PAGE_CONTENT.contact, ...(parsed.contact || {}) },
      fabrics: {
        ...DEFAULT_PAGE_CONTENT.fabrics,
        ...(parsed.fabrics || {}),
        specs: {
          ...DEFAULT_PAGE_CONTENT.fabrics.specs,
          ...(parsed.fabrics?.specs || {}),
        },
      },
      policies: { ...DEFAULT_PAGE_CONTENT.policies, ...(parsed.policies || {}) },
    };
  } catch {
    return DEFAULT_PAGE_CONTENT;
  }
}

function getSettingsMap() {
  const rows = db.prepare('SELECT key, value FROM site_settings').all() as { key: string; value: string }[];
  const raw: Record<string, string> = {};
  for (const row of rows) {
    raw[row.key] = row.value;
  }
  let heroImages: string[] = [
    '/src/assets/images/hero_velkor_studio_1796622987566.jpg',
    '/src/assets/images/tshirt_lycra_navy_1796622988703.jpg',
    '/src/assets/images/lower_lycra_olive_1796622988892.jpg',
  ];
  if (raw.heroImages) {
    try {
      const parsed = JSON.parse(raw.heroImages);
      if (Array.isArray(parsed)) {
        const valid = parsed.filter((u): u is string => typeof u === 'string' && isSafeImageUrl(u));
        if (valid.length > 0) heroImages = valid;
      }
    } catch {
      // keep default heroImages
    }
  }
  return {
    logoUrl: isSafeImageUrl(raw.logoUrl || '') ? (raw.logoUrl || '').trim() : '',
    whatsappNumber: raw.whatsappNumber || '919214071805',
    contactPhone: raw.contactPhone || '+91 92140 71805',
    contactEmail: raw.contactEmail || 'velkorgarments@gmail.com',
    announcementText: raw.announcementText || 'Direct Factory Wholesale · MOQ 50 pcs · Private Label Manufacturing',
    heroHeadline: raw.heroHeadline || 'VELKOR',
    heroSubheadline: raw.heroSubheadline || 'T-Shirts & Lowers Manufacturer & Wholesaler',
    heroMediaMode: raw.heroMediaMode === 'video' ? 'video' : 'image',
    heroVideoUrl: raw.heroVideoUrl || '',
    heroImages,
    pageContent: mergePageContent(raw.pageContent),
  };
}

function isSafeImageUrl(url: string): boolean {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/src/assets/') || trimmed.startsWith('/uploads/')) {
    return !trimmed.includes('..');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function makeSlug(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return `${base || 'velkor-product'}-${crypto.randomBytes(3).toString('hex')}`;
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasswordHash(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, hexHash] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(hexHash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function verifyEnvPassword(candidate: string, envPassword: string): boolean {
  const a = Buffer.from(candidate, 'utf8');
  const b = Buffer.from(envPassword, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function signSessionToken(): string {
  const payload = JSON.stringify({
    role: 'admin',
    exp: Date.now() + SESSION_TTL_MS,
    nonce: crypto.randomBytes(8).toString('hex'),
  });
  const encoded = Buffer.from(payload, 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifySessionToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig, 'utf8');
  const expBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return false;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return parsed.role === 'admin' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  const token = header.slice(7).trim();
  if (!verifySessionToken(token)) {
    res.status(401).json({ error: 'Session expired or invalid' });
    return;
  }
  next();
}

const uploadStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const extMap: Record<string, string> = {
      'image/jpeg': '.jpg',
      'image/png': '.png',
      'image/webp': '.webp',
      'video/mp4': '.mp4',
      'video/webm': '.webm',
    };
    const ext = extMap[file.mimetype] || '.jpg';
    const filename = `velkor-${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
    const resolved = path.resolve(UPLOADS_DIR, filename);
    if (!resolved.startsWith(UPLOADS_DIR + path.sep)) {
      cb(new Error('Invalid upload path'), '');
      return;
    }
    cb(null, filename);
  },
});

const uploadMiddleware = multer({
  storage: uploadStorage,
  limits: { fileSize: 5 * 1024 * 1024, files: 6 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === 'image/jpeg' || file.mimetype === 'image/png' || file.mimetype === 'image/webp') {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, PNG, and WebP images are allowed'));
    }
  },
});

const uploadMediaMiddleware = multer({
  storage: uploadStorage,
  limits: { fileSize: 30 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (
      file.mimetype === 'video/mp4' ||
      file.mimetype === 'video/webm' ||
      file.mimetype === 'image/jpeg' ||
      file.mimetype === 'image/png' ||
      file.mimetype === 'image/webp'
    ) {
      cb(null, true);
    } else {
      cb(new Error('Only MP4, WebM videos or JPG, PNG, WebP images are allowed'));
    }
  },
});

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  app.use('/uploads', express.static(UPLOADS_DIR));

  // Public API: Products
  app.get('/api/products', (_req, res) => {
    const rows = db.prepare('SELECT * FROM products ORDER BY featured DESC, id DESC').all() as ProductRow[];
    res.json({ products: rows.map(serializeProduct) });
  });

  // Public API: Settings
  app.get('/api/settings', (_req, res) => {
    res.json({ settings: getSettingsMap() });
  });

  // Public API: Submit Enquiry
  app.post('/api/enquiries', (req, res) => {
    const body = req.body as Record<string, unknown>;
    const customerName = typeof body.customerName === 'string' ? body.customerName.trim() : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const productRequirement =
      typeof body.productRequirement === 'string' && ALLOWED_REQUIREMENTS.has(body.productRequirement)
        ? body.productRequirement
        : 'Both';
    const fabricPreference =
      typeof body.fabricPreference === 'string' && body.fabricPreference.trim()
        ? body.fabricPreference.trim().slice(0, 80)
        : 'Mixed / All Fabrics';
    const estimatedQuantity =
      typeof body.estimatedQuantity === 'string' && body.estimatedQuantity.trim()
        ? body.estimatedQuantity.trim().slice(0, 60)
        : '50+ pcs';
    const productName = typeof body.productName === 'string' ? body.productName.trim().slice(0, 120) : '';
    const message = typeof body.message === 'string' ? body.message.trim().slice(0, 1500) : '';
    const source =
      body.source === 'wholesale' || body.source === 'product' || body.source === 'contact'
        ? body.source
        : 'contact';

    if (customerName.length < 2 || customerName.length > 100) {
      res.status(400).json({ error: 'Please enter a valid customer or business name.' });
      return;
    }
    if (phone.length < 7 || phone.length > 25) {
      res.status(400).json({ error: 'Please enter a valid phone or WhatsApp number.' });
      return;
    }

    const result = db
      .prepare(
        `INSERT INTO enquiries (
          customer_name, phone, email, product_requirement, fabric_preference,
          estimated_quantity, product_name, message, source, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'New')`,
      )
      .run(
        customerName,
        phone,
        email.slice(0, 120),
        productRequirement,
        fabricPreference,
        estimatedQuantity,
        productName,
        message,
        source,
      );

    const created = db.prepare('SELECT * FROM enquiries WHERE id = ?').get(result.lastInsertRowid) as EnquiryRow;
    res.status(201).json({ enquiry: serializeEnquiry(created) });
  });

  // Simple in-memory rate limit for admin login attempts
  const loginAttempts = new Map<string, { count: number; resetAt: number }>();
  const LOGIN_WINDOW_MS = 15 * 60 * 1000;
  const MAX_LOGIN_ATTEMPTS = 10;

  // Admin Auth Status
  app.get('/api/admin/auth-status', (_req, res) => {
    const envPass = (process.env.ADMIN_PASSWORD || '').trim();
    const row = db.prepare('SELECT id FROM admin_auth WHERE id = 1').get() as
      | { id: number }
      | undefined;
    const configured = Boolean(envPass) || Boolean(row);
    res.json({
      configured,
      needsSetup: !IS_PROD && !configured,
      envManaged: Boolean(envPass),
      adminIdHint: !IS_PROD && !configured ? 'velkor_admin' : '',
    });
  });

  // First-Run Admin ID & Password Setup (preview/local only; disabled in production)
  app.post('/api/admin/setup', (req, res) => {
    if (IS_PROD) {
      res.status(403).json({
        error: 'Public setup is disabled in production. Set ADMIN_ID and ADMIN_PASSWORD in hosting Environment Variables.',
      });
      return;
    }
    const envPass = (process.env.ADMIN_PASSWORD || '').trim();
    if (envPass) {
      res.status(403).json({ error: 'Admin login is managed via environment configuration.' });
      return;
    }
    const existing = db.prepare('SELECT id FROM admin_auth WHERE id = 1').get() as { id: number } | undefined;
    if (existing) {
      res.status(403).json({ error: 'Admin login has already been configured.' });
      return;
    }
    const rawId = typeof req.body?.adminId === 'string' ? req.body.adminId.trim() : 'velkor_admin';
    const adminId = rawId || 'velkor_admin';
    if (!/^[a-zA-Z0-9_.-]{3,40}$/.test(adminId)) {
      res.status(400).json({ error: 'Admin ID must be 3–40 letters, numbers, underscores, or dots.' });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Password must be at least 8 characters.' });
      return;
    }
    const hashed = hashPassword(password);
    db.prepare('INSERT INTO admin_auth (id, admin_id, password_hash) VALUES (1, ?, ?)').run(adminId, hashed);
    const token = signSessionToken();
    res.status(201).json({ token, adminId });
  });

  // Admin Login (requires Admin ID + Password)
  app.post('/api/admin/login', (req, res) => {
    const clientIp = req.ip || 'unknown';
    const now = Date.now();
    const record = loginAttempts.get(clientIp);
    if (record && record.resetAt > now && record.count >= MAX_LOGIN_ATTEMPTS) {
      res.status(429).json({ error: 'Too many failed login attempts. Please wait 15 minutes and try again.' });
      return;
    }

    const adminIdInput = typeof req.body?.adminId === 'string' ? req.body.adminId.trim() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!adminIdInput || !password) {
      res.status(400).json({ error: 'Please enter both Admin ID and Password.' });
      return;
    }

    const recordFailure = () => {
      const curr = loginAttempts.get(clientIp);
      if (!curr || curr.resetAt <= now) {
        loginAttempts.set(clientIp, { count: 1, resetAt: now + LOGIN_WINDOW_MS });
      } else {
        curr.count += 1;
      }
    };

    const envPass = (process.env.ADMIN_PASSWORD || '').trim();
    const envId = (process.env.ADMIN_ID || 'velkor_admin').trim();
    if (envPass) {
      if (!verifyEnvPassword(adminIdInput, envId) || !verifyEnvPassword(password, envPass)) {
        recordFailure();
        res.status(401).json({ error: 'Invalid Admin ID or Password.' });
        return;
      }
      loginAttempts.delete(clientIp);
      res.json({ token: signSessionToken(), adminId: envId });
      return;
    }

    const row = db.prepare('SELECT admin_id, password_hash FROM admin_auth WHERE id = 1').get() as
      | { admin_id: string; password_hash: string }
      | undefined;
    if (!row) {
      res.status(IS_PROD ? 503 : 400).json({
        error: IS_PROD
          ? 'Admin login is not configured yet. Add ADMIN_ID and ADMIN_PASSWORD in Render Environment Variables.'
          : 'Admin account is not set up yet.',
      });
      return;
    }
    const storedId = row.admin_id || 'velkor_admin';
    if (!verifyEnvPassword(adminIdInput, storedId) || !verifyPasswordHash(password, row.password_hash)) {
      recordFailure();
      res.status(401).json({ error: 'Invalid Admin ID or Password.' });
      return;
    }
    loginAttempts.delete(clientIp);
    res.json({ token: signSessionToken(), adminId: storedId });
  });

  // Change Admin ID & Password (Authenticated)
  app.post('/api/admin/change-credentials', requireAdmin, (req, res) => {
    const envPass = (process.env.ADMIN_PASSWORD || '').trim();
    if (envPass) {
      res.status(400).json({
        error: 'Login is managed by server environment variables (ADMIN_ID / ADMIN_PASSWORD). Update them in hosting secrets.',
      });
      return;
    }

    const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newAdminId = typeof req.body?.newAdminId === 'string' ? req.body.newAdminId.trim() : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

    if (!currentPassword || !newAdminId || !newPassword) {
      res.status(400).json({ error: 'All fields are required.' });
      return;
    }
    if (!/^[a-zA-Z0-9_.-]{3,40}$/.test(newAdminId)) {
      res.status(400).json({ error: 'New Admin ID must be 3–40 letters, numbers, underscores, or dots.' });
      return;
    }
    if (newPassword.length < 8 || newPassword.length > 128) {
      res.status(400).json({ error: 'New password must be at least 8 characters.' });
      return;
    }

    const row = db.prepare('SELECT password_hash FROM admin_auth WHERE id = 1').get() as
      | { password_hash: string }
      | undefined;
    if (!row || !verifyPasswordHash(currentPassword, row.password_hash)) {
      res.status(401).json({ error: 'Current password is incorrect.' });
      return;
    }

    const newHash = hashPassword(newPassword);
    db.prepare('UPDATE admin_auth SET admin_id = ?, password_hash = ? WHERE id = 1').run(newAdminId, newHash);
    res.json({ updated: true, adminId: newAdminId });
  });

  // Admin Session Check
  app.get('/api/admin/me', requireAdmin, (_req, res) => {
    res.json({ authenticated: true });
  });

  // Admin Upload Product Images
  app.post('/api/admin/upload', requireAdmin, (req, res) => {
    uploadMiddleware.array('images', 6)(req, res, (err) => {
      if (err) {
        res.status(400).json({ error: err instanceof Error ? err.message : 'Upload failed' });
        return;
      }
      const files = (req.files as Express.Multer.File[]) || [];
      const urls = files.map((file) => `/uploads/${file.filename}`);
      res.status(201).json({ urls });
    });
  });

  // Admin Create Product
  app.post('/api/admin/products', requireAdmin, (req, res) => {
    const body = req.body as Record<string, unknown>;
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const productType = typeof body.productType === 'string' ? body.productType : '';
    const fabricType = typeof body.fabricType === 'string' ? body.fabricType : '';
    const price = Number(body.price);
    const description = typeof body.description === 'string' ? body.description.trim() : '';
    const colors = Array.isArray(body.colors)
      ? body.colors
          .filter((c): c is string => typeof c === 'string')
          .map((c) => c.trim().slice(0, 30))
          .filter((c) => c.length > 0)
      : [];
    const sizes = Array.isArray(body.sizes)
      ? body.sizes.filter((s): s is string => typeof s === 'string' && ALLOWED_SIZES.has(s))
      : [];
    const images = Array.isArray(body.images)
      ? body.images.filter((img): img is string => typeof img === 'string' && isSafeImageUrl(img))
      : [];
    const rawVideo = typeof body.videoUrl === 'string' ? body.videoUrl.trim() : '';
    const videoUrl = rawVideo && isSafeImageUrl(rawVideo) ? rawVideo.slice(0, 500) : '';
    const inStock = body.inStock !== false ? 1 : 0;
    const featured = body.featured === true ? 1 : 0;

    if (name.length < 3 || name.length > 120) {
      res.status(400).json({ error: 'Product name must be 3–120 characters.' });
      return;
    }
    if (!ALLOWED_PRODUCT_TYPES.has(productType)) {
      res.status(400).json({ error: 'Product type must be T-Shirts or Lowers.' });
      return;
    }
    if (!ALLOWED_FABRICS.has(fabricType)) {
      res.status(400).json({ error: 'Invalid fabric type selected.' });
      return;
    }
    if (!Number.isFinite(price) || price < 1 || price > 100000) {
      res.status(400).json({ error: 'Please enter a valid wholesale price in INR.' });
      return;
    }
    if (description.length < 5 || description.length > 400) {
      res.status(400).json({ error: 'Description must be 5–400 characters.' });
      return;
    }

    const finalColors = colors.length > 0 ? colors : ['Black'];
    const finalSizes = sizes.length > 0 ? sizes : ['S', 'M', 'L', 'XL', 'XXL'];
    const fallbackImage =
      productType === 'T-Shirts'
        ? '/src/assets/images/tshirt_ns_terry_black_1796622987939.jpg'
        : '/src/assets/images/lower_terry_charcoal_1796622989465.jpg';
    const finalImages = images.length > 0 ? images : [fallbackImage];

    const slug = makeSlug(name);
    const result = db
      .prepare(
        `INSERT INTO products (slug, name, product_type, fabric_type, price, description, colors, sizes, images, video_url, in_stock, featured)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        slug,
        name,
        productType,
        fabricType,
        Math.round(price),
        description,
        JSON.stringify(finalColors),
        JSON.stringify(finalSizes),
        JSON.stringify(finalImages),
        videoUrl,
        inStock,
        featured,
      );

    const created = db.prepare('SELECT * FROM products WHERE id = ?').get(result.lastInsertRowid) as ProductRow;
    res.status(201).json({ product: serializeProduct(created) });
  });

  // Admin Update Product
  app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid product ID.' });
      return;
    }
    const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as ProductRow | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const name = typeof body.name === 'string' ? body.name.trim() : existing.name;
    const productType =
      typeof body.productType === 'string' && ALLOWED_PRODUCT_TYPES.has(body.productType)
        ? body.productType
        : existing.product_type;
    const fabricType =
      typeof body.fabricType === 'string' && ALLOWED_FABRICS.has(body.fabricType)
        ? body.fabricType
        : existing.fabric_type;
    const price = body.price !== undefined ? Math.round(Number(body.price)) : existing.price;
    const description = typeof body.description === 'string' ? body.description.trim() : existing.description;
    const colors = Array.isArray(body.colors)
      ? body.colors
          .filter((c): c is string => typeof c === 'string')
          .map((c) => c.trim().slice(0, 30))
          .filter((c) => c.length > 0)
      : (JSON.parse(existing.colors) as string[]);
    const sizes = Array.isArray(body.sizes)
      ? body.sizes.filter((s): s is string => typeof s === 'string' && ALLOWED_SIZES.has(s))
      : (JSON.parse(existing.sizes) as string[]);
    const images = Array.isArray(body.images)
      ? body.images.filter((img): img is string => typeof img === 'string' && isSafeImageUrl(img))
      : (JSON.parse(existing.images) as string[]);
    let videoUrl = existing.video_url || '';
    if (typeof body.videoUrl === 'string') {
      const trimmedVid = body.videoUrl.trim();
      videoUrl = trimmedVid === '' ? '' : isSafeImageUrl(trimmedVid) ? trimmedVid.slice(0, 500) : videoUrl;
    }
    const inStock = typeof body.inStock === 'boolean' ? (body.inStock ? 1 : 0) : existing.in_stock;
    const featured = typeof body.featured === 'boolean' ? (body.featured ? 1 : 0) : existing.featured;

    if (name.length < 3 || !Number.isFinite(price) || price < 1 || description.length < 5) {
      res.status(400).json({ error: 'Invalid product fields provided.' });
      return;
    }

    db.prepare(
      `UPDATE products
       SET name = ?, product_type = ?, fabric_type = ?, price = ?, description = ?,
           colors = ?, sizes = ?, images = ?, video_url = ?, in_stock = ?, featured = ?, updated_at = datetime('now')
       WHERE id = ?`,
    ).run(
      name,
      productType,
      fabricType,
      price,
      description,
      JSON.stringify(colors.length > 0 ? colors : ['Black']),
      JSON.stringify(sizes.length > 0 ? sizes : ['S', 'M', 'L', 'XL', 'XXL']),
      JSON.stringify(images.length > 0 ? images : (JSON.parse(existing.images) as string[])),
      videoUrl,
      inStock,
      featured,
      id,
    );

    const updated = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as ProductRow;
    res.json({ product: serializeProduct(updated) });
  });

  // Admin Delete Product
  app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid product ID.' });
      return;
    }
    const info = db.prepare('DELETE FROM products WHERE id = ?').run(id);
    if (info.changes === 0) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json({ deleted: true });
  });

  // Admin List Enquiries
  app.get('/api/admin/enquiries', requireAdmin, (_req, res) => {
    const rows = db.prepare('SELECT * FROM enquiries ORDER BY id DESC').all() as EnquiryRow[];
    res.json({ enquiries: rows.map(serializeEnquiry) });
  });

  // Admin Update Enquiry Status
  app.patch('/api/admin/enquiries/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    const status = typeof req.body?.status === 'string' ? req.body.status : '';
    if (!Number.isInteger(id) || id <= 0 || !ALLOWED_STATUSES.has(status)) {
      res.status(400).json({ error: 'Invalid enquiry ID or status.' });
      return;
    }
    const info = db.prepare('UPDATE enquiries SET status = ? WHERE id = ?').run(status, id);
    if (info.changes === 0) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }
    const updated = db.prepare('SELECT * FROM enquiries WHERE id = ?').get(id) as EnquiryRow;
    res.json({ enquiry: serializeEnquiry(updated) });
  });

  // Admin Delete Enquiry
  app.delete('/api/admin/enquiries/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid enquiry ID.' });
      return;
    }
    const info = db.prepare('DELETE FROM enquiries WHERE id = ?').run(id);
    if (info.changes === 0) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }
    res.json({ deleted: true });
  });

  // Admin Upload Hero Media (Video MP4/WebM or Banner Image)
  app.post('/api/admin/upload-media', requireAdmin, (req, res) => {
    uploadMediaMiddleware.single('media')(req, res, (err) => {
      if (err) {
        res.status(400).json({ error: err instanceof Error ? err.message : 'Media upload failed' });
        return;
      }
      const file = req.file as Express.Multer.File | undefined;
      if (!file) {
        res.status(400).json({ error: 'No media file provided.' });
        return;
      }
      res.status(201).json({ url: `/uploads/${file.filename}`, mimeType: file.mimetype });
    });
  });

  // Admin Update Site Settings & Home Banner/Video
  app.put('/api/admin/settings', requireAdmin, (req, res) => {
    const body = req.body as Record<string, unknown>;
    const allowedTextKeys = [
      'whatsappNumber',
      'contactPhone',
      'contactEmail',
      'announcementText',
      'heroHeadline',
      'heroSubheadline',
    ];
    const upsert = db.prepare(
      'INSERT INTO site_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
    );
    const tx = db.transaction(() => {
      for (const key of allowedTextKeys) {
        if (typeof body[key] === 'string') {
          upsert.run(key, body[key].trim().slice(0, 400));
        }
      }
      if (typeof body.logoUrl === 'string') {
        const trimmedLogo = body.logoUrl.trim();
        if (trimmedLogo === '') {
          upsert.run('logoUrl', '');
        } else if (isSafeImageUrl(trimmedLogo)) {
          upsert.run('logoUrl', trimmedLogo.slice(0, 500));
        }
      }
      if (body.heroMediaMode === 'video' || body.heroMediaMode === 'image') {
        upsert.run('heroMediaMode', body.heroMediaMode);
      }
      if (typeof body.heroVideoUrl === 'string') {
        const trimmed = body.heroVideoUrl.trim();
        if (trimmed === '') {
          upsert.run('heroVideoUrl', '');
        } else if (isSafeImageUrl(trimmed)) {
          upsert.run('heroVideoUrl', trimmed.slice(0, 500));
        }
      }
      if (Array.isArray(body.heroImages)) {
        const cleanImages = body.heroImages.filter(
          (img): img is string => typeof img === 'string' && isSafeImageUrl(img),
        );
        if (cleanImages.length > 0) {
          upsert.run('heroImages', JSON.stringify(cleanImages.slice(0, 8)));
        }
      }
      if (body.pageContent && typeof body.pageContent === 'object') {
        const merged = mergePageContent(JSON.stringify(body.pageContent));
        if (!isSafeImageUrl(merged.home.categoryTshirtsImage)) {
          merged.home.categoryTshirtsImage = DEFAULT_PAGE_CONTENT.home.categoryTshirtsImage;
        }
        if (!isSafeImageUrl(merged.home.categoryLowersImage)) {
          merged.home.categoryLowersImage = DEFAULT_PAGE_CONTENT.home.categoryLowersImage;
        }
        if (!isSafeImageUrl(merged.about.factoryImage)) {
          merged.about.factoryImage = DEFAULT_PAGE_CONTENT.about.factoryImage;
        }
        upsert.run('pageContent', JSON.stringify(merged));
      }
    });
    tx();
    res.json({ settings: getSettingsMap() });
  });

  // Dynamic robots.txt / sitemap.xml with APP_URL support
  app.get('/robots.txt', (req, res) => {
    const baseUrl = (process.env.APP_URL || `${req.protocol}://${req.get('host')}`).replace(/\/+$/, '');
    res.type('text/plain').send(
      `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nSitemap: ${baseUrl}/sitemap.xml\n`,
    );
  });

  app.get('/sitemap.xml', (req, res) => {
    const baseUrl = (process.env.APP_URL || `${req.protocol}://${req.get('host')}`).replace(/\/+$/, '');
    const urls = [
      '/',
      '/t-shirts',
      '/lowers',
      '/fabrics',
      '/wholesale',
      '/about',
      '/contact',
      '/privacy-policy',
      '/terms',
      '/shipping-policy',
    ];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map((u) => `  <url><loc>${baseUrl}${u}</loc></url>`)
      .join('\n')}\n</urlset>`;
    res.setHeader('Content-Type', 'application/xml');
    res.send(xml);
  });

  if (!IS_PROD) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      const indexFile = path.resolve(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`VELKOR server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start VELKOR server:', err);
  process.exit(1);
});
