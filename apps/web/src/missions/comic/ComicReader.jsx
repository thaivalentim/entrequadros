import { useLayoutEffect, useRef, useState } from 'react';
import { teamPath } from '../../app/navigation.js';
import { ComicPage } from './ComicPage.jsx';
import { buildComicPages } from './buildComicPages.js';
import './comic.css';

export function ComicReader({ mission, report, onReport, onLink }) {
  const pages = buildComicPages(mission, report);
  const [index, setIndex] = useState(0);
  const start = useRef(null);
  useLayoutEffect(() => {
    start.current.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [index]);

  return (
    <article className="comic-reader" aria-label={report.title}>
      <header
        className="comic-toolbar"
        ref={start}
        tabIndex={-1}
        aria-label={`Edição ${mission.cover.issue}, página ${index + 1} de ${pages.length}`}
      >
        <a className="text-button" href={teamPath('missoes')} onClick={onLink}>
          ← Edições do Quartel
        </a>
        <h1>Edição {mission.cover.issue}</h1>
        <button className="text-button" onClick={onReport}>
          Ver boletim →
        </button>
      </header>
      <ComicPage rows={pages[index]} />
      <nav className="comic-controls" aria-label="Leitura da missão">
        {pages.length > 1 && (
          <>
            <button className="text-button" disabled={!index} onClick={() => setIndex(index - 1)}>
              ← Página anterior
            </button>
            <span aria-live="polite">
              Página {index + 1} de {pages.length}
            </span>
          </>
        )}
        {index + 1 < pages.length ? (
          <button className="button button--red" onClick={() => setIndex(index + 1)}>
            Próxima página →
          </button>
        ) : (
          <button className="button button--red" onClick={onReport}>
            Ver boletim
          </button>
        )}
      </nav>
    </article>
  );
}
