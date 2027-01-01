/* Английски: думите, които водещият разбира, и репликите му. Изразите са с малки букви. */
const ordinals = (nth, number, digit) => [
  nth, `the ${nth}`, `${nth} one`, `the ${nth} one`, number, `number ${number}`, digit, `number ${digit}`,
];

export const vocabulary = {
  MEANINGS: {
    yes: ['yes', 'yeah', 'yep', 'yup', 'yes i do', 'yes i am', 'i do', 'i am', 'i would', 'i will', 'sure', 'of course', 'certainly', 'definitely',
      'absolutely', 'exactly', 'right', 'that\'s right', 'true', 'that\'s true', 'correct', 'indeed', 'naturally', 'i think so', 'rather yes'],
    no: ['no', 'nope', 'nah', 'no i don\'t', 'no i\'m not', 'i don\'t', 'i do not', 'i\'m not', 'i am not', 'i wouldn\'t', 'i won\'t', 'not really', 'not at all',
      'of course not', 'certainly not', 'definitely not', 'absolutely not', 'not true', 'that\'s not true', 'not right', 'false', 'wrong', 'i don\'t think so', 'rather not', 'no way'],
    unsure: ['i don\'t know', 'don\'t know', 'i do not know', 'dunno', 'no idea', 'not sure', 'i\'m not sure', 'i am not sure', 'it depends', 'depends', 'it varies', 'varies',
      'maybe', 'perhaps', 'hard to say', 'i can\'t say', 'i will find it hard', 'it will be hard', 'yes and no', 'in between', 'could be'],
    agree: ['agree', 'i agree', 'agreed', 'totally agree', 'fully agree', 'completely agree'],
    partly: ['partly', 'partly agree', 'i partly agree', 'hardly agree', 'i hardly agree', 'partially', 'partially agree', 'somewhat', 'somewhat agree', 'in part', 'to some extent', 'more or less', 'sort of', 'kind of', 'a little', 'a bit'],
    disagree: ['disagree', 'i disagree', 'don\'t agree', 'i don\'t agree', 'do not agree', 'not agree', 'can\'t agree'],
    often: ['often', 'very often', 'always', 'usually', 'regularly', 'frequently', 'constantly', 'all the time'],
    sometimes: ['sometimes', 'occasionally', 'from time to time', 'now and then', 'it happens', 'rarely', 'seldom', 'once', 'not often', 'not always', 'not usually'],
    never: ['never', 'no never', 'never ever', 'not once', 'almost never', 'hardly ever'],
  },
  MISHEARD: { hardly: 'partly', know: 'no', now: 'no', nose: 'no', yet: 'yes', won: 'one', to: 'two', too: 'two', tree: 'three', free: 'three', for: 'four', food: 'four' },
  ORDINALS: [
    ordinals('first', 'one', '1'), ordinals('second', 'two', '2'), ordinals('third', 'three', '3'),
    ordinals('fourth', 'four', '4'), ordinals('fifth', 'five', '5'), ordinals('sixth', 'six', '6'),
  ],
  LAST: ['last', 'the last', 'last one', 'the last one'],
  LETTERS: ['a', 'b', 'c', 'd', 'e', 'f'],
  NOT_PLACES: ['at first', 'one day', 'a second', 'no one', 'one of', 'both'],
  CERTAIN_PLACE: /^the /,
  COMMANDS: {
    repeat: ['repeat', 'repeat it', 'repeat that', 'repeat the question', 'say again', 'say it again', 'say that again', 'again', 'once more', 'one more time', 'pardon', 'sorry', 'what', 'please',
      'i didn\'t hear', 'i didn\'t hear you', 'i didn\'t catch that', 'i didn\'t understand', 'i don\'t understand'],
    back: ['back', 'go back', 'previous', 'previous question', 'the previous question', 'previous one', 'the previous one'],
    stop: ['stop', 'let\'s stop', 'stop it', 'end', 'finish', 'enough', 'that\'s enough', 'quit'],
  },
};

export const lines = {
  places: ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth'],
  counts: ['', 'one', 'two', 'three', 'four', 'five', 'six'],
  acknowledgements: ['All right.', 'I see.', 'Got it.', 'Thank you.', 'Good, let’s go on.'],
  shortWords: 3,
  quote: '“{name}”',
  or: '{names} or {last}',
  howScale: 'Answer with a number from one to {count}. One is the least, {count} is the most.',
  howRanking: 'Name the shapes one after another, starting with yours.',
  howSeveral: 'Tell me the numbers of {count} of them.',
  howShort: 'Answer with {options}.',
  howOwn: 'Tell me which answer is closest to you: the first, the second and so on.',
  greeting: 'Hello! I will ask the questions, and you answer out loud.',
  goingBack: 'All right, let’s go back.',
  silence: 'I didn’t hear you. {how}',
  unclear: 'I didn’t understand you. {how}',
  waiting: 'I will wait for you. When you are ready, press “Continue”.',
  oneMore: 'One more.',
  more: '{count} more.',
  closing: 'Thank you. Here is what your answers show. {text}',
};
