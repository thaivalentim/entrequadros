import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import heroOptions from '../../shared/heroes/options.json' with { type: 'json' };
import missions from '../../shared/missions/index.cjs';

const issues = missions.map(({ id, version, title, location, opening, maxMembers, art, cover, tasks }) => ({
  id,
  version,
  title,
  location,
  opening,
  maxMembers,
  art,
  cover,
  tasks: tasks.map(({ id, scene, clue, art }) => ({ id, scene, clue, art })),
}));

const apiProxy = { '/api': 'http://127.0.0.1:3001' };

export default defineConfig({
  plugins: [react()],
  define: {
    __MISSION_ISSUES__: JSON.stringify(issues),
    __HERO_OPTIONS__: JSON.stringify(heroOptions),
  },
  server: { proxy: apiProxy },
  preview: { proxy: apiProxy },
});
