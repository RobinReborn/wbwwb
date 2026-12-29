#!/usr/bin/env node
/**************************************

STRATEGY SIMULATOR:
Plays the game's economy (investments, ideologies, groups and the rival
networks) for many turns, many times over, with a scripted player, and
reports how each strategy does. No graphics, no clicking: hundreds of games
in a minute, spread over every CPU core.

It runs the real src/game/Economy.js, so any change to the game's rules or
constants shows up here. The park's stories are modelled as a repeating
cycle of story sizes (see --story).

  npm run simulate                       all presets, 200 turns, 40 runs each
  npm run simulate -- mirror greedy      just these strategies
  npm run simulate -- "aim=0.5,spend=quality,slant=-0.3"
  npm run simulate -- greedy --trace     one game, turn by turn
  npm run simulate -- --list             the presets & building blocks

**************************************/

import { parseArgs } from 'node:util';
import { availableParallelism } from 'node:os';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import * as E from '../src/game/Economy.js';
import { GROUPS } from '../src/game/Groups.js';
import { OWNER } from '../src/game/Career.js';
import { PRESETS, SPEND, SLANT, FRAME, parseStrategy } from './strategies.js';

// The park's stories, as "watchers x turns": the game's own stages in order
// (the hat, the 1-watcher stories, the lovers, the anger), repeated.
const DEFAULT_STORY = '6x3,1x25,2x5,4x15';

/* ---------- One game ---------- */

