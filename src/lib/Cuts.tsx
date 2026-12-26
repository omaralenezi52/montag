import { useRef, type ComponentType } from 'react';
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { createStore, GlTransition, type FrameStore, type Params } from './GlTransition';
import { hasMedia } from './media';

export type Cut = { at: number; cut?: string; d?: number; params?: Params }; // at = لحظة القطع بالثواني، cut = اسم من library/transitions.md، d = مدته، params = إعداداتها (القائمة: node tools/transitions.mjs SlashSplit)
const CAM = { zoom: 1, x: 0.5, y: 0.5, blur: 0 };

// مشاهد مخصصة مع أي انتقالية من gl-transitions.
// الانتقالية تحتاج صورة المشهدين، فنرندرها أول: npm run cuts -- <Composition> <slug>
// بدونها يطلع قطع مباشر في نفس الثانية، فتقدر تعاين بسرعة.
// المشهد يشوف وقت الفيديو كامل. إذا داخله مقطع فيديو، حطه في Sequence يبدأ قبل الانتقالية (مثال: src/looks/Reel.tsx).
export const Cuts = ({ cuts, scenes, slug, plate }: { cuts: Cut[]; scenes: ComponentType[]; slug: string; plate?: number }) => {
  const frame = useCurrentFrame(), { fps } = useVideoConfig(), store = (useRef<FrameStore | null>(null).current ??= createStore());
  if (cuts.length !== scenes.length) throw new Error(`Cuts: ${scenes.length} scenes but ${cuts.length} rows in cuts.json`);
  const Scene = scenes[plate ?? cuts.findLastIndex((c) => frame >= Math.round(c.at * fps))];
  return (
    <AbsoluteFill>
      <Scene />
      {plate === undefined ? cuts.map((c, i) => {
        if (!c.cut || !hasMedia(`${slug}/cuts/${i}-a.mp4`)) return null;
        const { from, frames } = windowOf(c, fps);
        return (
          <Sequence key={i} from={from} durationInFrames={frames} premountFor={fps}>
            {(['a', 'b'] as const).map((side, j) => <Plate key={side} src={`${slug}/cuts/${i}-${side}.mp4`} index={i * 2 + j} from={from} store={store} />)}
            <GlTransition name={c.cut} params={c.params} store={store} a={i * 2} b={i * 2 + 1} start={from} duration={frames} />
          </Sequence>
        );
      }) : null}
    </AbsoluteFill>
  );
};
const Plate = ({ src, index, from, store }: { src: string; index: number; from: number; store: FrameStore }) => {
  const frame = useCurrentFrame();
  return <AbsoluteFill><OffthreadVideo muted src={staticFile(src)} onVideoFrame={(image) => store.push(index, { frame: from + frame, image, camera: CAM })} /></AbsoluteFill>;
};
// نفس الحساب في tools/cuts.mjs
const windowOf = (c: Cut, fps: number) => { const frames = Math.max(2, Math.round((c.d ?? 0.6) * fps)); return { frames, from: Math.round(c.at * fps) - Math.floor(frames / 2) }; };
