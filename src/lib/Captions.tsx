import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { ACCENT, fontFamily } from './theme';

export type Word = { text: string; start: number; end: number; first?: boolean }; // first: بداية جملة جديدة

// مجموعات من 4 كلمات كحد أقصى، وتنقطع عند السكوت أو نهاية الجملة
export const groupWords = (words: Word[]) => {
  const groups: Word[][] = [];
  for (const w of words) {
    const last = groups.at(-1);
    const prev = last?.at(-1);
    if (!last || !prev || w.first || last.length >= 4 || w.start - prev.end > 0.5 || /[.!?؟،]$/.test(prev.text)) groups.push([w]);
    else last.push(w);
  }
  return groups;
};

export const Captions = ({ words, accent = ACCENT }: { words: Word[]; accent?: string }) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const groups = groupWords(words);
  const i = groups.findLastIndex((g) => t >= g[0].start);
  const group = groups[i];
  if (!group || t > Math.min(group.at(-1)!.end + 0.35, groups[i + 1]?.[0].start ?? Infinity)) return null;
  const pop = interpolate(t - group[0].start, [0, 0.12], [0.88, 1], { extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ justifyContent: 'flex-end', alignItems: 'center', padding: '0 150px 430px 70px' }}>
      <div dir={group.some((w) => /[\u0600-\u06ff]/.test(w.text)) ? 'rtl' : 'ltr'} style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 20px', fontFamily, fontWeight: 900, fontSize: 78, lineHeight: 1.4, scale: pop }}>
        {group.map((w, k) => (
          <span key={k} style={{ color: t >= w.start && t < (group[k + 1]?.start ?? w.end + 0.35) ? accent : 'white', WebkitTextStroke: '12px rgba(0,0,0,.85)', paintOrder: 'stroke fill' }}><bdi>{w.text}</bdi></span>
        ))}
      </div>
    </AbsoluteFill>
  );
};
