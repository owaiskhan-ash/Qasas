/**
 * Qasas: the script.
 *
 * Every scene is sourced. `refs` renders inline beside the narration as small
 * citation tags; `degree` is the grading of that report (Qur'anic / ṣaḥīḥ /
 * ḥasan / tafsīr / NOT narrated).
 *
 * Grading rules (docs/sourcing.md):
 *   Qur'an        quotation from the Qur'an, verse given exactly
 *   Ṣaḥīḥ         Bukhārī / Muslim, or explicitly graded ṣaḥīḥ
 *   Ḥasan         graded ḥasan by a recognised authority
 *   Tafsīr        classical commentary, cited as commentary, not as report
 *   weak          ONLY ever appears in `leftOut`, never in narration
 */

export type Ref = { work: string; loc: string; degree?: 'quran' | 'sahih' | 'hasan' | 'tafsir' }

export type Scene = {
  id: string
  image: string
  alt: string
  caption: string
  /** Narration for this image (English). */
  text: string
  refs: Ref[]
  verse?: { ref: string; arabic: string; english: string }
}

export type Chapter = {
  id: string
  title: string
  kicker: string
  scenes: Scene[]
  tint: [string, string]
  leftOut?: { claim: string; reason: string }[]
}

export type Story = {
  id: string
  title: string
  prophet: string
  arabic: string
  categories: string[]
  blurb: string
  cover: string
  accent: string
  status: 'ready' | 'soon'
  chapters: Chapter[]
}

export type Category = { id: string; label: string; blurb: string; image: string; color: string }

const scene = (
  id: string,
  image: string,
  alt: string,
  caption: string,
  text: string,
  refs: Ref[],
  verse?: Scene['verse'],
): Scene => ({ id, image, alt, caption, text, refs, verse })

const Q = (loc: string): Ref => ({ work: 'Qur’an', loc, degree: 'quran' })

export const categories: Category[] = [
  { id: 'exile', label: 'Exile', blurb: 'Driven from home, and what it costs', image: 'dunes.png', color: '#8A8578' },
  { id: 'endurance', label: 'Endurance', blurb: 'Those who waited in the dark', image: 'prison.png', color: '#6E7B70' },
  { id: 'betrayal', label: 'Betrayal', blurb: 'Brothers, and what they did', image: 'shirt.png', color: '#8C6A55' },
  { id: 'mercy', label: 'Mercy', blurb: 'What came after the suffering', image: 'dawn.png', color: '#A8823F' },
]

/* ═══════════════════════════ NIGHT 1: THE DREAM ═══════════════════════════ */

