import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { boxGeo } from '../game/builder';
import { material, posterTexture, rugTexture } from './textures';
import type { PropDef } from '../game/types';

type P = { color?: string; scale?: number; variant?: number; accent?: string };

/** Small helper for boxes. */
function B({
  p = [0, 0, 0],
  s = [1, 1, 1],
  m = 'wood',
  c,
  rot,
  emissive,
}: {
  p?: [number, number, number];
  s?: [number, number, number];
  m?: Parameters<typeof material>[0];
  c?: string;
  rot?: [number, number, number];
  emissive?: string;
}) {
  const mat = useMemo(() => {
    const base = material(m, c);
    if (!emissive) return base;
    const clone = base.clone();
    clone.emissive = new THREE.Color(emissive);
    clone.emissiveIntensity = 1.2;
    return clone;
  }, [m, c, emissive]);
  return (
    <mesh position={p} rotation={rot} geometry={boxGeo(s[0], s[1], s[2])} material={mat} castShadow receiveShadow />
  );
}

function Chair({ color = '#5b2a3a' }: P) {
  return (
    <group>
      <B p={[0, 0.46, 0]} s={[0.5, 0.08, 0.5]} m="wood" c={color} />
      <B p={[0, 0.78, -0.22]} s={[0.5, 0.62, 0.08]} m="wood" c={color} />
      {[
        [-0.2, -0.2],
        [0.2, -0.2],
        [-0.2, 0.2],
        [0.2, 0.2],
      ].map(([x, z], i) => (
        <B key={i} p={[x, 0.22, z]} s={[0.06, 0.44, 0.06]} m="darkwood" />
      ))}
    </group>
  );
}

function Desk({ color = '#4b2f1c' }: P) {
  return (
    <group>
      <B p={[0, 0.76, 0]} s={[1.9, 0.09, 0.95]} m="darkwood" c={color} />
      <B p={[-0.78, 0.38, 0]} s={[0.32, 0.72, 0.85]} m="darkwood" c={color} />
      <B p={[0.78, 0.38, 0]} s={[0.32, 0.72, 0.85]} m="darkwood" c={color} />
      <B p={[0, 0.6, -0.4]} s={[1.5, 0.5, 0.06]} m="darkwood" c={color} />
      <B p={[0.78, 0.55, -0.43]} s={[0.16, 0.03, 0.03]} m="gold" />
      <B p={[-0.78, 0.55, -0.43]} s={[0.16, 0.03, 0.03]} m="gold" />
      <B p={[0.42, 0.84, 0.1]} s={[0.34, 0.05, 0.26]} m="paper" />
      <B p={[-0.55, 0.9, -0.2]} s={[0.16, 0.2, 0.16]} m="gold" c="#3a2a1a" />
    </group>
  );
}

function Reception({ accent = '#6C2BCE' }: P) {
  return (
    <group>
      <B p={[0, 0.55, 0]} s={[4.2, 1.1, 0.9]} m="darkwood" c="#3c2415" />
      <B p={[0, 1.13, 0.05]} s={[4.5, 0.1, 1.05]} m="marble" c="#cfc4d8" />
      {[-1.5, -0.9, -0.3, 0.3, 0.9, 1.5].map((x) => (
        <B key={x} p={[x, 0.55, 0.47]} s={[0.52, 0.9, 0.06]} m="darkwood" c="#4a2c19" />
      ))}
      <B p={[0, 1.24, 0.15]} s={[0.26, 0.1, 0.26]} m="gold" />
      <B p={[1.5, 1.25, -0.1]} s={[0.8, 0.24, 0.5]} m="metal" c="#c8c0b0" />
      <B p={[1.5, 1.42, -0.1]} s={[0.9, 0.4, 0.62]} m="metal" c="#b8b0a0" />
      <B p={[1.5, 1.42, 0.21]} s={[0.72, 0.28, 0.02]} m="screen" />
      <B p={[1.5, 1.2, -0.45]} s={[0.6, 0.04, 0.2]} m="paper" />
      <B p={[-1.6, 1.32, 0.1]} s={[0.4, 0.03, 0.3]} m="paper" />
      <B p={[-1.6, 1.42, 0.1]} s={[0.3, 0.03, 0.22]} m="paper" />
      <B p={[-1.62, 1.2, 0.25]} s={[0.06, 0.26, 0.06]} m="metal" />
      <B p={[0, 1.18, 0.4]} s={[0.9, 0.06, 0.3]} m="gold" c="#b08a4a" emissive={accent} />
    </group>
  );
}

function Books({ rows = 3, width = 2, color }: { rows?: number; width?: number; color?: string }) {
  const colors = ['#5a2030', '#213a4a', '#3a2a5a', '#6a4a20', '#2a4a30', '#4a2030', '#26303f'];
  const books = useMemo(() => {
    const arr: { x: number; y: number; h: number; w: number; c: string }[] = [];
    for (let r = 0; r < rows; r++) {
      let x = -width / 2 + 0.08;
      while (x < width / 2 - 0.06) {
        const w = 0.05 + Math.random() * 0.07;
        const h = 0.26 + Math.random() * 0.16;
        arr.push({ x: x + w / 2, y: 0.42 + r * 0.56 - 0.56 * 0.5 + h / 2, h, w, c: colors[(arr.length * 7 + r) % colors.length] });
        x += w + 0.012;
      }
    }
    return arr;
  }, [rows, width]);
  return (
    <group>
      {books.map((b, i) => (
        <mesh key={i} position={[b.x, b.y, 0.06]} geometry={boxGeo(b.w, b.h, 0.24)} material={material('paper', b.c)} />
      ))}
    </group>
  );
}

