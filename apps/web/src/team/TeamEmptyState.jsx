export function TeamEmptyState() {
  return (
    <div className="quartel-empty">
      <div className="quartel-empty__copy">
        <h2>Recrute seu primeiro herói</h2>
        <p>Escolha um herói no catálogo para começar a montar sua equipe.</p>
      </div>
      <img
        className="quartel-empty__art"
        src="/images/team/no-hero-yet.jpeg"
        width="736"
        height="1117"
        alt="Uma mão verde aperta o rosto de Deadpool, que diz que não é assim que se trata um convidado."
      />
    </div>
  );
}
