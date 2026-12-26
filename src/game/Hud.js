/**************************************

HUD:
Your money, the country's population, and every network's slice
of the viewers, in the corner of the screen. Pop-ups show changes.

**************************************/

import { Container, Graphics } from 'pixi.js';
import { Tween, Ease, _s, makeText } from '../core/helpers.js';
import { edition, textStrings } from '../textStrings.js';
import { formatMillions, formatMoney } from './Economy.js';

const PADDING = 10;
const WIDTH = 332;
const ROW_HEIGHT = 19;
const ROWS_TOP = 58;
const NAME_WIDTH = 124;
const BAR_WIDTH = 56;
const VIEWERS_RIGHT = 250; // right edge of the viewers column; money is right of that
const COLORS = { text: '#FFFFFF', dim: '#B0B0B0', loss: '#FF6B6B', gain: '#7CFF8A' };

const label = (key, fallback) => textStrings[key] ?? fallback;
const hex = (color) => `#${color.toString(16).padStart(6, '0')}`;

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
  const rows = [...economy.networks, null]; // null: the people watching nothing
  const height = ROWS_TOP + rows.length * ROW_HEIGHT + PADDING - 4;
  const panel = new Graphics()
    .roundRect(0, 0, WIDTH, height, 10)
    .fill({ color: 0x000000, alpha: 0.6 });
  g.addChild(panel);

  // Money & population
  const moneyText = text(22, COLORS.text, PADDING, 4);
  const populationText = text(13, COLORS.dim, PADDING, 34);

  // One row per network: name, share bar, viewers
  const bars = new Graphics();
  g.addChild(bars);
  const rowTexts = rows.map((network, i) => {
    const y = ROWS_TOP + i * ROW_HEIGHT;
    const isPlayer = network?.isPlayer;
    const fill = network ? COLORS.text : COLORS.dim;
    const name = text(13, fill, PADDING, y);
    name.text = !network
      ? label('tunedOut', 'tuned out')
      : isPlayer
        ? `★ ${label('you', 'YOU')}`
        : network.name;
    if (isPlayer) name.style.fontWeight = 'bold';
    const viewers = text(13, fill, VIEWERS_RIGHT, y);
    viewers.anchor.x = 1;
    const money = network ? text(13, fill, WIDTH - PADDING, y) : null;
    if (money) money.anchor.x = 1;
    return { network, viewers, money, y };
  });

  const redraw = () => {
    moneyText.text = formatMoney(economy.money);
    moneyText.style.fill = economy.money < 0 ? COLORS.loss : COLORS.text;
    populationText.text = `${label('population', 'US population')}: ${Math.floor(
      economy.population,
    ).toLocaleString('en-US')}`;

    bars.clear();
    for (const { network, viewers, money, y } of rowTexts) {
      const count = economy.viewersOf(network);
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
        .fill({ color: network ? network.color : 0x888888 });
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
      }
    } else if (network) {
      // Rivals: just their stories & pay, next to their row
      if (event === 'buzz') {
        popUp(`+${amount} ${label('buzz', 'buzz')}`, hex(network.color), row.y - 1, 14);
        bounce(row.viewers);
      } else if (event === 'payout') {
        bounce(row.money);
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
    Tween.get(g).to({ alpha: 0 }, _s(2), Ease.quadInOut);
  };

  redraw();
}
