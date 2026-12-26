const { request, app, pool, as, ACCOUNTS } = require('./helpers');
const config = require('../src/config');

afterAll(() => {
  config.showDemoListings = true;
  return pool.end();
});

const visibleNonDemo = async () => {
  const [[{ n }]] = await pool.query("SELECT COUNT(*) n FROM apartments WHERE status = 'approved' AND is_available = 1 AND is_demo = 0");
  return n;
};

describe('Demo listing setting', () => {
  const loadConfig = (value) => {
    const previous = process.env.SHOW_DEMO_LISTINGS;
    if (value === undefined) delete process.env.SHOW_DEMO_LISTINGS; else process.env.SHOW_DEMO_LISTINGS = value;
    let loaded;
    jest.isolateModules(() => { loaded = require('../src/config'); });
    process.env.SHOW_DEMO_LISTINGS = previous;
    return loaded.showDemoListings;
  };

  test('demo listings stay hidden unless the setting is explicitly true', () => {
    expect(loadConfig(undefined)).toBe(false);
    expect(loadConfig('false')).toBe(false);
    expect(loadConfig('true')).toBe(true);
  });
});

describe('Demo listings are never presented as real', () => {
  let demoId;
  beforeAll(async () => {
    const [[row]] = await pool.query("SELECT id FROM apartments WHERE is_demo = 1 AND status = 'approved' AND is_available = 1 LIMIT 1");
    demoId = row.id;
  });

  test('with demos switched off they disappear from search, cities, public numbers and details', async () => {
    config.showDemoListings = false;
    const expected = await visibleNonDemo();
    const list = await request(app).get('/api/apartments?limit=48');
    expect(list.body.pagination.total).toBe(expected);
    expect(list.body.apartments.every((a) => a.is_demo === 0)).toBe(true);
    const cities = await request(app).get('/api/cities');
    expect(cities.body.cities.reduce((sum, c) => sum + c.apartment_count, 0)).toBe(expected);
    const pub = await request(app).get('/api/analytics/public');
    expect(pub.body.apartments).toBe(expected);
    expect(pub.body.bedrooms.reduce((sum, b) => sum + b.count, 0)).toBe(expected);
    expect((await request(app).get(`/api/apartments/${demoId}`)).status).toBe(404);
  });

  test('a hidden demo listing cannot be favourited or reserved, but its owner and the admin can still open it', async () => {
    config.showDemoListings = false;
    const renter = await as(ACCOUNTS.renter);
    expect((await request(app).post(`/api/favorites/${demoId}`).set(renter)).status).toBe(404);
    const day = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
    expect((await request(app).post('/api/reservations').set(renter).send({ apartmentId: demoId, startDate: day(40), endDate: day(70) })).status).toBe(404);
    expect((await request(app).get(`/api/apartments/${demoId}`).set(await as(ACCOUNTS.admin))).status).toBe(200);
  });

  test('with demos switched on they are visible and flagged so the interface can label them', async () => {
    config.showDemoListings = true;
    const r = await request(app).get(`/api/apartments/${demoId}`);
    expect(r.status).toBe(200);
    expect(r.body.apartment.is_demo).toBe(1);
    const list = await request(app).get('/api/apartments?limit=48');
    expect(list.body.apartments.some((a) => a.is_demo === 1)).toBe(true);
  });

  test('admin statistics and the analytics overview leave demo listings out while they are hidden', async () => {
    const admin = await as(ACCOUNTS.admin);
    const [[{ n: realCount }]] = await pool.query('SELECT COUNT(*) n FROM apartments WHERE is_demo = 0');
    const [[{ n: allCount }]] = await pool.query('SELECT COUNT(*) n FROM apartments');
    const [[{ n: realReservations }]] = await pool.query('SELECT COUNT(*) n FROM reservations r JOIN apartments a ON a.id = r.apartment_id WHERE a.is_demo = 0');
    config.showDemoListings = false;
    const hiddenStats = (await request(app).get('/api/admin/stats').set(admin)).body.stats;
    const hiddenOverview = (await request(app).get('/api/analytics/overview').set(admin)).body;
    expect(hiddenStats.apartments).toBe(realCount);
    expect(hiddenStats.reservations).toBe(realReservations);
    expect(hiddenOverview.totals.total_apartments).toBe(realCount);
    expect(hiddenOverview.totals.total_reservations).toBe(realReservations);
    expect(hiddenOverview.byCity.reduce((sum, c) => sum + c.apartment_count, 0)).toBeLessThanOrEqual(realCount);
    config.showDemoListings = true;
    const shownStats = (await request(app).get('/api/admin/stats').set(admin)).body.stats;
    const shownOverview = (await request(app).get('/api/analytics/overview').set(admin)).body;
    expect(shownStats.apartments).toBe(allCount);
    expect(shownOverview.totals.total_apartments).toBe(allCount);
  });

  test('every seeded listing is marked as demo', async () => {
    const [[{ n }]] = await pool.query("SELECT COUNT(*) n FROM apartments WHERE id <= 52 AND is_demo = 0");
    expect(n).toBe(0);
  });
});
