export type WritingCategory =
  | 'all'
  | 'life'
  | 'cinema'
  | 'philosophy'
  | 'nostalgia'
  | 'things-i-like';

export interface WritingEssay {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  category: Exclude<WritingCategory, 'all'>;
  categoryLabel: string;
  readTime: string;
  year: string;
  body: string[];
  externalUrl?: string;
  sourceLabel?: string;
  linkedCaseStudyId?: 'bollywood-star-economics';
  linkedCaseStudyLabel?: string;
}

export const WRITING_CATEGORIES: Array<{ id: WritingCategory; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'life', label: 'Life' },
  { id: 'cinema', label: 'Cinema' },
  { id: 'nostalgia', label: 'Nostalgia' },
  { id: 'philosophy', label: 'Philosophy' },
  { id: 'things-i-like', label: 'Things I Like' },
];

export const WRITING_ESSAYS: WritingEssay[] = [
  {
    id: 'hindi-cinema-patience',
    number: '01',
    title: 'What Old Bollywood Taught Me About Silence',
    subtitle: 'Between two dialogue heavyweights, there was always a pause where the song did the talking.',
    category: 'cinema',
    categoryLabel: 'Bollywood & Indian Cinema',
    readTime: '4 min',
    year: '2026',
    body: [
      'Before every scene was cut to survive a three-second thumb scroll, Hindi cinema trusted stillness. You could sit inside a train compartment in Dilwale Dulhania Le Jayenge or a rain-soaked veranda in Pyaasa and simply wait with the character while nothing technically happened.',
      'A harmonium note would linger, a glance would miss its mark, and the interval arrived right when your chest felt full. That pacing changes how you read people off screen too — you start noticing the moment right before someone says what they actually mean.',
      'What I love most about Indian cinema across eras — from Guru Dutt and Hrishikesh Mukherjee to Anurag Kashyap, Dibakar Banerjee, and Mani Ratnam — is that it never apologized for feeling too much. Melodrama, restraint, comedy, grief, and a brass band can all share the same three hours because life rarely stays inside one genre either.',
      'Whenever I rewatch films from the nineties or early two-thousands on a quiet Sunday, it feels less like nostalgia and more like calibrating my attention span back to human speed.',
    ],
  },
  {
    id: 'bollywood-big-budget-economics',
    number: '02',
    title: 'Why Bollywood Keeps Making Bad Big-Budget Movies (Even When Stars Know Better)',
    subtitle: 'On star economics, pre-sale deals, box office flops, and why Hindi franchise cinema keeps repeating itself (2024–2026).',
    category: 'cinema',
    categoryLabel: 'Bollywood & Indian Cinema',
    readTime: '6 min',
    year: '2026',
    body: [
      'Put almost any Bollywood star or director in front of a podcast mic and they sound like a film-school professor. They bring up Kurosawa. They rave about Malayalam thrillers and tell you how much a good script matters. Then Friday arrives, and the local multiplex is playing another loud comedy or overstuffed action movie that barely makes sense.',
      'It looks like pure hypocrisy, though it mostly comes down to how the money moves. Big Hindi films rarely start with a script. They start with a star package and a pre-sale deal. When a movie flops, the people who actually take the financial hit are often not the ones who greenlit it in the first place.',
      'Streaming platforms flipped that old arithmetic almost overnight. When every viewer carries a catalogue of global cinema in their pocket, star power alone stops guaranteeing a packed balcony. Writing, pacing, sound design, and honest specificity suddenly have to carry their own weight.',
      'Open the full visual case study below for the box-office ledger across 2024–2026, budget comparisons, and the structural loop that keeps repeating.',
    ],
    linkedCaseStudyId: 'bollywood-star-economics',
    linkedCaseStudyLabel: 'Read full case study',
  },
  {
    id: 'on-loneliness',
    number: '03',
    title: 'I Am Not Alone',
    subtitle: 'On loneliness disappearing the moment you try to name it, and why it feels like too much salt in every meal.',
    category: 'life',
    categoryLabel: 'Life',
    readTime: '4 min',
    year: '2026',
    body: [
      'I had been thinking about loneliness for a long time... I wanted to write about it, and I wrote the first sentence: "I am not alone."',
      'This is what fear feels like; immediately, my body prompted me to write the first sentence: “I am not alone.”',
      'You can understand how much this word means to me. Why am I not willing to accept that I am truly alone… I live alone, I wander alone, I experience my loneliness alone.',
      'Then I wondered, am I experiencing it right now, while writing about it? No, it’s not here right now; I don’t know how, but it’s absent, like a ghost. I’ve noticed that whenever I sit down to talk about loneliness or try to write about it, it disappears. But just now, until right before I started writing, it was here. Crawling all over my body. Maybe that’s why it’s so hard to talk about loneliness, because we can never quite pinpoint the exact moment when we’re experiencing it.',
      "The presence of loneliness is in everyone's life. It's like the amount of salt in food. It gives life a certain flavor. I'm willing to talk about it because lately, I've been feeling like there's too much salt in my food. I had an appetite for life, but because of loneliness, I couldn't eat enough to feel full. Loneliness was pervasive in all my food.",
      "Whether a person is alone or surrounded by people in a crowd doesn't matter when it comes to loneliness. We can feel very lonely even in a crowd, and sometimes, when we're alone, we feel completely content. The mechanism of loneliness is different. There's no science to predict when and where it will strike. People who suffer from loneliness often appear depressed. Is there a difference between depression and loneliness? We all have thousands of answers to that... Let's leave it for now... There are many dark alleys in the answer to that question. It's not a simple answer. We start going to the doctor for depression. There, we want to talk about our loneliness, but as soon as we start talking about loneliness, it disappears, so we start discussing depression. The doctor prescribes some medication to make us feel better. We now want to fix our relationship with loneliness with the help of medication. The medicine becomes like a third friend who has come to mediate in a fight between two friends. But we get used to that friend who came to mediate. Now, going to the doctor and taking medication feels like smoking a cigarette: as long as you keep smoking, you feel fine, but if you stop for a while, the thought of lighting the next cigarette starts causing a commotion in your mind.",
      "One day, I was sitting alone, and I tried to embrace my loneliness, treating it like my best friend and talking to it. But as soon as I embraced it, I found myself caught in its grip, and no medicine or doctor's advice could help me anymore. Perhaps this is why I started writing about it.",
    ],
  },
  {
    id: 'quiet-pleasures',
    number: '04',
    title: 'A Running List of Things That Never Let Me Down',
    subtitle: 'Small, unglamorous anchors worth keeping close.',
    category: 'things-i-like',
    categoryLabel: 'Things I Like',
    readTime: '2 min',
    year: '2026',
    body: [
      'Window seats on early trains before the tea vendor walks through. Playing a guitar badly at midnight with no one grading the tempo. A clean terminal output after three stubborn hours of debugging. Cold mountain air hitting a warm jacket.',
      'Old Bollywood soundtracks written when lyricists could turn a simple train whistle into poetry. Watching Lionel Messi receive a ball with three defenders closing in and still find the calmest possible pass on the pitch. Dog-eared paperbacks that smell faintly of dust and rain.',
      'Long lunches where nobody checks the bill for an hour. Taking a bad candid photo with friends because the polished ones never quite feel like you were actually there.',
    ],
  },
  {
    id: 'out-of-time',
    number: '05',
    title: 'Out Of Time!',
    subtitle: 'A short reflection on mortality and beginning again, published on Medium.',
    category: 'philosophy',
    categoryLabel: 'Philosophy',
    readTime: 'Medium',
    year: '2021',
    body: [],
    externalUrl: 'https://mivishvajeet.medium.com/out-of-time-a0d08497cd93',
    sourceLabel: 'Medium',
  },
  {
    id: 'debate-on-caste',
    number: '06',
    title: 'Debate on Caste',
    subtitle: 'Notes on the historical debate between B. R. Ambedkar and Mahatma Gandhi, published on Medium.',
    category: 'philosophy',
    categoryLabel: 'Philosophy',
    readTime: 'Medium',
    year: '2019',
    body: [],
    externalUrl: 'https://mivishvajeet.medium.com/debate-on-caste-51d0c0ccf14b',
    sourceLabel: 'Medium',
  },
  {
    id: 'blockchain-archive',
    number: '07',
    title: 'Blockchain',
    subtitle: 'An early blog post from the original archive.',
    category: 'things-i-like',
    categoryLabel: 'Archive',
    readTime: 'Archive',
    year: '2018',
    body: [],
    externalUrl: 'https://mivishvajeet.github.io/vishva/blog01.html',
    sourceLabel: 'Archive',
  },
];
