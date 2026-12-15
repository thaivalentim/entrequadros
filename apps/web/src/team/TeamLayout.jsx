import { MissionPanel } from '../missions/MissionPanel.jsx';
import { TeamCatalog } from './TeamCatalog.jsx';
import { Brand } from '../shared/Brand.jsx';
import { teamViews } from '../app/navigation.js';

const views = Object.keys(teamViews);

function TeamFrame({ headingRef, session, onLink, onSignOut, children }) {
  return (
    <>
      <a className="skip-link" href="#conteudo">
        Pular para o conteúdo
      </a>
      <header className="site-header quartel-header">
        <div className="page-width quartel-header__layout">
          <Brand href="/" onClick={onLink} />
          {session && (
            <div className="site-header__actions">
              <button className="text-button quartel-header__exit" type="button" onClick={onSignOut}>
                Sair
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="quartel" id="conteudo" tabIndex={-1}>
        <div className="quartel-banner">
          <div className="quartel-banner__photo" aria-hidden="true">
            <img
              src="/images/team/quartel-times-square.webp"
              alt=""
              fetchPriority="high"
              width="1400"
              height="933"
            />
          </div>
          <div className="page-width quartel-banner__title">
            <h1 ref={headingRef} tabIndex={-1}>
              Quartel do
              <br />
              Entrequadros<span aria-hidden="true">.</span>
            </h1>
          </div>
        </div>
        <div className="quartel-workspace">{children}</div>
      </main>
    </>
  );
}

function TeamTabs({ view, onChange }) {
  function navigateTabs(event) {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const step = event.key === 'ArrowLeft' ? -1 : 1;
    const next =
      event.key === 'Home'
        ? views[0]
        : event.key === 'End'
          ? views.at(-1)
          : views[(views.indexOf(view) + step + views.length) % views.length];
    onChange(next);
    document.getElementById(`tab-${next}`)?.focus();
  }

  return (
    <div className="quartel-tabs" role="tablist" aria-label="Vistas do Quartel" onKeyDown={navigateTabs}>
      {views.map((id) => (
        <button
          key={id}
          id={`tab-${id}`}
          role="tab"
          type="button"
          aria-selected={view === id}
          aria-controls={`painel-${id}`}
          tabIndex={view === id ? 0 : -1}
          onClick={() => onChange(id)}
        >
          {teamViews[id]}
        </button>
      ))}
    </div>
  );
}

export function TeamLayout({
  route,
  session,
  onChangeView,
  onLink,
  onLogin,
  expired,
  catalogFilters,
  result,
  catalogActions,
  missionActions,
  feedback,
  children,
  headingRef,
  onSignOut,
}) {
  const { view, missionId } = route;
  const panels = {
    equipe: children,
    catalogo: (
      <TeamCatalog
        {...catalogFilters}
        {...catalogActions}
        session={session}
        result={result}
        onLink={onLink}
      />
    ),
    missoes: (
      <MissionPanel
        missionId={missionId}
        session={session}
        result={result}
        onLogin={onLogin}
        expired={expired}
        onLink={onLink}
        {...missionActions}
      />
    ),
  };
  return (
    <TeamFrame headingRef={headingRef} session={session} onLink={onLink} onSignOut={onSignOut}>
      <TeamTabs view={view} onChange={onChangeView} />
      {feedback}
      {views.map((id) => (
        <section
          key={id}
          id={`painel-${id}`}
          role="tabpanel"
          tabIndex={0}
          aria-labelledby={`tab-${id}`}
          hidden={view !== id}
        >
          {view === id && panels[id]}
        </section>
      ))}
    </TeamFrame>
  );
}