// A seeded random number generator (mulberry32), so every run can be replayed
const seedRandom = (seed) => {
  let s = seed | 0;
  Math.random = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const parseStory = (text) =>
  text.split(',').flatMap((part) => {
    const [watchers, turns = '1'] = part.split('x').map(Number);
    if (!(watchers >= 0 && turns >= 1)) throw new Error(`Bad --story part "${part}"`);
    return Array(turns).fill(watchers);
  });

const snapshot = (e, turn) => ({
  turn,
  story: e.storyWatchers,
  networks: e.networks.map((n) => ({
    name: n.name ?? 'YOU',
    money: n.money,
    stock: n.stock.price,
    viewers: e.viewersOf(n),
    subscribers: e.subscribersOf(n),
    framing: [...n.framing],
    engagement: n.engagement,
    quality: n.quality,
    slant: e.slantOf(n),
  })),
  tunedOut: e.viewersOf(null),
  portrayals: e.portrayals,
  ...e.ideology,
  histogram: e.ideologyHistogram(20),
});

/** Play one game. Returns its final state, and (with traceEvery) states along the way. */
function playGame({ strategy: spec, seed, turns, story, traceEvery = 0 }) {
  seedRandom(seed);
  const strategy = parseStrategy(spec);
  const stories = parseStory(story);
  const e = new E.Economy();
  // You play as the owner of the first network, from the start (see Career.js),
  // taking its photos yourself, in place of a host: like a rival, one photo a turn
  e.startCareerAt(OWNER);
  e.player.hosts = 0;
  const trace = traceEvery ? [snapshot(e, 0)] : null;
  for (let turn = 1; turn <= turns; turn++) {
    // Between photos: lean, then spend
    strategy.slant(e);
    strategy.frame(e);
    strategy.spend(e);
    // The photo: a turn for everyone, then your broadcast & pay
    e.storyWatchers = stories[(turn - 1) % stories.length];
    e.takeTurn();
    if (Math.random() < strategy.aim) e.addBuzz(e.storyWatchers);
    e.payout();
    if (traceEvery && (turn % traceEvery === 0 || turn === turns)) trace.push(snapshot(e, turn));
  }
  return { final: snapshot(e, turns), trace };
}

/* ---------- Workers: each plays its share of the games ---------- */

if (!isMainThread) {
  const { jobs, turns, story } = workerData;
  for (const job of jobs) {
    const { final } = playGame({ ...job, turns, story });
    parentPort.postMessage({ index: job.index, final });
  }
  process.exit(0);
}

/* ---------- Reporting ---------- */

const average = (values) => values.reduce((sum, v) => sum + v, 0) / values.length;

/*
 * 95% confidence margins: how far off an average from this many games could
 * plausibly be, by chance. Two strategies whose ranges overlap may not really
 * differ: play more games (--runs) to tell.
 */
const Z = 1.96;

/** The margin (±) of an average: 1.96 standard errors. */
const margin = (values) => {
  const mean = average(values);
  const variance = values.reduce((sum, v) => sum + (v - mean) ** 2, 0) / (values.length - 1 || 1);
  return Z * Math.sqrt(variance / values.length);
};

/** The range of a rate (Wilson score interval, which behaves at 0% and 100%). */
const rateRange = (successes, n) => {
  const p = successes / n;
  const centre = (p + (Z * Z) / (2 * n)) / (1 + (Z * Z) / n);
  const spread = (Z * Math.sqrt((p * (1 - p)) / n + (Z * Z) / (4 * n * n))) / (1 + (Z * Z) / n);
  return [Math.max(0, centre - spread), Math.min(1, centre + spread)];
};
const millions = (n) => `${(n / 1e6).toFixed(0)}M`;
const signed = (x) => `${x >= 0 ? '+' : ''}${x.toFixed(2)}`;
// A portrayal per group, as one digit each: + victim, - aggressor (e.g. "+5+2-1-6")
const framing = (values) =>
  values.map((v) => `${v >= 0 ? '+' : '-'}${Math.min(9, Math.round(Math.abs(v) * 10))}`).join('');
const money = (n) => `$${Math.round(n).toLocaleString('en-US')}`;
const SPARKS = ' ▁▂▃▄▅▆▇█';
const sparkline = (values) => {
  const top = Math.max(...values, 1e-9);
  return values.map((v) => SPARKS[Math.round((v / top) * (SPARKS.length - 1))]).join('');
};

function summarize(name, finals, rankBy) {
  const you = finals.map((f) => f.networks[0]);
  const rank = (f) =>
    1 + f.networks.slice(1).filter((n) => n[rankBy] > f.networks[0][rankBy]).length;
  const rivals = (key) => finals.map((f) => average(f.networks.slice(1).map((n) => n[key])));
  return {
    strategy: name,
    winRate: finals.filter((f) => rank(f) === 1).length / finals.length,
    winRange: rateRange(finals.filter((f) => rank(f) === 1).length, finals.length),
    averageRank: average(finals.map(rank)),
    rankMargin: margin(finals.map(rank)),
    money: average(you.map((n) => n.money)),
    moneyMargin: margin(you.map((n) => n.money)),
    rivalMoney: average(rivals('money')),
    stock: average(you.map((n) => n.stock)),
    stockMargin: margin(you.map((n) => n.stock)),
    rivalStock: average(rivals('stock')),
    viewers: average(you.map((n) => n.viewers)),
    rivalViewers: average(rivals('viewers')),
    subscribers: average(you.map((n) => n.subscribers)),
    framing: GROUPS.map((_, g) => average(you.map((n) => n.framing[g]))),
    portrayals: GROUPS.map((_, g) => average(finals.map((f) => f.portrayals[g]))),
    engagement: average(you.map((n) => n.engagement)),
    quality: average(you.map((n) => n.quality)),
    slant: average(you.map((n) => n.slant)),
    rivalSlants: [1, 2, 3].map((i) => average(finals.map((f) => f.networks[i].slant))),
    polarization: average(finals.map((f) => f.polarization)),
    tunedOut: average(finals.map((f) => f.tunedOut)),
    histogram: finals[0].histogram.map((_, i) => average(finals.map((f) => f.histogram[i]))),
  };
}

function printTable(rows) {
  const columns = [
    ['strategy', (r) => r.strategy],
    ['win', (r) => `${Math.round(r.winRate * 100)}%`],
    ['95% range', (r) => r.winRange.map((x) => Math.round(x * 100)).join('–') + '%'],
    ['rank', (r) => `${r.averageRank.toFixed(2)} ±${r.rankMargin.toFixed(2)}`],
    ['money', (r) => `${money(r.money)} ±$${Math.round(r.moneyMargin).toLocaleString('en-US')}`],
    ['rivals $', (r) => money(r.rivalMoney)],
    ['stock', (r) => `$${r.stock.toFixed(2)} ±${r.stockMargin.toFixed(2)}`],
    ['rivals stk', (r) => `$${r.rivalStock.toFixed(2)}`],
    ['viewers', (r) => millions(r.viewers)],
    ['rivals', (r) => millions(r.rivalViewers)],
    ['subs', (r) => millions(r.subscribers)],
    ['eng', (r) => r.engagement.toFixed(1)],
    ['qual', (r) => r.quality.toFixed(1)],
    ['slant', (r) => signed(r.slant)],
    ['rival slants', (r) => r.rivalSlants.map(signed).join(' ')],
    ['your cast', (r) => framing(r.framing)],
    ['seen as', (r) => framing(r.portrayals)],
    ['polar', (r) => r.polarization.toFixed(2)],
    ['tuned out', (r) => millions(r.tunedOut)],
    ['ideology (left → right)', (r) => sparkline(r.histogram)],
  ];
  const cells = rows.map((r) => columns.map(([, get]) => String(get(r))));
  const widths = columns.map(([title], i) =>
    Math.max(title.length, ...cells.map((row) => row[i].length)),
  );
  const line = (values) =>
    values.map((v, i) => (i === 0 ? v.padEnd(widths[i]) : v.padStart(widths[i]))).join('  ');
  console.log(line(columns.map(([title]) => title)));
  console.log(widths.map((w) => '─'.repeat(w)).join('  '));
  cells.forEach((row) => console.log(line(row)));
}

function printTrace(name, trace) {
  console.log(`One game of "${name}":\n`);
  for (const s of trace) {
    const nets = s.networks
      .map(
        (n) =>
          `${n.name.slice(0, 8).padEnd(8)} ${money(n.money).padStart(7)} $${n.stock.toFixed(2).padStart(6)} ${millions(n.viewers).padStart(5)} ` +
          `e${n.engagement} q${n.quality} ${signed(n.slant)} ${framing(n.framing)}`,
      )
      .join(' │ ');
    console.log(
      `t${String(s.turn).padStart(4)}  ${nets} │ off ${millions(s.tunedOut)}  seen ${framing(s.portrayals)}  ` +
        `polar ${s.polarization.toFixed(2)}  ${sparkline(s.histogram)}`,
    );
  }
}

/* ---------- Main ---------- */

const { values: options, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    turns: { type: 'string', short: 't', default: '200' },
    runs: { type: 'string', short: 'r', default: '40' },
    seed: { type: 'string', short: 's', default: '1' },
    story: { type: 'string', default: DEFAULT_STORY },
    trace: { type: 'boolean', default: false },
    every: { type: 'string', default: '20' },
    json: { type: 'boolean', default: false },
    rank: { type: 'string', default: 'money' },
    workers: { type: 'string', default: String(availableParallelism()) },
    list: { type: 'boolean', short: 'l', default: false },
    help: { type: 'boolean', short: 'h', default: false },
  },
});

