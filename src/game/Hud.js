/**************************************

HUD:
The information panel, in its own strip above the game (see Game.hudStage),
in three columns:
- you: your career (see Career.js): your level, your own money, the next
  step up, and the controls your level gives you (the locked ones dimmed),
- every network's slice of the viewers (and how it casts each group), then
  how the news, all told, casts each group,
- the country: its population, what it believes, and your network's slant.
As an employee, though, you don't see any of that: just your show manager's
feedback on your photos (see the manager panel, below).
A line along the bottom describes whatever's under the mouse, and pop-ups
show changes as they happen.

**************************************/

import { Container, Graphics, Rectangle } from 'pixi.js';
import { Game } from '../core/Game.js';
import { Tween, Ease, _s, makeText, makeButton } from '../core/helpers.js';
import { edition, textStrings } from '../textStrings.js';
import {
  ENGAGEMENT_PULL_PER_LEVEL,
  MAX_SUBSCRIBER_SHARE,
  PHOTO_COST,
  SUBSCRIBERS_PER_QUALITY_LEVEL,
  formatMillions,
  formatMoney,
} from './Economy.js';
import { leftRight, shiftSlant } from './Ideology.js';
import { GROUPS, shiftFraming } from './Groups.js';
import { PROFIT_TARGET, averageProfit, judging } from './Investors.js';
import {
  BUYOUT_MULTIPLE,
  DIVIDEND,
  EMPLOYEE,
  EMPLOYEE_WAGE,
  GOOD_PHOTO_BONUS,
  GOOD_PHOTOS_FOR_HOST,
  HOST,
  HOST_BONUS_PER_WATCHER,
  HOST_WAGE,
  INVESTOR,
  INVESTOR_WEALTH,
  LEVELS,
  OWNER,
  VIEWER,
} from './Career.js';

const COLORS = {
  text: '#FFFFFF',
  dim: '#A8A8A8',
  faint: '#6A6A6A',
  loss: '#FF6B6B',
  gain: '#7CFF8A',
};

// Column 1: you
const YOU_X = 14;
const YOU_WIDTH = 246;
const LADDER_Y = 3; // viewer › employee › host › owner › investor
const WALLET_Y = 15;
const NEXT_TOP = 43; // the next step up: a button, or how far along you are
const NEXT_HEIGHT = 18;
const FRAMING_TOP = 66; // a cell per group: ◀ more aggressor, ▶ more victim
const FRAMING_HEIGHT = 24;
const CELL_GAP = 4;
const CELL_WIDTH = (YOU_WIDTH - CELL_GAP * (GROUPS.length - 1)) / GROUPS.length;
const ARROW_WIDTH = 17;
const BUTTON_GAP = 6;
const INVEST_TOP = 96; // engagement, quality & hosts
const INVEST_HEIGHT = 20;
const INVEST_WIDTH = (YOU_WIDTH - 2 * BUTTON_GAP) / 3;
const ACTION_TOP = 122; // what else your level lets you do
const ACTION_HEIGHT = 20;
const ACTION_WIDTH = (YOU_WIDTH - BUTTON_GAP) / 2;

// Column 2: the networks
const ROWS_X = 290;
const ROWS_TOP = 10;
const ROW_HEIGHT = 19;
const BAR_X = ROWS_X + 124;
const BAR_WIDTH = 36;
const VIEWERS_RIGHT = BAR_X + BAR_WIDTH + 46;
const FRAME_X = VIEWERS_RIGHT + 10; // how the network casts each group: a little bar each
const FRAME_BAR = 8;
const LEVELS_X = FRAME_X + GROUPS.length * (FRAME_BAR + 2) + 8;
const MONEY_RIGHT = LEVELS_X + 112;
const POP_UP_X = MONEY_RIGHT + 10; // where the networks' pop-ups appear
const ROWS_WIDTH = 436;
const PORTRAYALS_TOP = 113; // how the news, all told, casts each group

// Column 3: the country
const IDEOLOGY_X = 742;
const IDEOLOGY_WIDTH = 204;
const HISTOGRAM_TOP = 50;
const HISTOGRAM_HEIGHT = 44;
const LEAN_BUTTON = 20; // width of the lean left / right buttons
const IDEOLOGY_BINS = 30;

// The line along the bottom
const INFO_Y = 150;

// English fallbacks for the longer texts (see textStrings.js)
const HINTS = {
  viewer: 'click the TV to watch the next broadcast · change channel · share · subscribe',
  employee: 'click the park to take a photo · a good photo draws a crowd to the TV',
  host: '◀ ▶ cast groups as aggressor or victim · lean your news left or right',
  owner: "spend your network's money · hire hosts · pay yourself dividends",
  investor: 'click a network: set its agenda, or buy control of it',
};
const LEVEL_DOES = {
  viewer: 'watch the news, change channel, share, pay for premium',
  employee: 'take the photos',
  host: 'spin photos into a narrative: who are the victims, and which way it leans',
  owner: "spend the network's money, hire hosts (and tell them what to say), take dividends",
  investor: 'buy control of other networks, and set their agenda',
};
const PREMIUM_INFO = "premium: see every network's money & share price";

const label = (key, fallback) => textStrings[key] ?? fallback;
const levelName = (level) => label(`level_${LEVELS[level]}`, LEVELS[level]);
const groupName = (g) => label(`group_${GROUPS[g].name}`, GROUPS[g].name);
// A portrayal, in words: "victim +0.40", "aggressor -0.60" or "neutral"
const castName = (f) =>
  Math.abs(f) < 0.05
    ? label('neutral', 'neutral')
    : `${f > 0 ? label('victim', 'victim') : label('aggressor', 'aggressor')} ${f > 0 ? '+' : ''}${f.toFixed(2)}`;
const VICTIM_COLOR = 0x7cff8a;
const AGGRESSOR_COLOR = 0xff6b6b;
const hex = (color) => `#${color.toString(16).padStart(6, '0')}`;
const percent = (share) => `${Math.round(share * 100)}%`;
const slantName = (slant) => `${slant >= 0 ? '+' : ''}${slant.toFixed(2)}`;
const dollars = (amount) => `$${Math.round(amount)}`;
const perTurn = (amount) => `${formatMoney(amount)}${label('perTurn', '/turn')}`;
const unlocksAt = (level) => ({
  message: `${label('unlocksAt', 'unlocks at')}: ${levelName(level)}`,
  color: COLORS.dim,
});

