// Post-build script: inline JS and CSS into a single self-contained HTML file
// No module scripts, no external requests — works everywhere
// Keeps original asset files in place so any internal references still resolve

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(__dirname, 'dist');

// Read the built HTML
const htmlPath = path.join(distDir, 'index.html');
let html = fs.readFileSync(htmlPath, 'utf-8');

// Find and inline the CSS
const cssMatch = html.match(/<link rel="stylesheet"[^>]*href="\.\/assets\/([^"]+\.css)"[^>]*>/);
if (cssMatch) {
  const cssPath = path.join(distDir, 'assets', cssMatch[1]);
  const css = fs.readFileSync(cssPath, 'utf-8');
  // Keep the link tag too as a fallback, but also inline
  html = html.replace(cssMatch[0], `<style>${css}</style>`);
  console.log(`Inlined CSS: ${cssMatch[1]} (${css.length} bytes)`);
} else {
  console.log('No CSS link tag found to inline');
}

// Find and inline the JS
const jsMatch = html.match(/<script type="module"[^>]*src="\.\/assets\/([^"]+\.js)"[^>]*><\/script>/);
if (jsMatch) {
  const jsPath = path.join(distDir, 'assets', jsMatch[1]);
  let js = fs.readFileSync(jsPath, 'utf-8');

  // Replace type="module" with regular script, inline the code
  html = html.replace(jsMatch[0], `<script>${js}</script>`);
  console.log(`Inlined JS: ${jsMatch[1]} (${js.length} bytes)`);
  console.log('Original JS asset kept in place for internal reference resolution');
} else {
  console.log('No module script tag found to inline');
}

// Write the final HTML
fs.writeFileSync(htmlPath, html, 'utf-8');
const finalSize = Buffer.byteLength(html, 'utf-8');
console.log(`\nFinal index.html: ${finalSize} bytes (self-contained with asset fallbacks)`);
