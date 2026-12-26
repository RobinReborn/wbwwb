import { Container, Sprite } from 'pixi.js';
import { Game } from '../core/Game.js';
import { Tween, Ease, _s, makeSprite, makeText } from '../core/helpers.js';
import { Camera } from './Camera.js';
import { edition, isPersianEdition } from '../textStrings.js';

/**************************************

TV:
Is a prop you can add a photo to.

**************************************/

Game.addToManifest({
  tv: 'sprites/tv.png',
  chyron: 'sprites/chyron.png',
  chyron2: 'sprites/chyron2.png',
  chyron3: 'sprites/chyron3.png',
});

export function TV(scene) {
  const self = this;
  self._CLASS_ = 'TV';

  // Properties
  self.scene = scene;
  self.x = Game.width / 2;
  self.y = Game.height / 2 + 80;
  self.width = 150;
  self.height = 180;

  // Graphics
  const g = new Container();
  const bg = makeSprite('tv');
  bg.anchor.x = 0.5;
  bg.anchor.y = 1.0;
  bg.scale.x = bg.scale.y = 0.5;
  g.addChild(bg);
  self.graphics = g;

  // Offset
  self.offset = {
    x: 0,
    y: -113.5,
    scale: 8,
  };

  // Photo container
  const photoContainer = new Container();
  const conversion = 0.5; // from 1/4 to 1/8
  photoContainer.x = self.offset.x - Camera.WIDTH * 0.5 * conversion;
  photoContainer.y = self.offset.y - Camera.HEIGHT * 0.5 * conversion;
  photoContainer.scale.x = photoContainer.scale.y = conversion;
  g.addChild(photoContainer);

  // Update
  self.update = function () {
    self.updateGraphics();
  };
  self.updateGraphics = function () {
    g.x = self.x;
    g.y = self.y;
  };

  // PHOTO
  let photo;
  self.placePhoto = function (options) {
    // OPTIONS
    const photoTexture = options.photo;
    const text = options.text || '';

    // Clear screen
    photoContainer.removeChildren();

    // Add photo now
    photo = new Sprite(photoTexture);
    photoContainer.addChild(photo);

    // Chryon container
    const chyron = new Container();
    chyron.alpha = 0;
    chyron.x = isPersianEdition ? +15 : -15; // slides in from the reading direction
    Tween.get(chyron).to({ alpha: 1 }, _s(0.5), Ease.quadInOut);
    Tween.get(chyron).to({ x: 0 }, _s(0.8), Ease.quadInOut);
    photoContainer.addChild(chyron);

    // Chyron BG
    let resourceName;
    if (options.nothing) resourceName = 'chyron3';
    else if (options.fail) resourceName = 'chyron2';
    else resourceName = 'chyron';
    const bg = makeSprite(resourceName);
    bg.scale.x = bg.scale.y = 1 / 8;
    chyron.addChild(bg);

    // Chyron Text
    if (!options.nothing) {
      let fontsize = 50;
      if (!isPersianEdition) {
        // Shrink long headlines to fit
        const max = 14;
        fontsize = 100;
        if (text.length > max) fontsize = Math.floor((max * fontsize) / text.length);
      }
      const label = makeText(text + edition.pad, `bold ${fontsize}px ${edition.uiFont}`, {
        align: isPersianEdition ? 'right' : 'left',
        fill: '#FFF',
      });
      label.scale.x = label.scale.y = 0.2;
      label.anchor.x = 0;
      label.anchor.y = 0.5;
      label.x = isPersianEdition ? 30 : 45;
      label.y = isPersianEdition ? 120 : 115;
      chyron.addChild(label);
    }
  };

  // Update!
  self.update();
}
