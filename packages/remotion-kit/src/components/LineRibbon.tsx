import React from 'react';
import { theme } from '../theme';

// Twisting ribbon made of fine parallel lines — the reference's signature
// "3D wave" texture, built in SVG so it can move with time and audio.
export const LineRibbon: React.FC<{
  id: string;
  width: number;
  height: number;
  time: number;
  amplitude?: number;
  lines?: number;
  twist?: number;
  thickness?: number;
  reveal?: number;
}> = ({
  id,
  width,
  height,
  time,
  amplitude = 1,
  lines = 64,
  twist = 2.4,
  thickness = 0.32,
  reveal = 1,
}) => {
  const cy = height / 2;
  const steps = 72;
  const paths: { d: string; o: number }[] = [];

  for (let l = 0; l < lines; l++) {
    const u = l / (lines - 1) - 0.5;
    let d = '';
    for (let s = 0; s <= steps; s++) {
      const x01 = s / steps;
      const x = x01 * width;
      const env = Math.sin(Math.PI * Math.min(1, x01 * 1.05)) ** 0.8;
      const phase = x01 * Math.PI * 2.2 + time;
      const wave = Math.sin(phase) * height * 0.28 * amplitude * env;
      const band = Math.cos(phase * 0.7 + u * twist + time * 0.6) * u * height * thickness;
      const y = cy + wave + band;
      d += `${s === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)} `;
    }
    const edge = 1 - Math.abs(u) * 1.6;
    paths.push({ d, o: 0.25 + Math.max(0, edge) * 0.75 });
  }

  const feather = width * 0.35;
  const edge = reveal * (width + feather);

  return (
    <svg width={width} height={height} style={{ overflow: 'visible' }}>
      <defs>
        <linearGradient id={`${id}-stroke`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={theme.accent} stopOpacity={0} />
          <stop offset="30%" stopColor="#8fb0ff" stopOpacity={0.95} />
          <stop offset="60%" stopColor={theme.accent} stopOpacity={1} />
          <stop offset="100%" stopColor={theme.accentDim} stopOpacity={0} />
        </linearGradient>
        <filter id={`${id}-glow`} x="-10%" y="-40%" width="120%" height="180%">
          <feGaussianBlur stdDeviation={10} />
        </filter>
        {/* Reveal wipe with a soft leading edge instead of a hard clip. */}
        <linearGradient id={`${id}-wipe`} gradientUnits="userSpaceOnUse" x1={edge - feather} y1={0} x2={edge} y2={0}>
          <stop offset="0%" stopColor="#fff" />
          <stop offset="100%" stopColor="#fff" stopOpacity={0} />
        </linearGradient>
        <mask id={`${id}-reveal`} maskUnits="userSpaceOnUse" x={-50} y={-height} width={width + 100} height={height * 3}>
          <rect x={-50} y={-height} width={width + 100} height={height * 3} fill={`url(#${id}-wipe)`} />
        </mask>
      </defs>
      <g mask={`url(#${id}-reveal)`}>
        <g filter={`url(#${id}-glow)`} opacity={0.55}>
          {paths.filter((_, i) => i % 4 === 0).map((p, i) => (
            <path key={i} d={p.d} fill="none" stroke={theme.accent} strokeWidth={6} />
          ))}
        </g>
        {paths.map((p, i) => (
          <path key={i} d={p.d} fill="none" stroke={`url(#${id}-stroke)`} strokeWidth={1.6} opacity={p.o} />
        ))}
      </g>
    </svg>
  );
};
