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

The country is divided into markets, and a network can only win viewers in
the markets it has access to. Every network starts in a market of its own,
and can expand into more by buying them.
In each market, a network's slice of the people is its share of the buzz of
all the networks there, where not watching anything counts as a slice too.
People in markets no network reaches have no coverage.

Networks can also invest their money (prices rise with every level):
- engagement: a steady pull on viewers that never fades, like buzz that's
  always there. It wins over people who'd otherwise watch nothing.
- quality: the most devoted of a network's viewers pay it a subscription.

People have ideologies (see Ideology.js), and prefer news that agrees with
them: a network's pull on each person is scaled by how close its positions
are to theirs. What people watch changes what they believe, and vice versa.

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

// The country
export const STARTING_POPULATION = 335_893_238; // USA, give or take
export const POPULATION_GROWTH_PER_TURN = 250_000;

// Markets: the country's subdivisions, by relative size. Change this to change
// how many markets there are and how the population is distributed between
// them, e.g. [5, 3, 2] for three markets of 50%, 30% and 20%.
export const MARKET_WEIGHTS = Array(10).fill(1);
// Every network starts with access to one market: you the 1st, the rivals the 2nd, 3rd...
// Buying access to another market costs:
export const MARKET_PRICE = 40;
// Rivals only buy a market if they'd still have this much left over, for photos
export const RIVAL_CASH_RESERVE = 10;

// The attention economy (the same for every network)
export const TUNED_OUT_BUZZ = 100; // the pull of "not watching anything"
export const BUZZ_KEPT_PER_TURN = 0.85; // so 15% of every network's buzz fades each turn
export const BUZZ_PER_WATCHER = 8; // each peep a broadcast draws to the TV

// Money (the same for every network)
export const STARTING_MONEY = 10;
export const PHOTO_COST = 1;
export const PAY_PER_MILLION_VIEWERS = 0.5;

