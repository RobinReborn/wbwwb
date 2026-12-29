///////////////////////////////////
///// TEXT STRINGS ////////////////
///////////////////////////////////

const textStrings_EN = {
  // HUD
  you: 'YOU',
  tunedOut: 'tuned out',
  population: 'US population',
  buzz: 'buzz',
  engagement: 'engagement',
  quality: 'quality',
  subscribers: 'subscribers',
  steady: 'steady',
  ideology: 'ideology',
  polarization: 'polarization',
  left: 'left',
  right: 'right',
  slant: 'your slant',
  group_teal: 'teal',
  group_pink: 'pink',
  group_yellow: 'yellow',
  group_lime: 'lime',
  victim: 'victim',
  aggressor: 'aggressor',
  neutral: 'neutral',
  viewers: 'viewers',
  youCast: 'you cast them as',
  newsCastsThem: 'the news casts them as',
  newsCasts: 'how the news casts each group (aggressor ◀ ▶ victim)',
  stock: 'stock',
  avgProfit: 'average profit',
  investorsWant: 'investors want',
  investorsWatching: 'investors are watching',
  investorsSelling: 'investors are selling',
  investorsBuying: 'investors are buying',
  level_viewer: 'viewer',
  level_employee: 'employee',
  level_host: 'host',
  level_owner: 'owner',
  level_investor: 'investor',
  levelDoes_viewer: 'watch the news, change channel, share, pay for premium',
  levelDoes_employee: 'take the photos',
  levelDoes_host: 'spin photos into a narrative: who are the victims, and which way it leans',
  levelDoes_owner:
    "spend the network's money, hire hosts (and tell them what to say), take dividends",
  levelDoes_investor: 'buy control of other networks, and set their agenda',
  hint_viewer: 'click the TV to watch the next broadcast · change channel · share · subscribe',
  channel: 'channel',
  keepWatching: 'click the TV to keep watching ▶',
  subscribe: 'subscribe',
  subscribed: 'subscribed',
  headlineVictim: '{group} UNDER ATTACK',
  headlineAggressor: 'THE {group} THREAT',
  headlineBreaking: 'BREAKING NEWS FROM THE PARK',
  headlineQuiet: 'A QUIET DAY IN THE PARK',
  hint_employee: 'click the park to take a photo · a good photo draws a crowd to the TV',
  hint_host: '◀ ▶ cast groups as aggressor or victim · lean your news left or right',
  hint_owner: "spend your network's money · hire hosts · pay yourself dividends",
  hint_investor: 'click a network: set its agenda, or buy control of it',
  premiumInfo: "premium: see every network's money & share price",
  perTurn: '/turn',
  unlocksAt: 'unlocks at',
  dayJob: 'a day job',
  yourMoney: 'your own money',
  wage: 'wage',
  watching: 'watching',
  worksAt: 'at',
  owns: 'you own',
  agendaFor: 'agenda for',
  buyControl: 'buy control of',
  getJob: 'media is boring: get a job at',
  perGoodPhoto: 'a good photo',
  goodPhotos: 'good photos',
  goodPhotoInfo: 'a good photo draws a crowd to the TV',
  richEnough: 'get rich enough, and you become an investor',
  pickNetwork: 'click a network: set its agenda, or buy it',
  ownManagement: 'its own management spends its money',
  hostInfo: 'another photo a turn, saying what you tell them',
  engagementShort: 'engage',
  qualityShort: 'quality',
  hostsShort: 'host',
  hosts: 'hosts',
  share: 'share',
  onceATurn: 'once a turn',
  premium: 'premium',
  dividend: 'take a dividend',
  outOf: 'out of',
  perWatcher: 'a watcher',
  clickToWatch: 'click to watch',
  clickToSwitch: 'click to switch',
  backTo: 'back to',
  backToWork: 'back to work at',
  quitJob: 'quit: back to watching TV',
  showManager: 'show manager',
  next: 'next',
  lastPhoto: 'last photo',
  tunedIn: 'tuned in',
  manager_welcome: 'Welcome to {network}! Get out there and bring me a story people will watch.',
  manager_great: "That's a story! {n} tuned in. Get me more like that.",
  manager_okay: '{n} tuned in. Not bad, but find me something juicier.',
  manager_nothing: 'Nobody tuned in. Catch them doing something interesting!',
  manager_first: "We're #1 in the ratings. Keep it up.",
  manager_behind: "We're #{rank} in the ratings: {leader} is beating us.",

  // Act 1
  niceHat: 'OOH NICE HAT',
  outtaHere: 'yeah git on outta here',
  getARoom: 'GROSS, GO GET A ROOM',
  notCoolAnymore: "nvm hats aren't cool anymore",
  tvOnTv: 'A TV... ON TV!',
  cricky: "LIL' CRICKY <3",
  tooManyCrickets: "okay that's too many crickets",
  normalPeep: 'just a normal peep',
  normalPeeps: 'just some normal peeps',
  wowNothing: "WOWWEE, IT'S NOTHING",

  // Act 2
  crazySquareAttacks: 'CRAZED SQUARE ATTACKS',
  justMissed: 'oooooh just missed it',
  somethingInteresting: "(ya gotta catch 'em doing *something* interesting...)",
  whoIsScreaming: "(ya gotta catch who's screaming at 'em)",
  circleFearsSquares: 'CIRCLE FEARS SQUARES',
  whoScaresThem: "(ya gotta also catch *who* they're scared by)",
  areTheyScared: "(ya gotta catch 'em *being* scared by a square)", // not used
  squaresSnubCircles: 'SQUARES SNUB CIRCLES',
  areTheySnubbed: "(ya gotta catch 'em *while* snubbing a circle)", // not used
  everyoneHates: 'EVERYONE HATES EVERYONE!!1!',
  almostEveryoneHates: 'ALMOST EVERYONE HATES EVERYONE...',
  squaresHateCircles: 'SQUARES HATE CIRCLES',
  circlesHateSquares: 'CIRCLES HATE SQUARES',
  areTheyYelling: "(ya gotta catch 'em *yelling* at others)", // not used
  nerdsNow: 'what are these nerds doing now',
  schockedPeep: "why's this peep shocked?",
  whatever: 'whatever',

  // Act 3
  ellipsis: '. . .',
  coolNoMore: "hats ain't cool no more, haven't you heard?",
  beScared: 'BE SCARED. BE ANGRY.',

  // MANIFESTO
  manifesto: [
    //"as if you viewers want GOOD news"       ,
    'who tunes in to watch *people get along?*',
    'peace is boring. violence goes viral.',
    //"peace is boring. conflict gets clicks." ,
    'and every story needs a conflict, so...',
    //"...GIVE THE AUDIENCE WHAT THEY WANT."   ,
    'GIVE THE AUDIENCE WHAT THEY WANT.',
  ],

  // -- Strings currently in graphics resources --

  // (bg_preload.png) Preload screen
  playingTime: 'playing time: 5 minutes',

  // (cam-instructions.png) Camera Instructions
  pointAndClick: 'POINT & CLICK',

  // (chyron3.png)
  chyronNothing: "WOWWEE, IT'S *NOTHING*",

  // (credits0001.png)
  createdBy: 'created by',
  NickyCase: 'Nicky Case',

  // (credits0002.png)
  manyThanks: 'many thanks to my playtesters:',

  // (credits000[3,4,5,6].png)
  patreonSupporters: 'and to my patreon supporters:',

  // (credits0007.png)
  lastButNotLeast: 'and last but not least,',

  // (credits0008.png)
  thankYouForPlaying: 'thank YOU for playing!',

  // (preload_play.png)
  playButton: 'PLAY',

  // (end_button.png) Post Credits
  otherWorkButton: 'see my other work',
  buyCoffeeButton: 'buy me a coffee',
  replayButton: 'replay this mess',

  // (logo.png) Post Credits
  logoWBWWB: 'SHARE THE PAIN:',

  // (end_prototype.png)
  endOfPrototype: 'END OF PROTOTYPE',
  toBeContinued: '(to be continued!)',

  // (quote0002.png)
  WBWWB: 'We become what we behold.',
  WSOTATOTSU: 'We shape our tools and then our tools shape us.',

  // (quote0003.png)
  MarshallMcLuhan: 'Marshall McLuhan',

  // (quote0004.png)
  misatrributed: '(misattributed)',
};

// Umlaut codes: Ä = \xC4, Ö = \xD6, Ü = \xDC, ä = \xE4, ö = \xF6, ü = \xFC, ß = \x

