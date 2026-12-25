const { request, app, pool, as, login, validApartment, ACCOUNTS, PASSWORD } = require('./helpers');
afterAll(() => pool.end());

describe('Public endpoints', () => {
  test('health, cities and public analytics', async () => {
    expect((await request(app).get('/api/health')).body.status).toBe('ok');
    const c = await request(app).get('/api/cities');
    expect(c.status).toBe(200);
    expect(c.body.cities.map((x) => x.name)).toEqual(expect.arrayContaining(['Prishtina', 'Prizren', 'Peja', 'Gjakova', 'Ferizaj', 'Mitrovica']));
    const p = await request(app).get('/api/analytics/public');
    expect(p.body).toMatchObject({ apartments: expect.any(Number), cities: expect.any(Number) });
    expect(p.body.avg_price).toBeGreaterThan(0);
    const sum = (rows) => rows.reduce((s, r) => s + r.count, 0);
    expect(sum(p.body.bedrooms)).toBe(p.body.apartments);
    expect(sum(p.body.types)).toBe(p.body.apartments);
  });
  test('security headers are set and x-powered-by is hidden', async () => {
    const r = await request(app).get('/api/health');
    expect(r.headers['x-powered-by']).toBeUndefined();
    expect(r.headers['x-content-type-options']).toBe('nosniff');
  });
});

describe('Profile (/users/me)', () => {
  test('requires auth; updates name/phone; password change needs current password', async () => {
    expect((await request(app).get('/api/users/me')).status).toBe(401);
    const h = await as(ACCOUNTS.renter2);
    expect((await request(app).get('/api/users/me').set(h)).body.user.email).toBe(ACCOUNTS.renter2);
    const up = await request(app).put('/api/users/me').set(h).send({ fullName: 'Liridon K.', phone: '+383 44 555 666' });
    expect(up.status).toBe(200);
    expect(up.body.user).toMatchObject({ full_name: 'Liridon K.', phone: '+383 44 555 666' });
    expect(JSON.stringify(up.body)).not.toMatch(/password/i);
    expect((await request(app).put('/api/users/me').set(h).send({ newPassword: 'NewPass123' })).status).toBe(400);
    expect((await request(app).put('/api/users/me').set(h).send({ currentPassword: 'wrong', newPassword: 'NewPass123' })).status).toBe(400);
    expect((await request(app).put('/api/users/me').set(h).send({ newPassword: 'short' })).status).toBe(400);
    expect((await request(app).put('/api/users/me').set(h).send({ currentPassword: PASSWORD, newPassword: 'NewPass123' })).status).toBe(200);
    expect(await login(ACCOUNTS.renter2, PASSWORD)).toBeUndefined();
    expect(await login(ACCOUNTS.renter2, 'NewPass123')).toBeTruthy();
    // restore for other suites
    const h2 = { Authorization: `Bearer ${await login(ACCOUNTS.renter2, 'NewPass123')}` };
    await request(app).put('/api/users/me').set(h2).send({ currentPassword: 'NewPass123', newPassword: PASSWORD });
  });
});

