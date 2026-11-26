import React from 'react';
import { random } from 'remotion';

const CHARS = '0123456789#%&@$<>/\\';

// Swaps `from` → `to` through a burst of scrambled characters with an RGB split.
// `t` = frames since the glitch started.
export const GlitchText: React.FC<{
  from: string;
  to: string;
  t: number;
  duration?: number;
  style?: React.CSSProperties;
}> = ({ from, to, t, duration = 9, style }) => {
  const active = t >= 0 && t < duration;
  const text = t < 0 ? from : t >= duration ? to : scramble(from, to, t, duration);
  const jx = active ? (random(`gx-${t}`) - 0.5) * 8 : 0;
  const split = active ? 2 + random(`gs-${t}`) * 4 : 0;
  return (
    <span
      style={{
        display: 'inline-block',
        transform: `translateX(${jx}px)`,
        textShadow: active ? `${split}px 0 rgba(255, 40, 110, 0.9), ${-split}px 0 rgba(40, 240, 255, 0.9)` : undefined,
        opacity: active && random(`go-${t}`) < 0.15 ? 0.4 : 1,
        ...style,
      }}
    >
      {text}
    </span>
  );
};

const scramble = (from: string, to: string, t: number, duration: number) => {
  const len = Math.max(from.length, to.length);
  let out = '';
  for (let i = 0; i < len; i++) {
    // Characters settle left→right over the second half of the glitch.
    const settleAt = duration * 0.5 + (i / len) * duration * 0.45;
    if (t >= settleAt) out += to[i] ?? '';
    else out += CHARS[Math.floor(random(`gc-${t}-${i}`) * CHARS.length)];
  }
  return out;
};
