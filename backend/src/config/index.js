const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env'), quiet: true });

const required = (name) => {
  const v = process.env[name];
  if (!v) throw new Error(`Missing required environment variable: ${name}`);
  return v;
};

module.exports = {
  env: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 4000),
  showDemoListings: process.env.SHOW_DEMO_LISTINGS !== 'false',
  authRateLimit: Number(process.env.AUTH_RATE_LIMIT || 50), // max auth requests per IP per 15 min
  corsOrigin: (process.env.CORS_ORIGIN || 'http://localhost:5173').split(','),
  jwt: { secret: required('JWT_SECRET'), expiresIn: process.env.JWT_EXPIRES_IN || '7d' },
  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: required('DB_USER'),
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'rental_ks',
  },
  kafka: {
    enabled: process.env.KAFKA_ENABLED === 'true',
    brokers: (process.env.KAFKA_BROKERS || 'localhost:9092').split(','),
    topic: process.env.KAFKA_TOPIC || 'rental.events',
  },
  uploadDir: path.resolve(process.env.UPLOAD_DIR || path.join(__dirname, '..', '..', 'uploads')),
};
