import { Easing, interpolate } from 'remotion';

// بطاقات اللقطات. الأفكار من video-shotcraft (Apache-2.0)، والتنفيذ مكتوب من جديد لمقاطع الفيديو الطولية
export type Card = {
  card: CardName;
  at: number; // ثانية البداية داخل المقطع
  seconds?: number;
  x?: number; // مكان الهدف من 0 إلى 1
  y?: number;
  amount?: number;
  text?: string;
  src?: string; // before-after فقط
};

// seconds و amount الافتراضية لكل بطاقة
export const CARDS = {
  'crash-zoom': { seconds: 1.2, amount: 1.6 },
  'slow-push': { seconds: 3, amount: 1.12 },
  'pull-back': { seconds: 1.5, amount: 1.35 },
  'impact-shake': { seconds: 0.5, amount: 1 },
  'beat-pump': { seconds: 0.3, amount: 1.06 },
  'white-flash': { seconds: 0.3, amount: 1 },
  'speed-ramp': { seconds: 1, amount: 0.3 },
  'freeze-mark': { seconds: 1.6, amount: 1 },
  'reticle-lock': { seconds: 1.5, amount: 1 },
  'cinema-bars': { seconds: 2, amount: 1 },
  'spotlight': { seconds: 2, amount: 1 },
  'before-after': { seconds: 2, amount: 1 },
} as const;
export type CardName = keyof typeof CARDS;

export const settings = (c: Card) => ({ x: 0.5, y: 0.5, ...CARDS[c.card], ...c });
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export type Camera = { zoom: number; x: number; y: number; blur: number };

// x و y هي النقطة اللي تصير في وسط الشاشة، ومحدودة عشان ما تطلع حواف سوداء أبداً
export const cameraAt = (cards: Card[], frame: number, fps: number): Camera => {
  let zoom = 1, x = 0.5, y = 0.5, blur = 0;
  for (const raw of cards) {
    const c = settings(raw);
    const f = frame - c.at * fps, length = c.seconds * fps;
    if (f < 0 || f >= length) continue;
    let z = 1, follow = 0;
    if (c.card === 'crash-zoom') {
      // 6 فريمات هجوم، ارتداد، ثبات، ورجوع
      const hit = 6, back = Math.max(hit + 8, length - 8);
      z = f < hit
        ? Math.exp(Math.log(c.amount) * Easing.in(Easing.cubic)(f / hit))
        : 1 + (c.amount - 1) * (1 + 0.1 * Math.exp(-(f - hit) / 2.5) * Math.cos((Math.PI * (f - hit)) / 5));
      if (f > back) z = interpolate(f, [back, length], [z, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
      follow = Math.min(1, (z - 1) / (c.amount - 1 || 1));
      blur += f > 2 && f <= hit ? (f - 2) * 1.2 : 0;
    } else if (c.card === 'slow-push') {
      z = 1 + (c.amount - 1) * Easing.inOut(Easing.sin)(f / length);
      follow = f / length;
    } else if (c.card === 'pull-back') {
      z = 1 + (c.amount - 1) * (1 - Easing.out(Easing.cubic)(f / length));
      follow = 1 - f / length;
    } else if (c.card === 'impact-shake') {
      const decay = Math.exp(-f / 3.2) * c.amount;
      z = 1 + 0.05 * decay;
      x += 0.02 * decay * Math.sin(f * 2.4 + 1);
      y += 0.014 * decay * Math.cos(f * 3.1);
    } else if (c.card === 'beat-pump') {
      z = 1 + (c.amount - 1) * Math.exp(-f / 2.8);
    }
    zoom *= z;
    x += (c.x - 0.5) * follow;
    y += (c.y - 0.5) * follow;
  }
  const edge = 0.5 / zoom;
  return { zoom, blur, x: Math.min(1 - edge, Math.max(edge, x)), y: Math.min(1 - edge, Math.max(edge, y)) };
};

const retimes = (cards: Card[]) => cards.filter((c) => c.card === 'speed-ramp' || c.card === 'freeze-mark');
export const isRetimed = (cards: Card[]) => retimes(cards).length > 0;

const rateAt = (cards: Card[], frame: number, fps: number) => {
  let rate = 1;
  for (const raw of retimes(cards)) {
    const c = settings(raw);
    const p = (frame - c.at * fps) / (c.seconds * fps);
    if (p < 0 || p >= 1) continue;
    rate = c.card === 'freeze-mark' ? 0
      : interpolate(p, [0, 0.2, 0.3, 0.75, 1], [1, 2.2, c.amount, c.amount, 1], { easing: Easing.inOut(Easing.quad) });
  }
  return rate;
};

// كم فريم من المقطع الأصلي مر لحد الآن
export const sourceFrame = (cards: Card[], frame: number, fps: number) => {
  let total = 0;
  for (let i = 0; i < frame; i++) total += rateAt(cards, i, fps);
  return total;
};
