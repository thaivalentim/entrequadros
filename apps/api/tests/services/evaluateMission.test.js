const { test } = require('node:test');
const assert = require('node:assert/strict');
const { evaluateMission } = require('../../services/missions/evaluateMission');
const blackout = require('../../../../shared/missions/apagao-na-rua-47.json');

function roster(...skills) {
  return skills.map((habilidade, i) => ({ id: i + 1, habilidade }));
}

test('distribui a equipe inteira para resolver objetivos sobrepostos', () => {
  const team = roster('Teletransporte', 'Voo', 'Tecnologia Avançada');
  const report = evaluateMission(blackout, team);
  assert.equal(report.score, 100);
  assert.equal(report.grade, 'Missão completa');
  assert.deepEqual(
    report.fronts.map((front) => front.member.id),
    [2, 1, 3],
  );
  assert.deepEqual(evaluateMission(blackout, team.reverse()), report);
});

test('pontuação, bônus e conclusão das frentes são independentes', () => {
  for (const [skills, points, grade] of [
    [['Tecnologia Avançada', 'Super Força', 'Telepatia'], 84, 'Resultado parcial'],
    [['Voo', 'Super Força'], 85, 'Missão cumprida'],
    [['Telepatia'], 15, 'Objetivos pendentes'],
    [['Invisibilidade'], 0, 'Objetivos pendentes'],
  ]) {
    const report = evaluateMission(blackout, roster(...skills));
    assert.equal(report.score, points);
    assert.equal(report.grade, grade);
  }
});

test('outra missão pode priorizar uma frente principal de menor peso e desempatar por ficha', () => {
  const mission = {
    tasks: [
      { id: 'bonus', required: false, weight: 80, skills: { A: 100 } },
      { id: 'principal', required: true, weight: 20, skills: { A: 100 } },
    ],
  };
  assert.equal(evaluateMission(mission, roster('A')).score, 20);
  const tied = roster('A', 'A').reverse();
  assert.equal(evaluateMission(mission, tied).fronts[0].member.id, 1);
});
