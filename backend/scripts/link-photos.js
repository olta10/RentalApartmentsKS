const fs = require('fs');
const path = require('path');

const PHOTOS_DIR = path.join(__dirname, '..', '..', 'database', 'apartment-photos');
const IMAGE = /\.(jpe?g|png|webp)$/i;

const readManifest = (dir = PHOTOS_DIR) => JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'));

async function linkPhotos(pool, dir = PHOTOS_DIR) {
  const result = { linked: 0, present: 0, published: 0, missingListings: [] };
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    for (const entry of readManifest(dir)) {
      const [rows] = await conn.execute('SELECT apartment_id FROM listing_sources WHERE source_reference = ?', [entry.sourceReference]);
      if (!rows.length) { result.missingListings.push(entry.sourceReference); continue; }
      const apartmentId = rows[0].apartment_id;
      const files = fs.readdirSync(path.join(dir, entry.folder)).filter((f) => IMAGE.test(f)).sort();
      for (let i = 0; i < files.length; i += 1) {
        const url = `/uploads/${entry.folder}/${files[i]}`;
        const [exists] = await conn.execute('SELECT id FROM apartment_images WHERE url = ?', [url]);
        if (exists.length) { result.present += 1; continue; }
        await conn.execute('INSERT INTO apartment_images (apartment_id, url, is_primary, position) VALUES (?,?,?,?)', [apartmentId, url, i === 0 ? 1 : 0, i]);
        result.linked += 1;
      }
      if (entry.publish) {
        const [r] = await conn.execute("UPDATE apartments SET status = 'approved', is_available = 1 WHERE id = ? AND status = 'pending' AND is_available = 0 AND is_demo = 0", [apartmentId]);
        result.published += r.affectedRows;
      }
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

module.exports = { linkPhotos, readManifest };

if (require.main === module) {
  const pool = require('../src/config/db');
  linkPhotos(pool)
    .then((r) => console.log(`Linked ${r.linked} photos, ${r.present} already present, published ${r.published} listings`, r.missingListings.length ? `missing listings: ${r.missingListings.join(', ')}` : ''))
    .catch((e) => { console.error(e.message); process.exitCode = 1; })
    .finally(() => pool.end());
}
