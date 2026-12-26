import type { CSSProperties, ReactNode } from 'react';
import { AbsoluteFill, OffthreadVideo, random, staticFile } from 'remotion';
import { enter, hit, linear, move } from '../agent/kit';
import { hasMedia } from '../lib/media';
import { at, F, KEY, KEYHOLE, Lock, type Look, Noise, Words } from './shared';

// 7. بكسل قديم: شاشة كهرمانية وكل شي على شبكة
const LOCK = ['...XXXXX...', '..XX...XX..', '..X.....X..', '..X.....X..', 'XXXXXXXXXXX', 'XXXXXXXXXXX', 'XXXX...XXXX', 'XXXX...XXXX', 'XXXXX.XXXXX', 'XXXXX.XXXXX', 'XXXXXXXXXXX', 'XXXXXXXXXXX'];
const Pixel = ({ t }: { t: number }) => {
  const A = '#ffb22e', u = 52, n = Math.floor(linear(t, 0.1, 0.5) * LOCK.length + 0.001), text = ['كلمة', 'سرّك'].slice(0, Math.floor(linear(t, 0.45, 0.3) * 2 + 0.001)).join(' ');
  return (
    <AbsoluteFill style={{ backgroundColor: '#170b02', color: A }}>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 80% 60% at 50% 45%, rgba(255,150,30,.2), transparent)' }} />
      <AbsoluteFill style={{ filter: `drop-shadow(0 0 16px rgba(255,160,30,.75)) drop-shadow(${3 + 26 * hit(t, 0.95, 0.12)}px 0 0 rgba(255,40,20,.6))` }}>
        <div style={at({ left: 70, top: 160, fontFamily: F.handjet, fontWeight: 400, fontSize: 52 })}>C:\&gt; LOGIN {t % 0.5 < 0.28 ? '█' : ''}</div>
        {LOCK.map((row, y) => y < n ? Array.from(row).map((c, x) => c === 'X' ? <div key={`${x}${y}`} style={at({ left: 214 + x * u + (t > 0.95 && y < 4 ? 104 : 0), top: 330 + y * u - (t > 0.95 && y < 4 ? 104 : 0), width: u - 6, height: u - 6, backgroundColor: y < 4 || random(`p${x}${y}`) > 0.12 ? A : '#b87410' })} /> : null) : null)}
        <div dir="rtl" style={at({ left: 0, right: 80, textAlign: 'center', top: 1040, fontFamily: F.handjet, fontWeight: 800, fontSize: 210 })}>{text}</div>
        {t > 0.95 ? <div dir="rtl" style={at({ left: 90, width: 820, textAlign: 'center', top: 1275, fontFamily: F.handjet, fontWeight: 800, fontSize: 236, lineHeight: '250px', backgroundColor: A, color: '#170b02' })}>انكشفت</div> : null}
      </AbsoluteFill>
      <AbsoluteFill style={{ backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,.42) 0 3px, transparent 3px 7px)' }} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 75% 70% at 50% 50%, transparent 55%, rgba(0,0,0,.75))' }} />
    </AbsoluteFill>
  );
};

// 8. لقطة فيلم: جسم واحد، ضوء واحد، وسطر ترجمة
const Film = ({ t }: { t: number }) => (
  <AbsoluteFill style={{ backgroundColor: '#070303' }}>
    {hasMedia('lab/seal.mp4') ? <OffthreadVideo muted src={staticFile('lab/seal.mp4')} startFrom={10} style={{ width: 1080, height: 1920 }} /> : null}
    <AbsoluteFill style={{ background: 'linear-gradient(transparent 60%, rgba(5,2,2,.92) 80%)' }} />
    <div dir="rtl" style={at({ left: 0, right: 80, textAlign: 'center', top: 1370, fontFamily: F.naskh, fontWeight: 500, fontSize: 84, color: '#f6ead9', opacity: enter(t, 0.3, 0.8) })}>كانت كلمة سرّك آمنة</div>
  </AbsoluteFill>
);

