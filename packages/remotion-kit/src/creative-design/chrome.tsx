import React from 'react';
import {tokens as T} from './core';

// Software UI primitives for "inside the app" scenes: panels, list rows, a tool strip, a scrolling ruler, a status bar.
// Keep them dim (layout.chromeOpacity) and at the frame edges so the hero stays the subject.
export const ui = T.color.ui;
const {line, ink, hot} = ui;

export const Panel: React.FC<{x: number; y: number; w: number; h: number; title: string; children?: React.ReactNode}> = ({x, y, w, h, title, children}) =>
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 18, background: '#0c0705d9', border: `1.5px solid ${line}`, overflow: 'hidden'}}>
    <div style={{height: 44, borderBottom: `1.5px solid ${line}`, display: 'flex', alignItems: 'center', gap: 8, padding: '0 16px', fontSize: 20, fontWeight: 600, color: ink, letterSpacing: '0.04em'}}>
      <span style={{width: 8, height: 8, borderRadius: 4, background: hot}}/>{title}
    </div>
    <div style={{position: 'relative', padding: 14}}>{children}</div>
  </div>;

export const Row: React.FC<{label: string; active?: boolean; thumb?: string; value?: string}> = ({label, active, thumb, value}) =>
  <div style={{display: 'flex', alignItems: 'center', gap: 12, height: 52, padding: '0 10px', borderRadius: 10, marginBottom: 6,
    background: active ? '#ff5b1f2e' : 'transparent', border: active ? `1.5px solid ${hot}66` : '1.5px solid transparent', fontSize: 20, color: active ? '#ffd2b0d0' : ink}}>
    {thumb !== undefined && <span style={{width: 34, height: 34, borderRadius: 6, border: `1.5px solid ${line}`, background: thumb}}/>}
    <span style={{flex: 1, whiteSpace: 'nowrap'}}>{label}</span>
    {value && <span style={{fontVariantNumeric: 'tabular-nums', color: '#ff9a5ccc'}}>{value}</span>}
  </div>;

// Vertical tool strip down the left edge; the selected tool is lit.
export const GLYPHS = ['M6 4l0 22 6-6 5 10 4-2-5-10 8 0z', 'M4 4h22v22H4z', 'M15 4c9 0 13 4 11 9s-11 6-16 4-8-6-4-10 9-3 9-3', 'M8 26L24 6l4 4L12 28l-6 1z',
  'M15 3L24 21 15 28 6 21zM15 3v13', 'M5 6h20M15 6v20M10 26h10', 'M5 25L25 5M5 5h8M25 25h-8', 'M15 5a10 10 0 1 0 .1 0'];
export const Tools: React.FC<{sel: number; y?: number}> = ({sel, y = 640}) =>
  <div style={{position: 'absolute', left: 18, top: y, width: 66, padding: '12px 0', borderRadius: 18, background: '#0c0705d9', border: `1.5px solid ${line}`,
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
    {GLYPHS.map((d, i) => <div key={i} style={{width: 48, height: 48, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', background: i === sel ? '#ff5b1f40' : 'transparent'}}>
      <svg width="30" height="30" viewBox="0 0 30 30"><path d={d} fill="none" stroke={i === sel ? '#ffb27a' : ink} strokeWidth="2" strokeLinejoin="round"/></svg>
    </div>)}
  </div>;

// Ruler along the top of the canvas; ticks scroll slowly.
export const Ruler: React.FC<{y: number; f: number}> = ({y, f}) =>
  <svg width="1080" height="34" style={{position: 'absolute', left: 0, top: y}}>
    <rect width="1080" height="34" fill="#0c0705d9"/><line x1="0" x2="1080" y1="33" y2="33" stroke={line} strokeWidth="1.5"/>
    {Array.from({length: 60}, (_, i) => {const x = i * 20 - ((f * 0.4) % 20); return <line key={i} x1={x} x2={x} y1={i % 5 ? 22 : 10} y2="33" stroke={ink} strokeWidth="1.2"/>;})}
    {Array.from({length: 12}, (_, i) => {const x = i * 100 - ((f * 0.4) % 100); return <text key={i} x={x + 4} y="18" fill={ink} fontSize="13">{(i + Math.floor(f * 0.004)) * 100}</text>;})}
  </svg>;

export const Status: React.FC<{text: string}> = ({text}) =>
  <div style={{position: 'absolute', left: 100, right: 40, top: 1640, height: 40, display: 'flex', alignItems: 'center', gap: 22, fontSize: 19, color: ink, letterSpacing: '0.03em', fontVariantNumeric: 'tabular-nums'}}>
    <span style={{width: 10, height: 10, borderRadius: 5, background: hot}}/>{text}
  </div>;

