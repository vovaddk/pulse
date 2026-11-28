import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import pulseHtml from './plugins/pulse-html.ts';

const r = (p: string) => resolve(import.meta.dirname, p);

// BASE is set by the GitHub Pages workflow (e.g. "/pulse/"); local builds serve from "/".
const base = process.env.BASE ?? '/';

export default defineConfig({
  base,
  appType: 'mpa',
  plugins: [pulseHtml()],
  input: {
    home: r('index.html'),
    lineup: r('lineup/index.html'),
    schedule: r('schedule/index.html'),
    artist: r('artist/index.html'),
    tickets: r('tickets/index.html'),
    info: r('info/index.html'),
    notFound: r('404.html'),
  },
  build: {
    target: 'es2022',
    cssMinify: true,
  },
});
