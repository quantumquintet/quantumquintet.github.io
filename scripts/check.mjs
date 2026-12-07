import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const repo = fileURLToPath(new URL('../', import.meta.url));
const docs = path.join(repo, 'docs');
const errors = [];
let references = 0, scripts = 0, pages = 0;
async function walk(directory) {
  const entries = await fs.readdir(directory, { withFileTypes: true });
  return (await Promise.all(entries.map(entry => entry.isDirectory() ? walk(path.join(directory, entry.name)) : path.join(directory, entry.name)))).flat();
}
const files = await walk(docs);
for (const required of ['index.html', 'research.html', 'people.html', 'publications.html', '.nojekyll']) {
  try { await fs.access(path.join(docs, required)); } catch { errors.push(`Missing ${required}`); }
}
for (const filename of files) {
  const relative = path.relative(repo, filename);
  if (/\.m?js$/.test(filename)) {
    scripts++;
    const result = spawnSync(process.execPath, ['--check', filename], { encoding: 'utf8' });
    if (result.status !== 0) errors.push(`${relative}: ${result.stderr || result.error}`);
  }
  if (!filename.endsWith('.html')) continue;
  pages++;
  const html = await fs.readFile(filename, 'utf8');
  if (!/<html[^>]*\blang=/i.test(html)) errors.push(`${relative}: missing document language`);
  if (!/<meta[^>]*name=["']viewport["']/i.test(html)) errors.push(`${relative}: missing responsive viewport`);
  for (const [, raw] of html.matchAll(/\b(?:href|src)\s*=\s*["']([^"']+)["']/gi)) {
    if (/^(?:[a-z]+:|\/\/|#)/i.test(raw)) continue;
    const localPath = raw.split(/[?#]/)[0];
    if (!localPath) continue;
    if (localPath.startsWith('/')) errors.push(`${relative}: root-relative URL breaks project GitHub Pages: ${raw}`);
    const target = path.resolve(path.dirname(filename), decodeURIComponent(localPath));
    if (!target.startsWith(docs + path.sep) && target !== docs) errors.push(`${relative}: URL outside published docs: ${raw}`);
    try {
      const stat = await fs.stat(target);
      if (stat.isDirectory()) await fs.access(path.join(target, 'index.html'));
      references++;
    } catch { errors.push(`${relative}: missing local target ${raw}`); }
  }
}
if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; }
else console.log(`PASS: ${pages} HTML pages, ${scripts} JavaScript syntax checks, ${references} local references. No root-relative publishing paths.`);
