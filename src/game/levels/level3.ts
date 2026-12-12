import type { LevelSpec } from '../types';

export const level3: LevelSpec = {
  id: 3,
  key: 'library',
  name: 'The Book That Hates You',
  tagline: 'Every shelf is a wall. Every wall is a shelf.',
  brief:
    'A library the size of a cathedral, with no readers and too many librarians. The books move when you look away. One of them knows your name.',
  objective: 'Reconstruct the missing pages and open the archive.',
  difficulty: 2,
  palette: {
    fog: '#160f1e',
    fogDensity: 0.028,
    ambient: '#9a86a8',
    keyLight: '#ffd8a8',
    accent: '#B44AFF',
    secondary: '#35D9E8',
  },
  music: { scale: [0, 1, 5, 7, 8], root: 96, tempo: 62, mood: 'orchestral', pad: 'airy' },
  spawn: [0, 0, 7.2],
  spawnYaw: 0,
  puzzles: [
    {
      id: 'l3-book',
      type: 'choice',
      title: 'Locate The Missing Book',
      subtitle: 'Reading Room · Level 03',
      prompt: 'The catalogue lists a book that no shelf admits to owning. Which title is it?',
      options: [
        { id: 'a', label: 'Rooms And Their Regrets', desc: 'A slim volume. Spine worn where a hand would hold it.' },
        { id: 'b', label: 'The Exit Is Lying', desc: 'The catalogue marks it as "currently escaping".' },
        { id: 'c', label: 'A History Of Purple', desc: 'Seventeen pages. The rest were removed by the author.' },
      ],
      solution: 'b',
      hints: [
        'The reading table holds a catalogue card with a strange status line.',
        'One book is listed as "currently escaping". Books do not usually do that.',
        'The missing book is "The Exit Is Lying".',
      ],
      successText: 'A book falls from a shelf that was not there a moment ago. Its pages are warm.',
      rewardFlag: 'l3-book',
      purpleClue: 'The shelf it fell from has a purple sigil burned into the wood — the same sigil as your bottle.',
      panicSolved: 'A book about exits. Written by me. About you. Do not read the last page.',
    },
    {
      id: 'l3-pages',
      type: 'sequence',
      title: 'Reconstruct The Missing Pages',
      subtitle: 'Reading table',
      prompt: 'Five loose pages are out of order. Sort them by the page numbers written in the margins.',
      options: [
        { id: 'a', label: 'IV' },
        { id: 'b', label: 'XII' },
        { id: 'c', label: 'II' },
        { id: 'd', label: 'IX' },
        { id: 'e', label: 'VII' },
      ],
      solution: [2, 0, 4, 3, 1],
      hints: [
        'Read the Roman numerals: II, IV, VII, IX, XII.',
        'Sort the pages from the smallest numeral to the largest.',
        'Press II, IV, VII, IX, XII.',
      ],
      successText: 'The pages stitch themselves together. Page 108 is still missing, but the book now has a spine.',
      rewardFlag: 'l3-pages',
      purpleClue: 'The page margins read: "the exit is lying" in four different hands.',
      panicSolved: 'You repaired a book. Do not repair the other one. It bites.',
    },
    {
      id: 'l3-grid',
      type: 'grid',
      title: 'The Bookshelf Rune',
      subtitle: 'Restricted section',
      prompt: 'The bookshelf has 16 slots. The riddle names the slots that should hold a purple book.',
      gridW: 4,
      gridH: 4,
      target: [false, true, true, false, true, false, false, true, true, false, false, true, false, true, true, false],
      hints: [
        'The riddle on the archive door: "two towers, one bridge, no middle".',
        'Light the two outer columns, and leave the centre empty.',
        'Light every slot in columns 1 and 4 only.',
      ],
      successText: 'The shelf clicks and slides aside, revealing a staircase that descends into a floor that does not exist.',
      rewardFlag: 'l3-shelf',
      purpleClue: 'The rune is the floor plan of the library. Room 108 is not on it.',
      panicSolved: 'The shelves moved for you. They do not move for anyone.',
    },
    {
      id: 'l3-riddle',
      type: 'choice',
      title: 'The Symbolic Riddle',
      subtitle: 'Restricted section',
      prompt: '"I have eight doors and no rooms. I have eight answers and no questions. What am I?"',
      options: [
        { id: 'a', label: 'A library' },
        { id: 'b', label: 'The Purple Complex' },
        { id: 'c', label: 'A book about doors' },
      ],
      solution: 'b',
      hints: [
        'Count the levels you have walked. The building has eight.',
        'Each floor claims to have a way out. None of them do.',
        'The answer is the Purple Complex.',
      ],
      successText: 'The restricted section exhales. Something on the other side of the wall starts writing.',
      rewardFlag: 'l3-riddle',
      panicSolved: 'You named me. That is usually the part where people run.',
    },
    {
      id: 'l3-archive',
      type: 'keypad',
      title: 'The Archived History',
      subtitle: 'Archive door',
      prompt: 'The archive wants its catalogue number: the page that is missing.',
      code: '108',
      hints: [
        'The book is missing exactly one page, and the note on the reading table mentions it.',
        'Page 108 is folded over in your own copy of the book.',
        'Enter 1 0 8.',
      ],
      successText: 'The archive opens. Inside: one chair, one bottle, and forty years of files about you.',
      rewardItem: 'manuscript',
      purpleClue: 'The archive door has a small plaque: "SUBJECT: 0008".',
      panicSolved: 'You found the archive. I hope you like paperwork about yourself.',
    },
  ],
  collectibles: [
    { id: 'art-3-1', pos: [-8.4, 1.9, -7.2], zone: 'Library', hint: 'On the second gallery rail.' },
    { id: 'art-3-2', pos: [3.2, 0.35, 5.6], zone: 'Reading Room', hint: 'Under a reading table.' },
    { id: 'art-3-3', pos: [-19.2, 1.0, 8.6], zone: 'Archive', hint: 'On the archive cabinet.' },
  ],
  panicIntro: [
    'Quiet, please. This is a library. Your footsteps are the loudest thing in it.',
    'Page 108 is missing. You are on page 108. Do try to keep up.',
  ],
  panicEvent: {
    afterPuzzle: 'l3-pages',
    title: 'PANIC EVENT — THE SHELVES MOVE WHEN YOU LOOK AWAY',
    text: 'Every book in the room rotates one shelf to the left. When you look back, the library has rearranged itself into a corridor.',
    kind: 'books',
  },
  exitLine: 'The archive is open. The truth is in a folder with your name on it. That is never good.',
  completionTitle: 'FLOOR 03 CLEARED',
  completionText: 'You carry out a manuscript that describes this exact evening. It ends mid-sentence.',
  tips: [
    'Purple vision reveals the shelf rune and hidden page numbers.',
    'Read the catalogue card on the reading table.',
    'The curator will not leave his desk. He does not have to.',
  ],
  dialogues: [
    {
      id: 'd3-vance',
      speaker: 'Curator Vance',
      intro: [
        { speaker: 'Curator Vance', text: 'Be careful with that book. PANIC wrote itself into the archives. Look closely at page 108 before the shelves move again.', clue: 'Page 108 is the key to the archive door.' },
        { speaker: 'Curator Vance', text: 'The catalogue card is on your left. The catalogue is lying, but it is lying consistently. That helps.', flag: 'l3-met-vance' },
      ],
      questions: [
        {
          label: 'Why do the books move?',
          lines: [{ speaker: 'Curator Vance', text: 'They are looking for a reader who will finish them. You are the first in forty years.', clue: 'The books want to be read. They move toward readers.' }],
        },
        {
          label: 'Who wrote the manuscript?',
          lines: [{ speaker: 'Curator Vance', text: 'PANIC did. Or you did. The handwriting is identical, which is the problem.', flag: 'l3-handwriting' }],
        },
        {
          label: 'How do I open the archive?',
          lines: [{ speaker: 'Curator Vance', text: 'The number of the missing page. Not the bookshelf. The page.', clue: 'Archive code: 108.' }],
        },
      ],
      outro: [{ speaker: 'Curator Vance', text: 'If the book asks you a question, do not answer with your name.' }],
    },
    {
      id: 'd3-librarian',
      speaker: 'The Librarian',
      intro: [{ speaker: 'Librarian', text: 'Shhh. No, not at you. At the books. They are being loud again.', clue: 'The librarian hears the books moving.' }],
      questions: [
        {
          label: 'What are the books saying?',
          lines: [{ speaker: 'Librarian', text: 'Your name. They spell it wrong on purpose. It makes them laugh.', flag: 'l3-books-name' }],
        },
      ],
      outro: [{ speaker: 'Librarian', text: 'Return everything on time. Time is the one thing this building has too much of.' }],
    },
  ],
  build(b) {
    b.room({ x: 0, z: 0, w: 22, d: 20, h: 6.2, floor: 'wood', floorColor: '#3a2a20', walls: 'darkwood', wallColor: '#3a2418', doors: [{ side: 'w', at: 12, width: 2.4 }, { side: 'e', at: 6, width: 2.2 }, { side: 'n', at: 11, width: 2.4 }], zone: 'Library' });
    b.room({ x: -17.5, z: 4, w: 9, d: 8, h: 3.4, floor: 'concrete', floorColor: '#3a3440', walls: 'stone', wallColor: '#4a4250', doors: [{ side: 'e', at: 4, width: 2.4 }], zone: 'Restricted' });
    b.room({ x: 16.5, z: -2, w: 9, d: 9, h: 3.6, floor: 'carpet', floorColor: '#3a2a3a', walls: 'darkwood', wallColor: '#3a2418', doors: [{ side: 'w', at: 4.5, width: 2.2 }], zone: 'Reading Room' });
    b.room({ x: 0, z: -15, w: 10, d: 10, h: 3.8, floor: 'concrete', floorColor: '#302a38', walls: 'stone', wallColor: '#403848', doors: [{ side: 's', at: 5, width: 2.4 }], zone: 'Archive' });

    // gallery + shelves
    b.solid([0, 3.1, -9.6], [22, 0.3, 2.4], 'darkwood', { color: '#3a2414' });
    b.solid([-10.6, 3.1, 0], [2.4, 0.3, 20], 'darkwood', { color: '#3a2414' });
    b.solid([10.6, 3.1, 0], [2.4, 0.3, 20], 'darkwood', { color: '#3a2414' });
    for (let i = 0; i < 4; i++) {
      b.prop('bookshelfTall', [-6.6 + i * 4.4, 3.25, -8.6], 0, { color: '#3a2414' });
    }
    for (let i = 0; i < 6; i++) {
      b.prop('bookshelfTall', [-9.4, 0, -6 + i * 3.0], 0.05, { color: '#3a2414' });
      b.prop('bookshelfTall', [9.4, 0, -6 + i * 3.0], -0.05, { color: '#3a2414' });
      b.prop('bookshelfTall', [-9.4, 3.25, -6 + i * 3.0], 0.05, { color: '#3a2414' });
      b.prop('bookshelfTall', [9.4, 3.25, -6 + i * 3.0], -0.05, { color: '#3a2414' });
    }
    for (let i = 0; i < 5; i++) {
      b.prop('shelf', [-4 + i * 2.2, 0, -9.0], 0, { color: '#3b2a1c' });
    }
    b.prop('shelf', [4.4, 0, -1.0], Math.PI / 2, { color: '#3b2a1c' });
    b.prop('stairs', [-10.2, 0, -4.6], 0.4, { color: '#6C2BCE' });
    b.prop('stairs', [10.2, 2.2, -4.6], -0.4, { color: '#6C2BCE' });

    // reading area
    b.prop('roundTable', [0, 0, 0], 0, { color: '#4a2f1c' });
    b.prop('chair', [-1.2, 0.2, 0], Math.PI / 2, { color: '#4a2030' });
    b.prop('chair', [1.2, 0.2, 0], -Math.PI / 2, { color: '#4a2030' });
    b.prop('chair', [0, 0.2, 1.1], Math.PI, { color: '#4a2030' });
    b.prop('lamp', [0.5, 0.86, 0.2], 0, { color: '#ffdca0' });
    b.prop('table', [5.4, 0, 4.8], 0.2, { color: '#4a2f1c' });
    b.prop('chair', [5.4, 0.2, 3.9], Math.PI);
    b.prop('table', [-5.4, 0, 4.8], -0.2, { color: '#4a2f1c' });
    b.prop('chair', [-5.4, 0.2, 3.9], Math.PI);
    b.prop('chandelier', [0, 5.2, 0], 0, { color: '#e0c0ff', scale: 1.2 });
    b.prop('rug', [0, 0.02, 0], 0, { color: '#3a1c2c' });
    b.prop('plant', [7.6, 0, 7.8], 0);
    b.prop('plant', [-7.6, 0, 7.8], 0);

    // reading room
    b.prop('table', [16.5, 0, -2], 0, { color: '#4a2f1c' });
    b.prop('chair', [16.5, 0.2, -0.9], Math.PI);
    b.prop('chair', [16.5, 0.2, -3.1], 0);
    b.prop('shelf', [20.6, 0, -2], -Math.PI / 2, { color: '#3b2a1c' });
    b.prop('lamp', [17.4, 0.84, -2.4], 0, { color: '#ffd8a0' });
    b.prop('lamp', [15.6, 0.84, -1.4], 0, { color: '#ffd8a0', scale: 0.7 });
    b.prop('decor', [20.4, 1.8, -4.6], -Math.PI / 2, { variant: 0 });
    b.prop('terminal', [12.4, 0.9, -5.2], 0.5);
    b.prop('clock', [12.15, 0, -1.2], -Math.PI / 2);

    // restricted
    b.prop('shelf', [-21.8, 0, 4], Math.PI / 2, { color: '#3b2a1c' });
    b.prop('shelf', [-21.8, 0, 1], Math.PI / 2, { color: '#3b2a1c' });
    b.prop('cabinet', [-17.5, 0, 7.8], Math.PI, { color: '#3b2414' });
    b.prop('crate', [-14.0, 0, 7.4], 0.3);
    b.prop('lamp', [-19.4, 0.84, 4.8], 0, { color: '#c090ff' });
    b.prop('table', [-19.4, 0, 4.8], 0, { color: '#4a2f1c' });
    b.prop('poster', [-13.1, 2.2, 4.6], -Math.PI / 2, { variant: 1 });

    // archive
    b.prop('shelf', [-4.4, 0, -19.4], 0, { color: '#3b2a1c' });
    b.prop('shelf', [0, 0, -19.4], 0, { color: '#3b2a1c' });
    b.prop('shelf', [4.4, 0, -19.4], 0, { color: '#3b2a1c' });
    b.prop('desk', [-2.4, 0, -13.4], 0, { color: '#4a2e1c' });
    b.prop('chair', [-2.4, 0.2, -12.4], Math.PI);
    b.prop('cabinet', [4.0, 0, -15.6], -Math.PI / 2, { color: '#3b2414' });
    b.prop('lamp', [-2.4, 0.84, -13.4], 0, { color: '#ffd0a0' });
    b.prop('terminal', [2.2, 0.9, -13.6], 0.4);

    b.light({ type: 'point', pos: [0, 5.2, 0], color: '#ffd6a8', intensity: 26, distance: 16 });
    b.light({ type: 'point', pos: [0, 3.0, -8.0], color: '#b98cff', intensity: 15, distance: 12 });
    b.light({ type: 'point', pos: [-8.0, 2.6, 2.0], color: '#ffc890', intensity: 9, distance: 9 });
    b.light({ type: 'point', pos: [8.0, 2.6, 2.0], color: '#ffc890', intensity: 9, distance: 9 });
    b.light({ type: 'point', pos: [16.5, 2.8, -2], color: '#ffcf98', intensity: 12, distance: 10 });
    b.light({ type: 'point', pos: [-17.5, 2.6, 4], color: '#b070ff', intensity: 10, distance: 9 });
    b.light({ type: 'point', pos: [0, 2.8, -15], color: '#7a9cff', intensity: 9, distance: 9 });
    b.light({ type: 'point', pos: [0, 2.6, -2.5], color: '#c060ff', intensity: 5, distance: 6 });

    // interactables
    b.interact({ id: 'l3-catalogue', kind: 'inspect', pos: [0, 1.0, 0.2], label: 'Read the catalogue card', visual: 'note', clue: 'Catalogue: "THE EXIT IS LYING — status: currently escaping".' });
    b.interact({ id: 'l3-book', kind: 'puzzle', pos: [0, 1.0, 0.2], label: 'Search the catalogue', puzzleId: 'l3-book', visual: 'book' });
    b.interact({ id: 'l3-vance', kind: 'npc', pos: [3.4, 1.1, 4.4], label: 'Talk to Curator Vance', dialogId: 'd3-vance', visual: 'terminal' });
    b.interact({ id: 'l3-librarian', kind: 'npc', pos: [17.2, 1.1, -3.4], label: 'Talk to the Librarian', dialogId: 'd3-librarian', visual: 'phone' });
    b.interact({ id: 'l3-pages', kind: 'puzzle', pos: [5.4, 0.9, 4.8], label: 'Sort the loose pages', puzzleId: 'l3-pages', visual: 'note' });
    b.interact({ id: 'l3-shelf', kind: 'puzzle', pos: [-10.3, 1.6, 4.4], label: 'Read the shelf rune', puzzleId: 'l3-grid', visual: 'book' });
    b.interact({ id: 'l3-riddle', kind: 'puzzle', pos: [-13.2, 1.6, 4.6], label: 'Answer the archive riddle', puzzleId: 'l3-riddle', visual: 'poster' });
    b.interact({ id: 'l3-archive', kind: 'puzzle', pos: [0, 1.3, -9.85], label: 'Archive door keypad', puzzleId: 'l3-archive', visual: 'door' });
    b.interact({ id: 'l3-manuscript', kind: 'pickup', pos: [-2.4, 1.0, -13.2], label: 'Open the archive folder', itemId: 'manuscript', visual: 'book' });
    b.interact({ id: 'l3-page108', kind: 'pickup', pos: [16.5, 1.0, -2.2], label: 'Take page 108', itemId: 'page108', visual: 'note' });
    b.interact({ id: 'l3-exit', kind: 'exit', pos: [0, 1.3, -10.4], label: 'Descend into the archive', visual: 'exit' });
    b.interact({ id: 'l3-recharge', kind: 'recharge', pos: [20.2, 1.2, -4.4], label: 'Recharge at the reading lamp', visual: 'recharge' });
    b.interact({ id: 'l3-art-1', kind: 'artifact', pos: [-8.4, 1.9, -7.2], label: 'Take purple artifact', visual: 'artifact', hidden: true });
    b.interact({ id: 'l3-art-2', kind: 'artifact', pos: [3.2, 0.35, 5.6], label: 'Take purple artifact', visual: 'artifact' });
    b.interact({ id: 'l3-art-3', kind: 'artifact', pos: [-19.2, 1.0, 8.6], label: 'Take purple artifact', visual: 'artifact' });
    b.interact({ id: 'l3-shelfnote', kind: 'inspect', pos: [9.2, 1.2, -6.0], label: 'Read the shelf label', visual: 'note', clue: '"Shelf 08 — do not reshelve the purple books. They reshelve you."' });

    b.zone({ id: 'Library', name: 'Library', x: 0, z: 0, w: 22, d: 20 });
    b.zone({ id: 'Restricted', name: 'Restricted', x: -17.5, z: 4, w: 9, d: 8 });
    b.zone({ id: 'Reading Room', name: 'Reading Room', x: 16.5, z: -2, w: 9, d: 9 });
    b.zone({ id: 'Archive', name: 'Archive', x: 0, z: -15, w: 10, d: 10 });
  },
};
