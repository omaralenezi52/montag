import { AbsoluteFill } from 'remotion';
import { Captions } from '../lib/Captions';
import { OptionalAudio } from '../lib/media';
import { SafeZone } from '../lib/SafeZone';
import { BG, MINT, useT } from '../agent/kit';
import { Build, Context, Filter, Flood, Glitch, Guard, Hud, Intro, Nmap, Outro, Result, Tokens, Tshark } from './scenes';
import words from './words.json';

export const WIRE_SECONDS = 74.3;
const SCENES = [[0, Intro], [4.65, Flood], [8.85, Context], [11.5, Build], [18.4, Filter], [22.05, Nmap], [31.43, Tshark], [45.36, Tokens], [48.26, Guard], [60.08, Result], [69.2, Outro]] as const;
const CUTS = SCENES.slice(1).map(([at]) => at);

export const Wire = () => {
  const t = useT();
  const Scene = SCENES[SCENES.findLastIndex(([at]) => t >= at - 0.001)][1];
  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <Scene />
      <Hud />
      <Glitch cuts={CUTS} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 85% 75% at 50% 45%, transparent 55%, rgba(0,0,0,.6))' }} />
      <AbsoluteFill style={{ background: 'linear-gradient(transparent 62%, rgba(0,0,0,.55) 74%, rgba(0,0,0,.2))' }} />
      <Captions words={words} accent={MINT} />
      <OptionalAudio name="wire/mix.wav" />
      <SafeZone />
    </AbsoluteFill>
  );
};