const net1: Chapter = {
  id: 'yusuf-1',
  title: 'The Dream',
  kicker: 'Night I',
  tint: ['#0B0D10', '#1A1410'],
  scenes: [
    scene(
      'stars',
      'stars.png',
      'Eleven faint stars burning unevenly in a heavy, oppressive night sky',
      'Canaan',
      'In Canaan a boy dreamed. He woke with it still burning in him, and he could not keep it to himself. He went to his father and told him plainly what he had seen: eleven stars, and the sun, and the moon, all of them bowed low before him. eleven stars, and the sun, and the moon, all of them bowed low before him.',
      [Q('12:4')],
      {
        ref: 'Qur’an 12:4',
        arabic: 'إِنِّي رَأَيْتُ أَحَدَ عَشَرَ كَوْكَبًا وَالشَّمْسَ وَالْقَمَرَ رَأَيْتُهُمْ لِي سَاجِدِينَ',
        english: '“I saw eleven stars, and the sun and the moon: I saw them bowing down to me.”',
      },
    ),
    scene(
      'dunes',
      'dunes.png',
      'Dark dunes receding into haze',
      'What the dream cost',
      'Yaqub understood what his son did not. His first word was not joy. It was a warning. Say nothing of this to your brothers, or they will plot against you; Shayṭān is to man a clear enemy. A father knew his own house well enough to be afraid of it.',
      [Q('12:5'), { work: 'Tafsīr Ibn Kathīr', loc: 'on 12:5', degree: 'tafsir' }],
    ),
    scene(
      'ruins',
      'ruins.png',
      'Collapsed mudbrick walls half buried in sand at dusk',
      'The house',
      'For the dream did not stay in that room. It became a splinter in the brothers’ hearts. They counted themselves many and him one; they counted that they were stronger, and therefore that they were owed. Envy rarely announces itself. It arrives disguised as a grievance.',
      [Q('12:8'), Q('12:9')],
    ),
    scene(
      'shirt',
      'shirt.png',
      'A torn linen garment on dark wet stone',
      'The pact',
      'And so it was settled among them: do not kill him, cast him into the depths of the well, some caravan will take him away. They said it to each other as though it were mercy. Then they came back to their father weeping with a shirt in their hands.',
      [Q('12:10'), Q('12:16')],
    ),
    scene(
      'stars',
      'stars.png',
      'Stars above a black horizon',
      'Beautiful patience',
      'They had stained it with false blood. Their father looked at it and would not believe them. Even the shirt did not fit the story they told. But he could do nothing against what had already happened. He said only: beautiful patience. And in the dark, in a well, a boy looked up at a circle of sky.',
      [Q('12:18')],
      {
        ref: 'Qur’an 12:18',
        arabic: 'فَصَبْرٌ جَمِيلٌ ۖ وَاللَّهُ الْمُسْتَعَانُ',
        english: '“So: beautiful patience. And God is the one whose help is sought.”',
      },
    ),
  ],
  leftOut: [
    {
      claim: 'The night, the season, and which stars they were.',
      reason: 'Not in the Qur’an nor in the Two Ṣaḥīḥs. Present only in late narrative collections, which contradict one another.',
    },
    {
      claim: 'That the brothers beat him before casting him in.',
      reason: 'Holding of the storytellers (isrāʾīliyyāt). The Qur’an says only that they cast him into the depths, so we narrate only that.',
    },
  ],
}

/* ═══════════════════════════ NIGHT 2: THE WELL ═══════════════════════════ */

const net2: Chapter = {
  id: 'yusuf-2',
  title: 'The Well',
  kicker: 'Night II',
  tint: ['#080B0F', '#141A1E'],
  scenes: [
    scene(
      'dunes',
      'dunes.png',
      'A caravan reduced to faint silhouettes on vast dark dunes',
      'The depths',
      'They took him out past the last fields, to where the ground gives way. And they cast him into the depths of the well. The Qur’an gives no sound to it, no plea, no record of what he said. Only the well, and the boy inside it.',
      [Q('12:10')],
    ),
    scene(
      'well',
      'well.png',
      'Looking straight down into a black well mouth',
      'A circle of sky',
      'He sat below in the cool and the dark. What he had was a circle of sky and the few stars still burning in it, and the memory of a dream that now looked like a cruelty rather than a promise.',
      [Q('12:10'), { work: 'Tafsīr Ibn Kathīr', loc: 'on 12:10', degree: 'tafsir' }],
    ),
    scene(
      'shirt',
      'shirt.png',
      'A tattered, bloodstained shirt',
      'The lie',
      'Above, the brothers were already rehearsing it. They came to their father in the evening weeping, and they gave him the shirt. A wolf took him, they said. He looked at the tear and at the blood and knew the two did not agree. But grief is not always permitted to speak, so he kept it inside his chest.',
      [Q('12:16'), Q('12:17'), Q('12:18')],
    ),
    scene(
      'dunes',
      'dunes.png',
      'Dunes disappearing into dust haze',
      'A caravan',
      'Then a caravan passed, and their water-drawer let down his bucket, and the boy was drawn up out of the earth into the light. They did not see him as a deliverance. They saw merchandise. He was sold for a handful of dirhams, and taken away into a country he had never seen.',
      [Q('12:19'), Q('12:20')],
    ),
    scene(
      'ruins',
      'ruins.png',
      'Ruin in the desert at dusk',
      'The one left behind',
      'What the story keeps in view is not the boy who rose. It is the old man who stayed, and aged, and lost his sight in the years that followed, and who told his sons that he knew from God what they did not know.',
      [Q('12:86'), Q('12:96')],
    ),
  ],
  leftOut: [
    {
      claim: 'The well’s name and location.',
      reason: 'Given in later reports with no agreement among them. Neither the Qur’an nor the Ṣaḥīḥs name it.',
    },
    {
      claim: 'The words exchanged between the brothers as they lowered him.',
      reason: 'Isrāʾīliyyāt. Narrated only in late works, not as ḥadīth.',
    },
  ],
}

