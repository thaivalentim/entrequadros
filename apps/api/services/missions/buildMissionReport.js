const { evaluateMission } = require('./evaluateMission');

function buildMissionReport(mission, members) {
  const evaluation = evaluateMission(mission, members);
  const { title, opening, version, tasks } = mission;
  const fronts = evaluation.fronts.map((front, index) => ({
    ...front,
    text: tasks[index].story[front.status].replaceAll('{hero}', () => front.member?.nome ?? ''),
  }));
  return { ...evaluation, title, opening, version, fronts };
}

module.exports = { buildMissionReport };
