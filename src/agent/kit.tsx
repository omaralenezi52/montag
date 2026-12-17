import type { CSSProperties, ReactNode } from 'react';
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame, useVideoConfig } from 'remotion';
import { loadFont } from '@remotion/google-fonts/JetBrainsMono';
import { fontFamily } from '../lib/theme';

export const mono = loadFont('normal', { weights: ['400', '700'], subsets: ['latin'] }).fontFamily;
export const arabic = fontFamily;
export const MINT = '#3dffb0', RED = '#ff4257', INK = '#e9eef7', DIM = '#7d899e', BG = '#020306';

export const useT = () => useCurrentFrame() / useVideoConfig().fps;
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
// دخول سريع يهدى، وتنقل ناعم، وخروج يتسارع
export const enter = (t: number, at: number, d = 0.55) => interpolate(t, [at, at + d], [0, 1], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });
export const move = (t: number, at: number, d = 0.7) => interpolate(t, [at, at + d], [0, 1], { ...clamp, easing: Easing.bezier(0.65, 0, 0.35, 1) });
export const leave = (t: number, at: number, d = 0.3) => interpolate(t, [at, at + d], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
export const linear = (t: number, at: number, d: number) => interpolate(t, [at, at + d], [0, 1], clamp);
export const hit = (t: number, at: number, decay = 0.12) => (t < at ? 0 : Math.exp(-(t - at) / decay));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;

export const Backdrop = ({ tint = MINT, level = 0.16 }: { tint?: string; level?: number }) => {
  const t = useT();
  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: 'hidden' }}>
      <AbsoluteFill style={{ opacity: level * 0.75, background: `radial-gradient(ellipse 75% 45% at ${50 + 6 * Math.sin(t * 0.5)}% 36%, ${tint}, transparent)` }} />
      <div style={{ position: 'absolute', left: -1000, right: -1000, bottom: -260, height: 1100, transform: 'perspective(700px) rotateX(64deg)', transformOrigin: '50% 100%', opacity: 0.2,
        backgroundImage: `linear-gradient(${tint}55 2px, transparent 2px), linear-gradient(90deg, ${tint}55 2px, transparent 2px)`, backgroundSize: '120px 120px', backgroundPosition: `0 ${t * 46}px`,
        maskImage: 'linear-gradient(transparent, black 80%)' }} />
      {Array.from({ length: 46 }, (_, i) => {
        const z = random(`z${i}`), y = (random(`y${i}`) * 2000 - t * (14 + 46 * z)) % 2000;
        return <div key={i} style={{ position: 'absolute', left: random(`x${i}`) * 1080 + Math.sin(t * 0.6 + i) * 18, top: y < 0 ? y + 2000 : y, width: 3 + z * 7, height: 3 + z * 7, borderRadius: 9, backgroundColor: tint, opacity: 0.06 + 0.2 * z, filter: `blur(${z > 0.7 ? 5 : 0.5}px)` }} />;
      })}
    </AbsoluteFill>
  );
};

export const Panel = ({ children, style, glow = 'transparent', title }: { children: ReactNode; style?: CSSProperties; glow?: string; title?: ReactNode }) => (
  <div style={{
    position: 'absolute', borderRadius: 30, overflow: 'hidden', color: INK, fontFamily: mono, backgroundImage: 'linear-gradient(160deg, #0e131d, #06080d 60%)',
    boxShadow: `0 0 0 2px rgba(255,255,255,.09), inset 0 2px 0 rgba(255,255,255,.12), 0 50px 110px rgba(0,0,0,.75), 0 0 90px ${glow}`, ...style,
  }}>
    {title ? (
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, height: 78, padding: '0 30px', borderBottom: '2px solid rgba(255,255,255,.07)', fontSize: 28, color: DIM, backgroundColor: 'rgba(255,255,255,.025)' }}>
        {[0, 1, 2].map((i) => <span key={i} style={{ width: 16, height: 16, borderRadius: 9, backgroundColor: ['#ff5f57', '#febc2e', '#28c840'][i] }} />)}
        <span style={{ marginLeft: 10 }}>{title}</span>
      </div>
    ) : null}
    {children}
  </div>
);

export const Tag = ({ children, color, style }: { children: ReactNode; color: string; style?: CSSProperties }) => (
  <div style={{ position: 'absolute', whiteSpace: 'nowrap', padding: '8px 28px 12px', borderRadius: 20, backgroundColor: color, color: BG, fontFamily: arabic, fontWeight: 900, fontSize: 46, boxShadow: `0 14px 50px ${color}77`, ...style }}>{children}</div>
);

export const Check = ({ k, size = 44, color = MINT }: { k: number; size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ flex: 'none' }}>
    <circle cx={12} cy={12} r={10.5} fill={color} fillOpacity={0.18 * k} stroke={color} strokeWidth={2} strokeDasharray={66} strokeDashoffset={66 * (1 - k)} transform="rotate(-90 12 12)" />
    <path d="M7 12.5l3.4 3.4L17 9" fill="none" stroke={color} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={16} strokeDashoffset={16 * (1 - linear(k, 0.4, 0.6))} />
  </svg>
);

export const Cursor = ({ x, y, press = 0, scale = 1 }: { x: number; y: number; press?: number; scale?: number }) => (
  <svg width={80} height={80} viewBox="0 0 24 24" style={{ position: 'absolute', left: x - 12, top: y - 8, transform: `scale(${scale * (1 - 0.18 * press)})`, transformOrigin: '15% 10%', filter: 'drop-shadow(0 10px 14px rgba(0,0,0,.7))' }}>
    <path d="M4 2l15.5 9.2-6.8 1.5-3.6 6.4z" fill="white" stroke="#05070c" strokeWidth={1.3} strokeLinejoin="round" />
  </svg>
);

const TOKENS = /(\/\/.*$|'[^']*'|"[^"]*"|\b(?:const|import|from|export|return|if|await|async|function|new)\b|\b\d+\b)/g;
export const Code = ({ children }: { children: string }) => (
  <span style={{ whiteSpace: 'pre' }}>
    {children.split(TOKENS).map((s, i) => (
      <span key={i} style={{ color: i % 2 === 0 ? INK : s.startsWith('//') ? '#62708a' : /^['"]/.test(s) ? '#ffd28a' : /^\d/.test(s) ? '#8fd0ff' : '#c79bff' }}>{s}</span>
    ))}
  </span>
);