// Investments (the same for every network). Each level costs more than the last.
export const ENGAGEMENT_PULL_PER_LEVEL = 15; // steady buzz, that never fades
export const ENGAGEMENT_BASE_PRICE = 25;
export const SUBSCRIBERS_PER_QUALITY_LEVEL = 0.02; // of a network's viewers
export const MAX_SUBSCRIBER_SHARE = 0.4;
export const SUBSCRIPTION_PER_MILLION_SUBSCRIBERS = 5; // per turn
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
    return {
      index,
      share: weight / totalWeight, // of the whole country
      population: (STARTING_POPULATION * weight) / totalWeight,
      lean,
      people: makePeople(lean), // a sample, each standing in for population / people.length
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
  ].map((network, i) => ({
    ...network,
    markets: new Set([i % MARKET_WEIGHTS.length]), // indices of the markets it has access to
  }));

  /**
   * Listeners get (event, amount, network) for
   * 'charge', 'population', 'buzz', 'payout', 'purchase' (amount: the price),
   * 'market' (amount: the market's index), 'engagement' & 'quality' (amount: the new level),
   * 'slant' (amount: -1 left or +1 right) and 'ideas' (people's beliefs moved).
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
   * Rivals spend what they can spare (keeping RIVAL_CASH_RESERVE for photos):
   * first on any market no one covers yet, then on whichever is cheapest of
   * another market, engagement or quality.
   */
  #rivalSpends(rival) {
    for (;;) {
      const spare = rival.money - RIVAL_CASH_RESERVE;
      const market = this.#bestMarketFor(rival);
      if (market && !this.#covered(market)) {
        if (spare < MARKET_PRICE || !this.buyMarket(rival, market.index)) return;
        continue;
      }
      const options = [
        market && { price: MARKET_PRICE, buy: () => this.buyMarket(rival, market.index) },
        {
          price: this.investPrice(rival, 'engagement'),
          buy: () => this.invest(rival, 'engagement'),
        },
        this.subscriberShare(rival) < MAX_SUBSCRIBER_SHARE && {
          price: this.investPrice(rival, 'quality'),
          buy: () => this.invest(rival, 'quality'),
        },
      ].filter(Boolean);
      const cheapest = options.sort((a, b) => a.price - b.price)[0];
      if (spare < cheapest.price || !cheapest.buy()) return;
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
   * watching nothing (only counted in markets some network reaches).
   */
  viewersIn(market, network) {
    const audience = this.#audience()[market.index];
    if (!audience) return 0; // no coverage
    return market.population * (audience.shares.get(network) ?? 0);
  }

  /*
   * Who watches what. Each person splits their attention between the networks
   * in their market and watching nothing, by each network's pull on them: its
   * pull, scaled by how much they agree with it. (Cached until something changes.)
   */
  #audienceCache = null;

  #invalidate() {
    this.#audienceCache = null;
  }

  #audience() {
    this.#audienceCache ??= this.markets.map((market) => {
      const present = this.networks.filter((n) => n.markets.has(market.index));
      if (present.length === 0) return null;
      const pulls = present.map((n) => this.pullOf(n));
      const shares = new Map([[null, 0], ...present.map((n) => [n, 0])]);
      const each = 1 / market.people.length;
      for (const person of market.people) {
        const weights = present.map((n, i) => pulls[i] * affinity(person, n));
        const total = weights.reduce((sum, w) => sum + w, TUNED_OUT_BUZZ);
        person.watching = weights.map((w) => w / total); // (in the order of `present`)
        present.forEach((n, i) => shares.set(n, shares.get(n) + person.watching[i] * each));
        shares.set(null, shares.get(null) + (TUNED_OUT_BUZZ / total) * each);
      }
      return { present, shares };
    });
    return this.#audienceCache;
  }

  /**
   * A turn of ideas spreading: people drift toward the news they watch and
   * toward their like-minded neighbours, and networks toward their audience.
   */
  #spreadIdeas() {
    const audiences = new Map(
      this.networks.map((n) => [n, { sum: Array(ISSUES.length).fill(0), weight: 0 }]),
    );
    this.#audience().forEach((audience, m) => {
      const market = this.markets[m];
      if (audience) {
        for (const person of market.people) {
          audience.present.forEach((network, i) => {
            const watching = person.watching[i];
            moveToward(person.positions, network.positions, MEDIA_INFLUENCE * watching);
            const tally = audiences.get(network);
            const weight = (watching ** DEVOTION * market.population) / market.people.length;
            person.positions.forEach((p, k) => (tally.sum[k] += p * weight));
            tally.weight += weight;
          });
        }
      }
      socialInfluence(market.people);
    });
    for (const [network, { sum, weight }] of audiences) {
      if (weight > 0)
        moveToward(
          network.positions,
          sum.map((s) => s / weight),
          AUDIENCE_CAPTURE,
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

  /** The number of people in markets no network reaches. */
  get noCoverage() {
    return Math.floor(
      this.markets
        .filter((m) => !this.networks.some((n) => n.markets.has(m.index)))
        .reduce((sum, m) => sum + m.population, 0),
    );
  }

  /** Whether `network` could buy access to market `index` right now. */
  canBuyMarket(network, index) {
    return !!this.markets[index] && !network.markets.has(index) && network.money >= MARKET_PRICE;
  }

  /** Buy `network` access to market `index`. Returns whether it could. */
  buyMarket(network, index) {
    if (!this.canBuyMarket(network, index)) return false;
    network.money -= MARKET_PRICE;
    this.#emit('purchase', MARKET_PRICE, network);
    this.grantMarket(network, index);
    return true;
  }

  /**
   * Where a rival would expand to: the biggest market no one covers, or failing
   * that, the one with the least buzz competing for it (per person).
   */
  #bestMarketFor(network) {
    const options = this.markets.filter((m) => !network.markets.has(m.index));
    const competition = (m) =>
      this.networks.filter((n) => n.markets.has(m.index)).reduce((sum, n) => sum + n.buzz, 0);
    const uncovered = options.filter((m) => competition(m) === 0 && !this.#covered(m));
    if (uncovered.length) return uncovered.sort((a, b) => b.population - a.population)[0];
    return options.sort((a, b) => competition(a) / a.population - competition(b) / b.population)[0];
  }

  #covered(market) {
    return this.networks.some((n) => n.markets.has(market.index));
  }

  /** Give a network access to another market. */
  grantMarket(network, index) {
    if (network.markets.has(index) || !this.markets[index]) return;
    network.markets.add(index);
    this.#invalidate();
    this.#emit('market', index, network);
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