const textStrings_DE = {
  // HUD
  you: 'DU',
  tunedOut: 'abgeschaltet',
  population: 'US-Bevölkerung',
  buzz: 'Hype',
  engagement: 'Bindung',
  quality: 'Qualität',
  subscribers: 'Abonnenten',
  steady: 'dauerhaft',
  ideology: 'Ideologie',
  polarization: 'Polarisierung',
  left: 'links',
  right: 'rechts',
  slant: 'deine Ausrichtung',
  group_teal: 'türkis',
  group_pink: 'rosa',
  group_yellow: 'gelb',
  group_lime: 'limette',
  victim: 'Opfer',
  aggressor: 'Täter',
  neutral: 'neutral',
  viewers: 'Zuschauer',
  youCast: 'du stellst sie dar als',
  newsCastsThem: 'die Nachrichten stellen sie dar als',
  newsCasts: 'wie die Nachrichten jede Gruppe darstellen (Täter ◀ ▶ Opfer)',
  stock: 'Aktie',
  avgProfit: 'Durchschnittsgewinn',
  investorsWant: 'Anleger wollen',
  investorsWatching: 'Anleger beobachten',
  investorsSelling: 'Anleger verkaufen',
  investorsBuying: 'Anleger kaufen',
  level_viewer: 'Zuschauer',
  level_employee: 'Angestellt',
  level_host: 'Moderator',
  level_owner: 'Eigentümer',
  level_investor: 'Investor',
  levelDoes_viewer: 'Nachrichten schauen, umschalten, teilen, Premium bezahlen',
  levelDoes_employee: 'die Fotos machen',
  levelDoes_host: 'Fotos zu einer Geschichte drehen: wer die Opfer sind, und wohin sie neigt',
  levelDoes_owner:
    'das Geld des Senders ausgeben, Moderatoren einstellen (und ihnen sagen, was sie sagen sollen), Dividenden nehmen',
  levelDoes_investor: 'die Kontrolle über andere Sender kaufen und ihre Agenda bestimmen',
  hint_viewer: 'klick auf den Fernseher für die nächste Sendung · umschalten · teilen · abonnieren',
  channel: 'Sender',
  keepWatching: 'klick auf den Fernseher, um weiterzuschauen ▶',
  subscribe: 'abonnieren',
  subscribed: 'abonniert',
  headlineVictim: '{group} UNTER BESCHUSS',
  headlineAggressor: 'DIE {group}-GEFAHR',
  headlineBreaking: 'EILMELDUNG AUS DEM PARK',
  headlineQuiet: 'EIN RUHIGER TAG IM PARK',
  hint_employee: 'klick in den Park für ein Foto · ein gutes Foto lockt Leute vor den Fernseher',
  hint_host:
    '◀ ▶ Gruppen als Täter oder Opfer darstellen · deine Nachrichten nach links oder rechts neigen',
  hint_owner: 'das Geld deines Senders ausgeben · Moderatoren einstellen · dir Dividenden zahlen',
  hint_investor: 'klick auf einen Sender: seine Agenda bestimmen, oder ihn kaufen',
  premiumInfo: 'Premium: Geld und Aktienkurs jedes Senders sehen',
  perTurn: '/Runde',
  unlocksAt: 'freigeschaltet als',
  dayJob: 'ein Nebenjob',
  yourMoney: 'dein eigenes Geld',
  wage: 'Lohn',
  watching: 'du schaust',
  worksAt: 'bei',
  owns: 'dir gehört',
  agendaFor: 'Agenda für',
  buyControl: 'Kontrolle kaufen über',
  getJob: 'Medien sind langweilig: Job bei',
  perGoodPhoto: 'ein gutes Foto',
  goodPhotos: 'gute Fotos',
  goodPhotoInfo: 'ein gutes Foto lockt Leute vor den Fernseher',
  richEnough: 'werde reich genug, und du wirst Investor',
  pickNetwork: 'klick auf einen Sender: Agenda bestimmen, oder kaufen',
  ownManagement: 'seine eigene Leitung gibt sein Geld aus',
  hostInfo: 'ein Foto mehr pro Runde, mit dem, was du vorgibst',
  engagementShort: 'Reichweite',
  qualityShort: 'Qualität',
  hostsShort: 'Moderator',
  hosts: 'Moderatoren',
  share: 'teilen',
  onceATurn: 'einmal pro Runde',
  premium: 'Premium',
  dividend: 'Dividende nehmen',
  outOf: 'aus',
  perWatcher: 'ein Zuschauer',
  clickToWatch: 'klicken zum Schauen',
  clickToSwitch: 'klicken zum Wechseln',
  backTo: 'zurück zu',
  backToWork: 'zurück zur Arbeit bei',
  quitJob: 'kündigen: zurück vor den Fernseher',
  showManager: 'Sendeleitung',
  next: 'als Nächstes',
  lastPhoto: 'letztes Foto',
  tunedIn: 'haben eingeschaltet',
  manager_welcome:
    'Willkommen bei {network}! Raus mit dir und bring mir eine Geschichte, die die Leute sehen wollen.',
  manager_great: 'Das ist eine Geschichte! {n} haben eingeschaltet. Mehr davon.',
  manager_okay: '{n} haben eingeschaltet. Nicht schlecht, aber such mir was Saftigeres.',
  manager_nothing: 'Keiner hat eingeschaltet. Erwisch sie bei etwas Interessantem!',
  manager_first: 'Wir sind die Nr. 1 bei den Quoten. Weiter so.',
  manager_behind: 'Wir sind Nr. {rank} bei den Quoten: {leader} schlägt uns.',

  // Act 1
  niceHat: 'Oh, h\xFCbscher Hut!',
  outtaHere: 'Ja, besser schnell weg hier.',
  getARoom: 'Widerlich, nehmt euch ein Zimmer!',
  notCoolAnymore: 'Schon geh\xF6rt? H\xFCte sind out.',
  tvOnTv: 'Ein Fernseher! Im Fernsehen!',
  cricky: 'Ein Grash\xFCpfer!',
  tooManyCrickets: 'Ok, zu viele Grash\xFCpfer.',
  normalPeep: 'Ein gew\xF6hnlicher Typ.',
  normalPeeps: 'Ein paar gew\xF6hnliche Typen.',
  wowNothing: 'Wow! Nichts! Gar nix!',

  // Act 2
  crazySquareAttacks: 'Verr\xFCcktes Quadrat greift an!',
  justMissed: 'Ooooh, knapp verpasst.',
  somethingInteresting: '(laaangweilig *g\xE4hn*)',
  whoIsScreaming: '(*wer* schreit sie denn an?)',
  circleFearsSquares: 'KREIS F\xDCRCHTET QUADRATE!',
  whoScaresThem: '(*wen* f\xFCrchten sie denn?)',
  areTheyScared: '(erwische sie, *wenn* sie fl\xFCchten)',
  squaresSnubCircles: 'QUADRAT: Anschuldigungen von KREISEN l\xE4cherlich.',
  areTheySnubbed: '(erwische sie, *w\xE4hrend* sie angreifen)',
  everyoneHates: 'ALLE HASSEN JEDEN!!1!',
  almostEveryoneHates: 'FAST JEDER HASST ALLE...',
  squaresHateCircles: 'QUADRATE HASSEN KREISE',
  circlesHateSquares: 'KREISE HASSEN QUADRATE',
  areTheyYelling: '(erwische sie, *w\xE4hrend* sie sich gegenseitig anschreien)',
  nerdsNow: 'Was machen diese Nerds jetzt?',
  schockedPeep: 'Warum ist er geschockt?',
  whatever: 'Egal...',

  // Act 3
  ellipsis: '. . .',
  coolNoMore: "H\xFCte sind out. Hast du's immer noch nicht geh\xF6rt?",
  beScared: 'HABT ANGST! SEID W\xDCTEND!',

  // MANIFESTO
  manifesto: [
    //"Als ob ihr an guten Nachrichten interessiert seid."     ,
    'Wer will denn sehen, wie Leute miteinender klarkommen?',
    'Frieden ist langweilig. Die Leute wollen Gewalt sehen.',
    //"Frieden ist langweilig. Konflikt bringt Klicks."        ,
    'Jede gute Story braucht einen Konflikt, also...',
    //"...GIB DEM PUBLIKUM WAS ES WILL!"                       ,
    'GIB DEM PUBLIKUM WAS ES WILL!',
  ],

  // -- Strings currently in graphics resources --

  // (bg_preload.png) Preload screen
  playingTime: 'Spielzeit: 5 Minuten',

  // (cam-instructions.png) Camera Instructions
  pointAndClick: 'POINT & CLICK', // I'd leave that in English, even for the German translation. /stefan

  // (chyron3.png)
  chyronNothing: 'Oh wow, *NICHTS*!',

  // (credits0001.png)
  createdBy: 'created by', // I'd leave that in English, even for the German translation. /stefan
  NickyCase: 'Nicky Case', // name; just here in case you want to display text instead of graphic. /stefan

  // (credits0002.png)
  manyThanks: 'Vielen Dank an alle Tester:',

  // (credits000[3,4,5,6].png)
  patreonSupporters: 'und an meine Patreon Unterst\xFCtzer:',

  // (credits0007.png)
  lastButNotLeast: 'und zu guter Letzt,',

  // (credits0008.png)
  thankYouForPlaying: "Danke an DICH f\xFCr's spielen!",

  // (preload_play.png)
  playButton: 'START',

  // (end_button.png) Post Credits
  otherWorkButton: 'andere Projekte',
  buyCoffeeButton: 'kauf mir einen Kaffee',
  replayButton: 'noch mal spielen',

  // (logo.png) Post Credits
  logoWBWWB: 'TEILE DEINEN SCHMERZ:',

  // (end_prototype.png)
  endOfPrototype: 'ENDE DES PROTOTYPS',
  toBeContinued: '(wird fortgesetzt!)',

  // (quote0002.png)
  WBWWB: 'We become what we behold.', // I'd leave that in English, even for the German translation. /stefan
  WSOTATOTSU: 'Wir formen unsere Werkzeuge, und dann formen unsere Werkzeuge uns.',

  // (quote0003.png)
  MarshallMcLuhan: 'Marshall McLuhan', // name; just here in case you want to display text instead of graphic. /stefan

  // (quote0004.png)
  misatrributed: '(falsch zugeschrieben)',
};

// Persian translation. همرنگ جماعت شو
//
// by Ali FZL https://twitter.com/ali_fzl95

