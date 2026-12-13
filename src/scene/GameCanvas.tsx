import { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { getLevel } from '../game/levels';
import { useGame } from '../store/gameStore';
import { LevelWorld, worldFor } from './World';
import { Interactables } from './Interactables';
import { Player } from './Player';
import { useInteraction } from '../store/interaction';
import { useFrame, useThree } from '@react-three/fiber';

function PurpleLight() {
  const ref = useRef<THREE.PointLight>(null);
  useFrame(({ camera }) => {
    if (!ref.current) return;
    ref.current.position.copy(camera.position);
  });
  return <pointLight ref={ref} color="#B44AFF" intensity={16} distance={16} decay={1.4} />;
}

function Flashlight() {
  const { camera, scene } = useThree();
  const light = useRef<THREE.SpotLight>(null);
  const target = useRef(new THREE.Object3D());
  const on = useGame((s) => s.flashlight);
  useEffect(() => {
    scene.add(target.current);
    return () => {
      scene.remove(target.current);
    };
  }, [scene]);
  useFrame(() => {
    if (!on || !light.current) return;
    light.current.position.copy(camera.position);
    const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
    target.current.position.copy(camera.position).add(dir.multiplyScalar(9));
    light.current.target = target.current;
  });
  if (!on) return null;
  return <spotLight ref={light} color="#fff4e0" intensity={38} distance={16} angle={0.48} penumbra={0.55} decay={1.4} />;
}

function SceneLights({ level, purple }: { level: ReturnType<typeof getLevel>; purple: boolean }) {
  const { scene } = useThree();
  const baseFog = useMemo(() => new THREE.Color(level.palette.fog), [level.id]);
  const purpleFog = useMemo(() => new THREE.Color('#2a0f4a'), []);
  const mood = useGame((s) => s.runMood);
  useFrame((state) => {
    const target = purple ? purpleFog : baseFog;
    const fog = scene.fog as THREE.FogExp2 | null;
    if (fog) {
      fog.color.lerp(target, 0.06);
      fog.density = THREE.MathUtils.lerp(fog.density, purple ? level.palette.fogDensity * 1.6 : level.palette.fogDensity, 0.06);
    }
    void state;
  });
  return (
    <>
      <ambientLight color={purple ? '#a07aff' : mood > 0.35 ? '#c08a9a' : level.palette.ambient} intensity={purple ? 1.3 : 1.1 + mood * 0.18} />
      <Flashlight />
      <hemisphereLight color={level.palette.accent} groundColor={level.palette.fog} intensity={purple ? 1.4 : 1.2} />
      {purple && <PurpleLight />}
    </>
  );
}

export function CoopView() {
  const coop = useGame((s) => s.coop);
  const levelId = useGame((s) => s.levelId);
  const level = getLevel(levelId);
  const pos = useInteraction((s) => s.playerPos);
  if (!coop) return null;
  return (
    <div className="coop-view">
      <Canvas dpr={[1, 1.3]} shadows={false} camera={{ fov: 66, near: 0.05, far: 80 }}>
        <color attach="background" args={['#12061f']} />
        <fogExp2 attach="fog" args={['#12061f', 0.05]} />
        <ambientLight color="#b44aff" intensity={1.4} />
        <hemisphereLight color="#ff4eaa" groundColor="#160a24" intensity={1.6} />
        <LevelWorld level={level} quality="low" />
        <CoopCamera pos={pos} />
      </Canvas>
      <div className="coop-label">P2 · HIDDEN LAYER · talk to each other</div>
    </div>
  );
}

function CoopCamera({ pos }: { pos: [number, number, number] }) {
  const { camera } = useThree();
  const yaw = useRef(0.6);
  const pitch = useRef(0.25);
  useEffect(() => {
    const keys = new Set<string>();
    const down = (e: KeyboardEvent) => {
      const s = useGame.getState();
      if (!s.coop) return;
      keys.add(e.code);
      if (e.code.startsWith('Arrow')) e.preventDefault();
    };
    const up = (e: KeyboardEvent) => keys.delete(e.code);
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    const timer = window.setInterval(() => {
      if (keys.has('ArrowLeft')) yaw.current += 0.08;
      if (keys.has('ArrowRight')) yaw.current -= 0.08;
      if (keys.has('ArrowUp')) pitch.current = Math.max(-0.4, pitch.current - 0.05);
      if (keys.has('ArrowDown')) pitch.current = Math.min(0.8, pitch.current + 0.05);
    }, 40);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.clearInterval(timer);
    };
  }, []);
  useFrame(() => {
    const dist = 5;
    camera.position.set(pos[0] + Math.sin(yaw.current) * dist, 1.8 + pitch.current * 4, pos[2] + Math.cos(yaw.current) * dist);
    camera.lookAt(pos[0], 1.4, pos[2]);
  });
  return null;
}

