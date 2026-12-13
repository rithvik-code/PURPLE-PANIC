import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import type { InteractableDef } from '../game/types';
import { material, posterTexture } from './textures';
import { useGame } from '../store/gameStore';
import { useInteraction } from '../store/interaction';

function makeExitTexture(): THREE.Texture {
  {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 160;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#120a1c';
    ctx.fillRect(0, 0, 512, 160);
    ctx.strokeStyle = '#6C2BCE';
    ctx.lineWidth = 10;
    ctx.strokeRect(12, 12, 488, 136);
    ctx.fillStyle = '#F4EEFF';
    ctx.font = 'bold 96px Impact, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('EXIT', 256, 118);
    ctx.fillStyle = '#B44AFF';
    ctx.font = '20px Arial';
    ctx.fillText('THE EXIT IS LYING', 256, 146);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }
}

function ExitSign() {
  const tex = useMemo(() => makeExitTexture(), []);
  return <meshBasicMaterial map={tex} toneMapped={false} />;
}

const posterTexCache = new Map<string, THREE.Texture>();

function getPosterTex(accent: string) {
  const hit = posterTexCache.get(accent);
  if (hit) return hit;
  const t = posterTexture('PURPLE PANIC', 'SECTION 8 · ROW 4', accent);
  posterTexCache.set(accent, t);
  return t;
}

function Human({ accent, target }: { accent: string; target: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    ref.current.position.y = Math.sin(t * 1.1) * 0.012;
    ref.current.rotation.y = Math.sin(t * 0.28) * 0.12;
    const head = ref.current.getObjectByName('head');
    if (head) head.rotation.y = Math.sin(t * 0.42) * 0.24;
  });
  return (
    <group ref={ref}>
      <mesh position={[0, 1.02, 0]} geometry={new THREE.CapsuleGeometry(0.24, 0.66, 6, 12)} material={material('fabric', '#2e2438')} castShadow />
      <mesh position={[0, 0.42, 0]} geometry={new THREE.CylinderGeometry(0.18, 0.2, 0.8, 10)} material={material('fabric', '#241c30')} />
      <mesh position={[0, 1.63, 0]} geometry={new THREE.SphereGeometry(0.17, 14, 12)} material={material('fabric', '#c9a48c')} />
      <group name="head" position={[0, 1.63, 0]}>
        <mesh position={[0, -0.02, 0.03]} geometry={new THREE.BoxGeometry(0.2, 0.05, 0.1)} material={material('fabric', '#3a2a24')} />
        <mesh position={[0, 0.12, 0]} geometry={new THREE.SphereGeometry(0.175, 12, 10)} material={material('fabric', '#2a1e18')} />
      </group>
      <mesh position={[-0.32, 1.02, 0]} rotation={[0, 0, 0.16]} geometry={new THREE.CapsuleGeometry(0.07, 0.5, 4, 8)} material={material('fabric', '#2e2438')} />
      <mesh position={[0.32, 1.02, 0]} rotation={[0, 0, -0.16]} geometry={new THREE.CapsuleGeometry(0.07, 0.5, 4, 8)} material={material('fabric', '#2e2438')} />
      <mesh position={[0, 1.28, 0.16]} geometry={new THREE.BoxGeometry(0.16, 0.24, 0.04)} material={material('paper', target ? accent : '#d8cbb0')} />
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} geometry={new THREE.CircleGeometry(0.42, 16)}>
        <meshBasicMaterial color="#000000" transparent opacity={0.35} depthWrite={false} />
      </mesh>
    </group>
  );
}

