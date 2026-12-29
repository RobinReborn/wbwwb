/**************************************

ECONOMY:
The attention economy. Four networks compete, on equal terms, for the
viewers of a (slowly growing) country. You start out watching one of them,
and work your way up (see Career.js): until your level lets you control a
part of your network, it runs itself, just like the rivals.

It's turn-based: nothing changes between turns. Every photo you take (or, as
a viewer, every broadcast you watch) is a turn, and every network plays it
by the same rules:
- everyone's buzz fades a little (yesterday's news) and the population grows,
- every network pays for its hosts' photos (and yours, if you take them),
- a photo gains buzz for every peep it draws to the TV
  (yours: whatever your broadcast draws; a host's: the luck of their shot),
- every network gets paid for every million viewers it holds.

The country is divided into markets (regions, each with its own mix of
people and beliefs), and every network reaches all of them. Each person's
attention is split between the networks by their pull, where not watching
anything counts as a slice too.

Networks can also invest their money (prices rise with every level):
- engagement: a steady pull on viewers that never fades, like buzz that's
  always there. It wins over people who'd otherwise watch nothing.
- quality: the most devoted of a network's viewers pay it a subscription.
- hosts: another photo every turn (and another photo to pay for).

People have ideologies (see Ideology.js), and prefer news that agrees with
them: a network's pull on each person is scaled by how close its positions
are to theirs. What people watch changes what they believe, and vice versa.

People also belong to coloured groups (see Groups.js), and prefer news that
casts their group as the victim, rather than the aggressor.

And every network is a listed company (see Investors.js): investors want a
steady profit, and sell, lowering its share price, when it isn't making one.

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
import { averageProfit, closeTurn, makeStock } from './Investors.js';
import {
  Career,
  DIVIDEND,
  EMPLOYEE,
  GOOD_PHOTOS_FOR_HOST,
  HOST,
  INVESTOR,
  INVESTOR_WEALTH,
  OWNER,
  PREMIUM_PRICE,
  SHARE_BUZZ,
  VIEWER,
} from './Career.js';

// The country
export const STARTING_POPULATION = 335_893_238; // USA, give or take
export const POPULATION_GROWTH_PER_TURN = 250_000;

// Markets: the country's regions, by relative size. Change this to change
// how many there are and how the population is distributed between them,
// e.g. [5, 3, 2] for three regions of 50%, 30% and 20%.
export const MARKET_WEIGHTS = Array(10).fill(1);
// Networks that run themselves only invest if they'd still have this much left over, for photos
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
export const HOST_BASE_PRICE = 30; // to hire another host
export const MAX_HOSTS = 5;
export const PRICE_GROWTH_PER_LEVEL = 1.5;

// How often a host's photo lands the story that's going on in the park.
// It then draws as many watchers as that story draws for you (see storyWatchers).
export const RIVAL_STORY_CHANCE = 0.35;

// The networks (all fictional). Each starts with one host, and its own slant,
// from -1 (left) to +1 (right). You start out watching the first.
const NETWORKS = [
  { name: 'Peep News', color: 0xffffff, lean: 0 },
  { name: 'Daily Gasp', color: 0xe0a030, lean: -0.6 },
  { name: 'Clickbait 24', color: 0x4fa3e0, lean: 0 },
  { name: 'Outrage Network', color: 0xb070e0, lean: 0.6 },
];

const makeNetwork = ({ lean = 0, ...props }) => ({
  positions: positionsFor(lean, 0.05), // on every issue: its slant
  framing: neutralFraming(), // each group: aggressor (-1) to victim (+1)
  stock: makeStock(), // its share price, and the profits investors judge it on
  buzz: 0,
  money: STARTING_MONEY,
  engagement: 0, // levels invested
  quality: 0,
  hosts: 1, // each takes a photo every turn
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

  networks = NETWORKS.map(makeNetwork);

  /** Your level, your own money, and the networks you watch, work for or control. */
  career = new Career(this.networks[0]);

  /**
   * Listeners get (event, amount, network) for
   * 'charge', 'population', 'buzz', 'payout', 'purchase' (amount: the price),
   * 'engagement', 'quality' & 'hosts' (amount: the new level), 'slant' (amount: -1 left or +1 right),
   * 'framing' (amount: the group recast), 'ideas' (beliefs & portrayals moved),
   * 'stock' (amount: the share price's move, as a fraction),
   * 'wallet' (amount: the change in your own money), 'career' (amount: your level),
   * 'broadcast' (amount: how many peeps your photo drew to the TV; network: yours)
   * and 'control' (amount: the price; network: the network you bought).
   */
  #listeners = new Set();

  onChange(listener) {
    this.#listeners.add(listener);
  }

  #emit(event, amount, network) {
    for (const listener of this.#listeners) listener(event, amount, network);
  }

  /** The network your controls act on (see Career: home, or focus). */
  get player() {
    return this.career.focus;
  }

  /** Every other network. */
  get rivals() {
    return this.networks.filter((network) => network !== this.player);
  }

  /** The whole country's population */
  get population() {
    return this.markets.reduce((sum, market) => sum + market.population, 0);
  }

  /** Your own money */
  get money() {
    return this.career.wallet;
  }

  /**
   * A turn: you took a photo (or, as a viewer, watched a broadcast). The world
   * moves on, and every network's hosts take their photos. If you take photos,
   * your network's buzz & pay come at the end of your broadcast (addBuzz &
   * payout). Money may go negative: the show must go on.
   */
  takeTurn() {
    // Investors judge every network on the turn just gone (its profit: pay, less photos)
    if (this.turn > 0)
      for (const network of this.networks) {
        const change = closeTurn(network.stock);
        if (change) this.#emit('stock', change, network);
      }
    this.turn++;

    for (const network of this.networks) network.buzz *= BUZZ_KEPT_PER_TURN;
    this.#invalidate();
    for (const market of this.markets)
      market.population += POPULATION_GROWTH_PER_TURN * market.share;
    this.#emit('population', POPULATION_GROWTH_PER_TURN);

    const { career } = this;
    const yourPhoto = (network) => network === career.home && career.takesPhotos;
    for (const network of this.networks)
      this.#charge(network, network.hosts + (yourPhoto(network) ? 1 : 0));

    // The hosts' photos, your wage, then everyone's pay (but yours, after your broadcast)
    for (const network of this.networks) {
      let watchers = 0;
      for (let i = 0; i < network.hosts; i++)
        if (Math.random() < RIVAL_STORY_CHANCE) watchers += this.storyWatchers;
      this.#addBuzz(network, watchers);
    }
    this.#payWages();
    this.#spreadIdeas();
    for (const network of this.networks) if (!yourPhoto(network)) this.#payout(network);

    // Networks you don't run spend for themselves
    for (const network of this.networks) if (!career.runs(network)) this.#managementSpends(network);
    career.sharedThisTurn = false;
  }

  /**
   * A network's management spends what it can spare (keeping RIVAL_CASH_RESERVE
   * for photos) on whichever is cheapest: engagement, quality, or (if it's
   * making enough to pay for their photos) another host.
   */
  #managementSpends(network) {
    for (;;) {
      const options = ['engagement', 'quality', 'hosts']
        .filter((kind) => this.canInvest(network, kind, Infinity))
        .filter((kind) => kind !== 'hosts' || averageProfit(network.stock) > 2 * PHOTO_COST)
        .map((kind) => ({ kind, price: this.investPrice(network, kind) }))
        .sort((a, b) => a.price - b.price);
      const cheapest = options[0];
      if (
        !cheapest ||
        network.money - RIVAL_CASH_RESERVE < cheapest.price ||
        !this.invest(network, cheapest.kind)
      )
        return;
    }
  }

  #charge(network, photos) {
    if (photos <= 0) return;
    const cost = PHOTO_COST * photos;
    network.money -= cost;
    network.stock.turnProfit -= cost;
    this.#emit('charge', cost, network);
  }

  /** Money from `network` to you (or, with no network, from your day job). */
  #pay(network, amount) {
    if (amount <= 0) return;
    if (network) {
      network.money -= amount;
      network.stock.turnProfit -= amount; // (a wage is a cost; a dividend isn't, see takeDividend)
    }
    this.#earn(amount);
  }

  #earn(amount) {
    this.career.wallet += amount;
    this.#emit('wallet', amount, null);
    const { career } = this;
    if (career.level === OWNER && career.reached < INVESTOR && career.wallet >= INVESTOR_WEALTH)
      this.#promote(INVESTOR);
  }

  #spend(amount) {
    this.career.wallet -= amount;
    this.#emit('wallet', -amount, null);
  }

  #promote(level) {
    const { career } = this;
    career.level = level;
    career.reached = Math.max(career.reached, level);
    this.#emit('career', level, career.home);
  }

  #payWages() {
    const { career } = this;
    const [from, wage] = career.wage;
    this.#pay(from, wage);
    if (career.level === VIEWER && career.premium) {
      if (career.wallet < PREMIUM_PRICE) {
        career.premium = false;
        this.#emit('career', career.level, career.home);
      } else {
        this.#spend(PREMIUM_PRICE);
        career.home.money += PREMIUM_PRICE;
        career.home.stock.turnProfit += PREMIUM_PRICE;
      }
    }
  }

  /* ---------- Your career (see Career.js) ---------- */

  /** As a viewer: change channel. */
  watch(network) {
    const { career } = this;
    if (career.level !== VIEWER || network === career.home) return;
    career.home = career.focus = network;
    career.premium = false; // (a subscription is to a channel)
    this.#invalidate();
    this.#emit('career', career.level, network);
  }

  /** As a viewer: share the story on your channel (once a turn). */
  share() {
    const { career } = this;
    if (career.level !== VIEWER || career.sharedThisTurn) return false;
    career.sharedThisTurn = true;
    career.home.buzz += SHARE_BUZZ;
    this.#invalidate();
    this.#emit('buzz', SHARE_BUZZ, career.home);
    return true;
  }

  /** As a viewer: subscribe to premium on your channel (or stop). */
  setPremium(on) {
    const { career } = this;
    if (career.level !== VIEWER) return;
    career.premium = on && career.wallet >= PREMIUM_PRICE;
    this.#emit('career', career.level, career.home);
  }

  /**
   * As a viewer: decide the media is boring, and get a job at the channel you
   * watch (or, if you've had one, go back to work there).
   */
  getJob() {
    const { career } = this;
    if (career.level !== VIEWER) return;
    career.employer ??= career.home;
    career.reached = Math.max(career.reached, EMPLOYEE);
    this.switchLevel(EMPLOYEE);
  }

  /** Switch to any level you've reached: back down, or up again. */
  switchLevel(level) {
    const { career } = this;
    if (level === career.level || level < VIEWER || level > career.reached) return false;
    career.level = level;
    career.premium = false;
    career.selected = null;
    // At work, you're at your employer's (as a viewer, you keep watching it, to start with)
    if (career.employer) career.home = career.employer;
    career.focus = career.home;
    this.#invalidate();
    this.#emit('career', level, career.home);
    return true;
  }

  /** Buy control of a network (as a host: your own; as an investor: any). */
  buyControl(network) {
    const { career } = this;
    if (!career.canBuy(network)) return false;
    const price = career.buyoutPrice(network);
    this.#spend(price);
    career.controlled.add(network);
    this.#emit('control', price, network);
    if (career.level === HOST) this.#promote(OWNER);
    else career.focus = network;
    this.#emit('career', career.level, network);
    return true;
  }

  /** Pay yourself a dividend, out of the money of a network you control. */
  canTakeDividend(network) {
    return this.career.controlled.has(network) && network.money >= DIVIDEND;
  }

  takeDividend(network) {
    if (!this.canTakeDividend(network)) return false;
    network.money -= DIVIDEND;
    this.#emit('dividend', DIVIDEND, network);
    this.#earn(DIVIDEND);
    return true;
  }

  /** As an investor: pick a network, to set its agenda (if you control it) or buy it. */
  select(network) {
    const { career } = this;
    if (career.level !== INVESTOR) return;
    career.selected = network;
    if (career.controlled.has(network)) career.focus = network;
    this.#emit('career', career.level, network);
  }

  /** Start straight at a level (for the simulator): at owner and up, you control your network. */
  startCareerAt(level) {
    const { career } = this;
    career.level = career.reached = level;
    career.employer = career.home;
    if (level >= OWNER) career.controlled.add(career.home);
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
    network.stock.turnProfit += earnings;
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

  /** The price of a network's next level of 'engagement' or 'quality', or next host. */
  investPrice(network, kind) {
    if (kind === 'hosts')
      return Math.round(HOST_BASE_PRICE * PRICE_GROWTH_PER_LEVEL ** Math.max(0, network.hosts - 1));
    const base = kind === 'engagement' ? ENGAGEMENT_BASE_PRICE : QUALITY_BASE_PRICE;
    return Math.round(base * PRICE_GROWTH_PER_LEVEL ** network[kind]);
  }

  /** Whether `kind` is maxed out for `network`. */
  maxedOut(network, kind) {
    if (kind === 'quality') return this.subscriberShare(network) >= MAX_SUBSCRIBER_SHARE;
    if (kind === 'hosts') return network.hosts >= MAX_HOSTS;
    return false;
  }

  /** Whether `network` could invest in another level of `kind` right now (with `money`). */
  canInvest(network, kind, money = network.money) {
    if (this.maxedOut(network, kind)) return false;
    return money >= this.investPrice(network, kind);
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

  /**
   * Your broadcast drew `watchers` peeps to the TV: buzz for your network,
   * and (as an employee or host) a bonus, and maybe a promotion.
   */
  addBuzz(watchers) {
    const { career } = this;
    this.#addBuzz(career.home, watchers);
    if (career.takesPhotos) this.#emit('broadcast', watchers, career.home);
    if (watchers <= 0 || !career.takesPhotos) return;
    career.goodPhotos++;
    this.#pay(career.home, career.bonusFor(watchers));
    if (
      career.level === EMPLOYEE &&
      career.reached < HOST &&
      career.goodPhotos >= GOOD_PHOTOS_FOR_HOST
    )
      this.#promote(HOST);
  }

  /** Your network gets paid for the viewers it holds right now. */
  payout() {
    this.#payout(this.career.home);
  }
}

/** Called by each stage of the game: the size of the story now going on in the park. */
export const setStoryWatchers = (scene, watchers) => {
  if (scene.economy) scene.economy.storyWatchers = watchers;
};

export const formatMoney = (amount) => `${amount < 0 ? '-' : ''}$${Math.abs(amount).toFixed(2)}`;

export const formatMillions = (count) => `${(count / 1e6).toFixed(1)}M`;
