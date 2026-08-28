import request from 'supertest';
import { createApp } from '../src/app';
import { store } from '../src/data/store';

const app = createApp();

const validRule = {
  name: 'Low Inventory Alert',
  field: 'inventory',
  operator: '<',
  threshold: 100,
  recipient: 'operations@company.com',
  message: 'Inventory is running low.',
};

describe('Notification System API', () => {
  beforeEach(() => {
    store.rules.length = 0;
    store.notifications.length = 0;
  });

  it('GET /api/health returns ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('POST /api/rules rejects an invalid payload', async () => {
    const res = await request(app).post('/api/rules').send({ name: 'x' });
    expect(res.status).toBe(400);
    expect(res.body.errors.length).toBeGreaterThan(0);
  });

  it('creates, lists, updates, toggles and deletes a rule end-to-end', async () => {
    const createRes = await request(app).post('/api/rules').send(validRule);
    expect(createRes.status).toBe(201);
    const ruleId = createRes.body.id;

    const listRes = await request(app).get('/api/rules');
    expect(listRes.body).toHaveLength(1);

    const updateRes = await request(app).put(`/api/rules/${ruleId}`).send({ threshold: 50 });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.threshold).toBe(50);

    const toggleRes = await request(app).patch(`/api/rules/${ruleId}/toggle`);
    expect(toggleRes.body.enabled).toBe(false);

    const deleteRes = await request(app).delete(`/api/rules/${ruleId}`);
    expect(deleteRes.status).toBe(204);

    const finalList = await request(app).get('/api/rules');
    expect(finalList.body).toHaveLength(0);
  });

  it('POST /api/events/trigger generates a notification when a rule matches', async () => {
    await request(app).post('/api/rules').send(validRule);

    const eventRes = await request(app).post('/api/events/trigger').send({ field: 'inventory', value: 75 });

    expect(eventRes.status).toBe(200);
    expect(eventRes.body.matchedRules).toBe(1);
    expect(eventRes.body.notifications).toHaveLength(1);
    expect(eventRes.body.notifications[0].recipient).toBe('operations@company.com');

    const notificationsRes = await request(app).get('/api/notifications');
    expect(notificationsRes.body).toHaveLength(1);
  });

  it('POST /api/events/trigger generates no notification when nothing matches', async () => {
    await request(app).post('/api/rules').send(validRule);

    const eventRes = await request(app).post('/api/events/trigger').send({ field: 'inventory', value: 500 });

    expect(eventRes.body.matchedRules).toBe(0);
    expect(eventRes.body.notifications).toHaveLength(0);
  });

  it('a disabled rule does not fire', async () => {
    const createRes = await request(app).post('/api/rules').send(validRule);
    await request(app).patch(`/api/rules/${createRes.body.id}/toggle`);

    const eventRes = await request(app).post('/api/events/trigger').send({ field: 'inventory', value: 75 });

    expect(eventRes.body.matchedRules).toBe(0);
  });
});
