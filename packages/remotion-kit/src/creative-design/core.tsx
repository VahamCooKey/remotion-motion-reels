import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';
import {loadFont} from '@remotion/google-fonts/Inter';
import T from '../../tokens/creative-design.tokens.json';

// Creative & Design core: timing helpers, type, scene shells, cursor and keycaps for 1080x1920 kinetic reels.
// Values come from tokens/creative-design.tokens.json; assets load from the hub library via public/lib.
export const tokens = T;
const bz = (e: number[]) => Easing.bezier(e[0], e[1], e[2], e[3]);
const SP = T.motion.spring;

// A word spoken at t seconds lands on frame wordFrame(t) when the VO starts `lead` frames in.
export const wordFrame = (t: number, lead = T.motion.voLead, fps = T.motion.fps) => Math.round(lead + t * fps);
export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const out = bz(T.motion.easing.out);
export const inOut = bz(T.motion.easing.inOut);
export const whip = bz(T.motion.easing.whip);
export const pushIn = bz(T.motion.easing.pushIn);
export const ramp = (f: number, a: number, b: number, from = 0, to = 1, easing = out) =>
  interpolate(f, [a, b], [from, to], {...clamp, easing});
export const pop = (f: number, at: number, damping = SP.default.damping, stiffness = SP.default.stiffness) =>
  spring({frame: f - at, fps: T.motion.fps, config: {damping, stiffness, mass: SP.mass}});
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;

export const C = {
  black: T.color.black, orange: T.color.orange, amber: T.color.amber, cream: T.color.cream, dim: T.color.dim, panel: T.color.panel, line: T.color.line,
};
export const gradText: React.CSSProperties = {
  backgroundImage: `linear-gradient(180deg,${T.color.accentText.map((c, i) => `${c} ${T.color.accentTextStops[i]}%`).join(',')})`,
  WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent',
};
export const fadeText: React.CSSProperties = {
  backgroundImage: 'linear-gradient(180deg,#ffffff 30%,#9b8f86 100%)',
  WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent',
};

// Kinetic headline. Each word rises out of a blur on its own frame; `light` words use the thin weight for contrast.
export type Word = {t: string; at: number; accent?: boolean; light?: boolean};
export const Words: React.FC<{
  lines: Word[][]; size: number; top: number; left?: number; align?: 'center' | 'left'; exit?: number; exitDir?: number; lineHeight?: number;
}> = ({lines, size, top, left = 0, align = 'center', exit, exitDir = -1, lineHeight = 0.98}) => {
  const f = useCurrentFrame();
  const leave = exit === undefined ? 0 : ramp(f, exit, exit + 9, 0, 1, inOut);
  return <div style={{position: 'absolute', top, left: align === 'center' ? 0 : left, right: align === 'center' ? 0 : undefined,
    textAlign: align, fontSize: size, lineHeight, letterSpacing: T.type.tracking.headline, fontWeight: T.type.weights.headline,
    opacity: 1 - leave, transform: `translateY(${leave * 120 * exitDir}px)`, filter: `blur(${leave * 14}px)`}}>
    {lines.map((line, i) => <div key={i} style={{whiteSpace: 'nowrap'}}>
      {line.map((word, j) => {
        const p = pop(f, word.at, SP.word.damping, SP.word.stiffness);
        const style: React.CSSProperties = word.accent ? {...gradText, paddingBottom: '0.16em', marginBottom: '-0.16em'} : word.light ? {fontWeight: 300, color: C.cream} : {color: C.cream};
        return <span key={j} style={{display: 'inline-block', marginRight: j < line.length - 1 ? '0.22em' : 0,
          opacity: Math.min(1, p * 1.4), transform: `translateY(${(1 - p) * 0.45}em)`, filter: `blur(${Math.max(0, 1 - p) * 14}px)`, ...style}}>{word.t}</span>;
      })}
    </div>)}
  </div>;
};

export const Icon: React.FC<{name: string; size: number; style?: React.CSSProperties}> = ({name, size, style}) =>
  <Img src={staticFile(`lib/creative-design/brands/${name}.svg`)} style={{width: size, height: size, borderRadius: size * 0.22, display: 'block', ...style}}/>;

