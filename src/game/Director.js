import { Game } from '../core/Game.js';
import { Tween, Ease, BEAT, _s, shuffle } from '../core/helpers.js';
import { Cricket } from '../misc/Cricket.js';

/**************************************

THE DIRECTOR: SINGLETON

When you click to take a photo, the Director...
- gets what's inside the camera's bounds
- makes the camera take the texture shot
- controls the movement of the camera & viewport
- decides what the chyron should say
- decides which TV to put it in
- decides what other events should happen around the world

**************************************/

Game.addToManifest({
  crickets: 'sounds/crickets.mp3',
  breaking_news: 'sounds/breaking_news.mp3',
});

export function Director(scene) {
  const self = this;

  // Scene
  self.scene = scene;

  // Stages
  self.callbacks = {};
  self.callback = function (callbackName) {
    const cb = self.callbacks[callbackName];
    if (cb) cb(self);
  };

  // TAKE PHOTO
  self.photoData = null;
  self.photoTexture = null;
  self.isWatchingTV = false;
  self.takePhoto = function (camera) {
    // Get a photo texture at Camera's position
    self.photoTexture = camera.photoTexture;

    // Which tv...
    self.tv = scene.tv;

    // Animation!
    Tween.get(self)
      .wait(_s(0.25)) // flash
      .call(_anim.movePhoto)
      .wait(_s(BEAT)) // tween takes 1 sec
      .call(_anim.cutToTV)
      .wait(_s(BEAT * 1.5)) // stay on TV for 1.5 secs
      .call(_anim.zoomOut1)
      .wait(_s(BEAT * 2)) // tween takes 2 secs
      .wait(_s(BEAT * 1.5)) // see viewers (or lack thereof) for 1.5 sec
      .call(_anim.zoomOut2)
      .wait(_s(BEAT * 2)) // tween takes 2 secs
      .call(_anim.reset);

    // CALLBACK
    self.chyron = '[NO CHYRON]';
    self.photoData = {};
    self.photoData.audience = 0;
    self.photoData.viewersGained = 0;
    self.callback('takePhoto');

    // Every photo is a turn of the attention economy (and costs money)
    scene.economy?.takeTurn();
  };

  // ANIM CONSTANTS
  Director.ZOOM_OUT_1_TIME = 2;
  Director.SEE_VIEWERS_TIME = 1.5 + 0.5; // hack.
  Director.ZOOM_OUT_2_TIME = 2;

  /////////////////////////////////
  ///// AUDIENCE & TV HELPERS /////
  /////////////////////////////////

  self.audience_movePhoto = function () {
    const data = self.photoData;
    if (self.noSounds) return;
    if (data.audience > 0 || data.audienceCircles > 0 || data.audienceSquares > 0) {
      Game.sounds.breaking_news.play();
    }
    if (data.forceChyron) {
      Game.sounds.breaking_news.play();
    }
  };

  self.audience_cutToTV = function (doSomethingElse, filterAudience) {
    // AUDIENCE?
    const data = self.photoData;
    let circlesLeft = data.audience;
    let squaresLeft = data.audience;
    if (data.HIJACK) {
      circlesLeft = data.audienceCircles;
      squaresLeft = data.audienceSquares;
      data.audience = data.audienceCircles + data.audienceSquares;
    } else {
      data.audienceCircles = data.audience;
      data.audienceSquares = data.audience;
    }
    let peeps = self.scene.world.peeps.slice(0); // clone

    // GET OUT THE WAY (AGAIN)
    for (let i = 0; i < peeps.length; i++) {
      const p = peeps[i];
      if (p._CLASS_ != 'NormalPeep') continue;
      p.getOuttaTV();
    }

    // ANY AUDIENCE, AT ALL?????
    if (data.audience > 0) {
      // Who to watch TV, now?
      if (filterAudience) peeps = peeps.filter(filterAudience); // filter
      shuffle(peeps);
      for (let i = 0; i < peeps.length; i++) {
        const p = peeps[i];
        if (p._CLASS_ != 'NormalPeep') continue;

        // Circles on the left, Squares to the right, and here I am!
        let flip, offset;
        let watchTV = false;
        if (p.type == 'circle' && circlesLeft > 0) {
          flip = 1;
          offset = 60 + (data.audienceCircles - circlesLeft) * 40;
          watchTV = true;
          circlesLeft--;
        }
        if (p.type == 'square' && squaresLeft > 0) {
          flip = -1;
          offset = 60 + (data.audienceSquares - squaresLeft) * 40;
          watchTV = true;
          squaresLeft--;
        }

        // Watch the TV? Otherwise move, get out the way.
        if (watchTV) {
          data.viewersGained++;
          p.x = self.tv.x;
          p.x -= flip * offset;
          p.y = self.tv.y + Math.random(); // tiny offset to avoid glitchy depth-sort
          if (doSomethingElse) {
            doSomethingElse(p);
          } else {
            p.watchTV();
          }
        }
      }
    }

    // Did anyone watch?
    return data.audience > 0;
  };

  ////////////////////////////////
  ///// CAM BOUNDS ///////////////
  ////////////////////////////////

  // EVEN BETTER DECLARATIVE HELPER
  self.tryChyron = function (catchemFunc) {
    // Did it catch 'em?
    const caught = catchemFunc(self);

    // "otherwise" chaining
    // if caught something, DO NO MORE. else, keep trying!
    if (caught) {
      const blankChain = {
        otherwise: function () {
          return blankChain;
        },
      };
      return blankChain;
    } else {
      return {
        otherwise: self.tryChyron,
      };
    }
  };
  self.tryCut2TV = self.tryChyron; // SAME DAMN THING.

  // Declarative Helper or whatever
  // LIKE THIS:
  /*******
	var caught = d.caught({
		peeps: {_CLASS_:"NormalPeep"},
		shocked: {_CLASS_:"NormalPeep", shocked:true}
		crazy: {_CLASS_:"CrazyPeep"},
		tv: {_CLASS_:"TV"}
	});
	*******/
  self.caught = function (catchem) {
    const caught = {};

    for (const selector in catchem) {
      const properties = catchem[selector];
      const returnAll = properties['returnAll'];

      const caughtProps = self.getPropsInCamera(function (prop) {
        // It fits all the properties...
        let isSelected = true;
        for (const key in properties) {
          // Forget this one
          if (key == 'returnAll') continue;

          // Test all keys
          const value = properties[key];
          if (prop[key] != value) {
            isSelected = false;
          }
        }
        return isSelected;
      });

      caught[selector] = returnAll ? caughtProps : caughtProps[0]; // return all or one?
    }

    return caught;
  };

  // Get everything that's at least 33% inside the camera frame
  self.getPropsInCamera = function (filterFunc) {
    // Those caught in the camera
    let caught = [];

    // cam top-left-right-bottom
    const cam = scene.camera;
    const cl = cam.x - cam.width / 2;
    const cr = cam.x + cam.width / 2;
    const ct = cam.y - cam.height / 2;
    const cb = cam.y + cam.height / 2;

    for (let i = 0; i < scene.world.props.length; i++) {
      const prop = scene.world.props[i];

      // prop's top-left-right-bottom
      let realY = prop.y;
      if (prop.z !== undefined) realY += prop.z;
      const pl = prop.x - prop.width / 2;
      const pr = prop.x + prop.width / 2;
      const pt = realY - prop.height;
      const pb = realY;
      const totalArea = prop.width * prop.height;

      // not overlapping at all
      if (pr < cl) continue;
      if (pl > cr) continue;
      if (pb < ct) continue;
      if (pt > cb) continue;

      // overlapping a little bit... but how much?
      const l = Math.max(cl, pl);
      const t = Math.max(ct, pt);
      const r = Math.min(cr, pr);
      const b = Math.min(cb, pb);
      const overlapArea = (r - l) * (b - t);
      const overlapRatio = overlapArea / totalArea;

      // If 33% or more, yes!
      if (overlapRatio > 0.33) {
        caught.push(prop);
      }
    }

    // Filter?...
    if (filterFunc) {
      caught = caught.filter(filterFunc);
    }

    return caught;
  };

  ////////////////////////////////
  ///// ANIMATION ////////////////
  ////////////////////////////////

  const _anim = {};
  _anim.movePhoto = function () {
    const cam = scene.camera;

    // Pan: Center
    Tween.get(cam.graphics).to({ x: Game.width / 2, y: Game.height / 2 }, _s(BEAT), Ease.circInOut);

    // Scale: fullscreen
    const scale = Game.width / cam.width;
    Tween.get(cam.graphics.scale).to({ x: scale, y: scale }, _s(BEAT), Ease.circInOut);

    // CALLBACK
    self.callback('movePhoto');
  };
  _anim.cutToTV = function () {
    // YUP, WATCHING TV.
    self.isWatchingTV = true;

    // Hide Camera
    scene.camera.hide();

    // SOUND?
    const data = self.photoData;
    let fail = false;
    const nothing = data.ITS_NOTHING;
    if (!data.forceChyron) {
      if (data.audience == 0 && !data.audienceCircles && !data.audienceSquares) {
        Game.sounds.crickets.play();
        fail = true;

        // SHOW CRICKET
        let cricket = new Cricket(scene);
        cricket.watchTV();
        scene.world.addProp(cricket);

        // OR... MULTIPLE CRICKETS!
        if (data.CAUGHT_A_CRICKET) {
          cricket = new Cricket(scene);
          cricket.watchTV();
          cricket.x += 30;
          cricket.hopAwayTimeout += 15;
          scene.world.addProp(cricket);

          cricket = new Cricket(scene);
          cricket.watchTV();
          cricket.x += 60;
          cricket.hopAwayTimeout += 30;
          scene.world.addProp(cricket);
        }
      }
    }

    // Add photo texture to the TV
    const text = self.chyron;
    const tv = self.tv;
    tv.placePhoto({
      photo: self.photoTexture,
      text: text,
      fail: fail,
      nothing: nothing,
    });

    // Where to cut viewport to
    self.cutViewportTo({
      x: tv.x + tv.offset.x,
      y: tv.y + tv.offset.y,
      scale: tv.offset.scale,
    });

    // GET OUT THE WAY
    const peeps = self.scene.world.peeps.slice(0);
    for (let i = 0; i < peeps.length; i++) {
      const p = peeps[i];
      if (p._CLASS_ != 'NormalPeep') continue;
      p.getOuttaTV();
    }
  };
  _anim.zoomOut1 = function () {
    // Zoom out to see viewer(s)
    const tv = self.tv;
    const x = (tv.x * 3 + Game.width / 2) / 4;
    const y = tv.y + (tv.offset.y * 3) / 4;
    self.tweenViewportTo(
      {
        x: x,
        y: y,
        scale: 2.5,
      },
      _s(BEAT * 2),
      Ease.cubicInOut,
    );

    // CALLBACK - HACK. WHATEVER.
    self.callback('cutToTV');

    // Everyone who tuned in makes your network more buzzworthy
    scene.economy?.addBuzz(self.photoData.viewersGained);

    // CALLBACK
    self.callback('zoomOut1');
  };

  _anim.zoomOut2 = function () {
    // NOPE, NO LONGER WATCHING TV.
    self.isWatchingTV = false;

    // Zoom out to the whole game
    self.tweenViewportTo(
      {
        x: Game.width / 2,
        y: Game.height / 2,
        scale: 1,
      },
      _s(BEAT * 2),
      Ease.cubicInOut,
    );

    // CALLBACK
    self.callback('zoomOut2');
  };
  _anim.reset = function () {
    // Reset Camera
    scene.camera.reset();

    // World
    self.cutViewportTo({
      x: Game.width / 2,
      y: Game.height / 2,
      scale: 1,
    });

    // Get paid for your viewers
    scene.economy?.payout();

    // CALLBACK
    self.callback('reset');
  };

  // VIEW PORT
  self.cutViewportTo = function (view) {
    const g = scene.world.graphics;
    g.pivot.x = view.x;
    g.pivot.y = view.y;
    g.scale.x = g.scale.y = view.scale;
  };
  self.tweenViewportTo = function (view, time, easing) {
    // Get the (S)tarting left, top, right, bottom
    const g = scene.world.graphics;
    const sl = g.pivot.x - Game.width / 2 / g.scale.x;
    const sr = g.pivot.x + Game.width / 2 / g.scale.x;
    const st = g.pivot.y - Game.height / 2 / g.scale.y;
    const sb = g.pivot.y + Game.height / 2 / g.scale.y;

    // Get the (E)nding left, top, right, bottom
    const el = view.x - Game.width / 2 / view.scale;
    const er = view.x + Game.width / 2 / view.scale;
    const et = view.y - Game.height / 2 / view.scale;
    const eb = view.y + Game.height / 2 / view.scale;

    // TWEEN PARAMETRIC
    const tween = { t: 0 };
    Tween.get(tween)
      .to({ t: 1 }, time, easing)
      .call(function () {
        self.update = function () {};
      });

    // MANUAL TWEEN
    self.update = function () {
      // Parametric
      let t = tween.t;
      t = t * t; // coz geometric

      // (D)eltas of left, top, right, bottom
      const dl = el - sl;
      const dt = et - st;
      const dr = er - sr;
      const db = eb - sb;

      // (P)arametric left, top, right, bottom
      const pl = sl + dl * t;
      const pt = st + dt * t;
      const pr = sr + dr * t;
      const pb = sb + db * t;

      // Convert to pivot & scale
      const x = (pl + pr) / 2; // middle of left & right
      const y = (pt + pb) / 2; // middle of top & bottom
      const s = Game.width / (pr - pl); // Game.width % current width

      // Container
      const g = scene.world.graphics;
      g.scale.x = g.scale.y = s;
      g.pivot.x = x;
      g.pivot.y = y;
    };
  };

  // Goof.
  self.update = function () {};
}
