/**************************************

HUD:
Your money, the country's population & markets, your investments, every
network's slice of the viewers, and what the country believes, in the corner
of the screen. Pop-ups show changes.

**************************************/

import { Container, Graphics, Rectangle } from 'pixi.js';
import { Tween, Ease, _s, makeText, makeButton } from '../core/helpers.js';
import { edition, textStrings } from '../textStrings.js';
import {
  ENGAGEMENT_PULL_PER_LEVEL,
  MARKET_PRICE,
  MAX_SUBSCRIBER_SHARE,
  SUBSCRIBERS_PER_QUALITY_LEVEL,
  formatMillions,
  formatMoney,
} from './Economy.js';
import { leftRight, shiftSlant } from './Ideology.js';

const PADDING = 10;
const WIDTH = 372;
const ROW_HEIGHT = 19;
const MARKETS_TOP = 54;
const INVEST_TOP = 80; // the engagement & quality buttons
const INVEST_HEIGHT = 20;
const ROWS_TOP = 108;
const IDEOLOGY_BINS = 30;
const HISTOGRAM_HEIGHT = 30;
const LEAN_BUTTON = 22; // width of the lean left / right buttons
const STRIP_X = 118; // where the strip of markets starts
const NAME_WIDTH = 124;
const BAR_WIDTH = 56;
const VIEWERS_RIGHT = 250; // right edge of the viewers column
const LEVELS_X = 262; // each network's engagement & quality levels; money is right of that
const COLORS = { text: '#FFFFFF', dim: '#B0B0B0', loss: '#FF6B6B', gain: '#7CFF8A' };

const label = (key, fallback) => textStrings[key] ?? fallback;
const hex = (color) => `#${color.toString(16).padStart(6, '0')}`;
const percent = (share) => `${Math.round(share * 100)}%`;

