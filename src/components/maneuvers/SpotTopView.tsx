/**
 * (c) 2026 DriveDE. All rights reserved.
 * This source code is proprietary and protected under international copyright law.
 */

import { memo, useId, useMemo, type ReactElement } from 'react';
import { arrowPolygons, layoutSignIcons, PROP_SIZE, type CarColour, type LevelCrossing, type Poly, type SceneProp, type SceneSign, type SceneSignal, type SignalColour, type SpotScene } from '../../data/spotScenes/types';
import { litLamps, type CarState, type TimelineState } from '../../utils/spotTimeline';

const CAR_IMG: Record<CarColour, string> = {
  blue: '/topdown-car.png',
  gray: '/topdown-car-gray.png',
  slate: '/topdown-car-slate.png',
  red: '/topdown-car-red.png',
  green: '/topdown-car-green.png',
  sand: '/topdown-car-sand.png',
  bordeaux: '/topdown-car-bordeaux.png',
  navy: '/topdown-car-navy.png',
};

/** Jackets of the people in the scenes. */
const PERSON: Partial<Record<CarColour, string>> = { navy: '#24407a', bordeaux: '#8e2b3a', green: '#2f9e5b' };

const LAMP_COLOURS = { red: '#ef4444', yellow: '#fbbf24', green: '#22c55e' } as const;

// svg y is flipped: svgY = -y. The data stays in world metres.
const pts = (q: Poly) => q.map(([x, y]) => `${x.toFixed(2)},${(-y).toFixed(2)}`).join(' ');

const GROUND = 'fill-[#d9e6c8] dark:fill-[#1c3027]';
const ASPHALT = 'fill-[#8d97a6] stroke-[#8d97a6] dark:fill-[#3a4454] dark:stroke-[#3a4454]';

const StaticScene = memo(function StaticScene({ scene }: { scene: SpotScene }) {
  const [vx, vy, vw, vh] = scene.topView;
  const inView = (x: number, y: number, m = 3) => x > vx - m && x < vx + vw + m && -y > vy - m && -y < vy + vh + m;
  const arrows = useMemo(() => scene.arrows.flatMap((a) => arrowPolygons(a.kind, a.x, a.y, a.heading)), [scene]);
  return (
    <g>
      <rect x={vx - 2} y={vy - 2} width={vw + 4} height={vh + 4} className={GROUND} />
      {scene.trees.filter((t) => inView(t.x, t.y)).map((t, i) => (
        <g key={i} opacity={0.9}>
          <circle cx={t.x + 0.5} cy={-t.y + 0.6} r={t.r} className="fill-[#9db98a]/50 dark:fill-black/25" />
          <circle cx={t.x} cy={-t.y} r={t.r} className={t.broad ? 'fill-[#a9c995] dark:fill-[#2c5139]' : 'fill-[#8fb79c] dark:fill-[#24432f]'} />
          <circle cx={t.x - t.r * 0.25} cy={-t.y - t.r * 0.25} r={t.r * 0.55} className="fill-white/20 dark:fill-white/5" />
        </g>
      ))}
      {scene.footpaths.map((q, i) => <polygon key={i} points={pts(q)} className="fill-[#d3d8df] dark:fill-[#566275]" />)}
      {scene.blocks?.map((b, i) => <polygon key={i} points={pts(b.poly)} className={b.kind === 'hedge' ? 'fill-[#7fa86c] dark:fill-[#2f5a3a]' : 'fill-[#c9c2b6] stroke-[#a8a196] dark:fill-[#4a4f5a] dark:stroke-[#5d6370]'} strokeWidth={b.kind === 'hedge' ? 0 : 0.15} />)}
      {scene.roads.map((q, i) => <polygon key={i} points={pts(q)} className={ASPHALT} strokeWidth={0.05} />)}
      {scene.surfaces?.map((q, i) => <polygon key={i} points={pts(q.poly)} className={q.kind === 'cobble' ? 'fill-[#7f7a75] dark:fill-[#46413d]' : 'fill-[#bdb8ae] dark:fill-[#5b574f]'} />)}
      {scene.cuts.map((q, i) => <polygon key={i} points={pts(q)} className={GROUND} />)}
      {scene.islands.map((q, i) => <polygon key={i} points={pts(q)} className="fill-[#c4d9ab] dark:fill-[#27422f]" />)}
      {scene.kerbPaths.map((path, i) => <polyline key={i} points={pts(path)} fill="none" stroke="#e2e8f0" strokeWidth={0.18} strokeLinejoin="round" opacity={0.7} />)}
      {scene.cycle.map((q, i) => <polygon key={i} points={pts(q)} className="fill-[#d9857e] dark:fill-[#a24c4c]" />)}
      {scene.crossings.map((q, i) => <polygon key={i} points={pts(q)} fill="#f8fafc" opacity={0.95} />)}
      {scene.zebra.map((q, i) => <polygon key={i} points={pts(q)} fill="#ffffff" />)}
      {scene.lines.map((q, i) => <polygon key={i} points={pts(q)} fill="#f8fafc" opacity={0.92} />)}
      {scene.stopLines.map((q, i) => <polygon key={i} points={pts(q)} fill="#ffffff" />)}
      {arrows.map((poly, i) => <polygon key={i} points={pts(poly)} fill="#f8fafc" opacity={0.92} />)}
      {scene.crossing && <Crossing c={scene.crossing} />}
      {scene.props?.map((q, i) => <Prop key={i} p={q} />)}
    </g>
  );
});

