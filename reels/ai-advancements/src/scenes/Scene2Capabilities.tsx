import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { evolvePath } from '@remotion/paths';
import {
  GlassCard,
  GlitchText,
  RevealAt,
  WordReveal,
  theme,
} from '@studio/remotion-kit';
import { at, end, toFrames } from '../data/timing';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

// Dot-matrix "image" with a scan line and a detection box that locks on.
const VisionViz: React.FC<{ t: number }> = ({ t }) => {
  const scanY = interpolate(t, [0, 24], [0, 220], clamp);
  const lock = interpolate(t, [18, 28], [0, 1], clamp);
  return (
    <div style={{ position: 'relative', height: 230 }}>
      <svg width="100%" height={230} viewBox="0 0 250 230">
        {new Array(14 * 13).fill(null).map((_, i) => {
          const x = (i % 14) * 18 + 8;
          const y = Math.floor(i / 14) * 18 + 8;
          const inShape = Math.hypot(x - 125, (y - 100) * 1.15) < 62;
          return <circle key={i} cx={x} cy={y} r={inShape ? 4 : 2.2} fill={inShape ? '#7fa2ff' : 'rgba(140,170,255,0.25)'} />;
        })}
        <rect x={0} y={scanY} width={250} height={3} fill="#9fb8ff" opacity={1 - lock} />
        <rect
          x={125 - 70 - (1 - lock) * 30}
          y={100 - 60 - (1 - lock) * 30}
          width={140 + (1 - lock) * 60}
          height={120 + (1 - lock) * 60}
          rx={8}
          fill="none"
          stroke={theme.accentBright}
          strokeWidth={3}
          opacity={lock}
        />
      </svg>
      <div style={{ position: 'absolute', left: 58, top: 12, opacity: lock, fontFamily: theme.monoFontFamily, fontSize: 15, color: '#fff', background: theme.accent, padding: '3px 8px', borderRadius: 6 }}>
        object · 0.98
      </div>
    </div>
  );
};

const NODES = [
  { x: 40, y: 190 },
  { x: 110, y: 120 },
  { x: 60, y: 50 },
  { x: 190, y: 70 },
  { x: 210, y: 180 },
];
const EDGES = [[0, 1], [1, 2], [1, 3], [3, 4], [2, 3]];

const ReasonViz: React.FC<{ t: number }> = ({ t }) => (
  <svg width="100%" height={230} viewBox="0 0 250 230">
    {EDGES.map(([a, b], i) => {
      const d = `M ${NODES[a].x} ${NODES[a].y} L ${NODES[b].x} ${NODES[b].y}`;
      const p = interpolate(t, [i * 4, i * 4 + 10], [0.001, 1], clamp);
      const e = evolvePath(p, d);
      return <path key={i} d={d} stroke={theme.accentBright} strokeWidth={3} strokeDasharray={e.strokeDasharray} strokeDashoffset={e.strokeDashoffset} />;
    })}
    {NODES.map((n, i) => {
      const on = interpolate(t, [i * 4, i * 4 + 6], [0, 1], clamp);
      return (
        <g key={i}>
          <circle cx={n.x} cy={n.y} r={22} fill={theme.accent} opacity={0.25 * on} />
          <circle cx={n.x} cy={n.y} r={10 * on} fill={i === 4 ? '#fff' : theme.accentBright} />
        </g>
      );
    })}
  </svg>
);

const CODE = [
  { w: 0.55, c: '#7fa2ff' },
  { w: 0.8, c: 'rgba(230,236,255,0.8)', i: 1 },
  { w: 0.6, c: 'rgba(230,236,255,0.55)', i: 1 },
  { w: 0.72, c: '#7fa2ff', i: 2 },
  { w: 0.4, c: 'rgba(230,236,255,0.55)', i: 2 },
  { w: 0.66, c: 'rgba(230,236,255,0.8)', i: 1 },
  { w: 0.3, c: '#7fa2ff' },
];

const CodeViz: React.FC<{ t: number }> = ({ t }) => (
  <div style={{ height: 230, paddingTop: 10, display: 'flex', flexDirection: 'column', gap: 16 }}>
    {CODE.map((l, i) => {
      const w = interpolate(t, [i * 3, i * 3 + 6], [0, l.w], clamp);
      return (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, paddingLeft: (l.i ?? 0) * 22 }}>
          <span style={{ fontFamily: theme.monoFontFamily, fontSize: 13, color: 'rgba(150,175,255,0.4)', width: 16 }}>{i + 1}</span>
          <div style={{ height: 11, borderRadius: 6, width: `${w * 100}%`, background: l.c }} />
        </div>
      );
    })}
  </div>
);

