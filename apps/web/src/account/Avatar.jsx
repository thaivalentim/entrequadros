export function Avatar({ name, photo }) {
  const initials = name
    ?.trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => Array.from(word)[0])
    .join('');
  return (
    <span className="avatar" aria-hidden="true">
      {photo ? <img src={photo} alt="" /> : initials || '?'}
    </span>
  );
}
