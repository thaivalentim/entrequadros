const definitions = require('../../../shared/missions/index.cjs');
const { validateAttempt } = require('../validators/missionValidators');
const { getHistory, submitAttempt } = require('../services/missions/missionAttemptService');

const missions = new Map(definitions.map((mission) => [mission.id, mission]));

function loadMission(req, res, next, id) {
  req.mission = missions.get(id);
  if (!req.mission) return res.status(404).json({ error: 'Missão não encontrada.' });
  next();
}

async function getAttemptHistory(req, res, next) {
  try {
    const history = await getHistory(req.user.userId, req.mission.id);
    res.json({ history });
  } catch (error) {
    next(error);
  }
}

async function createAttempt(req, res, next) {
  try {
    const error = validateAttempt(req.body ?? {}, req.mission.maxMembers);
    if (error) return res.status(400).json({ error });
    const { conflict, created, id, report } = await submitAttempt(req.user.userId, req.mission, req.body);
    if (conflict) return res.status(409).json({ error: conflict });
    return res.status(created ? 201 : 200).json({ id, report });
  } catch (error) {
    next(error);
  }
}

module.exports = { loadMission, getAttemptHistory, createAttempt };
