import { MissionPanel } from '../missions/MissionPanel.jsx';
import { TeamCatalog } from './TeamCatalog.jsx';
import { Brand } from '../shared/Brand.jsx';
import { Avatar } from '../account/Avatar.jsx';
import { teamViews } from '../app/navigation.js';

const views = Object.keys(teamViews);

export function QuartelHeader({ onLink, children }) {
  return (
    <>
      <a className="skip-link" href="#conteudo">
        Pular para o conteúdo
      </a>
      <header className="site-header quartel-header">
        <div className="page-width quartel-header__layout">
          <Brand href="/" onClick={onLink} />
          {children}
        </div>
      </header>
    </>
  );
}

export function QuartelBanner({ headingRef, image, children }) {
  return (
    <div className="quartel-banner">
      <div className="quartel-banner__photo" aria-hidden="true">
        <img src={image} alt="" fetchPriority="high" />
      </div>
      <div className="page-width quartel-banner__title">
        <h1 ref={headingRef} tabIndex={-1}>
          {children}<span aria-hidden="true">.</span>
        </h1>
      </div>
    </div>
  );
}

function TeamFrame({ headingRef, session, onLink, profile, children }) {
  return (
    <>
      <QuartelHeader onLink={onLink}>
        {session && (
          <a className="quartel-header__profile" href="/perfil" onClick={onLink} aria-label="Meu perfil" title="Meu perfil">
            <Avatar name={profile?.displayName || session.username} photo={profile?.photo} />
          </a>
        )}
      </QuartelHeader>
      <main className="quartel" id="conteudo" tabIndex={-1}>
        <QuartelBanner headingRef={headingRef} image="/images/team/quartel-times-square.webp">
          Quartel do
          <br />
          Entrequadros
        </QuartelBanner>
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
  profile,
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
    <TeamFrame headingRef={headingRef} session={session} onLink={onLink} profile={profile}>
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
