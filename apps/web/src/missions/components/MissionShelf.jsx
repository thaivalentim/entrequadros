import { MissionCard } from './MissionCard.jsx';

export function MissionShelf({ issues, onLink }) {
  const [latest, ...previous] = [...issues].sort((a, b) => Number(b.cover.issue) - Number(a.cover.issue));
  if (!latest) return <p className="mission-sheet">Nenhuma edição disponível no momento.</p>;

  return (
    <section className="mission-shelf" aria-label="Edições do Quartel">
      <MissionCard mission={latest} onLink={onLink} featured />
      {previous.length > 0 && (
        <>
          <h2 id="previous-issues">Edições anteriores</h2>
          <ul aria-labelledby="previous-issues">
            {previous.map((issue) => (
              <li key={issue.id}>
                <MissionCard mission={issue} onLink={onLink} />
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
