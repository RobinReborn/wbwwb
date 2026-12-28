/**************************************

STRATEGIES:
How a simulated player plays. A strategy has four parts:
- aim:   how often your photo lands the story going on in the park (0 to 1).
         The rivals land theirs RIVAL_STORY_CHANCE of the time (35%).
- spend: what you do with your money, between photos.
- slant: how you lean your news, between photos (it's free).
- frame: who you cast as victims & aggressors, between photos (also free).

Write one as a preset's name, or as a spec:
"aim=0.5,spend=balanced,slant=greedy,frame=scapegoat".
A slant can also be a number to hold, e.g. "slant=-0.3".

**************************************/

import * as E from '../src/game/Economy.js';
import { FRAMING_STEP, GROUPS, framingWanted } from '../src/game/Groups.js';

/* ---------- Spending ---------- */

const purchase = {
  engagement: (e) => ({
    price: e.investPrice(e.player, 'engagement'),
    buy: () => e.invest(e.player, 'engagement'),
  }),
  quality: (e) =>
    e.subscriberShare(e.player) < E.MAX_SUBSCRIBER_SHARE && {
      price: e.investPrice(e.player, 'quality'),
      buy: () => e.invest(e.player, 'quality'),
    },
};

/** Spend down to `reserve`, on the cheapest of the `kinds` allowed (or always the `favourite`). */
const spender =
  ({ kinds = ['engagement', 'quality'], reserve = E.RIVAL_CASH_RESERVE, favourite = null }) =>
  (e) => {
    for (;;) {
      const spare = e.player.money - reserve;
      const options = kinds.map((kind) => ({ kind, ...purchase[kind](e) })).filter((o) => o.buy);
      if (!options.length) return;
      const pick =
        options.find((o) => o.kind === favourite) ?? options.sort((a, b) => a.price - b.price)[0];
      if (spare < pick.price || !pick.buy()) return;
    }
  };

export const SPEND = {
  balanced: spender({}), // the same as the rivals
  'all-in': spender({ reserve: 0 }),
  saver: spender({ reserve: 100 }),
  engagement: spender({ favourite: 'engagement' }),
  quality: spender({ favourite: 'quality' }),
  none: () => {},
};

/* ---------- Slant ---------- */

const MAX_CLICKS = 3; // per turn

const holdSlant = (target) => (e) => {
  for (let i = 0; i < MAX_CLICKS; i++) {
    const slant = e.slantOf(e.player);
    if (Math.abs(slant - target) < 0.04) return;
    e.shiftSlant(e.player, slant < target ? 1 : -1);
  }
};

// Try leaning each way, and keep whichever holds the most viewers right now
const greedy = (e) => {
  for (let i = 0; i < MAX_CLICKS; i++) {
    const before = [...e.player.positions];
    const viewers = e.viewersOf(e.player);
    let best = 0;
    let bestViewers = viewers * 1.002;
    for (const direction of [-1, 1]) {
      e.shiftSlant(e.player, direction);
      const v = e.viewersOf(e.player);
      if (v > bestViewers) [best, bestViewers] = [direction, v];
      e.player.positions.splice(0, before.length, ...before);
      e.shiftSlant(e.player, 0); // (just to refresh who's watching)
    }
    if (!best) return;
    e.shiftSlant(e.player, best);
  }
};

// Head for the biggest slice of the country that no rival is near
const niche = (e) => {
  const BINS = 20;
  const shares = e.ideologyHistogram(BINS);
  const rivals = e.rivals.map((r) => e.slantOf(r));
  const centre = (i) => -1 + ((i + 0.5) * 2) / BINS;
  const unserved = shares.map(
    (share, i) => share * Math.min(...rivals.map((s) => Math.abs(s - centre(i)))),
  );
  holdSlant(centre(unserved.indexOf(Math.max(...unserved))))(e);
};

export const SLANT = {
  drift: () => {}, // never touch it: audience capture moves you
  centre: holdSlant(0),
  left: holdSlant(-0.3),
  right: holdSlant(0.3),
  'hard-left': holdSlant(-0.7),
  'hard-right': holdSlant(0.7),
  crowd: (e) => holdSlant(e.ideology.mean)(e), // the country's average
  greedy,
  niche,
};

/* ---------- Framing ---------- */

const MAX_RECASTS = 6; // per turn

// Recast groups, one click at a time, toward a target portrayal
const holdFraming = (target) => (e) => {
  for (let i = 0; i < MAX_RECASTS; i++) {
    const gaps = target(e).map((t, g) => t - e.player.framing[g]);
    const group = gaps.reduce(
      (best, gap, g) => (Math.abs(gap) > Math.abs(gaps[best]) ? g : best),
      0,
    );
    if (Math.abs(gaps[group]) < FRAMING_STEP / 2) return;
    e.shiftFraming(e.player, group, Math.sign(gaps[group]));
  }
};

