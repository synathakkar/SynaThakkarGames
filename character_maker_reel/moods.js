// Moods for the reel maker. Each mood has: a label, the effect that plays
// over the character, bold background colours (like the reference page),
// on-screen captions (the text at the top of the reel) and a post caption
// + hashtags for the Instagram description.
//
// To add a character: drop a white-background PNG/WebP into
// assets/characters/ via the "+ add character" button (it is saved in this
// browser), or ask Claude to add it here for good.

const MOODS = {
  furious: {
    label: 'furious', emoji: '😤', effect: 'shake',
    bgs: ['#e8742f', '#c0392b', '#8a2a35', '#e56f9c'],
    captions: [
      'when someone says "calm down" while you are calm-ish',
      'me reading the group chat after i left for 5 minutes',
      'when the wifi drops right as you hit send',
      'when they eat the snack you were saving for later',
      'when someone replies "k" to your whole paragraph',
      'me when my plans get cancelled by someone else\'s plans',
    ],
    post: 'deep breaths… or not 😤',
    tags: ['#angry', '#relatable', '#moodoftheday', '#illustration', '#doodle'],
  },
  freezing: {
    label: 'freezing', emoji: '🥶', effect: 'shiver',
    bgs: ['#7fb6e0', '#2a3d73', '#d6a93a', '#3f8f4a'],
    captions: [
      'me stepping out of a warm shower in december',
      'when the office ac is set to antarctica',
      'leaving my blanket to get water at 2am',
      'when you said "i won\'t need a jacket"',
      'my feet the moment they touch the floor in winter',
      'me pretending i\'m not cold so i look cool',
    ],
    post: 'someone pass the blanket 🥶',
    tags: ['#winter', '#cold', '#relatable', '#illustration', '#moodoftheday'],
  },
  crying: {
    label: 'crying', emoji: '😭', effect: 'tears',
    bgs: ['#8a2a35', '#2a3d73', '#7a4fb0', '#7b7a2e'],
    captions: [
      'when the movie dog is in danger for 0.5 seconds',
      'me after saying "i\'m fine" one too many times',
      'when your favourite song comes on at the wrong moment',
      'when someone is nice to me on a bad day',
      'me watching my weekend end',
      'when the baby animal finally finds its mum',
    ],
    post: 'it\'s okay to let it out 😭💧',
    tags: ['#crying', '#feelings', '#relatable', '#illustration', '#softcore'],
  },
  'side-eye': {
    label: 'side-eye', emoji: '😒', effect: 'sideeye',
    bgs: ['#7b7a2e', '#d6a93a', '#3f8f4a', '#e8742f'],
    captions: [
      'when they say "no offence but…"',
      'me hearing someone take credit for my idea',
      'when someone says they don\'t like sweets',
      'when they call 10 minutes late "on time"',
      'my face when the "quick call" hits an hour',
      'when someone chews loudly next to me',
    ],
    post: 'i saw that 👀',
    tags: ['#sideeye', '#relatable', '#moodoftheday', '#illustration', '#doodle'],
  },
  sleepy: {
    label: 'sleepy', emoji: '😴', effect: 'zzz',
    bgs: ['#c0392b', '#7a4fb0', '#2a3d73', '#e56f9c'],
    captions: [
      'me at 3pm even after 3 coffees',
      'when you finally get comfy and the alarm rings',
      'monday morning loading…',
      '"just 5 more minutes" — me, 40 minutes ago',
      'when the meeting could have been an email',
      'me pretending to listen at 8am',
    ],
    post: 'running on coffee and vibes ☕😴',
    tags: ['#sleepy', '#mondaymood', '#coffee', '#relatable', '#illustration'],
  },
  'in-love': {
    label: 'in love', emoji: '😍', effect: 'hearts',
    bgs: ['#e56f9c', '#2a3d73', '#c0392b', '#7a4fb0'],
    captions: [
      'when they remember your coffee order',
      'me looking at fresh bakery bread',
      'when your crush texts back in 2 minutes',
      'when the food arrives and it looks like the photo',
      'me seeing a dog on the street',
      'when someone shares their fries without asking',
    ],
    post: 'heart eyes only 😍💗',
    tags: ['#inlove', '#cute', '#relatable', '#illustration', '#softvibes'],
  },
  shocked: {
    label: 'shocked', emoji: '😱', effect: 'pop',
    bgs: ['#7fb6e0', '#d6a93a', '#e8742f', '#3f8f4a'],
    captions: [
      'when you see your screen time report',
      'me realising it\'s already december',
      'when the teacher says "open book test"',
      'when they reply "we need to talk"',
      'me seeing the price of a small coffee',
      'when your front camera opens by accident',
    ],
    post: 'NO WAY 😱',
    tags: ['#shocked', '#omg', '#relatable', '#illustration', '#moodoftheday'],
  },
  confident: {
    label: 'confident', emoji: '😎', effect: 'sparkle',
    bgs: ['#7a4fb0', '#e8742f', '#3f8f4a', '#e56f9c'],
    captions: [
      'me after drinking water once today',
      'when the outfit works on the first try',
      'me after sending an email without typos',
      'when the selfie needs zero retakes',
      'me after one good hair day',
      'when you parallel park in one go',
    ],
    post: 'main character energy ✨😎',
    tags: ['#confidence', '#selflove', '#relatable', '#illustration', '#vibes'],
  },
  awkward: {
    label: 'awkward', emoji: '😬', effect: 'sweat',
    bgs: ['#e8742f', '#7fb6e0', '#d6a93a', '#7b7a2e'],
    captions: [
      'when you wave back at someone who wasn\'t waving at you',
      'me saying "you too" when the waiter says enjoy your meal',
      'when you both walk the same way trying to pass',
      'when you laugh at a joke you didn\'t hear',
      'me when someone sings happy birthday to me',
      'when you push the door that says pull',
    ],
    post: 'pretend you didn\'t see that 😬',
    tags: ['#awkward', '#cringe', '#relatable', '#illustration', '#doodle'],
  },
  broke: {
    label: 'broke', emoji: '💸', effect: 'coins',
    bgs: ['#3f8f4a', '#7b7a2e', '#c0392b', '#d6a93a'],
    captions: [
      'me checking my bank account after the holidays',
      'when "just a coffee" turns into a whole basket',
      'me reading the receipt like it\'s a horror story',
      'when payday is 12 days away',
      'when you said "treat yourself" one too many times',
      'me adding things to cart with zero money',
    ],
    post: 'my wallet is in its villain era 💸',
    tags: ['#broke', '#shopping', '#relatable', '#illustration', '#moneytalks'],
  },
};

