import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { theme } from '../theme';

// `hit` = absolute VO second at which something slams into the word: it shakes and blooms with a glow flash, then settles.
export type TimedWord = { text: string; at: number; accent?: boolean; hit?: number };

// Each word rises out of a blur on the exact frame it is spoken.
// `from` = this scene's absolute start frame, so timings stay locked to the VO.
export const WordReveal: React.FC<{
  words: TimedWord[];
  from: number;
  fontSize: number;
  weight?: number;
  lineHeight?: number;
  align?: 'left' | 'center';
  color?: string;
  maxWidth?: number;
  lead?: number;
}> = ({
  words,
  from,
  fontSize,
  weight = 300,
  lineHeight = 1.02,
  align = 'left',
  color = theme.textPrimary,
  maxWidth = 920,
  lead = 3,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const abs = frame + from;

  return (
    <div
      style={{
        fontFamily: theme.displayFontFamily,
        fontWeight: weight,
        fontSize,
        lineHeight,
        letterSpacing: -fontSize * 0.035,
        color,
        textAlign: align,
        maxWidth,
      }}
    >
      {words.map((w, i) => {
        const start = Math.round(w.at * fps) - lead;
        const p = spring({ frame: abs - start, fps, config: { damping: 16, mass: 0.7 } });
        const blur = interpolate(p, [0, 1], [14, 0]);
        const y = interpolate(p, [0, 1], [0.5, 0]);
        const flash = w.accent
          ? interpolate(abs - start, [0, 6, 26], [0, 1, 0.35], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            })
          : 0;
        const h = w.hit === undefined ? -1 : abs - Math.round(w.hit * fps);
        const bloom = h >= 0 ? interpolate(h, [0, 3, 24], [0, 1, 0], { extrapolateRight: 'clamp' }) : 0;
        const shake = h >= 0 ? interpolate(h, [0, 14], [1, 0], { extrapolateRight: 'clamp' }) : 0;
        const sx = shake * 14 * Math.sin(h * 2.9);
        const sy = shake * 8 * Math.cos(h * 3.7);
        const sr = shake * 2 * Math.sin(h * 2.1);
        const glow = Math.max(flash, bloom);
        return (
          <React.Fragment key={i}>
            <span
              style={{
                display: 'inline-block',
                opacity: p,
                filter: `blur(${blur}px)`,
                transform: `translate(${sx}px, calc(${y}em + ${sy}px)) rotate(${sr}deg)`,
                color: w.accent ? theme.accent : undefined,
                fontWeight: w.accent ? 600 : undefined,
                textShadow: w.accent
                  ? `0 0 ${24 + glow * 40}px rgba(61, 107, 255, ${0.35 + glow * 0.5})${
                      bloom > 0 ? `, 0 0 ${bloom * 90}px rgba(120, 160, 255, ${bloom * 0.7})` : ''
                    }`
                  : undefined,
              }}
            >
              {w.text}
            </span>
            {i < words.length - 1 ? ' ' : null}
          </React.Fragment>
        );
      })}
    </div>
  );
};

// Fades/slides any block in at an absolute VO time.
export const RevealAt: React.FC<{
  at: number;
  from: number;
  children: React.ReactNode;
  y?: number;
  style?: React.CSSProperties;
}> = ({ at, from, children, y = 30, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame + from - Math.round(at * fps), fps, config: { damping: 18 } });
  return (
    <div
      style={{
        opacity: p,
        transform: `translateY(${interpolate(p, [0, 1], [y, 0])}px)`,
        filter: `blur(${interpolate(p, [0, 1], [8, 0])}px)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};
