export type WritingCategory =
  | 'all'
  | 'life'
  | 'cinema'
  | 'philosophy'
  | 'nostalgia'
  | 'things-i-like';

export interface WritingReferenceItem {
  index: number;
  text: string;
  linkLabel?: string;
  url?: string;
}

export interface WritingReferenceGroup {
  heading: string;
  items: WritingReferenceItem[];
}

export type WritingBlock =
  | { type: 'p'; text: string }
  | { type: 'h2'; text: string }
  | { type: 'verse'; lines: string[]; citation?: string; lang?: string }
  | { type: 'pullquote'; text: string }
  | { type: 'divider' }
  | { type: 'references'; title: string; groups: WritingReferenceGroup[] };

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
  blocks?: WritingBlock[];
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
    id: 'when-marathi-wisdom-meets-hip-hop',
    number: '01',
    title: 'When Marathi Wisdom Meets Hip-Hop',
    subtitle:
      "What Samarth Ramdas's 17th-century Manache Shlok and Kendrick Lamar share when both turn straight toward the restless human mind.",
    category: 'philosophy',
    categoryLabel: 'Philosophy & Music',
    readTime: '6 min',
    year: '2026',
    body: [],
    blocks: [
      {
        type: 'p',
        text: 'There are certain things that remain relevant regardless of when or where they were written. The language changes, the music changes, the world changes, but some human struggles seem to stay the same.',
      },
      {
        type: 'p',
        text: "A 17th-century Marathi saint writing verses about the mind and a contemporary rapper from Compton might seem like an unlikely comparison. Yet, when you spend time reading Samarth Ramdas's *Manache Shlok* and listening closely to Kendrick Lamar, you begin to notice some interesting connections.",
      },
      {
        type: 'p',
        text: 'Of course, they come from very different worlds. Ramdas wrote from a tradition of devotion, spiritual discipline and self-realisation. Kendrick writes hip-hop shaped by his experiences, surroundings, faith, identity and the contradictions of modern life.',
      },
      {
        type: 'p',
        text: 'But both spend a considerable amount of time exploring something we often overlook: ourselves.',
      },
      { type: 'h2', text: 'The mind is where the real struggle begins' },
      {
        type: 'p',
        text: "One of the most striking things about *Manache Shlok* is how Ramdas addresses the mind directly. He doesn't just offer religious instructions. He questions the mind, corrects it and reminds it of its weaknesses.",
      },
      { type: 'p', text: 'Consider this verse:' },
      {
        type: 'verse',
        lang: 'mr',
        lines: [
          'मना श्रेष्ठ धारिष्ट जीवि धरावे ।',
          'मना बोलणे नीच सोशीत जावे ।',
          'स्वये सर्वदा नम्र वाचे वदावे ।',
          'मना सर्व लोकांसि रे नीववावे ॥',
        ],
        citation: 'Manache Shlok, 7',
      },
      {
        type: 'p',
        text: 'Ramdas asks the mind to remain courageous, tolerate unpleasant words, speak with humility and treat others with consideration.',
      },
      {
        type: 'p',
        text: "There is something practical about this advice. Life will bring criticism, disagreements and people who don't necessarily understand you. The challenge is not to react to everything.",
      },
      {
        type: 'p',
        text: "This brings me to Kendrick Lamar's *Bitch, Don't Kill My Vibe*.",
      },
      {
        type: 'p',
        text: "The song, from *good kid, m.A.A.d city*, is often remembered for its catchy refrain. But underneath that, there is an idea about protecting one's creative freedom and individuality. Kendrick doesn't want outside expectations and interference to take away the feeling that makes his work his own.",
      },
      { type: 'p', text: 'It is a different expression of a similar concern.' },
      {
        type: 'p',
        text: "Ramdas talks about maintaining inner composure despite the world around you. Kendrick puts that feeling into the language of hip-hop: don't interfere with my energy, my expression or what I am trying to create.",
      },
      {
        type: 'p',
        text: 'One approaches it through discipline, the other through personal boundaries.',
      },
      { type: 'h2', text: 'Ego, pride and the uncomfortable business of looking at yourself' },
      {
        type: 'p',
        text: 'If there is one subject Kendrick returns to repeatedly, it is the conflict within himself.',
      },
      {
        type: 'p',
        text: "In *u*, from *To Pimp a Butterfly*, he turns the criticism inward. Rather than simply pointing fingers at society, he confronts his own guilt, failures and contradictions. It is an uncomfortable listen because he doesn't attempt to make himself look particularly admirable.",
      },
      {
        type: 'p',
        text: 'Ramdas explores a related concern through the idea of *ahankar* — ego and self-importance.',
      },
      {
        type: 'p',
        text: 'In *Manache Shlok*, he repeatedly warns against arrogance, jealousy, greed and the desire to place oneself above others.',
      },
      {
        type: 'verse',
        lang: 'mr',
        lines: [
          'नको रे मना क्रोध हा खेदकारी ।',
          'नको रे मना काम नाना विकारी ।',
          'नको रे मना लोभ हा अंगिकारू ।',
          'नको रे मना मत्सरु दंभ भारू ॥',
        ],
        citation: 'Manache Shlok, 6',
      },
      {
        type: 'p',
        text: "The instruction is simple: don't allow anger, destructive desires, greed, jealousy or arrogance to become your nature.",
      },
      {
        type: 'p',
        text: 'What makes this interesting is that both challenge the comfortable image we create of ourselves.',
      },
      {
        type: 'p',
        text: "We are generally very good at identifying other people's mistakes. We are less enthusiastic about examining our own.",
      },
      {
        type: 'p',
        text: 'Kendrick makes that contradiction audible. Ramdas makes it something the mind must constantly guard against.',
      },
      {
        type: 'p',
        text: 'Neither suggests that becoming a better person is effortless. In fact, the struggle itself is central to their work.',
      },
      { type: 'h2', text: 'Fear, desire and the things that control us' },
      {
        type: 'p',
        text: "Kendrick's *FEAR.* is another interesting example.",
      },
      {
        type: 'p',
        text: 'Across different stages of life, the song explores how fear changes its form. Childhood fears, the fear of violence, insecurity, failure and the anxiety of losing what one has built all find their way into the song.',
      },
      {
        type: 'p',
        text: 'It is not simply about being afraid. It is about understanding how fear influences the decisions we make.',
      },
      {
        type: 'p',
        text: 'Ramdas approaches the subject from another direction. Much of *Manache Shlok* deals with controlling *vasana* (desire), *lobh* (greed) and attachment.',
      },
      {
        type: 'p',
        text: 'He believes that an undisciplined mind can become a source of suffering.',
      },
      {
        type: 'p',
        text: 'Kendrick, meanwhile, often examines the circumstances that create those desires and fears in the first place.',
      },
      {
        type: 'p',
        text: 'Take *Money Trees*. The attraction of money and material success is presented alongside the realities of poverty, violence and the desire for a different life.',
      },
      {
        type: 'p',
        text: "Ramdas's teachings encourage detachment from worldly temptations. Kendrick's storytelling asks us to understand why those temptations are so powerful.",
      },
      {
        type: 'p',
        text: 'Their approaches differ, but both invite us to question whether the things we chase are actually making our lives better.',
      },
      { type: 'h2', text: 'The weight of being human' },
      {
        type: 'p',
        text: 'Perhaps the strongest connection appears when Kendrick moves beyond fame, money and social commentary and starts talking about family, trauma and personal healing.',
      },
      {
        type: 'p',
        text: 'His album *Mr. Morale & the Big Steppers*, particularly *Mother I Sober*, explores painful family experiences, inherited patterns and the difficulty of confronting things that have remained unspoken.',
      },
      {
        type: 'p',
        text: 'It is not the voice of someone who has found all the answers. It is the voice of someone trying to understand himself.',
      },
      {
        type: 'p',
        text: 'There is a beautiful verse in *Manache Shlok* that fits into this larger conversation:',
      },
      {
        type: 'verse',
        lang: 'mr',
        lines: [
          'जनीं सर्वसुखी असा कोण आहे ।',
          'विचारे मना तुंचि शोधुनि पाहे ॥',
        ],
        citation: 'Manache Shlok, 11',
      },
      {
        type: 'p',
        text: 'Who in this world is completely happy? Think about it and find the answer for yourself.',
      },
      {
        type: 'p',
        text: "I like the simplicity of this thought. We spend so much time looking at other people's lives that we forget everyone carries something of their own.",
      },
      {
        type: 'p',
        text: 'Kendrick explores this through personal experiences and storytelling. Ramdas presents it as an instruction to the mind: think, question and understand rather than blindly accepting appearances.',
      },
      { type: 'h2', text: 'Spiritual discipline and the modern search for identity' },
      {
        type: 'p',
        text: 'There is, however, an important difference between the two.',
      },
      {
        type: 'p',
        text: 'For Samarth Ramdas, controlling the mind is part of a larger spiritual journey rooted in devotion to Rama, dharma and liberation.',
      },
      {
        type: 'p',
        text: "Kendrick's work is more complicated and personal. His relationship with faith, Christianity, guilt, fame and identity changes across his albums. He doesn't offer a single, fixed philosophy that explains everything.",
      },
      {
        type: 'p',
        text: 'Ramdas often tells the mind what direction it should take. Kendrick frequently lets us hear the argument before arriving at an answer.',
      },
      {
        type: 'p',
        text: 'That difference is worth appreciating rather than trying to erase.',
      },
      {
        type: 'p',
        text: 'One writes verses intended to guide the mind towards spiritual discipline. The other uses hip-hop to document the contradictions of living, growing, failing and trying again.',
      },
      {
        type: 'p',
        text: 'Yet, both recognise that the external world is only part of the story. What happens inside us matters just as much.',
      },
      { type: 'h2', text: 'Perhaps the connection is simpler than we think' },
      {
        type: 'p',
        text: "I don't think Kendrick Lamar is a modern Samarth Ramdas, nor do I think their philosophies can be treated as interchangeable.",
      },
      {
        type: 'p',
        text: 'But I find it fascinating that centuries apart, both return to questions about ego, fear, desire, anger, responsibility and the restless human mind.',
      },
      {
        type: 'p',
        text: 'Ramdas asks us to discipline the mind before it leads us astray. Kendrick makes us listen to what that struggle can sound like in contemporary life.',
      },
      {
        type: 'p',
        text: 'And perhaps that is why a verse written in Marathi centuries ago can still sit comfortably alongside a hip-hop record released in our lifetime.',
      },
      {
        type: 'p',
        text: "The world has changed considerably. The human mind, apparently, hasn't changed quite as much.",
      },
      {
        type: 'pullquote',
        text: "Maybe the real lesson is not to escape the world, but to understand yourself well enough that the world doesn't decide who you become.",
      },
      { type: 'divider' },
      {
        type: 'references',
        title: 'References and Further Reading',
        groups: [
          {
            heading: 'Samarth Ramdas',
            items: [
              {
                index: 1,
                text: '*Manache Shlok* — Original Marathi verses, particularly Shlok 6, 7 and 11.',
              },
              {
                index: 2,
                text: '*Dasbodh* — Samarth Ramdas, for broader teachings on practical wisdom, conduct, self-discipline and spiritual life.',
              },
              {
                index: 3,
                text: '',
                linkLabel: 'Saarth Manache Shlok – Marathi text and commentary',
                url: 'https://www.marathi.sanskritdocuments.org/ebooks/Saarth_Manache_Shlok.pdf',
              },
            ],
          },
          {
            heading: 'Kendrick Lamar',
            items: [
              {
                index: 4,
                text: '*good kid, m.A.A.d city* (2012) — Particularly "Bitch, Don\'t Kill My Vibe" and "Money Trees".',
              },
              {
                index: 5,
                text: '*To Pimp a Butterfly* (2015) — Particularly "u", "How Much a Dollar Cost" and "Mortal Man".',
              },
              {
                index: 6,
                text: '*DAMN.* (2017) — Particularly "FEAR.", "PRIDE." and "DUCKWORTH."',
              },
              {
                index: 7,
                text: '*Mr. Morale & the Big Steppers* (2022) — Particularly "Mother I Sober", "Savior" and "Count Me Out".',
              },
              {
                index: 8,
                text: '',
                linkLabel: 'Kendrick Lamar – Rolling Stone interview',
                url: 'https://www.rollingstone.com/music/music-features/kendrick-lamar-to-pimp-a-butterfly-interview-75910/',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'hindi-cinema-patience',
    number: '02',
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
    number: '03',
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
    number: '04',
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
    id: 'out-of-time',
    number: '06',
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
    number: '07',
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
    number: '08',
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