function Bookshelf({ color = '#3b2414', tall = false }: P & { tall?: boolean }) {
  const h = tall ? 3.2 : 2.2;
  return (
    <group>
      <B p={[-1.02, h / 2, 0]} s={[0.09, h, 0.42]} m="darkwood" c={color} />
      <B p={[1.02, h / 2, 0]} s={[0.09, h, 0.42]} m="darkwood" c={color} />
      <B p={[0, h - 0.05, 0]} s={[2.1, 0.1, 0.44]} m="darkwood" c={color} />
      <B p={[0, 0.06, 0]} s={[2.1, 0.12, 0.44]} m="darkwood" c={color} />
      <B p={[0, h / 2, -0.2]} s={[2.1, h, 0.03]} m="darkwood" c="#2a1810" />
      {Array.from({ length: tall ? 5 : 4 }).map((_, i) => (
        <B key={i} p={[0, 0.24 + i * (h / (tall ? 5.2 : 4.2)) + 0.2, 0]} s={[2.0, 0.05, 0.4]} m="darkwood" c={color} />
      ))}
      {Array.from({ length: tall ? 4 : 3 }).map((_, i) => (
        <group key={i} position={[0, 0.24 + i * 0.6, 0.02]}>
          <Books rows={1} width={1.9} />
        </group>
      ))}
      {tall && <B p={[0, h + 0.12, 0]} s={[2.2, 0.14, 0.5]} m="darkwood" c="#5a3a22" />}
    </group>
  );
}

function Sofa({ color = '#4a1f2f' }: P) {
  return (
    <group>
      <B p={[0, 0.42, 0]} s={[2.1, 0.3, 0.9]} m="fabric" c={color} />
      <B p={[0, 0.72, -0.35]} s={[2.1, 0.6, 0.22]} m="fabric" c={color} />
      <B p={[-1.0, 0.58, 0]} s={[0.2, 0.5, 0.9]} m="fabric" c={color} />
      <B p={[1.0, 0.58, 0]} s={[0.2, 0.5, 0.9]} m="fabric" c={color} />
      {[-0.52, 0.52].map((x) => (
        <B key={x} p={[x, 0.62, 0.02]} s={[0.98, 0.16, 0.78]} m="fabric" c={color} />
      ))}
      {[-1.0, 1.0].map((x) => (
        <group key={x}>
          <B p={[x, 0.2, -0.35]} s={[0.1, 0.2, 0.1]} m="darkwood" />
          <B p={[x, 0.2, 0.35]} s={[0.1, 0.2, 0.1]} m="darkwood" />
        </group>
      ))}
    </group>
  );
}

function Armchair({ color = '#5a2a3a' }: P) {
  return (
    <group scale={0.92}>
      <B p={[0, 0.42, 0]} s={[0.9, 0.26, 0.82]} m="fabric" c={color} />
      <B p={[0, 0.78, -0.3]} s={[0.9, 0.75, 0.2]} m="fabric" c={color} />
      <B p={[-0.42, 0.6, 0]} s={[0.2, 0.5, 0.82]} m="fabric" c={color} />
      <B p={[0.42, 0.6, 0]} s={[0.2, 0.5, 0.82]} m="fabric" c={color} />
      <B p={[0, 0.58, 0.05]} s={[0.66, 0.12, 0.66]} m="fabric" c="#6a3242" />
    </group>
  );
}

function Table({ color = '#4b2f1c', round = false }: P & { round?: boolean }) {
  return (
    <group>
      {round ? (
        <mesh position={[0, 0.75, 0]} geometry={new THREE.CylinderGeometry(0.62, 0.62, 0.08, 20)} material={material('darkwood', color)} castShadow />
      ) : (
        <B p={[0, 0.75, 0]} s={[1.6, 0.08, 0.9]} m="darkwood" c={color} />
      )}
      <B p={[0, 0.37, 0]} s={[0.14, 0.75, 0.14]} m="darkwood" c={color} />
      <B p={[0, 0.05, 0]} s={[0.7, 0.1, 0.5]} m="darkwood" c={color} />
    </group>
  );
}

function Lamp({ accent = '#ffd9a0' }: P) {
  return (
    <group>
      <B p={[0, 0.04, 0]} s={[0.34, 0.08, 0.34]} m="gold" c="#6a5030" />
      <B p={[0, 0.36, 0]} s={[0.05, 0.68, 0.05]} m="gold" c="#7a5a32" />
      <mesh position={[0, 0.86, 0]} geometry={new THREE.ConeGeometry(0.3, 0.36, 14, 1, true)}>
        <meshStandardMaterial color="#f2e0c0" emissive={accent} emissiveIntensity={0.9} side={THREE.DoubleSide} roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.82, 0]} geometry={new THREE.SphereGeometry(0.09, 10, 8)}>
        <meshBasicMaterial color={accent} />
      </mesh>
    </group>
  );
}

