import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import type { LevelSpec } from '../game/types';
import { useGame } from '../store/gameStore';
import { useInteraction } from '../store/interaction';
import { input } from '../game/input';
import { audio } from '../game/audio';
import { worldFor } from './World';
import { capturePhoto } from '../ui/Extras';
import { recordStat, rememberGhost } from '../game/meta';

const SURFACE: Record<string, string> = {
  hotel: 'carpet',
  concert: 'concrete',
  library: 'wood',
  airport: 'tile',
  convention: 'concrete',
  lab: 'tile',
  control: 'metal',
  dimension: 'stone',
};

export function Player({ level }: { level: LevelSpec }) {
  const { camera, gl } = useThree();
  const settings = useGame((s) => s.settings);
  const isMobile = useGame((s) => s.isMobile);
  const world = useMemo(() => worldFor(level.id), [level.id]);
  const colliders = world.colliders;
  const pos = useRef(new THREE.Vector3(level.spawn[0], 0, level.spawn[2]));
  const yaw = useRef(level.spawnYaw);
  const pitch = useRef(0);
  const bobPhase = useRef(0);
  const walkDist = useRef(0);
  const energyRef = useRef(100);
  const energyTick = useRef(0);
  const zoneRef = useRef('');
  const wasLocked = useRef(false);
  const history = useRef<{ x: number; z: number; yaw: number; t: number }[]>([]);
  const rewound = useRef(false);
  const path = useRef<number[][]>([]);
  const pathTick = useRef(0);
  const lastTeleport = useRef(0);

  useEffect(() => {
    pos.current.set(level.spawn[0], 0, level.spawn[2]);
    yaw.current = level.spawnYaw;
    if (import.meta.env.DEV) {
      (window as unknown as { __ppMove?: (x: number, z: number, yaw?: number) => void }).__ppMove = (x, z, y = 0) => {
        pos.current.set(x, 0, z);
        yaw.current = y;
        useInteraction.getState().setPlayerPos([x, 1.6, z]);
      };
    }
    pitch.current = 0;
    rewound.current = false;
    history.current = [];
    path.current = [];
    energyRef.current = useGame.getState().energy;
    camera.rotation.order = 'YXZ';
    camera.position.set(level.spawn[0], 1.66, level.spawn[2]);
  }, [level.id, level.spawn, camera]);

  useEffect(() => {
    return () => {
      if (path.current.length > 10) rememberGhost(level.id, path.current);
    };
  }, [level.id]);

  /* ------------------------- keyboard + pointer lock ---------------------- */
  useEffect(() => {
    const keys = new Set<string>();

    const onKeyDown = (e: KeyboardEvent) => {
      const state = useGame.getState();
      if (state.mode !== 'playing') return;
      if (e.code === 'Tab' || e.code === 'Space') e.preventDefault();
      keys.add(e.code);
      if (state.panel || state.activePuzzleId || state.activeDialogId || state.activeItemId) {
        if (e.code === 'Escape') {
          if (state.activePuzzleId) state.closePuzzle();
          else if (state.activeDialogId) state.closeDialog();
          else if (state.activeItemId) state.closeInspect();
          else state.closePanel();
        }
        return;
      }
      if (e.code === 'KeyE' || e.code === 'Enter') {
        const target = useInteraction.getState().target;
        if (target) {
          audio.sfx('ui');
          state.interact(target);
        }
      }
      if (e.code === 'KeyQ') state.togglePurple();
      if (e.code === 'KeyL') state.toggleFlashlight();
      if (e.code === 'KeyP') {
        if (state.photoMode) {
          const shot = capturePhoto();
          if (shot) state.addPhoto(shot);
        } else {
          state.togglePhotoMode();
        }
      }
      if (e.code === 'KeyR') {
        const now = performance.now();
        const old = history.current.find((h) => now - h.t < 10500);
        if (!rewound.current && old) {
          rewound.current = true;
          pos.current.set(old.x, 0, old.z);
          yaw.current = old.yaw;
          useGame.getState().setEnergy(100);
          audio.sfx('portal');
          recordStat('rewinds');
          useGame.getState().sayPanic('secret', { force: true, custom: 'You just rewound ten seconds. I felt that. Do not do it again. Or do. I have time.' });
        } else {
          useGame.getState().notify(rewound.current ? 'Rewind already used in this room' : 'No recent path to rewind');
          audio.sfx('fail');
        }
      }
      if (e.code === 'Tab') state.openPanel('inventory');
      if (e.code === 'KeyF') state.openPanel('phone');
      if (e.code === 'KeyJ') state.openPanel('journal');
      if (e.code === 'Escape') {
        if (document.pointerLockElement) document.exitPointerLock();
        state.openPanel('pause');
      }
      if (e.code === 'KeyG') {
        const first = state.inventory.find((i) => !['bottle', 'ticket', 'book'].includes(i));
        if (first) state.dropItem(first);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => keys.delete(e.code);

    const onMouseMove = (e: MouseEvent) => {
      if (!input.pointerLocked) return;
      const s = useGame.getState();
      if (s.panel || s.activePuzzleId || s.activeDialogId || s.activeItemId || s.mode !== 'playing') return;
      input.lookX += e.movementX;
      input.lookY += e.movementY;
    };

    const onClick = () => {
      const s = useGame.getState();
      if (s.mode !== 'playing' || s.isMobile) return;
      if (s.panel || s.activePuzzleId || s.activeDialogId || s.activeItemId) return;
      if (!document.pointerLockElement) {
        gl.domElement.requestPointerLock?.();
      }
    };

    const onLockChange = () => {
      const locked = document.pointerLockElement === gl.domElement;
      input.pointerLocked = locked;
      useInteraction.getState().setLocked(locked);
      const s = useGame.getState();
      if (!locked && wasLocked.current && s.mode === 'playing' && !s.isMobile) {
        if (!s.panel && !s.activePuzzleId && !s.activeDialogId && !s.activeItemId) {
          s.openPanel('pause');
        }
      }
      wasLocked.current = locked;
    };

    const onUnlock = () => onLockChange();

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('mousemove', onMouseMove);
    document.addEventListener('pointerlockchange', onLockChange);
    document.addEventListener('pointerlockerror', onUnlock);
    gl.domElement.addEventListener('click', onClick);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('pointerlockchange', onLockChange);
      document.removeEventListener('pointerlockerror', onUnlock);
      gl.domElement.removeEventListener('click', onClick);
      keys.clear();
      input.forward = 0;
      input.right = 0;
      input.sprint = false;
    };
  }, [gl]);

  const keysRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    const down = (e: KeyboardEvent) => keysRef.current.add(e.code);
    const up = (e: KeyboardEvent) => keysRef.current.delete(e.code);
    const blur = () => keysRef.current.clear();
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', blur);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', blur);
    };
  }, []);

  /* ------------------------------- frame ---------------------------------- */
  useFrame((state, delta) => {
    const s = useGame.getState();
    const dt = Math.min(delta, 0.05);
    if (s.mode !== 'playing') return;
    const blocked = !!s.panel || !!s.activePuzzleId || !!s.activeDialogId || !!s.activeItemId;

    const tp = s.teleport;
    if (tp && tp.key !== lastTeleport.current) {
      lastTeleport.current = tp.key;
      pos.current.set(tp.x, 0, tp.z);
      yaw.current = tp.yaw;
      pitch.current = 0;
      camera.position.set(tp.x, 1.66, tp.z);
    }
    if (!blocked) {
      // look
      const sens = (s.isMobile ? 0.0026 * s.settings.mobileLookSensitivity : 0.0021 * s.settings.sensitivity) * (s.settings.invertY ? -1 : 1);
      yaw.current -= input.lookX * sens;
      pitch.current = THREE.MathUtils.clamp(pitch.current - input.lookY * sens, -1.45, 1.45);
      input.lookX = 0;
      input.lookY = 0;

      // move
      const arrows = s.coop ? false : true;
      const kbF = (keysRef.current.has('KeyW') || (arrows && keysRef.current.has('ArrowUp')) ? 1 : 0) - (keysRef.current.has('KeyS') || (arrows && keysRef.current.has('ArrowDown')) ? 1 : 0);
      const kbR = (keysRef.current.has('KeyD') || (arrows && keysRef.current.has('ArrowRight')) ? 1 : 0) - (keysRef.current.has('KeyA') || (arrows && keysRef.current.has('ArrowLeft')) ? 1 : 0);
      const f = Math.abs(kbF) > 0 ? kbF : input.forward;
      const r = Math.abs(kbR) > 0 ? kbR : input.right;
      const sprint = keysRef.current.has('ShiftLeft') || keysRef.current.has('ShiftRight') || input.sprint;
      const speed = sprint ? 4.9 : 2.65;
      const mag = Math.hypot(f, r);
      let moving = false;
      if (mag > 0.04) {
        const nx = (f / Math.max(1, mag)) * speed * dt;
        const nz = (r / Math.max(1, mag)) * speed * dt;
        const dirX = -Math.sin(yaw.current) * nx + Math.cos(yaw.current) * nz;
        const dirZ = -Math.cos(yaw.current) * nx - Math.sin(yaw.current) * nz;
        const radius = 0.32;
        const tryX = pos.current.x + dirX;
        const tryZ = pos.current.z + dirZ;
        const collidesAt = (x: number, z: number) =>
          colliders.some(
            (c) =>
              c.maxY > 0.5 &&
              x + radius > c.minX &&
              x - radius < c.maxX &&
              z + radius > c.minZ &&
              z - radius < c.maxZ,
          );
        if (!collidesAt(tryX, pos.current.z)) pos.current.x = tryX;
        if (!collidesAt(pos.current.x, tryZ)) pos.current.z = tryZ;
        pos.current.x = THREE.MathUtils.clamp(pos.current.x, -60, 60);
        pos.current.z = THREE.MathUtils.clamp(pos.current.z, -60, 60);
        moving = true;
        walkDist.current += Math.hypot(dirX, dirZ);
        if (walkDist.current > (sprint ? 2.0 : 1.65)) {
          walkDist.current = 0;
          audio.footstep(SURFACE[level.key] ?? 'concrete');
        }
      }

      // head bob (gentle)
      if (moving && !s.settings.reduceMotion) {
        bobPhase.current += dt * (sprint ? 11 : 7.4);
      }
      const bobAmt = s.settings.reduceMotion ? 0 : (sprint ? 0.045 : 0.026) * s.settings.headBob;
      const bobY = Math.sin(bobPhase.current) * bobAmt;
      const bobX = Math.cos(bobPhase.current * 0.5) * bobAmt * 0.6;
      const sway = Math.sin(bobPhase.current * 0.5) * 0.01 * s.settings.headBob;

      const targetY = 1.66 + bobY;
      camera.position.set(pos.current.x + bobX * 0.2, THREE.MathUtils.lerp(camera.position.y, targetY, 0.25), pos.current.z);
      camera.rotation.set(pitch.current, yaw.current, sway * (s.purple ? 1.6 : 1));
      if (s.settings.fov !== (camera as THREE.PerspectiveCamera).fov) {
        (camera as THREE.PerspectiveCamera).fov = s.settings.fov;
        (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
      }

      // zone tracking for the map
      const zone = world.zones.find(
        (z) => Math.abs(pos.current.x - z.x) < z.w / 2 + 0.4 && Math.abs(pos.current.z - z.z) < z.d / 2 + 0.4,
      );
      if (zone && zone.id !== zoneRef.current) {
        zoneRef.current = zone.id;
        s.visitZone(zone.name);
      }

      // interaction targeting
      const lookDir = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
      let best: { def: (typeof world.interactables)[number]; score: number } | null = null;
      for (const def of world.interactables) {
        if (s.flags['taken:' + def.id]) continue;
        if (def.puzzleId && s.solved[def.puzzleId]) continue;
        if (def.hidden && !s.purple) continue;
        if (def.shadow && !s.flashlight && !s.purple) continue;
        const dx = def.pos[0] - camera.position.x;
        const dz = def.pos[2] - camera.position.z;
        const dist = Math.hypot(dx, dz);
        const reach = (def.radius ?? 2.6) + 0.7;
        if (dist > reach) continue;
        const to = new THREE.Vector3(dx, 0, dz).normalize();
        const flatLook = new THREE.Vector3(lookDir.x, 0, lookDir.z).normalize();
        const dot = to.dot(flatLook);
        if (dot < 0.83) continue;
        const score = dist * 0.4 + (1 - dot) * 6;
        if (!best || score < best.score) best = { def, score };
      }
      useInteraction.getState().setTarget(best?.def ?? null);

      // energy
      const prevEnergy = energyRef.current;
      let e = prevEnergy;
      if (s.purple) e -= dt * 8.5;
      else e += dt * 4.5;
      e = THREE.MathUtils.clamp(e, 0, 100);
      energyRef.current = e;
      energyTick.current += dt;
      if (energyTick.current > 0.2) {
        energyTick.current = 0;
        if (Math.abs(e - s.energy) > 0.4) s.setEnergy(e);
        useInteraction.getState().setPlayerPos([pos.current.x, 1.6, pos.current.z]);
        useInteraction.getState().setPlayerYaw(yaw.current);
      }
      if (s.purple && e <= 0) {
        useGame.setState({ purple: false });
        s.sayPanic('lowEnergy');
      }

      const nowMs = performance.now();
      history.current.push({ x: pos.current.x, z: pos.current.z, yaw: yaw.current, t: nowMs });
      if (history.current.length > 160) history.current.shift();
      pathTick.current += dt;
      if (pathTick.current > 0.4) {
        pathTick.current = 0;
        path.current.push([pos.current.x, pos.current.z]);
        if (path.current.length > 500) path.current.shift();
      }
      if (s.chase && !s.settings.reduceMotion) {
        camera.position.x += (Math.random() - 0.5) * 0.05;
        camera.position.y += (Math.random() - 0.5) * 0.045;
        camera.rotation.z += (Math.random() - 0.5) * 0.014;
      }
      audio.updateListener([camera.position.x, camera.position.y, camera.position.z], yaw.current);
    }
  });

  return null;
}

