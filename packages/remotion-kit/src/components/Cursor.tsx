import React from 'react';
import { Easing, interpolate } from 'remotion';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export type CursorKey = [frame: number, x: number, y: number];

// Eased cursor position along keyframes [frame, x, y] (a slight arc keeps it from looking robotic).
export const cursorAt = (frame: number, keys: CursorKey[]) => {
  const frames = keys.map((k) => k[0]);
  const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) };
  const x = interpolate(frame, frames, keys.map((k) => k[1]), ease);
  const y = interpolate(frame, frames, keys.map((k) => k[2]), ease);
  const seg = interpolate(frame, frames, frames.map((_, i) => i), clamp);
  const arc = Math.sin((seg % 1) * Math.PI) * 26;
  return { x: x + arc * 0.4, y: y - arc };
};

// Hover / press curves around a click frame, for driving a button's state.
export const clickState = (frame: number, hoverAt: number, clickAt: number) => ({
  hover: interpolate(frame, [hoverAt, hoverAt + 8], [0, 1], clamp),
  press: interpolate(frame, [clickAt - 3, clickAt, clickAt + 5], [0, 1, 0], clamp),
  clicked: frame >= clickAt,
});

// macOS-style arrow pointer; the tip is at (x, y).
export const Cursor: React.FC<{ x: number; y: number; press?: number; opacity?: number }> = ({
  x,
  y,
  press = 0,
  opacity = 1,
}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      opacity,
      transform: `scale(${1 - press * 0.16})`,
      transformOrigin: '4px 4px',
      filter: 'drop-shadow(0 6px 10px rgba(0, 5, 30, 0.6))',
      pointerEvents: 'none',
    }}
  >
    <svg width={46} height={46} viewBox="0 0 28 28" style={{ marginLeft: -4, marginTop: -3 }}>
      <path
        d="M4 3 L4 22 L9.2 17.4 L12.6 25 L16 23.5 L12.7 16 L19.5 16 Z"
        fill="#fff"
        stroke="#0a1440"
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
    </svg>
  </div>
);

// Expanding rings at the click point; `t` = frames since the click.
export const ClickRipple: React.FC<{ x: number; y: number; t: number; color?: string }> = ({
  x,
  y,
  t,
  color = 'rgba(140, 175, 255, 0.9)',
}) => {
  if (t < 0 || t > 22) return null;
  return (
    <>
      {[0, 5].map((d) => {
        const p = interpolate(t - d, [0, 16], [0, 1], clamp);
        if (p <= 0 || p >= 1) return null;
        const r = 14 + p * 70;
        return (
          <div
            key={d}
            style={{
              position: 'absolute',
              left: x - r,
              top: y - r,
              width: r * 2,
              height: r * 2,
              borderRadius: '50%',
              border: `3px solid ${color}`,
              boxShadow: `0 0 18px ${color}`,
              opacity: 1 - p,
              pointerEvents: 'none',
            }}
          />
        );
      })}
    </>
  );
};
