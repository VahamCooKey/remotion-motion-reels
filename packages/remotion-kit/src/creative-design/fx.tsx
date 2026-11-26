import React from 'react';
import { AbsoluteFill, Img, random, staticFile, useCurrentFrame } from 'remotion';
import { C, inOut, mix, ramp, tokens as T } from './core';

// One light rig for the whole reel. The halo travels between scenes instead of each frame owning its own glow.
// [frame, x, y, radius, disc opacity, bloom]
export type HaloKey = [number, number, number, number, number, number];
const sample = (keys: HaloKey[], f: number) => {
  let i = keys.findIndex(k => k[0] > f);
  if (i === -1) return keys[keys.length - 1];
  if (i === 0) return keys[0];
  const a = keys[i - 1], b = keys[i];
  const p = ramp(f, a[0], b[0], 0, 1, inOut);
  return a.map((v, j) => (j === 0 ? f : mix(v, b[j], p))) as HaloKey;
};

export const Halo: React.FC<{keys: HaloKey[]; flashes: number[]}> = ({keys, flashes}) => {
  const f = useCurrentFrame();
  const [, x, y, r, disc, bloom] = sample(keys, f);
  const flash = Math.max(0, ...flashes.map(t => (f >= t ? Math.max(0, 1 - (f - t) / 14) : 0)));
  const breathe = 1 + Math.sin(f / 22) * 0.025;
  const R = r * breathe * (1 + flash * 0.08);
  return <AbsoluteFill style={{pointerEvents: 'none'}}>
    <div style={{position: 'absolute', left: x - R * 1.9, top: y - R * 1.9, width: R * 3.8, height: R * 3.8, borderRadius: '50%',
      background: `radial-gradient(circle, rgba(255,92,28,${0.4 * bloom + flash * 0.3}) 0%, rgba(214,46,12,${0.14 * bloom}) 30%, transparent 62%)`}}/>
    <div style={{position: 'absolute', left: x - R, top: y - R, width: R * 2, height: R * 2, borderRadius: '50%', opacity: disc,
      background: 'radial-gradient(circle at 42% 38%, #ffb36b 0%, #ff7a2e 38%, #ec4a17 78%, #b52d0d 100%)',
      boxShadow: `0 0 ${120 + flash * 80}px #ff5b1fb0, 0 0 260px #ff3d0c55`, filter: 'blur(1.5px)'}}/>
  </AbsoluteFill>;
};

// Blurred product icons at different depths, drifting. Different sets per section of the reel.
export type Float = {name: string; x: number; y: number; size: number; blur: number; from: number; to: number; rot?: number};
export const DepthIcons: React.FC<{items: Float[]}> = ({items}) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{pointerEvents: 'none'}}>{items.map((it, i) => {
    if (f < it.from - 12 || f > it.to + 12) return null;
    const vis = ramp(f, it.from - 12, it.from + 6) * (1 - ramp(f, it.to - 6, it.to + 12));
    const dy = Math.sin((f + i * 40) / 30) * 18, dx = (f - it.from) * (it.blur > 6 ? 0.5 : -0.3);
    return <Img key={i} src={staticFile(`lib/creative-design/brands/${it.name}.svg`)} style={{position: 'absolute', left: it.x + dx, top: it.y + dy, width: it.size, height: it.size,
      borderRadius: it.size * 0.22, filter: `blur(${it.blur}px)`, opacity: vis * 0.75, transform: `rotate(${(it.rot ?? 0) + Math.sin(f / 50 + i) * 4}deg)`}}/>;
  })}</AbsoluteFill>;
};

