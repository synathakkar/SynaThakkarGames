// Moods for the reel maker.
//   label / emoji  - shown on the mood buttons
//   bgs            - bold background colours that suit the mood
//   mark           - how the key word in the caption is marked by default
//                    (underline, circle, highlight, arrow or none)
//   captions       - on-screen text. Wrap the key word in *stars*: that word
//                    gets the underline / circle / highlight / arrow.
//   post / tags    - the Instagram description

const MOODS = {
  furious: {
    label: 'furious', emoji: '😤', mark: 'underline',
    bgs: ['#e8742f', '#c0392b', '#8a2a35', '#e56f9c'],
    captions: [
      'when someone says "*calm down*" while you are calm-ish',
      'me reading the group chat after i left for *5 minutes*',
      'when the wifi drops right as you hit *send*',
      'when they eat the snack you were *saving*',
      'when someone replies "*k*" to your whole paragraph',
      'when my plans get *cancelled* by someone else\'s plans',
    ],
    post: 'deep breaths… or not 😤',
    tags: ['#angry', '#relatable', '#moodoftheday', '#illustration', '#doodle'],
  },
  freezing: {
    label: 'freezing', emoji: '🥶', mark: 'highlight',
    bgs: ['#7fb6e0', '#2a3d73', '#d6a93a', '#3f8f4a'],
    captions: [
      'me stepping out of a warm shower in *december*',
      'when the office ac is set to *antarctica*',
      'leaving my *blanket* to get water at 2am',
      'when you said "i won\'t need a *jacket*"',
      'my feet the moment they touch the *floor* in winter',
      'me pretending i\'m *not cold* so i look cool',
    ],
    post: 'someone pass the blanket 🥶',
    tags: ['#winter', '#cold', '#relatable', '#illustration', '#moodoftheday'],
  },
  crying: {
    label: 'crying', emoji: '😭', mark: 'underline',
    bgs: ['#8a2a35', '#2a3d73', '#7a4fb0', '#7b7a2e'],
    captions: [
      'when the movie *dog* is in danger for 0.5 seconds',
      'me after saying "*i\'m fine*" one too many times',
      'when your favourite *song* comes on at the wrong moment',
      'when someone is *nice* to me on a bad day',
      'me watching my *weekend* end',
      'when the baby animal finally finds its *mum*',
    ],
    post: 'it\'s okay to let it out 😭💧',
    tags: ['#crying', '#feelings', '#relatable', '#illustration', '#softcore'],
  },
  'side-eye': {
    label: 'side-eye', emoji: '😒', mark: 'arrow',
    bgs: ['#7b7a2e', '#d6a93a', '#3f8f4a', '#e8742f'],
    captions: [
      'when they say "*no offence* but…"',
      'me hearing someone take *credit* for my idea',
      'when someone says they don\'t like *sweets*',
      'when they call 10 minutes late "*on time*"',
      'my face when the "*quick call*" hits an hour',
      'when someone *chews loudly* next to me',
    ],
    post: 'i saw that 👀',
    tags: ['#sideeye', '#relatable', '#moodoftheday', '#illustration', '#doodle'],
  },
  sleepy: {
    label: 'sleepy', emoji: '😴', mark: 'underline',
    bgs: ['#c0392b', '#7a4fb0', '#2a3d73', '#e56f9c'],
    captions: [
      'me at 3pm even after *3 coffees*',
      'when you finally get comfy and the *alarm* rings',
      '*monday* morning loading…',
      '"just *5 more minutes*" — me, 40 minutes ago',
      'when the meeting could have been an *email*',
      'me pretending to *listen* at 8am',
    ],
    post: 'running on coffee and vibes ☕😴',
    tags: ['#sleepy', '#mondaymood', '#coffee', '#relatable', '#illustration'],
  },
  'in-love': {
    label: 'in love', emoji: '😍', mark: 'circle',
    bgs: ['#e56f9c', '#2a3d73', '#c0392b', '#7a4fb0'],
    captions: [
      'when they remember your *coffee order*',
      'me looking at fresh bakery *bread*',
      'when your crush texts back in *2 minutes*',
      'when the food arrives and it looks like the *photo*',
      'me seeing a *dog* on the street',
      'when someone shares their *fries* without asking',
    ],
    post: 'heart eyes only 😍💗',
    tags: ['#inlove', '#cute', '#relatable', '#illustration', '#softvibes'],
  },
  shocked: {
    label: 'shocked', emoji: '😱', mark: 'circle',
    bgs: ['#7fb6e0', '#d6a93a', '#e8742f', '#3f8f4a'],
    captions: [
      'when you see your *screen time* report',
      'me realising it\'s already *december*',
      'when the teacher says "*open book* test"',
      'when they reply "*we need to talk*"',
      'me seeing the *price* of a small coffee',
      'when your *front camera* opens by accident',
    ],
    post: 'NO WAY 😱',
    tags: ['#shocked', '#omg', '#relatable', '#illustration', '#moodoftheday'],
  },
  confident: {
    label: 'confident', emoji: '😎', mark: 'highlight',
    bgs: ['#7a4fb0', '#e8742f', '#3f8f4a', '#e56f9c'],
    captions: [
      'me after drinking *water* once today',
      'when the outfit works on the *first try*',
      'me after sending an email with *no typos*',
      'when the selfie needs *zero retakes*',
      'me after one good *hair day*',
      'when you parallel park in *one go*',
    ],
    post: 'main character energy ✨😎',
    tags: ['#confidence', '#selflove', '#relatable', '#illustration', '#vibes'],
  },
  awkward: {
    label: 'awkward', emoji: '😬', mark: 'circle',
    bgs: ['#e8742f', '#7fb6e0', '#d6a93a', '#7b7a2e'],
    captions: [
      'when you *wave back* at someone who wasn\'t waving at you',
      'me saying "*you too*" when the waiter says enjoy your meal',
      'when you both walk the *same way* trying to pass',
      'when you *laugh* at a joke you didn\'t hear',
      'me when someone sings *happy birthday* to me',
      'when you *push* the door that says pull',
    ],
    post: 'pretend you didn\'t see that 😬',
    tags: ['#awkward', '#cringe', '#relatable', '#illustration', '#doodle'],
  },
  broke: {
    label: 'broke', emoji: '💸', mark: 'circle',
    bgs: ['#3f8f4a', '#7b7a2e', '#c0392b', '#d6a93a'],
    captions: [
      'me checking my *bank account* after the holidays',
      'when "just a coffee" turns into a *whole basket*',
      'me reading the *receipt* like it\'s a horror story',
      'when payday is *12 days* away',
      'when you said "*treat yourself*" one too many times',
      'me adding things to cart with *zero money*',
    ],
    post: 'my wallet is in its villain era 💸',
    tags: ['#broke', '#shopping', '#relatable', '#illustration', '#moneytalks'],
  },
};

