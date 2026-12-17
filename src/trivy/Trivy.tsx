import { AbsoluteFill } from 'remotion';
import { Captions } from '../lib/Captions';
import { OptionalAudio } from '../lib/media';
import { SafeZone } from '../lib/SafeZone';
import { BG, MINT, useT } from '../agent/kit';
import { Actions, Alerts, Clean, Detail, Fix, Intro, Reveal, Scans, Version, Versions } from './scenes';
import words from './words.json';

export const TRIVY_SECONDS = 32.6;
const SCENES = [[0, Intro], [3.62, Clean], [5.02, Version], [8.15, Reveal], [12.34, Scans], [15.78, Actions], [18.2, Versions], [20.4, Alerts], [25.05, Detail], [27.5, Fix]] as const;

export const Trivy = () => {
  const t = useT();
  const Scene = SCENES[SCENES.findLastIndex(([at]) => t >= at - 0.001)][1];
  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <Scene />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 85% 75% at 50% 45%, transparent 55%, rgba(0,0,0,.6))' }} />
      <AbsoluteFill style={{ background: 'linear-gradient(transparent 62%, rgba(0,0,0,.55) 74%, rgba(0,0,0,.2))' }} />
      <Captions words={words} accent={MINT} />
      <OptionalAudio name="trivy/mix.wav" />
      <SafeZone />
    </AbsoluteFill>
  );
};
