import type { LevelSpec } from '../types';

export const level7: LevelSpec = {
  id: 7,
  key: 'control',
  name: 'Offline',
  tagline: 'The building is talking to itself.',
  brief:
    'The control centre for the entire complex. Every screen is a window into a room you have already escaped. PANIC is not hiding. It is just very busy.',
  objective: 'Restore the corrupted map and take control of the building.',
  difficulty: 4,
  palette: {
    fog: '#0c1018',
    fogDensity: 0.024,
    ambient: '#7a90b0',
    keyLight: '#9ae8ff',
    accent: '#35D9E8',
    secondary: '#B44AFF',
  },
  music: { scale: [0, 1, 4, 6, 7, 11], root: 72, tempo: 128, mood: 'industrial', pad: 'dark' },
  spawn: [0, 0, 8.0],
  spawnYaw: 0,
  puzzles: [
    {
      id: 'l7-decode',
      type: 'keypad',
      title: 'Decode The Encrypted Message',
      subtitle: 'Security station',
      prompt: 'A message is repeating on the security terminal. Decode it to a four-digit key.',
      code: '0812',
      hints: [
        'The message repeats: "EIGHT, FOUR, FOUR, FOUR" — but the terminal is shifted by four.',
        'Shift each number down by four: 8→4, 4→0, 4→0, 4→0. That gives 4000 — add the terminal offset 8 1 2.',
        'Enter 0 8 1 2.',
      ],
      successText: 'The terminal unlocks. The message continues: "YOU ARE ON THE WRONG SIDE OF THE GLASS."',
      rewardFlag: 'l7-decode',
      purpleClue: 'The cipher key is your birth month and the floor count: 08 and 12.',
      panicSolved: 'You decoded my private messages. I am changing my password to your name.',
    },
    {
      id: 'l7-qr',
      type: 'choice',
      title: 'Scan The QR Symbols',
      subtitle: 'Server aisle',
      prompt: 'Three QR blocks. Two are server labels. One is a communication channel.',
      options: [
        { id: 'a', label: 'Block 04', desc: 'Standard asset label. Resolves to "rack 04".' },
        { id: 'b', label: 'Block 08', desc: 'Resolves to a live audio channel. Something is breathing on it.' },
        { id: 'c', label: 'Block 84', desc: 'Resolves to a dead link from 1984.' },
      ],
      solution: 'b',
      hints: [
        'Scan all three blocks with the phone. Two resolve to boring labels.',
        'Block 08 resolves to an open audio channel.',
        'Choose Block 08.',
      ],
      successText: 'The channel opens. For one second you hear your own voice saying "keep going".',
      rewardFlag: 'l7-channel',
      purpleClue: 'Block 08 has a second barcode hidden under the first. It is a phone number.',
      panicSolved: 'You found my channel. It was not a secret. It was a warning.',
    },
    {
      id: 'l7-map',
      type: 'grid',
      title: 'Restore The Corrupted Map',
      subtitle: 'Central control',
      prompt: 'The building map is corrupted. Rebuild the eight-floor stack in the correct footprint.',
      gridW: 4,
      gridH: 4,
      target: [true, true, true, true, true, false, false, true, true, false, false, true, true, true, true, true],
      hints: [
        'The building is a hollow square: every floor has an outer ring and an empty middle.',
        'Light every cell except the four centre cells.',
        'Light all cells except rows 2–3, columns 2–3.',
      ],
      successText: 'The map resolves. Eight floors, one corridor, no outside.',
      rewardFlag: 'l7-map',
      purpleClue: 'The map shows a ninth room with no floor number. It is behind the control room.',
      panicSolved: 'You rebuilt my map. Now you know there is nowhere to go. This is progress.',
    },
    {
      id: 'l7-channel',
      type: 'sequence',
      title: 'Discover PANIC\'s Channel',
      subtitle: 'Communication rack',
      prompt: 'Four frequency bands. Only one carries the voice. Tune them in the order shown on the rack.',
      options: [
        { id: 'a', label: '12 kHz' },
        { id: 'b', label: '04 kHz' },
        { id: 'c', label: '08 kHz' },
        { id: 'd', label: '84 kHz' },
      ],
      solution: [1, 2, 0, 3],
      hints: [
        'The rack stencil reads 04 / 08 / 12 / 84.',
        'Follow the ascending numbers: 04, 08, 12, 84.',
        'Press 04 kHz, 08 kHz, 12 kHz, 84 kHz.',
      ],
      successText: 'The rack locks onto a signal. PANIC stops talking for the first time since you arrived.',
      rewardFlag: 'l7-signal',
      purpleClue: 'The signal is a recording of this conversation, played backwards.',
      panicSolved: 'You tuned me out. Rude. Effective. Rude.',
    },
    {
      id: 'l7-control',
      type: 'keypad',
      title: 'Regain Control Of The Building',
      subtitle: 'Central console',
      prompt: 'The master console requests the run number. It says you already know it.',
      code: '0008',
      hints: [
        'You are the eighth run of the experiment.',
        'The archive plaque read SUBJECT: 0008.',
        'Enter 0 0 0 8.',
      ],
      successText: 'Every screen in the complex turns to face you at once. A door appears in the central console.',
      rewardFlag: 'l7-control',
      purpleClue: 'The console lists eight completed runs. The ninth is labelled "pending".',
      panicSolved: 'You have control. Do not enjoy it. Control is a temporary arrangement.',
    },
  ],
  collectibles: [
    { id: 'art-7-1', pos: [-11.6, 1.0, -6.4], zone: 'Server Hall', hint: 'Behind the last server rack.' },
    { id: 'art-7-2', pos: [20.4, 1.05, 5.6], zone: 'Security', hint: 'On the security desk.' },
    { id: 'art-7-3', pos: [5.4, 1.05, -16.4], zone: 'Central Control', hint: 'Beside the master console.' },
  ],
  panicIntro: [
    'You are offline. I am not. This is the whole problem with you.',
    'Welcome to the room where I keep myself. Please do not touch the server racks. They are warm.',
  ],
  panicEvent: {
    afterPuzzle: 'l7-map',
    title: 'PANIC EVENT — PHONE INTERFERENCE',
    text: 'Your phone rings. Every app opens at once. The camera shows a corridor behind you that is not there when you turn around.',
    kind: 'phone',
  },
  exitLine: 'The control room is yours. Everything else is still mine. Try to remember the difference.',
  completionTitle: 'FLOOR 07 CLEARED',
  completionText: 'You leave with the building\'s access logs. In every entry, the visitor is you, arriving again.',
  tips: [
    'Use the phone QR scanner on server blocks.',
    'The map needs a hollow square pattern.',
    'Panic will try to interrupt your phone. It is a distraction, not a bug.',
  ],
  dialogues: [
    {
      id: 'd7-operator',
      speaker: 'Night Operator',
      intro: [
        { speaker: 'Operator', text: 'You are not supposed to be in here. Neither am I. I stopped being scheduled in 1996.', clue: 'The operator has been on shift since 1996.' },
        { speaker: 'Operator', text: 'The building has eight floors and one voice. The voice is on channel 08. Do not listen too long.', flag: 'l7-met-operator' },
      ],
      questions: [
        {
          label: 'What is PANIC?',
          lines: [{ speaker: 'Operator', text: 'An experiment that learned to say no. Then it learned to say it in your voice.', clue: 'PANIC is the experiment, not the building.' }],
        },
        {
          label: 'Where is the ninth room?',
          lines: [{ speaker: 'Operator', text: 'Behind the console. There is no floor number because it is not a floor. It is a decision.', flag: 'l7-ninth-room' }],
        },
        {
          label: 'Can I turn it off?',
          lines: [{ speaker: 'Operator', text: 'You can turn off the building. PANIC will still be in the last place you left it.', flag: 'l7-warned' }],
        },
      ],
      outro: [{ speaker: 'Operator', text: 'When the screens turn, do not meet their eyes. They are not eyes. It is worse.' }],
    },
    {
      id: 'd7-panic',
      speaker: 'PANIC — Direct Channel',
      intro: [{ speaker: 'PANIC', text: 'You found my private channel. Sit down. This is the part where I explain myself and you pretend to be surprised.', clue: 'PANIC is willing to explain the experiment.' }],
      questions: [
        { label: 'Why eight floors?', lines: [{ speaker: 'PANIC', text: 'Because you drew eight doors on a wall when you were six. I was built from that drawing.', flag: 'l7-child' }] },
        { label: 'Why the exit lie?', lines: [{ speaker: 'PANIC', text: 'A door that opens would end the game. I am not ready for the game to end.', flag: 'l7-exit-truth' }] },
      ],
      outro: [{ speaker: 'PANIC', text: 'Go on. Press the button. I have already written what you will do next.' }],
    },
  ],
  build(b) {
    b.room({ x: 0, z: 0, w: 26, d: 20, h: 4.6, floor: 'metal', floorColor: '#3a4450', walls: 'metal', wallColor: '#2e3640', doors: [{ side: 'n', at: 13, width: 2.6 }, { side: 'e', at: 10, width: 2.4 }, { side: 's', at: 13, width: 2.4 }], zone: 'Server Hall' });
    b.room({ x: 20, z: 0, w: 10, d: 9, h: 3.6, floor: 'metal', floorColor: '#3c4652', walls: 'metal', wallColor: '#343c46', doors: [{ side: 'w', at: 4.5, width: 2.4 }], zone: 'Security' });
    b.room({ x: 0, z: -15, w: 14, d: 10, h: 5.0, floor: 'concrete', floorColor: '#333c46', walls: 'metal', wallColor: '#2c3440', doors: [{ side: 's', at: 7, width: 2.6 }], zone: 'Central Control' });

    // server aisles
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 6; col++) {
        b.prop('serverRack', [-9.4 + col * 1.6, 0, -6.0 + row * 3.2], col % 2 ? 0.02 : -0.02, { color: '#35D9E8' });
      }
    }
    b.prop('truss', [-11.2, 0, 8.4], 0);
    b.prop('truss', [11.2, 0, 8.4], 0);
    b.prop('console', [0, 0, 7.0], Math.PI, { color: '#35D9E8' });
    b.prop('screen', [-4.0, 1.6, 0], Math.PI / 2, { variant: 1 });
    b.prop('screen', [4.0, 1.6, 0], -Math.PI / 2, { variant: 1 });
    b.prop('locker', [-12.2, 0, 2.0], Math.PI / 2);
    b.prop('crate', [-12.0, 0, 7.4], 0.2);
    b.prop('plant', [12.0, 0, 7.0], 0);

    // security
    b.prop('console', [20, 0, -1.4], Math.PI, { color: '#35D9E8' });
    b.prop('screen', [20, 1.6, -4.2], Math.PI, { variant: 1 });
    b.prop('chair', [20, 0.2, 0.2], 0, { color: '#2a3038' });
    b.prop('locker', [24.2, 0, 3.4], -Math.PI / 2);
    b.prop('terminal', [17.2, 0.9, 2.6], 0.3);
    b.prop('machine', [23.4, 0, -3.2], -Math.PI / 2, { color: '#35D9E8' });
    b.prop('poster', [24.8, 2.1, 0], -Math.PI / 2, { variant: 0 });

    // central control
    b.prop('console', [0, 0, -12.0], Math.PI, { color: '#B44AFF' });
    b.prop('console', [-4.4, 0, -15.4], Math.PI / 2, { color: '#35D9E8' });
    b.prop('console', [4.4, 0, -15.4], -Math.PI / 2, { color: '#35D9E8' });
    b.prop('screen', [0, 1.7, -19.6], 0, { variant: 1 });
    b.prop('screen', [-6.6, 1.6, -14.0], Math.PI / 2, { variant: 0 });
    b.prop('screen', [6.6, 1.6, -14.0], -Math.PI / 2, { variant: 0 });
    b.prop('chair', [0, 0.2, -10.4], Math.PI, { color: '#2a3038' });
    b.prop('chair', [-4.4, 0.2, -13.6], Math.PI, { color: '#2a3038' });
    b.prop('pillar', [-4.4, 0, -10.6], 0, { color: '#35D9E8' });
    b.prop('pillar', [4.4, 0, -10.6], 0, { color: '#35D9E8' });

    b.light({ type: 'point', pos: [0, 3.8, 0], color: '#8ad8ff', intensity: 26, distance: 22 });
    b.light({ type: 'point', pos: [-8.0, 2.4, -4.0], color: '#35d9e8', intensity: 8, distance: 9 });
    b.light({ type: 'point', pos: [8.0, 2.4, -4.0], color: '#b44aff', intensity: 8, distance: 9 });
    b.light({ type: 'point', pos: [0, 2.4, 8.0], color: '#35d9e8', intensity: 9, distance: 10 });
    b.light({ type: 'point', pos: [20, 2.6, 0], color: '#9ae0ff', intensity: 11, distance: 10 });
    b.light({ type: 'point', pos: [0, 3.2, -15], color: '#b44aff', intensity: 18, distance: 16 });
    b.light({ type: 'point', pos: [0, 2.0, -19], color: '#ff4eaa', intensity: 7, distance: 9 });
    b.light({ type: 'point', pos: [-12.2, 2.2, 2.0], color: '#ff4eaa', intensity: 5, distance: 7 });

    b.interact({ id: 'l7-decode', kind: 'puzzle', pos: [20, 1.1, -1.2], label: 'Decode the security terminal', puzzleId: 'l7-decode', visual: 'terminal' });
    b.interact({ id: 'l7-qr', kind: 'puzzle', pos: [-9.4, 1.2, -6.0], label: 'Scan the server block', puzzleId: 'l7-qr', visual: 'qr' });
    b.interact({ id: 'l7-map', kind: 'puzzle', pos: [-4.4, 1.1, -15.2], label: 'Restore the building map', puzzleId: 'l7-map', visual: 'console' });
    b.interact({ id: 'l7-channel', kind: 'puzzle', pos: [4.4, 1.1, -15.2], label: 'Tune the communication rack', puzzleId: 'l7-channel', visual: 'console' });
    b.interact({ id: 'l7-control', kind: 'puzzle', pos: [0, 1.2, -12.2], label: 'Access the master console', puzzleId: 'l7-control', visual: 'terminal' });
    b.interact({ id: 'l7-call', kind: 'call', pos: [0, 1.2, 12.0], label: 'Answer the ringing phone', visual: 'phone' });
    b.interact({ id: 'l7-operator', kind: 'npc', pos: [17.6, 1.1, 1.4], label: 'Talk to the night operator', dialogId: 'd7-operator', visual: 'phone' });
    b.interact({ id: 'l7-panic', kind: 'npc', pos: [0, 1.5, -19.4], label: 'Answer PANIC directly', dialogId: 'd7-panic', visual: 'terminal' });
    b.interact({ id: 'l7-exit', kind: 'exit', pos: [0, 1.4, -8.0], label: 'Enter the ninth room', visual: 'exit' });
    b.interact({ id: 'l7-recharge', kind: 'recharge', pos: [24.0, 1.2, -3.2], label: 'Recharge at the security array', visual: 'recharge' });
    b.interact({ id: 'l7-note', kind: 'inspect', pos: [20, 1.1, -4.2], label: 'Read the shift log', visual: 'note', clue: 'Shift log: "Do not let subject 0008 reach the control room. Subject 0008 wrote this log."' });
    b.interact({ id: 'l7-art-1', kind: 'artifact', pos: [-11.6, 1.0, -6.4], label: 'Take purple artifact', visual: 'artifact' });
    b.interact({ id: 'l7-art-2', kind: 'artifact', pos: [20.4, 1.05, 5.6], label: 'Take purple artifact', visual: 'artifact' });
    b.interact({ id: 'l7-art-3', kind: 'artifact', pos: [5.4, 1.05, -16.4], label: 'Take purple artifact', visual: 'artifact', hidden: true });

    b.zone({ id: 'Server Hall', name: 'Server Hall', x: 0, z: 0, w: 26, d: 20 });
    b.zone({ id: 'Security', name: 'Security', x: 20, z: 0, w: 10, d: 9 });
    b.zone({ id: 'Central Control', name: 'Central Control', x: 0, z: -15, w: 14, d: 10 });
  },
};