const textStrings_FA = {
  // HUD
  you: 'شما',
  tunedOut: 'تماشا نمی‌کنند',
  population: 'جمعیت آمریکا',
  buzz: 'توجه',
  engagement: 'تعامل',
  quality: 'کیفیت',
  subscribers: 'مشترکان',
  steady: 'پایدار',
  ideology: 'ایدئولوژی',
  polarization: 'قطبی‌شدن',
  left: 'چپ',
  right: 'راست',
  slant: 'گرایش شما',
  group_teal: 'فیروزه‌ای',
  group_pink: 'صورتی',
  group_yellow: 'زرد',
  group_lime: 'لیمویی',
  victim: 'قربانی',
  aggressor: 'متجاوز',
  neutral: 'بی‌طرف',
  viewers: 'بیننده',
  youCast: 'شما آنها را نشان می‌دهید به عنوان',
  newsCastsThem: 'اخبار آنها را نشان می‌دهند به عنوان',
  newsCasts: 'اخبار هر گروه را چگونه نشان می‌دهند (متجاوز ◀ ▶ قربانی)',
  stock: 'سهام',
  avgProfit: 'میانگین سود',
  investorsWant: 'سرمایه‌گذاران می‌خواهند',
  investorsWatching: 'سرمایه‌گذاران نظاره می‌کنند',
  investorsSelling: 'سرمایه‌گذاران می‌فروشند',
  investorsBuying: 'سرمایه‌گذاران می‌خرند',
  level_viewer: 'بیننده',
  level_employee: 'کارمند',
  level_host: 'مجری',
  level_owner: 'مالک',
  level_investor: 'سرمایه‌گذار',
  levelDoes_viewer: 'اخبار ببین، کانال عوض کن، به اشتراک بگذار، اشتراک ویژه بخر',
  levelDoes_employee: 'عکس‌ها را بگیر',
  levelDoes_host: 'عکس‌ها را به روایت تبدیل کن: قربانی کیست، و به کدام سو می‌رود',
  levelDoes_owner: 'پول شبکه را خرج کن، مجری استخدام کن (و بگو چه بگویند)، سود سهام بردار',
  levelDoes_investor: 'کنترل شبکه‌های دیگر را بخر و دستور کارشان را تعیین کن',
  hint_viewer: 'برای پخش بعدی روی تلویزیون کلیک کن · کانال عوض کن · به اشتراک بگذار · مشترک شو',
  channel: 'کانال',
  keepWatching: 'برای ادامه تماشا روی تلویزیون کلیک کن ▶',
  subscribe: 'اشتراک',
  subscribed: 'مشترک شدی',
  headlineVictim: '{group} زیر حمله',
  headlineAggressor: 'خطر {group}',
  headlineBreaking: 'خبر فوری از پارک',
  headlineQuiet: 'یک روز آرام در پارک',
  hint_employee: 'روی پارک کلیک کن تا عکس بگیری · عکس خوب جمعیت را جلوی تلویزیون می‌آورد',
  hint_host: '◀ ▶ گروه‌ها را متجاوز یا قربانی نشان بده · اخبارت را به چپ یا راست متمایل کن',
  hint_owner: 'پول شبکه‌ات را خرج کن · مجری استخدام کن · به خودت سود سهام بده',
  hint_investor: 'روی یک شبکه کلیک کن: دستور کارش را تعیین کن، یا کنترلش را بخر',
  premiumInfo: 'اشتراک ویژه: پول و قیمت سهام همه شبکه‌ها را ببین',
  perTurn: '/نوبت',
  unlocksAt: 'باز می‌شود در',
  dayJob: 'یک کار روزانه',
  yourMoney: 'پول خودت',
  wage: 'دستمزد',
  watching: 'در حال تماشای',
  worksAt: 'در',
  owns: 'مال توست:',
  agendaFor: 'دستور کار برای',
  buyControl: 'خرید کنترل',
  getJob: 'رسانه خسته‌کننده است: کار در',
  perGoodPhoto: 'یک عکس خوب',
  goodPhotos: 'عکس‌های خوب',
  goodPhotoInfo: 'عکس خوب جمعیت را جلوی تلویزیون می‌آورد',
  richEnough: 'به اندازه کافی ثروتمند شو تا سرمایه‌گذار شوی',
  pickNetwork: 'روی یک شبکه کلیک کن: دستور کار، یا خرید',
  ownManagement: 'مدیریت خودش پولش را خرج می‌کند',
  hostInfo: 'یک عکس بیشتر در هر نوبت، با همان حرفی که تو می‌گویی',
  engagementShort: 'جذب',
  qualityShort: 'کیفیت',
  hostsShort: 'مجری',
  hosts: 'مجریان',
  share: 'اشتراک‌گذاری',
  onceATurn: 'یک بار در هر نوبت',
  premium: 'ویژه',
  dividend: 'برداشت سود',
  outOf: 'از',
  perWatcher: 'هر بیننده',
  clickToWatch: 'کلیک برای تماشا',
  clickToSwitch: 'برای تغییر کلیک کن',
  backTo: 'بازگشت به',
  backToWork: 'بازگشت به کار در',
  quitJob: 'استعفا: برگشت به تماشای تلویزیون',
  showManager: 'مدیر برنامه',
  next: 'بعدی',
  lastPhoto: 'عکس قبلی',
  tunedIn: 'نفر تماشا کردند',
  manager_welcome: 'به {network} خوش آمدی! برو بیرون و داستانی بیاور که مردم تماشا کنند.',
  manager_great: 'این یک داستان است! {n} نفر تماشا کردند. بیشتر از این بیاور.',
  manager_okay: '{n} نفر تماشا کردند. بد نیست، ولی چیز داغ‌تری پیدا کن.',
  manager_nothing: 'هیچ‌کس تماشا نکرد. وقتی کار جالبی می‌کنند غافلگیرشان کن!',
  manager_first: 'ما در رتبه‌بندی اولیم. همین‌طور ادامه بده.',
  manager_behind: 'ما در رتبه‌بندی نفر {rank} هستیم: {leader} از ما جلو است.',

  // Act 1
  niceHat: '!به به! چه کلاه خفنی',
  outtaHere: '!برو گمشو بیرون',
  getARoom: 'زوجین عزیز! میدونین گشت ارشاد چیه؟',
  notCoolAnymore: '!دیگه کلاه خز شده',
  tvOnTv: '! عجب ! تلوزیون تو تلوزیون',
  cricky: '^_^ گوگولی',
  tooManyCrickets: '!انقدر گوگولی هم دیگه نوبره',
  normalPeep: 'یه بنده خدایِ معمولی',
  normalPeeps: 'چندتا آدمِ معمولی',
  wowNothing: 'عکاس کی بودی تو؟',

  // Act 2
  crazySquareAttacks: '!کله مربعی هایِ وحشی ',
  justMissed: '!خیلی نزدیک بود',
  somethingInteresting: '!عکس ات باید یه موضوع جالب رو نشون بده',
  whoIsScreaming: '!تو عکس کسی که سرش داد میزنن هم باشه',
  circleFearsSquares: '!کله گرد ها از کله مربعی ها میترسن ',
  whoScaresThem: 'از دست کی ترسیدن اینا؟',
  areTheyScared: '!وقتی از یه کله مربعی ترسیدن ازشون عکس بگیر', // not used
  squaresSnubCircles: '!کله مربعی ها کله گردها رو سرزنش می کنن ',
  areTheySnubbed: '!موقع سرزنش کردنشون ازشون عکس بگیر', // not used
  everyoneHates: '!الان همه از همه بدشون میاد',
  almostEveryoneHates: '!کم کم همه دارن از همدیگه بدشون میاد ',
  squaresHateCircles: '!کله مربعی ها حالشون از کله گردها بهم میخوره ',
  circlesHateSquares: '!کله گردها از کله مربعی ها متنفرن ',
  areTheyYelling: '!زمانیکه دارن سر همدیگه داد میزنن ازشون عکس بگیر', // not used
  nerdsNow: 'ساقی شون کیه بالاغیرتا؟',
  schockedPeep: 'چرا پشمای این بشر ریخته؟',
  whatever: '!به اونجام',

  // Act 3
  ellipsis: '. . .',
  coolNoMore: 'شنیدی میگن کلاه دیگه خز شده؟',
  beScared: '!یا ابوالفضل',

  // MANIFESTO
  manifesto: [
    //"as if you viewers want GOOD news"       ,
    '!تماشای زندگی صلح آمیز خیلی جالب نیس دیگه',
    '!صلح و شادی خز شده! وحشی گری باحاله الان',
    '...هر داستانی هم که گره ای میخواد',
    '!پس به مخاطب همون چیزی رو بده که میخواد',
  ],

  // -- Strings currently in graphics resources --

  // (bg_preload.png) Preload screen
  playingTime: '!زمان بازی: حداکثر 5 دقیقه ',

  // (cam-instructions.png) Camera Instructions
  pointAndClick: '!کادر ببند و عکس بگیر',

  // (chyron3.png)
  chyronNothing: '!عکس ات بدرد نمی خوره',

  // (credits0001.png)
  createdBy: ':ترجمه از',
  NickyCase: 'Ali Fazeli',

  // (credits0002.png)
  manyThanks: ' :ممنون از',

  // (credits000[3,4,5,6].png)
  patreonSupporters: ':با تشکر از',

  // (credits0007.png)
  lastButNotLeast: '...و در آخر',

  // (credits0008.png)
  thankYouForPlaying: '!مرسی از شما دوست عزیز',

  // (preload_play.png)
  playButton: '!بسم الله',

  // (end_button.png) Post Credits
  otherWorkButton: 'بقیه بازیاتون چیاس؟',
  buyCoffeeButton: '!یه قهوه برام بخر خب',
  replayButton: 'دوباره بازی کنم؟',

  // (logo.png) Post Credits
  logoWBWWB: 'اشتراک گذاری',

  // (end_prototype.png)
  endOfPrototype: 'پایان شبیه سازی',
  toBeContinued: '...ادامه دارد',

  // (quote0002.png)
  WBWWB: '!تو همان که می نَمایی هستی',
  WSOTATOTSU: 'We shape our tools and then our tools shape us.',

  // (quote0003.png)
  MarshallMcLuhan: 'Marshall McLuhan',

  // (quote0004.png)
  misatrributed: '(!با مقداری تغییر)',
};
// Brazilian Portuguese translation.
// by Filipe Daineze https://github.com/fddaineze
const textStrings_PT = {
  // HUD
  you: 'VOCÊ',
  tunedOut: 'desligados',
  population: 'população dos EUA',
  buzz: 'atenção',
  engagement: 'envolvimento',
  quality: 'qualidade',
  subscribers: 'assinantes',
  steady: 'constante',
  ideology: 'ideologia',
  polarization: 'polarização',
  left: 'esquerda',
  right: 'direita',
  slant: 'a tua linha',
  group_teal: 'turquesa',
  group_pink: 'rosa',
  group_yellow: 'amarelo',
  group_lime: 'lima',
  victim: 'vítima',
  aggressor: 'agressor',
  neutral: 'neutro',
  viewers: 'espectadores',
  youCast: 'retratas-los como',
  newsCastsThem: 'as notícias retratam-nos como',
  newsCasts: 'como as notícias retratam cada grupo (agressor ◀ ▶ vítima)',
  stock: 'ações',
  avgProfit: 'lucro médio',
  investorsWant: 'os investidores querem',
  investorsWatching: 'os investidores estão a observar',
  investorsSelling: 'os investidores estão a vender',
  investorsBuying: 'os investidores estão a comprar',
  level_viewer: 'espectador',
  level_employee: 'empregado',
  level_host: 'apresentador',
  level_owner: 'dono',
  level_investor: 'investidor',
  levelDoes_viewer: 'ver as notícias, mudar de canal, partilhar, pagar o premium',
  levelDoes_employee: 'tirar as fotos',
  levelDoes_host: 'transformar fotos numa narrativa: quem são as vítimas, e para que lado pende',
  levelDoes_owner:
    'gastar o dinheiro do canal, contratar apresentadores (e dizer-lhes o que dizer), receber dividendos',
  levelDoes_investor: 'comprar o controlo de outros canais, e definir a sua agenda',
  hint_viewer: 'clica na TV para ver a próxima emissão · muda de canal · partilha · subscreve',
  channel: 'canal',
  keepWatching: 'clica na TV para continuar a ver ▶',
  subscribe: 'subscrever',
  subscribed: 'subscrito',
  headlineVictim: '{group} SOB ATAQUE',
  headlineAggressor: 'A AMEAÇA {group}',
  headlineBreaking: 'ÚLTIMA HORA NO PARQUE',
  headlineQuiet: 'UM DIA CALMO NO PARQUE',
  hint_employee: 'clica no parque para tirar uma foto · uma boa foto junta gente à frente da TV',
  hint_host:
    '◀ ▶ mostra grupos como agressores ou vítimas · inclina as notícias para a esquerda ou direita',
  hint_owner: 'gasta o dinheiro do teu canal · contrata apresentadores · paga-te dividendos',
  hint_investor: 'clica num canal: define a sua agenda, ou compra o controlo',
  premiumInfo: 'premium: vê o dinheiro e a cotação de todos os canais',
  perTurn: '/vez',
  unlocksAt: 'desbloqueia como',
  dayJob: 'um emprego',
  yourMoney: 'o teu dinheiro',
  wage: 'salário',
  watching: 'a ver',
  worksAt: 'na',
  owns: 'és dono da',
  agendaFor: 'agenda da',
  buyControl: 'comprar o controlo da',
  getJob: 'os media são aborrecidos: emprego na',
  perGoodPhoto: 'uma boa foto',
  goodPhotos: 'boas fotos',
  goodPhotoInfo: 'uma boa foto junta gente à frente da TV',
  richEnough: 'fica rico o suficiente e tornas-te investidor',
  pickNetwork: 'clica num canal: agenda, ou compra',
  ownManagement: 'a própria direção gasta o seu dinheiro',
  hostInfo: 'mais uma foto por vez, a dizer o que mandas',
  engagementShort: 'alcance',
  qualityShort: 'qualidade',
  hostsShort: 'apresentador',
  hosts: 'apresentadores',
  share: 'partilhar',
  onceATurn: 'uma vez por vez',
  premium: 'premium',
  dividend: 'receber dividendo',
  outOf: 'da',
  perWatcher: 'um espectador',
  clickToWatch: 'clica para ver',
  clickToSwitch: 'clica para mudar',
  backTo: 'voltar a',
  backToWork: 'voltar ao trabalho na',
  quitJob: 'despedir-me: voltar a ver TV',
  showManager: 'diretor do programa',
  next: 'a seguir',
  lastPhoto: 'última foto',
  tunedIn: 'sintonizaram',
  manager_welcome:
    'Bem-vindo à {network}! Vai lá fora e traz-me uma história que as pessoas queiram ver.',
  manager_great: 'Isto é uma história! {n} sintonizaram. Quero mais disto.',
  manager_okay: '{n} sintonizaram. Nada mau, mas arranja-me algo mais suculento.',
  manager_nothing: 'Ninguém sintonizou. Apanha-os a fazer algo interessante!',
  manager_first: 'Somos o nº 1 nas audiências. Continua assim.',
  manager_behind: 'Somos o nº {rank} nas audiências: a {leader} está a ganhar-nos.',

  // Act 1
  niceHat: 'OOH CHAPÉU MANEIRO',
  outtaHere: 'Isso, cai fora daqui',
  getARoom: 'AFF, VAI PRA UM QUARTO',
  notCoolAnymore: 'Ok, chapéus não são legais',
  tvOnTv: 'Uma TV ... NA TV!',
  cricky: "LOL' UM GRILO <3",
  tooManyCrickets: 'ok, são muitos grilos',
  normalPeep: 'Apenas uma pessoa normal',
  normalPeeps: 'Apenas algumas pessoas normais',
  wowNothing: 'WOOOWW, NÃO É NADA!',

  // Act 2
  crazySquareAttacks: 'QUADRADOS LOUCOS ATACAM',
  justMissed: 'aaaaah eu perdi isso',
  somethingInteresting: '(precisa ser *algo* interessante...)',
  whoIsScreaming: '(mas *quem* está gritando com eles?)',
  circleFearsSquares: 'CÍRCULOS TEMEM QUADRADOS',
  whoScaresThem: '(pegue também *de quem* estão com medo)',
  areTheyScared: 'pegue-os *sendo assustados* por um quadrado)', // not used
  squaresSnubCircles: 'QUADR. ESNOBAM CÍRCULOS',
  areTheySnubbed: '(pegue *enquanto* esnobam um círculo)', // not used
  everyoneHates: 'TODO MUNDO ODEIA TODO MUNDO!!1!',
  almostEveryoneHates: 'QUASE TODO MUNDO ODEIA TODO MUNDO..',
  squaresHateCircles: 'QUADRADOS ODEIAM CÍRCULOS',
  circlesHateSquares: 'CÍRCULOS ODEIAM QUADRADOS',
  areTheyYelling: '(pegue-os *gritando* com os outros)', // not used
  nerdsNow: 'o que esses nerds estão fazendo agora',
  schockedPeep: 'por que esse povo está chocado?',
  whatever: 'tanto faz',

  // Act 3
  ellipsis: '. . .',
  coolNoMore: 'Chapéus não são legais, não ouviu?',
  beScared: 'TENHA MEDO. TENHA RAIVA.',

  // MANIFESTO
  manifesto: [
    //"as if you viewers want GOOD news"       ,
    'quem vê TV pra ver *boas notícias?*',
    'paz é um tédio. violência é viral.',
    //"peace is boring. conflict gets clicks." ,
    'toda história precisa de conflitos...',
    //"...GIVE THE AUDIENCE WHAT THEY WANT."   ,
    'DÊ AO PÚBLICO O QUE QUEREM.',
  ],

  // -- Strings currently in graphics resources --

  // (bg_preload.png) Preload screen
  playingTime: 'tempo de jogo: 5 minutos',

  // (cam-instructions.png) Camera Instructions
  pointAndClick: 'APONTE E CLIQUE',

  // (chyron3.png)
  chyronNothing: 'WOOOWW, NÃO É *NADA*',

  // (credits0001.png)
  createdBy: 'Criado por',
  NickyCase: 'Nicky Case',

  // (credits0002.png)
  manyThanks: 'muito obrigado aos meus playtesters:',

  // (credits000[3,4,5,6].png)
  patreonSupporters: 'e a meus apoiadores do patreon:',

  // (credits0007.png)
  lastButNotLeast: 'e por último mas não menos importante,',

  // (credits0008.png)
  thankYouForPlaying: 'obrigado a VOCÊ por jogar!',

  // (preload_play.png)
  playButton: 'JOGAR',

  // (end_button.png) Post Credits
  otherWorkButton: 'veja meus outros trabalhos',
  buyCoffeeButton: 'me compre um café',
  replayButton: 'repita essa bagunça',

  // (logo.png) Post Credits
  logoWBWWB: 'COMPARTILHE A DOR:',

  // (end_prototype.png)
  endOfPrototype: 'FIM DO PROTÓTIPO',
  toBeContinued: '(continua!)',

  // (quote0002.png)
  WBWWB: 'Nos tornamos o que vemos.',
  WSOTATOTSU: 'Nós moldamos nossas ferramentas e, em seguida, nossas ferramentas nos moldam.',

  // (quote0003.png)
  MarshallMcLuhan: 'Marshall McLuhan',

  // (quote0004.png)
  misatrributed: '(atribuído erroneamente)',
};

