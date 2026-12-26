/************************************

SCENE MANAGER
Basically just swaps out scenes.

*************************************/

import { Game } from './Game.js';

export class SceneManager {
  #scenes;

  /** @param {Record<string, new () => object>} scenes - scene constructors by name */
  constructor(scenes) {
    this.#scenes = scenes;
  }

  gotoScene(sceneName) {
    const SceneClass = this.#scenes[sceneName];
    if (!SceneClass) throw new Error(`Unknown scene "${sceneName}"`);

    // Old scene
    Game.stage.removeChildren();
    Game.scene?.kill();

    // New scene
    Game.scene = new SceneClass();
  }

  update() {
    Game.scene?.update();
  }
}
