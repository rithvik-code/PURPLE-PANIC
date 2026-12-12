export type ItemDef = {
  id: string;
  name: string;
  icon: 'bottle' | 'ticket' | 'book' | 'key' | 'card' | 'pass' | 'artifact' | 'note' | 'map' | 'record' | 'crystal';
  desc: string;
  lore?: string;
  combinable?: boolean;
};

export const ITEMS: Record<string, ItemDef> = {
  bottle: {
    id: 'bottle',
    name: 'Purple Bottle',
    icon: 'bottle',
    desc: 'A heavy glass bottle filled with slow purple light. It is warm. It hums in a low, patient note.',
    lore: 'No label. No cork. No visible opening.',
    combinable: true,
  },
  ticket: {
    id: 'ticket',
    name: 'Undated Ticket',
    icon: 'ticket',
    desc: 'A stiff paper ticket for a concert that never happened. Section 8. Row 4. Seat 4.',
    lore: 'The barcode moves when you do not look at it.',
    combinable: true,
  },
  book: {
    id: 'book',
    name: 'Mysterious Book',
    icon: 'book',
    desc: 'A leather book with a purple sigil burned into the cover. Page 108 is folded over.',
    lore: '"THE EXIT IS LYING" is written in the margin in three different hands.',
    combinable: true,
  },
  key: {
    id: 'key',
    name: 'Reception Key',
    icon: 'key',
    desc: 'A brass key with a fob reading 404. The brass is warm, as if someone just put it down.',
    combinable: true,
  },
  accessCard: {
    id: 'accessCard',
    name: 'Purple Access Card',
    icon: 'card',
    desc: 'A purple staff card. The photograph on it shows a corridor you have not walked yet.',
    combinable: true,
  },
  recording: {
    id: 'recording',
    name: 'Audio Recording',
    icon: 'record',
    desc: 'A concert recording that begins with a crowd cheering and ends with a single voice saying your name.',
    combinable: true,
  },
  manuscript: {
    id: 'manuscript',
    name: 'Secret Manuscript',
    icon: 'note',
    desc: 'Loose pages describing an experiment with eight rooms and one prisoner. The prisoner is not named.',
    combinable: true,
  },
  travelMap: {
    id: 'travelMap',
    name: 'Travel Map',
    icon: 'map',
    desc: 'An airport map with eight destinations circled in purple pencil. All eight circles sit on the same runway.',
    combinable: true,
  },
  membership: {
    id: 'membership',
    name: 'Fan Club Card',
    icon: 'pass',
    desc: 'Fan Club Card number 0008. The photo is blank, but the laminated surface is warm.',
    combinable: true,
  },
  memoryBottle: {
    id: 'memoryBottle',
    name: 'Memory Bottle',
    icon: 'bottle',
    desc: 'The same bottle. Now it holds a memory: a child in a purple room, drawing doors on a wall.',
    combinable: true,
  },
  coreKey: {
    id: 'coreKey',
    name: 'Core Key',
    icon: 'crystal',
    desc: 'A key made of condensed purple light. It was formed when the bottle, the ticket and the map agreed.',
    combinable: false,
  },
  guestbookPage: {
    id: 'guestbookPage',
    name: 'Guest Register Page',
    icon: 'note',
    desc: 'A torn register page. Room 404 is listed eight times, all on the same night, all in different handwriting.',
    combinable: false,
  },
  setlist: {
    id: 'setlist',
    name: 'Setlist Fragment',
    icon: 'note',
    desc: 'A setlist with five songs. The fourth is crossed out and replaced with the word PANIC.',
    combinable: true,
  },
  posterFragment: {
    id: 'posterFragment',
    name: 'Poster Fragment',
    icon: 'note',
    desc: 'Half a concert poster. The missing half shows where the stage door is.',
    combinable: true,
  },
  page108: {
    id: 'page108',
    name: 'Page 108',
    icon: 'note',
    desc: 'A single page torn from a large book. It shows a library map with one room that does not exist.',
    combinable: false,
  },
  luggageTag: {
    id: 'luggageTag',
    name: 'Luggage Tag',
    icon: 'note',
    desc: 'Tag PP-08. Destination printed twice, in two different fonts.',
    combinable: true,
  },
  boardingPass: {
    id: 'boardingPass',
    name: 'Boarding Pass',
    icon: 'pass',
    desc: 'Gate 8, seat 4A. No destination. The barcode reads like a heartbeat.',
    combinable: true,
  },
  backstagePass: {
    id: 'backstagePass',
    name: 'Backstage Pass',
    icon: 'pass',
    desc: 'Laminated, purple, slightly sticky. It grants access to anywhere the holder is not wanted.',
    combinable: false,
  },
  artifact: {
    id: 'artifact',
    name: 'Purple Artifact',
    icon: 'artifact',
    desc: 'A shard of purple glass. It remembers being part of something larger.',
    combinable: false,
  },
};

export const COMBINE_RECIPES: { a: string; b: string; result: string; text: string }[] = [
  {
    a: 'bottle',
    b: 'recording',
    result: 'memoryBottle',
    text: 'PANIC: Bottled audio. How very sentimental. I will allow it.',
  },
  {
    a: 'ticket',
    b: 'travelMap',
    result: 'coreKey',
    text: 'PANIC: A ticket and a map. Congratulations, you have invented travel. The Core will open.',
  },
  {
    a: 'bottle',
    b: 'manuscript',
    result: 'memoryBottle',
    text: 'PANIC: The bottle drinks the manuscript. Of course it does.',
  },
];

export const ACHIEVEMENTS: { id: string; name: string; desc: string }[] = [
  { id: 'first-step', name: 'Checking In', desc: 'Complete Level 01 — The Impossible Hotel.' },
  { id: 'encore', name: 'Encore', desc: 'Complete Level 02 — Concert Gone Wrong.' },
  { id: 'read-it', name: 'Please Read The Room', desc: 'Complete Level 03 — The Book That Hates You.' },
  { id: 'lost-luggage', name: 'Lost Luggage', desc: 'Complete Level 04 — Wrong Destination.' },
  { id: 'fan-service', name: 'Certified Fan', desc: 'Complete Level 05 — The Fan Club.' },
  { id: 'lab-rat', name: 'Lab Rat', desc: 'Complete Level 06 — Bottle Lab.' },
  { id: 'sysadmin', name: 'Systems Administrator', desc: 'Complete Level 07 — Offline.' },
  { id: 'the-exit-lies', name: 'The Exit Is Lying', desc: 'Reach an ending in the Purple Dimension.' },
  { id: 'collector', name: 'Curator', desc: 'Find 10 hidden purple artifacts.' },
  { id: 'unseen', name: 'Unseen', desc: 'Discover something with the purple ability.' },
  { id: 'no-hints', name: 'Self-Taught', desc: 'Finish a level without buying a hint.' },
  { id: 'all-endings', name: 'All The Doors', desc: 'See all three endings.' },
];