export const Pill: React.FC<{children: React.ReactNode; at: number; style?: React.CSSProperties; solid?: boolean}> = ({children, at, style, solid}) => {
  const f = useCurrentFrame();
  const p = pop(f, at, 12, 200);
  return <div style={{position: 'absolute', padding: '14px 30px', borderRadius: 60, fontSize: 40, fontWeight: 600, letterSpacing: '-0.01em',
    border: solid ? 'none' : '2px solid #ff8a4d', background: solid ? C.orange : '#120906', color: solid ? '#1a0a03' : '#ffd9bd',
    boxShadow: '0 0 40px #ff5b1f40', whiteSpace: 'nowrap', opacity: Math.min(1, p * 2), transform: `scale(${0.6 + 0.4 * p})`, ...style}}>{children}</div>;
};

// The scene shell: every scene enters and leaves with a camera move instead of a wipe.
export type Move = 'rise' | 'drop' | 'zoomIn' | 'zoomOut' | 'iris' | 'mask' | 'none';
export const Shot: React.FC<{from: number; to: number; enter?: Move; exit?: Move; children: React.ReactNode; dur?: number}> = ({from, to, enter = 'rise', exit = 'rise', children, dur = 10}) => {
  const f = useCurrentFrame();
  if (f < from - dur || f > to + dur) return null;
  const a = enter === 'none' ? 1 : ramp(f, from - dur / 2, from + dur / 2, 0, 1, out);
  const b = exit === 'none' ? 0 : ramp(f, to - dur / 2, to + dur / 2, 0, 1, inOut);
  const move = (m: Move, p: number, sign: number): string => m === 'rise' ? `translateY(${sign * p * 260}px)`
    : m === 'drop' ? `translateY(${-sign * p * 260}px)` : m === 'zoomIn' ? `scale(${1 + sign * p * 0.35})` : m === 'zoomOut' ? `scale(${1 - sign * p * 0.25})` : '';
  const t = `${move(enter, 1 - a, 1)} ${move(exit, b, -1)}`;
  // Iris and mask reveal the scene with a shape instead of fading it, so they carry no blur or opacity.
  const shaped = enter === 'iris' || enter === 'mask';
  const clip = !shaped || a >= 1 ? undefined : enter === 'iris' ? `circle(${a * 80}% at 50% 45%)` : `inset(${(1 - a) * 100}% 0 0 0)`;
  return <AbsoluteFill style={{opacity: Math.min(shaped ? 1 : a, 1 - b), transform: t, clipPath: clip, filter: `blur(${((shaped ? 0 : 1 - a) + b) * 12}px)`}}>{children}</AbsoluteFill>;
};