// Bundled characters. `points` are face positions in the picture's own pixels
// (the pictures are 1400 wide): eyes (left/right as you look at them), mouth,
// top of the head, the two sides of the head, and the main hand. Doodles are
// placed from these, so tears come from the eyes, steam from the sides, etc.
const CHARACTERS = [
  { id: 'furious', mood: 'furious', src: 'assets/characters/furious.webp',
    points: { eyeL: [571, 436], eyeR: [798, 436], mouth: [702, 595], top: [700, 60], sideL: [400, 420], sideR: [1000, 420], hand: [512, 833] } },
  { id: 'freezing', mood: 'freezing', src: 'assets/characters/freezing.webp',
    points: { eyeL: [605, 448], eyeR: [781, 448], mouth: [690, 571], top: [690, 60], sideL: [410, 450], sideR: [993, 450], hand: [857, 952] } },
  { id: 'crying', mood: 'crying', src: 'assets/characters/crying.webp',
    points: { eyeL: [571, 393], eyeR: [805, 393], mouth: [714, 607], top: [714, 45], sideL: [405, 470], sideR: [1012, 470], hand: [333, 643] } },
  { id: 'side-eye', mood: 'side-eye', src: 'assets/characters/side-eye.webp',
    points: { eyeL: [605, 476], eyeR: [814, 476], mouth: [702, 631], top: [714, 45], sideL: [471, 480], sideR: [964, 480], hand: [679, 952] } },
  { id: 'sleepy', mood: 'sleepy', src: 'assets/characters/sleepy.webp',
    points: { eyeL: [614, 505], eyeR: [786, 505], mouth: [702, 638], top: [690, 60], sideL: [476, 500], sideR: [917, 500], hand: [714, 860] } },
  { id: 'in-love', mood: 'in-love', src: 'assets/characters/in-love.webp',
    points: { eyeL: [583, 357], eyeR: [767, 320], mouth: [690, 464], top: [690, 60], sideL: [464, 420], sideR: [905, 420], hand: [643, 631] } },
  { id: 'shocked', mood: 'shocked', src: 'assets/characters/shocked.webp',
    points: { eyeL: [571, 524], eyeR: [802, 524], mouth: [702, 714], top: [702, 190], sideL: [417, 540], sideR: [1000, 540], hand: [452, 690] } },
  { id: 'confident', mood: 'confident', src: 'assets/characters/confident.webp',
    points: { eyeL: [583, 452], eyeR: [807, 452], mouth: [714, 583], top: [714, 60], sideL: [464, 480], sideR: [940, 480], hand: [421, 667] } },
  { id: 'awkward', mood: 'awkward', src: 'assets/characters/awkward.webp',
    points: { eyeL: [614, 362], eyeR: [805, 362], mouth: [698, 500], top: [698, 60], sideL: [452, 390], sideR: [940, 390], hand: [631, 905] } },
  { id: 'broke', mood: 'broke', src: 'assets/characters/broke.webp',
    points: { eyeL: [607, 417], eyeR: [779, 417], mouth: [698, 543], top: [690, 95], sideL: [429, 460], sideR: [976, 460], hand: [690, 833] } },
];

// Every background colour, for the swatch row.
const ALL_BGS = ['#e8742f', '#c0392b', '#8a2a35', '#e56f9c', '#7a4fb0', '#2a3d73',
                 '#7fb6e0', '#3f8f4a', '#7b7a2e', '#d6a93a', '#f2ead8', '#222222'];

// Colours for the marked key word (underline, circle, highlight, arrow).
const MARK_COLORS = ['auto', '#ffd84a', '#ff8fb1', '#8fd3ff', '#9bd67c', '#fffaf0', '#1d1d1f', '#d62d20'];

// Doodles you can replace with your own drawings (in "your doodles").
const DOODLES = [
  ['steam', 'steam puff'], ['anger', 'anger mark'], ['tear', 'tear'], ['sweat', 'sweat drop'],
  ['heart', 'heart'], ['sparkle', 'sparkle'], ['z', 'Z'], ['snowflake', 'snowflake'],
  ['shiver', 'shiver lines'], ['bang', '!'], ['shock', 'shock lines'], ['dots', '…'],
  ['glance', 'glance lines'], ['mugsteam', 'drink steam'], ['coin', 'coin'], ['bill', 'flying money'],
];
