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

export const FEATURED_REFLECTION = {
  label: 'On time & growth',
  paragraphs: [
    "Stuff in your past is like a carving on the bark of a sapling. Over time, the scar — the carving — won't go away. Because of the way trees grow, the scar won't move much either. It will stay right where it began, and it might even get darker. But it won't get bigger.",
    "You, however, can. You can keep growing, doing more things, growing more branches, becoming more things. The wound won't get smaller, but you can make it a smaller part of who you are.",
  ],
};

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
    id: 'small-town-afternoons',
    number: '03',
    title: 'The Sound of a Summer Afternoon in Nanded',
    subtitle: 'Ceiling fans on three, warm mosaic floors, and nowhere urgent to be until five.',
    category: 'nostalgia',
    categoryLabel: 'Nostalgia',
    readTime: '3 min',
    year: '2026',
    body: [
      'Most of my favorite memories do not have photographs attached to them. They have temperatures and sounds: the low wobble of a ceiling fan during a May afternoon, the metallic scrape of a steel glass on a tiled floor, and cricket commentary drifting through a neighbor’s open window.',
      'Growing up somewhere quieter teaches you to entertain yourself without an algorithm. You reread the same comic twice, trace shapes in the plaster, wait for the sun to slip past the water tank, and suddenly it is evening and everybody is outside on the street.',
      'Whenever life starts feeling artificially loud — too many notifications, too many opinions per minute — my brain quietly goes back to that cool concrete hallway at three in the afternoon.',
    ],
  },
  {
    id: 'ordinary-days-philosophy',
    number: '04',
    title: 'Most of a Life Is Built on Ordinary Tuesdays',
    subtitle: 'We spend years preparing for milestones that last ten minutes, and forget the texture of the days in between.',
    category: 'philosophy',
    categoryLabel: 'Philosophy',
    readTime: '3 min',
    year: '2026',
    body: [
      'It is easy to treat daily life like a waiting room — waiting for the semester to end, the project to ship, the next trip to start, the better version of yourself to arrive. Then one evening you look back and realize those ordinary Tuesdays were the actual archive.',
      'Stoicism appeals to me not because it asks you to stop feeling, but because it draws a steady line between what belongs to you and what does not. You can show up cleanly, keep your promises small and real, read carefully, and still let the day surprise you.',
      'Nothing dramatic has to happen for a day to count. A good walk, one honest conversation, an hour of deep work, and dinner eaten without looking at a screen is already a solid life if you string enough of them together.',
    ],
  },
  {
    id: 'quiet-pleasures',
    number: '05',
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
    id: 'staying-curious',
    number: '06',
    title: 'Leaving Room to Change My Mind',
    subtitle: 'Why certainty feels comfortable and rarely ages well.',
    category: 'life',
    categoryLabel: 'Life',
    readTime: '3 min',
    year: '2026',
    body: [
      'Every couple of years I stumble across an old opinion I defended too loudly and cringe a little. I used to think that meant I had been foolish; lately I take it as proof that I am still paying attention.',
      'Books, films, travel, and honest people keep chipping away at neat conclusions. You go into a city expecting one story and come home with three contradictions. You meet someone whose quiet kindness outweighs every smart theory you had written in your notebook.',
      'I want to write and build from that softer posture — clear about what I care about today, curious enough to let next year teach me something sharper.',
    ],
  },
];
