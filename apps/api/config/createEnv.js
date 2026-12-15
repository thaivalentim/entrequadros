const { randomBytes } = require('node:crypto');
const { writeFileSync } = require('node:fs');
const path = require('node:path');

const destination = path.join(__dirname, '../.env');
try {
  const secret = randomBytes(32).toString('hex');
  writeFileSync(destination, `JWT_SECRET=${secret}\n`, { flag: 'wx', mode: 0o600 });
  console.log('Arquivo apps/api/.env criado.');
} catch (error) {
  if (error.code !== 'EEXIST') throw error;
  console.log('Arquivo apps/api/.env preservado. Verifique se JWT_SECRET está definido.');
}
