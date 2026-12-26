import { Sprite } from 'pixi.js';
import { Game } from '../core/Game.js';
import { Scene } from '../core/Scene.js';
import {
  makeSprite,
  makeMovieClip,
  makeText,
  makeRenderTexturePool,
  renderToTexture,
  makeButton,
} from '../core/helpers.js';
import { textStrings, edition, isPersianEdition } from '../textStrings.js';
import { Cursor } from '../misc/Cursor.js';

Game.addToManifest(
  {
    bg_preload: 'sprites/bg_preload.png',
    bg_preload_2: 'sprites/bg_preload_2.png',
    preload_play: 'sprites/misc/preload_play.json',
  },
  true,
);

export function Scene_Preloader() {
  const self = this;
  Scene.call(self);

  // Background!
  Game.stage.addChild(makeSprite('bg_preload'));

  // RECURSIVE SCREEN
  const nextRenderTexture = makeRenderTexturePool(Game.width, Game.height);
  self.stream = new Sprite();
  self.stream.x = 722;
  self.stream.y = 359;
  self.stream.scale.x = self.stream.scale.y = 0.29;
  self.stream.anchor.x = self.stream.anchor.y = 0.5;
  self.stream.rotation = 0.087263889;
  Game.stage.addChild(self.stream);

  // Background! #2
  Game.stage.addChild(makeSprite('bg_preload_2'));

  // Loading Bar
  const bar = makeMovieClip('preload_play');
  bar.anchor.x = bar.anchor.y = 0.5;
  bar.x = 278;
  bar.y = isPersianEdition ? 250 : 225;
  Game.stage.addChild(bar);
  let barEase = 0.9;

  // Loading text
  const text = makeText('loading... 0%', `25px ${edition.uiFont}`, {
    fill: '#4C4C4C',
    align: 'center',
  });
  text.anchor.x = 0.5;
  text.anchor.y = 0.5;
  text.x = bar.x;
  text.y = bar.y;
  Game.stage.addChild(text);

  // Playing time text
  const playingTimeText = makeText(
    textStrings['playingTime'] + edition.pad,
    `32px ${edition.uiFont}`,
    {
      fill: '#FFFFFF',
      align: 'center',
    },
  ); // \n hack. needed when the text field cuts some of the string font's bottom
  playingTimeText.anchor.x = 0.5;
  playingTimeText.anchor.y = 0.5;
  playingTimeText.x = bar.x;
  playingTimeText.y = isPersianEdition ? 345 : 300;
  Game.stage.addChild(playingTimeText);

  // Warning text
  const warningText = makeText(textStrings['warning'], `25px ${edition.uiFont}`, {
    fill: '#666666',
    align: 'center',
  });
  warningText.anchor.x = 0.5;
  warningText.anchor.y = 0.5;
  warningText.x = bar.x;
  warningText.y = 422;
  Game.stage.addChild(warningText);

  // CURSOR
  const cursor = new Cursor(self);
  Game.stage.addChild(cursor.graphics);

  // Update!
  self.update = function () {
    // RECURSIVE SCREEN
    const renderTexture = nextRenderTexture();
    renderToTexture(Game.renderer, Game.stage, renderTexture);
    self.stream.texture = renderTexture;

    // THE BUTTON!
    let scale = bar.scale.x;
    const gotoScale = bar.currentFrame == 2 ? 1.02 : 1.0;
    scale = scale * barEase + gotoScale * (1 - barEase);
    bar.scale.x = bar.scale.y = scale;

    // Ya
    cursor.update(bar.currentFrame == 2);
  };

  Game.loadAssets({
    onProgress: function (ratio) {
      const percent = Math.floor(ratio * 100);
      text.text = 'loading... ' + percent + '%';
    },
  }).then(function () {
    Game.stage.removeChild(text);
    bar.gotoAndStop(1);
    bar.scale.x = bar.scale.y = 1.1;

    // INTERACTIVITY!
    makeButton(bar, {
      over: function () {
        barEase = 0.5;
        bar.gotoAndStop(2);
      },
      out: function () {
        bar.gotoAndStop(1);
      },
      press: function () {
        Game.sounds.squeak.play();
        setTimeout(function () {
          Game.sceneManager.gotoScene('Game'); // (the intro quote is skipped)
        }, 200);
      },
    });
  });
}
