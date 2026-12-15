import { test } from 'node:test';
import assert from 'node:assert/strict';
import blackout from '../../../../../shared/missions/apagao-na-rua-47.json' with { type: 'json' };
import { buildComicPages, canRead, resolveFront } from '../comic/buildComicPages.js';
import { editions } from '../editions/index.js';
import { illustrationsFor } from '../editions/illustration.js';
import { sceneArt } from '../utils/resolveMissionArt.js';

const trio = [
  { id: 1, nome: 'Cyborg', habilidade: 'Tecnologia Avançada' },
  { id: 2, nome: 'Spider-Man', habilidade: 'Super Força' },
  { id: 3, nome: 'Black Widow', habilidade: 'Telepatia' },
];

function attempt(members, statuses = ['partial', 'full', 'full']) {
  const { title, opening, version } = blackout;
  const fronts = ['acesso', 'retirada', 'contato'].map((id, index) => ({
    id,
    status: statuses[index],
    member: members[index] ?? null,
    text: 'Texto persistido de ' + id,
  }));
  return { title, opening, version, fronts, members };
}

test('edição 01 segue a ordem editorial e usa os vínculos gravados, mesmo fora de ordem', () => {
  const report = attempt(trio);
  report.fronts.reverse();
  const saved = structuredClone(report);
  const [page] = buildComicPages(blackout, report);
  assert.equal(sceneArt(blackout, 'cover').src, '/missions/rua-47/buildings.jpeg');
  assert.deepEqual(
    page.map((row) => row.map((panel) => panel.span)),
    [[12], [4, 3, 5], [7, 5]],
  );
  const [opening, light, reply, roof, street, radio] = page.flat();
  assert.equal(opening.title, report.title);
  assert.equal(light.sound, 'CLIC CLIC CLIC');
  assert.equal(reply.caption, undefined);
  assert.match(roof.caption, /Ciborgue.*espera/);
  assert.deepEqual(roof.art, sceneArt(blackout, 'acesso', 'partial'));
  assert.match(street.caption, /Homem-Aranha/);
  assert.equal(street.speaker, 'Vizinho');
  assert.match(radio.radio, /Viúva Negra/);
  assert.equal(radio.original, report.fronts[0]);
  assert.deepEqual(report, saved);
});

test('trocar a equipe muda o cenário e não atribui ações a uma frente descoberta', () => {
  const report = attempt([{ id: 5, nome: 'Martian Manhunter', habilidade: 'Voo' }], ['full', 'open', 'open']);
  const [, , , roof, street, radio] = buildComicPages(blackout, report).flat(2);
  assert.deepEqual(roof.art, sceneArt(blackout, 'acesso', 'full'));
  assert.match(roof.caption, /Caçador de Marte/);
  assert.equal(street.original.member, null);
  assert.equal(street.speech, undefined);
  assert.match(street.caption, /bloqueada/);
  assert.equal(radio.radio, undefined);
  assert.match(radio.caption, /chiado/);
});

test('contato parcial não produz transmissão e retirada parcial não conclui a cena', () => {
  const report = attempt(
    [
      { id: 5, nome: 'Cyborg', habilidade: 'Agilidade Sobrehumana' },
      { id: 4, nome: 'Superman', habilidade: 'Elasticidade' },
      { id: 6, nome: 'Daredevil', habilidade: 'Super Audição' },
    ],
    ['partial', 'partial', 'partial'],
  );
  const [street, radio] = buildComicPages(blackout, report).flat(2).slice(-2);
  assert.deepEqual(street.art, sceneArt(blackout, 'retirada', 'partial'));
  assert.equal(street.speech, undefined);
  assert.deepEqual(radio.art, sceneArt(blackout, 'contato', 'partial'));
  assert.equal(radio.radio, undefined);
  assert.match(radio.caption, /Demolidor/);
});

