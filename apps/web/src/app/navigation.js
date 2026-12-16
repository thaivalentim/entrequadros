import { dossierName, heroDossiers } from '../heroes/heroDossiers.js';

export const teamViews = { equipe: 'Minha equipe', catalogo: 'Catálogo de heróis', missoes: 'Missões' };

export function teamPath(view) {
  return view === 'equipe' ? '/equipe' : `/equipe?aba=${view}`;
}

export const catalogPath = teamPath('catalogo');

export function createHeroPath(nome) {
  return `/equipe?cadastro=1&heroi=${heroDossiers[nome].id}`;
}

export function readRoute() {
  const { pathname, search } = window.location;
  const query = new URLSearchParams(search);
  if (/^\/perfil\/?$/.test(pathname)) return { page: 'profile' };
  const dossier = /^\/herois\/([^/]+)\/?$/.exec(pathname);
  if (dossier) return { page: 'dossier', id: dossier[1], nome: dossierName(dossier[1]) };
  if (!/^\/equipe\/?$/.test(pathname)) return { page: 'home' };

  const create = query.get('cadastro') === '1';
  const view = query.get('aba');
  return {
    page: 'team',
    view: !create && Object.hasOwn(teamViews, view) ? view : 'equipe',
    missionId: !create && view === 'missoes' ? query.get('missao') : null,
    create,
    nome: create ? dossierName(query.get('heroi')) : undefined,
  };
}