function Marker({ def, accent, target }: { def: InteractableDef; accent: string; target: boolean }) {
  const visual = def.visual ?? 'switch';
  const glowRef = useRef<THREE.Mesh>(null);
  const spin = useRef<THREE.Group>(null);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (glowRef.current) {
      const s = 1 + Math.sin(t * 2.2) * 0.08;
      glowRef.current.scale.setScalar(s);
    }
    if (spin.current) spin.current.rotation.y = t * 0.5;
  });

  if (visual === 'npc') return <Human accent={accent} target={target} />;

  if (visual === 'artifact' || visual === 'crystal') {
    return (
      <group>
        <group ref={spin} position={[0, 0.55, 0]}>
          <mesh ref={glowRef} geometry={new THREE.OctahedronGeometry(0.15, 0)}>
            <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={2.4} roughness={0.15} metalness={0.5} />
          </mesh>
        </group>
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} geometry={new THREE.RingGeometry(0.28, 0.36, 24)}>
          <meshBasicMaterial color={accent} transparent opacity={target ? 0.75 : 0.35} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
        <pointLight color={accent} intensity={1.4} distance={2.4} />
      </group>
    );
  }

  if (visual === 'exit') {
    return (
      <group>
        <mesh position={[0, 0.6, 0]}>
          <planeGeometry args={[1.5, 0.47]} />
          <ExitSign />
        </mesh>
        <pointLight color={accent} position={[0, 0.6, 0.4]} intensity={2} distance={4} />
      </group>
    );
  }

  if (visual === 'key') {
    return (
      <group position={[0, 0.12, 0]} rotation={[0, 0, Math.PI / 2]}>
        <mesh geometry={new THREE.TorusGeometry(0.075, 0.018, 8, 16)} material={material('gold', '#d8b060')} />
        <mesh position={[0.14, 0, 0]} geometry={new THREE.BoxGeometry(0.2, 0.028, 0.028)} material={material('gold', '#d8b060')} />
        <mesh position={[0.22, -0.03, 0]} geometry={new THREE.BoxGeometry(0.045, 0.06, 0.02)} material={material('gold', '#d8b060')} />
      </group>
    );
  }

  if (visual === 'bottle') {
    return (
      <group>
        <mesh position={[0, 0.24, 0]} geometry={new THREE.CylinderGeometry(0.1, 0.12, 0.34, 14)}>
          <meshStandardMaterial color="#7a3ad0" emissive={accent} emissiveIntensity={0.7} transparent opacity={0.75} roughness={0.1} />
        </mesh>
        <mesh position={[0, 0.45, 0]} geometry={new THREE.CylinderGeometry(0.045, 0.075, 0.14, 12)}>
          <meshStandardMaterial color="#b080ff" transparent opacity={0.65} roughness={0.1} />
        </mesh>
        <mesh position={[0, 0.53, 0]} geometry={new THREE.CylinderGeometry(0.05, 0.05, 0.04, 12)} material={material('gold', '#b08a4a')} />
        <pointLight color={accent} intensity={1.1} distance={1.8} position={[0, 0.3, 0]} />
      </group>
    );
  }

  if (visual === 'book') {
    return (
      <group rotation={[0, 0.4, 0]}>
        <mesh position={[0, 0.06, 0]} geometry={new THREE.BoxGeometry(0.38, 0.09, 0.28)} material={material('paper', '#5a2418')} />
        <mesh position={[0.01, 0.11, 0]} geometry={new THREE.BoxGeometry(0.34, 0.04, 0.25)} material={material('paper', '#e8dfc8')} />
        <mesh position={[0, 0.1, 0]} rotation={[0, 0, 0]} geometry={new THREE.TorusGeometry(0.07, 0.008, 6, 16)}>
          <meshBasicMaterial color={accent} />
        </mesh>
      </group>
    );
  }

  if (visual === 'ticket' || visual === 'note' || visual === 'pass' || visual === 'card' || visual === 'record') {
    return (
      <group rotation={[-0.12, 0.3, 0]}>
        <mesh geometry={new THREE.BoxGeometry(0.3, 0.012, 0.16)} material={material('paper', visual === 'pass' ? accent : '#e8dfc8')} />
        <mesh position={[0, 0.009, 0]} geometry={new THREE.BoxGeometry(0.26, 0.004, 0.12)} material={material('paper', '#2a2038')} />
      </group>
    );
  }

  if (visual === 'qr') {
    return (
      <group position={[0, 0.5, 0]}>
        <mesh geometry={new THREE.BoxGeometry(0.3, 0.3, 0.02)} material={material('paper', '#f0eaff')} />
        {Array.from({ length: 9 }).map((_, i) => (
          <mesh key={i} position={[(i % 3) * 0.08 - 0.08, Math.floor(i / 3) * 0.08 - 0.08, 0.02]} geometry={new THREE.BoxGeometry(0.05, 0.05, 0.01)}>
            <meshBasicMaterial color={i % 2 ? '#120a1c' : '#5a2a9a'} />
          </mesh>
        ))}
        <pointLight color={accent} intensity={0.8} distance={1.4} />
      </group>
    );
  }

  if (visual === 'door') {
    return (
      <group>
        <mesh position={[0, 1.1, 0]} geometry={new THREE.BoxGeometry(1.05, 2.2, 0.08)} material={material('darkwood', '#3a2416')} />
        <mesh position={[0, 1.1, 0.05]} geometry={new THREE.BoxGeometry(0.9, 2.05, 0.01)} material={material('darkwood', '#4a2e1c')} />
        <mesh position={[0.36, 1.05, 0.12]} geometry={new THREE.SphereGeometry(0.05, 10, 8)} material={material('gold', '#c8a050')} />
        <mesh position={[0, 1.62, 0.06]} geometry={new THREE.BoxGeometry(0.42, 0.14, 0.01)} material={material('paper', '#d8cbb0')} />
        {target && <mesh position={[0, 1.1, 0.11]} geometry={new THREE.PlaneGeometry(0.95, 2.15)}><meshBasicMaterial color={accent} transparent opacity={0.1} depthWrite={false} /></mesh>}
      </group>
    );
  }

  if (visual === 'recharge') {
    return (
      <group>
        <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]} geometry={new THREE.RingGeometry(0.34, 0.46, 28)}>
          <meshBasicMaterial color={accent} transparent opacity={0.55} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
        <mesh position={[0, 0.3, 0]} geometry={new THREE.CylinderGeometry(0.05, 0.12, 0.6, 8)}>
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.6} transparent opacity={0.5} />
        </mesh>
        <pointLight color={accent} intensity={1.6} distance={3} />
      </group>
    );
  }

  if (visual === 'console' || visual === 'terminal') {
    return (
      <group>
        <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]} geometry={new THREE.PlaneGeometry(0.9, 0.5)}>
          <meshBasicMaterial color={accent} transparent opacity={target ? 0.28 : 0.14} depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} geometry={new THREE.RingGeometry(0.3, 0.36, 22)}>
          <meshBasicMaterial color={accent} transparent opacity={0.45} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      </group>
    );
  }

  if (visual === 'poster') {
    return (
      <group>
        <mesh position={[0, 0, 0.02]}>
          <planeGeometry args={[0.95, 1.45]} />
          <meshStandardMaterial map={getPosterTex(accent)} roughness={0.75} />
        </mesh>
        {target && (
          <mesh position={[0, 0, 0.03]}>
            <planeGeometry args={[1.02, 1.52]} />
            <meshBasicMaterial color={accent} transparent opacity={0.22} depthWrite={false} />
          </mesh>
        )}
      </group>
    );
  }

  return (
    <group>
      <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]} geometry={new THREE.RingGeometry(0.22, 0.3, 20)}>
        <meshBasicMaterial color={accent} transparent opacity={0.4} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
    </group>
  );
}

export function Interactables({ items, accent }: { items: InteractableDef[]; accent: string }) {
  const flags = useGame((s) => s.flags);
  const purple = useGame((s) => s.purple);
  const solved = useGame((s) => s.solved);
  const flashlight = useGame((s) => s.flashlight);
  const target = useInteraction((s) => s.target);

  return (
    <group>
      {items.map((def) => {
        if (flags['taken:' + def.id]) return null;
        if (def.puzzleId && solved[def.puzzleId]) return null;
        if (def.hidden && !purple) return null;
        if (def.shadow && !flashlight && !purple) return null;
        const isTarget = target?.id === def.id;
        return (
          <group key={def.id} position={def.pos} rotation={[0, def.rotY ?? 0, 0]}>
            <Marker def={def} accent={accent} target={isTarget} />
            {purple && (
              <mesh position={[0, 0.42, 0]}>
                <sphereGeometry args={[0.1, 8, 8]} />
                <meshBasicMaterial color="#B44AFF" transparent opacity={0.5} />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
}