const textStrings_PT_BR = {
  // HUD
  you: 'VOCÊ',
  tunedOut: 'desligados',
  population: 'população dos EUA',
  buzz: 'atenção',
  engagement: 'engajamento',
  quality: 'qualidade',
  subscribers: 'assinantes',
  steady: 'constante',
  ideology: 'ideologia',
  polarization: 'polarização',
  left: 'esquerda',
  right: 'direita',
  slant: 'sua linha',
  group_teal: 'turquesa',
  group_pink: 'rosa',
  group_yellow: 'amarelo',
  group_lime: 'lima',
  victim: 'vítima',
  aggressor: 'agressor',
  neutral: 'neutro',
  viewers: 'espectadores',
  youCast: 'você os retrata como',
  newsCastsThem: 'as notícias os retratam como',
  newsCasts: 'como as notícias retratam cada grupo (agressor ◀ ▶ vítima)',
  stock: 'ações',
  avgProfit: 'lucro médio',
  investorsWant: 'os investidores querem',
  investorsWatching: 'os investidores estão observando',
  investorsSelling: 'os investidores estão vendendo',
  investorsBuying: 'os investidores estão comprando',
  level_viewer: 'espectador',
  level_employee: 'funcionário',
  level_host: 'apresentador',
  level_owner: 'dono',
  level_investor: 'investidor',
  levelDoes_viewer: 'assistir ao jornal, mudar de canal, compartilhar, pagar o premium',
  levelDoes_employee: 'tirar as fotos',
  levelDoes_host: 'transformar fotos em narrativa: quem são as vítimas, e para que lado pende',
  levelDoes_owner:
    'gastar o dinheiro do canal, contratar apresentadores (e dizer o que eles falam), receber dividendos',
  levelDoes_investor: 'comprar o controle de outros canais, e definir a pauta deles',
  hint_viewer: 'clique na TV para ver a próxima transmissão · mude de canal · compartilhe · assine',
  channel: 'canal',
  keepWatching: 'clique na TV para continuar assistindo ▶',
  subscribe: 'assinar',
  subscribed: 'assinado',
  headlineVictim: '{group} SOB ATAQUE',
  headlineAggressor: 'A AMEAÇA {group}',
  headlineBreaking: 'URGENTE: NOTÍCIAS DO PARQUE',
  headlineQuiet: 'UM DIA TRANQUILO NO PARQUE',
  hint_employee: 'clique no parque para tirar uma foto · uma boa foto junta gente na frente da TV',
  hint_host:
    '◀ ▶ mostre grupos como agressores ou vítimas · incline o jornal para a esquerda ou direita',
  hint_owner: 'gaste o dinheiro do seu canal · contrate apresentadores · pague dividendos a você',
  hint_investor: 'clique num canal: defina a pauta dele, ou compre o controle',
  premiumInfo: 'premium: veja o dinheiro e a cotação de todos os canais',
  perTurn: '/rodada',
  unlocksAt: 'libera como',
  dayJob: 'um emprego',
  yourMoney: 'seu dinheiro',
  wage: 'salário',
  watching: 'assistindo',
  worksAt: 'na',
  owns: 'você é dono da',
  agendaFor: 'pauta da',
  buyControl: 'comprar o controle da',
  getJob: 'a mídia é chata: emprego na',
  perGoodPhoto: 'uma boa foto',
  goodPhotos: 'boas fotos',
  goodPhotoInfo: 'uma boa foto junta gente na frente da TV',
  richEnough: 'fique rico o bastante e vire investidor',
  pickNetwork: 'clique num canal: pauta, ou compra',
  ownManagement: 'a própria diretoria gasta o dinheiro dele',
  hostInfo: 'mais uma foto por rodada, falando o que você manda',
  engagementShort: 'alcance',
  qualityShort: 'qualidade',
  hostsShort: 'apresentador',
  hosts: 'apresentadores',
  share: 'compartilhar',
  onceATurn: 'uma vez por rodada',
  premium: 'premium',
  dividend: 'receber dividendo',
  outOf: 'da',
  perWatcher: 'um espectador',
  clickToWatch: 'clique para assistir',
  clickToSwitch: 'clique para trocar',
  backTo: 'voltar para',
  backToWork: 'voltar ao trabalho na',
  quitJob: 'pedir demissão: voltar a ver TV',
  showManager: 'diretor do programa',
  next: 'próximo',
  lastPhoto: 'última foto',
  tunedIn: 'sintonizaram',
  manager_welcome:
    'Bem-vindo à {network}! Vá lá fora e me traga uma história que o povo queira assistir.',
  manager_great: 'Isso sim é uma história! {n} sintonizaram. Quero mais disso.',
  manager_okay: '{n} sintonizaram. Nada mal, mas me arranje algo mais suculento.',
  manager_nothing: 'Ninguém sintonizou. Pegue eles fazendo algo interessante!',
  manager_first: 'Somos o nº 1 na audiência. Continue assim.',
  manager_behind: 'Somos o nº {rank} na audiência: a {leader} está ganhando da gente.',

  //I put that way because portuguese from Brazil (PT_BR) is a little different than portuguese from Portugal (PT_PT)
  // Act 1
  niceHat: 'OH BELO CHAPÉU',
  outtaHere: 'sim, saia daqui',
  getARoom: 'ECA! VÁ FAZER ISSO NUM QUARTO',
  notCoolAnymore: 'chapéus não são mais legais',
  tvOnTv: 'UMA TV... NA TV!',
  cricky: 'UM PEQUENO GRILO <3',
  tooManyCrickets: 'ok, agora são MUITOS grilos',
  normalPeep: 'apenas pessoas comuns',
  normalPeeps: 'apenas algumas pessoas comuns',
  wowNothing: 'AAAAA, NÃO É NADA',

  // Act 2
  crazySquareAttacks: 'UM QUADRADO MALUCO ATACOU',
  justMissed: 'oooooh perdi isso!',
  somethingInteresting: '(você tem que pegá-los fazendo *algo* interessante...)',
  whoIsScreaming: '(você tem que pegar quem está gritando pra eles)',
  circleFearsSquares: 'CÍRCULOS TEMEM QUADRADOS',
  whoScaresThem: '(você também tem que pegar *quem* está assustando eles)',
  areTheyScared: '(você tem que pegar eles *sendo* assustados por um quadrado)', // not used
  squaresSnubCircles: 'QUADRADOS AFRONTAM CÍRCULOS',
  areTheySnubbed: '(você tem que pegá-los *enquanto* eles afrontam os círculos)', // not used
  everyoneHates: 'TODO MUNDO ODEIA TODO MUNDO!!1!',
  almostEveryoneHates: 'QUASE TODO MUNDO ODEIA TODO MUNDO...',
  squaresHateCircles: 'QUADRADOS ODEIAM CÍRCULOS',
  circlesHateSquares: 'CÍRCULOS ODEIAM QUADRADOS',
  areTheyYelling: '(você tem que pegá-los *gritando* com os outros)', // not used
  nerdsNow: 'o que esses nerds estão fazendo agora?',
  schockedPeep: 'por que estas pessoas estão chocadas?',
  whatever: 'tanto faz',

  // Act 3
  ellipsis: '. . .',
  coolNoMore: 'chapéus não são mais legais, você não soube?',
  beScared: 'FIQUE COM MEDO! FIQUE COM RAIVA.',

  // MANIFESTO
  manifesto: [
    //"as if you viewers want GOOD news"       ,
    'quem se preocupa em assistir *pessoas se dando bem?*',
    'paz é entediante. violência é viral.',
    //"peace is boring. conflict gets clicks." ,
    'e toda história precisa de um conflito, logo...',
    //"...GIVE THE AUDIENCE WHAT THEY WANT."   ,
    'DÊ A SUA AUDIÊNCIA O QUE ELES QUEREM!',
  ],

  // -- Strings currently in graphics resources --

  // (bg_preload.png) Preload screen
  playingTime: 'tempo de jogo: 5 minutos',

  // (cam-instructions.png) Camera Instructions
  pointAndClick: 'POINT & CLICK', //This term is used here in Brazil, so I didn't translate it

  // (chyron3.png)
  chyronNothing: 'AAAAAA, NÃO É *NADA*',

  // (credits0001.png)
  createdBy: 'criado por',
  NickyCase: 'Nicky Case',

  // (credits0002.png)
  manyThanks: 'muitos agradecimentos aos meus jogadores de teste:',

  // (credits000[3,4,5,6].png)
  patreonSupporters: 'e aos meus apoiadores no patreon:', //the PATREON portal is also used here in Brazil without translation. But, if you prefer in portuguese, is "DOADOR"

  // (credits0007.png)
  lastButNotLeast: 'e por último, mas não menos importante,',

  // (credits0008.png)
  thankYouForPlaying: 'muito obrigado a VOCÊ por jogar!',

  // (preload_play.png)
  playButton: 'JOGAR',

  // (end_button.png) Post Credits
  otherWorkButton: 'veja meus outros trabalhos',
  buyCoffeeButton: 'me pague um café',
  replayButton: 'joge novamente',

  // (logo.png) Post Credits
  logoWBWWB: 'COMPARTILHE:',

  // (end_prototype.png)
  endOfPrototype: 'FIM DO PROTÓTIPO',
  toBeContinued: '(continua!)',

  // (quote0002.png)
  WBWWB: 'Nós nos tornamos quem nós vemos.', //I don't know if is cool the name be translated, but here it is
  WSOTATOTSU: 'Nós moldamos nossas ferramentas e então nossas ferramentas nos moldam.',

  // (quote0003.png)
  MarshallMcLuhan: 'Marshall McLuhan',

  // (quote0004.png)
  misatrributed: '(atribuído erroneamente)',
};

