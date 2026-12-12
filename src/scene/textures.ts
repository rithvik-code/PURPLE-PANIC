import * as THREE from 'three';
import type { MaterialKey } from '../game/types';

const cache = new Map<string, THREE.Texture>();

function canvas(size = 512) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  return c;
}

function finish(c: HTMLCanvasElement, repeat = 1, aniso = 4): THREE.Texture {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat, repeat);
  t.anisotropy = aniso;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function noise(ctx: CanvasRenderingContext2D, w: number, h: number, alpha: number, count = 2600) {
  for (let i = 0; i < count; i++) {
    const v = Math.random() * 255;
    ctx.fillStyle = `rgba(${v},${v},${v},${alpha * Math.random()})`;
    ctx.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2);
  }
}

function wood(ctx: CanvasRenderingContext2D, w: number, h: number, dark: boolean) {
  const g = ctx.createLinearGradient(0, 0, w, 0);
  if (dark) {
    g.addColorStop(0, '#4a2f1c');
    g.addColorStop(0.4, '#5d3a23');
    g.addColorStop(0.7, '#4e331c');
    g.addColorStop(1, '#3c2614');
  } else {
    g.addColorStop(0, '#8a5c34');
    g.addColorStop(0.4, '#9d6a40');
    g.addColorStop(0.7, '#875834');
    g.addColorStop(1, '#734828');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 46; i++) {
    ctx.beginPath();
    const y = Math.random() * h;
    ctx.strokeStyle = `rgba(${dark ? 10 : 30},${dark ? 6 : 18},${dark ? 4 : 10},${0.06 + Math.random() * 0.18})`;
    ctx.lineWidth = 0.6 + Math.random() * 2.4;
    ctx.moveTo(0, y);
    for (let x = 0; x < w; x += 16) ctx.lineTo(x, y + Math.sin(x * 0.02 + i) * (2 + Math.random() * 4));
    ctx.stroke();
  }
  // knots
  for (let i = 0; i < 4; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    for (let r = 3; r < 16; r += 3) {
      ctx.beginPath();
      ctx.strokeStyle = `rgba(20,10,5,${0.16 - r * 0.006})`;
      ctx.ellipse(x, y, r, r * 0.55, 0.4, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  noise(ctx, w, h, 0.09, 1800);
}

function carpetTexture(ctx: CanvasRenderingContext2D, w: number, h: number, base: string) {
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 16000; i++) {
    ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.05})`;
    ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    ctx.fillStyle = `rgba(0,0,0,${Math.random() * 0.09})`;
    ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
  }
  // border motif
  ctx.strokeStyle = 'rgba(200,170,255,0.14)';
  ctx.lineWidth = 6;
  ctx.strokeRect(18, 18, w - 36, h - 36);
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 40; x < w - 40; x += 32) {
    ctx.moveTo(x, 40);
    ctx.lineTo(x + 16, 56);
    ctx.lineTo(x + 32, 40);
  }
  ctx.stroke();
}

function marbleTexture(ctx: CanvasRenderingContext2D, w: number, h: number, purple = false) {
  ctx.fillStyle = purple ? '#241a30' : '#d9d2cc';
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 22; i++) {
    ctx.beginPath();
    let x = Math.random() * w;
    let y = 0;
    ctx.strokeStyle = purple ? `rgba(190,150,255,${0.08 + Math.random() * 0.18})` : `rgba(90,80,90,${0.08 + Math.random() * 0.16})`;
    ctx.lineWidth = 0.7 + Math.random() * 3;
    ctx.moveTo(x, y);
    while (y < h) {
      x += (Math.random() - 0.5) * 34;
      y += 12 + Math.random() * 20;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  noise(ctx, w, h, 0.05, 1500);
}

function concreteTexture(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = '#5a5666';
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 60; i++) {
    ctx.fillStyle = `rgba(${Math.random() > 0.5 ? 255 : 0},${Math.random() > 0.5 ? 255 : 0},255,0.02)`;
    ctx.beginPath();
    ctx.arc(Math.random() * w, Math.random() * h, 8 + Math.random() * 60, 0, Math.PI * 2);
    ctx.fill();
  }
  noise(ctx, w, h, 0.2, 9000);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  ctx.strokeRect(0, 0, w, h);
}

function tileTexture(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const n = 4;
  const s = w / n;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const shade = 210 + Math.random() * 30;
      ctx.fillStyle = `rgb(${shade},${shade - 6},${shade + 8})`;
      ctx.fillRect(x * s, y * s, s, s);
    }
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 3;
  for (let i = 0; i <= n; i++) {
    ctx.beginPath();
    ctx.moveTo(i * s, 0);
    ctx.lineTo(i * s, h);
    ctx.moveTo(0, i * s);
    ctx.lineTo(w, i * s);
    ctx.stroke();
  }
  noise(ctx, w, h, 0.07, 3000);
}

function metalTexture(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = '#8e8e96';
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) {
    ctx.strokeStyle = `rgba(${Math.random() > 0.5 ? 255 : 40},${Math.random() > 0.5 ? 255 : 40},255,${Math.random() * 0.05})`;
    ctx.beginPath();
    const y = Math.random() * h;
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  noise(ctx, w, h, 0.08, 2400);
}

function paperTexture(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = '#e8dfc9';
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = `rgba(120,95,60,${Math.random() * 0.05})`;
    ctx.beginPath();
    ctx.arc(Math.random() * w, Math.random() * h, Math.random() * 30, 0, Math.PI * 2);
    ctx.fill();
  }
  noise(ctx, w, h, 0.07, 2200);
}

function fabricTexture(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = '#5b2a3a';
  ctx.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 3) {
    ctx.fillStyle = `rgba(0,0,0,${0.05 + Math.random() * 0.05})`;
    ctx.fillRect(0, y, w, 1);
  }
  for (let x = 0; x < w; x += 3) {
    ctx.fillStyle = `rgba(255,255,255,${0.02 + Math.random() * 0.03})`;
    ctx.fillRect(x, 0, 1, h);
  }
  noise(ctx, w, h, 0.06, 2400);
}

function screenTexture(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#241b45');
  g.addColorStop(1, '#0c0818');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = `rgba(180,74,255,${0.04 + Math.random() * 0.12})`;
    ctx.fillRect(0, Math.random() * h, w, 2 + Math.random() * 26);
  }
  ctx.fillStyle = 'rgba(108,43,206,0.35)';
  ctx.fillRect(20, 20, w * 0.5, 3);
  ctx.fillStyle = 'rgba(53,217,232,0.25)';
  ctx.fillRect(20, 40, w * 0.3, 2);
  // little graph
  ctx.strokeStyle = 'rgba(180,74,255,0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 0; x < w; x += 12) {
    const y = h * 0.7 + Math.sin(x * 0.05) * 20 + Math.random() * 8;
    x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.stroke();
}

export function groundTexture(key: MaterialKey): THREE.Texture | null {
  const id = 'tex-' + key;
  const hit = cache.get(id);
  if (hit) return hit;
  const c = canvas(512);
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  switch (key) {
    case 'wood':
      wood(ctx, 512, 512, false);
      break;
    case 'darkwood':
      wood(ctx, 512, 512, true);
      break;
    case 'carpet':
      carpetTexture(ctx, 512, 512, '#6a3048');
      break;
    case 'marble':
      marbleTexture(ctx, 512, 512, false);
      break;
    case 'concrete':
      concreteTexture(ctx, 512, 512);
      break;
    case 'tile':
      tileTexture(ctx, 512, 512);
      break;
    case 'metal':
      metalTexture(ctx, 512, 512);
      break;
    case 'paper':
      paperTexture(ctx, 512, 512);
      break;
    case 'fabric':
      fabricTexture(ctx, 512, 512);
      break;
    case 'screen':
      screenTexture(ctx, 512, 512);
      break;
    case 'gold':
      metalTexture(ctx, 512, 512);
      ctx.fillStyle = 'rgba(220,170,80,0.45)';
      ctx.fillRect(0, 0, 512, 512);
      break;
    case 'stone':
      concreteTexture(ctx, 512, 512);
      ctx.fillStyle = 'rgba(120,90,150,0.25)';
      ctx.fillRect(0, 0, 512, 512);
      break;
    case 'glass':
      ctx.fillStyle = 'rgba(180,220,255,0.25)';
      ctx.fillRect(0, 0, 512, 512);
      break;
    case 'void':
      ctx.fillStyle = '#0b0614';
      ctx.fillRect(0, 0, 512, 512);
      break;
  }
  const tex = finish(c, 1, 4);
  cache.set(id, tex);
  return tex;
}

const materialCache = new Map<string, THREE.MeshStandardMaterial>();

export function material(key: MaterialKey, color?: string): THREE.MeshStandardMaterial {
  const id = key + (color ?? '');
  const hit = materialCache.get(id);
  if (hit) return hit;
  const map = key === 'glass' ? null : groundTexture(key);
  const base: Record<MaterialKey, { rough: number; metal: number; color: string }> = {
    wood: { rough: 0.62, metal: 0.05, color: '#d8c0a8' },
    darkwood: { rough: 0.5, metal: 0.08, color: '#e0c8b0' },
    carpet: { rough: 0.95, metal: 0, color: '#b98a9a' },
    marble: { rough: 0.24, metal: 0.06, color: '#e8e2f0' },
    concrete: { rough: 0.92, metal: 0.02, color: '#c8c4d4' },
    metal: { rough: 0.35, metal: 0.85, color: '#c8c8d4' },
    fabric: { rough: 0.9, metal: 0, color: '#d8b4c4' },
    paper: { rough: 0.85, metal: 0, color: '#f0e8d8' },
    glass: { rough: 0.08, metal: 0.1, color: '#cfe6ff' },
    tile: { rough: 0.35, metal: 0.1, color: '#e8e8f4' },
    stone: { rough: 0.88, metal: 0.02, color: '#b0a4c0' },
    screen: { rough: 0.3, metal: 0.2, color: '#ffffff' },
    gold: { rough: 0.3, metal: 0.9, color: '#ffdca0' },
    void: { rough: 0.9, metal: 0.1, color: '#9c88c0' },
  };
  const cfg = base[key];
  const boost = key === 'wood' || key === 'darkwood' ? 1.95 : key === 'carpet' || key === 'fabric' ? 1.45 : 1.3;
  const tinted = new THREE.Color(color ?? cfg.color).multiplyScalar(boost);
  const mat = new THREE.MeshStandardMaterial({
    map: map ?? null,
    bumpMap: map ?? null,
    bumpScale: key === 'carpet' || key === 'fabric' ? 0.035 : 0.012,
    roughness: cfg.rough,
    metalness: cfg.metal,
    color: tinted,
    envMapIntensity: 0.7,
  });
  if (key === 'glass') {
    mat.transparent = true;
    mat.opacity = 0.28;
    mat.roughness = 0.05;
    mat.metalness = 0;
  }
  if (key === 'screen') {
    mat.emissive = new THREE.Color('#9c60ff');
    mat.emissiveIntensity = 0.45;
    mat.emissiveMap = map ?? null;
  }
  materialCache.set(id, mat);
  return mat;
}

export function posterTexture(title: string, subtitle: string, accent = '#6C2BCE'): THREE.Texture {
  const key = 'poster-' + title + subtitle + accent;
  const hit = cache.get(key);
  if (hit) return hit;
  const c = canvas(512);
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, '#1b1030');
  g.addColorStop(0.55, '#2b1450');
  g.addColorStop(1, '#0e0819');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(256, 196, 108, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 3;
  ctx.strokeRect(28, 28, 456, 456);
  ctx.fillStyle = '#F4EEFF';
  ctx.font = 'bold 46px Impact, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title.toUpperCase().slice(0, 15), 256, 372);
  ctx.font = '22px Arial';
  ctx.fillStyle = '#B44AFF';
  ctx.fillText(subtitle.toUpperCase().slice(0, 26), 256, 412);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.font = '16px Arial';
  ctx.fillText('THE PURPLE COMPLEX · NO REFUNDS', 256, 452);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  cache.set(key, t);
  return t;
}

export function panicScreenTexture(lines: string[]): THREE.Texture {
  const c = canvas(512);
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#0a0614';
  ctx.fillRect(0, 0, 512, 512);
  ctx.fillStyle = '#6C2BCE';
  ctx.fillRect(0, 0, 512, 64);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 30px Arial';
  ctx.fillText('PANIC', 24, 44);
  ctx.font = '20px monospace';
  ctx.fillStyle = '#B44AFF';
  lines.forEach((l, i) => ctx.fillText(l.slice(0, 34), 24, 118 + i * 32));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}


export function rugTexture(base = '#5a2030'): THREE.Texture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = '#c9a45a';
  ctx.lineWidth = 10;
  ctx.strokeRect(24, 24, 464, 464);
  ctx.lineWidth = 3;
  ctx.strokeRect(44, 44, 424, 424);
  ctx.strokeStyle = 'rgba(201,164,90,0.32)';
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    ctx.arc(256, 256, 150 - i * 16, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(201,164,90,0.22)';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.ellipse(256 + Math.cos(a) * 120, 256 + Math.sin(a) * 120, 14, 26, a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,78,170,0.18)';
  ctx.beginPath();
  ctx.arc(256, 256, 70, 0, Math.PI * 2);
  ctx.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
