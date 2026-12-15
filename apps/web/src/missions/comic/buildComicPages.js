import { displayName } from '../../heroes/heroDossiers.js';
import { editions } from '../editions/index.js';
import { sceneArt } from '../utils/resolveMissionArt.js';

export function canRead(report) {
  return Boolean(
    report?.title &&
    report.opening &&
    Array.isArray(report.fronts) &&
    report.fronts.length &&
    report.fronts.every((front) => front?.id && front.text),
  );
}

function scriptFor(edition, report) {
  return editions[edition.id]?.[report?.version]?.script;
}

export function resolveFront(edition, report, front, script = scriptFor(edition, report)) {
  const name = front.member?.nome && displayName(front.member.nome);
  const outcome = script?.outcomes?.[front.id]?.[front.status];
  const known = outcome && (front.status === 'open' ? !name : Boolean(name));
  const render = (text) => text?.replaceAll('{hero}', () => name);
  return {
    original: front,
    name,
    art: sceneArt(edition, front.id, known ? front.status : 'neutral', report.version),
    summary: known ? render(outcome.summary ?? outcome.caption) : front.text,
    caption: known ? render(outcome.caption) : front.text,
    radio: known ? render(outcome.radio) : undefined,
    speech: known ? render(outcome.speech) : undefined,
    speaker: known ? (outcome.speaker ?? name) : undefined,
  };
}

export function buildComicPages(edition, report, script = scriptFor(edition, report)) {
  if (!canRead(report)) return [];
  const fixedArt = (id) => sceneArt(edition, id, undefined, report.version);
  const fronts = new Map(report.fronts.map((front) => [front.id, front]));
  const expected = new Set(
    script?.pages
      .flat(2)
      .map((scene) => scene.front)
      .filter(Boolean),
  );
  if (expected.size !== fronts.size || !report.fronts.every((front) => expected.has(front.id))) {
    return [
      [
        [{ id: 'opening', title: report.title, caption: report.opening, span: 12, art: fixedArt('opening') }],
        ...report.fronts.map((front) => [
          {
            id: front.id,
            span: 12,
            ...resolveFront(edition, report, front, null),
          },
        ]),
      ],
    ];
  }

  return script.pages.map((rows) =>
    rows.map((row) =>
      row.map((scene) => ({
        ...scene,
        title: scene.title ? report.title : undefined,
        ...(scene.front
          ? resolveFront(edition, report, fronts.get(scene.front), script)
          : { art: fixedArt(scene.id) }),
      })),
    ),
  );
}
