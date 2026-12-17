import { useRef } from 'react';
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { GlTransition, type FrameStore } from './lib/GlTransition';
import { CARDS, cameraAt, isRetimed, sourceFrame, type Card } from './lib/cards';
import { CardOverlays } from './lib/CardOverlays';
import { Captions, type Word } from './lib/Captions';
import { KineticText, TEXT_STYLES, type TextPosition, type TextStyle } from './lib/KineticText';
import { SafeZone } from './lib/SafeZone';

export type Clip = {
  src: string; // داخل مجلد public
  seconds: number;
  startFrom?: number; // ثانية البداية داخل المقطع الأصلي
  volume?: number;
  text?: string;
  textStyle?: TextStyle;
  textPosition?: TextPosition;
  cards?: Card[];
  transition?: string; // اسم من gl-transitions، وبدونه قطع مباشر
  transitionSeconds?: number;
};
export type Sfx = { src: string; at: number; volume?: number }; // at بالثواني من بداية الفيديو
export type MontageProps = { clips: Clip[]; music: string | null; musicVolume: number; sfx?: Sfx[]; captions?: Word[] };

// كل انتقال يتداخل فيه المقطعان، فيقصر الفيديو بمدة الانتقال
export const schedule = (clips: Clip[], fps: number) => {
  let cursor = 0;
  for (const clip of clips) {
    if (clip.textStyle && !TEXT_STYLES.includes(clip.textStyle)) throw new Error(`Unknown textStyle "${clip.textStyle}". Available: ${TEXT_STYLES.join(', ')}`);
    for (const c of clip.cards ?? []) {
      if (!(c.card in CARDS)) throw new Error(`Unknown card "${c.card}". Available: ${Object.keys(CARDS).join(', ')}`);
      if (!(c.at >= 0) || c.at + (c.seconds ?? CARDS[c.card].seconds) > clip.seconds + 0.001) throw new Error(`${clip.src}: card "${c.card}" does not fit inside the clip`);
      if (c.card === 'before-after' && !c.src) throw new Error(`${clip.src}: before-after needs "src"`);
    }
  }
  const items = clips.map((clip, i) => {
    const duration = Math.max(1, Math.round(clip.seconds * fps));
    const overlap = i > 0 && clip.transition ? Math.max(2, Math.round((clip.transitionSeconds ?? 0.5) * fps)) : 0;
    const from = cursor - overlap;
    cursor = from + duration;
    return { clip, from, duration, overlap };
  });
  items.forEach(({ clip, duration, overlap }, i) => {
    if (overlap + (items[i + 1]?.overlap ?? 0) > duration) throw new Error(`${clip.src}: transitions are longer than the clip`);
  });
  return { items, total: Math.max(1, cursor) };
};

const ClipVideo = ({ clip, from, fadeIn, fadeOut, duration, store, index }: {
  clip: Clip; from: number; fadeIn: number; fadeOut: number; duration: number; store: FrameStore; index: number;
}) => {
  const { fps, width, height } = useVideoConfig();
  const frame = useCurrentFrame();
  const cards = clip.cards ?? [];
  const camera = cameraAt(cards, frame, fps);
  const onVideoFrame = (image: CanvasImageSource) => store.push(index, { frame: from + frame, image, camera });
  const volume = (f: number) => {
    const a = fadeIn ? interpolate(f, [0, fadeIn], [0, 1], { extrapolateRight: 'clamp' }) : 1;
    const b = fadeOut ? interpolate(f, [duration - fadeOut, duration], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 1;
    return a * b * (clip.volume ?? 1);
  };
  const start = (clip.startFrom ?? 0) * fps;
  const video = { src: staticFile(clip.src), onVideoFrame, style: { width: '100%', height: '100%', objectFit: 'cover' } } as const;
  const { zoom, x, y, blur } = camera;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{
        transformOrigin: '0 0', filter: blur ? `blur(${blur}px)` : undefined,
        transform: `matrix(${zoom}, 0, 0, ${zoom}, ${width / 2 - x * width * zoom}, ${height / 2 - y * height * zoom})`,
      }}>
        {isRetimed(cards) ? (
          // تغيير السرعة يكتم صوت المقطع، لأن الصوت ما يتمدد معه
          <Sequence from={frame} durationInFrames={1}>
            <OffthreadVideo {...video} muted trimBefore={Math.round(start + sourceFrame(cards, frame, fps))} />
          </Sequence>
        ) : <OffthreadVideo {...video} volume={volume} trimBefore={Math.round(start)} />}
      </AbsoluteFill>
      <CardOverlays cards={cards} />
    </AbsoluteFill>
  );
};

const createStore = (): FrameStore => {
  const shots = new Map<number, Parameters<FrameStore['push']>[1]>();
  const listeners = new Set<() => void>();
  return {
    push: (i, shot) => { shots.set(i, shot); listeners.forEach((l) => l()); },
    get: (i) => shots.get(i),
    subscribe: (l) => { listeners.add(l); return () => { listeners.delete(l); }; },
  };
};

export const Montage = ({ clips, music, musicVolume, sfx = [], captions = [] }: MontageProps) => {
  const { fps } = useVideoConfig();
  const { items } = schedule(clips, fps);
  const store = (useRef<FrameStore | null>(null).current ??= createStore());

  return (
    <AbsoluteFill style={{ backgroundColor: 'black' }}>
      {items.map(({ clip, from, duration, overlap }, i) => (
        <Sequence key={i} from={from} durationInFrames={duration} premountFor={fps}>
          <ClipVideo clip={clip} from={from} duration={duration} fadeIn={overlap} fadeOut={items[i + 1]?.overlap ?? 0} store={store} index={i} />
        </Sequence>
      ))}
      {items.map(({ clip, from, overlap }, i) => overlap > 0 && (
        <Sequence key={i} from={from} durationInFrames={overlap}>
          <GlTransition name={clip.transition!} store={store} a={i - 1} b={i} start={from} duration={overlap} />
        </Sequence>
      ))}
      {items.map(({ clip, from, duration, overlap }, i) => {
        const length = duration - overlap - (items[i + 1]?.overlap ?? 0);
        return clip.text && length > 0 ? (
          <Sequence key={i} from={from + overlap} durationInFrames={length}><KineticText text={clip.text} style={clip.textStyle} position={clip.textPosition} /></Sequence>
        ) : null;
      })}
      {music ? <Audio src={staticFile(music)} volume={musicVolume} loop /> : null}
      {sfx.map((s, i) => (
        <Sequence key={i} from={Math.round(s.at * fps)}><Audio src={staticFile(s.src)} volume={s.volume ?? 0.6} /></Sequence>
      ))}
      {captions.length > 0 ? <Captions words={captions} /> : null}
      <SafeZone />
    </AbsoluteFill>
  );
};
