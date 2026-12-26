/**
 * A tiny, tick-based tween engine.
 *
 * Replaces the unmaintained CreateJS TweenJS 0.6.2 that the game originally
 * shipped with. It implements the subset of that API the game uses, with the
 * same semantics (durations are in ticks, the "from" values of each step are
 * captured when the chain is built, and `.call()` callbacks fire in order):
 *
 *   Tween.get(target).wait(30).to({ alpha: 1 }, 60, Ease.quadInOut).call(fn);
 *
 * Every live tween advances by one tick each time `Tween.tick()` is called.
 */

const getPowInOut = (pow) => (t) => {
  t *= 2;
  if (t < 1) return 0.5 * t ** pow;
  return 1 - 0.5 * Math.abs((2 - t) ** pow);
};

export const Ease = {
  linear: (t) => t,
  quadInOut: getPowInOut(2),
  cubicInOut: getPowInOut(3),
  circInOut: (t) => {
    t *= 2;
    if (t < 1) return -0.5 * (Math.sqrt(1 - t * t) - 1);
    t -= 2;
    return 0.5 * (Math.sqrt(1 - t * t) + 1);
  },
};

const activeTweens = new Set();

export class Tween {
  /** Create a tween on `target` and start running it on the next tick. */
  static get(target) {
    const tween = new Tween(target);
    activeTweens.add(tween);
    return tween;
  }

  /** Advance every live tween by one tick. */
  static tick() {
    for (const tween of [...activeTweens]) tween.#advance();
  }

  /** Stop and forget every live tween. */
  static removeAll() {
    activeTweens.clear();
  }

  #target;
  #steps = [];
  #queuedProps = {};
  #duration = 0;
  #position = 0;
  #started = false;

  constructor(target) {
    this.#target = target;
  }

  /** Animate `props` to the given values over `duration` ticks. */
  to(props, duration = 0, ease = Ease.linear) {
    const from = {};
    for (const key of Object.keys(props)) {
      from[key] = key in this.#queuedProps ? this.#queuedProps[key] : this.#target[key];
      this.#queuedProps[key] = props[key];
    }
    this.#steps.push({ start: this.#duration, duration, from, to: { ...props }, ease });
    this.#duration += duration;
    return this;
  }

  /** Do nothing for `duration` ticks. */
  wait(duration) {
    this.#duration += duration;
    return this;
  }

  /** Call `callback` once the chain reaches this point. */
  call(callback) {
    this.#steps.push({ start: this.#duration, callback });
    return this;
  }

  #advance() {
    // Like TweenJS, the first tick moves to position 1 but also fires
    // anything scheduled at position 0.
    const previous = this.#started ? this.#position : -1;
    const position = Math.min(this.#position + 1, this.#duration);
    this.#started = true;
    this.#position = position;

    for (const step of this.#steps) {
      if (step.callback) {
        if (step.start > previous && step.start <= position) step.callback();
        continue;
      }
      if (step.start > position || step.start + step.duration <= previous) continue;
      const progress = step.duration === 0 ? 1 : (position - step.start) / step.duration;
      const eased = step.ease(Math.min(progress, 1));
      for (const key of Object.keys(step.to)) {
        this.#target[key] = step.from[key] + (step.to[key] - step.from[key]) * eased;
      }
    }

    if (position >= this.#duration) activeTweens.delete(this);
  }
}
