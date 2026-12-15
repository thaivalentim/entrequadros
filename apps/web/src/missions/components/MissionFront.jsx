import { MissionArt } from './MissionArt.jsx';
import { sceneArt } from '../utils/resolveMissionArt.js';

export function MissionFront({ title, art, children }) {
  return (
    <li className="mission-front">
      {art && (
        <div className="mission-front__scene">
          <MissionArt art={art} />
        </div>
      )}
      <h3>{title}</h3>
      {children}
    </li>
  );
}

export function SceneNotes({ mission, compact }) {
  return (
    <ol className={compact ? 'mission-fronts compact' : 'mission-fronts'} aria-label="Frentes simultâneas">
      {mission.tasks.map((task) => (
        <MissionFront key={task.id} title={task.scene} art={sceneArt(mission, task.id)}>
          {!compact && <p>{task.clue}</p>}
        </MissionFront>
      ))}
    </ol>
  );
}
