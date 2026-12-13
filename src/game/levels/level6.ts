import type { LevelSpec } from '../types';

export const level6: LevelSpec = {
  id: 6,
  key: 'lab',
  name: 'Bottle Lab',
  tagline: 'Gravity is a setting. Someone found the switch.',
  brief:
    'An experimental laboratory built to study one bottle. The bottle is yours. The lab has been waiting for it, and for you, for a very long time.',
  objective: 'Mix the memory solvent and recover what the bottle remembers.',
  difficulty: 4,
  palette: {
    fog: '#0e1820',
    fogDensity: 0.026,
    ambient: '#7ea8b8',
    keyLight: '#c8f0ff',
    accent: '#35D9E8',
    secondary: '#B44AFF',
  },
  music: { scale: [0, 2, 3, 7, 10], root: 78, tempo: 84, mood: 'industrial', pad: 'cold' },
  spawn: [0, 0, 7.0],
  spawnYaw: 0,
  puzzles: [
    {
      id: 'l6-liquid',
      type: 'choice',
      title: 'Identify The Liquids',
      subtitle: 'Sample bench',
      prompt: 'Three unlabelled samples. Which one dissolves a memory without destroying it?',
      options: [
        { id: 'a', label: 'Sample A', desc: 'Clear. Smells of rain on concrete. Evaporates before it touches glass.' },
        { id: 'b', label: 'Sample B', desc: 'Purple. Moves upward in the vial. Warm to the touch.' },
        { id: 'c', label: 'Sample C', desc: 'Amber. Settles into layers that argue with each other.' },
      ],
      solution: 'b',
      hints: [
        'Memory solvent is described in the lab notes as "upward, purple, warm".',
        'Sample B moves upward against gravity.',
        'Choose Sample B.',
      ],
      successText: 'Sample B rises to meet the dropper. The lab lights flicker in what might be approval.',
      rewardFlag: 'l6-liquid',
      purpleClue: 'All three samples are the same liquid. Only one is honest about it.',
      panicSolved: 'You identified the solvent by looking at it. My whole research programme, undone.',
    },
    {
      id: 'l6-mix',
      type: 'sliders',
      title: 'Discover The Mixing Recipe',
      subtitle: 'Mixing station',
      prompt: 'Three reagent taps. The lab notebook gives the ratio: 8 parts solvent, 4 parts memory, 4 parts light.',
      channels: [
        { label: 'Solvent', color: '#35D9E8' },
        { label: 'Memory', color: '#B44AFF' },
        { label: 'Light', color: '#FF4EAA' },
      ],
      targetValues: [80, 40, 40],
      hints: [
        'The notebook on the bench states the ratio in eighths.',
        'Scale the parts to the taps: 80, 40, 40.',
        'Set Solvent to 80, Memory to 40, Light to 40.',
      ],
      successText: 'The mixture turns the colour of a room you have never seen. The floor tilts.',
      rewardFlag: 'l6-mix',
      purpleClue: 'The notebook is in your handwriting. It is dated tomorrow.',
      panicSolved: 'You followed a recipe I invented. This is how science works, apparently.',
    },
    {
      id: 'l6-writing',
      blackout: true,
      type: 'keypad',
      title: 'Reveal The Invisible Writing',
      subtitle: 'Observation chamber glass',
      prompt: 'Purple writing crawls across the glass. It wants the number of the room you keep returning to.',
      code: '404',
      hints: [
        'Look at the glass in the observation chamber with purple vision.',
        'The writing repeats "ROOM" and a three-digit number.',
        'Enter 4 0 4.',
      ],
      successText: 'The glass clears. Behind it: a chair, a bottle, and a child drawing doors on a wall.',
      rewardItem: 'page108',
      purpleClue: 'The writing is a child\'s. The child is drawing your hotel room.',
      panicSolved: 'You read the glass. You were not meant to read the glass.',
    },
    {
      id: 'l6-state',
      type: 'sequence',
      title: 'Change The Object\'s State',
      subtitle: 'Observation chamber',
      prompt: 'The chamber cycles four states. Put them in the order the lab notebook describes.',
      options: [
        { id: 'a', label: 'SOLID' },
        { id: 'b', label: 'MEMORY' },
        { id: 'c', label: 'LIQUID' },
        { id: 'd', label: 'GAS' },
      ],
      solution: [0, 2, 3, 1],
      hints: [
        'The notebook lists the states from heaviest to lightest, then the state beyond.',
        'Solid, liquid, gas, then memory.',
        'Press SOLID, LIQUID, GAS, MEMORY.',
      ],
      successText: 'The chamber cycles. On the last state, every object in the lab lifts ten centimetres and stays there.',
      rewardFlag: 'l6-state',
      purpleClue: 'The fifth state is missing from the notebook. There are scorch marks where it was.',
      panicSolved: 'You changed a state. I have been trying that for forty years with less success.',
    },
    {
      id: 'l6-memory',
      type: 'choice',
      title: 'Recover The Stored Memory',
      subtitle: 'Memory vault',
      prompt: 'Three vials, three memories. Which one is yours?',
      options: [
        { id: 'a', label: 'Vial 04', desc: 'A hospital corridor. Someone is being told to wait.' },
        { id: 'b', label: 'Vial 08', desc: 'A purple room. A child draws eight doors on the wall.' },
        { id: 'c', label: 'Vial 84', desc: 'A stage. The crowd is cheering. You cannot find the exit.' },
      ],
      solution: 'b',
      hints: [
        'Your memories all involve the number 8 and a small purple room.',
        'The child drawing eight doors is you.',
        'Choose Vial 08.',
      ],
      successText: 'The vial empties into the bottle. The bottle now remembers being a bedroom.',
      rewardItem: 'memoryBottle',
      purpleClue: 'Vial 08 is labelled with your childhood nickname. No one here should know it.',
      panicSolved: 'You took your memory back. I was using that.',
    },
  ],
  collectibles: [
    { id: 'art-6-1', pos: [-10.4, 1.1, -5.4], zone: 'Lab', hint: 'On the fume cupboard shelf.' },
    { id: 'art-6-2', pos: [16.2, 0.4, 6.2], zone: 'Observation', hint: 'Under the observation chair.' },
    { id: 'art-6-3', pos: [-4.4, 1.05, -14.2], zone: 'Memory Vault', hint: 'On the vault cabinet.' },
  ],
  panicIntro: [
    'Careful. The floor is a suggestion here. So is the ceiling.',
    'You brought the bottle. I brought the laboratory. One of us is overprepared.',
  ],
  panicEvent: {
    afterPuzzle: 'l6-mix',
    title: 'PANIC EVENT — GRAVITY REVERSED',
    text: 'The lab turns over. Dust, glass and loose paper fall upward past your face. Somewhere below, a chair lands on the ceiling.',
    kind: 'gravity',
  },
  exitLine: 'The vault is open. Take the memory. Do not take the other two.',
  completionTitle: 'FLOOR 06 CLEARED',
  completionText: 'Your bottle now holds a memory: a child, a purple room, eight doors drawn in chalk.',
  tips: [
    'The purple ability reveals hidden writing on the observation glass.',
    'Read the lab notebook on the main bench.',
    'The memory vault needs the state sequence solved first.',
  ],
  dialogues: [
    {
      id: 'd6-scientist',
      speaker: 'Dr. Nadia Vex',
      intro: [
        { speaker: 'Dr. Vex', text: 'You are the subject. I mean — you are the visitor. Sorry. Forty years of notes and the vocabulary sticks.', clue: 'The lab studied a subject who is you.' },
        { speaker: 'Dr. Vex', text: 'The solvent is the purple one. Do not sniff it. It remembers you back.', flag: 'l6-met-vex' },
      ],
      questions: [
        {
          label: 'What is the experiment?',
          lines: [{ speaker: 'Dr. Vex', text: 'Eight rooms. One memory. We wanted to see whether a person could be reconstructed from the exits they chose.', clue: 'Each floor is a test of how you choose to leave.' }],
        },
        {
          label: 'Whose memory is in the vault?',
          lines: [{ speaker: 'Dr. Vex', text: 'Yours. The original one. Before the building. Before me, honestly.', flag: 'l6-memory-truth' }],
        },
        {
          label: 'Why did the lab close?',
          lines: [{ speaker: 'Dr. Vex', text: 'It did not. It went upstairs. It is still running. You are the eighth run.', clue: 'You are the eighth iteration of the experiment.' }],
        },
      ],
      outro: [{ speaker: 'Dr. Vex', text: 'If the floor turns over, hold on to the bottle. It knows which way is down.' }],
    },
    {
      id: 'd6-assistant',
      speaker: 'Lab Assistant',
      intro: [{ speaker: 'Assistant', text: 'Do not touch the observation glass with your hands. Touch it with your eyes. The purple kind.', clue: 'Reveal hidden writing on the observation glass with purple vision.' }],
      questions: [{ label: 'What is behind the glass?', lines: [{ speaker: 'Assistant', text: 'Room 404. We built a window into it. It looks back if you stand too close.', flag: 'l6-window' }] }],
      outro: [{ speaker: 'Assistant', text: 'The gravity thing is a feature. Please do not report it.' }],
    },
  ],
  build(b) {
    b.room({ x: 0, z: 0, w: 24, d: 18, h: 4.2, floor: 'tile', floorColor: '#4a5560', walls: 'metal', wallColor: '#3a4450', doors: [{ side: 'n', at: 12, width: 2.4 }, { side: 'e', at: 9, width: 2.4 }], zone: 'Lab' });
    b.room({ x: 18.5, z: 0, w: 11, d: 10, h: 4.0, floor: 'tile', floorColor: '#46505c', walls: 'metal', wallColor: '#3e4854', doors: [{ side: 'w', at: 5, width: 2.4 }], zone: 'Observation' });
    b.room({ x: 0, z: -15, w: 12, d: 10, h: 3.8, floor: 'concrete', floorColor: '#3a4450', walls: 'metal', wallColor: '#333c48', doors: [{ side: 's', at: 6, width: 2.4 }], zone: 'Memory Vault' });

    // lab benches
    [-7.4, -2.6, 2.2, 6.8].forEach((x, i) => {
      b.prop('desk', [x, 0, -1.2], 0, { color: '#3a4650' });
      b.prop('tank', [x + 0.9, 0, -3.4], 0, { color: i === 1 ? '#B44AFF' : '#35D9E8' });
      b.prop('machine', [x - 0.6, 0, 2.8], Math.PI, { color: '#35D9E8' });
      b.prop('terminal', [x, 1.02, -1.0], 0.1);
      b.prop('lamp', [x - 1.6, 0.84, -1.2], 0, { color: '#b8f0ff', scale: 0.7 });
    });
    b.prop('bench', [0, 0, 6.4], Math.PI);
    b.prop('cabinet', [-11.4, 0, 5.6], Math.PI / 2, { color: '#333c46' });
    b.prop('locker', [11.4, 0, 5.6], -Math.PI / 2);
    b.prop('locker', [11.4, 0, 6.4], -Math.PI / 2);
    b.prop('shelf', [-11.6, 0, -5.8], Math.PI / 2, { color: '#3b2a1c' });
    b.prop('shelf', [11.6, 0, -5.8], -Math.PI / 2, { color: '#3b2a1c' });
    b.prop('console', [0, 0, -1.2], 0, { color: '#35D9E8' });
    b.prop('machine', [8.8, 0, -6.4], 0.4);
    b.prop('crate', [-3.4, 0, 6.6], 0.3);
    b.prop('crate', [-2.8, 0, 6.8], -0.2);
    b.prop('plant', [9.6, 0, 6.4], 0);

    // observation chamber
    b.solid([13.2, 2.0, 0], [0.12, 3.2, 8.0], 'glass', { color: '#a8e0ff' });
    b.prop('chair', [16.0, 0.2, 0.4], Math.PI / 2, { color: '#3a4450' });
    b.prop('armchair', [21.0, 0, -2.4], -Math.PI / 2, { color: '#4a3a50' });
    b.prop('table', [16.8, 0, 3.4], 0.1, { color: '#3a4650' });
    b.prop('console', [18.5, 0, -3.8], Math.PI, { color: '#35D9E8' });
    b.prop('screen', [23.8, 1.7, 0], -Math.PI / 2, { variant: 1 });
    b.prop('terminal', [16.4, 0.9, 2.2], 0.4);
    b.prop('tank', [21.6, 0, 3.4], 0, { color: '#B44AFF' });

    // memory vault
    b.prop('shelf', [-4.6, 0, -19.4], 0, { color: '#3b2a1c' });
    b.prop('shelf', [0, 0, -19.4], 0, { color: '#3b2a1c' });
    b.prop('shelf', [4.6, 0, -19.4], 0, { color: '#3b2a1c' });
    b.prop('console', [0, 0, -17.6], Math.PI, { color: '#B44AFF' });
    b.prop('tank', [-4.0, 0, -12.0], 0, { color: '#B44AFF' });
    b.prop('tank', [4.0, 0, -12.0], 0, { color: '#35D9E8' });
    b.prop('cabinet', [-5.2, 0, -14.4], Math.PI / 2, { color: '#3b2414' });
    b.prop('chair', [0, 0.2, -13.6], Math.PI);

    b.light({ type: 'point', pos: [0, 3.6, 0], color: '#d8f8ff', intensity: 30, distance: 20 });
    b.light({ type: 'point', pos: [-7.4, 2.6, -1.2], color: '#8ae8ff', intensity: 10, distance: 8 });
    b.light({ type: 'point', pos: [6.8, 2.6, -1.2], color: '#b44aff', intensity: 10, distance: 8 });
    b.light({ type: 'point', pos: [-2.6, 2.6, 2.8], color: '#ff8ad8', intensity: 8, distance: 8 });
    b.light({ type: 'point', pos: [19, 2.8, 0], color: '#8ad8ff', intensity: 12, distance: 12 });
    b.light({ type: 'point', pos: [13.4, 2.0, 0], color: '#b44aff', intensity: 6, distance: 8 });
    b.light({ type: 'point', pos: [0, 3.0, -15], color: '#a070ff', intensity: 14, distance: 12 });
    b.light({ type: 'point', pos: [0, 2.6, -18], color: '#ff70d8', intensity: 7, distance: 8 });

    b.interact({ id: 'l6-samples', kind: 'puzzle', pos: [-7.4, 1.1, -1.2], label: 'Test the samples', puzzleId: 'l6-liquid', visual: 'bottle' });
    b.interact({ id: 'l6-mixer', kind: 'puzzle', pos: [-2.6, 1.1, -1.2], label: 'Use the mixing station', puzzleId: 'l6-mix', visual: 'console' });
    b.interact({ id: 'l6-glass', kind: 'puzzle', pos: [12.55, 1.7, 0], label: 'Read the observation glass (purple)', puzzleId: 'l6-writing', visual: 'note', hidden: true });
    b.interact({ id: 'l6-chamber', kind: 'puzzle', pos: [18.5, 1.15, -3.6], label: 'Cycle the observation chamber', puzzleId: 'l6-state', visual: 'console' });
    b.interact({ id: 'l6-flask-break', kind: 'break', pos: [15.8, 1.2, 4.6], label: 'a sealed sample flask', visual: 'bottle', clue: 'The flask contained a note: the purple writing is only visible in total darkness.' });
    b.interact({ id: 'l6-vault', kind: 'puzzle', pos: [0, 1.15, -17.4], label: 'Open the memory vault', puzzleId: 'l6-memory', visual: 'terminal' });
    b.interact({ id: 'l6-vex', kind: 'npc', pos: [6.4, 1.1, 4.6], label: 'Talk to Dr. Vex', dialogId: 'd6-scientist', visual: 'terminal' });
    b.interact({ id: 'l6-assistant', kind: 'npc', pos: [16.4, 1.1, 2.2], label: 'Talk to the assistant', dialogId: 'd6-assistant', visual: 'phone' });
    b.interact({ id: 'l6-exit', kind: 'exit', pos: [0, 1.3, -20.1], label: 'Enter the vault corridor', visual: 'exit' });
    b.interact({ id: 'l6-recharge', kind: 'recharge', pos: [-11.2, 1.2, -6.6], label: 'Recharge at the containment coil', visual: 'recharge' });
    b.interact({ id: 'l6-notebook', kind: 'inspect', pos: [2.2, 1.05, -1.0], label: 'Read the lab notebook', visual: 'note', clue: 'Notebook: solvent 8, memory 4, light 4. States: solid, liquid, gas, memory. "The eighth run is the last."' });
    b.interact({ id: 'l6-art-1', kind: 'artifact', pos: [-10.4, 1.1, -5.4], label: 'Take purple artifact', visual: 'artifact' });
    b.interact({ id: 'l6-art-2', kind: 'artifact', pos: [16.2, 0.4, 6.2], label: 'Take purple artifact', visual: 'artifact' });
    b.interact({ id: 'l6-art-3', kind: 'artifact', pos: [-4.4, 1.05, -14.2], label: 'Take purple artifact', visual: 'artifact', hidden: true });

    b.zone({ id: 'Lab', name: 'Lab', x: 0, z: 0, w: 24, d: 18 });
    b.zone({ id: 'Observation', name: 'Observation', x: 18.5, z: 0, w: 11, d: 10 });
    b.zone({ id: 'Memory Vault', name: 'Memory Vault', x: 0, z: -15, w: 12, d: 10 });
  },
};
