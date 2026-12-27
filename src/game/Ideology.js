/**************************************

IDEOLOGY:
What people believe, and how it spreads.

Every person has a position on each of a handful of issues, from -1 (left)
to +1 (right). Their overall ideology, on the left-right spectrum, is the
average of those positions, weighted by how strongly each issue lines up
with left & right.

A country of hundreds of millions is too many to simulate one by one, so
each market holds a sample of people, each standing in for a slice of it.
Every turn:
- people drift toward the neighbours they live near who think like them,
  ignore those who think differently, and dig in against those who think
  very differently (so camps form, instead of a consensus),
- people drift toward the news they watch,
- and networks drift toward the audience they have.
People also prefer news that agrees with them (see affinity).

**************************************/

// The issues, and how strongly each lines up with left & right (0 to 1)
export const ISSUES = [
  { name: 'taxes', loading: 0.9 },
  { name: 'healthcare', loading: 0.8 },
  { name: 'immigration', loading: 0.9 },
  { name: 'guns', loading: 0.8 },
  { name: 'climate', loading: 0.7 },
  { name: 'policing', loading: 0.7 },
  { name: 'trade', loading: 0.3 },
  { name: 'education', loading: 0.5 },
  { name: 'welfare', loading: 0.8 },
  { name: 'speech', loading: 0.4 },
];

// The sample
export const PEOPLE_PER_MARKET = 200;
export const MARKET_LEAN_SPREAD = 0.25; // how much markets differ from each other
export const PERSON_LEAN_SPREAD = 0.45; // how much people in a market differ
export const ISSUE_NOISE = 0.35; // how much a person's issues stray from their overall lean

// Influence, per turn
export const NEIGHBOURS = 2; // on each side: everyone lives in a ring in their market
export const SOCIAL_INFLUENCE = 0.008; // pull toward like-minded neighbours
export const OPEN_MINDEDNESS = 0.2; // neighbours further apart than this (0-1) are ignored...
export const BACKFIRE_DISTANCE = 0.45; // ...and those further apart than this push people away
export const BACKFIRE = 0.01;
export const MEDIA_INFLUENCE = 0.05; // pull toward the news people watch
export const AUDIENCE_CAPTURE = 0.02; // networks' pull toward their audience...
export const DEVOTION = 3; // ...where those who watch most count most (watching ** DEVOTION)
export const DRIFT = 0.01; // random wandering

// How strongly people prefer news that agrees with them. A network at the
// typical distance from a person gets their usual attention; closer gets more,
// further gets less.
export const IDEOLOGY_SENSITIVITY = 6;
const TYPICAL_DISTANCE = 0.25;

// How far one click of "lean left" / "lean right" moves a network
export const SLANT_STEP = 0.1;

const clamp = (x) => Math.max(-1, Math.min(1, x));
const gaussian = () => {
  const u = 1 - Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random());
};
const totalLoading = ISSUES.reduce((sum, issue) => sum + issue.loading, 0);

/** Overall ideology: -1 (left) to +1 (right). */
export const leftRight = (positions) =>
  positions.reduce((sum, p, i) => sum + p * ISSUES[i].loading, 0) / totalLoading;

/** How far apart two sets of positions are: 0 (agree on everything) to 1. */
export const distance = (a, b) =>
  a.reduce((sum, p, i) => sum + Math.abs(p - b[i]), 0) / (2 * a.length);

/** How much a person likes a network's news: 1 at the typical distance. */
export const affinity = (person, network) =>
  Math.exp(
    -IDEOLOGY_SENSITIVITY * (distance(person.positions, network.positions) - TYPICAL_DISTANCE),
  );

/** Positions on every issue for someone with this overall lean. */
export const positionsFor = (lean, noise = ISSUE_NOISE) =>
  ISSUES.map((issue) => clamp(lean * issue.loading + gaussian() * noise));

/** A market's people, around the market's own lean. */
export const makePeople = (marketLean) =>
  Array.from({ length: PEOPLE_PER_MARKET }, () => ({
    positions: positionsFor(marketLean + gaussian() * PERSON_LEAN_SPREAD),
  }));

export const makeMarketLean = () => gaussian() * MARKET_LEAN_SPREAD;

/** Move positions a fraction of the way toward a target. */
export const moveToward = (positions, target, amount) => {
  for (let i = 0; i < positions.length; i++)
    positions[i] = clamp(positions[i] + (target[i] - positions[i]) * amount);
};

/**
 * One turn of social influence in a market: everyone drifts toward the
 * average of their like-minded neighbours and away from those they strongly
 * disagree with (all as they were at the start of the turn), and wanders a little.
 */
export const socialInfluence = (people) => {
  const before = people.map((person) => [...person.positions]);
  const n = people.length;
  people.forEach((person, i) => {
    for (let d = -NEIGHBOURS; d <= NEIGHBOURS; d++) {
      if (d === 0) continue;
      const neighbour = before[(i + d + n) % n];
      const apart = distance(before[i], neighbour);
      if (apart <= OPEN_MINDEDNESS) moveToward(person.positions, neighbour, SOCIAL_INFLUENCE);
      else if (apart >= BACKFIRE_DISTANCE) moveToward(person.positions, neighbour, -BACKFIRE);
    }
    for (let k = 0; k < ISSUES.length; k++)
      person.positions[k] = clamp(person.positions[k] + gaussian() * DRIFT);
  });
};

/** Shift a network's positions left (-1) or right (+1). */
export const shiftSlant = (positions, direction) => {
  for (let i = 0; i < positions.length; i++)
    positions[i] = clamp(positions[i] + direction * SLANT_STEP * ISSUES[i].loading);
};
