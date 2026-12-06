const request = require('supertest');
const app = require('../src/app');
const pool = require('../src/config/db');

const PASSWORD = 'Password123!';
const login = async (email, password = PASSWORD) => {
  const r = await request(app).post('/api/auth/login').send({ email, password });
  return r.body.token;
};
const as = async (email) => ({ Authorization: `Bearer ${await login(email)}` });

const validApartment = (over = {}) => ({
  title: 'Apartament i ri në Prishtinë', description: 'Apartament i bukur me dy dhoma gjumi, kuzhinë moderne dhe ballkon.',
  cityId: 1, neighborhood: 'Dardania', address: 'Rr. Test 1', priceMonthly: 450, bedrooms: 2, bathrooms: 1, areaM2: 70, type: 'apartment', furnished: true, ...over,
});

const ACCOUNTS = { admin: 'admin@rental-ks.example', owner: 'arben.krasniqi@example.com', owner2: 'drita.gashi@example.com', renter: 'blerta.morina@example.com', renter2: 'liridon.kelmendi@example.com' };

module.exports = { request, app, pool, as, login, validApartment, ACCOUNTS, PASSWORD };
