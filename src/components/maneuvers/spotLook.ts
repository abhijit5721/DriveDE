/**
 * (c) 2026 DriveDE. All rights reserved.
 * This source code is proprietary and protected under international copyright law.
 */

// Generated textures for the driver's view (asphalt, grass, worn markings, sky with soft clouds,
// leaf cards, a far tree line). Everything is drawn on small canvases: no downloads, no photos.

import { BufferGeometry, CanvasTexture, Float32BufferAttribute, RepeatWrapping, SRGBColorSpace, Vector3 } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export function lcg(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

function canvas(w: number, h: number): { c: HTMLCanvasElement; x: CanvasRenderingContext2D | null } {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return { c, x: c.getContext('2d') };
}

function tex(c: HTMLCanvasElement, aniso: number, repeat = true): CanvasTexture {
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = aniso;
  if (repeat) { t.wrapS = RepeatWrapping; t.wrapT = RepeatWrapping; }
  return t;
}

/** Periodic value noise on a g x g grid, sampled bilinearly (smoothstep). */
function noiseGrid(g: number, rnd: () => number): (u: number, v: number) => number {
  const a = new Float32Array(g * g);
  for (let i = 0; i < a.length; i++) a[i] = rnd();
  return (u, v) => {
    const x = (((u % 1) + 1) % 1) * g;
    const y = (((v % 1) + 1) % 1) * g;
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const fx = x - x0;
    const fy = y - y0;
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);
    const at = (i: number, j: number) => a[(j % g) * g + (i % g)];
    const top = at(x0, y0) * (1 - sx) + at(x0 + 1, y0) * sx;
    const bot = at(x0, y0 + 1) * (1 - sx) + at(x0 + 1, y0 + 1) * sx;
    return top * (1 - sy) + bot * sy;
  };
}

function shade(base: [number, number, number], k: number): string {
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
  return `rgb(${f(base[0])},${f(base[1])},${f(base[2])})`;
}

/** Asphalt: fine grain, coarse tone variation, a few darker repair patches. One tile = 12 m. */
export function asphaltCanvas(): HTMLCanvasElement {
  const N = 512;
  const { c, x } = canvas(N, N);
  if (!x) return c;
  const rnd = lcg(5);
  const n1 = noiseGrid(4, rnd);
  const n2 = noiseGrid(12, rnd);
  const n3 = noiseGrid(40, rnd);
  const img = x.createImageData(N, N);
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const u = i / N;
      const v = j / N;
      let k = 0.84 + (n1(u, v) - 0.5) * 0.36 + (n2(u, v) - 0.5) * 0.24 + (n3(u, v) - 0.5) * 0.18 + (rnd() - 0.5) * 0.2;
      if (rnd() > 0.992) k += 0.22;
      const o = (j * N + i) * 4;
      img.data[o] = 96 * k;
      img.data[o + 1] = 99 * k;
      img.data[o + 2] = 106 * k;
      img.data[o + 3] = 255;
    }
  }
  x.putImageData(img, 0, 0);
  // repair patches and a hairline crack, drawn once
  x.fillStyle = 'rgba(30,32,38,0.16)';
  x.fillRect(60, 300, 190, 70);
  x.fillStyle = 'rgba(30,32,38,0.12)';
  x.fillRect(330, 90, 90, 210);
  x.strokeStyle = 'rgba(25,26,30,0.35)';
  x.lineWidth = 1;
  x.beginPath();
  x.moveTo(20, 140);
  for (let i = 1; i < 12; i++) x.lineTo(20 + i * 24, 140 + (rnd() - 0.5) * 22);
  x.stroke();
  return c;
}

