import { Container } from 'pixi.js';
import { Game } from '../core/Game.js';
import { Scene } from '../core/Scene.js';
import { Tween, BEAT, _s, makeSprite, makeMovieClip, makeButton } from '../core/helpers.js';
import { SHARE_TEXT, SHARE_URL, openLink } from '../config.js';
import { Cursor } from '../misc/Cursor.js';
import { edition, isPersianEdition } from '../textStrings.js';

Game.addToManifest({
  logo: 'sprites/postcredits/logo.png',

  facebook: 'sprites/postcredits/facebook.png',
  twitter: 'sprites/postcredits/twitter.png',

  end_button: 'sprites/postcredits/end_button.json',
});

export function Scene_Post_Post_Credits() {
  const self = this;
  Scene.call(self);

  self.UNPAUSEABLE = true; // HACK.

  // Layers, yo.
  Game.stage.addChild(makeSprite('blackout'));
  const cont = new Container();
  Game.stage.addChild(cont);
  cont.visible = false;
  cont.addChild(makeSprite('logo'));

  // _addButton
  let isHovering = false;
  const _addButton = function (x, labelFrame, callback) {
    const button = new Container();
    button.x = x;
    button.y = isPersianEdition ? 325 : 280;
    cont.addChild(button);

    const bg = makeMovieClip('end_button');
    bg.anchor.x = bg.anchor.y = 0.5;
    button.addChild(bg);

    const label = makeMovieClip('end_button');
    label.anchor.x = label.anchor.y = 0.5;
    label.gotoAndStop(labelFrame);
    button.addChild(label);

    // INTERACTIVITY!
    makeButton(button, {
      over: function () {
        isHovering = true;
        bg.gotoAndStop(1);
        Tween.get(button.scale).to({ x: 1.05, y: 1.05 }, _s(0.2));
      },
      out: function () {
        isHovering = false;
        bg.gotoAndStop(0);
        Tween.get(button.scale).to({ x: 1, y: 1 }, _s(0.2));
      },
      press: function () {
        isHovering = false;
        Game.sounds.squeak.play();
        callback();
      },
    });
  };
  _addButton(250, 2, function () {
    openLink(edition.links.otherWork);
  });
  _addButton(480, 3, function () {
    openLink(edition.links.support);
  });
  _addButton(710, 4, function () {
    Game.sceneManager.gotoScene('Quote');
  });

  // _addSocialButton
  const _addSocialButton = function (x, icon, callback) {
    const button = makeSprite(icon);
    button.x = x;
    button.y = isPersianEdition ? 419 : 342;
    button.anchor.x = button.anchor.y = 0.5;
    cont.addChild(button);

    // INTERACTIVITY!
    makeButton(button, {
      over: function () {
        isHovering = true;
        Tween.get(button.scale).to({ x: 1.2, y: 1.2 }, _s(0.2));
      },
      out: function () {
        isHovering = false;
        Tween.get(button.scale).to({ x: 1, y: 1 }, _s(0.2));
      },
      press: function () {
        isHovering = false;
        Game.sounds.squeak.play();
        callback();
      },
    });
  };
  const text = encodeURIComponent(SHARE_TEXT);
  const url = encodeURIComponent(SHARE_URL);
  _addSocialButton(isPersianEdition ? Game.width / 2 - 38 : 575, 'facebook', function () {
    const href = 'https://www.facebook.com/sharer/sharer.php?u=' + url + '&t=' + text;
    openLink(href);
  });
  _addSocialButton(isPersianEdition ? Game.width / 2 + 13 : 610, 'twitter', function () {
    const href = isPersianEdition
      ? 'https://twitter.com/intent/tweet?text=' + text + '%0a' + url
      : 'https://twitter.com/intent/tweet?text=' + text + '%20' + url + '&via=ncasenmare';
    openLink(href);
  });

  // CURSOR
  const cursor = new Cursor(self);
  const g = cursor.graphics;
  cont.addChild(g);
  g.scale.x = g.scale.y = 0.5;
  g.x = Game.width / 2;
  g.y = Game.height / 2;

  // TWEEN ANIM
  Tween.get(cont)
    .wait(_s(BEAT * 2))
    .call(function () {
      cont.visible = true;
    });

  // Update!
  self.update = function () {
    cursor.update(isHovering);
  };
}
