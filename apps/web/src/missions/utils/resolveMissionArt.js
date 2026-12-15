import { editions } from '../editions/index.js';

export function sceneArt(edition, scene, variant, version = edition.version) {
  const versions = editions[edition.id];
  const scenes = (versions?.[version] ?? versions?.[edition.version])?.art;
  const entry = scenes?.[scene];
  const custom =
    variant === 'neutral' && entry?.base ? scenes.city : (entry?.[variant] ?? entry?.base ?? entry);
  if (custom?.src) return custom;
  const task = edition.tasks?.find((item) => item.id === scene);
  const art = task ? task.art : edition.art;
  const src = art?.src || (!task && edition.cover?.backdrop);
  return src ? { src, alt: art?.src ? art.alt : '', focus: art?.position ?? edition.cover?.position } : null;
}
