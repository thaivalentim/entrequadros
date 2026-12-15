import { illustrationsFor } from '../illustration.js';

const illustration = illustrationsFor('rua-47', 'Entrequadros · SVG original provisório');

export const art = {
  cover: illustration(
    'buildings.jpeg',
    '2 / 3',
    'Prédios altos e letreiros iluminam uma rua movimentada à noite.',
    { credit: 'Imagem fornecida para a capa' },
  ),
  city: illustration(
    'cidade.svg',
    '5 / 2',
    'Uma janela à esquerda e um ponto de luz do outro lado da rua rompem a escuridão.',
    { safe: 'sky', mobile: '48% 50%' },
  ),
  light: illustration(
    'lanterna.svg',
    '1 / 1',
    'Dona Lúcia aperta o interruptor com o polegar. Três lampejos cruzam o vão.',
    { safe: 'top-left', mobile: '54% 50%' },
  ),
  reply: illustration(
    'resposta.svg',
    '3 / 4',
    'No terraço em frente, uma silhueta ergue uma luz de volta na direção de Dona Lúcia.',
  ),
  acesso: {
    base: illustration('terraco.svg', '5 / 4', 'A escada está partida. Dona Lúcia ilumina o vão.'),
    partial: illustration(
      'terraco.svg#partial',
      '5 / 4',
      'Um socorrista avista outra passagem, ainda curta para atravessar o vão.',
    ),
    full: illustration(
      'terraco.svg#full',
      '5 / 4',
      'Dois socorristas atravessam a passarela até Dona Lúcia.',
    ),
  },
  retirada: {
    base: illustration('calcada.svg', '7 / 4', 'Uma viga caída prende os moradores na entrada.', {
      focus: '35% 50%',
    }),
    partial: illustration(
      'calcada.svg#partial',
      '7 / 4',
      'Uma criança e um adulto chegam à rua. Ainda há pessoas atrás da viga.',
    ),
    full: illustration('calcada.svg#full', '7 / 4', 'O grupo chega à calçada. Um vizinho ergue a mão.', {
      safe: 'right',
      focus: '65% 50%',
    }),
  },
  contato: {
    base: illustration('radio.svg', '5 / 4', 'O rádio mostra estática. As duas luzes estão apagadas.', {
      focus: '50% 90%',
    }),
    partial: illustration(
      'radio.svg#partial',
      '5 / 4',
      'Uma única luz se acende e a onda no visor se interrompe.',
      { focus: '50% 90%' },
    ),
    full: illustration(
      'radio.svg#full',
      '5 / 4',
      'A onda se estabiliza e dois pontos de luz brilham no painel.',
      { safe: 'transmission', focus: '50% 90%' },
    ),
  },
};
