/**
 * (c) 2026 DriveDE. All rights reserved.
 * This source code is proprietary and protected under international copyright law.
 */

// Level crossing for the driver's view (rails, masts with a dark signal, St Andrew's crosses, open barriers), parked trucks and skip
// containers: everything in one merged mesh with vertex colours. Own simple shapes, no third-party assets.

import { BoxGeometry, BufferGeometry, Color, CylinderGeometry, Float32BufferAttribute, Matrix4 } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { PROP_SIZE, type LevelCrossing, type Poly, type SceneProp } from '../../data/spotScenes/types';
import { lcg } from './spotLook';

const GAUGE = 1.435;
const WHITE = '#eef0f2';
const RED = '#c8181e';
const POLE = '#8b94a1';

/** Setts laid in rows, 3 m wide, in worn greys and browns. */
export function cobbleCanvas(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const x = c.getContext('2d');
  if (!x) return c;
  const rnd = lcg(29);
  x.fillStyle = '#5d5954';
  x.fillRect(0, 0, 512, 512);
  const n = 20;
  const s = 512 / n;
  for (let r = 0; r < n; r++) {
    for (let k = 0; k <= n; k++) {
      const v = 118 + rnd() * 46;
      const w = rnd() * 10;
      x.fillStyle = `rgb(${v + w},${v + 2},${v - w})`;
      const px = (k - (r % 2) * 0.5) * s;
      // the half stones at both edges get the same colour, so the tile repeats without a seam
      if (k === n) { x.drawImage(c, 0, r * s, s / 2, s, 512 - s / 2, r * s, s / 2, s); continue; }
      x.beginPath();
      x.roundRect(px + 1.5, r * s + 1.5, s - 3, s - 3, 5);
      x.fill();
    }
  }
  return c;
}

/** Flat pieces: the ballast under the track, the panel in the road, and in it the dark grooves and the shiny tops of the rails. */
export function crossingFlats(c: LevelCrossing): { ballast: Poly[]; deck: Poly[]; grooves: Poly[]; tops: Poly[] } {
  const ballast: Poly[] = [];
  /** Strip across the panel, `d` metres to the left of the track's centre line, `w` wide. */
  const inDeck = (d: number, w: number): Poly[] => {
    const xs = c.deck.map((p) => p[0]);
    return c.track.slice(1).flatMap((b, i) => {
      const a = c.track[i];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
      const [f, t] = [Math.min(...xs), Math.max(...xs)].map((x) => Math.min(1, Math.max(0, (x - a[0]) / (b[0] - a[0])))).sort((p, q) => p - q);
      if (t <= f) return [];
      const at = (u: number, e: number): [number, number] => [a[0] + (b[0] - a[0]) * u + n[0] * e, a[1] + (b[1] - a[1]) * u + n[1] * e];
      return [[at(f, d - w / 2), at(t, d - w / 2), at(t, d + w / 2), at(f, d + w / 2)]];
    });
  };
  const rail = (GAUGE + 0.07) / 2;
  for (let i = 1; i < c.track.length; i++) {
    const [a, b] = [c.track[i - 1], c.track[i]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.6;
    const nx = -(b[1] - a[1]) / l;
    const ny = (b[0] - a[0]) / l;
    ballast.push([[a[0] - nx, a[1] - ny], [b[0] - nx, b[1] - ny], [b[0] + nx, b[1] + ny], [a[0] + nx, a[1] + ny]]);
  }
  return { ballast, deck: [c.deck], grooves: [...inDeck(rail - 0.04, 0.2), ...inDeck(0.04 - rail, 0.2)], tops: [...inDeck(rail, 0.08), ...inDeck(-rail, 0.08)] };
}

const insideDeck = (p: readonly [number, number], poly: Poly): boolean => {
  let r = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    if (poly[i][1] > p[1] !== poly[j][1] > p[1] && p[0] < ((poly[j][0] - poly[i][0]) * (p[1] - poly[i][1])) / (poly[j][1] - poly[i][1]) + poly[i][0]) r = !r;
  }
  return r;
};

