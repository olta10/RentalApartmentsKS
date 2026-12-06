const app = require('./app');
const config = require('./config');
const events = require('./services/events');

const server = app.listen(config.port, () => console.log(`Rental KS API listening on :${config.port} (${config.env}, kafka=${config.kafka.enabled})`));
const shutdown = async () => { server.close(); await events.disconnect(); process.exit(0); };
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
