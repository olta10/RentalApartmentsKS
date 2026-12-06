const router = require('express').Router();
const { z } = require('zod');
const pool = require('../config/db');
const validate = require('../middleware/validate');
const { authenticate } = require('../middleware/auth');
const asyncHandler = require('../utils/async');
const { notFound, badRequest } = require('../utils/errors');

router.use(authenticate);

const sendSchema = z.object({
  recipientId: z.coerce.number().int().positive(),
  apartmentId: z.coerce.number().int().positive().optional(),
  body: z.string().trim().min(1, 'Mesazhi nuk mund të jetë bosh.').max(2000),
});

router.post('/', validate({ body: sendSchema }), asyncHandler(async (req, res) => {
  const { recipientId, apartmentId, body } = req.body;
  if (recipientId === req.user.id) throw badRequest('Nuk mund t\'i dërgoni mesazh vetes.');
  const [rec] = await pool.execute('SELECT id FROM users WHERE id = ? AND is_active = 1', [recipientId]);
  if (!rec.length) throw notFound('Marrësi nuk u gjet.');
  if (apartmentId) {
    const [apt] = await pool.execute('SELECT id FROM apartments WHERE id = ?', [apartmentId]);
    if (!apt.length) throw notFound('Apartamenti nuk u gjet.');
  }
  const [r] = await pool.execute('INSERT INTO messages (sender_id, recipient_id, apartment_id, body) VALUES (?,?,?,?)', [req.user.id, recipientId, apartmentId ?? null, body]);
  const [rows] = await pool.execute('SELECT * FROM messages WHERE id = ?', [r.insertId]);
  res.status(201).json({ message: rows[0] });
}));

// Conversations: last message per (other user, apartment)
router.get('/conversations', asyncHandler(async (req, res) => {
  const me = req.user.id;
  const [rows] = await pool.execute(
    `SELECT m.id, m.body, m.created_at, m.apartment_id, a.title AS apartment_title,
            IF(m.sender_id = ?, m.recipient_id, m.sender_id) AS other_id,
            u.full_name AS other_name,
            (SELECT COUNT(*) FROM messages x WHERE x.recipient_id = ? AND x.sender_id = u.id AND x.is_read = 0 AND x.apartment_id <=> m.apartment_id) AS unread
       FROM messages m
       JOIN users u ON u.id = IF(m.sender_id = ?, m.recipient_id, m.sender_id)
       LEFT JOIN apartments a ON a.id = m.apartment_id
      WHERE (m.sender_id = ? OR m.recipient_id = ?)
        AND m.id = (SELECT MAX(y.id) FROM messages y WHERE y.apartment_id <=> m.apartment_id
                     AND ((y.sender_id = m.sender_id AND y.recipient_id = m.recipient_id) OR (y.sender_id = m.recipient_id AND y.recipient_id = m.sender_id)))
      ORDER BY m.id DESC`, [me, me, me, me, me]);
  res.json({ conversations: rows });
}));

router.get('/unread-count', asyncHandler(async (req, res) => {
  const [[{ n }]] = await pool.execute('SELECT COUNT(*) AS n FROM messages WHERE recipient_id = ? AND is_read = 0', [req.user.id]);
  res.json({ unread: n });
}));

router.get('/thread/:userId', validate({ params: z.object({ userId: z.coerce.number().int().positive() }), query: z.object({ apartmentId: z.coerce.number().int().positive().optional() }) }), asyncHandler(async (req, res) => {
  const me = req.user.id;
  const other = req.params.userId;
  const apt = req.query.apartmentId ?? null;
  const [rows] = await pool.execute(
    `SELECT id, sender_id, recipient_id, apartment_id, body, is_read, created_at FROM messages
      WHERE ((sender_id = ? AND recipient_id = ?) OR (sender_id = ? AND recipient_id = ?)) AND apartment_id <=> ? ORDER BY id`,
    [me, other, other, me, apt]);
  await pool.execute('UPDATE messages SET is_read = 1 WHERE recipient_id = ? AND sender_id = ? AND apartment_id <=> ? AND is_read = 0', [me, other, apt]);
  res.json({ messages: rows });
}));

module.exports = router;
