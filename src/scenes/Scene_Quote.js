import { Container } from 'pixi.js';
import { Game } from '../core/Game.js';
import { Scene } from '../core/Scene.js';
import { Tween, Ease, BEAT, _s, makeSprite, makeText } from '../core/helpers.js';
import { textStrings, edition, isPersianEdition } from '../textStrings.js';
import { Cursor } from '../misc/Cursor.js';

Game.addToManifest({
  blackout: 'sprites/quote/quote0001.png',
  quote0002: 'sprites/quote/quote0002.png',
  quote0003: 'sprites/quote/quote0003.png',
  quote0004: 'sprites/quote/quote0004.png',

  bg_park: 'sounds/bg_park.mp3',
});

// No longer part of the game's flow (it was skipped to get playing sooner),
// but still reachable in development with ?scene=Quote.
export function Scene_Quote() {
  const self = this;
  Scene.call(self);

  // Layers, yo.
  const q1 = makeSprite('blackout');
  const q2 = new Container();
  const q3 = new Container();
  const q4 = new Container();

  // Text
  const q2Sprite = makeSprite('quote0002');
  q2.addChild(q2Sprite);

  const q2TitleText = makeText(textStrings['WBWWB'] + edition.pad, `65px ${edition.serifFont}`, {
    fill: '#FFFFFF',
    align: 'center',
  });
  q2TitleText.anchor.x = 0.5;
  q2TitleText.anchor.y = 0.5;
  q2TitleText.x = Game.width / 2 + 6;
  q2TitleText.y = Game.height / 2 + (isPersianEdition ? -40 : -60);
  q2.addChild(q2TitleText);

  // dynamic fontsize for quote
  const quoteString = textStrings['WSOTATOTSU'];
  const max = 47;
  let fontsize = 39;
  if (quoteString.length > max) {
    // more than [max] chars...
    fontsize = Math.floor((max * fontsize) / quoteString.length);
  }

  const q2QuoteText = makeText(
    textStrings['WSOTATOTSU'] + edition.pad,
    `${fontsize}px ${edition.serifFont}`,
    {
      fill: '#FFFFFF',
      align: 'center',
    },
  );
  q2QuoteText.anchor.x = 0.5;
  q2QuoteText.anchor.y = 0.5;
  q2QuoteText.x = Game.width / 2 + 6;
  q2QuoteText.y = Game.height / 2 + (isPersianEdition ? 20 : -6);
  q2.addChild(q2QuoteText);

  const q3Sprite = makeSprite('quote0003');
  q3.addChild(q3Sprite);

  const q3Name = makeText(textStrings['MarshallMcLuhan'], `33px ${edition.serifFont}`, {
    fill: '#FFFFFF',
    align: 'center',
  });
  q3Name.anchor.x = 0.5;
  q3Name.anchor.y = 0.5;
  q3Name.x = Game.width / 2 + 4;
  q3Name.y = Game.height / 2 + 76;
  q3.addChild(q3Name);

  const q4Sprite = makeSprite('quote0004');
  q4.addChild(q4Sprite);

  const q4Text = makeText(textStrings['misatrributed'] + edition.pad, `33px ${edition.serifFont}`, {
    fill: '#FFFFFF',
    align: 'center',
  });
  q4Text.anchor.x = 0.5;
  q4Text.anchor.y = 0.5;
  q4Text.x = Game.width / 2 + 4;
  q4Text.y = Game.height / 2 + (isPersianEdition ? 135 : 111);
  q4.addChild(q4Text);

  // Add 'em in.
  q2.alpha = q3.alpha = q4.alpha = 0;
  Game.stage.addChild(q1);
  const text = new Container();
  Game.stage.addChild(text);
  text.addChild(q2);
  text.addChild(q3);
  text.addChild(q4);

  // CURSOR (the canvas hides the system mouse pointer)
  const cursor = new Cursor(self);
  Game.stage.addChild(cursor.graphics);
  self.update = function () {
    cursor.update(false);
  };

  // TWEEN ANIM
  Tween.get(q2)
    .wait(_s(BEAT * 1.5))
    .to({ alpha: 1 }, _s(BEAT), Ease.quadInOut)
    .call(function () {
      Tween.get(q3)
        .wait(_s(4.0 * BEAT))
        .to({ alpha: 1 }, _s(BEAT), Ease.quadInOut)
        .call(function () {
          Tween.get(q4)
            .wait(_s(BEAT))
            .to({ alpha: 1 }, _s(BEAT), Ease.quadInOut)
            .call(function () {
              // Background Ambience
              const ambience = Game.sounds.bg_park;
              ambience.loop(true);
              ambience.volume(0);
              ambience.play();
              ambience.fade(0, 1, 2000);
            })
            .wait(_s(BEAT * 1.5))
            .call(function () {
              Tween.get(text)
                .to({ alpha: 0 }, _s(BEAT), Ease.quadInOut)
                .call(function () {
                  Game.sceneManager.gotoScene('Game');
                });
            });
        });
    });
}
