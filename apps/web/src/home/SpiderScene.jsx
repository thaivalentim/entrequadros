import { useEffect, useRef, useState } from 'react';
import { heroEasterEggs } from '../heroes/heroEasterEggs.js';

const motionQuery = '(min-width: 56.25rem) and (height > 27rem) and (prefers-reduced-motion: no-preference)';
const sprite = {
  width: 568,
  height: 828,
  anchorX: 281,
  anchorY: 14,
};
const restingWeb = 40;
const webLeadIn = 60;
const maximumTravel = 200;
const swing = { distance: 15, degrees: 3.5 };
const { sound } = heroEasterEggs['homem-aranha'].web;

function clampProgress(value) {
  return Math.min(1, Math.max(0, value));
}

export function SpiderScene({ openingRef }) {
  const [pulls, setPulls] = useState(0);
  const sceneRef = useRef(null);
  const imageRef = useRef(null);
  const webRef = useRef(null);

  useEffect(() => {
    if (!pulls) return;
    const timer = setTimeout(() => setPulls(0), 5000);
    return () => clearTimeout(timer);
  }, [pulls]);

  useEffect(() => {
    const scene = sceneRef.current;
    const opening = openingRef.current;
    const image = imageRef.current;
    const web = webRef.current;
    const motion = window.matchMedia(motionQuery);
    let frame = 0;
    let visible = true;
    let needsMeasure = true;
    let metrics;

    function paint() {
      frame = 0;
      if (!motion.matches) return;

      if (needsMeasure) {
        const panelHeight = scene.clientHeight;
        // The rotated boots and hand need a little room at either edge of the panel.
        const edgeRoom = 22;
        const maxDrop = Math.max(0, panelHeight - image.offsetHeight - edgeRoom);
        const rest = Math.min(restingWeb, maxDrop);
        metrics = {
          width: web.ownerSVGElement.getBoundingClientRect().width,
          stickyTop: parseFloat(getComputedStyle(scene).top),
          scrollRange: Math.max(1, opening.offsetHeight - scene.offsetHeight),
          rest,
          travel: Math.min(maximumTravel, maxDrop - rest),
        };
        needsMeasure = false;
      }

      const { width, stickyTop, scrollRange, rest, travel } = metrics;
      const progress = clampProgress((stickyTop - opening.getBoundingClientRect().top) / scrollRange);
      const descent = clampProgress((progress - 0.12) / 0.76);
      const eased = descent * descent * (3 - 2 * descent);
      const pendulum = Math.sin(progress * Math.PI * 3 - 0.65) * (1 - eased);
      const drop = rest + travel * eased;
      const sway = swing.distance * pendulum;

      scene.style.setProperty('--drop', `${drop}px`);
      scene.style.setProperty('--sway', `${sway}px`);
      scene.style.setProperty('--tilt', `${-swing.degrees * pendulum}deg`);
      web.setAttribute('x2', String(width / 2 + sway));
      web.setAttribute('y2', String(drop));
    }

    function schedule() {
      if (motion.matches && visible && !frame) frame = requestAnimationFrame(paint);
    }

    function remeasure() {
      needsMeasure = true;
      schedule();
    }

    function syncPreference() {
      if (motion.matches) {
        web.setAttribute('y1', String(-webLeadIn));
        remeasure();
        return;
      }
      cancelAnimationFrame(frame);
      frame = 0;
      for (const property of ['--drop', '--sway', '--tilt']) {
        scene.style.removeProperty(property);
      }
      web.setAttribute('y1', '0');
      web.setAttribute('x2', '50%');
      web.setAttribute('y2', String(restingWeb));
    }

    const resize = new ResizeObserver(remeasure);
    resize.observe(opening);
    resize.observe(scene);
    resize.observe(image);
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    intersection.observe(scene);

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', remeasure);
    image.addEventListener('load', remeasure);
    motion.addEventListener('change', syncPreference);
    syncPreference();

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      intersection.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', remeasure);
      image.removeEventListener('load', remeasure);
      motion.removeEventListener('change', syncPreference);
    };
  }, [openingRef]);

  const artStyle = {
    '--rest-drop': `${restingWeb}px`,
    '--art-ratio': sprite.width / sprite.height,
    '--anchor-x': `${sprite.anchorX / sprite.width * 100}%`,
    '--anchor-y': `${sprite.anchorY / sprite.height * 100}%`,
  };

  return (
    <figure className="scene" ref={sceneRef} style={artStyle}>
      <svg className="scene__web" width="100%" height="100%" fill="none" aria-hidden="true">
        <line ref={webRef} x1="50%" y1="0" x2="50%" y2={restingWeb} />
      </svg>
      <div className="scene__pivot">
        <img
          ref={imageRef}
          src="/images/home/spider-hanging-cutout.webp"
          alt=""
          width={sprite.width}
          height={sprite.height}
          fetchPriority="high"
        />
      </div>
      <div className="scene__web-end">
        <button className="scene__web-button" aria-label="Puxar a teia do Homem-Aranha" type="button" onClick={() => setPulls((count) => count + 1)} />
        {pulls > 0 && (
          <span key={pulls} className="comic-sound scene__sound" aria-hidden="true">{sound}</span>
        )}
      </div>
      <span className="sr-only" role="status">{pulls > 0 && <span key={pulls}>{sound}</span>}</span>
    </figure>
  );
}
