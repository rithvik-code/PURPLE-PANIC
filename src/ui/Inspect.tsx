import { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ITEMS } from '../game/content';
import { useGame } from '../store/gameStore';
import { material } from '../scene/textures';
import { ItemIcon } from './Icons';
import { audio } from '../game/audio';

function ItemModel({ kind, opened }: { kind: string; opened: boolean }) {
  switch (kind) {
    case 'bottle':
      return (
        <group>
          <mesh position={[0, 0.05, 0]}>
            <cylinderGeometry args={[0.3, 0.36, 0.95, 32]} />
            <meshStandardMaterial color="#5a1aa8" emissive="#8a3aff" emissiveIntensity={0.55} transparent opacity={0.72} roughness={0.08} metalness={0.1} />
          </mesh>
          <mesh position={[0, 0.06, 0]}>
            <cylinderGeometry args={[0.24, 0.3, 0.6, 24]} />
            <meshStandardMaterial color="#b44aff" emissive="#b44aff" emissiveIntensity={2.2} transparent opacity={0.5} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.62, 0]}>
            <cylinderGeometry args={[0.13, 0.22, 0.28, 20]} />
            <meshStandardMaterial color="#c9a0ff" transparent opacity={0.55} roughness={0.1} />
          </mesh>
          <mesh position={[0, 0.8, 0]}>
            <cylinderGeometry args={[0.15, 0.15, 0.14, 20]} />
            <meshStandardMaterial color="#c8a868" metalness={0.85} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.05, 0]}>
            <sphereGeometry args={[0.09, 16, 16]} />
            <meshBasicMaterial color="#e2c8ff" />
          </mesh>
          <pointLight color="#b44aff" intensity={6} distance={4} position={[0, 0.4, 0.5]} />
        </group>
      );
    case 'book':
      return (
        <group rotation={[0, 0, 0]}>
          <mesh position={[0, -0.02, 0]} rotation={[0, 0.12, 0]}>
            <boxGeometry args={[1.3, 0.16, 1.7]} />
            <meshStandardMaterial color="#3a1a10" roughness={0.55} metalness={0.15} />
          </mesh>
          <mesh position={[0, 0.07, 0]} rotation={[0, 0.12, 0]}>
            <boxGeometry args={[1.2, 0.04, 1.6]} />
            <meshStandardMaterial color="#5a2a18" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.28, 0.018, 8, 48]} />
            <meshBasicMaterial color="#c080ff" />
          </mesh>
          <mesh position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.4, 0.43, 40]} />
            <meshBasicMaterial color="#8a3aff" />
          </mesh>
          <mesh position={[0, 0.13, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.16, 6]} />
            <meshBasicMaterial color="#d8b0ff" />
          </mesh>
          {opened && (
            <group position={[0.02, 0.22, 0]}>
              <mesh position={[-0.32, 0, 0]} rotation={[0, 0.35, 0]}>
                <planeGeometry args={[0.58, 1.45]} />
                <meshStandardMaterial color="#e8dfc6" side={THREE.DoubleSide} />
              </mesh>
              <mesh position={[0.32, 0, 0]} rotation={[0, -0.35, 0]}>
                <planeGeometry args={[0.58, 1.45]} />
                <meshStandardMaterial color="#f2e9d0" side={THREE.DoubleSide} />
              </mesh>
            </group>
          )}
          <pointLight color="#8a3aff" intensity={0.8} distance={2} position={[0, 0.5, 0.7]} />
        </group>
      );
    case 'key':
      return (
        <group rotation={[0, 0, Math.PI / 2]}>
          <mesh>
            <torusGeometry args={[0.32, 0.075, 16, 40]} />
            <meshStandardMaterial color="#d8b060" metalness={0.9} roughness={0.28} />
          </mesh>
          <mesh position={[0.6, 0, 0]}>
            <boxGeometry args={[0.9, 0.1, 0.1]} />
            <meshStandardMaterial color="#d8b060" metalness={0.9} roughness={0.28} />
          </mesh>
          <mesh position={[0.95, -0.14, 0]}>
            <boxGeometry args={[0.12, 0.24, 0.08]} />
            <meshStandardMaterial color="#d8b060" metalness={0.9} roughness={0.28} />
          </mesh>
          <mesh position={[0.78, -0.11, 0]}>
            <boxGeometry args={[0.1, 0.18, 0.08]} />
            <meshStandardMaterial color="#d8b060" metalness={0.9} roughness={0.28} />
          </mesh>
          <mesh position={[-0.3, 0.3, 0.02]}>
            <boxGeometry args={[0.34, 0.2, 0.02]} />
            <meshStandardMaterial color="#e8dfc6" />
          </mesh>
        </group>
      );
    case 'artifact':
    case 'crystal':
      return (
        <group>
          <mesh>
            <octahedronGeometry args={[0.59, 0]} />
            <meshStandardMaterial color="#8a3aff" emissive="#b44aff" emissiveIntensity={2.4} roughness={0.1} metalness={0.4} transparent opacity={0.92} />
          </mesh>
          <mesh scale={1.25}>
            <octahedronGeometry args={[0.59, 0]} />
            <meshBasicMaterial color="#b44aff" wireframe transparent opacity={0.4} />
          </mesh>
          <pointLight color="#b44aff" intensity={5} distance={3} />
        </group>
      );
    case 'record':
      return (
        <group rotation={[Math.PI / 2, 0, 0]}>
          <mesh>
            <cylinderGeometry args={[0.68, 0.68, 0.03, 48]} />
            <meshStandardMaterial color="#12101a" roughness={0.35} metalness={0.1} />
          </mesh>
          <mesh position={[0, 0.02, 0]}>
            <ringGeometry args={[0.3, 0.34, 40]} />
            <meshBasicMaterial color="#b44aff" />
          </mesh>
          <mesh position={[0, 0.03, 0]}>
            <circleGeometry args={[0.11, 24]} />
            <meshBasicMaterial color="#f4eeff" />
          </mesh>
        </group>
      );
    default:
      return (
        <group rotation={[-0.18, 0.28, 0]}>
          <mesh>
            <boxGeometry args={[1.3, 0.03, 0.85]} />
            <meshStandardMaterial color="#e8dfc6" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.025, 0]}>
            <boxGeometry args={[1.1, 0.01, 0.6]} />
            <meshStandardMaterial color="#2a2038" />
          </mesh>
          <mesh position={[0, 0.035, 0]}>
            <boxGeometry args={[0.7, 0.005, 0.35]} />
            <meshStandardMaterial color="#b44aff" emissive="#b44aff" emissiveIntensity={1.4} />
          </mesh>
        </group>
      );
  }
}

