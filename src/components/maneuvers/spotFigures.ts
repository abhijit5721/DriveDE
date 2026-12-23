/**
 * (c) 2026 DriveDE. All rights reserved.
 * This source code is proprietary and protected under international copyright law.
 */

// People for the driver's view: a pedestrian and a cyclist from simple shapes. One merged mesh plus two legs that swing with the distance covered.

import { BufferGeometry, CapsuleGeometry, Color, CylinderGeometry, Float32BufferAttribute, SphereGeometry, TorusGeometry } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export interface FigureModel {
  /** x = forwards, y = up, z = to the right, standing on y = 0. */
  body: BufferGeometry;
  /** Hangs down from its own origin, the hip. */
  leg: BufferGeometry;
  hip: readonly [x: number, y: number, z: number];
  /** Largest swing of a leg (radians) and the swing's phase per metre. */
  swing: number;
  perMetre: number;
}

const SKIN = '#c99a7b';
const TROUSERS = '#2c3442';

function tint(g0: BufferGeometry, hex: string): BufferGeometry {
  const g = g0.index ? g0.toNonIndexed() : g0;
  if (g !== g0) g0.dispose();
  const c = new Color(hex);
  g.setAttribute('color', new Float32BufferAttribute(Array.from({ length: g.attributes.position.count * 3 }, (_, i) => [c.r, c.g, c.b][i % 3]), 3));
  return g;
}

/** Rounded bar between two points in the plane x (forwards), y (up), at the side z. */
function bar(a: readonly [number, number], b: readonly [number, number], z: number, r: number, hex: string): BufferGeometry {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const g = new CapsuleGeometry(r, Math.max(len - r, 0.01), 3, 8);
  g.rotateZ(Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.PI / 2);
  g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z);
  return tint(g, hex);
}

const merged = (parts: BufferGeometry[]): BufferGeometry => {
  const g = mergeGeometries(parts) as BufferGeometry;
  parts.forEach((p) => p.dispose());
  return g;
};

export function buildFigure(kind: 'pedestrian' | 'cyclist', jacket: string): FigureModel {
  const ball = (x: number, y: number, r: number, hex: string) => tint(new SphereGeometry(r, 14, 10).translate(x, y, 0), hex);
  if (kind === 'pedestrian') {
    return {
      body: merged([
        tint(new CapsuleGeometry(0.17, 0.4, 4, 12).scale(0.8, 1, 1.15).translate(0, 1.17, 0), jacket),
        ball(0, 1.63, 0.115, SKIN), tint(new SphereGeometry(0.125, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2).translate(-0.01, 1.65, 0), '#3b2a20'),
        bar([0, 1.4], [0.1, 0.86], 0.24, 0.05, jacket), bar([0, 1.4], [-0.1, 0.86], -0.24, 0.05, jacket),
      ]),
      leg: merged([bar([0, 0], [0, -0.78], 0, 0.07, TROUSERS), bar([-0.02, -0.82], [0.16, -0.82], 0, 0.045, '#1b1d20')]),
      hip: [0, 0.88, 0.09], swing: 0.42, perMetre: 4.2,
    };
  }
  const wheel = (x: number) => tint(new TorusGeometry(0.33, 0.022, 6, 24).translate(x, 0.35, 0), '#1b1d20');
  const FRAME = '#38506e';
  return {
    body: merged([
      wheel(0.55), wheel(-0.55),
      bar([-0.55, 0.35], [-0.12, 0.3], 0, 0.018, FRAME), bar([-0.12, 0.3], [0.38, 0.82], 0, 0.02, FRAME), bar([-0.12, 0.3], [-0.24, 0.86], 0, 0.02, FRAME),
      bar([-0.2, 0.78], [0.38, 0.82], 0, 0.02, FRAME), bar([-0.55, 0.35], [-0.2, 0.78], 0, 0.016, FRAME), bar([0.55, 0.35], [0.38, 1], 0, 0.02, FRAME),
      bar([-0.34, 0.93], [-0.12, 0.93], 0, 0.045, '#1b1d20'), tint(new CylinderGeometry(0.014, 0.014, 0.5, 8).rotateX(Math.PI / 2).translate(0.4, 1.04, 0), '#1b1d20'),
      tint(new CapsuleGeometry(0.16, 0.42, 4, 12).scale(0.85, 1, 1.1).rotateZ(-0.5).translate(-0.08, 1.24, 0), jacket),
      ball(0.12, 1.66, 0.11, SKIN), tint(new SphereGeometry(0.135, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2).translate(0.11, 1.68, 0), '#e6e9ee'),
      bar([0.06, 1.42], [0.38, 1.08], 0.21, 0.045, jacket), bar([0.06, 1.42], [0.38, 1.08], -0.21, 0.045, jacket),
    ]),
    leg: merged([bar([0, 0], [0.26, -0.3], 0, 0.07, TROUSERS), bar([0.26, -0.3], [0.12, -0.66], 0, 0.055, TROUSERS), bar([0.08, -0.69], [0.26, -0.69], 0, 0.04, '#1b1d20')]),
    hip: [-0.2, 0.95, 0.11], swing: 0.24, perMetre: 1.5,
  };
}
