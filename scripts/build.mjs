#!/usr/bin/env node
// Build one self-contained page: src/index.html with the bundled game (three.js included) inlined. No network at runtime.
import { build } from 'esbuild';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const out = await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'esm', write: false, target: 'es2020' });
const js = out.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const html = readFileSync('src/index.html', 'utf8').replace('/*APP*/', () => js);
mkdirSync('dist', { recursive: true });
writeFileSync('dist/Getaway.html', html);
console.log(`dist/Getaway.html ${(html.length / 1024).toFixed(0)} KB`);
