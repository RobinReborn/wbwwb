/************************************

SCENE MANAGER
Basically just swaps out scenes.

*************************************/

import { Game } from './Game.js';

export class SceneManager {
  #scenes;
  #listeners = new Set();

  /** The name of the current scene, e.g. "Game". */
  currentName = null;

  /** @param {Record<string, new () => object>} scenes - scene constructors by name */
  constructor(scenes) {
    this.#scenes = scenes;
  }

  gotoScene(sceneName) {
    const SceneClass = this.#scenes[sceneName];
    if (!SceneClass) throw new Error(`Unknown scene "${sceneName}"`);

    // Old scene
    Game.stage.removeChildren();
    Game.hudStage.removeChildren();
    Game.scene?.kill();

    // New scene
    this.currentName = sceneName;
    Game.scene = new SceneClass();
    for (const listener of this.#listeners) listener(sceneName);
  }

  /** Call `listener(sceneName)` after every scene change. */
  onSceneChange(listener) {
    this.#listeners.add(listener);
  }

  update() {
    Game.scene?.update();
  }
}
