import { AbsoluteFill, Sequence } from 'remotion';
import { useT } from '../agent/kit';
import { looksA } from './looksA';
import { looksB } from './looksB';

// نفس الجملة بكل أسلوب. أضف أسلوب جديد = مكون + سطر في القائمة
export const LOOKS = [...looksA, ...looksB];
export const LOOK_FRAMES = 60;
export const LookFrame = ({ id }: { id: string }) => { const t = useT(), L = LOOKS.find((l) => l.id === id)!; return <AbsoluteFill style={{ overflow: 'hidden' }}><L.C t={t} /></AbsoluteFill>; };
export const Looks = () => <AbsoluteFill>{LOOKS.map((l, i) => <Sequence key={l.id} from={i * LOOK_FRAMES} durationInFrames={LOOK_FRAMES}><LookFrame id={l.id} /></Sequence>)}</AbsoluteFill>;
