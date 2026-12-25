const { request, app, pool, as, validApartment, ACCOUNTS } = require('./helpers');

afterAll(() => pool.end());

const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');

describe('Photographs belong to exactly one apartment', () => {
  let ownerH, adminH, a, b;
  const cleanup = [];

  beforeAll(async () => {
    ownerH = await as(ACCOUNTS.owner);
    adminH = await as(ACCOUNTS.admin);
    const make = async (title, urls) => {
      const r = await request(app).post('/api/apartments').set(adminH).send(validApartment({ title, imageUrls: urls }));
      cleanup.push(r.body.apartment.id);
      return r.body.apartment;
    };
    a = await make('Banesa A për testin e fotografive', ['https://example.org/a-1.jpg', 'https://example.org/a-2.jpg']);
    b = await make('Banesa B për testin e fotografive', ['https://example.org/b-1.jpg']);
  });

  afterAll(async () => {
    for (const id of cleanup) await request(app).delete(`/api/apartments/${id}`).set(adminH);
  });

  test('each gallery contains only its own photographs', async () => {
    const ga = (await request(app).get(`/api/apartments/${a.id}`)).body.apartment.images.map((i) => i.url);
    const gb = (await request(app).get(`/api/apartments/${b.id}`)).body.apartment.images.map((i) => i.url);
    expect(ga).toEqual(['https://example.org/a-1.jpg', 'https://example.org/a-2.jpg']);
    expect(gb).toEqual(['https://example.org/b-1.jpg']);
    expect(ga.some((u) => gb.includes(u))).toBe(false);
  });

  test('the same photograph cannot be attached to a second apartment', async () => {
    const dup = await request(app).post('/api/apartments').set(adminH).send(validApartment({ title: 'Banesa C me foto të huaj', imageUrls: ['https://example.org/a-1.jpg'] }));
    expect(dup.status).toBe(409);
    const [[{ n }]] = await pool.query("SELECT COUNT(*) n FROM apartments WHERE title = 'Banesa C me foto të huaj'");
    expect(n).toBe(0);
  });

  test('an uploaded photograph is stored only for the listing it was uploaded to', async () => {
    const owned = await request(app).post('/api/apartments').set(ownerH).send(validApartment({ title: 'Banesa D me ngarkim' }));
    cleanup.push(owned.body.apartment.id);
    const up = await request(app).post(`/api/apartments/${owned.body.apartment.id}/images`).set(ownerH).attach('images', png, { filename: 'a.png', contentType: 'image/png' });
    expect(up.status).toBe(201);
    const url = up.body.apartment.images[0].url;
    const [rows] = await pool.execute('SELECT DISTINCT apartment_id FROM apartment_images WHERE url = ?', [url]);
    expect(rows).toEqual([{ apartment_id: owned.body.apartment.id }]);
    const other = (await request(app).get(`/api/apartments/${a.id}`)).body.apartment.images.map((i) => i.url);
    expect(other).not.toContain(url);
  });

  test('every cover shown in search results, favourites and the owner list is the first photo of that same apartment', async () => {
    const renterH = await as(ACCOUNTS.renter);
    await request(app).post(`/api/favorites/${a.id}`).set(renterH);
    const lists = [
      (await request(app).get('/api/apartments?limit=48')).body.apartments,
      (await request(app).get('/api/favorites').set(renterH)).body.favorites,
      (await request(app).get('/api/apartments/mine?limit=48').set(adminH)).body.apartments,
    ];
    let checked = 0;
    for (const apartments of lists) {
      for (const apt of apartments.filter((x) => x.cover)) {
        const [[row]] = await pool.execute('SELECT url FROM apartment_images WHERE apartment_id = ? ORDER BY is_primary DESC, position LIMIT 1', [apt.id]);
        expect(apt.cover).toBe(row.url);
        checked++;
      }
    }
    expect(checked).toBeGreaterThan(0);
    await request(app).delete(`/api/favorites/${a.id}`).set(renterH);
  });

  test('database invariant: no photograph URL is used by more than one apartment', async () => {
    const [rows] = await pool.query('SELECT url FROM apartment_images GROUP BY url HAVING COUNT(DISTINCT apartment_id) > 1');
    expect(rows).toEqual([]);
  });

  test('deleting an apartment removes its photographs and leaves other galleries untouched', async () => {
    const [[before]] = await pool.execute('SELECT COUNT(*) n FROM apartment_images WHERE apartment_id = ?', [b.id]);
    const tmp = await request(app).post('/api/apartments').set(adminH).send(validApartment({ title: 'Banesa E e përkohshme', imageUrls: ['https://example.org/e-1.jpg'] }));
    await request(app).delete(`/api/apartments/${tmp.body.apartment.id}`).set(adminH);
    const [[gone]] = await pool.execute('SELECT COUNT(*) n FROM apartment_images WHERE apartment_id = ?', [tmp.body.apartment.id]);
    const [[after]] = await pool.execute('SELECT COUNT(*) n FROM apartment_images WHERE apartment_id = ?', [b.id]);
    expect(gone.n).toBe(0);
    expect(after.n).toBe(before.n);
  });
});
