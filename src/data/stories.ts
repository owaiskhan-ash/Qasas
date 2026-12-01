/**
 * Qasas — reader content.
 *
 * A chapter is a sequence of SCENES. Each scene carries exactly the text
 * that is narrated for its image, so the picture changes at the exact
 * moment its clip ends. No estimated timestamps, no drift.
 *
 * Sourcing tiers (docs/content.md):
 *   1 Qur'an · 2 Sahihayn · 3 Tafsir Ibn Kathir · 4 Qisas al-Anbiya (chronology only)
 */

export type Scene = {
  id: string
  image: string
  alt: string
  caption?: string
  /** Narration for this image. Empty = image only, no voice. */
  text: string
  /** Optional extra beat: a verse revealed on this scene. */
  verse?: { ref: string; arabic: string; english: string }
}

export type Chapter = {
  id: string
  title: string
  kicker: string
  scenes: Scene[]
  tint: [string, string]
  /** Detail only found in weak sources — shown as a note, never narrated. */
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
  verse?: Scene['verse'],
): Scene => ({ id, image, alt, caption, text, verse })

export const categories: Category[] = [
  { id: 'dreamers', label: 'Dreamers', blurb: 'Stories that begin with a dream', image: 'cat-dreamers.png', color: '#6C5CE7' },
  { id: 'voyagers', label: 'Voyagers', blurb: 'Long roads and wide water', image: 'cat-voyagers.png', color: '#2A8C8C' },
  { id: 'patient', label: 'The Patient', blurb: 'Ones who waited a very long time', image: 'cat-patient.png', color: '#C9755A' },
  { id: 'gentle', label: 'The Gentle', blurb: 'Soft stories for quiet evenings', image: 'cat-gentle.png', color: '#D98E7A' },
]

/* ────────────────────────────── Yūsuf ────────────────────────────── */

const yusufNet1: Chapter = {
  id: 'yusuf-1',
  title: 'The Dream',
  kicker: 'Night 1',
  tint: ['#161E46', '#3A2B63'],
  scenes: [
    scene(
      'dream-stars',
      'dream-stars.png',
      'A boy sleeps beneath eleven bright stars and a wide band of the Milky Way',
      'The dream',
      'In Canaan, when the evenings were warm and the sand still held the heat of the day, a little boy lay awake and looked up.',
    ),
    scene(
      'moon-bow',
      'moon-bow.png',
      'The sun and the moon bow toward eleven glowing stars',
      'Eleven stars',
      'His name was Yusuf. He was the youngest of twelve brothers — and his father loved him with a love the brothers could feel, the way you feel a door close in another room. That night, the sky opened for him.',
    ),
    scene(
      'canaan',
      'canaan.png',
      'A quiet camp among the dunes at night',
      'Eleven stars',
      'Eleven stars. And the sun. And the moon. All of them bowing low, as though the whole world had agreed to wish him well.',
    ),
    scene(
      'dream-stars',
      'dream-stars.png',
      'The boy sleeps on, the dream settling over him',
      'The seed',
      'He ran to tell his father. Yaqub went quiet, then careful — the way a man watches a small flame in a wide field. “Do not tell your brothers this dream,” he said. Because a dream is a seed. And a seed, planted in the wrong ground, grows into something with thorns.',
    ),
    scene(
      'canaan',
      'canaan.png',
      'A lantern glowing softly in the sand',
      'Every story begins somewhere small',
      'So the boy folded the dream up small, put it somewhere safe, and went to sleep. He did not know it yet, but the whole story — the well, the road, the long years away — was already inside that dream, curled up and waiting. Every story begins somewhere small.',
      {
        ref: 'Qur’an 12:4',
        arabic: 'إِنِّي رَأَيْتُ أَحَدَ عَشَرَ كَوْكَبًا',
        english: '“I saw eleven stars, and the sun and the moon — I saw them bowing down to me.”',
      },
    ),
  ],
  leftOut: [
    {
      claim: 'The exact night, the season, and which stars they were.',
      reason: 'Not in the Qur’an or the Ṣaḥīḥayn. Found only in later narrative collections, which disagree with one another.',
    },
  ],
}

