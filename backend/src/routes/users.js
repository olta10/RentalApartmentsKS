const router = require('express').Router();
const bcrypt = require('bcrypt');
const { z } = require('zod');
const pool = require('../config/db');
const validate = require('../middleware/validate');
const { authenticate } = require('../middleware/auth');
const asyncHandler = require('../utils/async');
const { badRequest } = require('../utils/errors');

router.use(authenticate);

router.get('/me', (req, res) => res.json({ user: req.user }));

const updateSchema = z.object({
  fullName: z.string().trim().min(2).max(120).optional(),
  phone: z.string().trim().regex(/^[+0-9 ()-]{6,30}$/).nullable().optional(),
  currentPassword: z.string().max(72).optional(),
  newPassword: z.string().min(8).max(72).regex(/[A-Za-z]/).regex(/\d/).optional(),
});

router.put('/me', validate({ body: updateSchema }), asyncHandler(async (req, res) => {
  const { fullName, phone, currentPassword, newPassword } = req.body;
  if (newPassword) {
    const [rows] = await pool.execute('SELECT password_hash FROM users WHERE id = ?', [req.user.id]);
    if (!currentPassword || !(await bcrypt.compare(currentPassword, rows[0].password_hash))) throw badRequest('Fjalëkalimi aktual nuk është i saktë.');
    await pool.execute('UPDATE users SET password_hash = ? WHERE id = ?', [await bcrypt.hash(newPassword, 10), req.user.id]);
  }
  await pool.execute('UPDATE users SET full_name = COALESCE(?, full_name), phone = COALESCE(?, phone) WHERE id = ?', [fullName ?? null, phone ?? null, req.user.id]);
  const [rows] = await pool.execute('SELECT id, full_name, email, role, phone FROM users WHERE id = ?', [req.user.id]);
  res.json({ user: rows[0] });
}));

module.exports = router;
