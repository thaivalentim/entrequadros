const { test } = require('node:test');
const assert = require('node:assert/strict');
const { randomBytes } = require('node:crypto');
const sharp = require('sharp');
const { useMemoryDatabase } = require('../helpers');
const { createHero, updateHero } = require('../../controllers/heroController');
const { register, login } = require('../../controllers/authController');
const { getProfile, updateProfile } = require('../../controllers/profileController');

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
    set() {
      return this;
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

test('perfil preserva o login, limita a edição à conta autenticada e permite remover a foto', async (t) => {
  const db = await useMemoryDatabase(t);
  const users = db.getRepository('User');
  await users.insert([
    { username: 'maria', email: 'maria@example.com', password: 'hash' },
    { username: 'marta', email: 'marta@example.com', password: 'hash' },
  ]);
  const initial = { username: 'maria', displayName: null, bio: null, photo: null };
  assert.deepEqual((await request(getProfile)).body.profile, initial);

  const image = await sharp({ create: { width: 40, height: 60, channels: 3, background: 'blue' } })
    .png()
    .toBuffer();
  const photo = 'data:image/png;base64,' + image.toString('base64');
  const saved = await request(updateProfile, { displayName: ' Maria Silva ', bio: 'Leitora', photo });
  const thumbnail = saved.body.profile.photo;
  assert.match(thumbnail, /^data:image\/webp;base64,/);
  const metadata = await sharp(Buffer.from(thumbnail.split(',')[1], 'base64')).metadata();
  assert.deepEqual([metadata.width, metadata.height], [320, 320]);
  const edited = await request(updateProfile, { bio: '' });
  assert.deepEqual(edited.body.profile, { ...initial, displayName: 'Maria Silva', photo: thumbnail });
  assert.equal((await users.findOneBy({ id: 2 })).displayName, null);
  await request(updateProfile, { displayName: '', photo: null });
  assert.deepEqual((await request(getProfile)).body.profile, initial);
});

test('dados de perfil inválidos rejeitam a alteração inteira', async (t) => {
  const db = await useMemoryDatabase(t);
  const users = db.getRepository('User');
  await users.insert({ username: 'maria', email: 'maria@example.com', password: 'hash' });
  for (const invalid of [
    { username: 'outra' },
    { id: 2 },
    { password: 'nova' },
    { bio: 'x'.repeat(281) },
    { displayName: 'x'.repeat(61) },
    { photo: 'data:image/png;base64,AAAA' },
    { photo: 'https://example.com/foto.png' },
  ]) {
    const result = await request(updateProfile, { displayName: 'Teste', ...invalid });
    assert.equal(result.statusCode, 400);
  }
  assert.equal((await users.findOneBy({ id: 1 })).displayName, null);
});
