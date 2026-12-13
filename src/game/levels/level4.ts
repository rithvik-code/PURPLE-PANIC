import type { LevelSpec } from '../types';

export const level4: LevelSpec = {
  id: 4,
  key: 'airport',
  name: 'Wrong Destination',
  tagline: 'All flights depart from the same runway.',
  brief:
    'A terminal with no aircraft and no daylight. The departure board lists eight destinations, all of them this building. The luggage has been going around the belt for forty years.',
  objective: 'Find the false boarding pass and operate the departure system.',
  difficulty: 3,
  palette: {
    fog: '#121824',
    fogDensity: 0.021,
    ambient: '#8aa0b8',
    keyLight: '#cfe8ff',
    accent: '#35D9E8',
    secondary: '#B44AFF',
  },
  music: { scale: [0, 2, 5, 7, 9, 10], root: 100, tempo: 92, mood: 'ambient', pad: 'cold' },
  spawn: [0, 0, 18.0],
  spawnYaw: 0,
  puzzles: [
    {
      id: 'l4-tags',
      type: 'choice',
      title: 'Match The Luggage Tags',
      subtitle: 'Baggage claim',
      prompt: 'Three bags are circling the belt. Which tag matches the stub in your ticket?',
      options: [
        { id: 'a', label: 'PP-04', desc: 'Sticker reads "fragile: memories".' },
        { id: 'b', label: 'PP-08', desc: 'Printed twice, in two different fonts.' },
        { id: 'c', label: 'PP-84', desc: 'The barcode is a heartbeat.' },
      ],
      solution: 'b',
      hints: [
        'Your ticket is for Section 8. The complex numbers its guests 0008.',
        'The tag with PP-08 has the same double print as the ticket.',
        'Choose PP-08.',
      ],
      successText: 'The belt stops. A single suitcase opens itself. Inside: a boarding pass with no destination.',
      rewardItem: 'luggageTag',
      purpleClue: 'All three tags have the same tracking number. The number is your birthday.',
      panicSolved: 'Lost luggage, found again. That is the entire plot of this floor.',
    },
    {
      id: 'l4-coords',
      type: 'keypad',
      title: 'Decode Destination Coordinates',
      subtitle: 'Departure board',
      prompt: 'The board shows one destination that is not a city. Its coordinates are the gate code.',
      code: '0844',
      hints: [
        'The destination "PURPLE COMPLEX" appears on row 8, gate 4, seat 4.',
        'Use the row and gate: 08 and 44.',
        'Enter 0 8 4 4.',
      ],
      successText: 'The board accepts the coordinate. A gate at the far end of the terminal lights up.',
      rewardFlag: 'l4-coords',
      purpleClue: 'The coordinates point to this room, one minute from now.',
      panicSolved: 'You decoded my address. I would say "come in", but you already have.',
    },
    {
      id: 'l4-route',
      type: 'sequence',
      title: 'Reconstruct The Travel Route',
      subtitle: 'Security checkpoint',
      prompt: 'Four stamps on the boarding pass. Put the route in the order it was taken.',
      options: [
        { id: 'a', label: 'SECURITY' },
        { id: 'b', label: 'CHECK-IN' },
        { id: 'c', label: 'CONTROL TOWER' },
        { id: 'd', label: 'GATE 08' },
      ],
      solution: [1, 0, 3, 2],
      hints: [
        'Every route starts at check-in and ends where the aircraft is controlled.',
        'Check-in, security, gate, then the tower.',
        'Press CHECK-IN, SECURITY, GATE 08, CONTROL TOWER.',
      ],
      successText: 'The route light chain runs green to purple. The security gate opens without asking for your shoes.',
      rewardFlag: 'l4-route',
      purpleClue: 'The route is identical to the last four floors you walked.',
      panicSolved: 'You have a route. You do not have an aircraft. Details.',
    },
    {
      id: 'l4-pass',
      type: 'choice',
      title: 'Identify The False Boarding Pass',
      subtitle: 'Gate 08',
      prompt: 'Three passes. Two have flown. One has only ever been printed.',
      options: [
        { id: 'a', label: 'Pass 08-A', desc: 'Creased along the fold. Boarding stub torn off.' },
        { id: 'b', label: 'Pass 08-B', desc: 'Gate 8, seat 4A, destination blank, barcode heartbeat.' },
        { id: 'c', label: 'Pass 08-C', desc: 'Ink still wet. The date is today, every day.' },
      ],
      solution: 'b',
      hints: [
        'Real passes are damaged by use. Look for wear.',
        'The false pass has no destination and its barcode looks like a pulse.',
        'Take Pass 08-B — it is the one PANIC printed.',
      ],
      successText: 'The pass dissolves into purple paper. A slot opens in the departure system.',
      rewardItem: 'boardingPass',
      purpleClue: 'The blank destination fills in as you look at it: your home address.',
      panicSolved: 'You spotted the forgery. I made it myself. It was a very good forgery.',
    },
    {
      id: 'l4-depart',
      type: 'grid',
      title: 'Operate The Departure System',
      subtitle: 'Control tower',
      prompt: 'The runway lights are scrambled. Set every light in the shape of an arrow pointing out.',
      gridW: 5,
      gridH: 3,
      target: [false, false, true, false, false, true, true, true, true, true, false, false, true, false, false],
      hints: [
        'Draw an arrow from the centre column outward.',
        'Light the middle row fully, plus the centre of the top and bottom rows.',
        'Light row 2 completely; light only column 3 in rows 1 and 3.',
      ],
      successText: 'The runway lights form an arrow. It points at a wall. The wall opens anyway.',
      rewardItem: 'travelMap',
      purpleClue: 'Every runway is the same runway. Every arrow points inward.',
      panicSolved: 'You operated an airport. Please never operate a real one.',
    },
  ],
  collectibles: [
    { id: 'art-4-1', pos: [-13.4, 0.5, 6.2], zone: 'Terminal', hint: 'Inside the open suitcase near check-in.' },
    { id: 'art-4-2', pos: [10.2, 1.0, -18.0], zone: 'Gate 08', hint: 'On the gate desk.' },
    { id: 'art-4-3', pos: [-22.0, 1.1, 16.4], zone: 'Control Tower', hint: 'On the radar console.' },
  ],
  panicIntro: [
    'Good evening. Your flight has been delayed by approximately forever.',
    'Please have your boarding pass ready. You do not have one. That is the puzzle.',
  ],
  panicEvent: {
    afterPuzzle: 'l4-coords',
    title: 'PANIC EVENT — IMPOSSIBLE DESTINATIONS',
    text: 'Every departure board in the terminal changes at once. The destinations are all rooms you have already escaped. The times are all now.',
    kind: 'screens',
  },
  exitLine: 'The runway is clear. The aircraft is a corridor. Boarding is mandatory, and also a lie.',
  completionTitle: 'FLOOR 04 CLEARED',
  completionText: 'You leave with a travel map. Every route on it circles back to Room 404.',
  tips: [
    'Read the departure board. One destination is not a city.',
    'Interact with the suitcase on the bag belt.',
    'The control tower is through the security corridor.',
  ],
  dialogues: [
    {
      id: 'd4-agent',
      speaker: 'Gate Agent',
      intro: [
        { speaker: 'Agent', text: 'Boarding pass, please. No pass? Then you are either very early or very lost. Both are common here.', clue: 'The gate agent only accepts a pass with no destination.' },
        { speaker: 'Agent', text: 'The belt has been running since 1984. We have not lost a single bag. We have lost everything else.', flag: 'l4-met-agent' },
      ],
      questions: [
        {
          label: 'Where do the flights go?',
          lines: [{ speaker: 'Agent', text: 'Nowhere. All eight destinations are this building. The in-flight movie is your own life.', clue: 'All flights land in the Purple Complex.' }],
        },
        {
          label: 'Which tag is mine?',
          lines: [{ speaker: 'Agent', text: 'The one printed twice. PANIC prints everything twice. It likes to be sure.', clue: 'Luggage tag PP-08 is the correct tag.' }],
        },
        {
          label: 'How do I leave?',
          lines: [{ speaker: 'Agent', text: 'The tower. Set the runway lights to point out. Do not look at what it points at.', clue: 'Departure system: light an arrow pointing outward.' }],
        },
      ],
      outro: [{ speaker: 'Agent', text: 'Have a pleasant flight. There is no flight.' }],
    },
    {
      id: 'd4-traveller',
      speaker: 'Waiting Passenger',
      intro: [{ speaker: 'Passenger', text: 'My flight was meant to leave in 1984. I have been sitting here so long I have become furniture.', clue: 'Passengers have been waiting since 1984.' }],
      questions: [
        {
          label: 'Do you know the coordinates?',
          lines: [{ speaker: 'Passenger', text: 'Row 8, gate 4. Seat 4, if you are lucky. 0844. Write it down. Everyone forgets the zero.', clue: 'Destination code: 0844.' }],
        },
      ],
      outro: [{ speaker: 'Passenger', text: 'If they call my name, tell them I went to the bathroom in 1986.' }],
    },
  ],
  build(b) {
    b.room({ x: 0, z: 9, w: 32, d: 22, h: 7.5, floor: 'tile', floorColor: '#3a3f4c', walls: 'concrete', wallColor: '#2a2f3a', doors: [{ side: 'w', at: 16, width: 2.4 }, { side: 'n', at: 26, width: 2.6 }], zone: 'Terminal' });
    b.room({ x: 10, z: -7, w: 8, d: 10, h: 3.6, floor: 'tile', floorColor: '#343a46', walls: 'metal', wallColor: '#3a4048', doors: [{ side: 's', at: 4, width: 2.6 }, { side: 'n', at: 4, width: 2.6 }], zone: 'Security' });
    b.room({ x: 10, z: -17, w: 16, d: 10, h: 5.2, floor: 'concrete', floorColor: '#2e3440', walls: 'metal', wallColor: '#333a46', doors: [{ side: 's', at: 8, width: 2.6 }], zone: 'Gate 08' });
    b.room({ x: -22, z: 14, w: 9, d: 9, h: 4.6, floor: 'metal', floorColor: '#333a44', walls: 'metal', wallColor: '#3a424c', doors: [{ side: 'e', at: 4.5, width: 2.4 }], zone: 'Control Tower' });

    // check-in counters along north wall
    for (let i = 0; i < 5; i++) {
      b.prop('desk', [-12 + i * 4.6, 0, 2.4], 0, { color: '#2e3a48' });
      b.prop('screen', [-12 + i * 4.6, 1.7, 1.9], Math.PI, { variant: 0 });
      b.prop('terminal', [-12 + i * 4.6, 1.02, 2.6], 0.1);
      b.prop('chair', [-12 + i * 4.6, 0.2, 3.4], Math.PI, { color: '#22303c' });
    }
    b.solid([0, 2.8, 1.6], [30, 0.12, 0.4], 'metal', { color: '#3a424c' });
    b.prop('departureBoard', [-2, 0, 1.0], 0, { color: '#35D9E8' });
    b.prop('departureBoard', [7, 0, 1.0], 0, { color: '#35D9E8' });

    // baggage claim
    b.prop('luggageBelt', [-6.4, 0, 10.4], 0, { color: '#B44AFF' });
    b.prop('luggageBelt', [5.4, 0, 10.4], 0, { color: '#B44AFF' });
    b.prop('bench', [0, 0, 15.0], Math.PI);
    b.prop('bench', [-7.0, 0, 15.0], Math.PI);
    b.prop('bench', [7.0, 0, 15.0], Math.PI);
    b.prop('suitcase', [-13.4, 0, 6.2], 0.4);
    b.prop('suitcase', [-12.8, 0, 6.6], -0.2);
    b.prop('suitcase', [12.8, 0, 12.4], 0.2);
    b.prop('plant', [-15.2, 0, 18.0], 0);
    b.prop('plant', [15.2, 0, 18.0], 0);
    b.prop('plant', [0, 0, 19.2], 0);
    b.prop('gate', [10, 0, -16.0], 0, { color: '#35D9E8' });
    b.prop('gate', [5.2, 0, -16.0], 0, { color: '#35D9E8' });
    b.prop('bench', [14.2, 0, -13.4], -Math.PI / 2);
    b.prop('bench', [5.8, 0, -13.4], Math.PI / 2);
    b.prop('poster', [17.9, 2.2, -13.4], -Math.PI / 2, { variant: 0 });
    b.prop('screen', [14.6, 1.6, -21.6], 0, { variant: 1 });
    b.prop('truss', [-15.8, 0, 8.4], 0);

    // security
    b.prop('machine', [8.2, 0, -8.4], Math.PI / 2);
    b.prop('machine', [11.8, 0, -8.4], -Math.PI / 2);
    b.solid([10, 1.2, -4.4], [5.4, 2.4, 0.3], 'metal', { color: '#2a3038' });
    b.solid([10, 1.6, -4.4], [1.4, 0.8, 0.34], 'screen', { color: '#35D9E8' });
    b.prop('locker', [6.4, 0, -10.8], 0);
    b.prop('locker', [7.0, 0, -10.8], 0);

    // control tower
    b.prop('console', [-22, 0, 17.4], 0, { color: '#35D9E8' });
    b.prop('screen', [-22, 1.4, 13.0], Math.PI, { variant: 1 });
    b.prop('screen', [-25.4, 1.2, 15.0], Math.PI / 2, { variant: 0 });
    b.prop('chair', [-22, 0.2, 15.4], 0, { color: '#2a3038' });
    b.prop('terminal', [-19.0, 0.9, 16.6], 0.4);
    b.prop('lamp', [-22, 1.05, 17.6], 0, { color: '#b0f0ff', scale: 0.8 });
    b.prop('clock', [-17.6, 0, 14.0], -Math.PI / 2);

    b.light({ type: 'point', pos: [0, 6.0, 9], color: '#cfe0ff', intensity: 40, distance: 26 });
    b.light({ type: 'point', pos: [0, 3.0, 2.0], color: '#7ae8ff', intensity: 12, distance: 14 });
    b.light({ type: 'point', pos: [10, 3.0, -7], color: '#9ac8ff', intensity: 10, distance: 10 });
    b.light({ type: 'point', pos: [10, 4.0, -17], color: '#b44aff', intensity: 18, distance: 14 });
    b.light({ type: 'point', pos: [-22, 3.6, 14], color: '#8ad8ff', intensity: 12, distance: 11 });
    b.light({ type: 'point', pos: [-6.4, 2.4, 10.4], color: '#b44aff', intensity: 5, distance: 6 });
    b.light({ type: 'point', pos: [5.4, 2.4, 10.4], color: '#b44aff', intensity: 5, distance: 6 });

    b.interact({ id: 'l4-belt', kind: 'puzzle', pos: [-6.4, 1.0, 10.4], label: 'Inspect the luggage tags', puzzleId: 'l4-tags', visual: 'pass' });
    b.interact({ id: 'l4-board', kind: 'puzzle', pos: [-2, 1.4, 1.2], label: 'Read the departure board', puzzleId: 'l4-coords', visual: 'terminal' });
    b.interact({ id: 'l4-security', kind: 'puzzle', pos: [10, 1.8, -4.2], label: 'Insert the route stamps', puzzleId: 'l4-route', visual: 'note' });
    b.interact({ id: 'l4-agent', kind: 'npc', pos: [10.6, 1.1, -15.4], label: 'Talk to the gate agent', dialogId: 'd4-agent', visual: 'terminal' });
    b.interact({ id: 'l4-pass', kind: 'puzzle', pos: [5.2, 1.2, -15.6], label: 'Check the boarding passes', puzzleId: 'l4-pass', visual: 'pass' });
    b.interact({ id: 'l4-tower', kind: 'puzzle', pos: [-22, 1.2, 17.2], label: 'Operate the departure system', puzzleId: 'l4-depart', visual: 'console' });
    b.interact({ id: 'l4-exit', kind: 'exit', pos: [10, 1.4, -21.4], label: 'Walk into the departure corridor', visual: 'exit' });
    b.interact({ id: 'l4-traveller', kind: 'npc', pos: [-3.2, 1.1, 14.6], label: 'Talk to the waiting passenger', dialogId: 'd4-traveller', visual: 'phone' });
    b.interact({ id: 'l4-recharge', kind: 'recharge', pos: [-25.4, 1.2, 15.0], label: 'Recharge at the radar array', visual: 'recharge' });
    b.interact({ id: 'l4-art-1', kind: 'artifact', pos: [-13.4, 0.5, 6.2], label: 'Take purple artifact', visual: 'artifact' });
    b.interact({ id: 'l4-art-2', kind: 'artifact', pos: [10.2, 1.0, -18.0], label: 'Take purple artifact', visual: 'artifact' });
    b.interact({ id: 'l4-art-3', kind: 'artifact', pos: [-22.0, 1.1, 16.4], label: 'Take purple artifact', visual: 'artifact', hidden: true });
    b.interact({ id: 'l4-note', kind: 'inspect', pos: [-15.0, 1.3, 2.2], label: 'Read the check-in sign', visual: 'note', clue: '"ALL DESTINATIONS ARE THE SAME DESTINATION. HAVE A PLEASANT STAY FOREVER."' });

    b.zone({ id: 'Terminal', name: 'Terminal', x: 0, z: 9, w: 32, d: 22 });
    b.zone({ id: 'Security', name: 'Security', x: 10, z: -7, w: 8, d: 10 });
    b.zone({ id: 'Gate 08', name: 'Gate 08', x: 10, z: -17, w: 16, d: 10 });
    b.zone({ id: 'Control Tower', name: 'Control Tower', x: -22, z: 14, w: 9, d: 9 });
    b.interact({ id: 'l4-fake-gate', kind: 'exit', pos: [0, 1.3, -14.0], label: 'Board the empty gate', visual: 'exit', fake: true, clue: 'Gate 8 has no flight number. The screen above it flickers when you look away.' });
  },
};