// 9. بنتو: مربعات ملونة زي واجهات التطبيقات الحديثة
const Bento = ({ t }: { t: number }) => {
  const Tile = ({ i, x, y, w, h, bg, children, style }: { i: number; x: number; y: number; w: number; h: number; bg: string; children?: ReactNode; style?: CSSProperties }) => { const k = enter(t, 0.05 + i * 0.07, 0.6); return <div style={at({ left: x, top: y, width: w, height: h, borderRadius: 60, backgroundColor: bg, overflow: 'hidden', transform: `scale(${0.6 + 0.4 * k})`, opacity: k, ...style })}>{children}</div>; };
  const on = move(t, 1.05, 0.3);
  return (
    <AbsoluteFill style={{ backgroundColor: '#f1f0ec', fontFamily: F.zain, color: '#131313' }}>
      <Tile i={0} x={60} y={170} w={880} h={420} bg="#131313"><div dir="rtl" style={{ color: 'white', fontWeight: 900, fontSize: 178, lineHeight: '400px', textAlign: 'center' }}>كلمة سرّك</div></Tile>
      <Tile i={1} x={60} y={614} w={428} h={428} bg="#ff6b35"><svg width={428} height={428} viewBox="-330 -330 660 660"><Lock open={enter(t, 0.7, 0.5)} stroke="#131313" w={34} /></svg></Tile>
      <Tile i={2} x={512} y={614} w={428} h={202} bg="#cdb8ff"><div style={{ display: 'flex', gap: 22, justifyContent: 'center', alignItems: 'center', height: '100%' }}>{[0, 1, 2, 3, 4].map((i) => <div key={i} style={{ width: 46, height: 46, borderRadius: 99, backgroundColor: '#131313', transform: `translateY(${-26 * hit(t, 0.6 + i * 0.08, 0.1)}px)` }} />)}</div></Tile>
      <Tile i={3} x={512} y={840} w={428} h={202} bg="#ffffff"><svg width={428} height={202} viewBox="-400 -190 800 380"><path d={KEY} fill="#131313" fillRule="evenodd" transform="translate(10 0) rotate(-8)" /></svg></Tile>
      <Tile i={4} x={60} y={1066} w={880} h={300} bg="#d4f55f"><div dir="rtl" style={{ fontWeight: 900, fontSize: 212, lineHeight: '280px', textAlign: 'center' }}>انكشفت</div></Tile>
      <Tile i={5} x={60} y={1390} w={880} h={150} bg="#ffffff"><div dir="rtl" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '100%', padding: '0 56px', fontWeight: 700, fontSize: 62 }}>التحقق بخطوتين<div dir="ltr" style={{ width: 150, height: 84, borderRadius: 99, backgroundColor: on > 0.5 ? '#25c05a' : '#cfcfca', padding: 8 }}><div style={{ width: 68, height: 68, borderRadius: 99, backgroundColor: 'white', transform: `translateX(${66 * on}px)` }} /></div></div></Tile>
    </AbsoluteFill>
  );
};

