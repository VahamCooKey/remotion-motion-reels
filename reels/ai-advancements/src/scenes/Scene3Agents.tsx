import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { noise2D } from '@remotion/noise';
import {
  ClickRipple,
  CTAPill,
  Cursor,
  RevealAt,
  SmallText,
  WordReveal,
  clickState,
  cursorAt,
  theme,
} from '@studio/remotion-kit';
import { AGENTS_CLICK, at, end, toFrames } from '../data/timing';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const STEPS = [
  { label: 'Read the brief', word: 19 },
  { label: 'Plan 6 steps', word: 21 },
  { label: 'Call 3 tools', word: 22 },
  { label: 'Verify + ship', word: 24 },
];

const Phone: React.FC<{ abs: number }> = ({ abs }) => {
  const { fps } = useVideoConfig();
  const done = STEPS.filter((s) => abs >= toFrames(at(s.word))).length;
  const bar = interpolate(abs, [toFrames(at(19)), toFrames(end(24))], [0.04, 1], clamp);

  return (
    <div
      style={{
        width: 470,
        height: 940,
        borderRadius: 72,
        padding: 14,
        background: 'linear-gradient(135deg, #3a4150 0%, #0c0f16 40%, #1b2030 100%)',
        boxShadow: '0 0 0 2px rgba(160,180,255,0.25), 0 60px 120px rgba(0,0,20,0.8), 0 0 80px rgba(61,107,255,0.35)',
      }}
    >
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          borderRadius: 60,
          overflow: 'hidden',
          background: 'linear-gradient(180deg, #0a1f6e 0%, #041040 55%, #020822 100%)',
          padding: '90px 34px 0',
        }}
      >
        <div style={{ position: 'absolute', top: 22, left: '50%', width: 130, height: 36, marginLeft: -65, borderRadius: 20, background: '#000' }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontFamily: theme.fontFamily, fontSize: 20, color: theme.accentBright }}>
          <span style={{ width: 12, height: 12, borderRadius: 6, background: '#5dff9e', boxShadow: '0 0 12px #5dff9e', opacity: 0.6 + 0.4 * Math.sin(abs / 3) }} />
          Agent · running
        </div>
        <div style={{ fontFamily: theme.displayFontFamily, fontSize: 44, fontWeight: 400, color: '#fff', marginTop: 14, letterSpacing: -1.2, lineHeight: 1.05 }}>
          Fix checkout bug & deploy
        </div>
        <div style={{ marginTop: 26, height: 8, borderRadius: 4, background: 'rgba(120,150,255,0.18)' }}>
          <div style={{ width: `${bar * 100}%`, height: '100%', borderRadius: 4, background: theme.accent, boxShadow: `0 0 16px ${theme.accent}` }} />
        </div>
        <div style={{ marginTop: 36, display: 'flex', flexDirection: 'column', gap: 18 }}>
          {STEPS.map((s, i) => {
            const t = abs - toFrames(at(s.word));
            const p = spring({ frame: t, fps, config: { damping: 15 } });
            const isDone = i < done;
            return (
              <div
                key={s.label}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  padding: '18px 20px',
                  borderRadius: 20,
                  background: isDone ? 'rgba(61,107,255,0.22)' : 'rgba(255,255,255,0.04)',
                  border: `1px solid ${isDone ? theme.glassBorder : 'rgba(255,255,255,0.06)'}`,
                  opacity: 0.35 + p * 0.65,
                  transform: `translateX(${(1 - p) * 40}px)`,
                }}
              >
                <span
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 17,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: isDone ? theme.accent : 'transparent',
                    border: isDone ? 'none' : '2px solid rgba(150,175,255,0.35)',
                    boxShadow: isDone ? `0 0 14px ${theme.accent}` : 'none',
                    transform: `scale(${isDone ? 0.7 + p * 0.3 : 1})`,
                  }}
                >
                  {isDone ? (
                    <svg width={18} height={18} viewBox="0 0 24 24">
                      <path d="M5 12.5l4.5 4.5L19 7.5" stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" />
                    </svg>
                  ) : null}
                </span>
                <span style={{ fontFamily: theme.fontFamily, fontSize: 24, color: '#fff' }}>{s.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// "Meet the agents" button: fixed spot so the cursor and the circle-reveal transition can aim at it.
const CTA_POS = { left: theme.margin, top: 1110 };
export const CTA_CENTER = { x: CTA_POS.left + 148, y: CTA_POS.top + 28 };

// Cursor press on "Meet the agents" (a few frames before the circle reveal opens).
export const AGENTS_PRESS = AGENTS_CLICK - 3;

export const Scene3Agents: React.FC<{ from: number }> = ({ from }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const abs = frame + from;

  const strike = interpolate(abs, [toFrames(at(17)) + 4, toFrames(end(17))], [0, 1], clamp);
  const phoneIn = spring({ frame: abs - toFrames(at(18)), fps, config: { damping: 18, mass: 1.1 } });
  const floatY = noise2D('phone', abs / 60, 0) * 12;

  // Cursor glides in on "get things", hovers the button, clicks on "done." → circle reveal into scene 4.
  const click = AGENTS_PRESS;
  const target = { x: CTA_CENTER.x + 24, y: CTA_CENTER.y + 8 };
  const cursor = cursorAt(abs, [
    [click - 30, 1180, 1440],
    [click - 11, target.x, target.y],
  ]);
  const { hover, press } = clickState(abs, click - 12, click);
  const cursorIn = interpolate(abs, [click - 30, click - 24], [0, 1], clamp);

  return (
    <>
      <div style={{ position: 'absolute', left: theme.margin, right: theme.margin, top: 250 }}>
        <div style={{ position: 'relative', display: 'inline-block', opacity: interpolate(strike, [0, 1], [1, 0.45]) }}>
          <WordReveal
            from={from}
            fontSize={100}
            words={[
              { text: 'Forget', at: at(16) },
              { text: 'assistants.', at: at(17) },
            ]}
          />
          {/* Spans both words; sits at x-height middle. */}
          <div
            style={{
              position: 'absolute',
              left: -6,
              top: '57%',
              height: 7,
              width: `calc(${strike} * (100% + 12px))`,
              background: theme.accent,
              boxShadow: `0 0 18px ${theme.accent}`,
              borderRadius: 4,
            }}
          />
        </div>
        <WordReveal
          from={from}
          fontSize={100}
          maxWidth={600}
          words={[
            { text: 'Meet', at: at(18) },
            { text: 'agents', at: at(19), accent: true },
            { text: 'that', at: at(20) },
            { text: 'actually', at: at(21) },
            { text: 'get', at: at(22) },
            { text: 'things', at: at(23) },
            { text: 'done.', at: at(24) },
          ]}
        />
      </div>

      <div style={{ position: 'absolute', left: theme.margin, top: 1000, width: 420 }}>
        <RevealAt at={at(20)} from={from}>
          <SmallText style={{ maxWidth: 400 }}>They plan, use tools, check their own work — and finish the job.</SmallText>
        </RevealAt>
      </div>
      <div style={{ position: 'absolute', ...CTA_POS }}>
        <RevealAt at={at(21)} from={from}>
          <CTAPill label="Meet the agents" hover={hover} press={press} />
        </RevealAt>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 590,
          top: 560,
          opacity: phoneIn,
          transform: `perspective(1600px) translateY(${(1 - phoneIn) * 500 + floatY}px) rotateY(-22deg) rotateX(8deg) rotateZ(${8 - (1 - phoneIn) * 10}deg)`,
          transformOrigin: 'center',
        }}
      >
        <Phone abs={abs} />
      </div>

      <ClickRipple x={target.x} y={target.y} t={abs - click} />
      <Cursor x={cursor.x} y={cursor.y} press={press} opacity={cursorIn} />
    </>
  );
};
