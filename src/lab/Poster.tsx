import type { CSSProperties } from 'react';
import { AbsoluteFill, OffthreadVideo, random, staticFile, useCurrentFrame } from 'remotion';
import { hasMedia } from '../lib/media';
import { arabic, enter, hit, leave, mix, move, useT } from '../agent/kit';

// الشخص معزول عن غرفته: كلمة كبيرة وراه، لون واحد، وعالمين بنفس اللقطة. الملف يطلع من npm run matte
const CUT = 'lab/cam-cut.webm', PAPER = '#ece7dc', INKY = '#15130f', POP = '#ff5a1f', SWAP = 2.2;

const Person = ({ style }: { style?: CSSProperties }) => {
  if (!hasMedia(CUT)) return <div style={{ position: 'absolute', left: 240, bottom: 0, width: 700, height: 1350, borderRadius: '350px 350px 0 0', backgroundColor: '#555', ...style }} />;
  return <OffthreadVideo transparent muted src={staticFile(CUT)} style={{ position: 'absolute', left: 0, bottom: 0, width: 1080, transformOrigin: '60% 100%', ...style }} />;
};

const Words = ({ t, at, text, style }: { t: number; at: number; text: string; style: CSSProperties }) => (
  <div dir="rtl" style={{ position: 'absolute', display: 'flex', gap: '0.28em', fontFamily: arabic, whiteSpace: 'nowrap', ...style }}>
    {text.split(' ').map((w, i) => { const k = enter(t, at + i * 0.13, 0.6); return <span key={i} style={{ display: 'inline-block', opacity: k, transform: `translateY(${(1 - k) * 0.5}em)`, filter: `blur(${(1 - k) * 18}px)` }}>{w}</span>; })}
  </div>
);

const Grain = ({ level }: { level: number }) => {
  const seed = Math.floor(random(`g${useCurrentFrame() % 8}`) * 999);
  return <svg width={1080} height={1920} style={{ position: 'absolute', opacity: level, mixBlendMode: 'multiply' }}><filter id={`n${seed}`}><feTurbulence type="fractalNoise" baseFrequency={0.8} numOctaves={2} seed={seed} /><feColorMatrix type="saturate" values="0" /></filter><rect width={1080} height={1920} filter={`url(#n${seed})`} /></svg>;
};

export const Poster = () => {
  const t = useT(), out = move(t, SWAP - 0.25, 0.5), push = 1 + t * 0.016;
  return (
    <AbsoluteFill style={{ backgroundColor: '#070607', overflow: 'hidden' }}>
      <AbsoluteFill style={{ backgroundColor: PAPER }}>
        <div style={{ position: 'absolute', left: 648 - 470, top: 560, width: 940, height: 940, borderRadius: 999, backgroundColor: POP, transform: `scale(${enter(t, 0.1, 0.8)})` }} />
        <Words t={t} at={0.25} text="مونتاج" style={{ top: 215, left: 0, right: 0, justifyContent: 'center', fontSize: 318, lineHeight: 1.15, color: INKY, letterSpacing: 0 }} />
        <Person style={{ filter: 'grayscale(1) contrast(1.22) brightness(1.08)', transform: `translateY(${(1 - enter(t, 0.15, 0.7)) * 260}px) scale(${push})` }} />
        <div style={{ position: 'absolute', top: 146, left: 60, right: 60, height: 5, backgroundColor: INKY, transformOrigin: '100% 50%', transform: `scaleX(${enter(t, 0, 0.9)})` }} />
        <Grain level={0.28} />
      </AbsoluteFill>
      <AbsoluteFill style={{ backgroundColor: '#070607', clipPath: `inset(${(1 - out) * 100}% 0 0 0)` }}>
        <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 34% at 60% 46%, rgba(255,90,31,${0.5 + 0.35 * hit(t, SWAP + 0.2, 0.4)}), transparent)` }} />
        <div style={{ position: 'absolute', left: 648 - 500, top: -80, width: 1000, height: 1700, filter: 'blur(46px)', opacity: enter(t, SWAP + 0.15, 0.9) }}>
          <div style={{ width: '100%', height: '100%', clipPath: 'polygon(44% 0, 56% 0, 100% 100%, 0 100%)', background: 'linear-gradient(rgba(255,226,205,.42), rgba(255,200,170,.05) 70%, transparent)' }} />
        </div>
        <Words t={t} at={SWAP + 0.2} text="بلا حدود" style={{ top: 215, left: 0, right: 0, justifyContent: 'center', fontSize: 265, lineHeight: 1.2, color: '#fff4ea' }} />
        <Person style={{ filter: `contrast(1.12) saturate(.75) brightness(${mix(0.5, 0.86, enter(t, SWAP + 0.1, 0.9))}) drop-shadow(0 -6px 22px rgba(255,120,60,.55))`, transform: `scale(${push})` }} />
        <AbsoluteFill style={{ background: 'linear-gradient(transparent 62%, #070607 98%)' }} />
      </AbsoluteFill>
      <div style={{ position: 'absolute', left: 0, right: 0, top: `${(1 - out) * 100}%`, height: 14, backgroundColor: POP, opacity: 1 - leave(t, SWAP + 0.15, 0.15) }} />
    </AbsoluteFill>
  );
};