/* ═══════════════════════════ NIGHT 3: THE LONG YEARS ═══════════════════════════ */

const net3: Chapter = {
  id: 'yusuf-3',
  title: 'The Long Years',
  kicker: 'Night III',
  tint: ['#08090D', '#1B1A18'],
  scenes: [
    scene(
      'prison',
      'prison.png',
      'A bare stone cell with one high slit of cold light',
      'The accusation',
      'He grew up in a house that was not his, in a country that was not his. And then he was accused of a thing he had not done. He spoke the truth and it was not enough. The door closed anyway.',
      [Q('12:21'), Q('12:23'), Q('12:25')],
    ),
    scene(
      'prison',
      'prison.png',
      'The same cell, light fallen across flagstones',
      'The better of two roads',
      'He was offered a way out that would have cost him his integrity, and he refused it. He said plainly that he would rather be imprisoned than do what was asked of him. So they imprisoned him. And in the dark he did not accuse God of anything.',
      [Q('12:33'), Q('12:35')],
      {
        ref: 'Qur’an 12:33',
        arabic: 'رَبِّ السِّجْنُ أَحَبُّ إِلَيَّ مِمَّا يَدْعُونَنِي إِلَيْهِ',
        english: '“My Lord, prison is dearer to me than that to which they invite me.”',
      },
    ),
    scene(
      'hall',
      'hall.png',
      'A vast dark hall, one shaft of light, a silver cup',
      'Two dreams',
      'Years, in a room. Then two prisoners came to him with dreams, and he read them truly. And he did not ask to be let out. He asked instead that his case be remembered. The one who should have remembered forgot, and the years went on.',
      [Q('12:36'), Q('12:41'), Q('12:42')],
    ),
    scene(
      'hall',
      'hall.png',
      'The hall, lit from above',
      'The king’s dream',
      'At last a king dreamed seven thin cows devouring seven fat, and seven dry ears of corn, and no one in that kingdom could read it. The forgotten man was remembered. Seven years of plenty, then seven of want: store the grain. He gave the reading and asked for nothing.',
      [Q('12:43'), Q('12:46'), Q('12:47'), Q('12:49')],
    ),
    scene(
      'dawn',
      'dawn.png',
      'A heavy grey sky breaking to a thin band of ember light',
      'Out of the prison',
      'And then he walked out of the prison into a palace in a single morning. But before he would take the keys, he asked a question: what became of the women whose case was the reason for all this? He would not accept a position on top of a reputation that had not been cleared.',
      [Q('12:51'), Q('12:54'), Q('12:55')],
    ),
  ],
  leftOut: [
    {
      claim: 'The number of years he was imprisoned, and how many in the well.',
      reason: 'Given only in later reports, and they disagree. The Qur’an says “a number of years” and does not fix it, so we do not fix it.',
    },
    {
      claim: 'That the women in the story’s second half acted exactly as later tellings add.',
      reason: 'The Qur’an narrates the accusation and the vindication plainly, and stops short of the additions.', 
    },
  ],
}

/* ═══════════════════════════ NIGHT 4: THE CUP ═══════════════════════════ */

