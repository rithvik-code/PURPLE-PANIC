import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import type { InteractableDef, LevelSpec, SolidDef } from '../game/types';
import { Builder } from '../game/builder';
import { material, posterTexture } from './textures';
import { PropMesh } from './props';
import { LEVELS } from '../game/levels';
import { useGame } from '../store/gameStore';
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

function MakeBeacons({ level }: { level: LevelSpec }) {
  const solved = useGame((s) => s.solved);
  const world = useMemo(() => buildWorld(level), [level.id]);
  const markers = useMemo(() => {
    const out: { key: string; pos: [number, number, number]; color: string }[] = [];
    const seen = new Set<string>();
    for (const p of level.puzzles) {
      if (solved[p.id]) continue;
      const hit = world.interactables.find((i) => i.puzzleId === p.id);
      if (!hit || seen.has(p.id)) continue;
      seen.add(p.id);
      out.push({ key: p.id, pos: hit.pos, color: level.palette.accent });
    }
    if (out.length === 0) {
      const exit = world.interactables.find((i) => i.kind === 'exit');
      if (exit) out.push({ key: 'exit', pos: exit.pos, color: level.palette.secondary });
    }
    return out;
  }, [level.id, solved, world.interactables, level.puzzles, level.palette.accent, level.palette.secondary]);

  const group = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!group.current) return;
    const t = state.clock.elapsedTime;
    group.current.children.forEach((c) => {
      c.rotation.y = t * 0.6;
      c.position.y = Math.sin(t * 1.4) * 0.06;
    });
  });
  return (
    <group ref={group}>
      {markers.map((m) => (
        <group key={m.key} position={[m.pos[0], 0, m.pos[2]]}>
          <mesh position={[0, 1.8, 0]}>
            <cylinderGeometry args={[0.035, 0.05, 3.6, 8, 1, true]} />
            <meshBasicMaterial color={m.color} transparent opacity={0.22} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 3.4, 0]} rotation={[0, 0, Math.PI / 4]}>
            <octahedronGeometry args={[0.16, 0]} />
            <meshBasicMaterial color={m.color} transparent opacity={0.85} depthWrite={false} />
          </mesh>
          <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.32, 0.42, 26]} />
            <meshBasicMaterial color={m.color} transparent opacity={0.3} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function GhostReplay({ level }: { level: LevelSpec }) {
  const meta = useGame((s) => s.meta);
  const path = meta.ghost[level.id] ?? [];
  const ref = useRef<THREE.Group>(null);
  const idx = useRef(0);
  useFrame((state, dt) => {
    if (!ref.current || path.length < 4) return;
    const speed = Math.max(1, path.length / 40);
    idx.current = (idx.current + dt * speed) % path.length;
    const p = path[Math.floor(idx.current)];
    if (p) {
      ref.current.position.set(p[0], 0, p[1]);
      ref.current.rotation.y = Math.atan2(p[0] - ref.current.position.x, p[1] - ref.current.position.z) + state.clock.elapsedTime * 0.1;
    }
  });
  if (path.length < 4) return null;
  return (
    <group ref={ref}>
      <mesh position={[0, 1.0, 0]}>
        <capsuleGeometry args={[0.22, 0.7, 4, 10]} />
        <meshBasicMaterial color="#c9a0ff" transparent opacity={0.16} depthWrite={false} />
      </mesh>
      <mesh position={[0, 1.62, 0]}>
        <sphereGeometry args={[0.17, 10, 8]} />
        <meshBasicMaterial color="#e9d8ff" transparent opacity={0.18} depthWrite={false} />
      </mesh>
      <pointLight color="#b44aff" intensity={1.2} distance={2.4} />
    </group>
  );
}

