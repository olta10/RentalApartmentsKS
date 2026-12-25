const router = require('express').Router();
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const { z } = require('zod');
const pool = require('../config/db');
const config = require('../config');
const validate = require('../middleware/validate');
const { authenticate, optionalAuth, requireRole } = require('../middleware/auth');
const asyncHandler = require('../utils/async');
const { notFound, forbidden, badRequest } = require('../utils/errors');
const { searchApartments, getApartment, isVisible } = require('../services/apartmentQueries');
const { apartmentSnapshot } = require('../services/snapshots');
const events = require('../services/events');

const idParam = z.object({ id: z.coerce.number().int().positive() });
const bool = z.enum(['true', 'false', '1', '0']).transform((v) => v === 'true' || v === '1');
const TYPES = ['apartment', 'studio', 'penthouse', 'duplex', 'house'];

const searchSchema = z.object({
  q: z.string().trim().max(100).optional(),
  city: z.string().trim().max(80).optional(),
  cityId: z.coerce.number().int().positive().optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  bedrooms: z.coerce.number().int().min(0).max(20).optional(),
  bedroomsMax: z.coerce.number().int().min(0).max(20).optional(),
  type: z.enum(TYPES).optional(),
  furnished: bool.optional(),
  status: z.enum(['pending', 'approved', 'rejected']).optional(),
  sort: z.enum(['newest', 'price_asc', 'price_desc', 'popular']).optional(),
  page: z.coerce.number().int().min(1).max(10000).optional(),
  limit: z.coerce.number().int().min(1).max(48).optional(),
});

const latitude = z.number().min(41.8).max(43.35);
const longitude = z.number().min(19.9).max(21.9);
const coordinatesTogether = (b) => (b.latitude == null) === (b.longitude == null);
const COORDS_MESSAGE = 'Gjerësia dhe gjatësia gjeografike duhet të jepen së bashku, brenda Kosovës.';

