import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync } from 'fs';
const r = await build({ entryPoints: ['src/main.jsx'], bundle: true, minify: true, format: 'iife', write: false, jsx: 'automatic', loader: { '.css': 'empty' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{}' }, target: 'es2019', logLevel: 'warning' });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const css = readFileSync('src/styles/app.css', 'utf8');
const html = `<!DOCTYPE html>
<html lang="de"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#17181b">
<title>Bauz &amp; Dragons – Character Companion</title>
<meta name="claude:search" content="A dark fantasy D&amp;D 2024 character sheet and combat cheat sheet app, starting with a Dragonborn Arcane Trickster rogue. Track hit points, abilities, skills, spells, inventory, breath weapon, rests, level-ups, homebrew and several characters, roll dice and keep a campaign journal. Mobile-first dashboard with bottom navigation, anthracite background and gold, emerald, red and violet accents.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>${css}</style></head>
<body><div id="root"><p style="padding:24px;color:#9b978d;font:15px system-ui">Bauz &amp; Dragons lädt …</p></div>
<script>${js}</script></body></html>`;
mkdirSync('dist-single', { recursive: true });
writeFileSync('dist-single/index.html', html);
console.log('ok', (html.length / 1024).toFixed(0) + ' KB');
