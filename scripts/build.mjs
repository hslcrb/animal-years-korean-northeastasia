import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = join(root, 'dist');
await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });
for (const file of ['index.html', 'styles.css', 'src', 'legacy', 'public']) {
  await cp(join(root, file), file === 'public' ? dist : join(dist, file), { recursive: true });
}
let commit = process.env.CF_GIT_SHA || process.env.CF_PAGES_COMMIT_SHA || 'local';
try { commit = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim(); } catch {}
await writeFile(join(dist, 'version.json'), JSON.stringify({ commit, builtAt: new Date().toISOString(), project: 'sexagenary-cycle-art' }, null, 2) + '\n');
const html = await readFile(join(dist, 'index.html'), 'utf8');
for (const expected of ['lang="ko"', 'src/app.mjs', 'id="sources"', 'id="year-input"']) {
  if (!html.includes(expected)) throw new Error(`Missing required document content: ${expected}`);
}
const legacyHtml = await readFile(join(dist, 'legacy', 'index.html'), 'utf8');
for (const expected of ['lang="ko"', 'href="/legacy/styles.css"', 'src="/legacy/src/app.mjs"', 'id="year-input"', '새 버전 보기']) {
  if (!legacyHtml.includes(expected)) throw new Error(`Missing preserved legacy content: ${expected}`);
}
console.log(`Built static learning art to dist (${commit.slice(0, 12)}). No runtime dependencies.`);
