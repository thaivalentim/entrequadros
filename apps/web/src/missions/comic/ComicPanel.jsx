import { HeroArt } from '../../heroes/HeroArt.jsx';
import { MissionArt } from '../components/MissionArt.jsx';

function NarrationBox({ children }) {
  return <p className="narration">{children}</p>;
}

function SpeechBalloon({ speaker, radio, children }) {
  return (
    <p className={radio ? 'transmission' : 'balloon'}>
      <span className="sr-only">
        {radio ? 'Transmissão de ' : ''}
        {speaker} diz{' '}
      </span>
      {children}
    </p>
  );
}

function SoundEffect({ children }) {
  return <span className="comic-sound">{children}</span>;
}

export function ComicPanel({ scene }) {
  const { title, caption, speech, speaker, radio, sound, art, original } = scene;
  return (
    <figure
      className="comic-panel"
      data-safe={art?.safe}
      style={{ '--ratio': art?.ratio, '--span': scene.span, '--mobile-span': scene.mobileSpan ?? 12 }}
    >
      {title && <h2>{title}</h2>}
      {caption && <NarrationBox>{caption}</NarrationBox>}
      {radio && (
        <SpeechBalloon radio speaker={speaker}>
          {radio}
        </SpeechBalloon>
      )}
      <div className="comic-scene">
        {original?.member && (
          <div className="comic-reaction">
            <HeroArt nome={original.member.nome} eager />
            <span className="sr-only">{scene.name}</span>
          </div>
        )}
        <div className="comic-drawing">
          <MissionArt art={art} />
          {sound && <SoundEffect>{sound}</SoundEffect>}
          {speech && <SpeechBalloon speaker={speaker}>{speech}</SpeechBalloon>}
        </div>
      </div>
    </figure>
  );
}
