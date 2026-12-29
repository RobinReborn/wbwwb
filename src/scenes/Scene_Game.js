import { Container } from 'pixi.js';
import { Game } from '../core/Game.js';
import { Scene } from '../core/Scene.js';
import { Tween, Ease, BEAT, _s, makeSprite } from '../core/helpers.js';
import { Camera } from '../game/Camera.js';
import { Director } from '../game/Director.js';
import { Economy } from '../game/Economy.js';
import { Hud } from '../game/Hud.js';
import { ScreenShake } from '../game/ScreenShake.js';
import { ScreenZoomOut } from '../game/ScreenZoomOut.js';
import { TV } from '../game/TV.js';
import { ViewerScreen } from '../game/ViewerScreen.js';
import { World } from '../game/World.js';
import { Stage_Start, Stage_Hat } from './Act_I.js';

/************************************

THE GAME SCENE. THE BIG 'UN.

ACT I - Teaching controls, showing main feedback loop
ACT II - Crazed Square, Nervous Circle, Snobby Square...
ACT III - Angry escalation! And lovers protest!
ACT IV - MURDER AND VIOLENCE AND AHHHHHH. #BeScaredBeAngry

(different scene...)
ACT V - Post-credits peace

*************************************/

export function Scene_Game() {
  const self = this;
  Scene.call(self);

  ////////////
  // SET UP //
  ////////////

  // Graphics!
  const g = new Container();
  self.graphics = g;
  Game.stage.addChild(g);

  // Set Up Everything
  self.world = new World(self);
  self.camera = new Camera(self);
  self.director = new Director(self);
  self.tv = new TV(self);
  self.world.addProp(self.tv);

  // Money, viewers & ideology, in the HUD strip above the game (so never in photos)
  self.economy = new Economy();
  self.hud = new Hud(self.economy);

  // As a viewer, you don't see the park: just a TV (until you get a job).
  // Clicking it watches the next broadcast: a turn, without a photo.
  let lastWatched = 0;
  self.watchBroadcast = function () {
    const now = performance.now();
    if (now - lastWatched < 250 || self.zoomer.started) return;
    lastWatched = now;
    self.economy.takeTurn();
    self.hud.watched();
    self.viewer.broadcast();
  };

  // Special effects!
  self.scale = 1;
  self.x = self.y = self.offX = self.offY = 0;
  self.shaker = new ScreenShake(self);
  self.zoomer = new ScreenZoomOut(self);

  // Avoid these spots.
  self.avoidSpots = [];

  // UPDATE
  self.update = function () {
    self.world.update();
    self.camera.update();
    self.director.update();

    // This order is important
    self.zoomer.update();
    self.shaker.update();
    g.scale.x = g.scale.y = self.scale;
    g.x = self.x + self.offX;
    g.y = self.y + self.offY;
    self.zoomer.fixLaptop(); // hack.
    if (self.zoomer.started) self.hud.fadeOut();

    // TOTALLY A HACK
    let ratio = self.zoomer.timer / self.zoomer.fullTimer;
    ratio = (1 - ratio) / 1;
    self.shaker.baseAlpha = 0.15 + ratio * 0.45;
  };

  // TO IMPLEMENT
  self.kill = function () {};

  // Going to a Stage
  self.go = function (sceneFunc) {
    sceneFunc(self);
    self.update();
  };

  /////////////
  // FADE IN //
  /////////////

  self.viewer = new ViewerScreen(self);

  const blackout = makeSprite('blackout');
  Game.stage.addChild(blackout);

  // Park ambience
  const ambience = Game.sounds.bg_park;
  ambience.loop(true);
  if (!ambience.playing()) {
    ambience.volume(0);
    ambience.play();
  }
  ambience.fade(ambience.volume(), 1, 2000);
  Tween.get(blackout)
    .to({ alpha: 0 }, _s(BEAT), Ease.quadInOut)
    .call(function () {
      Game.stage.removeChild(blackout);
    });

  ////////////
  // STAGES //
  ////////////

  Stage_Start(self);
  Stage_Hat(self);
  //Stage_Lovers(self);
  //Stage_Screamer(self, true);
  //Stage_Nervous(self, true);
  //Stage_Snobby(self, true);
  //Stage_Angry_Escalation(self, true);
  //Stage_Evil(self, true);
}
