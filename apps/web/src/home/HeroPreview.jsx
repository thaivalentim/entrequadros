import { useId, useState } from 'react';
import { dossierPath, heroDossiers } from '../heroes/heroDossiers.js';

const heroes = [
  {
    id: 'aranha',
    nome: 'Spider-Man',
    image: {
      src: '/images/home/spiderman.jpeg',
      alt: 'Homem-Aranha com as mãos no rosto em um quadro colorido de HQ',
      width: 736,
      height: 736,
    },
  },
  {
    id: 'maravilha',
    nome: 'Wonder Woman',
    image: {
      src: '/images/home/wonderwoman.jpeg',
      alt: 'Mulher-Maravilha de perfil, com tiara e braceletes dourados',
      width: 736,
      height: 736,
    },
  },
  {
    id: 'pantera',
    nome: 'Black Panther',
    image: {
      src: '/images/home/blackpanther.jpeg',
      alt: 'Pantera Negra com a máscara do traje',
      width: 530,
      height: 530,
    },
  },
];

export function HeroPreview({ onCreate, onLink }) {
  const [selected, setSelected] = useState(0);
  const previewId = useId();

  function navigateTabs(event) {
    let next;

    switch (event.key) {
      case 'ArrowLeft':
        next = (selected + heroes.length - 1) % heroes.length;
        break;
      case 'ArrowRight':
        next = (selected + 1) % heroes.length;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = heroes.length - 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    setSelected(next);
    event.currentTarget.children[next].focus();
  }

  return (
    <div className="hero-preview">
      <div className="hero-preview__tabs" role="tablist" aria-label="Fichas de heróis" onKeyDown={navigateTabs}>
        {heroes.map(({ id, nome }, index) => (
          <button
            key={id}
            id={`${previewId}-tab-${id}`}
            className="hero-preview__tab"
            type="button"
            role="tab"
            tabIndex={index === selected ? 0 : -1}
            aria-selected={index === selected}
            aria-controls={`${previewId}-panel-${id}`}
            onClick={() => setSelected(index)}
          >
            {heroDossiers[nome].name}
          </button>
        ))}
      </div>

      {heroes.map(({ id, nome, image }, index) => {
        const { name, identity, abilities, intro } = heroDossiers[nome];
        return (
          <section
            key={id}
            id={`${previewId}-panel-${id}`}
            className="hero-preview__panel"
            role="tabpanel"
            tabIndex={0}
            aria-labelledby={`${previewId}-tab-${id}`}
            hidden={selected !== index}
          >
            <div className={`hero-preview__art hero-preview__art--${id}`}>
              <img {...image} loading="lazy" />
            </div>
            <div className="hero-preview__content">
              <h3>{name}</h3>
              <p>{intro}</p>
              <dl>
                <div><dt>Identidade</dt><dd>{identity}</dd></div>
                <div><dt>Habilidades</dt><dd>{abilities}</dd></div>
              </dl>
              <a className="text-button" href={dossierPath(nome)} aria-label={`Ver ficha de ${name}`} onClick={onLink}>
                Ver ficha <span aria-hidden="true">↗</span>
              </a>
            </div>
          </section>
        );
      })}

      <div className="hero-preview__invite">
        <p>Quem você chamaria para sua equipe?</p>
        <button className="button button--red" type="button" onClick={onCreate}>
          Cadastrar meu herói <span aria-hidden="true">↗</span>
        </button>
      </div>
    </div>
  );
}
