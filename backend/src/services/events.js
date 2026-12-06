/**
 * Domain event publishing to Apache Kafka.
 * Publishing is best-effort: the API never fails because Kafka is down.
 */
const { randomUUID } = require('crypto');
const { Kafka, logLevel } = require('kafkajs');
const config = require('../config');

let producer = null;
let connecting = null;
let injected = null; // test hook

const EVENT_TYPES = ['apartment.created', 'apartment.updated', 'apartment.deleted', 'reservation.created', 'reservation.status_changed'];

function buildEvent(type, data) {
  return { event_id: randomUUID(), type, occurred_at: new Date().toISOString(), version: 1, data };
}

async function getProducer() {
  if (injected) return injected;
  if (producer) return producer;
  if (!connecting) {
    const kafka = new Kafka({ clientId: 'rental-ks-api', brokers: config.kafka.brokers, logLevel: logLevel.NOTHING, retry: { retries: 2, initialRetryTime: 200 }, connectionTimeout: 3000 });
    const p = kafka.producer({ allowAutoTopicCreation: true });
    connecting = p.connect().then(() => { producer = p; return p; }).finally(() => { connecting = null; });
  }
  return connecting;
}

/** Publishes an event. Resolves with the event on success, or null when disabled / failed. */
async function publish(type, data, { force = false } = {}) {
  if (!config.kafka.enabled && !force && !injected) return null;
  const event = buildEvent(type, data);
  try {
    const p = await getProducer();
    await p.send({ topic: config.kafka.topic, messages: [{ key: String(data.apartment_id ?? data.reservation_id ?? event.event_id), value: JSON.stringify(event) }] });
    return event;
  } catch (err) {
    console.error(`[kafka] publish failed for ${type}: ${err.message}`);
    return null;
  }
}

/** Publishes raw payloads as-is (used by the test-event generator to inject duplicates/invalid events). */
async function publishRaw(payloads) {
  const p = await getProducer();
  await p.send({ topic: config.kafka.topic, messages: payloads.map((v) => ({ key: String(v?.data?.apartment_id ?? 'x'), value: typeof v === 'string' ? v : JSON.stringify(v) })) });
}

async function disconnect() {
  if (producer) { await producer.disconnect().catch(() => {}); producer = null; }
}

const _setProducerForTests = (p) => { injected = p; };

module.exports = { publish, publishRaw, buildEvent, disconnect, EVENT_TYPES, _setProducerForTests };
