const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const bcrypt = require('bcrypt');

const INTERNAL_EMAIL = 'importim@systemrealestate.invalid';
const RESEARCH_DIR = path.join(__dirname, '..', '..', 'database', 'research');
const DEFAULT_FILE = path.join(RESEARCH_DIR, 'domino-real-estate-2026-12-24.json');

function researchFiles() {
  return fs.readdirSync(RESEARCH_DIR).filter((f) => f.endsWith('.json')).sort().map((f) => path.join(RESEARCH_DIR, f));
}

function loadAllListings() {
  return researchFiles().flatMap((file) => {
    const doc = JSON.parse(fs.readFileSync(file, 'utf8'));
    return doc.listings.map((l) => ({ ...l, sourceName: l.sourceName || doc.source.name, checkedOn: doc.checkedOn }));
  });
}

async function ensureInternalOwner(conn) {
  const [rows] = await conn.execute('SELECT id FROM users WHERE email = ?', [INTERNAL_EMAIL]);
  if (rows.length) return rows[0].id;
  const hash = await bcrypt.hash(crypto.randomBytes(32).toString('hex'), 10);
  const [r] = await conn.execute(
    'INSERT INTO users (full_name, email, password_hash, role, is_active) VALUES (?,?,?,?,0)',
    ['SYSTEM REAL ESTATE – importim i brendshëm', INTERNAL_EMAIL, hash, 'owner']);
  return r.insertId;
}

function assertComplete(l) {
  const missing = ['title', 'city', 'neighborhood', 'type', 'sourceUrl', 'description'].filter((k) => !l[k]);
  if (missing.length) throw new Error(`${l.sourceReference}: missing ${missing.join(', ')}`);
  for (const k of ['priceMonthlyEur', 'areaM2']) if (!(l[k] > 0)) throw new Error(`${l.sourceReference}: ${k} must be a verified positive number`);
  if (!Number.isInteger(l.bedrooms) || l.bedrooms < 0) throw new Error(`${l.sourceReference}: bedrooms must be a verified whole number`);
  if (l.bathrooms !== null && (!Number.isInteger(l.bathrooms) || l.bathrooms < 0)) throw new Error(`${l.sourceReference}: bathrooms must be a whole number or null when the source does not state it`);
}

async function importResearch(pool, file) {
  const listings = file
    ? (() => { const doc = JSON.parse(fs.readFileSync(file, 'utf8')); return doc.listings.map((l) => ({ ...l, sourceName: l.sourceName || doc.source.name, checkedOn: doc.checkedOn })); })()
    : loadAllListings();
  const result = { imported: [], skipped: [] };
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const ownerId = await ensureInternalOwner(conn);
    for (const l of listings.filter((x) => x.importable)) {
      assertComplete(l);
      const [known] = await conn.execute('SELECT apartment_id FROM listing_sources WHERE source_url = ?', [l.sourceUrl]);
      if (known.length) { result.skipped.push(l.sourceReference); continue; }
      const [cities] = await conn.execute('SELECT id FROM cities WHERE name = ?', [l.city]);
      if (!cities.length) throw new Error(`${l.sourceReference}: unknown city ${l.city}`);
      const [apt] = await conn.execute(
        `INSERT INTO apartments (owner_id, city_id, title, description, neighborhood, address, price_monthly, bedrooms, bathrooms, area_m2, type, furnished, status, is_available, is_demo)
         VALUES (?,?,?,?,?,NULL,?,?,?,?,?,?,'pending',0,0)`,
        [ownerId, cities[0].id, l.title, l.description, l.neighborhood, l.priceMonthlyEur, l.bedrooms, l.bathrooms, l.areaM2, l.type, l.furnished === true ? 1 : l.furnished === false ? 0 : null]);
      await conn.execute(
        `INSERT INTO listing_sources (apartment_id, source_name, source_url, source_reference, checked_on, source_photo_count, unverified_fields, verification_notes)
         VALUES (?,?,?,?,?,?,?,?)`,
        [apt.insertId, l.sourceName, l.sourceUrl, l.sourceReference, l.checkedOn, l.sourcePhotoCount ?? null, (l.unverifiedFields || []).join(', ') || null, l.verificationNotes || null]);
      result.imported.push({ reference: l.sourceReference, apartmentId: apt.insertId });
    }
    await conn.commit();
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
  return result;
}

module.exports = { importResearch, loadAllListings, researchFiles, INTERNAL_EMAIL, DEFAULT_FILE };

if (require.main === module) {
  const pool = require('../src/config/db');
  importResearch(pool, process.argv[2])
    .then((r) => console.log(`Imported ${r.imported.length}, already present ${r.skipped.length}`, r))
    .catch((e) => { console.error(e.message); process.exitCode = 1; })
    .finally(() => pool.end());
}
