import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import type { InteractableDef, LevelSpec, SolidDef } from '../game/types';
import { Builder } from '../game/builder';
import { material, posterTexture } from './textures';
import { PropMesh } from './props';
import { LEVELS } from '../game/levels';
import type { PropDef } from '../game/types';

export type World = {
  solids: SolidDef[];
  props: PropDef[];
  lights: Builder['lights'];
  interactables: InteractableDef[];
  zones: Builder['zones'];
  colliders: { minX: number; maxX: number; minZ: number; maxZ: number; minY: number; maxY: number }[];
};

const cache = new Map<number, World>();

export function buildWorld(level: LevelSpec): World {
  const cached = cache.get(level.id);
  if (cached) return cached;
  const b = new Builder();
  level.build(b);
  const colliders = b.solids
    .filter((s) => s.collide && s.size[1] > 0.45 && s.pos[1] > -1)
    .map((s) => ({
      minX: s.pos[0] - s.size[0] / 2,
      maxX: s.pos[0] + s.size[0] / 2,
      minZ: s.pos[2] - s.size[2] / 2,
      maxZ: s.pos[2] + s.size[2] / 2,
      minY: s.pos[1] - s.size[1] / 2,
      maxY: s.pos[1] + s.size[1] / 2,
    }));
  const world: World = {
    solids: b.solids,
    props: b.props,
    lights: b.lights,
    interactables: b.interactables,
    zones: b.zones,
    colliders,
  };
  cache.set(level.id, world);
  return world;
}

export function worldFor(levelId: number): World {
  return buildWorld(LEVELS[Math.min(7, Math.max(0, levelId - 1))]);
}

export function getWorldInteractables(levelId: number): InteractableDef[] {
  return worldFor(levelId).interactables;
}

const floorMatCache = new Map<string, THREE.Material>();

function floorMaterial(s: SolidDef) {
  const bucketX = Math.max(1, Math.round(s.size[0] / 2));
  const bucketZ = Math.max(1, Math.round(s.size[2] / 2));
  const key = `${s.mat}|${s.color ?? ''}|${bucketX}|${bucketZ}`;
  const hit = floorMatCache.get(key);
  if (hit) return hit;
  const base = material(s.mat, s.color);
  if (!base.map) {
    const clone = base.clone();
    floorMatCache.set(key, clone);
    return clone;
  }
  const tex = base.map.clone();
  tex.needsUpdate = true;
  tex.repeat.set(bucketX, bucketZ);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  const clone = base.clone();
  clone.map = tex;
  clone.bumpMap = tex;
  clone.needsUpdate = true;
  floorMatCache.set(key, clone);
  return clone;
}

function Solid({ s }: { s: SolidDef }) {
  const isFloor = s.size[1] < 0.2;
  const mat = useMemo(() => (isFloor ? floorMaterial(s) : material(s.mat, s.color)), [s, isFloor]);
  const geo = useMemo(() => new THREE.BoxGeometry(s.size[0], s.size[1], s.size[2]), [s.size[0], s.size[1], s.size[2]]);
  if (s.hidden) return null;
  return (
    <mesh
      geometry={geo}
      material={mat}
      position={s.pos}
      rotation={[0, s.rotY ?? 0, 0]}
      castShadow={s.castShadow}
      receiveShadow={!isFloor}
    />
  );
}

function FlickerLight({ light }: { light: Builder['lights'][number] }) {
  const ref = useRef<THREE.PointLight>(null);
  const seed = useMemo(() => Math.random() * 10, []);
  useFrame((state) => {
    if (!ref.current) return;
    if (!light.flicker) return;
    const t = state.clock.elapsedTime + seed;
    const v = Math.sin(t * 13) * Math.sin(t * 3.7) > 0.3 ? 0.15 : 1;
    ref.current.intensity = light.intensity * v;
  });
  return (
    <pointLight
      ref={ref as never}
      position={light.pos}
      color={light.color}
      intensity={light.intensity * 1.55}
      distance={(light.distance ?? 12) * 1.25}
      decay={1.8}
    />
  );
}

