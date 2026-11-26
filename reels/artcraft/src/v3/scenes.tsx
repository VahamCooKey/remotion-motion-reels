import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {AppChrome} from './chrome';
import {C, Cursor, Icon, Keycap, Pill, Shot, Words, clamp, gradText, inOut, mix, pop, ramp} from '@studio/remotion-kit/creative-design';
import outline from '../portrait-outline.json';

const ADOBE = ['photoshop', 'illustrator', 'aftereffects', 'premiere'];
const CRAFT = ['photocraft', 'vectorcraft', 'effectcraft', 'filmcraft'];

// ---------- 1–2. Hook and suite reveal share one set of icons: Adobe slams in, then flips to the Craft app. ----------
const SLAM = [25, 50, 71, 99];
const FLIP = [232, 239, 246, 253];
const gridA = (i: number) => [i % 2 ? 710 : 370, i < 2 ? 980 : 1320];
const row = (i: number) => [540 + (i - 1.5) * 200, 1330];
const gridB = (i: number) => [i % 2 ? 695 : 385, i < 2 ? 965 : 1275];

const Quartet: React.FC = () => {
  const f = useCurrentFrame();
  if (f > 318) return null;
  // Push into the PhotoCraft icon to enter the app strip.
  const push = ramp(f, 296, 318, 0, 1, Easing.bezier(0.7, 0, 0.84, 0));
  const [px, py] = gridB(0);
  return <AbsoluteFill style={{transformOrigin: `${px}px ${py}px`, transform: `scale(${1 + push * 7})`, opacity: 1 - ramp(f, 306, 316), filter: `blur(${push * 10}px)`}}>
    <svg width="1080" height="1920" style={{position: 'absolute'}}>
      <circle cx="540" cy="1120" r="300" fill="none" stroke="#ff8a4d" strokeWidth="3" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - ramp(f, 274, 296)} opacity={0.8} transform="rotate(-90 540 1120)"/>
    </svg>
    {ADOBE.map((name, i) => {
      const s = pop(f, SLAM[i], 11, 190);
      const toRow = ramp(f, 112, 132, 0, 1, inOut), toGrid = ramp(f, 172, 204, 0, 1, inOut);
      const [ax, ay] = gridA(i), [rx, ry] = row(i), [bx, by] = gridB(i);
      const x = mix(mix(ax, rx, toRow), bx, toGrid), y = mix(mix(ay, ry, toRow), by, toGrid);
      const size = mix(mix(300, 170, toRow), 270, toGrid);
      const flip = ramp(f, FLIP[i], FLIP[i] + 12, 0, 180, inOut);
      const pulse = 1 + 0.08 * Math.max(0, 1 - Math.abs(f - (276 + i * 3)) / 6) + Math.sin((f + i * 20) / 18) * 0.012;
      const lift = Math.sin((f + i * 25) / 24) * 8;
      return <div key={name} style={{position: 'absolute', left: x - size / 2, top: y - size / 2 + lift, width: size, height: size, perspective: 1400,
        opacity: f < SLAM[i] ? 0 : Math.min(1, s * 2), transform: `scale(${(2.2 - 1.2 * s) * pulse})`, filter: `blur(${Math.max(0, 1 - s) * 20}px)`}}>
        <div style={{position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `rotateY(${flip}deg)`}}>
          <Icon name={name} size={size} style={{position: 'absolute', backfaceVisibility: 'hidden', boxShadow: '0 30px 80px #000c'}}/>
          <Icon name={CRAFT[i]} size={size} style={{position: 'absolute', backfaceVisibility: 'hidden', transform: 'rotateY(180deg)', boxShadow: '0 30px 90px #ff5b1f55'}}/>
        </div>
      </div>;
    })}
  </AbsoluteFill>;
};

// FREE gets selected like a text layer: drag a marquee across it, then the bounding box and handles lock on.
const SEL = {x0: 96, y0: 470, x1: 984, y1: 862, press: 146, release: 160};
const Marquee: React.FC = () => {
  const f = useCurrentFrame();
  const d = ramp(f, SEL.press, SEL.release, 0, 1, inOut);
  const lock = pop(f, SEL.release, 12, 260);
  const x = mix(SEL.x0, SEL.x1, d), y = mix(SEL.y0, SEL.y1, d);
  const {x0, y0, x1, y1} = SEL, mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
  return <>
    <svg width="1080" height="1920" style={{position: 'absolute'}}>
      {f >= SEL.press && f < SEL.release + 2 && <rect x={x0} y={y0} width={x - x0} height={y - y0} fill="#ff5b1f1a" stroke="#fff4e8" strokeWidth="2.5" strokeDasharray="10 8" strokeDashoffset={-f * 1.5}/>}
      {f >= SEL.release && <g opacity={Math.min(1, lock * 1.5)} style={{transformOrigin: `${mx}px ${my}px`, transform: `scale(${1.04 - 0.04 * lock})`}}>
        <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill="none" stroke="#ff7a2e" strokeWidth="3"/>
        {[[x0, y0], [mx, y0], [x1, y0], [x1, my], [x1, y1], [mx, y1], [x0, y1], [x0, my]].map(([hx, hy], i) =>
          <rect key={i} x={hx - 11} y={hy - 11} width="22" height="22" fill="#fff4e8" stroke="#ff7a2e" strokeWidth="3"/>)}
      </g>}
    </svg>
    {f >= SEL.release && <div style={{position: 'absolute', left: mx - 92, top: y1 + 24, width: 184, height: 48, borderRadius: 10, background: '#ff7a2e', color: '#1a0803',
      fontSize: 26, fontWeight: 700, lineHeight: '48px', textAlign: 'center', opacity: Math.min(1, lock * 1.5)}}>888 × 392</div>}
    <Cursor show={[138, 172]} keys={[[136, 1010, 1260], [SEL.press, x0, y0, 1], [SEL.release, x1, y1], [172, 1000, 1080]]}/>
  </>;
};