// 10. دفتر رسم: خطوط ترجف وتنرسم قدامك
const Sketch = ({ t }: { t: number }) => {
  const seed = Math.floor(t * 7) % 3, d = (s: number, l: number) => ({ pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - linear(t, s, l) });
  return (
    <AbsoluteFill style={{ backgroundColor: '#fffdf7', backgroundImage: 'linear-gradient(#c9dcf0 2px, transparent 2px), linear-gradient(90deg, #c9dcf0 2px, transparent 2px)', backgroundSize: '72px 72px', color: '#1d2430' }}>
      <svg width={0} height={0}><filter id="wob"><feTurbulence baseFrequency={0.018} numOctaves={2} seed={seed} /><feDisplacementMap in="SourceGraphic" scale={11} /></filter></svg>
      <AbsoluteFill style={{ filter: 'url(#wob)' }}>
        <div style={at({ left: 150, top: 1335, width: 700 * enter(t, 0.95, 0.4), height: 110, backgroundColor: '#ffe14d', borderRadius: 30, transform: 'rotate(-1.5deg)' })} />
        <svg width={1080} height={1920} style={{ position: 'absolute' }} fill="none" stroke="#1d2430" strokeWidth={15} strokeLinecap="round" strokeLinejoin="round">
          <path d="M270 700Q260 690 285 690L700 700Q730 702 728 730L716 1010Q714 1040 684 1040L300 1032Q268 1030 268 1000z" {...d(0, 0.45)} />
          <path d="M345 690L340 560Q345 400 490 400Q600 400 640 500" {...d(0.3, 0.35)} /><path d="M640 500l14 -58M640 500l52 -28M640 500l44 26" stroke="#e23b2e" {...d(0.68, 0.15)} />
          <path d="M498 820a44 44 0 1 1 1 0M498 822l-4 110" {...d(0.5, 0.25)} />
          <path d="M880 300Q900 430 730 490M730 490l54 -44M730 490l66 18" stroke="#e23b2e" {...d(0.75, 0.25)} />
        </svg>
        <Words t={t} start={0.55} d={0.25} text="كلمة سرّك" from={(k) => ({ opacity: k, transform: `scale(${1.2 - 0.2 * k})` })} style={{ left: 0, right: 80, justifyContent: 'center', top: 1090, fontFamily: F.playpen, fontWeight: 800, fontSize: 124 }} />
        <Words t={t} start={0.85} d={0.25} text="انكشفت" from={(k) => ({ opacity: k, transform: `scale(${1.2 - 0.2 * k})` })} style={{ left: 0, right: 80, justifyContent: 'center', top: 1265, fontFamily: F.playpen, fontWeight: 800, fontSize: 168 }} />
      </AbsoluteFill>
      <div dir="rtl" style={at({ right: 150, top: 185, fontFamily: F.playpen, fontWeight: 500, fontSize: 70, color: '#e23b2e', transform: 'rotate(-4deg)', opacity: enter(t, 0.7, 0.2) })}>هنا المشكلة!</div>
    </AbsoluteFill>
  );
};

// 11. هالة لونية: تدرج حي وحبيبات وكلمة وحدة ضخمة
const Aura = ({ t }: { t: number }) => {
  const s = 0.75 + 0.25 * enter(t, 0, 1.2) + 0.03 * Math.sin(t * 3);
  return (
    <AbsoluteFill style={{ backgroundColor: '#ff5a2a', overflow: 'hidden', color: '#fff7ee' }}>
      <AbsoluteFill style={{ filter: 'blur(70px)' }}>
        <div style={at({ left: -200, top: -200, width: 1500, height: 900, backgroundColor: '#ff9ec7' })} /><div style={at({ left: -100, top: 1300, width: 1300, height: 800, backgroundColor: '#5a1cff' })} />
        <div style={at({ left: 500 - 470 * s, top: 800 - 470 * s, width: 940 * s, height: 940 * s, borderRadius: 999, background: 'radial-gradient(circle, #2a0a5e 0 34%, #ff2f6d 52%, #ffb14a 72%, transparent 76%)' })} />
      </AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: 'absolute' }}><g transform={`translate(500 770) scale(${2.1 * enter(t, 0.15, 0.8)})`}><path d={KEYHOLE} fill="#fff7ee" /></g></svg>
      <Words t={t} start={0.2} d={0.8} text="كلمة سرّك" from={(k) => ({ opacity: k, transform: `translateY(${(1 - k) * 70}px)` })} style={{ left: 0, right: 80, justifyContent: 'center', top: 210, fontFamily: F.estedad, fontWeight: 900, fontSize: 150 }} />
      <Words t={t} start={0.4} d={0.8} text="انكشفت" from={(k) => ({ opacity: k, transform: `scaleX(${1.5 - 0.5 * k})` })} style={{ left: 0, right: 80, justifyContent: 'center', top: 1210, fontFamily: F.estedad, fontWeight: 900, fontSize: 262 }} />
      <Noise id="n11" level={0.5} freq={0.7} blend="overlay" />
    </AbsoluteFill>
  );
};