const net4: Chapter = {
  id: 'yusuf-4',
  title: 'The Cup',
  kicker: 'Night IV',
  tint: ['#0A0B0E', '#221A16'],
  scenes: [
    scene(
      'hall',
      'hall.png',
      'A silver cup on a bare table in a dark hall',
      'Bring me your brother',
      'When the years of plenty had been gathered, he said to the men who came for grain: bring me a brother of yours, that I may see him. He asked for one thing only. It had been years since he had asked for anything.',
      [Q('12:59'), Q('12:68')],
    ),
    scene(
      'hall',
      'hall.png',
      'The dark hall, a single cold shaft of light',
      'What he did not say',
      'He did not say: I am your brother, the one you left at the bottom of a well. He fed them and gave them their measure, and then he placed the cup in the bag of the youngest. There was a purpose in it: a way to keep the boy close without naming the wound.',
      [Q('12:70'), Q('12:76')],
    ),
    scene(
      'prison',
      'prison.png',
      'Cold light in a stone cell',
      'You are thieves',
      'The call went out before the caravan had gone far. They were brought back, and they protested, and then the cup was found, and their faces fell. One of them had lost a brother already and now had lost his place. None of them had been told the truth of what was happening to them.',
      [Q('12:70'), Q('12:77')],
    ),
    scene(
      'dawn',
      'dawn.png',
      'A thin band of first light under heavy cloud',
      'I am Yusuf',
      'And then Yusuf spoke, and everything they had believed about that day in the desert was set on its head. He said it without triumph. Do you know what you did to Yusuf and to his brother, when you were ignorant? They saw him. They said: are you truly Yusuf?',
      [Q('12:89')],
      {
        ref: 'Qur’an 12:89',
        arabic: 'قَالَ أَنَا يُوسُفُ وَهَٰذَا أَخِي',
        english: '“I am Yusuf, and this is my brother.”',
      },
    ),
    scene(
      'ruins',
      'ruins.png',
      'Ruined walls at dusk',
      'No blame upon you',
      'He told them what had carried him through the dark: whoever is mindful of God and is patient, God does not waste the reward of those who do good. They said: God has preferred you over us. And he, with every right to be exact about what they owed him, said: no blame upon you today.',
      [Q('12:90'), Q('12:92')],
      {
        ref: 'Qur’an 12:92',
        arabic: 'لَا تَثْرِيبَ عَلَيْكُمُ الْيَوْمَ',
        english: '“No blame upon you today. May God forgive you.”',
      },
    ),
  ],
  leftOut: [
    {
      claim: 'That the cup was placed in the bag while the brothers watched.',
      reason: 'The Qur’an describes the cup being placed in the brother’s saddlebag, and the discovery, but does not stage the scene the way later retellings do.',
    },
  ],
}

/* ═══════════════════════════ NIGHT 5: WHAT IT COST ═══════════════════════════ */

const net5: Chapter = {
  id: 'yusuf-5',
  title: 'What It Cost',
  kicker: 'Night V',
  tint: ['#0C0A08', '#2A1D12'],
  scenes: [
    scene(
      'dawn',
      'dawn.png',
      'A first, thin light over a black horizon',
      'The caravan left',
      'When the caravan left Egypt, their father said in Canaan: I can indeed smell Yusuf, if only you did not think me senile. His family told him he was lost in an old thought. He said: I know from God what you do not know.',
      [Q('12:94'), Q('12:95'), Q('12:96')],
    ),
    scene(
      'shirt',
      'shirt.png',
      'A worn garment, lit by one low light',
      'Then his sight returned',
      'Then the bearer of good news arrived, and threw the shirt over his face, and his sight came back. He had waited through years in which nothing arrived. He had aged, gone blind, been told he was senile. And he had said, all that time, beautiful patience.',
      [Q('12:96')],
      {
        ref: 'Qur’an 12:96',
        arabic: 'فَلَمَّا أَن جَاءَ الْبَشِيرُ أَلْقَاهُ عَلَىٰ وَجْهِهِ فَارْتَدَّ بَصِيرًا',
        english: '“Then, when the bearer of good news arrived, he cast it over his face, and his sight returned.”',
      },
    ),
    scene(
      'cover',
      'cover.png',
      'A monumental dark desert under a heavy sky',
      'The interpretation',
      'And they all came, and bowed, and the dream from the desert made sense at last. The sun and the moon and the eleven, forty years late. He said: my Lord has made it true. Not: I have arrived.',
      [Q('12:99'), Q('12:100')],
    ),
    scene(
      'dawn',
      'dawn.png',
      'A restrained band of light beneath cloud',
      'The prayer',
      'At the height of it he did not speak about himself. He asked to die upon the surrendering road he had kept, and to be joined to the righteous. And the story closes there, with a man who had come out of a well into a palace, asking that his ending be no grander than his patience.',
      [Q('12:101')],
      {
        ref: 'Qur’an 12:101',
        arabic: 'تَوَفَّنِي مُسْلِمًا وَأَلْحِقْنِي بِالصَّالِحِينَ',
        english: '“Take my soul in the fold of those who surrendered, and join me with the righteous.”',
      },
    ),
  ],
  leftOut: [
    {
      claim: 'Where Yusuf is buried, and what became of the family afterwards.',
      reason: 'The Qur’an ends the narrative at his prayer. Everything after is later history, not chapter, and we do not narrate it here.',
    },
  ],
}

