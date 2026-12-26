const { request, app, pool } = require('./helpers');

afterAll(async () => { await pool.end(); });

describe('Translated property descriptions', () => {
  let id;
  let original;
  beforeAll(async () => {
    const [[row]] = await pool.query("SELECT id, description FROM apartments WHERE is_demo = 1 AND status = 'approved' AND is_available = 1 LIMIT 1");
    id = row.id;
    original = row.description;
    await pool.execute('INSERT INTO apartment_translations (apartment_id, lang, description) VALUES (?,?,?)', [id, 'en', 'English description stored separately.']);
  });
  afterAll(async () => { await pool.execute('DELETE FROM apartment_translations WHERE apartment_id = ?', [id]); });

  test('the original Albanian description is returned by default', async () => {
    const r = await request(app).get(`/api/apartments/${id}`);
    expect(r.status).toBe(200);
    expect(r.body.apartment.description).toBe(original);
    expect(r.body.apartment.description_lang).toBe('sq');
  });

  test('a stored translation is returned for its language', async () => {
    const r = await request(app).get(`/api/apartments/${id}?lang=en`);
    expect(r.body.apartment.description).toBe('English description stored separately.');
    expect(r.body.apartment.description_lang).toBe('en');
  });

  test('a missing translation falls back to the original instead of inventing one', async () => {
    for (const lang of ['de', 'tr', 'fr', 'it', 'xx']) {
      const r = await request(app).get(`/api/apartments/${id}?lang=${lang}`);
      expect(r.status).toBe(200);
      expect(r.body.apartment.description).toBe(original);
      expect(r.body.apartment.description_lang).toBe('sq');
    }
  });

  test('only English and German translations can be stored', async () => {
    await expect(pool.execute('INSERT INTO apartment_translations (apartment_id, lang, description) VALUES (?,?,?)', [id, 'fr', 'Description française'])).rejects.toThrow();
    await expect(pool.execute('INSERT INTO apartment_translations (apartment_id, lang, description) VALUES (?,?,?)', [id, 'tr', 'Türkçe açıklama'])).rejects.toThrow();
    await pool.execute('INSERT INTO apartment_translations (apartment_id, lang, description) VALUES (?,?,?)', [id, 'de', 'Deutsche Beschreibung.']);
    const r = await request(app).get(`/api/apartments/${id}?lang=de`);
    expect(r.body.apartment.description).toBe('Deutsche Beschreibung.');
    expect(r.body.apartment.description_lang).toBe('de');
    await pool.execute("DELETE FROM apartment_translations WHERE apartment_id = ? AND lang = 'de'", [id]);
  });

  test('titles, addresses and prices are never translated or changed', async () => {
    const base = (await request(app).get(`/api/apartments/${id}`)).body.apartment;
    const en = (await request(app).get(`/api/apartments/${id}?lang=en`)).body.apartment;
    for (const k of ['title', 'neighborhood', 'address', 'price_monthly', 'city', 'owner_name']) expect(en[k]).toEqual(base[k]);
  });

  test('deleting the apartment removes its translations', async () => {
    const [[owner]] = await pool.query("SELECT id FROM users WHERE role = 'owner' LIMIT 1");
    const [r] = await pool.execute(
      "INSERT INTO apartments (owner_id, city_id, title, description, neighborhood, price_monthly, bedrooms, bathrooms, area_m2, type, furnished, status, is_available, is_demo) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
      [owner.id, 1, 'Test i përkthimit', 'Përshkrim provë për përkthimet.', 'Test', 100, 1, 1, 40, 'apartment', null, 'pending', 0, 0]);
    await pool.execute('INSERT INTO apartment_translations (apartment_id, lang, description) VALUES (?,?,?)', [r.insertId, 'de', 'x']);
    await pool.execute('DELETE FROM apartments WHERE id = ?', [r.insertId]);
    const [[{ n }]] = await pool.execute('SELECT COUNT(*) n FROM apartment_translations WHERE apartment_id = ?', [r.insertId]);
    expect(n).toBe(0);
  });
});
