const { pool } = require('./helpers');
const { linkPhotos, readManifest } = require('../scripts/link-photos');
const { importResearch } = require('../scripts/import-research');

afterAll(async () => {
  await pool.query('DELETE FROM apartments WHERE is_demo = 0');
  await pool.end();
});

describe('Real listings bootstrap on a fresh database', () => {
  let published;
  beforeAll(async () => {
    await importResearch(pool);
    published = readManifest().filter((e) => e.publish).length;
  });

  test('imports the researched listings as pending, then links every photo and publishes only the verified ones', async () => {
    const [[before]] = await pool.query("SELECT COUNT(*) n FROM apartments WHERE is_demo = 0 AND status = 'approved'");
    expect(before.n).toBe(0);
    const first = await linkPhotos(pool);
    expect(first.missingListings).toEqual([]);
    expect(first.linked).toBe(103);
    expect(first.published).toBe(published);
    const [[pub]] = await pool.query("SELECT COUNT(*) n FROM apartments WHERE is_demo = 0 AND status = 'approved' AND is_available = 1");
    expect(pub.n).toBe(published);
    const [[withPrimary]] = await pool.query("SELECT COUNT(*) n FROM apartments a WHERE a.is_demo = 0 AND a.status = 'approved' AND (SELECT SUM(is_primary) FROM apartment_images i WHERE i.apartment_id = a.id) = 1");
    expect(withPrimary.n).toBe(published);
    const [[imgs]] = await pool.query('SELECT COUNT(*) n, COUNT(DISTINCT url) u FROM apartment_images WHERE url LIKE ?', ['/uploads/%']);
    expect(imgs.n).toBe(imgs.u);
  });

  test('running it again changes nothing', async () => {
    const again = await linkPhotos(pool);
    expect(again.linked).toBe(0);
    expect(again.published).toBe(0);
    expect(again.present).toBe(103);
  });

  test('researched listings without photos stay unpublished', async () => {
    const [[hidden]] = await pool.query("SELECT COUNT(*) n FROM apartments WHERE is_demo = 0 AND status = 'pending'");
    expect(hidden.n).toBeGreaterThan(0);
  });
});