const yusufNet2: Chapter = {
  id: 'yusuf-2',
  title: 'The Well',
  kicker: 'Night 2',
  tint: ['#0B2735', '#254A5C'],
  scenes: [
    scene(
      'road',
      'caravan.png',
      'A desert road curving away under a low sun',
      'The road out',
      'The brothers took him out one morning, past the last of the fields, to where the sand begins. They were kind at first. That is the part that is hardest to explain later. Then they stopped being kind.',
    ),
    scene(
      'well',
      'well.png',
      'An old stone well among the dunes at dusk, a bucket resting on its rim',
      'The well',
      'They lowered him into the well. Not deep enough to hurt him — just deep enough to be alone.',
    ),
    scene(
      'night',
      'dream-stars.png',
      'A circle of stars above the dark',
      'One circle of sky',
      'He sat at the bottom in the cool dark. Above him was a circle of sky, and inside that circle a few stars that had not gone out yet. He did not cry out. Or if he did, the sand took the sound.',
    ),
    scene(
      'road',
      'caravan.png',
      'A stain on a folded shirt, held in the light',
      'Beautiful patience',
      'Then they stained his shirt and carried it back to their father and said: a wolf came. Yaqub took it. He turned it over in his hands. He looked at it for a long time. And then he said the thing a father says when he has decided, quietly, to keep hoping: “Beautiful patience.”',
      {
        ref: 'Qur’an 12:18',
        arabic: 'فَصَبْرٌ جَمِيلٌ',
        english: '“So — beautiful patience.”',
      },
    ),
    scene(
      'well',
      'well.png',
      'Rope hanging down into the well',
      'The story had barely started',
      'And then, down in the dark: a rope. A hand. A caravan passing above, and a boy pulled up into the morning. The one they threw away was carried off toward a country he had never seen. The story was not over. It had barely started.',
    ),
  ],
  leftOut: [
    {
      claim: 'What the brothers said to him as they lowered him, and the well’s name.',
      reason: 'Holdings of the storytellers. The Qur’an says only that they cast him into the depths.',
    },
  ],
}

const yusufNet3: Chapter = {
  id: 'yusuf-3',
  title: 'The Shirt, Again',
  kicker: 'Night 3',
  tint: ['#3A2A1E', '#6B4A2E'],
  scenes: [
    scene(
      'prison',
      'prison.png',
      'A small stone room with one high window and a bird on the sill',
      'The long years',
      'Years pass the way years do — quietly, and then all at once. The boy became a man far from home. He was bought into a great house, then accused of something he did not do, and for choosing the clean road he was sent to prison.',
    ),
    scene(
      'hall',
      'hall.png',
      'A hall of tall columns at dawn, a silver cup on a low table',
      'The reading of the dream',
      'And even there, people came to him with their questions, and he answered them kindly. Then one night a king dreamed: seven thin cows eating seven fat ones, seven dry ears of corn. Nobody could read it. But the man in the prison could — seven years of plenty, seven of hunger. Store the grain. And so a prisoner walked out of a prison and into a palace in a single morning.',
    ),
    scene(
      'reunion',
      'reunion.png',
      'Warm golden light in a quiet courtyard with palms',
      'The shirt, returned',
      'Then came the day his brothers stood before him asking for grain, not knowing his face. He could have refused them. He had every right to. Instead he asked for one thing: bring me the shirt. And he sent it back down the road he had once been carried down.',
    ),
    scene(
      'canaan',
      'canaan.png',
      'A lantern burning in the sand at night',
      'His sight returned',
      'In the caravan, an old man among his family said: “I can smell Yusuf.” They told him he was lost in his old thoughts. But he said: “I know from God what you do not know.” Then the bearer of good news arrived, and threw the shirt over his face — and his sight came back.',
      {
        ref: 'Qur’an 12:96',
        arabic: 'فَلَمَّا أَن جَاءَ الْبَشِيرُ أَلْقَاهُ عَلَىٰ وَجْهِهِ فَارْتَدَّ بَصِيرًا',
        english: '“Then, when the bearer of good news arrived, he cast it over his face — and his sight returned.”',
      },
    ),
    scene(
      'night',
      'dream-stars.png',
      'Stars over the dunes',
      'Not in a night, but in a lifetime',
      'The dream had come true. Not in a night — in a lifetime. And it came true.',
    ),
  ],
  leftOut: [
    {
      claim: 'The number of years they were apart, and Yaqub’s age.',
      reason: 'Given only in later reports, which disagree with one another. The Qur’an simply says “many years” — so we say that too.',
    },
  ],
}

const yusufNet4: Chapter = {
  id: 'yusuf-4',
  title: 'The Cup',
  kicker: 'Night 4',
  tint: ['#1E2A3A', '#4A3A52'],
  scenes: [
    scene(
      'hall',
      'hall.png',
      'A silver cup on a low table in a columned hall',
      'Bring me your brother',
      'When Yusuf had gathered the grain of those years, he said to them: “Bring me a brother of yours, that I may see him.” And they set out with the youngest of them all.',
    ),
    scene(
      'caravan',
      'caravan.png',
      'A road at dusk, camels and saddlebags',
      'The cup',
      'He gave them their measure, and placed the silver cup in his brother’s bag. Then a voice called out across the courtyard: “You are thieves.”',
    ),
    scene(
      'reunion',
      'reunion.png',
      'Warm light in a courtyard, cloth moving in the breeze',
      'You are truly Yusuf',
      'The brothers stammered — we have lost one brother already, and now this. And then Yusuf raised his voice and said: “Do you know what you did to Yusuf and his brother, when you were ignorant?” They looked at him, and the whole world tilted. “Are you truly Yusuf?”',
      {
        ref: 'Qur’an 12:89',
        arabic: 'قَالَ أَنَا يُوسُفُ وَهَٰذَا أَخِي',
        english: '“I am Yusuf — and this is my brother.”',
      },
    ),
    scene(
      'canaan',
      'canaan.png',
      'A quiet camp at golden hour',
      'No blame upon you today',
      'He said: “I am Yusuf, and this is my brother. God has been good to us. Whoever is mindful of God and is patient — God does not waste the reward of those who do good.” They said: “By God, God has preferred you over us.” And he answered: “No blame upon you today. May God forgive you — He is the most merciful of the merciful.”',
    ),
  ],
  leftOut: [
    {
      claim: 'The exact plan by which the cup was hidden, and whether the brothers were told its trick.',
      reason: 'Narrated as story rather than report. The Qur’an gives the outcome — the cup was found in the saddlebag — and leaves the mechanics unspoken.',
    },
  ],
}

