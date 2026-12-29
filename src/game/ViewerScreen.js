import { Container, Graphics, Matrix, Rectangle, Sprite } from 'pixi.js';
import { Game } from '../core/Game.js';
import {
  Tween,
  Ease,
  _s,
  makeButton,
  makeRenderTexturePool,
  makeText,
  renderToTexture,
} from '../core/helpers.js';
import { edition, textStrings } from '../textStrings.js';
import { GROUPS } from './Groups.js';
import { EMPLOYEE, PREMIUM_PRICE } from './Career.js';
import { formatMoney } from './Economy.js';

/**************************************

VIEWER SCREEN:
As a viewer (see Career.js) you don't see the park: just a TV, showing the
channel you watch. Each broadcast is a picture of the park, with a headline
in that channel's spin. Under it: change channel, share, subscribe, and a
big button to decide the media is boring, and get a job.

Clicking the TV watches the next broadcast (a turn). It goes away while you
work, and comes back if you quit to watch TV again.

**************************************/

// The TV's screen, and the size of the pictures on it (16:9)
const SCREEN = { x: 192, y: 54, width: 576, height: 324 };
const PICTURE = { width: 320, height: 180 };
const FRAME = 20;
const INK = 0x222222;

// The buttons under the TV
const BUTTONS_TOP = 408;
const BUTTON_HEIGHT = 38;
const BIG_TOP = 458;
const BIG_HEIGHT = 62;

const label = (key, fallback) => textStrings[key] ?? fallback;
const groupName = (g) => label(`group_${GROUPS[g].name}`, GROUPS[g].name);
const hex = (color) => `#${color.toString(16).padStart(6, '0')}`;

