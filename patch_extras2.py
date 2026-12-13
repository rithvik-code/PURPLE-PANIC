import io

# ---------------- level 1: room 404 window + name plaque ----------------
p = 'src/game/levels/level1.ts'
s = io.open(p, encoding='utf-8').read()
s = s.replace("    const playerName = metaCache().name || 'GUEST';", "    const playerName = metaCache().name || 'GUEST';\n    const hour = new Date().getHours();\n    const sky = hour >= 6 && hour < 18 ? '#ffcf9a' : hour >= 18 && hour < 21 ? '#ff7ab0' : '#3a4a9a';\n    const season = ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'][new Date().getMonth()];")
s = s.replace("b.interact({ id: 'l1-guest-npc',", """b.prop('screen', [4.42, 2.1, -18.0], -Math.PI / 2, { variant: 1, scale: 1.6, color: sky });
    b.interact({ id: 'l1-window', kind: 'inspect', pos: [4.1, 1.8, -18.0], label: 'Look out of the window', visual: 'switch', clue: `Outside is ${season}, at ${String(hour).padStart(2, '0')}:00. The street below is the street you grew up on.` });
    b.interact({ id: 'l1-guest-npc',""")
io.open(p, 'w', encoding='utf-8').write(s)

# ---------------- store: call drops on zone change ----------------
p = 'src/store/gameStore.ts'
s = io.open(p, encoding='utf-8').read()
s = s.replace("  visitZone: (name) => {\n    set((st) => (st.visitedZones.includes(name) ? st : { visitedZones: [...st.visitedZones, name] }));\n  },", "  visitZone: (name) => {\n    const st = get();\n    if (st.call) {\n      set({ call: null, extra: st.extra === 'call' ? null : st.extra });\n      st.notify('Call dropped');\n    }\n    set((x) => (x.visitedZones.includes(name) ? x : { visitedZones: [...x.visitedZones, name] }));\n  },")
io.open(p, 'w', encoding='utf-8').write(s)

# ---------------- HUD mic alert ----------------
p = 'src/ui/HUD.tsx'
s = io.open(p, encoding='utf-8').read()
s = s.replace("  const flashlight = useGame((s) => s.flashlight);", "  const flashlight = useGame((s) => s.flashlight);\n  const micLevel = useGame((s) => s.micLevel);")
s = s.replace("      {flashlight && <div className=\"flash-indicator\">FLASHLIGHT</div>}", "      {flashlight && <div className=\"flash-indicator\">FLASHLIGHT</div>}\n      {micLevel > 0.55 && <div className=\"mic-alert\">NOISE DETECTED · PANIC CAN HEAR YOU</div>}")
io.open(p, 'w', encoding='utf-8').write(s)

# ---------------- co-op: independent P2 arrows + P1 arrow lock ----------------
p = 'src/scene/Player.tsx'
s = io.open(p, encoding='utf-8').read()
s = s.replace("      const kbF = (keysRef.current.has('KeyW') || keysRef.current.has('ArrowUp') ? 1 : 0) - (keysRef.current.has('KeyS') || keysRef.current.has('ArrowDown') ? 1 : 0);\n      const kbR = (keysRef.current.has('KeyD') || keysRef.current.has('ArrowRight') ? 1 : 0) - (keysRef.current.has('KeyA') || keysRef.current.has('ArrowLeft') ? 1 : 0);", "      const arrows = s.coop ? false : true;\n      const kbF = (keysRef.current.has('KeyW') || (arrows && keysRef.current.has('ArrowUp')) ? 1 : 0) - (keysRef.current.has('KeyS') || (arrows && keysRef.current.has('ArrowDown')) ? 1 : 0);\n      const kbR = (keysRef.current.has('KeyD') || (arrows && keysRef.current.has('ArrowRight')) ? 1 : 0) - (keysRef.current.has('KeyA') || (arrows && keysRef.current.has('ArrowLeft')) ? 1 : 0);")
io.open(p, 'w', encoding='utf-8').write(s)

p = 'src/scene/GameCanvas.tsx'
s = io.open(p, encoding='utf-8').read()
s = s.replace("function CoopCamera({ pos }: { pos: [number, number, number] }) {\n  const { camera } = useThree();\n  useFrame((state) => {\n    const t = state.clock.elapsedTime * 0.22;\n    camera.position.set(pos[0] + Math.sin(t) * 2.4, 2.2, pos[2] + Math.cos(t) * 2.4 + 2);\n    camera.lookAt(pos[0], 1.4, pos[2] - 4);\n  });\n  return null;\n}", """function CoopCamera({ pos }: { pos: [number, number, number] }) {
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
}""")
io.open(p, 'w', encoding='utf-8').write(s)

# ---------------- chase collapse in World ----------------
p = 'src/scene/World.tsx'
s = io.open(p, encoding='utf-8').read()
s = s.replace("function Shards() {", """function ChaseCollapse() {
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

function Shards() {""")
s = s.replace("      <Shards />", "      <Shards />\n      <ChaseCollapse />")
io.open(p, 'w', encoding='utf-8').write(s)

print('extras2 ok')
