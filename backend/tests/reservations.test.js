const { request, app, pool, as, ACCOUNTS } = require('./helpers');
afterAll(() => pool.end());

const day = (offset) => new Date(Date.now() + offset * 86400000).toISOString().slice(0, 10);

describe('Reservations, favorites and messages', () => {
  let renterH, renter2H, ownerH, owner2H, adminH, apt, resId;
  beforeAll(async () => {
    [renterH, renter2H, ownerH, owner2H, adminH] = await Promise.all([ACCOUNTS.renter, ACCOUNTS.renter2, ACCOUNTS.owner, ACCOUNTS.owner2, ACCOUNTS.admin].map(as));
    const [[u]] = await pool.execute('SELECT id FROM users WHERE email = ?', [ACCOUNTS.owner]);
    const [[a]] = await pool.execute("SELECT id, price_monthly FROM apartments WHERE owner_id = ? AND status='approved' AND is_available=1 LIMIT 1", [u.id]);
    apt = a;
    await pool.execute('DELETE FROM reservations WHERE apartment_id = ?', [a.id]);
  });

  test('renter submits a reservation request; total price computed server-side', async () => {
    const r = await request(app).post('/api/reservations').set(renterH).send({ apartmentId: apt.id, startDate: day(30), endDate: day(90), note: 'Përshëndetje' });
    expect(r.status).toBe(201);
    resId = r.body.reservation.id;
    expect(r.body.reservation.status).toBe('pending');
    expect(r.body.reservation.total_price).toBeCloseTo((apt.price_monthly * 60) / 30, 1);
  });
  test('validation: past date, reversed dates, bad format, unknown apartment', async () => {
    const send = (b) => request(app).post('/api/reservations').set(renterH).send(b);
    expect((await send({ apartmentId: apt.id, startDate: day(-5), endDate: day(10) })).status).toBe(400);
    expect((await send({ apartmentId: apt.id, startDate: day(10), endDate: day(5) })).status).toBe(400);
    expect((await send({ apartmentId: apt.id, startDate: '15/01/2027', endDate: '20/01/2027' })).status).toBe(400);
    expect((await send({ apartmentId: 99999999, startDate: day(10), endDate: day(20) })).status).toBe(404);
  });
  test('owners and anonymous users cannot make reservations', async () => {
    const b = { apartmentId: apt.id, startDate: day(100), endDate: day(110) };
    expect((await request(app).post('/api/reservations').set(ownerH).send(b)).status).toBe(403);
    expect((await request(app).post('/api/reservations').send(b)).status).toBe(401);
  });
  test('another owner / renter cannot change it; the apartment owner can accept', async () => {
    expect((await request(app).patch(`/api/reservations/${resId}/status`).set(owner2H).send({ status: 'accepted' })).status).toBe(403);
    expect((await request(app).patch(`/api/reservations/${resId}/status`).set(renter2H).send({ status: 'cancelled' })).status).toBe(403);
    const r = await request(app).patch(`/api/reservations/${resId}/status`).set(ownerH).send({ status: 'accepted' });
    expect(r.status).toBe(200);
    expect(r.body.reservation.status).toBe('accepted');
  });
  test('overlapping request against an accepted reservation is rejected (409)', async () => {
    const r = await request(app).post('/api/reservations').set(renter2H).send({ apartmentId: apt.id, startDate: day(60), endDate: day(120) });
    expect(r.status).toBe(409);
  });
  test('owner sees requests; renter sees own history; renters cannot use the owner view', async () => {
    const o = await request(app).get('/api/reservations/owner').set(ownerH);
    expect(o.body.reservations.some((x) => x.id === resId)).toBe(true);
    const h = await request(app).get('/api/reservations/mine').set(renterH);
    expect(h.body.reservations.some((x) => x.id === resId)).toBe(true);
    expect(new Set(h.body.reservations.map((x) => x.renter_id)).size).toBe(1);
    expect((await request(app).get('/api/reservations/owner').set(renterH)).status).toBe(403);
  });
  test('renter cancels; a finished reservation cannot change again; bad status is 400', async () => {
    expect((await request(app).patch(`/api/reservations/${resId}/status`).set(renterH).send({ status: 'cancelled' })).status).toBe(200);
    expect((await request(app).patch(`/api/reservations/${resId}/status`).set(renterH).send({ status: 'cancelled' })).status).toBe(409);
    expect((await request(app).patch(`/api/reservations/${resId}/status`).set(renterH).send({ status: 'hacked' })).status).toBe(400);
  });
  test('owner rejects a pending request', async () => {
    const c = await request(app).post('/api/reservations').set(renter2H).send({ apartmentId: apt.id, startDate: day(200), endDate: day(230) });
    expect(c.status).toBe(201);
    const r = await request(app).patch(`/api/reservations/${c.body.reservation.id}/status`).set(ownerH).send({ status: 'rejected' });
    expect(r.body.reservation.status).toBe('rejected');
  });
  test('admin can list all reservations', async () => {
    const r = await request(app).get('/api/admin/reservations').set(adminH);
    expect(r.status).toBe(200);
    expect(r.body.reservations.length).toBeGreaterThan(5);
  });

  test('favorites: add (idempotent), list, remove, auth required', async () => {
    expect((await request(app).post(`/api/favorites/${apt.id}`).set(renter2H)).status).toBe(201);
    expect((await request(app).post(`/api/favorites/${apt.id}`).set(renter2H)).status).toBe(201);
    const list = await request(app).get('/api/favorites').set(renter2H);
    expect(list.body.favorites.filter((f) => f.id === apt.id)).toHaveLength(1);
    expect((await request(app).delete(`/api/favorites/${apt.id}`).set(renter2H)).status).toBe(204);
    const after = await request(app).get('/api/favorites').set(renter2H);
    expect(after.body.favorites.some((f) => f.id === apt.id)).toBe(false);
    expect((await request(app).get('/api/favorites')).status).toBe(401);
    expect((await request(app).post('/api/favorites/99999999').set(renter2H)).status).toBe(404);
  });

  test('favorites are private per account and still there after a new login', async () => {
    await request(app).delete(`/api/favorites/${apt.id}`).set(renterH);
    expect((await request(app).post(`/api/favorites/${apt.id}`).set(renter2H)).status).toBe(201);
    const other = await request(app).get('/api/favorites').set(renterH);
    expect(other.body.favorites.some((f) => f.id === apt.id)).toBe(false);
    const relogin = await request(app).get('/api/favorites').set(await as(ACCOUNTS.renter2));
    expect(relogin.body.favorites.some((f) => f.id === apt.id)).toBe(true);
    await request(app).delete(`/api/favorites/${apt.id}`).set(renter2H);
  });

  test('messages: renter contacts owner, owner sees and replies, validation applies', async () => {
    const [[o]] = await pool.execute('SELECT id FROM users WHERE email = ?', [ACCOUNTS.owner]);
    const [[rn]] = await pool.execute('SELECT id FROM users WHERE email = ?', [ACCOUNTS.renter2]);
    const sent = await request(app).post('/api/messages').set(renter2H).send({ recipientId: o.id, apartmentId: apt.id, body: 'A mund ta shoh banesën nesër?' });
    expect(sent.status).toBe(201);
    expect((await request(app).get('/api/messages/unread-count').set(ownerH)).body.unread).toBeGreaterThan(0);
    const conv = await request(app).get('/api/messages/conversations').set(ownerH);
    expect(conv.body.conversations.some((c) => c.other_id === rn.id && c.apartment_id === apt.id)).toBe(true);
    const thread = await request(app).get(`/api/messages/thread/${rn.id}?apartmentId=${apt.id}`).set(ownerH);
    expect(thread.body.messages.at(-1).body).toBe('A mund ta shoh banesën nesër?');
    expect((await request(app).post('/api/messages').set(ownerH).send({ recipientId: rn.id, apartmentId: apt.id, body: 'Sigurisht, ejani në 17:00.' })).status).toBe(201);
    expect((await request(app).post('/api/messages').set(ownerH).send({ recipientId: o.id, body: 'vetes' })).status).toBe(400);
    expect((await request(app).post('/api/messages').set(ownerH).send({ recipientId: rn.id, body: '   ' })).status).toBe(400);
    expect((await request(app).post('/api/messages').send({ recipientId: rn.id, body: 'x' })).status).toBe(401);
  });
});

