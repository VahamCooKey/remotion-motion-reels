import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { GlassCard, GlowChart, WordReveal, theme } from '@studio/remotion-kit';
import { at, end, toFrames } from '../data/timing';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const TASKS = [
  { title: 'Booking flights', meta: 'SFO → JFK · 2 seats', word: 25, doneWord: 27 },
  { title: 'Fixing bugs', meta: 'PR #482 · tests passing', word: 27, doneWord: 29 },
  { title: 'Running a business', meta: 'Orders · support · payroll', word: 29, doneWord: 32 },
];

// Climbs behind the task rows and ends right under the live counter (top-right of the card).
const TREND = [0.04, 0.12, 0.09, 0.2, 0.17, 0.3, 0.27, 0.42, 0.38, 0.56, 0.72, 1];
const CHART = { width: 800, height: 470, padTop: 104 };

// The trend line reaches the counter on "businesses."
export const BUSINESS_HIT = toFrames(at(31)) + 6;

export const Scene4Tasks: React.FC<{ from: number }> = ({ from }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const abs = frame + from;

  const cardIn = spring({ frame: abs - toFrames(at(25)) + 6, fps, config: { damping: 18 } });
  // On the hit the number locks and turns accent.
  const hit = BUSINESS_HIT;
  const trend = interpolate(abs, [toFrames(at(25)), hit], [0.001, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const count = Math.round(interpolate(trend, [0, 1], [24180, 24532], clamp));
  const t = abs - hit;
  const lit = t >= 0;
  const flare = interpolate(t, [0, 4, 24], [0, 1, 0.35], clamp);
  const jolt = t >= 0 ? interpolate(t, [0, 10], [1, 0], clamp) * Math.sin(t * 3) * 6 : 0;

  return (
    <>
      <div style={{ position: 'absolute', left: theme.margin, right: theme.margin, top: 250 }}>
        <WordReveal
          from={from}
          fontSize={86}
          words={[
            { text: 'Booking', at: at(25) },
            { text: 'flights.', at: at(26) },
            { text: 'Fixing', at: at(27) },
            { text: 'bugs.', at: at(28) },
            { text: 'Running', at: at(29) },
            { text: 'entire', at: at(30) },
            { text: 'businesses.', at: at(31), accent: true },
          ]}
        />
      </div>

      <div
        style={{
          position: 'absolute',
          left: 70,
          right: 70,
          top: 590,
          opacity: cardIn,
          transform: `perspective(1400px) translateY(${(1 - cardIn) * 140}px) rotateX(${(1 - cardIn) * 20}deg)`,
        }}
      >
        <GlassCard glow={lit ? flare * 0.6 : 0} style={{ padding: '30px 34px 0', height: 470 }}>
          <div style={{ position: 'absolute', left: 0, top: 0, opacity: 0.95 }}>
            <GlowChart id="tasks-trend" points={TREND} progress={trend} {...CHART} />
          </div>
          <div style={{ position: 'relative', zIndex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontFamily: theme.fontFamily, fontSize: 18, letterSpacing: 2, color: theme.accentBright }}>
                <span style={{ width: 10, height: 10, borderRadius: 5, background: '#5dff9e', boxShadow: '0 0 10px #5dff9e' }} />
                AUTOPILOT · LIVE
              </div>
              <div style={{ fontFamily: theme.fontFamily, fontSize: 20, color: theme.textMuted, marginTop: 8 }}>Tasks completed by agents</div>
            </div>
            <div
              style={{
                fontFamily: theme.displayFontFamily,
                fontSize: 64,
                fontWeight: lit ? 600 : 400,
                color: lit ? theme.accent : '#fff',
                letterSpacing: -2,
                fontVariantNumeric: 'tabular-nums',
                transform: `translateY(${jolt}px)`,
                textShadow: lit ? `0 0 ${20 + flare * 40}px rgba(61,107,255,${0.4 + flare * 0.5})` : undefined,
              }}
            >
              {count.toLocaleString('en-US')}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 24, position: 'relative', zIndex: 1 }}>
            {TASKS.map((task) => {
              const t = abs - toFrames(at(task.word)) + 2;
              const p = spring({ frame: t, fps, config: { damping: 15 } });
              const prog = interpolate(abs, [toFrames(at(task.word)), toFrames(end(task.doneWord - 1)) + 6], [0, 1], clamp);
              const isDone = prog >= 1;
              return (
                <div
                  key={task.title}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 20,
                    padding: '16px 20px',
                    borderRadius: 18,
                    // Near-opaque so the trend line only ghosts through the row instead of slicing between bar and status.
                    background: 'rgba(8, 20, 70, 0.88)',
                    backdropFilter: 'blur(14px)',
                    WebkitBackdropFilter: 'blur(14px)',
                    border: `1px solid ${isDone ? theme.glassBorder : 'rgba(255,255,255,0.06)'}`,
                    opacity: p,
                    transform: `translateX(${(1 - p) * -60}px)`,
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: theme.fontFamily, fontSize: 24, fontWeight: 500, color: '#fff' }}>{task.title}</div>
                    <div style={{ fontFamily: theme.fontFamily, fontSize: 17, color: theme.textMuted, marginTop: 2 }}>{task.meta}</div>
                  </div>
                  <div style={{ width: 200, height: 6, borderRadius: 3, background: 'rgba(120,150,255,0.18)' }}>
                    <div style={{ width: `${prog * 100}%`, height: '100%', borderRadius: 3, background: theme.accent, boxShadow: `0 0 10px ${theme.accent}` }} />
                  </div>
                  <div
                    style={{
                      width: 96,
                      textAlign: 'right',
                      fontFamily: theme.fontFamily,
                      fontSize: 18,
                      fontWeight: 600,
                      color: isDone ? theme.accentBright : theme.textMuted,
                    }}
                  >
                    {isDone ? 'DONE ✓' : 'RUNNING'}
                  </div>
                </div>
              );
            })}
          </div>
        </GlassCard>
      </div>

      <div style={{ position: 'absolute', left: theme.margin, right: theme.margin, top: 1110 }}>
        <WordReveal
          from={from}
          fontSize={112}
          words={[
            { text: 'On', at: at(32) },
            { text: 'their', at: at(33) },
            { text: 'own.', at: at(34), accent: true },
          ]}
        />
      </div>
    </>
  );
};
