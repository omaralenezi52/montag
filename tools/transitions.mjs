// فهرس كل الانتقالات الموجودة فعلاً في gl-transitions، مقسمة عائلات: node tools/transitions.mjs
// إعدادات انتقالية وحدة: node tools/transitions.mjs SlashSplit
// بعدها اللوحات: npx remotion render src/index.ts Transitions library/looks/transitions --sequence --image-format=jpeg
import { writeFileSync } from 'node:fs';
import list from 'gl-transitions';

if (process.argv[2]) {
  const t = list.find((x) => x.name.toLowerCase() === process.argv[2].toLowerCase());
  console.log(t ? `${t.name}: ${t.description}\n${Object.entries(t.params).map(([k, p]) => `  ${k} = ${JSON.stringify(p.default)}${p.min !== undefined ? ` (${p.min}..${p.max})` : ''}  ${p.description ?? ''}`).join('\n') || '  بدون إعدادات'}` : 'ما فيه انتقالية بهالاسم');
  process.exit(t ? 0 : 1);
}
const FAMILIES = [
  ['paper', 'ورق وطباعة وتصوير', /paper|print|poster|halftone|sketch|paint|ink|book|fold|film|photo|marker|comic|woodcut|cloth|fabric/],
  ['digital', 'رقمي وخلل وقديم', /glitch|retro|tv|pixel|digital|code|game|ascii|screen|data|vhs|led/],
  ['light', 'ضوء وعدسة وضبابية', /light|glow|lens|blur|flash|bokeh|refraction|chromatic|glass|exposure|laser/],
  ['organic', 'سائل ونار وطبيعة', /liquid|water|organic|fire|smoke|cloud|wind|nature|sand|ice|wave|weather|fluid/],
  ['space', 'عمق وثلاثي الأبعاد', /3d|cube|perspective|depth|flip|rotate|gravity|physical|tunnel/],
  ['graphic', 'أشكال وقص نظيف', /./],
];
const field = (t, k) => (t.glsl.match(new RegExp(`// ${k}: (.*)`)) ?? [])[1]?.trim() ?? '';
const groups = Object.fromEntries(FAMILIES.map(([k]) => [k, []]));
for (const t of list) { const tags = field(t, 'Tags').toLowerCase(); groups[FAMILIES.find(([, , re]) => re.test(tags))[0]].push(t); }

writeFileSync('src/looks/families.json', JSON.stringify(Object.fromEntries(Object.entries(groups).map(([k, v]) => [k, v.map((t) => t.name)]))) + '\n');
writeFileSync('library/transitions.md', `# الانتقالات: ${list.length}\n\nملف مولّد من \`tools/transitions.mjs\`، لا تعدله بيدك. ابحث فيه بـGrep بدل ما تقرأه كامل، وشوف شكلها في \`library/looks/transitions/\`.\n` +
  FAMILIES.map(([k, ar]) => `\n## ${k}: ${ar} (${groups[k].length})\n\n${groups[k].map((t) => `- \`${t.name}\` ${field(t, 'Description')} [${field(t, 'Tags')}]`).join('\n')}\n`).join(''));
console.log(Object.entries(groups).map(([k, v]) => `${k} ${v.length}`).join(' | '));
