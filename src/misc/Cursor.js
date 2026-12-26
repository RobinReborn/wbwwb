import { Game } from '../core/Game.js';
import { makeMovieClip, setPointerHandlers } from '../core/helpers.js';

Game.addToManifest(
  {
    cursor: 'sprites/misc/cursor.json',
  },
  true,
);

export function Cursor(scene) {
  const self = this;
  const mc = makeMovieClip('cursor');
  mc.anchor.x = mc.anchor.y = 0;
  self.graphics = mc;
  mc.x = -100;
  mc.y = -100;

  self.click = false;
  setPointerHandlers(Game.stage, {
    move: function (pos) {
      mc.x = pos.x + 1;
      mc.y = pos.y + 1;
    },
    press: function () {
      self.click = true;
    },
    release: function () {
      self.click = false;
    },
  });

  let doubles = 0;
  self.update = function (isHover) {
    doubles = (doubles + 1) % 2; // animate on doubles!
    if (doubles != 0) return;

    if (self.click) {
      mc.gotoAndStop(4);
    } else {
      if (isHover) {
        if (mc.currentFrame < 3) mc.gotoAndStop(mc.currentFrame + 1);
      } else {
        if (mc.currentFrame > 0) mc.gotoAndStop(mc.currentFrame - 1);
      }
    }
  };
}