const bodyShape = z.object({
  title: z.string().trim().min(5, 'Titulli duhet të ketë të paktën 5 karaktere.').max(160),
  description: z.string().trim().min(20, 'Përshkrimi duhet të ketë të paktën 20 karaktere.').max(5000),
  cityId: z.coerce.number().int().positive(),
  neighborhood: z.string().trim().min(2).max(100),
  address: z.string().trim().max(200).optional().nullable(),
  latitude: latitude.nullable().optional(),
  longitude: longitude.nullable().optional(),
  priceMonthly: z.coerce.number().positive('Çmimi duhet të jetë pozitiv.').max(100000),
  bedrooms: z.coerce.number().int().min(0).max(20),
  bathrooms: z.coerce.number().int().min(0).max(10).default(1),
  areaM2: z.coerce.number().int().positive().max(5000),
  type: z.enum(TYPES).default('apartment'),
  furnished: z.boolean().default(false),
  isAvailable: z.boolean().optional(),
  imageUrls: z.array(z.string().url().max(500).refine((u) => /^https?:\/\//.test(u))).max(10).optional(),
});
const bodySchema = bodyShape.refine(coordinatesTogether, { message: COORDS_MESSAGE, path: ['latitude'] });
const updateSchema = bodyShape.omit({ imageUrls: true }).refine(coordinatesTogether, { message: COORDS_MESSAGE, path: ['latitude'] });

// ---------- Image upload (disk storage, type + size restricted, magic-byte verified) ----------
fs.mkdirSync(config.uploadDir, { recursive: true });
const EXT = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };
const upload = multer({
  storage: multer.diskStorage({
    destination: config.uploadDir,
    filename: (_req, file, cb) => cb(null, `${crypto.randomUUID()}${EXT[file.mimetype]}`),
  }),
  limits: { fileSize: 5 * 1024 * 1024, files: 8 },
  fileFilter: (_req, file, cb) => (EXT[file.mimetype] ? cb(null, true) : cb(badRequest('Lejohen vetëm fotografi JPG, PNG ose WEBP.'))),
});
const looksLikeImage = (file) => {
  const b = Buffer.alloc(12);
  const fd = fs.openSync(file.path, 'r');
  fs.readSync(fd, b, 0, 12, 0);
  fs.closeSync(fd);
  return (b[0] === 0xff && b[1] === 0xd8) || b.slice(1, 4).toString() === 'PNG' || (b.slice(0, 4).toString() === 'RIFF' && b.slice(8, 12).toString() === 'WEBP');
};

// ---------- Helpers ----------
async function loadOwned(req) {
  const [rows] = await pool.execute('SELECT id, owner_id, status, latitude, longitude FROM apartments WHERE id = ?', [req.params.id]);
  if (!rows.length) throw notFound('Apartamenti nuk u gjet.');
  if (req.user.role !== 'admin' && rows[0].owner_id !== req.user.id) throw forbidden('Mund të modifikoni vetëm njoftimet tuaja.');
  return rows[0];
}
const emit = async (type, id) => { const s = await apartmentSnapshot(id); if (s) await events.publish(type, s); };

// ---------- Public / authenticated reads ----------
router.get('/', validate({ query: searchSchema }), asyncHandler(async (req, res) => {
  const { status, ...filters } = req.query; // status filter is only meaningful for owner/admin views
  res.json(await searchApartments(filters, { publicOnly: true }));
}));

router.get('/mine', authenticate, requireRole('owner', 'admin'), validate({ query: searchSchema }), asyncHandler(async (req, res) => {
  res.json(await searchApartments({ limit: 48, ...req.query }, { publicOnly: false, ownerId: req.user.id }));
}));

const detailQuery = z.object({ lang: z.string().max(10).optional() });
const TRANSLATION_LANGS = ['en', 'de', 'tr', 'fr', 'it'];

router.get('/:id', optionalAuth, validate({ params: idParam, query: detailQuery }), asyncHandler(async (req, res) => {
  const apt = await getApartment(req.params.id);
  if (!apt) throw notFound('Apartamenti nuk u gjet.');
  const canSeeAll = req.user && (req.user.role === 'admin' || req.user.id === apt.owner_id);
  if (!canSeeAll && !isVisible(apt)) throw notFound('Apartamenti nuk u gjet.');
  if (!canSeeAll) await pool.execute('UPDATE apartments SET views = views + 1 WHERE id = ?', [apt.id]);
  const [[fav]] = req.user ? await pool.execute('SELECT COUNT(*) AS n FROM favorites WHERE user_id = ? AND apartment_id = ?', [req.user.id, apt.id]) : [[{ n: 0 }]];
  let description = apt.description;
  let descriptionLang = 'sq';
  const lang = String(req.query.lang || '').toLowerCase();
  if (TRANSLATION_LANGS.includes(lang)) {
    const [[tr]] = await pool.execute('SELECT description FROM apartment_translations WHERE apartment_id = ? AND lang = ?', [apt.id, lang]);
    if (tr) { description = tr.description; descriptionLang = lang; }
  }
  const { owner_phone: ownerPhone, ...rest } = apt;
  // Contact details are only shown to signed-in users
  res.json({ apartment: { ...rest, description, description_lang: descriptionLang, ...(req.user ? { owner_phone: ownerPhone } : {}), is_favorite: fav.n > 0 } });
}));

// ---------- Owner / admin writes ----------
router.post('/', authenticate, requireRole('owner', 'admin'), validate({ body: bodySchema }), asyncHandler(async (req, res) => {
  const b = req.body;
  const status = req.user.role === 'admin' ? 'approved' : 'pending';
  const conn = await pool.getConnection();
  let id;
  try {
    await conn.beginTransaction();
    const [r] = await conn.execute(
      `INSERT INTO apartments (owner_id, city_id, title, description, neighborhood, address, latitude, longitude, price_monthly, bedrooms, bathrooms, area_m2, type, furnished, status)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [req.user.id, b.cityId, b.title, b.description, b.neighborhood, b.address ?? null, b.latitude ?? null, b.longitude ?? null, b.priceMonthly, b.bedrooms, b.bathrooms, b.areaM2, b.type, b.furnished ? 1 : 0, status]);
    id = r.insertId;
    for (const [i, url] of (b.imageUrls || []).entries()) {
      await conn.execute('INSERT INTO apartment_images (apartment_id, url, is_primary, position) VALUES (?,?,?,?)', [id, url, i === 0 ? 1 : 0, i]);
    }
    await conn.commit();
  } catch (e) { await conn.rollback(); throw e; } finally { conn.release(); }
  await emit('apartment.created', id);
  res.status(201).json({ apartment: await getApartment(id) });
}));

router.put('/:id', authenticate, requireRole('owner', 'admin'), validate({ params: idParam, body: updateSchema }), asyncHandler(async (req, res) => {
  const current = await loadOwned(req);
  const b = req.body;
  // A rejected listing that gets edited is re-submitted for moderation
  const status = current.status === 'rejected' && req.user.role !== 'admin' ? 'pending' : current.status;
  const [lat, lng] = b.latitude === undefined && b.longitude === undefined ? [current.latitude, current.longitude] : [b.latitude ?? null, b.longitude ?? null];
  await pool.execute(
    `UPDATE apartments SET city_id=?, title=?, description=?, neighborhood=?, address=?, latitude=?, longitude=?, price_monthly=?, bedrooms=?, bathrooms=?, area_m2=?, type=?, furnished=?,
            is_available=COALESCE(?, is_available), status=? WHERE id=?`,
    [b.cityId, b.title, b.description, b.neighborhood, b.address ?? null, lat, lng, b.priceMonthly, b.bedrooms, b.bathrooms, b.areaM2, b.type, b.furnished ? 1 : 0,
      b.isAvailable === undefined ? null : (b.isAvailable ? 1 : 0), status, req.params.id]);
  await emit('apartment.updated', req.params.id);
  res.json({ apartment: await getApartment(req.params.id) });
}));

router.delete('/:id', authenticate, requireRole('owner', 'admin'), validate({ params: idParam }), asyncHandler(async (req, res) => {
  const current = await loadOwned(req);
  const snapshot = await apartmentSnapshot(current.id);
  await pool.execute('DELETE FROM apartments WHERE id = ?', [current.id]);
  if (snapshot) await events.publish('apartment.deleted', snapshot);
  res.status(204).end();
}));

router.post('/:id/images', authenticate, requireRole('owner', 'admin'), validate({ params: idParam }),
  asyncHandler(async (req, _res, next) => { await loadOwned(req); next(); }),
  upload.array('images', 8),
  asyncHandler(async (req, res) => {
    const files = req.files || [];
    if (!files.length) throw badRequest('Zgjidhni të paktën një fotografi.');
    const bad = files.filter((f) => !looksLikeImage(f));
    if (bad.length) { files.forEach((f) => fs.unlink(f.path, () => {})); throw badRequest('Skedari nuk është fotografi e vlefshme.'); }
    const [[{ n }]] = await pool.execute('SELECT COUNT(*) AS n FROM apartment_images WHERE apartment_id = ?', [req.params.id]);
    for (const [i, f] of files.entries()) {
      await pool.execute('INSERT INTO apartment_images (apartment_id, url, is_primary, position) VALUES (?,?,?,?)', [req.params.id, `/uploads/${f.filename}`, n === 0 && i === 0 ? 1 : 0, n + i]);
    }
    res.status(201).json({ apartment: await getApartment(req.params.id) });
  }));

router.delete('/:id/images/:imageId', authenticate, requireRole('owner', 'admin'),
  validate({ params: idParam.extend({ imageId: z.coerce.number().int().positive() }) }),
  asyncHandler(async (req, res) => {
    await loadOwned(req);
    const [rows] = await pool.execute('SELECT url, is_primary FROM apartment_images WHERE id = ? AND apartment_id = ?', [req.params.imageId, req.params.id]);
    if (!rows.length) throw notFound('Fotografia nuk u gjet.');
    await pool.execute('DELETE FROM apartment_images WHERE id = ?', [req.params.imageId]);
    if (rows[0].url.startsWith('/uploads/')) fs.unlink(path.join(config.uploadDir, path.basename(rows[0].url)), () => {});
    if (rows[0].is_primary) await pool.execute('UPDATE apartment_images SET is_primary = 1 WHERE apartment_id = ? ORDER BY position LIMIT 1', [req.params.id]);
    res.json({ apartment: await getApartment(req.params.id) });
  }));

module.exports = router;
