import { SceneNotes } from './MissionFront.jsx';
import { MissionArt } from './MissionArt.jsx';
import { sceneArt } from '../utils/resolveMissionArt.js';

export function MissionBrief({ mission, expired, pending, session, onSelect, onLogin, historyButton }) {
  return (
    <>
      <div className="mission-spread">
        <div className="mission-opening">
          <MissionArt art={sceneArt(mission, 'city')} />
        </div>
        <div>
          <p className="mission-lead">{mission.opening}</p>
          <p>Envie de 1 a {mission.maxMembers} integrantes. As frentes acontecem ao mesmo tempo.</p>
          {expired && <p role="status">Sua sessão terminou. Entre novamente para escalar sua equipe.</p>}
          <div className="mission-actions">
            <button className="button button--red" disabled={pending} onClick={session ? onSelect : onLogin}>
              {session ? 'Escalar equipe' : 'Entrar para escalar'}
            </button>
            {historyButton}
          </div>
        </div>
      </div>
      <SceneNotes mission={mission} />
    </>
  );
}
