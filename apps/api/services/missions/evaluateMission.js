// Cada integrante pode assumir no máximo uma frente. A busca exaustiva pressupõe equipes pequenas.
function evaluateMission(mission, members) {
  const ordered = [...members].sort((a, b) => a.id - b.id);
  let best;
  function assign(index, available, fronts, completed, score) {
    if (index === mission.tasks.length) {
      if (!best || completed > best.completed || (completed === best.completed && score > best.score)) {
        best = { completed, score, fronts };
      }
      return;
    }
    const task = mission.tasks[index];
    for (const member of available) {
      const percent = task.skills[member.habilidade] ?? 0;
      if (!percent) continue;
      const status = percent === 100 ? 'full' : 'partial';
      const points = (task.weight * percent) / 100;
      const front = { id: task.id, title: task.title, status, points, weight: task.weight, member };
      assign(
        index + 1,
        available.filter((item) => item.id !== member.id),
        [...fronts, front],
        completed + Number(task.required && status === 'full'),
        score + points,
      );
    }
    const open = {
      id: task.id,
      title: task.title,
      status: 'open',
      points: 0,
      weight: task.weight,
      member: null,
    };
    assign(index + 1, available, [...fronts, open], completed, score);
  }
  assign(0, ordered, [], 0, 0);
  const required = mission.tasks.filter((task) => task.required);
  let grade = 'Objetivos pendentes';
  if (best.fronts.every((front) => front.status === 'full')) grade = 'Missão completa';
  else if (best.completed === required.length) grade = 'Missão cumprida';
  else if (best.fronts.some((front, i) => mission.tasks[i].required && front.points > 0))
    grade = 'Resultado parcial';

  return {
    ...best,
    grade,
    members: ordered,
    maxScore: mission.tasks.reduce((sum, task) => sum + task.weight, 0),
  };
}

module.exports = { evaluateMission };
