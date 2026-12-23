/**
 * (c) 2026 DriveDE. All rights reserved.
 * This source code is proprietary and protected under international copyright law.
 */

// House fronts for the driver's view: one small generated texture (white walls with windows, tinted by vertex colours) and one merged mesh for all
// houses of a scene. No lettering, no shops, no third-party assets.

import { BoxGeometry, BufferGeometry, Color, Float32BufferAttribute, ShapeUtils, Vector2 } from 'three';
import type { SceneBlock } from '../../data/spotScenes/types';
import { lcg } from './spotLook';

const W = 1024;
const BAND = 128;
/** The texture holds four storeys (bands), each four windows wide; it repeats sideways only. */
const BANDS = { brick: 0, brickGround: 1, plaster: 2, plasterGround: 3 } as const;
const AXES = 4;
const AXIS_M = 2.9; // metres per window
const STOREY_M = 3.1;

export function facadeCanvas(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = BAND * 4;
  const x = c.getContext('2d');
  if (!x) return c;
  const rnd = lcg(71);
  x.fillStyle = '#ffffff';
  x.fillRect(0, 0, W, c.height);
  const cell = W / AXES;
  const bands = Object.values(BANDS);
  bands.forEach((b) => {
    const y0 = b * BAND;
    const ground = b % 2 === 1;
    if (b < 2) {
      // brick courses: rows of slightly different bricks with light joints
      for (let r = 0; r < 32; r++) {
        for (let k = 0; k < 64; k++) {
          const v = 205 + Math.floor(rnd() * 50);
          x.fillStyle = `rgb(${v},${v},${v})`;
          x.fillRect(k * 16 + (r % 2) * 8, y0 + r * 4, 15, 3);
        }
      }
    }
    if (ground) { x.fillStyle = 'rgba(40,40,46,0.35)'; x.fillRect(0, y0 + BAND - 18, W, 18); } // plinth
    x.fillStyle = 'rgba(40,40,46,0.16)';
    x.fillRect(0, y0, W, ground ? 5 : 2); // ledge between the storeys
    for (let i = 0; i < AXES; i++) {
      const door = ground && i === 2;
      const w = door ? 100 : 118;
      const h = door ? 104 : ground ? 66 : 72;
      const wx = i * cell + (cell - w) / 2;
      const wy = y0 + (door ? BAND - h : 26);
      x.fillStyle = 'rgba(30,30,36,0.3)'; x.fillRect(wx - 7, wy - 4, w + 14, h + 7); // reveal
      x.fillStyle = '#ffffff'; x.fillRect(wx - 3, wy - 2, w + 6, h + 4); // frame
      const g = x.createLinearGradient(0, wy, 0, wy + h);
      g.addColorStop(0, door ? '#7b828b' : '#b4c4d2');
      g.addColorStop(1, door ? '#555c66' : '#5b6b79');
      x.fillStyle = g; x.fillRect(wx + 3, wy + 2, w - 6, h - 4);
      if (!door) {
        x.fillStyle = `rgba(240,238,230,${0.25 + rnd() * 0.4})`; // curtains
        x.fillRect(wx + 3, wy + 2, 10 + rnd() * 22, h - 4);
        x.fillStyle = '#ffffff'; x.fillRect(wx + w / 2 - 3, wy, 6, h);
        x.fillRect(wx - 9, wy + h + 1, w + 18, 4); // sill
      }
    }
  });
  return c;
}