if (options.help) {
  console.log(`Usage: npm run simulate -- [strategies...] [options]

Strategies: preset names, or specs like "aim=0.5,spend=quality,slant=-0.3,frame=scapegoat".
With none, every preset is simulated.

Options:
  -t, --turns N     turns per game (default 200)
  -r, --runs N      games per strategy (default 40)
  -s, --seed N      first random seed; game i uses seed + i (default 1)
      --story S     the park's story sizes, as watchers x turns (default ${DEFAULT_STORY})
      --trace       play one game of the first strategy, and show it turn by turn
      --every N     with --trace, show every N turns (default 20)
      --rank R      who wins: the most 'money' (default) or the highest 'stock' price
      --json        print the results as JSON
      --workers N   how many games to play at once (default: CPU cores)
  -l, --list        list the presets and building blocks`);
  process.exit(0);
}

if (options.list) {
  console.log('Presets:');
  for (const [name, spec] of Object.entries(PRESETS)) console.log(`  ${name.padEnd(18)} ${spec}`);
  console.log(
    `\naim:   0 to 1, how often your photos land the story (rivals: ${E.RIVAL_STORY_CHANCE})`,
  );
  console.log(`spend: ${Object.keys(SPEND).join(', ')}`);
  console.log(`slant: ${Object.keys(SLANT).join(', ')}, or a number from -1 to 1 to hold`);
  console.log(`frame: ${Object.keys(FRAME).join(', ')}`);
  console.log(
    `\n"your cast" & "seen as" give each group (${GROUPS.map((g) => g.name).join(', ')}) a digit:\n` +
      `+ victim or - aggressor, 0 to 9 (e.g. "+5+2-1-6"). "seen as" is how all the news, by viewers, casts them.`,
  );
  process.exit(0);
}

