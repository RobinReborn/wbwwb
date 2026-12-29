/**************************************

CAREER:
You work your way up the news business, in five levels:

1. Viewer:   you watch the news. Change channel, share a story, or pay for a
             premium subscription. You earn a wage at a day job.
             -> Decide the media is boring and get a job at the channel you watch.
2. Employee: you take the photos. Your network pays you a wage, and a bonus
             for every good photo (one that draws a crowd to the TV).
             -> Take enough good photos and you're promoted.
3. Host:     you spin photos into a narrative: cast groups as victims or
             aggressors, and lean your network's news left or right.
             -> Save up and buy control of your network (its share price x BUYOUT_MULTIPLE).
4. Owner:    you run the network: spend its money (engagement, quality), hire
             hosts (who say what you tell them to), and pay yourself dividends.
             -> Get rich enough and you become an investor.
5. Investor: you buy control of other networks too, and set their agenda.

You can switch back to any level you've reached (and forward again): quit
and watch TV for a while, then go back to work. What you own stays yours.

Until you can control something, the network runs itself, like any rival.

**************************************/

export const VIEWER = 0;
export const EMPLOYEE = 1;
export const HOST = 2;
export const OWNER = 3;
export const INVESTOR = 4;
export const LEVELS = ['viewer', 'employee', 'host', 'owner', 'investor'];

// Your own money (not your network's)
export const STARTING_WALLET = 10;

// 1. Viewer
export const DAY_JOB_WAGE = 2; // per turn
export const PREMIUM_PRICE = 1; // per turn, paid to the channel you watch
export const SHARE_BUZZ = 4; // sharing a story: about half a watcher's worth of buzz

// 2. Employee
export const EMPLOYEE_WAGE = 2; // per turn, paid by your network
export const GOOD_PHOTO_BONUS = 1;
export const GOOD_PHOTOS_FOR_HOST = 3;

// 3. Host
export const HOST_WAGE = 4; // per turn, paid by your network
export const HOST_BONUS_PER_WATCHER = 0.5;
export const BUYOUT_MULTIPLE = 8; // control of a network costs its share price x this

// 4. Owner
export const DIVIDEND = 10; // what you can take out of a network's money at a time
export const INVESTOR_WEALTH = 200; // your own money, to become an investor

export class Career {
  level = VIEWER;
  reached = VIEWER; // the highest level you've reached
  wallet = STARTING_WALLET;
  goodPhotos = 0;
  premium = false;
  sharedThisTurn = false;

  /** The network you watch (as a viewer), work for, or own. */
  home;

  /** The network you got a job at (null until you do). */
  employer = null;

  /** The network your controls act on: your home, or (as an investor) another you control. */
  focus;

  /** The networks you control (own). */
  controlled = new Set();

  /** As an investor: the network you last picked (to set its agenda, or buy it). */
  selected = null;

  constructor(home) {
    this.home = this.focus = home;
  }

  /** Whether you take your network's photos. */
  get takesPhotos() {
    return this.level >= EMPLOYEE;
  }

  /** Whether you decide how `network` casts groups & leans (its narrative, or agenda). */
  setsNarrative(network) {
    if (network === this.home) return this.level >= HOST;
    return this.level >= INVESTOR && this.controlled.has(network);
  }

  /** Whether you spend `network`'s money (rather than its own management). */
  runs(network) {
    return network === this.home && this.level >= OWNER;
  }

  /** The price of control of `network`. */
  buyoutPrice(network) {
    return Math.round(network.stock.price * BUYOUT_MULTIPLE * 100) / 100;
  }

  /** Whether you could buy control of `network` right now. */
  canBuy(network) {
    if (this.controlled.has(network)) return false;
    const allowed = (this.level === HOST && network === this.home) || this.level === INVESTOR;
    return allowed && this.wallet >= this.buyoutPrice(network);
  }

  /** Your wage this turn, as [from whom (null: a day job), amount]. */
  get wage() {
    if (this.level === VIEWER) return [null, DAY_JOB_WAGE];
    if (this.level === EMPLOYEE) return [this.home, EMPLOYEE_WAGE];
    if (this.level === HOST) return [this.home, HOST_WAGE];
    return [null, 0];
  }

  /** Your bonus for a photo that drew `watchers` peeps to the TV. */
  bonusFor(watchers) {
    if (watchers <= 0) return 0;
    if (this.level === EMPLOYEE) return GOOD_PHOTO_BONUS;
    if (this.level === HOST) return watchers * HOST_BONUS_PER_WATCHER;
    return 0;
  }

  /** Where you are on the way to the next level, from 0 to 1. */
  get progress() {
    if (this.level === EMPLOYEE) return Math.min(1, this.goodPhotos / GOOD_PHOTOS_FOR_HOST);
    if (this.level === HOST) return Math.min(1, this.wallet / this.buyoutPrice(this.home));
    if (this.level === OWNER) return Math.min(1, this.wallet / INVESTOR_WEALTH);
    return 0;
  }
}