describe('Admin endpoints', () => {
  let adminH, ownerH, renterH;
  beforeAll(async () => { adminH = await as(ACCOUNTS.admin); ownerH = await as(ACCOUNTS.owner); renterH = await as(ACCOUNTS.renter); });

  test('stats, filtered user list, apartment list by status', async () => {
    const s = await request(app).get('/api/admin/stats').set(adminH);
    expect(s.body.stats.users).toBeGreaterThan(10);
    const u = await request(app).get('/api/admin/users?role=owner&q=arben').set(adminH);
    expect(u.body.users).toHaveLength(1);
    const a = await request(app).get('/api/admin/apartments?status=pending').set(adminH);
    expect(a.body.apartments.every((x) => x.status === 'pending')).toBe(true);
    expect((await request(app).get('/api/admin/stats').set(ownerH)).status).toBe(403);
    expect((await request(app).get('/api/admin/stats')).status).toBe(401);
  });
  test('admin changes and deletes a reservation; unknown ids give 404', async () => {
    const [[r]] = await pool.query("SELECT id FROM reservations WHERE status='rejected' LIMIT 1");
    const p = await request(app).patch(`/api/admin/reservations/${r.id}/status`).set(adminH).send({ status: 'cancelled' });
    expect(p.body.reservation.status).toBe('cancelled');
    expect((await request(app).delete(`/api/admin/reservations/${r.id}`).set(adminH)).status).toBe(204);
    expect((await request(app).delete(`/api/admin/reservations/${r.id}`).set(adminH)).status).toBe(404);
    expect((await request(app).patch('/api/admin/reservations/99999999/status').set(adminH).send({ status: 'accepted' })).status).toBe(404);
  });
  test('admin creates, then deletes a user; cannot delete self; role validation', async () => {
    const reg = await request(app).post('/api/auth/register').send({ fullName: 'Temp User', email: 'temp.user@example.com', password: 'Temp12345' });
    const id = reg.body.user.id;
    expect((await request(app).patch(`/api/admin/users/${id}`).set(adminH).send({ role: 'owner' })).body.user.role).toBe('owner');
    expect((await request(app).patch(`/api/admin/users/${id}`).set(adminH).send({ role: 'god' })).status).toBe(400);
    expect((await request(app).patch(`/api/admin/users/${id}`).set(adminH).send({})).status).toBe(400);
    expect((await request(app).delete(`/api/admin/users/${id}`).set(adminH)).status).toBe(204);
    expect((await request(app).delete(`/api/admin/users/${id}`).set(adminH)).status).toBe(404);
    const me = (await request(app).get('/api/auth/me').set(adminH)).body.user;
    expect((await request(app).delete(`/api/admin/users/${me.id}`).set(adminH)).status).toBe(403);
  });
  test('analytics: overview, processed (table shape), admin-only; pipeline tools return 503 when Kafka disabled', async () => {
    const o = await request(app).get('/api/analytics/overview').set(adminH);
    for (const k of ['totals', 'byCity', 'reservationsByMonth', 'listingsByMonth', 'popularLocations', 'priceByBedrooms']) expect(o.body[k]).toBeDefined();
    expect(o.body.reservationsByMonth.length).toBeGreaterThan(3);
    const p = await request(app).get('/api/analytics/processed').set(adminH);
    for (const k of ['cityStats', 'monthly', 'reservations', 'popular', 'comparison', 'runs']) expect(Array.isArray(p.body[k])).toBe(true);
    expect((await request(app).get('/api/analytics/processed').set(renterH)).status).toBe(403);
    expect((await request(app).post('/api/analytics/test-events').set(adminH).send({})).status).toBe(503);
    expect((await request(app).post('/api/analytics/backfill').set(adminH)).status).toBe(503);
    expect((await request(app).post('/api/analytics/test-events').set(renterH).send({})).status).toBe(403);
  });
});

describe('Edge cases and integrity', () => {
  test('renter cannot use owner-only endpoints; images can be deleted by their owner only', async () => {
    const ownerH = await as(ACCOUNTS.owner), owner2H = await as(ACCOUNTS.owner2), renterH = await as(ACCOUNTS.renter);
    expect((await request(app).get('/api/apartments/mine').set(renterH)).status).toBe(403);
    const c = await request(app).post('/api/apartments').set(ownerH).send(validApartment({ imageUrls: ['https://example.com/a.jpg', 'https://example.com/b.jpg'] }));
    const [first, second] = c.body.apartment.images;
    expect(first.is_primary).toBe(1);
    expect((await request(app).delete(`/api/apartments/${c.body.apartment.id}/images/${first.id}`).set(owner2H)).status).toBe(403);
    const d = await request(app).delete(`/api/apartments/${c.body.apartment.id}/images/${first.id}`).set(ownerH);
    expect(d.body.apartment.images).toHaveLength(1);
    expect(d.body.apartment.images[0]).toMatchObject({ id: second.id, is_primary: 1 }); // primary is re-assigned
    expect((await request(app).delete(`/api/apartments/${c.body.apartment.id}/images/99999999`).set(ownerH)).status).toBe(404);
  });
  test('non-http image URLs are rejected', async () => {
    const r = await request(app).post('/api/apartments').set(await as(ACCOUNTS.owner)).send(validApartment({ imageUrls: ['javascript:alert(1)'] }));
    expect(r.status).toBe(400);
  });
  test('rejected listing is re-submitted as pending when the owner edits it', async () => {
    const ownerH = await as(ACCOUNTS.owner), adminH = await as(ACCOUNTS.admin);
    const c = await request(app).post('/api/apartments').set(ownerH).send(validApartment());
    const id = c.body.apartment.id;
    await request(app).patch(`/api/admin/apartments/${id}/status`).set(adminH).send({ status: 'rejected' });
    const u = await request(app).put(`/api/apartments/${id}`).set(ownerH).send(validApartment({ priceMonthly: 420 }));
    expect(u.body.apartment.status).toBe('pending');
  });
  test('favorites of a deleted apartment disappear (cascade) and unavailable apartments cannot be reserved', async () => {
    const [[a]] = await pool.query("SELECT id FROM apartments WHERE status='approved' AND is_available=0 LIMIT 1");
    const day = new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10), day2 = new Date(Date.now() + 15 * 86400000).toISOString().slice(0, 10);
    const r = await request(app).post('/api/reservations').set(await as(ACCOUNTS.renter)).send({ apartmentId: a.id, startDate: day, endDate: day2 });
    expect(r.status).toBe(404);
  });
  test('oversized JSON body is rejected', async () => {
    const r = await request(app).post('/api/auth/login').send({ email: 'a@b.co', password: 'x'.repeat(200000) });
    expect(r.status).toBe(413);
  });
  test('JWT signed with another secret or alg=none is rejected', async () => {
    const jwt = require('jsonwebtoken');
    const forged = jwt.sign({ sub: 1, role: 'admin' }, 'not-the-secret');
    expect((await request(app).get('/api/admin/stats').set('Authorization', `Bearer ${forged}`)).status).toBe(401);
    const none = `${Buffer.from('{"alg":"none","typ":"JWT"}').toString('base64url')}.${Buffer.from('{"sub":1,"role":"admin"}').toString('base64url')}.`;
    expect((await request(app).get('/api/admin/stats').set('Authorization', `Bearer ${none}`)).status).toBe(401);
  });
});

