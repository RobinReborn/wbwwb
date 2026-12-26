import './styles/game.css';
import { Game } from './core/Game.js';
import { language, isPersianEdition } from './textStrings.js';
import { Scene_Preloader } from './scenes/Scene_Preloader.js';
import { Scene_Quote } from './scenes/Scene_Quote.js';
import { Scene_Game } from './scenes/Scene_Game.js';
import { Scene_Credits } from './scenes/Scene_Credits.js';
import { Scene_Post_Credits } from './scenes/Scene_Post_Credits.js';
import { Scene_Post_Post_Credits } from './scenes/Scene_Post_Post_Credits.js';
import { Scene_Meta } from './scenes/Scene_Meta.js';

const scenes = {
  Preloader: Scene_Preloader,
  Quote: Scene_Quote,
  Game: Scene_Game,
  Credits: Scene_Credits,
  Post_Credits: Scene_Post_Credits,
  Post_Post_Credits: Scene_Post_Post_Credits,
  Meta: Scene_Meta,
};

document.documentElement.lang = language;

// The Persian edition's page messages
if (isPersianEdition) {
  const set = (selector, html) => {
    const element = document.querySelector(selector);
    element.innerHTML = html;
    element.dir = 'rtl';
  };
  set('#warning > div:nth-child(1)', 'ای بابا!');
  set(
    '#warning > div:nth-child(2)',
    "your browser doesn't support webgl.<br>try a different browser or computer?<br><br>" +
      'مرورگر شما مرخص است! از یه مرورگر و یا کامپیوتر دیگه استفاده کنید!',
  );
  set('#paused > div:nth-child(2)', 'click anywhere to resume<br>برای بازگشت رو یه جا رو کلیک کن!');
}

// Debug options (development only):
//   ?scene=Game  jump straight to a scene, skipping the preloader
//   ?stats       show an FPS meter
const params = new URLSearchParams(window.location.search);
const debug = import.meta.env.DEV;

// Development: code changes don't interrupt a game in progress
if (import.meta.hot) {
  import('./devReload.js').then(({ installDevReload }) => installDevReload(import.meta.hot));
}

Game.init({
  scenes,
  startScene: debug ? (params.get('scene') ?? undefined) : undefined,
  showStats: debug && params.has('stats'),
}).catch((error) => {
  console.error(error);
  document.getElementById('warning').style.display = 'block';
});
