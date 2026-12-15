import { useEffect, useRef } from 'react';
import { teamPath } from '../app/navigation.js';
import { ComicReader } from './comic/ComicReader.jsx';
import { MissionShelf } from './components/MissionShelf.jsx';
import { MissionBrief } from './components/MissionBrief.jsx';
import { MissionHistory } from './components/MissionHistory.jsx';
import { MissionReport } from './components/MissionReport.jsx';
import { MissionSquad } from './components/MissionSquad.jsx';
import { useMissionAttempt } from './hooks/useMissionAttempt.js';
import { issueTheme } from './utils/issueTheme.js';
import './missions.css';

export function MissionPanel({ missionId, ...props }) {
  const mission = __MISSION_ISSUES__.find((issue) => issue.id === missionId);
  const previous = useRef(missionId);
  useEffect(() => {
    if (missionId === previous.current) return;
    const target = mission ? 'mission-reader-title' : `issue-${previous.current}`;
    document.getElementById(target)?.focus();
    previous.current = missionId;
  }, [missionId, mission]);
  if (mission) {
    const draft = props.draft?.missionId === mission.id ? props.draft : null;
    return <MissionReader key={mission.id} mission={mission} {...props} draft={draft} />;
  }
  return <MissionShelf issues={__MISSION_ISSUES__} onLink={props.onLink} />;
}

function MissionReader(props) {
  const { mission, session, onLink, expired, onLogin, result, onRetry } = props;
  const {
    stage,
    report,
    history,
    pending,
    problem,
    selectedIds,
    toggle,
    retry,
    navigate,
    openReport,
    submit,
    loadHistory,
  } = useMissionAttempt(props);
  const heading = useRef(null);
  useEffect(() => {
    if (!heading.current) return;
    heading.current.focus({ preventScroll: true });
    heading.current.closest('.mission-sheet').scrollIntoView({ block: 'start' });
  }, [stage, report]);

  if (stage === 'story') {
    return (
      <ComicReader mission={mission} report={report} onLink={onLink} onReport={() => navigate('report')} />
    );
  }

  const title =
    stage === 'history'
      ? 'Últimas tentativas'
      : stage === 'select'
        ? 'Escalar equipe'
        : stage === 'report'
          ? report.grade
          : mission.title;

  const historyButton = session && (
    <button className="text-button" disabled={pending} onClick={loadHistory}>
      Histórico da missão
    </button>
  );

  return (
    <article className="mission-sheet" style={issueTheme(mission)}>
      <a className="mission-back text-button" href={teamPath('missoes')} onClick={onLink}>
        ← Edições do Quartel
      </a>
      <header className="mission-head">
        <div>
          <p className="mission-kicker">
            {stage === 'report'
              ? 'Boletim do Quartel'
              : stage === 'history'
                ? 'Arquivo do Quartel'
                : 'Chamado'}
            {' · '}Edição {mission.cover.issue}
          </p>
          <h2 id="mission-reader-title" ref={heading} tabIndex={-1}>
            {title}
          </h2>
        </div>
        {stage === 'report' && (
          <p className="mission-score">
            {report.score} / {report.maxScore} pontos
          </p>
        )}
      </header>

      {stage === 'brief' && (
        <MissionBrief
          mission={mission}
          session={session}
          expired={expired}
          pending={pending}
          onLogin={onLogin}
          onSelect={() => navigate('select')}
          historyButton={historyButton}
        />
      )}
      {stage === 'select' && (
        <MissionSquad
          mission={mission}
          result={result}
          pending={pending}
          ids={selectedIds}
          onRetry={onRetry}
          onLink={onLink}
          onToggle={toggle}
          onSubmit={submit}
          onBack={() => navigate('brief')}
        />
      )}
      {stage === 'report' && (
        <MissionReport
          mission={mission}
          report={report}
          pending={pending}
          onRetry={retry}
          onRead={() => navigate('story')}
          historyButton={historyButton}
        />
      )}
      {stage === 'history' && (
        <>
          <MissionHistory history={history} onOpen={openReport} />
          <button className="button" onClick={() => navigate('brief')}>
            Voltar ao chamado
          </button>
        </>
      )}
      {pending && <p role="status">Consultando o Quartel…</p>}
      {problem && <p role="alert">{problem}</p>}
    </article>
  );
}
