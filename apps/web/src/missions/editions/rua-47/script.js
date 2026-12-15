export const script = {
  pages: [
    [
      [{ id: 'city', span: 12, title: true, caption: 'Rua 47. Durante o apagão.' }],
      [
        { id: 'light', span: 4, mobileSpan: 7, sound: 'CLIC CLIC CLIC' },
        { id: 'reply', span: 3, mobileSpan: 5 },
        { id: 'roof', span: 5, front: 'acesso' },
      ],
      [
        { id: 'street', span: 7, front: 'retirada' },
        { id: 'radio', span: 5, front: 'contato' },
      ],
    ],
  ],
  outcomes: {
    acesso: {
      open: { caption: 'A escada cedeu. Do outro lado do vão, Dona Lúcia continua esperando.' },
      partial: { caption: '{hero} achou outra passagem. Do outro lado, Dona Lúcia ainda espera.' },
      full: { caption: '{hero} abriu a passagem. Dona Lúcia ilumina os passos dos socorristas.' },
    },
    retirada: {
      open: { caption: 'As famílias esperam atrás da viga. A saída continua bloqueada.' },
      partial: { caption: '{hero} ajudou o primeiro grupo a sair. Ainda há gente lá dentro.' },
      full: { caption: '{hero} trouxe o último grupo.', speech: 'Falta alguém?', speaker: 'Vizinho' },
    },
    contato: {
      open: { caption: 'No Quartel, só se ouve o chiado do rádio.' },
      partial: { caption: '{hero} ouve a rua, mas a resposta do Quartel se perde no chiado.' },
      full: {
        radio: 'Quartel, {hero} na escuta. Os dois prédios estão no mapa.',
        summary: 'O Quartel recebeu a mensagem de {hero} e registrou os dois prédios.',
      },
    },
  },
};