if (!['money', 'stock'].includes(options.rank)) {
  console.error(`--rank must be money or stock, not "${options.rank}"`);
  process.exit(1);
}
const turns = Number(options.turns);
const runs = Number(options.runs);
const seed = Number(options.seed);
const story = options.story;
const strategies = positionals.length ? positionals : Object.keys(PRESETS);
strategies.forEach(parseStrategy); // (fail early on a typo)
parseStory(story);

if (options.trace) {
  const name = strategies[0];
  const { trace } = playGame({
    strategy: name,
    seed,
    turns,
    story,
    traceEvery: Number(options.every),
  });
  if (options.json) console.log(JSON.stringify(trace, null, 2));
  else printTrace(name, trace);
  process.exit(0);
}

// Every game to play, dealt out to the workers
const jobs = strategies.flatMap((strategy, s) =>
  Array.from({ length: runs }, (_, i) => ({ index: s * runs + i, strategy, seed: seed + i })),
);
const workerCount = Math.max(1, Math.min(Number(options.workers), jobs.length));
const finals = Array(jobs.length);
let done = 0;
const started = Date.now();
const progress = () =>
  process.stderr.isTTY &&
  process.stderr.write(`\r${done}/${jobs.length} games (${workerCount} at a time)…`);

await Promise.all(
  Array.from({ length: workerCount }, (_, w) => {
    const share = jobs.filter((_, i) => i % workerCount === w);
    return new Promise((resolve, reject) => {
      const worker = new Worker(new URL(import.meta.url), {
        workerData: { jobs: share, turns, story },
      });
      worker.on('message', ({ index, final }) => {
        finals[index] = final;
        done++;
        progress();
      });
      worker.on('error', reject);
      worker.on('exit', resolve);
    });
  }),
);
if (process.stderr.isTTY) process.stderr.write('\r\x1b[K');

const rows = strategies
  .map((name, s) => summarize(name, finals.slice(s * runs, (s + 1) * runs), options.rank))
  .sort((a, b) => b.winRate - a.winRate || b.money - a.money);

if (options.json) {
  console.log(JSON.stringify(rows, null, 2));
} else {
  printTable(rows);
  console.log(
    `\n${runs} games of ${turns} turns per strategy, seeds ${seed}–${seed + runs - 1}, ` +
      `in ${((Date.now() - started) / 1000).toFixed(1)}s. ` +
      `Winning is having the most ${options.rank}; ` +
      `"rivals" columns average the three rival networks; a fair win rate is 25%.\n` +
      `Margins are 95% confidence: strategies whose ranges overlap may not really differ ` +
      `(more --runs narrows them).`,
  );
}
