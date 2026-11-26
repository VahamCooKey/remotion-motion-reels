import React from 'react';
import { Grain } from './Grain';

// Progressive blur along the top and bottom edges: stacked backdrop-blur layers,
// each masked closer to the edge, so the frame goes from crisp at the centre to
// frosted + grainy at the edges. Render it above the scene, below nav/footer.
const Edge: React.FC<{ side: 'top' | 'bottom'; size: number; strength: number }> = ({ side, size, strength }) => {
  const dir = side === 'top' ? 'to bottom' : 'to top';
  const layers = [3, 7, 14, 26];
  return (
    <div style={{ position: 'absolute', left: -80, right: -80, [side]: 0, height: size, pointerEvents: 'none' }}>
      {layers.map((b, i) => {
        const end = 100 - i * 20;
        const mask = `linear-gradient(${dir}, black 0%, black ${end * 0.35}%, transparent ${end}%)`;
        return (
          <div
            key={b}
            style={{
              position: 'absolute',
              inset: 0,
              backdropFilter: `blur(${b * strength}px)`,
              WebkitBackdropFilter: `blur(${b * strength}px)`,
              maskImage: mask,
              WebkitMaskImage: mask,
            }}
          />
        );
      })}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `linear-gradient(${dir}, rgba(2, 7, 36, 0.75), transparent)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          maskImage: `linear-gradient(${dir}, black 0%, transparent 100%)`,
          WebkitMaskImage: `linear-gradient(${dir}, black 0%, transparent 100%)`,
        }}
      >
        <Grain id={`edge-grain-${side}`} opacity={0.3} frequency={0.9} tint={[0.26, 0.18, 0.75]} />
      </div>
    </div>
  );
};

export const EdgeBlur: React.FC<{ top?: number; bottom?: number; strength?: number }> = ({
  top = 230,
  bottom = 250,
  strength = 1,
}) => (
  <>
    {top > 0 ? <Edge side="top" size={top} strength={strength} /> : null}
    {bottom > 0 ? <Edge side="bottom" size={bottom} strength={strength} /> : null}
  </>
);
