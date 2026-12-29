# DEAR ASPIRING TRANSLATORS, PLEASE CHECK THE MAIN PAGE DESCRIPTION FIRST TO SEE IF YOUR TRANSLATION ALREADY EXISTS: https://ncase.itch.io/wbwwb (also check the Issues to see if your translation is already being worked on - collaborate with them if they're stuck!)

*a game about news cycles, vicious cycles, infinite cycles*

**[PLAY](https://ncase.itch.io/wbwwb)**

---

### Running it locally

You need [Node.js](https://nodejs.org/) 20.19 or newer.

```sh
npm install
npm run dev       # play at http://localhost:5173
npm run build     # static build in dist/, ready to upload anywhere (e.g. itch.io)
npm run preview   # serve the build
npm run simulate  # strategy simulator (see below)
npm run lint      # ESLint
npm run format    # Prettier
```

**Language:** English by default. Add `?lang=` to the URL for another translation: `de`, `pt`, `pt-br`, `es`, `zh-tw`, `tr`, or `fa` for the Persian edition, which has its own art (`public/sprites/fa/`), font and layout.

**Debugging (dev server only):** `?scene=Game` jumps straight to a scene (`Quote`, `Game`, `Credits`, `Post_Credits`, `Post_Post_Credits`, `Meta`), and `?stats` shows an FPS meter.

**Code layout:** `src/` holds the game as ES modules (`core/` engine, `game/` world & camera, `peeps/`, `scenes/`, `textStrings.js` for translations). `public/` holds the sprites and sounds. It uses [PixiJS](https://pixijs.com/) v8 for graphics, [Howler.js](https://howlerjs.com/) for sound and [Vite](https://vite.dev/) to build.

**Career:** you start as a viewer and work your way up five levels: viewer (watch, change channel, share, pay for premium), employee (take the photos), host (cast groups as victims or aggressors, lean the news), owner (spend the network's money, hire hosts, take dividends) and investor (buy control of other networks and set their agenda). The rules and every threshold are in `src/game/Career.js`.

**Strategy simulator:** `simulator/` plays the game's economy (investments, ideologies, coloured groups and the rival networks) with a scripted player, without graphics, many games at once on every CPU core. It runs the real `src/game/Economy.js`, so it's a quick way to see what a rule or constant change does to the balance.

```sh
npm run simulate                                       # every preset: 40 games of 200 turns each
npm run simulate -- mirror greedy -r 100               # just these, 100 games each
npm run simulate -- "aim=0.5,spend=quality,frame=scapegoat" # your own mix
npm run simulate -- greedy --trace                     # one game, turn by turn
npm run simulate -- --list                             # presets & building blocks (--help for options)
```

The simulated player is the owner of the first network from turn one, taking its photos instead of a host. A strategy is how often your photos land the story (`aim`), what you buy (`spend`), how you lean your news (`slant`) and which groups you cast as victims or aggressors (`frame`). Presets and building blocks are in `simulator/strategies.js`. Winning means ending with the most money, or with `--rank stock`, the highest share price. Win rates, ranks, money and share prices come with 95% confidence margins: if two strategies' ranges overlap, run more games (`-r`) before trusting the difference.

**Deploying:** `scripts/deploy.sh` builds the game and copies it to the production server, where nginx serves it as static files at https://game.humorforeverybody.com/ (the server, path and URL can be overridden with environment variables: see the script). It refuses to run with uncommitted changes. `scripts/deploy.sh --nginx` also installs the site's nginx config from `deploy/nginx/wbwwb.conf`; that's only needed the first time, or after changing it (then re-run `certbot --nginx -d game.humorforeverybody.com` on the server, since certbot adds HTTPS to the installed copy).

---

### Made with open culture, for open culture!

I'm releasing all my code and art to the public domain, under the [Creative Commons Zero](http://creativecommons.org/publicdomain/zero/1.0/) un-license. Which means if you wanna remix this to make your own way-too-meta game, or use it in a presentation or classroom or whatever, you already have my permission!

However, not *all* the code/art is mine. Credit's due where credit's due, so...

**CODE:**    
- [PIXI.js](https://github.com/pixijs/pixi.js), for rendering the graphics (MIT License)    
- [Howler.js](https://github.com/goldfire/howler.js), for playing the sounds (MIT License)

**SOUNDS:**    
- [squeak!](https://www.freesound.org/people/ermfilm/sounds/130011/) (CC BY)    
- [park ambience](https://www.freesound.org/people/Mafon2/sounds/274175/) (CC Zero)    
- [camera shutter](https://www.freesound.org/people/uEffects/sounds/207865/) (CC Zero)    
- [single cricket](https://www.freesound.org/people/cs272/sounds/77034/) (CC-BY)    
- [multiple crickets](https://www.freesound.org/people/alienistcog/sounds/124583/) (CC Zero)    
- [news jingle](https://www.freesound.org/people/Tuben/sounds/272044/) (CC Zero)    
- [scream #1](https://www.freesound.org/people/GreatNate98/sounds/353086/) (CC Zero)    
- [scream #2](https://www.freesound.org/people/mariallinas/sounds/222649/) (CC Zero)    
- [gunshot](https://www.freesound.org/people/mitchelk/sounds/136766/) (CC Zero)    
- [gun cocked](https://www.freesound.org/people/martian/sounds/182229/) (CC Zero)    
- [shotgun](https://www.freesound.org/people/lensflare8642/sounds/145209/) (CC Zero)        
- [bloody impact](https://www.freesound.org/people/Hybrid_V/sounds/319590/) (CC BY)        
- [creepy warp sound](https://www.freesound.org/people/Andromadax24/sounds/184476/) (CC BY)        
- [crowd screaming](https://www.freesound.org/people/MultiMax2121/sounds/156860/) (CC Zero)        

**ART:**    
- For the ending, I modified [this photo of a laptop](https://unsplash.com/photos/XyNi3rUEReE). (CC Zero)