const textStrings_ES = {
  // HUD
  you: 'TÚ',
  tunedOut: 'desconectados',
  population: 'población de EE. UU.',
  buzz: 'revuelo',
  engagement: 'participación',
  quality: 'calidad',
  subscribers: 'suscriptores',
  steady: 'constante',
  ideology: 'ideología',
  polarization: 'polarización',
  left: 'izquierda',
  right: 'derecha',
  slant: 'tu línea',
  group_teal: 'turquesa',
  group_pink: 'rosa',
  group_yellow: 'amarillo',
  group_lime: 'lima',
  victim: 'víctima',
  aggressor: 'agresor',
  neutral: 'neutral',
  viewers: 'espectadores',
  youCast: 'los retratas como',
  newsCastsThem: 'las noticias los retratan como',
  newsCasts: 'cómo retratan las noticias a cada grupo (agresor ◀ ▶ víctima)',
  stock: 'acciones',
  avgProfit: 'beneficio medio',
  investorsWant: 'los inversores quieren',
  investorsWatching: 'los inversores observan',
  investorsSelling: 'los inversores venden',
  investorsBuying: 'los inversores compran',
  level_viewer: 'espectador',
  level_employee: 'empleado',
  level_host: 'presentador',
  level_owner: 'dueño',
  level_investor: 'inversor',
  levelDoes_viewer: 'ver las noticias, cambiar de canal, compartir, pagar el premium',
  levelDoes_employee: 'sacar las fotos',
  levelDoes_host:
    'convertir fotos en un relato: quiénes son las víctimas, y hacia dónde se inclina',
  levelDoes_owner:
    'gastar el dinero de la cadena, contratar presentadores (y decirles qué decir), cobrar dividendos',
  levelDoes_investor: 'comprar el control de otras cadenas, y fijar su agenda',
  hint_viewer:
    'haz clic en la tele para ver la próxima emisión · cambia de canal · comparte · suscríbete',
  channel: 'canal',
  keepWatching: 'haz clic en la tele para seguir viendo ▶',
  subscribe: 'suscribirse',
  subscribed: 'suscrito',
  headlineVictim: '{group} BAJO ATAQUE',
  headlineAggressor: 'LA AMENAZA {group}',
  headlineBreaking: 'ÚLTIMA HORA DESDE EL PARQUE',
  headlineQuiet: 'UN DÍA TRANQUILO EN EL PARQUE',
  hint_employee:
    'haz clic en el parque para sacar una foto · una buena foto junta gente frente a la tele',
  hint_host:
    '◀ ▶ muestra a los grupos como agresores o víctimas · inclina tus noticias a la izquierda o la derecha',
  hint_owner: 'gasta el dinero de tu cadena · contrata presentadores · págate dividendos',
  hint_investor: 'haz clic en una cadena: fija su agenda, o compra su control',
  premiumInfo: 'premium: ve el dinero y la cotización de cada cadena',
  perTurn: '/turno',
  unlocksAt: 'se desbloquea como',
  dayJob: 'un trabajo',
  yourMoney: 'tu propio dinero',
  wage: 'sueldo',
  watching: 'viendo',
  worksAt: 'en',
  owns: 'eres dueño de',
  agendaFor: 'agenda de',
  buyControl: 'comprar el control de',
  getJob: 'los medios son aburridos: trabaja en',
  perGoodPhoto: 'una buena foto',
  goodPhotos: 'buenas fotos',
  goodPhotoInfo: 'una buena foto junta gente frente a la tele',
  richEnough: 'hazte lo bastante rico y serás inversor',
  pickNetwork: 'haz clic en una cadena: agenda, o compra',
  ownManagement: 'su propia dirección gasta su dinero',
  hostInfo: 'una foto más por turno, diciendo lo que tú mandas',
  engagementShort: 'alcance',
  qualityShort: 'calidad',
  hostsShort: 'presentador',
  hosts: 'presentadores',
  share: 'compartir',
  onceATurn: 'una vez por turno',
  premium: 'premium',
  dividend: 'cobrar dividendo',
  outOf: 'de',
  perWatcher: 'un espectador',
  clickToWatch: 'clic para verlo',
  clickToSwitch: 'clic para cambiar',
  backTo: 'volver a',
  backToWork: 'volver al trabajo en',
  quitJob: 'renunciar: volver a ver la tele',
  showManager: 'director del programa',
  next: 'siguiente',
  lastPhoto: 'última foto',
  tunedIn: 'sintonizaron',
  manager_welcome:
    '¡Bienvenido a {network}! Sal ahí fuera y tráeme una historia que la gente quiera ver.',
  manager_great: '¡Eso es una historia! {n} sintonizaron. Tráeme más así.',
  manager_okay: '{n} sintonizaron. No está mal, pero búscame algo más jugoso.',
  manager_nothing: 'Nadie sintonizó. ¡Píllalos haciendo algo interesante!',
  manager_first: 'Somos el nº 1 en audiencia. Sigue así.',
  manager_behind: 'Somos el nº {rank} en audiencia: {leader} nos está ganando.',

  // Act 1
  niceHat: 'OOH QUE BUEN SOMBRERO',
  outtaHere: 'Vete de aquí',
  getARoom: 'ASQUEROSO, VAYAN A UNA HABIATACIÓN',
  notCoolAnymore: 'olvidenlo los sombreros ya no son geniales',
  tvOnTv: 'Una TV... EN UNA TV!',
  cricky: 'PEQUEÑO GRILLO <3',
  tooManyCrickets: 'ok esos son demasiados grillos',
  normalPeep: 'solo una mirada',
  normalPeeps: 'solo algunas miradas',
  wowNothing: 'WOWW, LA NADA',

  // Act 2
  crazySquareAttacks: 'EL CUADRADO LOCO ATACA',
  justMissed: 'oooooh solo dejalo pasar',
  somethingInteresting: '(tienes que pillarlos haciendo *algo* interesante...)',
  whoIsScreaming: '(Tienes que enfocar al que grita)',
  circleFearsSquares: 'CIRCULO TEME A CUADRADOS',
  whoScaresThem: '(también tienes que atrapar a *quién* les asusta)',
  areTheyScared: '(tienes que atraparlos *siendo* asustados por un cuadrado)', // not used
  squaresSnubCircles: 'CUADRADOS DESPRECIAN A CIRCULOS',
  areTheySnubbed: "(ya gotta catch 'em *while* snubbing a circle)", // not used
  everyoneHates: 'TODOS SE ODIAN!!1!',
  almostEveryoneHates: 'CASI TODOS SE ODIAN...',
  squaresHateCircles: 'CUADRADOS ODIAN A CIRCULOS',
  circlesHateSquares: 'CIRCLES HATE SQUARES',
  areTheyYelling: "(ya gotta catch 'em *yelling* at others)", // not used
  nerdsNow: 'que estan haciendo esos nerds',
  schockedPeep: "why's this peep shocked?",
  whatever: 'Lo que sea',

  // Act 3
  ellipsis: '. . .',
  coolNoMore: 'los sombreros ya no son cool, no lo has oido?',
  beScared: 'ASUSTATE. ENOJATE.',

  // MANIFESTO
  manifesto: [
    //"as if you viewers want GOOD news"       ,
    'Quien prende la TV para ver *como se lleva la gente?*',
    'la paz es aburrida. la violencia es viral.',
    //"peace is boring. conflict gets clicks." ,
    'y todos necesitan un conflicto, entonces...',
    //"...GIVE THE AUDIENCE WHAT THEY WANT."   ,
    'DALE A LA GENTE LO QUE PIDEN.',
  ],

  // -- Strings currently in graphics resources --

  // (bg_preload.png) Preload screen
  playingTime: 'tiempo jugando: 5 minutos',

  // (cam-instructions.png) Camera Instructions
  pointAndClick: 'APUNTA Y CLICK',

  // (chyron3.png)
  chyronNothing: 'WOWW, LA *NADA*',

  // (credits0001.png)
  createdBy: 'creado por',
  NickyCase: 'Nicky Case',

  // (credits0002.png)
  manyThanks: 'Muchas gracias a todos los jugadores:',

  // (credits000[3,4,5,6].png)
  patreonSupporters: 'y a mis subscriptores de patreon:',

  // (credits0007.png)
  lastButNotLeast: 'y por último, pero no menos importante,',

  // (credits0008.png)
  thankYouForPlaying: 'GRACIAS por jugar!',

  // (preload_play.png)
  playButton: 'JUGAR',

  // (end_button.png) Post Credits
  otherWorkButton: 'mira mis otros trabajos',
  buyCoffeeButton: 'buy me a coffee',
  replayButton: 'repite el desmadre',

  // (logo.png) Post Credits
  logoWBWWB: 'COMPARTE EL DOLOR:',

  // (end_prototype.png)
  endOfPrototype: 'FIN DEL PROTOTIPO',
  toBeContinued: '(continuará!)',

  // (quote0002.png)
  WBWWB: 'We become what we behold.',
  WSOTATOTSU:
    'Nosotros damos forma a nuestras herramientas y luego nuestras herramientas nos dan forma a nosotros.',

  // (quote0003.png)
  MarshallMcLuhan: 'Marshall McLuhan',

  // (quote0004.png)
  misatrributed: '(misattributed)',
};

