import type { LevelSpec } from '../types';

export const level5: LevelSpec = {
  id: 5,
  key: 'convention',
  name: 'The Fan Club',
  tagline: 'Everyone here knows you. No one can agree on how.',
  brief:
    'A convention for a band that never existed. Three fan groups, three versions of the same story, and merchandise printed with a symbol that is almost right.',
  objective: 'Expose the counterfeit, find the liar, and take the organizer\'s pass.',
  difficulty: 3,
  palette: {
    fog: '#1c1024',
    fogDensity: 0.023,
    ambient: '#a084b0',
    keyLight: '#ffc8e8',
    accent: '#FF4EAA',
    secondary: '#B44AFF',
  },
  music: { scale: [0, 2, 4, 7, 9], root: 110, tempo: 116, mood: 'euphoric', pad: 'warm' },
  spawn: [0, 0, 18.6],
  spawnYaw: 0,
  puzzles: [
    {
      id: 'l5-fake',
      type: 'choice',
      title: 'Identify The Counterfeit Merchandise',
      subtitle: 'Merch hall',
      prompt: 'Three shirts, three logos. Two sigils lean left. Which shirt is counterfeit?',
      options: [
        { id: 'a', label: 'Shirt 01 — left lean', desc: 'Printed sigil, cracked ink.' },
        { id: 'b', label: 'Shirt 02 — right lean', desc: 'Embroidered sigil. Thread is warm.' },
        { id: 'c', label: 'Shirt 03 — left lean', desc: 'Slightly wrong colour. Label says "official".' },
      ],
      solution: 'b',
      hints: [
        'Look at the sigil on your bottle. It leans left, like the stage poster.',
        'Two shirts match the real sigil. One is mirrored.',
        'Shirt 02 is counterfeit.',
      ],
      successText: 'The stall owner stares at you, then at the shirt, then at a point behind your head. "PANIC made those," she says.',
      rewardFlag: 'l5-fake',
      purpleClue: 'The counterfeit sigil glows. The real one is only ink.',
      panicSolved: 'You can tell my merchandise from forgeries. I am flattered. And exposed.',
    },
    {
      id: 'l5-liar',
      type: 'choice',
      title: 'Compare Contradictory Statements',
      subtitle: 'Fan groups',
      prompt: 'Three fans describe the night of the eighth show. One of them is not remembering. One of them is lying.',
      options: [
        { id: 'a', label: 'Juno — "The band played until the power failed."' },
        { id: 'b', label: 'Marek — "The band never arrived. We waited anyway."' },
        { id: 'c', label: 'Sable — "The singer was already inside the building when it closed."' },
      ],
      solution: 'a',
      hints: [
        'Interview all three fans. Their stories must agree on one detail.',
        'Juno says the band played. Marek says the band never arrived.',
        'Juno is lying. The band never played.',
      ],
      successText: 'Juno\'s smile slips half a centimetre. "You were always going to pick me," she says, in a voice that is not hers.',
      rewardFlag: 'l5-liar',
      purpleClue: 'All three fans have the same student ID number. It is your student ID number.',
      panicSolved: 'You found the liar. She was one of my better performances.',
    },
    {
      id: 'l5-poster',
      type: 'sequence',
      title: 'Reconstruct The Missing Poster',
      subtitle: 'Poster gallery',
      prompt: 'Four torn poster pieces. Rebuild the image from the background to the foreground.',
      options: [
        { id: 'a', label: 'The crowd' },
        { id: 'b', label: 'The stage' },
        { id: 'c', label: 'The sky' },
        { id: 'd', label: 'The singer' },
      ],
      solution: [2, 0, 1, 3],
      hints: [
        'A poster is built from the back to the front.',
        'Sky first, then crowd, then stage, then singer.',
        'Press sky, crowd, stage, singer.',
      ],
      successText: 'The poster completes itself. The singer has no face. Above the stage, the date reads 08/04/1984.',
      rewardFlag: 'l5-poster',
      purpleClue: 'The poster was printed today. The paper is still warm.',
      panicSolved: 'A completed poster. Now everyone will want one. This is a logistics nightmare.',
    },
    {
      id: 'l5-pass',
      type: 'choice',
      title: 'Obtain The Organizer\'s Access Pass',
      subtitle: 'Backstage lounge',
      prompt: 'The organizer left three passes in a drawer. Only one opens the lounge door.',
      options: [
        { id: 'a', label: 'GUEST — 0008', desc: 'Laminated. Photo is blank. Feels warm.' },
        { id: 'b', label: 'VENDOR — 04', desc: 'Expired. Sticker residue.' },
        { id: 'c', label: 'ORGANIZER — 888', desc: 'The lanyard is tied in a knot that cannot be untied.' },
      ],
      solution: 'a',
      hints: [
        'The number on your ticket is the number on the real pass.',
        'The guest pass is numbered 0008.',
        'Take GUEST — 0008.',
      ],
      successText: 'The pass opens the lounge. Inside, a chair is still warm and a microphone is still on.',
      rewardItem: 'membership',
      purpleClue: 'The pass photo fills in with the face of the person sitting behind you.',
      panicSolved: 'You took the guest pass. You have always been the guest.',
    },
    {
      id: 'l5-safe',
      type: 'keypad',
      title: 'The Organizer\'s Safe',
      subtitle: 'Backstage lounge',
      prompt: 'The safe wants an eight-digit membership number.',
      code: '00080008',
      hints: [
        'You are guest 0008. The club is also the complex.',
        'The number is repeated twice: 0008 0008.',
        'Enter 0 0 0 8 0 0 0 8.',
      ],
      successText: 'The safe clicks. Inside is a handwritten apology and a door out of this floor.',
      rewardFlag: 'l5-safe',
      purpleClue: 'The apology is signed with your name.',
      panicSolved: 'The safe was mine. The apology was sincere. Do not read too much into that.',
    },
  ],
  collectibles: [
    { id: 'art-5-1', pos: [11.4, 1.05, 5.2], zone: 'Merch Hall', hint: 'On the merchandise stall.' },
    { id: 'art-5-2', pos: [-11.4, 1.05, 10.2], zone: 'Poster Gallery', hint: 'Behind the poster stand.' },
    { id: 'art-5-3', pos: [0.4, 1.1, -4.2], zone: 'Stage', hint: 'On the convention stage.' },
  ],
  panicIntro: [
    'Welcome to the fan club. Attendance is mandatory. Enthusiasm is optional.',
    'Three fans, three stories, one of them truthful. I would not bet on you.',
  ],
  panicEvent: {
    afterPuzzle: 'l5-liar',
    title: 'PANIC EVENT — CONFLICTING ANNOUNCEMENTS',
    text: 'Every speaker in the hall starts announcing a different closing time. The crowd cheers at all of them. The announcements are all in your voice.',
    kind: 'voices',
  },
  exitLine: 'The lounge is open. The organizer left in a hurry. The organizer has your face.',
  completionTitle: 'FLOOR 05 CLEARED',
  completionText: 'You leave with a fan club card numbered 0008. It already has your photograph.',
  tips: [
    'Talk to all three fans before you decide who is lying.',
    'The correct sigil leans left, like the poster in the lobby.',
    'Purple vision reveals the counterfeit merch.',
  ],
  dialogues: [
    {
      id: 'd5-juno',
      speaker: 'Juno — Fan Club President',
      intro: [{ speaker: 'Juno', text: 'The band played until the power failed. I was there. I have the shirt, the ticket, the recording, and a very good memory.', flag: 'l5-i1', clue: 'Juno claims the band played until the power failed.' }],
      questions: [
        { label: 'What song did they close with?', lines: [{ speaker: 'Juno', text: 'The one without a name. You know it. Everyone knows it.', flag: 'l5-juno-song' }] },
        { label: 'Who was on stage?', lines: [{ speaker: 'Juno', text: 'Four of them. Five, towards the end. Something came out of the back.', flag: 'l5-juno-five' }] },
      ],
      outro: [{ speaker: 'Juno', text: 'You look exactly like the singer. Has anyone told you that? No? Interesting.' }],
    },
    {
      id: 'd5-marek',
      speaker: 'Marek — Archivist',
      intro: [{ speaker: 'Marek', text: 'The band never arrived. The poster was printed anyway. We waited outside until morning. It was a beautiful show, in a way.', flag: 'l5-i2', clue: 'Marek says the band never arrived; the crowd waited anyway.' }],
      questions: [
        { label: 'How many were waiting?', lines: [{ speaker: 'Marek', text: 'Eight. Always eight. We counted because the number felt important.', flag: 'l5-eight-waiting' }] },
        { label: 'Did anyone go inside?', lines: [{ speaker: 'Marek', text: 'One. The one who printed the poster. They came out forty years later. Or they have not come out yet.', flag: 'l5-organizer' }] },
      ],
      outro: [{ speaker: 'Marek', text: 'Check the poster gallery. Two sigils lean left. One does not.' }],
    },
    {
      id: 'd5-sable',
      speaker: 'Sable — Volunteer',
      intro: [{ speaker: 'Sable', text: 'The singer was already inside when they locked the building. They locked it from the inside. That is the part nobody prints.', flag: 'l5-i3', clue: 'Sable says the singer was inside the building when it was locked.' }],
      questions: [
        { label: 'Who locked the building?', lines: [{ speaker: 'Sable', text: 'The building did. It has a name now. We are not supposed to use it.', flag: 'l5-panic-named' }] },
        { label: 'Where did the singer go?', lines: [{ speaker: 'Sable', text: 'Up. Eight floors up. They turned the whole place into a stage and forgot to write an ending.', flag: 'l5-eight-floors' }] },
      ],
      outro: [{ speaker: 'Sable', text: 'If PANIC offers you a membership, take it. It is easier than the alternative.' }],
    },
  ],
  build(b) {
    b.room({ x: 0, z: 6, w: 28, d: 24, h: 8, floor: 'concrete', floorColor: '#3f3448', walls: 'concrete', wallColor: '#2e2438', doors: [{ side: 'e', at: 18, width: 2.4 }], zone: 'Convention Hall' });
    b.room({ x: 18.5, z: 14, w: 8, d: 9, h: 3.6, floor: 'carpet', floorColor: '#442536', walls: 'fabric', wallColor: '#3a2030', doors: [{ side: 'w', at: 4.5, width: 2.4 }], zone: 'Backstage Lounge' });

    // stage at north
    b.prop('stage', [0, 0, -3.4], 0, { color: '#FF4EAA' });
    b.solid([0, 4.2, -7.2], [14, 6.4, 0.3], 'concrete', { color: '#1a1024' });
    b.prop('truss', [-7.6, 0, -5.4], 0.1);
    b.prop('truss', [7.6, 0, -5.4], -0.1);
    b.prop('speaker', [-6.6, 0, -0.6], 0.2);
    b.prop('speaker', [6.6, 0, -0.6], -0.2);
    b.prop('crowd', [0, 0, 6], 0, { variant: 4 });
    b.prop('crowd', [-10, 0, 2], 0, { variant: 5 });

    // stalls
    b.prop('stall', [-11.0, 0, 8.0], Math.PI / 2, { color: '#FF4EAA' });
    b.prop('stall', [11.0, 0, 8.0], -Math.PI / 2, { color: '#35D9E8' });
    b.prop('stall', [-11.0, 0, 13.0], Math.PI / 2, { color: '#B44AFF' });
    b.prop('stall', [11.0, 0, 13.0], -Math.PI / 2, { color: '#FF4EAA' });
    b.prop('stall', [-4.0, 0, 16.6], Math.PI, { color: '#B44AFF' });
    b.prop('stall', [4.0, 0, 16.6], Math.PI, { color: '#35D9E8' });
    b.prop('shelf', [-13.2, 0, 4.0], Math.PI / 2, { color: '#3b2a1c' });

    // poster gallery west
    b.prop('poster', [-13.85, 2.2, -1.0], Math.PI / 2, { variant: 1 });
    b.prop('poster', [-13.85, 2.2, 2.0], Math.PI / 2, { variant: 0 });
    b.prop('poster', [-13.85, 2.2, 5.0], Math.PI / 2, { variant: 0 });
    b.prop('poster', [-13.85, 2.2, 11.0], Math.PI / 2, { variant: 1 });
    b.prop('screen', [13.85, 1.8, -1.0], -Math.PI / 2, { variant: 1 });
    b.prop('screen', [-13.85, 1.8, 14.0], Math.PI / 2, { variant: 1 });
    b.prop('bench', [-8.0, 0, 3.0], 0.2);
    b.prop('bench', [8.0, 0, 3.0], -0.2);
    b.prop('table', [-2.4, 0, 11.0], 0.3, { color: '#4a2e1c' });
    b.prop('chair', [-2.4, 0.2, 12.1], Math.PI);
    b.prop('plant', [0, 0, -0.6], 0);
    b.prop('rug', [0, 0.02, 9.0], 0, { color: '#4a1c34' });

    // backstage lounge
    b.prop('sofa', [18.5, 0, 17.4], Math.PI, { color: '#5a2438' });
    b.prop('table', [18.5, 0, 14.6], 0, { color: '#4a2e1c' });
    b.prop('armchair', [15.2, 0, 12.4], Math.PI / 2, { color: '#5a2a3a' });
    b.prop('cabinet', [21.6, 0, 12.4], -Math.PI / 2, { color: '#3b2414' });
    b.prop('mirror', [22.2, 1.5, 16.0], -Math.PI / 2);
    b.prop('lamp', [18.5, 0.84, 14.6], 0, { color: '#ffb0d0' });
    b.prop('screen', [15.15, 1.5, 16.8], Math.PI / 2, { variant: 0 });
    b.prop('decor', [21.9, 1.2, 14.6], -Math.PI / 2, { variant: 0 });

    b.light({ type: 'point', pos: [0, 5.6, 4], color: '#ff9ad8', intensity: 34, distance: 22 });
    b.light({ type: 'point', pos: [0, 4.4, -2.6], color: '#b44aff', intensity: 30, distance: 16 });
    b.light({ type: 'point', pos: [-10, 3.4, 8], color: '#ffb0e8', intensity: 14, distance: 11 });
    b.light({ type: 'point', pos: [10, 3.4, 8], color: '#8ae8ff', intensity: 14, distance: 11 });
    b.light({ type: 'point', pos: [0, 3.0, 12.4], color: '#c090ff', intensity: 14, distance: 13 });
    b.light({ type: 'point', pos: [18.5, 2.8, 14], color: '#ffb8d8', intensity: 9, distance: 9 });
    b.light({ type: 'point', pos: [13.8, 2.2, 16.6], color: '#b44aff', intensity: 5, distance: 6 });

    b.interact({ id: 'l5-merch', kind: 'puzzle', pos: [-11.0, 1.25, 8.0], label: 'Inspect the merchandise', puzzleId: 'l5-fake', visual: 'poster' });
    b.interact({ id: 'l5-juno', kind: 'npc', pos: [-4.4, 1.1, 10.6], label: 'Interview Juno', dialogId: 'd5-juno', visual: 'phone' });
    b.interact({ id: 'l5-marek', kind: 'npc', pos: [3.6, 1.1, 10.2], label: 'Interview Marek', dialogId: 'd5-marek', visual: 'terminal' });
    b.interact({ id: 'l5-sable', kind: 'npc', pos: [0.4, 1.1, 13.4], label: 'Interview Sable', dialogId: 'd5-sable', visual: 'phone' });
    b.interact({ id: 'l5-liar', kind: 'puzzle', pos: [-13.6, 1.5, 5.0], label: 'Compare the statements', puzzleId: 'l5-liar', visual: 'note' });
    b.interact({ id: 'l5-poster', kind: 'puzzle', pos: [-13.4, 1.5, 11.0], label: 'Rebuild the poster', puzzleId: 'l5-poster', visual: 'poster' });
    b.interact({ id: 'l5-drawer', kind: 'puzzle', pos: [21.6, 1.2, 12.6], label: 'Search the drawer', puzzleId: 'l5-pass', visual: 'pass' });
    b.interact({ id: 'l5-safe', kind: 'puzzle', pos: [22.1, 1.5, 16.4], label: 'Open the organizer safe', puzzleId: 'l5-safe', visual: 'switch' });
    b.interact({ id: 'l5-exit', kind: 'exit', pos: [18.5, 1.3, 18.4], label: 'Leave through the lounge door', visual: 'exit' });
    b.interact({ id: 'l5-recharge', kind: 'recharge', pos: [13.8, 1.2, 16.6], label: 'Recharge at the light rig', visual: 'recharge' });
    b.interact({ id: 'l5-art-1', kind: 'artifact', pos: [11.4, 1.05, 5.2], label: 'Take purple artifact', visual: 'artifact' });
    b.interact({ id: 'l5-art-2', kind: 'artifact', pos: [-11.4, 1.05, 10.2], label: 'Take purple artifact', visual: 'artifact' });
    b.interact({ id: 'l5-art-3', kind: 'artifact', pos: [0.4, 1.1, -4.2], label: 'Take purple artifact', visual: 'artifact', hidden: true });
    b.interact({ id: 'l5-museum-door', kind: 'museum', pos: [14.4, 1.2, 14.0], label: 'Open the unmarked door', visual: 'door' });
    b.interact({ id: 'l5-note', kind: 'inspect', pos: [11.0, 1.3, 13.0], label: 'Read the vendor sign', visual: 'note', clue: '"Official merchandise only. Sigil leans left. Forgeries will be asked to leave, loudly."' });

    b.zone({ id: 'Convention Hall', name: 'Convention Hall', x: 0, z: 6, w: 28, d: 24 });
    b.zone({ id: 'Backstage Lounge', name: 'Backstage Lounge', x: 18.5, z: 14, w: 8, d: 9 });
  },
};