function ItemSpin({ kind, opened, rot }: { kind: string; opened: boolean; rot: React.MutableRefObject<{ x: number; y: number; dragging: boolean }> }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state, dt) => {
    if (!ref.current) return;
    if (!rot.current.dragging) {
      rot.current.y += dt * 0.28;
      rot.current.x = -0.28 + Math.sin(state.clock.elapsedTime * 0.3) * 0.1;
    }
    ref.current.rotation.set(rot.current.x, rot.current.y, 0);
  });
  return (
    <group ref={ref} position={[0, -0.1, 0]} scale={1.15}>
      <ItemModel kind={kind} opened={opened} />
    </group>
  );
}

function RotatingItem({ kind, opened }: { kind: string; opened: boolean }) {
  const rot = useRef({ x: -0.32, y: 0.5, dragging: false });
  const last = useRef({ x: 0, y: 0 });
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    rot.current.dragging = true;
    last.current = { x: e.clientX, y: e.clientY };
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!rot.current.dragging) return;
    const dx = e.clientX - last.current.x;
    const dy = e.clientY - last.current.y;
    last.current = { x: e.clientX, y: e.clientY };
    rot.current.y += dx * 0.008;
    rot.current.x = THREE.MathUtils.clamp(rot.current.x + dy * 0.006, -1.2, 1.2);
  };
  const onPointerUp = () => {
    rot.current.dragging = false;
  };
  return (
    <div
      style={{ position: 'absolute', inset: 0 }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerUp}
    >
      <Canvas dpr={[1, 2]} camera={{ position: [0, 0.25, 4.1], fov: 36 }} gl={{ antialias: true, alpha: true }}>
        <ambientLight intensity={0.9} />
        <directionalLight position={[3, 4, 4]} intensity={2.2} color="#ffe8ff" />
        <directionalLight position={[-4, 2, -3]} intensity={1.4} color="#8a5aff" />
        <ItemSpin kind={kind} opened={opened} rot={rot} />
      </Canvas>
    </div>
  );
}

export function InspectOverlay() {
  const itemId = useGame((s) => s.activeItemId);
  const inventory = useGame((s) => s.inventory);
  const closeInspect = useGame((s) => s.closeInspect);
  const openInspect = useGame((s) => s.openInspect);
  const [opened, setOpened] = useState(false);
  const item = itemId ? ITEMS[itemId] : null;
  const items = useMemo(() => Array.from(new Set(inventory)).filter((i) => ITEMS[i]), [inventory]);

  if (!item) return null;

  return (
    <div className="inspect">
      <div className="inspect-head">
        INSPECT OBJECT
        <span />
      </div>
      <div className="inspect-stage">
        <div className="inspect-left">
          <div>
            <b>[Q] / [E]</b> ROTATE
          </div>
          <div>
            <b>[LMB]</b> EXAMINE INSIDE
          </div>
          <div>
            <b>[ESC]</b> RETURN
          </div>
        </div>
        <div style={{ flex: 1, position: 'relative', minHeight: 260 }}>
          <RotatingItem kind={item.icon} opened={opened} />
          <div
            style={{ position: 'absolute', inset: 0, cursor: 'grab' }}
            onClick={() => {
              setOpened((v) => !v);
              audio.sfx(item.icon === 'book' ? 'paper' : item.icon === 'bottle' ? 'glass' : 'ui');
            }}
          />
          <div className="inspect-hint">
            {item.name} — drag to rotate, click to {opened ? 'close' : 'examine'}
          </div>
        </div>
        <div className="inspect-info">
          <div className="eyebrow">Object file</div>
          <h3>{item.name}</h3>
          <p>{item.desc}</p>
          {item.lore && <p className="lore">{item.lore}</p>}
        </div>
      </div>
      <div className="inspect-bar">
        {items.slice(0, 4).map((id) => (
          <button
            key={id}
            className="item-slot"
            style={{ width: 50, height: 50, borderColor: id === itemId ? 'var(--violet)' : undefined }}
            onClick={() => {
              setOpened(false);
              openInspect(id);
            }}
            title={ITEMS[id].name}
          >
            <ItemIcon type={ITEMS[id].icon} size={24} />
          </button>
        ))}
        <button className="btn small ghost" onClick={closeInspect} style={{ marginLeft: 8 }}>
          Return
        </button>
      </div>
    </div>
  );
}
