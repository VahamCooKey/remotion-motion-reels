import React, { useMemo } from 'react';
import { evolvePath, getLength, getPointAtLength } from '@remotion/paths';
import { interpolate, interpolateColors } from 'remotion';
import { theme } from '../theme';
import { TooltipPill } from './Pills';

// Line chart that draws itself: glowing stroke, dot-matrix area fill, a live
// head dot, and an optional tooltip that pops when the line reaches a point.
export const GlowChart: React.FC<{
  id: string;
  points: number[];
  progress: number;
  width: number;
  height: number;
  labels?: string[];
  tooltip?: { index: number; value: string };
  padTop?: number;
  /** 0→1 turns the head dot from white to accent blue. */
  headBlue?: number;
  /** Extra glow bloom on the head dot (0 = resting). */
  headFlash?: number;
}> = ({ id, points, progress, width, height, labels = [], tooltip, padTop = 110, headBlue = 0, headFlash = 0 }) => {
  const padBottom = labels.length ? 70 : 10;
  const plotH = height - padTop - padBottom;

  const coords = useMemo(
    () =>
      points.map((v, i) => ({
        x: (i / (points.length - 1)) * width,
        y: padTop + (1 - v) * plotH,
      })),
    [points, width, plotH, padTop]
  );
  const d = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x} ${c.y}`).join(' ');
  const length = getLength(d);
  const p = Math.max(0.001, Math.min(1, progress));
  const evolved = evolvePath(p, d);
  const head = getPointAtLength(d, length * p) ?? coords[0];
  const area = `${d} L ${width} ${height - padBottom} L 0 ${height - padBottom} Z`;

  const tipPoint = tooltip ? coords[tooltip.index] : null;
  const tipShow = tipPoint
    ? interpolate(head.x, [tipPoint.x - 10, tipPoint.x + 30], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  return (
    <div style={{ position: 'relative', width, height }}>
      <svg width={width} height={height} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        <defs>
          <linearGradient id={`${id}-area`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={theme.accent} stopOpacity={0.55} />
            <stop offset="100%" stopColor={theme.accent} stopOpacity={0} />
          </linearGradient>
          <pattern id={`${id}-dots`} width={9} height={9} patternUnits="userSpaceOnUse">
            <circle cx={4.5} cy={4.5} r={2.1} fill="#fff" />
          </pattern>
          <mask id={`${id}-mask`}>
            <path d={area} fill={`url(#${id}-area)`} />
          </mask>
          <clipPath id={`${id}-clip`}>
            <rect x={0} y={0} width={head.x} height={height} />
          </clipPath>
          <filter id={`${id}-glow`} x="-20%" y="-50%" width="140%" height="200%">
            <feGaussianBlur stdDeviation={14} />
          </filter>
        </defs>

        <g clipPath={`url(#${id}-clip)`}>
          <path d={area} fill={`url(#${id}-area)`} opacity={0.6} />
          <rect
            x={0}
            y={0}
            width={width}
            height={height}
            fill={`url(#${id}-dots)`}
            mask={`url(#${id}-mask)`}
            opacity={0.8}
            style={{ mixBlendMode: 'screen' }}
          />
        </g>

        <path
          d={d}
          fill="none"
          stroke={theme.accent}
          strokeWidth={14}
          strokeDasharray={evolved.strokeDasharray}
          strokeDashoffset={evolved.strokeDashoffset}
          filter={`url(#${id}-glow)`}
          opacity={0.9}
        />
        <path
          d={d}
          fill="none"
          stroke={theme.accentBright}
          strokeWidth={5}
          strokeLinejoin="round"
          strokeDasharray={evolved.strokeDasharray}
          strokeDashoffset={evolved.strokeDashoffset}
        />
        {tipPoint && tipShow > 0 ? (
          <line
            x1={tipPoint.x}
            x2={tipPoint.x}
            y1={tipPoint.y}
            y2={height - padBottom}
            stroke="rgba(160, 190, 255, 0.35)"
            strokeDasharray="4 6"
            opacity={tipShow}
          />
        ) : null}
        {tipPoint && tipShow > 0 ? (
          <g opacity={tipShow}>
            <circle cx={tipPoint.x} cy={tipPoint.y} r={20} fill={theme.accent} opacity={0.4} filter={`url(#${id}-glow)`} />
            <circle cx={tipPoint.x} cy={tipPoint.y} r={8 * tipShow} fill="#fff" stroke={theme.accentBright} strokeWidth={3} />
          </g>
        ) : null}
        <circle
          cx={head.x}
          cy={head.y}
          r={26 + headFlash * 34}
          fill={theme.accent}
          opacity={0.35 + headFlash * 0.55}
          filter={`url(#${id}-glow)`}
        />
        <circle cx={head.x} cy={head.y} r={9 + headFlash * 3} fill={interpolateColors(headBlue, [0, 1], ['#ffffff', theme.accent])} />
        <circle cx={head.x} cy={head.y} r={9 + headFlash * 3} fill="none" stroke={theme.accentBright} strokeWidth={4} />
      </svg>

      {tipPoint ? (
        <div
          style={{
            position: 'absolute',
            left: tipPoint.x,
            top: tipPoint.y - 16,
            transform: `translate(-50%, -100%) scale(${0.6 + tipShow * 0.4})`,
            transformOrigin: 'bottom center',
            opacity: tipShow,
          }}
        >
          <TooltipPill value={tooltip!.value} />
        </div>
      ) : null}

      {labels.length ? (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 18,
            display: 'flex',
            justifyContent: 'space-between',
            fontFamily: theme.fontFamily,
            fontSize: 22,
            color: 'rgba(170, 195, 255, 0.4)',
            padding: '0 40px',
          }}
        >
          {labels.map((l) => (
            <span key={l}>{l}</span>
          ))}
        </div>
      ) : null}
    </div>
  );
};
