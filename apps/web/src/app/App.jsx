import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AccountDialog } from '../account/AccountDialog.jsx';
import { displayName } from '../heroes/heroDossiers.js';
import { Landing } from '../home/Landing.jsx';
import { catalogPath, readRoute, teamPath } from './navigation.js';
import { TeamPage } from '../team/TeamPage.jsx';
import '../styles/global.css';
import '../home/home.css';
import '../team/quartel.css';

const sessionKey = 'entrequadros.session';

function readSession() {
  try {
    const session = JSON.parse(sessionStorage.getItem(sessionKey));
    return typeof session?.token === 'string' && session.token ? session : null;
  } catch {
    return null;
  }
}

function isPlainLink(event) {
  return !event.defaultPrevented && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

export default function App() {
  const [route, setRoute] = useState(readRoute);
  const [session, setSession] = useState(readSession);
  const [loginOpen, setLoginOpen] = useState(false);
  const [loginDismissed, setLoginDismissed] = useState(false);
  const [expired, setExpired] = useState(false);
  const [recovery, setRecovery] = useState(null);
  const [search, setSearch] = useState('');
  const [available, setAvailable] = useState(false);
  const currentSession = useRef(session);
  const loginTrigger = useRef(null);
  const heading = useRef(null);
  const pageKey = useRef(null);
  const managedFocus = useRef(false);

  const catalog = route.page === 'team' && route.view === 'catalogo';
  const authOpen = loginOpen || (!session && !loginDismissed && (
    route.page === 'profile' ||
    (route.page === 'team' && (route.view === 'equipe' || route.create)) || (route.page === 'dossier' && recovery)
  ));

  const changeSession = useCallback((nextSession) => {
    currentSession.current = nextSession;
    setSession(nextSession);
    try {
      if (nextSession) sessionStorage.setItem(sessionKey, JSON.stringify(nextSession));
      else sessionStorage.removeItem(sessionKey);
    } catch {
      // A aba ainda pode usar a sessão em memória.
    }
  }, []);

  const syncRoute = useCallback(() => {
    setRoute(readRoute());
    setLoginOpen(false);
    setLoginDismissed(false);
  }, []);

  useEffect(() => {
    const previous = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.history.scrollRestoration = previous;
      window.removeEventListener('popstate', syncRoute);
    };
  }, [syncRoute]);

  useLayoutEffect(() => {
    const nextKey = route.id ? `dossier:${route.id}` : route.page;
    const previous = pageKey.current;
    const focusHandled = managedFocus.current;
    pageKey.current = nextKey;
    managedFocus.current = false;

    document.title = route.page === 'dossier' ? `${route.nome ? displayName(route.nome) : 'Ficha não encontrada'} — Entrequadros`
      : route.page === 'profile' ? 'Meu perfil — Entrequadros'
      : route.page === 'team' ? 'Quartel do Entrequadros' : 'Entrequadros';

    if (!previous || focusHandled || previous === nextKey) return;
    const catalogReturn = catalog && window.history.state?.catalogReturn;
    if (catalogReturn) {
      const target = document.getElementById(catalogReturn.focusId) ?? document.getElementById('catalog-search');
      target?.focus({ preventScroll: true });
      window.scrollTo(0, catalogReturn.scroll);
      return;
    }

    heading.current?.focus({ preventScroll: true });
    const anchor = route.page === 'home' && document.getElementById(window.location.hash.slice(1));
    if (anchor) anchor.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [route, catalog]);

  function navigate(path, { replace = false, state = null, focusHandled = false } = {}) {
    if (path === window.location.pathname + window.location.search + window.location.hash) return;
    managedFocus.current = focusHandled;
    if (replace) window.history.replaceState(state, '', path);
    else window.history.pushState(state, '', path);
    syncRoute();
  }

  function followLink(event) {
    if (!isPlainLink(event)) return;
    event.preventDefault();
    const { pathname, search: query, hash, id } = event.currentTarget;
    const fromCatalog = catalog && pathname.startsWith('/herois/');
    if (fromCatalog) {
      window.history.replaceState({
        ...window.history.state,
        catalogReturn: { scroll: window.scrollY, focusId: id },
      }, '');
    }
    const fromTeam = route.page === 'team' && pathname === '/perfil';
    const state = fromCatalog ? { fromCatalog: true } : fromTeam ? { fromTeam: true } : null;
    navigate(pathname + query + hash, { state });
  }

  function returnToTeam(event) {
    if (!isPlainLink(event)) return;
    event.preventDefault();
    if (window.history.state?.fromTeam) window.history.back();
    else navigate('/equipe', { replace: true });
  }

  function returnToCatalog(event) {
    if (!isPlainLink(event)) return;
    event.preventDefault();
    if (window.history.state?.fromCatalog) window.history.back();
    else navigate(catalogPath);
  }

  function changeView(view, focusHandled = false) {
    if (route.view === view) return;
    navigate(teamPath(view), {
      replace: route.page === 'team',
      focusHandled,
    });
  }

  const expireSession = useCallback((token, draft) => {
    const previous = currentSession.current;
    if (previous?.token !== token) return;
    setRecovery(draft ? { username: previous.username, action: draft } : null);
    setExpired(true);
    setLoginDismissed(false);
    changeSession(null);
  }, [changeSession]);

  function signedIn(nextSession) {
    setRecovery((previous) => previous?.username === nextSession.username ? previous : null);
    setExpired(false);
    setLoginOpen(false);
    changeSession(nextSession);
    if (route.page === 'home') navigate('/equipe');
    else if (!route.create && !recovery) requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
  }

  function signOut() {
    setRecovery(null);
    setExpired(false);
    setAvailable(false);
    changeSession(null);
    navigate('/');
  }

  function closeLogin() {
    setLoginOpen(false);
    setLoginDismissed(true);
    requestAnimationFrame(() => {
      const trigger = loginTrigger.current;
      const target = trigger?.isConnected ? trigger : document.getElementById('quartel-enter');
      (target || heading.current)?.focus();
    });
  }

  function openLogin(event) {
    loginTrigger.current = event.currentTarget;
    setLoginOpen(true);
  }

  function clearFormIntent() {
    setRecovery(null);
    if (route.create) navigate(catalog ? catalogPath : '/equipe', { replace: true, focusHandled: true });
  }

  return (
    <>
      {route.page === 'home' ? (
        <Landing
          session={session}
          headingRef={heading}
          onLogin={openLogin}
          onLink={followLink}
          onCreate={() => navigate('/equipe?cadastro=1')}
        />
      ) : (
        <TeamPage
          key={session?.token ?? 'signed-out'}
          route={route}
          headingRef={heading}
          session={session}
          expired={expired}
          recoveredAction={recovery?.action}
          catalogFilters={{ search, available, onSearch: setSearch, onAvailable: setAvailable }}
          onChangeView={changeView}
          onCatalog={returnToCatalog}
          onReturnToTeam={returnToTeam}
          onLogin={openLogin}
          onLink={followLink}
          onSignOut={signOut}
          onExpire={expireSession}
          onFormClosed={clearFormIntent}
        />
      )}
      {authOpen && (
        <AccountDialog
          create={route.create || recovery?.action?.type === 'create'}
          expired={expired}
          onSession={signedIn}
          onClose={closeLogin}
        />
      )}
    </>
  );
}
