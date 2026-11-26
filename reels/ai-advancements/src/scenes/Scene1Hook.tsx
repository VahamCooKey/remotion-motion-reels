import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { getLength } from '@remotion/paths';
import {
  BrandPill,
  GlowChart,
  GridColumns,
  MetricPill,
  RevealAt,
  SmallText,
  WordReveal,
  leaveUp,
  theme,
} from '@studio/remotion-kit';
import { LEAD, SCENES, at, toFrames } from '../data/timing';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

// Flat Jan→Jul, then a near-vertical climb that ends right under "exploded.".
const POINTS = [0.05, 0.07, 0.06, 0.08, 0.07, 0.09, 0.08, 0.1, 0.2, 0.42, 0.7, 1.0];
const CHART = { left: 0, top: 540, width: 900, height: 760, padTop: 50 };
const AGENTS_INDEX = 8;

// Share of the drawn path length up to the "Agents" point (same geometry GlowChart uses).
const pathTo = (n: number) => {
  const plotH = CHART.height - CHART.padTop - 70;
  return POINTS.slice(0, n)
    .map((v, i) => `${i === 0 ? 'M' : 'L'} ${(i / (POINTS.length - 1)) * CHART.width} ${CHART.padTop + (1 - v) * plotH}`)
    .join(' ');
};
const AGENTS_SHARE = getLength(pathTo(AGENTS_INDEX + 1)) / getLength(pathTo(POINTS.length));
const LAUNCH = toFrames(at(7)); // "exploded." — the line takes off from the Agents point
const RISE = 14; // frames for the climb from Agents to the word

export const HIT_SECONDS = (LAUNCH + RISE) / 30;

export const Scene1Hook: React.FC<{ from: number }> = ({ from }) => {
  const frame = useCurrentFrame();
  const abs = frame + from;
  const hit = toFrames(HIT_SECONDS);

  // Steady, un-eased draw to the Agents point, then it rockets up into the word on "exploded."
  const progress =
    abs < LAUNCH
      ? interpolate(abs, [LEAD, LAUNCH], [0, AGENTS_SHARE], clamp)
      : interpolate(abs, [LAUNCH, hit], [AGENTS_SHARE, 1], { ...clamp, easing: Easing.bezier(0.4, 0.15, 0.8, 0.7) });
  // Blocks lift out top-to-bottom, a few frames apart, as the next scene rises in.
  const exit = (i: number) => leaveUp(abs, SCENES[1].from, i, { gap: 1.2, duration: 6, distance: 70 });

  // Grid and chart build in during the silent lead-in, before the VO starts.
  const chartIn = interpolate(abs, [2, LEAD], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const buildIn: React.CSSProperties = { opacity: chartIn, transform: `translateY(${(1 - chartIn) * 30}px)` };

  const releases = Math.round(interpolate(progress, [0, AGENTS_SHARE, 1], [12, 60, 340], clamp));
  const t = abs - hit;
  // On the hit the head dot turns blue and blooms with the word, then settles.
  const headBlue = interpolate(t, [0, 3], [0, 1], clamp);
  const headFlash = interpolate(t, [0, 3, 24], [0, 1, 0], { ...clamp, easing: Easing.out(Easing.quad) });

  return (
    <>
      <div style={{ position: 'absolute', inset: 0, ...exit(5) }}>
        <div style={{ position: 'absolute', inset: 0, opacity: chartIn }}>
          <GridColumns top={560} bottom={150} />
        </div>
      </div>
      <div style={{ position: 'absolute', left: theme.margin, right: theme.margin, top: 236 }}>
        <div style={exit(0)}>
          <RevealAt at={0} from={from}>
            <BrandPill name="AI" accentSuffix=" · 2026 recap" />
          </RevealAt>
        </div>
        <div style={{ marginTop: 34, ...exit(1) }}>
          <RevealAt at={0.12} from={from}>
            <SmallText style={{ fontSize: 30, color: 'rgba(235,240,255,0.85)' }}>This year in AI —</SmallText>
          </RevealAt>
        </div>
        <div style={{ marginTop: 12, ...exit(2) }}>
          <WordReveal
            from={from}
            fontSize={100}
            words={[
              { text: 'AI', at: at(0) },
              { text: "didn't", at: at(1) },
              { text: 'just', at: at(2) },
              { text: 'improve', at: at(3) },
            ]}
          />
        </div>
        <div style={exit(3)}>
          <WordReveal
            from={from}
            fontSize={100}
            words={[
              { text: 'this', at: at(4) },
              { text: 'year.', at: at(5) },
              { text: 'It', at: at(6) },
              { text: 'exploded.', at: at(7), accent: true, hit: HIT_SECONDS },
            ]}
          />
        </div>
      </div>

      <div style={{ position: 'absolute', left: theme.margin, top: 720, ...exit(4) }}>
        <RevealAt at={0.25} from={from} y={16}>
          <div style={{ fontFamily: theme.fontFamily, fontSize: 18, letterSpacing: 2, color: theme.textMuted }}>MODEL RELEASES</div>
          <div
            style={{
              fontFamily: theme.displayFontFamily,
              fontSize: 96,
              fontWeight: t >= 0 ? 600 : 300,
              letterSpacing: -3,
              lineHeight: 1.05,
              color: t >= 0 ? theme.accent : theme.textPrimary,
              textShadow: t >= 0 ? `0 0 40px rgba(61,107,255,0.6)` : undefined,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {releases}
          </div>
        </RevealAt>
        <RevealAt at={HIT_SECONDS - 0.1} from={from} y={16} style={{ marginTop: 18 }}>
          <MetricPill value="Off the charts" />
        </RevealAt>
      </div>

      <div style={{ position: 'absolute', left: CHART.left, top: CHART.top, ...exit(5) }}>
        <div style={buildIn}>
          <GlowChart
            id="hook"
            points={POINTS}
            progress={progress}
            width={CHART.width}
            height={CHART.height}
            padTop={CHART.padTop}
            labels={['Jan', 'Mar', 'May', 'Jul', 'Sep', 'Nov']}
            tooltip={{ index: 8, value: 'Agents' }}
            headBlue={headBlue}
            headFlash={headFlash}
          />
        </div>
      </div>

    </>
  );
};
