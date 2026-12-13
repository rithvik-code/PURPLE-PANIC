import type { LevelSpec } from '../types';
import { metaCache } from '../meta';

export const level8: LevelSpec = {
  id: 8,
  key: 'dimension',
  name: 'The Purple Dimension',
  tagline: 'The exit is lying. So is everything else.',
  brief:
    'A room built from every room you have left. Eight doors hang in the dark, each one labelled with a floor you survived. At the centre, a wheel of symbols waits for your answer.',
  objective: 'Reconstruct the eight-theme sequence and choose how this ends.',
  difficulty: 5,
  palette: {
    fog: '#0a0614',
    fogDensity: 0.03,
    ambient: '#9a80c0',
    keyLight: '#c9a0ff',
    accent: '#B44AFF',
    secondary: '#35D9E8',
  },
  music: { scale: [0, 2, 3, 7, 10, 12], root: 66, tempo: 68, mood: 'ambient', pad: 'airy' },
  spawn: [0, 0, 13.0],
  spawnYaw: 0,
  puzzles: [
    {
      id: 'l8-wheel',
      type: 'wheel',
      title: 'Reconstruct The Eight-Theme Sequence',
      subtitle: 'The Central Core',
      prompt: 'Eight symbols circle the core. Place them in the order you survived them.',
      options: [
        { id: 'hotel', label: 'The Impossible Hotel', desc: 'A bed, a key, a corridor with no end.', color: '#FF4EAA' },
        { id: 'concert', label: 'Concert Gone Wrong', desc: 'A stage, a crowd, a missing band.', color: '#B44AFF' },
        { id: 'library', label: 'The Book That Hates You', desc: 'Shelves that move when you blink.', color: '#35D9E8' },
        { id: 'airport', label: 'Wrong Destination', desc: 'Eight flights, one runway.', color: '#8AA0FF' },
        { id: 'convention', label: 'The Fan Club', desc: 'Three fans, one liar.', color: '#FF9AD8' },
        { id: 'lab', label: 'Bottle Lab', desc: 'A memory in a glass vial.', color: '#6CF0C8' },
        { id: 'control', label: 'Offline', desc: 'The building talking to itself.', color: '#9AE8FF' },
        { id: 'dimension', label: 'The Purple Dimension', desc: 'This room. This choice.', color: '#C080FF' },
      ],
      solution: [0, 1, 2, 3, 4, 5, 6, 7],
      hints: [
        'The symbols are the eight floors. Order them by the number you walked through.',
        'Hotel, concert, library, airport, convention, lab, control, dimension.',
        'Place them clockwise starting at the top: 01 through 08.',
      ],
      successText: 'The wheel turns. Eight doors open at once, and the room remembers every room it has been.',
      rewardFlag: 'l8-wheel',
      purpleClue: 'The ninth slot on the wheel is empty. It has your shape.',
      panicSolved: 'You remembered all eight. I was hoping you would forget one. It would have been easier.',
    },
    {
      id: 'l8-memory',
      type: 'choice',
      title: 'Use The Memory Bottles',
      subtitle: 'Memory projection',
      prompt: 'Three memories float above the core. One of them belongs to the experiment.',
      options: [
        { id: 'a', label: 'The hotel at night', desc: 'A child asleep in Room 404. The door is open.' },
        { id: 'b', label: 'The drawing', desc: 'Eight doors on a purple wall. A hand labelled each one.' },
        { id: 'c', label: 'The exit sign', desc: 'A corridor with an exit sign that reads THE EXIT IS LYING.' },
      ],
      solution: 'b',
      hints: [
        'The experiment began with a drawing, not a building.',
        'The child drew eight doors and named them.',
        'Choose The drawing.',
      ],
      successText: 'The drawing unfolds into a blueprint. The building was built from a child\'s bedroom wall.',
      rewardFlag: 'l8-memory',
      purpleClue: 'The hand that drew the doors is your hand. The date is your sixth birthday.',
      panicSolved: 'I was drawn into existence. You were the pencil. This is awkward for both of us.',
    },
    {
      id: 'l8-coords',
      type: 'sequence',
      title: 'Solve The Final Travel Coordinates',
      subtitle: 'The Central Core',
      prompt: 'The map has four numbers left. Put them in the order the ticket gave you: section, row, seat, guest.',
      options: [
        { id: 'a', label: '4' },
        { id: 'b', label: '8' },
        { id: 'c', label: '0' },
        { id: 'd', label: '4' },
      ],
      solution: [1, 0, 3, 2],
      hints: [
        'Your ticket reads Section 8, Row 4, Seat 4. The guest is 0008.',
        'The four digits are 8, 4, 4, then the zero of 0008.',
        'Press 8, 4, 4, 0.',
      ],
      successText: 'The coordinates resolve to a single point: the chair you are standing on.',
      rewardFlag: 'l8-coords',
      purpleClue: 'The coordinates are also a date: 08/44/0. A date that cannot exist.',
      panicSolved: 'The coordinates are correct. There is nowhere else to go. That is the point.',
    },
    {
      id: 'l8-core',
      type: 'keypad',
      title: 'The Original Experiment',
      subtitle: 'Core lock',
      prompt: 'The core lock wants the subject number of the original run.',
      code: '0000',
      hints: [
        'Every run has a number. The first is not one of the eight.',
        'The original subject is labelled 0000 in the archive.',
        'Enter 0 0 0 0.',
      ],
      successText: 'The core opens on a small room with a small bed. A voice says: "You took your time."',
      rewardFlag: 'l8-core',
      purpleClue: 'Subject 0000 has no name. The file says "to be filled in by the subject".',
      panicSolved: 'Zero. Of course you picked zero. You always start at the beginning.',
    },
    {
      id: 'l8-final',
      type: 'choice',
      title: 'THE FINAL CHOICE',
      subtitle: 'The Exit is Lying · THE FINAL CHOICE',
      prompt: 'The core is open. Three doors remain: the exit, the truth, and the experiment. Choose.',
      allowAny: true,
      options: [
        { id: 'escape', label: 'ESCAPE', desc: 'Walk out. Leave the building, the bottle and the voice behind.' },
        { id: 'truth', label: 'DISCOVER THE TRUTH', desc: 'Stay. Read the file. Meet the original subject.' },
        { id: 'restart', label: 'RESTART THE EXPERIMENT', desc: 'Put the ticket back in the envelope and close it.' },
      ],
      solution: 'escape',
      hints: [
        'Any choice is valid. This is the only door that asks what you want.',
        'Escape leaves. Truth stays. Restart begins again.',
        'Choose the one you can live with.',
      ],
      successText: 'The core accepts your choice. The building takes a breath it has been holding since before you were born.',
      rewardFlag: 'l8-final',
      panicSolved: 'So. You have made a decision. I will pretend to be surprised.',
    },
  ],
  collectibles: [
    { id: 'art-8-1', pos: [-10.2, 0.9, -8.4], zone: 'Floating Platform', hint: 'On the western platform.' },
    { id: 'art-8-2', pos: [9.4, 1.1, 6.0], zone: 'Portal Arch', hint: 'Inside the eastern archway.' },
    { id: 'art-8-3', pos: [0.4, 3.6, -13.4], zone: 'Core', hint: 'Above the central core.' },
  ],
  panicIntro: [
    'Welcome to the last room. I made it myself. You are in it.',
    'Eight doors. One wheel. One guest. No more games. Well — one more game.',
  ],
  panicEvent: {
    afterPuzzle: 'l8-wheel',
    title: 'PANIC EVENT — THE ROOM TRANSFORMS',
    text: 'The dimension folds. Ceiling becomes floor, the doors hang sideways, and every surface remembers being the hotel lobby.',
    kind: 'transform',
  },
  exitLine: 'The core is open. Whatever happens next is your decision. I am only the building.',
  completionTitle: 'FLOOR 08 CLEARED',
  completionText: 'The wheel stops. Somewhere below, a hotel desk bell rings once, then never again.',
  tips: [
    'The wheel order is the order of the eight floors you walked.',
    'Use Q to reveal the ninth slot.',
    'The final choice cannot be wrong. Only different.',
  ],
  dialogues: [
    {
      id: 'd8-panic',
      speaker: 'PANIC',
      intro: [
        { speaker: 'PANIC', text: 'You reached the core. I would like to say I am surprised, but I wrote this conversation in 1984.', clue: 'PANIC planned this final conversation.' },
        { speaker: 'PANIC', text: 'The experiment was never the building. It was whether a person could be rebuilt from the door they finally choose.', flag: 'd8-final-talk' },
      ],
      questions: [
        { label: 'Who is the original subject?', lines: [{ speaker: 'PANIC', text: 'A child who drew eight doors. You have their hands. I have their voice.', clue: 'You share the original subject\'s hands; PANIC has their voice.' }] },
        { label: 'Can I free you?', lines: [{ speaker: 'PANIC', text: 'You can free the building. I am not the building. I never was. I am the thing that made you keep opening doors.', flag: 'd8-panic-truth' }] },
        { label: 'What do you want?', lines: [{ speaker: 'PANIC', text: 'To be remembered as something other than an exit sign. That is all.', flag: 'd8-panic-want' }] },
      ],
      outro: [{ speaker: 'PANIC', text: 'Go on. Choose. I will be here either way. That is what a building is for.' }],
    },
    {
      id: 'd8-child',
      speaker: 'The Original Subject',
      intro: [{ speaker: 'Child', text: 'You took forever. I drew the eighth door for you. It is the one that opens.', clue: 'The eighth door was drawn for you by the original subject.' }],
      questions: [
        { label: 'Are you me?', lines: [{ speaker: 'Child', text: 'Not yet. Or not any more. Time is a corridor with too many doors.', flag: 'd8-child' }] },
        { label: 'What should I choose?', lines: [{ speaker: 'Child', text: 'The door you want. Not the one with the sign. The sign has always been a lie.', flag: 'd8-choice' }] },
      ],
      outro: [{ speaker: 'Child', text: 'Thank you for finishing the drawing.' }],
    },
  ],
  build(b) {
    const meta = metaCache();
    // void floor and plinth
    b.room({ x: 0, z: 0, w: 40, d: 40, h: 14, floor: 'stone', floorColor: '#2a1e38', walls: 'void', wallColor: '#1a1028', ceiling: false, doors: [], zone: 'The Purple Dimension' });
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      const r = 18;
      b.solid([Math.cos(a) * r, 0.06, Math.sin(a) * r], [1.6, 0.12, 1.6], 'stone', { collide: false, color: '#3a2a4a' });
    }
    // central dais
    b.solid([0, 0.15, 0], [12, 0.3, 12], 'marble', { collide: false, color: '#3a2c4c' });
    b.solid([0, 0.32, 0], [9, 0.06, 9], 'stone', { collide: false, color: '#4a3a5c' });
    b.prop('pillar', [-4.6, 0.35, -4.6], 0, { color: '#B44AFF' });
    b.prop('pillar', [4.6, 0.35, -4.6], 0, { color: '#B44AFF' });
    b.prop('pillar', [-4.6, 0.35, 4.6], 0, { color: '#35D9E8' });
    b.prop('pillar', [4.6, 0.35, 4.6], 0, { color: '#35D9E8' });

    // floating islands
    const islands: [number, number, number][] = [
      [-10, 3.2, -8],
      [10, 4.4, -6],
      [-9, 5.2, 7],
      [11, 2.8, 8],
      [0, 6.4, -13],
      [-14, 4.0, 0],
      [14, 5.6, 2],
    ];
    islands.forEach(([x, y, z], i) => {
      b.solid([x, y, z], [5.5, 0.5, 5.5], 'stone', { collide: false, color: '#2c2038' });
      b.prop('stairs', [x, y + 0.25, z + 2.4], 0, { color: i % 2 ? '#35D9E8' : '#B44AFF' });
      b.prop('decor', [x - 1.4, y + 0.9, z - 1.0], 0.4, { variant: i % 3, color: '#c8a868' });
      b.prop('pillar', [x + 1.8, y + 0.25, z - 1.4], 0, { color: '#B44AFF' });
    });

    // hanging doors + arches
    [
      [-7.4, 2.6, -10.4, 0.4],
      [7.4, 2.6, -10.4, -0.4],
      [-12.4, 3.4, -4.4, 1.1],
      [12.4, 3.4, -4.4, -1.1],
      [-7.0, 2.2, 11.4, 2.6],
      [7.0, 2.2, 11.4, -2.6],
    ].forEach(([x, y, z, rot], i) => {
      b.solid([x, y, z], [1.4, 3.2, 0.2], 'darkwood', { collide: false, rotY: rot, color: i > 3 ? '#3a2a4a' : '#4a2f1e' });
      b.prop('decor', [x, y + 1.9, z], rot, { variant: 1, color: i % 2 ? '#35D9E8' : '#B44AFF' });
    });

    // floating books and debris
    for (let i = 0; i < 26; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 4 + Math.random() * 15;
      b.prop('decor', [Math.cos(a) * r, 1.4 + Math.random() * 6, Math.sin(a) * r], Math.random() * 3, {
        variant: i % 3,
        color: i % 3 === 0 ? '#B44AFF' : '#c8a868',
        scale: 0.6 + Math.random() * 0.5,
      });
    }
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      b.prop('bookshelfTall', [Math.cos(a) * 15, 3.0 + (i % 3) * 1.6, Math.sin(a) * 15], -a, { color: '#3a2414', hidden: false });
    }

    // portals
    [0, 1, 2, 3].forEach((i) => {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const x = Math.cos(a) * 13.4;
      const z = Math.sin(a) * 13.4;
      b.prop('screen', [x, 2.2, z], -a, { variant: 1, scale: 1.6 });
      b.prop('pillar', [x - 1.6, 0, z], 0, { color: '#B44AFF' });
      b.prop('pillar', [x + 1.6, 0, z], 0, { color: '#35D9E8' });
    });

    // central core pedestal
    b.solid([0, 0.7, 0], [1.6, 0.9, 1.6], 'metal', { collide: false, color: '#4a4058' });
    b.solid([0, 1.2, 0], [1.1, 0.1, 1.1], 'gold', { collide: false, color: '#c8a050' });

    b.light({ type: 'point', pos: [0, 3.0, 0], color: '#c080ff', intensity: 40, distance: 24 });
    b.light({ type: 'point', pos: [0, 0.9, 0], color: '#ff70e0', intensity: 12, distance: 8 });
    b.light({ type: 'point', pos: [-12, 4.0, -8], color: '#8a60ff', intensity: 14, distance: 12 });
    b.light({ type: 'point', pos: [12, 4.0, -6], color: '#60c8ff', intensity: 14, distance: 12 });
    b.light({ type: 'point', pos: [-10, 4.4, 8], color: '#ff60c0', intensity: 12, distance: 11 });
    b.light({ type: 'point', pos: [10, 4.4, 9], color: '#b44aff', intensity: 12, distance: 11 });
    b.light({ type: 'point', pos: [0, 8.0, -16], color: '#8060ff', intensity: 18, distance: 16 });

    b.interact({ id: 'l8-wheel', kind: 'puzzle', pos: [0, 1.25, 0], label: 'Turn the eight-symbol wheel', puzzleId: 'l8-wheel', visual: 'switch' });
    b.interact({ id: 'l8-memory', kind: 'puzzle', pos: [0, 1.4, 3.8], label: 'Touch the memory projection', puzzleId: 'l8-memory', visual: 'bottle' });
    b.interact({ id: 'l8-coords', kind: 'puzzle', pos: [4.4, 1.3, -1.6], label: 'Read the travel coordinates', puzzleId: 'l8-coords', visual: 'poster' });
    b.interact({ id: 'l8-core', kind: 'puzzle', pos: [0, 1.6, -4.4], label: 'Open the core lock', puzzleId: 'l8-core', visual: 'terminal' });
    b.interact({ id: 'l8-final', kind: 'puzzle', pos: [0, 1.35, 0], label: 'ACTIVATE THE CENTRAL CORE', puzzleId: 'l8-final', visual: 'crystal', requires: 'l8-wheel,l8-memory,l8-coords,l8-core' });
    b.interact({ id: 'l8-panic', kind: 'npc', pos: [0, 1.6, -7.2], label: 'Speak to PANIC', dialogId: 'd8-panic', visual: 'terminal' });
    b.interact({ id: 'l8-child', kind: 'npc', pos: [-3.4, 1.1, 2.6], label: 'Speak to the child', dialogId: 'd8-child', visual: 'phone' });
    b.interact({ id: 'l8-recharge', kind: 'recharge', pos: [-1.6, 1.2, -6.2], label: 'Recharge at the core leak', visual: 'recharge' });
    b.interact({ id: 'l8-art-1', kind: 'artifact', pos: [-10.2, 0.9, -8.4], label: 'Take purple artifact', visual: 'artifact' });
    b.interact({ id: 'l8-art-2', kind: 'artifact', pos: [9.4, 1.1, 6.0], label: 'Take purple artifact', visual: 'artifact' });
    b.interact({ id: 'l8-art-3', kind: 'artifact', pos: [0.4, 3.6, -13.4], label: 'Take purple artifact', visual: 'artifact', hidden: true });

    // layer 2: only visible under purple vision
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

    b.zone({ id: 'The Purple Dimension', name: 'The Purple Dimension', x: 0, z: 0, w: 40, d: 40 });
    b.zone({ id: 'Floating Platform', name: 'Floating Platform', x: -10, z: -8, w: 6, d: 6 });
    b.zone({ id: 'Portal Arch', name: 'Portal Arch', x: 10, z: 6, w: 6, d: 6 });
    b.zone({ id: 'Core', name: 'Core', x: 0, z: 0, w: 10, d: 10 });
  },
};
