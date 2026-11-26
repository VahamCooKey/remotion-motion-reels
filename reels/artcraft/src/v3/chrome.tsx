import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Panel, Row, Ruler, Status, Tools, ramp, tokens as T} from '@studio/remotion-kit/creative-design';

const {ink, hot} = T.color.ui;

// Background software UI for the four app scenes. Dim, edge-anchored, always drifting a little,
// so each app frame reads as "inside the tool" without competing with the hero.
const PhotoUI: React.FC<{f: number}> = ({f}) => {
  const mask = ramp(f, 370, 382);
  return <>
    <Tools sel={f > 336 && f < 372 ? 2 : 0}/>
    <Panel x={830} y={1080} w={280} h={330} title="LAYERS">
      <Row label="Glow" thumb="#ff5b1f55"/>
      <Row label="Portrait" thumb="#3a2a22" active/>
      {mask > 0 && <Row label="Mask" thumb="#e8e0d8" active={mask >= 1}/>}
      <Row label="Background" thumb="#1a1210"/>
    </Panel>
  </>;
};

const SWATCH = ['#ffe0c2', '#ffb27a', '#ff8a3d', '#ff5b1f', '#d93d0b', '#8a2a08', '#fff4e8', '#3a2418', '#0d0a09'];
const VectorUI: React.FC<{f: number}> = ({f}) => {
  const sel = f > 457 ? 3 : f > 408 ? 4 : 0;
  return <>
    <Ruler y={590} f={f}/>
    <Tools sel={sel}/>
    <Panel x={830} y={650} w={280} h={230} title="SWATCHES">
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, 56px)', gap: 12}}>
        {SWATCH.map((c, i) => <div key={c} style={{width: 56, height: 46, borderRadius: 8, background: c, opacity: 0.55, outline: f > 457 && i === 3 ? `3px solid #ffd2b0` : 'none', outlineOffset: 2}}/>)}
      </div>
    </Panel>
    <Panel x={830} y={1180} w={280} h={240} title="TRANSFORM">
      <Row label="X" value={`${540 + Math.round(Math.sin(f / 20) * 3)} px`}/>
      <Row label="Y" value={`${760 + Math.round(Math.cos(f / 24) * 3)} px`}/>
      <Row label="Anchors" value={String(Math.min(4, [419, 425, 431, 437].filter(t => f >= t).length))}/>
    </Panel>
    <Status text="flame.svg   Artboard 1   1080 × 1920   Outline"/>
  </>;
};

const EffectUI: React.FC<{f: number}> = ({f}) => <>
  <Tools sel={f > 524 ? 6 : 0}/>
  <Panel x={830} y={620} w={280} h={300} title="PROPERTIES">
    <Row label="Position" value={String(Math.round(210 + 660 * (0.5 + 0.5 * Math.sin(f / 7))))}/>
    <Row label="Scale" value="100%"/>
    <Row label="Rotation" value={`${Math.round((f * 4) % 360)}°`}/>
    <Row label="Opacity" value="100%"/>
  </Panel>
  <Panel x={-30} y={1530} w={1140} h={100} title="COMP 1   ·   0;00;02;14">
    <svg width="1100" height="40">{Array.from({length: 23}, (_, i) => <line key={i} x1={100 + i * 42} x2={100 + i * 42} y1={i % 5 ? 18 : 6} y2="30" stroke={ink} strokeWidth="1.2"/>)}
      <line x1={100 + ((f * 6) % 920)} x2={100 + ((f * 6) % 920)} y1="0" y2="40" stroke={hot} strokeWidth="3"/></svg>
  </Panel>
</>;

const FilmUI: React.FC<{f: number}> = ({f}) => <>
  <Panel x={-30} y={600} w={250} h={420} title="BIN">
    {['A001', 'A002', 'B014', 'VO'].map((n, i) => <Row key={n} label={n} thumb={['#ff5b1f44', '#ffad6b44', '#e8501a44', '#3a2418'][i]} active={i === Math.floor(f / 30) % 4}/>)}
  </Panel>
  <Panel x={900} y={600} w={200} h={560} title="dB">
    <svg width="160" height="490">{[0, 1].map(c => {const h = 200 + 220 * Math.abs(Math.sin(f / 3.3 + c * 1.4) * Math.cos(f / 7.1));
      return <g key={c}><rect x={30 + c * 60} y="10" width="36" height="460" rx="6" fill="#ffffff08"/><rect x={30 + c * 60} y={470 - h} width="36" height={h} rx="6" fill="#ff7a2e66"/></g>;})}</svg>
  </Panel>
  <Status text="Sequence 01   23.976   1080 × 1920   Proxy on"/>
</>;

export const AppChrome: React.FC<{i: number}> = ({i}) => {
  const f = useCurrentFrame();
  const UI = [PhotoUI, VectorUI, EffectUI, FilmUI][i];
  return <AbsoluteFill style={{opacity: i === 0 ? 0.45 : 0.62, transform: `translateY(${Math.sin(f / 60 + i) * 6}px)`, pointerEvents: 'none'}}><UI f={f}/></AbsoluteFill>;
};