// Bundled characters (cut out from the white-background Gemini images).
const CHARACTERS = [
  { id: 'furious',   mood: 'furious',  src: 'assets/characters/furious.webp' },
  { id: 'freezing',  mood: 'freezing', src: 'assets/characters/freezing.webp' },
  { id: 'crying',    mood: 'crying',   src: 'assets/characters/crying.webp' },
  { id: 'side-eye',  mood: 'side-eye', src: 'assets/characters/side-eye.webp' },
  { id: 'sleepy',    mood: 'sleepy',   src: 'assets/characters/sleepy.webp' },
  { id: 'in-love',   mood: 'in-love',  src: 'assets/characters/in-love.webp' },
  { id: 'shocked',   mood: 'shocked',  src: 'assets/characters/shocked.webp' },
  { id: 'confident', mood: 'confident',src: 'assets/characters/confident.webp' },
  { id: 'awkward',   mood: 'awkward',  src: 'assets/characters/awkward.webp' },
  { id: 'broke',     mood: 'broke',    src: 'assets/characters/broke.webp' },
];

// Every background colour, for the swatch row.
const ALL_BGS = ['#e8742f', '#c0392b', '#8a2a35', '#e56f9c', '#7a4fb0', '#2a3d73',
                 '#7fb6e0', '#3f8f4a', '#7b7a2e', '#d6a93a', '#f2ead8', '#222222'];
