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

A network's slice of the population is its share of all the buzz,
where the people who aren't watching anything count as a slice too.

**************************************/

// The country
export const STARTING_POPULATION = 335_893_238; // USA, give or take
export const POPULATION_GROWTH_PER_TURN = 250_000;

// The attention economy (the same for every network)
export const TUNED_OUT_BUZZ = 100; // the pull of "not watching anything"
export const BUZZ_KEPT_PER_TURN = 0.85; // so 15% of every network's buzz fades each turn
export const BUZZ_PER_WATCHER = 8; // each peep a broadcast draws to the TV

// Money (the same for every network)
export const STARTING_MONEY = 10;
export const PHOTO_COST = 1;
export const PAY_PER_MILLION_VIEWERS = 0.05;

// How often a rival's photo lands the story that's going on in the park.
// It then draws as many watchers as that story draws for you (see storyWatchers).
export const RIVAL_STORY_CHANCE = 0.35;

// The competition (all fictional)
const RIVALS = [
  { name: 'Daily Gasp', color: 0xe0a030 },
  { name: 'Clickbait 24', color: 0x4fa3e0 },
  { name: 'Outrage Network', color: 0xb070e0 },
];

const makeNetwork = (props) => ({ buzz: 0, money: STARTING_MONEY, ...props });

export class Economy {
  population = STARTING_POPULATION;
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
   * 'charge', 'population', 'buzz' and 'payout'.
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
    this.population += POPULATION_GROWTH_PER_TURN;
    this.#emit('population', POPULATION_GROWTH_PER_TURN);

    for (const network of this.networks) this.#charge(network);

    // The rivals' photos, then their pay
    for (const rival of this.rivals) {
      const watchers = Math.random() < RIVAL_STORY_CHANCE ? this.storyWatchers : 0;
      this.#addBuzz(rival, watchers);
    }
    for (const rival of this.rivals) this.#payout(rival);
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

  /** The number of people watching a network (or, with no network, watching nothing). */
  viewersOf(network) {
    const totalBuzz = this.networks.reduce((sum, n) => sum + n.buzz, TUNED_OUT_BUZZ);
    const buzz = network ? network.buzz : TUNED_OUT_BUZZ;
    return Math.floor((this.population * buzz) / totalBuzz);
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
