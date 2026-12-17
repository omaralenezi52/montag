import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Captions } from '../lib/Captions';
import { OptionalAudio } from '../lib/media';
import { SafeZone } from '../lib/SafeZone';
import { BG, MINT, useT } from './kit';
import { Alerts, Birth, Opening, Tangle } from './scenesA';
import { Approve, Diff, Hub, Logs, PR } from './scenesB';
import words from './words.json';

export const AGENT_SECONDS = 45;
const SCENES = [[0, Opening], [4.3, Tangle], [10.28, Birth], [15.2, Alerts], [20.71, Hub], [24.99, Logs], [28.43, Diff], [33.75, PR], [39.93, Approve]] as const;
// كلمات مكتوبة أصلاً كبيرة على الشاشة
const ON_SCREEN = new Set(['ماتت', 'أنت']);
const captions = words.filter((w) => !ON_SCREEN.has(w.text));

export const Agent = () => {
  const t = useT();
  const frame = useCurrentFrame();
  const Scene = SCENES[SCENES.findLastIndex(([at]) => t >= at - 0.001)][1];
  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <Scene />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 85% 75% at 50% 45%, transparent 55%, rgba(0,0,0,.6))' }} />
      <AbsoluteFill style={{ background: 'linear-gradient(transparent 62%, rgba(0,0,0,.55) 74%, rgba(0,0,0,.2))' }} />
      <svg width="100%" height="100%" style={{ position: 'absolute', opacity: 0.07, mixBlendMode: 'overlay' }}>
        <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency={0.8} numOctaves={2} seed={frame % 24} /><feColorMatrix type="saturate" values="0" /></filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
      <Captions words={captions} accent={MINT} />
      <OptionalAudio name="agent/mix.wav" />
      <SafeZone />
    </AbsoluteFill>
  );
};
