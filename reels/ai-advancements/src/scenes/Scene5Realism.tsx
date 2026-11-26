import React from 'react';
import { interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { useAudioData, visualizeAudio } from '@remotion/media-utils';
import { LineRibbon, RevealAt, WordReveal, theme } from '@studio/remotion-kit';
import { noise2D } from '@remotion/noise';
import { at, toFrames } from '../data/timing';
import { WITH_AUDIO } from '../audio';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

// Loudness of the VO around `frame`, averaged over a few frames so the ribbon breathes instead of jitters.
const useVoiceLevelFromAudio = (frame: number) => {
  const { fps } = useVideoConfig();
  const audioData = useAudioData(staticFile('VO.mp3'));
  if (!audioData) return 0;
  let sum = 0;
  for (let k = -2; k <= 2; k++) {
    const bins = visualizeAudio({ fps, frame: Math.max(0, frame + k), audioData, numberOfSamples: 32 });
    sum += bins.slice(0, 10).reduce((a, b) => a + b, 0) / 10;
  }
  return Math.min(1, (sum / 5) * 4);
};

// Without the voiceover file, a smooth noise curve stands in for its loudness.
const useVoiceLevelStandIn = (frame: number) => Math.max(0, Math.min(1, 0.45 + 0.4 * noise2D('voice', frame / 9, 0)));

const useVoiceLevel = WITH_AUDIO ? useVoiceLevelFromAudio : useVoiceLevelStandIn;

const Chip: React.FC<{ label: string; active: number }> = ({ label, active }) => (
  <div
    style={{
      padding: '10px 26px',
      borderRadius: 999,
      fontFamily: theme.fontFamily,
      fontSize: 20,
      letterSpacing: 2,
      fontWeight: 600,
      color: active > 0.5 ? '#fff' : theme.textMuted,
      background: `rgba(61,107,255,${0.08 + active * 0.35})`,
      border: `1px solid ${theme.glassBorder}`,
      boxShadow: `0 0 ${active * 30}px rgba(61,107,255,${active * 0.7})`,
    }}
  >
    {label}
  </div>
);

// Each word slams into the same spot and knocks the previous one up and out; "Real." stays.
const SLAMS = [
  { w: 35, text: 'Voice.' },
  { w: 36, text: 'Video.' },
  { w: 37, text: 'Real.' },
];

export const Scene5Realism: React.FC<{ from: number }> = ({ from }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const abs = frame + from;
  const level = useVoiceLevel(abs);

  const ribbonIn = interpolate(abs, [toFrames(at(35)) - 6, toFrames(at(37)) + 10], [0, 1], clamp);
  const active = (i: number, next: number) =>
    interpolate(abs, [toFrames(at(i)), toFrames(at(i)) + 4, toFrames(at(next)), toFrames(at(next)) + 8], [0, 1, 1, 0.3], clamp);

  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 260, height: 330 }}>
        {SLAMS.map(({ w, text }, k) => {
          // "Voice." lands a few frames early so it is already on screen at the glitch-cut midpoint.
          const start = toFrames(at(w)) - (k === 0 ? 5 : 2);
          const p = spring({ frame: abs - start, fps, config: { damping: 13, mass: 0.7, stiffness: 180 } });
          const next = SLAMS[k + 1]?.w;
          const out = next === undefined ? 0 : interpolate(abs, [toFrames(at(next)) - 2, toFrames(at(next)) + 6], [0, 1], clamp);
          const impact = interpolate(abs - start, [2, 5, 20], [0, 1, 0], clamp);
          if (p <= 0.001 || out >= 1) return null;
          return (
            <div
              key={w}
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                fontFamily: theme.displayFontFamily,
                fontWeight: 600,
                fontSize: 270,
                lineHeight: 1,
                letterSpacing: -12,
                color: theme.accent,
                opacity: p * (1 - out),
                transform: `translateY(${-out * 260}px) scale(${interpolate(p, [0, 1], [1.6, 1]) * (1 - out * 0.12)})`,
                filter: p < 0.995 || out > 0 ? `blur(${interpolate(p, [0, 1], [22, 0]) + out * 26}px)` : undefined,
              }}
            >
              {/* Glow as a blurred copy behind the word — a big text-shadow on 270px type leaves a tiling seam. */}
              <span
                style={{
                  position: 'absolute',
                  color: 'rgb(61,107,255)',
                  opacity: 0.55 + level * 0.3 + impact * 0.15,
                  filter: `blur(${30 + level * 40 + impact * 30}px)`,
                }}
              >
                {text}
              </span>
              <span style={{ position: 'relative' }}>{text}</span>
            </div>
          );
        })}
      </div>

      <div style={{ position: 'absolute', left: -60, top: 930, opacity: ribbonIn }}>
        <LineRibbon
          id="realism"
          width={1200}
          height={340}
          time={abs / 12}
          amplitude={0.55 + level * 0.9}
          thickness={0.6}
          lines={80}
          twist={3.5 + level * 2}
          reveal={ribbonIn}
        />
      </div>

      <div style={{ position: 'absolute', left: 0, right: 0, top: 620, display: 'flex', justifyContent: 'center', gap: 30 }}>
        <RevealAt at={at(35)} from={from} y={12}>
          <Chip label="VOICE" active={active(35, 36)} />
        </RevealAt>
        <RevealAt at={at(36)} from={from} y={12}>
          <Chip label="VIDEO" active={active(36, 37)} />
        </RevealAt>
        <RevealAt at={at(37)} from={from} y={12}>
          <Chip label="REAL-TIME" active={active(37, 38)} />
        </RevealAt>
      </div>

      <div style={{ position: 'absolute', left: 0, right: 0, top: 730, display: 'flex', justifyContent: 'center' }}>
        <WordReveal
          from={from}
          fontSize={66}
          align="center"
          weight={300}
          maxWidth={880}
          words={[
            { text: 'You', at: at(38) },
            { text: 'literally', at: at(39) },
            { text: "can't", at: at(40), accent: true },
            { text: 'tell', at: at(41) },
            { text: 'anymore.', at: at(42) },
          ]}
        />
      </div>
    </>
  );
};
