// =============================================================================
// LIGHTER DAYS — AN ALL-ROUNDER MOTIVATIONAL QUOTES HARDCOVER E-BOOK
// Curated across Discipline, Resilience, Stillness, Craft, Character & Action.
// Combines the original 30 enduring passages with 100 Lighter Days originals.
// =============================================================================

import { ORIGINAL_LIGHTER_DAYS_PASSAGES } from '../data/originalPassages.js';

export const THEMES = [
  {
    id: 'classic-ivory',
    name: 'Classic Ivory',
    description: 'Deep brown leather with natural cream rag paper and warm walnut ink.',
    coverHex: '#36251F',
    paperHex: '#F0E5CD',
    inkHex: '#46372B',
  },
  {
    id: 'antique-paper',
    name: 'Antique Paper',
    description: 'Aged archival ivory leaves with deeper espresso ink and brass rules.',
    coverHex: '#2E1E18',
    paperHex: '#E6D4B5',
    inkHex: '#38281D',
  },
  {
    id: 'midnight-library',
    name: 'Midnight Library',
    description: 'Quiet late-night reading room with dark vellum pages and warm parchment ink.',
    coverHex: '#211916',
    paperHex: '#241F1B',
    inkHex: '#E6DAC6',
  },
  {
    id: 'sage-journal',
    name: 'Sage Clothbound',
    description: 'Botanical olive bookcloth cover paired with crisp linen paper.',
    coverHex: '#2D382E',
    paperHex: '#F1ECE0',
    inkHex: '#323930',
  },
];

export const DEFAULT_EBOOK_SETTINGS = {
  displayName: 'Ansh',
  bookTitle: 'LIGHTER DAYS',
  bookSubtitle: 'A Pocket Anthology of Enduring Words',
  editionLabel: 'Personal Hardcover Edition',
  theme: 'classic-ivory',
  fontSize: 'medium', // 'small' | 'medium' | 'large'
  soundEnabled: true,
  ambientEnabled: false,
  ambientVolume: 0.3,
  reducedMotion: false,
  ribbonPageIndex: 2,
  lastOpenedPage: 2,
};