export function grassCanvas(): HTMLCanvasElement {
  const N = 256;
  const { c, x } = canvas(N, N);
  if (!x) return c;
  const rnd = lcg(9);
  const n1 = noiseGrid(5, rnd);
  const n2 = noiseGrid(18, rnd);
  const img = x.createImageData(N, N);
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const k = 0.9 + (n1(i / N, j / N) - 0.5) * 0.3 + (n2(i / N, j / N) - 0.5) * 0.2 + (rnd() - 0.5) * 0.14;
      const o = (j * N + i) * 4;
      img.data[o] = 108 * k;
      img.data[o + 1] = 142 * k;
      img.data[o + 2] = 78 * k;
      img.data[o + 3] = 255;
    }
  }
  x.putImageData(img, 0, 0);
  // short blades
  for (let i = 0; i < 900; i++) {
    const px = rnd() * N;
    const py = rnd() * N;
    x.strokeStyle = rnd() > 0.5 ? 'rgba(160,190,100,0.35)' : 'rgba(55,90,40,0.35)';
    x.beginPath();
    x.moveTo(px, py);
    x.lineTo(px + (rnd() - 0.5) * 3, py - 3 - rnd() * 4);
    x.stroke();
  }
  return c;
}

/** Neutral light grain for kerbs, cycle strips and the like. */
export function grainCanvas(): HTMLCanvasElement {
  const N = 128;
  const { c, x } = canvas(N, N);
  if (!x) return c;
  const rnd = lcg(21);
  const img = x.createImageData(N, N);
  for (let i = 0; i < N * N; i++) {
    const k = 0.9 + (rnd() - 0.5) * 0.2;
    img.data[i * 4] = 255 * k;
    img.data[i * 4 + 1] = 255 * k;
    img.data[i * 4 + 2] = 255 * k;
    img.data[i * 4 + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  return c;
}

/** Worn paint: white with scuffs where the tyres run. */
export function wearCanvas(): HTMLCanvasElement {
  const N = 256;
  const { c, x } = canvas(N, N);
  if (!x) return c;
  const rnd = lcg(33);
  const n = noiseGrid(10, rnd);
  const img = x.createImageData(N, N);
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      let k = 0.97 - Math.max(0, n(i / N, j / N) - 0.55) * 0.9 - (rnd() > 0.9 ? rnd() * 0.18 : 0) - rnd() * 0.05;
      k = Math.max(0.5, k);
      const o = (j * N + i) * 4;
      img.data[o] = 255 * k;
      img.data[o + 1] = 255 * k;
      img.data[o + 2] = 255 * k;
      img.data[o + 3] = 255;
    }
  }
  x.putImageData(img, 0, 0);
  return c;
}

/** Soft rounded contact shadow (alpha only). */
export function blobCanvas(): HTMLCanvasElement {
  const { c, x } = canvas(128, 64);
  if (!x) return c;
  x.shadowColor = 'rgba(0,0,0,0.85)';
  x.shadowBlur = 14;
  x.shadowOffsetX = 1000;
  x.fillStyle = '#000';
  x.beginPath();
  x.roundRect?.(-1000 + 22, 14, 84, 36, 14);
  if (!x.roundRect) x.rect(-1000 + 22, 14, 84, 36);
  x.fill();
  return c;
}

const HORIZON = '#e6e2d2';
export const FOG_COLOUR = HORIZON;

