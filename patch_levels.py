import io

# types: blackout flag
p = 'src/game/types.ts'
s = io.open(p, encoding='utf-8').read()
s = s.replace("  /** any option counts as correct (used by the final ending choice) */\n  allowAny?: boolean;", "  /** any option counts as correct (used by the final ending choice) */\n  allowAny?: boolean;\n  /** screen goes dark; a sound cue reveals the options */\n  blackout?: boolean;")
io.open(p, 'w', encoding='utf-8').write(s)

# ---------- level 1 ----------
p = 'src/game/levels/level1.ts'
s = io.open(p, encoding='utf-8').read()
s = s.replace("import type { LevelSpec } from '../types';", "import type { LevelSpec } from '../types';\nimport { metaCache } from '../game/meta';")
s = s.replace("  build(b) {", "  build(b) {\n    const playerName = metaCache().name || 'GUEST';")
s = s.replace("b.interact({ id: 'l1-panel', kind: 'puzzle', pos: [-8.15, 1.5, 2.2], label: 'Maintenance hatch — hidden', puzzleId: 'l1-calibrate', visual: 'switch', hidden: true });", "b.interact({ id: 'l1-panel', kind: 'puzzle', pos: [-7.78, 1.5, 2.2], label: 'Maintenance hatch — hidden', puzzleId: 'l1-calibrate', visual: 'switch', hidden: true });")
s = s.replace("b.interact({ id: 'l1-elevator', kind: 'puzzle', pos: [8.1, 1.5, 1.0], label: 'Elevator floor panel', puzzleId: 'l1-grid', visual: 'switch' });", "b.interact({ id: 'l1-elevator', kind: 'puzzle', pos: [7.78, 1.5, 1.0], label: 'Elevator floor panel', puzzleId: 'l1-grid', visual: 'switch' });")
s = s.replace("b.interact({ id: 'l1-wall-clue',", """b.interact({ id: 'l1-ledger', kind: 'ledger', pos: [-3.4, 1.2, -1.5], label: 'Read the guest ledger', visual: 'note' });
    b.interact({ id: 'l1-mirror-break', kind: 'break', pos: [7.55, 1.35, 4.0], label: 'the lobby mirror', visual: 'switch', clue: 'Behind the mirror: a photograph of you at the reception desk, dated 1984.' });
    b.interact({ id: 'l1-fake-exit', kind: 'exit', pos: [-7.55, 1.3, -0.9], label: 'Take the service exit', visual: 'exit', fake: true, clue: 'The sign is warm. Real exits are cold. This one is very warm.' });
    b.interact({ id: 'l1-plate', kind: 'inspect', pos: [1.3, 1.5, -13.9], label: 'Read the engraved door plate', visual: 'switch', clue: `ROOM 404 — RESERVED FOR ${playerName.toUpperCase()} SINCE 1984.` });
    b.interact({ id: 'l1-shadow-clue', kind: 'inspect', pos: [2.0, 1.7, -5.7], label: 'Read the shadow on the wall', visual: 'note', shadow: true, clue: 'A shadow of a keypad. The flashlight makes the digits 8 4 4 4.' });
    b.interact({ id: 'l1-wall-clue',""")
io.open(p, 'w', encoding='utf-8').write(s)

# ---------- level 2 ----------
p = 'src/game/levels/level2.ts'
s = io.open(p, encoding='utf-8').read()
s = s.replace("b.interact({ id: 'l2-fan', kind: 'npc', pos: [0.4, 1.1, 8.2], label: 'Talk to the fan', dialogId: 'd2-fan', visual: 'phone' });", """b.interact({ id: 'l2-fan', kind: 'npc', pos: [0.4, 1.1, 8.2], label: 'Talk to the fan', dialogId: 'd2-fan', visual: 'phone' });
    b.interact({ id: 'l2-bottle-break', kind: 'break', pos: [-1.4, 1.0, 19.3], label: 'the purple bottle', visual: 'bottle', clue: 'Inside the bottle: a folded setlist. E · C · A · G · B. The sixth line is a warning.' });
    b.interact({ id: 'l2-fake-exit', kind: 'exit', pos: [6.8, 1.3, 19.2], label: 'Take the glowing stage exit', visual: 'exit', fake: true, clue: 'This exit sign is warm. The real stage door is cold. You checked it earlier.' });
    b.interact({ id: 'l2-tell', kind: 'inspect', pos: [7.7, 1.5, 18.0], label: 'Touch the exit sign', visual: 'switch', clue: 'Warm metal. PANIC has been holding this door. Real exits are cold.' });""")
io.open(p, 'w', encoding='utf-8').write(s)

