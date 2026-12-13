import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig({
  plugins: [
    react(),
    viteSingleFile({
      outputFileName: 'christmas-card-insert-studio-offline.html',
      removeViteModuleLoader: true,
    }),
  ],
  publicDir: false,
  define: {
    __OFFLINE_SINGLEFILE__: true,
  },
  build: {
    outDir: 'dist-single',
    emptyOutDir: true,
  },
});
