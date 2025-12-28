import './helpers/loadEnv.js';
import { before, after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import supertest from 'supertest';
import axios from 'axios';
import mongoose from 'mongoose';
import { authHeader } from './helpers/authHeader.js';

process.on('unhandledRejection', err => console.error('UnhandledRejection:', err));
process.on('uncaughtException', err => console.error('UncaughtException:', err));

let app;
let request;
let db;

const apiBase = '/api/vessel-visit-executions';
before(async () => {
  // Use isolated DB name to avoid clashes with other suites
  process.env.MONGO_URL = process.env.MONGO_URL || 'mongodb://127.0.0.1:27017/oem-test-vves';
  process.env.TEST_BYPASS_AUTH = 'true';

  // Connect and clear the test database to avoid touching real data
  db = await mongoose.connect(process.env.MONGO_URL, { serverSelectionTimeoutMS: 3000 });
  await db.connection.dropDatabase();

  // Avoid external HTTP in fetchVvnById
  process.env.VESSEL_VISIT_API_URL = 'http://localhost:0';
  axios.get = async () => ({ data: null });

  const { buildTestApp } = await import('./helpers/testApp.js');
  app = await buildTestApp({ mongoUri: process.env.MONGO_URL });
  request = supertest(app);
});

after(async () => {
  if (db) {
    await db.connection.dropDatabase();
    await db.disconnect();
  }
});

describe('Vessel Visit Executions API integration (US 4.1.10 & 4.1.11)', () => {
  it('rejects completion when operations are pending', async () => {
    const create = await request
      .post(apiBase)
      .set(authHeader(['logistics_operator']))
      .send({
        vvnId: 1,
        vesselId: '1',
        vesselName: 'MSC Vessel',
        actualArrival: '2026-11-28T09:00:00.000Z',
        actualDeparture: '2026-11-28T20:05:00.000Z',
        berth: 'DOCK-1',
        executedOperations: [
          {
            id: 'op1',
            plannedOperationId: 'op1',
            operationType: 'UNLOAD',
            status: 'planned'
          }
        ]
      })
      .expect(201);

    const id = create.body.id;
    await request
      .post(`${apiBase}/${id}/complete`)
      .set(authHeader(['logistics_operator']))
      .send({
        actualUnberthTime: '2026-11-28T19:30:00.000Z',
        actualPortDeparture: '2026-11-28T20:05:00.000Z'
      })
      .expect((res) => assert([400, 409].includes(res.status)));
  });

  it('allows completion when ops done and enforces read-only for operator', async () => {
    const create = await request
      .post(apiBase)
      .set(authHeader(['logistics_operator']))
      .send({
        vvnId: 2,
        vesselId: '2',
        vesselName: 'Evergreen',
        actualArrival: '2026-11-29T10:00:00.000Z',
        actualDeparture: '2026-11-29T18:00:00.000Z',
        berth: 'DOCK-2',
        executedOperations: [
          {
            id: 'op-done',
            plannedOperationId: 'op-done',
            operationType: 'LOAD',
            status: 'completed'
          }
        ]
      })
      .expect(201);
    const id = create.body.id;

    await request
      .post(`${apiBase}/${id}/complete`)
      .set(authHeader(['logistics_operator']))
      .send({
        actualUnberthTime: '2026-11-29T17:30:00.000Z',
        actualPortDeparture: '2026-11-29T18:05:00.000Z'
      })
      .expect(200);

    await request
      .put(`${apiBase}/${id}`)
      .set(authHeader(['logistics_operator']))
      .send({ notes: 'should be read-only' })
      .expect((res) => assert([400, 403, 409].includes(res.status)));

    await request
      .delete(`${apiBase}/${id}`)
      .set(authHeader(['admin']))
      .expect(204);
  });
});