export function Dust({ color = '#e8d8ff', count = 220 }: { color?: string; count?: number }) {
  const ref = useRef<THREE.Points>(null);
  const geo = useMemo(() => {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 24;
      positions[i * 3 + 1] = Math.random() * 4;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 24;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return g;
  }, [count]);
  useFrame((state) => {
    if (!ref.current) return;
    ref.current.rotation.y = state.clock.elapsedTime * 0.012;
    ref.current.position.y = Math.sin(state.clock.elapsedTime * 0.1) * 0.12;
  });
  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial size={0.022} color={color} transparent opacity={0.5} depthWrite={false} sizeAttenuation blending={THREE.AdditiveBlending} />
    </points>
  );
}

function LightBeams({ accent, secondary }: { accent: string; secondary: string }) {
  const beams = useMemo(
    () =>
      Array.from({ length: 7 }).map((_, i) => ({
        x: -6 + i * 2,
        tilt: (i - 3) * 0.16,
        color: i % 2 ? accent : secondary,
        len: 7 + (i % 3),
      })),
    [accent, secondary],
  );
  return (
    <group>
      {beams.map((b, i) => (
        <mesh key={i} position={[b.x, 4.6, 3.4]} rotation={[Math.PI + b.tilt * 0.5, 0, b.tilt]}>
          <coneGeometry args={[1.5, b.len, 18, 1, true]} />
          <meshBasicMaterial color={b.color} transparent opacity={0.055} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
      ))}
      <mesh position={[0, 0.15, 3.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[5.2, 40]} />
        <meshBasicMaterial color={accent} transparent opacity={0.16} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
    </group>
  );
}

function FloatingBooks() {
  const group = useRef<THREE.Group>(null);
  const books = useMemo(
    () =>
      Array.from({ length: 26 }).map(() => ({
        x: (Math.random() - 0.5) * 18,
        y: 2.2 + Math.random() * 3.4,
        z: (Math.random() - 0.5) * 18,
        s: 0.6 + Math.random() * 0.9,
        phase: Math.random() * 6,
      })),
    [],
  );
  useFrame((state) => {
    const g = group.current;
    if (!g) return;
    g.children.forEach((c, i) => {
      const b = books[i];
      c.rotation.y = state.clock.elapsedTime * 0.35 * b.s + b.phase;
      c.rotation.z = Math.sin(state.clock.elapsedTime * 0.5 + b.phase) * 0.3;
      c.position.y = b.y + Math.sin(state.clock.elapsedTime * 0.7 + b.phase) * 0.22;
    });
  });
  return (
    <group ref={group}>
      {books.map((b, i) => (
        <group key={i} position={[b.x, b.y, b.z]} scale={b.s}>
          <mesh>
            <boxGeometry args={[0.34, 0.05, 0.24]} />
            <meshStandardMaterial color={i % 3 === 0 ? '#4a2050' : '#3a2a1a'} roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.035, 0]}>
            <boxGeometry args={[0.3, 0.03, 0.2]} />
            <meshStandardMaterial color="#e8dfc0" roughness={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function LevelWorld({ level, quality }: { level: LevelSpec; quality: 'low' | 'medium' | 'high' }) {
  const world = useMemo(() => buildWorld(level), [level.id]);
  const accent = level.palette.accent;
  return (
    <group>
      {world.solids.map((s, i) => (
        <Solid key={i} s={s} />
      ))}
      {world.props.map((p, i) => (
        <PropMesh key={i} def={p} accent={accent} />
      ))}
      {world.lights.map((l, i) => (
        <FlickerLight key={i} light={l} />
      ))}
      {quality !== 'low' && <Dust count={quality === 'high' ? 260 : 120} color={level.palette.accent} />}
      {level.key === 'library' && <FloatingBooks />}
      {(level.key === 'concert' || level.key === 'dimension' || level.key === 'convention') && (
        <LightBeams accent={level.palette.accent} secondary={level.palette.secondary} />
      )}
    </group>
  );
}