# ---------- level 4 fake exit ----------
p = 'src/game/levels/level4.ts'
s = io.open(p, encoding='utf-8').read()
s = s.rstrip()
assert s.endswith('};')
s = s[:-2] + """    b.interact({ id: 'l4-fake-gate', kind: 'exit', pos: [0, 1.3, -14.0], label: 'Board the empty gate', visual: 'exit', fake: true, clue: 'Gate 8 has no flight number. The screen above it flickers when you look away.' });
  },
};
"""
io.open(p, 'w', encoding='utf-8').write(s)

# ---------- level 5 museum ----------
p = 'src/game/levels/level5.ts'
s = io.open(p, encoding='utf-8').read()
s = s.replace("b.interact({ id: 'l5-note',", """b.interact({ id: 'l5-museum-door', kind: 'museum', pos: [14.4, 1.2, 14.0], label: 'Open the unmarked door', visual: 'door' });
    b.interact({ id: 'l5-note',""")
io.open(p, 'w', encoding='utf-8').write(s)

# ---------- level 6 blackout + break ----------
p = 'src/game/levels/level6.ts'
s = io.open(p, encoding='utf-8').read()
s = s.replace("      id: 'l6-writing',", "      id: 'l6-writing',\n      blackout: true,")
s = s.replace("b.interact({ id: 'l6-vault',", """b.interact({ id: 'l6-flask-break', kind: 'break', pos: [15.8, 1.2, 4.6], label: 'a sealed sample flask', visual: 'bottle', clue: 'The flask contained a note: the purple writing is only visible in total darkness.' });
    b.interact({ id: 'l6-vault',""")
io.open(p, 'w', encoding='utf-8').write(s)

# ---------- level 7 call ----------
p = 'src/game/levels/level7.ts'
s = io.open(p, encoding='utf-8').read()
s = s.replace("b.interact({ id: 'l7-operator',", """b.interact({ id: 'l7-call', kind: 'call', pos: [0, 1.2, 12.0], label: 'Answer the ringing phone', visual: 'phone' });
    b.interact({ id: 'l7-operator',""")
io.open(p, 'w', encoding='utf-8').write(s)

# ---------- level 8 layer 2 + assembly ----------
p = 'src/game/levels/level8.ts'
s = io.open(p, encoding='utf-8').read()
s = s.replace("import type { LevelSpec } from '../types';", "import type { LevelSpec } from '../types';\nimport { metaCache } from '../game/meta';")
s = s.replace("  build(b) {", "  build(b) {\n    const meta = metaCache();")
s = s.replace("    b.zone({ id: 'The Purple Dimension'", """    // layer 2: only visible under purple vision
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.4;
      b.solid([Math.cos(a) * 20, 0.05, Math.sin(a) * 20], [4.4, 0.1, 1.2], 'marble', { collide: false, color: '#5a2a86', layer: 2, rotY: -a });
      b.prop('pillar', [Math.cos(a) * 20, 0, Math.sin(a) * 20], 0, { color: '#B44AFF', layer: 2 });
    }
    b.prop('stairs', [0, 0, -12], 0, { color: '#B44AFF', layer: 2 });
    b.solid([0, 3.2, -12], [6, 0.3, 3], 'stone', { collide: false, color: '#3a2050', layer: 2 });

    // the room assembles itself from your run
    const assembled = [
      ['the hotel key', 1, '#c8a050'],
      ['the setlist', 2, '#ff4eaa'],
      ['page 108', 3, '#d8c8a8'],
      ['the travel map', 4, '#35d9e8'],
      ['the membership card', 5, '#ff4eaa'],
      ['the memory bottle', 6, '#b44aff'],
      ['the access log', 7, '#35d9e8'],
    ] as const;
    assembled.forEach(([label, floor, color], i) => {
      const a = (i / assembled.length) * Math.PI * 2;
      b.solid([Math.cos(a) * 5.2, 0.35, Math.sin(a) * 5.2], [0.9, 0.7, 0.9], 'stone', { collide: false, color: '#3a2c4c' });
      b.prop('decor', [Math.cos(a) * 5.2, 0.9, Math.sin(a) * 5.2], -a, { variant: i % 3, color, scale: 0.7 });
    });
    b.interact({ id: 'l8-assembly', kind: 'inspect', pos: [5.2, 0.9, 0], label: `Read the plinth for floor 0${meta.stats.levels || 1}`, visual: 'note', clue: `The dimension assembled ${meta.stats.solved} solved questions, ${meta.stats.attempts} mistakes and ${meta.photos.length} photographs. It remembers every floor you finished.` });

    b.zone({ id: 'The Purple Dimension'""")
io.open(p, 'w', encoding='utf-8').write(s)

print('levels patched')
