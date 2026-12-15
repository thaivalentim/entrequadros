export function issueTheme({ cover }) {
  return { '--issue-ink': cover.ink, '--issue-accent': cover.accent };
}
