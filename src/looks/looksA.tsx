import { AbsoluteFill, interpolate, random } from 'remotion';
import { enter, hit, linear, mix, move } from '../agent/kit';
import { at, F, KEY, KEYHOLE, type Look, Noise, torn, Words } from './shared';

const slide = (y: number) => (k: number) => ({ opacity: Math.min(1, k * 2), transform: `translateY(${(1 - k) * y}px)` });

// 1. مجلة سويسرية: شبكة، فراغ، دائرة وحدة
const Editorial = ({ t }: { t: number }) => {
  const g = enter(t, 0.35, 0.8);
  return (
    <AbsoluteFill style={{ backgroundColor: '#ebe5d6', color: '#14110d' }}>
      {[1, 2, 3].map((i) => <div key={i} style={at({ left: 60 + i * 220, top: 0, width: 2, height: 1920 * enter(t, i * 0.06, 0.9), backgroundColor: '#14110d', opacity: 0.13 })} />)}
      <div style={at({ left: 60, right: 140, top: 236, height: 6, backgroundColor: '#14110d', transformOrigin: '100% 0', transform: `scaleX(${enter(t, 0, 0.7)})` })} />
      <div dir="rtl" style={at({ right: 140, top: 170, fontFamily: F.plex, fontWeight: 700, fontSize: 36 })}>أمان</div><div style={at({ left: 60, top: 170, fontFamily: F.plex, fontWeight: 500, fontSize: 36 })}>01</div>
      <Words t={t} start={0.05} text="كلمة سرّك" from={slide(120)} style={{ right: 132, top: 262, fontFamily: F.alex, fontWeight: 900, fontSize: 158 }} />
      {Array.from({ length: 6 }, (_, i) => { const big = i === 2; return <div key={i} style={at({ left: 60 + i * 150, top: 890, width: 118, height: 118, borderRadius: 999, backgroundColor: big ? '#e2331b' : '#14110d', transform: `scale(${enter(t, 0.12 + i * 0.05, 0.4) * (big ? 1 + 4 * g : 1)})`, zIndex: big ? 1 : 0 })} />; })}
      <svg style={at({ left: 419 - 200, top: 949 - 220, zIndex: 2, opacity: g })} width={400} height={440} viewBox="-100 -110 200 220"><path d={KEYHOLE} fill="#ebe5d6" /></svg>
      <Words t={t} start={0.55} text="انكشفت" from={slide(160)} style={{ right: 128, top: 1235, fontFamily: F.alex, fontWeight: 900, fontSize: 190, zIndex: 3 }} />
      <Noise id="n1" level={0.16} />
    </AbsoluteFill>
  );
};

// 2. صراخ: صفوف كلمة وحدة تمشي عكس بعض
const Loud = ({ t }: { t: number }) => (
  <AbsoluteFill style={{ backgroundColor: '#d6ff1c', color: '#0b0c05', overflow: 'hidden' }}>
    {Array.from({ length: 9 }, (_, i) => {
      const mid = i === 4, dir = i % 2 ? 1 : -1, out = i % 2 === 1;
      return (
        <div key={i} dir="rtl" style={at({ top: i * 214 - 6, height: 214, left: -900, width: 2900, display: 'flex', justifyContent: 'center', gap: 60, alignItems: 'center', fontFamily: F.badeen, fontSize: 250, lineHeight: '214px', backgroundColor: mid ? '#0b0c05' : 'transparent',
          transform: `translateX(${mid ? 0 : dir * (t * 190 - 200) + dir * 1400 * (1 - enter(t, i * 0.03, 0.5))}px) scaleY(${mid ? enter(t, 0.3, 0.35) : 1})`, color: mid ? '#d6ff1c' : out ? '#d6ff1c' : '#0b0c05', WebkitTextStroke: out && !mid ? '7px #0b0c05' : undefined, paintOrder: 'stroke fill' })}>
          {mid ? <span style={{ fontSize: 196 }}>كلمة سرّك</span> : Array.from({ length: 4 }, (_, j) => <span key={j}>انكشفت</span>)}
        </div>
      );
    })}
    <AbsoluteFill style={{ backgroundColor: 'white', opacity: hit(t, 0.32, 0.05) * 0.8 }} />
  </AbsoluteFill>
);

