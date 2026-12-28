/**************************************

GROUPS:
Who's the victim, and who's to blame.

Every person belongs to a group, shown by a colour. News doesn't only lean
left or right: it tells a story about who is wronging whom. Every network
casts each group somewhere between aggressor (-1) and victim (+1), and
people prefer news that casts their own group as the victim.

There's no story with only victims: a network's portrayals always balance
out (they add up to zero), so casting one group as more of a victim casts
the others as more of an aggressor.

Networks drift toward casting their own audience as the victim (audience
capture, as with ideology), and you can recast any group, any time, for free.

**************************************/

// The groups, and their relative sizes (change these to change the country's mix)
export const GROUPS = [
  { name: 'teal', color: 0x3cc8b4, weight: 4 },
  { name: 'pink', color: 0xf07ab0, weight: 3 },
  { name: 'yellow', color: 0xf0d24a, weight: 2 },
  { name: 'lime', color: 0x9ad94a, weight: 1 },
];
export const GROUP_MIX_SPREAD = 0.3; // how much each market's mix differs from the country's

// How strongly people prefer news that casts their group as the victim:
// their attention is scaled by e^(sensitivity × portrayal), so with 1.2
// it's ×3.3 when cast as the victim (+1), and ×0.3 when cast as the aggressor (-1).
export const VICTIMHOOD_SENSITIVITY = 1.2;

// How far one click of "more victim" / "more aggressor" moves a portrayal
export const FRAMING_STEP = 0.2;

// Networks' drift, per turn, toward casting their audience as the victim:
// the more of its devoted viewers a group makes up, the more of a victim it's cast as.
export const FRAMING_CAPTURE = 0.05;

const clamp = (x) => Math.max(-1, Math.min(1, x));
const totalWeight = GROUPS.reduce((sum, group) => sum + group.weight, 0);

/** Each group's share of the whole country. */
export const groupShares = () => GROUPS.map((group) => group.weight / totalWeight);

/** A market's mix of groups: the country's, give or take. */
export const makeMarketMix = () => {
  const mix = GROUPS.map(
    (group) => group.weight * Math.max(0.1, 1 + (Math.random() * 2 - 1) * GROUP_MIX_SPREAD),
  );
  const total = mix.reduce((sum, w) => sum + w, 0);
  return mix.map((w) => w / total);
};

/** A random group (its index), from a mix of shares. */
export const pickGroup = (mix) => {
  let r = Math.random();
  for (let i = 0; i < mix.length - 1; i++) if ((r -= mix[i]) < 0) return i;
  return mix.length - 1;
};

/** Casting no one as victim or aggressor. */
export const neutralFraming = () => GROUPS.map(() => 0);

/** Make portrayals add up to zero (while staying between -1 and +1). */
export const balance = (framing) => {
  for (let pass = 0; pass < 4; pass++) {
    const mean = framing.reduce((sum, f) => sum + f, 0) / framing.length;
    for (let i = 0; i < framing.length; i++) framing[i] = clamp(framing[i] - mean);
  }
  return framing;
};

/** Cast `group` as more of a victim (+1) or more of an aggressor (-1): the others take up the difference. */
export const shiftFraming = (framing, group, direction, step = FRAMING_STEP) => {
  framing[group] += direction * step;
  for (let i = 0; i < framing.length; i++)
    if (i !== group) framing[i] -= (direction * step) / (framing.length - 1);
  return balance(framing);
};

/** How much a person likes a network's portrayal of their group: 1 when it's neutral. */
export const victimhood = (person, network) =>
  Math.exp(VICTIMHOOD_SENSITIVITY * network.framing[person.group]);

/**
 * The portrayal a network's audience wants, given the share of its (devoted)
 * viewers in each group: groups making up more than their even share are
 * cast as victims, the rest as aggressors.
 */
export const framingWanted = (audienceMix) =>
  balance(audienceMix.map((share) => clamp((share - 1 / audienceMix.length) * audienceMix.length)));

/** Move a portrayal a fraction of the way toward another (keeping it balanced). */
export const moveFramingToward = (framing, target, amount) => {
  for (let i = 0; i < framing.length; i++) framing[i] += (target[i] - framing[i]) * amount;
  return balance(framing);
};
