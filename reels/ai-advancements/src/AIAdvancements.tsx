import React from 'react';
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { TransitionSeries, linearTiming } from '@remotion/transitions';
import {
  Ambient,
  Background,
  BrandWatermark,
  EdgeBlur,
  Footer,
  NavRow,
  circleReveal,
  glitch,
  lightSweep,
  overlap,
} from '@studio/remotion-kit';
import { LEAD, SCENES, TOTAL_DURATION_FRAMES } from './data/timing';
import { BRAND } from './data/brand';
import { CTA_CENTER } from './scenes/Scene3Agents';
import { Scene1Hook } from './scenes/Scene1Hook';
import { Scene2Capabilities } from './scenes/Scene2Capabilities';
import { Scene3Agents } from './scenes/Scene3Agents';
import { Scene4Tasks } from './scenes/Scene4Tasks';
import { Scene5Realism } from './scenes/Scene5Realism';
import { Scene6CTA } from './scenes/Scene6CTA';
import { SoundDesign } from './SoundDesign';
import { WITH_AUDIO } from './audio';

// Ambient layer brightness follows the scene timeline, easing between scenes.
const ambientAt = (abs: number) =>
  interpolate(
    abs,
    SCENES.flatMap((s) => [s.from, s.from + 15]),
    SCENES.flatMap((s, i) => [SCENES[Math.max(0, i - 1)].ambient, s.ambient]),
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

// Fixed frame (background, watermark, ambient, edge blur, nav, footer) never cuts — only the content transitions.
// `from` = absolute frame this Stage starts at, so standalone scene previews match the full edit.
export const Stage: React.FC<{ children: React.ReactNode; from?: number }> = ({ children, from = 0 }) => {
  const abs = useCurrentFrame() + from;
  return (
    <AbsoluteFill>
      <Background />
      <Ambient intensity={ambientAt(abs)} />
      {children}
      <EdgeBlur top={0} />
      <BrandWatermark word={BRAND.watermark} fontSize={250} crop={0.1} drift={[60, -60]} span={TOTAL_DURATION_FRAMES} />
      {/* Top blur sits over the watermark so it frosts out toward the edge; the nav reads on top. */}
      <EdgeBlur top={190} bottom={0} strength={0.3} />
      <NavRow labels={BRAND.nav} />
      <Footer url={BRAND.url} handle={BRAND.instagram} instagram />
    </AbsoluteFill>
  );
};

const timing = (i: number) =>
  linearTiming({ durationInFrames: SCENES[i].into, easing: Easing.inOut(Easing.cubic) });

export const AIAdvancements: React.FC = () => (
  <Stage>
    {WITH_AUDIO && (
      <Sequence from={LEAD} layout="none">
        <Audio src={staticFile('VO.mp3')} />
      </Sequence>
    )}
    {WITH_AUDIO && <SoundDesign />}
    <TransitionSeries>
      <TransitionSeries.Sequence name="Hook" durationInFrames={SCENES[0].duration}>
        <Scene1Hook from={SCENES[0].from} />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={overlap()} timing={linearTiming({ durationInFrames: SCENES[1].into })} />
      <TransitionSeries.Sequence name="Capabilities" durationInFrames={SCENES[1].duration}>
        <Scene2Capabilities from={SCENES[1].from} />
      </TransitionSeries.Sequence>
      <TransitionSeries.Sequence name="Agents" durationInFrames={SCENES[2].duration}>
        <Scene3Agents from={SCENES[2].from} />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={circleReveal(CTA_CENTER)}
        timing={linearTiming({ durationInFrames: SCENES[3].into, easing: Easing.in(Easing.cubic) })}
      />
      <TransitionSeries.Sequence name="Tasks" durationInFrames={SCENES[3].duration}>
        <Scene4Tasks from={SCENES[3].from} />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={glitch()} timing={timing(4)} />
      <TransitionSeries.Sequence name="Realism" durationInFrames={SCENES[4].duration}>
        <Scene5Realism from={SCENES[4].from} />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={lightSweep()} timing={timing(5)} />
      <TransitionSeries.Sequence name="CTA" durationInFrames={SCENES[5].duration}>
        <Scene6CTA from={SCENES[5].from} />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  </Stage>
);
