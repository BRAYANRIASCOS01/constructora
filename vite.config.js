import { env } from 'node:process';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';

const includeMapPreview = env.VERCEL_ENV === 'preview'
  && env.VERCEL_GIT_COMMIT_REF === 'codex/mapeo-interactivo';

export default defineConfig({
  plugins: [react()],
  base: '/',
  build: includeMapPreview ? {
    rollupOptions: {
      input: [
        fileURLToPath(new URL('./index.html', import.meta.url)),
        fileURLToPath(new URL('./prototipos/valle-sereno/index.html', import.meta.url)),
      ],
    },
  } : {},
});
