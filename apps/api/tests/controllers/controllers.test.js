const { test } = require('node:test');
const assert = require('node:assert/strict');
const { randomBytes } = require('node:crypto');
const { useMemoryDatabase } = require('../helpers');
const { createHero, updateHero } = require('../../controllers/heroController');
const { register, login } = require('../../controllers/authController');

async function request(controller, body, id) {
  const res = {
    statusCode: 200,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      this.body = data;
    },
  };
  await controller({ body, user: { userId: 1 }, params: { id } }, res);
  return res;
}

test('criação e edição rejeitam origens inválidas sem alterar as fichas', async (t) => {
  const db = await useMemoryDatabase(t);
  const heroes = db.getRepository('Hero');
  const hero = { nome: 'Superman', habilidade: 'Voo', origem: 'Krypton' };
  const created = await request(createHero, hero);
  assert.equal(created.statusCode, 201);
  const { id } = created.body.hero;

  for (const origem of [false, 0, '', ' ', 'Desconhecida', [], {}]) {
    const create = await request(createHero, { nome: 'Batman', habilidade: 'Voo', origem });
    const edit = await request(updateHero, { origem }, id);
    for (const response of [create, edit]) {
      assert.equal(response.statusCode, 400);
      assert.equal(response.body.error, 'Origem inválida');
    }
  }
  assert.equal(await heroes.count(), 1);
  assert.equal((await heroes.findOneBy({ id })).origem, 'Krypton');
});

test('omitir a origem preserva o valor na edição e null limpa o campo', async (t) => {
  await useMemoryDatabase(t);
  const created = await request(createHero, { nome: 'Batman', habilidade: 'Artes Marciais' });
  const { id, origem } = created.body.hero;
  assert.equal(origem, null);
  assert.equal((await request(updateHero, { origem: 'Terra' }, id)).body.hero.origem, 'Terra');
  assert.equal((await request(updateHero, { nivel: 2 }, id)).body.hero.origem, 'Terra');
  assert.equal((await request(updateHero, { origem: null }, id)).body.hero.origem, null);
});

test('login indica a rota do Quartel', async (t) => {
  await useMemoryDatabase(t);
  const previous = process.env.JWT_SECRET;
  process.env.JWT_SECRET = randomBytes(32).toString('hex');
  t.after(() => {
    if (previous === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = previous;
  });
  const credentials = { username: 'teste', password: 'exemplo' };
  const registered = await request(register, { ...credentials, email: 'teste@example.com' });
  assert.equal(registered.statusCode, 201);
  const response = await request(login, credentials);
  assert.equal(response.statusCode, 200);
  assert.equal(response.body.redirect, '/equipe');
});
