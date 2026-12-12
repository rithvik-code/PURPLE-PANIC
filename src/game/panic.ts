/** PANIC — the building's scripted, judgemental AI director. */

export type PanicCategory =
  | 'hello'
  | 'idle'
  | 'wrong'
  | 'repeat'
  | 'solved'
  | 'fast'
  | 'secret'
  | 'blockedExit'
  | 'pickup'
  | 'combineFail'
  | 'hint'
  | 'lowEnergy'
  | 'enter'
  | 'phone'
  | 'ending'
  | 'event';

const LINES: Record<PanicCategory, string[]> = {
  hello: [
    'Welcome, guest. Your chances of survival are statistically disappointing.',
    'Ah. You are awake. I was beginning to think the package had failed.',
    'Welcome to the Purple Complex. Please ignore the exit. It is decorative.',
    'You found the door. Adorable. Now find the one that works.',
  ],
  idle: [
    'Are we exploring or are you decorating the floor?',
    'I can wait. I am a building. Waiting is most of what I do.',
    'Standing still will not solve anything. I have tested this extensively.',
    'Take your time. The building is not going anywhere. You, however...',
    'You have been quiet for a while. Suspicious. Continue.',
  ],
  wrong: [
    'Interesting choice. Not a particularly intelligent one, but interesting.',
    'No. But I admire the confidence.',
    'Would you like me to pretend that was intentional?',
    'That was incorrect in a way I found almost artistic.',
    'Wrong. Try using the clue you walked past twice.',
  ],
  repeat: [
    'Are you seriously trying that again?',
    'The definition of panic is doing the same thing and expecting a different exit.',
    'Again? I could do this all night. I literally do.',
    'That button is not going to forgive you.',
  ],
  solved: [
    'That was suspiciously competent.',
    'Correct. I have logged this as a statistical anomaly.',
    'Well done. I hate it.',
    'You solved it. Please do not let it go to your head. It is a very small head.',
    'Fine. FINE. The next one is harder. I have made sure of it.',
  ],
  fast: [
    'That was suspiciously competent. I am reviewing the footage.',
    'Solved already? You are ruining the pacing of my monologue.',
    'Impressive. I will be adjusting the difficulty out of spite.',
  ],
  secret: [
    'Oh. You were not supposed to find that.',
    'That was hidden for a reason. Several reasons. All of them mine.',
    'Congratulations, you have discovered something I would rather you had not.',
    'Put that back. It is not load-bearing. It is just mine.',
  ],
  blockedExit: [
    'Congratulations! You have found the exit. Unfortunately, it is decorative.',
    'The exit is locked. It is also a lie. Two problems, one door.',
    'Doors need reasons to open. Find the reason.',
    'You cannot leave yet. The paperwork is incomplete. I am the paperwork.',
  ],
  pickup: [
    'You collect objects like a magpie with anxiety.',
    'Take it. It is not mine. It is definitely mine.',
    'That object has a history. Most of it is complaining about you.',
  ],
  combineFail: [
    'Those two objects have nothing in common except you holding them.',
    'No. Please stop introducing my belongings to each other.',
    'A bold combination. Wrong, but bold.',
    'Nothing happened. I want you to remember that I allowed that to happen.',
  ],
  hint: [
    'Asking for help? I will write that down in the file marked "character development".',
    'A hint. How generous of me. Do not expect a second one. Or do.',
    'Fine. One hint. Try to look surprised when it works.',
  ],
  lowEnergy: [
    'Your purple reserves are empty. Go stand near something that glows. You are good at that.',
    'No energy. No visions. No sympathy.',
    'The purple is tired. So am I. Mostly of you.',
  ],
  enter: [
    'The door recognises you. It is not happy about it.',
    'You are entering a restricted area. Restricted to people I dislike. Congratulations.',
    'Do try not to touch anything. Or do. I could use the entertainment.',
  ],
  phone: [
    'You are looking at the phone while standing in a haunted building. Priorities.',
    'That device is mine. I mean, it is yours. Technically. Emotionally, it is mine.',
    'The phone works. The signal does not. The building does not want to talk to anyone but me.',
  ],
  ending: [
    'So. You have made a decision. I will pretend to be surprised.',
    'Finally. An ending. I was worried we would be here forever.',
  ],
  event: [
    'Oh, good. You have triggered something.',
    'Please remain calm. Or do not. It makes absolutely no difference to me.',
    'This is not a bug. This is a feature with a dramatic entrance.',
    'You may hear a noise. That is normal. Everything here is normal.',
  ],
};

const pickCache = new Map<string, number>();

function pick(category: PanicCategory, avoidRepeat = true): string {
  const lines = LINES[category] ?? LINES.event;
  let i = Math.floor(Math.random() * lines.length);
  if (avoidRepeat) {
    const last = pickCache.get(category);
    if (lines.length > 1 && i === last) i = (i + 1) % lines.length;
    pickCache.set(category, i);
  }
  return lines[i];
}

export function panicLine(category: PanicCategory) {
  return pick(category);
}

const COOLDOWN = 9000;

export class PanicDirector {
  private lastSpoke = 0;
  private lastCategory = '';
  private counts: Record<string, number> = {};
  onSay?: (text: string, category: PanicCategory) => void;
  muted = false;

  reset() {
    this.lastSpoke = 0;
    this.counts = {};
    this.lastCategory = '';
  }

  /** Speak now if allowed. Returns the line, or null when on cooldown. */
  say(category: PanicCategory, opts: { force?: boolean; custom?: string; minGap?: number } = {}): string | null {
    const now = performance.now();
    const gap = opts.minGap ?? COOLDOWN;
    if (!opts.force && now - this.lastSpoke < gap) return null;
    if (!opts.force && category === this.lastCategory && Math.random() < 0.5) return null;
    this.counts[category] = (this.counts[category] ?? 0) + 1;
    const text = opts.custom ?? (category === 'repeat' || this.counts[category] > 1 ? pick(category) : pick(category));
    this.lastSpoke = now;
    this.lastCategory = category;
    this.onSay?.(text, category);
    return text;
  }

  /** Counts a mistake and escalates from "wrong" to "repeat". */
  mistake(): string | null {
    this.counts.wrong = (this.counts.wrong ?? 0) + 1;
    if (this.counts.wrong >= 3) {
      this.counts.wrong = 0;
      return this.say('repeat', { force: true });
    }
    return this.say('wrong');
  }

  notifySuccess(fast: boolean) {
    return this.say(fast ? 'fast' : 'solved', { force: fast, minGap: 4000 });
  }
}
