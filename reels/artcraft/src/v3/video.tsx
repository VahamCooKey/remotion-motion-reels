import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate} from 'remotion';
import {Cue, CueSpec, Cues, Watermark as Mark, sans, DepthIcons, Field, Float, Grain, Halo, HaloKey, LensDefs, Vignette, base, cameraCues, clamp, ramp, useFocusPull, useShake} from '@studio/remotion-kit/creative-design';
import {WITH_AUDIO} from '../audio';
import {Cta, Scenes} from './scenes';

export const DURATION = 1387;

const HALO: HaloKey[] = [
  [0, 540, 1150, 380, 0, 0.6], [25, 540, 1150, 400, 0, 1], [116, 540, 1150, 420, 0, 1], [134, 540, 640, 470, 0, 1.25], [170, 540, 640, 470, 0, 1.1],
  [204, 540, 1120, 380, 0, 1.1], [296, 540, 1120, 380, 0, 1.1], [318, 600, 1090, 400, 1, 1], [370, 600, 1090, 400, 1, 1], [384, 600, 1090, 400, 0.25, 0.8],
  [399, 540, 1150, 360, 0.12, 1], [466, 540, 1150, 360, 0.12, 1], [478, 540, 880, 280, 0, 1.1], [545, 540, 880, 280, 0, 1.1], [557, 540, 880, 400, 0, 1.2],
  [640, 540, 880, 400, 0, 1.2], [656, 640, 980, 420, 0, 1], [785, 640, 980, 420, 0, 1], [800, 540, 1000, 380, 0, 1.1], [866, 540, 1000, 380, 0, 1.4], [884, 540, 1000, 380, 0, 1.3],
  [900, 320, 1000, 360, 0, 0.8], [1000, 320, 1000, 360, 0, 0.8], [1016, 540, 860, 420, 0, 1], [1150, 540, 860, 420, 0, 1], [1166, 540, 780, 460, 0, 1.1],
  [1236, 540, 780, 460, 0, 1.15], [1252, 540, 1120, 400, 0, 1], [1298, 540, 1120, 400, 0, 1], [1314, 540, 720, 300, 0, 1.25], [DURATION, 540, 720, 300, 0, 1.25],
];
const FLASHES = [25, 50, 71, 99, 134, 232, 239, 246, 253, 284, 316, 457, 866, 1049, 1069, 1213, 1314];
const HITS = [134, 866, 1213];
const FLOATS: Float[] = [
  {name: 'photoshop', x: -90, y: 700, size: 240, blur: 14, from: 200, to: 300, rot: -14},
  {name: 'premiere', x: 890, y: 1560, size: 200, blur: 10, from: 200, to: 300, rot: 12},
  {name: 'illustrator', x: -80, y: 640, size: 220, blur: 12, from: 392, to: 471, rot: -12},
  {name: 'aftereffects', x: 880, y: 1560, size: 240, blur: 12, from: 471, to: 550, rot: 14},
  {name: 'premiere', x: -90, y: 520, size: 220, blur: 12, from: 550, to: 640, rot: -10},
  {name: 'vectorcraft', x: 900, y: 1500, size: 200, blur: 9, from: 888, to: 1000, rot: 12},
  {name: 'effectcraft', x: -60, y: 260, size: 180, blur: 12, from: 1004, to: 1236, rot: -14},
  {name: 'filmcraft', x: 900, y: 420, size: 160, blur: 8, from: 1004, to: 1236, rot: 10},
];

// Sound follows the shared library rules (assets/sfx/README.md): peak-aligned, sound only on real events, no whooshes.
// [hit frame, asset, gain]. Each cue starts so the file's loudest frame lands on the hit.
// scan and metallic peak at +46 in the files; here they start on their action as swells (peak 2 = start 2 frames early).
const SPEC: Record<string, CueSpec> = {'lens-focus': {peak: 24, trim: 18, long: true}, shutter: {peak: 9}, riser: {peak: 115, long: true}, click: {peak: 3}, thump: {peak: 2},
  'stamp-a': {peak: 1}, 'stamp-b': {peak: 1}, 'tick-1': {peak: 5}, success: {peak: 0, long: true}, scan: {peak: 2, long: true}, metallic: {peak: 2, long: true},
  'key-1': {peak: 2}, 'key-2': {peak: 0}, 'key-3': {peak: 1}};