const NAMES = ['Photoshop', 'Illustrator', 'After Effects', 'Premiere Pro'];
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const freeIn = pop(f, 134, 10, 220);
  return <Shot from={0} to={176} enter="none" exit="zoomIn">
    <svg width="1080" height="1920" style={{position: 'absolute'}} fill="none" stroke="#ffb27a">
      {/* Four empty app slots are on screen from frame 0; each Adobe icon slams into its slot on its name. */}
      {[0, 1, 2, 3].map(i => {
        const [x, y] = gridA(i), fill = ramp(f, SLAM[i], SLAM[i] + 6), draw = ramp(f, i * 2 - 14, i * 2 - 2);
        return <g key={i} opacity={(0.55 + 0.15 * Math.sin(f / 6 + i)) * (1 - fill)}>
          <rect x={x - 150} y={y - 150} width="300" height="300" rx="66" strokeWidth="3" strokeDasharray="14 12" pathLength={1040} strokeDashoffset={-f * 0.8}
            style={{clipPath: `inset(0 ${100 - draw * 100}% 0 0)`}}/>
          <path d={`M${x - 26} ${y}H${x + 26}M${x} ${y - 26}V${y + 26}`} strokeWidth="4" opacity={draw}/>
        </g>;
      })}
    </svg>
    <Words lines={[[{t: 'Imagine', at: -10, light: true}, {t: 'having', at: 4, light: true}]]} size={120} top={225} exit={112}/>
    {NAMES.map((n, i) => {
      const inn = pop(f, SLAM[i], 14, 200), gone = ramp(f, (SLAM[i + 1] ?? 112) - 2, (SLAM[i + 1] ?? 112) + 6);
      if (f < SLAM[i] - 1 || gone >= 1) return null;
      return <div key={n} style={{position: 'absolute', top: 400, left: 0, right: 0, textAlign: 'center', fontSize: 150, fontWeight: 800, letterSpacing: '-0.05em',
        opacity: Math.min(inn * 2, 1 - gone), transform: `translateY(${(1 - inn) * 90 - gone * 90}px)`, filter: `blur(${(1 - inn + gone) * 12}px)`, ...gradText}}>{n}</div>;
    })}
    <Words lines={[[{t: 'Completely', at: 116, light: true}]]} size={88} top={290}/>
    <div style={{position: 'absolute', top: 460, left: 0, right: 0, textAlign: 'center', fontSize: 400, fontWeight: 800, letterSpacing: '-0.06em', lineHeight: 1,
      opacity: f < 134 ? 0 : Math.min(1, freeIn * 2), transform: `scale(${2 - freeIn})`, filter: `blur(${(1 - freeIn) * 24}px)`, ...gradText}}>FREE</div>
    <Marquee/>
  </Shot>;
};

const Reveal: React.FC = () => {
  const f = useCurrentFrame();
  const cone = ramp(f, 182, 214);
  return <Shot from={176} to={300} enter="iris" exit="zoomIn" dur={16}>
    <svg width="1080" height="1920" style={{position: 'absolute', mixBlendMode: 'screen'}}>
      <defs><linearGradient id="cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff1e0" stopOpacity=".55"/><stop offset=".7" stopColor="#ff7a2e" stopOpacity=".18"/><stop offset="1" stopColor="#ff5b1f" stopOpacity="0"/></linearGradient>
        <filter id="coneBlur"><feGaussianBlur stdDeviation="18"/></filter></defs>
      <path d={`M${540 - 30 * cone} -40L${540 + 30 * cone} -40L${540 + 420 * cone} 1500L${540 - 420 * cone} 1500Z`} fill="url(#cone)" filter="url(#coneBlur)" opacity={cone}/>
    </svg>
    <Words lines={[[{t: 'The', at: 178, light: true}, {t: 'ArtCraft', at: 180, accent: true}], [{t: 'suite.', at: 190}]]} size={128} top={250} exit={300}/>
    <Pill at={232} style={{left: 0, right: 0, margin: '0 auto', width: 'fit-content', top: 1520}}>Open source  ·  Free</Pill>
  </Shot>;
};

// ---------- 3–6. The four apps sit on one horizontal strip; the camera whips between them on the cut. ----------
const CUTS = [392, 471, 550];
const stripX = (f: number) => -1080 * CUTS.reduce((s, c) => s + ramp(f, c - 7, c + 7, 0, 1, Easing.bezier(0.8, 0, 0.2, 1)), 0);

const AppHeader: React.FC<{i: number; from: number; line: {t: string; at: number}[]}> = ({i, from, line}) => {
  const f = useCurrentFrame();
  const link = ramp(f, from, from + 14);
  return <>
    <div style={{position: 'absolute', top: 200, left: 0, right: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 26}}>
      <Icon name={ADOBE[i]} size={88} style={{opacity: 0.55, filter: 'grayscale(.4)'}}/>
      <svg width="130" height="20"><line x1="0" y1="10" x2={130 * link} y2="10" stroke="#ff8a4d" strokeWidth="3" strokeDasharray="8 8" strokeDashoffset={-f}/><circle cx={130 * link} cy="10" r="6" fill="#ff8a4d"/></svg>
      <Icon name={CRAFT[i]} size={88} style={{boxShadow: '0 0 50px #ff5b1f66', transform: `scale(${0.8 + 0.2 * pop(f, from + 6)})`}}/>
    </div>
    <div style={{position: 'absolute', top: 320, left: 0, right: 0, textAlign: 'center', fontSize: 150, fontWeight: 800, letterSpacing: '-0.05em', lineHeight: 1, ...gradText}}>
      {['PhotoCraft', 'VectorCraft', 'EffectCraft', 'FilmCraft'][i]}
    </div>
    <Words lines={[line.map(w => ({...w, light: true}))]} size={60} top={480}/>
  </>;
};