function WorldContent({ levelId }: { levelId: number }) {
  const level = getLevel(levelId);
  const settings = useGame((s) => s.settings);
  const purple = useGame((s) => s.purple);
  const world = useMemo(() => worldFor(levelId), [levelId]);
  return (
    <>
      <color attach="background" args={[level.palette.fog]} />
      <fogExp2 attach="fog" args={[level.palette.fog, level.palette.fogDensity]} />
      <SceneLights level={level} purple={purple} />
      <Suspense fallback={null}>
        <LevelWorld level={level} quality={settings.graphics} />
        <Interactables items={world.interactables} accent={level.palette.accent} />
      </Suspense>
      <Player level={level} />
    </>
  );
}

function MenuDiorama({ levelId }: { levelId: number }) {
  const level = getLevel(levelId);
  const settings = useGame((s) => s.settings);
  const world = useMemo(() => worldFor(levelId), [levelId]);
  function Orbit() {
    const { camera } = useThree();
    useFrame((state) => {
      const t = state.clock.elapsedTime * 0.07;
      camera.position.set(-0.6 + Math.sin(t) * 0.85, 2.25 + Math.sin(t * 0.8) * 0.12, 4.6 + Math.cos(t) * 0.5);
      camera.lookAt(-3.2, 1.5, -2.6);
    });
    return null;
  }

  return (
    <>
      <color attach="background" args={[level.palette.fog]} />
      <fogExp2 attach="fog" args={[level.palette.fog, 0.035]} />
      <ambientLight color={level.palette.ambient} intensity={0.55} />
      <hemisphereLight color={level.palette.accent} groundColor={level.palette.fog} intensity={0.8} />
      <LevelWorld level={level} quality={settings.graphics} />
      <Orbit />
    </>
  );
}

export function GameCanvas() {
  const levelId = useGame((s) => s.levelId);
  const settings = useGame((s) => s.settings);
  const isMobile = useGame((s) => s.isMobile);
  const quality = settings.graphics;
  const dpr: [number, number] = quality === 'high' ? [1, isMobile ? 1.5 : 1.9] : quality === 'medium' ? [1, 1.3] : [0.75, 1];
  return (
    <Canvas
      className="game-canvas"
      dpr={dpr}
      shadows={quality !== 'low'}
      gl={{ antialias: quality !== 'low', powerPreference: 'high-performance', alpha: false, preserveDrawingBuffer: true }}
      camera={{ fov: settings.fov, near: 0.04, far: 120 }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.26;
        gl.outputColorSpace = THREE.SRGBColorSpace;
      }}
    >
      <WorldContent levelId={levelId} />
    </Canvas>
  );
}

export function MenuCanvas() {
  const settings = useGame((s) => s.settings);
  const isMobile = useGame((s) => s.isMobile);
  return (
    <Canvas
      className="menu-canvas"
      dpr={[1, isMobile ? 1.4 : 1.8]}
      shadows={settings.graphics !== 'low'}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      camera={{ fov: 62, near: 0.05, far: 80 }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.3;
      }}
    >
      <Suspense fallback={null}>
        <MenuDiorama levelId={1} />
      </Suspense>
    </Canvas>
  );
}
