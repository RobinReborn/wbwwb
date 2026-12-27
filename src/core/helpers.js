/**
 * Small helpers shared by the whole game: timing, sprites, text and
 * render-to-texture. They wrap the PixiJS v8 API so game code stays short.
 */

import { AnimatedSprite, Assets, Matrix, RenderTexture, Sprite, Text } from 'pixi.js';

export { Tween, Ease } from './Tween.js';

export const TAU = Math.PI * 2;

// The game logic runs at a fixed 60 ticks per second.
export const FRAMERATE = 60;

// ANIMATION
export const BEAT = 1;

/** Convert seconds to ticks. */
export const _s = (seconds) => Math.ceil(FRAMERATE * seconds);

/** Shuffle an array in place (Fisher-Yates). */
export const shuffle = (array) => {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
};

// IMAGES

/** A loaded texture (or spritesheet) by its manifest key. */
export const getAsset = (key) => {
  const asset = Assets.get(key);
  if (!asset) throw new Error(`Asset "${key}" has not been loaded`);
  return asset;
};

export const makeSprite = (textureName) => new Sprite(getAsset(textureName));

/**
 * Make an animated sprite from a spritesheet whose frames are named
 * `<resourceName>0000`, `<resourceName>0001`, ...
 */
export const makeMovieClip = (resourceName) => {
  const sheet = getAsset(resourceName);
  const numFrames = Object.keys(sheet.data.frames).length;
  const frames = [];
  for (let i = 0; i < numFrames; i++) {
    frames.push(sheet.textures[resourceName + String(i).padStart(4, '0')]);
  }

  const mc = new AnimatedSprite(frames);
  mc.gotoAndStop(0);
  mc.anchor.set(0.5, 1.0);
  return mc;
};

// TEXT

/**
 * Create text from a CSS-like font shorthand, e.g. `makeText("hi", "bold 50px Cairo")`.
 */
export const makeText = (text, font, style = {}) => {
  const match = /^(?:(bold)\s+)?(\d+)px\s+(.+)$/.exec(font);
  if (!match) throw new Error(`Unsupported font "${font}"`);
  const [, weight, size, family] = match;
  return new Text({
    text,
    style: {
      fontFamily: family,
      fontSize: Number(size),
      fontWeight: weight ?? 'normal',
      ...style,
    },
  });
};

// RENDER TO TEXTURE

/** A pair of render textures to alternate between, so a texture is never drawn into itself. */
export const makeRenderTexturePool = (width, height) => {
  const pool = [RenderTexture.create({ width, height }), RenderTexture.create({ width, height })];
  let index = 0;
  return () => {
    const texture = pool[index];
    index = (index + 1) % pool.length;
    return texture;
  };
};

/**
 * Render `container` into `target`. `matrix`, if given, is applied on top of the
 * container's own transform (the PixiJS v4 behaviour the game was written for).
 */
export const renderToTexture = (renderer, container, target, matrix) => {
  container.updateLocalTransform();
  const transform = new Matrix().copyFrom(container.localTransform);
  if (matrix) transform.prepend(matrix);
  renderer.render({ container, target, transform, clear: true });
};

// INPUT

/**
 * Listen for pointer input anywhere on the stage. Each call replaces the
 * previous handlers, as only one thing controls the pointer at a time.
 *   move(position)          - the pointer moved
 *   press(position, event)  - mouse button down, or a touch ended (a tap)
 *   touch(position)         - a finger touched down
 *   release(position)       - mouse button up
 */
export const setPointerHandlers = (stage, { move, press, touch, release } = {}) => {
  stage.onglobalpointermove = move ? (e) => move(e.global) : null;
  stage.onpointerdown = (e) => {
    if (e.pointerType === 'mouse') press?.(e.global, e);
    else (touch ?? move)?.(e.global);
  };
  stage.onpointerup = (e) => {
    if (e.pointerType === 'mouse') release?.(e.global);
    else press?.(e.global, e);
  };
};

/**
 * Make a display object behave like a button.
 *   over() - hovered (or touched)
 *   out()  - no longer hovered
 *   press() - clicked (or tapped)
 */
export const makeButton = (target, { over, out, press }) => {
  target.eventMode = 'static';
  target.cursor = 'pointer';
  target.onpointerover = () => over?.();
  target.onpointerout = () => out?.();
  // Clicks on a button stop here, so they never also reach the stage
  // (where, if the button changed scene, the next scene's camera would take a photo)
  target.onpointerdown = (e) => {
    e.stopPropagation();
    if (e.pointerType === 'mouse') press?.();
    else over?.();
  };
  target.onpointerup = (e) => {
    e.stopPropagation();
    if (e.pointerType !== 'mouse') press?.();
  };
};
