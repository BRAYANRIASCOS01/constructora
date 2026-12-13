import { env } from 'node:process';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';

const isMapBranchPreview = env.VERCEL_ENV === 'preview'
  && env.VERCEL_GIT_COMMIT_REF === 'codex/mapeo-interactivo';
const isPersonalVercelRepo = env.VERCEL_GIT_REPO_OWNER?.toLowerCase() === 'brayanriascos01'
  && env.VERCEL_GIT_REPO_SLUG?.toLowerCase() === 'constructora';
const isPersonalMain = isPersonalVercelRepo
  && env.VERCEL_ENV === 'production'
  && env.VERCEL_GIT_COMMIT_REF === 'main';
const showMapInProject = isPersonalMain || (isPersonalVercelRepo && isMapBranchPreview);
const includeMapPreview = isMapBranchPreview || isPersonalMain;

export default defineConfig({
  plugins: [react()],
  base: '/',
  define: {
    'import.meta.env.VITE_VALLE_SERENO_MAP_IN_PROJECT': JSON.stringify(showMapInProject),
  },
  build: includeMapPreview ? {
    rollupOptions: {
      input: [
        fileURLToPath(new URL('./index.html', import.meta.url)),
        fileURLToPath(new URL('./prototipos/valle-sereno/index.html', import.meta.url)),
      ],
    },
  } : {},
});
