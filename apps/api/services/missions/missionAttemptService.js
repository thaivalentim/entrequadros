const { In } = require('typeorm');
const { AppDataSource } = require('../../config/database');
const { isUniqueConstraintError } = require('../../utils/sqliteConstraints');
const { buildMissionReport } = require('./buildMissionReport');

const HISTORY_LIMIT = 20;

async function getHistory(userId, missionId) {
  return AppDataSource.getRepository('MissionAttempt').find({
    where: { userId, missionId },
    select: { id: true, createdAt: true, report: true },
    order: { id: 'DESC' },
    take: HISTORY_LIMIT,
  });
}

function replayAttempt(attempt, missionId, memberIds) {
  const { id, report } = attempt;
  if (
    attempt.missionId !== missionId ||
    report.members.length !== memberIds.length ||
    !report.members.every((member) => memberIds.includes(member.id))
  ) {
    return { conflict: 'Este envio pertence a outra missão ou escalação.' };
  }
  return { created: false, id, report };
}

async function submitAttempt(userId, mission, { requestId, memberIds }) {
  const attempts = AppDataSource.getRepository('MissionAttempt');
  const key = { userId, requestId };
  // O reenvio recupera o boletim original, inclusive após alterações na equipe.
  const previous = await attempts.findOneBy(key);
  if (previous) return replayAttempt(previous, mission.id, memberIds);

  const members = await AppDataSource.getRepository('Hero').find({
    where: { userId, id: In(memberIds) },
    select: { id: true, nome: true, habilidade: true },
  });
  if (members.length !== memberIds.length) {
    return { conflict: 'Sua equipe mudou. Revise a escalação.' };
  }

  const report = buildMissionReport(mission, members);
  try {
    const saved = await attempts.insert({ ...key, missionId: mission.id, report });
    return { created: true, id: saved.identifiers[0].id, report };
  } catch (error) {
    // Uma requisição concorrente pode ter gravado a mesma chave após a consulta inicial.
    if (!isUniqueConstraintError(error, 'mission_attempts.userId, mission_attempts.requestId')) throw error;
    const concurrent = await attempts.findOneBy(key);
    if (!concurrent) throw error;
    return replayAttempt(concurrent, mission.id, memberIds);
  }
}

module.exports = { getHistory, submitAttempt };
