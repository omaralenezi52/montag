// كل بداية جديدة لها رقم وهوية ما تكررت.
//   node tools/start.mjs new <slug>              رقم جديد ومجلد projects/S004-slug
//   node tools/start.mjs list                    هويات الفيديوهات السابقة
//   node tools/start.mjs check <identity.json...>   يقارن بالسابق، وإذا أكثر من ملف يقارنهم ببعض. يطلع FAIL إذا متشابه
//   node tools/start.mjs approve <ID> <brief|route|frames> ["كلام المستخدم"]   بعد موافقة صريحة من المستخدم فقط
//   node tools/start.mjs gate <ID>               هل يصير نبدأ التنفيذ؟
//   node tools/start.mjs add <ID>                يسجل الهوية النهائية بعد التسليم
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const REG = 'projects/identities.json', STEPS = ['brief', 'route', 'frames'];
const read = (f) => JSON.parse(readFileSync(f, 'utf8'));
const save = (f, d) => writeFileSync(f, JSON.stringify(d, null, 2) + '\n');
const norm = (s) => String(s ?? '').trim().toLowerCase();

const hsl = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255), max = Math.max(r, g, b), d = max - Math.min(r, g, b), l = max - d / 2;
  const h = !d ? 0 : max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: (h * 60 + 360) % 360, s: d ? d / (1 - Math.abs(2 * l - 1)) : 0, l };
};
// اللون المميز = أكثر لون مشبع في اللوحة
const accent = (p) => p.map(hsl).filter((c) => c.s > 0.35 && c.l > 0.15 && c.l < 0.92).sort((a, b) => b.s - a.s)[0];
const near = (a, b) => { const x = accent(a), y = accent(b); if (!x || !y) return !x && !y; const d = Math.abs(x.h - y.h); return Math.min(d, 360 - d) < 25; };

