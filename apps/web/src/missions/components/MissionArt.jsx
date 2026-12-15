import { useState } from 'react';

export function MissionArt({ art }) {
  const [failed, setFailed] = useState(null);
  if (!art?.src || failed === art.src) {
    return <span className="missing-art">{art?.alt || 'Ilustração indisponível'}</span>;
  }
  return (
    <img
      className="mission-art"
      src={art.src}
      alt={art.alt || ''}
      onError={() => setFailed(art.src)}
      style={{ '--focus': art.focus, '--mobile-focus': art.mobile }}
    />
  );
}