// PhotoCraft: the lasso traces the portrait, the mask cuts the background to transparency.
const pts = outline.path.slice(1).split('L').map(s => s.trim().split(' ').map(Number));
const BS = 1.1, BX = -146, BY = 498;
const lens = pts.map((p, i) => (i ? Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0)).reduce<number[]>((a, d) => [...a, (a[a.length - 1] ?? 0) + d], []);
const along = (u: number) => {
  const target = u * lens[lens.length - 1];
  const i = Math.max(1, lens.findIndex(l => l >= target));
  const k = (target - lens[i - 1]) / Math.max(1, lens[i] - lens[i - 1]);
  return [BX + BS * mix(pts[i - 1][0], pts[i][0], k), BY + BS * mix(pts[i - 1][1], pts[i][1], k)];
};
const LASSO = [338, 368];
const PhotoScene: React.FC = () => {
  const f = useCurrentFrame();
  const trace = ramp(f, LASSO[0], LASSO[1], 0, 1, inOut);
  const masked = ramp(f, 370, 382);
  const keys = Array.from({length: 13}, (_, k) => {const [x, y] = along(k / 12); return [Math.round(mix(LASSO[0], LASSO[1], k / 12)), x, y] as [number, number, number];});
  return <AbsoluteFill>
    <div style={{position: 'absolute', left: 110, top: 640, width: 860, height: 930, borderRadius: 30, opacity: masked * 0.9,
      backgroundImage: 'repeating-conic-gradient(#2a201b 0% 25%, #15100d 0% 50%)', backgroundSize: '60px 60px', clipPath: `inset(0 ${100 - masked * 100}% 0 0 round 30px)`}}/>
    <Img src={staticFile('lib/creative-design/props/taste-bust.png')} style={{position: 'absolute', left: BX, top: BY, width: 1254 * BS, height: 1254 * BS, transform: `translateY(${Math.sin(f / 26) * 8}px)`}}/>
    <svg width="1080" height="1920" style={{position: 'absolute'}}>
      <path d={outline.path} transform={`translate(${BX} ${BY + Math.sin(f / 26) * 8}) scale(${BS})`} fill="none" stroke="#fff" strokeWidth={3 / BS}
        pathLength={1} strokeDasharray={trace < 1 ? '1' : '0.006 0.006'} strokeDashoffset={trace < 1 ? 1 - trace : -f * 0.0015} opacity={trace > 0 ? 1 : 0}/>
    </svg>
    <Pill at={337} style={{left: 70, top: 700}}>portrait.psd</Pill>
    <div style={{position: 'absolute', left: 70, top: 1390, padding: 18, borderRadius: 26, background: C.panel, border: `2px solid ${C.line}`, display: 'flex', gap: 16, alignItems: 'center',
      opacity: masked, transform: `translateY(${(1 - pop(f, 372)) * 60}px)`}}>
      <div style={{width: 96, height: 96, borderRadius: 14, background: '#1c1410', overflow: 'hidden'}}><Img src={staticFile('lib/creative-design/props/taste-bust.png')} style={{width: 96, height: 96}}/></div>
      <div style={{color: '#ff8a4d', fontSize: 36}}>⛓</div>
      <div style={{width: 96, height: 96, borderRadius: 14, background: '#000', overflow: 'hidden'}}><Img src={staticFile('lib/creative-design/props/taste-bust.png')} style={{width: 96, height: 96, filter: 'brightness(0) invert(1)'}}/></div>
      <div style={{fontSize: 40, fontWeight: 600, color: C.cream, paddingRight: 14}}>Layer mask</div>
    </div>
    <Cursor tool="lasso" show={[332, 374]} keys={[[330, 300, 560], ...keys]}/>
  </AbsoluteFill>;
};

// VectorCraft: the pen clicks four anchors, then drags handles to turn the triangle into a flame.
const A = [250, 1500], B = [540, 760], Cc = [830, 1500];
const PEN = [419, 425, 431, 437];
const VectorScene: React.FC = () => {
  const f = useCurrentFrame();
  const bend = ramp(f, 441, 457, 0, 1, inOut);
  const fill = ramp(f, 457, 468);
  const seg = (i: number) => ramp(f, PEN[i], PEN[i] + 5);
  const c1 = [mix(A[0] + 97, A[0] - 150, bend), mix(A[1] - 247, A[1] - 330, bend)], c2 = [mix(B[0] - 97, B[0] - 300, bend), mix(B[1] + 247, B[1] + 280, bend)];
  const c3 = [mix(B[0] + 97, B[0] + 300, bend), mix(B[1] + 247, B[1] + 280, bend)], c4 = [mix(Cc[0] - 97, Cc[0] + 150, bend), mix(Cc[1] - 247, Cc[1] - 330, bend)];
  const c5 = [mix(Cc[0] - 193, Cc[0] - 120, bend), mix(Cc[1], Cc[1] + 160, bend)], c6 = [mix(A[0] + 193, A[0] + 120, bend), mix(A[1], A[1] + 160, bend)];
  const d = `M${A}C${c1} ${c2} ${B}C${c3} ${c4} ${Cc}C${c5} ${c6} ${A}Z`;
  const line = (p: number[], q: number[], k: number) => <line x1={p[0]} y1={p[1]} x2={mix(p[0], q[0], k)} y2={mix(p[1], q[1], k)} stroke="#ffb27a" strokeWidth="4"/>;
  const anchor = (p: number[], at: number) => <rect x={p[0] - 13} y={p[1] - 13} width="26" height="26" fill={C.black} stroke="#fff4e8" strokeWidth="4" opacity={f >= at ? 1 : 0}
    transform={`rotate(0) scale(1)`} style={{transformOrigin: `${p[0]}px ${p[1]}px`, transform: `scale(${0.5 + 0.5 * pop(f, at, 10, 260)})`}}/>;
  return <AbsoluteFill>
    <svg width="1080" height="1920" style={{position: 'absolute'}}>
      <defs><linearGradient id="flame" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffc18a"/><stop offset=".5" stopColor="#ff6a26"/><stop offset="1" stopColor="#c8300b"/></linearGradient></defs>
      {bend > 0 ? <path d={d} fill="url(#flame)" fillOpacity={fill} stroke="#ffb27a" strokeWidth="4" style={{filter: `drop-shadow(0 0 ${60 * fill}px #ff5b1f)`}}/>
        : <>{line(A, B, seg(1))}{line(B, Cc, seg(2))}{line(Cc, A, seg(3))}</>}
      {bend > 0 && fill < 1 && <g stroke="#fff4e8" strokeWidth="2.5" opacity={1 - fill}>
        <line x1={B[0]} y1={B[1]} x2={c2[0]} y2={c2[1]}/><line x1={B[0]} y1={B[1]} x2={c3[0]} y2={c3[1]}/>
        <circle cx={c2[0]} cy={c2[1]} r="11" fill="#fff4e8"/><circle cx={c3[0]} cy={c3[1]} r="11" fill="#fff4e8"/></g>}
      {anchor(A, PEN[0])}{anchor(B, PEN[1])}{anchor(Cc, PEN[2])}
      {fill > 0 && <rect x={110} y={740} width={860} height={940} fill="none" stroke="#ffb27a" strokeWidth="2" strokeDasharray="10 10" opacity={fill * 0.7}/>}
    </svg>
    <Cursor tool="pen" show={[408, 458]} keys={[[404, 120, 1700], [PEN[0], A[0], A[1], 1], [PEN[1], B[0], B[1], 1], [PEN[2], Cc[0], Cc[1], 1], [PEN[3], A[0], A[1], 1], [443, B[0] + 97, B[1] + 247], [457, c3[0], c3[1]]]}/>
  </AbsoluteFill>;
};

