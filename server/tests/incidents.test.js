const assert = require('node:assert/strict');
const { after, afterEach, before, describe, test } = require('node:test');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const request = require('supertest');
const app = require('../src/app');
const Incident = require('../src/models/Incident');

let mongoServer;

before(async () => {
  mongoServer = await MongoMemoryServer.create({ binary: { version: '8.0.4' } });
  await mongoose.connect(mongoServer.getUri());
});

afterEach(async () => {
  await Incident.deleteMany({});
});

after(async () => {
  await mongoose.connection.close();
  await mongoServer.stop();
});

function validPayload(overrides = {}) {
  return {
    title: 'Payments API returning 500s',
    service: 'payments',
    severity: 'P1',
    ...overrides,
  };
}

describe('POST /api/incidents', () => {
  test('creates an incident with valid fields', async () => {
    const res = await request(app).post('/api/incidents').send(validPayload());

    assert.strictEqual(res.status, 201);
    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.data.status, 'Open');
    assert.strictEqual(res.body.data.title, 'Payments API returning 500s');
  });

  test('rejects missing required fields', async () => {
    const res = await request(app).post('/api/incidents').send({});

    assert.strictEqual(res.status, 400);
    assert.strictEqual(res.body.success, false);
    assert.ok(Array.isArray(res.body.errors));
    assert.ok(res.body.errors.length > 0);
    assert.ok(res.body.errors.some((e) => e.path === 'title'));
  });

  test('rejects an invalid severity', async () => {
    const res = await request(app).post('/api/incidents').send(validPayload({ severity: 'P5' }));

    assert.strictEqual(res.status, 400);
    assert.strictEqual(res.body.success, false);
    assert.ok(res.body.errors.some((e) => e.path === 'severity'));
  });

  test('ignores resolvedAt passed in the request body', async () => {
    const res = await request(app)
      .post('/api/incidents')
      .send(validPayload({ resolvedAt: new Date().toISOString() }));

    assert.strictEqual(res.status, 201);
    assert.strictEqual(res.body.data.resolvedAt, undefined);
  });
});

describe('GET /api/incidents', () => {
  test('filters by severity', async () => {
    await Incident.create(validPayload({ title: 'P1 incident', severity: 'P1' }));
    await Incident.create(validPayload({ title: 'P2 incident', severity: 'P2' }));

    const res = await request(app).get('/api/incidents').query({ severity: 'P1' });

    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.data.length, 1);
    assert.strictEqual(res.body.data[0].severity, 'P1');
  });

  test('search with a regex special character does not 500 and still matches', async () => {
    await Incident.create(validPayload({ title: 'Database (primary) down' }));

    const res = await request(app).get('/api/incidents').query({ search: '(' });

    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.data.length, 1);
    assert.strictEqual(res.body.data[0].title, 'Database (primary) down');
  });
});

describe('GET /api/incidents/:id', () => {
  test('malformed id returns 400', async () => {
    const res = await request(app).get('/api/incidents/not-an-id');

    assert.strictEqual(res.status, 400);
    assert.deepStrictEqual(res.body, { success: false, message: 'Invalid id' });
  });

  test('well-formed but non-existent id returns 404', async () => {
    const missingId = new mongoose.Types.ObjectId();
    const res = await request(app).get(`/api/incidents/${missingId}`);

    assert.strictEqual(res.status, 404);
    assert.strictEqual(res.body.success, false);
  });
});

describe('PUT /api/incidents/:id', () => {
  test('changing status to Resolved sets resolvedAt and logs an update', async () => {
    const incident = await Incident.create(validPayload());

    const res = await request(app)
      .put(`/api/incidents/${incident._id}`)
      .send({ status: 'Resolved' });

    assert.strictEqual(res.status, 200);
    assert.ok(res.body.data.resolvedAt);
    assert.ok(
      res.body.data.updates.some((u) => /status changed from open to resolved/i.test(u.message))
    );
  });
});

describe('POST /api/incidents/:id/updates', () => {
  test('adds an update to the timeline', async () => {
    const incident = await Incident.create(validPayload());

    const res = await request(app)
      .post(`/api/incidents/${incident._id}/updates`)
      .send({ message: 'Rolled back the bad deploy' });

    assert.strictEqual(res.status, 201);
    assert.ok(res.body.data.updates.some((u) => u.message === 'Rolled back the bad deploy'));
  });
});

describe('DELETE /api/incidents/:id', () => {
  test('deletes the incident, then 404s on a repeat delete', async () => {
    const incident = await Incident.create(validPayload());

    const first = await request(app).delete(`/api/incidents/${incident._id}`);
    assert.strictEqual(first.status, 200);
    assert.strictEqual(first.body.success, true);

    const second = await request(app).delete(`/api/incidents/${incident._id}`);
    assert.strictEqual(second.status, 404);
  });
});

describe('GET /api/incidents/stats', () => {
  test('aggregates total, byStatus, openBySeverity and avgResolutionMinutes', async () => {
    await Incident.create(validPayload({ title: 'Open P1', severity: 'P1', status: 'Open' }));
    await Incident.create(
      validPayload({ title: 'Investigating P2', severity: 'P2', status: 'Investigating' })
    );
    const resolved = await Incident.create(
      validPayload({ title: 'Resolved P3', severity: 'P3', status: 'Resolved' })
    );

    // Mongoose's timestamps plugin silently strips createdAt from updateOne()'s
    // $set, so set it via the raw driver collection instead.
    const createdAt = new Date('2026-01-01T00:00:00.000Z');
    const resolvedAt = new Date('2026-01-01T01:30:00.000Z'); // +90 minutes
    await Incident.collection.updateOne({ _id: resolved._id }, { $set: { createdAt, resolvedAt } });

    const res = await request(app).get('/api/incidents/stats');

    assert.strictEqual(res.status, 200);
    assert.deepStrictEqual(res.body.data, {
      total: 3,
      byStatus: { Open: 1, Investigating: 1, Resolved: 1 },
      openBySeverity: { P1: 1, P2: 1, P3: 0, P4: 0 },
      avgResolutionMinutes: 90,
    });
  });
});

describe('unknown routes', () => {
  test('returns 404 for a route outside /api/incidents', async () => {
    const res = await request(app).get('/api/some-unknown-route');

    assert.strictEqual(res.status, 404);
    assert.deepStrictEqual(res.body, { success: false, message: 'Route not found' });
  });
});
