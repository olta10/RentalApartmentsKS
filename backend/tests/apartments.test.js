const { request, app, pool, as, validApartment, ACCOUNTS } = require('./helpers');
afterAll(() => pool.end());

describe('Apartment search and filtering', () => {
  test('lists only approved + available apartments, paginated', async () => {
    const r = await request(app).get('/api/apartments?limit=48');
    expect(r.status).toBe(200);
    expect(r.body.apartments.length).toBeGreaterThan(10);
    expect(r.body.apartments.every((a) => a.status === 'approved' && a.is_available === 1)).toBe(true);
    expect(r.body.pagination).toMatchObject({ page: 1, limit: 48 });
  });
  test('filters by city', async () => {
    const r = await request(app).get('/api/apartments?city=Prishtina&limit=48');
    expect(r.body.apartments.length).toBeGreaterThan(0);
    expect(r.body.apartments.every((a) => a.city === 'Prishtina')).toBe(true);
  });
  test('filters by price range, bedrooms and type', async () => {
    const r = await request(app).get('/api/apartments?minPrice=200&maxPrice=700&bedrooms=2&type=apartment&limit=48');
    expect(r.status).toBe(200);
    expect(r.body.apartments.length).toBeGreaterThan(0);
    for (const a of r.body.apartments) {
      expect(a.price_monthly).toBeGreaterThanOrEqual(200);
      expect(a.price_monthly).toBeLessThanOrEqual(700);
      expect(a.bedrooms).toBeGreaterThanOrEqual(2);
      expect(a.type).toBe('apartment');
    }
  });
  test('exact room counts: bedrooms + bedroomsMax; the buckets partition all visible listings', async () => {
    const list = async (qs) => (await request(app).get(`/api/apartments?${qs}&limit=48`)).body;
    const studios = await list('bedrooms=0&bedroomsMax=0');
    expect(studios.apartments.length).toBeGreaterThan(0);
    expect(studios.apartments.every((a) => a.bedrooms === 0)).toBe(true);
    const two = await list('bedrooms=2&bedroomsMax=2');
    expect(two.apartments.length).toBeGreaterThan(0);
    expect(two.apartments.every((a) => a.bedrooms === 2)).toBe(true);
    const fourPlus = await list('bedrooms=4');
    expect(fourPlus.apartments.every((a) => a.bedrooms >= 4)).toBe(true);
    const buckets = [await list('bedrooms=0&bedroomsMax=0'), await list('bedrooms=1&bedroomsMax=1'), two, await list('bedrooms=3&bedroomsMax=3'), fourPlus];
    const all = await list('');
    expect(buckets.reduce((sum, b) => sum + b.pagination.total, 0)).toBe(all.pagination.total);
    expect((await request(app).get('/api/apartments?bedroomsMax=abc')).status).toBe(400);
  });
  test('list items carry address and coordinates (null when the owner gave none)', async () => {
    const r = await request(app).get('/api/apartments?limit=5');
    for (const a of r.body.apartments) expect(a).toEqual(expect.objectContaining({ address: expect.anything(), latitude: null, longitude: null }));
  });
  test('sorts by price ascending', async () => {
    const r = await request(app).get('/api/apartments?sort=price_asc&limit=48');
    const prices = r.body.apartments.map((a) => a.price_monthly);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });
  test('free-text search matches neighbourhood', async () => {
    const r = await request(app).get('/api/apartments?q=Qendra&limit=48');
    expect(r.body.apartments.length).toBeGreaterThan(0);
    expect(r.body.apartments.every((a) => /qendra/i.test(a.neighborhood + a.title))).toBe(true);
  });
  test('SQL injection payloads in search are treated as plain text', async () => {
    const r = await request(app).get('/api/apartments').query({ q: "'; DROP TABLE apartments; --", city: "x' OR '1'='1" });
    expect(r.status).toBe(200);
    expect(r.body.apartments).toEqual([]);
    const [[{ n }]] = await pool.query('SELECT COUNT(*) n FROM apartments');
    expect(n).toBeGreaterThan(0);
  });
  test('invalid query parameters yield 400', async () => {
    expect((await request(app).get('/api/apartments?minPrice=abc')).status).toBe(400);
    expect((await request(app).get('/api/apartments?type=castle')).status).toBe(400);
    expect((await request(app).get('/api/apartments?limit=1000')).status).toBe(400);
  });
  test('details include images and owner; pending apartments are hidden from the public', async () => {
    const [[pending]] = await pool.query("SELECT id FROM apartments WHERE status='pending' LIMIT 1");
    expect((await request(app).get(`/api/apartments/${pending.id}`)).status).toBe(404);
    const [[ok]] = await pool.query("SELECT id FROM apartments WHERE status='approved' AND is_available=1 LIMIT 1");
    const r = await request(app).get(`/api/apartments/${ok.id}`);
    expect(r.status).toBe(200);
    expect(Array.isArray(r.body.apartment.images)).toBe(true);
    expect(r.body.apartment.owner_name).toBeTruthy();
  });
  test('non-existent apartment returns 404, malformed id 400', async () => {
    expect((await request(app).get('/api/apartments/99999999')).status).toBe(404);
    expect((await request(app).get('/api/apartments/abc')).status).toBe(400);
  });
});