// EffectCraft: keyframes appear, the orb animates linearly, then dragging the graph handle eases its motion.
const G = {x0: 140, y0: 1480, x1: 940, y1: 1090};
const EffectScene: React.FC = () => {
  const f = useCurrentFrame();
  const kf = pop(f, 501, 11, 220);
  const graph = ramp(f, 524, 534);
  const drag = ramp(f, 533, 549, 0, 1, inOut);
  const ease = Easing.bezier(mix(1 / 3, 0.75, drag), mix(1 / 3, 0, drag), mix(2 / 3, 0.25, drag), mix(2 / 3, 1, drag));
  const pos = (t: number) => {
    if (t < 514) return 0;
    const ph = ((t - 514) % 44) / 44;
    return ease(ph < 0.5 ? ph * 2 : 2 - ph * 2);
  };
  const ox = (t: number) => 210 + 660 * pos(t);
  const h1 = [mix(G.x0 + 267, G.x0 + 600, drag), mix(G.y0 - 130, G.y0, drag)], h2 = [mix(G.x1 - 267, G.x1 - 600, drag), mix(G.y1 + 130, G.y1, drag)];
  return <AbsoluteFill>
    <svg width="1080" height="1920" style={{position: 'absolute'}}>
      <line x1="210" y1="880" x2="870" y2="880" stroke="#ff8a4d" strokeWidth="3" strokeDasharray="6 10" opacity={kf * 0.7}/>
      {[210, 870].map(x => <rect key={x} x={x - 22} y={858} width="44" height="44" fill="#ff8a4d" transform={`rotate(45 ${x} 880) scale(1)`} opacity={kf} style={{transformOrigin: `${x}px 880px`}}/>)}
      <g opacity={graph}>
        {Array.from({length: 5}, (_, i) => <line key={i} x1={G.x0} x2={G.x1} y1={G.y1 + (i * (G.y0 - G.y1)) / 4} y2={G.y1 + (i * (G.y0 - G.y1)) / 4} stroke="#ff9a5c22" strokeWidth="2"/>)}
        <line x1={G.x0} y1={G.y0} x2={G.x1 + 20} y2={G.y0} stroke="#ffd2b0" strokeWidth="2.5"/><line x1={G.x0} y1={G.y0} x2={G.x0} y2={G.y1 - 30} stroke="#ffd2b0" strokeWidth="2.5"/>
        <path d={`M${G.x0} ${G.y0}C${h1} ${h2} ${G.x1} ${G.y1}`} fill="none" stroke="#ff7a2e" strokeWidth="7" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - graph} style={{filter: 'drop-shadow(0 0 16px #ff5b1f)'}}/>
        <g stroke="#fff4e8" strokeWidth="2.5"><line x1={G.x0} y1={G.y0} x2={h1[0]} y2={h1[1]}/><line x1={G.x1} y1={G.y1} x2={h2[0]} y2={h2[1]}/></g>
        {[h1, h2].map((h, i) => <circle key={i} cx={h[0]} cy={h[1]} r="13" fill="#fff4e8"/>)}
        {[[G.x0, G.y0], [G.x1, G.y1]].map(([x, y], i) => <rect key={i} x={x - 16} y={y - 16} width="32" height="32" fill="#ff8a4d" transform={`rotate(45 ${x} ${y})`}/>)}
      </g>
    </svg>
    {[6, 4, 2, 0].map(lag => <Img key={lag} src={staticFile('lib/creative-design/props/orb.png')} style={{position: 'absolute', left: ox(f - lag) - 150, top: 730, width: 300, height: 300,
      opacity: lag ? 0.1 + (6 - lag) * 0.05 : 1, transform: `scale(${kf}) rotate(${pos(f - lag) * 200}deg)`, filter: lag ? 'blur(4px)' : 'drop-shadow(0 0 50px #ff5b1f90)'}}/>)}
    <Cursor show={[526, 552]} keys={[[522, 980, 1640], [533, G.x1 - 267, G.y1 + 130], [549, G.x1 - 600, G.y1]]}/>
  </AbsoluteFill>;
};

