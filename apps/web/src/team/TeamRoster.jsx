import { useSyncExternalStore } from 'react';
import { HeroArt, HeroThumbnail } from '../heroes/HeroArt.jsx';
import { displayName } from '../heroes/heroDossiers.js';
import { TeamEmptyState } from './TeamEmptyState.jsx';
import { TeamLoadState } from './TeamLoadState.jsx';

const desktopLayout = window.matchMedia('(min-width: 52rem)');

function subscribeLayout(notify) {
  desktopLayout.addEventListener('change', notify);
  return () => desktopLayout.removeEventListener('change', notify);
}

function isDesktop() {
  return desktopLayout.matches;
}

export function HeroFields({ hero }) {
  return (
    <dl className="quartel-facts">
      <div><dt>Habilidade</dt><dd>{hero.habilidade}</dd></div>
      <div><dt>Nível</dt><dd>{hero.nivel}</dd></div>
      <div><dt>Categoria</dt><dd>{hero.categoria}</dd></div>
      <div><dt>Origem</dt><dd>{hero.origem || 'Sem origem'}</dd></div>
    </dl>
  );
}

function TeamDetail({ hero, onEdit, onRemove }) {
  return (
    <article className="quartel-file" id={`ficha-${hero.id}`} aria-labelledby={`ficha-titulo-${hero.id}`}>
      <HeroArt nome={hero.nome} detail />
      <div className="quartel-file__body">
        <h3 id={`ficha-titulo-${hero.id}`} className="quartel-file__name" tabIndex={-1}>{displayName(hero.nome)}</h3>
        <HeroFields hero={hero} />
        <div className="quartel-file__actions">
          <button className="button button--red" type="button" onClick={(event) => onEdit(hero, event.currentTarget)}>
            Editar ficha
          </button>
          <button className="text-button quartel-remove" type="button" onClick={(event) => onRemove(hero, event.currentTarget)}>
            Remover da equipe
          </button>
        </div>
      </div>
    </article>
  );
}

export function TeamRoster({ result, selected, onSelect, onAdd, onEdit, onRemove, onRetry }) {
  const desktop = useSyncExternalStore(subscribeLayout, isDesktop);
  const team = result?.team;

  if (!team) {
    return (
      <div className="quartel-state">
        <TeamLoadState result={result} onRetry={onRetry} />
      </div>
    );
  }

  if (team.length === 0) {
    return <TeamEmptyState />;
  }

  const detail = <TeamDetail key={selected.id} hero={selected} onEdit={onEdit} onRemove={onRemove} />;

  return (
    <div className="quartel-roster">
      <section className="quartel-roster__list" aria-labelledby="integrantes-title">
        <div className="quartel-roster__header">
          <h2 id="integrantes-title">Integrantes</h2>
          <span>{team.length} {team.length === 1 ? 'ficha' : 'fichas'}</span>
        </div>
        <ul className="quartel-roster__rows">
          {team.map((hero) => {
            const active = selected.id === hero.id;
            return (
              <li key={hero.id}>
                <button
                  id={`integrante-${hero.id}`}
                  className="quartel-row"
                  aria-pressed={active}
                  aria-controls={active ? `ficha-${hero.id}` : undefined}
                  type="button"
                  onClick={() => onSelect(hero.id)}
                >
                  <HeroThumbnail nome={hero.nome} />
                  <span className="quartel-row__data">
                    <strong>{displayName(hero.nome)}</strong>
                    <span>{hero.habilidade}</span>
                  </span>
                  <span className="quartel-row__arrow" aria-hidden="true">{active ? '→' : '›'}</span>
                </button>
                {!desktop && active && detail}
              </li>
            );
          })}
        </ul>
        <div className="quartel-roster__footer">
          <button id="adicionar-ficha" className="text-button" type="button" onClick={(event) => onAdd(undefined, event.currentTarget)}>
            <span aria-hidden="true">＋</span> Adicionar herói
          </button>
        </div>
      </section>
      {desktop && detail}
    </div>
  );
}
