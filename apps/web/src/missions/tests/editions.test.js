import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import options from '../../../../../shared/heroes/options.json' with { type: 'json' };
import missions from '../../../../../shared/missions/index.cjs';
import { editions } from '../editions/index.js';

function checkImage({ src }) {
  if (!src) return;
  const [path, fragment] = src.split('#');
  const file = new URL('../../../public' + path, import.meta.url);
  const contents = readFileSync(file);
  if (fragment) assert.ok(contents.includes(`id="${fragment}"`), src);
}

test('o catálogo usa identificadores e números de edição únicos', () => {
  assert.equal(new Set(missions.map((mission) => mission.id)).size, missions.length);
  assert.equal(new Set(missions.map((mission) => Number(mission.cover.issue))).size, missions.length);
});

for (const mission of missions) {
  test(`a definição, o roteiro e os recursos da missão ${mission.id} são compatíveis`, () => {
    const { tasks, version, maxMembers } = mission;
    assert.ok(Number.isSafeInteger(version) && version > 0);
    assert.ok(Number.isSafeInteger(maxMembers) && maxMembers > 0);
    const taskIds = new Set(tasks.map((task) => task.id));
    assert.equal(taskIds.size, tasks.length);
    assert.ok(tasks.some((task) => task.required));
    for (const task of tasks) {
      for (const ability of Object.keys(task.skills))
        assert.ok(options.habilidade.includes(ability), ability);
      for (const status of ['full', 'partial', 'open']) assert.ok(task.story[status]);
      if (task.art) checkImage(task.art);
    }
    if (mission.art) checkImage(mission.art);
    checkImage({ src: mission.cover.backdrop });

    const { script, art } = editions[mission.id]?.[version] ?? {};
    if (script) {
      const fronts = script.pages
        .flat(2)
        .map((scene) => scene.front)
        .filter(Boolean);
      assert.deepEqual(new Set(fronts), taskIds);
    }
    for (const entry of Object.values(art ?? {})) {
      if (entry.src) checkImage(entry);
      else Object.values(entry).forEach(checkImage);
    }
  });
}