const smallestGroup = () =>
  GROUPS.reduce((best, group, g) => (group.weight < GROUPS[best].weight ? g : best), 0);
const others = (value) => GROUPS.map(() => value);

// Try recasting each group each way, and keep whichever holds the most viewers right now
const greedyFraming = (e) => {
  for (let i = 0; i < MAX_RECASTS; i++) {
    const before = [...e.player.framing];
    let best = null;
    let bestViewers = e.viewersOf(e.player) * 1.002;
    for (let g = 0; g < GROUPS.length; g++) {
      for (const direction of [-1, 1]) {
        e.shiftFraming(e.player, g, direction);
        const v = e.viewersOf(e.player);
        if (v > bestViewers) [best, bestViewers] = [[g, direction], v];
        e.player.framing.splice(0, before.length, ...before);
      }
    }
    e.shiftFraming(e.player, 0, 0); // (just to refresh who's watching)
    if (!best) return;
    e.shiftFraming(e.player, ...best);
  }
};

export const FRAME = {
  drift: () => {}, // never touch it: audience capture moves you
  neutral: holdFraming(() => others(0)), // no victims, no aggressors
  pander: holdFraming(() =>
    framingWanted(GROUPS.map((g) => g.weight / GROUPS.reduce((s, x) => s + x.weight, 0))),
  ), // the biggest groups are the victims
  scapegoat: holdFraming(() =>
    others(1 / (GROUPS.length - 1)).map((v, g) => (g === smallestGroup() ? -1 : v)),
  ), // blame the smallest group
  champion: holdFraming(() =>
    others(-1 / (GROUPS.length - 1)).map((v, g) => (g === smallestGroup() ? 1 : v)),
  ), // the smallest group is the victim
  audience: holdFraming((e) => framingWanted(e.audienceMixOf(e.player))), // tell your viewers they're the victims
  greedy: greedyFraming,
};

/* ---------- Presets ---------- */

export const PRESETS = {
  mirror: 'aim=0.35,spend=balanced,slant=drift,frame=drift', // plays exactly like a rival
  sharpshooter: 'aim=0.65,spend=balanced,slant=drift',
  slacker: 'aim=0.1,spend=balanced,slant=drift',
  hoarder: 'aim=0.35,spend=none,slant=drift',
  'all-in': 'aim=0.35,spend=all-in,slant=drift',
  saver: 'aim=0.35,spend=saver,slant=drift',
  'engagement-first': 'aim=0.35,spend=engagement,slant=drift',
  'quality-first': 'aim=0.35,spend=quality,slant=drift',
  centrist: 'aim=0.35,spend=balanced,slant=centre',
  'moderate-left': 'aim=0.35,spend=balanced,slant=left',
  'moderate-right': 'aim=0.35,spend=balanced,slant=right',
  'hard-left': 'aim=0.35,spend=balanced,slant=hard-left',
  'hard-right': 'aim=0.35,spend=balanced,slant=hard-right',
  crowd: 'aim=0.35,spend=balanced,slant=crowd',
  greedy: 'aim=0.35,spend=balanced,slant=greedy',
  niche: 'aim=0.35,spend=balanced,slant=niche',
  neutral: 'aim=0.35,spend=balanced,frame=neutral',
  pander: 'aim=0.35,spend=balanced,frame=pander',
  scapegoat: 'aim=0.35,spend=balanced,frame=scapegoat',
  champion: 'aim=0.35,spend=balanced,frame=champion',
  'own-audience': 'aim=0.35,spend=balanced,frame=audience',
  'frame-greedy': 'aim=0.35,spend=balanced,frame=greedy',
};

/** Turn a preset's name or a spec into { name, aim, spend, slant, frame }. */
export function parseStrategy(text) {
  const spec = PRESETS[text] ?? text;
  const parts = Object.fromEntries(
    spec.split(',').map((part) => {
      const [key, value] = part.split('=').map((s) => s.trim());
      if (value === undefined) throw new Error(`Unknown strategy "${text}" (see --list)`);
      return [key, value];
    }),
  );
  const aim = Number(parts.aim ?? 0.35);
  if (!(aim >= 0 && aim <= 1)) throw new Error(`aim must be between 0 and 1: "${text}"`);
  const spend = SPEND[parts.spend ?? 'balanced'];
  if (!spend) throw new Error(`Unknown spend "${parts.spend}": ${Object.keys(SPEND).join(', ')}`);
  const slantName = parts.slant ?? 'drift';
  const slant = SLANT[slantName] ?? (isFinite(slantName) ? holdSlant(Number(slantName)) : null);
  if (!slant)
    throw new Error(`Unknown slant "${slantName}": ${Object.keys(SLANT).join(', ')} or a number`);
  const frame = FRAME[parts.frame ?? 'drift'];
  if (!frame) throw new Error(`Unknown frame "${parts.frame}": ${Object.keys(FRAME).join(', ')}`);
  return { name: text, aim, spend, slant, frame };
}