// Camera language for transitions: the lens refocuses into every cut (lock click on the cut frame),
// and the shutter fires on the chapter changes.
const CUTS_ALL = [176, 316, 392, 471, 550, 644, 788, 888, 1004, 1146, 1240, 1306];
const SHUTTER = [176, 316, 644, 888, 1306];

const SFX: Cue[] = [
  ...cameraCues(CUTS_ALL, SHUTTER),
  [316, 'riser', 0.07],
  [25, 'thump', 0.3], [50, 'thump', 0.3], [71, 'thump', 0.3], [99, 'thump', 0.3], [104, 'metallic', 0.22], [134, 'stamp-b', 0.4],
  [146, 'click', 0.18], [160, 'click', 0.14],
  [232, 'click', 0.2], [239, 'click', 0.2], [246, 'click', 0.2], [253, 'click', 0.2],
  [338, 'scan', 0.22], [370, 'click', 0.22], [419, 'click', 0.2], [425, 'click', 0.2], [431, 'click', 0.2], [437, 'click', 0.2],
  [501, 'click', 0.2], [533, 'click', 0.18], [571, 'click', 0.25], [617, 'click', 0.18],
  [686, 'key-1', 0.3], [697, 'key-2', 0.3], [708, 'key-3', 0.3], [719, 'key-1', 0.3], [736, 'key-2', 0.3], [745, 'key-3', 0.3], [756, 'key-1', 0.35],
  [806, 'thump', 0.3], [866, 'stamp-a', 0.45], [938, 'click', 0.15], [945, 'click', 0.15], [952, 'click', 0.15], [959, 'click', 0.15],
  [1049, 'thump', 0.25], [1069, 'thump', 0.25], [1193, 'scan', 0.15], [1205, 'tick-1', 0.06], [1208, 'tick-1', 0.06], [1211, 'tick-1', 0.06],
  [1213, 'success', 0.25], [1314, 'click', 0.3], [1326, 'click', 0.22],
];

const Audio3: React.FC<{cta: Cta}> = ({cta}) => {
  const f = useCurrentFrame();
  const fade = interpolate(f, [0, 3, DURATION - 20, DURATION], [0, 0.3, 0.3, 0], clamp);
  const dip = interpolate(f, [845, 860, 880, 900], [1, 0.5, 0.5, 1], clamp);
  return <>
    <Sequence name="VOICE" from={3}><Audio src={staticFile('audio/vo.wav')}/></Sequence>
    <Sequence name="MUSIC"><Audio src={staticFile('audio/music.wav')} volume={fade * dip}/></Sequence>
    <Cues cues={SFX.filter(([at]) => cta === 'subscribe' || at !== 1326)} spec={SPEC}/>
  </>;
};

const Stage: React.FC<{cta: Cta}> = ({cta}) => {
  const shake = useShake(HITS);
  const pull = useFocusPull(CUTS_ALL);
  return <AbsoluteFill style={{background: base, fontFamily: sans, color: '#fff4e8', overflow: 'hidden'}}>
    <AbsoluteFill style={{transform: `${shake} ${pull.transform}`, filter: pull.filter}}>
      <Field/>
      <Halo keys={HALO} flashes={FLASHES}/>
      <DepthIcons items={FLOATS}/>
      <Scenes cta={cta}/>
    </AbsoluteFill>
    <Vignette/>
    <Grain/>
  </AbsoluteFill>;
};

const Watermark: React.FC<{cta: Cta}> = ({cta}) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{opacity: 1 - ramp(f, 1296, 1306), fontFamily: sans}}><Mark platform={cta === 'subscribe' ? 'youtube' : 'instagram'}/></AbsoluteFill>;
};

export const ArtCraftV3: React.FC<{lens?: number; cta?: Cta}> = ({lens = 34, cta = 'follow'}) => <AbsoluteFill style={{background: base}}>
  <LensDefs strength={lens}/>
  <AbsoluteFill style={{filter: lens ? 'url(#lens)' : undefined}}><Stage cta={cta}/></AbsoluteFill>
  <Watermark cta={cta}/>
  {WITH_AUDIO && <Audio3 cta={cta}/>}
</AbsoluteFill>;
