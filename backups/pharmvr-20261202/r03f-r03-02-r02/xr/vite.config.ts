import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({
  plugins:[react()],
  define:{
    'import.meta.env.VITE_RND_B07_VISUAL':JSON.stringify('true'),
    'import.meta.env.VITE_RND_B03_LOCAL':JSON.stringify('true'),
  },
  build:{assetsDir:'rnd-learning-assets/fr03-02-r02',target:'es2022',chunkSizeWarningLimit:2800},
});
