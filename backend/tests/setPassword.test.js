const { request, app, pool, ACCOUNTS, PASSWORD } = require('./helpers');
const { setPassword } = require('../scripts/set-password');

afterAll(async () => {
  await setPassword(ACCOUNTS.renter, PASSWORD);
  await pool.end();
});

describe('Password reset script', () => {
  test('changes the password so the old one stops working and the new one logs in', async () => {
    const email = ACCOUNTS.renter;
    await setPassword(email, 'Another-Strong-Pass-2027');
    const old = await request(app).post('/api/auth/login').send({ email, password: PASSWORD });
    expect(old.status).toBe(401);
    const fresh = await request(app).post('/api/auth/login').send({ email, password: 'Another-Strong-Pass-2027' });
    expect(fresh.status).toBe(200);
  });

  test('refuses weak passwords and unknown users', async () => {
    await expect(setPassword(ACCOUNTS.admin, 'short1')).rejects.toThrow(/at least 12/);
    await expect(setPassword(ACCOUNTS.admin, 'onlyletterspassword')).rejects.toThrow(/letters and digits/);
    await expect(setPassword('nobody@example.com', 'Another-Strong-Pass-2027')).rejects.toThrow(/No user/);
  });
});
