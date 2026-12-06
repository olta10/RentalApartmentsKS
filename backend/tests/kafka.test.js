const { request, app, pool, as, validApartment, ACCOUNTS } = require('./helpers');
const events = require('../src/services/events');
afterAll(() => pool.end());

describe('Kafka event publishing (producer mocked)', () => {
  const sent = [];
  beforeAll(() => events._setProducerForTests({ send: async (m) => { sent.push(...m.messages.map((x) => JSON.parse(x.value))); } }));
  afterAll(() => events._setProducerForTests(null));

  test('create, update, approve, reserve, accept and delete emit well-formed events in order', async () => {
    const ownerH = await as(ACCOUNTS.owner), adminH = await as(ACCOUNTS.admin), renterH = await as(ACCOUNTS.renter);
    const created = await request(app).post('/api/apartments').set(ownerH).send(validApartment());
    const id = created.body.apartment.id;
    await request(app).put(`/api/apartments/${id}`).set(ownerH).send(validApartment({ priceMonthly: 500 }));
    await request(app).patch(`/api/admin/apartments/${id}/status`).set(adminH).send({ status: 'approved' });
    const day = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
    const res = await request(app).post('/api/reservations').set(renterH).send({ apartmentId: id, startDate: day(5), endDate: day(35) });
    await request(app).patch(`/api/reservations/${res.body.reservation.id}/status`).set(ownerH).send({ status: 'accepted' });
    await request(app).delete(`/api/apartments/${id}`).set(ownerH);

    const mine = sent.filter((e) => e.data.apartment_id === id);
    expect(mine.map((e) => e.type)).toEqual(['apartment.created', 'apartment.updated', 'apartment.updated', 'reservation.created', 'reservation.status_changed', 'apartment.deleted']);
    for (const e of mine) {
      expect(e.event_id).toMatch(/^[0-9a-f-]{36}$/);
      expect(new Date(e.occurred_at).toString()).not.toBe('Invalid Date');
      expect(e.data).toMatchObject({ apartment_id: id, city: 'Prishtina' });
    }
    expect(mine[1].data.price_monthly).toBe(500);
    expect(mine[3].data).toMatchObject({ nights: 30, status: 'pending' });
    expect(new Set(sent.map((e) => e.event_id)).size).toBe(sent.length);
  });

  test('rejected API requests publish nothing', async () => {
    const before = sent.length;
    await request(app).post('/api/apartments').set(await as(ACCOUNTS.owner)).send(validApartment({ priceMonthly: -1 }));
    await request(app).put('/api/apartments/6').set(await as(ACCOUNTS.owner2)).send(validApartment());
    expect(sent.length).toBe(before);
  });
});

describe('Kafka failure tolerance', () => {
  test('API still succeeds when the broker is down', async () => {
    events._setProducerForTests({ send: async () => { throw new Error('broker down'); } });
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const r = await request(app).post('/api/apartments').set(await as(ACCOUNTS.owner)).send(validApartment());
    expect(r.status).toBe(201);
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
    events._setProducerForTests(null);
  });
});

// Real broker round-trip: runs only when KAFKA_INTEGRATION=true (needs a broker on KAFKA_BROKERS)
const integration = process.env.KAFKA_INTEGRATION === 'true' ? describe : describe.skip;
integration('Kafka integration (real broker)', () => {
  test('a published event is consumed from the topic', async () => {
    const { Kafka, logLevel } = require('kafkajs');
    const brokers = (process.env.KAFKA_BROKERS || 'localhost:9092').split(',');
    const topic = `rental.test.${Date.now()}`;
    const kafka = new Kafka({ brokers, logLevel: logLevel.NOTHING });
    const admin = kafka.admin(); await admin.connect(); await admin.createTopics({ topics: [{ topic }] }); await admin.disconnect();
    const consumer = kafka.consumer({ groupId: `t-${Date.now()}` });
    await consumer.connect(); await consumer.subscribe({ topic, fromBeginning: true });
    const received = new Promise((resolve) => consumer.run({ eachMessage: async ({ message }) => resolve(JSON.parse(message.value.toString())) }));
    const producer = kafka.producer(); await producer.connect();
    const ev = events.buildEvent('apartment.created', { apartment_id: 1, city: 'Prishtina' });
    await producer.send({ topic, messages: [{ value: JSON.stringify(ev) }] });
    const got = await Promise.race([received, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 20000))]);
    expect(got.event_id).toBe(ev.event_id);
    await consumer.disconnect(); await producer.disconnect();
  });
});