function Chandelier({ accent = '#c9a0ff', size = 1 }: P & { size?: number }) {
  return (
    <group scale={size}>
      <B p={[0, 0.9, 0]} s={[0.06, 1.2, 0.06]} m="gold" c="#7a6038" />
      {[0, 1, 2].map((ring) => (
        <group key={ring}>
          <mesh position={[0, 0.62 - ring * 0.28, 0]} rotation={[Math.PI / 2, 0, 0]} geometry={new THREE.TorusGeometry(0.5 + ring * 0.22, 0.025, 8, 28)} material={material('gold', '#c8a868')} />
          {Array.from({ length: 10 + ring * 4 }).map((_, i) => {
            const a = (i / (10 + ring * 4)) * Math.PI * 2;
            const r = 0.5 + ring * 0.22;
            return (
              <mesh key={i} position={[Math.cos(a) * r, 0.56 - ring * 0.28, Math.sin(a) * r]} geometry={new THREE.SphereGeometry(0.055, 8, 6)}>
                <meshBasicMaterial color={accent} />
              </mesh>
            );
          })}
        </group>
      ))}
    </group>
  );
}

function Plant({ accent = '#3f6a48' }: P) {
  return (
    <group>
      <mesh position={[0, 0.22, 0]} geometry={new THREE.CylinderGeometry(0.22, 0.16, 0.44, 12)} material={material('concrete', '#5a4030')} castShadow />
      {Array.from({ length: 9 }).map((_, i) => {
        const a = (i / 9) * Math.PI * 2;
        return (
          <mesh
            key={i}
            position={[Math.cos(a) * 0.16, 0.68 + (i % 3) * 0.14, Math.sin(a) * 0.16]}
            rotation={[0.6 * Math.cos(a), a, 0.4 * Math.sin(a)]}
            geometry={new THREE.ConeGeometry(0.1, 0.7, 4)}
            material={material('paper', accent)}
          />
        );
      })}
    </group>
  );
}

function Suitcase({ color = '#5a3418' }: P) {
  return (
    <group>
      <B p={[0, 0.3, 0]} s={[0.8, 0.6, 0.36]} m="darkwood" c={color} />
      <B p={[0, 0.3, 0.19]} s={[0.82, 0.06, 0.02]} m="gold" c="#a08040" />
      <B p={[0, 0.44, 0.19]} s={[0.82, 0.03, 0.02]} m="metal" />
      <B p={[0, 0.72, 0]} s={[0.3, 0.05, 0.05]} m="metal" />
      {[-0.36, 0.36].map((x) => (
        <B key={x} p={[x, 0.3, 0.21]} s={[0.06, 0.44, 0.02]} m="metal" />
      ))}
    </group>
  );
}

function Crate({ color = '#4a3520', accent = '#6C2BCE' }: P) {
  return (
    <group>
      <B p={[0, 0.4, 0]} s={[0.9, 0.8, 0.7]} m="wood" c={color} />
      <B p={[0, 0.4, 0.36]} s={[0.94, 0.1, 0.02]} m="darkwood" c="#2a1a10" />
      <B p={[0, 0.8, 0.36]} s={[0.94, 0.1, 0.02]} m="darkwood" c="#2a1a10" />
      <B p={[0, 0.05, 0.36]} s={[0.94, 0.1, 0.02]} m="darkwood" c="#2a1a10" />
      <B p={[0, 0.4, 0.37]} s={[0.5, 0.16, 0.01]} m="paper" c={accent} emissive={accent} />
    </group>
  );
}

function Poster({ title, subtitle, accent }: { title: string; subtitle: string; accent: string }) {
  const tex = useMemo(() => posterTexture(title, subtitle, accent), [title, subtitle, accent]);
  return (
    <group>
      <B p={[0, 0, -0.02]} s={[1.05, 1.55, 0.06]} m="gold" c="#5a4028" />
      <mesh position={[0, 0, 0.02]}>
        <planeGeometry args={[0.94, 1.44]} />
        <meshStandardMaterial map={tex} roughness={0.7} />
      </mesh>
    </group>
  );
}

function Screen({ accent = '#B44AFF', big = false }: P & { big?: boolean }) {
  const s: [number, number, number] = big ? [3.2, 1.9, 0.14] : [1.5, 0.95, 0.1];
  return (
    <group>
      <B p={[0, s[1] / 2, -0.04]} s={[s[0] + 0.12, s[1] + 0.12, 0.12]} m="metal" c="#1a1620" />
      <B p={[0, s[1] / 2, 0.04]} s={s} m="screen" />
      <mesh position={[0, s[1] / 2, 0.05]}>
        <planeGeometry args={[s[0] * 0.92, s[1] * 0.86]} />
        <meshBasicMaterial color="#7a3ad0" transparent opacity={0.16} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
    </group>
  );
}

function Terminal({ accent = '#35D9E8' }: P) {
  return (
    <group>
      <B p={[0, 0.5, 0]} s={[0.55, 0.9, 0.5]} m="metal" c="#b8b0a0" />
      <B p={[0, 1.16, -0.05]} s={[0.62, 0.5, 0.5]} m="metal" c="#cfc7b8" />
      <B p={[0, 1.16, 0.21]} s={[0.5, 0.38, 0.03]} m="screen" c={accent} />
      <B p={[0, 0.94, 0.3]} s={[0.5, 0.05, 0.2]} m="metal" c="#ddd5c8" />
      {[0, 1, 2, 3].map((r) =>
        [0, 1, 2, 3, 4].map((c) => (
          <B key={`${r}${c}`} p={[-0.2 + c * 0.1, 0.95, 0.24 + r * 0.035]} s={[0.075, 0.016, 0.03]} m="paper" c="#2a2420" />
        )),
      )}
    </group>
  );
}

