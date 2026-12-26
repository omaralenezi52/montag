import type { CSSProperties, ReactNode } from 'react';
import { random } from 'remotion';
import { loadFont as Alexandria } from '@remotion/google-fonts/Alexandria';
import { loadFont as Plex } from '@remotion/google-fonts/IBMPlexSansArabic';
import { loadFont as Badeen } from '@remotion/google-fonts/BadeenDisplay';
import { loadFont as Rakkas } from '@remotion/google-fonts/Rakkas';
import { loadFont as Readex } from '@remotion/google-fonts/ReadexPro';
import { loadFont as Ruqaa } from '@remotion/google-fonts/ArefRuqaa';
import { loadFont as Baloo } from '@remotion/google-fonts/BalooBhaijaan2';
import { loadFont as Handjet } from '@remotion/google-fonts/Handjet';
import { loadFont as Naskh } from '@remotion/google-fonts/ScheherazadeNew';
import { loadFont as Zain } from '@remotion/google-fonts/Zain';
import { loadFont as Playpen } from '@remotion/google-fonts/PlaypenSansArabic';
import { loadFont as Estedad } from '@remotion/google-fonts/Estedad';
import { enter } from '../agent/kit';

const s = { subsets: ['arabic', 'latin'] as ('arabic' | 'latin')[] };
export const F = {
  alex: Alexandria('normal', { weights: ['900'], ...s }).fontFamily, plex: Plex('normal', { weights: ['300', '500', '700'], ...s }).fontFamily,
  badeen: Badeen('normal', { weights: ['400'], ...s }).fontFamily, rakkas: Rakkas('normal', { weights: ['400'], ...s }).fontFamily,
  readex: Readex('normal', { weights: ['400', '600'], ...s }).fontFamily, ruqaa: Ruqaa('normal', { weights: ['400', '700'], ...s }).fontFamily,
  baloo: Baloo('normal', { weights: ['800'], ...s }).fontFamily, handjet: Handjet('normal', { weights: ['400', '800'], ...s }).fontFamily,
  naskh: Naskh('normal', { weights: ['500'], ...s }).fontFamily, zain: Zain('normal', { weights: ['700', '900'], ...s }).fontFamily,
  playpen: Playpen('normal', { weights: ['500', '800'], ...s }).fontFamily, estedad: Estedad('normal', { weights: ['900'], ...s }).fontFamily,
};

export const at = (style: CSSProperties): CSSProperties => ({ position: 'absolute', whiteSpace: 'nowrap', ...style });
// كلمة كلمة، وكل أسلوب يمرر طريقة دخوله
export const Words = ({ t, start, text, gap = 0.12, d = 0.55, from, style }: { t: number; start: number; text: string; gap?: number; d?: number; from: (k: number) => CSSProperties; style: CSSProperties }) => (
  <div dir="rtl" style={at({ display: 'flex', gap: '0.26em', ...style })}>
    {text.split(' ').map((w, i) => <span key={i} style={{ display: 'inline-block', ...from(enter(t, start + i * gap, d)) }}>{w}</span>)}
  </div>
);
export const Noise = ({ id, level, freq = 0.8, blend = 'multiply' }: { id: string; level: number; freq?: number; blend?: CSSProperties['mixBlendMode'] }) => (
  <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0, opacity: level, mixBlendMode: blend }}>
    <filter id={id}><feTurbulence type="fractalNoise" baseFrequency={freq} numOctaves={2} seed={3} /><feColorMatrix type="saturate" values="0" /></filter><rect width={1080} height={1920} filter={`url(#${id})`} />
  </svg>
);
// حافة ورق ممزق
export const torn = (seed: string, n = 26, bite = 5) => {
  const j = (i: number, k: string) => random(`${seed}${k}${i}`) * bite;
  const top = Array.from({ length: n + 1 }, (_, i) => `${(i / n) * 100}% ${j(i, 't')}%`), bot = Array.from({ length: n + 1 }, (_, i) => `${100 - (i / n) * 100}% ${100 - j(i, 'b')}%`);
  return `polygon(${[...top, ...bot].join(',')})`;
};
export const KEYHOLE = 'M0-58a42 42 0 0 1 20 79l22 84h-84l22-84a42 42 0 0 1 20-79z';
export const KEY = 'M-250 0a110 110 0 1 1 0 .1zM-190-1a50 50 0 1 0 0 2zM-34-26H300V26H270V92H214V26H168V74H112V26H-34z';
export const Lock = ({ open = 0, stroke, fill = 'none', w = 10 }: { open?: number; stroke: string; fill?: string; w?: number }) => (
  <g stroke={stroke} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d="M-95 0V-90a95 95 0 0 1 190 0V0" transform={`translate(0 ${-46 * open}) rotate(${-24 * open} -95 0)`} />
    <rect x={-150} y={0} width={300} height={230} rx={34} fill={fill} /><path d={KEYHOLE} transform="translate(0 105) scale(.72)" fill={stroke} stroke="none" />
  </g>
);
export type Look = { id: string; name: string; C: (p: { t: number }) => ReactNode };