const CARDS = [
  { label: 'Vision', title: 'Sees', word: 9, Viz: VisionViz, num: ['01', '01'] },
  { label: 'Reasoning', title: 'Reasons', word: 11, Viz: ReasonViz, num: ['02', '03'] },
  { label: 'Code', title: 'Codes', word: 13, Viz: CodeViz, num: ['03', '02'], lead: 12 },
];

const CARD_W = 306;
const GAP = 22;
const STEP = (CARD_W + GAP) / 2;

export const Scene2Capabilities: React.FC<{ from: number }> = ({ from }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const abs = frame + from;

  const timerStart = toFrames(at(14));
  const secs = interpolate(abs, [timerStart, toFrames(end(15))], [0, 0.84], clamp);

  // Sees rises centre → it slides left and Reasons rises beside it → both part and Codes rises in the middle.
  // Each card rises only after the others have started clearing its slot, so they never overlap.
  // `lead` brings a card in ahead of its word (Codes lands ~0.4s early).
  const starts = CARDS.map((c) => toFrames(at(c.word)) - 3 - (c.lead ?? 0));
  const RISE_DELAY = [0, 6, 7];
  const move = { damping: 18, mass: 0.7 };
  const m1 = spring({ frame: abs - starts[1], fps, config: move });
  const m2 = spring({ frame: abs - starts[2], fps, config: move });
  const centers = [540 - STEP * m1 - STEP * m2, 540 + STEP + STEP * m2, 540];
  const glitchT = abs - (starts[2] + 14);

  return (
    <>
      <div style={{ position: 'absolute', left: theme.margin, right: theme.margin, top: 250 }}>
        <RevealAt at={at(8) - 0.05} from={from}>
          <div style={{ fontFamily: theme.fontFamily, fontSize: 28, color: 'rgba(235,240,255,0.85)' }}>One model. Every skill.</div>
        </RevealAt>
        <div style={{ marginTop: 16 }}>
          <WordReveal
            from={from}
            fontSize={108}
            maxWidth={820}
            words={[
              { text: 'It', at: at(8) },
              { text: 'sees.', at: at(9) },
              { text: 'It', at: at(10) },
              { text: 'reasons.', at: at(11) },
              { text: 'It', at: at(12) },
              { text: 'codes.', at: at(13), accent: true },
            ]}
          />
        </div>
      </div>

      {CARDS.map(({ label, title, Viz, num }, i) => {
        const t = abs - starts[i] - RISE_DELAY[i];
        const p = spring({ frame: t, fps, config: { damping: 14, mass: 0.8 } });
        // Each card flares as it lands; Codes (the last) stays lit.
        const glow = interpolate(t, [0, 5, 30], [0, 1, i === 2 ? 0.85 : 0.2], clamp);
        const enter = `translateY(${(1 - p) * 180}px)`;
        return (
          <div
            key={label}
            style={{
              position: 'absolute',
              top: 640,
              left: centers[i] - CARD_W / 2,
              width: CARD_W,
              opacity: p,
              filter: p < 0.99 ? `blur(${(1 - p) * 10}px)` : undefined,
              transform: enter,
              zIndex: i === 2 ? 2 : 1,
            }}
          >
            <GlassCard glow={glow} style={{ padding: '26px 24px', height: 420 }}>
              <div style={{ fontFamily: theme.fontFamily, fontSize: 16, letterSpacing: 2, textTransform: 'uppercase', color: theme.accentBright }}>
                <GlitchText from={num[0]} to={num[1]} t={num[0] === num[1] ? -1 : glitchT} /> · {label}
              </div>
              <div style={{ fontFamily: theme.displayFontFamily, fontSize: 46, fontWeight: 400, color: theme.textPrimary, margin: '6px 0 18px', letterSpacing: -1.5 }}>
                {title}
              </div>
              <Viz t={t} />
            </GlassCard>
          </div>
        );
      })}

      <div style={{ position: 'absolute', left: theme.margin, right: theme.margin, top: 1120, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <WordReveal
          from={from}
          fontSize={84}
          words={[
            { text: 'In', at: at(14) },
            { text: 'seconds.', at: at(15), accent: true },
          ]}
        />
        <RevealAt at={at(14)} from={from} y={20}>
          <GlassCard style={{ padding: '18px 30px', borderRadius: 20 }}>
            <div style={{ fontFamily: theme.fontFamily, fontSize: 16, letterSpacing: 2, color: theme.textMuted }}>RESPONSE TIME</div>
            <div style={{ fontFamily: theme.displayFontFamily, fontSize: 58, fontWeight: 400, color: theme.textPrimary, fontVariantNumeric: 'tabular-nums' }}>
              {secs.toFixed(2)}s
            </div>
          </GlassCard>
        </RevealAt>
      </div>
    </>
  );
};
