import { ComicPanel } from './ComicPanel.jsx';

export function ComicPage({ rows }) {
  return (
    <div className="comic-paper">
      {rows.map((row) => (
        <div key={row[0].id} className="comic-row">
          {row.map((scene) => (
            <ComicPanel key={scene.id} scene={scene} />
          ))}
        </div>
      ))}
    </div>
  );
}