test('preserva prosa desconhecida sem interpretar marcação ou fabricar uma fala', () => {
  const report = attempt(trio);
  const text = 'Mensagem de <b>teste</b>';
  Object.assign(report.fronts.at(-1), { status: 'unknown', text });
  const last = buildComicPages(blackout, report).flat(2).at(-1);
  assert.equal(last.caption, text);
  assert.equal(last.radio, undefined);
  report.version = 99;
  assert.deepEqual(
    buildComicPages(blackout, report)
      .flat(2)
      .map((scene) => scene.caption),
    [report.opening, ...report.fronts.map((front) => front.text)],
  );
});

test('nova edição pode ordenar faixas e páginas ou usar o formato simples sem arte', () => {
  const edition = { id: 'teste' };
  const report = {
    title: 'Teste',
    opening: 'Início',
    fronts: [
      { id: 'a', text: 'A' },
      { id: 'b', text: 'B' },
    ],
  };
  const script = {
    pages: [
      [[{ id: 'intro', title: true, span: 12 }], [{ id: 'b', front: 'b', span: 12 }]],
      [[{ id: 'a', front: 'a', span: 12 }]],
    ],
  };
  const pages = buildComicPages(edition, report, script);
  assert.deepEqual(
    pages.map((rows) => rows.flat().map((scene) => scene.id)),
    [['intro', 'b'], ['a']],
  );
  const simple = buildComicPages(edition, report).flat(2);
  assert.deepEqual(
    simple.map((scene) => scene.caption),
    ['Início', 'A', 'B'],
  );
  assert.equal(simple[0].art, null);
  assert.equal(canRead({ title: 'Somente nota', score: 100 }), false);
  assert.deepEqual(buildComicPages(edition, { ...report, fronts: [] }), []);
});

test('cada edição define sua pasta, créditos e recortes por ilustração', () => {
  const image = illustrationsFor('outra-rua', 'Equipe');
  const cover = image('capa.jpg', '2 / 3', 'Rua vista do alto', { focus: '20% 50%' });
  assert.equal(cover.src, '/missions/outra-rua/capa.jpg');
  assert.equal(cover.credit, 'Equipe');
  assert.equal(cover.mobile, cover.focus);
  const city = image('cidade.webp', '5 / 2', 'Cidade', {
    mobile: '65% 50%',
    credit: 'Autora',
    source: 'Acervo da autora',
  });
  assert.equal(city.focus, '50% 50%');
  assert.equal(city.mobile, '65% 50%');
  assert.equal(city.credit, 'Autora');
  assert.equal(city.source, 'Acervo da autora');
});

test('chamado usa a versão atual e a releitura e o boletim usam a versão salva', (t) => {
  const mission = { id: 'teste-versoes', version: 2 };
  const image = illustrationsFor('teste');
  const script = {
    pages: [[[{ id: 'city', span: 12 }], [{ id: 'ponte', front: 'acesso', span: 12 }]]],
    outcomes: { acesso: { full: { caption: '{hero} chegou.' } } },
  };
  editions[mission.id] = {
    1: {
      script,
      art: {
        city: image('cidade.jpg', '5 / 2', 'Cidade'),
        acesso: {
          base: image('ponte.png', '5 / 4', 'Ponte fechada'),
          full: image('livre.webp', '5 / 4', 'Ponte livre'),
        },
      },
    },
    2: { script, art: { acesso: image('nova.webp', '5 / 4', 'Ponte nova') } },
  };
  t.after(() => {
    delete editions[mission.id];
  });

  const front = { id: 'acesso', status: 'full', member: trio[0], text: 'Chegou.' };
  const report = { version: 1, title: 'Ponte', opening: 'Início', fronts: [front] };
  const [city, bridge] = buildComicPages(mission, report).flat(2);
  assert.equal(city.art.src, '/missions/teste/cidade.jpg');
  assert.equal(bridge.art.src, '/missions/teste/livre.webp');
  assert.equal(resolveFront(mission, report, front).art.src, '/missions/teste/livre.webp');
  assert.equal(sceneArt(mission, 'acesso', 'partial', 1).src, '/missions/teste/ponte.png');
  assert.equal(sceneArt(mission, 'acesso').src, '/missions/teste/nova.webp');
  assert.equal(sceneArt(mission, 'acesso', 'full').src, '/missions/teste/nova.webp');
});
