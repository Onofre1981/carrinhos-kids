import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' deixa o build funcionar em qualquer lugar:
// GitHub Pages (subpasta), Vercel, Netlify ou abrindo via servidor estático.
export default defineConfig({
  base: './',
  plugins: [react()],
});
