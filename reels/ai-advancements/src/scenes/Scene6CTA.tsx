import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { noise2D } from '@remotion/noise';
import {
  ClickRipple,
  CTAPill,
  Cursor,
  GlassCard,
  InstagramIcon,
  LineRibbon,
  RevealAt,
  WordReveal,
  clickState,
  cursorAt,
  theme,
} from '@studio/remotion-kit';
import { at, toFrames } from '../data/timing';
import { BRAND } from '../data/brand';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

// Tilted orbit rings drawn in two passes: the far half behind the sphere, the near half
// (local y > 0) in front of it, so the rings wrap around the core. Satellites switch
// pass as they come round.
const RINGS = [0, 1, 2].map((r) => ({
  rot: -18 + r * 24,
  rx: 300 + r * 40,
  ry: 70 + r * 18,
  stroke: r === 1 ? theme.accentBright : r === 2 ? 'rgba(170,195,255,0.75)' : 'rgba(140,170,255,0.45)',
  width: r === 1 ? 2.5 : r === 2 ? 3.5 : 1.8,
  dash: r === 2 ? '0.1 13' : undefined,
  dot: r === 1 ? 8 : 5,
  phase: r * 120,
}));

const Orbits: React.FC<{ spin: number; half: 'back' | 'front' }> = ({ spin, half }) => (
  <svg width={760} height={520} style={{ position: 'absolute', inset: 0 }}>
    <defs>
      <clipPath id={`orbit-${half}`}>
        <rect x={-600} y={half === 'front' ? 0 : -400} width={1200} height={400} />
      </clipPath>
    </defs>
    {RINGS.map((ring, r) => {
      const a = ((spin + ring.phase) * Math.PI) / 180;
      const cy = Math.sin(a) * ring.ry;
      const dotHere = half === 'front' ? cy > 0 : cy <= 0;
      return (
        <g key={r} transform={`translate(380 260) rotate(${ring.rot})`}>
          <ellipse
            rx={ring.rx}
            ry={ring.ry}
            fill="none"
            stroke={ring.stroke}
            strokeWidth={ring.width}
            strokeDasharray={ring.dash}
            strokeLinecap="round"
            clipPath={`url(#orbit-${half})`}
          />
          {dotHere ? (
            <circle
              cx={Math.cos(a) * ring.rx}
              cy={cy}
              r={ring.dot}
              fill="#fff"
              style={{ filter: `drop-shadow(0 0 10px ${theme.accent})` }}
            />
          ) : null}
        </g>
      );
    })}
  </svg>
);

const Core: React.FC<{ abs: number; flash: number }> = ({ abs, flash }) => {
  const size = 360;
  const spin = abs * 0.9;
  const breathe = 1 + noise2D('core', abs / 40, 0) * 0.02 + flash * 0.06;
  return (
    <div style={{ position: 'relative', width: 760, height: 520 }}>
      {/* Halo as a radial gradient — a huge box-shadow blur renders in tiles with hard edges. */}
      <div
        style={{
          position: 'absolute',
          left: 380 - 520,
          top: 260 - 520,
          width: 1040,
          height: 1040,
          background: `radial-gradient(circle closest-side, rgba(61,107,255,${0.5 + flash * 0.4}) 32%, rgba(61,107,255,${0.2 + flash * 0.22}) 52%, rgba(61,107,255,0) 100%)`,
        }}
      />
      <Orbits spin={spin} half="back" />
      <div
        style={{
          position: 'absolute',
          left: 380 - size / 2,
          top: 260 - size / 2,
          width: size,
          height: size,
          borderRadius: '50%',
          transform: `scale(${breathe})`,
          background:
            'radial-gradient(circle at 34% 28%, #eaf0ff 0%, #8fb0ff 10%, #3d6bff 34%, #1433b0 62%, #06124a 88%, #020822 100%)',
          boxShadow: 'inset -30px -40px 80px rgba(0,5,40,0.7)',
        }}
      />
      <Orbits spin={spin} half="front" />
    </div>
  );
};

// Profile card with the follow button; the cursor aims at the button centre.
const CARD = { left: 130, top: 1040, width: 820, height: 124 };
const FOLLOW_CENTER = { x: CARD.left + CARD.width - 26 - 150, y: CARD.top + CARD.height / 2 };

