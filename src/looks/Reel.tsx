import { AbsoluteFill, Audio, Sequence, staticFile } from 'remotion';
import { useT } from '../agent/kit';
import { Cuts } from '../lib/Cuts';
import sfx from '../../public/sfx/sfx.json';
import cuts from './cuts.json';
import { LOOKS } from './Looks';

// كل الأساليب مع 11 انتقالية مختلفة. مثال حي على <Cuts>
export const REEL_SECONDS = 19.2;
const SOUND = ['', 'impact', 'shutter', 'shimmer', 'sub-drop', 'whoosh-long', 'glitch', 'whoosh-long', 'pop', 'shutter', 'shimmer', 'whoosh-fast'];
const hitAt = (name: string) => (sfx as Record<string, { hit: number }>)[name].hit;
// Sequence يخلي وقت كل مشهد يبدأ من صفر. بدونه أي فيديو داخل المشهد يحسب من بداية الريل ويوقف على آخر فريم
const Local = ({ C }: { C: (typeof LOOKS)[number]['C'] }) => <C t={useT()} />;
const scenes = LOOKS.map((l, i) => () => <Sequence from={i ? Math.round((cuts[i].at - (cuts[i].d ?? 0.6) * 0.7) * 30) : 0} style={{ overflow: 'hidden' }}><Local C={l.C} /></Sequence>);
export const LooksReel = ({ plate }: { plate?: number }) => (
  <AbsoluteFill>
    <Cuts cuts={cuts} scenes={scenes} slug="looks" plate={plate} />
    {plate === undefined ? cuts.map((c, i) => SOUND[i] ? <Sequence key={i} from={Math.max(0, Math.round((c.at - hitAt(SOUND[i])) * 30))}><Audio src={staticFile(`sfx/${SOUND[i]}.wav`)} volume={0.6} /></Sequence> : null) : null}
  </AbsoluteFill>
);
