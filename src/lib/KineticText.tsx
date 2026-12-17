import { useLayoutEffect, useRef, type CSSProperties } from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import gsap from 'gsap';
import { ACCENT, fontFamily } from './theme';

export const TEXT_STYLES = ['word-pop', 'blur-slide', 'slam', 'typewriter', 'marker', 'gradient-sweep', 'outline-fill', 'text-mask'] as const;
export type TextStyle = (typeof TEXT_STYLES)[number];
export type TextPosition = 'top' | 'center' | 'bottom';

const entrance: Record<TextStyle, gsap.TweenVars> = {
  'word-pop': { y: 120, scale: 0.6, opacity: 0, filter: 'blur(18px)', duration: 0.5, stagger: 0.08, ease: 'back.out(1.8)' },
  'blur-slide': { y: 45, opacity: 0, filter: 'blur(18px)', duration: 0.6, stagger: 0.1, ease: 'power3.out' },
  'slam': { scale: 3.2, opacity: 0, filter: 'blur(10px)', duration: 0.22, stagger: 0.1, ease: 'power4.in' },
  'typewriter': { duration: 0.01 },
  'marker': { y: 45, opacity: 0, duration: 0.4, stagger: 0.06, ease: 'power3.out' },
  'gradient-sweep': { opacity: 0, duration: 0.3, ease: 'power2.out' },
  'outline-fill': { scale: 1.5, opacity: 0, duration: 0.45, stagger: 0.06, ease: 'expo.out' },
  'text-mask': { scale: 1.25, duration: 0.8, ease: 'expo.out' },
};

// GSAP متوقف ونحركه بالفريم، عشان الرندر يطلع مطابق للمعاينة.
// التقسيم بالكلمة وليس بالحرف، لأن تقسيم الحروف يكسر العربي
export const KineticText = ({ text, style = 'word-pop', position = 'center' }: { text: string; style?: TextStyle; position?: TextPosition }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const root = useRef<HTMLDivElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const t = frame / fps, length = durationInFrames / fps;

  useLayoutEffect(() => {
    const words = root.current!.children;
    const tl = gsap.timeline({ paused: true }).from(words, entrance[style]);
    if (style !== 'text-mask') tl.to(words, { y: -60, opacity: 0, duration: 0.25, stagger: 0.03, ease: 'power2.in' }, Math.max(0.6, length - 0.4));
    timeline.current = tl;
    return () => { tl.revert(); };
  }, [text, style, length]);
  useLayoutEffect(() => { timeline.current?.seek(t); }, [t, text, style, length]);

  const words = text.trim().split(/\s+/);
  const progress = (from: number, seconds: number) => interpolate(t, [from, from + seconds], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const mask = style === 'text-mask';

  const wordStyle = (i: number): CSSProperties => {
    if (style === 'marker' && i === words.length - 1) {
      // خط تحت آخر كلمة، ويبدأ من اليمين
      return { backgroundImage: `linear-gradient(${ACCENT}, ${ACCENT})`, backgroundRepeat: 'no-repeat', backgroundPosition: '100% 86%', backgroundSize: `${progress(0.5, 0.35) * 100}% 18%` };
    }
    if (style === 'gradient-sweep') {
      const p = progress(0.15 + i * 0.12, 0.45) * 130;
      return { color: 'transparent', textShadow: 'none', backgroundImage: `linear-gradient(to left, ${ACCENT} ${p - 30}%, #ff6a3d ${p - 12}%, white ${p}%)`, backgroundClip: 'text', WebkitBackgroundClip: 'text', filter: 'drop-shadow(0 5px 18px rgba(0,0,0,.6))' };
    }
    if (style === 'outline-fill') {
      // paint-order يخفي خطوط التداخل بين الحروف العربية المتصلة
      const p = progress(0.45 + i * 0.1, 0.3);
      return { WebkitTextStroke: '10px white', paintOrder: 'stroke fill', color: `rgb(${[255, 210, 63].map((v) => Math.round(20 + (v - 20) * p)).join(',')})`, textShadow: 'none' };
    }
    return {};
  };

  const typed = Math.floor(progress(0.05, Math.min(length * 0.6, text.length * 0.055)) * text.length);
  return (
    <AbsoluteFill style={{
      alignItems: 'center', padding: mask ? '0 60px' : '170px 150px 400px 70px',
      justifyContent: mask ? 'center' : { top: 'flex-start', center: 'center', bottom: 'flex-end' }[position],
      ...(mask ? { backgroundColor: 'black', mixBlendMode: 'multiply' } : {}),
    }}>
      <div ref={root} dir="auto" style={{
        display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 28px', fontFamily, fontWeight: 900, color: 'white',
        fontSize: mask ? 290 : 120, lineHeight: mask ? 1.2 : 1.35, textAlign: 'center', textShadow: mask ? 'none' : '0 6px 30px rgba(0,0,0,.65)',
      }}>
        {style === 'typewriter'
          ? <span>{text.slice(0, typed)}<span style={{ color: ACCENT, opacity: typed < text.length || frame % 16 < 8 ? 1 : 0 }}>|</span></span>
          : words.map((word, i) => <span key={i} style={{ display: 'inline-block', ...wordStyle(i) }}>{word}</span>)}
      </div>
    </AbsoluteFill>
  );
};
