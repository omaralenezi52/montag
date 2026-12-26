import { Composition } from 'remotion';
import data from './montage.json';
import { Agent, AGENT_SECONDS } from './agent/Agent';
import { Trivy, TRIVY_SECONDS } from './trivy/Trivy';
import { Wire, WIRE_SECONDS } from './wire/Wire';
import { City } from './lab/City';
import { Fonts } from './looks/Fonts';
import { LOOK_FRAMES, LOOKS, Looks } from './looks/Looks';
import { LooksReel, REEL_SECONDS } from './looks/Reel';
import { PAGES, Transitions } from './looks/Transitions';
import { Height } from './lab/Height';
import { Poster } from './lab/Poster';
import { Smash } from './lab/Smash';
import { Montage, schedule, type MontageProps } from './Montage';

const FPS = 30;

export const Root = () => (
  <>
  <Composition
    id="Montage"
    component={Montage}
    width={1080}
    height={1920}
    fps={FPS}
    durationInFrames={1}
    defaultProps={data as MontageProps}
    calculateMetadata={({ props }) => ({ durationInFrames: schedule(props.clips, FPS).total })}
  />
  <Composition id="Agent" component={Agent} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(AGENT_SECONDS * FPS)} />
  <Composition id="Trivy" component={Trivy} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(TRIVY_SECONDS * FPS)} />
  <Composition id="Wire" component={Wire} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(WIRE_SECONDS * FPS)} />
  {Object.entries({ LabPoster: Poster, LabCity: City, LabSmash: Smash }).map(([id, c]) => <Composition key={id} id={id} component={c} width={1080} height={1920} fps={FPS} durationInFrames={132} />)}
  <Composition id="Looks" component={Looks} width={1080} height={1920} fps={FPS} durationInFrames={LOOKS.length * LOOK_FRAMES} />
  <Composition id="LooksReel" component={LooksReel} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(REEL_SECONDS * FPS)} />
  <Composition id="Transitions" component={Transitions} width={1870} height={3190} fps={FPS} durationInFrames={PAGES.length} />
  <Composition id="Fonts" component={Fonts} width={1900} height={2290} fps={FPS} durationInFrames={1} />
  <Composition id="LabHeight" component={Height} width={2048} height={2048} fps={FPS} durationInFrames={1} defaultProps={{ word: 'آمن' }} />
  </>
);