const yusufNet5: Chapter = {
  id: 'yusuf-5',
  title: 'The Dream Comes True',
  kicker: 'Night 5',
  tint: ['#4A3320', '#7A5A38'],
  scenes: [
    scene(
      'reunion',
      'reunion.png',
      'Golden sunrise light in a courtyard with tall palms',
      'They bowed',
      'He lifted his parents onto the dais, and they all fell down before him — the sun, the moon, the eleven. And he said: “This is the interpretation of my dream from long ago. My Lord has made it come true.”',
      {
        ref: 'Qur’an 12:100',
        arabic: 'وَرَفَعَ أَبَوَيْهِ عَلَى الْعَرْشِ وَخَرُّوا لَهُ سُجَّدًا',
        english: '“And he raised his parents upon the throne, and they fell down before him in prostration.”',
      },
    ),
    scene(
      'canaan',
      'canaan.png',
      'The dunes at dawn, soft and wide',
      'The prayer',
      'And then, standing at the top of his life, he did not speak about himself. He said: “My Lord, You have given me a share of the kingdom, and taught me something of the meaning of dreams. Creator of the heavens and the earth — You are my protector in this world and the next. Take my soul in the fold of those who surrendered to You, and join me with the righteous.”',
      {
        ref: 'Qur’an 12:101',
        arabic: 'تَوَفَّنِي مُسْلِمًا وَأَلْحِقْنِي بِالصَّالِحِينَ',
        english: '“Take my soul in the fold of those who surrendered — and join me with the righteous.”',
      },
    ),
    scene(
      'dream-stars',
      'dream-stars.png',
      'Eleven stars above a sleeping desert',
      'The best of stories',
      'The dream came true in a lifetime. The boy who was thrown into a well stood above a kingdom — and the first thing he did with that height was to fall down in gratitude. And here is the strange, quiet thing the story keeps for you: he was never as poor as he was in that well, and never as rich as the moment he remembered it. That is the whole of it. That is the best of stories.',
    ),
  ],
  leftOut: [
    {
      claim: 'What became of Yusuf after this, and where he is buried.',
      reason: 'The Qur’an ends the story here. Everything after is later history, and it is not ours to narrate.',
    },
  ],
}

export const stories: Story[] = [
  {
    id: 'yusuf',
    title: 'The Best of Stories',
    prophet: 'Yūsuf',
    arabic: 'يوسف',
    categories: ['dreamers', 'gentle'],
    blurb: 'A boy, a dream, a well, and a very long way home.',
    cover: 'dream-stars.png',
    accent: '#7C6CF5',
    status: 'ready',
    chapters: [yusufNet1, yusufNet2, yusufNet3, yusufNet4, yusufNet5],
  },
  {
    id: 'nuh',
    title: 'The Long Rain',
    prophet: 'Nūḥ',
    arabic: 'نوح',
    categories: ['voyagers', 'patient'],
    blurb: 'He called for nine hundred and fifty years. Then it rained.',
    cover: 'cat-voyagers.png',
    accent: '#2A8C8C',
    status: 'soon',
    chapters: [],
  },
  {
    id: 'musa',
    title: 'The Burning Bush',
    prophet: 'Mūsā',
    arabic: 'موسى',
    categories: ['patient', 'dreamers'],
    blurb: 'A basket on a river, a mountain at night, a sea that opened.',
    cover: 'cat-patient.png',
    accent: '#C9755A',
    status: 'soon',
    chapters: [],
  },
  {
    id: 'maryam',
    title: 'The Palm Tree',
    prophet: 'Maryam',
    arabic: 'مريم',
    categories: ['gentle', 'dreamers'],
    blurb: 'The quietest story in the Book, and the most astonishing.',
    cover: 'cat-gentle.png',
    accent: '#D98E7A',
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
  return i >= 0 ? allChapters[i + 1] : undefined
}

export const asset = (name: string) => `assets/scenes/${name}`

export const audioUrl = (chapterId: string, clip: string) => `audio/${clip}`

/** Word count of a scene's narration — used for read-time estimates. */
export const wordCount = (c: Chapter) => c.scenes.reduce((n, s) => n + s.text.split(/\s+/).length, 0)