export function Hud(economy) {
  const self = this;

  const g = new Container();
  g.x = g.y = 12;
  self.graphics = g;

  const font = (size) => `${size}px ${edition.uiFont}`;
  const text = (size, fill, x, y) => {
    const t = makeText('', font(size), { fill });
    t.x = x;
    t.y = y;
    g.addChild(t);
    return t;
  };

  // Background
  // Rows: every network, then the people watching nothing, then those out of reach
  const TUNED_OUT = null;
  const NO_COVERAGE = 'noCoverage';
  const rows = [...economy.networks, TUNED_OUT, NO_COVERAGE];
  const IDEOLOGY_TOP = ROWS_TOP + rows.length * ROW_HEIGHT + 6;
  const height = IDEOLOGY_TOP + HISTOGRAM_HEIGHT + 44;
  const panel = new Graphics()
    .roundRect(0, 0, WIDTH, height, 10)
    .fill({ color: 0x000000, alpha: 0.6 });
  g.addChild(panel);

  // Money & population
  const moneyText = text(22, COLORS.text, PADDING, 4);
  const populationText = text(13, COLORS.dim, PADDING, 34);
  const subscribersText = text(13, COLORS.dim, WIDTH - PADDING, 10);
  subscribersText.anchor.x = 1;

  // Markets: how many you have, and a strip of all of them, sized by population.
  // Yours are filled in; a coloured dot under a market marks each rival there.
  // Hover a market to see it (described next to the panel), click it to buy it.
  const marketsText = text(13, COLORS.dim, PADDING, MARKETS_TOP - 2);
  const tooltip = makeText('', font(14), {
    fill: COLORS.text,
    fontWeight: 'bold',
    stroke: { color: 0x000000, width: 4, join: 'round' },
  });
  tooltip.x = WIDTH + 10;
  g.addChild(tooltip);
  const showTooltip = (message, color, y) => {
    tooltip.visible = true;
    tooltip.text = message;
    tooltip.style.fill = color ?? COLORS.text;
    tooltip.y = y;
  };
  let hoveredMarket = null;
  const marketCells = economy.markets.map((market) => {
    const cell = new Graphics();
    g.addChild(cell);
    makeButton(cell, {
      over: () => {
        hoveredMarket = market;
        drawMarkets();
      },
      out: () => {
        if (hoveredMarket === market) {
          hoveredMarket = null;
          tooltip.visible = false;
        }
        drawMarkets();
      },
      press: () => {
        if (!economy.buyMarket(economy.player, market.index)) bounce(marketsText);
      },
    });
    return { market, cell };
  });

  const describeMarket = (market) => {
    const player = economy.player;
    const name = `${label('market', 'market')} ${market.index + 1}: ${formatMillions(market.population)}`;
    if (player.markets.has(market.index))
      return { message: `${name} · ${label('yours', 'yours')}` };
    if (economy.canBuyMarket(player, market.index)) {
      return {
        message: `${name} · ${label('buy', 'buy')} ${formatMoney(MARKET_PRICE)}`,
        color: COLORS.gain,
      };
    }
    return {
      message: `${name} · ${label('need', 'need')} ${formatMoney(MARKET_PRICE)}`,
      color: COLORS.loss,
    };
  };

  const drawMarkets = () => {
    const player = economy.player;
    marketsText.text = `${label('markets', 'markets')}: ${player.markets.size}/${economy.markets.length}`;
    if (hoveredMarket) {
      const { message, color } = describeMarket(hoveredMarket);
      showTooltip(message, color, MARKETS_TOP - 3);
    }

    const gap = 2;
    const width = WIDTH - PADDING - STRIP_X - gap * (economy.markets.length - 1);
    let x = STRIP_X;
    for (const { market, cell } of marketCells) {
      const w = Math.max(3, market.share * width);
      const mine = player.markets.has(market.index);
      const hovered = market === hoveredMarket;
      cell.clear();
      cell
        .rect(x, MARKETS_TOP, w, 11)
        .fill({ color: 0xffffff, alpha: mine ? 0.9 : hovered ? 0.4 : 0.15 });
      economy.rivals
        .filter((rival) => rival.markets.has(market.index))
        .forEach((rival, i) => {
          cell.circle(x + 3 + i * 5, MARKETS_TOP + 16, 2).fill({ color: rival.color });
        });
      cell.hitArea = new Rectangle(x, MARKETS_TOP - 4, w + gap, 24);
      x += w + gap;
    }
  };

  // Investments: a button each for engagement & quality. Hover for what it does.
  const INVESTMENTS = ['engagement', 'quality'];
  let hoveredInvestment = null;
  const buttonWidth = (WIDTH - PADDING * 2 - 8) / 2;
  const investButtons = INVESTMENTS.map((kind, i) => {
    const button = new Container();
    const background = new Graphics();
    button.addChild(background);
    button.x = PADDING + i * (buttonWidth + 8);
    button.y = INVEST_TOP;
    button.hitArea = new Rectangle(0, 0, buttonWidth, INVEST_HEIGHT);
    g.addChild(button);
    const caption = makeText('', font(13), { fill: COLORS.text });
    caption.anchor.set(0.5);
    caption.x = buttonWidth / 2;
    caption.y = INVEST_HEIGHT / 2;
    button.addChild(caption);
    makeButton(button, {
      over: () => {
        hoveredInvestment = kind;
        drawInvestments();
      },
      out: () => {
        if (hoveredInvestment === kind) {
          hoveredInvestment = null;
          tooltip.visible = false;
        }
        drawInvestments();
      },
      press: () => {
        if (!economy.invest(economy.player, kind)) bounce(caption);
      },
    });
    return { kind, background, caption };
  });

  const maxedOut = (kind) =>
    kind === 'quality' && economy.subscriberShare(economy.player) >= MAX_SUBSCRIBER_SHARE;

  const describeInvestment = (kind) => {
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

  const drawInvestments = () => {
    const player = economy.player;
    for (const { kind, background, caption } of investButtons) {
      const affordable = economy.canInvest(player, kind);
      const hovered = kind === hoveredInvestment;
      background.clear();
      background
        .roundRect(0, 0, buttonWidth, INVEST_HEIGHT, 5)
        .fill({ color: 0xffffff, alpha: hovered && affordable ? 0.3 : 0.12 });
      caption.text = maxedOut(kind)
        ? `${label(kind, kind)} ${player[kind]} · max`
        : `+ ${label(kind, kind)} ${player[kind] + 1} · ${formatMoney(economy.investPrice(player, kind))}`;
      caption.style.fill = affordable ? COLORS.text : COLORS.dim;
    }
    if (hoveredInvestment) {
      const { message, color } = describeInvestment(hoveredInvestment);
      showTooltip(message, color, INVEST_TOP);
    }
  };

  // One row per network: name, share bar, viewers, investment levels, money
  const bars = new Graphics();
  g.addChild(bars);
  const rowTexts = rows.map((row, i) => {
    const y = ROWS_TOP + i * ROW_HEIGHT;
    const network = typeof row === 'object' ? row : null; // (null for tuned out)
    const isPlayer = network?.isPlayer;
    const fill = network ? COLORS.text : COLORS.dim;
    const name = text(13, fill, PADDING, y);
    name.text =
      row === NO_COVERAGE
        ? label('noCoverage', 'no coverage')
        : !network
          ? label('tunedOut', 'tuned out')
          : isPlayer
            ? `★ ${label('you', 'YOU')}`
            : network.name;
    if (isPlayer) name.style.fontWeight = 'bold';
    const viewers = text(13, fill, VIEWERS_RIGHT, y);
    viewers.anchor.x = 1;
    const levels = network ? text(11, COLORS.dim, LEVELS_X, y + 2) : null;
    const money = network ? text(13, fill, WIDTH - PADDING, y) : null;
    if (money) money.anchor.x = 1;
    return { row, network, viewers, levels, money, y };
  });

  const redraw = () => {
    moneyText.text = formatMoney(economy.money);
    moneyText.style.fill = economy.money < 0 ? COLORS.loss : COLORS.text;
    populationText.text = `${label('population', 'US population')}: ${Math.floor(
      economy.population,
    ).toLocaleString('en-US')}`;

    subscribersText.text = `${label('subscribers', 'subscribers')}: ${formatMillions(
      economy.subscribersOf(economy.player),
    )}`;

    drawMarkets();
    drawInvestments();
    drawIdeology();

    bars.clear();
    for (const { row, network, viewers, levels, money, y } of rowTexts) {
      if (levels) levels.text = `e${network.engagement} q${network.quality}`;
      const count = row === NO_COVERAGE ? economy.noCoverage : economy.viewersOf(network);
      viewers.text = formatMillions(count);
      if (money) {
        money.text = formatMoney(network.money);
        money.style.fill = network.money < 0 ? COLORS.loss : COLORS.text;
      }
      const share = count / economy.population;
      const x = PADDING + NAME_WIDTH;
      bars.rect(x, y + 4, BAR_WIDTH, 9).fill({ color: 0xffffff, alpha: 0.12 });
      bars
        .rect(x, y + 4, Math.max(1, share * BAR_WIDTH), 9)
        .fill({ color: network ? network.color : row === NO_COVERAGE ? 0x555555 : 0x888888 });
    }
  };

  // Ideology: how the country spreads from left to right (a histogram), where
  // each network's slant sits on it, and buttons to lean your news left or right.
  const ideologyText = text(13, COLORS.dim, PADDING, IDEOLOGY_TOP);
  const polarizationText = text(13, COLORS.dim, WIDTH - PADDING, IDEOLOGY_TOP);
  polarizationText.anchor.x = 1;
  const HISTOGRAM_TOP = IDEOLOGY_TOP + 20;
  const HISTOGRAM_LEFT = PADDING + LEAN_BUTTON + 6;
  const HISTOGRAM_WIDTH = WIDTH - 2 * HISTOGRAM_LEFT;
  const histogram = new Graphics();
  g.addChild(histogram);
  const leftText = text(11, COLORS.dim, HISTOGRAM_LEFT, HISTOGRAM_TOP + HISTOGRAM_HEIGHT + 10);
  leftText.text = label('left', 'left');
  const rightText = text(
    11,
    COLORS.dim,
    HISTOGRAM_LEFT + HISTOGRAM_WIDTH,
    HISTOGRAM_TOP + HISTOGRAM_HEIGHT + 10,
  );
  rightText.anchor.x = 1;
  rightText.text = label('right', 'right');

  // From blue (left) through grey to red (right)
  const blend = (from, to, t) =>
    [16, 8, 0].reduce((color, shift) => {
      const a = (from >> shift) & 0xff;
      const b = (to >> shift) & 0xff;
      return color | (Math.round(a + (b - a) * t) << shift);
    }, 0);
  const spectrumColor = (x) =>
    x < 0 ? blend(0x909090, 0x4a7fe0, -x) : blend(0x909090, 0xe05a5a, x);

  const slantName = (slant) => `${slant >= 0 ? '+' : ''}${slant.toFixed(2)}`;
  const slantAfter = (direction) => {
    const positions = [...economy.player.positions];
    shiftSlant(positions, direction);
    return leftRight(positions);
  };
  let hoveredLean = 0;
  const leanButtons = [-1, 1].map((direction) => {
    const button = new Container();
    const background = new Graphics();
    button.addChild(background);
    button.x = direction < 0 ? PADDING : WIDTH - PADDING - LEAN_BUTTON;
    button.y = HISTOGRAM_TOP;
    button.hitArea = new Rectangle(0, 0, LEAN_BUTTON, HISTOGRAM_HEIGHT);
    const arrow = makeText(direction < 0 ? '◀' : '▶', font(13), { fill: COLORS.text });
    arrow.anchor.set(0.5);
    arrow.x = LEAN_BUTTON / 2;
    arrow.y = HISTOGRAM_HEIGHT / 2;
    button.addChild(arrow);
    g.addChild(button);
    makeButton(button, {
      over: () => {
        hoveredLean = direction;
        drawIdeology();
      },
      out: () => {
        if (hoveredLean === direction) {
          hoveredLean = 0;
          tooltip.visible = false;
        }
        drawIdeology();
      },
      press: () => economy.shiftSlant(economy.player, direction),
    });
    return { direction, background };
  });

  const drawIdeology = () => {
    const { polarization } = economy.ideology;
    const yourSlant = economy.slantOf(economy.player);
    ideologyText.text = `${label('ideology', 'ideology')} · ${label('slant', 'your slant')}: ${slantName(yourSlant)}`;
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

    for (const { direction, background } of leanButtons) {
      background.clear();
      background
        .roundRect(0, 0, LEAN_BUTTON, HISTOGRAM_HEIGHT, 5)
        .fill({ color: 0xffffff, alpha: direction === hoveredLean ? 0.3 : 0.12 });
    }
    if (hoveredLean) {
      const key = hoveredLean < 0 ? 'left' : 'right';
      showTooltip(
        `${label(key, key)}: ${label('slant', 'your slant')} ${slantName(yourSlant)} → ${slantName(slantAfter(hoveredLean))}`,
        COLORS.text,
        HISTOGRAM_TOP + 6,
      );
    }
  };

  // A pop-up to the right of the panel, that floats up & fades out
  const popUp = (message, color, y, size = 20) => {
    const t = makeText(message, font(size), {
      fill: color,
      fontWeight: 'bold',
      stroke: { color: 0x000000, width: 4, join: 'round' },
    });
    t.x = WIDTH + 10;
    t.y = y;
    g.addChild(t);
    Tween.get(t)
      .wait(_s(0.6))
      .to({ y: y - 18, alpha: 0 }, _s(1), Ease.quadInOut)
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

  economy.onChange((event, amount, network) => {
    redraw();
    const row = rowTexts.find((r) => r.network === network);
    if (network?.isPlayer) {
      if (event === 'charge') {
        popUp(`-${formatMoney(amount)}`, COLORS.loss, 2);
      } else if (event === 'payout') {
        popUp(`+${formatMoney(amount)}`, COLORS.gain, 2);
        bounce(moneyText);
      } else if (event === 'buzz') {
        popUp(`+${amount} ${label('buzz', 'buzz')}`, COLORS.gain, row.y - 6);
        bounce(row.viewers);
      } else if (event === 'purchase') {
        popUp(`-${formatMoney(amount)}`, COLORS.loss, 2);
      } else if (event === 'market') {
        popUp(`+1 ${label('market', 'market')}`, COLORS.gain, row.y - 1, 14);
        bounce(marketsText);
      } else if (event === 'engagement' || event === 'quality') {
        popUp(`${label(event, event)} ${amount}`, COLORS.gain, row.y - 1, 14);
        bounce(row.levels);
      }
    } else if (network) {
      // Rivals: just their stories & pay, next to their row
      if (event === 'buzz') {
        popUp(`+${amount} ${label('buzz', 'buzz')}`, hex(network.color), row.y - 1, 14);
        bounce(row.viewers);
      } else if (event === 'payout' || event === 'purchase') {
        bounce(row.money);
      } else if (event === 'market') {
        popUp(`+1 ${label('market', 'market')}`, hex(network.color), row.y - 1, 14);
      } else if (event === 'engagement' || event === 'quality') {
        popUp(`${label(event, event)} ${amount}`, hex(network.color), row.y - 1, 14);
        bounce(row.levels);
      }
    } else if (event === 'population') {
      popUp(`+${amount.toLocaleString('en-US')}`, COLORS.dim, 32, 14);
    }
  });

  // Fade away when the game zooms out to "the real world"
  let hidden = false;
  self.fadeOut = () => {
    if (hidden) return;
    hidden = true;
    g.eventMode = 'none'; // (no more buying, investing or leaning)
    Tween.get(g).to({ alpha: 0 }, _s(2), Ease.quadInOut);
  };

  redraw();
}
