import React from 'react';
import { AbsoluteFill, interpolate, random, useCurrentFrame } from 'remotion';
import type { TransitionPresentation, TransitionPresentationComponentProps } from '@remotion/transitions';
import { theme } from '../theme';

type NoProps = Record<string, never>;
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

// ---------- Overlap: both scenes render untouched; the scenes animate their own exit/entry. ----------
const Overlap: React.FC<TransitionPresentationComponentProps<NoProps>> = ({ children }) => (
  <AbsoluteFill>{children}</AbsoluteFill>
);
export const overlap = (): TransitionPresentation<NoProps> => ({ component: Overlap, props: {} });

// ---------- Whip: both scenes fly upward with a motion smear. ----------
const Whip: React.FC<TransitionPresentationComponentProps<NoProps>> = ({
  children,
  presentationDirection,
  presentationProgress: p,
}) => {
  const entering = presentationDirection === 'entering';
  const y = entering ? (1 - p) * 100 : -p * 100;
  const smear = Math.sin(p * Math.PI) * 14;
  return (
    <AbsoluteFill style={{ transform: `translateY(${y}%)`, filter: `blur(${smear}px)` }}>{children}</AbsoluteFill>
  );
};
export const whip = (): TransitionPresentation<NoProps> => ({ component: Whip, props: {} });

// ---------- Circle reveal: next scene opens out of a point (e.g. a clicked button). ----------
type CircleProps = { x: number; y: number };
const CircleReveal: React.FC<TransitionPresentationComponentProps<CircleProps>> = ({
  children,
  presentationDirection,
  presentationProgress: p,
  passedProps: { x, y },
}) => {
  const r = p * 1800;
  if (presentationDirection === 'exiting') {
    const mask = `radial-gradient(circle at ${x}px ${y}px, transparent ${r}px, black ${r + 1}px)`;
    return <AbsoluteFill style={{ maskImage: mask, WebkitMaskImage: mask }}>{children}</AbsoluteFill>;
  }
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: `circle(${r}px at ${x}px ${y}px)` }}>{children}</AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          left: x - r,
          top: y - r,
          width: r * 2,
          height: r * 2,
          borderRadius: '50%',
          border: `3px solid ${theme.accentBright}`,
          boxShadow: `0 0 40px ${theme.accent}, inset 0 0 40px ${theme.accent}`,
          background: 'radial-gradient(circle, transparent 55%, rgba(61, 107, 255, 0.28) 100%)',
          opacity: 1 - p,
        }}
      />
    </AbsoluteFill>
  );
};
export const circleReveal = (props: CircleProps): TransitionPresentation<CircleProps> => ({
  component: CircleReveal,
  props,
});

// ---------- Glitch cut: sliced, jittered, RGB-split swap at the midpoint. ----------
const BANDS = 7;
const Glitch: React.FC<TransitionPresentationComponentProps<NoProps>> = ({
  children,
  presentationDirection,
  presentationProgress: p,
}) => {
  const frame = useCurrentFrame();
  const entering = presentationDirection === 'entering';
  if (entering ? p < 0.5 : p >= 0.5) return null;
  const amt = 1 - Math.abs(p - 0.5) * 2;
  // Idle (settled) — render untouched, otherwise the band clip edges leave hairline seams.
  if (amt <= 0.001) return <AbsoluteFill>{children}</AbsoluteFill>;
  const split = amt * 9;
  const id = `glitch-rgb-${presentationDirection}`;
  return (
    <AbsoluteFill style={{ filter: `url(#${id})` }}>
      <svg width={0} height={0} style={{ position: 'absolute' }}>
        <filter id={id} x="-5%" y="0" width="110%" height="100%" colorInterpolationFilters="sRGB">
          <feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
          <feOffset in="r" dx={split} result="r2" />
          <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g" />
          <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b" />
          <feOffset in="b" dx={-split} result="b2" />
          <feBlend in="r2" in2="g" mode="screen" result="rg" />
          <feBlend in="rg" in2="b2" mode="screen" />
        </filter>
      </svg>
      {new Array(BANDS).fill(null).map((_, i) => {
        const top = (i / BANDS) * 100;
        const bottom = 100 - ((i + 1) / BANDS) * 100;
        const dx = (random(`gl-${frame}-${i}`) - 0.5) * 140 * amt;
        return (
          <AbsoluteFill key={i} style={{ clipPath: `inset(${top}% 0 ${bottom}% 0)`, transform: `translateX(${dx}px)` }}>
            {children}
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};
export const glitch = (): TransitionPresentation<NoProps> => ({ component: Glitch, props: {} });

// ---------- Light sweep: a bright band passes across as the scenes cross-dissolve. ----------
const LightSweep: React.FC<TransitionPresentationComponentProps<NoProps>> = ({
  children,
  presentationDirection,
  presentationProgress: p,
}) => {
  if (presentationDirection === 'exiting') {
    return (
      <AbsoluteFill style={{ opacity: interpolate(p, [0.2, 0.6], [1, 0], clamp) }}>{children}</AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: interpolate(p, [0.4, 0.8], [0, 1], clamp) }}>{children}</AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          top: '-20%',
          bottom: '-20%',
          width: '70%',
          left: `${interpolate(p, [0, 1], [-75, 105])}%`,
          transform: 'rotate(14deg)',
          background:
            'linear-gradient(90deg, transparent 0%, rgba(90, 130, 255, 0.25) 30%, rgba(200, 220, 255, 0.75) 50%, rgba(90, 130, 255, 0.25) 70%, transparent 100%)',
          mixBlendMode: 'screen',
          filter: 'blur(20px)',
        }}
      />
    </AbsoluteFill>
  );
};
export const lightSweep = (): TransitionPresentation<NoProps> => ({ component: LightSweep, props: {} });
