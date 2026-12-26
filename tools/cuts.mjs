// يرندر صورة المشهدين حول كل انتقالية، عشان <Cuts> يقدر يخلطها.
// npm run cuts -- <Composition> <slug> [رقم المشهد]     يقرأ src/<slug>/cuts.json ويكتب public/<slug>/cuts/
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawn } from 'node:child_process';
import transitions from 'gl-transitions';

const [comp, slug, only] = process.argv.slice(2), FPS = 30;
if (!comp || !slug) { console.error('npm run cuts -- <Composition> <slug> [scene]'); process.exit(1); }
const cuts = JSON.parse(readFileSync(`src/${slug}/cuts.json`, 'utf8')), names = new Set(transitions.map((t) => t.name)), windows = [];
cuts.forEach((c, i) => {
  if (!c.cut) return;
  if (!i) throw new Error('أول مشهد ما له انتقالية');
  if (!names.has(c.cut)) throw new Error(`ما فيه انتقالية اسمها ${c.cut}. شوف library/transitions.md`);
  const frames = Math.max(2, Math.round((c.d ?? 0.6) * FPS)), from = Math.round(c.at * FPS) - Math.floor(frames / 2); // نفس الحساب في Cuts.tsx
  if (from < 0 || from < (windows.at(-1)?.end ?? 0)) throw new Error(`انتقالية المشهد ${i} تتداخل مع اللي قبلها`);
  windows.push({ i, from, end: from + frames });
});
const run = (args) => new Promise((ok, no) => spawn('npx', ['remotion', ...args, '--log=error'], { stdio: 'inherit', shell: true }).on('exit', (c) => (c ? no(new Error(`remotion ${args[0]}: exit ${c}`)) : ok())));
const tmp = mkdtempSync(join(tmpdir(), 'cuts-')), bundle = join(tmp, 'bundle');
mkdirSync(`public/${slug}/cuts`, { recursive: true });
try {
  await run(['bundle', 'src/index.ts', `--out-dir="${bundle}"`]);
  const jobs = windows.filter((x) => only === undefined || x.i === +only).flatMap((w) => [['a', w.i - 1], ['b', w.i]].map(([side, plate]) => ({ ...w, side, plate })));
  const worker = async () => {
    for (let w; (w = jobs.shift());) {
      const props = join(tmp, `${w.i}${w.side}.json`); writeFileSync(props, JSON.stringify({ plate: w.plate }));
      await run(['render', `"${bundle}"`, comp, `public/${slug}/cuts/${w.i}-${w.side}.mp4`, `--frames=${w.from}-${w.end - 1}`, `--props="${props}"`, '--crf=8', '--muted', '--overwrite', '--concurrency=4']);
      console.log(`${w.i}-${w.side} ${cuts[w.i].cut} ${w.end - w.from}f`);
    }
  };
  await Promise.all([worker(), worker(), worker()]);
} finally { rmSync(tmp, { recursive: true, force: true }); }
