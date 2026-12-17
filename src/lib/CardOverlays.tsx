import type { CSSProperties, ReactNode } from 'react';
import { AbsoluteFill, Easing, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { settings, type Card } from './cards';
import { ACCENT, fontFamily } from './theme';

type Props = { c: ReturnType<typeof settings> };
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const out = { ...clamp, easing: Easing.out(Easing.cubic) };

const useFade = (frames = 5) => {
  const f = useCurrentFrame();
  const { durationInFrames: d } = useVideoConfig();
  return interpolate(f, [d - frames, d], [1, 0], clamp);
};

const Label = ({ c, top, children }: Props & { top: number; children: ReactNode }) => (
  <div dir="auto" style={{ position: 'absolute', top, left: 90, right: 160, textAlign: 'center', fontFamily, fontWeight: 900, fontSize: 72, color: 'white', textShadow: '0 4px 24px rgba(0,0,0,.8)' }}>{children ?? c.text}</div>
);
// الوسم تحت الهدف، وإذا الهدف نازل ينتقل فوقه حتى يبقى في المنطقة الآمنة
const labelTop = (y: number, h: number, r: number) => (y * h + r + 150 < h - 370 ? y * h + r + 30 : y * h - r - 160);

const WhiteFlash = ({ c }: Props) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ backgroundColor: 'white', opacity: 0.9 * c.amount * Math.exp(-f / 2.2) }} />;
};

const FreezeMark = ({ c }: Props) => {
  const f = useCurrentFrame();
  const { width: w, height: h } = useVideoConfig();
  const r = 190, len = 2 * Math.PI * r * 1.15;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ backgroundColor: 'white', opacity: 0.8 * Math.exp(-f / 1.5) }} />
      <AbsoluteFill style={{ opacity: useFade() }}>
        <svg width={w} height={h} style={{ position: 'absolute' }}>
          <ellipse cx={c.x * w} cy={c.y * h} rx={r * 1.15} ry={r} fill="none" stroke={ACCENT} strokeWidth={14} strokeLinecap="round"
            transform={`rotate(-12 ${c.x * w} ${c.y * h})`} strokeDasharray={len} strokeDashoffset={interpolate(f, [5, 16], [len, 0], out)} />
        </svg>
        {c.text ? <div style={{ opacity: interpolate(f, [15, 20], [0, 1], clamp) }}><Label c={c} top={labelTop(c.y, h, r)}>{c.text}</Label></div> : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const ReticleLock = ({ c }: Props) => {
  const f = useCurrentFrame();
  const { width: w, height: h } = useVideoConfig();
  const size = interpolate(f, [0, 10, 14], [620, 300, 330], out);
  const corner = (s: CSSProperties) => <div style={{ position: 'absolute', width: 70, height: 70, borderColor: ACCENT, borderStyle: 'solid', borderWidth: 0, ...s }} />;
  return (
    <AbsoluteFill style={{ opacity: Math.min(useFade(), interpolate(f, [0, 4], [0, 1], clamp)) }}>
      <div style={{ position: 'absolute', left: c.x * w - size / 2, top: c.y * h - size / 2, width: size, height: size }}>
        {corner({ left: 0, top: 0, borderLeftWidth: 9, borderTopWidth: 9 })}
        {corner({ right: 0, top: 0, borderRightWidth: 9, borderTopWidth: 9 })}
        {corner({ left: 0, bottom: 0, borderLeftWidth: 9, borderBottomWidth: 9 })}
        {corner({ right: 0, bottom: 0, borderRightWidth: 9, borderBottomWidth: 9 })}
      </div>
      {c.text ? <div style={{ opacity: interpolate(f, [12, 18], [0, 1], clamp) }}><Label c={c} top={labelTop(c.y, h, 165)}>{c.text}</Label></div> : null}
    </AbsoluteFill>
  );
};

const CinemaBars = ({ c }: Props) => {
  const f = useCurrentFrame();
  const { durationInFrames: d } = useVideoConfig();
  const k = Math.min(interpolate(f, [0, 12], [0, 1], out), interpolate(f, [d - 10, d], [1, 0], clamp));
  const bar = { position: 'absolute', left: 0, right: 0, height: 230 * c.amount * k, backgroundColor: 'black' } as const;
  return <AbsoluteFill><div style={{ ...bar, top: 0 }} /><div style={{ ...bar, bottom: 0 }} /></AbsoluteFill>;
};

const Spotlight = ({ c }: Props) => {
  const f = useCurrentFrame();
  const k = Math.min(useFade(8), interpolate(f, [0, 10], [0, 1], out));
  return <AbsoluteFill style={{ opacity: k * c.amount, background: `radial-gradient(circle at ${c.x * 100}% ${c.y * 100}%, transparent 220px, rgba(0,0,0,.78) 620px)` }} />;
};

// src هو مقطع "قبل"، والمقطع الأصلي هو "بعد"
const BeforeAfter = ({ c }: Props) => {
  const f = useCurrentFrame();
  const { durationInFrames: d, fps } = useVideoConfig();
  const cut = interpolate(f, [0, d * 0.2, d * 0.35, d * 0.85, d], [100, 62, 62, 0, 0], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: `inset(0 ${100 - cut}% 0 0)` }}>
        <OffthreadVideo muted src={staticFile(c.src!)} trimBefore={Math.round(c.at * fps)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </AbsoluteFill>
      {cut > 0.5 && cut < 99.5 ? <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${cut}%`, width: 8, marginLeft: -4, backgroundColor: 'white', boxShadow: '0 0 30px rgba(0,0,0,.6)' }} /> : null}
    </AbsoluteFill>
  );
};

const overlays: Partial<Record<Card['card'], (p: Props) => ReactNode>> = {
  'white-flash': WhiteFlash, 'freeze-mark': FreezeMark, 'reticle-lock': ReticleLock,
  'cinema-bars': CinemaBars, 'spotlight': Spotlight, 'before-after': BeforeAfter,
};

export const CardOverlays = ({ cards }: { cards: Card[] }) => {
  const { fps } = useVideoConfig();
  return cards.map((raw, i) => {
    const c = settings(raw);
    const Overlay = overlays[c.card];
    return Overlay ? (
      <Sequence key={i} from={Math.round(c.at * fps)} durationInFrames={Math.max(1, Math.round(c.seconds * fps))}><Overlay c={c} /></Sequence>
    ) : null;
  });
};
