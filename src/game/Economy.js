/**************************************

ECONOMY:
The attention economy. You and three rival networks compete, on equal terms,
for the viewers of a (slowly growing) country.

It's turn-based: nothing changes between photos. Every photo you take is a turn,
and every network plays it by the same rules:
- everyone's buzz fades a little (yesterday's news) and the population grows,
- every network pays for a photo,
- a photo gains buzz for every peep it draws to the TV
  (yours: whatever your broadcast draws; a rival's: the luck of its shot),
- every network gets paid for every million viewers it holds.

The country is divided into markets (regions, each with its own mix of
people and beliefs), and every network reaches all of them. Each person's
attention is split between the networks by their pull, where not watching
anything counts as a slice too.

Networks can also invest their money (prices rise with every level):
- engagement: a steady pull on viewers that never fades, like buzz that's
  always there. It wins over people who'd otherwise watch nothing.
- quality: the most devoted of a network's viewers pay it a subscription.

People have ideologies (see Ideology.js), and prefer news that agrees with
them: a network's pull on each person is scaled by how close its positions
are to theirs. What people watch changes what they believe, and vice versa.

People also belong to coloured groups (see Groups.js), and prefer news that
casts their group as the victim, rather than the aggressor.

**************************************/

import {
  ISSUES,
  AUDIENCE_CAPTURE,
  DEVOTION,
  MEDIA_INFLUENCE,
  affinity,
  leftRight,
  makeMarketLean,
  makePeople,
  moveToward,
  positionsFor,
  shiftSlant,
  socialInfluence,
} from './Ideology.js';
import {
  FRAMING_CAPTURE,
  GROUPS,
  framingWanted,
  groupShares,
  makeMarketMix,
  moveFramingToward,
  neutralFraming,
  pickGroup,
  shiftFraming,
  victimhood,
} from './Groups.js';

// The country
export const STARTING_POPULATION = 335_893_238; // USA, give or take
export const POPULATION_GROWTH_PER_TURN = 250_000;

// Markets: the country's regions, by relative size. Change this to change
// how many there are and how the population is distributed between them,
// e.g. [5, 3, 2] for three regions of 50%, 30% and 20%.
export const MARKET_WEIGHTS = Array(10).fill(1);
// Rivals only invest if they'd still have this much left over, for photos
export const RIVAL_CASH_RESERVE = 10;

// The attention economy (the same for every network)
export const TUNED_OUT_BUZZ = 100; // the pull of "not watching anything"
export const BUZZ_KEPT_PER_TURN = 0.85; // so 15% of every network's buzz fades each turn
export const BUZZ_PER_WATCHER = 8; // each peep a broadcast draws to the TV

// Money (the same for every network)
export const STARTING_MONEY = 10;
export const PHOTO_COST = 1;
export const PAY_PER_MILLION_VIEWERS = 0.05;

// Investments (the same for every network). Each level costs more than the last.
export const ENGAGEMENT_PULL_PER_LEVEL = 15; // steady buzz, that never fades
export const ENGAGEMENT_BASE_PRICE = 25;
export const SUBSCRIBERS_PER_QUALITY_LEVEL = 0.02; // of a network's viewers
export const MAX_SUBSCRIBER_SHARE = 0.4;
export const SUBSCRIPTION_PER_MILLION_SUBSCRIBERS = 0.5; // per turn
export const QUALITY_BASE_PRICE = 30;
export const PRICE_GROWTH_PER_LEVEL = 1.5;

// How often a rival's photo lands the story that's going on in the park.
// It then draws as many watchers as that story draws for you (see storyWatchers).
export const RIVAL_STORY_CHANCE = 0.35;

// The competition (all fictional)
// Each starts with its own slant, from -1 (left) to +1 (right); you start in the centre.
const RIVALS = [
  { name: 'Daily Gasp', color: 0xe0a030, lean: -0.6 },
  { name: 'Clickbait 24', color: 0x4fa3e0, lean: 0 },
  { name: 'Outrage Network', color: 0xb070e0, lean: 0.6 },
];

const makeNetwork = ({ lean = 0, ...props }) => ({
  positions: positionsFor(lean, 0.05), // on every issue: its slant
  framing: neutralFraming(), // each group: aggressor (-1) to victim (+1)
  buzz: 0,
  money: STARTING_MONEY,
  engagement: 0, // levels invested
  quality: 0,
  ...props,
});