// Cursor clicks Follow on "up?".
export const FOLLOW_CLICK = toFrames(at(53)) + 5;

export const Scene6CTA: React.FC<{ from: number }> = ({ from }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const abs = frame + from;

  const coreIn = spring({ frame, fps, config: { damping: 20, mass: 1.2 } });
  const flash = interpolate(abs - toFrames(at(49)), [0, 4, 30], [0, 1, 0.25], clamp);

  // Cursor comes in on "Are you", hovers on "keeping", clicks on "up?".
  const click = FOLLOW_CLICK;
  const target = { x: FOLLOW_CENTER.x + 30, y: FOLLOW_CENTER.y + 8 };
  const cursor = cursorAt(abs, [
    [click - 32, 1160, 1460],
    [click - 12, target.x, target.y],
  ]);
  const { hover, press, clicked } = clickState(abs, click - 13, click);
  const cursorIn = interpolate(abs, [click - 32, click - 26], [0, 1], clamp);
  const doneGlow = interpolate(abs - click, [0, 5, 40], [0, 1, 0.45], clamp);

  return (
    <>
      <div style={{ position: 'absolute', left: -60, top: 290, opacity: 0.45 }}>
        <LineRibbon id="cta" width={1200} height={300} time={abs / 18} amplitude={0.5} lines={48} />
      </div>

      <div
        style={{
          position: 'absolute',
          left: 160,
          top: 180,
          opacity: coreIn,
          transform: `translateY(${(1 - coreIn) * 120}px) scale(${0.8 + coreIn * 0.2})`,
        }}
      >
        <Core abs={abs} flash={flash} />
      </div>

      {/* Dark backing so the headline keeps contrast over the aurora. */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 640,
          height: 440,
          background: 'radial-gradient(ellipse 55% 50% at 50% 50%, rgba(2, 8, 35, 0.7) 0%, rgba(2, 8, 35, 0.35) 55%, transparent 80%)',
        }}
      />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 720, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <WordReveal
          from={from}
          fontSize={92}
          align="center"
          maxWidth={900}
          words={[
            { text: 'This', at: at(43) },
            { text: "isn't", at: at(44) },
            { text: 'the', at: at(45) },
            { text: 'future.', at: at(46) },
            { text: "It's", at: at(47) },
            { text: 'already', at: at(48) },
            { text: 'here.', at: at(49), accent: true },
          ]}
        />
        <div style={{ marginTop: 26 }}>
          <WordReveal
            from={from}
            fontSize={50}
            align="center"
            weight={400}
            color="rgba(225, 233, 255, 0.85)"
            words={[
              { text: 'Are', at: at(50) },
              { text: 'you', at: at(51) },
              { text: 'keeping', at: at(52) },
              { text: 'up?', at: at(53), accent: true },
            ]}
          />
        </div>
      </div>

      <div style={{ position: 'absolute', ...CARD }}>
        <RevealAt at={at(50) - 0.15} from={from} y={40}>
          <GlassCard
            glow={doneGlow * 0.7}
            style={{ height: CARD.height, padding: '0 26px 0 24px', display: 'flex', alignItems: 'center', gap: 20, borderRadius: 999 }}
          >
            <div
              style={{
                width: 76,
                height: 76,
                borderRadius: '50%',
                flexShrink: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: `radial-gradient(circle at 35% 30%, ${theme.accentBright}, ${theme.accent} 55%, #0d2366)`,
                boxShadow: `0 0 24px rgba(61,107,255,0.7)`,
              }}
            >
              <InstagramIcon size={36} color="#fff" />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: theme.displayFontFamily, fontSize: 32, fontWeight: 600, color: '#fff', letterSpacing: -0.5 }}>
                {BRAND.name}
              </div>
              <div style={{ fontFamily: theme.fontFamily, fontSize: 20, color: theme.textMuted, marginTop: 2 }}>@{BRAND.instagram}</div>
            </div>
            <CTAPill label={clicked ? 'Following' : 'Follow for more'} hover={clicked ? 0 : hover} press={press} done={clicked} glow={doneGlow} />
          </GlassCard>
        </RevealAt>
      </div>

      <ClickRipple x={target.x} y={target.y} t={abs - click} />
      <Cursor x={cursor.x} y={cursor.y} press={press} opacity={cursorIn * interpolate(abs - click, [18, 30], [1, 0], clamp)} />
    </>
  );
};