function Weeping({ level }: { level: LevelSpec }) {
  const isLibrary = level.key === 'library';
  const isDimension = level.key === 'dimension';
  const active = isLibrary || isDimension;
  const group = useRef<THREE.Group>(null);
  const setSanity = useGame((s) => s.setSanity);
  const sanity = useGame((s) => s.sanity);
  const warned = useRef(false);
  const figures = useMemo(
    () =>
      Array.from({ length: 6 }).map((_, i) => {
        const a = (i / 6) * Math.PI * 2;
        return { x: Math.cos(a) * (isLibrary ? 9 : 7), z: Math.sin(a) * (isLibrary ? 7 : 6), phase: Math.random() * 6 };
      }),
    [isLibrary],
  );
  useFrame((state, dt) => {
    const g = group.current;
    if (!g || !active) return;
    const cam = state.camera;
    const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion);
    let nearest = 999;
    g.children.forEach((child, i) => {
      const f = figures[i];
      if (!f) return;
      const to = new THREE.Vector3(cam.position.x - child.position.x, 0, cam.position.z - child.position.z);
      const dist = to.length();
      nearest = Math.min(nearest, dist);
      const dot = to.clone().normalize().dot(new THREE.Vector3(fwd.x, 0, fwd.z).normalize());
      const watched = dot > 0.35;
      if (!watched && dist > 2.4) {
        child.position.x += (to.x / dist) * dt * 0.55;
        child.position.z += (to.z / dist) * dt * 0.55;
      }
      child.position.y = Math.sin(state.clock.elapsedTime * 0.8 + f.phase) * 0.02;
      child.lookAt(cam.position.x, 1.4, cam.position.z);
    });
    if (nearest < 2.6) {
      const next = Math.max(0, sanity - dt * 6);
      if (Math.abs(next - sanity) > 0.5) setSanity(next);
      if (next < 55 && !warned.current) {
        warned.current = true;
        useGame.getState().sayPanic('event', { force: true, custom: 'Do not let them stand behind you. They are not allowed to stand behind you.' });
      }
    } else {
      const next = Math.min(100, sanity + dt * 2);
      if (Math.abs(next - sanity) > 0.5) setSanity(next);
    }
  });
  if (!active) return null;
  return (
    <group ref={group}>
      {figures.map((f, i) => (
        <group key={i} position={[f.x, 0, f.z]}>
          <mesh position={[0, 1.02, 0]}><capsuleGeometry args={[0.2, 0.72, 4, 8]} /><meshStandardMaterial color="#1a1220" roughness={0.95} /></mesh>
          <mesh position={[0, 1.68, 0]}><sphereGeometry args={[0.16, 12, 10]} /><meshStandardMaterial color="#d9c6b0" roughness={1} /></mesh>
          <mesh position={[0.05, 1.7, 0.13]}><boxGeometry args={[0.05, 0.02, 0.02]} /><meshBasicMaterial color="#b44aff" /></mesh>
          <mesh position={[-0.05, 1.7, 0.13]}><boxGeometry args={[0.05, 0.02, 0.02]} /><meshBasicMaterial color="#b44aff" /></mesh>
        </group>
      ))}
    </group>
  );
}

function ChaseCollapse() {
  const chase = useGame((s) => s.chase);
  const group = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!group.current) return;
    const t = state.clock.elapsedTime;
    group.current.children.forEach((c, i) => {
      const cycle = (t * 0.7 + i * 0.12) % 1;
      c.position.y = 7 - cycle * 7.5;
      c.rotation.z = Math.sin(t + i) * 0.35;
    });
  });
  if (!chase) return null;
  return (
    <group ref={group}>
      {Array.from({ length: 14 }).map((_, i) => {
        const a = (i / 14) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 4.5, 7, Math.sin(a) * 4.5]} rotation={[0, -a, 0]}>
            <boxGeometry args={[1.4, 0.5, 0.5]} />
            <meshStandardMaterial color="#2a2038" roughness={0.9} emissive="#b44aff" emissiveIntensity={0.15} />
          </mesh>
        );
      })}
    </group>
  );
}

function Shards() {
  const breakFx = useGame((s) => s.breakFx);
  const breakAt = useGame((s) => s.breakAt);
  const group = useRef<THREE.Group>(null);
  const born = useRef(0);
  useFrame((state) => {
    if (!group.current) return;
    if (born.current !== breakFx) {
      born.current = breakFx;
      group.current.children.forEach((c, i) => {
        c.userData.v = new THREE.Vector3((Math.random() - 0.5) * 3, Math.random() * 2.5, (Math.random() - 0.5) * 3);
        c.userData.rot = new THREE.Vector3(Math.random(), Math.random(), Math.random());
      });
    }
    group.current.children.forEach((c) => {
      const v = c.userData.v as THREE.Vector3 | undefined;
      if (!v) return;
      c.position.addScaledVector(v, 0.016);
      v.y -= 0.08;
      c.rotation.x += 0.08;
      c.rotation.y += 0.06;
    });
  });
  if (!breakAt) return null;
  return (
    <group ref={group} key={breakFx} position={breakAt}>
      {Array.from({ length: 26 }).map((_, i) => (
        <mesh key={i} position={[(Math.random() - 0.5) * 0.3, 0.2 + Math.random() * 0.4, (Math.random() - 0.5) * 0.3]}>
          <tetrahedronGeometry args={[0.025 + Math.random() * 0.04, 0]} />
          <meshBasicMaterial color="#d9c8ff" transparent opacity={0.8} />
        </mesh>
      ))}
    </group>
  );
}

export function LevelWorld({ level, quality }: { level: LevelSpec; quality: 'low' | 'medium' | 'high' }) {
  const world = useMemo(() => buildWorld(level), [level.id]);
  const accent = level.palette.accent;
  const purple = useGame((s) => s.purple);
  return (
    <group>
      {world.solids.map((s, i) => (s.layer === 2 && !purple ? null : <Solid key={i} s={s} />))}
      {world.props.map((p, i) => (p.layer === 2 && !purple ? null : <PropMesh key={i} def={p} accent={accent} />))}
      {world.lights.map((l, i) => (
        <FlickerLight key={i} light={l} />
      ))}
      <MakeBeacons level={level} />
      <GhostReplay level={level} />
      <Weeping level={level} />
      <Shards />
      <ChaseCollapse />
      {quality !== 'low' && <Dust count={quality === 'high' ? 260 : 120} color={level.palette.accent} />}
      {level.key === 'library' && <FloatingBooks />}
      {(level.key === 'concert' || level.key === 'dimension' || level.key === 'convention') && (
        <LightBeams accent={level.palette.accent} secondary={level.palette.secondary} />
      )}
    </group>
  );
}
