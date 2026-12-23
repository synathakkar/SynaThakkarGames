// Moods for the reel maker.
//   face      - the expression at the beat, made from character-maker parts
//               (eyes / mouth / face), or the reel's extra faces in assets/faces
//               (eyes: side, squeeze, big, meh · mouth: grit, wail, gasp)
//   wear      - parts the mood swaps in (e.g. a beanie when freezing)
//   doodles   - which doodle set plays when "doodles" is switched on
//   bgs       - background colours that suit the mood
//   captions  - "setup / *punch*": the setup shows first, the punch lands with
//               the expression. *stars* make words big. No "/" = all at once.

const MOODS = {
  furious: {
    label: 'furious', emoji: '😤', doodles: 'steam',
    face: { eyes: 'angry', mouth: 'frown', face: 'blush' },
    bgs: ['#e8452c', '#5c1414', '#f28c28', '#ff8fc3'],
    captions: ['who ate / *my leftovers*', 'the wifi dropped / *mid send*', 'they said / *calm down*',
               'they replied / *"k"*', 'plans cancelled / *again*', 'someone took / *my parking spot*'],
    post: 'deep breaths… or not 😤', tags: ['#angry', '#relatable', '#moodoftheday', '#illustration', '#doodle'],
  },
  freezing: {
    label: 'freezing', emoji: '🥶', doodles: 'snow',
    face: { eyes: 'worried', mouth: 'wavy' }, wear: { hat: 'beanie', shirt: 'turtleneck' },
    bgs: ['#6fb2ec', '#0a8f4f', '#1f2d4f', '#b7a2f7'],
    captions: ['leaving the blanket / *at 2am*', 'the office ac / *is a crime*', 'i said i won\'t need / *a jacket*',
               'my feet / *touching the floor*', 'stepping out / *of the shower*', 'not cold / *(lying)*'],
    post: 'someone pass the blanket 🥶', tags: ['#winter', '#cold', '#relatable', '#illustration', '#moodoftheday'],
  },
  crying: {
    label: 'crying', emoji: '😭', doodles: 'tears',
    face: { eyes: 'squeeze', mouth: 'wail', face: 'tears' },
    bgs: ['#ff8fc3', '#1f2d4f', '#5c1414', '#b7a2f7'],
    captions: ['the dog / *in the movie*', 'someone was nice to me / *today*', 'my weekend / *is over*',
               'i\'m fine / *(i\'m not)*', 'that song / *came on*', 'they found / *their mum*'],
    post: 'it\'s okay to let it out 😭💧', tags: ['#crying', '#feelings', '#relatable', '#illustration', '#softcore'],
  },
  'side-eye': {
    label: 'side-eye', emoji: '😒', doodles: 'sideeye',
    face: { eyes: 'side', mouth: 'flat' }, wear: { item: 'bubbletea' },
    bgs: ['#6fb2ec', '#4b5410', '#ffb52e', '#f28c28'],
    captions: ['no offence but / *…*', 'a quick call / *(1 hour)*', 'you don\'t like / *dessert?*',
               'on time / *(20 mins late)*', 'took credit / *for my idea*', 'chewing / *that loud?*'],
    post: 'i saw that 👀', tags: ['#sideeye', '#relatable', '#moodoftheday', '#illustration', '#doodle'],
  },
  sleepy: {
    label: 'sleepy', emoji: '😴', doodles: 'zzz',
    face: { eyes: 'sleepy', mouth: 'oh' }, wear: { item: 'mug' },
    bgs: ['#b7a2f7', '#1f2d4f', '#e8452c', '#3b2a60'],
    captions: ['3 coffees later / *still no*', '5 more minutes / *(40 minutes)*', 'monday / *again*',
               'this meeting / *could be an email*', 'awake / *technically*', 'me at 3pm / *every day*'],
    post: 'running on coffee and vibes ☕😴', tags: ['#sleepy', '#mondaymood', '#coffee', '#relatable', '#illustration'],
  },
  'in-love': {
    label: 'in love', emoji: '😍', doodles: 'hearts',
    face: { eyes: 'hearts', mouth: 'smile', face: 'blush' },
    bgs: ['#ff8fc3', '#1f2d4f', '#e8452c', '#b7a2f7'],
    captions: ['they remembered / *my order*', 'fresh bread / *exists*', 'a dog / *on my walk*',
               'they texted back / *in 2 minutes*', 'sharing fries / *without asking*', 'the food looks / *like the photo*'],
    post: 'heart eyes only 😍💗', tags: ['#inlove', '#cute', '#relatable', '#illustration', '#softvibes'],
  },
  shocked: {
    label: 'shocked', emoji: '😱', doodles: 'shock',
    face: { eyes: 'shine', mouth: 'gasp' },
    bgs: ['#6fb2ec', '#ffb52e', '#f28c28', '#0a8f4f'],
    captions: ['my screen time / *8 hours*', 'it\'s already / *december*', 'we need / *to talk*',
               'the price / *of one coffee*', 'front camera / *opened*', 'open book / *test*'],
    post: 'NO WAY 😱', tags: ['#shocked', '#omg', '#relatable', '#illustration', '#moodoftheday'],
  },
  confident: {
    label: 'confident', emoji: '😎', doodles: 'sparkle',
    face: { eyes: 'shades', mouth: 'smirk' },
    bgs: ['#b7a2f7', '#f28c28', '#0a8f4f', '#ff8fc3'],
    captions: ['drank water / *once*', 'outfit worked / *first try*', 'email sent / *zero typos*',
               'parked / *in one go*', 'good hair / *day*', 'selfie / *no retakes*'],
    post: 'main character energy ✨😎', tags: ['#confidence', '#selflove', '#relatable', '#illustration', '#vibes'],
  },
  awkward: {
    label: 'awkward', emoji: '😬', doodles: 'sweat',
    face: { eyes: 'shine', mouth: 'grin', face: 'sweat' },
    bgs: ['#f28c28', '#6fb2ec', '#ffb52e', '#4b5410'],
    captions: ['waved back / *at no one*', 'waiter: enjoy / *"you too"*', 'pushed the door / *it said pull*',
               'laughed at a joke / *didn\'t hear it*', 'happy birthday song / *what do i do*', 'walked the same way / *again*'],
    post: 'pretend you didn\'t see that 😬', tags: ['#awkward', '#cringe', '#relatable', '#illustration', '#doodle'],
  },
  broke: {
    label: 'broke', emoji: '💸', doodles: 'coins',
    face: { eyes: 'worried', mouth: 'wavy', face: 'sweat' },
    bgs: ['#0a8f4f', '#4b5410', '#e8452c', '#ffb52e'],
    captions: ['checked my bank / *mistake*', 'just a coffee / *$43*', 'payday is / *12 days away*',
               'treat yourself / *(again)*', 'read the receipt / *scary*', 'cart full / *wallet empty*'],
    post: 'my wallet is in its villain era 💸', tags: ['#broke', '#shopping', '#relatable', '#illustration', '#moneytalks'],
  },
  happy: {
    label: 'happy', emoji: '😄', doodles: 'sparkle',
    face: { eyes: 'happy', mouth: 'laugh', face: 'blush' },
    bgs: ['#ffb52e', '#ff8fc3', '#6fb2ec', '#0a8f4f'],
    captions: ['plans cancelled / *(the good kind)*', 'found money / *in my jacket*', 'friday / *finally*',
               'the sun / *came out*', 'free / *samples*', 'my song / *on shuffle*'],
    post: 'little wins 😄', tags: ['#happy', '#goodvibes', '#relatable', '#illustration', '#smallwins'],
  },
  anxious: {
    label: 'anxious', emoji: '😰', doodles: 'sweat',
    face: { eyes: 'worried', mouth: 'wavy', face: 'sweat' },
    bgs: ['#b7a2f7', '#6fb2ec', '#4b5410', '#1f2d4f'],
    captions: ['they\'re typing / *…*', 'an unknown / *number*', 'replying / *to one email*',
               'did i lock / *the door?*', 'read / *at 9:41*', 'ordering / *on the phone*'],
    post: 'overthinking, as usual 😰', tags: ['#anxious', '#overthinking', '#relatable', '#illustration', '#mentalhealth'],
  },
  unimpressed: {
    label: 'unimpressed', emoji: '😑', doodles: 'dots',
    face: { eyes: 'meh', mouth: 'flat' },
    bgs: ['#4b5410', '#f28c28', '#6fb2ec', '#5c1414'],
    captions: ['a 10 minute / *intro*', 'small talk / *again*', 'the sequel / *was fine*',
               'reply all / *why*', 'another / *update*', '"it\'s not that far" / *(it is)*'],
    post: 'cool. anyway 😑', tags: ['#unimpressed', '#mood', '#relatable', '#illustration', '#doodle'],
  },
  drained: {
    label: 'drained', emoji: '🫠', doodles: 'dots',
    face: { eyes: 'meh', mouth: 'frown' },
    bgs: ['#3b2a60', '#1f2d4f', '#4b5410', '#b7a2f7'],
    captions: ['socialised / *for 2 hours*', 'sunday / *night*', 'one more / *call*',
               'rest day / *(did chores)*', 'inbox / *999+*', 'end of / *the week*'],
    post: 'battery at 1% 🫠', tags: ['#tired', '#drained', '#relatable', '#illustration', '#introvert'],
  },
  proud: {
    label: 'proud', emoji: '😌', doodles: 'sparkle',
    face: { eyes: 'happy', mouth: 'smirk', face: 'blush' },
    bgs: ['#0a8f4f', '#ffb52e', '#f28c28', '#b7a2f7'],
    captions: ['made my bed / *before noon*', 'cooked / *a real meal*', 'said no / *nicely*',
               'finished / *the book*', 'drank / *2 litres*', 'didn\'t check / *my phone*'],
    post: 'proud of me tbh 😌', tags: ['#proud', '#selfcare', '#relatable', '#illustration', '#smallwins'],
  },
  peaceful: {
    label: 'peaceful', emoji: '🍵', doodles: 'none',
    face: { eyes: 'sleepy', mouth: 'smile' },
    bgs: ['#6fb2ec', '#b7a2f7', '#0a8f4f', '#f6e7c9'],
    captions: ['rain / *window seat*', 'phone / *on silent*', 'clean sheets / *day*',
               'tea / *and nothing else*', 'no plans / *this weekend*', 'sunday / *morning*'],
    post: 'this is the vibe 🍵', tags: ['#peaceful', '#slowliving', '#cozy', '#illustration', '#calm'],
  },
};

// Background swatches (flat, rich colours like the reference page).
const ALL_BGS = ['#f28c28', '#e8452c', '#5c1414', '#ff8fc3', '#b7a2f7', '#3b2a60',
                 '#1f2d4f', '#6fb2ec', '#0a8f4f', '#4b5410', '#ffb52e', '#f6e7c9'];

// Doodles you can replace with your own drawings (extras → your doodles).
const DOODLES = [
  ['steam', 'steam puff'], ['anger', 'anger mark'], ['tear', 'tear'], ['sweat', 'sweat drop'],
  ['heart', 'heart'], ['sparkle', 'sparkle'], ['z', 'Z'], ['snowflake', 'snowflake'],
  ['shiver', 'shiver lines'], ['bang', '!'], ['shock', 'shock lines'], ['dots', '…'],
  ['glance', 'glance lines'], ['mugsteam', 'drink steam'], ['coin', 'coin'],
];
