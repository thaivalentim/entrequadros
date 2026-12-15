import { catalogPath } from '../../app/navigation.js';
import { HeroArt } from '../../heroes/HeroArt.jsx';
import { displayName } from '../../heroes/heroDossiers.js';
import { TeamLoadState } from '../../team/TeamLoadState.jsx';
import { SceneNotes } from './MissionFront.jsx';

function HeroChoice({ hero, checked, disabled, onChange }) {
  return (
    <label className="hero-choice">
      <input type="checkbox" checked={checked} disabled={disabled} onChange={() => onChange(hero.id)} />
      <HeroArt nome={hero.nome} />
      <span>
        <strong>{displayName(hero.nome)}</strong>
        {hero.habilidade}
      </span>
    </label>
  );
}

export function MissionSquad({ mission, result, pending, ids, onRetry, onLink, onToggle, onSubmit, onBack }) {
  return (
    <>
      <SceneNotes mission={mission} compact />
      <p>
        Escolha de 1 a {mission.maxMembers} integrantes. O Quartel distribui a equipe automaticamente pelas
        habilidades, priorizando os objetivos principais. Cada integrante assume no máximo uma frente.
      </p>
      {!result?.team ? (
        <TeamLoadState result={result} onRetry={() => onRetry()} />
      ) : result.team.length === 0 ? (
        <p>
          Sua equipe está vazia.{' '}
          <a href={catalogPath} onClick={onLink}>
            Recrutar no catálogo
          </a>
        </p>
      ) : (
        <fieldset className="mission-roster" disabled={pending}>
          <legend>
            Integrantes{' '}
            <span aria-live="polite">
              {ids.length} de {mission.maxMembers}
            </span>
          </legend>
          {result.team.map((hero) => (
            <HeroChoice
              key={hero.id}
              hero={hero}
              checked={ids.includes(hero.id)}
              disabled={!ids.includes(hero.id) && ids.length >= mission.maxMembers}
              onChange={onToggle}
            />
          ))}
        </fieldset>
      )}
      <div className="mission-actions">
        <button className="button button--red" disabled={pending || !ids.length} onClick={onSubmit}>
          Enviar equipe
        </button>
        <button className="text-button" disabled={pending} onClick={onBack}>
          Voltar ao chamado
        </button>
      </div>
    </>
  );
}
