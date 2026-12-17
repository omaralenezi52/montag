// يولّد فلاتر سينمائية بصيغة .cube (تشتغل أيضاً في CapCut PC و Premiere و DaVinci)
import fs from 'node:fs';
const N = 33;
const clamp = (x) => Math.min(1, Math.max(0, x));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const luma = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
const sat = (c, s) => { const l = luma(c); return c.map((v) => mix(l, v, s)); };
const contrast = (c, k) => c.map((v) => mix(v, smooth(0, 1, v), k));
const fade = (c, lo, hi = 1) => c.map((v) => lo + v * (hi - lo));
// يلوّن الظلال والإضاءات كل وحدة بلون
const split = (c, shadow, high) => {
  const l = luma(c), s = 1 - smooth(0, 0.55, l), h = smooth(0.45, 1, l);
  return c.map((v, i) => v + shadow[i] * s + high[i] * h);
};
const looks = {
  'teal-orange': (c) => split(sat(contrast(c, 0.5), 1.05), [-0.08, 0.025, 0.085], [0.1, 0.02, -0.11]),
  'film': (c) => fade(split(sat(contrast(c, 0.35), 0.78), [0.0, 0.025, 0.03], [0.05, 0.025, -0.06]), 0.06, 0.95),
  'moody': (c) => split(sat(contrast(c.map((v) => v ** 1.25), 0.5), 0.55), [-0.025, 0.015, 0.035], [0.03, 0.005, -0.03]),
  'golden': (c) => split(sat(contrast(c, 0.25), 1.05), [0.05, 0.005, -0.03], [0.1, 0.045, -0.15]),
  'night': (c) => { const [r, g, b] = split(sat(contrast(c.map((v) => v ** 1.2), 0.4), 0.6), [-0.02, 0.0, 0.07], [-0.03, 0.0, 0.05]); return [r * 0.72, g * 0.88, b * 1.15]; },
  'noir': (c) => { const l = luma(contrast(c, 0.8)); return [l, l, l]; },
  'clean': (c) => sat(contrast(c.map((v) => v ** 0.94), 0.22), 1.1),
};
fs.mkdirSync('luts', { recursive: true });
for (const [name, fn] of Object.entries(looks)) {
  const out = [`TITLE "${name}"`, `LUT_3D_SIZE ${N}`];
  for (let b = 0; b < N; b++) for (let g = 0; g < N; g++) for (let r = 0; r < N; r++)
    out.push(fn([r, g, b].map((v) => v / (N - 1))).map((v) => clamp(v).toFixed(6)).join(' '));
  fs.writeFileSync(`luts/${name}.cube`, out.join('\n') + '\n');
}
console.log('LUTs:', Object.keys(looks).join(', '));