function ConsoleDesk({ accent = '#B44AFF' }: P) {
  return (
    <group>
      <B p={[0, 0.78, 0]} s={[2.8, 0.16, 1.05]} m="metal" c="#2a2630" />
      <B p={[0, 0.42, 0]} s={[2.8, 0.72, 0.9]} m="metal" c="#211e26" />
      <B p={[0, 0.88, -0.2]} s={[2.2, 0.05, 0.5]} m="screen" />
      {Array.from({ length: 14 }).map((_, i) => (
        <group key={i}>
          <B p={[-1.15 + i * 0.17, 0.9, 0.18]} s={[0.05, 0.04, 0.36]} m="metal" c="#4a4650" />
          <B p={[-1.15 + i * 0.17, 0.94, 0.05 + (i % 5) * 0.06]} s={[0.07, 0.06, 0.07]} m={i % 3 === 0 ? 'gold' : 'metal'} emissive={i % 3 === 0 ? accent : undefined} />
        </group>
      ))}
      {Array.from({ length: 8 }).map((_, i) => (
        <B key={'k' + i} p={[0.55 + (i % 4) * 0.12, 0.9, -0.02 - Math.floor(i / 4) * 0.12]} s={[0.07, 0.04, 0.07]} m="metal" c="#5a5460" />
      ))}
      <B p={[0, 0.9, -0.5]} s={[2.4, 0.35, 0.06]} m="metal" c="#35313d" />
    </group>
  );
}

function Speaker({ accent = '#6C2BCE' }: P) {
  return (
    <group>
      <B p={[0, 0.75, 0]} s={[0.8, 1.5, 0.6]} m="concrete" c="#1c1822" />
      {[0.45, 1.0].map((y, i) => (
        <mesh key={y} position={[0, y, 0.31]} geometry={new THREE.CylinderGeometry(i ? 0.16 : 0.24, i ? 0.16 : 0.24, 0.06, 18)} rotation={[Math.PI / 2, 0, 0]} material={material('metal', '#2a2630')} />
      ))}
      <B p={[0, 1.52, 0]} s={[0.84, 0.04, 0.64]} m="metal" c={accent} emissive={accent} />
    </group>
  );
}