const textStrings_ZH_TW = {
  // HUD
  you: '你',
  tunedOut: '沒在看',
  population: '美國人口',
  buzz: '話題',
  engagement: '參與度',
  quality: '品質',
  subscribers: '訂閱者',
  steady: '持續',
  ideology: '意識形態',
  polarization: '極化',
  left: '左',
  right: '右',
  slant: '你的立場',
  group_teal: '青綠',
  group_pink: '粉紅',
  group_yellow: '黃',
  group_lime: '萊姆綠',
  victim: '受害者',
  aggressor: '加害者',
  neutral: '中立',
  viewers: '觀眾',
  youCast: '你把他們描繪成',
  newsCastsThem: '新聞把他們描繪成',
  newsCasts: '新聞如何描繪各群體（加害者 ◀ ▶ 受害者）',
  stock: '股價',
  avgProfit: '平均利潤',
  investorsWant: '投資人想要',
  investorsWatching: '投資人正在觀望',
  investorsSelling: '投資人正在賣出',
  investorsBuying: '投資人正在買進',
  level_viewer: '觀眾',
  level_employee: '員工',
  level_host: '主播',
  level_owner: '老闆',
  level_investor: '投資人',
  levelDoes_viewer: '看新聞、轉台、分享、付費訂閱',
  levelDoes_employee: '拍照片',
  levelDoes_host: '把照片編成故事：誰是受害者，立場偏向哪邊',
  levelDoes_owner: '花電視台的錢、聘請主播（並告訴他們該說什麼）、領股利',
  levelDoes_investor: '買下其他電視台的控制權，並決定它們的議程',
  hint_viewer: '點電視收看下一則新聞 · 轉台 · 分享 · 訂閱',
  channel: '頻道',
  keepWatching: '點電視繼續收看 ▶',
  subscribe: '訂閱',
  subscribed: '已訂閱',
  headlineVictim: '{group}遭受攻擊',
  headlineAggressor: '{group}威脅',
  headlineBreaking: '公園快訊',
  headlineQuiet: '公園平靜的一天',
  hint_employee: '點公園拍照 · 好照片會吸引人群到電視前',
  hint_host: '◀ ▶ 把群體描繪成加害者或受害者 · 讓你的新聞偏左或偏右',
  hint_owner: '花你電視台的錢 · 聘請主播 · 給自己發股利',
  hint_investor: '點選電視台：決定它的議程，或買下控制權',
  premiumInfo: '付費訂閱：看每家電視台的錢和股價',
  perTurn: '/回合',
  unlocksAt: '解鎖於',
  dayJob: '一份日常工作',
  yourMoney: '你自己的錢',
  wage: '薪水',
  watching: '正在看',
  worksAt: '任職於',
  owns: '你擁有',
  agendaFor: '議程：',
  buyControl: '買下控制權：',
  getJob: '媒體好無聊：去這裡上班',
  perGoodPhoto: '每張好照片',
  goodPhotos: '好照片',
  goodPhotoInfo: '好照片會吸引人群到電視前',
  richEnough: '變得夠有錢，你就成為投資人',
  pickNetwork: '點選電視台：議程，或買下',
  ownManagement: '它自己的管理層決定怎麼花錢',
  hostInfo: '每回合多一張照片，說你要他們說的話',
  engagementShort: '觸及',
  qualityShort: '品質',
  hostsShort: '主播',
  hosts: '主播',
  share: '分享',
  onceATurn: '每回合一次',
  premium: '付費訂閱',
  dividend: '領股利',
  outOf: '取自',
  perWatcher: '每位觀眾',
  clickToWatch: '點選收看',
  clickToSwitch: '點選切換',
  backTo: '回到',
  backToWork: '回去上班：',
  quitJob: '辭職：回去看電視',
  showManager: '節目經理',
  next: '下一階',
  lastPhoto: '上一張照片',
  tunedIn: '人收看',
  manager_welcome: '歡迎來到{network}！出去給我拍個大家想看的故事。',
  manager_great: '這才叫新聞！{n}人收看。再來多一點。',
  manager_okay: '{n}人收看。還不錯，但給我找更勁爆的。',
  manager_nothing: '沒人收看。去拍他們做有趣的事！',
  manager_first: '我們收視率第一。繼續保持。',
  manager_behind: '我們收視率排第{rank}：{leader}贏過我們。',

  // Act 1
  niceHat: '嗯哼 很棒的帽子',
  outtaHere: '沒錯，掌握住那裡的失控',
  getARoom: '噁，何不去開房間？',
  notCoolAnymore: '這頂帽子已經不再酷炫',
  tvOnTv: '一台上了電視的...電視！',
  cricky: '小蟋蟀 <3',
  tooManyCrickets: '夠了，這就太多蟋蟀了',
  normalPeep: '只是個普通的民眾',
  normalPeeps: '只是一群普通的民眾',
  wowNothing: '哇嗚, 你的鏡頭下什麼東西都沒有',

  // Act 2
  crazySquareAttacks: '有瘋狂的 方形 四處攻擊',
  justMissed: '喔, 有什麼被錯過了...',
  somethingInteresting: '(對！去拍下他們做了 *什麼* 有趣的事...)',
  whoIsScreaming: '(對！去拍下 *誰* 對他們大吼大叫)',
  circleFearsSquares: '圓形們 害怕 方形',
  whoScaresThem: '(對！去拍下他們 *誰* 使他們恐懼)',
  areTheyScared: '(對！去拍下他們被 方形 *恐嚇* 時的樣子)', // not used
  squaresSnubCircles: '方形們 不屑 圓形',
  areTheySnubbed: '(對！去拍下他們不屑 圓形的 *瞬間* )', // not used
  everyoneHates: '多數人皆討厭著其他人！！！',
  almostEveryoneHates: '幾乎所有人討厭著所有人...',
  squaresHateCircles: '方形們 討厭 圓形',
  circlesHateSquares: '圓形們 討厭 方形',
  areTheyYelling: '(對！去拍下他們朝別人 *嘶吼* 的樣子)', // not used
  nerdsNow: '現在，這些書呆子們在幹麻？',
  schockedPeep: '是什麼使這位民眾感到驚嚇?',
  whatever: '無所謂',

  // Act 3
  ellipsis: '. . .',
  coolNoMore: '這些帽子已經不酷了, 你沒聽說嗎？',
  beScared: '恐懼吧. 憤怒吧.',

  // MANIFESTO
  manifesto: [
    //"as if you viewers want GOOD news"       ,
    '誰會想看 *這些人的互動* ?',
    '和平只帶來無趣. 暴力則有助散播.',
    //"peace is boring. conflict gets clicks." ,
    '每個故事都需要一點衝突, 所以...',
    //"...GIVE THE AUDIENCE WHAT THEY WANT."   ,
    '給我拿出觀眾們想看的！',
  ],

  // -- Strings currently in graphics resources --

  // (bg_preload.png) Preload screen
  playingTime: '遊戲時間約 5 分鐘',

  // (cam-instructions.png) Camera Instructions
  pointAndClick: '對準 & 點擊',

  // (chyron3.png)
  chyronNothing: '哇嗚, 你的鏡頭下 *什麼東西都沒有*',

  // (credits0001.png)
  createdBy: '製作來自',
  NickyCase: 'Nicky Case',

  // (credits0002.png)
  manyThanks: '對許多遊戲測試者的感謝:',

  // (credits000[3,4,5,6].png)
  patreonSupporters: '以及我的贊助支持者們:',

  // (credits0007.png)
  lastButNotLeast: '最後，但不僅於此,',

  // (credits0008.png)
  thankYouForPlaying: '感謝你的遊玩！',

  // (preload_play.png)
  playButton: 'PLAY',

  // (end_button.png) Post Credits
  otherWorkButton: '原作者的其他作品',
  buyCoffeeButton: '贊助作者一杯咖啡',
  replayButton: '重新體驗遊戲',

  // (logo.png) Post Credits
  logoWBWWB: '分享這份傷痛：',

  // (end_prototype.png)
  endOfPrototype: '試玩版本結束',
  toBeContinued: '(敬請期待後續)',

  // (quote0002.png)
  WBWWB: '我們的所見會塑造我們.',
  WSOTATOTSU: '我們塑造了我們的工具，然後工具再塑造我們.',

  // (quote0003.png)
  MarshallMcLuhan: 'Marshall McLuhan',

  // (quote0004.png)
  misatrributed: '(沒有說過)',
};

