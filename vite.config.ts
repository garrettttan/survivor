import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The React rebuild lives in next/ and is served at /survivor/next/ while the current site stays at /survivor/.
// The Pages workflow copies the current site's files in beside it.
export default defineConfig({
  root: 'next',
  base: '/survivor/next/',
  plugins: [react()],
  build: {
    outDir: '../dist/next',
    emptyOutDir: true,
  },
});
