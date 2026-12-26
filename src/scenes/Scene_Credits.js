import { Container } from 'pixi.js';
import { Game } from '../core/Game.js';
import { Scene } from '../core/Scene.js';
import { Tween, Ease, BEAT, _s, makeSprite, makeText } from '../core/helpers.js';
import { textStrings, edition, isPersianEdition } from '../textStrings.js';

Game.addToManifest({
  credits0001: 'sprites/credits/credits0001.png', // nicky case
  credits0002: 'sprites/credits/credits0002.png', // playtesters
  credits0003: 'sprites/credits/credits0003.png', // patreon
  credits0004: 'sprites/credits/credits0004.png', // patreon
  credits0005: 'sprites/credits/credits0005.png', // patreon
  credits0006: 'sprites/credits/credits0006.png', // patreon
  credits0007: 'sprites/credits/credits0007.png', // and thank...
  credits0008: 'sprites/credits/credits0008.png', // ...YOU!
});

export function Scene_Credits() {
  const self = this;
  Scene.call(self);

  // Layers, yo.
  const cont = new Container();
  Game.stage.addChild(cont);
  const c = {};
  for (let i = 1; i <= 8; i++) {
    c[i] = new Container();
    c[i].addChild(makeSprite('credits000' + i));
    c[i].alpha = 0;
    cont.addChild(c[i]);
  }

  // add text
  const serif = (size) => `${size}px ${edition.serifFont}`;
  const pad = edition.pad;

  const createdByText = makeText(textStrings['createdBy'] + pad, serif(46), {
    fill: '#FFFFFF',
    align: 'left',
  });
  createdByText.anchor.x = 0.0;
  createdByText.anchor.y = 0.5;
  createdByText.x = Game.width / 2 - 240;
  createdByText.y = Game.height / 2 - 41;
  c[1].addChild(createdByText);

  const authorText = makeText(textStrings['NickyCase'], serif(86), {
    fill: '#FFFFFF',
    align: 'left',
  });
  authorText.anchor.x = 0.0;
  authorText.anchor.y = 0.5;
  authorText.x = Game.width / 2 - 240;
  authorText.y = Game.height / 2 + 29;
  c[1].addChild(authorText);

  const playtestersText = makeText(textStrings['manyThanks'] + pad, serif(44), {
    fill: '#FFFFFF',
    align: 'right',
  });
  playtestersText.anchor.x = 1.0;
  playtestersText.anchor.y = 0.5;
  playtestersText.x = Game.width / 2 + 262;
  playtestersText.y = Game.height / 2 - 140;
  c[2].addChild(playtestersText);

  // "Patreon supporters" heading, over each of the 4 pages of supporter names.
  for (let page = 3; page <= 6; page++) {
    let supportersText;
    if (isPersianEdition) {
      // Padded with lines so Cairo isn't clipped, positioned from the top.
      supportersText = makeText(
        textStrings['patreonSupporters'] +
          '\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\nasdfasdfasdfsadfasdfasdfasdfasdf',
        serif(40),
        { fill: '#FFFFFF', align: 'left' },
      );
      supportersText.x = 145;
      supportersText.y = 80;
    } else {
      supportersText = makeText(textStrings['patreonSupporters'], serif(45), {
        fill: '#FFFFFF',
        align: 'left',
      });
      supportersText.anchor.y = 0.5;
      supportersText.x = 63;
      supportersText.y = 111;
    }
    c[page].addChild(supportersText);
  }

  // thankYouText comes before finallyText so finallyText can be aligned based on thankYouText. /sl
  const thankYouText = makeText(
    textStrings['thankYouForPlaying'] + (isPersianEdition ? '\n   ' : ''),
    serif(55),
    { fill: '#FFFFFF', align: 'center' },
  );
  thankYouText.anchor.x = 0.5;
  thankYouText.anchor.y = 0.5;
  thankYouText.x = Game.width / 2 + 10;
  thankYouText.y = Game.height / 2 + 25;
  c[8].addChild(thankYouText);

  const finallyText = makeText(textStrings['lastButNotLeast'] + pad, serif(37), {
    fill: '#FFFFFF',
    align: 'left',
  });
  finallyText.anchor.x = 0.0;
  finallyText.anchor.y = 0.5;
  if (isPersianEdition) {
    // right-aligned with "thank you for playing" (right-to-left text)
    finallyText.x = thankYouText.getBounds().x + thankYouText.width - finallyText.width;
    finallyText.y = Game.height / 2 - 45;
  } else {
    finallyText.x = thankYouText.getBounds().x;
    finallyText.y = Game.height / 2 - 30;
  }
  c[7].addChild(finallyText);

  // TWEEN ANIM
  Tween.get(c[1])
    .wait(_s(BEAT * 4)) // 0. Wait 4 beats before credits...
    .to({ alpha: 1 }, _s(BEAT), Ease.quadInOut) // 1. CREATED BY!
    .wait(_s(BEAT * 3))
    .to({ alpha: 0 }, _s(BEAT), Ease.quadInOut)
    .call(function () {
      // 2. PLAYTESTERS
      Tween.get(c[2])
        .to({ alpha: 1 }, _s(BEAT), Ease.quadInOut)
        .wait(_s(BEAT * 3))
        .to({ alpha: 0 }, _s(BEAT), Ease.quadInOut)
        .call(function () {
          // 3. PATREONS: CUT BETWEEN THEM THEN FADE OUT
          Tween.get(c[3])
            .to({ alpha: 1 }, _s(BEAT), Ease.quadInOut)
            .wait(_s(BEAT * 2))
            .call(function () {
              // CUT!
              c[3].alpha = 0;
              c[4].alpha = 1;

              Tween.get(c[4])
                .wait(_s(BEAT * 2))
                .call(function () {
                  // CUT!
                  c[4].alpha = 0;
                  c[5].alpha = 1;

                  Tween.get(c[5])
                    .wait(_s(BEAT * 2))
                    .call(function () {
                      // CUT!
                      c[5].alpha = 0;
                      c[6].alpha = 1;

                      Tween.get(c[6])
                        .wait(_s(BEAT * 2))
                        .to({ alpha: 0 }, _s(BEAT), Ease.quadInOut) // fade...
                        .call(function () {
                          // 4. And finally... thank YOU!
                          Tween.get(c[7])
                            .to({ alpha: 1 }, _s(BEAT), Ease.quadInOut)
                            .wait(_s(BEAT))
                            .call(function () {
                              Tween.get(c[8])
                                .to({ alpha: 1 }, _s(BEAT), Ease.quadInOut)
                                .wait(_s(BEAT * 3))
                                .call(function () {
                                  // 5. Fade everything out, and NIGHTTIME SOUNDS
                                  Tween.get(cont)
                                    .wait(_s(BEAT))
                                    .to({ alpha: 0 }, _s(BEAT), Ease.quadInOut)
                                    .call(function () {
                                      Game.sceneManager.gotoScene('Post_Credits');
                                    });

                                  // Background Ambience
                                  const ambience = Game.sounds.bg_nighttime;
                                  ambience.loop(true);
                                  ambience.volume(0);
                                  ambience.play();
                                  ambience.fade(0, 1, 2000);
                                });
                            });
                        });
                    });
                });
            });
        });
    });
}
