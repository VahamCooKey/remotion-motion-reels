import React from 'react';
import {Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {clamp, tokens as T} from './core';

// [hit frame, sound name, volume]. The cue starts `peak` frames early so the file's loudest frame lands on the hit.
export type Cue = [number, string, number];
export type CueSpec = {peak?: number; trim?: number; long?: boolean};

// Peak-aligned sound effects. `src` maps a name to a file (project public/audio, or 'lib/sfx/<name>.wav' from the hub library).
export const Cues: React.FC<{cues: Cue[]; spec: Record<string, CueSpec>; src?: (name: string) => string}> = ({cues, spec, src = n => `audio/${n}.wav`}) => <>
  {cues.map(([at, a, g], i) => {
    const s = spec[a] ?? {}, trim = s.trim ?? 0, from = at - (s.peak ?? 2) + trim;
    return <Sequence key={i} name={`SFX ${a}`} from={Math.max(0, from)} durationInFrames={s.long ? 130 : 30}>
      <Audio src={staticFile(src(a))} volume={g} trimBefore={trim + Math.max(0, -from)}/>
    </Sequence>;
  })}
</>;

// Camera-refocus transition: the stage softens and lifts into each cut, then snaps sharp on the lens-focus click.
export const useFocusPull = (cuts: number[]) => {
  const f = useCurrentFrame();
  const {inFrames, outFrames, blur, brightness, scale} = T.motion.focusPull;
  const k = Math.max(0, ...cuts.map(c => interpolate(f, [c - inFrames, c, c + outFrames], [0, 1, 0], clamp)));
  return {filter: k > 0.01 ? `blur(${k * blur}px) brightness(${1 + k * brightness})` : undefined, transform: `scale(${1 + k * scale})`};
};

// Every cut gets the lens refocus; chapter changes also get the shutter.
export const cameraCues = (cuts: number[], chapters: number[]): Cue[] => [
  ...cuts.map(c => [c, 'lens-focus', T.sound.cue['lens-focus'].level] as Cue),
  ...chapters.map(c => [c, 'shutter', T.sound.cue.shutter.level] as Cue),
];