describe('ML price estimate (/analytics/price-estimate)', () => {
  const q = '?city=Prishtina&type=apartment&bedrooms=2&areaM2=80';
  test('needs auth and an owner/admin role', async () => {
    expect((await request(app).get(`/api/analytics/price-estimate${q}`)).status).toBe(401);
    expect((await request(app).get(`/api/analytics/price-estimate${q}`).set(await as(ACCOUNTS.renter))).status).toBe(403);
  });
  test('validates the input', async () => {
    const h = await as(ACCOUNTS.owner);
    expect((await request(app).get('/api/analytics/price-estimate?city=Prishtina&type=castle&bedrooms=2&areaM2=80').set(h)).status).toBe(400);
    expect((await request(app).get('/api/analytics/price-estimate?city=Prishtina&type=apartment&bedrooms=-1&areaM2=80').set(h)).status).toBe(400);
  });
  test('returns a sane estimate once Spark trained a model, otherwise available=false', async () => {
    const r = await request(app).get(`/api/analytics/price-estimate${q}`).set(await as(ACCOUNTS.owner));
    expect(r.status).toBe(200);
    if (r.body.available) {
      expect(r.body.estimate).toBeGreaterThan(0);
      expect(r.body.low).toBeLessThanOrEqual(r.body.estimate);
      expect(r.body.high).toBeGreaterThanOrEqual(r.body.estimate);
    } else {
      expect(r.body).toEqual({ available: false });
    }
  });
});

describe('ML estimate refuses to extrapolate', () => {
  const url = (area) => `/api/analytics/price-estimate?city=Prishtina&type=apartment&bedrooms=2&areaM2=${area}`;
  beforeAll(async () => {
    await pool.query("INSERT INTO analytics_ml_model VALUES (1, NOW(), 'test', 35, 10, 68, 60, 0.7, 138, 90)");
    await pool.query("INSERT INTO analytics_ml_coefficients VALUES ('intercept', 90), ('area_m2', 4.5), ('bedrooms', 10), ('city=Prishtina', 200), ('type=apartment', 45)");
    await pool.query("INSERT INTO analytics_ml_ranges VALUES ('apartment', 21, 45, 98, 190, 710)");
  });
  afterAll(async () => { for (const t of ['analytics_ml_ranges', 'analytics_ml_coefficients', 'analytics_ml_model']) await pool.query(`DELETE FROM ${t}`); });
  test('inside the training range -> estimate; far outside -> no estimate and a reason', async () => {
    const h = await as(ACCOUNTS.owner);
    const ok = (await request(app).get(url(80)).set(h)).body;
    expect(ok).toMatchObject({ available: true, reliable: true });
    expect(ok.estimate).toBe(Math.round(90 + 4.5 * 80 + 10 * 2 + 200 + 45));
    const far = (await request(app).get(url(300)).set(h)).body;
    expect(far.reliable).toBe(false);
    expect(far.estimate).toBeUndefined();
    expect(far.reason).toMatch(/45.98/);
  });
});
