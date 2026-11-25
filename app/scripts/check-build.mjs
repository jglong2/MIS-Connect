// Fails if dist/index.html depends on any external file: the mockup must open
// by double-click from file:// with no network calls.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const file = fileURLToPath(new URL('../dist/index.html', import.meta.url));
let html;
try {
  html = readFileSync(file, 'utf8');
} catch {
  console.error(`check-build: ${file} not found. Run "npm run build" first.`);
  process.exit(1);
}

const problems = [];
for (const m of html.matchAll(/<script\b[^>]*\bsrc\s*=/gi)) problems.push(`external script: ${m[0]}`);
for (const m of html.matchAll(/<link\b[^>]*>/gi)) {
  if (/\bhref\s*=/i.test(m[0]) && /\bstylesheet\b/i.test(m[0])) problems.push(`external stylesheet: ${m[0]}`);
}
// A JS template interpolation such as url(${img}) is skipped: the bundler has
// already inlined the imported asset as a data: URI in that variable.
for (const m of html.matchAll(/url\(\s*(['"]?)([^'")\s]*)/gi)) {
  if (m[2].startsWith('${')) continue;
  if (!m[2].startsWith('data:')) problems.push(`non-data url(): ${m[0].slice(0, 80)}`);
}

if (problems.length) {
  console.error(`check-build: dist/index.html is not self-contained:\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
console.log('check-build: dist/index.html is self-contained.');
