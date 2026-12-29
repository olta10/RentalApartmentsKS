const { request, app, pool, as, login, ACCOUNTS, PASSWORD } = require('./helpers');
const { importResearch, loadAllListings, INTERNAL_EMAIL } = require('../scripts/import-research');

const all = loadAllListings();
const importable = all.filter((l) => l.importable);

afterAll(async () => {
  await pool.execute('DELETE a FROM apartments a JOIN users u ON u.id = a.owner_id WHERE u.email = ?', [INTERNAL_EMAIL]);
  await pool.execute('DELETE FROM users WHERE email = ?', [INTERNAL_EMAIL]);
  await pool.end();
});

describe('Researched listings from external sources', () => {
  let adminH, ids;
  beforeAll(async () => {
    adminH = await as(ACCOUNTS.admin);
    await importResearch(pool);
    const [rows] = await pool.query('SELECT s.apartment_id, s.source_reference FROM listing_sources s');
    ids = Object.fromEntries(rows.map((r) => [r.source_reference, r.apartment_id]));
  });

  test('every researched property is a separate record with exactly the verified data', async () => {
    expect(Object.keys(ids).sort()).toEqual(importable.map((l) => l.sourceReference).sort());
    for (const l of importable) {
      const [[a]] = await pool.execute('SELECT * FROM apartments WHERE id = ?', [ids[l.sourceReference]]);
      expect(a).toMatchObject({ title: l.title, neighborhood: l.neighborhood, price_monthly: l.priceMonthlyEur, bedrooms: l.bedrooms, bathrooms: l.bathrooms, area_m2: l.areaM2, type: l.type });
      expect(a.furnished).toBe(l.furnished === true ? 1 : l.furnished === false ? 0 : null);
      expect(a.address).toBeNull();
      expect(a.latitude).toBeNull();
      expect(a.longitude).toBeNull();
    }
    const urls = all.map((l) => l.sourceUrl);
    expect(new Set(urls).size).toBe(urls.length);
    const refs = all.map((l) => l.sourceReference);
    expect(new Set(refs).size).toBe(refs.length);
  });

  test('every dataset entry carries separate, unconfirmed statuses and nothing is approved, verified or photo-cleared by default', () => {
    const withStatus = all.filter((l) => l.status);
    expect(withStatus.length).toBeGreaterThan(30);
    for (const l of withStatus) {
      expect(l.status).toMatchObject({ researchCompleted: true, detailsVerified: false, availabilityConfirmed: false, imagePermissionConfirmed: false, imported: false, approvedForPublication: false });
      expect(l.status.readyForImport).toBe(!!l.importable);
      expect(l.photosCopied).toBe(0);
    }
    for (const l of importable) {
      expect(l.priceMonthlyEur).toBeGreaterThan(0);
      expect(l.city).toBeTruthy();
      expect(l.neighborhood).toBeTruthy();
      expect(Number.isInteger(l.bedrooms)).toBe(true);
    }
    for (const l of all.filter((x) => !x.importable)) expect(l.reason).toBeTruthy();
  });

  test('they stay unpublished: pending, unavailable, not demo, owned by an account nobody can log in to', async () => {
    const [rows] = await pool.query('SELECT a.status, a.is_available, a.is_demo, u.is_active FROM apartments a JOIN listing_sources s ON s.apartment_id = a.id JOIN users u ON u.id = a.owner_id');
    expect(rows).toHaveLength(importable.length);
    for (const r of rows) expect(r).toMatchObject({ status: 'pending', is_available: 0, is_demo: 0, is_active: 0 });
    expect((await request(app).post('/api/auth/login').send({ email: INTERNAL_EMAIL, password: PASSWORD })).status).toBe(401);
    const list = await request(app).get('/api/apartments?limit=48');
    for (const id of Object.values(ids)) expect(list.body.apartments.some((a) => a.id === id)).toBe(false);
    for (const id of Object.values(ids)) expect((await request(app).get(`/api/apartments/${id}`)).status).toBe(404);
  });

  test('no photograph was copied: each gallery is empty while the source photo count is only recorded', async () => {
    for (const l of importable) {
      const [[{ n }]] = await pool.execute('SELECT COUNT(*) n FROM apartment_images WHERE apartment_id = ?', [ids[l.sourceReference]]);
      expect(n).toBe(0);
      const [[s]] = await pool.execute('SELECT photos_permission, source_photo_count FROM listing_sources WHERE apartment_id = ?', [ids[l.sourceReference]]);
      expect(s).toEqual({ photos_permission: 'none', source_photo_count: l.sourcePhotoCount ?? null });
    }
  });

  test('importing again creates no duplicates', async () => {
    const again = await importResearch(pool);
    expect(again.imported).toHaveLength(0);
    expect(again.skipped).toHaveLength(importable.length);
  });

  test('source details are visible to admins only and never leak through public endpoints', async () => {
    const owner = await as(ACCOUNTS.owner);
    expect((await request(app).get('/api/admin/sources')).status).toBe(401);
    expect((await request(app).get('/api/admin/sources').set(owner)).status).toBe(403);
    const src = await request(app).get('/api/admin/sources').set(adminH);
    expect(src.status).toBe(200);
    expect(src.body.sources).toHaveLength(importable.length);
    const id = Object.values(ids)[0];
    const detailAsAdmin = await request(app).get(`/api/apartments/${id}`).set(adminH);
    const publicList = await request(app).get('/api/apartments?limit=48');
    const everything = JSON.stringify([detailAsAdmin.body, publicList.body, (await request(app).get('/api/analytics/public')).body]);
    expect(everything).not.toMatch(/domino-ks\.com|source_url|listing_permission/);
  });

  test('an external listing cannot be approved until the source allows it and availability is confirmed', async () => {
    const id = ids['DOM-959'];
    const [[before]] = await pool.execute('SELECT details_verified FROM listing_sources WHERE apartment_id = ?', [id]);
    expect(before.details_verified).toBe(0);
    const approve = () => request(app).patch(`/api/admin/apartments/${id}/status`).set(adminH).send({ status: 'approved' });
    expect((await approve()).status).toBe(409);
    expect((await request(app).patch(`/api/admin/sources/${id}`).set(adminH).send({ availabilityConfirmed: true })).status).toBe(200);
    expect((await approve()).status).toBe(409);
    expect((await request(app).patch(`/api/admin/sources/${id}`).set(adminH).send({ listingPermission: 'requested' })).status).toBe(200);
    expect((await approve()).status).toBe(409);
    expect((await request(app).patch(`/api/admin/sources/${id}`).set(adminH).send({ listingPermission: 'granted' })).status).toBe(200);
    expect((await approve()).status).toBe(409);
    expect((await request(app).patch(`/api/admin/sources/${id}`).set(adminH).send({ detailsVerified: true })).status).toBe(200);
    expect((await request(app).get(`/api/apartments/${id}`)).status).toBe(404);
    expect((await approve()).status).toBe(200);
    expect((await request(app).get(`/api/apartments/${id}`)).status).toBe(200);
    expect((await request(app).patch(`/api/admin/sources/${id}`).set(adminH).send({})).status).toBe(400);
    expect((await request(app).patch('/api/admin/sources/99999999').set(adminH).send({ listingPermission: 'granted' })).status).toBe(404);
    expect((await request(app).patch(`/api/admin/sources/${id}`).set(adminH).send({ listingPermission: 'maybe' })).status).toBe(400);
  });

  test('listings without a source are approved as before', async () => {
    const owner = await as(ACCOUNTS.owner);
    const created = await request(app).post('/api/apartments').set(owner).send({ title: 'Njoftim pa burim të jashtëm', description: 'Banesë e shtuar nga pronari me të dhënat e veta.', cityId: 1, neighborhood: 'Dardania', priceMonthly: 300, bedrooms: 1, bathrooms: 1, areaM2: 50, type: 'apartment', furnished: false });
    expect((await request(app).patch(`/api/admin/apartments/${created.body.apartment.id}/status`).set(adminH).send({ status: 'approved' })).status).toBe(200);
    await request(app).delete(`/api/apartments/${created.body.apartment.id}`).set(owner);
  });
});