const totalWeight = MARKET_WEIGHTS.reduce((sum, weight) => sum + weight, 0);
const makeMarkets = () =>
  MARKET_WEIGHTS.map((weight, index) => {
    const lean = makeMarketLean();
    const mix = makeMarketMix(); // its share of each group
    const people = makePeople(lean); // a sample, each standing in for population / people.length
    for (const person of people) person.group = pickGroup(mix);
    return {
      index,
      share: weight / totalWeight, // of the whole country
      population: (STARTING_POPULATION * weight) / totalWeight,
      lean,
      people,
    };
  });

export class Economy {
  markets = makeMarkets();
  turn = 0;

  /**
   * How many watchers the story currently going on in the park draws to the TV.
   * Each stage of the game sets it (see setStoryWatchers), so rivals chase the
   * same stories you do.
   */
  storyWatchers = 0;

  /** You first, then the rivals. */
  networks = [
    makeNetwork({ name: null, isPlayer: true, color: 0xffffff }),
    ...RIVALS.map((rival) => makeNetwork({ ...rival, isPlayer: false })),
  ];

  /**
   * Listeners get (event, amount, network) for
   * 'charge', 'population', 'buzz', 'payout', 'purchase' (amount: the price),
   * 'engagement' & 'quality' (amount: the new level), 'slant' (amount: -1 left or +1 right),
   * 'framing' (amount: the group recast) and 'ideas' (beliefs & portrayals moved).
   */
  #listeners = new Set();

  onChange(listener) {
    this.#listeners.add(listener);
  }

  #emit(event, amount, network) {
    for (const listener of this.#listeners) listener(event, amount, network);
  }

  get player() {
    return this.networks[0];
  }

  get rivals() {
    return this.networks.slice(1);
  }

  /** The whole country's population */
  get population() {
    return this.markets.reduce((sum, market) => sum + market.population, 0);
  }

  /** Your money */
  get money() {
    return this.player.money;
  }

  /**
   * You took a photo: that's a turn. The world moves on, and the rivals take
   * their photos too. Your own buzz & pay come at the end of your broadcast
   * (addBuzz & payout). Money may go negative: the show must go on.
   */
  takeTurn() {
    this.turn++;

    for (const network of this.networks) network.buzz *= BUZZ_KEPT_PER_TURN;
    this.#invalidate();
    for (const market of this.markets)
      market.population += POPULATION_GROWTH_PER_TURN * market.share;
    this.#emit('population', POPULATION_GROWTH_PER_TURN);

    for (const network of this.networks) this.#charge(network);

    // The rivals' photos, then their pay
    for (const rival of this.rivals) {
      const watchers = Math.random() < RIVAL_STORY_CHANCE ? this.storyWatchers : 0;
      this.#addBuzz(rival, watchers);
    }
    this.#spreadIdeas();
    for (const rival of this.rivals) this.#payout(rival);

    for (const rival of this.rivals) this.#rivalSpends(rival);
  }

