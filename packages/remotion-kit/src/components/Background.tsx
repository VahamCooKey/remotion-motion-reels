import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { noise2D } from '@remotion/noise';
import { theme } from '../theme';
import { Grain } from './Grain';

// Deep navy field with soft blue light blobs rising from the lower-middle, drifting
// very slowly on noise. Top and bottom fall off to deep navy so the eye sits on the
// centre of the frame; a dark pocket behind the headline zone keeps text readable.
export const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const t = frame / 900;
  const n = (seed: string, amp: number) => noise2D(seed, t, 0) * amp;

  const blob = (seed: string, cx: number, cy: number, rx: number, ry: number, color: string) => (
    <div
      style={{
        position: 'absolute',
        left: cx + n(`${seed}x`, 40) - rx,
        top: cy + n(`${seed}y`, 30) - ry,
        width: rx * 2,
        height: ry * 2,
        borderRadius: '50%',
        background: `radial-gradient(ellipse, ${color} 0%, transparent 70%)`,
        opacity: 0.9 + n(`${seed}o`, 0.1),
      }}
    />
  );

  return (
    <div style={{ position: 'absolute', inset: 0, background: theme.base, overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, #030a2e 0%, #071a6e 45%, #0a2382 70%, #06155a 100%)',
        }}
      />
      {blob('b1', width * 0.2, height * 0.8, 520, 420, 'rgba(45, 105, 255, 0.55)')}
      {blob('b2', width * 0.82, height * 0.74, 480, 400, 'rgba(70, 130, 255, 0.5)')}
      {blob('b3', width * 0.5, height * 0.9, 620, 360, 'rgba(40, 90, 240, 0.45)')}

      {/* Dark pocket behind the headline area keeps text contrast high. */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(ellipse 80% 40% at 30% 30%, rgba(1, 4, 20, 0.55) 0%, transparent 75%)',
        }}
      />
      {/* Top/bottom falloff pulls focus to the centre. */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(2, 7, 36, 0.95) 0%, rgba(2, 7, 36, 0.5) 16%, transparent 32%, transparent 72%, rgba(2, 7, 36, 0.6) 88%, rgba(2, 7, 36, 0.95) 100%)',
        }}
      />
      <Grain id="bg-grain" opacity={0.12} />
    </div>
  );
};
