import type { LevelSpec } from '../types';

export const level2: LevelSpec = {
  id: 2,
  key: 'concert',
  name: 'Concert Gone Wrong',
  tagline: 'The crowd is real. The exit is not.',
  brief:
    'A sold-out venue with no doors, no band, and a crowd that has been cheering since 1984. The sound console is dead. The stage manager is not.',
  objective: 'Repair the sound console and power the stage exit.',
  difficulty: 2,
  palette: {
    fog: '#160c22',
    fogDensity: 0.019,
    ambient: '#7a6a99',
    keyLight: '#c9a0ff',
    accent: '#B44AFF',
    secondary: '#35D9E8',
  },
  music: { scale: [0, 3, 5, 7, 10], root: 84, tempo: 108, mood: 'electronic', pad: 'dark' },
  spawn: [0, 0, 18.4],
  spawnYaw: 0,
  puzzles: [
    {
      id: 'l2-console',
      type: 'sliders',
      title: 'Repair The Sound Console',
      subtitle: 'Front of house · Sequence 2/5',
      prompt: 'The console is locked. Set the three dead channels to the values printed on the tape reel.',
      channels: [
        { label: 'Low', color: '#FF4EAA' },
        { label: 'Mid', color: '#B44AFF' },
        { label: 'High', color: '#35D9E8' },
      ],
      targetValues: [40, 84, 12],
      hints: [
        'The tape reel beside the console has three numbers written on its label.',
        'The numbers are 40, 84 and 12 — low, mid, high, in that order.',
        'Set Low to 40, Mid to 84, High to 12.',
      ],
      successText: 'The console wakes with a hum. Somewhere in the crowd, a hundred people inhale at once.',
      rewardFlag: 'l2-console',
      purpleClue: 'The dead channels are labelled in your handwriting: LOW 40 · MID 84 · HIGH 12.',
      panicSolved: 'Sound. Finally. I have been listening to you breathe for eleven minutes.',
    },
    {
      id: 'l2-melody',
      type: 'sequence',
      title: 'Reconstruct The Missing Sequence',
      subtitle: 'Stage · Synthesizer',
      prompt: 'The setlist is torn. Play the five notes in the order written on the surviving fragment.',
      options: [
        { id: 'a', label: 'E', tone: 329.6 },
        { id: 'b', label: 'A', tone: 440 },
        { id: 'c', label: 'C', tone: 523.3 },
        { id: 'd', label: 'G', tone: 392 },
        { id: 'e', label: 'B', tone: 493.9 },
      ],
      solution: [0, 2, 1, 3, 4],
      hints: [
        'The setlist fragment (fridge in the dressing room) gives the note order.',
        'The sequence begins on E and ends on B, with C in second place.',
        'Press E, C, A, G, B.',
      ],
      successText: 'The missing sequence fills the room. The crowd screams. The stage lights swing toward you like they are looking.',
      rewardFlag: 'l2-melody',
      purpleClue: 'The fifth note is not a note. It is a recording of your own voice saying "stop".',
      panicSolved: 'You play like a man being chased. I like it.',
    },
    {
      id: 'l2-lights',
      type: 'grid',
      title: 'Match The Stage Light Pattern',
      subtitle: 'Lighting desk · Backstage',
      prompt: 'The lighting desk has a stored pattern. Recreate it exactly.',
      gridW: 4,
      gridH: 3,
      target: [true, false, false, true, false, true, true, false, true, false, false, true],
      hints: [
        'Look at the poster in the corridor. The four lit lamps form an X.',
        'Light the four corners, then the two middle columns.',
        'Corners plus the centre pair: light columns 1 and 4 in row 1, columns 2 and 3 in row 2, columns 1 and 4 in row 3.',
      ],
      successText: 'The desk accepts the pattern. The rig answers in four hard white snaps.',
      rewardFlag: 'l2-lights',
      panicSolved: 'Correct pattern. The band would be furious. They are not here, of course.',
    },
    {
      id: 'l2-pass',
      type: 'choice',
      title: 'The Correct Backstage Pass',
      subtitle: 'Backstage corridor',
      prompt: 'Three passes hang on the rack. Only one has ever been worn by a human.',
      options: [
        { id: 'a', label: 'ALL ACCESS — ROXY M.', desc: 'Worn edges. Coffee ring. A small drawing of a dog.' },
        { id: 'b', label: 'ARTIST — THE EIGHTH', desc: 'No photograph. The laminate is warm.' },
        { id: 'c', label: 'CREW — SOUND 04', desc: 'Expired 1984. Photograph is a corridor.' },
      ],
      solution: 'a',
      hints: [
        'Real passes get worn. Look for the one that has clearly been handled.',
        'Roxy is the stage manager. Her pass would have her name on it.',
        'Take ALL ACCESS — ROXY M.',
      ],
      successText: 'You take Roxy\'s pass. The corridor lights open for you one by one.',
      rewardItem: 'backstagePass',
      purpleClue: 'The pass photographs are showing a door you have not found yet.',
      panicSolved: 'You stole from the staff. I respect the commitment to theme.',
    },
    {
      id: 'l2-exit',
      type: 'keypad',
      title: 'Activate The Stage Exit',
      subtitle: 'Stage door',
      prompt: 'The stage door keypad wants the year the venue closed.',
      code: '1984',
      hints: [
        'Every poster, pass and tape in this venue is dated 1984.',
        'The venue closed the night of the eighth show.',
        'Enter 1 9 8 4.',
      ],
      successText: 'The stage door opens into a corridor of purple glass. The crowd goes silent, finally.',
      rewardItem: 'recording',
      purpleClue: 'The keypad has no wiring. It opens because you expected it to.',
      panicSolved: 'You found the stage door. You also found the recording. We will discuss that later.',
    },
  ],
  collectibles: [
    { id: 'art-2-1', pos: [-0.9, 0.25, 21.2], zone: 'FOH Booth', hint: 'Under the mixing desk.' },
    { id: 'art-2-2', pos: [-26.2, 0.95, 12.8], zone: 'Dressing Room', hint: 'On the mirror shelf.' },
    { id: 'art-2-3', pos: [-6.4, 1.05, 3.4], zone: 'Backstage', hint: 'Behind the speaker stack.' },
  ],
  panicIntro: [
    'Ladies and gentlemen. The guest who cannot find the exit.',
    'The crowd has been waiting since 1984. They are very patient. You are not.',
  ],
  panicEvent: {
    afterPuzzle: 'l2-melody',
    title: 'PANIC EVENT — THE LIGHTS ARE LOOKING AT YOU',
    text: 'Every stage light turns toward the booth. The crowd turns with them. For one second, all of them have your face.',
    kind: 'crowd',
  },
  exitLine: 'The stage door is unlocked. Yes, it was decorative before. No, I will not elaborate.',
  completionTitle: 'FLOOR 02 CLEARED',
  completionText: 'You leave with a recording of a concert that never happened. Track four is just your breathing.',
  tips: [
    'The purple ability reveals invisible labels on equipment.',
    'Sequence puzzles accept the correct order only. Listen for the tone.',
    'Roxy is in the booth. Talk to her before you touch the console.',
  ],
  dialogues: [
    {
      id: 'd2-roxy',
      speaker: 'Roxy — Stage Manager',
      intro: [
        { speaker: 'Roxy', text: 'PANIC locked the soundboard and took the master fader. You need to repair the sequence or this crowd is not getting out.', clue: 'The console needs three values from the tape reel.' },
        { speaker: 'Roxy', text: 'The setlist is in the dressing room fridge, because of course it is. Five notes. Do not play the sixth.', flag: 'l2-met-roxy' },
      ],
      questions: [
        {
          label: 'Who is playing tonight?',
          lines: [{ speaker: 'Roxy', text: 'Nobody. The poster says the band cancelled in 1984. The crowd never got the memo. Or they are the memo.', clue: 'The band never arrived. The crowd never left.' }],
        },
        {
          label: 'How do I leave?',
          lines: [{ speaker: 'Roxy', text: 'Stage door. Keypad wants the closing year. You already know it.', clue: 'Stage door code is 1984.' }],
        },
        {
          label: 'Why are the lights moving?',
          lines: [{ speaker: 'Roxy', text: 'Because you are on stage now. PANIC likes a performer.', flag: 'l2-warned-lights' }],
        },
      ],
      outro: [{ speaker: 'Roxy', text: 'Do not look at the crowd too long. They remember faces.' }],
    },
    {
      id: 'd2-fan',
      speaker: 'Fan In The Front Row',
      intro: [{ speaker: 'Fan', text: 'Is the band coming back? They said one more song. That was forty years ago.', clue: 'The crowd believes the concert is still happening.' }],
      questions: [
        {
          label: 'Do you know the setlist?',
          lines: [{ speaker: 'Fan', text: 'E. C. A. G. B. I have been humming it since the power went out.', clue: 'Setlist order: E, C, A, G, B.' }],
        },
      ],
      outro: [{ speaker: 'Fan', text: 'If you see the singer, tell him I kept his jacket.' }],
    },
  ],
  build(b) {
    b.room({ x: 0, z: 11, w: 28, d: 22, h: 9, floor: 'concrete', floorColor: '#3a3244', walls: 'concrete', wallColor: '#241c30', doors: [{ side: 'w', at: 14, width: 2.6 }], zone: 'Main Hall' });
    b.room({ x: -18, z: 12, w: 8, d: 16, h: 3.4, floor: 'concrete', floorColor: '#2e2836', walls: 'metal', wallColor: '#3a3444', doors: [{ side: 'e', at: 14, width: 2.6 }, { side: 'w', at: 10, width: 2.2 }], zone: 'Backstage' });
    b.room({ x: -26, z: 12, w: 8, d: 8, h: 3.2, floor: 'carpet', floorColor: '#442236', walls: 'fabric', wallColor: '#3a2030', doors: [{ side: 'e', at: 4, width: 2.2 }], zone: 'Dressing Room' });
    b.room({ x: 0, z: 24.6, w: 12, d: 5, h: 3.8, floor: 'concrete', floorColor: '#322a3e', walls: 'metal', wallColor: '#2a2434', doors: [{ side: 'n', at: 6, width: 2.4 }], zone: 'FOH Booth' });

    // stage + rig
    b.prop('stage', [0, 0, 2.6], 0, { color: '#B44AFF' });
    b.prop('truss', [-8, 0, 1.2], 0);
    b.prop('truss', [8, 0, 1.2], 0);
    b.prop('truss', [-4, 0, 20.6], 0.3);
    b.prop('truss', [4, 0, 20.6], -0.3);
    b.prop('speaker', [-6.4, 0, 4.4], 0.12);
    b.prop('speaker', [6.4, 0, 4.4], -0.12);
    b.prop('speaker', [-13.0, 0, 6.0], 0.6);
    b.prop('speaker', [13.0, 0, 6.0], -0.6);
    b.prop('crowd', [0, 0, 10], 0, { variant: 1 });
    b.prop('crowd', [-9, 0, 7.5], 0, { variant: 2 });
    b.prop('crowd', [9, 0, 7.5], 0, { variant: 3 });
    b.prop('console', [0, 0, 19.0], Math.PI, { color: '#B44AFF' });
    b.prop('screen', [-3.4, 1.2, 18.4], 0, { variant: 1 });
    b.prop('screen', [3.4, 1.2, 18.4], 0, { variant: 0 });
    b.prop('lamp', [-0.9, 1.05, 19.4], 0, { color: '#e0b0ff', scale: 0.6 });
    b.prop('chair', [0, 0.28, 20.4], Math.PI, { color: '#3a2a3a' });
    b.prop('crate', [-11.6, 0, 18.4], 0.2);
    b.prop('crate', [-11.0, 0, 18.6], 0.4);
    b.prop('crate', [11.6, 0, 17.4], -0.2);
    b.prop('truss', [12.4, 0, 15.4], 0);

    // hall dressing
    b.prop('poster', [-13.85, 2.4, 8.0], Math.PI / 2, { variant: 1 });
    b.prop('poster', [13.85, 2.4, 8.0], -Math.PI / 2, { variant: 0 });
    b.prop('poster', [-13.85, 2.4, 14.0], Math.PI / 2, { variant: 0 });
    b.prop('lamp', [-13.0, 2.6, 6.0], 0, { color: '#ffb0e0', scale: 0.9 });
    b.prop('lamp', [13.0, 2.6, 6.0], 0, { color: '#b0d0ff', scale: 0.9 });

    // backstage
    b.prop('locker', [-15.2, 0, 7.0], 0);
    b.prop('locker', [-15.2, 0, 8.0], 0);
    b.prop('locker', [-15.2, 0, 9.0], 0);
    b.prop('desk', [-20.4, 0, 17.6], 0, { color: '#3a2a1c' });
    b.prop('chair', [-20.4, 0.2, 16.7], Math.PI);
    b.prop('screen', [-22.6, 1.6, 18.5], 0.8, { variant: 0 });
    b.prop('shelf', [-21.8, 0, 6.8], -Math.PI / 2, { color: '#3b2a1c' });
    b.prop('machine', [-16.2, 0, 19.0], 0.4);
    b.prop('terminal', [-18.6, 0.9, 19.2], 0.2);
    b.prop('decor', [-15.2, 1.6, 12.2], Math.PI / 2, { variant: 1 });
    b.prop('poster', [-14.05, 2.3, 15.4], Math.PI / 2, { variant: 1 });

    // dressing room
    b.prop('mirror', [-29.85, 1.5, 12.0], Math.PI / 2);
    b.prop('desk', [-28.4, 0, 12.0], Math.PI / 2, { color: '#4a2e1c' });
    b.prop('chair', [-27.3, 0.2, 12.0], -Math.PI / 2);
    b.prop('suitcase', [-24.2, 0, 9.4], 0.3);
    b.prop('suitcase', [-24.2, 0, 10.2], 0.1);
    b.prop('shelf', [-24.6, 0, 8.6], 0, { color: '#3b2a1c' });
    b.prop('cabinet', [-22.8, 0, 14.6], Math.PI / 2, { color: '#3b2414' });
    b.prop('lamp', [-28.0, 0.84, 13.4], 0, { color: '#ffd0e0' });
    b.prop('sofa', [-25.6, 0, 15.2], Math.PI, { color: '#4a1f30' });
    b.prop('screen', [-24.4, 1.5, 8.2], 0.2, { variant: 0 });

    // overhead lighting
    b.light({ type: 'point', pos: [0, 6.4, 3.0], color: '#c060ff', intensity: 60, distance: 22 });
    b.light({ type: 'point', pos: [0, 3.2, 2.0], color: '#ff8ae0', intensity: 26, distance: 12 });
    b.light({ type: 'point', pos: [-5.0, 3.0, 4.0], color: '#b44aff', intensity: 20, distance: 10 });
    b.light({ type: 'point', pos: [5.0, 3.0, 4.0], color: '#35d9e8', intensity: 20, distance: 10 });
    b.light({ type: 'point', pos: [-8, 5.2, 3.0], color: '#ff4eaa', intensity: 26, distance: 14 });
    b.light({ type: 'point', pos: [8, 5.2, 3.0], color: '#35d9e8', intensity: 26, distance: 14 });
    b.light({ type: 'point', pos: [0, 4.0, 16.0], color: '#8a60d0', intensity: 16, distance: 16 });
    b.light({ type: 'point', pos: [0, 2.8, 23.6], color: '#b44aff', intensity: 8, distance: 8 });
    b.light({ type: 'point', pos: [-18, 2.7, 12], color: '#8aa0c0', intensity: 7, distance: 12 });
    b.light({ type: 'point', pos: [-26, 2.6, 12], color: '#ffb0d0', intensity: 6, distance: 8 });
    b.light({ type: 'point', pos: [-13, 2.4, 6], color: '#ff70c0', intensity: 5, distance: 7 });

    // ---------- interactables ----------
    b.interact({ id: 'l2-console', kind: 'puzzle', pos: [0, 1.05, 18.7], label: 'Repair the sound console', puzzleId: 'l2-console', visual: 'console' });
    b.interact({ id: 'l2-roxy', kind: 'npc', pos: [-2.2, 1.1, 19.4], label: 'Talk to Roxy', dialogId: 'd2-roxy', visual: 'terminal' });
    b.interact({ id: 'l2-tape', kind: 'inspect', pos: [-1.4, 0.95, 19.3], label: 'Read the tape reel label', visual: 'record', clue: 'Tape label: LOW 40 · MID 84 · HIGH 12. Underneath: "do not rewind".' });
    b.interact({ id: 'l2-setlist', kind: 'pickup', pos: [-24.6, 0.92, 8.6], label: 'Take the setlist fragment', itemId: 'setlist', visual: 'note', clue: 'Setlist: E · C · A · G · B. A sixth line is scratched out.' });
    b.interact({ id: 'l2-synth', kind: 'puzzle', pos: [0, 1.6, 2.6], label: 'Play the synth', puzzleId: 'l2-melody', visual: 'switch' });
    b.interact({ id: 'l2-lights', kind: 'puzzle', pos: [-17.8, 1.25, 18.0], label: 'Lighting desk', puzzleId: 'l2-lights', visual: 'console' });
    b.interact({ id: 'l2-passes', kind: 'puzzle', pos: [-14.1, 1.7, 10.0], label: 'Check the pass rack', puzzleId: 'l2-pass', visual: 'pass' });
    b.interact({ id: 'l2-stagedoor', kind: 'puzzle', pos: [5.4, 1.3, 2.4], label: 'Stage door keypad', puzzleId: 'l2-exit', visual: 'door' });
    b.interact({ id: 'l2-exit', kind: 'exit', pos: [5.4, 1.3, 3.3], label: 'Take the stage corridor', visual: 'exit' });
    b.interact({ id: 'l2-fan', kind: 'npc', pos: [0.4, 1.1, 8.2], label: 'Talk to the fan', dialogId: 'd2-fan', visual: 'phone' });
    b.interact({ id: 'l2-bottle-break', kind: 'break', pos: [-1.4, 1.0, 19.3], label: 'the purple bottle', visual: 'bottle', clue: 'Inside the bottle: a folded setlist. E · C · A · G · B. The sixth line is a warning.' });
    b.interact({ id: 'l2-fake-exit', kind: 'exit', pos: [6.8, 1.3, 19.2], label: 'Take the glowing stage exit', visual: 'exit', fake: true, clue: 'This exit sign is warm. The real stage door is cold. You checked it earlier.' });
    b.interact({ id: 'l2-tell', kind: 'inspect', pos: [7.7, 1.5, 18.0], label: 'Touch the exit sign', visual: 'switch', clue: 'Warm metal. PANIC has been holding this door. Real exits are cold.' });
    b.interact({ id: 'l2-recharge', kind: 'recharge', pos: [-22.4, 1.2, 18.8], label: 'Recharge at the amp coil', visual: 'recharge' });
    b.interact({ id: 'l2-note1', kind: 'inspect', pos: [-6.2, 1.1, 4.4], label: 'Read the speaker label', visual: 'note', clue: '"Speaker 04 — do not point at the audience. They point back."' });
    b.interact({ id: 'l2-art-1', kind: 'artifact', pos: [-0.9, 0.3, 21.2], label: 'Take purple artifact', visual: 'artifact' });
    b.interact({ id: 'l2-art-2', kind: 'artifact', pos: [-26.2, 0.95, 12.8], label: 'Take purple artifact', visual: 'artifact' });
    b.interact({ id: 'l2-art-3', kind: 'artifact', pos: [-6.4, 1.05, 3.4], label: 'Take purple artifact', visual: 'artifact' });
    b.interact({ id: 'l2-wall', kind: 'inspect', pos: [-14.05, 1.4, 12.4], label: 'Read the call sheet', visual: 'note', clue: 'Call sheet: doors close at 19:84. There is no 19:84. There is only this building.' });

    b.zone({ id: 'Main Hall', name: 'Main Hall', x: 0, z: 11, w: 28, d: 22 });
    b.zone({ id: 'Backstage', name: 'Backstage', x: -18, z: 12, w: 8, d: 16 });
    b.zone({ id: 'Dressing Room', name: 'Dressing Room', x: -26, z: 12, w: 8, d: 8 });
    b.zone({ id: 'FOH Booth', name: 'FOH Booth', x: 0, z: 24.6, w: 12, d: 5 });
  },
};
