import { env } from 'node:process';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';

const isPersonalVercelRepo = env.VERCEL_GIT_REPO_OWNER?.toLowerCase() === 'brayanriascos01'
  && env.VERCEL_GIT_REPO_SLUG?.toLowerCase() === 'constructora';
const isPersonalMain = isPersonalVercelRepo
  && env.VERCEL_ENV === 'production'
  && env.VERCEL_GIT_COMMIT_REF === 'main';
const isPersonalPreview = isPersonalVercelRepo
  && env.VERCEL_ENV === 'preview'
  && ['codex/mapeo-interactivo', 'codex/rediseno-web'].includes(env.VERCEL_GIT_COMMIT_REF);
const showMapOnVercel = isPersonalMain || isPersonalPreview;

export default defineConfig(({ command }) => ({
  plugins: [react()],
  base: '/',
  define: {
    'import.meta.env.VITE_VALLE_SERENO_MAP_IN_PROJECT': JSON.stringify(
      (!env.VERCEL_ENV && command === 'serve') || showMapOnVercel,
    ),
  },
  build: showMapOnVercel ? {
    rollupOptions: {
      input: [
        fileURLToPath(new URL('./index.html', import.meta.url)),
        fileURLToPath(new URL('./prototipos/valle-sereno/index.html', import.meta.url)),
      ],
    },
  } : {},
}));
