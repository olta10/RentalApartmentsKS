const { request, app, pool, as, ACCOUNTS, PASSWORD } = require('./helpers');
afterAll(() => pool.end());

describe('Registration', () => {
  const body = { fullName: 'Test Përdorues', email: 'test.user@example.com', password: 'Sekret123', role: 'renter' };
  test('registers a new user, returns token, stores bcrypt hash', async () => {
    const r = await request(app).post('/api/auth/register').send(body);
    expect(r.status).toBe(201);
    expect(r.body.token).toBeTruthy();
    expect(r.body.user).toMatchObject({ email: body.email, role: 'renter' });
    expect(JSON.stringify(r.body)).not.toMatch(/password/i);
    const [[row]] = await pool.execute('SELECT password_hash FROM users WHERE email = ?', [body.email]);
    expect(row.password_hash).toMatch(/^\$2[aby]\$10\$/);
    expect(row.password_hash).not.toContain('Sekret123');
  });
  test('rejects duplicate email with 409', async () => {
    const r = await request(app).post('/api/auth/register').send(body);
    expect(r.status).toBe(409);
  });
  test.each([
    ['invalid email', { email: 'nuk-eshte-email' }],
    ['short password', { password: 'ab1' }],
    ['password without digit', { password: 'vetemShkronja' }],
    ['short name', { fullName: 'A' }],
  ])('rejects %s with 400 and field details', async (_n, over) => {
    const r = await request(app).post('/api/auth/register').send({ ...body, email: `x${Math.random()}@example.com`, ...over });
    expect(r.status).toBe(400);
    expect(r.body.details.length).toBeGreaterThan(0);
  });
  test('cannot self-register as admin', async () => {
    const r = await request(app).post('/api/auth/register').send({ ...body, email: 'sneaky@example.com', role: 'admin' });
    expect(r.status).toBe(400);
  });
});

describe('Login', () => {
  test('logs in with valid credentials', async () => {
    const r = await request(app).post('/api/auth/login').send({ email: ACCOUNTS.renter, password: PASSWORD });
    expect(r.status).toBe(200);
    expect(r.body.user.role).toBe('renter');
    expect(r.body.user.password_hash).toBeUndefined();
  });
  test('wrong password and unknown user give the same 401 message', async () => {
    const a = await request(app).post('/api/auth/login').send({ email: ACCOUNTS.renter, password: 'Wrong12345' });
    const b = await request(app).post('/api/auth/login').send({ email: 'nobody@example.com', password: 'Wrong12345' });
    expect(a.status).toBe(401);
    expect(b.status).toBe(401);
    expect(a.body.error).toBe(b.body.error);
  });
  test('SQL injection in email is rejected by validation', async () => {
    const r = await request(app).post('/api/auth/login').send({ email: "' OR 1=1 --", password: 'x' });
    expect(r.status).toBe(400);
  });
  test('/me requires and honours a token', async () => {
    expect((await request(app).get('/api/auth/me')).status).toBe(401);
    expect((await request(app).get('/api/auth/me').set('Authorization', 'Bearer garbage')).status).toBe(401);
    const r = await request(app).get('/api/auth/me').set(await as(ACCOUNTS.owner));
    expect(r.status).toBe(200);
    expect(r.body.user.email).toBe(ACCOUNTS.owner);
  });
  test('deactivated users cannot log in or use an existing token', async () => {
    const headers = await as(ACCOUNTS.renter2);
    const admin = await as(ACCOUNTS.admin);
    const [[u]] = await pool.execute('SELECT id FROM users WHERE email = ?', [ACCOUNTS.renter2]);
    await request(app).patch(`/api/admin/users/${u.id}`).set(admin).send({ isActive: false });
    expect((await request(app).get('/api/auth/me').set(headers)).status).toBe(401);
    expect((await request(app).post('/api/auth/login').send({ email: ACCOUNTS.renter2, password: PASSWORD })).status).toBe(401);
    await request(app).patch(`/api/admin/users/${u.id}`).set(admin).send({ isActive: true });
  });
});
