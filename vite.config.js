import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// base './' = relative Pfade: läuft auf Vercel, Netlify, GitHub Pages (auch in Unterordnern)
export default defineConfig({ plugins: [react()], base: './' });
