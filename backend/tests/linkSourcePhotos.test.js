const { request, app, pool } = require('./helpers');
const { linkSourcePhotos, loadPhotoSets } = require('../scripts/link-source-photos');
const { importResearch, INTERNAL_EMAIL } = require('../scripts/import-research');

afterAll(async () => {
  await pool.execute('DELETE a FROM apartments a JOIN users u ON u.id = a.owner_id WHERE u.email = ?', [INTERNAL_EMAIL]);
  await pool.execute('DELETE FROM users WHERE email = ?', [INTERNAL_EMAIL]);
  await pool.end();
});

describe('Source photo references for researched listings', () => {
  const sets = loadPhotoSets();
  const total = sets.reduce((n, l) => n + l.photoUrls.length, 0);
  beforeAll(async () => { await importResearch(pool); });

  test('references each photo on exactly its own listing, without publishing anything', async () => {
    const first = await linkSourcePhotos(pool);
    expect(first.linked).toBe(total);
    for (const l of sets) {
      const [rows] = await pool.execute('SELECT i.url, i.is_primary, a.status, a.is_available, a.id FROM listing_sources s JOIN apartments a ON a.id = s.apartment_id JOIN apartment_images i ON i.apartment_id = a.id WHERE s.source_url = ? ORDER BY i.position', [l.sourceUrl]);
      expect(rows.map((r) => r.url)).toEqual(l.photoUrls);
      expect(rows.filter((r) => r.is_primary)).toHaveLength(1);
      expect(rows[0]).toMatchObject({ status: 'pending', is_available: 0 });
      expect((await request(app).get(`/api/apartments/${rows[0].id}`)).status).toBe(404);
    }
  });

  test('every source photo list is an https address and no address is shared between listings', () => {
    const urls = sets.flatMap((l) => l.photoUrls);
    expect(urls.every((u) => u.startsWith('https://'))).toBe(true);
    expect(new Set(urls).size).toBe(urls.length);
  });

  test('running it again changes nothing', async () => {
    expect(await linkSourcePhotos(pool)).toMatchObject({ linked: 0, present: total });
  });
});
