import { Game } from '../core/Game.js';
import { makeMovieClip } from '../core/helpers.js';

Game.addToManifest({
  candlelight: 'sprites/misc/candlelight.json',
});

export function Candlelight(position) {
  const self = this;
  const mc = makeMovieClip('candlelight');
  self.graphics = mc;

  mc.anchor.x = 0.5;
  mc.anchor.y = 0.5;
  mc.x = position[0] - 100; // HACK, LOL W/E
  mc.y = position[1] - 100; // HACK, LOL W/E

  self.update = function () {
    if (Math.random() < 0.2) {
      const frame = Math.floor(Math.random() * mc.totalFrames);
      mc.gotoAndStop(frame);
    }
  };
}
