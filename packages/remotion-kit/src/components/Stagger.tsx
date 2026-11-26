import { Easing, interpolate } from 'remotion';
import type React from 'react';

// Staggered exit: each block lifts up and dissolves `gap` frames after the one above it.
// Opacity drops faster than the lift, so a short move still reads as drifting up and away.
// Use with the `overlap()` transition so the next scene rises in underneath.
export const leaveUp = (
  abs: number,
  start: number,
  index: number,
  { gap = 2, duration = 9, distance = 170 } = {}
): React.CSSProperties => {
  const e = interpolate(abs, [start + index * gap, start + index * gap + duration], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  if (e <= 0) return {};
  return {
    transform: `translateY(${-e * distance}px)`,
    opacity: Math.max(0, 1 - e * 1.6),
    filter: `blur(${e * 10}px)`,
  };
};
