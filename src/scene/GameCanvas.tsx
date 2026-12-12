import { Suspense, useMemo, useRef } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { getLevel } from '../game/levels';
import { useGame } from '../store/gameStore';
import { LevelWorld, worldFor } from './World';
import { Interactables } from './Interactables';
import { Player } from './Player';
import { useFrame } from '@react-three/fiber';

function PurpleLight() {
  const ref = useRef<THREE.PointLight>(null);
  useFrame(({ camera }) => {
    if (!ref.current) return;
    ref.current.position.copy(camera.position);
  });
  return <pointLight ref={ref} color="#B44AFF" intensity={16} distance={16} decay={1.4} />;
}

function SceneLights({ level, purple }: { level: ReturnType<typeof getLevel>; purple: boolean }) {
  const { scene } = useThree();
  const baseFog = useMemo(() => new THREE.Color(level.palette.fog), [level.id]);
  const purpleFog = useMemo(() => new THREE.Color('#2a0f4a'), []);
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
      <ambientLight color={purple ? '#a07aff' : level.palette.ambient} intensity={purple ? 1.3 : 1.1} />
      <hemisphereLight color={level.palette.accent} groundColor={level.palette.fog} intensity={purple ? 1.4 : 1.2} />
      {purple && <PurpleLight />}
    </>
  );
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