// FilmCraft: razor splits a clip, tracks stack in, then the playhead is scrubbed across the timeline.
const T = {x: 70, y: 1210, w: 940, h: 320};
const FilmScene: React.FC = () => {
  const f = useCurrentFrame();
  const cut = ramp(f, 571, 579);
  const play = ramp(f, 619, 642, 0, 1, inOut);
  const head = mix(200, 960, play);
  const track = (at: number) => pop(f, at, 13, 200);
  const clip = (x: number, wdt: number, y: number, color: string, at: number, k: number) => <rect key={`${x}${y}`} x={x + (1 - track(at + k * 2)) * 300} y={y} width={wdt} height="56" rx="10" fill={color} opacity={Math.min(1, track(at + k * 2) * 2)}/>;
  const tc = Math.floor(mix(48, 312, play));
  return <AbsoluteFill>
    <Img src={staticFile('lib/creative-design/props/creative-display-clean.png')} style={{position: 'absolute', left: 164, top: 527, width: 760, height: 760, transform: `translateY(${Math.sin(f / 28) * 6}px)`}}/>
    <div style={{position: 'absolute', left: 240, top: 620, width: 600, height: 300, opacity: play * 0.5, mixBlendMode: 'screen', background: `linear-gradient(90deg, transparent ${play * 100 - 20}%, #ff9a5c66 ${play * 100}%, transparent ${play * 100 + 6}%)`}}/>
    <svg width="1080" height="1920" style={{position: 'absolute'}}>
      <rect x={T.x} y={T.y} width={T.w} height={T.h} rx="28" fill={C.panel} stroke={C.line} strokeWidth="2"/>
      {clip(200, 300, T.y + 156, '#ff6a26', 554, 0)}
      {clip(200 + 320 + cut * 16, 360 - cut * 16, T.y + 156, '#e8501a', 554, 1)}
      {clip(260, 220, T.y + 80, '#ffad6b', 583, 0)}{clip(500, 260, T.y + 80, '#ff8a4d', 583, 1)}
      <g opacity={track(595)}>{Array.from({length: 44}, (_, i) => {const h = 8 + Math.abs(Math.sin(i * 1.7) * 30); return <rect key={i} x={200 + i * 17.5} y={T.y + 260 - h / 2} width="9" height={h} rx="4" fill="#ff8a4d" opacity=".75"/>;})}</g>
      {cut > 0 && cut < 1 && <circle cx={520} cy={T.y + 184} r={20 + cut * 50} fill="none" stroke="#fff4e8" strokeWidth="3" opacity={1 - cut}/>}
      <line x1={head} y1={T.y + 66} x2={head} y2={T.y + T.h - 14} stroke="#fff4e8" strokeWidth="4"/>
      <path d={`M${head - 18} ${T.y + 56}h36v18l-18 16l-18 -16z`} fill="#ff5b1f"/>
    </svg>
    {/* Labels are HTML, not SVG text: SVG text jittered between frames in parallel renders. */}
    <div style={{position: 'absolute', left: T.x + 30, top: T.y + 22, fontSize: 34, fontWeight: 600, lineHeight: '40px', color: '#ffd2b0'}}>Timeline</div>
    <div style={{position: 'absolute', right: 1080 - (T.x + T.w - 30), top: T.y + 18, fontSize: 40, fontWeight: 700, lineHeight: '44px', color: '#ff8a4d', fontVariantNumeric: 'tabular-nums'}}>
      00:00:{String(Math.floor(tc / 30)).padStart(2, '0')}:{String(tc % 30).padStart(2, '0')}</div>
    {['V2', 'V1', 'A1'].map((l, i) => <div key={l} style={{position: 'absolute', left: T.x + 30, top: T.y + 94 + i * 76, fontSize: 32, fontWeight: 600, lineHeight: '36px', color: '#ffd2b0',
      opacity: i === 1 ? 1 : track(i ? 595 : 583)}}>{l}</div>)}
    <Cursor show={[562, 580]} keys={[[558, 900, 1700], [571, 520, T.y + 184, 1], [580, 600, 1700]]}/>
    <Cursor tool="arrow" show={[610, 644]} keys={[[606, 700, 1720], [617, 200, T.y + 64, 1], [642, 960, T.y + 64]]}/>
  </AbsoluteFill>;
};

const Apps: React.FC = () => {
  const f = useCurrentFrame();
  if (f < 300 || f > 660) return null;
  const x = stripX(f), v = Math.abs(stripX(f + 1) - x);
  const enter = ramp(f, 304, 318, 0, 1, inOut);
  const leave = ramp(f, 636, 652, 0, 1, inOut);
  return <AbsoluteFill style={{opacity: enter * (1 - leave), transform: `scale(${1.4 - 0.4 * enter}) translateY(${leave * 300}px)`, filter: `blur(${(1 - enter) * 16 + leave * 16}px)`}}>
    <svg width="0" height="0"><filter id="whip" x="-10%" width="120%"><feGaussianBlur stdDeviation={`${Math.min(70, v * 0.4)} 0`}/></filter></svg>
    <AbsoluteFill style={{transform: `translateX(${x}px)`, filter: v > 2 ? 'url(#whip)' : undefined}}>
      {[PhotoScene, VectorScene, EffectScene, FilmScene].map((S, i) => {
        const from = [314, 392, 471, 550][i];
        const near = f > from - 20 && f < (CUTS[i] ?? 660) + 20;
        return <AbsoluteFill key={i} style={{left: i * 1080, width: 1080}}>{near && <>
          <AppChrome i={i}/>
          <S/>
          <AppHeader i={i} from={from} line={[
            [{t: 'Opens', at: 328}, {t: 'PSDs', at: 337}, {t: '+', at: 352}, {t: 'layer masks', at: 360}],
            [{t: 'Pen', at: 419}, {t: 'tool', at: 427}, {t: '+', at: 436}, {t: 'vector paths', at: 441}],
            [{t: 'Keyframes', at: 501}, {t: '+', at: 510}, {t: 'graphs', at: 527}],
            [{t: 'Multi‑track', at: 583}, {t: 'timeline', at: 619}],
          ][i]}/>
        </>}</AbsoluteFill>;
      })}
    </AbsoluteFill>
  </AbsoluteFill>;
};

