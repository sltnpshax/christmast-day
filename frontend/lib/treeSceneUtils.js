import * as THREE from 'three';

export const TIERS = [
  { yBottom: 0.85, height: 1.85, radius: 2.3 },
  { yBottom: 1.8, height: 1.6, radius: 1.92 },
  { yBottom: 2.7, height: 1.4, radius: 1.52 },
  { yBottom: 3.55, height: 1.2, radius: 1.12 },
  { yBottom: 4.3, height: 1.05, radius: 0.72 },
];

export const BULB_COUNT = 64;
export const SNOW_COUNT = 260;

export function getBaseRadius() {
  if (typeof window === 'undefined') return 10.6;
  const aspect = window.innerWidth / Math.max(window.innerHeight, 1);
  if (aspect < 0.7) return 13.8;
  if (aspect < 1.0) return 12.1;
  return 10.6;
}

export function createRadialTex(inner, mid) {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 32);
  g.addColorStop(0, inner);
  g.addColorStop(0.38, mid);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

export function createStarGeo(outerR, innerR, depth) {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i += 1) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i * Math.PI) / 5 + Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelSegments: 1,
    bevelSize: 0.025,
    bevelThickness: 0.03,
  });
  g.center();
  return g;
}

export function treeSurfacePos(normH, angle, extra) {
  const y = 1.1 + normH * 3.85;
  let r = 0.3;
  for (let i = 0; i < TIERS.length; i += 1) {
    const t = TIERS[i];
    if (y >= t.yBottom && y <= t.yBottom + t.height) {
      const lr = (y - t.yBottom) / t.height;
      r = Math.max(r, t.radius * (1 - lr));
    }
  }
  r += extra;
  return new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r);
}