/** Equirectangular sky: warm horizon, blue zenith, soft clouds, faint sun glow. */
export function skyCanvas(sunDir: Vector3): HTMLCanvasElement {
  const W = 1024;
  const H = 512;
  const { c, x } = canvas(W, H);
  if (!x) return c;
  const g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#2a68be');
  g.addColorStop(0.2, '#4f8fd6');
  g.addColorStop(0.36, '#86b4e2');
  g.addColorStop(0.45, '#bed3e2');
  g.addColorStop(0.485, '#dcdfd8');
  g.addColorStop(0.5, HORIZON);
  g.addColorStop(0.53, '#cfd0bf');
  g.addColorStop(0.75, '#8b9878');
  g.addColorStop(1, '#6f7a60');
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);
  // sun glow
  const d = sunDir.clone().normalize();
  const su = ((Math.atan2(d.z, -d.x) / (2 * Math.PI)) + 1) % 1;
  const sv = 0.5 - Math.asin(d.y) / Math.PI;
  const glow = x.createRadialGradient(su * W, sv * H, 0, su * W, sv * H, 150);
  glow.addColorStop(0, 'rgba(255,240,205,0.85)');
  glow.addColorStop(0.2, 'rgba(255,232,190,0.35)');
  glow.addColorStop(1, 'rgba(255,225,180,0)');
  x.fillStyle = glow;
  x.fillRect(0, 0, W, H);
  // clouds: stacks of soft puffs, flatter at the base, wrapping around the seam
  const rnd = lcg(77);
  for (let k = 0; k < 11; k++) {
    const cx = rnd() * W;
    const cy = H * (0.3 + rnd() * 0.14);
    const size = 40 + rnd() * 70;
    for (let p = 0; p < 11; p++) {
      const px = cx + (rnd() - 0.5) * size * 2.6;
      const py = cy + (rnd() - 0.65) * size * 0.45;
      const r = size * (0.25 + rnd() * 0.4);
      for (const off of [0, -W, W]) {
        const rg = x.createRadialGradient(px + off, py, 0, px + off, py, r);
        const warm = py > cy ? 'rgba(236,226,214,' : 'rgba(255,255,255,';
        rg.addColorStop(0, `${warm}0.5)`);
        rg.addColorStop(1, `${warm}0)`);
        x.fillStyle = rg;
        x.fillRect(px + off - r, py - r, r * 2, r * 2);
      }
    }
  }
  return c;
}

export type LeafKind = 'round' | 'full' | 'tall' | 'conifer';

/** Alpha-cut leaf card for a crown (256 x 256). */
export function leafCanvas(kind: LeafKind, seed: number): HTMLCanvasElement {
  const N = 256;
  const { c, x } = canvas(N, N);
  if (!x) return c;
  const rnd = lcg(seed);
  const pal: Record<LeafKind, [number, number, number][]> = {
    round: [[48, 92, 46], [92, 146, 66], [150, 190, 96]],
    full: [[58, 96, 48], [104, 150, 70], [168, 196, 104]],
    tall: [[44, 84, 52], [84, 132, 66], [136, 174, 92]],
    conifer: [[28, 66, 46], [52, 102, 66], [96, 142, 92]],
  };
  const [dark, mid, light] = pal[kind];
  const mix = (t: number): string => {
    const a = t < 0.5 ? dark : mid;
    const b = t < 0.5 ? mid : light;
    const u = t < 0.5 ? t * 2 : (t - 0.5) * 2;
    return shade([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u], 1);
  };
  if (kind === 'conifer') {
    const tiers = 6;
    for (let t = 0; t < tiers; t++) {
      const y0 = 18 + t * 36;
      const w = 28 + t * 17;
      const top = y0 - 22;
      x.beginPath();
      x.moveTo(N / 2, top);
      for (let i = 1; i <= 8; i++) x.lineTo(N / 2 + w * (i / 8) + (rnd() - 0.5) * 6, top + (y0 + 38 - top) * (i / 8) + (rnd() - 0.5) * 6);
      for (let i = 8; i >= 0; i--) x.lineTo(N / 2 - w * (i / 8) - (rnd() - 0.5) * 6, top + (y0 + 38 - top) * (i / 8) + (rnd() - 0.5) * 6);
      x.closePath();
      const gg = x.createLinearGradient(N / 2 - w, 0, N / 2 + w, 0);
      gg.addColorStop(0, mix(0.55));
      gg.addColorStop(0.5, mix(0.3));
      gg.addColorStop(1, mix(0.05));
      x.fillStyle = gg;
      x.fill();
    }
    return c;
  }
  const rx = kind === 'tall' ? 84 : kind === 'full' ? 118 : 106;
  const ry = kind === 'tall' ? 118 : kind === 'full' ? 92 : 102;
  const cx = N / 2;
  const cy = N / 2;
  for (let i = 0; i < 620; i++) {
    const a = rnd() * Math.PI * 2;
    const rr = Math.sqrt(rnd());
    const px = cx + Math.cos(a) * rr * (rx - 14);
    const py = cy + Math.sin(a) * rr * (ry - 14);
    const lit = 0.5 - ((px - cx) / rx) * 0.22 - ((py - cy) / ry) * 0.42 + (rnd() - 0.5) * 0.16;
    x.fillStyle = mix(Math.max(0, Math.min(1, lit)));
    x.beginPath();
    x.arc(px, py, 6 + rnd() * 8, 0, Math.PI * 2);
    x.fill();
  }
  // darker gaps inside the crown so it reads as many leaves, not one blob
  for (let i = 0; i < 70; i++) {
    const a = rnd() * Math.PI * 2;
    const rr = Math.sqrt(rnd()) * 0.8;
    x.fillStyle = 'rgba(20,44,26,0.1)';
    x.beginPath();
    x.arc(cx + Math.cos(a) * rr * rx, cy + Math.sin(a) * rr * ry + 8, 3 + rnd() * 6, 0, Math.PI * 2);
    x.fill();
  }
  return c;
}

