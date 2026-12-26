import { Game } from '../core/Game.js';
import { makeMovieClip } from '../core/helpers.js';

Game.addToManifest({
  lovers_watching: 'sprites/misc/lovers_watching.json',
});
export function LoversWatching(type) {
  const self = this;
  const mc = makeMovieClip('lovers_watching');
  self.graphics = mc;

  self.breathe = 0;
  self.breatheSpeed = 0;
  if (type == 'circle') {
    mc.x = 520;
    mc.y = 380;
    self.breatheSpeed = 0.025;
    mc.gotoAndStop(0);
  } else {
    mc.x = 550;
    mc.y = 375;
    self.breatheSpeed = 0.02;
    mc.gotoAndStop(1);
  }

  self.update = function () {
    const scale = 1 + Math.sin(self.breathe) * 0.02;
    mc.scale.x = scale;
    mc.scale.y = 1 / scale;
    self.breathe += self.breatheSpeed;
  };
}
