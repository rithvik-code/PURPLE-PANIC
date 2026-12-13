import io

# settings type + defaults
p = 'src/game/types.ts'
s = io.open(p, encoding='utf-8').read()
s = s.replace("  highContrast: boolean;\n};", "  highContrast: boolean;\n  mic: boolean;\n};")
io.open(p, 'w', encoding='utf-8').write(s)

p = 'src/game/save.ts'
s = io.open(p, encoding='utf-8').read()
s = s.replace("  highContrast: false,\n};", "  highContrast: false,\n  mic: false,\n};")
io.open(p, 'w', encoding='utf-8').write(s)

# phone tab union
p = 'src/store/gameStore.ts'
s = io.open(p, encoding='utf-8').read()
s = s.replace("phoneTab: 'camera' | 'qr' | 'messages' | 'map' | 'recordings' | 'panic';", "phoneTab: 'camera' | 'qr' | 'messages' | 'map' | 'recordings' | 'panic' | 'remote';")
io.open(p, 'w', encoding='utf-8').write(s)

# crowd looks at the player
p = 'src/scene/props.tsx'
s = io.open(p, encoding='utf-8').read()
s = s.replace("""      child.position.y = Math.sin(t * 2.2 + p.phase) * 0.035;
      child.rotation.z = Math.sin(t * 1.3 + p.phase) * 0.02;""", """      child.position.y = Math.sin(t * 2.2 + p.phase) * 0.035;
      const dx = state.camera.position.x - child.position.x;
      const dz = state.camera.position.z - child.position.z;
      const want = Math.atan2(dx, dz);
      child.rotation.y += (want - child.rotation.y) * 0.04;
      child.rotation.z = Math.sin(t * 1.3 + p.phase) * 0.02;""")
io.open(p, 'w', encoding='utf-8').write(s)

# audio clone support
p = 'src/game/audio.ts'
s = io.open(p, encoding='utf-8').read()
if 'cloneBuffer' not in s:
    s = s.replace("class AudioEngine {", """class AudioEngine {
  cloneBuffer: AudioBuffer | null = null;
  cloneUrl: string | null = null;

  async setClone(blob: Blob) {
    try {
      const ctx = this.ctx;
      if (!ctx) return false;
      const buf = await blob.arrayBuffer();
      this.cloneBuffer = await ctx.decodeAudioData(buf.slice(0));
      if (this.cloneUrl) URL.revokeObjectURL(this.cloneUrl);
      this.cloneUrl = URL.createObjectURL(blob);
      return true;
    } catch {
      return false;
    }
  }

  playClone(rate = 0.62) {
    const ctx = this.ctx;
    if (!ctx || !this.cloneBuffer) return false;
    const src = ctx.createBufferSource();
    src.buffer = this.cloneBuffer;
    src.playbackRate.value = rate;
    const gain = ctx.createGain();
    gain.gain.value = 0.55;
    src.connect(gain);
    gain.connect(this.master ?? ctx.destination);
    src.start();
    return true;
  }
""")
io.open(p, 'w', encoding='utf-8').write(s)
print('part1 ok')