function Crowd({ variant = 0 }: P) {
  const group = useRef<THREE.Group>(null);
  const people = useMemo(() => {
    return Array.from({ length: 90 }).map(() => ({
      x: (Math.random() - 0.5) * 20,
      z: -Math.random() * 7,
      h: 1.45 + Math.random() * 0.35,
      c: ['#3a2a4a', '#4a3058', '#2a2038', '#523a62'][Math.floor(Math.random() * 4)],
      phase: Math.random() * Math.PI * 2,
    }));
  }, [variant]);
  useFrame((state) => {
    if (!group.current) return;
    const t = state.clock.elapsedTime;
    group.current.children.forEach((child, i) => {
      const p = people[i];
      if (!p) return;
      child.position.y = Math.sin(t * 2.2 + p.phase) * 0.035;
      const dx = state.camera.position.x - child.position.x;
      const dz = state.camera.position.z - child.position.z;
      const want = Math.atan2(dx, dz);
      child.rotation.y += (want - child.rotation.y) * 0.04;
      child.rotation.z = Math.sin(t * 1.3 + p.phase) * 0.02;
    });
  });
  return (
    <group ref={group}>
      {people.map((p, i) => (
        <group key={i} position={[p.x, 0.02, p.z]}>
          <mesh position={[0, p.h * 0.5, 0]} geometry={new THREE.CapsuleGeometry(0.16, p.h * 0.5, 4, 8)} material={material('fabric', p.c)} />
          <mesh position={[0, p.h + 0.12, 0]} geometry={new THREE.SphereGeometry(0.13, 8, 8)} material={material('fabric', '#c9a48c')} />
          {i % 3 === 0 && (
            <mesh position={[0.16, p.h * 0.62, 0.14]}>
              <sphereGeometry args={[0.035, 6, 6]} />
              <meshBasicMaterial color={i % 2 ? '#b44aff' : '#ff4eaa'} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
}

function Stage({ accent = '#B44AFF' }: P) {
  return (
    <group>
      <B p={[0, 0.5, 0]} s={[12, 1, 6]} m="concrete" c="#221a2e" />
      <B p={[0, 1.02, 0]} s={[12, 0.06, 6]} m="metal" c="#2c2438" />
      <B p={[0, 4.2, -3.4]} s={[12.4, 7, 0.3]} m="concrete" c="#120c1c" />
      <mesh position={[0, 4.4, -3.2]}>
        <planeGeometry args={[10, 5]} />
        <meshBasicMaterial color={accent} transparent opacity={0.09} depthWrite={false} />
      </mesh>
      {[-4.5, -1.5, 1.5, 4.5].map((x) => (
        <group key={x} position={[x, 4.6, -2.8]}>
          <mesh geometry={new THREE.ConeGeometry(0.35, 0.5, 12)} material={material('metal', '#2a2430')} rotation={[Math.PI, 0, 0]} />
        </group>
      ))}
      <group position={[0, 1.05, 0]}>
        <B p={[0, 0.35, 0]} s={[0.9, 0.7, 0.6]} m="metal" c="#332c3e" />
        <B p={[0, 0.75, 0]} s={[0.95, 0.06, 0.65]} m="metal" c={accent} emissive={accent} />
      </group>
    </group>
  );
}

function Truss({ accent = '#B44AFF' }: P) {
  return (
    <group>
      {[-1, 1].map((x) =>
        [-1, 1].map((z) => <B key={`${x}${z}`} p={[x * 0.45, 3, z * 0.12]} s={[0.08, 6, 0.08]} m="metal" c="#3a3642" />),
      )}
      {Array.from({ length: 10 }).map((_, i) => (
        <B key={i} p={[0, 0.4 + i * 0.6, 0]} s={[0.9, 0.05, 0.05]} m="metal" c="#3a3642" rot={[0, 0, i % 2 ? 0.4 : -0.4]} />
      ))}
      {[2.2, 3.6, 5.0].map((y) => (
        <group key={y}>
          <B p={[0, y, 0]} s={[1.1, 0.12, 0.3]} m="metal" c="#2c2834" />
          <mesh position={[0, y - 0.14, 0]} geometry={new THREE.CylinderGeometry(0.1, 0.18, 0.3, 10)} material={material('metal', '#1c1820')} />
          <mesh position={[0, y - 0.3, 0]}>
            <sphereGeometry args={[0.07, 8, 8]} />
            <meshBasicMaterial color={accent} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Bed({ color = '#5a2a3a' }: P) {
  return (
    <group>
      <B p={[0, 0.3, 0]} s={[1.6, 0.4, 2.1]} m="darkwood" c="#3a2414" />
      <B p={[0, 0.56, 0]} s={[1.5, 0.22, 2.0]} m="fabric" c="#d8d0e0" />
      <B p={[0, 0.62, -0.6]} s={[1.3, 0.12, 0.6]} m="fabric" c={color} />
      <B p={[0, 1.2, -1.02]} s={[1.65, 1.3, 0.12]} m="darkwood" c="#3a2414" />
      <B p={[-0.7, 0.75, 0.5]} s={[0.25, 0.2, 0.4]} m="fabric" c="#c0b0c8" />
    </group>
  );
}

function Cabinet({ color = '#3b2414', accent = '#6C2BCE' }: P) {
  return (
    <group>
      <B p={[0, 0.9, 0]} s={[1.1, 1.8, 0.5]} m="darkwood" c={color} />
      {[-0.52, 0.52].map((x) => (
        <group key={x}>
          <B p={[x, 0.9, 0.26]} s={[0.5, 1.65, 0.04]} m="darkwood" c="#4a2e1a" />
          <B p={[x * 0.72, 0.9, 0.3]} s={[0.03, 0.22, 0.03]} m="gold" emissive={accent} />
        </group>
      ))}
    </group>
  );
}

function Locker({ accent = '#35D9E8' }: P) {
  return (
    <group>
      <B p={[0, 1, 0]} s={[0.6, 2, 0.5]} m="metal" c="#4a5560" />
      <B p={[0, 1, 0.26]} s={[0.5, 1.85, 0.03]} m="metal" c="#5a6570" />
      {[0.3, 0.9, 1.5].map((y) => (
        <B key={y} p={[0, y, 0.28]} s={[0.4, 0.02, 0.01]} m="metal" c="#2a3038" />
      ))}
      <B p={[0.18, 1, 0.29]} s={[0.04, 0.1, 0.02]} m="gold" emissive={accent} />
    </group>
  );
}

function Bench({ color = '#3a3a44' }: P) {
  return (
    <group>
      <B p={[0, 0.44, 0]} s={[1.8, 0.08, 0.5]} m="metal" c={color} />
      <B p={[0, 0.78, -0.22]} s={[1.8, 0.5, 0.06]} m="metal" c={color} />
      {[-0.7, 0.7].map((x) => (
        <B key={x} p={[x, 0.22, 0]} s={[0.08, 0.44, 0.45]} m="metal" c="#2a2a32" />
      ))}
    </group>
  );
}

function LuggageBelt({ accent = '#B44AFF' }: P) {
  return (
    <group>
      <B p={[0, 0.35, 0]} s={[4, 0.5, 1.2]} m="metal" c="#2a3038" />
      <B p={[0, 0.62, 0]} s={[4.1, 0.06, 1.3]} m="metal" c="#3a4048" />
      {Array.from({ length: 8 }).map((_, i) => (
        <B key={i} p={[-1.8 + i * 0.5, 0.63, 0]} s={[0.4, 0.03, 1.2]} m="metal" c="#242a30" />
      ))}
      {[-1, 0, 1].map((x, i) => (
        <group key={x} position={[x, 0.65, 0]}>
          <B p={[0, 0.2, 0]} s={[0.5, 0.4, 0.7]} m="darkwood" c={['#3a2a1a', '#4a1a2a', '#1a2a3a'][i]} />
        </group>
      ))}
      <B p={[0, 0.88, 0]} s={[4.1, 0.03, 0.03]} m="metal" c={accent} emissive={accent} />
    </group>
  );
}

function DepartureBoard({ accent = '#35D9E8' }: P) {
  return (
    <group>
      <B p={[0, 2.2, 0]} s={[3.6, 1.3, 0.14]} m="metal" c="#14161c" />
      {Array.from({ length: 7 }).map((_, i) => (
        <group key={i}>
          <B p={[-1.4, 2.6 - i * 0.15, 0.09]} s={[1.1, 0.04, 0.01]} m="paper" c="#6ff0ff" emissive={accent} />
          <B p={[0.6, 2.6 - i * 0.15, 0.09]} s={[0.5, 0.04, 0.01]} m="paper" c="#ff9ff0" emissive={accent} />
        </group>
      ))}
    </group>
  );
}

function Gate({ accent = '#B44AFF' }: P) {
  return (
    <group>
      <B p={[-0.8, 1.1, 0]} s={[0.12, 2.2, 0.12]} m="metal" c="#3a3a44" />
      <B p={[0.8, 1.1, 0]} s={[0.12, 2.2, 0.12]} m="metal" c="#3a3a44" />
      <B p={[0, 2.2, 0]} s={[1.8, 0.16, 0.16]} m="metal" c="#3a3a44" />
      <B p={[0.55, 1.4, 0]} s={[0.5, 0.7, 0.06]} m="metal" c="#242a30" />
      <B p={[0.55, 1.44, 0.04]} s={[0.4, 0.5, 0.02]} m="screen" c={accent} />
    </group>
  );
}

function Stall({ accent = '#FF4EAA' }: P) {
  return (
    <group>
      <B p={[0, 0.5, 0]} s={[2, 1, 0.8]} m="darkwood" c="#3a2a1a" />
      <B p={[0, 1.06, 0]} s={[2.1, 0.08, 0.9]} m="wood" c="#5a3f28" />
      {[-0.9, 0.9].map((x) => (
        <B key={x} p={[x, 1.8, -0.3]} s={[0.08, 1.5, 0.08]} m="metal" c="#3a3a44" />
      ))}
      <B p={[0, 2.5, 0]} s={[2.3, 0.08, 1.1]} m="fabric" c={accent} />
      {Array.from({ length: 5 }).map((_, i) => (
        <B key={i} p={[-0.7 + i * 0.35, 1.18, 0]} s={[0.22, 0.16, 0.06]} m="paper" c={['#6C2BCE', '#35D9E8', '#FF4EAA', '#F4EEFF', '#B44AFF'][i]} />
      ))}
    </group>
  );
}

function Machine({ accent = '#35D9E8' }: P) {
  return (
    <group>
      <B p={[0, 0.9, 0]} s={[1.8, 1.8, 0.9]} m="metal" c="#3a4048" />
      <B p={[0, 1.2, 0.47]} s={[1.2, 0.7, 0.04]} m="screen" c={accent} />
      {[0.4, 0.6, 0.8].map((y) => (
        <B key={y} p={[-0.7, y, 0.48]} s={[0.12, 0.04, 0.02]} m="paper" c={accent} emissive={accent} />
      ))}
      {[-0.6, 0, 0.6].map((x) => (
        <mesh key={x} position={[x, 0.4, 0.48]} geometry={new THREE.CylinderGeometry(0.07, 0.07, 0.06, 12)} rotation={[Math.PI / 2, 0, 0]} material={material('gold', '#b09050')} />
      ))}
    </group>
  );
}

function Tank({ accent = '#B44AFF' }: P) {
  return (
    <group>
      <mesh position={[0, 1.05, 0]} geometry={new THREE.CylinderGeometry(0.55, 0.55, 2.1, 20, 1, true)}>
        <meshStandardMaterial color="#cfe0ff" transparent opacity={0.18} roughness={0.05} metalness={0.1} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.75, 0]} geometry={new THREE.CylinderGeometry(0.5, 0.5, 1.2, 20)}>
        <meshStandardMaterial color="#7a2ad0" emissive={accent} emissiveIntensity={0.55} transparent opacity={0.45} roughness={0.3} />
      </mesh>
      <mesh position={[0, 2.2, 0]} geometry={new THREE.CylinderGeometry(0.6, 0.6, 0.16, 20)} material={material('metal', '#5a6070')} />
      <mesh position={[0, 0.05, 0]} geometry={new THREE.CylinderGeometry(0.42, 0.5, 0.12, 20)} material={material('metal', '#3a4048')} />
    </group>
  );
}

function ServerRack({ accent = '#35D9E8' }: P) {
  return (
    <group>
      <B p={[0, 1.1, 0]} s={[0.9, 2.2, 0.9]} m="metal" c="#1a1e26" />
      {Array.from({ length: 12 }).map((_, i) => (
        <group key={i}>
          <B p={[0, 0.24 + i * 0.16, 0.46]} s={[0.8, 0.1, 0.02]} m="metal" c="#2a3038" />
          <B p={[0.32, 0.24 + i * 0.16, 0.48]} s={[0.04, 0.03, 0.01]} m="paper" c={i % 3 ? accent : '#ff4eaa'} emissive={i % 3 ? accent : '#ff4eaa'} />
        </group>
      ))}
    </group>
  );
}

function Pillar({ accent = '#B44AFF' }: P) {
  return (
    <group>
      <B p={[0, 0.2, 0]} s={[0.7, 0.4, 0.7]} m="marble" c="#c8c0d0" />
      <mesh position={[0, 2, 0]} geometry={new THREE.CylinderGeometry(0.26, 0.3, 3.2, 14)} material={material('marble', '#d4ccdc')} />
      <B p={[0, 3.72, 0]} s={[0.75, 0.24, 0.75]} m="marble" c="#c8c0d0" />
      <B p={[0, 0.42, 0]} s={[0.72, 0.03, 0.72]} m="gold" c={accent} emissive={accent} />
    </group>
  );
}

function Stairs({ accent = '#6C2BCE' }: P) {
  return (
    <group>
      {Array.from({ length: 7 }).map((_, i) => (
        <B key={i} p={[0, 0.1 + i * 0.16, i * 0.3]} s={[2, 0.16, 0.32]} m="marble" c="#3a3242" />
      ))}
      <B p={[-0.95, 0.8, 0.9]} s={[0.06, 1.0, 0.06]} m="gold" c={accent} emissive={accent} />
      <B p={[0.95, 0.8, 0.9]} s={[0.06, 1.0, 0.06]} m="gold" c={accent} emissive={accent} />
    </group>
  );
}

function Rug({ color = '#4b1f2f' }: P) {
  const tex = useMemo(() => rugTexture(color), [color]);
  return (
    <group>
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[5.6, 4.0]} />
        <meshStandardMaterial map={tex} color="#ffffff" roughness={0.95} />
      </mesh>
    </group>
  );
}

function Mirror({ accent = '#B44AFF' }: P) {
  return (
    <group>
      <B p={[0, 1.2, 0]} s={[1.2, 2, 0.08]} m="gold" c="#6a5030" />
      <B p={[0, 1.2, 0.06]} s={[1, 1.8, 0.02]} m="metal" c="#a0b8d0" />
      <B p={[0, 0.2, 0.05]} s={[0.5, 0.03, 0.01]} m="paper" c={accent} emissive={accent} />
    </group>
  );
}

function Clock({ accent = '#f4dca0' }: P) {
  return (
    <group>
      <B p={[0, 1.8, 0]} s={[0.9, 0.9, 0.12]} m="darkwood" c="#3a2414" />
      <mesh position={[0, 1.8, 0.08]} geometry={new THREE.CircleGeometry(0.36, 24)} material={material('paper', '#e8dfc8')} />
      <B p={[0, 1.85, 0.1]} s={[0.02, 0.2, 0.01]} m="metal" c="#2a2020" />
      <B p={[0.07, 1.8, 0.1]} s={[0.14, 0.02, 0.01]} m="metal" c="#2a2020" />
      <mesh position={[0, 1.8, 0.1]}>
        <sphereGeometry args={[0.02, 6, 6]} />
        <meshBasicMaterial color={accent} />
      </mesh>
    </group>
  );
}

function Fireplace({ accent = '#ff8a3a' }: P) {
  return (
    <group>
      <B p={[0, 0.7, 0]} s={[1.8, 1.4, 0.5]} m="stone" c="#4a4450" />
      <B p={[0, 0.75, 0.1]} s={[1.6, 0.8, 0.12]} m="concrete" c="#120c10" />
      <mesh position={[0, 0.55, 0.22]}>
        <planeGeometry args={[1.2, 0.5]} />
        <meshBasicMaterial color={accent} />
      </mesh>
      <pointLight position={[0, 0.9, 0.6]} color={accent} intensity={2} distance={5} />
      <B p={[0, 1.5, 0]} s={[2, 0.2, 0.6]} m="darkwood" c="#3a2414" />
      <B p={[0, 1.8, 0]} s={[1.2, 0.5, 0.2]} m="gold" c="#5a4028" />
    </group>
  );
}

function Decor({ variant = 0, accent = '#B44AFF' }: P) {
  return (
    <group>
      {variant % 3 === 0 && (
        <>
          <B p={[0, 0.45, 0]} s={[0.5, 0.9, 0.12]} m="darkwood" c="#3a2414" />
          <B p={[0, 0.45, 0.08]} s={[0.36, 0.7, 0.05]} m="paper" c={accent} />
          <B p={[0, 0.02, 0]} s={[0.7, 0.06, 0.3]} m="darkwood" c="#3a2414" />
        </>
      )}
      {variant % 3 === 1 && (
        <>
          <mesh position={[0, 0.4, 0]} geometry={new THREE.TorusGeometry(0.3, 0.05, 8, 20)} material={material('gold', '#b09050')} />
          <B p={[0, 0.8, 0]} s={[0.8, 0.04, 0.3]} m="gold" c="#b09050" />
        </>
      )}
      {variant % 3 === 2 && (
        <>
          <mesh position={[0, 0.5, 0]} geometry={new THREE.DodecahedronGeometry(0.35)} material={material('gold', accent)} />
          <B p={[0, 0.08, 0]} s={[0.5, 0.16, 0.5]} m="metal" c="#2a2630" />
        </>
      )}
    </group>
  );
}

function Sconce({ accent = '#ffd9a8' }: P) {
  return (
    <group>
      <B p={[0, 0, 0]} s={[0.16, 0.34, 0.06]} m="gold" c="#8a6a38" />
      <B p={[0, 0.05, 0.14]} s={[0.05, 0.05, 0.26]} m="gold" c="#8a6a38" />
      <mesh position={[0, 0.16, 0.26]} geometry={new THREE.ConeGeometry(0.17, 0.24, 12, 1, true)}>
        <meshStandardMaterial color="#f2e0c0" emissive={accent} emissiveIntensity={1.4} side={THREE.DoubleSide} roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.1, 0.26]}>
        <sphereGeometry args={[0.055, 8, 8]} />
        <meshBasicMaterial color={accent} />
      </mesh>
    </group>
  );
}

function ExitSign({ accent = '#B44AFF' }: P) {
  const tex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 160;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#0d0716';
    ctx.fillRect(0, 0, 512, 160);
    ctx.strokeStyle = '#b44aff';
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, 492, 140);
    ctx.fillStyle = '#f4eeff';
    ctx.font = 'bold 92px Impact, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('EXIT', 256, 112);
    ctx.fillStyle = '#ff4eaa';
    ctx.font = '18px Arial';
    ctx.fillText('THE EXIT IS LYING', 256, 142);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  return (
    <group>
      <B p={[0, 0, -0.04]} s={[1.7, 0.6, 0.08]} m="metal" c="#1a1620" />
      <mesh position={[0, 0, 0.02]}>
        <planeGeometry args={[1.6, 0.5]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      <pointLight color={accent} intensity={3} distance={4} position={[0, -0.1, 0.5]} />
    </group>
  );
}

function ElevatorDoor({ accent = '#B44AFF' }: P) {
  return (
    <group>
      <B p={[-0.55, 1.2, 0]} s={[1.05, 2.4, 0.1]} m="metal" c="#6a6470" />
      <B p={[0.55, 1.2, 0]} s={[1.05, 2.4, 0.1]} m="metal" c="#6a6470" />
      <B p={[0, 1.2, 0.06]} s={[0.04, 2.4, 0.02]} m="gold" c="#2a2630" />
      <B p={[0, 2.52, 0]} s={[2.4, 0.16, 0.24]} m="gold" c="#a08040" />
      <B p={[-1.18, 1.2, 0]} s={[0.14, 2.5, 0.2]} m="gold" c="#a08040" />
      <B p={[1.18, 1.2, 0]} s={[0.14, 2.5, 0.2]} m="gold" c="#a08040" />
      <B p={[0, 2.9, 0.02]} s={[0.9, 0.3, 0.06]} m="metal" c="#1a1620" />
      <B p={[0, 2.9, 0.06]} s={[0.7, 0.18, 0.02]} m="screen" c={accent} />
    </group>
  );
}

export function PropMesh({ def, accent = '#B44AFF' }: { def: PropDef; accent?: string }) {
  const { type, pos, rotY = 0, color, scale = 1, variant = 0 } = def;
  let body: JSX.Element | null = null;

  switch (type) {
    case 'desk':
      body = <Desk color={color} />;
      break;
    case 'reception':
      body = <Reception accent={accent} />;
      break;
    case 'shelf':
      body = <Bookshelf color={color} />;
      break;
    case 'bookshelfTall':
      body = <Bookshelf color={color} tall />;
      break;
    case 'sofa':
      body = <Sofa color={color} />;
      break;
    case 'armchair':
      body = <Armchair color={color} />;
      break;
    case 'chair':
      body = <Chair color={color} />;
      break;
    case 'table':
      body = <Table color={color} />;
      break;
    case 'roundTable':
      body = <Table color={color} round />;
      break;
    case 'lamp':
      body = <Lamp accent={color ?? '#ffd9a0'} />;
      break;
    case 'chandelier':
      body = <Chandelier accent={color ?? '#c9a0ff'} size={variant || 1} />;
      break;
    case 'plant':
      body = <Plant accent={color ?? '#3f6a48'} />;
      break;
    case 'suitcase':
      body = <Suitcase color={color} />;
      break;
    case 'crate':
      body = <Crate color={color} accent={accent} />;
      break;
    case 'poster':
      body = <Poster title={variant === 1 ? 'PURPLE PANIC' : 'NO EXIT NIGHT'} subtitle={variant === 1 ? 'LIVE · SOLD OUT' : 'THE COMPLEX TOUR'} accent={accent} />;
      break;
    case 'screen':
      body = <Screen accent={accent} big={variant === 1} />;
      break;
    case 'terminal':
      body = <Terminal accent={accent} />;
      break;
    case 'console':
      body = <ConsoleDesk accent={accent} />;
      break;
    case 'speaker':
      body = <Speaker accent={accent} />;
      break;
    case 'truss':
      body = <Truss accent={accent} />;
      break;
    case 'stage':
      body = <Stage accent={accent} />;
      break;
    case 'crowd':
      body = <Crowd variant={variant} />;
      break;
    case 'bed':
      body = <Bed color={color} />;
      break;
    case 'cabinet':
      body = <Cabinet color={color} accent={accent} />;
      break;
    case 'locker':
      body = <Locker accent={accent} />;
      break;
    case 'bench':
      body = <Bench color={color} />;
      break;
    case 'luggageBelt':
      body = <LuggageBelt accent={accent} />;
      break;
    case 'departureBoard':
      body = <DepartureBoard accent={accent} />;
      break;
    case 'gate':
      body = <Gate accent={accent} />;
      break;
    case 'stall':
      body = <Stall accent={accent} />;
      break;
    case 'machine':
      body = <Machine accent={accent} />;
      break;
    case 'tank':
      body = <Tank accent={accent} />;
      break;
    case 'serverRack':
      body = <ServerRack accent={accent} />;
      break;
    case 'pillar':
      body = <Pillar accent={accent} />;
      break;
    case 'stairs':
      body = <Stairs accent={accent} />;
      break;
    case 'rug':
      body = <Rug color={color} />;
      break;
    case 'mirror':
      body = <Mirror accent={accent} />;
      break;
    case 'clock':
      body = <Clock />;
      break;
    case 'fireplace':
      body = <Fireplace />;
      break;
    case 'decor':
      body = <Decor variant={variant} accent={accent} />;
      break;
    case 'sconce':
      body = <Sconce accent={color ?? '#ffd9a8'} />;
      break;
    case 'elevatorDoor':
      body = <ElevatorDoor accent={accent} />;
      break;
    case 'exitSign':
      body = <ExitSign accent={accent} />;
      break;
    default:
      body = <Crate color={color} accent={accent} />;
  }

  return (
    <group position={pos} rotation={[0, rotY, 0]} scale={scale} visible={!def.hidden}>
      {body}
    </group>
  );
}
