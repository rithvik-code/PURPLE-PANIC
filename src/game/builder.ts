import type {
  BuilderApi,
  InteractableDef,
  LightDef,
  MaterialKey,
  PropDef,
  PropType,
  SolidDef,
  Vec3,
  ZoneDef,
} from './types';

const boxGeoCache = new Map<string, ReturnType<typeof geoBox>>();
import * as THREE from 'three';

function geoBox(w: number, h: number, d: number) {
  return new THREE.BoxGeometry(w, h, d);
}

export function boxGeo(w: number, h: number, d: number) {
  const key = `${w.toFixed(2)}x${h.toFixed(2)}x${d.toFixed(2)}`;
  let g = boxGeoCache.get(key);
  if (!g) {
    g = geoBox(w, h, d);
    boxGeoCache.set(key, g);
  }
  return g;
}

export class Builder implements BuilderApi {
  solids: SolidDef[] = [];
  props: PropDef[] = [];
  lights: LightDef[] = [];
  interactables: InteractableDef[] = [];
  zones: ZoneDef[] = [];

  solid(pos: Vec3, size: Vec3, mat: MaterialKey, opts: Partial<SolidDef> = {}) {
    this.solids.push({
      kind: 'solid',
      pos,
      size,
      mat,
      collide: opts.collide ?? true,
      color: opts.color,
      rotY: opts.rotY,
      emissive: opts.emissive,
      emissiveIntensity: opts.emissiveIntensity,
      castShadow: opts.castShadow ?? false,
      hidden: opts.hidden,
      layer: opts.layer,
    });
  }

  prop(type: PropType, pos: Vec3, rotY = 0, opts: { color?: string; scale?: number; variant?: number; hidden?: boolean; layer?: number } = {}) {
    this.props.push({ kind: 'prop', type, pos, rotY, color: opts.color, scale: opts.scale ?? 1, variant: opts.variant, hidden: opts.hidden, layer: opts.layer });
  }

  light(light: LightDef) {
    this.lights.push(light);
  }

  interact(def: InteractableDef) {
    this.interactables.push({ radius: 2.6, ...def });
  }

  zone(zone: ZoneDef) {
    this.zones.push(zone);
  }

  wall(x1: number, z1: number, x2: number, z2: number, h: number, mat: MaterialKey, color?: string) {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const angle = Math.atan2(dx, dz);
    const cx = (x1 + x2) / 2;
    const cz = (z1 + z2) / 2;
    this.solid([cx, h / 2, cz], [0.22, h, len], mat, { color, rotY: angle });
  }

  room(opts: {
    x: number;
    z: number;
    w: number;
    d: number;
    h?: number;
    floor?: MaterialKey;
    floorColor?: string;
    walls?: MaterialKey;
    wallColor?: string;
    ceiling?: boolean;
    doors?: { side: 'n' | 's' | 'e' | 'w'; at: number; width?: number; height?: number }[];
    zone?: string;
  }) {
    const { x, z, w, d } = opts;
    const h = opts.h ?? 3.4;
    const floor = opts.floor ?? 'wood';
    this.solid([x, -0.06, z], [w, 0.12, d], floor, { collide: false, color: opts.floorColor });
    this.solid([x, 0.015, z], [w, 0.02, d], floor, { collide: false, color: opts.floorColor });
    if (opts.ceiling !== false) {
      this.solid([x, h, z], [w, 0.15, d], 'concrete', { collide: false, color: '#2a2038' });
    }
    const wallMat = opts.walls ?? 'darkwood';
    const wallColor = opts.wallColor;
    const doors = opts.doors ?? [];

    const buildSide = (side: 'n' | 's' | 'e' | 'w') => {
      const horizontal = side === 'n' || side === 's';
      const len = horizontal ? w : d;
      const linePos = side === 'n' ? z - d / 2 : side === 's' ? z + d / 2 : side === 'w' ? x - w / 2 : x + w / 2;
      const base = horizontal ? x - w / 2 : z - d / 2;
      const sideDoors = doors.filter((dr) => dr.side === side);
      const gaps = sideDoors
        .map((dr) => ({ start: dr.at - (dr.width ?? 2) / 2, end: dr.at + (dr.width ?? 2) / 2, height: dr.height ?? 2.5 }))
        .sort((a, b) => a.start - b.start);
      let cursor = 0;
      const pushSeg = (start: number, end: number) => {
        if (end - start < 0.02) return;
        const c = base + (start + end) / 2;
        const l = end - start;
        if (horizontal) {
          this.solid([c, h / 2, linePos], [l, h, 0.18], wallMat, { color: wallColor });
          this.solid([c, 0.1, linePos + (side === 'n' ? 0.12 : -0.12)], [l, 0.2, 0.06], 'darkwood', { color: '#2a1a10', collide: false });
          this.solid([c, h - 0.16, linePos + (side === 'n' ? 0.12 : -0.12)], [l, 0.12, 0.08], 'darkwood', { color: '#3a2414', collide: false });
        } else {
          this.solid([linePos, h / 2, c], [0.18, h, l], wallMat, { color: wallColor });
          this.solid([linePos + (side === 'w' ? 0.12 : -0.12), 0.1, c], [0.06, 0.2, l], 'darkwood', { color: '#2a1a10', collide: false });
          this.solid([linePos + (side === 'w' ? 0.12 : -0.12), h - 0.16, c], [0.08, 0.12, l], 'darkwood', { color: '#3a2414', collide: false });
        }
      };
      for (const g of gaps) {
        pushSeg(cursor, Math.max(0, g.start));
        // lintel above the door
        const c = base + (g.start + g.end) / 2;
        const l = g.end - g.start;
        const topH = h - g.height;
        if (topH > 0.05) {
          if (horizontal) this.solid([c, g.height + topH / 2, linePos], [l, topH, 0.18], wallMat, { color: wallColor });
          else this.solid([linePos, g.height + topH / 2, c], [0.18, topH, l], wallMat, { color: wallColor });
        }
        cursor = Math.max(cursor, g.end);
      }
      pushSeg(cursor, len);
    };

    (['n', 's', 'e', 'w'] as const).forEach(buildSide);

    if (opts.zone) {
      this.zone({ id: opts.zone, name: opts.zone, x, z, w, d });
    }
  }
}

/** Prevents duplicate interactable ids in a level. */
export function safeInteract(b: Builder, def: InteractableDef) {
  if (b.interactables.some((i) => i.id === def.id)) return;
  b.interact(def);
}