// From blue (left) through grey to red (right)
const blend = (from, to, t) =>
  [16, 8, 0].reduce((color, shift) => {
    const a = (from >> shift) & 0xff;
    const b = (to >> shift) & 0xff;
    return color | (Math.round(a + (b - a) * t) << shift);
  }, 0);
const spectrumColor = (x) => (x < 0 ? blend(0x909090, 0x4a7fe0, -x) : blend(0x909090, 0xe05a5a, x));

export function Hud(economy) {
  const self = this;
  const { career } = economy;

  // Everything (g), or, as an employee, just the show manager's feedback (manager)
  const root = new Container();
  const g = new Container();
  const manager = new Container();
  root.addChild(g, manager);
  self.graphics = root;
  Game.hudStage.addChild(root);

  const font = (size) => `${size}px ${edition.uiFont}`;
  const text = (size, fill, x, y, anchorX = 0) => {
    const t = makeText('', font(size), { fill });
    t.x = x;
    t.y = y;
    t.anchor.x = anchorX;
    g.addChild(t);
    return t;
  };

  // Column dividers
  const dividers = new Graphics();
  for (const x of [ROWS_X - 16, IDEOLOGY_X - 16])
    dividers.rect(x, 10, 1, INFO_Y - 18).fill({ color: 0xffffff, alpha: 0.12 });
  dividers
    .rect(YOU_X, INFO_Y - 4, Game.width - 2 * YOU_X, 1)
    .fill({ color: 0xffffff, alpha: 0.12 });
  g.addChild(dividers);

  /* ---------- The line along the bottom: whatever's under the mouse ---------- */

  const info = text(13, COLORS.dim, YOU_X, INFO_Y + 2);
  let describe = null; // what's under the mouse: a function giving { message, color }
  const hover = (describer) => {
    describe = describer;
    redraw();
  };
  const unhover = (describer) => {
    if (describe === describer) describe = null;
    redraw();
  };
  // Something that describes itself when hovered, but isn't clickable
  const hoverable = (target, describer) => {
    target.eventMode = 'static';
    target.onpointerover = () => hover(describer);
    target.onpointerout = () => unhover(describer);
  };
  const drawInfo = () => {
    const level = LEVELS[career.level];
    const hint = { message: label(`hint_${level}`, HINTS[level]), color: COLORS.dim };
    const { message, color } = describe?.() ?? hint;
    info.text = message;
    info.style.fill = color ?? COLORS.text;
  };

  // A pop-up that floats up & fades out
  const popUp = (message, color, x, y, size = 14) => {
    const t = makeText(message, font(size), {
      fill: color,
      fontWeight: 'bold',
      stroke: { color: 0x000000, width: 3, join: 'round' },
    });
    t.x = x;
    t.y = y;
    g.addChild(t);
    Tween.get(t)
      .wait(_s(0.6))
      .to({ y: y - 12, alpha: 0 }, _s(1), Ease.quadInOut)
      .call(() => {
        g.removeChild(t);
        t.destroy();
      });
  };

  // A little bounce when something changes
  const bounce = (target) => {
    target.scale.set(1.15);
    Tween.get(target.scale).to({ x: 1, y: 1 }, _s(0.3), Ease.quadInOut);
  };

  // A button: a caption on a rounded box, that can be locked (dimmed) or hidden
  const hudButton = (x, y, width, height, describer, press, parent = g) => {
    const button = new Container();
    const background = new Graphics();
    const progress = new Graphics(); // how far along, for the next step up
    button.addChild(background, progress);
    button.x = x;
    button.y = y;
    button.hitArea = new Rectangle(0, 0, width, height);
    const caption = makeText('', font(12), { fill: COLORS.text });
    caption.anchor.set(0.5);
    caption.x = width / 2;
    caption.y = height / 2;
    button.addChild(caption);
    parent.addChild(button);
    let enabled = true;
    makeButton(button, {
      over: () => hover(describer),
      out: () => unhover(describer),
      press: () => {
        if (enabled) press();
        else bounce(caption);
      },
    });
    return {
      draw({ caption: words, enabled: on = true, done = 0, visible = true, color }) {
        button.visible = visible;
        enabled = on;
        button.cursor = on ? 'pointer' : 'default';
        caption.text = words;
        caption.style.fill = on ? (color ?? COLORS.text) : COLORS.faint;
        // Shrink the caption until it fits
        for (let size = 12; size >= 8; size--) {
          caption.style.fontSize = size;
          if (caption.width <= width - 8) break;
        }
        const highlighted = describe === describer && on;
        background
          .clear()
          .roundRect(0, 0, width, height, 5)
          .fill({ color: 0xffffff, alpha: highlighted ? 0.3 : on ? 0.16 : 0.06 });
        progress.clear();
        if (done > 0)
          progress
            .roundRect(0, 0, Math.max(10, width * done), height, 5)
            .fill({ color: VICTIM_COLOR, alpha: 0.22 });
      },
    };
  };

  /* ---------- Column 1: you ---------- */

  // The ladder: viewer › employee › host › owner › investor
  // (click a level you've reached to switch to it)
  const ladder = LEVELS.map((level, i) => {
    const step = text(11, COLORS.faint, 0, LADDER_Y);
    step.text = levelName(i);
    const describer = () => ({
      message:
        `${i + 1}. ${levelName(i)}: ${label(`levelDoes_${level}`, LEVEL_DOES[level])}` +
        (i !== career.level && i <= career.reached
          ? ` · ${label('clickToSwitch', 'click to switch')}`
          : ''),
    });
    makeButton(step, {
      over: () => hover(describer),
      out: () => unhover(describer),
      press: () => economy.switchLevel(i),
    });
    return step;
  });
  const ladderGaps = LEVELS.slice(1).map(() => {
    const gap = text(11, COLORS.faint, 0, LADDER_Y);
    gap.text = '›';
    return gap;
  });
  const drawLadder = () => {
    let x = YOU_X;
    ladder.forEach((step, i) => {
      step.style.fill =
        i === career.level ? COLORS.text : i <= career.reached ? COLORS.gain : COLORS.faint;
      step.style.fontWeight = i === career.level ? 'bold' : 'normal';
      step.cursor = i !== career.level && i <= career.reached ? 'pointer' : 'default';
      step.x = x;
      x += step.width + 4;
      if (ladderGaps[i]) {
        ladderGaps[i].x = x;
        x += ladderGaps[i].width + 4;
      }
    });
  };

  // Your own money; where you are; and (if you can see it) that network's share price
  const walletText = text(22, COLORS.text, YOU_X, WALLET_Y);
  hoverable(walletText, () => {
    const [from, wage] = career.wage;
    const source = from ? from.name : label('dayJob', 'a day job');
    return {
      message:
        `${label('yourMoney', 'your own money')}: ${formatMoney(career.wallet)}` +
        (wage ? ` · ${label('wage', 'wage')} ${perTurn(wage)} (${source})` : ''),
    };
  });
  const whereText = text(12, COLORS.text, YOU_X + YOU_WIDTH, WALLET_Y + 1, 1);
  const stockText = text(12, COLORS.dim, YOU_X + YOU_WIDTH, WALLET_Y + 16, 1);
  const where = () => {
    const name = economy.player.name;
    if (career.level === VIEWER) return `${label('watching', 'watching')} ${name}`;
    if (career.level < OWNER) return `${label('worksAt', 'at')} ${name}`;
    if (economy.player === career.home) return `${label('owns', 'you own')} ${name}`;
    return `${label('agendaFor', 'agenda for')} ${name}`;
  };
  // Behind the scenes (money & share prices) you only see from the inside, or with premium
  const insider = () => career.level >= EMPLOYEE || career.premium;

  const stockName = (network) => {
    const { price, lastChange } = network.stock;
    const move = lastChange
      ? ` ${lastChange > 0 ? '▲' : '▼'}${(Math.abs(lastChange) * 100).toFixed(1)}%`
      : '';
    return `${label('stock', 'stock')} ${formatMoney(price)}${move}`;
  };
  const stockColor = (network) =>
    network.stock.lastChange > 0
      ? COLORS.gain
      : network.stock.lastChange < 0
        ? COLORS.loss
        : COLORS.dim;
  // What investors make of a network
  const describeStock = (network) => {
    const { stock } = network;
    const profit = averageProfit(stock);
    const verdict = !judging(stock)
      ? label('investorsWatching', 'investors are watching')
      : stock.lastChange < 0
        ? label('investorsSelling', 'investors are selling')
        : label('investorsBuying', 'investors are buying');
    return {
      message:
        `${network.name} ${stockName(network)} · ${label('avgProfit', 'average profit')} ${formatMoney(profit)} · ` +
        `${label('investorsWant', 'investors want')} ${formatMoney(PROFIT_TARGET)} · ${verdict}`,
      color: !judging(stock) ? COLORS.text : stock.lastChange < 0 ? COLORS.loss : COLORS.gain,
    };
  };
  hoverable(stockText, () =>
    insider() ? describeStock(economy.player) : { message: label('premiumInfo', PREMIUM_INFO) },
  );

  // The next step up the ladder
  const nextStep = () => {
    const home = career.home;
    const buy = (network) =>
      `${label('buyControl', 'buy control of')} ${network.name} · ${formatMoney(career.buyoutPrice(network))}`;
    const buyDetails = (network) =>
      `${stockName(network)} × ${BUYOUT_MULTIPLE} · ${label('yourMoney', 'your own money')}: ${formatMoney(career.wallet)}`;
    if (career.reached > career.level) {
      const up = career.level + 1;
      const backToWork = career.level === VIEWER && career.employer;
      return {
        caption: backToWork
          ? `↑ ${label('backToWork', 'back to work at')} ${career.employer.name}`
          : `↑ ${label('backTo', 'back to')}: ${levelName(up)}`,
        details: label(`levelDoes_${LEVELS[up]}`, LEVEL_DOES[LEVELS[up]]),
        enabled: true,
        press: () => (backToWork ? economy.getJob() : economy.switchLevel(up)),
      };
    }
    switch (career.level) {
      case VIEWER:
        return {
          caption: `${label('getJob', 'media is boring: get a job at')} ${home.name}`,
          details: `→ ${levelName(EMPLOYEE)} · ${label('wage', 'wage')} ${perTurn(EMPLOYEE_WAGE)} + ${formatMoney(GOOD_PHOTO_BONUS)} ${label('perGoodPhoto', 'a good photo')}`,
          enabled: true,
          press: () => economy.getJob(),
        };
      case EMPLOYEE:
        return {
          caption: `${label('goodPhotos', 'good photos')} ${career.goodPhotos}/${GOOD_PHOTOS_FOR_HOST} → ${levelName(HOST)}`,
          details: label('goodPhotoInfo', 'a good photo draws a crowd to the TV'),
          enabled: false,
          done: career.progress,
        };
      case HOST:
        return {
          caption: `${buy(home)} → ${levelName(OWNER)}`,
          details: buyDetails(home),
          enabled: career.canBuy(home),
          done: career.progress,
          press: () => economy.buyControl(home),
        };
      case OWNER:
        return {
          caption: `${formatMoney(career.wallet)} / ${formatMoney(INVESTOR_WEALTH)} → ${levelName(INVESTOR)}`,
          details: label('richEnough', 'get rich enough, and you become an investor'),
          enabled: false,
          done: career.progress,
        };
      default: {
        const target = career.selected;
        if (!target || career.controlled.has(target))
          return {
            caption: label('pickNetwork', 'click a network: set its agenda, or buy it'),
            enabled: false,
          };
        return {
          caption: buy(target),
          details: buyDetails(target),
          enabled: career.canBuy(target),
          press: () => economy.buyControl(target),
        };
      }
    }
  };
  const nextButton = hudButton(
    YOU_X,
    NEXT_TOP,
    YOU_WIDTH,
    NEXT_HEIGHT,
    () => {
      const step = nextStep();
      return {
        message: `${step.caption}${step.details ? ` · ${step.details}` : ''}`,
        color: step.enabled ? COLORS.gain : COLORS.text,
      };
    },
    () => nextStep().press?.(),
  );

  // Framing: a cell per group, with how your network casts it (a gauge from
  // aggressor, on the left, to victim, on the right) and arrows to recast it.
  const spins = () => career.setsNarrative(economy.player);
  const describeFraming = (g, direction) => () => {
    if (!spins()) return unlocksAt(HOST);
    const network = economy.player;
    const now = network.framing[g];
    const after = shiftFraming([...network.framing], g, direction)[g];
    const people = percent(economy.groupShares[g]);
    const viewers = percent(economy.audienceMixOf(network)[g]);
    return {
      message:
        `${groupName(g)} ${people} · ${label('viewers', 'viewers')} ${viewers} · ` +
        `${label('youCast', 'you cast them as')}: ${castName(now)} → ${castName(after)}`,
      color: direction > 0 ? COLORS.gain : COLORS.loss,
    };
  };
  const framingCells = GROUPS.map((_, g) => {
    const cell = new Container();
    cell.x = YOU_X + g * (CELL_WIDTH + CELL_GAP);
    cell.y = FRAMING_TOP;
    const background = new Graphics();
    const gauge = new Graphics();
    cell.addChild(background, gauge);
    const arrows = [-1, 1].map((direction) => {
      const button = new Container();
      const highlight = new Graphics();
      button.addChild(highlight);
      button.x = direction < 0 ? 0 : CELL_WIDTH - ARROW_WIDTH;
      button.hitArea = new Rectangle(0, 0, ARROW_WIDTH, FRAMING_HEIGHT);
      const arrow = makeText(direction < 0 ? '◀' : '▶', font(10), { fill: COLORS.text });
      arrow.anchor.set(0.5);
      arrow.x = ARROW_WIDTH / 2;
      arrow.y = FRAMING_HEIGHT / 2;
      button.addChild(arrow);
      cell.addChild(button);
      const describer = describeFraming(g, direction);
      makeButton(button, {
        over: () => hover(describer),
        out: () => unhover(describer),
        press: () => {
          if (spins()) economy.shiftFraming(economy.player, g, direction);
        },
      });
      return { button, highlight, describer };
    });
    return { g, cell, background, gauge, arrows };
  });
  framingCells.forEach(({ cell }) => g.addChild(cell));

  const drawFraming = () => {
    const unlocked = spins();
    for (const { g: group, cell, background, gauge, arrows } of framingCells) {
      cell.alpha = unlocked ? 1 : 0.35;
      const f = economy.player.framing[group];
      background.clear();
      background
        .roundRect(0, 0, CELL_WIDTH, FRAMING_HEIGHT, 5)
        .fill({ color: 0xffffff, alpha: 0.08 });
      const centre = CELL_WIDTH / 2;
      const half = (CELL_WIDTH - 2 * ARROW_WIDTH) / 2 - 1;
      gauge.clear();
      gauge.circle(centre, 7, 5).fill({ color: GROUPS[group].color });
      gauge.rect(centre - half, 16, 2 * half, 4).fill({ color: 0xffffff, alpha: 0.15 });
      if (Math.abs(f) > 0.01)
        gauge
          .rect(f > 0 ? centre : centre + f * half, 16, Math.abs(f) * half, 4)
          .fill({ color: f > 0 ? VICTIM_COLOR : AGGRESSOR_COLOR });
      gauge.rect(centre - 0.5, 14, 1, 8).fill({ color: 0xffffff, alpha: 0.5 });
      for (const { button, highlight, describer } of arrows) {
        button.cursor = unlocked ? 'pointer' : 'default';
        highlight.clear();
        if (unlocked && describe === describer)
          highlight
            .roundRect(0, 0, ARROW_WIDTH, FRAMING_HEIGHT, 5)
            .fill({ color: 0xffffff, alpha: 0.25 });
      }
    }
  };

  // Investments: engagement, quality & hosts (with your network's money, as its owner)
  const runs = () => career.runs(economy.player);
  const describeInvestment = (kind) => () => {
    if (!runs())
      return career.level < OWNER
        ? unlocksAt(OWNER)
        : {
            message: label('ownManagement', 'its own management spends its money'),
            color: COLORS.dim,
          };
    const network = economy.player;
    const level = network[kind];
    const name = `${label(kind, kind)} ${level}`;
    if (economy.maxedOut(network, kind)) return { message: `${name}: max` };
    const effect =
      kind === 'engagement'
        ? `+${ENGAGEMENT_PULL_PER_LEVEL} ${label('buzz', 'buzz')}, ${label('steady', 'steady')}`
        : kind === 'quality'
          ? `${label('subscribers', 'subscribers')} ${percent(economy.subscriberShare(network))} → ${percent(
              Math.min(MAX_SUBSCRIBER_SHARE, (level + 1) * SUBSCRIBERS_PER_QUALITY_LEVEL),
            )}`
          : `${label('hostInfo', 'another photo a turn, saying what you tell them')} (${perTurn(PHOTO_COST)})`;
    return {
      message: `${name} → ${level + 1}: ${effect} · ${formatMoney(economy.investPrice(network, kind))}`,
      color: economy.canInvest(network, kind) ? COLORS.gain : COLORS.loss,
    };
  };
  const SHORT = { engagement: 'engage', quality: 'quality', hosts: 'host' };
  const investButtons = ['engagement', 'quality', 'hosts'].map((kind, i) => ({
    kind,
    button: hudButton(
      YOU_X + i * (INVEST_WIDTH + BUTTON_GAP),
      INVEST_TOP,
      INVEST_WIDTH,
      INVEST_HEIGHT,
      describeInvestment(kind),
      () => economy.invest(economy.player, kind),
    ),
  }));
  const drawInvestments = () => {
    const network = economy.player;
    for (const { kind, button } of investButtons) {
      const short = label(`${kind}Short`, SHORT[kind]);
      button.draw({
        caption: economy.maxedOut(network, kind)
          ? `${short} max`
          : `+ ${short} ${dollars(economy.investPrice(network, kind))}`,
        enabled: runs() && economy.canInvest(network, kind),
      });
    }
  };

  // What else your level lets you do: up to two buttons, or a line about your pay
  const actionsNow = () => {
    // (a viewer shares & subscribes on the TV, see ViewerScreen)
    if (career.level >= OWNER) {
      const network = economy.player;
      return [
        {
          caption: `${label('dividend', 'take a dividend')} ${dollars(DIVIDEND)}`,
          enabled: economy.canTakeDividend(network),
          press: () => economy.takeDividend(network),
          describe: () => ({
            message: `${label('dividend', 'take a dividend')}: ${formatMoney(DIVIDEND)} ${label('outOf', 'out of')} ${network.name} (${formatMoney(network.money)})`,
          }),
        },
      ];
    }
    return [];
  };
  const actions = [0, 1].map((i) =>
    hudButton(
      YOU_X + i * (ACTION_WIDTH + BUTTON_GAP),
      ACTION_TOP,
      ACTION_WIDTH,
      ACTION_HEIGHT,
      () => actionsNow()[i]?.describe?.() ?? null,
      () => actionsNow()[i]?.press?.(),
    ),
  );
  const payText = text(12, COLORS.dim, YOU_X, ACTION_TOP + 3);
  const drawActions = () => {
    const now = actionsNow();
    actions.forEach((button, i) =>
      button.draw(now[i] ? { ...now[i], visible: true } : { caption: '', visible: false }),
    );
    // Employees & hosts: what they're paid
    payText.text =
      career.level === EMPLOYEE
        ? `${label('wage', 'wage')} ${perTurn(EMPLOYEE_WAGE)} · +${formatMoney(GOOD_PHOTO_BONUS)} ${label('perGoodPhoto', 'a good photo')}`
        : career.level === HOST
          ? `${label('wage', 'wage')} ${perTurn(HOST_WAGE)} · +${formatMoney(HOST_BONUS_PER_WATCHER)} ${label('perWatcher', 'a watcher')}`
          : '';
  };

  /* ---------- Column 2: the networks ---------- */

  // Every network, then the people watching nothing
  const TUNED_OUT = null;
  const rows = [...economy.networks, TUNED_OUT];
  const bars = new Graphics();
  g.addChild(bars);

  // Hovering a network's row: who it casts as victims & aggressors (and, from the inside, its numbers)
  const describeNetwork = (network) => () => {
    const byPortrayal = GROUPS.map((_, i) => i).sort(
      (a, b) => network.framing[b] - network.framing[a],
    );
    const list = (test) =>
      byPortrayal
        .filter((i) => test(network.framing[i]))
        .map(groupName)
        .join(', ') || '–';
    const click =
      career.level === VIEWER && network !== career.home
        ? ` · ${label('clickToWatch', 'click to watch')}`
        : '';
    const numbers = insider()
      ? ` · ${stockName(network)} · ${label('subscribers', 'subscribers')} ${formatMillions(economy.subscribersOf(network))}`
      : '';
    return {
      message:
        `${network.name} · ${label('victim', 'victim')}: ${list((f) => f >= 0.1)} · ` +
        `${label('aggressor', 'aggressor')}: ${list((f) => f <= -0.1)}${numbers}${click}`,
    };
  };

  const rowTexts = rows.map((network, i) => {
    const y = ROWS_TOP + i * ROW_HEIGHT;
    const fill = network ? COLORS.text : COLORS.dim;
    const name = text(13, fill, ROWS_X, y);
    if (!network) name.text = label('tunedOut', 'tuned out');
    const viewers = text(13, fill, VIEWERS_RIGHT, y, 1);
    const levels = network ? text(11, COLORS.dim, LEVELS_X, y + 2) : null;
    const money = network ? text(13, fill, MONEY_RIGHT, y, 1) : null;
    let hit = null;
    if (network) {
      // Click a row: as a viewer, to watch it; as an investor, to pick it
      hit = new Container();
      hit.hitArea = new Rectangle(ROWS_X - 4, y, MONEY_RIGHT - ROWS_X + 8, ROW_HEIGHT);
      const describer = describeNetwork(network);
      makeButton(hit, {
        over: () => hover(describer),
        out: () => unhover(describer),
        press: () => {
          if (career.level === VIEWER) economy.watch(network);
          else if (career.level === INVESTOR) economy.select(network);
        },
      });
      g.addChild(hit);
    }
    return { network, name, viewers, levels, money, hit, y };
  });

  const drawRows = () => {
    bars.clear();
    const clickable = career.level === VIEWER || career.level === INVESTOR;
    const inside = insider();
    for (const { network, name, viewers, levels, money, hit, y } of rowTexts) {
      if (network) {
        hit.cursor = clickable ? 'pointer' : 'default';
        // ★ networks you control, ▶ the one you watch or work for
        const mark = career.controlled.has(network) ? '★ ' : network === career.home ? '▶ ' : '';
        name.text = `${mark}${network.name}`;
        name.style.fontWeight = network === career.home ? 'bold' : 'normal';
        // Highlight the network your controls act on (and, as an investor, the one you picked)
        if (network === economy.player || network === career.selected)
          bars
            .roundRect(ROWS_X - 4, y, MONEY_RIGHT - ROWS_X + 8, ROW_HEIGHT - 1, 4)
            .fill({ color: 0xffffff, alpha: network === economy.player ? 0.1 : 0.05 });
        levels.text = inside ? `e${network.engagement} q${network.quality} h${network.hosts}` : '';
        money.text = inside ? formatMoney(network.money) : '–';
        money.style.fill = inside && network.money < 0 ? COLORS.loss : COLORS.text;
      }
      const count = economy.viewersOf(network);
      viewers.text = formatMillions(count);
      const share = count / economy.population;
      bars.rect(BAR_X, y + 4, BAR_WIDTH, 9).fill({ color: 0xffffff, alpha: 0.12 });
      bars
        .rect(BAR_X, y + 4, Math.max(1, share * BAR_WIDTH), 9)
        .fill({ color: network ? network.color : 0x888888 });
      if (!network) continue;
      // How it casts each group: up for victim, down for aggressor
      const middle = y + ROW_HEIGHT / 2;
      bars
        .rect(FRAME_X, middle, GROUPS.length * (FRAME_BAR + 2) - 2, 1)
        .fill({ color: 0xffffff, alpha: 0.25 });
      network.framing.forEach((f, i) => {
        const h = Math.max(1, Math.abs(f) * 7);
        bars
          .rect(FRAME_X + i * (FRAME_BAR + 2), f >= 0 ? middle - h : middle + 1, FRAME_BAR, h)
          .fill({ color: GROUPS[i].color });
      });
    }
  };

  // How the news, all told, casts each group (weighted by viewers)
  text(11, COLORS.dim, ROWS_X, PORTRAYALS_TOP).text = label(
    'newsCasts',
    'how the news casts each group (aggressor ◀ ▶ victim)',
  );
  const portrayals = new Graphics();
  g.addChild(portrayals);
  const PORTRAYAL_WIDTH = ROWS_WIDTH / GROUPS.length;
  const PORTRAYALS_Y = PORTRAYALS_TOP + 16;
  const GAUGE_X = 54; // within each group's slot
  const GAUGE_WIDTH = PORTRAYAL_WIDTH - GAUGE_X - 6;
  const describePortrayal = (i) => () => ({
    message: `${groupName(i)} ${percent(economy.groupShares[i])} · ${label('newsCastsThem', 'the news casts them as')}: ${castName(economy.portrayals[i])}`,
  });
  GROUPS.forEach((_, i) => {
    const x = ROWS_X + i * PORTRAYAL_WIDTH;
    text(11, COLORS.text, x + 12, PORTRAYALS_Y - 2).text = groupName(i);
    const hit = new Container();
    hit.hitArea = new Rectangle(x, PORTRAYALS_Y - 4, PORTRAYAL_WIDTH, 16);
    hoverable(hit, describePortrayal(i));
    g.addChild(hit);
  });

  const drawPortrayals = () => {
    portrayals.clear();
    economy.portrayals.forEach((f, i) => {
      const x = ROWS_X + i * PORTRAYAL_WIDTH;
      portrayals.circle(x + 5, PORTRAYALS_Y + 5, 4).fill({ color: GROUPS[i].color });
      const centre = x + GAUGE_X + GAUGE_WIDTH / 2;
      const half = GAUGE_WIDTH / 2;
      portrayals
        .rect(x + GAUGE_X, PORTRAYALS_Y + 2, GAUGE_WIDTH, 6)
        .fill({ color: 0xffffff, alpha: 0.12 });
      if (Math.abs(f) > 0.01)
        portrayals
          .rect(f > 0 ? centre : centre + f * half, PORTRAYALS_Y + 2, Math.abs(f) * half, 6)
          .fill({ color: f > 0 ? VICTIM_COLOR : AGGRESSOR_COLOR });
      portrayals.rect(centre - 0.5, PORTRAYALS_Y, 1, 10).fill({ color: 0xffffff, alpha: 0.5 });
    });
  };

  /* ---------- Column 3: the country ---------- */

  // The population; how the country spreads from left to right (a histogram),
  // where each network's slant sits on it, and buttons to lean your news left or right.
  const populationText = text(12, COLORS.dim, IDEOLOGY_X, 4);
  const ideologyText = text(12, COLORS.dim, IDEOLOGY_X, 19);
  const polarizationText = text(12, COLORS.dim, IDEOLOGY_X, 33);
  const HISTOGRAM_LEFT = IDEOLOGY_X + LEAN_BUTTON + 6;
  const HISTOGRAM_WIDTH = IDEOLOGY_WIDTH - 2 * (LEAN_BUTTON + 6);
  const histogram = new Graphics();
  g.addChild(histogram);
  const scaleY = HISTOGRAM_TOP + HISTOGRAM_HEIGHT + 11;
  text(11, COLORS.dim, HISTOGRAM_LEFT, scaleY).text = label('left', 'left');
  text(11, COLORS.dim, HISTOGRAM_LEFT + HISTOGRAM_WIDTH, scaleY, 1).text = label('right', 'right');

  const slantAfter = (direction) => {
    const positions = [...economy.player.positions];
    shiftSlant(positions, direction);
    return leftRight(positions);
  };
  const describeLean = (direction) => () => {
    if (!spins()) return unlocksAt(HOST);
    const key = direction < 0 ? 'left' : 'right';
    const now = slantName(economy.slantOf(economy.player));
    return {
      message: `${label(key, key)}: ${economy.player.name} ${now} → ${slantName(slantAfter(direction))}`,
    };
  };
  const leanButtons = [-1, 1].map((direction) => {
    const button = new Container();
    const background = new Graphics();
    button.addChild(background);
    button.x = direction < 0 ? IDEOLOGY_X : IDEOLOGY_X + IDEOLOGY_WIDTH - LEAN_BUTTON;
    button.y = HISTOGRAM_TOP;
    button.hitArea = new Rectangle(0, 0, LEAN_BUTTON, HISTOGRAM_HEIGHT);
    const arrow = makeText(direction < 0 ? '◀' : '▶', font(12), { fill: COLORS.text });
    arrow.anchor.set(0.5);
    arrow.x = LEAN_BUTTON / 2;
    arrow.y = HISTOGRAM_HEIGHT / 2;
    button.addChild(arrow);
    g.addChild(button);
    const describer = describeLean(direction);
    makeButton(button, {
      over: () => hover(describer),
      out: () => unhover(describer),
      press: () => {
        if (spins()) economy.shiftSlant(economy.player, direction);
      },
    });
    return { button, background, describer };
  });

  const drawIdeology = () => {
    const { polarization } = economy.ideology;
    populationText.text = `${label('population', 'US population')}: ${Math.floor(
      economy.population,
    ).toLocaleString('en-US')}`;
    ideologyText.text = `${economy.player.name}: ${slantName(economy.slantOf(economy.player))}`;
    ideologyText.style.fill = hex(economy.player.color);
    polarizationText.text = `${label('polarization', 'polarization')}: ${polarization.toFixed(2)}`;

    histogram.clear();
    const shares = economy.ideologyHistogram(IDEOLOGY_BINS);
    const tallest = Math.max(...shares, 0.0001);
    const binWidth = HISTOGRAM_WIDTH / IDEOLOGY_BINS;
    histogram
      .rect(HISTOGRAM_LEFT, HISTOGRAM_TOP, HISTOGRAM_WIDTH, HISTOGRAM_HEIGHT)
      .fill({ color: 0xffffff, alpha: 0.06 });
    shares.forEach((share, i) => {
      const h = (share / tallest) * HISTOGRAM_HEIGHT;
      const x = -1 + ((i + 0.5) / IDEOLOGY_BINS) * 2;
      histogram
        .rect(HISTOGRAM_LEFT + i * binWidth, HISTOGRAM_TOP + HISTOGRAM_HEIGHT - h, binWidth - 1, h)
        .fill({ color: spectrumColor(x) });
    });
    // Each network's slant, as a marker under the histogram (yours on top)
    for (const network of [...economy.rivals, economy.player]) {
      const x = HISTOGRAM_LEFT + ((economy.slantOf(network) + 1) / 2) * HISTOGRAM_WIDTH;
      const y = HISTOGRAM_TOP + HISTOGRAM_HEIGHT + 2;
      histogram
        .poly([x, y, x - 4, y + 7, x + 4, y + 7])
        .fill({ color: network.color })
        .stroke({ color: 0x000000, width: 1 });
    }

    const unlocked = spins();
    for (const { button, background, describer } of leanButtons) {
      button.alpha = unlocked ? 1 : 0.35;
      button.cursor = unlocked ? 'pointer' : 'default';
      background.clear();
      background
        .roundRect(0, 0, LEAN_BUTTON, HISTOGRAM_HEIGHT, 5)
        .fill({ color: 0xffffff, alpha: unlocked && describe === describer ? 0.3 : 0.12 });
    }
  };

  /* ---------- Drawing & changes ---------- */

  /* ---------- As an employee: your show manager ---------- */

  // You, on the left: your level, money, where you work, your pay & progress
  const mText = (size, fill, x, y, anchorX = 0) => {
    const t = makeText('', font(size), { fill });
    t.x = x;
    t.y = y;
    t.anchor.x = anchorX;
    manager.addChild(t);
    return t;
  };
  const mLevel = mText(12, COLORS.dim, YOU_X, 6);
  const mWallet = mText(28, COLORS.text, YOU_X, 24);
  const mWhere = mText(14, COLORS.text, YOU_X, 62);
  const mPay = mText(12, COLORS.dim, YOU_X, 84);
  // How far to host (or, if you've been one, a button back to it), and a way out
  const backUp = () => career.reached > EMPLOYEE;
  const mProgress = hudButton(
    YOU_X,
    104,
    YOU_WIDTH,
    20,
    () => (backUp() ? { message: label('levelDoes_host', LEVEL_DOES.host) } : null),
    () => economy.switchLevel(HOST),
    manager,
  );
  const describeQuit = () => ({
    message: `${levelName(VIEWER)}: ${label('levelDoes_viewer', LEVEL_DOES.viewer)}`,
  });
  const mQuit = hudButton(
    YOU_X,
    130,
    YOU_WIDTH,
    18,
    describeQuit,
    () => economy.switchLevel(VIEWER),
    manager,
  );

  // The manager: a peep with a headset, and a speech bubble
  const MANAGER_X = ROWS_X + 34;
  const face = new Graphics();
  face.circle(MANAGER_X, 58, 30).fill({ color: 0xffffff }).stroke({ color: 0x000000, width: 3 });
  face.circle(MANAGER_X - 10, 54, 3.5).fill({ color: 0x000000 });
  face.circle(MANAGER_X + 10, 54, 3.5).fill({ color: 0x000000 });
  face.rect(MANAGER_X - 9, 71, 18, 3).fill({ color: 0x000000 }); // mouth
  // A headset (drawn on its own, so its strokes don't join the face's)
  const headset = new Graphics();
  headset
    .arc(MANAGER_X, 58, 36, Math.PI * 1.1, Math.PI * 1.9)
    .stroke({ color: 0x555555, width: 4 });
  headset.circle(MANAGER_X - 34, 66, 6).fill({ color: 0x555555 });
  manager.addChild(headset);
  manager.addChild(face);
  const managerName = mText(12, COLORS.dim, MANAGER_X, 98, 0.5);
  managerName.text = label('showManager', 'show manager');

  const BUBBLE_X = MANAGER_X + 56;
  const BUBBLE_WIDTH = Game.width - BUBBLE_X - 70;
  const bubble = new Graphics();
  bubble
    .roundRect(BUBBLE_X, 14, BUBBLE_WIDTH, 84, 14)
    .fill({ color: 0xffffff })
    .poly([BUBBLE_X + 2, 44, BUBBLE_X - 16, 58, BUBBLE_X + 2, 62])
    .fill({ color: 0xffffff });
  manager.addChild(bubble);
  const said = makeText('', font(17), {
    fill: '#222222',
    wordWrap: true,
    wordWrapWidth: BUBBLE_WIDTH - 32,
    lineHeight: 23,
  });
  said.x = BUBBLE_X + 16;
  said.y = 56;
  said.anchor.y = 0.5;
  manager.addChild(said);
  // The numbers behind it: your last photo, and the show's ratings
  const ratingsText = mText(13, COLORS.dim, BUBBLE_X, 110);

  const MANAGER_SAYS = {
    welcome: 'Welcome to {network}! Get out there and bring me a story people will watch.',
    great: "That's a story! {n} tuned in. Get me more like that.",
    okay: '{n} tuned in. Not bad, but find me something juicier.',
    nothing: 'Nobody tuned in. Catch them doing something interesting!',
    first: "We're #1 in the ratings. Keep it up.",
    behind: "We're #{rank} in the ratings: {leader} is beating us.",
  };
  const says = (key, values = {}) =>
    Object.entries(values).reduce(
      (line, [name, value]) => line.replace(`{${name}}`, value),
      label(`manager_${key}`, MANAGER_SAYS[key]),
    );
  const ranking = () => {
    const home = career.home;
    const ranked = [...economy.networks].sort(
      (a, b) => economy.viewersOf(b) - economy.viewersOf(a),
    );
    return { rank: ranked.indexOf(home) + 1, leader: ranked[0] };
  };
  let lastViewers = null;
  let lastWatchers = null;
  const speak = (watchers) => {
    const home = career.home;
    if (watchers === null) {
      said.text = says('welcome', { network: home.name });
    } else {
      const feedback = watchers >= 4 ? 'great' : watchers > 0 ? 'okay' : 'nothing';
      const { rank, leader } = ranking();
      said.text = `${says(feedback, { n: watchers })} ${
        rank === 1 ? says('first') : says('behind', { rank, leader: leader.name })
      }`;
    }
    for (let size = 17; size >= 12; size--) {
      said.style.fontSize = size;
      said.style.lineHeight = size + 6;
      if (said.height <= 76) break;
    }
    said.scale.set(1.04);
    Tween.get(said.scale).to({ x: 1, y: 1 }, _s(0.25), Ease.quadOut);
  };
  const drawManager = () => {
    const home = career.home;
    mLevel.text = backUp()
      ? levelName(EMPLOYEE)
      : `${levelName(EMPLOYEE)} · ${levelName(HOST)} ${label('next', 'next')}`;
    mWallet.text = formatMoney(career.wallet);
    mWhere.text = `${label('worksAt', 'at')} ${home.name}`;
    mWhere.style.fill = hex(home.color);
    mPay.text = `${label('wage', 'wage')} ${perTurn(EMPLOYEE_WAGE)} · +${formatMoney(GOOD_PHOTO_BONUS)} ${label('perGoodPhoto', 'a good photo')}`;
    mProgress.draw(
      backUp()
        ? { caption: `↑ ${label('backTo', 'back to')}: ${levelName(HOST)}` }
        : {
            caption: `${label('goodPhotos', 'good photos')} ${career.goodPhotos}/${GOOD_PHOTOS_FOR_HOST} → ${levelName(HOST)}`,
            enabled: false,
            done: career.progress,
          },
    );
    mQuit.draw({
      caption: `↩ ${label('quitJob', 'quit: back to watching TV')}`,
      color: COLORS.dim,
    });
    const viewers = economy.viewersOf(home);
    const { rank } = ranking();
    const change =
      lastViewers === null || Math.abs(viewers - lastViewers) < 5e4
        ? ''
        : ` (${viewers > lastViewers ? '▲' : '▼'}${formatMillions(Math.abs(viewers - lastViewers))})`;
    ratingsText.text =
      (lastWatchers === null
        ? ''
        : `${label('lastPhoto', 'last photo')}: ${lastWatchers} ${label('tunedIn', 'tuned in')} · `) +
      `${home.name}: ${formatMillions(viewers)} ${label('viewers', 'viewers')}${change} · #${rank} / ${economy.networks.length}`;
  };
  speak(null);

  function redraw() {
    const managed = career.level === EMPLOYEE;
    g.visible = !managed;
    manager.visible = managed;
    if (managed) {
      drawManager();
      drawInfo();
      return;
    }
    drawLadder();
    walletText.text = formatMoney(career.wallet);
    walletText.style.fill = career.wallet < 0 ? COLORS.loss : COLORS.text;
    whereText.text = where();
    whereText.style.fill = hex(economy.player.color);
    stockText.text = insider() ? stockName(economy.player) : `${label('stock', 'stock')} ?`;
    stockText.style.fill = insider() ? stockColor(economy.player) : COLORS.faint;
    nextButton.draw(nextStep());
    drawFraming();
    drawInvestments();
    drawActions();
    drawRows();
    drawPortrayals();
    drawIdeology();
    drawInfo();
  }

  // Your money's pop-ups appear just right of it
  const besideWallet = () => walletText.x + walletText.width + 10;
  let shownLevel = career.level;

  economy.onChange((event, amount, network) => {
    if (event === 'broadcast') {
      // Your show manager's verdict on your photo
      lastWatchers = amount;
      speak(amount);
      redraw();
      lastViewers = economy.viewersOf(career.home);
      return;
    }
    if (event === 'career' && amount === EMPLOYEE) {
      speak(null);
      lastViewers = economy.viewersOf(career.home);
    }
    redraw();
    if (career.level === EMPLOYEE) return; // (no pop-ups behind the manager)
    if (event === 'wallet') {
      if (Math.abs(amount) < 0.005) return;
      const gain = amount > 0;
      popUp(
        `${gain ? '+' : '-'}${formatMoney(Math.abs(amount))}`,
        gain ? COLORS.gain : COLORS.loss,
        besideWallet(),
        WALLET_Y + 4,
        15,
      );
      if (gain) bounce(walletText);
      return;
    }
    if (event === 'career') {
      // A promotion!
      if (amount !== shownLevel) {
        shownLevel = amount;
        const step = ladder[amount];
        popUp(`${levelName(amount)}!`, COLORS.gain, step.x, LADDER_Y + 8, 16);
        bounce(step);
      }
      return;
    }
    if (event === 'population') {
      bounce(populationText);
      return;
    }
    if (!network) return;
    const row = rowTexts.find((r) => r.network === network);
    if (!row) return;
    const color = hex(network.color);
    if (event === 'buzz') {
      popUp(`+${amount} ${label('buzz', 'buzz')}`, color, POP_UP_X, row.y);
      bounce(row.viewers);
    } else if (['payout', 'purchase', 'charge', 'dividend'].includes(event)) {
      if (insider()) bounce(row.money);
    } else if (event === 'engagement' || event === 'quality' || event === 'hosts') {
      popUp(`${label(event, event)} ${amount}`, color, POP_UP_X, row.y);
      bounce(row.levels);
    } else if (event === 'control') {
      popUp(`★ ${network.name}`, COLORS.gain, POP_UP_X, row.y);
      bounce(row.name);
    } else if (event === 'stock' && network === economy.player && insider()) {
      bounce(stockText);
    }
  });

  // As a viewer: you watched a broadcast
  self.watched = () => {
    popUp(
      `▶ ${career.home.name}`,
      hex(career.home.color),
      YOU_X + YOU_WIDTH - 90,
      WALLET_Y + 30,
      12,
    );
  };

  // Fade away when the game zooms out to "the real world"
  let hidden = false;
  self.fadeOut = () => {
    if (hidden) return;
    hidden = true;
    root.eventMode = 'none'; // (no more investing, recasting or leaning)
    Tween.get(root).to({ alpha: 0 }, _s(2), Ease.quadInOut);
  };

  redraw();
}