// 12. مخطط هندسي: خطوط رفيعة وتفكيك وأسماء القطع
const Blueprint = ({ t }: { t: number }) => {
  const e = move(t, 0.35, 0.9), line = { stroke: '#eaf4ff', strokeWidth: 3.5, fill: '#0c49a6' };
  const Label = ({ y, s, text, d }: { y: number; s: number; text: string; d: number }) => { const k = enter(t, s, 0.5); return <><div style={at({ left: 640, top: y, width: 90 * k, height: 3, backgroundColor: '#ffd84d' })} /><div dir="rtl" style={at({ left: 745, top: y - 34, fontFamily: F.plex, fontWeight: 500, fontSize: 46, opacity: k })}>{text}</div><div style={at({ left: 632, top: y - 8, width: 18, height: 18, borderRadius: 9, border: '3px solid #ffd84d', opacity: k })} />{d ? null : null}</>; };
  const iso = (y: number, w: number, h: number, dp: number) => <g transform={`translate(430 ${y})`} {...line} strokeLinejoin="round"><path d={`M${-w} 0L0 ${dp}V${dp + h}L${-w} ${h}z`} /><path d={`M${w} 0L0 ${dp}V${dp + h}L${w} ${h}z`} /><path d={`M0 ${-dp}L${w} 0L0 ${dp}L${-w} 0z`} /></g>;
  return (
    <AbsoluteFill style={{ backgroundColor: '#0c49a6', color: '#eaf4ff', backgroundImage: 'linear-gradient(rgba(255,255,255,.13) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,.13) 2px, transparent 2px), linear-gradient(rgba(255,255,255,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.05) 1px, transparent 1px)', backgroundSize: '180px 180px, 180px 180px, 36px 36px, 36px 36px' }}>
      <div style={at({ left: 40, right: 40, top: 60, bottom: 60, border: '3px solid rgba(234,244,255,.6)' })} />
      <Words t={t} start={0} d={0.5} text="كلمة سرّك" from={(k) => ({ clipPath: `inset(-20% 0 -30% ${(1 - k) * 100}%)` })} style={{ right: 140, top: 130, fontFamily: F.plex, fontWeight: 300, fontSize: 104 }} />
      <Words t={t} start={0.15} d={0.5} text="انكشفت" from={(k) => ({ clipPath: `inset(-20% 0 -30% ${(1 - k) * 100}%)` })} style={{ right: 140, top: 245, fontFamily: F.plex, fontWeight: 700, fontSize: 170, color: '#ffd84d' }} />
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        <path d="M430 560V1540" stroke="#eaf4ff" strokeWidth={2} strokeDasharray="18 12" opacity={0.6} />
        {iso(1180 + 170 * e, 215, 70, 112)}{iso(1100 + 70 * e, 215, 90, 112)}
        <g {...line}>{[-90, -30, 30, 90].map((x, i) => <rect key={x} x={430 + x - 13} y={1020 - 10 * e - (i % 2) * 26} width={26} height={96} rx={6} fill="#ffd84d" stroke="#0c2f6b" />)}</g>
        {iso(990 - 160 * e, 215, 60, 112)}
        <g transform={`translate(430 ${960 - 260 * e})`} fill="none" stroke="#eaf4ff" strokeWidth={3.5}><path d="M-120 20V-70a120 120 0 0 1 240 0V20H76V-70a76 76 0 0 0 -152 0V20z" fill="#0c49a6" /></g>
      </svg>
      <Label y={690} s={0.85} text="القوس" d={0} /><Label y={860} s={0.95} text="الغطاء" d={0} /><Label y={1050} s={1.05} text="المسامير" d={0} /><Label y={1400} s={1.15} text="القاعدة" d={0} />
    </AbsoluteFill>
  );
};

export const looksB: Look[] = [
  { id: 'pixel', name: 'بكسل قديم', C: Pixel }, { id: 'film', name: 'لقطة فيلم', C: Film }, { id: 'bento', name: 'بنتو تطبيقات', C: Bento },
  { id: 'sketch', name: 'دفتر رسم', C: Sketch }, { id: 'aura', name: 'هالة لونية', C: Aura }, { id: 'blueprint', name: 'مخطط هندسي', C: Blueprint },
];
