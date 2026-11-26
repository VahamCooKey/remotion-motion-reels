import React from 'react';
import { interpolate, random, useCurrentFrame, useVideoConfig } from 'remotion';
import { noise2D } from '@remotion/noise';

// Slow ambient layer: a receding perspective floor grid, drifting dust dots and
// occasional light streaks. `intensity` 0→1 lets busy scenes dial it down.
export const Ambient: React.FC<{ intensity?: number; dots?: number }> = ({ intensity = 1, dots = 40 }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  if (intensity <= 0.01) return null;

  const cell = 90;
  const scroll = (frame * 0.9) % cell;

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', opacity: intensity }}>
      {/* Perspective floor grid, receding toward a horizon at ~62% height. */}
      <div
        style={{
          position: 'absolute',
          left: -width,
          right: -width,
          top: height * 0.62,
          height: height * 0.6,
          perspective: 520,
          perspectiveOrigin: '50% 0%',
          maskImage: 'linear-gradient(to bottom, transparent 0%, black 45%, black 80%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 45%, black 80%, transparent 100%)',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transform: 'rotateX(68deg)',
            transformOrigin: '50% 0%',
            backgroundImage:
              'linear-gradient(rgba(130, 165, 255, 0.22) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(130, 165, 255, 0.22) 1.5px, transparent 1.5px)',
            backgroundSize: `${cell}px ${cell}px`,
            backgroundPosition: `0px ${scroll}px`,
          }}
        />
      </div>

      {/* Drifting dust. */}
      {new Array(dots).fill(null).map((_, i) => {
        const x0 = random(`dot-x-${i}`) * width;
        const speed = 0.25 + random(`dot-s-${i}`) * 0.6;
        const y = (((random(`dot-y-${i}`) * height - frame * speed) % height) + height) % height;
        const x = x0 + noise2D(`dot-n-${i}`, frame / 120, 0) * 30;
        const size = 1.5 + random(`dot-r-${i}`) * 3;
        const tw = 0.25 + 0.75 * Math.abs(Math.sin(frame / (20 + random(`dot-t-${i}`) * 40) + i));
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: size,
              height: size,
              borderRadius: '50%',
              background: '#b9ccff',
              boxShadow: `0 0 ${size * 3}px rgba(120, 160, 255, 0.9)`,
              opacity: tw * 0.7,
            }}
          />
        );
      })}

      {/* Light streaks gliding diagonally every few seconds. */}
      {[0, 1, 2].map((k) => {
        const period = 170 + k * 40;
        const local = (frame + k * 70) % period;
        const p = local / 45;
        if (p > 1) return null;
        const y0 = (0.2 + random(`streak-${k}-${Math.floor((frame + k * 70) / period)}`) * 0.6) * height;
        return (
          <div
            key={k}
            style={{
              position: 'absolute',
              left: interpolate(p, [0, 1], [-500, width + 200]),
              top: y0 - p * 180,
              width: 420,
              height: 2,
              transform: 'rotate(-22deg)',
              background: 'linear-gradient(90deg, transparent, rgba(190, 210, 255, 0.85), transparent)',
              boxShadow: '0 0 12px rgba(120, 160, 255, 0.8)',
              opacity: Math.sin(p * Math.PI) * 0.7,
            }}
          />
        );
      })}
    </div>
  );
};