/** Strip of tree silhouettes for the horizon ring (three rows, lighter in the back). */
export function treelineCanvas(): HTMLCanvasElement {
  const W = 2048;
  const H = 64;
  const { c, x } = canvas(W, H);
  if (!x) return c;
  const rnd = lcg(101);
  const rows: [string, number, number][] = [['#9db094', 14, 0.55], ['#7f9b78', 8, 0.75], ['#638560', 2, 1]];
  for (const [col, lift, scale] of rows) {
    x.fillStyle = col;
    let px = -10 + rnd() * 10;
    while (px < W + 20) {
      const r = (7 + rnd() * 9) * scale;
      const hgt = (18 + rnd() * 18) * scale;
      const base = H - lift;
      if (rnd() < 0.28) {
        x.beginPath();
        x.moveTo(px, base);
        x.lineTo(px + r * 0.8, base);
        x.lineTo(px, base - hgt * 1.1);
        x.lineTo(px - r * 0.8, base);
        x.closePath();
        x.fill();
      } else {
        x.beginPath();
        x.ellipse(px, base - hgt * 0.5, r, hgt * 0.5, 0, 0, Math.PI * 2);
        x.fill();
        x.fillRect(px - r * 0.8, base - hgt * 0.4, r * 1.6, hgt * 0.4);
      }
      px += r * (0.9 + rnd() * 0.8);
    }
  }
  return c;
}

/** Three crossing vertical cards for a crown, normals pointing out from the crown centre (soft shading). */
export function crownCards(width: number, height: number, centreY: number): BufferGeometry {
  const parts: BufferGeometry[] = [];
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI) / 3;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const hw = width / 2;
    const hh = height / 2;
    const pos: number[] = [];
    const nor: number[] = [];
    const uv: number[] = [];
    for (const [kx, ky] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const x = kx * hw * ca;
      const z = kx * hw * sa;
      const y = centreY + ky * hh;
      pos.push(x, y, z);
      const n = new Vector3(x, (y - centreY) * 0.7 + 0.25 * height * 0.2, z).normalize();
      nor.push(n.x, n.y, n.z);
      uv.push((kx + 1) / 2, (ky + 1) / 2);
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new Float32BufferAttribute(nor, 3));
    g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    parts.push(g);
  }
  const m = mergeGeometries(parts) as BufferGeometry;
  parts.forEach((p) => p.dispose());
  return m;
}

export function makeTexture(c: HTMLCanvasElement, aniso: number, repeat = true): CanvasTexture {
  return tex(c, aniso, repeat);
}
