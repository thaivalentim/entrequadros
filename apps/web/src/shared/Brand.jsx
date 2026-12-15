export function Brand({ href = '#inicio', onClick }) {
  return (
    <a className="brand" href={href} onClick={onClick} aria-label="Entrequadros, voltar ao início">
      <img src="/entrequadros/page-composition.svg#claro-vermelho" alt="" width="549" height="96" />
    </a>
  );
}
