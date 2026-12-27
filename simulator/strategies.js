/**************************************

STRATEGIES:
How a simulated player plays. A strategy has three parts:
- aim:   how often your photo lands the story going on in the park (0 to 1).
         The rivals land theirs RIVAL_STORY_CHANCE of the time (35%).
- spend: what you do with your money, between photos.
- slant: how you lean your news, between photos (it's free).

Write one as a preset's name, or as a spec: "aim=0.5,spend=balanced,slant=greedy".
A slant can also be a number to hold, e.g. "slant=-0.3".

**************************************/

import * as E from '../src/game/Economy.js';

/* ---------- Spending ---------- */

const covered = (e, market) => e.networks.some((n) => n.markets.has(market.index));

const uncoveredMarket = (e) =>
  e.markets
    .filter((m) => !e.player.markets.has(m.index) && !covered(e, m))
    .sort((a, b) => b.population - a.population)[0];

// The market with the least buzz competing for each person in it
const leastContestedMarket = (e) => {
  const competition = (m) =>
    e.networks.filter((n) => n.markets.has(m.index)).reduce((sum, n) => sum + n.buzz, 0) /
    m.population;
  return e.markets
    .filter((m) => !e.player.markets.has(m.index))
    .sort((a, b) => competition(a) - competition(b))[0];
};

const purchase = {
  market: (e) => {
    const market = uncoveredMarket(e) ?? leastContestedMarket(e);
    return market && { price: E.MARKET_PRICE, buy: () => e.buyMarket(e.player, market.index) };
  },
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

/**
 * Spend down to `reserve`: first on markets no one covers (if `rush`), then on
 * the cheapest of the `kinds` allowed (or always the `favourite`, if it's allowed).
 */
const spender =
  ({ kinds, reserve = E.RIVAL_CASH_RESERVE, rush = true, favourite = null }) =>
  (e) => {
    for (;;) {
      const spare = e.player.money - reserve;
      const uncovered = rush && kinds.includes('market') && uncoveredMarket(e);
      if (uncovered) {
        if (spare < E.MARKET_PRICE || !e.buyMarket(e.player, uncovered.index)) return;
        continue;
      }
      const options = kinds.map((kind) => ({ kind, ...purchase[kind](e) })).filter((o) => o.buy);
      if (!options.length) return;
      const pick =
        options.find((o) => o.kind === favourite) ?? options.sort((a, b) => a.price - b.price)[0];
      if (spare < pick.price || !pick.buy()) return;
    }
  };

export const SPEND = {
  balanced: spender({ kinds: ['market', 'engagement', 'quality'] }), // the same as the rivals
  'land-grab': spender({ kinds: ['market', 'engagement', 'quality'], reserve: 0 }),
  saver: spender({ kinds: ['market', 'engagement', 'quality'], reserve: 100 }),
  markets: spender({ kinds: ['market'] }),
  engagement: spender({ kinds: ['market', 'engagement', 'quality'], favourite: 'engagement' }),
  quality: spender({ kinds: ['market', 'engagement', 'quality'], favourite: 'quality' }),
  'no-markets': spender({ kinds: ['engagement', 'quality'] }),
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

/* ---------- Presets ---------- */

export const PRESETS = {
  mirror: 'aim=0.35,spend=balanced,slant=drift', // plays exactly like a rival
  sharpshooter: 'aim=0.65,spend=balanced,slant=drift',
  slacker: 'aim=0.1,spend=balanced,slant=drift',
  hoarder: 'aim=0.35,spend=none,slant=drift',
  'land-grab': 'aim=0.35,spend=land-grab,slant=drift',
  saver: 'aim=0.35,spend=saver,slant=drift',
  'markets-only': 'aim=0.35,spend=markets,slant=drift',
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
};

/** Turn a preset's name or a spec into { name, aim, spend, slant }. */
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
  return { name: text, aim, spend, slant };
}