const FIELDS = ['look', 'mode', 'medium', 'palette', 'fonts', 'opening', 'transition', 'symbol'];
export const compare = (id, past) => {
  const bad = FIELDS.filter((f) => !id[f]?.length).map((f) => `ناقص: ${f}`);
  (id.palette ?? []).filter((c) => !/^#[0-9a-f]{6}$/i.test(c)).forEach((c) => bad.push(`لون غير صحيح: ${c}`));
  if (bad.length) return bad;
  const lock = id.brand?.locked ?? []; // هوية الشركة ثابتة: ["palette","fonts"]
  past.slice().reverse().forEach((p, age) => {
    const same = {
      look: norm(id.look) === norm(p.look), transition: norm(id.transition) === norm(p.transition), opening: norm(id.opening) === norm(p.opening), symbol: norm(id.symbol) === norm(p.symbol),
      fonts: !lock.includes('fonts') && norm(id.fonts[0]) === norm(p.fonts[0]), palette: !lock.includes('palette') && id.mode === p.mode && near(id.palette, p.palette),
    };
    const hits = Object.keys(same).filter((k) => same[k]);
    if (same.look && age < 8) bad.push(`نفس الستايل "${id.look}" في ${p.id}`);
    if (same.transition && age < 5) bad.push(`نفس الانتقالية "${id.transition}" في ${p.id}`);
    if (same.fonts && age < 3) bad.push(`نفس الخط الأساسي "${id.fonts[0]}" في ${p.id}`);
    if (same.palette && age < 3) bad.push(`نفس الجو اللوني (${id.mode}) في ${p.id}`);
    if (same.opening && age < 2) bad.push(`نفس الافتتاحية "${id.opening}" في ${p.id}`);
    if (hits.length >= 3) bad.push(`قريب جداً من ${p.id}: ${hits.join(', ')}`);
  });
  return [...new Set(bad)];
};

// كلمات ما تنفّذ. ممنوعة في البرومبت النهائي إلا إذا معها رقم في نفس السطر
export const VAGUE = /احترافي|فخم|رهيب|خرافي|قوي جد|جميل|عصري|مبهر|سينمائي|أنيق|انيق|\b(professional|cinematic|stunning|modern|beautiful|epic)\b/i;
export const vague = (text) => text.split('\n').map((l, i) => [i + 1, l]).filter(([, l]) => VAGUE.test(l) && !/\d/.test(l) && !/^\s*>/.test(l)); // سطر يبدأ بـ > = اقتباس من المستخدم

const dir = (id) => { const d = readdirSync('projects').find((x) => x.startsWith(`${id}-`)); if (!d) throw new Error(`ما فيه مشروع ${id}`); return `projects/${d}`; };
const run = ([cmd, a, b, c, ...rest]) => {
  if (cmd === 'new') {
    if (!/^[a-z0-9-]+$/.test(a ?? '')) throw new Error('الاسم إنجليزي قصير: حروف صغيرة وأرقام و-');
    const used = [...read(REG).map((x) => x.id), ...readdirSync('projects').map((x) => x.match(/^(S\d+)-/)?.[1]).filter(Boolean)].map((x) => +x.slice(1));
    const id = `S${String(Math.max(0, ...used) + 1).padStart(3, '0')}`, d = `projects/${id}-${a}`;
    mkdirSync(d); save(`${d}/state.json`, { id, slug: a, approved: {} });
    return console.log(`${id} -> ${d}`);
  }
  if (cmd === 'list') return read(REG).forEach((x) => console.log(`${x.id} ${x.slug} | ${x.look} | ${x.mode} | ${x.palette.join(' ')} | ${x.fonts.join(', ')} | فتح: ${x.opening} | انتقال: ${x.transition} | رمز: ${x.symbol}`));
  if (cmd === 'check') {
    const files = [a, b, c, ...rest].filter(Boolean), ids = files.map(read);
    files.forEach((f, i) => {
      const bad = [...compare(ids[i], read(REG)), ...compare(ids[i], ids.slice(0, i).map((x, j) => ({ ...x, id: files[j] })))];
      console.log(`${f}: ${bad.length ? `FAIL\n- ${[...new Set(bad)].join('\n- ')}` : 'PASS: هوية جديدة'}`); if (bad.length) process.exitCode = 1;
    });
    return;
  }
  if (cmd === 'approve') {
    if (!STEPS.includes(b)) throw new Error(`الخطوات: ${STEPS.join(', ')}`);
    if (!c) throw new Error('اكتب كلام المستخدم بنصه كدليل على الموافقة');
    const f = `${dir(a)}/state.json`, s = read(f), i = STEPS.indexOf(b);
    if (i && !s.approved[STEPS[i - 1]]) throw new Error(`لازم موافقة ${STEPS[i - 1]} قبل`);
    s.approved[b] = c; save(f, s); return console.log(`${a}: ${b} معتمد`);
  }
  if (cmd === 'gate' || cmd === 'add') {
    const d = dir(a), s = read(`${d}/state.json`), bad = STEPS.filter((x) => !s.approved[x]).map((x) => `بدون موافقة: ${x}`);
    ['brief.md', 'concept.md', 'identity.json', 'prompt.md'].filter((f) => !existsSync(`${d}/${f}`)).forEach((f) => bad.push(`ملف ناقص: ${f}`));
    if (existsSync(`${d}/identity.json`)) bad.push(...compare(read(`${d}/identity.json`), read(REG).filter((x) => x.id !== a)));
    if (existsSync(`${d}/prompt.md`)) vague(readFileSync(`${d}/prompt.md`, 'utf8')).forEach(([n, l]) => bad.push(`كلمة عامة في prompt.md سطر ${n}: ${l.trim().slice(0, 70)}`));
    if (bad.length) { console.log(`FAIL\n- ${bad.join('\n- ')}`); process.exitCode = 1; return; }
    if (cmd === 'gate') return console.log(`PASS: ${a} جاهز للتنفيذ`);
    const r = read(REG); if (r.some((x) => x.id === a)) throw new Error(`${a} مسجل من قبل`);
    save(REG, [...r, { id: a, slug: s.slug, ...read(`${d}/identity.json`) }]); return console.log(`${a} انضاف للسجل`);
  }
  console.log(readFileSync(new URL(import.meta.url), 'utf8').split('\nimport')[0]); process.exitCode = cmd ? 1 : 0;
};
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) { try { run(process.argv.slice(2)); } catch (e) { console.error(`خطأ: ${e.message}`); process.exitCode = 1; } }