export function ViewerScreen(scene) {
  const self = this;
  const { economy } = scene;
  const { career } = economy;

  const g = new Container();
  self.graphics = g;
  Game.stage.addChild(g);
  const font = (size, bold) => `${bold ? 'bold ' : ''}${size}px ${edition.uiFont}`;

  // An opaque background: the park keeps going underneath, unseen
  const background = new Graphics();
  background.rect(0, 0, Game.width, Game.height).fill({ color: 0x8c8c8c });
  background.eventMode = 'static'; // (clicks here don't reach the park)
  g.addChild(background);

  /* ---------- The TV ---------- */

  const tv = new Graphics();
  const centre = SCREEN.x + SCREEN.width / 2;
  // Antennae, legs, then the box
  tv.moveTo(centre, SCREEN.y - FRAME)
    .lineTo(centre - 110, 4)
    .moveTo(centre, SCREEN.y - FRAME)
    .lineTo(centre + 90, 10)
    .stroke({ color: INK, width: 9, cap: 'round' });
  tv.moveTo(SCREEN.x + 70, SCREEN.y + SCREEN.height + FRAME)
    .lineTo(SCREEN.x + 50, BUTTONS_TOP - 8)
    .moveTo(SCREEN.x + SCREEN.width - 70, SCREEN.y + SCREEN.height + FRAME)
    .lineTo(SCREEN.x + SCREEN.width - 50, BUTTONS_TOP - 8)
    .stroke({ color: INK, width: 9, cap: 'round' });
  tv.roundRect(
    SCREEN.x - FRAME,
    SCREEN.y - FRAME,
    SCREEN.width + 2 * FRAME,
    SCREEN.height + 2 * FRAME,
    26,
  ).fill({ color: INK });
  tv.rect(SCREEN.x, SCREEN.y, SCREEN.width, SCREEN.height).fill({ color: 0x000000 });
  g.addChild(tv);

  // The picture: a shot of the park
  const picture = new Sprite();
  picture.x = SCREEN.x;
  picture.y = SCREEN.y;
  picture.scale.set(SCREEN.width / PICTURE.width);
  g.addChild(picture);
  const nextTexture = makeRenderTexturePool(PICTURE.width, PICTURE.height);
  const shootPicture = () => {
    // Somewhere around a random peep
    const peeps = scene.world.peeps;
    const peep = peeps[Math.floor(Math.random() * peeps.length)];
    const cx = peep ? peep.x : Game.width / 2;
    const cy = peep ? peep.y - 30 : Game.height / 2;
    const sx = Math.min(Math.max(cx - PICTURE.width / 2, 0), Game.width - PICTURE.width);
    const sy = Math.min(Math.max(cy - PICTURE.height / 2, 0), Game.height - PICTURE.height);
    const graphics = scene.graphics;
    const matrix = new Matrix();
    matrix.translate(-graphics.x, -graphics.y);
    matrix.scale(1 / graphics.scale.x, 1 / graphics.scale.y);
    matrix.translate(-sx, -sy);
    const texture = nextTexture();
    renderToTexture(Game.renderer, scene.world.graphics, texture, matrix);
    picture.texture = texture;
  };

  // The channel's logo, top left, and the chyron along the bottom
  const logo = makeText('', font(18, true), {
    fill: '#FFFFFF',
    stroke: { color: 0x000000, width: 4, join: 'round' },
  });
  logo.x = SCREEN.x + 14;
  logo.y = SCREEN.y + 10;
  g.addChild(logo);
  const CHYRON_HEIGHT = 46;
  const chyron = new Graphics();
  g.addChild(chyron);
  const headline = makeText('', font(24, true), { fill: '#FFFFFF' });
  headline.anchor.y = 0.5;
  headline.x = SCREEN.x + 24;
  headline.y = SCREEN.y + SCREEN.height - CHYRON_HEIGHT / 2;
  g.addChild(headline);

  // A hint: click the TV to keep watching
  const hint = makeText(label('keepWatching', 'click the TV to keep watching ▶'), font(13), {
    fill: '#FFFFFF',
    stroke: { color: 0x000000, width: 3, join: 'round' },
  });
  hint.anchor.x = 1;
  hint.x = SCREEN.x + SCREEN.width - 12;
  hint.y = SCREEN.y + 12;
  hint.alpha = 0.8;
  g.addChild(hint);

  // A flash of static, when the picture changes
  const flash = new Graphics();
  flash.rect(SCREEN.x, SCREEN.y, SCREEN.width, SCREEN.height).fill({ color: 0xffffff });
  flash.alpha = 0;
  g.addChild(flash);

  // What the channel says: its spin on the groups (or, failing that, the news)
  let landed = false; // whether its host landed a story this turn
  economy.onChange((event, amount, network) => {
    if (event === 'buzz' && network === career.home) landed = true;
  });
  let spin = 0;
  const writeHeadline = () => {
    const framing = career.home.framing;
    const victim = framing.indexOf(Math.max(...framing));
    const aggressor = framing.indexOf(Math.min(...framing));
    const lines = [];
    if (framing[victim] > 0.15)
      lines.push(
        label('headlineVictim', '{group} UNDER ATTACK').replace('{group}', groupName(victim)),
      );
    if (framing[aggressor] < -0.15)
      lines.push(
        label('headlineAggressor', 'THE {group} THREAT').replace('{group}', groupName(aggressor)),
      );
    if (landed) lines.push(label('headlineBreaking', 'BREAKING NEWS FROM THE PARK'));
    if (!lines.length) lines.push(label('headlineQuiet', 'A QUIET DAY IN THE PARK'));
    return lines[spin++ % lines.length].toUpperCase();
  };

  const showBroadcast = () => {
    const network = career.home;
    shootPicture();
    logo.text = network.name.toUpperCase();
    logo.style.fill = hex(network.color);
    headline.text = writeHeadline();
    // Shrink the headline until it fits
    for (let size = 24; size >= 12; size--) {
      headline.style.fontSize = size;
      if (headline.width <= SCREEN.width - 48) break;
    }
    chyron.clear();
    chyron
      .rect(SCREEN.x, SCREEN.y + SCREEN.height - CHYRON_HEIGHT, SCREEN.width, CHYRON_HEIGHT)
      .fill({ color: 0x111111, alpha: 0.88 });
    chyron
      .rect(SCREEN.x, SCREEN.y + SCREEN.height - CHYRON_HEIGHT, 10, CHYRON_HEIGHT)
      .fill({ color: network.color });
    flash.alpha = 0.7;
    Tween.get(flash).to({ alpha: 0 }, _s(0.3), Ease.quadOut);
  };

  // Click the TV: the next broadcast
  const screenButton = new Container();
  screenButton.hitArea = new Rectangle(SCREEN.x, SCREEN.y, SCREEN.width, SCREEN.height);
  makeButton(screenButton, {
    press: () => {
      landed = false;
      scene.watchBroadcast();
    },
  });
  g.addChild(screenButton);

  /* ---------- The buttons ---------- */

  // A rounded button with a caption; draw() it with its caption & whether it's enabled
  const button = (x, y, width, height, { color = 0xffffff, alpha = 0.85, size = 16, press }) => {
    const b = new Container();
    b.x = x;
    b.y = y;
    const box = new Graphics();
    const caption = makeText('', font(size, true), { fill: '#222222' });
    caption.anchor.set(0.5);
    caption.x = width / 2;
    caption.y = height / 2;
    b.addChild(box, caption);
    b.hitArea = new Rectangle(0, 0, width, height);
    let over = false;
    let enabled = true;
    const draw = (words = caption.text, on = enabled, fill = color) => {
      enabled = on;
      caption.text = words;
      for (let s = size; s >= 10; s--) {
        caption.style.fontSize = s;
        if (caption.width <= width - 16) break;
      }
      box.clear();
      box
        .roundRect(0, 0, width, height, 8)
        .fill({ color: fill, alpha: on ? (over ? 1 : alpha) : 0.35 });
      b.cursor = on ? 'pointer' : 'default';
    };
    makeButton(b, {
      over: () => {
        over = true;
        draw();
      },
      out: () => {
        over = false;
        draw();
      },
      press: () => {
        if (!enabled) return;
        press();
        b.scale.set(0.97);
        Tween.get(b.scale).to({ x: 1, y: 1 }, _s(0.15), Ease.quadOut);
      },
    });
    g.addChild(b);
    return { b, caption, draw };
  };

  // Change channel: ◀ the channel ▶
  const ARROW = 40;
  const channels = economy.networks;
  const turnTo = (step) => {
    const i = channels.indexOf(career.home);
    economy.watch(channels[(i + step + channels.length) % channels.length]);
  };
  const previous = button(SCREEN.x, BUTTONS_TOP, ARROW, BUTTON_HEIGHT, { press: () => turnTo(-1) });
  const channelName = button(SCREEN.x + ARROW + 4, BUTTONS_TOP, 168, BUTTON_HEIGHT, {
    size: 15,
    press: () => turnTo(1),
  });
  const next = button(SCREEN.x + ARROW + 176, BUTTONS_TOP, ARROW, BUTTON_HEIGHT, {
    press: () => turnTo(1),
  });
  previous.draw('◀');
  next.draw('▶');

  // Share & subscribe
  const share = button(SCREEN.x + 272, BUTTONS_TOP, 140, BUTTON_HEIGHT, {
    press: () => economy.share(),
  });
  const subscribe = button(SCREEN.x + 420, BUTTONS_TOP, SCREEN.width - 420, BUTTON_HEIGHT, {
    press: () => economy.setPremium(!career.premium),
  });

  // The big one
  const getJob = button(SCREEN.x, BIG_TOP, SCREEN.width, BIG_HEIGHT, {
    color: 0xcc2b2b,
    alpha: 0.95,
    size: 26,
    press: () => economy.getJob(),
  });
  getJob.caption.style.fill = '#FFFFFF';

  const drawButtons = () => {
    const home = career.home;
    channelName.draw(`${label('channel', 'channel')}: ${home.name}`, true, home.color);
    share.draw(`↗ ${label('share', 'share')}`, !career.sharedThisTurn);
    subscribe.draw(
      career.premium
        ? `★ ${label('subscribed', 'subscribed')}`
        : `${label('subscribe', 'subscribe')} ${formatMoney(PREMIUM_PRICE)}${label('perTurn', '/turn')}`,
      career.premium || career.wallet >= PREMIUM_PRICE,
      career.premium ? 0x7cff8a : 0xffffff,
    );
    getJob.draw(
      career.employer
        ? `${label('backToWork', 'back to work at')} ${career.employer.name}`
        : `${label('getJob', 'media is boring: get a job at')} ${home.name}`,
    );
  };

  /* ---------- Changes ---------- */

  let shownChannel = career.home;
  let gone = false;
  economy.onChange((event) => {
    if (career.level >= EMPLOYEE) return self.leave();
    if (gone) self.comeBack();
    if (event === 'career' && career.home !== shownChannel) {
      shownChannel = career.home;
      landed = false;
      showBroadcast();
    }
    drawButtons();
  });

  // A turn went by: the next broadcast
  self.broadcast = () => {
    if (!gone) showBroadcast();
  };

  // You got a job: off to the park
  self.leave = () => {
    if (gone) return;
    gone = true;
    g.eventMode = 'none';
    Tween.get(g)
      .to({ alpha: 0 }, _s(0.8), Ease.quadInOut)
      .call(() => {
        if (gone) g.visible = false;
      });
  };

  // You quit: back to the TV
  self.comeBack = () => {
    if (!gone) return;
    gone = false;
    g.visible = true;
    g.eventMode = 'auto';
    g.alpha = 0;
    Tween.get(g).to({ alpha: 1 }, _s(0.5), Ease.quadInOut);
    landed = false;
    showBroadcast();
  };

  drawButtons();
  // (the first picture once the park has drawn itself)
  setTimeout(() => self.broadcast(), 50);
}
