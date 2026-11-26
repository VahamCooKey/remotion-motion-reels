import React from 'react';
import { theme } from '../theme';

export const GlassCard: React.FC<{
  children: React.ReactNode;
  style?: React.CSSProperties;
  glow?: number;
}> = ({ children, style, glow = 0 }) => (
  <div
    style={{
      position: 'relative',
      borderRadius: 28,
      background: theme.glass,
      border: `1.5px solid ${theme.glassBorder}`,
      boxShadow: `inset 0 1px 0 rgba(255,255,255,0.18), inset 0 0 40px rgba(61,107,255,0.12), 0 30px 80px rgba(0, 5, 30, 0.6), 0 0 ${20 + glow * 60}px rgba(61, 107, 255, ${0.15 + glow * 0.45})`,
      backdropFilter: 'blur(18px)',
      overflow: 'hidden',
      ...style,
    }}
  >
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: 'linear-gradient(180deg, rgba(255,255,255,0.08) 0%, transparent 35%)',
        pointerEvents: 'none',
      }}
    />
    {children}
  </div>
);
