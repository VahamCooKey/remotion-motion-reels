import React from 'react';
import { Audio, Composition, Folder, Sequence, staticFile } from 'remotion';
import { AIAdvancements, Stage } from './AIAdvancements';
import { FPS, LEAD, SCENES, TOTAL_DURATION_FRAMES } from './data/timing';
import { Scene1Hook } from './scenes/Scene1Hook';
import { Scene2Capabilities } from './scenes/Scene2Capabilities';
import { Scene3Agents } from './scenes/Scene3Agents';
import { Scene4Tasks } from './scenes/Scene4Tasks';
import { Scene5Realism } from './scenes/Scene5Realism';
import { Scene6CTA } from './scenes/Scene6CTA';
import { WITH_AUDIO } from './audio';

const SCENE_COMPONENTS = [
  { id: 'Hook', C: Scene1Hook },
  { id: 'Capabilities', C: Scene2Capabilities },
  { id: 'Agents', C: Scene3Agents },
  { id: 'Tasks', C: Scene4Tasks },
  { id: 'Realism', C: Scene5Realism },
  { id: 'CTA', C: Scene6CTA },
];

// Standalone scene preview with the VO trimmed to the scene's position.
const standalone = (C: React.FC<{ from: number }>) => {
  const Wrapped: React.FC<{ from: number }> = ({ from }) => (
    <Stage from={from}>
      {WITH_AUDIO && (
        <Sequence from={Math.max(0, LEAD - from)} layout="none">
          <Audio src={staticFile('VO.mp3')} trimBefore={Math.max(0, from - LEAD)} />
        </Sequence>
      )}
      <C from={from} />
    </Stage>
  );
  return Wrapped;
};

export const RemotionRoot: React.FC = () => (
  <>
    <Folder name="Scenes">
      {SCENE_COMPONENTS.map(({ id, C }, i) => (
        <Composition
          key={id}
          id={id}
          component={standalone(C)}
          defaultProps={{ from: SCENES[i].from }}
          durationInFrames={SCENES[i].duration}
          fps={FPS}
          width={1080}
          height={1440}
        />
      ))}
    </Folder>
    <Composition
      id="AIAdvancements"
      component={AIAdvancements}
      durationInFrames={TOTAL_DURATION_FRAMES}
      fps={FPS}
      width={1080}
      height={1440}
    />
  </>
);
