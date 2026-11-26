import React from 'react';

// Static film grain (fractal noise, fixed seed), overlay-blended.
// `tint` = RGB multipliers (0–1) for the noise; inside an isolated group (e.g. a masked parent)
// overlay has nothing to blend with and the grain paints as-is, so tint it to the palette.
export const Grain: React.FC<{
  id: string;
  opacity?: number;
  frequency?: number;
  tint?: [number, number, number];
  style?: React.CSSProperties;
}> = ({ id, opacity = 0.12, frequency = 0.85, tint, style }) => {
  const [r, g, b] = tint ?? [1, 1, 1];
  const lum = (k: number) => `${k * 0.33} ${k * 0.33} ${k * 0.33} 0 0`;
  return (
    <svg
      width="100%"
      height="100%"
      style={{ position: 'absolute', inset: 0, opacity, mixBlendMode: 'overlay', pointerEvents: 'none', ...style }}
    >
      <filter id={id} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency={frequency} numOctaves={2} seed={7} stitchTiles="stitch" />
        <feColorMatrix type="matrix" values={`${lum(r)}  ${lum(g)}  ${lum(b)}  0 0 0 1 0`} />
        <feComponentTransfer>
          <feFuncA type="linear" slope={1} intercept={0} />
        </feComponentTransfer>
      </filter>
      <rect width="100%" height="100%" filter={`url(#${id})`} />
    </svg>
  );
};
