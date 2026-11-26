import React from 'react';
import { theme } from '../theme';

export const BrandMark: React.FC<{ size?: number; color?: string }> = ({
  size = 22,
  color = theme.textPrimary,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path d="M2 13h4l3-8 5 15 3-9 2 2h3" stroke={color} strokeWidth={2.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const InstagramIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 20,
  color = theme.textPrimary,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2}>
    <rect x={3} y={3} width={18} height={18} rx={5.5} />
    <circle cx={12} cy={12} r={4.2} />
    <circle cx={17.3} cy={6.7} r={1.1} fill={color} stroke="none" />
  </svg>
);

// Filled glyph (lens ring and flash cut out) — reads better than the outline at small sizes.
export const InstagramSolid: React.FC<{ size?: number; color?: string }> = ({
  size = 20,
  color = theme.textPrimary,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path
      fillRule="evenodd"
      fill={color}
      d="M8 2h8a6 6 0 0 1 6 6v8a6 6 0 0 1-6 6H8a6 6 0 0 1-6-6V8a6 6 0 0 1 6-6Zm4 5a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0 2.2a2.8 2.8 0 1 1 0 5.6 2.8 2.8 0 0 1 0-5.6ZM17.6 5a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8Z"
    />
  </svg>
);

const pillBase: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  borderRadius: 999,
  background: 'linear-gradient(180deg, rgba(90, 130, 255, 0.18), rgba(30, 60, 170, 0.12))',
  border: `1px solid ${theme.glassBorder}`,
  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.12), 0 8px 30px rgba(0, 10, 50, 0.45)',
  fontFamily: theme.fontFamily,
  color: theme.textPrimary,
};

export const BrandPill: React.FC<{ name: string; accentSuffix?: string; icon?: 'pulse' | 'instagram' }> = ({
  name,
  accentSuffix,
  icon = 'pulse',
}) => (
  <div style={{ ...pillBase, gap: 10, padding: '10px 20px 10px 14px', fontSize: 20, fontWeight: 600 }}>
    {icon === 'instagram' ? (
      <InstagramIcon size={20} color={theme.accentBright} />
    ) : (
      <BrandMark size={18} color={theme.accentBright} />
    )}
    <span>
      {name}
      {accentSuffix ? <span style={{ color: theme.accentBright, fontWeight: 400 }}>{accentSuffix}</span> : null}
    </span>
  </div>
);

export const ArrowBadge: React.FC<{ size?: number; done?: boolean }> = ({ size = 40, done = false }) => (
  <span
    style={{
      width: size,
      height: size,
      borderRadius: '50%',
      background: `radial-gradient(circle at 35% 30%, ${theme.accentBright}, ${theme.accent} 60%, #1f3fc0)`,
      boxShadow: `0 0 18px rgba(61, 107, 255, 0.8)`,
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    }}
  >
    <svg width={size * 0.45} height={size * 0.45} viewBox="0 0 24 24">
      {done ? (
        <path d="M5 12.5l4.5 4.5L19 7.5" stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" />
      ) : (
        <path d="M6 18L18 6M9 6h9v9" stroke="#fff" strokeWidth={2.6} fill="none" strokeLinecap="round" />
      )}
    </svg>
  </span>
);

// `hover` 0→1 lifts + glows the pill, `press` 0→1 squashes it, `done` swaps to a filled "confirmed" state.
export const CTAPill: React.FC<{
  label: string;
  glow?: number;
  hover?: number;
  press?: number;
  done?: boolean;
  scale?: number;
}> = ({ label, glow = 0, hover = 0, press = 0, done = false, scale = 1 }) => {
  const g = Math.max(glow, hover);
  return (
    <div
      style={{
        ...pillBase,
        gap: 16,
        padding: '8px 30px 8px 8px',
        fontSize: 19,
        fontWeight: 600,
        letterSpacing: 1.2,
        textTransform: 'uppercase',
        whiteSpace: 'nowrap',
        transform: `translateY(${-hover * 3}px) scale(${scale * (1 + hover * 0.04 - press * 0.08)})`,
        background: done
          ? `linear-gradient(180deg, ${theme.accentBright}, ${theme.accent})`
          : `linear-gradient(180deg, rgba(90, 130, 255, ${0.18 + hover * 0.22}), rgba(30, 60, 170, ${0.12 + hover * 0.2}))`,
        border: `1px solid ${hover > 0.01 || done ? 'rgba(170, 195, 255, 0.7)' : theme.glassBorder}`,
        boxShadow: `${pillBase.boxShadow}, 0 0 ${g * 60}px rgba(61, 107, 255, ${g * 0.75})`,
      }}
    >
      <ArrowBadge done={done} />
      {label}
    </div>
  );
};

export const MetricPill: React.FC<{ value: string }> = ({ value }) => (
  <div
    style={{
      ...pillBase,
      borderRadius: 14,
      gap: 10,
      padding: '10px 18px',
      fontSize: 26,
      fontWeight: 500,
    }}
  >
    <svg width={26} height={26} viewBox="0 0 24 24">
      <path d="M3 17l6-6 4 4 8-8M15 7h6v6" stroke={theme.textPrimary} strokeWidth={2} fill="none" strokeLinecap="round" />
    </svg>
    {value}
  </div>
);

// Frosted value bubble; the pointer tip sits at the bottom edge of this element.
export const TooltipPill: React.FC<{ value: string }> = ({ value }) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
    <div
      style={{
        ...pillBase,
        padding: '10px 22px',
        fontSize: 26,
        fontWeight: 500,
        background: 'linear-gradient(180deg, rgba(40, 75, 200, 0.55), rgba(10, 25, 90, 0.6))',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
      }}
    >
      {value}
    </div>
    <div
      style={{
        width: 14,
        height: 14,
        marginTop: -8,
        transform: 'rotate(45deg)',
        background: 'rgba(14, 32, 110, 0.95)',
        borderRight: `1px solid ${theme.glassBorder}`,
        borderBottom: `1px solid ${theme.glassBorder}`,
      }}
    />
  </div>
);

export const SmallText: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({
  children,
  style,
}) => (
  <div
    style={{
      fontFamily: theme.fontFamily,
      fontSize: 24,
      lineHeight: 1.45,
      color: theme.textMuted,
      maxWidth: 620,
      ...style,
    }}
  >
    {children}
  </div>
);
