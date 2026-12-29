const fs = require('fs');
const path = require('path');
const { researchFiles } = require('./import-research');

const loadPhotoSets = (files = researchFiles()) => files.flatMap((file) => JSON.parse(fs.readFileSync(path.resolve(file), 'utf8')).listings)
  .filter((l) => l.importable && Array.isArray(l.photoUrls) && l.photoUrls.length);

async function linkSourcePhotos(pool, files) {
  const result = { linked: 0, present: 0, skipped: [] };
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    for (const l of loadPhotoSets(files)) {
      const [rows] = await conn.execute('SELECT a.id, a.status FROM listing_sources s JOIN apartments a ON a.id = s.apartment_id WHERE s.source_url = ?', [l.sourceUrl]);
      if (!rows.length || rows[0].status !== 'pending') { result.skipped.push(l.sourceReference); continue; }
      for (let i = 0; i < l.photoUrls.length; i += 1) {
        const [exists] = await conn.execute('SELECT apartment_id FROM apartment_images WHERE url = ?', [l.photoUrls[i]]);
        if (exists.length) { result.present += 1; continue; }
        await conn.execute('INSERT INTO apartment_images (apartment_id, url, is_primary, position) VALUES (?,?,?,?)', [rows[0].id, l.photoUrls[i], i === 0 ? 1 : 0, i]);
        result.linked += 1;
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

module.exports = { linkSourcePhotos, loadPhotoSets };

if (require.main === module) {
  const pool = require('../src/config/db');
  linkSourcePhotos(pool)
    .then((r) => console.log(`Referenced ${r.linked} source photos, ${r.present} already present`, r.skipped.length ? `skipped: ${r.skipped.join(', ')}` : ''))
    .catch((e) => { console.error(e.message); process.exitCode = 1; })
    .finally(() => pool.end());
}