describe('Apartment CRUD with ownership rules', () => {
  let ownerH, owner2H, renterH, adminH, id;
  beforeAll(async () => {
    ownerH = await as(ACCOUNTS.owner); owner2H = await as(ACCOUNTS.owner2); renterH = await as(ACCOUNTS.renter); adminH = await as(ACCOUNTS.admin);
  });

  test('owner creates a listing: starts as pending, stored in DB', async () => {
    const r = await request(app).post('/api/apartments').set(ownerH).send(validApartment({ imageUrls: ['https://example.com/foto-e-testit.jpg'] }));
    expect(r.status).toBe(201);
    id = r.body.apartment.id;
    expect(r.body.apartment).toMatchObject({ status: 'pending', city: 'Prishtina', price_monthly: 450 });
    expect(r.body.apartment.images).toHaveLength(1);
    const [[row]] = await pool.execute('SELECT title FROM apartments WHERE id = ?', [id]);
    expect(row.title).toBe('Apartament i ri në Prishtinë');
  });
  test('pending listing is not publicly visible but visible to its owner', async () => {
    expect((await request(app).get(`/api/apartments/${id}`)).status).toBe(404);
    expect((await request(app).get(`/api/apartments/${id}`).set(ownerH)).status).toBe(200);
    const mine = await request(app).get('/api/apartments/mine').set(ownerH);
    expect(mine.body.apartments.some((a) => a.id === id)).toBe(true);
  });
  test.each([
    ['negative price', { priceMonthly: -10 }], ['zero price', { priceMonthly: 0 }], ['short title', { title: 'abc' }],
    ['unknown type', { type: 'castle' }], ['non-numeric bedrooms', { bedrooms: 'many' }], ['missing description', { description: '' }],
  ])('rejects invalid data: %s', async (_n, over) => {
    const r = await request(app).post('/api/apartments').set(ownerH).send(validApartment(over));
    expect(r.status).toBe(400);
  });
  test('rejects unknown city with 400 (FK integrity)', async () => {
    const r = await request(app).post('/api/apartments').set(ownerH).send(validApartment({ cityId: 9999 }));
    expect(r.status).toBe(400);
  });
  test('renters and anonymous users cannot create listings', async () => {
    expect((await request(app).post('/api/apartments').set(renterH).send(validApartment())).status).toBe(403);
    expect((await request(app).post('/api/apartments').send(validApartment())).status).toBe(401);
  });
  test('exact location: stored when valid, rejected outside Kosovo or when only one value is given, kept on update, clearable', async () => {
    const pin = { latitude: 42.6629, longitude: 21.1655 };
    const c = await request(app).post('/api/apartments').set(ownerH).send(validApartment(pin));
    expect(c.status).toBe(201);
    expect(c.body.apartment).toMatchObject(pin);
    const cid = c.body.apartment.id;
    for (const bad of [{ latitude: 48.85, longitude: 2.35 }, { latitude: 42.66 }, { longitude: 21.16 }, { latitude: 'north', longitude: 21.1 }]) {
      expect((await request(app).post('/api/apartments').set(ownerH).send(validApartment(bad))).status).toBe(400);
    }
    const kept = await request(app).put(`/api/apartments/${cid}`).set(ownerH).send(validApartment({ title: 'Titull tjetër' }));
    expect(kept.body.apartment).toMatchObject(pin);
    const moved = await request(app).put(`/api/apartments/${cid}`).set(ownerH).send(validApartment({ latitude: 42.2139, longitude: 20.7397 }));
    expect(moved.body.apartment).toMatchObject({ latitude: 42.2139, longitude: 20.7397 });
    const cleared = await request(app).put(`/api/apartments/${cid}`).set(ownerH).send(validApartment({ latitude: null, longitude: null }));
    expect(cleared.body.apartment).toMatchObject({ latitude: null, longitude: null });
    await request(app).delete(`/api/apartments/${cid}`).set(ownerH);
  });
  test('owner updates own listing', async () => {
    const r = await request(app).put(`/api/apartments/${id}`).set(ownerH).send(validApartment({ priceMonthly: 480, title: 'Titull i përditësuar' }));
    expect(r.status).toBe(200);
    expect(r.body.apartment).toMatchObject({ price_monthly: 480, title: 'Titull i përditësuar' });
  });
  test("another owner cannot update or delete someone else's listing (403); data unchanged", async () => {
    expect((await request(app).put(`/api/apartments/${id}`).set(owner2H).send(validApartment({ priceMonthly: 1 }))).status).toBe(403);
    expect((await request(app).delete(`/api/apartments/${id}`).set(owner2H)).status).toBe(403);
    const [[row]] = await pool.execute('SELECT price_monthly FROM apartments WHERE id = ?', [id]);
    expect(row.price_monthly).toBe(480);
  });
  test('update of a non-existing listing returns 404', async () => {
    expect((await request(app).put('/api/apartments/99999999').set(ownerH).send(validApartment())).status).toBe(404);
  });
  test('admin approves listing; it becomes public', async () => {
    const r = await request(app).patch(`/api/admin/apartments/${id}/status`).set(adminH).send({ status: 'approved' });
    expect(r.status).toBe(200);
    expect((await request(app).get(`/api/apartments/${id}`)).status).toBe(200);
  });
  test('owner cannot moderate; renter cannot call admin routes', async () => {
    expect((await request(app).patch(`/api/admin/apartments/${id}/status`).set(ownerH).send({ status: 'approved' })).status).toBe(403);
    expect((await request(app).get('/api/admin/users').set(renterH)).status).toBe(403);
  });
  test('image upload rejects fake/non-image files and accepts a real PNG', async () => {
    const bad = await request(app).post(`/api/apartments/${id}/images`).set(ownerH).attach('images', Buffer.from('not an image'), { filename: 'a.png', contentType: 'image/png' });
    expect(bad.status).toBe(400);
    const txt = await request(app).post(`/api/apartments/${id}/images`).set(ownerH).attach('images', Buffer.from('hello'), { filename: 'a.txt', contentType: 'text/plain' });
    expect(txt.status).toBe(400);
    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');
    const ok = await request(app).post(`/api/apartments/${id}/images`).set(ownerH).attach('images', png, { filename: 'a.png', contentType: 'image/png' });
    expect(ok.status).toBe(201);
    const added = ok.body.apartment.images.find((i) => i.url.startsWith('/uploads/'));
    expect(added).toBeTruthy();
    expect((await request(app).get(added.url)).status).toBe(200);
    expect((await request(app).post(`/api/apartments/${id}/images`).set(owner2H).attach('images', png, { filename: 'a.png', contentType: 'image/png' })).status).toBe(403);
  });
  test('owner deletes own listing (cascade removes images)', async () => {
    const r = await request(app).delete(`/api/apartments/${id}`).set(ownerH);
    expect(r.status).toBe(204);
    expect((await request(app).get(`/api/apartments/${id}`).set(ownerH)).status).toBe(404);
    const [[{ n }]] = await pool.execute('SELECT COUNT(*) n FROM apartment_images WHERE apartment_id = ?', [id]);
    expect(n).toBe(0);
  });
});

describe('Privacy', () => {
  test('owner phone is hidden from anonymous visitors but shown to signed-in users', async () => {
    const [[ok]] = await pool.query("SELECT id FROM apartments WHERE status='approved' AND is_available=1 LIMIT 1");
    const anon = await request(app).get(`/api/apartments/${ok.id}`);
    expect(anon.body.apartment.owner_phone).toBeUndefined();
    const authed = await request(app).get(`/api/apartments/${ok.id}`).set(await as(ACCOUNTS.renter));
    expect(authed.body.apartment.owner_phone).toBeTruthy();
    expect(JSON.stringify(authed.body)).not.toMatch(/password/i);
  });
});