describe('Admin user management and analytics access', () => {
  test('admin lists users without hashes, cannot modify self; renter blocked from analytics', async () => {
    const adminH = await as(ACCOUNTS.admin); const renterH = await as(ACCOUNTS.renter);
    const users = await request(app).get('/api/admin/users').set(adminH);
    expect(users.body.users.length).toBeGreaterThan(10);
    expect(JSON.stringify(users.body)).not.toMatch(/password_hash|\$2b\$/);
    const me = users.body.users.find((u) => u.email === ACCOUNTS.admin);
    expect((await request(app).patch(`/api/admin/users/${me.id}`).set(adminH).send({ isActive: false })).status).toBe(403);
    expect((await request(app).get('/api/analytics/overview').set(renterH)).status).toBe(403);
    const ov = await request(app).get('/api/analytics/overview').set(adminH);
    expect(ov.status).toBe(200);
    expect(ov.body.totals.total_apartments).toBeGreaterThan(0);
    expect(ov.body.byCity.length).toBeGreaterThan(3);
  });
  test('unknown API route returns JSON 404; malformed JSON gives 400', async () => {
    expect((await request(app).get('/api/nope')).status).toBe(404);
    const r = await request(app).post('/api/auth/login').set('Content-Type', 'application/json').send('{bad json');
    expect(r.status).toBe(400);
  });
});
