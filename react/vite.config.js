// بيبني خلفية الخطوط بس: js/threads-react.js و css/threads-react.css. باقي الموقع ما بيمر على Vite.
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  publicDir: false,
  build: {
    outDir: '..',
    emptyOutDir: false,
    modulePreload: false,
    rollupOptions: {
      input: 'src/main.jsx',
      output: {
        entryFileNames: 'js/threads-react.js',
        assetFileNames: 'css/threads-react[extname]',
        // الرخصة بتطلب يضل هالسطر مع الكود
        banner: '/*! Threads from React Bits (reactbits.dev). Copyright (c) 2026 David Haz. MIT + Commons Clause. */'
      }
    }
  }
});
