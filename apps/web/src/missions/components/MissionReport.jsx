import { HeroThumbnail } from '../../heroes/HeroArt.jsx';
import { canRead, resolveFront } from '../comic/buildComicPages.js';
import { MissionFront } from './MissionFront.jsx';

const statusNames = { full: 'Concluída', partial: 'Parcial', open: 'Pendente' };

function AttemptSummary({ mission, report }) {
  return (
    <ol className="mission-fronts">
      {report.fronts.map((front) => {
        const { art, name, summary } = resolveFront(mission, report, front);
        return (
          <MissionFront key={front.id} title={front.title} art={art}>
            <p className="front-score">
              <strong>{statusNames[front.status] ?? front.status}</strong>
              <span>
                {front.points} / {front.weight} pontos
              </span>
            </p>
            <div className="front-member">
              {front.member ? (
                <>
                  <HeroThumbnail nome={front.member.nome} />
                  <span>
                    <strong>{name}</strong>
                    {front.member.habilidade}
                  </span>
                </>
              ) : (
                'Sem integrante nesta frente'
              )}
            </div>
            <p>{summary}</p>
          </MissionFront>
        );
      })}
    </ol>
  );
}

export function MissionReport({ mission, report, pending, onRetry, onRead, historyButton }) {
  return (
    <>
      <AttemptSummary mission={mission} report={report} />
      <div className="mission-actions">
        <button className="button button--red" disabled={pending} onClick={onRetry}>
          Tentar outra escalação
        </button>
        {canRead(report) && (
          <button className="text-button" disabled={pending} onClick={onRead}>
            Reler história
          </button>
        )}
        {historyButton}
      </div>
    </>
  );
}
