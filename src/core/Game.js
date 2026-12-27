/**************************************

GAME SINGLETON:
Handles the DOM, load, init, update & render loops.
There are two canvases: the game itself, and above it a strip for the HUD
(the information panel), so the panel never covers the picture.

**************************************/

import { Assets, Container, autoDetectRenderer } from 'pixi.js';
import { Howl, Howler } from 'howler';
import { SceneManager } from './SceneManager.js';
import { FRAMERATE, Tween } from './helpers.js';
import { edition, localizeAsset } from '../textStrings.js';

export const Game = {
  // PROPERTIES
  width: 960,
  height: 540,
  hudHeight: 176,
  stats: null,
  paused: false,

  renderer: null,
  stage: null,
  hudRenderer: null,
  hudStage: null,
  scene: null,
  sceneManager: null,

  // Assets to load. manifest2 is the (small) preloader manifest.
  manifest: {},
  manifest2: {},
  sounds: {},
};

// INIT
// `scenes` maps scene names to scene constructors.
// Pass `startScene` to skip the preloader and jump directly to a scene.
Game.init = async ({ scenes, startScene, showStats = false }) => {
  // Set up PIXI
  Game.renderer = await autoDetectRenderer({
    width: Game.width,
    height: Game.height,
    preference: 'webgl',
    background: '#000000',
  });
  document.querySelector('#stage').appendChild(Game.renderer.canvas);

  Game.stage = new Container();
  Game.stage.eventMode = 'static';
  Game.stage.hitArea = Game.renderer.screen;

  // The HUD's own canvas, above the game's
  Game.hudRenderer = await autoDetectRenderer({
    width: Game.width,
    height: Game.hudHeight,
    preference: 'webgl',
    background: '#161616',
  });
  document.querySelector('#hud').appendChild(Game.hudRenderer.canvas);
  Game.hudStage = new Container();
  Game.hudStage.eventMode = 'static';
  Game.hudStage.hitArea = Game.hudRenderer.screen;

  // Mr Doob Stats
  if (showStats) {
    const { default: Stats } = await import('stats.js');
    Game.stats = new Stats();
    Game.stats.showPanel(0); // 0: fps, 1: ms, 2: mb, 3+: custom
    document.body.appendChild(Game.stats.dom);
  }

  // The canvas font must be ready before any text is drawn.
  await Promise.all([
    document.fonts.load(`25px ${edition.uiFont}`),
    document.fonts.load(`25px ${edition.serifFont}`),
  ]);

  // Scene Manager
  Game.sceneManager = new SceneManager(scenes);

  // Preloader assets first, then (unless we're skipping it) the preloader scene.
  await Game.loadAssets({ preloader: true });
  if (startScene) {
    await Game.loadAssets();
    Game.sceneManager.gotoScene(startScene);
  } else {
    Game.sceneManager.gotoScene('Preloader');
  }
  startLoop();
};

// UPDATE & ANIMATE
// Logic runs at a fixed 60 ticks/second; rendering runs once per display frame.

Game.update = () => {
  if (Game.paused) return;
  Tween.tick();
  Game.sceneManager.update();
};

Game.animate = () => {
  Game.stats?.begin();
  if (!Game.paused) {
    Game.renderer.render(Game.stage);
    Game.hudRenderer.render(Game.hudStage);
  }
  Game.stats?.end();
};

const TICK_MS = 1000 / FRAMERATE;
const MAX_TICKS_PER_FRAME = 5; // don't spiral after the tab was in the background

function startLoop() {
  let last = performance.now();
  let accumulator = 0;
  const frame = (now) => {
    accumulator += now - last;
    last = now;
    let ticks = 0;
    while (accumulator >= TICK_MS && ticks < MAX_TICKS_PER_FRAME) {
      Game.update();
      accumulator -= TICK_MS;
      ticks++;
    }
    if (ticks === MAX_TICKS_PER_FRAME) accumulator = 0;
    Game.animate();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

// GAME PAUSED?
// ON BLUR & PAUSE

const modalShade = document.getElementById('modal_shade');
const pausedOverlay = document.getElementById('paused');

window.addEventListener('blur', () => {
  if (Game.scene?.UNPAUSEABLE) return;
  modalShade.style.display = 'block';
  pausedOverlay.style.display = 'block';
  Game.paused = true;
  updateSound();
});

const unpause = () => {
  modalShade.style.display = 'none';
  pausedOverlay.style.display = 'none';
  Game.paused = false;
  updateSound();
};
modalShade.addEventListener('click', unpause);
pausedOverlay.addEventListener('click', unpause);

// MUTE
// A button in the corner (and the M key) mutes the game. It's remembered
// between visits, and pausing & unpausing leave it alone.

const MUTE_KEY = 'wbwwb-muted';
const muteButton = document.getElementById('mute');

const remembered = () => {
  try {
    return localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false; // (storage can be blocked, e.g. in some embeds)
  }
};
Game.muted = remembered();

function updateSound() {
  Howler.mute(Game.muted || Game.paused);
  muteButton.setAttribute('aria-pressed', String(Game.muted));
  const action = Game.muted ? 'unmute' : 'mute';
  muteButton.setAttribute('aria-label', action);
  muteButton.title = `${action} (M)`;
}

Game.setMuted = (muted) => {
  Game.muted = muted;
  try {
    localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
  } catch {
    // not remembered, then
  }
  updateSound();
};

muteButton.addEventListener('click', () => {
  Game.setMuted(!Game.muted);
  muteButton.blur(); // (so a later space or enter doesn't toggle it again)
});
window.addEventListener('keydown', (event) => {
  if (event.key.toLowerCase() !== 'm' || event.repeat) return;
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  Game.setMuted(!Game.muted);
});
updateSound();

// LOADING, and ADDING TO MANIFEST.

const loadSound = (src) =>
  new Promise((resolve, reject) => {
    const base = src.slice(0, -'.mp3'.length);
    const sound = new Howl({ src: [`${base}.opus`, `${base}.m4a`, src] });
    sound.once('load', () => resolve(sound));
    sound.once('loaderror', (_id, error) => reject(new Error(`Could not load ${src}: ${error}`)));
  });

Game.loadAssets = async ({ preloader = false, onProgress = () => {} } = {}) => {
  const manifest = preloader ? Game.manifest2 : Game.manifest;
  const entries = Object.entries(manifest);

  const sounds = entries.filter(([, src]) => src.endsWith('.mp3'));
  const images = entries.filter(([, src]) => !src.endsWith('.mp3'));

  // Progress is shared between images (by PIXI's ratio) and sounds (by count)
  const total = entries.length;
  let imageProgress = 0;
  let soundsLoaded = 0;
  const reportProgress = () =>
    onProgress(total === 0 ? 1 : (imageProgress * images.length + soundsLoaded) / total);

  // Sounds: leave them to Howler
  const soundsLoading = sounds.map(async ([key, src]) => {
    Game.sounds[key] = await loadSound(src);
    soundsLoaded++;
    reportProgress();
  });

  // Images & spritesheets: leave them to PIXI
  for (const [key, src] of images) {
    if (!Assets.resolver.hasKey(key)) Assets.add({ alias: key, src });
  }
  const imagesLoading = Assets.load(
    images.map(([key]) => key),
    (ratio) => {
      imageProgress = ratio;
      reportProgress();
    },
  );

  await Promise.all([imagesLoading, ...soundsLoading]);
};

// Add To Manifest
Game.addToManifest = (keyValues, preloader = false) => {
  const manifest = preloader ? Game.manifest2 : Game.manifest;
  for (const [key, src] of Object.entries(keyValues)) manifest[key] = localizeAsset(src);
};
