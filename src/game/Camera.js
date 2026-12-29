import { Container, Sprite, Matrix } from 'pixi.js';
import { Game } from '../core/Game.js';
import {
  Tween,
  BEAT,
  _s,
  makeSprite,
  makeRenderTexturePool,
  renderToTexture,
  setPointerHandlers,
} from '../core/helpers.js';

/**************************************

CAMERA:
The graphics & controls for this sucka

**************************************/

Game.addToManifest({
  cam_frame: 'sprites/cam/cam.png',
  cam_flash: 'sprites/cam/cam-flash.png',
  cam_instructions: 'sprites/cam/cam-instructions.png',

  cam_snap: 'sounds/cam_snap.mp3',
});

Camera.WIDTH = Game.width / 4;
Camera.HEIGHT = Game.height / 4;

export function Camera(scene, options) {
  const self = this;
  options = options || {};

  // Properties
  self.scene = scene;
  self.x = Game.width / 2;
  self.y = Game.height / 2;
  self.width = Camera.WIDTH;
  self.height = Camera.HEIGHT;

  ////////////////////////////////
  ///// GRAPHICS /////////////////
  ////////////////////////////////

  // MAIN CONTAINER
  self.graphics = new Container();
  scene.graphics.addChild(self.graphics);

  // PHOTO
  self.photo = new Container();
  self.graphics.addChild(self.photo);
  self.photoTexture = null;

  // FLASH, FRAME, INSTRUCTIONS

  self.flash = makeSprite('cam_flash');
  self.flash.scale.x = self.flash.scale.y = 0.5;
  self.flash.anchor.x = self.flash.anchor.y = 0.5;
  self.flash.alpha = 0;
  self.graphics.addChild(self.flash);

  self.frame = makeSprite('cam_frame');
  self.frame.scale.x = self.frame.scale.y = 0.5;
  self.frame.anchor.x = self.frame.anchor.y = 0.5;
  self.graphics.addChild(self.frame);

  if (!options.noIntro) {
    self.instructions = makeSprite('cam_instructions');
    self.instructions.scale.x = self.instructions.scale.y = 0.5;
    self.instructions.anchor.x = 0.5;
    self.instructions.anchor.y = 0;
    self.instructions.y = 67.5;
    self.graphics.addChild(self.instructions);
    self.instructions.alpha = 0;
    Tween.get(self.instructions)
      .wait(_s(BEAT))
      .to({ alpha: 1 }, _s(BEAT * 0.5));
  }

  ////////////////////////////////
  ///// CONTROLS /////////////////
  ////////////////////////////////

  // Controls!
  self.frozen = false;
  setPointerHandlers(Game.stage, {
    move: function (pos) {
      self.x = pos.x;
      self.y = pos.y;
    },
    press: function () {
      // As a viewer, you don't take photos: a click watches the next broadcast
      if (!self.onDuty()) {
        scene.watchBroadcast?.();
        return;
      }

      // ONLY ONCE. FREEZE.
      if (self.frozen) return;
      if (!options.streaming) {
        self.frozen = true;
      }

      // Take Texture
      self.takePhoto();

      // Tell the director
      if (!options.streaming) {
        scene.director.takePhoto(self);
      }

      // SOUND!
      if (self.noSounds) return;
      Game.sounds.cam_snap.play();
    },
  });

  /////////////////////////////////////
  ///// PHOTO - TAKE, HIDE, RESET /////
  /////////////////////////////////////

  // Take Photo!
  self.takePhoto = function () {
    if (!options.streaming) {
      // Just update that...
      self.updatePosition();

      // Save the texture
      self.photoTexture = self.getTexture();

      // Make it part of my graphics
      const photo = new Sprite(self.photoTexture);
      photo.anchor.x = photo.anchor.y = 0.5;
      self.photo.removeChildren();
      self.photo.addChild(photo);
    }

    // Flash!
    self.flash.alpha = 1;
    Tween.get(self.flash).to({ alpha: 0 }, _s(0.25));

    // Fade out instructions...
    if (!options.noIntro) {
      const instr = self.instructions;
      if (instr.alpha > 0) {
        Tween.get(instr).to({ alpha: 0 }, _s(BEAT * 0.25));
      }
    }

    // Callback?
    if (options.onTakePhoto) {
      options.onTakePhoto();
    }
  };

  // Get texture!
  const nextRenderTexture = makeRenderTexturePool(self.width, self.height);
  self.getTexture = function () {
    // TAKE THE TEXTURE!
    const sw = self.width;
    const sh = self.height;
    const sx = self.x - sw / 2;
    const sy = self.y - sh / 2;

    const matrix = new Matrix();
    matrix.translate(-scene.graphics.x, -scene.graphics.y);
    matrix.scale(1 / scene.graphics.scale.x, 1 / scene.graphics.scale.y);
    matrix.translate(-sx, -sy);

    const renderTexture = nextRenderTexture();
    renderToTexture(Game.renderer, scene.world.graphics, renderTexture, matrix); // TO DO: higher rez

    // Return texture!
    return renderTexture;
  };

  // Hide Camera
  self.hide = function () {
    self.graphics.visible = false;
    self.photo.removeChildren();
  };

  // Reset Camera
  self.reset = function () {
    const g = self.graphics;
    g.scale.x = g.scale.y = 1;
    g.visible = true;
    self.frozen = false;
    self.updatePosition();
  };

  //////////////////////////
  ///// UPDATE /////////////
  //////////////////////////

  // Update
  self.updatePosition = function () {
    // Constraints
    if (self.x < self.width / 2) self.x = self.width / 2;
    if (self.x > Game.width - self.width / 2) self.x = Game.width - self.width / 2;
    if (self.y < self.height / 2) self.y = self.height / 2;
    if (self.y > Game.height - self.height / 2) self.y = Game.height - self.height / 2;

    // Container moves!
    self.graphics.x = self.x;
    self.graphics.y = self.y;
  };
  // Whether you're taking photos (in the game: only once you've got a job, see Career.js)
  self.onDuty = () => !scene.economy || scene.economy.career.takesPhotos;

  self.update = function () {
    if (!self.frozen) self.updatePosition();
    self.graphics.renderable = self.onDuty();
  };

  // And that's all she wrote.
  self.update();

  //////////////////////////
  ///// MISC CRAP //////////
  //////////////////////////

  self.isOverTV = function (smaller) {
    const x = self.x;
    const y = self.y;
    const cx = Game.width / 2;
    const cy = Game.height / 2;
    const w = smaller ? 140 : self.width;
    const h = smaller ? 90 : self.height;
    const l = cx - w / 2;
    const r = cx + w / 2;
    const t = cy - h / 2;
    const b = cy + h / 2;
    return l < x && x < r && t < y && y < b;
  };
}
