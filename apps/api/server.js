const path = require('node:path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const { AppDataSource } = require('./config/database');
const app = require('./app');

const port = 3001;
AppDataSource.initialize()
  .then(() => {
    app.listen(port, () => console.log(`API disponível em http://localhost:${port}/`));
  })
  .catch((error) => {
    console.error('Erro ao inicializar o SQLite', error.message);
    process.exitCode = 1;
  });
