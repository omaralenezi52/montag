import { Composition } from 'remotion';
import data from './montage.json';
import { Agent, AGENT_SECONDS } from './agent/Agent';
import { Trivy, TRIVY_SECONDS } from './trivy/Trivy';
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
  </>
);
