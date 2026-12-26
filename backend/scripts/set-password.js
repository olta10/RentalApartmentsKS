const bcrypt = require('bcrypt');
const pool = require('../src/config/db');

const MIN_LENGTH = 12;

async function setPassword(email, password) {
  if (!email) throw new Error('Usage: NEW_PASSWORD=<password> node scripts/set-password.js <email>');
  if (typeof password !== 'string' || password.length < MIN_LENGTH || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    throw new Error(`NEW_PASSWORD must be at least ${MIN_LENGTH} characters and contain letters and digits.`);
  }
  const hash = await bcrypt.hash(password, 10);
  const [r] = await pool.execute('UPDATE users SET password_hash = ? WHERE email = ?', [hash, email]);
  if (!r.affectedRows) throw new Error(`No user with the email ${email}.`);
}

module.exports = { setPassword, MIN_LENGTH };

if (require.main === module) {
  setPassword(process.argv[2], process.env.NEW_PASSWORD)
    .then(() => console.log(`Password updated for ${process.argv[2]}`))
    .catch((e) => { console.error(e.message); process.exitCode = 1; })
    .finally(() => pool.end());
}
