import { teamPath } from '../../app/navigation.js';
import { MissionArt } from './MissionArt.jsx';
import { sceneArt } from '../utils/resolveMissionArt.js';
import { issueTheme } from '../utils/issueTheme.js';

function IssueCover({ mission, href, onLink }) {
  return (
    <a
      id={`issue-${mission.id}`}
      className="mission-cover"
      href={href}
      onClick={onLink}
      aria-label={`Ler ${mission.title}, edição ${mission.cover.issue}`}
    >
      <MissionArt art={sceneArt(mission, 'cover')} />
      <div className="mission-cover__imprint">
        <span>Entrequadros</span>
        <b>Nº {mission.cover.issue}</b>
      </div>
      <span className="mission-cover__title">{mission.title}</span>
    </a>
  );
}

export function MissionCard({ mission, onLink, featured = false }) {
  const { cover } = mission;
  const href = `${teamPath('missoes')}&missao=${encodeURIComponent(mission.id)}`;
  const Title = featured ? 'h2' : 'h3';
  return (
    <article
      className={featured ? 'quartel-empty mission-feature' : 'mission-card'}
      style={issueTheme(mission)}
    >
      {featured && (
        <div className="mission-feature__art" aria-hidden="true">
          <img src="/missions/shared/mission.png" width="736" height="1308" alt="" />
        </div>
      )}
      <IssueCover mission={mission} href={href} onLink={onLink} />
      <div className={featured ? 'quartel-empty__copy issue-copy' : 'issue-copy'}>
        <span className="mission-kicker">
          {featured ? 'Edições do Quartel' : mission.location} · Nº {cover.issue}
        </span>
        <Title>{mission.title}</Title>
        <p>{cover.teaser}</p>
        <a className={featured ? 'button button--red' : 'text-button'} href={href} onClick={onLink}>
          Ler chamado<span className="sr-only"> de {mission.title}</span> <span aria-hidden="true">→</span>
        </a>
      </div>
    </article>
  );
}
