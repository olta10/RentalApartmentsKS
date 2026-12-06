const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const { jwt: jwtCfg } = require('../config');
const { unauthorized, forbidden } = require('../utils/errors');
const asyncHandler = require('../utils/async');

const extract = (req) => {
  const h = req.headers.authorization || '';
  return h.startsWith('Bearer ') ? h.slice(7) : null;
};

async function loadUser(token) {
  let payload;
  try {
    payload = jwt.verify(token, jwtCfg.secret, { algorithms: ['HS256'] });
  } catch {
    throw unauthorized('Sesioni ka skaduar ose është i pavlefshëm.');
  }
  const [rows] = await pool.execute('SELECT id, full_name, email, role, phone, is_active FROM users WHERE id = ?', [payload.sub]);
  if (!rows.length || !rows[0].is_active) throw unauthorized('Llogaria nuk është aktive.');
  return rows[0];
}

// Requires a valid token
const authenticate = asyncHandler(async (req, _res, next) => {
  const token = extract(req);
  if (!token) throw unauthorized();
  req.user = await loadUser(token);
  next();
});

// Attaches the user when a token is present but never fails
const optionalAuth = asyncHandler(async (req, _res, next) => {
  const token = extract(req);
  if (token) {
    try { req.user = await loadUser(token); } catch { /* treated as anonymous */ }
  }
  next();
});

const requireRole = (...roles) => (req, _res, next) => {
  if (!req.user) return next(unauthorized());
  if (!roles.includes(req.user.role)) return next(forbidden());
  next();
};

module.exports = { authenticate, optionalAuth, requireRole };
