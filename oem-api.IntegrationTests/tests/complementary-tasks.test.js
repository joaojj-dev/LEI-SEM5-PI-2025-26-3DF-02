import './helpers/loadEnv.js';
import { before, after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import supertest from 'supertest';
import mongoose from 'mongoose';
import { authHeader } from './helpers/authHeader.js';

let app;
let server;
let request;
let db;
let categoryId;
let taskId;
const runId = Date.now().toString(36);

const categoryApiBase = '/api/complementary-task-categories';
const taskApiBase = '/api/complementary-tasks';

describe('Complementary Tasks API Integration', () => {
  before(async () => {
    console.log('[ComplementaryTasks] before hook start');
    process.env.MONGO_URL = process.env.MONGO_URL || 'mongodb://127.0.0.1:27017/oem-test-tasks';
    process.env.TEST_BYPASS_AUTH = 'true';

    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
    db = await mongoose.connect(process.env.MONGO_URL, { serverSelectionTimeoutMS: 3000 });
    await db.connection.dropDatabase();

    const { buildTestApp } = await import('./helpers/testApp.js');
    app = await buildTestApp({ mongoUri: process.env.MONGO_URL });
    server = app.listen(0);
    request = supertest(server);
    console.log('[ComplementaryTasks] app ready');
  });

  after(async () => {
    if (server) {
      await new Promise(resolve => server.close(resolve));
    }
    if (db) {
      await db.connection.dropDatabase();
      await db.disconnect();
    }
    // Ensure mongoose is fully disconnected
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  });
  
  // 1. Create Category (Prerequisite)
  it('creates a complementary task category', async () => {
    const payload = {
      code: `CAT-${runId}`,
      name: 'Test Category',
      description: 'Category for integration tests',
      defaultDuration: 60
    };

    const res = await request
      .post(categoryApiBase)
      .set(authHeader('admin'))
      .send(payload)
      .expect(201);

    assert.ok(res.body.id);
    assert.equal(res.body.code, payload.code);
    categoryId = res.body.id;
  });

  // 2. Create Task
  it('creates a complementary task', async () => {
    const startTime = new Date();
    startTime.setHours(startTime.getHours() + 1); // 1 hour in future

    const payload = {
      categoryId: categoryId,
      vesselVisitId: 12345,
      responsibleTeam: 'Team Alpha',
      startTime: startTime.toISOString(),
      isSuspending: true
    };

    const res = await request
      .post(taskApiBase)
      .set(authHeader('logistics_operator'))
      .send(payload)
      .expect(201);

    assert.ok(res.body.id);
    assert.equal(res.body.categoryId, categoryId);
    assert.equal(res.body.status, 'Planned');
    taskId = res.body.id;
  });

  // 3. Get All Tasks
  it('lists complementary tasks', async () => {
    const res = await request
      .get(taskApiBase)
      .set(authHeader('logistics_operator'))
      .expect(200);

    assert.ok(Array.isArray(res.body));
    assert.ok(res.body.length >= 1);
    const task = res.body.find(t => t.id === taskId);
    assert.ok(task);
  });

  // 4. Get Task By ID
  it('gets a task by id', async () => {
    const res = await request
      .get(`${taskApiBase}/${taskId}`)
      .set(authHeader('logistics_operator'))
      .expect(200);

    assert.equal(res.body.id, taskId);
  });

  // 5. Update Task
  it('updates a task', async () => {
    const newTeam = 'Team Beta';
    const res = await request
      .put(`${taskApiBase}/${taskId}`)
      .set(authHeader('logistics_operator'))
      .send({ responsibleTeam: newTeam })
      .expect(200);

    assert.equal(res.body.responsibleTeam, newTeam);
  });

  // 6. Start Task (Validation Failure - Too Early)
  it('fails to start task before start time', async () => {
    const res = await request
      .patch(`${taskApiBase}/${taskId}/start`)
      .set(authHeader('logistics_operator'))
      .expect(400); // Expect Bad Request due to timing validation
  });

  // 7. Update Task Start Time to Past (to allow starting)
  it('updates task start time to allow starting', async () => {
    const pastTime = new Date();
    pastTime.setHours(pastTime.getHours() - 1);

    await request
      .put(`${taskApiBase}/${taskId}`)
      .set(authHeader('logistics_operator'))
      .send({ startTime: pastTime.toISOString() })
      .expect(200);
  });

  // 8. Start Task (Success)
  it('starts the task', async () => {
    const res = await request
      .patch(`${taskApiBase}/${taskId}/start`)
      .set(authHeader('logistics_operator'))
      .expect(200);

    assert.equal(res.body.status, 'Ongoing');
  });

  // 9. Complete Task (Success)
  it('completes the task', async () => {
    const res = await request
      .patch(`${taskApiBase}/${taskId}/complete`)
      .set(authHeader('logistics_operator'))
      .expect(200);

    assert.equal(res.body.status, 'Completed');
    assert.ok(res.body.endTime);
  });

  // 10. Delete Task
  it('deletes the task', async () => {
    await request
      .delete(`${taskApiBase}/${taskId}`)
      .set(authHeader('logistics_operator'))
      .expect(204);

    await request
      .get(`${taskApiBase}/${taskId}`)
      .set(authHeader('logistics_operator'))
      .expect(404);
  });
});