// Ambient field: a slow orange gradient against deep black, a dotted grid, and small technical shapes
// (plus marks, plus-in-box, outlined squares, dashed boxes, rings) that drift, turn and fade. Never on the beat.
type Shape = {kind: 'plus' | 'plusBox' | 'square' | 'dash' | 'ring'; x: number; y: number; s: number; phase: number};
// Shapes live in a frame around the edges: top and bottom bands, left and right rails, corners. Never the middle.
const SHAPES: Shape[] = Array.from({length: 30}, (_, i) => {
  const kinds: Shape['kind'][] = ['plus', 'plusBox', 'plus', 'square', 'dash', 'plus', 'ring'];
  const u = random(`su${i}`), v = random(`sv${i}`), band = i % 4;
  const [x, y] = band === 0 ? [60 + u * 960, 50 + v * 120] : band === 1 ? [400 + u * 620, 1690 + v * 190]
    : band === 2 ? [30 + v * 110, 260 + u * 1420] : [940 + v * 110, 260 + u * 1420];
  return {kind: kinds[i % kinds.length], x, y, s: 14 + random(`ss${i}`) * 22, phase: random(`sp${i}`) * 400};
});
// Corner brackets and tick rails frame the stage.
const Frame: React.FC<{f: number}> = ({f}) => {
  const k = 0.5 + 0.5 * Math.sin(f / 50);
  const corner = (x: number, y: number, sx: number, sy: number) => <g key={`${x}${y}`} transform={`translate(${x} ${y}) scale(${sx} ${sy})`}>
    <path d={`M0 ${60 + k * 14}V0H${60 + k * 14}`} strokeWidth="3"/><path d="M26 26h22M37 15v22" strokeWidth="2" opacity=".7"/></g>;
  return <g stroke="#ffb27a" fill="none" opacity=".5">
    {corner(36, 36, 1, 1)}{corner(1044, 36, -1, 1)}{corner(36, 1884, 1, -1)}{corner(1044, 1884, -1, -1)}
    {[16, 1064].map((x, j) => <g key={x} opacity=".6">{Array.from({length: 40}, (_, i) => {
      const y = 200 + ((i * 40 + f * (j ? -0.6 : 0.6)) % 1600 + 1600) % 1600;
      return <line key={i} x1={x} x2={x + (j ? -1 : 1) * (i % 5 ? 8 : 18)} y1={y} y2={y} strokeWidth="1.5"/>;
    })}</g>)}
    {[120, 1800].map((y, j) => <line key={y} x1={140} x2={940} y1={y} y2={y} strokeWidth="1.2" strokeDasharray="2 14" strokeDashoffset={f * (j ? 0.5 : -0.5)} opacity=".6"/>)}
  </g>;
};
const CORNERS = ['0% 0%', '100% 0%', '0% 100%', '100% 100%'].map(at => `radial-gradient(ellipse 42% 20% at ${at}, black, transparent 75%)`).join(', ');
const BANDS = 'linear-gradient(180deg, black 0%, transparent 13%, transparent 85%, black 100%)';
export const Field: React.FC = () => {
  const f = useCurrentFrame();
  const gx = 78 + Math.sin(f / 140) * 14, gy = 92 + Math.cos(f / 170) * 6;
  const dots = 'radial-gradient(circle, #ffb27a80 1.7px, transparent 2px)';
  return <AbsoluteFill style={{pointerEvents: 'none'}}>
    <AbsoluteFill style={{background: `radial-gradient(ellipse 110% 66% at ${gx}% ${gy}%, #ff5b1fb8 0%, #d2380e7a 28%, #5a14043a 56%, transparent 80%),
      radial-gradient(ellipse 70% 45% at ${100 - gx}% ${4 + Math.sin(f / 200) * 4}%, #ff6a2a40 0%, transparent 60%)`}}/>
    <AbsoluteFill style={{backgroundImage: dots, backgroundSize: '34px 34px', backgroundPosition: `${(f * 0.3) % 34}px ${(f * 0.2) % 34}px`,
      maskImage: CORNERS, WebkitMaskImage: CORNERS}}/>
    <AbsoluteFill style={{backgroundImage: 'linear-gradient(#ff9a5c14 1px,transparent 1px),linear-gradient(90deg,#ff9a5c14 1px,transparent 1px)',
      backgroundSize: '120px 120px', backgroundPosition: `0 ${(-f * 0.35) % 120}px`,
      maskImage: BANDS, WebkitMaskImage: BANDS}}/>
    <svg width="1080" height="1920" style={{position: 'absolute', inset: 0}} fill="none" stroke="#ffb27a" strokeWidth="2">
      {SHAPES.map((sh, i) => {
        const t = f + sh.phase;
        const o = 0.12 + 0.28 * (0.5 + 0.5 * Math.sin(t / 45));
        const x = sh.x + Math.sin(t / 90) * 18, y = sh.y + Math.cos(t / 110) * 22 - (f * 0.15) % 40;
        const r = sh.kind === 'plus' ? 0 : t * 0.3, s = sh.s;
        return <g key={i} transform={`translate(${x} ${y}) rotate(${r})`} opacity={o}>
          {sh.kind === 'plus' && <path d={`M${-s / 2} 0H${s / 2}M0 ${-s / 2}V${s / 2}`} strokeWidth="2.5"/>}
          {sh.kind === 'plusBox' && <><rect x={-s} y={-s} width={s * 2} height={s * 2}/><path d={`M${-s / 2} 0H${s / 2}M0 ${-s / 2}V${s / 2}`}/></>}
          {sh.kind === 'square' && <rect x={-s / 2} y={-s / 2} width={s} height={s}/>}
          {sh.kind === 'dash' && <rect x={-s * 1.4} y={-s * 0.9} width={s * 2.8} height={s * 1.8} strokeDasharray="6 6" strokeDashoffset={-t * 0.4}/>}
          {sh.kind === 'ring' && <circle r={s * 0.7} strokeDasharray="4 6"/>}
        </g>;
      })}
      <Frame f={f}/>
    </svg>
  </AbsoluteFill>;
};

