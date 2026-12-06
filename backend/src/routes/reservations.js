const router = require('express').Router();
const { z } = require('zod');
const pool = require('../config/db');
const validate = require('../middleware/validate');
const { authenticate, requireRole } = require('../middleware/auth');
const asyncHandler = require('../utils/async');
const { notFound, forbidden, badRequest, conflict } = require('../utils/errors');
const { reservationSnapshot } = require('../services/snapshots');
const events = require('../services/events');

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data duhet të jetë në formatin YYYY-MM-DD.').refine((d) => !Number.isNaN(Date.parse(d)), 'Datë e pavlefshme.');
const createSchema = z.object({
  apartmentId: z.coerce.number().int().positive(),
  startDate: isoDate, endDate: isoDate,
  note: z.string().trim().max(500).optional(),
});
const idParam = z.object({ id: z.coerce.number().int().positive() });
const statusSchema = z.object({ status: z.enum(['accepted', 'rejected', 'cancelled']) });

const SELECT = `SELECT r.id, r.apartment_id, r.renter_id, r.start_date, r.end_date, r.total_price, r.note, r.status, r.created_at,
    a.title AS apartment_title, a.owner_id, a.neighborhood, c.name AS city, a.price_monthly,
    (SELECT url FROM apartment_images i WHERE i.apartment_id = a.id ORDER BY i.is_primary DESC, i.position LIMIT 1) AS cover,
    u.full_name AS renter_name, u.email AS renter_email, u.phone AS renter_phone
  FROM reservations r JOIN apartments a ON a.id = r.apartment_id JOIN cities c ON c.id = a.city_id JOIN users u ON u.id = r.renter_id`;

async function hasAcceptedOverlap(conn, apartmentId, start, end, excludeId = 0) {
  const [rows] = await conn.execute(
    `SELECT id FROM reservations WHERE apartment_id = ? AND status = 'accepted' AND id <> ? AND start_date < ? AND end_date > ? LIMIT 1`,
    [apartmentId, excludeId, end, start]);
  return rows.length > 0;
}

router.use(authenticate);

router.post('/', requireRole('renter'), validate({ body: createSchema }), asyncHandler(async (req, res) => {
  const { apartmentId, startDate, endDate, note } = req.body;
  const today = new Date().toISOString().slice(0, 10);
  if (startDate < today) throw badRequest('Data e fillimit nuk mund të jetë në të kaluarën.');
  if (endDate <= startDate) throw badRequest('Data e mbarimit duhet të jetë pas datës së fillimit.');
  const [apts] = await pool.execute("SELECT id, owner_id, price_monthly FROM apartments WHERE id = ? AND status = 'approved' AND is_available = 1", [apartmentId]);
  if (!apts.length) throw notFound('Apartamenti nuk është i disponueshëm.');
  const nights = Math.round((Date.parse(endDate) - Date.parse(startDate)) / 86400000);
  const total = Math.round((apts[0].price_monthly * nights / 30) * 100) / 100;
  if (await hasAcceptedOverlap(pool, apartmentId, startDate, endDate)) throw conflict('Apartamenti është i rezervuar në këto data.');
  const [r] = await pool.execute('INSERT INTO reservations (apartment_id, renter_id, start_date, end_date, total_price, note) VALUES (?,?,?,?,?,?)',
    [apartmentId, req.user.id, startDate, endDate, total, note ?? null]);
  const snap = await reservationSnapshot(r.insertId);
  await events.publish('reservation.created', snap);
  const [rows] = await pool.execute(`${SELECT} WHERE r.id = ?`, [r.insertId]);
  res.status(201).json({ reservation: rows[0] });
}));

// Renter: own reservation history
router.get('/mine', requireRole('renter'), asyncHandler(async (req, res) => {
  const [rows] = await pool.execute(`${SELECT} WHERE r.renter_id = ? ORDER BY r.created_at DESC, r.id DESC`, [req.user.id]);
  res.json({ reservations: rows });
}));

// Owner: requests on own apartments
router.get('/owner', requireRole('owner'), asyncHandler(async (req, res) => {
  const [rows] = await pool.execute(`${SELECT} WHERE a.owner_id = ? ORDER BY FIELD(r.status,'pending','accepted','rejected','cancelled'), r.created_at DESC`, [req.user.id]);
  res.json({ reservations: rows });
}));

router.patch('/:id/status', validate({ params: idParam, body: statusSchema }), asyncHandler(async (req, res) => {
  const [rows] = await pool.execute(`${SELECT} WHERE r.id = ?`, [req.params.id]);
  const r = rows[0];
  if (!r) throw notFound('Rezervimi nuk u gjet.');
  const { status } = req.body;
  const isOwner = req.user.role === 'owner' && r.owner_id === req.user.id;
  const isRenter = req.user.role === 'renter' && r.renter_id === req.user.id;
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isRenter && !isAdmin) throw forbidden();
  if (status === 'cancelled' && !(isRenter || isAdmin)) throw forbidden('Vetëm qiramarrësi mund ta anulojë rezervimin.');
  if ((status === 'accepted' || status === 'rejected') && !(isOwner || isAdmin)) throw forbidden('Vetëm pronari mund ta pranojë ose refuzojë rezervimin.');
  if (status === 'cancelled' ? !['pending', 'accepted'].includes(r.status) : r.status !== 'pending') throw conflict(`Rezervimi me status "${r.status}" nuk mund të ndryshohet.`);
  if (status === 'accepted' && await hasAcceptedOverlap(pool, r.apartment_id, r.start_date, r.end_date, r.id)) throw conflict('Ka rezervim tjetër të pranuar për këto data.');
  await pool.execute('UPDATE reservations SET status = ? WHERE id = ?', [status, r.id]);
  const snap = await reservationSnapshot(r.id);
  await events.publish('reservation.status_changed', snap);
  const [updated] = await pool.execute(`${SELECT} WHERE r.id = ?`, [r.id]);
  res.json({ reservation: updated[0] });
}));

module.exports = router;
module.exports.SELECT = SELECT;