const textStrings_TR = {
  // HUD
  you: 'SEN',
  tunedOut: 'izlemeyenler',
  population: 'ABD nüfusu',
  buzz: 'ilgi',
  engagement: 'etkileşim',
  quality: 'kalite',
  subscribers: 'aboneler',
  steady: 'kalıcı',
  ideology: 'ideoloji',
  polarization: 'kutuplaşma',
  left: 'sol',
  right: 'sağ',
  slant: 'eğilimin',
  group_teal: 'turkuaz',
  group_pink: 'pembe',
  group_yellow: 'sarı',
  group_lime: 'limon',
  victim: 'kurban',
  aggressor: 'saldırgan',
  neutral: 'tarafsız',
  viewers: 'izleyici',
  youCast: 'onları şöyle gösteriyorsun',
  newsCastsThem: 'haberler onları şöyle gösteriyor',
  newsCasts: 'haberler her grubu nasıl gösteriyor (saldırgan ◀ ▶ kurban)',
  stock: 'hisse',
  avgProfit: 'ortalama kâr',
  investorsWant: 'yatırımcılar istiyor',
  investorsWatching: 'yatırımcılar izliyor',
  investorsSelling: 'yatırımcılar satıyor',
  investorsBuying: 'yatırımcılar alıyor',
  level_viewer: 'izleyici',
  level_employee: 'çalışan',
  level_host: 'sunucu',
  level_owner: 'sahip',
  level_investor: 'yatırımcı',
  levelDoes_viewer: 'haber izle, kanal değiştir, paylaş, premium öde',
  levelDoes_employee: 'fotoğrafları çek',
  levelDoes_host: 'fotoğrafları bir anlatıya dönüştür: kurbanlar kim, ve hangi yöne eğiliyor',
  levelDoes_owner: 'kanalın parasını harca, sunucu işe al (ve ne diyeceklerini söyle), temettü al',
  levelDoes_investor: 'diğer kanalların kontrolünü satın al, ve gündemlerini belirle',
  hint_viewer: 'sonraki yayın için televizyona tıkla · kanal değiştir · paylaş · abone ol',
  channel: 'kanal',
  keepWatching: 'izlemeye devam etmek için televizyona tıkla ▶',
  subscribe: 'abone ol',
  subscribed: 'abone oldun',
  headlineVictim: '{group} SALDIRI ALTINDA',
  headlineAggressor: '{group} TEHDİDİ',
  headlineBreaking: 'PARKTAN SON DAKİKA',
  headlineQuiet: 'PARKTA SAKİN BİR GÜN',
  hint_employee:
    'fotoğraf çekmek için parka tıkla · iyi bir fotoğraf televizyonun önüne kalabalık toplar',
  hint_host: '◀ ▶ grupları saldırgan ya da kurban olarak göster · haberlerini sola ya da sağa eğ',
  hint_owner: 'kanalının parasını harca · sunucu işe al · kendine temettü öde',
  hint_investor: 'bir kanala tıkla: gündemini belirle, ya da kontrolünü satın al',
  premiumInfo: 'premium: her kanalın parasını ve hisse fiyatını gör',
  perTurn: '/tur',
  unlocksAt: 'açılır:',
  dayJob: 'bir gündelik iş',
  yourMoney: 'kendi paran',
  wage: 'maaş',
  watching: 'izliyorsun:',
  worksAt: 'çalıştığın yer:',
  owns: 'senin:',
  agendaFor: 'gündem:',
  buyControl: 'kontrolünü satın al:',
  getJob: 'medya sıkıcı: şurada iş bul:',
  perGoodPhoto: 'iyi fotoğraf başına',
  goodPhotos: 'iyi fotoğraflar',
  goodPhotoInfo: 'iyi bir fotoğraf televizyonun önüne kalabalık toplar',
  richEnough: 'yeterince zengin ol, yatırımcı ol',
  pickNetwork: 'bir kanala tıkla: gündem, ya da satın al',
  ownManagement: 'kendi yönetimi parasını harcıyor',
  hostInfo: 'her tur bir fotoğraf daha, senin söylediğini söyleyen',
  engagementShort: 'erişim',
  qualityShort: 'kalite',
  hostsShort: 'sunucu',
  hosts: 'sunucular',
  share: 'paylaş',
  onceATurn: 'turda bir kez',
  premium: 'premium',
  dividend: 'temettü al',
  outOf: 'kaynak:',
  perWatcher: 'izleyici başına',
  clickToWatch: 'izlemek için tıkla',
  clickToSwitch: 'değiştirmek için tıkla',
  backTo: 'geri dön:',
  backToWork: 'işe geri dön:',
  quitJob: 'istifa et: televizyon izlemeye dön',
  showManager: 'program yöneticisi',
  next: 'sıradaki',
  lastPhoto: 'son fotoğraf',
  tunedIn: 'kişi izledi',
  manager_welcome:
    '{network} kanalına hoş geldin! Çık dışarı ve bana insanların izleyeceği bir haber getir.',
  manager_great: 'İşte haber bu! {n} kişi izledi. Bundan daha fazla getir.',
  manager_okay: '{n} kişi izledi. Fena değil, ama bana daha sansasyonel bir şey bul.',
  manager_nothing: 'Kimse izlemedi. Onları ilginç bir şey yaparken yakala!',
  manager_first: 'Reytinglerde 1 numarayız. Böyle devam.',
  manager_behind: 'Reytinglerde {rank}. sıradayız: {leader} bizi geçiyor.',

  // Act 1
  niceHat: 'VAY! NE GÜZEL ŞAPKA!',
  outtaHere: 'evet, çık git buradan',
  getARoom: 'İĞRENÇ, GİDİN BİR ODA TUTUN',
  notCoolAnymore: 'şapkalar artık havalı değil',
  tvOnTv: 'TELEVİZYON... TELEVİZYON İÇİNDE!',
  cricky: 'KÜÇÜK CIRRIK <3',
  tooManyCrickets: 'tamam bu kadar çok cırcır böceği çok fazla',
  normalPeep: 'sadece normal bir insan',
  normalPeeps: 'sadece normal insanlar',
  wowNothing: 'VAYY, HİÇBİR ŞEY YOK',

  // Act 2
  crazySquareAttacks: 'ÇILGIN KARE SALDIRIYOR',
  justMissed: 'of, az farkla kaçırdın',
  somethingInteresting: '(onları *ilginç bir şey* yaparken yakalamalısın...)',
  whoIsScreaming: '(onlara kimin bağırdığını yakalamalısın)',
  circleFearsSquares: 'DAİRE KARELERDEN KORKUYOR',
  whoScaresThem: '(ayrıca *kimden* korktuklarını da yakalamalısın)',
  areTheyScared: '(onları bir kareden *korkarken* yakalamalısın)', // not used
  squaresSnubCircles: 'KARELER DAİRELERİ AŞAĞILIYOR',
  areTheySnubbed: '(onları bir daireyi *aşağılarken* yakalamalısın)', // not used
  everyoneHates: 'HERKES HERKESTEN NEFRET EDİYOR!!1!',
  almostEveryoneHates: 'NEREDEYSE HERKES HERKESTEN NEFRET EDİYOR...',
  squaresHateCircles: 'KARELER DAİRELERDEN NEFRET EDİYOR',
  circlesHateSquares: 'DAİRELER KARELERDEN NEFRET EDİYOR',
  areTheyYelling: '(onları diğerlerine *bağırırken* yakalamalısın)', // not used
  nerdsNow: 'bu inekler şimdi ne yapıyor',
  schockedPeep: 'bu insan neden şok oldu?',
  whatever: 'her neyse',

  // Act 3
  ellipsis: '. . .',
  coolNoMore: 'şapkaların artık havalı olmadığını duymadın mı?',
  beScared: 'KORK. ÖFKELEN.',

  // MANIFESTO
  manifesto: [
    //"as if you viewers want GOOD news"       ,
    'kim *insanların iyi anlaştığını* izlemek ister ki?',
    'barış sıkıcıdır. şiddet gündem olur.',
    //"peace is boring. conflict gets clicks." ,
    've her hikaye bir çatışmaya ihtiyaç duyar, yani...',
    //"...GIVE THE AUDIENCE WHAT THEY WANT."   ,
    'İZLEYİCİYE İSTEDİĞİNİ VER.',
  ],

  // -- Strings currently in graphics resources --

  // (bg_preload.png) Preload screen
  playingTime: 'oyun süresi: 5 dakika',

  // (cam-instructions.png) Camera Instructions
  pointAndClick: 'İŞARET ET & TIKLA',

  // (chyron3.png)
  chyronNothing: 'VAYY, *HİÇBİR ŞEY* YOK',

  // (credits0001.png)
  createdBy: 'yaratıcı',
  NickyCase: 'Nicky Case',

  // (credits0002.png)
  manyThanks: 'test oyuncularıma çok teşekkürler:',

  // (credits000[3,4,5,6].png)
  patreonSupporters: 've Patreon destekçilerime:',

  // (credits0007.png)
  lastButNotLeast: 've son olarak,',

  // (credits0008.png)
  thankYouForPlaying: 'oynadığın için SANA teşekkürler!',

  // (preload_play.png)
  playButton: 'OYNA',

  // (end_button.png) Post Credits
  otherWorkButton: 'diğer çalışmalarımı gör',
  buyCoffeeButton: 'bana bir kahve ısmarla',
  replayButton: 'bu karmaşayı tekrar oyna',

  // (logo.png) Post Credits
  logoWBWWB: 'ACIYI PAYLAŞ:',

  // (end_prototype.png)
  endOfPrototype: 'PROTOTİP SONU',
  toBeContinued: '(devam edecek!)',

  // (quote0002.png)
  WBWWB: 'Baktıklarımız oluruz.',
  WSOTATOTSU: 'Aletlerimizi biz şekillendiririz ve sonra aletlerimiz bizi şekillendirir.',

  // (quote0003.png)
  MarshallMcLuhan: 'Marshall McLuhan',

  // (quote0004.png)
  misatrributed: '(yanlış bir şekilde ona atfedilir)',
};