// 3. كولاج ورقي: قصاصات وشريط لاصق، والحركة متقطعة 8 فريمات بالثانية
const Collage = ({ t: raw }: { t: number }) => {
  const t = Math.floor(raw * 8) / 8, j = (k: string, a: number) => (random(`${k}${Math.floor(raw * 8)}`) - 0.5) * a;
  const paper = (k: string, show: number, style: React.CSSProperties, rot: number, child: React.ReactNode, bg = '#fbf7ec') => t >= show ? (
    <div style={at({ filter: 'drop-shadow(0 16px 14px rgba(10,14,60,.45))', transform: `rotate(${rot + j(k, 1.2)}deg) scale(${t < show + 0.13 ? 1.12 : 1})`, ...style })}><div style={{ clipPath: torn(k), backgroundColor: bg, padding: '26px 56px 40px' }}>{child}</div></div>) : null;
  return (
    <AbsoluteFill style={{ backgroundColor: '#2444d8', overflow: 'hidden' }}>
      <div style={at({ left: 90, top: 640, width: 830, height: 620, transform: `rotate(${-4 + j('e', 0.8)}deg)`, filter: 'drop-shadow(0 20px 18px rgba(8,10,50,.5))' })}>
        <svg width={830} height={620} viewBox="0 0 830 620" style={{ clipPath: torn('eye', 30, 6) }}>
          <defs><pattern id="ht" width={15} height={15} patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><circle cx={7.5} cy={7.5} r={4.7} fill="#17130f" /></pattern><radialGradient id="ir"><stop offset="0.35" stopColor="#ff5b2e" /><stop offset="1" stopColor="#a81d08" /></radialGradient></defs>
          <rect width={830} height={620} fill="#efe2c6" /><path d="M0 0H830V190Q420 20 0 250z" fill="url(#ht)" /><path d="M0 620H830V480Q420 640 0 450z" fill="url(#ht)" opacity={0.8} />
          <path d="M70 330Q400 70 770 320Q420 560 70 330z" fill="#fffdf6" stroke="#17130f" strokeWidth={16} />
          <g transform={`translate(${mix(330, 500, linear(t, 0.5, 0.5))} 318)`}><circle r={128} fill="url(#ir)" stroke="#17130f" strokeWidth={12} /><path d={KEYHOLE} transform="scale(.95)" fill="#17130f" /><circle cx={-44} cy={-50} r={20} fill="white" /></g>
          {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${120 + i * 74} ${268 - 132 * Math.sin((i + 0.6) / 9 * Math.PI)}l${-34 + i * 9} -74`} stroke="#17130f" strokeWidth={13} strokeLinecap="round" />)}
        </svg>
      </div>
      {paper('a', 0.12, { right: 150, top: 215 }, 3, <div dir="rtl" style={{ fontFamily: F.rakkas, fontSize: 215, lineHeight: 1.25, color: '#17130f' }}>كلمة سرّك</div>)}
      {paper('b', 0.62, { left: 100, top: 1230 }, -5, <div dir="rtl" style={{ fontFamily: F.rakkas, fontSize: 250, lineHeight: 1.25, color: '#fbf7ec' }}>انكشفت</div>, '#e0301a')}
      <div style={at({ left: 640, top: 585, width: 250, height: 74, backgroundColor: '#ffe066', opacity: 0.82, transform: 'rotate(12deg)', clipPath: torn('tape', 8, 14) })} />
      <div style={at({ left: 110, top: 1120, width: 210, height: 66, backgroundColor: '#ffe066', opacity: 0.82, transform: 'rotate(-38deg)', clipPath: torn('tp2', 8, 14) })} />
      <Noise id="n3" level={0.3} freq={0.6} />
    </AbsoluteFill>
  );
};

// 4. نظيف زي أبل: ضوء ناعم وزجاج ومساحة
const Glass = ({ t }: { t: number }) => {
  const k = enter(t, 0.25, 0.9), r = Math.floor(linear(t, 0.8, 0.5) * 8);
  return (
    <AbsoluteFill style={{ backgroundColor: '#eef1f7', color: '#10131a' }}>
      <AbsoluteFill style={{ filter: 'blur(90px)' }}>
        <div style={at({ left: -160 + 40 * t, top: 540, width: 820, height: 820, borderRadius: 999, backgroundColor: '#ffb08a' })} /><div style={at({ left: 420, top: 780 - 40 * t, width: 860, height: 860, borderRadius: 999, backgroundColor: '#7aa7ff' })} /><div style={at({ left: 260, top: 420, width: 520, height: 520, borderRadius: 999, backgroundColor: '#ffd9ec' })} />
      </AbsoluteFill>
      <Words t={t} start={0} d={0.9} text="كلمة سرّك" from={(q) => ({ opacity: q, filter: `blur(${(1 - q) * 20}px)`, transform: `scale(${0.94 + 0.06 * q})` })} style={{ left: 0, right: 80, justifyContent: 'center', top: 300, fontFamily: F.readex, fontWeight: 600, fontSize: 158 }} />
      <Words t={t} start={0.2} d={0.9} text="انكشفت." from={(q) => ({ opacity: q, filter: `blur(${(1 - q) * 20}px)` })} style={{ left: 0, right: 80, justifyContent: 'center', top: 500, fontFamily: F.readex, fontWeight: 600, fontSize: 158, color: '#5f6b80' }} />
      <div dir="rtl" style={at({ left: 80, width: 840, top: 850, padding: 44, borderRadius: 56, backgroundColor: 'rgba(255,255,255,.5)', backdropFilter: 'blur(40px)', boxShadow: 'inset 0 0 0 2px rgba(255,255,255,.85), 0 50px 90px rgba(40,60,120,.22)', opacity: k, transform: `translateY(${(1 - k) * 130}px) scale(${0.92 + 0.08 * k})`, fontFamily: F.readex })}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
          <div style={{ width: 118, height: 118, borderRadius: 30, background: 'linear-gradient(150deg,#ff8a5c,#ff3d3d)', display: 'grid', placeItems: 'center' }}><svg width={60} height={70} viewBox="-50 -62 100 172"><path d={KEYHOLE} fill="white" /></svg></div>
          <div><div style={{ fontWeight: 600, fontSize: 46 }}>محاولة دخول جديدة</div><div style={{ fontSize: 36, color: '#5b6578' }}>جهاز غير معروف</div></div>
        </div>
        <div dir="ltr" style={{ marginTop: 36, height: 116, borderRadius: 32, backgroundColor: 'rgba(255,255,255,.72)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, fontWeight: 600, fontSize: 54 }}>
          {Array.from('qw••••12').map((c, i) => <span key={i} style={{ width: 40, textAlign: 'center' }}>{i < r ? c : '•'}</span>)}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// 5. فخامة هادية: خط رقعة وضوء يتسرب من فتحة
const Luxury = ({ t }: { t: number }) => {
  const o = move(t, 0.1, 1.5);
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse 80% 55% at 48% 40%, #56141a, #22060a 75%)', color: '#f3e6d3' }}>
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        <defs><linearGradient id="lx" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#ffe9c4" stopOpacity={0.75} /><stop offset="1" stopColor="#ffd9a0" stopOpacity={0} /></linearGradient><filter id="lb" x="-2" y="-2" width="5" height="5"><feGaussianBlur stdDeviation={34} /></filter></defs>
        <path d={`M480 640L${500 - 420 * o} 1900H${500 + 420 * o}L540 640z`} fill="url(#lx)" opacity={0.55 * o} filter="url(#lb)" />
        <g transform="translate(510 590) scale(2.5)"><path d={KEYHOLE} fill="#fff1d6" opacity={o} filter="url(#lb)" /><path d={KEYHOLE} fill={`rgba(255,241,214,${o})`} stroke="#d9b98c" strokeWidth={1.2} /></g>
      </svg>
      <div style={at({ left: 510 - 330 * o, width: 660 * o, top: 1010, height: 2, backgroundColor: '#d9b98c' })} />
      <Words t={t} start={0.35} d={1.3} gap={0.25} text="كلمة سرّك" from={(k) => ({ opacity: k, filter: `blur(${(1 - k) * 12}px)` })} style={{ left: 0, right: 60, justifyContent: 'center', top: 1030, fontFamily: F.ruqaa, fontWeight: 400, fontSize: 120 }} />
      <Words t={t} start={0.7} d={1.3} text="انكشفت" from={(k) => ({ opacity: k, filter: `blur(${(1 - k) * 12}px)` })} style={{ left: 0, right: 60, justifyContent: 'center', top: 1150, fontFamily: F.ruqaa, fontWeight: 700, fontSize: 290 }} />
    </AbsoluteFill>
  );
};

// 6. طباعة ريزو: لونين فوق بعض مع زحزحة
const Riso = ({ t }: { t: number }) => {
  const off = interpolate(t, [0, 0.6], [70, 9], { extrapolateRight: 'clamp' }), P = '#ff3f74', B = '#1c49ff';
  const text = (c: string, x: number, y: number) => <div dir="rtl" style={at({ right: 140 - x, top: 1090 + y, fontFamily: F.baloo, fontWeight: 800, fontSize: 262, lineHeight: 1.0, color: c, mixBlendMode: 'multiply', textAlign: 'right', opacity: enter(t, 0.3, 0.3) })}><div style={{ fontSize: 168 }}>كلمة سرّك</div>انكشفت</div>;
  return (
    <AbsoluteFill style={{ backgroundColor: '#f7f0df' }}>
      <div style={at({ left: 110, top: 220, width: 780, height: 780, borderRadius: 999, mixBlendMode: 'multiply', backgroundImage: `radial-gradient(circle, ${P} 46%, transparent 50%)`, backgroundSize: '22px 22px', transform: `translate(${-off}px, 0) scale(${enter(t, 0, 0.5)})`, maskImage: 'linear-gradient(160deg, black 35%, transparent 105%)' })} />
      <svg width={1080} height={1200} style={{ position: 'absolute', mixBlendMode: 'multiply', overflow: 'visible' }}><g transform={`translate(${500 + off} 610) rotate(${-38 + 60 * (1 - enter(t, 0.15, 0.7))}) scale(1.35)`}><path d={KEY} fill={B} fillRule="evenodd" /></g></svg>
      <svg width={1080} height={1200} style={{ position: 'absolute', mixBlendMode: 'multiply', overflow: 'visible' }}><g transform={`translate(${488 - off} 628) rotate(${-38 + 60 * (1 - enter(t, 0.15, 0.7))}) scale(1.35)`}><path d={KEY} fill="#ffc21a" fillRule="evenodd" /></g></svg>
      {text(P, off, 6)}{text(B, -4, -4)}
      <Noise id="n6" level={0.34} freq={0.9} blend="screen" />
    </AbsoluteFill>
  );
};

export const looksA: Look[] = [
  { id: 'editorial', name: 'مجلة سويسرية', C: Editorial }, { id: 'loud', name: 'صراخ', C: Loud }, { id: 'collage', name: 'كولاج ورقي', C: Collage },
  { id: 'glass', name: 'نظيف زجاجي', C: Glass }, { id: 'luxury', name: 'فخامة هادية', C: Luxury }, { id: 'riso', name: 'طباعة ريزو', C: Riso },
];