export const BASE_EBOOK_CHAPTERS = [
  {
    id: 'chapter-1',
    numeral: 'I',
    shortLabel: 'I · Discipline',
    title: 'The Quiet Discipline',
    subtitle: 'On consistency, daily rhythm, and laying one honest brick at a time',
    epigraph:
      'Great works are rarely built in dramatic bursts of midnight intensity. They are assembled quietly on ordinary Tuesdays, when nobody is applauding and you choose to show up anyway.',
    quotes: [
      {
        id: 'q-01',
        number: '01',
        quote:
          'We are what we repeatedly do. Excellence, then, is not an act, but a habit.',
        author: 'Will Durant',
        source: 'The Story of Philosophy (interpreting Aristotle)',
        reflection:
          'Ambition sets the direction, but your ordinary Tuesday afternoon decides the outcome. Keep the daily standard small enough to sustain and honest enough to compound.',
      },
      {
        id: 'q-02',
        number: '02',
        quote:
          'If you do the work just to be known, you will abandon it the moment applause goes quiet. Love the craft itself, and return to it without fanfare.',
        author: 'Marcus Aurelius',
        source: 'Adapted from Meditations, Book IV',
        reflection:
          'Steady progress feels unremarkable while it is happening. Trust the quiet hours at your desk even when there is nothing flashy to announce yet.',
      },
      {
        id: 'q-03',
        number: '03',
        quote:
          'You do not rise to the level of your goals. You fall to the level of your systems.',
        author: 'James Clear',
        source: 'Atomic Habits',
        reflection:
          'When motivation dips, a calm routine carries you forward. Protect the first focused hour of your day and let momentum do the heavy lifting.',
      },
      {
        id: 'q-04',
        number: '04',
        quote:
          'First say to yourself what you would be; and then do what you have to do.',
        author: 'Epictetus',
        source: 'Discourses, Book III',
        reflection:
          'Clarity removes half the friction. Decide who you are becoming, then treat today’s small responsibilities as votes for that person.',
      },
      {
        id: 'q-05',
        number: '05',
        quote:
          'Success is the sum of small efforts, repeated day in and day out.',
        author: 'Robert Collier',
        source: 'The Secret of the Ages',
        reflection:
          'One problem solved, one chapter understood, one walk taken to clear your head — none of it is wasted. Consistency outlasts intensity every time.',
      },
    ],
  },
  {
    id: 'chapter-2',
    numeral: 'II',
    shortLabel: 'II · Resilience',
    title: 'Through Heavy Weather',
    subtitle: 'On endurance, setbacks, and keeping your footing on difficult days',
    epigraph:
      'Every life includes seasons where effort feels heavy and progress seems invisible. Courage is rarely loud; often it is simply the quiet decision to try again tomorrow morning.',
    quotes: [
      {
        id: 'q-06',
        number: '06',
        quote:
          'In the midst of winter, I found there was, within me, an invincible summer.',
        author: 'Albert Camus',
        source: 'Return to Tipasa',
        reflection:
          'Hard weeks do not erase the strength you have already built. Even when circumstances press inward, your steadiness remains yours to keep.',
      },
      {
        id: 'q-07',
        number: '07',
        quote:
          'Let everything happen to you: beauty and terror. Just keep going. No feeling is final.',
        author: 'Rainer Maria Rilke',
        source: 'Book of Hours',
        reflection:
          'Exhaustion, disappointment, and self-doubt always claim they are permanent. They never are. Give a heavy evening permission to pass.',
      },
      {
        id: 'q-08',
        number: '08',
        quote:
          'Between stimulus and response there is a space. In that space is our power to choose our response.',
        author: 'Viktor E. Frankl',
        source: 'Reflections on Human Freedom',
        reflection:
          'You cannot control every exam, outcome, or unexpected turn, yet you always own the next calm breath and the dignity of your next step.',
      },
      {
        id: 'q-09',
        number: '09',
        quote:
          'You may encounter many defeats, but you must not be defeated.',
        author: 'Maya Angelou',
        source: 'Wouldn’t Take Nothing for My Journey Now',
        reflection:
          'A setback is data, not an identity. Separate a rough chapter from the whole story you are still writing.',
      },
      {
        id: 'q-10',
        number: '10',
        quote:
          'Difficulties strengthen the mind, as labor does the body.',
        author: 'Seneca',
        source: 'De Providentia',
        reflection:
          'Easy days are pleasant, but challenging problems forge real capability. What feels stubborn today becomes effortless six months from now.',
      },
    ],
  },
  {
    id: 'chapter-3',
    numeral: 'III',
    shortLabel: 'III · Stillness',
    title: 'Stillness & Perspective',
    subtitle: 'On calm, mental clarity, and setting down imaginary burdens',
    epigraph:
      'A crowded mind mistakes urgency for importance. Step back from the noise for a moment, and most tangles loosen of their own accord.',
    quotes: [
      {
        id: 'q-11',
        number: '11',
        quote:
          'We suffer more often in imagination than in reality.',
        author: 'Seneca',
        source: 'Moral Letters to Lucilius, Letter XIII',
        reflection:
          'Notice how many of tonight’s worries belong to futures that have not happened. Deal with the real task in front of you; decline to rehearse disasters in advance.',
      },
      {
        id: 'q-12',
        number: '12',
        quote:
          'Nature does not hurry, yet everything is accomplished.',
        author: 'Lao Tzu',
        source: 'Tao Te Ching',
        reflection:
          'Comparison convinces you that you are running late. You are not. Growth that takes deep root never looks frantic from the outside.',
      },
      {
        id: 'q-13',
        number: '13',
        quote:
          'A calm mind, a fit body, a house full of love. These things cannot be bought — they must be earned.',
        author: 'Naval Ravikant',
        source: 'The Almanack of Naval Ravikant',
        reflection:
          'Never trade all of your inner peace for external milestones. Ambition works best when anchored to rest, health, and people you care about.',
      },
      {
        id: 'q-14',
        number: '14',
        quote:
          'Muddy water is best cleared by leaving it alone.',
        author: 'Alan Watts',
        source: 'The Way of Zen',
        reflection:
          'You cannot force clarity by overthinking at two in the morning. Close the screen, rest your eyes, and let stillness settle the sediment.',
      },
      {
        id: 'q-15',
        number: '15',
        quote:
          'Finish each day and be done with it. You have done what you could. Some blunders and absurdities no doubt crept in; forget them as soon as you can.',
        author: 'Ralph Waldo Emerson',
        source: 'Letter to His Daughter',
        reflection:
          'Tomorrow deserves a fresh page, not yesterday’s leftover guilt. Put down today’s unfinished list with grace when evening arrives.',
      },
    ],
  },
  {
    id: 'chapter-4',
    numeral: 'IV',
    shortLabel: 'IV · Craft',
    title: 'Craft, Curiosity & Ambition',
    subtitle: 'On deep learning, building thoughtful work, and staying curious',
    epigraph:
      'To build things well — whether ideas, software, or a life of independence — requires patience with confusion and pride in unseen details.',
    quotes: [
      {
        id: 'q-16',
        number: '16',
        quote:
          'The noblest pleasure is the joy of understanding.',
        author: 'Leonardo da Vinci',
        source: 'Notebooks',
        reflection:
          'When you study to genuinely understand how something works beneath the surface, learning stops feeling like a chore and becomes a lifelong advantage.',
      },
      {
        id: 'q-17',
        number: '17',
        quote:
          'Study hard what interests you the most in the most undisciplined, irreverent and original manner possible.',
        author: 'Richard P. Feynman',
        source: 'Personal Letters',
        reflection:
          'Follow genuine curiosity beyond the syllabus. Tinker, break things in side projects, ask naive questions, and build from first principles.',
      },
      {
        id: 'q-18',
        number: '18',
        quote:
          'Simplicity is prerequisite for reliability.',
        author: 'Edsger W. Dijkstra',
        source: 'Notes on Structured Programming',
        reflection:
          'In engineering as in daily life, complexity hides fragility. Strip away clutter until only what is essential, honest, and durable remains.',
      },
      {
        id: 'q-19',
        number: '19',
        quote:
          'Stay hungry. Stay foolish.',
        author: 'Whole Earth Catalog',
        source: 'Final Edition Epilogue (cited by Steve Jobs)',
        reflection:
          'Keep beginner’s courage even as your skills grow. Willingness to experiment and look like a learner opens doors perfectionism keeps shut.',
      },
      {
        id: 'q-20',
        number: '20',
        quote:
          'Who you are is defined by what you’re willing to struggle for.',
        author: 'Cal Newport & Mark Manson',
        source: 'Reflections on Deep Work & Craft',
        reflection:
          'Everyone enjoys daydreaming about the finished result. Real builders fall in love with debugging, iterating, and shaping the rough draft.',
      },
    ],
  },
  {
    id: 'chapter-5',
    numeral: 'V',
    shortLabel: 'V · Character',
    title: 'Character & Human Warmth',
    subtitle: 'On integrity, friendship, humility, and what makes days rich',
    epigraph:
      'No achievement feels warm in an empty room. Guard your character, speak plainly, and make unhurried time for the people who know you beyond your resume.',
    quotes: [
      {
        id: 'q-21',
        number: '21',
        quote:
          'Waste no more time arguing about what a good man should be. Be one.',
        author: 'Marcus Aurelius',
        source: 'Meditations, Book X',
        reflection:
          'Integrity needs no long explanation. Keep your word in small matters, treat people fairly when nobody is watching, and let actions speak.',
      },
      {
        id: 'q-22',
        number: '22',
        quote:
          'Generosity is giving more than you can, and pride is taking less than you need.',
        author: 'Khalil Gibran',
        source: 'Sand and Foam',
        reflection:
          'Allow yourself both kindness toward others and honesty when you need support. Strength includes letting trusted friends stand beside you.',
      },
      {
        id: 'q-23',
        number: '23',
        quote:
          'I slept and dreamt that life was joy. I awoke and saw that life was service. I acted and behold, service was joy.',
        author: 'Rabindranath Tagore',
        source: 'Stray Birds',
        reflection:
          'Meaning deepens the moment your skills make someone else’s day lighter — helping a teammate, calling home, or building something genuinely useful.',
      },
      {
        id: 'q-24',
        number: '24',
        quote:
          'The greatest thing in the world is to know how to belong to oneself.',
        author: 'Michel de Montaigne',
        source: 'Essays, Book I',
        reflection:
          'When you know your own values, crowd opinions lose their grip. Walk at your own pace without needing constant external validation.',
      },
      {
        id: 'q-25',
        number: '25',
        quote:
          'Be kind, for everyone you meet is carrying a quiet burden you know nothing about.',
        author: 'Ian Maclaren',
        source: 'Attributed / Pastoral Reflections',
        reflection:
          'Patience costs very little and changes the temperature of an entire room. Grace toward others almost always returns as grace toward yourself.',
      },
    ],
  },
  {
    id: 'chapter-6',
    numeral: 'VI',
    shortLabel: 'VI · Begin Now',
    title: 'Begin Where You Stand',
    subtitle: 'On action, courage over hesitation, and how we spend our days',
    epigraph:
      'The right conditions rarely arrive fully formed. Start with the tools on your table, the hour still left in today, and the courage to take an imperfect step.',
    quotes: [
      {
        id: 'q-26',
        number: '26',
        quote:
          'How we spend our days is, of course, how we spend our lives.',
        author: 'Annie Dillard',
        source: 'The Writing Life',
        reflection:
          'A life is not lived in five-year plans; it is lived in mornings, conversations, focused afternoons, and quiet evenings. Honor today’s hours.',
      },
      {
        id: 'q-27',
        number: '27',
        quote:
          'Start where you are. Use what you have. Do what you can.',
        author: 'Arthur Ashe',
        source: 'Days of Grace',
        reflection:
          'Waiting for ideal readiness is only dressed-up hesitation. Whatever is in reach right now is enough to make real headway.',
      },
      {
        id: 'q-28',
        number: '28',
        quote:
          'It does not matter how slowly you go as long as you do not stop.',
        author: 'Confucius',
        source: 'Analects',
        reflection:
          'Even a ten-minute step on an exhausted day preserves the unbroken thread. Direction matters infinitely more than speed.',
      },
      {
        id: 'q-29',
        number: '29',
        quote:
          'Whatever you can do, or dream you can, begin it. Boldness has genius, power, and magic in it.',
        author: 'Johann Wolfgang von Goethe',
        source: 'Attributed / Faust Prelude',
        reflection:
          'Action creates information that sitting still never reveals. Begin the project, write the first line, and let movement sharpen the path.',
      },
      {
        id: 'q-30',
        number: '30',
        quote:
          'Tell me, what is it you plan to do with your one wild and precious life?',
        author: 'Mary Oliver',
        source: 'The Summer Day',
        reflection:
          'Close this book when you are ready and return to the real world awake. Your days belong to you — build, notice, care, and live them deliberately.',
      },
    ],
  },
];