/** Track with sleepers, the flush panel in the road, and masts with an upright barrier, a dark signal and the cross. */
function Crossing({ c }: { c: LevelCrossing }) {
  const line = pts(c.track);
  return (
    <g>
      <polyline points={line} fill="none" stroke="#8b8378" strokeWidth={3} />
      <polyline points={line} fill="none" stroke="#5f574e" strokeWidth={2.4} strokeDasharray="0.26 0.4" />
      <polygon points={pts(c.deck)} fill="#6f7681" />
      <polyline points={line} fill="none" stroke="#e5e7eb" strokeWidth={1.66} />
      <polyline points={line} fill="none" stroke="#7a736a" strokeWidth={1.3} />
      <clipPath id="spot-deck"><polygon points={pts(c.deck)} /></clipPath>
      <polyline points={line} fill="none" stroke="#6f7681" strokeWidth={1.3} clipPath="url(#spot-deck)" />
      {c.masts.map((m, i) => {
        // the driver's right, seen by the drivers it faces
        const rx = -Math.sin(m.facing);
        const ry = Math.cos(m.facing);
        const heads = [[m.x, m.y], ...(m.arm ? [[m.x - rx * m.arm, m.y - ry * m.arm]] : [])];
        return (
          <g key={i}>
            {m.arm && <line x1={m.x} y1={-m.y} x2={heads[1][0]} y2={-heads[1][1]} stroke="#475569" strokeWidth={0.16} />}
            <circle cx={m.x} cy={-m.y} r={0.3} fill="#475569" stroke="#f8fafc" strokeWidth={0.1} />
            {/* open barrier: seen from above it is only its foot */}
            <rect x={m.x + rx * 0.75 - 0.4} y={-(m.y + ry * 0.75) - 0.4} width={0.8} height={0.8} rx={0.1} fill="#ffffff" stroke="#dc2626" strokeWidth={0.22} />
            {heads.map(([x, y], k) => (
              <g key={k} transform={`translate(${x} ${-y - (k === 0 ? 1.4 : 0)})`}>
                <rect x={-0.5} y={-0.85} width={1} height={1.7} rx={0.15} fill="#0b0f16" stroke="#ffffff" strokeWidth={0.14} />
                <circle cy={-0.38} r={0.26} fill="#5a2a2a" />
                <circle cy={0.38} r={0.26} fill="#57491f" />
              </g>
            ))}
            {m.cross && (
              <g transform={`translate(${m.x + rx * 2} ${-(m.y + ry * 2)})`} fill="none" strokeWidth={0.36}>
                <path d="M-0.8,-0.8 L0.8,0.8 M0.8,-0.8 L-0.8,0.8" stroke="#dc2626" />
                <path d="M-0.42,-0.42 L0.42,0.42 M0.42,-0.42 L-0.42,0.42" stroke="#ffffff" />
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
}

function Prop({ p }: { p: SceneProp }) {
  const [l, w] = PROP_SIZE[p.kind];
  return (
    <g transform={`translate(${p.x} ${-p.y}) rotate(${(-p.heading * 180) / Math.PI})`}>
      <rect x={-l / 2 + 0.2} y={-w / 2 + 0.3} width={l} height={w} rx={0.2} fill="#0f172a" opacity={0.25} />
      {p.kind === 'skip' ? (
        <>
          <rect x={-l / 2} y={-w / 2} width={l} height={w} rx={0.15} fill="#7c2320" />
          <rect x={-l / 2 + 0.3} y={-w / 2 + 0.25} width={l - 0.6} height={w - 0.5} fill="#4a1513" />
        </>
      ) : (
        <>
          <rect x={-l / 2} y={-w / 2} width={l - 2} height={w} rx={0.12} fill="#e2e5e9" stroke="#94a3b8" strokeWidth={0.1} />
          <rect x={l / 2 - 1.8} y={-w / 2 + 0.05} width={1.8} height={w - 0.1} rx={0.3} fill="#5b6f8c" />
          <rect x={l / 2 - 0.6} y={-w / 2 + 0.25} width={0.4} height={w - 0.5} rx={0.1} fill="#1e2c3a" />
        </>
      )}
    </g>
  );
}

/** Signal head with the live colour. The learner's own heads are a little larger. */
function Signal({ g, colour }: { g: SceneSignal; colour: SignalColour }) {
  const lit = litLamps(colour);
  const k = g.own ? 1 : 0.8;
  return (
    <g>
      {Math.hypot(g.x - g.foot[0], g.y - g.foot[1]) > 1 && <line x1={g.foot[0]} y1={-g.foot[1]} x2={g.x} y2={-g.y} stroke="#475569" strokeWidth={0.14} opacity={0.8} />}
      <circle cx={g.foot[0]} cy={-g.foot[1]} r={0.32} fill="#475569" stroke="#f8fafc" strokeWidth={0.1} />
      <g transform={`translate(${g.x} ${-g.y}) scale(${k})`}>
        <rect x={-0.62} y={-1.5} width={1.24} height={3} rx={0.5} fill="#0f172a" stroke="#f8fafc" strokeWidth={0.14} />
        <circle cx={0} cy={-0.85} r={0.36} fill={lit.red ? LAMP_COLOURS.red : '#4a2222'} />
        <circle cx={0} cy={0} r={0.36} fill={lit.yellow ? LAMP_COLOURS.yellow : '#4a4422'} />
        <circle cx={0} cy={0.85} r={0.36} fill={lit.green ? LAMP_COLOURS.green : '#17381f'} />
      </g>
    </g>
  );
}

/** Small upright sign icon (about 1.9 m wide) next to its post, at the spot chosen by layoutSignIcons. */
function SignIcon({ g, at }: { g: SceneSign; at: [number, number] }) {
  const [x, y] = at;
  let body: ReactElement;
  switch (g.kind) {
    case 's205':
      body = <polygon points="-0.95,-0.75 0.95,-0.75 0,0.95" fill="#ffffff" stroke="#dc2626" strokeWidth={0.34} strokeLinejoin="round" />;
      break;
    case 's222':
    case 's222l': {
      const sg = g.kind === 's222' ? 1 : -1;
      body = (
        <>
          <circle r={0.85} fill="#2563eb" stroke="#ffffff" strokeWidth={0.14} />
          <path d={`M${-0.35 * sg},-0.45 L${0.35 * sg},0.4 M${0.38 * sg},-0.02 L${0.35 * sg},0.4 L${-0.08 * sg},0.38`} stroke="#ffffff" strokeWidth={0.2} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </>
      );
      break;
    }
    case 's301':
    case 's306':
      body = (
        <>
          <rect x={-0.72} y={-0.72} width={1.44} height={1.44} rx={0.12} transform="rotate(45)" fill="#facc15" stroke={g.kind === 's306' ? '#111827' : '#ffffff'} strokeWidth={0.2} />
          {g.kind === 's306' && <rect x={-0.5} y={-0.5} width={1} height={1} rx={0.08} transform="rotate(45)" fill="none" stroke="#ffffff" strokeWidth={0.1} />}
        </>
      );
      break;
    case 's350':
      body = (
        <>
          <rect x={-0.8} y={-0.8} width={1.6} height={1.6} rx={0.2} fill="#2563eb" stroke="#ffffff" strokeWidth={0.12} />
          <polygon points="0,-0.5 0.5,0.3 -0.5,0.3" fill="#ffffff" />
          <path d="M-0.55,0.55 H0.55" stroke="#ffffff" strokeWidth={0.14} />
        </>
      );
      break;
    case 'chevron':
      body = (
        <>
          <rect x={-0.45} y={-0.85} width={0.9} height={1.7} rx={0.1} fill="#ffffff" stroke="#dc2626" strokeWidth={0.12} />
          <path d="M-0.35,-0.45 L0,-0.1 L0.35,-0.45 M-0.35,0.15 L0,0.5 L0.35,0.15" stroke="#dc2626" strokeWidth={0.2} fill="none" />
        </>
      );
      break;
    case 's267':
      body = (
        <>
          <circle r={0.85} fill="#dc2626" stroke="#ffffff" strokeWidth={0.14} />
          <rect x={-0.55} y={-0.17} width={1.1} height={0.34} fill="#ffffff" />
        </>
      );
      break;
    case 'plateCyclePed':
      body = (
        <>
          <rect x={-0.7} y={-0.6} width={1.4} height={1.2} rx={0.1} fill="#ffffff" stroke="#475569" strokeWidth={0.1} />
          <path d="M-0.5,0.2 a0.2,0.2 0 1 0 0.01,0 M0.1,0.2 a0.2,0.2 0 1 0 0.01,0 M0.48,-0.15 V0.4" stroke="#111827" strokeWidth={0.1} fill="none" />
        </>
      );
      break;
    case 's274':
    case 's274v50':
      body = (
        <>
          <circle r={1.05} fill="#ffffff" />
          <circle r={0.82} fill="#ffffff" stroke="#dc2626" strokeWidth={0.28} />
          <text x={0} y={0.33} textAnchor="middle" fontSize={0.92} fontWeight={700} fill="#111827" fontFamily="inherit">{g.kind === 's274' ? '30' : '50'}</text>
        </>
      );
      break;
    case 's2742':
      body = (
        <>
          <rect x={-0.95} y={-0.95} width={1.9} height={1.9} rx={0.15} fill="#ffffff" stroke="#475569" strokeWidth={0.1} />
          <circle cy={-0.18} r={0.56} fill="none" stroke="#9ca3af" strokeWidth={0.18} />
          <text x={0} y={0.06} textAnchor="middle" fontSize={0.66} fontWeight={700} fill="#9ca3af" fontFamily="inherit">30</text>
          <path d="M-0.8,0.5 L0.5,-0.8 M-0.65,0.65 L0.65,-0.65 M-0.5,0.8 L0.8,-0.5" stroke="#1f2937" strokeWidth={0.08} fill="none" />
        </>
      );
      break;
    case 's274Kita': {
      // the tall panel: the 30 with a small panel of text lines below, or its plain grey back; larger than the other icons, so moved away from the road
      const k = 1.45;
      body = (
        <g transform={`translate(${-Math.sin(g.facing) * 1.7} ${-Math.cos(g.facing) * 1.7}) scale(${k})`}>
          <rect x={-1.05} y={-1.05} width={2.1} height={4} rx={0.15} fill={g.back ? '#8a919c' : '#ffffff'} stroke={g.back ? '#f8fafc' : '#111827'} strokeWidth={0.1} />
          {!g.back && (
            <>
              <circle r={0.78} fill="#ffffff" stroke="#dc2626" strokeWidth={0.26} />
              <text x={0} y={0.33} textAnchor="middle" fontSize={0.92} fontWeight={700} fill="#111827" fontFamily="inherit">30</text>
              <text textAnchor="middle" fontSize={0.52} fontWeight={700} fill="#111827" fontFamily="inherit"><tspan x={0} y={1.55}>150 m</tspan><tspan x={0} y={2.1}>Mo-Fr</tspan><tspan x={0} y={2.65}>6-19 h</tspan></text>
            </>
          )}
        </g>
      );
      break;
    }
    case 's250': {
      // closed road; with the zone sign above and the plate below it, it is drawn larger and moved away from the road; alone, it stands to the left of its signal mast
      const k = g.scale ?? 1;
      const d = g.plate ? 1.4 : -2;
      body = (
        <g transform={`translate(${-Math.sin(g.facing) * d} ${-Math.cos(g.facing) * d}) scale(${k})`}>
          <circle r={1.02} fill="#ffffff" />
          <circle r={0.78} fill="#ffffff" stroke="#dc2626" strokeWidth={0.32} />
          {g.above === 's2741' && (
            <>
              <rect x={-0.95} y={-3} width={1.9} height={1.9} rx={0.12} fill="#ffffff" stroke="#111827" strokeWidth={0.08} />
              <circle cy={-2.22} r={0.5} fill="none" stroke="#dc2626" strokeWidth={0.16} />
              <text textAnchor="middle" fontWeight={700} fill="#111827" fontFamily="inherit"><tspan x={0} y={-2.02} fontSize={0.55}>30</tspan><tspan x={0} y={-1.22} fontSize={0.4}>ZONE</tspan></text>
            </>
          )}
          {g.plate === 'plateAnlieger' && (
            <>
              <rect x={-1.3} y={1.12} width={2.6} height={1.4} rx={0.1} fill="#ffffff" stroke="#111827" strokeWidth={0.08} />
              <text textAnchor="middle" fontSize={0.58} fontWeight={700} fill="#111827" fontFamily="inherit"><tspan x={0} y={1.72}>Anlieger</tspan><tspan x={0} y={2.32}>frei</tspan></text>
            </>
          )}
        </g>
      );
      break;
    }
    case 's720':
      body = (
        <>
          <rect x={-0.85} y={-0.85} width={1.7} height={1.7} rx={0.12} fill="#0a0c0f" stroke="#f8fafc" strokeWidth={0.12} />
          <path d="M-0.55,0 H0.2 M0.05,-0.45 L0.6,0 L0.05,0.45 Z" stroke="#22c55e" strokeWidth={0.24} fill="#22c55e" />
        </>
      );
      break;
    case 'dirMast':
      body = <rect x={-0.95} y={-0.65} width={1.9} height={1.3} rx={0.1} fill="#8a919c" stroke="#ffffff" strokeWidth={0.12} />;
      break;
    default:
      body = (
        <>
          <rect x={-1} y={-0.65} width={2} height={1.3} rx={0.15} fill="#2563eb" stroke="#ffffff" strokeWidth={0.12} />
          <path d="M-0.55,0 H0.55 M0.15,-0.3 L0.55,0 L0.15,0.3" stroke="#ffffff" strokeWidth={0.14} fill="none" strokeLinecap="round" />
        </>
      );
  }
  return (
    <g>
      <line x1={g.x} y1={-g.y} x2={x} y2={-y} stroke="#475569" strokeWidth={0.12} opacity={0.8} />
      <circle cx={g.x} cy={-g.y} r={0.22} fill="#475569" />
      <g transform={`translate(${x} ${-y})`}>
        {body}
        {g.plate === 's209' && (
          <g transform="translate(0 2)">
            <circle r={0.9} fill="#2563eb" stroke="#ffffff" strokeWidth={0.14} />
            <path d="M-0.5,0 H0.2 M0.1,-0.35 L0.55,0 L0.1,0.35 Z" stroke="#ffffff" strokeWidth={0.2} fill="#ffffff" />
          </g>
        )}
        {g.plate === 'plateWerktags' && (
          <>
            <rect x={-1.35} y={1.15} width={2.7} height={1.5} rx={0.12} fill="#ffffff" stroke="#111827" strokeWidth={0.1} />
            <text textAnchor="middle" fontSize={0.6} fontWeight={700} fill="#111827" fontFamily="inherit"><tspan x={0} y={1.8}>werktags</tspan><tspan x={0} y={2.45}>6-22h</tspan></text>
          </>
        )}
      </g>
    </g>
  );
}

/** Offset (svg units, upright) of the "Du" label: close to the car, never on top of another car or a signal. */
function labelOffset(me: CarState, others: CarState[], avoid: [number, number][]): [number, number] {
  const dirs: [number, number][] = [[0, 1], [0, -1], [-1, 0], [1, 0], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]];
  let best: [number, number] = [0, 3.6];
  let bestScore = -Infinity;
  for (const radius of [3.5, 4.3, 5.2]) {
    for (const [dx, dy] of dirs) {
      const ox = dx * radius;
      const oy = dy * radius;
      const lx = me.x + ox;
      const ly = -me.y + oy;
      let gap = Infinity;
      for (const o of others) gap = Math.min(gap, Math.hypot(lx - o.x, ly + o.y) - (o.vehicle === 'bus' ? 6 : 2.4));
      for (const [ax, ay] of avoid) gap = Math.min(gap, Math.hypot(lx - ax, ly - ay) - 2.3);
      const c = Math.cos(me.heading);
      const sn = Math.sin(me.heading);
      const along = ox * c - oy * sn;
      const across = ox * sn + oy * c;
      const own = Math.hypot(along / 3.9, across / 2.6);
      const score = Math.min(gap - 1.6, (own - 1) * 3) - radius * 0.05;
      if (score > bestScore) { bestScore = score; best = [ox, oy]; }
    }
    if (bestScore > 0.2) break;
  }
  return best;
}

function Car({ car, t, label, labelAt }: { car: CarState; t: number; label?: string; labelAt?: [number, number] }) {
  const deg = (-car.heading * 180) / Math.PI;
  const blink = Math.floor(t * 2.5) % 2 === 0;
  const learner = car.role === 'learner';
  const ind = car.indicator !== 'none' && blink;
  // heading is counter-clockwise, svg y points down: the car's left is -y in the car frame
  const side = car.indicator === 'left' ? -1 : 1;
  if (car.vehicle === 'bus') {
    return (
      <g transform={`translate(${car.x} ${-car.y}) rotate(${deg})`}>
        <rect x={-6} y={-1.3} width={12.2} height={2.7} rx={0.7} fill="#0f172a" opacity={0.22} filter="url(#spot-soft)" transform="translate(0.2 0.3)" />
        <rect x={-6} y={-1.275} width={12} height={2.55} rx={0.55} fill="#e5e7eb" stroke="#94a3b8" strokeWidth={0.12} />
        <rect x={-5.5} y={-0.95} width={10.7} height={1.9} rx={0.35} fill="#d4dae2" />
        <rect x={-3.4} y={-0.5} width={5.6} height={1} rx={0.2} fill="#bcc5d0" />
        <path d="M5.15,-1.05 L5.85,-0.8 L5.85,0.8 L5.15,1.05 Z" fill="#1e2c3a" />
        <rect x={-5.9} y={-1.0} width={0.25} height={2.0} rx={0.1} fill="#1e2c3a" opacity={0.7} />
        <g fill="#fef9c3"><circle cx={5.9} cy={-0.95} r={0.2} /><circle cx={5.9} cy={0.95} r={0.2} /></g>
        {car.brake && (
          <g fill="#ef4444">
            <rect x={-6.1} y={-1.15} width={0.25} height={0.55} rx={0.08} />
            <rect x={-6.1} y={0.6} width={0.25} height={0.55} rx={0.08} />
          </g>
        )}
        {ind && (
          <g fill="#fbbf24">
            <circle cx={5.85} cy={side * 1.15} r={0.3} />
            <circle cx={-5.85} cy={side * 1.15} r={0.3} />
          </g>
        )}
      </g>
    );
  }
  if (car.vehicle === 'pedestrian' || car.vehicle === 'cyclist') {
    // drawn a little larger than life, so that they are seen
    return (
      <g transform={`translate(${car.x} ${-car.y}) rotate(${deg}) scale(1.9)`} data-testid={`spot-${car.vehicle}`}>
        {car.vehicle === 'cyclist' && <path d="M-0.9,0 H0.9 M0.45,-0.3 V0.3" stroke="#111827" strokeWidth={0.13} strokeLinecap="round" />}
        <ellipse rx={0.24} ry={0.38} fill={PERSON[car.colour] ?? '#475569'} stroke="#ffffff" strokeWidth={0.08} />
        <circle cx={0.04} r={0.17} fill="#e8b995" stroke="#3b2a20" strokeWidth={0.05} />
      </g>
    );
  }
  if (car.vehicle === 'van') {
    return (
      <g transform={`translate(${car.x} ${-car.y}) rotate(${deg})`}>
        <rect x={-2.5} y={-0.97} width={5} height={1.95} rx={0.4} fill="#0f172a" opacity={0.25} filter="url(#spot-soft)" transform="translate(0.2 0.3)" />
        <rect x={-2.5} y={-0.97} width={5} height={1.95} rx={0.35} fill="#f4f6f8" stroke="#94a3b8" strokeWidth={0.1} />
        <path d="M1.05,-0.78 L1.75,-0.68 L1.75,0.68 L1.05,0.78 Z" fill="#1e2c3a" />
      </g>
    );
  }
  return (
    <g transform={`translate(${car.x} ${-car.y}) rotate(${deg})`}>
      <rect x={-2.2} y={-0.95} width={4.4} height={1.9} rx={0.6} fill="#0f172a" opacity={0.25} filter="url(#spot-soft)" transform="translate(0.2 0.3)" />
      <image href={CAR_IMG[car.colour]} x={-2.25} y={-1.17} width={4.5} height={2.35} preserveAspectRatio="xMidYMid meet" />
      <g fill="#fef9c3" opacity={0.9}><circle cx={2.1} cy={-0.7} r={0.18} /><circle cx={2.1} cy={0.7} r={0.18} /></g>
      {car.brake && (
        <g fill="#ef4444">
          <rect x={-2.3} y={-0.9} width={0.24} height={0.5} rx={0.08} />
          <rect x={-2.3} y={0.4} width={0.24} height={0.5} rx={0.08} />
        </g>
      )}
      {ind && (
        <g fill="#fbbf24">
          <circle cx={1.85} cy={side * 0.98} r={0.27} />
          <circle cx={-2.05} cy={side * 0.98} r={0.27} />
        </g>
      )}
      {learner && <rect x={-2.55} y={-1.4} width={5.1} height={2.8} rx={0.8} fill="none" stroke="#f59e0b" strokeWidth={0.3} />}
      {learner && label && (
        // keep the label upright whatever the heading
        <g transform={`rotate(${-deg}) translate(${labelAt?.[0] ?? 0} ${labelAt?.[1] ?? 3.6})`}>
          <rect x={-1.7} y={-1.2} width={3.4} height={2} rx={1} fill="#f59e0b" stroke="#ffffff" strokeWidth={0.14} />
          <text x={0} y={0.33} textAnchor="middle" fontSize={1.5} fontWeight={700} fill="#1e293b" fontFamily="inherit">{label}</text>
        </g>
      )}
    </g>
  );
}

interface Props {
  scene: SpotScene;
  state: TimelineState;
  youLabel: string;
  ariaLabel: string;
  /** Rings the short mark in the middle of the junction. */
  highlight?: boolean;
}

function SpotTopViewBase({ scene, state, youLabel, ariaLabel, highlight }: Props) {
  const gradId = useId().replace(/:/g, '');
  const signSpots = useMemo(() => layoutSignIcons(scene), [scene]);
  const cars = state.cars.filter((c) => c.visible);
  const avoid: [number, number][] = [[scene.highlight.x, -scene.highlight.y], ...scene.signals.map((q): [number, number] => [q.x, -q.y])];
  const ordered = [...cars.filter((c) => c.role !== 'learner'), ...cars.filter((c) => c.role === 'learner')];
  const me = cars.find((c) => c.role === 'learner');
  let [vx, vy, vw, vh] = scene.topView;
  if (scene.follow && me) {
    // the window keeps the learner in its lower part, with a view of the road ahead
    const [w, h] = scene.follow;
    vx = Math.min(Math.max(me.x + Math.cos(me.heading) * h * 0.2 - w / 2, vx), vx + vw - w);
    vy = Math.min(Math.max(-me.y - Math.sin(me.heading) * h * 0.2 - h / 2, vy), vy + vh - h);
    vw = w;
    vh = h;
  }
  const glance = Math.abs(state.glance);
  // soft view cone of a glance: from the front of the learner's car, 14 m deep, 50 degrees wide
  const cone = me && glance > 0.05 ? (() => {
    const dir = me.heading + state.glance;
    const nx = me.x + Math.cos(me.heading) * 0.8;
    const ny = me.y + Math.sin(me.heading) * 0.8;
    const R = 14;
    const half = (26 * Math.PI) / 180;
    const p = (a: number): string => `${(nx + Math.cos(a) * R).toFixed(2)},${(-(ny + Math.sin(a) * R)).toFixed(2)}`;
    return { nx, ny, R, d: `M${nx.toFixed(2)},${(-ny).toFixed(2)} L${p(dir + half)} A${R},${R} 0 0 0 ${p(dir - half)} Z`, k: Math.min(1, glance / 0.5) };
  })() : null;
  return (
    <svg viewBox={`${vx} ${vy} ${vw} ${vh}`} className="block h-full w-full" role="img" aria-label={ariaLabel} preserveAspectRatio="xMidYMid slice">
      <defs>
        <filter id="spot-soft" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="0.25" /></filter>
        {cone && (
          <radialGradient id={`cone-${gradId}`} gradientUnits="userSpaceOnUse" cx={cone.nx} cy={-cone.ny} r={cone.R}>
            <stop offset="0" stopColor="#fbbf24" stopOpacity={0.55 * cone.k} />
            <stop offset="1" stopColor="#fbbf24" stopOpacity={0} />
          </radialGradient>
        )}
      </defs>
      <StaticScene scene={scene} />
      {highlight && (
        <g>
          <circle cx={scene.highlight.x} cy={-scene.highlight.y} r={scene.highlight.r ?? 1.9} fill="#f59e0b" fillOpacity={0.16} stroke="#f59e0b" strokeWidth={0.26} />
          {!scene.highlight.r && <circle cx={scene.highlight.x} cy={-scene.highlight.y} r={1.0} fill="none" stroke="#fde68a" strokeWidth={0.12} opacity={0.9} />}
        </g>
      )}
      {scene.signs.map((q, i) => <SignIcon key={i} g={q} at={signSpots[i]} />)}
      {scene.signals.map((q) => <Signal key={q.id} g={q} colour={state.signals[q.arm]} />)}
      {cone && <path d={cone.d} fill={`url(#cone-${gradId})`} data-testid="spot-cone" />}
      {ordered.map((c) => (
        <Car key={c.id} car={c} t={state.t} label={youLabel} labelAt={c.role === 'learner' ? labelOffset(c, cars.filter((o) => o !== c), avoid) : undefined} />
      ))}
    </svg>
  );
}

export const SpotTopView = memo(SpotTopViewBase);
export default SpotTopView;
