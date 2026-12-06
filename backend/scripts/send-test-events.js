// Sends synthetic valid / duplicate / invalid events. Usage: node scripts/send-test-events.js [valid] [duplicates] [invalid]
process.env.KAFKA_ENABLED = 'true';
const pipeline = require('../src/services/pipeline');
const events = require('../src/services/events');
const [valid, duplicates, invalid] = process.argv.slice(2).map(Number);
pipeline.sendTestEvents({ ...(valid && { valid }), ...(duplicates !== undefined && !Number.isNaN(duplicates) && { duplicates }), ...(invalid !== undefined && !Number.isNaN(invalid) && { invalid }) })
  .then((r) => console.log('Test events sent:', r))
  .catch((e) => { console.error('Failed:', e.message); process.exitCode = 1; })
  .finally(() => events.disconnect());
