import type { LevelSpec } from '../types';
import { metaCache } from '../meta';

export const level1: LevelSpec = {
  id: 1,
  key: 'hotel',
  name: 'The Impossible Hotel',
  tagline: 'Check-in was never an option.',
  brief:
    'A luxury hotel at 3:14 in the morning. The receptionist is missing. The keys are warm. The exit sign is very confident for something that leads nowhere.',
  objective: 'Unlock Room 404 and take the elevator override.',
  difficulty: 1,
  palette: {
    fog: '#1a1024',
    fogDensity: 0.024,
    ambient: '#8a7aa8',
    keyLight: '#ffd9a8',
    accent: '#6C2BCE',
    secondary: '#FF4EAA',
  },
  music: { scale: [0, 2, 3, 7, 8, 10], root: 108, tempo: 74, mood: 'lounge', pad: 'warm' },
  spawn: [0, 0, 4.6],
  spawnYaw: 0,
  puzzles: [
    {
      id: 'l1-guest',
      type: 'choice',
      title: 'The Guest Register',
      subtitle: 'Reception · Lobby',
      prompt: 'Room 404 was occupied eight times on the same night. Which guest signed the register last?',
      options: [
        { id: 'a', label: 'M. Vance', desc: 'Signed at 02:08. Wrote "still here" after the date.' },
        { id: 'b', label: 'The Eighth Guest', desc: 'No name. Eight identical signatures. Same pen.' },
        { id: 'c', label: 'R. Oxy', desc: 'Signed at 03:14. Occupation: stage manager.' },
      ],
      solution: 'b',
      hints: [
        'The torn register page is on the reception desk. Pick it up and read it.',
        'Eight entries for Room 404, all on one night, all in the same handwriting.',
        'The last entry has no name — the register calls them "the eighth guest".',
      ],
      successText: 'The register accepts your answer and, somewhere upstairs, a door unlocks its second lock.',
      rewardFlag: 'l1-guest',
      purpleClue: 'Under the register: "Room 404 does not exist on the fourth floor. It exists on the eighth."',
      panicSolved: 'Room 404. Of course you would find that one. It is the only room that finds you back.',
    },
    {
      id: 'l1-poster',
      type: 'choice',
      title: 'The Correct Poster',
      subtitle: 'Lobby wall · East',
      prompt: 'Your ticket reads Section 8, Row 4, Seat 4. Which poster matches the ticket?',
      options: [
        { id: 'a', label: 'NO EXIT NIGHT — The Complex Tour', desc: 'A generic tour poster. Seating is unnumbered.' },
        { id: 'b', label: 'PURPLE PANIC — Live, Sold Out', desc: 'Section 8 is printed as "DO NOT SELL".' },
        { id: 'c', label: 'PURPLE PANIC — Live 1984', desc: 'Section 8, Row 4, Seat 4 is circled in purple ink.' },
      ],
      solution: 'c',
      hints: [
        'There are three posters in the lobby. Look closely at the seating chart on each.',
        'The ticket is from 1984. The poster from 1984 is the only one with a seating chart at all.',
        'The circled seat on the 1984 poster matches your ticket: 8, 4, 4.',
      ],
      successText: 'The circle on the poster begins to glow. 8 — 4 — 4. You will need those numbers later.',
      rewardFlag: 'l1-poster',
      purpleClue: 'Invisible ink on the poster: "CODE 8444 — keypad, Room 404".',
      panicSolved: 'You read a poster. Groundbreaking. Do not let it go to your head.',
    },
    {
      id: 'l1-lock',
      type: 'keypad',
      title: 'Room 404 Keypad',
      subtitle: 'Fourth floor corridor',
      prompt: 'A brass keypad with four worn digits. The display reads: AWAITING GUEST.',
      code: '8444',
      hints: [
        'The ticket gives you three numbers. The correct poster tells you what they mean.',
        'Section 8, Row 4, Seat 4. Put them together without spaces.',
        'Enter 8 4 4 4 on the keypad.',
      ],
      successText: 'Four clicks. The lock yields. Room 404 opens onto a corridor that was not there before.',
      purpleClue: 'The keypad remembers eight different codes. Seven are yours.',
      panicSolved: 'You broke into your own room. I am choosing not to comment on the symbolism.',
    },
    {
      id: 'l1-grid',
      type: 'grid',
      title: 'Elevator Floor Panel',
      subtitle: 'Elevator · Lobby',
      prompt: 'The floor indicator is scrambled. Light the four floors shown in the Room 404 mirror.',
      gridW: 3,
      gridH: 3,
      target: [true, false, true, false, true, false, true, false, true],
      hints: [
        'The mirror in Room 404 reflects the elevator panel. Four lights are on.',
        'The lit floors form a diagonal from the top-right to the bottom-left — like an elevator falling.',
        'Light the corners and the centre of the 3×3 panel: four diagonals.',
      ],
      successText: 'The panel stops flickering. The elevator hums a note it learned in 1984.',
      rewardFlag: 'l1-panel',
      purpleClue: 'The unlit floors spell 404 in Braille.',
      panicSolved: 'You fixed an elevator with a mirror. Fine. I will update your file.',
    },
    {
      id: 'l1-calibrate',
      type: 'sliders',
      title: 'Counterweight Calibration',
      subtitle: 'Maintenance passage',
      prompt: 'Three dials, three numbers. Set them to the values scratched into the maintenance wall.',
      channels: [
        { label: 'Tension', color: '#B44AFF', unit: '' },
        { label: 'Offset', color: '#35D9E8', unit: '' },
        { label: 'Override', color: '#FF4EAA', unit: '' },
      ],
      targetValues: [40, 40, 84],
      hints: [
        'The maintenance wall has three scratches: 40, 40, 84.',
        'Use the purple ability (Q) in the maintenance room to read the invisible chalk marks.',
        'Set Tension to 40, Offset to 40 and Override to 84.',
      ],
      successText: 'The counterweight settles. The elevator doors open on a darkness with a purple edge.',
      rewardItem: 'accessCard',
      purpleClue: 'The chalk reads 40 / 40 / 84 in your own handwriting.',
      panicSolved: 'You calibrated my elevator. It will never forgive you.',
    },
  ],
  collectibles: [
    { id: 'art-1-1', pos: [-7.2, 0.9, -4.6], zone: 'Lobby', hint: 'Behind the reception, on the radiator.' },
    { id: 'art-1-2', pos: [-12.4, 0.9, 3.6], zone: 'Maintenance', hint: 'On a shelf in the maintenance room.' },
    { id: 'art-1-3', pos: [3.6, 0.95, -18.2], zone: 'Room 404', hint: 'Under the bed in Room 404.' },
  ],
  panicIntro: [
    'Welcome, guest. Your chances of survival are statistically disappointing.',
    'Room 404 is waiting. It has been waiting since 1984. Try to be polite.',
  ],
  panicEvent: {
    afterPuzzle: 'l1-lock',
    title: 'PANIC EVENT — THE SAME LOBBY',
    text: 'The elevator opens onto the reception you just left. The desk is on the wrong side. All the posters now show your face.',
    kind: 'elevator',
  },
  exitLine: 'The elevator is ready. It is also lying. But it is ready.',
  completionTitle: 'FLOOR 01 CLEARED',
  completionText: 'You leave the hotel with a staff card that has your photograph on it. You have never been photographed.',
  tips: [
    'Press E to interact. Press Q for purple vision — it finds what lighting hides.',
    'The objective panel is top-left. The journal (J) stores every clue you read.',
    'Some objects only make sense together. Read the poster, then the ticket.',
  ],
  dialogues: [
    {
      id: 'd1-reception',
      speaker: 'Receptionist (not present)',
      intro: [
        { speaker: 'Receptionist', text: 'Sir? SIR. You are standing at the desk of a hotel that closed forty years ago.', clue: 'The hotel closed in 1984 after "the eighth guest" incident.' },
        { speaker: 'Receptionist', text: 'Room 404 is on the fourth floor. It is also not on the fourth floor. Both are true.', clue: 'Room 404 contradicts the building.' },
      ],
      questions: [
        {
          label: 'Where is the key?',
          lines: [{ speaker: 'Receptionist', text: 'On the counter. Please do not ring the bell. The bell is for emergencies. You are not an emergency yet.', flag: 'l1-asked-key' }],
        },
        {
          label: 'Who is PANIC?',
          lines: [{ speaker: 'Receptionist', text: 'The building. Or the voice in the building. Or the thing the building is inside. It is complicated.', clue: 'PANIC claims to be the building itself.' }],
        },
      ],
      outro: [{ speaker: 'Receptionist', text: 'Be careful with the elevator. It has opinions.' }],
    },
    {
      id: 'd1-404',
      speaker: 'Guest',
      intro: [
        { speaker: 'Guest', text: 'Finally. Someone new. I checked in forty years ago. My bill is still open.', clue: 'A guest has been trapped since 1984.' },
      ],
      questions: [
        {
          label: 'How do I get out?',
          lines: [{ speaker: 'Guest', text: 'The elevator needs calibrating. Read the maintenance wall with your eye, not your eyes. There is a difference.', clue: 'Purple vision reveals the counterweight values: 40 / 40 / 84.' }],
        },
      ],
      outro: [{ speaker: 'Guest', text: 'If you find the eighth guest, tell them I kept the room tidy.' }],
    },
  ],
  build(b) {
    const playerName = metaCache().name || 'GUEST';
    const hour = new Date().getHours();
    const sky = hour >= 6 && hour < 18 ? '#ffcf9a' : hour >= 18 && hour < 21 ? '#ff7ab0' : '#3a4a9a';
    const season = ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'][new Date().getMonth()];
    // ---------- materials / shell ----------
    b.room({ x: 0, z: 0, w: 16, d: 12, h: 4.2, floor: 'marble', floorColor: '#4a3f56', walls: 'darkwood', wallColor: '#4a2f1e', doors: [{ side: 'n', at: 8, width: 2.6 }, { side: 'e', at: 7, width: 2.2 }, { side: 'w', at: 3, width: 2.0 }], zone: 'Lobby' });
    b.room({ x: 0, z: -10, w: 4, d: 8, h: 3.4, floor: 'carpet', floorColor: '#55283c', walls: 'darkwood', wallColor: '#3a2416', doors: [{ side: 's', at: 2, width: 2.6 }, { side: 'n', at: 2, width: 2.6 }], zone: 'Corridor 4' });
    b.room({ x: 0, z: -18, w: 9, d: 8, h: 3.6, floor: 'carpet', floorColor: '#5a2438', walls: 'darkwood', wallColor: '#3f2718', doors: [{ side: 's', at: 4.5, width: 2.6 }], zone: 'Room 404' });
    b.room({ x: 10, z: 1, w: 4, d: 4, h: 3.2, floor: 'metal', floorColor: '#4a4452', walls: 'metal', wallColor: '#4a4452', doors: [{ side: 'w', at: 2, width: 2.2 }], zone: 'Elevator' });
    b.room({ x: -11, z: 2, w: 6, d: 6, h: 3.0, floor: 'concrete', walls: 'concrete', wallColor: '#3a3240', doors: [{ side: 'e', at: 3, width: 2.0 }], zone: 'Maintenance' });

    // corridor side doors (decorative, closed)
    [-8.2, -11.8].forEach((z, i) => {
      b.solid([-1.92, 1.15, z], [0.1, 2.3, 1.0], 'darkwood', { color: '#3a2216' });
      b.prop('decor', [-1.8, 1.1, z], Math.PI / 2, { variant: i, color: '#c8a868' });
      b.solid([1.92, 1.15, z], [0.1, 2.3, 1.0], 'darkwood', { color: '#3a2216' });
    });

    // ---------- lobby furniture ----------
    b.prop('rug', [0, 0.02, 1.2], 0, { color: '#5a2030' });
    b.prop('chandelier', [0, 3.1, 0.4], 0, { color: '#e2c0ff', scale: 1.1 });
    b.prop('chandelier', [-5.6, 3.2, -2.4], 0, { color: '#d8b0ff', scale: 0.62 });
    b.prop('chandelier', [5.6, 3.2, -2.4], 0, { color: '#d8b0ff', scale: 0.62 });
    b.prop('reception', [-4.2, 0, -2.2], 0, { color: '#d0b090' });
    b.prop('plant', [6.6, 0, -4.8], 0);
    b.prop('plant', [-7.1, 0, 4.6], 0);
    b.prop('plant', [7.1, 0, 4.8], 0);
    b.prop('sofa', [4.6, 0, 3.2], 0.35, { color: '#4a1f30' });
    b.prop('armchair', [6.9, 0, 0.4], -1.2, { color: '#592a3a' });
    b.prop('armchair', [-7.2, 0, -3.4], 1.4, { color: '#592a3a' });
    b.prop('table', [-6.3, 0, 1.4], 0.2, { color: '#4a2e1c' });
    b.prop('suitcase', [6.4, 0, 2.2], 0.4);
    b.prop('suitcase', [6.4, 0.62, 2.1], -0.2);
    b.prop('suitcase', [7.0, 0, 3.4], 0.1);
    b.prop('desk', [-6.6, 0, -4.6], 0.1, { color: '#4a2e1c' });
    b.prop('lamp', [-7.3, 0.84, -4.6], 0);
    b.prop('clock', [-7.85, 0, 0.6], Math.PI / 2);
    b.prop('poster', [-7.85, 2.2, -1.4], Math.PI / 2, { variant: 0 });
    b.prop('poster', [7.85, 2.2, -3.2], -Math.PI / 2, { variant: 1 });
    b.prop('poster', [7.85, 2.2, 2.2], -Math.PI / 2, { variant: 0 });
    b.prop('screen', [3.0, 0.9, -5.85], 0, { variant: 1 });
    b.prop('decor', [-2.2, 1.2, -5.8], 0, { variant: 1 });
    b.prop('bench', [-4.8, 0, 2.4], 0.15);
    b.prop('terminal', [-2.6, 0, -3.6], 0.2);
    b.prop('fireplace', [6.9, 0, -4.9], 0);
    b.prop('mirror', [7.85, 1.3, 4.0], -Math.PI / 2);
    b.prop('decor', [3.6, 1.15, -5.8], 0, { variant: 2 });
    b.prop('crate', [-9.0, 0, -4.4], 0.2);

    // corridor detail
    b.prop('rug', [0, 0.02, -10], 0, { color: '#4a1c2e' });
    [-7.0, -9.2, -11.4, -13.2].forEach((z) => {
      b.prop('lamp', [-1.6, 1.9, z], 0, { color: '#ffd9a8', scale: 0.8 });
      b.prop('lamp', [1.6, 1.9, z], 0, { color: '#ffd9a8', scale: 0.8 });
    });
    b.prop('table', [1.5, 0, -12.4], 0.4, { color: '#4a2e1c' });
    b.prop('plant', [-1.5, 0, -13.2], 0);

    // room 404
    b.prop('bed', [-2.4, 0, -19.0], Math.PI / 2, { color: '#5a2438' });
    b.prop('armchair', [2.8, 0, -16.4], -2.1, { color: '#5a2a3a' });
    b.prop('table', [2.6, 0, -19.6], 0.1, { color: '#4a2e1c' });
    b.prop('lamp', [2.6, 0.84, -19.6], 0, { color: '#e0b0ff' });
    b.prop('mirror', [-4.35, 1.4, -18], Math.PI / 2);
    b.prop('poster', [-4.35, 2.1, -20.2], Math.PI / 2, { variant: 1 });
    b.prop('clock', [4.35, 0, -16.2], -Math.PI / 2);
    b.prop('suitcase', [1.8, 0, -15.4], 0.3);
    b.prop('rug', [0, 0.02, -18.5], 0, { color: '#4a1c2e' });
    b.prop('decor', [4.2, 1.2, -19.4], -Math.PI / 2, { variant: 1 });

    // maintenance
    b.prop('shelf', [-13.2, 0, 3.8], Math.PI / 2, { color: '#3b2a1c' });
    b.prop('locker', [-9.2, 0, 4.2], 0);
    b.prop('locker', [-9.8, 0, 4.2], 0);
    b.prop('crate', [-12.8, 0, 0.2], 0.3);
    b.prop('machine', [-10.4, 0, 0.2], 0.2);
    b.prop('terminal', [-12.2, 0.4, 0.2], Math.PI / 2);
    b.prop('table', [-11.2, 0, 4.0], 0, { color: '#3a2a1c' });

    // elevator
    b.prop('mirror', [10, 1.4, 2.9], Math.PI);
    b.prop('decor', [10, 1.3, -0.85], 0, { variant: 2 });
    b.solid([10, 1.6, 3.02], [1.4, 1.1, 0.05], 'metal', { color: '#2a2630' });
    b.solid([10, 1.6, 3.06], [1.2, 0.9, 0.03], 'screen', { color: '#35D9E8' });

    // wall panelling, ceiling beams and a proper carpet
    for (let x = -7.2; x <= 7.2; x += 1.2) {
      b.solid([x, 1.15, -5.87], [0.07, 1.5, 0.05], 'darkwood', { color: '#5a3a22', collide: false });
      b.solid([x, 1.15, 5.87], [0.07, 1.5, 0.05], 'darkwood', { color: '#5a3a22', collide: false });
    }
    for (let z = -5.2; z <= 5.2; z += 1.2) {
      b.solid([-7.87, 1.15, z], [0.05, 1.5, 0.07], 'darkwood', { color: '#5a3a22', collide: false });
      b.solid([7.87, 1.15, z], [0.05, 1.5, 0.07], 'darkwood', { color: '#5a3a22', collide: false });
    }
    b.solid([0, 1.92, -5.86], [15.6, 0.1, 0.07], 'darkwood', { color: '#6a4528', collide: false });
    b.solid([0, 1.92, 5.86], [15.6, 0.1, 0.07], 'darkwood', { color: '#6a4528', collide: false });
    b.solid([-7.86, 1.92, 0], [0.07, 0.1, 11.6], 'darkwood', { color: '#6a4528', collide: false });
    b.solid([7.86, 1.92, 0], [0.07, 0.1, 11.6], 'darkwood', { color: '#6a4528', collide: false });
    for (let x = -6; x <= 6; x += 4) {
      b.solid([x, 4.08, 0], [0.3, 0.24, 11.6], 'darkwood', { color: '#3a2414', collide: false });
    }
    b.prop('rug', [0, 0.02, 1.0], 0, { color: '#3a1420' });
    b.prop('rug', [0, 0.035, 1.0], 0, { color: '#4a1a28' });
    b.prop('exitSign', [8.02, 2.72, 1.0], -Math.PI / 2, { color: '#B44AFF' });
    b.prop('exitSign', [0, 2.72, -5.86], 0, { color: '#B44AFF' });
    b.prop('armchair', [6.2, 0, -3.2], -1.9, { color: '#5a2a3a' });
    b.prop('roundTable', [5.0, 0, -3.6], 0, { color: '#4a2e1c' });
    b.prop('lamp', [5.0, 0.84, -3.6], 0, { color: '#ffd9a8', scale: 0.75 });
    b.prop('plant', [7.2, 0, -0.6], 0);
    b.prop('plant', [-7.2, 0, 0.6], 0);

    // wall sconces and trim detail
    [-5.4, -1.4, 2.6].forEach((z) => {
      b.prop('sconce', [-7.86, 1.95, z], Math.PI / 2, { color: '#ffd9a8' });
      b.prop('sconce', [7.86, 1.95, z], -Math.PI / 2, { color: '#ffd9a8' });
    });
    [-4.6, 0, 4.6].forEach((x) => {
      b.prop('sconce', [x, 1.95, -5.86], 0, { color: '#ffd9a8' });
    });
    b.prop('elevatorDoor', [10, 0, 3.02], Math.PI, { color: '#B44AFF' });
    b.prop('elevatorDoor', [8.02, 0, 1], -Math.PI / 2, { color: '#B44AFF' });
    // reception key cubbies
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 6; c++) {
        b.solid([-5.9 + c * 0.34, 1.55 + r * 0.34, -3.4], [0.3, 0.3, 0.22], 'darkwood', { color: '#3a2414', collide: false });
        b.solid([-5.9 + c * 0.34, 1.55 + r * 0.34, -3.28], [0.22, 0.22, 0.02], 'darkwood', { color: '#1a0f08', collide: false });
      }
    }
    b.solid([-5.9, 1.55, -3.5], [2.2, 1.2, 0.1], 'darkwood', { color: '#4a2e1c', collide: false });
    // luggage cart
    b.solid([5.4, 0.9, 1.0], [1.2, 0.06, 0.6], 'gold', { color: '#8a6a38', collide: false });
    b.solid([4.85, 0.9, 1.0], [0.05, 1.8, 0.05], 'gold', { color: '#8a6a38', collide: false });
    b.solid([5.95, 0.9, 1.0], [0.05, 1.8, 0.05], 'gold', { color: '#8a6a38', collide: false });
    b.solid([5.4, 1.8, 1.0], [1.2, 0.05, 0.05], 'gold', { color: '#8a6a38', collide: false });
    b.prop('suitcase', [5.4, 0.95, 1.0], 0.1);
    b.prop('armchair', [-6.6, 0, 3.6], 2.4, { color: '#5a2a3a' });
    b.prop('roundTable', [-5.2, 0, 3.8], 0, { color: '#4a2e1c' });
    b.prop('lamp', [-5.2, 0.84, 3.8], 0, { color: '#ffd9a8', scale: 0.8 });
    b.prop('plant', [-7.0, 0, -0.4], 0);
    b.prop('clock', [7.86, 0, 5.2], -Math.PI / 2);

    // ---------- lighting ----------
    b.light({ type: 'point', pos: [0, 3.4, 0.4], color: '#ffcf9a', intensity: 28, distance: 13 });
    b.light({ type: 'point', pos: [-5.6, 3.0, -2.6], color: '#ffd9b0', intensity: 12, distance: 7 });
    b.light({ type: 'point', pos: [5.6, 3.0, -2.4], color: '#e0b8ff', intensity: 12, distance: 7 });
    b.light({ type: 'point', pos: [-6.6, 1.4, -4.6], color: '#ffcf90', intensity: 6, distance: 4 });
    b.light({ type: 'point', pos: [0, 2.8, -10], color: '#ffd0a0', intensity: 8, distance: 12 });
    b.light({ type: 'point', pos: [0, 2.7, -18], color: '#c08cff', intensity: 9, distance: 9 });
    b.light({ type: 'point', pos: [-11, 2.5, 2], color: '#9ab8d0', intensity: 5, distance: 7 });
    b.light({ type: 'point', pos: [10, 2.6, 1], color: '#b04aff', intensity: 7, distance: 5 });
    b.light({ type: 'point', pos: [0, 2.2, 3.2], color: '#ff4eaa', intensity: 4, distance: 6 });

    // ---------- interactables ----------
    b.interact({ id: 'l1-register', kind: 'pickup', pos: [-4.9, 1.2, -2.1], label: 'Take the torn register page', itemId: 'guestbookPage', visual: 'note', clue: 'Guest register: eight entries for Room 404, all on the same night, all in the same hand.' });
    b.interact({ id: 'l1-key', kind: 'pickup', pos: [-3.2, 1.2, -2.0], label: 'Take the reception key', itemId: 'key', visual: 'key', clue: 'A brass key with a fob reading 404.' });
    b.interact({ id: 'l1-bell', kind: 'inspect', pos: [-4.2, 1.22, -1.7], label: 'Ring the reception bell', visual: 'switch', clue: 'The bell is for emergencies. It has been rung 4,044 times.' });
    b.interact({ id: 'l1-desk-talk', kind: 'npc', pos: [-2.7, 1.2, -2.6], label: 'Speak to the receptionist', dialogId: 'd1-reception', visual: 'terminal' });
    b.interact({ id: 'l1-poster', kind: 'puzzle', pos: [7.8, 2.0, -3.1], label: 'Examine the 1984 poster', puzzleId: 'l1-poster', visual: 'poster' });
    b.interact({ id: 'l1-poster2', kind: 'inspect', pos: [7.8, 2.0, 2.1], label: 'Examine the tour poster', visual: 'poster', clue: 'NO EXIT NIGHT. The seating chart is blank. Someone has written "decorative" under the stage door.' });
    b.interact({ id: 'l1-register-look', kind: 'puzzle', pos: [-6.6, 1.15, -4.6], label: 'Read the guest register', puzzleId: 'l1-guest', visual: 'note' });
    b.interact({ id: 'l1-safe', kind: 'puzzle', pos: [3.0, 1.35, -5.7], label: 'Use the check-in terminal', puzzleId: 'l1-guest', visual: 'terminal' });
    b.interact({ id: 'l1-door404', kind: 'puzzle', pos: [0, 1.2, -14.25], label: 'Room 404 — enter code', puzzleId: 'l1-lock', visual: 'door' });
    b.interact({ id: 'l1-door404-look', kind: 'inspect', pos: [1.3, 1.4, -14.2], label: 'Examine the door plate', visual: 'switch', clue: 'Room 404. The brass plate is warm. Under it: "occupied since 1984".' });
    b.interact({ id: 'l1-elevator', kind: 'puzzle', pos: [7.78, 1.5, 1.0], label: 'Elevator floor panel', puzzleId: 'l1-grid', visual: 'switch' });
    b.interact({ id: 'l1-elevator-door', kind: 'exit', pos: [10, 1.3, -0.95], label: 'Call the elevator', visual: 'exit' });
    b.interact({ id: 'l1-panel', kind: 'puzzle', pos: [-7.78, 1.5, 2.2], label: 'Maintenance hatch — hidden', puzzleId: 'l1-calibrate', visual: 'switch', hidden: true });
    b.interact({ id: 'l1-recharge', kind: 'recharge', pos: [-12.6, 1.1, 3.9], label: 'Recharge at the fuse box', visual: 'recharge' });
    b.prop('screen', [4.42, 2.1, -18.0], -Math.PI / 2, { variant: 1, scale: 1.6, color: sky });
    b.interact({ id: 'l1-window', kind: 'inspect', pos: [4.1, 1.8, -18.0], label: 'Look out of the window', visual: 'switch', clue: `Outside is ${season}, at ${String(hour).padStart(2, '0')}:00. The street below is the street you grew up on.` });
    b.interact({ id: 'l1-guest-npc', kind: 'npc', pos: [-2.4, 1.1, -18.6], label: 'Speak to the guest in 404', dialogId: 'd1-404', visual: 'phone' });
    b.interact({ id: 'l1-art-1', kind: 'artifact', pos: [-7.2, 0.9, -4.6], label: 'Take purple artifact', visual: 'artifact' });
    b.interact({ id: 'l1-art-2', kind: 'artifact', pos: [-12.4, 0.9, 3.6], label: 'Take purple artifact', visual: 'artifact' });
    b.interact({ id: 'l1-art-3', kind: 'artifact', pos: [3.6, 0.5, -18.2], label: 'Take purple artifact', visual: 'artifact', hidden: true });
    b.interact({ id: 'l1-note-404', kind: 'puzzle', pos: [-4.2, 1.4, -18.0], label: 'Read the mirror', puzzleId: 'l1-grid', visual: 'poster' });
    b.interact({ id: 'l1-ledger', kind: 'ledger', pos: [-3.4, 1.2, -1.5], label: 'Read the guest ledger', visual: 'note' });
    b.interact({ id: 'l1-mirror-break', kind: 'break', pos: [7.55, 1.35, 4.0], label: 'the lobby mirror', visual: 'switch', clue: 'Behind the mirror: a photograph of you at the reception desk, dated 1984.' });
    b.interact({ id: 'l1-fake-exit', kind: 'exit', pos: [-7.55, 1.3, -0.9], label: 'Take the service exit', visual: 'exit', fake: true, clue: 'The sign is warm. Real exits are cold. This one is very warm.' });
    b.interact({ id: 'l1-plate', kind: 'inspect', pos: [1.3, 1.5, -13.9], label: 'Read the engraved door plate', visual: 'switch', clue: `ROOM 404 — RESERVED FOR ${playerName.toUpperCase()} SINCE 1984.` });
    b.interact({ id: 'l1-shadow-clue', kind: 'inspect', pos: [2.0, 1.7, -5.7], label: 'Read the shadow on the wall', visual: 'note', shadow: true, clue: 'A shadow of a keypad. The flashlight makes the digits 8 4 4 4.' });
    b.interact({ id: 'l1-wall-clue', kind: 'inspect', pos: [-9.8, 1.6, 1.4], label: 'Read the maintenance wall', visual: 'note', clue: 'Scratched into the wall: 40 / 40 / 84. There is more, but only under purple light.' });

    // ---------- zones ----------
    b.zone({ id: 'Lobby', name: 'Lobby', x: 0, z: 0, w: 16, d: 12 });
    b.zone({ id: 'Corridor 4', name: 'Corridor 4', x: 0, z: -10, w: 4, d: 8 });
    b.zone({ id: 'Room 404', name: 'Room 404', x: 0, z: -18, w: 9, d: 8 });
    b.zone({ id: 'Elevator', name: 'Elevator', x: 10, z: 1, w: 4, d: 4 });
    b.zone({ id: 'Maintenance', name: 'Maintenance', x: -11, z: 2, w: 6, d: 6 });
  },
};
