/** Helpers to feed the Kafka -> Spark pipeline: backfill of existing data and synthetic test events. */
const pool = require('../config/db');
const events = require('./events');
const { randomUUID } = require('crypto');

const iso = (d) => new Date(String(d).replace(' ', 'T') + (String(d).includes('Z') ? '' : 'Z')).toISOString();

/** Publishes one event per existing apartment/reservation with deterministic ids (re-running yields duplicates Spark removes). */
async function backfill() {
  const [apts] = await pool.query(
    `SELECT a.id AS apartment_id, a.owner_id, c.name AS city, a.neighborhood, a.price_monthly, a.bedrooms, a.type, a.area_m2, a.status, a.created_at
       FROM apartments a JOIN cities c ON c.id = a.city_id`);
  const [ress] = await pool.query(
    `SELECT r.id AS reservation_id, r.apartment_id, r.renter_id, c.name AS city, a.neighborhood, r.start_date, r.end_date,
            DATEDIFF(r.end_date, r.start_date) AS nights, r.total_price, r.status, r.created_at
       FROM reservations r JOIN apartments a ON a.id = r.apartment_id JOIN cities c ON c.id = a.city_id`);
  const batch = [];
  for (const { created_at, ...data } of apts) {
    batch.push({ event_id: `backfill-apartment-${data.apartment_id}`, type: 'apartment.created', occurred_at: iso(created_at), version: 1, data });
  }
  for (const { created_at, ...data } of ress) {
    batch.push({ event_id: `backfill-reservation-${data.reservation_id}`, type: 'reservation.created', occurred_at: iso(created_at), version: 1, data });
  }
  if (batch.length) await events.publishRaw(batch);
  return { apartments: apts.length, reservations: ress.length, published: batch.length };
}

const CITIES = [['Prishtina', ['Dardania', 'Arbëria', 'Ulpiana', 'Qendra']], ['Prizren', ['Qendra', 'Lumbardhi']], ['Peja', ['Qendra', 'Kapeshnica']], ['Gjakova', ['Qendra', 'Çarshia']], ['Ferizaj', ['Qendra']], ['Mitrovica', ['Qendra', 'Ura']]];
const TYPES = ['apartment', 'studio', 'penthouse', 'duplex', 'house'];
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

/**
 * Generates synthetic events for verifying the pipeline: valid events (apartment ids >= 900000),
 * exact duplicates (same event_id), and invalid events (bad price, missing city, malformed JSON).
 */
async function sendTestEvents({ valid = 20, duplicates = 5, invalid = 5 } = {}) {
  const out = [];
  const validEvents = [];
  for (let i = 0; i < valid; i++) {
    const [city, hoods] = CITIES[ri(0, CITIES.length - 1)];
    const type = TYPES[ri(0, TYPES.length - 1)];
    const apartment_id = 900000 + i;
    const ev = events.buildEvent('apartment.created', { apartment_id, owner_id: 2, city, neighborhood: hoods[ri(0, hoods.length - 1)], price_monthly: ri(150, 700), bedrooms: type === 'studio' ? 0 : ri(1, 4), type, area_m2: ri(30, 140), status: 'approved' });
    validEvents.push(ev);
    out.push(ev);
  }
  for (let i = 0; i < Math.min(duplicates, validEvents.length); i++) out.push(validEvents[i]); // exact duplicates
  const base = validEvents[0].data;
  const bad = [
    events.buildEvent('apartment.created', { ...base, apartment_id: 910001, price_monthly: -50 }),
    events.buildEvent('apartment.created', { ...base, apartment_id: 910002, city: '' }),
    events.buildEvent('apartment.created', { ...base, apartment_id: 910003, type: 'castle' }),
    events.buildEvent('unknown.event', { foo: 'bar' }),
    '{this is not valid json',
  ];
  out.push(...bad.slice(0, invalid));
  // one reservation per first 5 valid apartments
  for (let i = 0; i < 5 && i < validEvents.length; i++) {
    const d = validEvents[i].data;
    const nights = ri(30, 180);
    out.push(events.buildEvent('reservation.created', { reservation_id: 900000 + i, apartment_id: d.apartment_id, renter_id: 8, city: d.city, neighborhood: d.neighborhood, start_date: '2026-12-15', end_date: '2026-12-15', nights, total_price: Math.round(d.price_monthly * nights / 30), status: 'pending' }));
  }
  await events.publishRaw(out);
  return { sent: out.length, valid: valid + Math.min(5, valid), duplicates: Math.min(duplicates, validEvents.length), invalid: Math.min(invalid, bad.length) };
}

module.exports = { backfill, sendTestEvents, randomUUID };