  /**
   * Rivals spend what they can spare (keeping RIVAL_CASH_RESERVE for photos)
   * on whichever is cheaper: engagement or quality.
   */
  #rivalSpends(rival) {
    for (;;) {
      const options = ['engagement', 'quality']
        .filter(
          (kind) => kind === 'engagement' || this.subscriberShare(rival) < MAX_SUBSCRIBER_SHARE,
        )
        .map((kind) => ({ kind, price: this.investPrice(rival, kind) }))
        .sort((a, b) => a.price - b.price);
      const cheapest = options[0];
      if (rival.money - RIVAL_CASH_RESERVE < cheapest.price || !this.invest(rival, cheapest.kind))
        return;
    }
  }

  #charge(network) {
    network.money -= PHOTO_COST;
    this.#emit('charge', PHOTO_COST, network);
  }

  #addBuzz(network, watchers) {
    if (watchers <= 0) return;
    const buzz = watchers * BUZZ_PER_WATCHER;
    network.buzz += buzz;
    this.#invalidate();
    this.#emit('buzz', buzz, network);
  }

  #payout(network) {
    const earnings =
      (this.viewersOf(network) / 1e6) * PAY_PER_MILLION_VIEWERS +
      (this.subscribersOf(network) / 1e6) * SUBSCRIPTION_PER_MILLION_SUBSCRIBERS;
    if (earnings < 0.005) return;
    network.money += earnings;
    this.#emit('payout', earnings, network);
  }

  /**
   * The number of people in `market` watching `network`, or with no network,
   * watching nothing.
   */
  viewersIn(market, network) {
    return market.population * (this.#audience()[market.index].shares.get(network) ?? 0);
  }

  /*
   * Who watches what. Each person splits their attention between the networks
   * and watching nothing, by each network's pull on them: its pull, scaled by
   * how much they agree with it, and by how it casts their group.
   * (Cached until something changes.)
   */
  #audienceCache = null;

  #invalidate() {
    this.#audienceCache = null;
  }

  #audience() {
    this.#audienceCache ??= this.markets.map((market) => {
      const networks = this.networks;
      const pulls = networks.map((n) => this.pullOf(n));
      const shares = new Map([[null, 0], ...networks.map((n) => [n, 0])]);
      // Each network's viewers in each group, as a share of the market
      const byGroup = new Map(networks.map((n) => [n, GROUPS.map(() => 0)]));
      const each = 1 / market.people.length;
      for (const person of market.people) {
        const weights = networks.map(
          (n, i) => pulls[i] * affinity(person, n) * victimhood(person, n),
        );
        const total = weights.reduce((sum, w) => sum + w, TUNED_OUT_BUZZ);
        person.watching = weights.map((w) => w / total); // (in the order of `networks`)
        networks.forEach((n, i) => {
          shares.set(n, shares.get(n) + person.watching[i] * each);
          byGroup.get(n)[person.group] += person.watching[i] * each;
        });
        shares.set(null, shares.get(null) + (TUNED_OUT_BUZZ / total) * each);
      }
      return { shares, byGroup };
    });
    return this.#audienceCache;
  }

  /** The share of a network's viewers in each group. */
  audienceMixOf(network) {
    const totals = GROUPS.map(() => 0);
    this.#audience().forEach(({ byGroup }, m) => {
      byGroup.get(network).forEach((share, g) => (totals[g] += share * this.markets[m].population));
    });
    const sum = totals.reduce((a, b) => a + b, 0);
    return sum > 0 ? totals.map((t) => t / sum) : groupShares();
  }

  /**
   * How the news casts each group, as the people watching it see it: every
   * network's portrayal, weighted by how many watch it. From -1 (aggressor) to +1 (victim).
   */
  get portrayals() {
    const sums = GROUPS.map(() => 0);
    let watched = 0;
    this.#audience().forEach(({ shares }, m) => {
      const population = this.markets[m].population;
      for (const network of this.networks) {
        const viewers = shares.get(network) * population;
        network.framing.forEach((f, g) => (sums[g] += f * viewers));
        watched += viewers;
      }
    });
    return sums.map((sum) => (watched > 0 ? sum / watched : 0));
  }

  /** Each group's share of the whole population. */
  get groupShares() {
    const totals = GROUPS.map(() => 0);
    for (const { person, weight } of this.#everyone()) totals[person.group] += weight;
    return totals.map((t) => t / this.population);
  }

  /** Cast a group as more of a victim (+1) or more of an aggressor (-1). Free, any time. */
  shiftFraming(network, group, direction) {
    shiftFraming(network.framing, group, direction);
    this.#invalidate();
    this.#emit('framing', group, network);
  }

  /**
   * A turn of ideas spreading: people drift toward the news they watch and
   * toward their like-minded neighbours, and networks toward their audience.
   */
  #spreadIdeas() {
    const audiences = new Map(
      this.networks.map((n) => [
        n,
        { sum: Array(ISSUES.length).fill(0), groups: GROUPS.map(() => 0), weight: 0 },
      ]),
    );
    this.#audience().forEach((_, m) => {
      const market = this.markets[m];
      for (const person of market.people) {
        this.networks.forEach((network, i) => {
          const watching = person.watching[i];
          moveToward(person.positions, network.positions, MEDIA_INFLUENCE * watching);
          const tally = audiences.get(network);
          const weight = (watching ** DEVOTION * market.population) / market.people.length;
          person.positions.forEach((p, k) => (tally.sum[k] += p * weight));
          tally.groups[person.group] += weight;
          tally.weight += weight;
        });
      }
      socialInfluence(market.people);
    });
    // Networks drift toward their devoted viewers' beliefs, and toward casting them as the victims
    for (const [network, { sum, groups, weight }] of audiences) {
      if (weight <= 0) continue;
      moveToward(
        network.positions,
        sum.map((s) => s / weight),
        AUDIENCE_CAPTURE,
      );
      moveFramingToward(
        network.framing,
        framingWanted(groups.map((g) => g / weight)),
        FRAMING_CAPTURE,
      );
    }
    this.#invalidate();
    this.#emit('ideas', 0, null);
  }

  /** A network's overall slant: -1 (left) to +1 (right). */
  slantOf(network) {
    return leftRight(network.positions);
  }

  /** Lean a network's news left (-1) or right (+1). Free, any time. */
  shiftSlant(network, direction) {
    shiftSlant(network.positions, direction);
    this.#invalidate();
    this.#emit('slant', direction, network);
  }

  /** Every person in the sample, with how many real people they stand for. */
  *#everyone() {
    for (const market of this.markets)
      for (const person of market.people)
        yield { person, weight: market.population / market.people.length };
  }

  /** The share of the population in each of `bins` slices of the left-right spectrum. */
  ideologyHistogram(bins) {
    const counts = Array(bins).fill(0);
    for (const { person, weight } of this.#everyone()) {
      const x = (leftRight(person.positions) + 1) / 2;
      counts[Math.min(bins - 1, Math.floor(x * bins))] += weight;
    }
    return counts.map((count) => count / this.population);
  }

  /** The country's average ideology, and how spread out it is (standard deviation). */
  get ideology() {
    let sum = 0;
    let sumSquares = 0;
    for (const { person, weight } of this.#everyone()) {
      const x = leftRight(person.positions);
      sum += x * weight;
      sumSquares += x * x * weight;
    }
    const mean = sum / this.population;
    return { mean, polarization: Math.sqrt(Math.max(0, sumSquares / this.population - mean ** 2)) };
  }

  /** How strongly a network pulls in viewers: its buzz, plus the steady pull of its engagement. */
  pullOf(network) {
    return network.buzz + network.engagement * ENGAGEMENT_PULL_PER_LEVEL;
  }

  /** The share of a network's viewers devoted enough to subscribe. */
  subscriberShare(network) {
    return Math.min(MAX_SUBSCRIBER_SHARE, network.quality * SUBSCRIBERS_PER_QUALITY_LEVEL);
  }

  /** The number of people subscribed to a network. */
  subscribersOf(network) {
    return Math.floor(this.viewersOf(network) * this.subscriberShare(network));
  }

  /** The price of a network's next level of 'engagement' or 'quality'. */
  investPrice(network, kind) {
    const base = kind === 'engagement' ? ENGAGEMENT_BASE_PRICE : QUALITY_BASE_PRICE;
    return Math.round(base * PRICE_GROWTH_PER_LEVEL ** network[kind]);
  }

  /** Whether `network` could invest in another level of `kind` right now. */
  canInvest(network, kind) {
    if (kind === 'quality' && this.subscriberShare(network) >= MAX_SUBSCRIBER_SHARE) return false;
    return network.money >= this.investPrice(network, kind);
  }

  /** Invest in another level of 'engagement' or 'quality'. Returns whether it could. */
  invest(network, kind) {
    if (!this.canInvest(network, kind)) return false;
    const price = this.investPrice(network, kind);
    network.money -= price;
    network[kind]++;
    this.#invalidate();
    this.#emit('purchase', price, network);
    this.#emit(kind, network[kind], network);
    return true;
  }

  /** The number of people watching a network (or, with no network, watching nothing). */
  viewersOf(network) {
    return Math.floor(this.markets.reduce((sum, m) => sum + this.viewersIn(m, network), 0));
  }

  get viewers() {
    return this.viewersOf(this.player);
  }

  /** Your broadcast drew `watchers` peeps to the TV. */
  addBuzz(watchers) {
    this.#addBuzz(this.player, watchers);
  }

  /** Get paid for the viewers you hold right now. */
  payout() {
    this.#payout(this.player);
  }
}

/** Called by each stage of the game: the size of the story now going on in the park. */
export const setStoryWatchers = (scene, watchers) => {
  if (scene.economy) scene.economy.storyWatchers = watchers;
};

export const formatMoney = (amount) => `${amount < 0 ? '-' : ''}$${Math.abs(amount).toFixed(2)}`;

export const formatMillions = (count) => `${(count / 1e6).toFixed(1)}M`;