// Merge the original 30 passages with the 100 Lighter Days original passages
// while preserving sequential numbering (01..130) and chapter attribution.
let runningPassageCounter = 0;

export const EBOOK_CHAPTERS = BASE_EBOOK_CHAPTERS.map((chapter) => {
  const existingWithChapter = chapter.quotes.map((q) => ({
    ...q,
    chapterId: chapter.id,
    isClassic: true,
  }));

  const addedOriginals = ORIGINAL_LIGHTER_DAYS_PASSAGES.filter(
    (p) => p.chapterId === chapter.id
  );

  const combinedQuotes = [...existingWithChapter, ...addedOriginals].map((item) => {
    runningPassageCounter += 1;
    const formattedNumber = String(runningPassageCounter).padStart(2, '0');
    return {
      ...item,
      number: formattedNumber,
    };
  });

  return {
    ...chapter,
    quotes: combinedQuotes,
  };
});

export const TOTAL_PASSAGES_COUNT = EBOOK_CHAPTERS.reduce(
  (sum, ch) => sum + ch.quotes.length,
  0
);

// Build the flat ordered sequence of physical pages in the hardcover book
export function buildBookPages() {
  const pages = [];

  // Page 0: Ex Libris Frontispiece (Verso)
  pages.push({ type: 'frontispiece' });

  // Page 1: Table of Contents (Recto)
  pages.push({ type: 'toc' });

  // Chapter pages: Each chapter starts with a dedicated Chapter Opener leaf, followed by its Quote leaves
  const chapterStartIndices = {};

  EBOOK_CHAPTERS.forEach((chapter) => {
    chapterStartIndices[chapter.id] = pages.length;
    pages.push({
      type: 'chapter-opener',
      chapter,
    });

    chapter.quotes.forEach((quoteObj) => {
      pages.push({
        type: 'quote',
        chapter,
        quoteObj,
      });
    });
  });

  // Final pages: Kept Passages Index & Colophon
  const keptStartIndex = pages.length;
  pages.push({
    type: 'kept-passages',
  });
  pages.push({
    type: 'colophon',
  });

  return {
    pages,
    chapterStartIndices,
    keptStartIndex,
  };
}

export function getFolioLabel(pageIndex) {
  if (pageIndex === 0) return 'i';
  if (pageIndex === 1) return 'ii';
  return String(pageIndex - 1);
}
