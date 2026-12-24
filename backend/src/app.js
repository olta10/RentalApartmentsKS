const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const config = require('./config');
const pool = require('./config/db');
const errorHandler = require('./middleware/error');

const app = express();
app.disable('x-powered-by');
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: config.corsOrigin }));
app.use(express.json({ limit: '100kb' }));

app.use('/uploads', express.static(config.uploadDir, { maxAge: '7d', setHeaders: (res) => res.setHeader('X-Content-Type-Options', 'nosniff') }));
app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', db: 'up', time: new Date().toISOString() });
  } catch {
    res.status(503).json({ status: 'degraded', db: 'down' });
  }
});

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: config.env === 'test' ? 10000 : config.authRateLimit, standardHeaders: true, legacyHeaders: false, message: { error: 'Shumë tentativa. Provoni përsëri më vonë.' } });
app.use('/api/auth', authLimiter, require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/cities', require('./routes/cities'));
app.use('/api/apartments', require('./routes/apartments'));
app.use('/api/favorites', require('./routes/favorites'));
app.use('/api/reservations', require('./routes/reservations'));
app.use('/api/messages', require('./routes/messages'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/analytics', require('./routes/analytics'));

app.use('/api', (_req, res) => res.status(404).json({ error: 'Endpoint-i nuk ekziston.' }));
app.use(errorHandler);

module.exports = app;
