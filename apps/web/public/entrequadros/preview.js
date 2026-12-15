const marcas = document.querySelectorAll('img[data-marca]');
const amostras = document.querySelectorAll('.celular');

for (const controle of document.querySelectorAll('input[name="tom"]')) {
  controle.addEventListener('change', () => {
    const acento = controle.value === 'vermelho';
    for (const marca of marcas) {
      const base = marca.getAttribute('src').split('#')[0];
      const variantes = [marca.hasAttribute('data-claro') && 'claro', acento && 'vermelho'];
      const variante = variantes.filter(Boolean).join('-');
      marca.src = variante ? base + '#' + variante : base;
    }
    for (const legenda of document.querySelectorAll('[data-legenda-papel]')) {
      legenda.textContent = acento ? 'Preto e vermelho sobre creme' : 'Preto sobre creme';
    }
    for (const legenda of document.querySelectorAll('[data-legenda-noite]')) {
      legenda.textContent = acento ? 'Claro e vermelho sobre azul-noite' : 'Claro sobre azul-noite';
    }
  });
}

for (const controle of document.querySelectorAll('input[name="largura"]')) {
  controle.addEventListener('change', () => {
    document.documentElement.style.setProperty('--largura-celular', controle.value + 'px');
  });
}

const medidor = new ResizeObserver((entradas) => {
  for (const { target, contentRect } of entradas) {
    target.closest('.celular').querySelector('[data-medida]').textContent = Math.round(contentRect.width) + ' px';
  }
});

for (const amostra of amostras) {
  medidor.observe(amostra.querySelector('.cabecalho'));
}
