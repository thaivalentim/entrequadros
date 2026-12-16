const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const heroRoutes = require('./routes/heroes');
const missionRoutes = require('./routes/missions');
const errorHandler = require('./middleware/errorHandler');

const app = express();
app.use(cors());
app.use('/api/auth', authRoutes);
app.use(express.json());
app.use('/api/heroes', heroRoutes);
app.use('/api/missoes', missionRoutes);
app.use(errorHandler);

module.exports = app;
