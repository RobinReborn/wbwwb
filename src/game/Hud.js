/**************************************

HUD:
The information panel, in its own strip above the game (see Game.hudStage),
in three columns:
- you: money, subscribers, population, who you cast as victims & aggressors,
  and investments,
- every network's slice of the viewers (and how it casts each group), then
  how the news, all told, casts each group,
- what the country believes, and your slant.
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
  SUBSCRIBERS_PER_QUALITY_LEVEL,
  formatMillions,
  formatMoney,
} from './Economy.js';
import { leftRight, shiftSlant } from './Ideology.js';
import { GROUPS, shiftFraming } from './Groups.js';

const COLORS = { text: '#FFFFFF', dim: '#A8A8A8', loss: '#FF6B6B', gain: '#7CFF8A' };

// Column 1: you
const YOU_X = 14;
const YOU_WIDTH = 246;
const FRAMING_TOP = 54; // a cell per group: ◀ more aggressor, ▶ more victim
const FRAMING_HEIGHT = 26;
const CELL_GAP = 4;
const CELL_WIDTH = (YOU_WIDTH - CELL_GAP * (GROUPS.length - 1)) / GROUPS.length;
const ARROW_WIDTH = 17;
const INVEST_TOP = 86; // the engagement & quality buttons, one above the other
const INVEST_HEIGHT = 20;

// Column 2: the networks
const ROWS_X = 290;
const ROWS_TOP = 10;
const ROW_HEIGHT = 19;
const BAR_X = ROWS_X + 114;
const BAR_WIDTH = 40;
const VIEWERS_RIGHT = BAR_X + BAR_WIDTH + 50;
const FRAME_X = VIEWERS_RIGHT + 10; // how the network casts each group: a little bar each
const FRAME_BAR = 8;
const LEVELS_X = FRAME_X + GROUPS.length * (FRAME_BAR + 2) + 8;
const MONEY_RIGHT = LEVELS_X + 112;
const POP_UP_X = MONEY_RIGHT + 10; // where the networks' pop-ups appear
const ROWS_WIDTH = 436;
const PORTRAYALS_TOP = 113; // how the news, all told, casts each group

// Column 3: ideology
const IDEOLOGY_X = 742;
const IDEOLOGY_WIDTH = 204;
const HISTOGRAM_TOP = 46;
const HISTOGRAM_HEIGHT = 48;
const LEAN_BUTTON = 20; // width of the lean left / right buttons
const IDEOLOGY_BINS = 30;

// The line along the bottom
const INFO_Y = 150;

const label = (key, fallback) => textStrings[key] ?? fallback;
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

  const g = new Container();
  self.graphics = g;
  Game.hudStage.addChild(g);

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
  const hint = label(
    'hudHint',
    'hover over anything here for details · ◀ ▶ cast a group as aggressor or victim · lean your news',
  );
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
    const { message, color } = describe?.() ?? { message: hint, color: COLORS.dim };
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

  /* ---------- Column 1: you ---------- */

  const moneyText = text(24, COLORS.text, YOU_X, 4);
  const subscribersText = text(13, COLORS.dim, YOU_X + YOU_WIDTH, 12, 1);
  const populationText = text(13, COLORS.dim, YOU_X, 36);

  // Framing: a cell per group, with how you cast it (a gauge from aggressor,
  // on the left, to victim, on the right) and arrows to recast it.
  const describeFraming = (g, direction) => () => {
    const player = economy.player;
    const now = player.framing[g];
    const after = shiftFraming([...player.framing], g, direction)[g];
    const people = percent(economy.groupShares[g]);
    const yours = percent(economy.audienceMixOf(player)[g]);
    return {
      message:
        `${groupName(g)} ${people} · ${label('viewers', 'viewers')} ${yours} · ` +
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
        press: () => economy.shiftFraming(economy.player, g, direction),
      });
      return { direction, highlight, describer };
    });
    return { g, cell, background, gauge, arrows };
  });
  framingCells.forEach(({ cell }) => g.addChild(cell));

  const drawFraming = () => {
    for (const { g: group, background, gauge, arrows } of framingCells) {
      const f = economy.player.framing[group];
      background.clear();
      background
        .roundRect(0, 0, CELL_WIDTH, FRAMING_HEIGHT, 5)
        .fill({ color: 0xffffff, alpha: 0.08 });
      const centre = CELL_WIDTH / 2;
      const half = (CELL_WIDTH - 2 * ARROW_WIDTH) / 2 - 1;
      gauge.clear();
      gauge.circle(centre, 8, 5).fill({ color: GROUPS[group].color });
      gauge.rect(centre - half, 17, 2 * half, 4).fill({ color: 0xffffff, alpha: 0.15 });
      if (Math.abs(f) > 0.01)
        gauge
          .rect(f > 0 ? centre : centre + f * half, 17, Math.abs(f) * half, 4)
          .fill({ color: f > 0 ? VICTIM_COLOR : AGGRESSOR_COLOR });
      gauge.rect(centre - 0.5, 15, 1, 8).fill({ color: 0xffffff, alpha: 0.5 });
      for (const { highlight, describer } of arrows) {
        highlight.clear();
        if (describe === describer)
          highlight
            .roundRect(0, 0, ARROW_WIDTH, FRAMING_HEIGHT, 5)
            .fill({ color: 0xffffff, alpha: 0.25 });
      }
    }
  };

  // Investments: a button each for engagement & quality
  const maxedOut = (kind) =>
    kind === 'quality' && economy.subscriberShare(economy.player) >= MAX_SUBSCRIBER_SHARE;
  const describeInvestment = (kind) => () => {
    const player = economy.player;
    const level = player[kind];
    const name = `${label(kind, kind)} ${level}`;
    if (maxedOut(kind)) return { message: `${name}: max` };
    const effect =
      kind === 'engagement'
        ? `+${ENGAGEMENT_PULL_PER_LEVEL} ${label('buzz', 'buzz')}, ${label('steady', 'steady')}`
        : `${label('subscribers', 'subscribers')} ${percent(economy.subscriberShare(player))} → ${percent(
            Math.min(MAX_SUBSCRIBER_SHARE, (level + 1) * SUBSCRIBERS_PER_QUALITY_LEVEL),
          )}`;
    return {
      message: `${name} → ${level + 1}: ${effect}`,
      color: economy.canInvest(player, kind) ? COLORS.gain : COLORS.loss,
    };
  };
  const investButtons = ['engagement', 'quality'].map((kind, i) => {
    const button = new Container();
    const background = new Graphics();
    button.addChild(background);
    button.x = YOU_X;
    button.y = INVEST_TOP + i * (INVEST_HEIGHT + 6);
    button.hitArea = new Rectangle(0, 0, YOU_WIDTH, INVEST_HEIGHT);
    g.addChild(button);
    const caption = makeText('', font(13), { fill: COLORS.text });
    caption.anchor.set(0.5);
    caption.x = YOU_WIDTH / 2;
    caption.y = INVEST_HEIGHT / 2;
    button.addChild(caption);
    const describer = describeInvestment(kind);
    makeButton(button, {
      over: () => hover(describer),
      out: () => unhover(describer),
      press: () => {
        if (!economy.invest(economy.player, kind)) bounce(caption);
      },
    });
    return { kind, background, caption, describer };
  });

  const drawInvestments = () => {
    const player = economy.player;
    for (const { kind, background, caption, describer } of investButtons) {
      const affordable = economy.canInvest(player, kind);
      background.clear();
      background
        .roundRect(0, 0, YOU_WIDTH, INVEST_HEIGHT, 5)
        .fill({ color: 0xffffff, alpha: describe === describer && affordable ? 0.3 : 0.12 });
      caption.text = maxedOut(kind)
        ? `${label(kind, kind)} ${player[kind]} · max`
        : `+ ${label(kind, kind)} ${player[kind] + 1} · ${formatMoney(economy.investPrice(player, kind))}`;
      caption.style.fill = affordable ? COLORS.text : COLORS.dim;
    }
  };

  /* ---------- Column 2: the networks ---------- */

  // Every network, then the people watching nothing
  const TUNED_OUT = null;
  const rows = [...economy.networks, TUNED_OUT];
  const bars = new Graphics();
  g.addChild(bars);

  // Hovering a network's row: who it casts as victims & aggressors
  const describeNetwork = (network) => () => {
    const name = network.isPlayer ? label('you', 'YOU') : network.name;
    const byPortrayal = GROUPS.map((_, i) => i).sort(
      (a, b) => network.framing[b] - network.framing[a],
    );
    const list = (test) =>
      byPortrayal
        .filter((i) => test(network.framing[i]))
        .map(groupName)
        .join(', ') || '–';
    return {
      message:
        `${name} · ${label('victim', 'victim')}: ${list((f) => f >= 0.1)} · ` +
        `${label('aggressor', 'aggressor')}: ${list((f) => f <= -0.1)}`,
    };
  };

  const rowTexts = rows.map((network, i) => {
    const y = ROWS_TOP + i * ROW_HEIGHT;
    const fill = network ? COLORS.text : COLORS.dim;
    const name = text(13, fill, ROWS_X, y);
    name.text = !network
      ? label('tunedOut', 'tuned out')
      : network.isPlayer
        ? `★ ${label('you', 'YOU')}`
        : network.name;
    if (network?.isPlayer) name.style.fontWeight = 'bold';
    const viewers = text(13, fill, VIEWERS_RIGHT, y, 1);
    const levels = network ? text(11, COLORS.dim, LEVELS_X, y + 2) : null;
    const money = network ? text(13, fill, MONEY_RIGHT, y, 1) : null;
    if (network) {
      const hit = new Container();
      hit.hitArea = new Rectangle(ROWS_X, y, MONEY_RIGHT - ROWS_X, ROW_HEIGHT);
      hoverable(hit, describeNetwork(network));
      g.addChild(hit);
    }
    return { network, viewers, levels, money, y };
  });

  const drawRows = () => {
    bars.clear();
    for (const { network, viewers, levels, money, y } of rowTexts) {
      if (levels) levels.text = `e${network.engagement} q${network.quality}`;
      const count = economy.viewersOf(network);
      viewers.text = formatMillions(count);
      if (money) {
        money.text = formatMoney(network.money);
        money.style.fill = network.money < 0 ? COLORS.loss : COLORS.text;
      }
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

  /* ---------- Column 3: ideology ---------- */

  // How the country spreads from left to right (a histogram), where each
  // network's slant sits on it, and buttons to lean your news left or right.
  const ideologyText = text(13, COLORS.dim, IDEOLOGY_X, 6);
  const polarizationText = text(13, COLORS.dim, IDEOLOGY_X, 24);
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
    const key = direction < 0 ? 'left' : 'right';
    const now = slantName(economy.slantOf(economy.player));
    return {
      message: `${label(key, key)}: ${label('slant', 'your slant')} ${now} → ${slantName(slantAfter(direction))}`,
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
      press: () => economy.shiftSlant(economy.player, direction),
    });
    return { background, describer };
  });

  const drawIdeology = () => {
    const { polarization } = economy.ideology;
    ideologyText.text = `${label('slant', 'your slant')}: ${slantName(economy.slantOf(economy.player))}`;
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

    for (const { background, describer } of leanButtons) {
      background.clear();
      background
        .roundRect(0, 0, LEAN_BUTTON, HISTOGRAM_HEIGHT, 5)
        .fill({ color: 0xffffff, alpha: describe === describer ? 0.3 : 0.12 });
    }
  };

  /* ---------- Drawing & changes ---------- */

  function redraw() {
    moneyText.text = formatMoney(economy.money);
    moneyText.style.fill = economy.money < 0 ? COLORS.loss : COLORS.text;
    subscribersText.text = `${label('subscribers', 'subscribers')}: ${formatMillions(
      economy.subscribersOf(economy.player),
    )}`;
    populationText.text = `${label('population', 'US population')}: ${Math.floor(
      economy.population,
    ).toLocaleString('en-US')}`;
    drawFraming();
    drawInvestments();
    drawRows();
    drawPortrayals();
    drawIdeology();
    drawInfo();
  }

  // Your money's pop-ups appear just right of it
  const besideMoney = () => moneyText.x + moneyText.width + 10;

  economy.onChange((event, amount, network) => {
    redraw();
    const row = rowTexts.find((r) => r.network === network);
    if (network?.isPlayer) {
      if (event === 'charge' || event === 'purchase') {
        popUp(`-${formatMoney(amount)}`, COLORS.loss, besideMoney(), 8, 16);
      } else if (event === 'payout') {
        popUp(`+${formatMoney(amount)}`, COLORS.gain, besideMoney(), 8, 16);
        bounce(moneyText);
      } else if (event === 'buzz') {
        popUp(`+${amount} ${label('buzz', 'buzz')}`, COLORS.gain, POP_UP_X, row.y);
        bounce(row.viewers);
      } else if (event === 'engagement' || event === 'quality') {
        popUp(`${label(event, event)} ${amount}`, COLORS.gain, POP_UP_X, row.y);
        bounce(row.levels);
      }
    } else if (network) {
      // Rivals: next to their row, in their colour
      const color = hex(network.color);
      if (event === 'buzz') {
        popUp(`+${amount} ${label('buzz', 'buzz')}`, color, POP_UP_X, row.y);
        bounce(row.viewers);
      } else if (event === 'payout' || event === 'purchase') {
        bounce(row.money);
      } else if (event === 'engagement' || event === 'quality') {
        popUp(`${label(event, event)} ${amount}`, color, POP_UP_X, row.y);
        bounce(row.levels);
      }
    } else if (event === 'population') {
      popUp(
        `+${amount.toLocaleString('en-US')}`,
        COLORS.dim,
        populationText.x + populationText.width + 8,
        36,
        12,
      );
    }
  });

  // Fade away when the game zooms out to "the real world"
  let hidden = false;
  self.fadeOut = () => {
    if (hidden) return;
    hidden = true;
    g.eventMode = 'none'; // (no more investing, recasting or leaning)
    Tween.get(g).to({ alpha: 0 }, _s(2), Ease.quadInOut);
  };

  redraw();
}