///////////////////////////////////
///// LANGUAGE SELECTION //////////
///////////////////////////////////

export const languages = {
  en: textStrings_EN,
  de: textStrings_DE,
  fa: textStrings_FA,
  pt: textStrings_PT,
  'pt-br': textStrings_PT_BR,
  es: textStrings_ES,
  'zh-tw': textStrings_ZH_TW,
  tr: textStrings_TR,
};

// Pick a language with ?lang=fa (or de, pt, pt-br, es, zh-tw, tr). English is the default.
export const DEFAULT_LANGUAGE = 'en';

const requested = new URLSearchParams(window.location.search).get('lang')?.toLowerCase();
export const language = requested in languages ? requested : DEFAULT_LANGUAGE;

export const textStrings = languages[language];

///////////////////////////////////
///// EDITIONS ////////////////////
///////////////////////////////////

// Persian has its own edition: art with Persian text baked in (public/sprites/fa/),
// the Cairo font, and a layout tuned for it. Every other language uses the
// original English art and layout, with its text drawn on top.
export const isPersianEdition = language === 'fa';

export const edition = isPersianEdition
  ? {
      uiFont: 'Cairo', // loading screen & chyrons
      serifFont: 'Cairo', // quote & credits
      // Cairo's descenders get clipped unless the text has an extra line.
      pad: '\n',
      shareText: 'همین الان یه بازی خیلی خفن رو بازی کردم',
      shareUrl: '',
      links: { otherWork: 'https://afzl95.github.io/', support: 'https://twitter.com/ali_fzl95' },
    }
  : {
      uiFont: 'Poppins',
      serifFont: 'Times',
      pad: '',
      shareText: 'I just played this really weird game about the news. WE BECOME WHAT WE BEHOLD:',
      shareUrl: 'https://ncase.itch.io/wbwwb',
      links: { otherWork: 'https://ncase.me', support: 'https://www.patreon.com/ncase' },
    };

const PERSIAN_ART = new Set([
  'sprites/bg_preload.png',
  'sprites/cam/cam-instructions.png',
  'sprites/chyron.png',
  'sprites/chyron2.png',
  'sprites/chyron3.png',
  'sprites/misc/preload_play.json',
  'sprites/postcredits/logo.png',
]);

/** The path of an asset in the current edition. */
export const localizeAsset = (src) =>
  isPersianEdition && PERSIAN_ART.has(src) ? src.replace('sprites/', 'sprites/fa/') : src;
