/**************************************

ECONOMY:
The attention economy. You and rival networks compete for the
viewers of a (slowly growing) country.

- Every network has "buzz". Engaging broadcasts add buzz; buzz fades over time.
- A network's slice of the population is its share of all the buzz,
  where the people who aren't watching anything count as a slice too.
- Every photo you take costs money. After each broadcast you get paid
  for every million viewers you hold.

**************************************/

import { FRAMERATE } from '../core/helpers.js';

// The country
export const STARTING_POPULATION = 335_893_238; // USA, give or take
export const POPULATION_GROWTH_PER_SECOND = 5; // (sped up, so you can see it grow)

// The attention economy
export const TUNED_OUT_BUZZ = 100; // the pull of "not watching anything"
export const BUZZ_HALF_LIFE_SECONDS = 60; // how quickly a story is forgotten
export const STARTING_RIVAL_BUZZ = 20;
export const BUZZ_PER_WATCHER = 8; // each peep your broadcast draws to the TV

// The rivals get more sensational as time goes on: +25% buzz per minute
export const RIVAL_ESCALATION_PER_MINUTE = 0.25;

// Money
export const STARTING_MONEY = 10;
export const PHOTO_COST = 1;
export const PAY_PER_MILLION_VIEWERS = 0.05;

// The competition (all fictional)
const RIVALS = [
  { name: 'Daily Gasp', color: 0xe0a030, secondsBetween: [6, 10], buzzPerBroadcast: [1, 4] },
  { name: 'Clickbait 24', color: 0x4fa3e0, secondsBetween: [8, 14], buzzPerBroadcast: [2, 6] },
  { name: 'Outrage Network', color: 0xb070e0, secondsBetween: [10, 16], buzzPerBroadcast: [3, 8] },
];

const DECAY_PER_TICK = 0.5 ** (1 / (BUZZ_HALF_LIFE_SECONDS * FRAMERATE));
const randomBetween = ([min, max]) => min + Math.random() * (max - min);

export class Economy {
  money = STARTING_MONEY;
  population = STARTING_POPULATION;
  ticks = 0;

  /** You first, then the rivals. */
  networks = [
    { name: null, isPlayer: true, color: 0xffffff, buzz: 0 },
    ...RIVALS.map((rival) => ({
      ...rival,
      isPlayer: false,
      buzz: STARTING_RIVAL_BUZZ,
      ticksUntilBroadcast: Math.round(randomBetween(rival.secondsBetween) * FRAMERATE),
    })),
  ];

  /** Listeners get (event, amount, network) for 'charge', 'buzz', 'payout' and 'rival'. */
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

  /** Advance by one tick: the country grows, buzz fades, rivals broadcast. */
  update() {
    this.ticks++;
    this.population += POPULATION_GROWTH_PER_SECOND / FRAMERATE;

    const minutes = this.ticks / FRAMERATE / 60;
    const escalation = 1 + minutes * RIVAL_ESCALATION_PER_MINUTE;

    for (const network of this.networks) {
      network.buzz *= DECAY_PER_TICK;
      if (network.isPlayer) continue;
      if (--network.ticksUntilBroadcast <= 0) {
        const buzz = randomBetween(network.buzzPerBroadcast) * escalation;
        network.buzz += buzz;
        network.ticksUntilBroadcast = Math.round(randomBetween(network.secondsBetween) * FRAMERATE);
        this.#emit('rival', buzz, network);
      }
    }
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

  /** Pay for a photo. Money may go negative: the show must go on. */
  chargePhoto() {
    this.money -= PHOTO_COST;
    this.#emit('charge', PHOTO_COST, this.player);
  }

  /** Your broadcast drew `watchers` peeps to the TV. */
  addBuzz(watchers) {
    if (watchers <= 0) return;
    const buzz = watchers * BUZZ_PER_WATCHER;
    this.player.buzz += buzz;
    this.#emit('buzz', buzz, this.player);
  }

  /** Get paid for the viewers you hold right now. */
  payout() {
    const earnings = (this.viewers / 1e6) * PAY_PER_MILLION_VIEWERS;
    if (earnings < 0.005) return;
    this.money += earnings;
    this.#emit('payout', earnings, this.player);
  }
}

export const formatMoney = (amount) => `${amount < 0 ? '-' : ''}$${Math.abs(amount).toFixed(2)}`;

export const formatMillions = (count) => `${(count / 1e6).toFixed(1)}M`;
