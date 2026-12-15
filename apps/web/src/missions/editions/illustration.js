export function illustrationsFor(folder, defaultCredit) {
  return function illustration(
    file,
    ratio,
    alt,
    { safe = 'above', focus = '50% 50%', mobile = focus, credit = defaultCredit, source } = {},
  ) {
    return { src: `/missions/${folder}/${file}`, ratio, alt, safe, focus, mobile, credit, source };
  };
}