export const stories: Story[] = [
  {
    id: 'yusuf',
    title: 'The Best of Stories',
    prophet: 'Yūsuf',
    arabic: 'يوسف',
    categories: ['betrayal', 'exile', 'endurance', 'mercy'],
    blurb: 'A boy, a dream, a well, and forty years of what it cost.',
    cover: 'cover.png',
    accent: '#A8823F',
    status: 'ready',
    chapters: [net1, net2, net3, net4, net5],
  },
  {
    id: 'nuh',
    title: 'The Long Rain',
    prophet: 'Nūḥ',
    arabic: 'نوح',
    categories: ['endurance'],
    blurb: 'He called them back for nine hundred and fifty years.',
    cover: 'dunes.png',
    accent: '#5E6B72',
    status: 'soon',
    chapters: [],
  },
  {
    id: 'musa',
    title: 'The Burning Bush',
    prophet: 'Mūsā',
    arabic: 'موسى',
    categories: ['exile', 'endurance'],
    blurb: 'A basket on the water, a people in chains.',
    cover: 'prison.png',
    accent: '#6E7B70',
    status: 'soon',
    chapters: [],
  },
  {
    id: 'maryam',
    title: 'The Palm Tree',
    prophet: 'Maryam',
    arabic: 'مريم',
    categories: ['sorrow', 'mercy'].filter((c) => c !== 'sorrow'),
    blurb: 'Alone and accused, under the weight of an impossible thing.',
    cover: 'ruins.png',
    accent: '#8A8578',
    status: 'soon',
    chapters: [],
  },
]

export const storyById = (id: string) => stories.find((s) => s.id === id)
export const readyStories = stories.filter((s) => s.chapters.length > 0)

export type ChapterRef = Chapter & { storyId: string; storyTitle: string; index: number }

export const allChapters: ChapterRef[] = stories.flatMap((s) =>
  s.chapters.map((c, i) => ({ ...c, storyId: s.id, storyTitle: s.prophet, index: i })),
)

export const chapterById = (id: string): ChapterRef | undefined => allChapters.find((c) => c.id === id)
export const nextChapter = (id: string): ChapterRef | undefined => {
  const i = allChapters.findIndex((c) => c.id === id)
  return i >= 0 && i < allChapters.length - 1 ? allChapters[i + 1] : undefined
}

export const asset = (name: string) => `assets/scenes/${name}`

/** Degree label + colour for the inline citation tags. */
export const degreeStyle: Record<string, { label: string; color: string }> = {
  quran: { label: 'Qur’an', color: '#C9A227' },
  sahih: { label: 'Ṣaḥīḥ', color: '#7E9A78' },
  hasan: { label: 'Ḥasan', color: '#9A9060' },
  tafsir: { label: 'Tafsīr', color: '#8A8578' },
}
