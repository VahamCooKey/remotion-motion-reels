import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { theme } from '../theme';
import { InstagramSolid } from './Pills';

// Oversized brand word tucked under the top edge — the reference's signature texture.
// `crop` = share of the font size pushed past the edge. The word pans from `drift[0]` to `drift[1]` px across `span` frames.
export const BrandWatermark: React.FC<{
  word: string;
  position?: 'top' | 'bottom';
  fontSize?: number;
  drift?: [number, number];
  span?: number;
  crop?: number;
}> = ({ word, position = 'top', fontSize = 360, drift: range = [0, -60], span = 900, crop = 0.42 }) => {
  const frame = useCurrentFrame();
  const drift = interpolate(frame, [0, span], range);
  const isTop = position === 'top';
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        [isTop ? 'top' : 'bottom']: -fontSize * crop,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <span
        style={{
          fontFamily: theme.displayFontFamily,
          fontWeight: 400,
          fontSize,
          letterSpacing: -fontSize * 0.04,
          lineHeight: 1,
          whiteSpace: 'nowrap',
          transform: `translateX(${drift}px)`,
          backgroundImage: isTop
            ? 'linear-gradient(180deg, rgba(120, 160, 255, 0.05) 18%, rgba(120, 160, 255, 0.16) 60%, rgba(90, 130, 255, 0.02) 100%)'
            : 'linear-gradient(180deg, rgba(90, 130, 255, 0.16) 0%, rgba(90, 130, 255, 0) 60%)',
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          color: 'transparent',
        }}
      >
        {word}
      </span>
    </div>
  );
};

export const NavRow: React.FC<{ labels: [string, string, string] }> = ({ labels }) => (
  <div
    style={{
      position: 'absolute',
      top: 62,
      left: theme.margin,
      right: theme.margin,
      display: 'flex',
      justifyContent: 'space-between',
      fontFamily: theme.fontFamily,
      fontSize: 17,
      fontWeight: 500,
      letterSpacing: 1.5,
      textTransform: 'uppercase',
    }}
  >
    <span style={{ color: 'rgba(235, 240, 255, 0.85)' }}>{labels[0]}</span>
    <span style={{ color: theme.accentBright }}>{labels[1]}</span>
    <span style={{ color: 'rgba(235, 240, 255, 0.85)' }}>{labels[2]}</span>
  </div>
);

export const Footer: React.FC<{ url: string; handle: string; instagram?: boolean }> = ({
  url,
  handle,
  instagram = false,
}) => (
  <div
    style={{
      position: 'absolute',
      left: theme.margin,
      right: theme.margin,
      bottom: 56,
      paddingTop: 18,
      borderTop: '1px solid rgba(150, 180, 255, 0.22)',
      display: 'flex',
      justifyContent: 'space-between',
      fontFamily: theme.fontFamily,
      fontSize: 17,
      color: theme.textMuted,
    }}
  >
    <span>{url}</span>
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
      {instagram ? (
        <>
          <InstagramSolid size={26} color="rgba(225, 233, 255, 0.9)" />
          <span style={{ color: 'rgba(170, 195, 255, 0.45)' }}>/</span>
        </>
      ) : null}
      {handle}
    </span>
  </div>
);

// Faint vertical column rules, like the reference chart backdrop.
export const GridColumns: React.FC<{ columns?: number; top?: number; bottom?: number }> = ({
  columns = 7,
  top = 0,
  bottom = 0,
}) => (
  <div style={{ position: 'absolute', left: 0, right: 0, top, bottom, display: 'flex' }}>
    {new Array(columns).fill(null).map((_, i) => (
      <div
        key={i}
        style={{
          flex: 1,
          borderLeft: i === 0 ? 'none' : '1px solid rgba(120, 155, 255, 0.07)',
          background:
            i % 2 === 0
              ? 'linear-gradient(180deg, transparent, rgba(60, 100, 255, 0.04) 60%, transparent)'
              : 'none',
        }}
      />
    ))}
  </div>
);
