import React from 'react';
import { Audio, Sequence, interpolate, staticFile } from 'remotion';
import { LEAD, SCENES, TOTAL_DURATION_FRAMES, at, end, toFrames } from './data/timing';
import { HIT_SECONDS } from './scenes/Scene1Hook';
import { AGENTS_PRESS } from './scenes/Scene3Agents';
import { BUSINESS_HIT } from './scenes/Scene4Tasks';
import { FOLLOW_CLICK } from './scenes/Scene6CTA';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

// Frame (within each file) where the effect peaks, so a cue's `at` lands on the transient.
const SFX = {
  whoosh: { peak: 2 },
  impact: { peak: 5 },
  click: { peak: 2, trim: 2, length: 4 }, // file holds several clicks — play only the first
  glitch: { peak: 7 },
  riser: { peak: 31 },
  shimmer: { peak: 12 },
};
type Cue = { sfx: keyof typeof SFX; at: number; volume: number };

const HIT = toFrames(HIT_SECONDS);
const VO_END = toFrames(end(53));

const CUES: Cue[] = [
  { sfx: 'riser', at: HIT, volume: 0.35 }, // builds under the climb to "exploded."
  { sfx: 'impact', at: HIT, volume: 0.32 },
  { sfx: 'whoosh', at: SCENES[1].from + 4, volume: 0.45 }, // staggered lift-out
  { sfx: 'whoosh', at: toFrames(at(13)) - 8, volume: 0.25 }, // Codes card rises
  { sfx: 'impact', at: SCENES[2].from, volume: 0.22 }, // hard cut on "Forget"
  { sfx: 'click', at: AGENTS_PRESS, volume: 0.9 },
  { sfx: 'whoosh', at: SCENES[3].from + 6, volume: 0.4 }, // circle reveal
  { sfx: 'impact', at: BUSINESS_HIT, volume: 0.22 },
  { sfx: 'glitch', at: SCENES[4].from + SCENES[4].into / 2, volume: 0.55 },
  { sfx: 'whoosh', at: toFrames(at(36)), volume: 0.3 }, // "Video." knocks "Voice." out
  { sfx: 'whoosh', at: toFrames(at(37)), volume: 0.3 },
  { sfx: 'impact', at: toFrames(at(37)) + 2, volume: 0.2 }, // "Real." lands
  { sfx: 'shimmer', at: SCENES[5].from + SCENES[5].into / 2, volume: 0.6 }, // light sweep
  { sfx: 'impact', at: toFrames(at(49)), volume: 0.22 }, // "here."
  { sfx: 'click', at: FOLLOW_CLICK, volume: 0.9 },
];

// Music sits under the VO, lifts in the lead-in and after the last word, and fades out at the end.
const musicVolume = (f: number) =>
  interpolate(
    f,
    [0, 6, LEAD - 2, LEAD + 6, VO_END, VO_END + 10, TOTAL_DURATION_FRAMES - 24, TOTAL_DURATION_FRAMES],
    [0, 0.42, 0.42, 0.16, 0.16, 0.38, 0.38, 0],
    clamp
  );

export const SoundDesign: React.FC = () => (
  <>
    <Audio src={staticFile('music.mp3')} volume={musicVolume} />
    {CUES.map(({ sfx, at: cueAt, volume }, i) => {
      const s: { peak: number; trim?: number; length?: number } = SFX[sfx];
      const trim = s.trim ?? 0;
      const from = Math.round(cueAt - (s.peak - trim));
      return (
        <Sequence key={i} from={Math.max(0, from)} durationInFrames={s.length} layout="none" name={`sfx:${sfx}`}>
          <Audio src={staticFile(`sfx/${sfx}.mp3`)} volume={volume} trimBefore={trim + Math.max(0, -from)} />
        </Sequence>
      );
    })}
  </>
);
