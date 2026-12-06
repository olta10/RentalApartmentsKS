// Re-creates schema + seed in rental_ks_test once per test run.
module.exports = async () => {
  process.env.DB_NAME = 'rental_ks_test';
  await require('../scripts/init-db')({ seed: true });
};
