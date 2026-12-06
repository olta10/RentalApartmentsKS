const router = require('express').Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { z } = require('zod');
const pool = require('../config/db');
const { jwt: jwtCfg } = require('../config');
const validate = require('../middleware/validate');
const { authenticate } = require('../middleware/auth');
const asyncHandler = require('../utils/async');
const { unauthorized, conflict } = require('../utils/errors');

const password = z.string().min(8, 'Fjalëkalimi duhet të ketë të paktën 8 karaktere.').max(72)
  .regex(/[A-Za-z]/, 'Fjalëkalimi duhet të përmbajë shkronja.').regex(/\d/, 'Fjalëkalimi duhet të përmbajë numra.');

const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Emri është shumë i shkurtër.').max(120),
  email: z.string().trim().toLowerCase().email('Email-i nuk është i vlefshëm.').max(160),
  password,
  role: z.enum(['renter', 'owner']).default('renter'),
  phone: z.string().trim().regex(/^[+0-9 ()-]{6,30}$/, 'Numri i telefonit nuk është i vlefshëm.').optional().or(z.literal('').transform(() => undefined)),
});
const loginSchema = z.object({ email: z.string().trim().toLowerCase().email(), password: z.string().min(1).max(72) });

const sign = (u) => jwt.sign({ sub: u.id, role: u.role }, jwtCfg.secret, { expiresIn: jwtCfg.expiresIn, algorithm: 'HS256' });
const publicUser = (u) => ({ id: u.id, fullName: u.full_name, email: u.email, role: u.role, phone: u.phone });

router.post('/register', validate({ body: registerSchema }), asyncHandler(async (req, res) => {
  const { fullName, email, password: pw, role, phone } = req.body;
  const [exists] = await pool.execute('SELECT id FROM users WHERE email = ?', [email]);
  if (exists.length) throw conflict('Ky email është i regjistruar tashmë.');
  const hash = await bcrypt.hash(pw, 10);
  const [r] = await pool.execute('INSERT INTO users (full_name, email, password_hash, role, phone) VALUES (?,?,?,?,?)', [fullName, email, hash, role, phone ?? null]);
  const user = { id: r.insertId, full_name: fullName, email, role, phone: phone ?? null };
  res.status(201).json({ token: sign(user), user: publicUser(user) });
}));

router.post('/login', validate({ body: loginSchema }), asyncHandler(async (req, res) => {
  const { email, password: pw } = req.body;
  const [rows] = await pool.execute('SELECT * FROM users WHERE email = ?', [email]);
  const u = rows[0];
  // Same message for unknown email / wrong password to avoid user enumeration
  const ok = u ? await bcrypt.compare(pw, u.password_hash) : await bcrypt.compare(pw, '$2b$10$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvalidi');
  if (!u || !ok) throw unauthorized('Email ose fjalëkalim i pasaktë.');
  if (!u.is_active) throw unauthorized('Llogaria është çaktivizuar.');
  res.json({ token: sign(u), user: publicUser(u) });
}));

router.get('/me', authenticate, (req, res) => res.json({ user: publicUser(req.user) }));

module.exports = router;