/** Walls (one quad per wall and storey), flat roofs and balconies of all blocks with a facade, as one mesh. Undefined without any. */
export function facadeGeometry(blocks: readonly SceneBlock[]): BufferGeometry | undefined {
  const pos: number[] = [];
  const nor: number[] = [];
  const uv: number[] = [];
  const col: number[] = [];
  const tint = new Color();
  const H = BAND * 4;
  // a spot of bare plaster between two windows, for everything without windows
  const PLAIN: [number, number] = [4 / W, 1 - (BANDS.plaster * BAND + 60) / H];
  const vert = (x: number, h: number, y: number, n: readonly [number, number, number], u: number, v: number) => {
    pos.push(x, h, -y); nor.push(n[0], n[1], -n[2]); uv.push(u, v); col.push(tint.r, tint.g, tint.b);
  };
  for (const b of blocks) {
    const f = b.facade;
    if (!f) continue;
    // counter-clockwise, so the walls look outwards
    const pts = b.poly.map(([x, y]) => new Vector2(x, y));
    if (ShapeUtils.isClockWise(pts)) pts.reverse();
    const storeys = Math.max(1, Math.round(b.h / STOREY_M));
    const sh = b.h / storeys;
    pts.forEach((p, i) => {
      const q = pts[(i + 1) % pts.length];
      const len = p.distanceTo(q);
      const dx = (q.x - p.x) / len;
      const dy = (q.y - p.y) / len;
      const n = [dy, 0, -dx] as const;
      const axes = Math.round(len / AXIS_M); // whole windows only; 0 on a short wall
      for (let s = 0; s < storeys; s++) {
        const band = (f.brick && !(s === 0 && f.ground) ? BANDS.brick : BANDS.plaster) + (s === 0 ? 1 : 0);
        tint.set(s === 0 && f.ground ? f.ground : f.wall);
        // each storey starts at another window, so the curtains do not line up
        const u0 = axes ? (s * 3 + i) % AXES / AXES : PLAIN[0];
        const u1 = u0 + axes / AXES;
        const v0 = axes ? 1 - ((band + 1) * BAND - 1) / H : PLAIN[1];
        const v1 = axes ? 1 - (band * BAND + 1) / H : PLAIN[1];
        const a = [p.x, s * sh, p.y, n, u0, v0] as const;
        const c = [q.x, (s + 1) * sh, q.y, n, u1, v1] as const;
        vert(...a); vert(q.x, s * sh, q.y, n, u1, v0); vert(...c);
        vert(...a); vert(...c); vert(p.x, (s + 1) * sh, p.y, n, u0, v1);
        if (f.balcony && s > 0 && len > 8) {
          tint.set(f.balcony);
          for (let k = 1; k < axes; k += 3) {
            const m = ((k + 0.5) / axes) * len;
            const g = new BoxGeometry(2.6, 1.05, 1.1).toNonIndexed();
            const bp = g.attributes.position;
            const bn = g.attributes.normal;
            for (let j = 0; j < bp.count; j++) {
              const al = m + bp.getX(j);
              const out = 0.55 + bp.getZ(j);
              vert(p.x + dx * al + dy * out, s * sh + 0.45 + bp.getY(j), p.y + dy * al - dx * out, [dx * bn.getX(j) + dy * bn.getZ(j), bn.getY(j), dy * bn.getX(j) - dx * bn.getZ(j)], ...PLAIN);
            }
            g.dispose();
          }
        }
      }
    });
    if (f.fascia) {
      tint.set(f.fascia);
      pts.forEach((p, i) => {
        const q = pts[(i + 1) % pts.length];
        const len = p.distanceTo(q);
        const n = [(q.y - p.y) / len, 0, (p.x - q.x) / len] as const;
        const [a, c] = [p, q].map((e) => [e.x + n[0] * 0.05, e.y + n[2] * 0.05]);
        for (const [e, h] of [[a, b.h - 0.6], [c, b.h - 0.6], [c, b.h], [a, b.h - 0.6], [c, b.h], [a, b.h]] as const) vert(e[0], h, e[1], n, ...PLAIN);
      });
    }
    tint.set(f.roof ?? '#84807e');
    for (const t of ShapeUtils.triangulateShape(pts, [])) for (const k of t) vert(pts[k].x, b.h, pts[k].y, [0, 1, 0], ...PLAIN);
  }
  if (pos.length === 0) return undefined;
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new Float32BufferAttribute(col, 3));
  return g;
}
