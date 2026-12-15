const { test } = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { once } = require('node:events');
const jwt = require('jsonwebtoken');
const app = require('../../app');
const { useMemoryDatabase } = require('../helpers');

async function setup(t) {
  const db = await useMemoryDatabase(t);
  const previousSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = randomUUID();
  t.after(() => {
    if (previousSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = previousSecret;
  });

  const heroes = db.getRepository('Hero');
  const [first, second, foreign] = await heroes.save([
    { userId: 1, nome: 'Superman', habilidade: 'Voo' },
    { userId: 1, nome: 'Batman', habilidade: 'Super Força' },
    { userId: 2, nome: 'Flash', habilidade: 'Velocidade' },
  ]);
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise((resolve) => server.close(resolve)));

  async function request(body, userId = 1, mission = 'apagao-na-rua-47') {
    const headers = { 'Content-Type': 'application/json' };
    if (userId) headers.Authorization = 'Bearer ' + jwt.sign({ userId }, process.env.JWT_SECRET);
    const url = `http://127.0.0.1:${server.address().port}/api/missoes/${mission}/tentativas`;
    const response = await fetch(url, {
      method: body ? 'POST' : 'GET',
      headers,
      body: JSON.stringify(body),
    });
    return { status: response.status, data: await response.json() };
  }
  const payload = { memberIds: [first.id, second.id], requestId: randomUUID() };
  return { db, request, payload, first, foreign };
}

test('exige autenticação, missão cadastrada, UUID v4 e escalação válida', async (t) => {
  const { db, request, payload, first, foreign } = await setup(t);
  assert.equal((await request(payload, null)).status, 401);
  assert.equal((await request(payload, 1, 'inexistente')).status, 404);
  for (const requestId of [
    null,
    '-'.repeat(36),
    '00000000-0000-1000-8000-000000000000',
    '00000000-0000-4000-0000-000000000000',
  ]) {
    assert.equal((await request({ ...payload, requestId })).status, 400);
  }
  for (const memberIds of [[], [0], ['1'], [first.id, first.id], [1, 2, 3, 4], null]) {
    assert.equal((await request({ ...payload, memberIds })).status, 400);
  }
  assert.equal((await request({ ...payload, memberIds: [foreign.id] })).status, 409);
  assert.equal(await db.getRepository('MissionAttempt').count(), 0);
});

test('preserva o boletim após a remoção de um integrante e isola tentativas por conta', async (t) => {
  const { db, request, payload, first, foreign } = await setup(t);
  const created = await request(payload);
  assert.equal(created.status, 201);
  const { report } = created.data;
  assert.equal(report.score, 85);
  assert.equal(report.version, 1);
  assert.match(report.fronts[0].text, /Superman/);
  await db.getRepository('Hero').delete(first.id);
  const retry = await request({ ...payload, memberIds: [...payload.memberIds].reverse() });
  assert.equal(retry.status, 200);
  assert.deepEqual(retry.data, created.data);
  assert.equal((await request({ ...payload, memberIds: [first.id] })).status, 409);
  assert.deepEqual((await request(undefined, 2)).data.history, []);
  assert.equal((await request({ ...payload, memberIds: [foreign.id] }, 2)).status, 201);
  const { history } = (await request()).data;
  assert.equal(history.length, 1);
  assert.deepEqual(history[0].report, report);
  assert.ok(history[0].createdAt);
});

test('envios concorrentes com a mesma chave persistem uma única tentativa', async (t) => {
  const { db, request, payload } = await setup(t);
  const responses = await Promise.all([request(payload), request(payload)]);
  assert.deepEqual(responses.map((r) => r.status).sort(), [200, 201]);
  assert.deepEqual(responses[0].data, responses[1].data);
  assert.equal(await db.getRepository('MissionAttempt').count(), 1);
});

test('retorna as 20 tentativas mais recentes em ordem decrescente', async (t) => {
  const { request, payload } = await setup(t);
  const ids = [];
  for (let i = 0; i < 21; i++) {
    const response = await request({ ...payload, requestId: randomUUID() });
    assert.equal(response.status, 201);
    ids.push(response.data.id);
  }
  const { history } = (await request()).data;
  assert.deepEqual(
    history.map((row) => row.id),
    ids.slice(1).reverse(),
  );
});
