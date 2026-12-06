// Publishes one Kafka event per existing apartment/reservation. Usage: KAFKA_ENABLED=true node scripts/backfill-events.js
process.env.KAFKA_ENABLED = 'true';
const pipeline = require('../src/services/pipeline');
const events = require('../src/services/events');
const pool = require('../src/config/db');
pipeline.backfill()
  .then((r) => console.log('Backfill published:', r))
  .catch((e) => { console.error('Backfill failed:', e.message); process.exitCode = 1; })
  .finally(async () => { await events.disconnect(); await pool.end(); });
