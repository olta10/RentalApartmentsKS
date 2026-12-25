// Runs before each test file: point the app at the isolated test database.
process.env.NODE_ENV = 'test';
process.env.DB_NAME = 'rental_ks_test';
process.env.KAFKA_ENABLED = 'false';
process.env.SHOW_DEMO_LISTINGS = 'true';
process.env.UPLOAD_DIR = require('path').join(__dirname, '.uploads');
