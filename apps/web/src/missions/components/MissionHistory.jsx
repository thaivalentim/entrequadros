import { HeroThumbnail } from '../../heroes/HeroArt.jsx';
import { displayName } from '../../heroes/heroDossiers.js';
import { canRead } from '../comic/buildComicPages.js';

export function MissionHistory({ history, onOpen }) {
  if (!history.length) return <p>Seu primeiro boletim aparecerá aqui depois da missão.</p>;
  return (
    <ol className="mission-history">
      {history.map(({ id, report, createdAt }) => (
        <li key={id}>
          <div>
            <time dateTime={createdAt}>{new Date(createdAt).toLocaleString('pt-BR')}</time>
            <h3>{report.grade}</h3>
          </div>
          <div className="history-team">
            {report.members?.map((member) => (
              <span key={member.id} title={displayName(member.nome)}>
                <HeroThumbnail nome={member.nome} />
                <span className="sr-only">{displayName(member.nome)}</span>
              </span>
            ))}
          </div>
          <strong>
            {report.score} / {report.maxScore} pontos
          </strong>
          <div className="mission-actions">
            {canRead(report) && (
              <button className="text-button" onClick={() => onOpen(report, 'story')}>
                Reler história
              </button>
            )}
            {report.fronts?.length > 0 && (
              <button className="text-button" onClick={() => onOpen(report, 'report')}>
                Ver boletim
              </button>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