// Cursor appears only for a tool action. Keys: [frame, x, y, click?].
export type CursorKey = [number, number, number, number?];
export const Cursor: React.FC<{keys: CursorKey[]; tool?: 'arrow' | 'lasso' | 'pen'; show: [number, number]}> = ({keys, tool = 'arrow', show}) => {
  const f = useCurrentFrame();
  if (f < show[0] - 6 || f > show[1] + 6) return null;
  const i = Math.max(0, keys.findIndex(k => k[0] > f) - 1);
  const a = keys[f >= keys[keys.length - 1][0] ? keys.length - 1 : i], b = keys[Math.min(keys.length - 1, f >= keys[keys.length - 1][0] ? keys.length - 1 : i + 1)];
  const p = a === b ? 1 : ramp(f, a[0], b[0], 0, 1, inOut);
  const x = mix(a[1], b[1], p), y = mix(a[2], b[2], p);
  const clicks = keys.filter(k => k[3] && k[0] <= f).map(k => f - k[0]);
  const age = clicks.length ? clicks[clicks.length - 1] : 99;
  const vis = ramp(f, show[0] - 6, show[0], 0, 1) * (1 - ramp(f, show[1], show[1] + 6));
  // App-style cursors: dark fill, cream outline, hotspot at (0, 0).
  const ink = {fill: '#0b0705', stroke: '#fff4e8', strokeWidth: 2.5, strokeLinejoin: 'round' as const};
  const glyph = tool === 'pen'
    // Illustrator Pen Tool: nib tip on the hotspot, body leaning up and right.
    ? <g transform="rotate(35)">
      <path d="M0 0L-12 -24Q-13 -30 -8 -33L-8 -44L8 -44L8 -33Q13 -30 12 -24Z" {...ink}/>
      <path d="M0 -1V-14" stroke="#fff4e8" strokeWidth="2.2" strokeLinecap="round"/>
      <circle cy="-18" r="3.4" fill="#fff4e8"/>
    </g>
    : tool === 'lasso'
      ? <g>
        <path d="M0 0Q-2 -12 6 -20M6 -20Q-6 -30 6 -40Q22 -50 34 -38Q42 -26 26 -20Q16 -16 6 -20" fill="none" stroke="#fff4e8" strokeWidth="7" strokeLinecap="round"/>
        <path d="M0 0Q-2 -12 6 -20M6 -20Q-6 -30 6 -40Q22 -50 34 -38Q42 -26 26 -20Q16 -16 6 -20" fill="none" stroke="#0b0705" strokeWidth="3" strokeLinecap="round"/>
      </g>
      : <path d="M0 0L0 34L8 26L14 40L20 37L14 24L25 24Z" {...ink}/>;
  return <svg width="1080" height="1920" style={{position: 'absolute', inset: 0, opacity: vis, pointerEvents: 'none'}}>
    {age < 12 && <circle cx={x} cy={y} r={10 + age * 4} fill="none" stroke="#ffb27a" strokeWidth={3} opacity={1 - age / 12}/>}
    <g transform={`translate(${x} ${y}) scale(${(tool === 'pen' ? 1.35 : 1) * (age < 4 ? 1.5 : 1.7)})`} style={{filter: 'drop-shadow(0 8px 10px #000c)'}}>{glyph}</g>
  </svg>;
};

export const Keycap: React.FC<{label: string; size: number; down: number; hot: boolean; style?: React.CSSProperties}> = ({label, size, down, hot, style}) =>
  <div style={{position: 'absolute', width: size, height: size, ...style}}>
    <div style={{position: 'absolute', inset: 0, top: size * 0.08, borderRadius: size * 0.2, background: hot ? '#8a2a08' : '#6b5646'}}/>
    <div style={{position: 'absolute', inset: 0, bottom: size * 0.08, transform: `translateY(${down * size * 0.07}px)`, borderRadius: size * 0.2,
      background: hot ? 'linear-gradient(160deg,#ffb07a,#ff5b1f 60%,#d93d0b)' : 'linear-gradient(160deg,#fffaf3,#e5d4c3 70%,#cdb8a4)',
      boxShadow: hot ? '0 0 60px #ff5b1f99' : '0 10px 30px #0008', display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: size * 0.42, fontWeight: 700, color: hot ? '#2a0d02' : '#24170f'}}>{label}</div>
  </div>;

// Inter with the weights the system uses. Apply on the stage root: fontFamily: sans.
export const sans = loadFont('normal', {weights: ['300', '400', '500', '600', '700', '800'], subsets: ['latin']}).fontFamily;

// Channel watermark, bottom left. Instagram mark for Reels, YouTube mark for Shorts.
const IG = <><rect x="3" y="3" width="18" height="18" rx="5.5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.3" cy="6.7" r="1.1" fill="currentColor" stroke="none"/></>;
const YT = <><path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4a2.5 2.5 0 0 0-1.8 1.8C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8Z"/><path d="M10 9.4v5.2l4.4-2.6Z"/></>;
export const Watermark: React.FC<{platform?: 'instagram' | 'youtube'; handle?: string}> = ({platform = 'instagram', handle = 'ganeshinmotion'}) => {
  const {left, bottom, gap} = T.layout.watermark;
  return <div style={{position: 'absolute', bottom, left, display: 'flex', gap, alignItems: 'center', fontSize: T.type.size.watermark, fontWeight: 500, color: T.color.watermark}}>
    <svg width={platform === 'youtube' ? 30 : 28} height={platform === 'youtube' ? 30 : 28} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={platform === 'youtube' ? 1.6 : 2} strokeLinejoin="round">{platform === 'youtube' ? YT : IG}</svg>
    <span style={{opacity: 0.55}}>/</span><span>{handle}</span>
  </div>;
};
