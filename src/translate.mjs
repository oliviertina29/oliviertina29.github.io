// Writes fr/index.html from index.html and src/fr.json, and lists any text left without a translation.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';

// Stamp the script and the style with their content, so that a browser never mixes a new page with old cached files
const stamp = f => `${f}?v=${createHash('sha256').update(readFileSync(f)).digest('hex').slice(0, 10)}`;
const page = readFileSync('index.html', 'utf8').replace(/"(site\.js|style\.css)(\?v=\w+)?"/g, (_, f) => `"${stamp(f)}"`);
writeFileSync('index.html', page);

const dict = JSON.parse(readFileSync('src/fr.json', 'utf8'));
const months = { Jan: 'janv.', Feb: 'févr.', Mar: 'mars', Apr: 'avr.', May: 'mai', Jun: 'juin', Jul: 'juil.', Aug: 'août', Sep: 'sept.', Oct: 'oct.', Nov: 'nov.', Dec: 'déc.' };
const missing = new Set(), used = new Set();
const tr = s => {
  const k = s.trim();
  if (!/[A-Za-z]/.test(k) || k === 'EN' || k === 'FR') return s;
  if (k in dict) { used.add(k); return s.replace(k, () => dict[k]); }
  if (/^[A-Z][a-z]{2} \d{4}( – ([A-Z][a-z]{2} \d{4}|Present))?$/.test(k)) return s.replace(/[A-Z][a-z]{2}(?= \d)/g, m => months[m]).replace('Present', 'aujourd’hui');
  missing.add(k); return s;
};
let h = page
  .replace(/>([^<>]+)</g, (_, s) => '>' + tr(s) + '<')
  .replace(/(alt|aria-label|content)="([^"]+)"/g, (_, a, s) => `${a}="${tr(s)}"`)
  .replace('<html lang="en">', '<html lang="fr">')
  .replace('href="fr/" hreflang="fr" lang="fr"', 'href="../" hreflang="en" lang="en"')
  .replace(/(src|href|poster)="(images|fonts|site\.js|style\.css)/g, '$1="../$2');
mkdirSync('fr', { recursive: true }); writeFileSync('fr/index.html', h);
console.log('Kept in English:', [...missing].join(' | '));
const stale = Object.keys(dict).filter(k => !used.has(k)); if (stale.length) console.log('Unused translations:', stale.join(' | '));
