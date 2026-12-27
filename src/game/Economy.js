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

**************************************/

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

// How often a rival's photo lands the story that's going on in the park.
// It then draws as many watchers as that story draws for you (see storyWatchers).
export const RIVAL_STORY_CHANCE = 0.35;

// The competition (all fictional)
const RIVALS = [
  { name: 'Daily Gasp', color: 0xe0a030 },
  { name: 'Clickbait 24', color: 0x4fa3e0 },
  { name: 'Outrage Network', color: 0xb070e0 },
];

const makeNetwork = (props) => ({
  buzz: 0,
  money: STARTING_MONEY,
  ...props,
});

const totalWeight = MARKET_WEIGHTS.reduce((sum, weight) => sum + weight, 0);
const makeMarkets = () =>
  MARKET_WEIGHTS.map((weight, index) => ({
    index,
    share: weight / totalWeight, // of the whole country
    population: (STARTING_POPULATION * weight) / totalWeight,
  }));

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
   * 'charge', 'population', 'buzz', 'payout', 'purchase' (amount: the price)
   * and 'market' (amount: the market's index).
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
    for (const market of this.markets)
      market.population += POPULATION_GROWTH_PER_TURN * market.share;
    this.#emit('population', POPULATION_GROWTH_PER_TURN);

    for (const network of this.networks) this.#charge(network);

    // The rivals' photos, then their pay
    for (const rival of this.rivals) {
      const watchers = Math.random() < RIVAL_STORY_CHANCE ? this.storyWatchers : 0;
      this.#addBuzz(rival, watchers);
    }
    for (const rival of this.rivals) this.#payout(rival);

    // Rivals expand when they can afford to
    for (const rival of this.rivals) {
      if (rival.money - MARKET_PRICE < RIVAL_CASH_RESERVE) continue;
      const target = this.#bestMarketFor(rival);
      if (target) this.buyMarket(rival, target.index);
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
    this.#emit('buzz', buzz, network);
  }

  #payout(network) {
    const earnings = (this.viewersOf(network) / 1e6) * PAY_PER_MILLION_VIEWERS;
    if (earnings < 0.005) return;
    network.money += earnings;
    this.#emit('payout', earnings, network);
  }

  /**
   * The number of people in `market` watching `network`, or with no network,
   * watching nothing (only counted in markets some network reaches).
   */
  viewersIn(market, network) {
    const present = this.networks.filter((n) => n.markets.has(market.index));
    if (present.length === 0) return 0; // no coverage
    if (network && !present.includes(network)) return 0;
    const totalBuzz = present.reduce((sum, n) => sum + n.buzz, TUNED_OUT_BUZZ);
    const buzz = network ? network.buzz : TUNED_OUT_BUZZ;
    return (market.population * buzz) / totalBuzz;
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
