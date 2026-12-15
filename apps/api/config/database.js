const { DataSource } = require('typeorm');
const path = require('path');
const { User } = require('../models/User');
const { Hero } = require('../models/Hero');
const { MissionAttempt } = require('../models/MissionAttempt');

const AppDataSource = new DataSource({
  type: 'sqlite',
  database: path.join(__dirname, '../data/heroes.sqlite'),
  synchronize: true,
  entities: [User, Hero, MissionAttempt],
});

module.exports = { AppDataSource };
