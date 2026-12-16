export interface BoxOfficeRow {
  film: string;
  type: string;
  budget: string;
  gross: string;
  result: string;
  verdictTone: 'flop' | 'mixed' | 'hit';
}

export interface CaseStudyReference {
  id: number;
  citation: string;
  url: string;
  sourceDomain: string;
}

export interface CaseStudySection {
  number: string;
  id: string;
  heading: string;
  lead?: string;
  hasBoxOfficeTable?: boolean;
  hasKeyStats?: boolean;
  paragraphs: string[];
}

export interface CinemaCaseStudy {
  slug: string;
  kicker: string;
  title: string;
  subtitle: string;
  timeframe: string;
  readTime: string;
  author: string;
  location: string;
  introParagraphs: string[];
  boxOfficeRows: BoxOfficeRow[];
  keyStats: {
    value: string;
    label: string;
    source: string;
  }[];
  sections: CaseStudySection[];
  references: CaseStudyReference[];
}

export const BOLLYWOOD_CASE_STUDY: CinemaCaseStudy = {
  slug: 'bollywood-big-budget-economics',
  kicker: 'Case Study · Cinema',
  title: 'Why Bollywood Keeps Making Bad Big-Budget Movies (Even When Stars Know Better)',
  subtitle: 'A Case Study on Star Economics, Box Office Flops, and Franchise Cinema (2024–2026)',
  timeframe: '2024–2026',
  readTime: '6 min read',
  author: 'Vishvajeet Dhawale',
  location: 'Nanded, India',
  introParagraphs: [
    'Put almost any Bollywood star or director in front of a podcast mic and they sound like a film-school professor. They bring up Kurosawa. They rave about Malayalam thrillers and tell you how much a good script matters. Then Friday arrives, and the local multiplex is playing another loud comedy or overstuffed action movie that barely makes sense.',
    'It looks like pure hypocrisy, though it mostly comes down to how the money moves. Big Hindi films rarely start with a script. They start with a star package and a pre-sale deal. When a movie flops, the people who actually take the financial hit are often not the ones who greenlit it in the first place.',
  ],
  boxOfficeRows: [
    {
      film: 'Bade Miyan Chote Miyan (2024)',
      type: 'Star action-comedy',
      budget: '₹350 crore',
      gross: '₹102.16 crore',
      result: 'Major Flop',
      verdictTone: 'flop',
    },
    {
      film: 'Maidaan (2024)',
      type: 'Star sports drama',
      budget: 'Over ₹200 crore',
      gross: '₹51 crore (India gross)',
      result: 'Major Flop',
      verdictTone: 'flop',
    },
    {
      film: 'Khel Khel Mein (2024)',
      type: 'Star comedy-drama',
      budget: '₹100–115 crore',
      gross: '₹56–63 crore',
      result: 'Disaster',
      verdictTone: 'flop',
    },
    {
      film: 'War 2 (2025)',
      type: 'Franchise action',
      budget: '₹300–415 crore',
      gross: '₹303–364 crore',
      result: 'Flop / Underperformer',
      verdictTone: 'flop',
    },
    {
      film: 'Housefull 5 (2025)',
      type: 'Franchise comedy',
      budget: '₹220–240 crore',
      gross: '₹243–304 crore',
      result: 'Average / Losing',
      verdictTone: 'mixed',
    },
    {
      film: 'Welcome to the Jungle (2026)',
      type: 'Franchise comedy',
      budget: '₹125 crore',
      gross: '₹187–196 crore',
      result: 'Modest "Plus"',
      verdictTone: 'mixed',
    },
    {
      film: 'Madgaon Express (2024)',
      type: 'Low-star comedy',
      budget: '₹28 crore',
      gross: '₹48–57 crore',
      result: 'Average (Word-of-mouth)',
      verdictTone: 'mixed',
    },
    {
      film: 'Stree 2 (2024)',
      type: 'Horror-comedy sequel',
      budget: '—',
      gross: '₹874.58 crore',
      result: 'Blockbuster',
      verdictTone: 'hit',
    },
    {
      film: 'Dhurandhar (2025)',
      type: 'Original action-drama',
      budget: '—',
      gross: '₹1,350.83 crore',
      result: 'All-Time Blockbuster',
      verdictTone: 'hit',
    },
  ],
  keyStats: [
    {
      value: '50% → 33%',
      label: 'Franchise share of Hindi box office (2024 to 2025)',
      source: 'Ormax Media',
    },
    {
      value: '−6% / ₹161',
      label: 'Theatre footfalls fell while avg. ticket jumped 20%',
      source: 'Ormax Box Office 2025',
    },
    {
      value: '27% → 56%',
      label: 'Regional language share of OTT viewing (2020 to 2025)',
      source: 'FICCI–EY 2026',
    },
  ],
  sections: [
    {
      number: '01',
      id: 'box-office-numbers',
      heading: 'What the Box Office Numbers Actually Say',
      lead: 'Between 2024 and 2026, a string of high-profile Hindi releases proved that big names and massive budgets no longer protect a weak film.',
      hasBoxOfficeTable: true,
      paragraphs: [
        'Look at Eid 2024. Bade Miyan Chote Miyan had Akshay Kumar, Tiger Shroff, a holiday release, and ₹350 crore behind it. It earned ₹102.16 crore worldwide. Ajay Devgn\'s Maidaan sank the same weekend. Theatre owners were furious. Bihar exhibitor Vishek Chauhan told PTI that almost 90 per cent of business was down, calling the year a "complete washout." Another exhibitor, Chandiramani, said: "We often say content is king but my observation is that the content is not good in Bollywood. Star power is (also) not working." Exhibitor Rathi put it even more simply: stars, huge budgets, and festival dates could not stop movies from tanking.',
        'Franchises are struggling too. War 2 (2025) was part of a huge spy series and brought together Hrithik Roshan and NTR Jr., with reports saying NTR Jr. got ₹70 crore and Hrithik got ₹50 crore plus profits. The budget hit ₹300–415 crore, and the film still underperformed. Ormax Media tracked this slide across the whole industry. Franchise films dropped from 50% of the Hindi box office in 2024 to 33% in 2025, even though more than 20 franchise titles came out. Ormax\'s takeaway was blunt: "Audiences are no longer defaulting to familiarity alone. Instead, their choices are becoming more selective, and driven by the inherent appeal of the film rather than just its IP."',
        'Budget discipline matters just as much as reviews. Khel Khel Mein (2024) actually got good reviews, yet a ₹100–115 crore budget killed its chances against Stree 2. Madgaon Express (2024) had no A-list stars at all. It cost ₹28 crore, opened to a tiny ₹1.51 crore, and still pulled in ₹48–57 crore worldwide because people liked it and told their friends. Compare that to Housefull 5 and Welcome to the Jungle, which only looked passable on paper. Housefull 5 leaned on pre-sales to cover up terrible reviews, while Welcome to the Jungle made ₹93.15 crore in week one and then crashed almost 66% in week two.',
      ],
    },
    {
      number: '02',
      id: 'why-producers-repeat-bets',
      heading: 'Why Producers Keep Making the Same Bets',
      paragraphs: [
        'Most of a big film\'s budget is recovered before a single viewer buys a ticket. Producers sell OTT, satellite TV, and music rights early. On Housefull 5, Pinkvilla estimated that ₹135 crore out of its ₹240 crore total cost came from non-theatrical deals before release day. Streaming and TV buyers want recognizable faces and old brand names. They do not care much about plot holes. So The Hindu can call Housefull 5 "entertainment for imbeciles" and The Indian Express can say Welcome to the Jungle has a story "thinner than a wafer," and the producer still walks away mostly protected.',
        'Star salaries make things worse. An AFP report from December 2025 noted that top Bollywood actors charge up to $22 million (over ₹180 crore) a movie, plus five-star hotels, business-class flights, and 10 to 15 personal staff. Distributor Raj Bansal remembered when actors used to share one vanity van; now every star insists on their own. Producer Mukesh Bhatt said post-pandemic streaming money spoiled the system: "When those deals dried up, producers faced a painful course correction as income plunged but actors\' demands stayed elevated." When a film fails, Bhatt added, the producer takes the hit alone. Aamir Khan asked his fellow actors, "You earn in crores ... Where\'s your self-respect?" Viveck Vaswani, a longtime actor and producer, was just as direct: "If you think your star is stronger than your script, you are wrong." Paying one actor half the budget leaves producers terrified of taking risks. So they stick to loud, familiar templates to grab a big Friday opening before bad reviews catch up.',
        'In comedy, that shortcut breaks everything. Action films can hide a weak plot behind stunts and VFX. Jokes cannot be fixed in editing. Yet writers have almost no say. In August 2024, Varun Grover talked about a famous director who offered his friend ₹50,000 for both dialogue and screenplay, even though the Screenwriters Association minimum sits at ₹12–20 lakh. Grover also pointed out that writers are often left off film posters completely: "They find room for accountants, and that\'s fine, but they should also mention the people without whom the film wouldn\'t exist." Cut the writer\'s pay and respect, and the script falls apart.',
        'There is also an old industry habit of talking down to "the masses." Many filmmakers who love world cinema still believe regular audiences want mindless slapstick. Sometimes actors admit they fell for this too. Talking about his 2014 flop Humshakals, Saif Ali Khan said: "In fact, while watching it, I asked myself what I was doing in it. I knew I had let my fans down and underestimated their intelligence." Anurag Kashyap left Mumbai in 2025 because he was sick of studio meetings that start with "How do we sell it?" while chasing ₹500–800 crore targets. Hansal Mehta summed up the same frustration in March 2025: "The problem isn\'t that audiences are losing interest, but that investment is being funneled into the safe, the recycled, the formulaic. ... stars don\'t necessarily bring audiences; conviction does."',
      ],
    },
    {
      number: '03',
      id: 'formula-is-cracking',
      heading: 'Signs That the Formula Is Cracking',
      hasKeyStats: true,
      paragraphs: [
        'Ormax Media\'s 2025 report looks great at first glance—Hindi cinema hit a record ₹5,504 crore. Dig one line deeper and the warning sign appears. Theatre footfalls across India fell 6% while average ticket prices jumped 20% to ₹161. Fewer people are buying tickets, and at ₹161 a seat, they are skipping lazy movies.',
        'Original stories are still making huge money. Dhurandhar (2025) had no franchise behind it and grossed ₹950 crore in India (₹1,350.83 crore worldwide), becoming the biggest Hindi hit ever. In January 2026, Karan Johar pointed to Dhurandhar and Border 2 and wrote that Bollywood wins "when the films strike emotional chords with a paying audience." Stree 2 (2024) proved sequels can still work too, as long as the writing feels alive. Outside Hindi cinema, regional films are raising expectations fast. The FICCI–EY Report (2026) shows regional languages grew from 27% of OTT viewing in 2020 to 56% in 2025, and Malayalam cinema crossed ₹1,100 crore in 2025 for a second straight year by putting scripts ahead of star ego.',
        'Some actors are starting to read the room. After Shehzada (2023) bombed, Kartik Aaryan gave back his fee, saying stars should take a cut when a film loses money. Akshay Kumar also moved to profit-sharing on Housefull 5 and Welcome to the Jungle.',
        'Bollywood does not churn out bad big-budget movies out of ignorance. It does it because pre-sales reward famous names, huge star fees kill creative risk, and writers have no real power. That math kept the machine running for years. With Bade Miyan Chote Miyan, Maidaan, Khel Khel Mein, and War 2 all crashing, the old safety net is finally tearing.',
      ],
    },
  ],
  references: [
    {
      id: 1,
      citation: 'AFP / Free Malaysia Today (22 Dec 2025). "Bollywood counts costs as star fees squeeze profits."',
      url: 'https://www.freemalaysiatoday.com/category/leisure/2025/12/22/indias-bollywood-counts-costs-as-star-fees-squeeze-profits',
      sourceDomain: 'freemalaysiatoday.com',
    },
    {
      id: 2,
      citation: 'ANI (11 Mar 2025). "Hansal Mehta calls for a \'reset\' in Bollywood, urges investment in talent over stars."',
      url: 'https://www.aninews.in/news/entertainment/bollywood/hansal-mehta-calls-for-a-reset-in-bollywood-urges-investment-in-talent-over-stars20250311150926/',
      sourceDomain: 'aninews.in',
    },
    {
      id: 3,
      citation: 'Box Office India (2024–2025). Khel Khel Mein, Madgaon Express, and War 2 box office records.',
      url: 'https://boxofficeindia.com/movies/war-2-6927',
      sourceDomain: 'boxofficeindia.com',
    },
    {
      id: 4,
      citation: 'FICCI & EY (Mar 2026). Stories, Scale and Impact: Unlocking India\'s Media and Entertainment Economy.',
      url: 'https://www.ey.com/content/dam/ey-unified-site/ey-com/en-in/insights/media-entertainment/2026/03/ey-stories-scale-and-impact-un-locking-indias-media-and-entertainment-economy.pdf',
      sourceDomain: 'ey.com',
    },
    {
      id: 5,
      citation: 'Ormax Media (15 Jan 2026). The Ormax Box Office Report: 2025.',
      url: 'https://www.ormaxmedia.com/stories/the-ormax-box-office-report-2025.html',
      sourceDomain: 'ormaxmedia.com',
    },
    {
      id: 6,
      citation: 'Ormax Media (15 Apr 2026). Content over familiarity: The franchise reality-check.',
      url: 'https://www.ormaxmedia.com/insights/stories/content-over-familiarity-the-franchise-reality-check.html',
      sourceDomain: 'ormaxmedia.com',
    },
    {
      id: 7,
      citation: 'Pinkvilla (28 Jun 2025). "Decoding the budget & revenue of Housefull 5."',
      url: 'https://www.pinkvilla.com/entertainment/box-office/decoding-the-budget-revenue-of-housefull-5-akshay-kumars-comic-caper-breaks-even-for-sajid-nadiadwala-secures-average-verdict-1392442',
      sourceDomain: 'pinkvilla.com',
    },
    {
      id: 8,
      citation: 'PTI / Rediff (26 Jan 2026). "Bollywood is back, says Karan Johar on \'Dhurandhar\', \'Border 2\'s\' success."',
      url: 'https://m.rediff.com/news/commentary/2026/jan/26/liveupdates.htm',
      sourceDomain: 'rediff.com',
    },
    {
      id: 9,
      citation: 'Sacnilk (13 Aug 2026). Welcome To The Jungle Box Office Collection.',
      url: 'https://www.sacnilk.com/movie/welcome_to_the_jungle_2026',
      sourceDomain: 'sacnilk.com',
    },
    {
      id: 10,
      citation: 'The Hindu / PTI (30 Apr 2024). "\'Bade Miyan Chote Miyan\', \'Maidaan\' box office debacle impacts exhibition sector."',
      url: 'https://www.thehindu.com/entertainment/movies/bade-miyan-chote-miyan-maidaan-box-office-debacle-impacts-exhibition-sector/article68123806.ece',
      sourceDomain: 'thehindu.com',
    },
    {
      id: 11,
      citation: 'The Hindu (6 Jun 2025). "\'Housefull 5\' movie review."',
      url: 'https://www.thehindu.com/entertainment/movies/housefull-5-movie-review-akshay-kumar-riteish-deshmukh-tarun-mansukhani-abhishek-bachchan-sanjay-dutt/article69665246.ece',
      sourceDomain: 'thehindu.com',
    },
    {
      id: 12,
      citation: 'The Indian Express (26 Jun 2026). "Welcome To The Jungle movie review."',
      url: 'https://indianexpress.com/article/entertainment/movie-review/welcome-to-the-jungle-movie-review-akshay-kumar-film-groans-under-presence-of-heavyweights-10758219/',
      sourceDomain: 'indianexpress.com',
    },
    {
      id: 13,
      citation: 'Times Now (8 Aug 2024). "Varun Grover On Bollywood Disrespecting Writers."',
      url: 'https://www.timesnownews.com/entertainment-news/bollywood/varun-grover-on-bollywood-disrespecting-writers-it-is-now-happening-with-gulzar-javed-akhtar-article-112361984',
      sourceDomain: 'timesnownews.com',
    },
    {
      id: 14,
      citation: 'Times of India (30 May 2021). "Throwback: When Saif Ali Khan admitted that \'Humshakals\' was a mistake."',
      url: 'https://timesofindia.indiatimes.com/entertainment/hindi/bollywood/news/throwback-when-saif-ali-khan-admitted-that-humshakals-was-a-mistake/articleshow/83083991.cms',
      sourceDomain: 'timesofindia.indiatimes.com',
    },
    {
      id: 15,
      citation: 'Wikipedia (2024–2026). Bade Miyan Chote Miyan, Khel Khel Mein, War 2, and List of highest-grossing Indian films.',
      url: 'https://en.wikipedia.org/wiki/Bade_Miyan_Chote_Miyan_(2024_film)',
      sourceDomain: 'en.wikipedia.org',
    },
  ],
};
