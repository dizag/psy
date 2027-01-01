/* Френски: думите, които водещият разбира, и репликите му. Изразите са с малки букви. */
const ordinals = (nths, number, digit) => [
  ...nths.flatMap(nth => [nth, `le ${nth}`, `la ${nth}`]),
  number, `le ${number}`, `numéro ${number}`, digit, `le ${digit}`, `numéro ${digit}`,
];

export const vocabulary = {
  MEANINGS: {
    yes: ['oui', 'ouais', 'si', 'mais oui', 'bien sûr', 'bien sûr que oui', 'tout à fait', 'exactement', 'absolument', 'certainement', 'évidemment', 'naturellement',
      'en effet', 'c\'est vrai', 'c\'est ça', 'vrai', 'plutôt oui', 'je pense que oui', 'je crois que oui', 'sans doute'],
    no: ['non', 'nan', 'mais non', 'pas du tout', 'pas vraiment', 'pas tellement', 'pas trop', 'pas spécialement', 'absolument pas', 'certainement pas', 'bien sûr que non', 'évidemment non',
      'c\'est faux', 'faux', 'ce n\'est pas vrai', 'pas vrai', 'plutôt non', 'plutôt pas', 'je ne pense pas', 'je ne crois pas', 'je pense que non', 'je crois que non', 'en aucun cas'],
    unsure: ['je ne sais pas', 'je sais pas', 'ne sais pas', 'sais pas', 'aucune idée', 'je ne suis pas sûr', 'je ne suis pas sûre', 'pas sûr', 'pas sûre', 'ça dépend', 'cela dépend', 'dépend',
      'peut être', 'difficile à dire', 'je ne peux pas dire', 'cela me sera difficile', 'ce sera difficile', 'oui et non', 'ni oui ni non', 'entre les deux', 'c\'est variable'],
    agree: ['d\'accord', 'je suis d\'accord', 'tout à fait d\'accord', 'entièrement d\'accord', 'complètement d\'accord'],
    partly: ['en partie', 'en partie d\'accord', 'partiellement', 'partiellement d\'accord', 'plus ou moins', 'plus ou moins d\'accord', 'à moitié', 'un peu', 'dans une certaine mesure', 'à peu près'],
    disagree: ['pas d\'accord', 'je ne suis pas d\'accord', 'pas du tout d\'accord', 'pas vraiment d\'accord', 'en désaccord', 'désaccord'],
    often: ['souvent', 'très souvent', 'toujours', 'tout le temps', 'régulièrement', 'fréquemment', 'constamment', 'd\'habitude'],
    sometimes: ['parfois', 'quelquefois', 'quelques fois', 'des fois', 'de temps en temps', 'ça arrive', 'ça m\'arrive', 'cela m\'arrive', 'rarement', 'une fois', 'pas souvent', 'pas toujours', 'occasionnellement'],
    never: ['jamais', 'non jamais', 'jamais de la vie', 'presque jamais', 'pas une fois', 'pas une seule fois'],
  },
  MISHEARD: { nom: 'non', nos: 'non', hein: 'un', toi: 'trois', de: 'deux', du: 'deux', troie: 'trois', toit: 'trois', cat: 'quatre' },
  ORDINALS: [
    ordinals(['premier', 'première'], 'un', '1'), ordinals(['deuxième', 'second', 'seconde'], 'deux', '2'),
    ordinals(['troisième'], 'trois', '3'), ordinals(['quatrième'], 'quatre', '4'),
    ordinals(['cinquième'], 'cinq', '5'), ordinals(['sixième'], 'six', '6'),
  ],
  LAST: ['dernier', 'dernière', 'le dernier', 'la dernière'],
  LETTERS: ['a', 'b', 'c', 'd', 'e', 'f'],
  NOT_PLACES: ['un peu', 'un petit peu', 'un jour', 'les deux', 'entre les deux', 'une seconde'],
  CERTAIN_PLACE: /^(le|la) .*(ier|ière|ième|nd|nde)$/,
  COMMANDS: {
    repeat: ['répète', 'répéter', 'répétez', 'répétez la question', 'répète la question', 'vous pouvez répéter', 'pouvez vous répéter', 'encore', 'encore une fois', 'pardon', 'comment', 'quoi', 's\'il vous plaît',
      'je n\'ai pas entendu', 'je n\'ai pas compris', 'pas entendu', 'pas compris', 'redites'],
    back: ['retour', 'en arrière', 'arrière', 'revenir', 'revenez', 'revenir en arrière', 'précédent', 'précédente', 'question précédente', 'la question précédente'],
    stop: ['stop', 'arrête', 'arrêter', 'arrêtez', 'on arrête', 'fin', 'terminé', 'terminer', 'ça suffit'],
  },
};

export const lines = {
  places: ['Premièrement', 'Deuxièmement', 'Troisièmement', 'Quatrièmement', 'Cinquièmement', 'Sixièmement'],
  counts: ['', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six'],
  acknowledgements: ['Bien.', 'Je vois.', 'C’est noté.', 'Merci.', 'Bien, continuons.'],
  shortWords: 4,
  quote: '« {name} »',
  or: '{names} ou {last}',
  howScale: 'Répondez par un numéro de un à {count}, par exemple « numéro deux ». Un, c’est le moins, {count}, c’est le plus.',
  howRanking: 'Nommez les figures l’une après l’autre, en commençant par la vôtre.',
  howSeveral: 'Dites-moi les numéros de {count} d’entre elles.',
  howShort: 'Répondez par {options}.',
  howOwn: 'Dites-moi quelle réponse vous correspond le mieux : la première, la deuxième, et ainsi de suite.',
  greeting: 'Bonjour ! Je vous pose les questions, et vous me répondez à voix haute.',
  goingBack: 'D’accord, revenons en arrière.',
  silence: 'Je ne vous ai pas entendu. {how}',
  unclear: 'Je ne vous ai pas compris. {how}',
  waiting: 'Je vous attends. Quand vous serez prêt, appuyez sur « Continuer ».',
  oneMore: 'Encore une.',
  more: 'Encore {count}.',
  closing: 'Merci. Voici ce que montrent vos réponses. {text}',
};