export function crossingGeometry(c: LevelCrossing | undefined, props: readonly SceneProp[] = []): BufferGeometry {
  const parts: BufferGeometry[] = [];
  /** Adds a part that is given in a local frame: x = to the reader's right, y = up, z = towards the reader. */
  const add = (g0: BufferGeometry, frame: Matrix4, hex: string) => {
    const g = g0.toNonIndexed();
    g0.dispose();
    g.applyMatrix4(frame);
    const col = new Color(hex);
    const n = g.attributes.position.count;
    g.setAttribute('color', new Float32BufferAttribute(Array.from({ length: n * 3 }, (_, i) => [col.r, col.g, col.b][i % 3]), 3));
    parts.push(g);
  };
  const box = (frame: Matrix4, w: number, h: number, d: number, x: number, y: number, z: number, hex: string, rot = 0) => {
    const g = new BoxGeometry(w, h, d);
    if (rot) g.rotateZ(rot);
    g.translate(x, y, z);
    add(g, frame, hex);
  };
  const frameAt = (x: number, y: number, angle: number) => new Matrix4().makeRotationY(angle).setPosition(x, 0, -y);

  if (c) {
    for (let i = 1; i < c.track.length; i++) {
      const [a, b] = [c.track[i - 1], c.track[i]];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
      const f = frameAt(a[0], a[1], Math.atan2(u[1], u[0]));
      // pieces of a metre, left out where the panel is (flat strips there, see crossingFlats)
      const n = Math.ceil(len);
      const at = (k: number) => insideDeck([a[0] + (u[0] * len * (k + 0.5)) / n, a[1] + (u[1] * len * (k + 0.5)) / n], c.deck);
      for (let k = 0; k < n;) {
        const flush = at(k);
        let e = k + 1;
        while (e < n && at(e) === flush) e++;
        const l = ((e - k) * len) / n;
        const m = ((e + k) / 2 / n) * len;
        for (const s of flush ? [] : [1, -1]) {
          const z = (s * (GAUGE + 0.07)) / 2;
          box(f, l, 0.05, 0.08, m, 0.16, z, '#aeb2b6');
          box(f, l, 0.14, 0.05, m, 0.07, z, '#6b4a38');
        }
        k = e;
      }
      if (Math.min(Math.abs(a[0]), Math.abs(b[0])) < 45) {
        for (let d = 0.3; d < len; d += 0.65) if (!insideDeck([a[0] + u[0] * d, a[1] + u[1] * d], c.deck) && Math.abs(a[0] + u[0] * d) < 40) box(f, 0.26, 0.1, 2.5, d, 0.01, 0, '#5b5148');
      }
    }
    for (const m of c.masts) {
      const f = frameAt(m.x, m.y, m.facing + Math.PI / 2);
      const pole = new CylinderGeometry(0.075, 0.09, m.arm ? 5.6 : 3.4, 8);
      pole.translate(0, m.arm ? 2.8 : 1.7, 0);
      add(pole, f, POLE);
      const signal = (x: number, y: number) => {
        box(f, 0.58, 1.06, 0.1, x, y, 0.13, WHITE);
        box(f, 0.48, 0.96, 0.14, x, y, 0.13, '#0b0d10');
        box(f, 0.6, 1.08, 0.04, x, y, 0.07, '#3a3f46');
        for (const [dy, hex] of [[0.23, '#42201e'], [-0.23, '#44391a']] as const) {
          const lamp = new CylinderGeometry(0.15, 0.15, 0.02, 14);
          lamp.rotateX(Math.PI / 2);
          lamp.translate(x, y + dy, 0.205);
          add(lamp, f, hex);
          box(f, 0.32, 0.03, 0.16, x, y + dy + 0.18, 0.27, '#0b0d10'); // visor
        }
      };
      const cross = (x: number, y: number) => {
        for (const s of [1, -1]) {
          const rot = (s * Math.PI) / 4;
          const z = 0.13 + s * 0.012;
          box(f, 1.3, 0.19, 0.03, x, y, z - 0.03, '#8a919c', rot); // grey back
          box(f, 0.8, 0.19, 0.03, x, y, z, WHITE, rot);
          for (const e of [0.52, -0.52]) box(f, 0.26, 0.19, 0.03, x + Math.cos(rot) * e, y + Math.sin(rot) * e, z, RED, rot);
        }
      };
      signal(0, 2.85);
      if (m.cross) cross(0, 1.75);
      if (m.arm) {
        box(f, m.arm + 0.4, 0.1, 0.1, -m.arm / 2, 5.5, 0, POLE);
        signal(-m.arm, 4.85);
        cross(-m.arm + 1.25, 4.85);
      }
      // open half barrier: drive housing, counterweight and the boom upright, red and white
      box(f, 0.42, 1.05, 0.5, 0.75, 0.52, -0.1, '#c9cdd2');
      const n = 9;
      for (let k = 0; k < n; k++) box(f, 0.13, 0.5, 0.06, 0.75, 1.15 + k * 0.5, 0.2, k % 2 ? WHITE : RED);
      box(f, 0.3, 0.45, 0.12, 0.75, 0.72, 0.22, '#4b5563');
    }
  }

  for (const p of props) {
    const f = frameAt(p.x, p.y, p.heading); // x = forwards
    const [l, w] = PROP_SIZE[p.kind];
    const wheel = (x: number, z: number, r: number) => {
      const g = new CylinderGeometry(r, r, 0.28, 14);
      g.rotateX(Math.PI / 2);
      g.translate(x, r, z);
      add(g, f, '#1b1d20');
    };
    if (p.kind === 'truck') {
      const front = l / 2;
      box(f, l - 0.4, 0.25, w * 0.5, -0.1, 0.75, 0, '#2b2f35');
      box(f, l - 2, 2.35, w, -1, 2.1, 0, '#d9dce0');
      box(f, l - 1.98, 0.12, w + 0.02, -1, 0.95, 0, '#8a919c');
      box(f, 1.75, 1.0, w - 0.1, front - 0.88, 1.0, 0, '#5b6f8c');
      box(f, 1.55, 1.05, w - 0.16, front - 0.98, 2.0, 0, '#5b6f8c');
      box(f, 0.06, 0.75, w - 0.4, front - 0.2, 2.02, 0, '#17222c');
      box(f, 0.8, 0.6, w - 0.12, front - 0.85, 2.05, 0, '#17222c');
      for (const z of [w / 2 - 0.16, 0.16 - w / 2]) { wheel(front - 0.95, z, 0.45); wheel(-l / 2 + 1.4, z, 0.45); }
      for (const z of [0.85, -0.85]) box(f, 0.04, 0.16, 0.4, -l / 2 + 0.08, 0.78, z, '#8f1a17');
      box(f, 0.03, 2.1, 0.03, -l / 2 - 0.01, 2.1, 0, '#7b8594');
    } else {
      const hex = '#5e1a17';
      box(f, l, 0.1, w, 0, 0.2, 0, '#4a1513');
      for (const s of [1, -1]) {
        box(f, l, 1.35, 0.08, 0, 0.85, s * (w / 2 - 0.04), hex);
        box(f, 0.08, 1.35, w, s * (l / 2 - 0.04), 0.85, 0, hex);
        box(f, l, 0.1, 0.16, 0, 1.52, s * (w / 2 - 0.04), '#76241f');
        for (let k = 0; k < 6; k++) box(f, 0.1, 1.25, 0.06, -l / 2 + 0.4 + (k * (l - 0.8)) / 5, 0.85, s * w / 2, '#4b1412');
        for (let k = 0; k < 3; k++) box(f, 0.06, 1.25, 0.1, (s * l) / 2, 0.85, (k - 1) * (w / 2 - 0.2), '#4b1412');
      }
    }
  }
  const merged = mergeGeometries(parts);
  parts.forEach((g) => g.dispose());
  return merged;
}