// ---------- 7. Shortcuts: each key press selects the matching tool in the toolbar. ----------
const KEYS: {k: string; at: number; x: number; y: number; tool: number}[] = [
  {k: 'V', at: 686, x: 330, y: 740, tool: 0}, {k: 'M', at: 697, x: 540, y: 740, tool: 1}, {k: 'L', at: 708, x: 750, y: 740, tool: 2},
  {k: 'B', at: 719, x: 400, y: 960, tool: 3}, {k: 'P', at: 736, x: 610, y: 960, tool: 4}, {k: 'T', at: 745, x: 820, y: 960, tool: 5},
];
const TOOLS = [
  'M10 2v36M2 20h36M10 2l-6 6M10 2l6 6', 'M4 6h32v28H4z', 'M20 6c12 0 18 6 16 12s-14 8-22 6-12-8-6-14 12-4 12-4M10 26q-4 8 4 12', 'M30 4L14 22q-6 2-8 14q10-2 12-8L36 10z',
  'M20 2L32 26L20 36L8 26ZM20 2v20', 'M6 6h28M20 6v30M13 36h14',
];
const Shortcuts: React.FC = () => {
  const f = useCurrentFrame();
  const undo = 756;
  const active = KEYS.filter(k => f >= k.at).length - 1;
  return <Shot from={644} to={788} enter="none" exit="rise">
    <Words lines={[[{t: 'Same', at: 647}, {t: 'toolbar.', at: 652, accent: true}], [{t: 'Same', at: 664, light: true}, {t: 'shortcuts.', at: 675, light: true}]]} size={120} top={250} exit={722}/>
    <Words lines={[[{t: 'Muscle', at: 727}], [{t: 'memory.', at: 736, accent: true}]]} size={150} top={240}/>
    <div style={{position: 'absolute', left: 60, top: 640, width: 130, height: 780, borderRadius: 34, background: C.panel, border: `2px solid ${C.line}`,
      transform: `translateX(${(1 - pop(f, 650)) * -260}px)`}}>
      {TOOLS.map((d, i) => {
        const on = active === i && f < undo;
        return <div key={i} style={{position: 'absolute', left: 17, top: 24 + i * 124, width: 96, height: 96, borderRadius: 22, background: on ? C.orange : 'transparent',
          boxShadow: on ? '0 0 40px #ff5b1fa0' : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${on ? 1 + 0.15 * Math.max(0, 1 - (f - KEYS[i].at) / 8) : 1})`}}>
          <svg width="56" height="56" viewBox="0 0 40 40"><path d={d} fill="none" stroke={on ? '#1a0a03' : '#ffd2b0'} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </div>;
      })}
    </div>
    <div style={{position: 'absolute', inset: 0, transform: 'perspective(1800px) rotateX(24deg) rotateZ(-6deg)', transformOrigin: '600px 1000px'}}>
      {KEYS.map((k, i) => {
        const inn = pop(f, 652 + i * 3, 12, 160);
        const down = Math.max(0, 1 - Math.abs(f - k.at - 2) / 4);
        return <Keycap key={k.k} label={k.k} size={180} down={down} hot={f >= k.at && f < k.at + 10}
          style={{left: k.x, top: k.y + (1 - inn) * 700, opacity: Math.min(1, inn * 2)}}/>;
      })}
      <Keycap label="⌘ / Ctrl" size={180} down={Math.max(0, 1 - Math.abs(f - undo - 2) / 4)} hot={f >= undo && f < undo + 12}
        style={{left: 330, top: 1180 + (1 - pop(f, 674)) * 700, width: 390, fontSize: 60} as React.CSSProperties}/>
      <Keycap label="Z" size={180} down={Math.max(0, 1 - Math.abs(f - undo - 2) / 4)} hot={f >= undo && f < undo + 12} style={{left: 750, top: 1180 + (1 - pop(f, 677)) * 700}}/>
    </div>
  </Shot>;
};

// ---------- 8. Deadline: calendar slams in, "NOT YET." lands on "no." ----------
const Deadline: React.FC = () => {
  const f = useCurrentFrame();
  const card = pop(f, 789, 15, 110);
  const jitter = f > 848 && f < 866 ? Math.sin(f * 2.3) * 2 : 0;
  return <Shot from={788} to={888} enter="none" exit="zoomOut">
    <Words lines={[[{t: 'Client', at: 806}, {t: 'deadline', at: 812}], [{t: 'tomorrow?', at: 821, accent: true}]]} size={124} top={250}/>
    <div style={{position: 'absolute', left: 230, top: 680, width: 620, height: 560, borderRadius: 36, overflow: 'hidden', background: '#f6ece1', boxShadow: '0 50px 120px #000, 0 0 120px #ff5b1f44',
      opacity: f >= 789 ? 1 : 0, transform: `translateY(${(1 - card) * -1500}px) rotate(${-6 + jitter}deg)`}}>
      <div style={{height: 150, background: 'linear-gradient(180deg,#ff6a26,#e2400f)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 800, color: '#1a0803', letterSpacing: '0.12em'}}>DUE</div>
      <div style={{textAlign: 'center', fontSize: 240, fontWeight: 800, color: '#1c120c', letterSpacing: '-0.06em', lineHeight: 1.15}}>12</div>
      <div style={{textAlign: 'center', fontSize: 64, fontWeight: 800, color: '#e2400f', letterSpacing: '-0.02em', opacity: ramp(f, 821, 828)}}>TOMORROW</div>
    </div>
  </Shot>;
};

// "NOT YET." lands on "no.", stays sharp through the cut, then shrinks into the status tag above the build list.
const NotYet: React.FC = () => {
  const f = useCurrentFrame();
  if (f < 866 || f > 1010) return null;
  const stamp = pop(f, 866, 9, 260);
  const go = ramp(f, 884, 902, 0, 1, inOut), leave = ramp(f, 998, 1008, 0, 1, inOut);
  return <div style={{position: 'absolute', left: 0, right: 0, top: mix(1286, 574, go), height: 0, display: 'flex', justifyContent: 'center', alignItems: 'center',
    opacity: 1 - leave, transform: `translateY(${-leave * 200}px)`}}>
    <div style={{background: C.orange, color: '#140602', fontSize: 150, fontWeight: 800, letterSpacing: '-0.05em', padding: '6px 44px', borderRadius: 18, whiteSpace: 'nowrap',
      transform: `rotate(${mix(-8, -3, go)}deg) scale(${mix(1.35 - 0.35 * stamp, 0.42, go)})`, boxShadow: '0 0 90px #ff5b1fcc', filter: `blur(${Math.max(0, 1 - stamp) * 10}px)`}}>NOT YET.</div>
  </div>;
};

// ---------- 9. Development: stacked status blocks, update ticks on "updates are rolling out". ----------
const STATUS = ['Early alpha', 'In development', 'In development', 'In development'];
const Development: React.FC = () => {
  const f = useCurrentFrame();
  return <Shot from={888} to={1004} enter="zoomOut" exit="rise">
    <Words lines={[[{t: 'Still', at: 890, light: true}, {t: 'in', at: 896, light: true}], [{t: 'development.', at: 909, accent: true}]]} size={128} top={250}/>
    {CRAFT.map((name, i) => {
      const inn = pop(f, 886 + i * 5, 14, 230);
      const tick = 938 + i * 7;
      const upd = pop(f, tick, 10, 240);
      const sweep = ramp(f, tick - 6, tick + 4);
      const hot = i === 0;
      return <div key={name} style={{position: 'absolute', left: 80, width: 920, top: 650 + i * 175, height: 145, borderRadius: 26, overflow: 'hidden',
        background: hot ? 'linear-gradient(90deg,#ff6a26,#e2400f)' : '#f6ece1', boxShadow: hot ? '0 0 80px #ff5b1f66' : '0 20px 50px #000a',
        opacity: inn > 0.02 ? 1 : 0, transform: `translateX(${(1 - inn) * -1150}px) rotate(${(1 - inn) * -6 + (i % 2 ? 0.8 : -0.8)}deg)`}}>
        <div style={{position: 'absolute', inset: 0, width: `${sweep * 100}%`, background: hot ? '#ffffff22' : '#ff8a4d33', opacity: 1 - upd * 0.6}}/>
        <Icon name={name} size={96} style={{position: 'absolute', left: 26, top: 24}}/>
        <div style={{position: 'absolute', left: 146, top: 22, fontSize: 58, fontWeight: 800, letterSpacing: '-0.035em', color: hot ? '#1a0803' : '#1c120c'}}>{name.replace('craft', 'Craft').replace(/^./, c => c.toUpperCase())}</div>
        <div style={{position: 'absolute', left: 148, top: 88, fontSize: 40, fontWeight: 500, color: hot ? '#3b1205' : '#7a5f4d'}}>{STATUS[i]}</div>
        {/* Still building: the spinner never resolves to a check; each card receives an update instead. */}
        <div style={{position: 'absolute', right: 34, top: 42, width: 62, height: 62, borderRadius: '50%', border: `5px solid ${hot ? '#1a0803' : '#e2400f'}`,
          borderTopColor: 'transparent', transform: `rotate(${f * 12}deg)`}}/>
        {upd > 0 && <div style={{position: 'absolute', right: 116, top: 46, padding: '8px 20px', borderRadius: 30, fontSize: 30, fontWeight: 700, whiteSpace: 'nowrap',
          background: hot ? '#1a0803' : C.orange, color: hot ? '#ffd2b0' : '#1a0803', transform: `scale(${upd})`, transformOrigin: 'right center'}}>↓ Update</div>}
      </div>;
    })}
  </Shot>;
};

// ---------- 10. Who wins, the workflows they learn, then $50 → $0. ----------
const SKILLS = [{t: 'Layers + masks', at: 1100}, {t: 'Pen paths', at: 1109}, {t: 'Keyframes', at: 1118}, {t: 'Timelines', at: 1127}];
const Students: React.FC = () => {
  const f = useCurrentFrame();
  const strike = ramp(f, 1193, 1203);
  const roll = ramp(f, 1205, 1215, 0, 1, inOut);
  const B = f >= 1146;
  return <Shot from={1004} to={1240} enter="mask" exit="zoomIn" dur={14}>
    <Words lines={[[{t: 'Where', at: 1004, light: true}, {t: 'it', at: 1012, light: true}, {t: 'wins', at: 1029, light: true}]]} size={68} top={470} exit={1146}/>
    <Words lines={[[{t: 'Students.', at: 1049}], [{t: 'Beginners.', at: 1069, accent: true}]]} size={176} top={570} exit={1146}/>
    <svg width="1080" height="1920" style={{position: 'absolute', opacity: 1 - ramp(f, 1146, 1155)}}>
      <path d="M150 950Q540 905 930 945" fill="none" stroke="#fff4e8" strokeWidth="6" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - ramp(f, 1080, 1098)}/>
    </svg>
    {SKILLS.map((k, i) => {
      if (f < k.at) return null;
      const p = pop(f, k.at, 12, 210), gone = ramp(f, 1146, 1155);
      const cx = i % 2 ? 765 : 315, cy = i < 2 ? 1040 : 1150;
      return <div key={k.t} style={{position: 'absolute', left: cx - 210, top: cy - 44, width: 420, height: 88, borderRadius: 44, border: '2px solid #ff8a4d', background: '#120906',
        color: '#ffd9bd', fontSize: 38, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, boxShadow: '0 0 40px #ff5b1f40',
        opacity: Math.min(1, p * 2) * (1 - gone), transform: `scale(${0.6 + 0.4 * p})`}}>
        <Icon name={CRAFT[i]} size={52}/>{k.t}</div>;
    })}
    {B && <>
      <Words lines={[[{t: 'Without', at: 1157, light: true}, {t: 'paying', at: 1168, light: true}]]} size={68} top={470}/>
      <div style={{position: 'absolute', top: 560, left: 0, right: 0, height: 420, overflow: 'hidden', textAlign: 'center', opacity: ramp(f, 1176, 1182)}}>
        <div style={{transform: `translateY(${-roll * 420}px)`}}>
          <div style={{height: 420, fontSize: 360, fontWeight: 800, letterSpacing: '-0.06em', lineHeight: '420px', color: C.cream, position: 'relative'}}>
            $50<span style={{fontSize: 80, fontWeight: 300, letterSpacing: '-0.02em'}}>/mo</span>
            <svg width="1080" height="420" style={{position: 'absolute', left: 0, top: 0}}>{strike > 0 && <line x1="170" y1="250" x2={170 + 740 * strike} y2={250 - 70 * strike} stroke={C.orange} strokeWidth="22" strokeLinecap="round"/>}</svg>
          </div>
          <div style={{height: 420, fontSize: 400, fontWeight: 800, letterSpacing: '-0.06em', lineHeight: '420px', ...gradText}}>$0</div>
        </div>
      </div>
      <Pill solid at={1218} style={{left: 0, right: 0, margin: '0 auto', width: 'fit-content', top: 1020}}>Free and open source</Pill>
    </>}
  </Shot>;
};

// ---------- 10–12. The Craft icons persist: a row under the price, a 2×2 choice, then they collapse into the profile. ----------
const Choice: React.FC = () => {
  const f = useCurrentFrame();
  if (f < 1000 || f > 1320) return null;
  const toGrid = ramp(f, 1236, 1254, 0, 1, inOut);
  const toCenter = ramp(f, 1298, 1314, 0, 1, Easing.bezier(0.7, 0, 0.84, 0));
  const HOVER = [1253, 1262, 1271, 1280];
  return <AbsoluteFill>
    {CRAFT.map((name, i) => {
      const inn = pop(f, 1040 + i * 6, 12, 160);
      const [rx, ry] = [540 + (i - 1.5) * 210, 1360], [gx, gy] = gridB(i);
      const x = mix(mix(rx, gx, toGrid), 540, toCenter), y = mix(mix(ry, gy, toGrid), 720, toCenter);
      const size = mix(mix(160, 270, toGrid), 120, toCenter);
      const hovered = f >= HOVER[i] && f < (HOVER[i + 1] ?? 1290);
      const lift = hovered ? 1.12 : 1;
      return <div key={name} style={{position: 'absolute', left: x - size / 2, top: y - size / 2 + Math.sin((f + i * 20) / 20) * 10 * (1 - toCenter), opacity: Math.min(1, inn * 2) * (1 - ramp(f, 1306, 1314)),
        transform: `scale(${inn * lift})`, transition: 'none'}}>
        <Icon name={name} size={size} style={{boxShadow: hovered ? '0 0 0 6px #ff8a4d, 0 0 90px #ff5b1fcc' : '0 30px 70px #000c'}}/>
      </div>;
    })}
    <Cursor show={[1246, 1292]} keys={[[1242, 980, 1700], [HOVER[0], 420, 1000], [HOVER[1], 730, 1000], [HOVER[2], 420, 1310], [HOVER[3], 730, 1310], [1292, 980, 1700]]}/>
  </AbsoluteFill>;
};

const Which: React.FC = () => <Shot from={1240} to={1306} enter="none" exit="rise">
  <Words lines={[[{t: 'Which', at: 1240, light: true}, {t: 'one', at: 1244, light: true}], [{t: 'first?', at: 1283, accent: true}]]} size={150} top={250}/>
</Shot>;

// End card. Instagram gets Follow; YouTube gets Subscribe, then the bell, with the same click and the same timing.
export type Cta = 'follow' | 'subscribe';
const YT = 'M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4a2.5 2.5 0 0 0-1.8 1.8C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8Z';
const Follow: React.FC<{cta: Cta}> = ({cta}) => {
  const f = useCurrentFrame();
  const yt = cta === 'subscribe';
  const av = pop(f, 1306, 11, 180);
  const clicked = f >= 1314, rung = yt && f >= 1326;
  const press = (at: number) => 1 - 0.08 * Math.max(0, 1 - Math.abs(f - at) / 4);
  const swing = rung ? Math.sin((f - 1326) * 1.1) * 18 * Math.max(0, 1 - (f - 1326) / 24) : 0;
  return <Shot from={1306} to={1400} enter="none" exit="none">
    <div style={{position: 'absolute', left: 390, top: 570, width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle at 40% 35%,#ffb36b,#ff5b1f 60%,#b52d0d)',
      boxShadow: '0 0 0 8px #010101, 0 0 0 12px #ff8a4d, 0 0 120px #ff5b1f99', transform: `scale(${av})`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      {yt
        ? <svg width="160" height="160" viewBox="0 0 24 24"><path d={YT} fill="#1a0803"/><path d="M10 9.2v5.6l4.8-2.8Z" fill="#ff7a2e"/></svg>
        : <svg width="150" height="150" viewBox="0 0 24 24" fill="none" stroke="#1a0803" strokeWidth="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.3" cy="6.7" r="1" fill="#1a0803"/></svg>}
    </div>
    <Words lines={[[{t: '@ganeshinmotion', at: 1308}]]} size={72} top={910}/>
    <div style={{position: 'absolute', top: 1040, left: 0, right: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 24}}>
      <div style={{width: yt ? 560 : undefined, textAlign: 'center', padding: yt ? '26px 0' : '26px 84px', borderRadius: 80, fontSize: 60, fontWeight: 800, letterSpacing: '-0.02em',
        background: clicked ? C.cream : C.orange, color: '#1a0803', boxShadow: clicked ? 'none' : '0 0 60px #ff5b1fa0', transform: `scale(${pop(f, 1309) * press(1314)})`}}>
        {yt ? (clicked ? 'Subscribed ✓' : 'Subscribe') : (clicked ? 'Following ✓' : 'Follow')}</div>
      {yt && <div style={{width: 124, height: 124, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: rung ? C.orange : '#1a1210', border: `2px solid ${rung ? C.orange : '#ff8a4d88'}`, boxShadow: rung ? '0 0 60px #ff5b1fa0' : 'none',
        opacity: Math.min(1, pop(f, 1316) * 2), transform: `scale(${pop(f, 1316) * press(1326)})`}}>
        <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke={rung ? '#1a0803' : '#ffd2b0'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
          style={{transform: `rotate(${swing}deg)`, transformOrigin: '50% 10%'}}>
          <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>
          {rung && <><path d="M2 8c0-2.2.7-4.3 2-6"/><path d="M22 8a10 10 0 0 0-2-6"/></>}
        </svg>
      </div>}
    </div>
    <Words lines={[[{t: 'Creative', at: 1320}, {t: 'tools.', at: 1330}], [{t: 'Design', at: 1347, light: true}, {t: 'news.', at: 1356, accent: true}]]} size={104} top={1230}/>
    <Cursor show={[1306, yt ? 1350 : 1340]} keys={yt
      ? [[1302, 960, 1640], [1314, 470, 1102, 1], [1326, 832, 1102, 1], [1350, 940, 1560]]
      : [[1302, 960, 1640], [1314, 600, 1110, 1], [1340, 900, 1560]]}/>
  </Shot>;
};

export const Scenes: React.FC<{cta: Cta}> = ({cta}) => <>
  <Hook/><Reveal/><Quartet/><Apps/><Shortcuts/><Deadline/><Development/><NotYet/><Students/><Choice/><Which/><Follow cta={cta}/>
</>;
export {interpolate, clamp};
