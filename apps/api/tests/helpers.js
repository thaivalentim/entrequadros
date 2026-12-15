const { DataSource } = require('typeorm');
const { AppDataSource } = require('../config/database');

async function useMemoryDatabase(t) {
  const db = new DataSource({ ...AppDataSource.options, database: ':memory:' });
  await db.initialize();
  t.after(() => db.destroy());
  t.mock.method(AppDataSource, 'getRepository', db.getRepository.bind(db));
  return db;
}

module.exports = { useMemoryDatabase };