export const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return <svg width="1080" height="1920" style={{position: 'absolute', inset: 0, opacity: 0.07, mixBlendMode: 'overlay', pointerEvents: 'none'}}>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={Math.floor(f / T.fx.grain.reseedEvery) % 12}/></filter>
    <rect width="1080" height="1920" filter="url(#grain)"/>
  </svg>;
};

export const Vignette: React.FC = () => <AbsoluteFill style={{pointerEvents: 'none',
  background: 'radial-gradient(ellipse 80% 70% at 50% 48%, transparent 55%, #000000b0 100%), linear-gradient(0deg, #b3260c40 0%, transparent 18%)'}}/>;

// Lens: red and blue are displaced outward by a map that is zero in the middle and strongest in the corners.
export const LensDefs: React.FC<{strength: number}> = ({strength}) => <svg width="0" height="0" style={{position: 'absolute'}}>
  <filter id="lens" x="0" y="0" width="1080" height="1920" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
    <feImage href={staticFile(T.fx.lens.map)} x="0" y="0" width="1080" height="1920" result="map" preserveAspectRatio="none"/>
    <feDisplacementMap in="SourceGraphic" in2="map" scale={strength} xChannelSelector="R" yChannelSelector="G" result="rs"/>
    <feDisplacementMap in="SourceGraphic" in2="map" scale={-strength} xChannelSelector="R" yChannelSelector="G" result="bs"/>
    <feColorMatrix in="rs" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r"/>
    <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g"/>
    <feColorMatrix in="bs" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b"/>
    <feComposite in="r" in2="g" operator="arithmetic" k2="1" k3="1" result="rg"/>
    <feComposite in="rg" in2="b" operator="arithmetic" k2="1" k3="1"/>
  </filter>
</svg>;

// Small camera shake after impacts.
export const useShake = (hits: number[]) => {
  const f = useCurrentFrame();
  const h = hits.filter(t => f >= t && f < t + 12).map(t => 1 - (f - t) / 12)[0] ?? 0;
  return `translate(${(random(`x${f}`) - 0.5) * 26 * h}px, ${(random(`y${f}`) - 0.5) * 26 * h}px)`;
};
export const base = C.black;
