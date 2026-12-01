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
  /** The same narration in Urdu, matching the Urdu audio track. */
  textUr?: string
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
  textUr: string,
  refs: Ref[],
  verse?: Scene['verse'],
): Scene => ({ id, image, alt, caption, text, textUr, refs, verse })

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
      'In Canaan a boy dreamed. He woke with it still burning in him, and he could not keep it to himself. He went to his father and told him plainly what he had seen: eleven stars, and the sun, and the moon, all of them bowed low before him.',
      "کنعان میں ایک لڑکے نے خواب دیکھا۔ وہ جاگا تو خواب ابھی اندر جلتا رہا، اور وہ اسے دل میں رکھ نہ سکا۔ وہ اپنے باپ کے پاس گیا اور کھول کر کہہ دیا جو اس نے دیکھا تھا: گیارہ ستارے، اور سورج، اور چاند، سب اس کے آگے جھکے ہوئے۔",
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
      "یعقوب سمجھ گئے جو بیٹا نہیں سمجھا۔ ان کا پہلا لفظ خوشی نہیں، ڈر تھا۔ کہا: یہ خواب اپنے بھائیوں کو نہ بتانا، ورنہ وہ تمہارے خلاف کوئی چال چلیں گے۔ ایک باپ اپنے گھر کو اتنا جانتا تھا کہ اس سے ڈرے۔",
      [Q('12:5'), { work: 'Tafsīr Ibn Kathīr', loc: 'on 12:5', degree: 'tafsir' }],
    ),
    scene(
      'ruins',
      'ruins.png',
      'Collapsed mudbrick walls half buried in sand at dusk',
      'The house',
      'For the dream did not stay in that room. It became a splinter in the brothers’ hearts. They counted themselves many and him one; they counted that they were stronger, and therefore that they were owed. Envy rarely announces itself. It arrives disguised as a grievance.',
      "کیونکہ خواب اس کمرے میں نہ رہا۔ وہ بھائیوں کے دلوں میں کانٹا بن گیا۔ انہوں نے خود کو بہت گنا اور اسے ایک، خود کو طاقتور گنا، اور پھر سمجھ بیٹھے کہ یہ حق انہی کا ہے۔ حسد کبھی اپنا تعارف نہیں کرواتا۔ وہ شکایت کا لباس پہن کر آتا ہے۔",
      [Q('12:8'), Q('12:9')],
    ),
    scene(
      'shirt',
      'shirt.png',
      'A torn linen garment on dark wet stone',
      'The pact',
      'And so it was settled among them: do not kill him, cast him into the depths of the well, some caravan will take him away. They said it to each other as though it were mercy. Then they came back to their father weeping with a shirt in their hands.',
      "اور یوں ان کے درمیان طے ہو گیا کہ ایسا نہ کریں جو بہت بڑا ہو۔ اسے کنویں کی گہرائی میں پہنچا دو، راستے کا کوئی قافلہ اسے ساتھ لے جائے گا۔ انہوں نے یہ جملہ ایک دوسرے کو مہربانی کی طرح کہا۔ پھر وہ شام کو باپ کے پاس روتے ہوئے واپس آئے، ہاتھ میں ایک قمیص لیے۔",
      [Q('12:10'), Q('12:16')],
    ),
    scene(
      'stars',
      'stars.png',
      'Stars above a black horizon',
      'Beautiful patience',
      'They had stained it with false blood. Their father looked at it and would not believe them. Even the shirt did not fit the story they told. But he could do nothing against what had already happened. He said only: beautiful patience. And in the dark, in a well, a boy looked up at a circle of sky.',
      "انہوں نے اس پر جھوٹا خون لگایا تھا۔ باپ نے قمیص کو دیکھا اور ان کی بات نہ مانوں گے۔ لیکن وہ کچھ کر بھی نہیں سکتے تھے۔ انہوں نے صرف کہا: اب صبر جمیل۔ اور اندھیرے میں، ایک کنویں میں، ایک لڑکے نے آسمان کے ایک چھوٹے سے ٹکڑے کی طرف دیکھا۔",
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
      "وہ اسے آخری کھیتوں سے آگے لے گئے، وہاں جہاں زمین اچانک کھل جاتی ہے۔ اور انہوں نے اسے کنویں کی گہرائی میں ڈال دیا۔ قرآن اس منظر میں کوئی آواز نہیں دیتا، کوئی التجا نہیں، اس کی بات کا کوئی ریکارڈ نہیں۔ صرف کنواں، اور اس میں ایک لڑکا۔",
      [Q('12:10')],
    ),
    scene(
      'well',
      'well.png',
      'Looking straight down into a black well mouth',
      'A circle of sky',
      'He sat below in the cool and the dark. What he had was a circle of sky and the few stars still burning in it, and the memory of a dream that now looked like a cruelty rather than a promise.',
      "وہ نیچے ٹھنڈک اور اندھیرے میں بیٹھا رہا۔ اس کے پاس تھا آسمان کا ایک دائرہ، اور اس میں چند ستارے جو ابھی بجھے نہیں تھے، اور ایک خواب کی یاد جو اب وعدے کی طرح نہیں، سزا کی طرح لگ رہا تھا۔",
      [Q('12:10'), { work: 'Tafsīr Ibn Kathīr', loc: 'on 12:10', degree: 'tafsir' }],
    ),
    scene(
      'shirt',
      'shirt.png',
      'A tattered, bloodstained shirt',
      'The lie',
      'Above, the brothers were already rehearsing it. They came to their father in the evening weeping, and they gave him the shirt. A wolf took him, they said. He looked at the tear and at the blood and knew the two did not agree. But grief is not always permitted to speak, so he kept it inside his chest.',
      "اوپر بھائی پہلے سے اپنی بات تیار کر رہے تھے۔ وہ شام کو باپ کے پاس روتے ہوئے آئے اور قمیص ان کے ہاتھ میں تھی۔ کہا: بھیڑیا اسے کھا گیا۔ انہوں نے قمیص کے پھٹے کنارے دیکھے اور خون دیکھا، اور سمجھ گئے کہ یہ دونوں باتیں آپس میں نہیں ملتیں۔ لیکن غم کو ہر وقت بولنے کا حق نہیں ہوتا، اس لیے انہوں نے یہ سینے میں رکھ لیا۔",
      [Q('12:16'), Q('12:17'), Q('12:18')],
    ),
    scene(
      'dunes',
      'dunes.png',
      'Dunes disappearing into dust haze',
      'A caravan',
      'Then a caravan passed, and their water-drawer let down his bucket, and the boy was drawn up out of the earth into the light. They did not see him as a deliverance. They saw merchandise. He was sold for a handful of dirhams, and taken away into a country he had never seen.',
      "پھر ایک قافلہ گزرا، اور ان کے پانی بھرنے والے نے رسی نیچے ڈالی، اور لڑکا زمین سے باہر روشنی میں آ گیا۔ انہوں نے اسے رحمت نہیں سمجھا۔ انہوں نے اسے مال سمجھا۔ وہ چند درہموں میں بک گیا، اور اسے ایک ایسے ملک کی طرف لے جایا گیا جسے اس نے کبھی نہیں دیکھا تھا۔",
      [Q('12:19'), Q('12:20')],
    ),
    scene(
      'ruins',
      'ruins.png',
      'Ruin in the desert at dusk',
      'The one left behind',
      'What the story keeps in view is not the boy who rose. It is the old man who stayed, and aged, and lost his sight in the years that followed, and who told his sons that he knew from God what they did not know.',
      "اس کہانی میں نظر میں رہنے والا لڑکا نہیں جو اوپر اٹھا۔ نظر میں رہتا ہے وہ بوڑھا باپ جو پیچھے رہ گیا، جو برسوں میں بڑھتا گیا، جو ان سالوں میں اپنی بینائی کھو بیٹھا، اور جس نے اپنے بیٹوں سے کہا کہ میں اللہ کی طرف سے وہ جانتا ہوں جو تم نہیں جانتے۔",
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
      "وہ ایک ایسے گھر میں بڑا ہوا جو اس کا نہ تھا، ایک ایسے ملک میں جو اس کا نہ تھا۔ اور پھر اس پر ایک ایسی بات کا الزام لگایا گیا جو اس نے نہیں کی تھی۔ اس نے سچ کہا اور سچ کافی نہ ہوا۔ دروازہ پھر بھی بند ہو گیا۔",
      [Q('12:21'), Q('12:23'), Q('12:25')],
    ),
    scene(
      'prison',
      'prison.png',
      'The same cell, light fallen across flagstones',
      'The better of two roads',
      'He was offered a way out that would have cost him his integrity, and he refused it. He said plainly that he would rather be imprisoned than do what was asked of him. So they imprisoned him. And in the dark he did not accuse God of anything.',
      "اسے ایک ایسا راستہ دیا گیا جس پر چلنے سے وہ بچ جاتا، مگر اس کی قیمت اس کی عزت ہوتی۔ اس نے صاف انکار کر دیا۔ اس نے کہا کہ قید اس بات سے بہتر ہے جس کی طرف وہ اسے بلا رہے ہیں۔ سو انہوں نے اسے قید کر دیا، اور اندھیرے میں اس نے اللہ سے کوئی شکایت نہ کی۔",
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
      "برسوں، ایک کمرے میں۔ پھر دو قیدی اپنے خواب لے کر اس کے پاس آئے، اور اس نے وہ خواب سچے پڑھے۔ اور اس نے رہائی نہیں مانگی۔ اس نے صرف اتنا کہا کہ اس کا معاملہ یاد رکھا جائے۔ اور جسے یاد رکھنا تھا وہ بھول گیا، اور برس یونہی گزرتے رہے۔",
      [Q('12:36'), Q('12:41'), Q('12:42')],
    ),
    scene(
      'hall',
      'hall.png',
      'The hall, lit from above',
      'The king’s dream',
      'At last a king dreamed seven thin cows devouring seven fat, and seven dry ears of corn, and no one in that kingdom could read it. The forgotten man was remembered. Seven years of plenty, then seven of want: store the grain. He gave the reading and asked for nothing.',
      "آخر ایک بادشاہ نے خواب دیکھا: سات دبلے گائے سات موٹے گائے کھا رہے ہیں، اور سات سوکھی بالیاں۔ اس سلطنت میں کوئی اسے پڑھ نہ سکا۔ بھولے ہوئے آدمی کو یاد کیا گیا۔ سات سال فراوانی، پھر سات سال قحط۔ اناج جمع کرو۔ اس نے تعبیر دی اور بدلے میں کچھ نہیں مانگا۔",
      [Q('12:43'), Q('12:46'), Q('12:47'), Q('12:49')],
    ),
    scene(
      'dawn',
      'dawn.png',
      'A heavy grey sky breaking to a thin band of ember light',
      'Out of the prison',
      'And then he walked out of the prison into a palace in a single morning. But before he would take the keys, he asked a question: what became of the women whose case was the reason for all this? He would not accept a position on top of a reputation that had not been cleared.',
      "اور پھر وہ ایک ہی صبح میں جیل سے نکل کر محل میں پہنچا۔ لیکن کنجیاں لینے سے پہلے اس نے ایک سوال کیا: ان عورتوں کا کیا ہوا جن کی وجہ سے یہ سب ہوا تھا۔ وہ ایسی جگہ نہیں بیٹھنا چاہتا تھا جس کے نیچے اس کی ناموس ابھی صاف نہ ہوئی ہو۔",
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
      "جب فراوانی کے سال جمع ہو گئے، اس نے ان لوگوں سے کہا جو اناج لینے آتے تھے: اپنے ایک بھائی کو میرے پاس لے آؤ تاکہ میں اسے دیکھ سکوں۔ اس نے صرف ایک بات مانگی۔ برسوں میں پہلی بار اس نے کچھ مانگا تھا۔",
      [Q('12:59'), Q('12:68')],
    ),
    scene(
      'hall',
      'hall.png',
      'The dark hall, a single cold shaft of light',
      'What he did not say',
      'He did not say: I am your brother, the one you left at the bottom of a well. He fed them and gave them their measure, and then he placed the cup in the bag of the youngest. There was a purpose in it: a way to keep the boy close without naming the wound.',
      "اس نے یہ نہیں کہا کہ میں تمہارا بھائی ہوں، وہی جسے تم نے کنویں کی تہہ میں چھوڑ دیا تھا۔ اس نے انہیں کھانا دیا اور ان کا ناپ پورا کیا، اور پھر سب سے چھوٹے کے تھیلے میں پیالہ رکھ دیا۔ اس میں ایک مقصد تھا: لڑکے کو اپنے قریب رکھنے کا ایک راستہ، بغیر زخم کا نام لیے۔",
      [Q('12:70'), Q('12:76')],
    ),
    scene(
      'prison',
      'prison.png',
      'Cold light in a stone cell',
      'You are thieves',
      'The call went out before the caravan had gone far. They were brought back, and they protested, and then the cup was found, and their faces fell. One of them had lost a brother already and now had lost his place. None of them had been told the truth of what was happening to them.',
      "قافلہ ابھی دور نہیں گیا تھا کہ پکار اٹھی۔ وہ واپس لائے گئے، انہوں نے انکار کیا، اور پھر پیالہ مل گیا، اور ان کے چہرے گر گئے۔ ان میں ایک بھائی پہلے ہی کھو چکا تھا اور اب اس نے اپنی جگہ بھی گنوا دی۔ ان میں سے کسی کو نہیں بتایا گیا تھا کہ ان کے ساتھ کیا ہو رہا ہے۔",
      [Q('12:70'), Q('12:77')],
    ),
    scene(
      'dawn',
      'dawn.png',
      'A thin band of first light under heavy cloud',
      'I am Yusuf',
      'And then Yusuf spoke, and everything they had believed about that day in the desert was set on its head. He said it without triumph. Do you know what you did to Yusuf and to his brother, when you were ignorant? They saw him. They said: are you truly Yusuf?',
      "اور پھر یوسف نے کلام کیا، اور صحرا کے اس دن کے بارے میں ان کا ہر گمان الٹ گیا۔ اس نے فتح کے لہجے میں نہیں کہا: تمہیں معلوم ہے کہ تم نے یوسف اور اس کے بھائی کے ساتھ کیا کیا، جب تم جاہل تھے۔ انہوں نے اسے دیکھا۔ انہوں نے کہا: کیا تم واقعی یوسف ہو۔",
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
      "اس نے بتایا کہ اندھیرے میں اسے کس چیز نے پار کیا: جو اللہ سے ڈرے اور صبر کرے، اللہ نیکی کرنے والوں کا اجر ضائع نہیں کرتا۔ انہوں نے کہا: اللہ نے تمہیں ہم پر فضیلت دی ہے۔ اور اسے پورا حق تھا کہ وہ حساب مانگتا، مگر اس نے کہا: آج تم پر کوئی الزام نہیں۔",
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
      "جب قافلہ مصر سے نکلا، تو کنعان میں ان کے باپ نے کہا: میں یوسف کی خوشبو پا رہا ہوں، اگر تم مجھے سٹھیا ہوا نہ سمجھو۔ گھر والوں نے کہا کہ وہ پرانی باتوں میں کھو گئے ہیں۔ انہوں نے کہا: میں اللہ کی طرف سے وہ جانتا ہوں جو تم نہیں جانتے۔",
      [Q('12:94'), Q('12:95'), Q('12:96')],
    ),
    scene(
      'shirt',
      'shirt.png',
      'A worn garment, lit by one low light',
      'Then his sight returned',
      'Then the bearer of good news arrived, and threw the shirt over his face, and his sight came back. He had waited through years in which nothing arrived. He had aged, gone blind, been told he was senile. And he had said, all that time, beautiful patience.',
      "پھر خوشخبری لانے والا آیا، اور قمیص ان کے چہرے پر ڈالی، اور ان کی بینائی لوٹ آئی۔ وہ برسوں انتظار کرتے رہے جن میں کچھ نہ آیا۔ وہ بوڑھے ہوئے، نابینا ہوئے، انہیں سٹھیا ہوا کہا گیا۔ اور اس سارے عرصے میں انہوں نے یہی کہا: صبر جمیل۔",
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
      "اور وہ سب آئے، اور جھکے، اور صحرا کا خواب آخر معنی پا گیا: سورج اور چاند اور وہ گیارہ، چالیس برس بعد۔ انہوں نے کہا: میرے رب نے اسے سچ کر دیا۔ یہ نہیں کہا: میں پہنچ گیا۔",
      [Q('12:99'), Q('12:100')],
    ),
    scene(
      'dawn',
      'dawn.png',
      'A restrained band of light beneath cloud',
      'The prayer',
      'At the height of it he did not speak about himself. He asked to die upon the surrendering road he had kept, and to be joined to the righteous. And the story closes there, with a man who had come out of a well into a palace, asking that his ending be no grander than his patience.',
      "اس بلندی پر اس نے اپنی بات نہ کی۔ اس نے مانگا کہ وہ اسی سپردگی کی راہ پر رہتے ہوئے مرے جو اس نے تھامی تھی، اور صالحین میں شامل کر دیا جائے۔ اور کہانی یہیں ختم ہوتی ہے: ایک آدمی جو کنویں سے نکلا اور محل تک پہنچا، اور جس نے مانگا کہ اس کا انجام اس کے صبر سے بڑا نہ ہو۔",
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

/* ═══════════════════════════ NIGHT 6: THE BEST OF STORIES ═══════════════════════════ */

const net6: Chapter = {
  id: 'yusuf-6',
  title: 'The Best of Stories',
  kicker: 'Night VI',
  tint: ['#0A0909', '#1E1812'],
  scenes: [
    scene(
      'n6-telling',
      'n6-telling.png',
      'A vast dark landscape under a heavy sky',
      'The story itself',
      'It would be easy to remember only the ends and forget what lies between them. He began in a well and finished above a kingdom, yes. But there was a life in the middle, and the middle is where the patience was spent.',
      "اس کہانی کو صرف دو سروں کی طرح یاد رکھنا آسان ہے۔ وہ کنویں سے نکلا اور سلطنت کے اوپر پہنچا، یہ سچ ہے۔ مگر درمیان میں ایک پوری زندگی تھی، اور صبر اسی درمیان میں خرچ ہوا تھا۔",
      [Q('12:102')],
      {
        ref: 'Qur’an 12:102',
        arabic: 'ذَٰلِكَ مِنۡ أَنۢبَآءِ ٱلۡغَيۡبِ نُوحِيهِ إِلَيۡكَ',
        english: '“That is of the tidings of the unseen which We reveal to you.”',
      },
    ),
    scene(
      'n6-road',
      'n6-road.png',
      'A single pale path cutting through dark dunes',
      'The straight road',
      'And He said of that story what no telling of it had said before: most people, however much you wish it, will not believe. So the telling was never a bargain to be struck. It was a road to be walked with clear sight, and then left in God’s hands.',
      "اور اس کہانی کے بارے میں وہ بات کہی جو اس سے پہلے کسی نے نہ کہی تھی: لوگوں میں سے اکثر، تم کتنا ہی چاہو، ایمان نہیں لائیں گے۔ پس یہ کہانی کوئی سودا نہیں تھی۔ یہ ایک راستہ تھا، بصیرت کے ساتھ چلنے کے لیے، اور پھر اللہ کے سپرد۔",
      [Q('12:103'), Q('12:104'), Q('12:108')],
      {
        ref: 'Qur’an 12:108',
        arabic: 'قُلۡ هَٰذِهِۦ سَبِيلِيٓ أَدۡعُوٓاْ إِلَى ٱللَّهِۚ عَلَىٰ بَصِيرَةٍ',
        english: '“Say: this is my way. I invite to God with clear insight.”',
      },
    ),
    scene(
      'n6-signs',
      'n6-signs.png',
      'Cracked earth and old foundations half buried in sand',
      'Passing the signs',
      'Walk the earth, and look at the end of those who came before you. That is what the close of the surah asks of a reader: not to admire the story, but to read the ground. There are signs in the heavens and the earth, and people pass them by with their faces turned away.',
      "زمین میں چلو اور دیکھو کہ تم سے پہلے والوں کا انجام کیا ہوا۔ سورت کا اختتام قاری سے یہی مانگتا ہے: کہانی کی تعریف نہیں، زمین کو پڑھنا۔ آسمانوں اور زمین میں نشانیاں ہیں، اور لوگ ان سے منہ پھیر کر گزر جاتے ہیں۔",
      [Q('12:105'), Q('12:106'), Q('12:109')],
    ),
    scene(
      'n6-despaired',
      'n6-despaired.png',
      'A ruined stone shelter open to a thin band of light',
      'Until it seemed lost',
      'And then the verse that keeps every long thing honest. When the messengers had nearly given up, and thought that they themselves had been lied to, Our help came. Not earlier. When everything had run out first.',
      "اور پھر وہ آیت جو ہر طویل انتظار کو سچا رکھتی ہے۔ جب قاصد گھبرا گئے اور سمجھ بیٹھے کہ انہیں جھٹلایا گیا، تو ان کے پاس ہماری مدد آئی۔ پہلے نہیں۔ جب سب کچھ پہلے ختم ہو چکا تھا۔",
      [Q('12:110')],
      {
        ref: 'Qur’an 12:110',
        arabic: 'حَتَّىٰٓ إِذَا ٱسۡتَيۡـَٔسَ ٱلرُّسُلُ جَآءَهُمۡ نَصۡرُنَا',
        english: '“Until, when the messengers had despaired, Our help came to them.”',
      },
    ),
    scene(
      'n6-closing',
      'n6-closing.png',
      'Eleven stars settling toward a lit horizon',
      'A lesson for those who reason',
      'In their stories there is a lesson for people of understanding. This was no invented tale. And so the season closes where it opened, on a boy under eleven stars, except that now we know what it cost him to stand beneath them again.',
      "ان کے قصوں میں عقل والوں کے لیے عبرت ہے۔ یہ کوئی گھڑی ہوئی بات نہیں تھی۔ اور یوں یہ موسم وہیں ختم ہوتا ہے جہاں سے شروع ہوا تھا: گیارہ ستاروں کے نیچے ایک لڑکا، فرق صرف یہ ہے کہ اب ہم جانتے ہیں کہ ان کے نیچے کھڑے ہونے کی قیمت کیا تھی۔",
      [Q('12:111')],
    ),
  ],
  leftOut: [
    {
      claim: 'Where the closing verses of the surah were revealed, and whether in Makkah or Madinah.',
      reason: 'The commentators differ, and it does not change the meaning, so we narrate the verses and not the disagreement.',
    },
  ],
}


const adam1: Chapter = {
  id: 'adam-1',
  title: 'The Announcement',
  kicker: 'Night I',
  tint: ['#080A0C', '#171410'],
  scenes: [
    scene(
      'adam-barren',
      'adam-barren.png',
      'Dark wet earth stretching to a low horizon, with one shallow hollow prepared in it',
      'Before there was anyone to watch',
      'Before there was a house to come back to, or a name to be called by, there was ground. Bare, and wide, and not yet asked to carry anything. And above it, a question was about to be answered that had not been asked out loud.',
      "اس سے پہلے کہ کوئی گھر ہو جسے لوٹ کر آنا ہو، یا کوئی نام ہو جس سے پکارا جائے، زمین تھی۔ خالی، وسیع، اور ابھی کچھ اٹھانے کو نہ کہی گئی۔ اور اس کے اوپر ایک ایسا سوال حل ہونے والا تھا جو ابھی بولا نہیں گیا تھا۔",
      [Q('2:30')],
    ),
    scene(
      'adam-light',
      'adam-light.png',
      'A blade of amber light falling on one bare patch of dark earth',
      'I am placing',
      'God did not describe what He was about to make. He described what it would be in relation to the earth. Not a king over it, not a guest on it: a successor. Something that would come after, and stand in place, and be answerable for what it did with the ground beneath it.',
      "اللہ نے یہ نہیں بتایا کہ وہ کیا بنانے والا ہے۔ اس نے یہ بتایا کہ وہ زمین کے ساتھ کیا ہوگا۔ اس پر بادشاہ نہیں، اس پر مہمان نہیں: جانشین۔ کوئی ایسا جو بعد میں آئے، اور جگہ لے، اور زمین کے نیچے جو ہے اس پر جواب دہ ہو۔",
      [Q('2:30'), { work: 'Tafsīr Ibn Kathīr', loc: 'on 2:30', degree: 'tafsir' }],
      {
        ref: 'Qur’an 2:30',
        arabic: 'وَإِذۡ قَالَ رَبُّكَ لِلۡمَلَٰٓئِكَةِ إِنِّي جَاعِلٞ فِي ٱلۡأَرۡضِ خَلِيفَةٗ',
        english: '“And when your Lord said to the angels: I am placing in the earth a successor.”',
      },
    ),
    scene(
      'adam-choir',
      'adam-choir.png',
      'Ranks of pale luminous columns rising from a dark plain toward a black sky',
      'The ones who were already there',
      'The angels were not being asked for advice and they did not think they were. But they had been on the earth before this, and they had seen what a creature with a choice does when the choice is given to it. So they said the thing that a careful witness says. They raised it plainly, and then they said what they themselves were doing.',
      "فرشتوں سے مشورہ نہیں مانگا جا رہا تھا اور انہوں نے بھی یہ نہیں سمجھا۔ لیکن وہ اس زمین پر اس سے پہلے رہ چکے تھے، اور انہوں نے دیکھا تھا کہ جب کسی مخلوق کو چننے کا اختیار ملے تو وہ کیا کرتی ہے۔ تو انہوں نے وہی کہا جو ایک چوکس گواہ کہتا ہے۔ صاف کہا، اور پھر بتایا کہ وہ خود کیا کر رہے ہیں۔",
      [Q('2:30'), { work: 'Tafsīr Ibn Kathīr', loc: 'on 2:30', degree: 'tafsir' }],
      {
        ref: 'Qur’an 2:30',
        arabic: 'قَالُوٓاْ أَتَجۡعَلُ فِيهَا مَن يُفۡسِدُ فِيهَا وَيَسۡفِكُ ٱلدِّمَآءَ وَنَحۡنُ نُسَبِّحُ بِحَمۡدِكَ وَنُقَدِّسُ لَكَ',
        english: '“Will You place in it one who will corrupt it and shed blood, while we glorify You with praise and declare Your holiness?”',
      },
    ),
    scene(
      'adam-ink',
      'adam-ink.png',
      'A wall of black cloud pressing down over a thin strip of lit horizon',
      'Six words',
      'The answer is a single sentence, and it does not correct them. It does not say that the successor will not shed blood. It says that there is knowledge they have not been given. That is the whole reply, and the rest of this night is what it meant.',
      "جواب ایک ہی جملہ ہے، اور وہ ان کی بات کی تردید نہیں کرتا۔ یہ نہیں کہتا کہ جانشین خون نہیں بہائے گا۔ یہ کہتا ہے کہ ایسا علم ہے جو انہیں نہیں دیا گیا۔ بس یہی جواب ہے، اور اس رات کا باقی حصہ یہی ہے کہ اس کا مطلب کیا تھا۔",
      [Q('2:30'), { work: 'Tafsīr Ibn Kathīr', loc: 'on 2:30', degree: 'tafsir' }],
      {
        ref: 'Qur’an 2:30',
        arabic: 'قَالَ إِنِّيٓ أَعۡلَمُ مَا لَا تَعۡلَمُونَ',
        english: '“He said: I know what you do not know.”',
      },
    ),
    scene(
      'adam-dust',
      'adam-dust.png',
      'The cut face of a bank of raw wet clay, lit along its upper ridge',
      'The shape of the answer',
      'What came next was not another argument. It was a making. Clay, water, and a length of time the Qur’an does not number. Before any of it, the successor existed only as a sentence spoken to angels. The next night begins with the dust.',
      "اس کے بعد کوئی اور بحث نہیں آئی۔ ایک تخلیق آئی۔ مٹی، پانی، اور ایک مدت جسے قرآن گن کر نہیں بتاتا۔ اس سب سے پہلے، جانشین صرف ایک جملے کی صورت میں موجود تھا جو فرشتوں سے کہا گیا۔ اگلی رات خاک سے شروع ہوتی ہے۔",
      [Q('2:30'), Q('3:59')],
    ),
  ],
  leftOut: [
    {
      claim: 'That the earth already held the jinn, and that the angels had seen their corruption.',
      reason: 'Not in the Qur’an nor in the Two Ṣaḥīḥs. Ibn Kathīr reports it from earlier authorities as their explanation of how the angels knew. We narrate only what the Qur’anic verse itself implies, that they spoke from knowledge of what a creature of choice does.',
    },
    {
      claim: 'That the angels were speaking out of envy of the children of Adam.',
      reason: 'Ibn Kathīr names this as a mistaken reading and says the verse is not a dispute with God. The angels asked and were answered.',
    },
    {
      claim: 'That the word khalīfah means Adam alone, or that it means only a ruler.',
      reason: 'Ibn Kathīr prefers the reading of a succession of generations, and notes that had it meant Adam alone the angels’ question would not fit. We say successor, not king.',
    },
    {
      claim: 'The exact day, season, or place of the announcement, and whether the earth was already inhabited.',
      reason: 'Not given anywhere in the Qur’an or the Two Ṣaḥīḥs. Left unnarrated rather than filled in.',
    },
  ],
}

const adam2: Chapter = {
  id: 'adam-2',
  title: 'The Handful of Dust',
  kicker: 'Night II',
  tint: ['#0A0907', '#1C1710'],
  scenes: [
    scene(
      'adam-earth',
      'adam-earth.png',
      'Damp raw soil in low light, clods and grit and small stones, fading to black above',
      'What He took',
      'The Qur’an never says only one thing about what he was made from. It says dust, and it says clay, and it says a clay that has been changed and left to stand, and it says a clay that rings when it is struck. Four words, and a process underneath them. It began with a handful taken from the earth itself.',
      "قرآن اس کے بارے میں صرف ایک بات نہیں کہتا کہ وہ کس چیز سے بنایا گیا۔ یہ کہتا ہے مٹی، اور کہتا ہے چکنی مٹی، اور کہتا ہے ایسی مٹی جو بدلی جائے اور پڑی رہے، اور کہتا ہے ایسی مٹی جو ٹھوکر لگنے پر آواز دے۔ چار لفظ، اور ان کے نیچے ایک عمل۔ آغاز ایک مٹھی سے ہوا جو خود زمین سے لی گئی۔",
      [{ work: 'Ṣaḥīḥ Muslim', loc: '2789, on the handful', degree: 'sahih' }, Q('32:7')],
      {
        ref: 'Qur’an 32:7',
        arabic: 'ٱلَّذِيٓ أَحۡسَنَ كُلَّ شَيۡءٍ خَلَقَهُۥۖ وَبَدَأَ خَلۡقَ ٱلۡإِنسَٰنِ مِن طِينٖ',
        english: '“He who made everything He created good, and began the creation of man from clay.”',
      },
    ),
    scene(
      'adam-dust',
      'adam-dust.png',
      'The cut face of a bank of raw wet clay, lit along its upper ridge',
      'The clay that rings',
      'Then the clay was left. It stood, and dried, and changed, until it was not wet earth any more but a hollow form of it, and when it was struck it rang like a fired pot. That is the Qur’an’s own image, and it is a strange one to give a man: that he began as something that made a sound because there was nothing inside him yet.',
      "پھر وہ مٹی چھوڑ دی گئی۔ وہ پڑی رہی، سوکھی، بدلی، یہاں تک کہ وہ گیلی زمین نہ رہی بلکہ اس کی کھوکھلی صورت بن گئی، اور جب اس پر ہاتھ لگا تو وہ پکی ہوئی ہانڈی جیسی آواز دی۔ یہ قرآن کی اپنی تشبیہ ہے، اور انسان کے لیے عجیب ہے: کہ اس کا آغاز ایک ایسی چیز سے ہوا جو صرف اس لیے آواز دیتی تھی کہ اندر ابھی کچھ نہ تھا۔",
      [Q('55:14'), Q('15:26')],
      {
        ref: 'Qur’an 55:14',
        arabic: 'خَلَقَ ٱلۡإِنسَٰنَ مِن صَلۡصَٰلٖ كَٱلۡفَخَّارِ',
        english: '“He created man from a clay that rings, like pottery.”',
      },
    ),
    scene(
      'adam-vessel',
      'adam-vessel.png',
      'A tall rough mass of wet clay standing in dim light, hollowed at the top, untouched and unshaped',
      'Hollow',
      'And it stood there for a while. The Prophet, peace be upon him, described what happened in that interval: the form was left as long as God willed it left, and Iblīs walked around it, looking, working out what it was. Then he found that it was hollow, and he understood something about what was being made. He had found the one thing in creation that could be entered and could be emptied.',
      "اور وہ وہاں کچھ عرصہ کھڑی رہی۔ نبی کریم صلی اللہ علیہ وسلم نے اس درمیانی مدت کا حال بتایا: وہ صورت اتنی دیر تک ویسی ہی چھوڑی گئی جتنی اللہ نے چاہا، اور ابلیس اس کے گرد پھرتا رہا، دیکھتا رہا، اندازہ لگاتا رہا کہ یہ کیا ہے۔ پھر اس نے پایا کہ یہ کھوکھلی ہے، اور اس نے سمجھ لیا کہ کیا بنایا جا رہا ہے۔ اسے وہ چیز مل گئی جس میں داخل ہوا جا سکتا ہے اور جسے خالی کیا جا سکتا ہے۔",
      [{ work: 'Ṣaḥīḥ Muslim', loc: '2611a', degree: 'sahih' }],
    ),
    scene(
      'adam-light',
      'adam-light.png',
      'A blade of amber light falling on one bare patch of dark earth',
      'Then We shaped him',
      'Then the command was given, and it was given in a fixed order. First the shaping, then the breathing, and only then the bowing. Man was not made and then given a spirit as an afterthought. He was a form, and the spirit was put into him, and everything that makes him worth bowing to came in with the second of those, not the first.',
      "پھر حکم دیا گیا، اور ایک مقرر ترتیب کے ساتھ دیا گیا۔ پہلے صورت بنانا، پھر روح پھونکنا، اور پھر سجدہ۔ انسان بنا اور پھر روح دی گئی، یہ بعد کی بات نہ تھی۔ وہ ایک صورت تھا، اور اس میں روح ڈالی گئی، اور جس چیز کی وجہ سے اسے سجدہ کرنا ہے وہ دوسری چیز کے ساتھ آئی، پہلی کے ساتھ نہیں۔",
      [Q('15:29'), Q('38:72'), Q('17:61')],
      {
        ref: 'Qur’an 15:29',
        arabic: 'فَإِذَا سَوَّيۡتُهُۥ وَنَفَخۡتُ فِيهِ مِن رُّوحِي فَقَعُواْ لَهُۥ سَٰجِدِينَ',
        english: '“So when I have shaped him and breathed into him of My spirit, fall down before him prostrate.”',
      },
    ),
    scene(
      'adam-hollow',
      'adam-hollow.png',
      'One small clay vessel on a dark floor in a pool of low light, casting a long shadow',
      'Why the children differ',
      'And this is why the evening had to say all four words. Dust, because he came from the surface of the earth. Clay, because it was bound with water. Clay changed and left standing, because it was not used at once. Clay that rings, because it was dried until it held a shape. And a handful from all of it, taken from every kind of ground: which is why his children came out red and white and black and between, soft and hard, good and bad, as the earth they were taken from was varied. Nobody is a copy. Everyone is a different part of the same ground.',
      "اور یہی وجہ ہے کہ اس شام کو چاروں لفظ کہنے لازم تھے۔ خاک، کیونکہ وہ زمین کی سطح سے آیا۔ چکنی مٹی، کیونکہ وہ پانی سے ملی۔ بدلی ہوئی اور پڑی رہی، کیونکہ وہ فوراً استعمال نہیں ہوئی۔ آواز دینے والی، کیونکہ وہ سوکھی یہاں تک کہ شکل سمیٹ کر رکھ سکی۔ اور ایک مٹھی، زمین کے ہر حصے سے لی گئی: اسی لیے اس کی اولاد سرخ، سفید، سیاہ اور درمیان کے، نرم اور سخت، اچھے اور برے بن کر آئی، جیسے وہ زمین جہاں سے لی گئی تھی الگ الگ تھی۔ کوئی نقل نہیں ہے۔ ہر شخص اسی زمین کا ایک الگ حصہ ہے۔",
      [{ work: 'Ṣaḥīḥ Muslim', loc: '2789', degree: 'sahih' }, { work: 'Sunan Abī Dāwūd', loc: '4693', degree: 'sahih' }, { work: 'Sunan al-Tirmidhī', loc: '2955, ḥasan ṣaḥīḥ', degree: 'hasan' }],
    ),
  ],
  leftOut: [
    {
      claim: 'That Iblīs struck the body and it rang, and that he entered by the mouth and left by the back.',
      reason: 'Ibn Kathīr reports the ringing from Ibn ʿAbbās and it is not in the Two Ṣaḥīḥs. The entering by the mouth is not in the ḥadīth at all. Muslim 2611a says only that he walked around it and found it hollow, and that is all we narrate.',
    },
    {
      claim: 'That the form stood forty years before the spirit was breathed.',
      reason: 'Widely repeated, including in the printed Qaṣaṣ al-Anbiyāʾ, but I could not find it in the Two Ṣaḥīḥs. We say "as long as God willed it left", which is the wording of the ḥadīth, rather than name a number we cannot stand behind.',
    },
    {
      claim: 'That Adam sneezed on waking and said al-ḥamdu lillāh.',
      reason: 'In Tirmidhī 3368, graded ḥasan ṣaḥīḥ by al-Albānī but ḥasan gharīb by Tirmidhī himself, and in no Ṣaḥīḥ. It is a lovely scene and it belongs to the next night, if we can carry it as ḥasan.',
    },
    {
      claim: 'Which day, or which part of the earth, or that the clay was gathered by the angel of death.',
      reason: 'Friday is in Muslim, but the angel of death, and the specific grounds, are later narrative. Not narrated further.',
    },
  ],
}


const adam3: Chapter = {
  id: 'adam-3',
  title: 'The Names',
  kicker: 'Night III',
  tint: ['#08090B', '#191410'],
  scenes: [
    scene(
      'adam-names',
      'adam-names.png',
      'Many small unlike objects scattered on dark earth in pale light, each separate from the others',
      'He taught him the names',
      'The argument was not settled by power. It was settled by a lesson. God taught the man the names of things, all of them, and then set the named things out in front of the angels and asked them to give what they were. If the angels had been right about the creature being a lesser thing, this would have been a small question. It was not a small question.',
      "یہ بحث طاقت سے طے نہیں ہوئی، ایک سبق سے طے ہوئی۔ اللہ نے انسان کو چیزوں کے نام سکھائے، سب کے سب، پھر ان نام رکھی ہوئی چیزوں کو فرشتوں کے سامنے رکھا اور پوچھا کہ انہیں بتائیں کہ یہ کیا ہیں۔ اگر فرشتے اس مخلوق کے بارے میں سچے ہوتے تو یہ معمولی سوال ہوتا۔ یہ معمولی سوال نہ تھا۔",
      [Q('2:31')],
      {
        ref: 'Qur’an 2:31',
        arabic: 'وَعَلَّمَ ءَادَمَ ٱلۡأَسۡمَآءَ كُلَّهَا ثُمَّ عَرَضَهُمۡ عَلَى ٱلۡمَلَٰٓئِكَةِ فَقَالَ أَنۢبِـُٔونِي بِأَسۡمَآءِ هَٰٓؤُلَآءِ إِن كُنتُمۡ صَٰدِقِينَ',
        english: '“And He taught Adam the names, all of them, then set them before the angels and said: tell Me the names of these, if you are truthful.”',
      },
    ),
    scene(
      'adam-light',
      'adam-light.png',
      'A blade of amber light falling on one bare patch of dark earth',
      'What the angels said',
      'Their answer is the best answer available to anyone who has not been given the knowledge. They did not guess and they did not argue. They said: glory be to You, nothing is ours to know except what You taught us. Then they named two of His names, the All-Knowing and the All-Wise, which is to say: this is not a gap in us, it is a limit You set.',
      "ان کا جواب وہ بہترین جواب ہے جو ہر اس شخص کو میسر ہو جسے یہ علم نہ دیا گیا ہو۔ انہوں نے اندازہ نہیں لگایا اور بحث نہیں کی۔ انہوں نے کہا: پاک ہے تو، ہمارے پاس کچھ علم نہیں سوائے اس کے جو تو نے سکھایا۔ پھر انہوں نے اس کے دو نام لیے، سب کچھ جاننے والا اور حکمت والا، یعنی یہ ہماری کمی نہیں، یہ تیری مقرر کی ہوئی حد ہے۔",
      [Q('2:32')],
      {
        ref: 'Qur’an 2:32',
        arabic: 'قَالُواْ سُبۡحَٰنَكَ لَا عِلۡمَ لَنَآ إِلَّا مَا عَلَّمۡتَنَآۖ إِنَّكَ أَنتَ ٱلۡعَلِيمُ ٱلۡحَكِيمُ',
        english: '“They said: glory be to You. We have no knowledge except what You have taught us. You are the All-Knowing, the All-Wise.”',
      },
    ),
    scene(
      'adam-barren',
      'adam-barren.png',
      'Dark wet earth stretching to a low horizon, with one shallow hollow prepared in it',
      'Say their names',
      'Then the command turned. Not to the angels this time: to the man. Speak. And he spoke, and what he said was correct, and the question was closed in front of everyone who had asked it. But the verse does not end on the man. It ends on the two sentences God had been holding the whole time: I know what is hidden in the heavens and the earth, and I know what you make plain and what you conceal.',
      "پھر حکم پلٹ گیا۔ اس بار فرشتوں سے نہیں: انسان سے۔ بول۔ اور اس نے کہا، اور اس نے جو کہا وہ درست تھا، اور سوال ہر اس کے سامنے بند ہو گیا جس نے اسے پوچھا تھا۔ لیکن آیت انسان پر ختم نہیں ہوتی۔ وہ ان دو جملوں پر ختم ہوتی ہے جو اللہ شروع سے تھامے ہوئے تھا: میں جانتا ہوں جو آسمانوں اور زمین میں چھپا ہے، اور میں جانتا ہوں جو تم ظاہر کرتے ہو اور جو تم چھپاتے ہو۔",
      [Q('2:33')],
      {
        ref: 'Qur’an 2:33',
        arabic: 'قَالَ يَٰٓـَٔادَمُ أَنبِئۡهُم بِأَسۡمَآئِهِمۡۖ ... قَالَ أَلَمۡ أَقُل لَّكُمۡ إِنِّيٓ أَعۡلَمُ غَيۡبَ ٱلسَّمَٰوَٰتِ وَٱلۡأَرۡضِ وَأَعۡلَمُ مَا تُبۡدُونَ وَمَا كُنتُمۡ تَكۡتُمُونَ',
        english: '“O Adam, tell them their names. ... Did I not tell you: I know the unseen of the heavens and the earth, and I know what you disclose and what you concealed.”',
      },
    ),
    scene(
      'adam-refusal',
      'adam-refusal.png',
      'A level field of pale light, and one tall column of dark smoke standing upright at its edge',
      'But one',
      'Then the command that this whole night was arranged to reach. Bow to him. And they bowed, all of them together, everything created from light going low at once. Except one. Not because the command had been unclear, and not because he had a question, but because he had an answer: I am better than him. Of all the ground in the story, this is the first field that is claimed rather than given.',
      "پھر وہ حکم جس تک پوری یہ رات پہنچنے کے لیے ترتیب دی گئی تھی۔ اس کے آگے جھکو۔ اور وہ جھک گئے، سب کے سب، نور سے بنی ہر چیز ایک ساتھ نیچے آئی۔ سوائے ایک کے۔ اس لیے نہیں کہ حکم واضح نہ تھا، اور اس لیے نہیں کہ اس کا کوئی سوال تھا، بلکہ اس لیے کہ اس کے پاس جواب تھا: میں اس سے بہتر ہوں۔ کہانی کی ساری زمینوں میں سے یہ پہلی زمین ہے جو عطا نہیں کی گئی، دعوی کی گئی ہے۔",
      [Q('2:34'), Q('15:30'), Q('15:31'), Q('7:11')],
    ),
    scene(
      'adam-ink',
      'adam-ink.png',
      'A wall of black cloud pressing down over a thin strip of lit horizon',
      'Not one of them',
      'The Qur’an makes one thing very clear about him, and it is easy to miss. He was not an angel who disobeyed. He was of the jinn, made of fire, standing in the ranks of angels when a command meant for the angels was given. Tirmidhī and Muslim record the difference the Prophet drew between the three: angels from light, jinn from smokeless fire, and man from what was described to you. The creature who refused was the one made of the other thing.',
      "قرآن اس کے بارے میں ایک بات بالکل واضح کرتا ہے، اور اسے چھوڑ دینا آسان ہے۔ وہ کوئی نافرمان فرشتہ نہیں تھا۔ وہ جنوں میں سے تھا، آگ سے بنایا گیا، اور جب فرشتوں سے متعلق حکم آیا تو وہ فرشتوں کی صفوں میں کھڑا تھا۔ ترمذی اور مسلم اس فرق کو محفوظ رکھتے ہیں جو نبی کریم صلی اللہ علیہ وسلم نے تین چیزوں کے درمیان بتایا: فرشتے نور سے، جن بے دھوئیں آگ سے، اور انسان اسی چیز سے جس کا تمہیں بتایا گیا۔ جس نے انکار کیا وہ دوسری چیز سے بنایا گیا تھا۔",
      [Q('18:50'), { work: 'Ṣaḥīḥ Muslim', loc: '2996', degree: 'sahih' }, { work: 'Sunan al-Tirmidhī', loc: 'on the three creations', degree: 'hasan' }],
      {
        ref: 'Qur’an 18:50',
        arabic: 'إِلَّآ إِبۡلِيسَ كَانَ مِنَ ٱلۡجِنِّ فَفَسَقَ عَنۡ أَمۡرِ رَبِّهِۦ',
        english: '“Except Iblīs: he was of the jinn, and he broke away from the command of his Lord.”',
      },
    ),
  ],
  leftOut: [
    {
      claim: 'That Iblīs was an angel, or a fallen angel, or once the chief of the angels.',
      reason: 'The Qur’an states in 18:50 that he was of the jinn. The reports calling him an angel are contradicted by the verse, and Ibn Kathīr resolves it the same way.',
    },
    {
      claim: 'That Adam named every animal and bird in a garden, species by species, as a display.',
      reason: 'The verses say "the names, all of them" and set them out, but they do not list what was named. Ibn Kathīr mentions the opinions of the early authorities and does not settle them. We narrate the fact and not the inventory.',
    },
    {
      claim: 'That Iblīs was ordered to prostrate and refused, and was then questioned about his lineage or his origin in detail.',
      reason: 'The dialogue about fire and clay is in 7:12 and 38:76, but the exchanges the storytellers add, about his name, his former rank, and his service among the angels, are not in the Qur’an or the Two Ṣaḥīḥs. He refuses in Night IV, where the questioning belongs.',
    },
    {
      claim: 'What exactly was set before the angels, and whether it was every creature or a selection.',
      reason: 'The text says the named things were set before them. It does not identify them, and no ṣaḥīḥ report does either.',
    },
  ],
}


const adam4: Chapter = {
  id: 'adam-4',
  title: 'The Refusal',
  kicker: 'Night IV',
  tint: ['#0A0708', '#1D1210'],
  scenes: [
    scene(
      'adam-refusal',
      'adam-refusal.png',
      'A level field of pale light, and one tall column of dark smoke standing upright at its edge',
      'What are you',
      'The question comes three ways in the Qur’an, and each way closes a different door. What prevented you from bowing? Were you proud, or were you one of the high ones? And in another place: what made you refuse to bow to what I made with My own two hands? None of them invite an excuse. They only invite an answer, and an answer is what he gives.',
      "قرآن میں یہ سوال تین طرح سے آیا ہے، اور ہر طرح ایک الگ دروازہ بند کرتی ہے۔ کس چیز نے تمہیں سجدے سے روکا؟ کیا تم نے تکبر کیا، یا تم بلند مرتبہ لوگوں میں سے تھے؟ اور دوسری جگہ: تجھے کس چیز نے اس کے آگے جھکنے سے روکا جسے میں نے اپنے دونوں ہاتھوں سے بنایا؟ ان میں سے کوئی سوال بہانہ نہیں مانگتا۔ وہ صرف جواب مانگتے ہیں، اور وہ جواب دیتا ہے۔",
      [Q('7:12'), Q('38:75'), Q('15:32')],
      {
        ref: 'Qur’an 38:75',
        arabic: 'قَالَ يَٰٓإِبۡلِيسُ مَا مَنَعَكَ أَن تَسۡجُدَ لِمَا خَلَقۡتُ بِيَدَىَّۖ أَسۡتَكۡبَرۡتَ أَمۡ كُنتَ مِنَ ٱلۡعَالِينَ',
        english: '“Iblīs, what prevented you from bowing to what I created with My own two hands? Were you proud, or were you of the high ones?”',
      },
    ),
    scene(
      'adam-ink',
      'adam-ink.png',
      'A wall of black cloud pressing down over a thin strip of lit horizon',
      'The comparison',
      'His answer is the first argument in the story, and it is an argument by comparison. You made me of fire, and him of clay. Fire is finer than clay. Therefore I am better. He answers a command with a syllabus. And he is not asked what the two are made of; the two are made by the same hands. Every error in the nights that follow starts here, in the small step from what a thing is made of to what it is worth.',
      "اس کا جواب کہانی کی پہلی دلیل ہے، اور یہ موازنے کی دلیل ہے۔ تو نے مجھے آگ سے بنایا، اور اسے مٹی سے۔ آگ مٹی سے اعلیٰ ہے۔ پس میں بہتر ہوں۔ وہ حکم کا جواب نصاب سے دیتا ہے۔ اور اس سے یہ نہیں پوچھا گیا کہ وہ دونوں کس چیز سے بنے ہیں؛ وہ دونوں ایک ہی ہاتھوں سے بنے ہیں۔ آنے والی راتوں کی ہر غلطی یہیں سے شروع ہوتی ہے، اس چھوٹے قدم سے جہاں یہ دیکھا جاتا ہے کہ چیز کس سے بنی ہے، نہ کہ وہ کیا ہے۔",
      [Q('7:12'), Q('38:76'), Q('15:33'), Q('17:61')],
      {
        ref: 'Qur’an 7:12',
        arabic: 'قَالَ أَنَا۠ خَيۡرٞ مِّنۡهُ خَلَقۡتَنِي مِن نَّارٖ وَخَلَقۡتَهُۥ مِن طِينٖ',
        english: '“I am better than him. You created me from fire, and You created him from clay.”',
      },
    ),
    scene(
      'adam-departure',
      'adam-departure.png',
      'One thin streak of ember falling away across a vast black plain, a seam of pale light high above',
      'Get out',
      'The answer to that is not a debate. It is a dismissal, three times over, in words that get shorter and heavier. Get down from here, for it is not for you to be proud in it. Then: get out, disgraced and driven away. And in a third place: get out from here, for you are outcast. The sentence pronounced over him is the same word the angels were told earlier, and in his mouth it is the opposite of what it means: a going down, not a being lifted.',
      "اس کا جواب کوئی بحث نہیں۔ یہ ایک جلاوطنی ہے، تین بار، الفاظ میں جو چھوٹے اور بھاری ہوتے جاتے ہیں۔ یہاں سے اتر، کیونکہ یہاں تیرا تکبر کرنا نہیں ہے۔ پھر: نکل، ذلیل اور ٹھکرائے ہوئے۔ اور تیسری جگہ: یہاں سے نکل، کیونکہ تو راندہ ہوا ہے۔ اس پر جو فیصلہ ہوا وہ وہی لفظ ہے جو اس سے پہلے فرشتوں کو کہا گیا تھا، اور اس کے منہ میں وہ اس کے برعکس ہے: نیچے جانا، نہ کہ اٹھایا جانا۔",
      [Q('7:13'), Q('15:34'), Q('38:77'), Q('7:18')],
      {
        ref: 'Qur’an 7:13',
        arabic: 'قَالَ فَٱهۡبِطۡ مِنۡهَا فَمَا يَكُونُ لَكَ أَن تَتَكَبَّرَ فِيهَا فَٱخۡرُجۡ إِنَّكَ مِنَ ٱلصَّٰغِرِينَ',
        english: '“Get down from here. It is not for you to be proud in it. So get out: you are among the humiliated.”',
      },
    ),
    scene(
      'adam-road',
      'adam-road.png',
      'A single straight pale road running to a dark vanishing point across a black plain',
      'Respite',
      'Then the creature does the thing that makes him dangerous rather than merely wrong. He does not curse, and he does not sulk. He asks for time. Let me live until the day they are raised. And it is granted, down to a fixed term that is not revealed to him: until the Day of the Appointed Time. He was not forgiven. He was permitted. The difference between those two is the whole of the middle of this season.',
      "پھر وہ مخلوق وہ کام کرتی ہے جو اسے محض غلط سے زیادہ خطرناک بناتا ہے۔ وہ گالی نہیں دیتا، اور وہ منہ نہیں لٹکاتا۔ وہ وقت مانگتا ہے۔ مجھے اس دن تک مہلت دے جب وہ اٹھائے جائیں گے۔ اور اسے دے دی جاتی ہے، ایک مقررہ مدت تک جو اسے بتائی نہیں جاتی: جس دن کا وقت مقرر ہے۔ اسے معاف نہیں کیا گیا۔ اسے اجازت دی گئی۔ ان دونوں کے درمیان فرق اس سیزن کا پورا درمیان ہے۔",
      [Q('7:14'), Q('7:15'), Q('15:36'), Q('15:37'), Q('15:38'), Q('38:79'), Q('38:80')],
      {
        ref: 'Qur’an 15:36',
        arabic: 'قَالَ رَبِّ فَأَنظِرۡنِيٓ إِلَىٰ يَوۡمِ يُبۡعَثُونَ',
        english: '“My Lord, give me respite until the day they are raised.”',
      },
    ),
    scene(
      'adam-dunes',
      'dunes.png',
      'Dark dunes receding into haze at night',
      'The straight path, watched',
      'And then he says what he intends to do with the time, and it is the most chilling speech in the Qur’an because of how honest it is. Because You have led me astray, I will sit in wait for them, on Your straight path. From before them, behind them, on their right and on their left. He names the four approaches because he does not intend to attack the road. He intends to stand beside it, at every side, and make it look less certain than it is. And then he admits the exception in the same breath: all of them, except Your sincere servants.',
      "اور پھر وہ بتاتا ہے کہ اس وقت کے ساتھ وہ کیا کرنا چاہتا ہے، اور یہ قرآن کی سب سے ہولناک تقریر ہے، اس کے صاف ہونے کی وجہ سے۔ چونکہ تو نے مجھے گمراہ کیا، میں تیرے سیدھے راستے پر بیٹھ کر ان کی تاک میں رہوں گا۔ ان کے آگے سے، پیچھے سے، دائیں سے اور بائیں سے۔ وہ چاروں طرف نام لے کر بتاتا ہے کیونکہ وہ راستے پر حملہ نہیں کرنا چاہتا۔ وہ راستے کے ہر کنارے پر کھڑا ہو کر اسے اس سے کم یقینی دکھانا چاہتا ہے۔ اور پھر وہ اسی سانس میں اپنا استثنا بھی کہہ دیتا ہے: سب کو، سوائے تیرے خالص بندوں کے۔",
      [Q('7:16'), Q('7:17'), Q('15:39'), Q('15:40'), Q('38:82'), Q('38:83')],
      {
        ref: 'Qur’an 7:16',
        arabic: 'قَالَ فَبِمَآ أَغۡوَيۡتَنِي لَأَقۡعُدَنَّ لَهُمۡ صِرَٰطَكَ ٱلۡمُسۡتَقِيمَ',
        english: '“Because You have led me astray, I will sit in wait for them on Your straight path.”',
      },
    ),
    scene(
      'adam-barren',
      'adam-barren.png',
      'Dark wet earth stretching to a low horizon, with one shallow hollow prepared in it',
      'No authority',
      'And the answer to that speech is not a threat. It is a limit, and it is the most important sentence in the season. You have no authority over My servants, except those who follow you of their own choosing. He was given time, not power. Every whisper he will ever make has to be accepted by someone before it can act. The road stays straight. What he can do is stand beside it and talk.',
      "اور اس تقریر کا جواب کوئی دھمکی نہیں۔ یہ ایک حد ہے، اور یہ سیزن کا سب سے اہم جملہ ہے۔ میرے بندوں پر تیرا کوئی اختیار نہیں، سوائے ان کے جو اپنی مرضی سے تیری پیروی کریں۔ اسے وقت دیا گیا، طاقت نہیں۔ اس کی ہر وسوسہ کسی نہ کسی نے قبول کرنا ہے تب ہی وہ کام کر سکتا ہے۔ راستہ سیدھا ہی رہتا ہے۔ وہ صرف اتنا کر سکتا ہے کہ کنارے پر کھڑا ہو کر بات کرے۔",
      [Q('15:42'), Q('17:65'), Q('7:27')],
      {
        ref: 'Qur’an 15:42',
        arabic: 'إِنَّ عِبَادِي لَيۡسَ لَكَ عَلَيۡهِمۡ سُلۡطَٰنٌ إِلَّا مَنِ ٱتَّبَعَكَ مِنَ ٱلۡغَاوِينَ',
        english: '“Over My servants you have no authority, except those who follow you, of the astray.”',
      },
    ),
  ],
  leftOut: [
    {
      claim: 'That Iblīs was the chief of the angels, or that he had served for thousands of years and had been called by another name.',
      reason: 'Not in the Qur’an or the Two Ṣaḥīḥs, and 18:50 states he was of the jinn. We narrate the refusal and the respite, not the career invented for him before it.',
    },
    {
      claim: 'That his request for respite was a bargain, a deal offered or an argument won.',
      reason: 'The verses have him ask and the request be granted to a fixed term. No exchange is described. Reading a bargain into it is the storytellers’ addition, and it makes him a rival rather than a permitted creature.',
    },
    {
      claim: 'That he entered Adam and Hawwa in the form of a serpent, or spoke through an animal.',
      reason: 'The serpent is not in the Qur’an and not in the Two Ṣaḥīḥs. The Qur’an says he whispered, and that is all it says.',
    },
    {
      claim: 'The precise location he was cast down to, or the hill, or the sea.',
      reason: 'Given in later narratives and in no ṣaḥīḥ report. The verses say he was sent down and say nothing about where.',
    },
  ],
}


const adam5: Chapter = {
  id: 'adam-5',
  title: 'The Garden and the Tree',
  kicker: 'Night V',
  tint: ['#080A09', '#181710'],
  scenes: [
    scene(
      'adam-garden',
      'adam-garden.png',
      'A dark garden before dawn, trees layered from shadow into warm light, a pale path running between them',
      'Dwell',
      'The command that begins this night is not a warning. It is a gift, and it is generous: dwell, you and your wife, in the garden, and eat from it freely, wherever you wish, as much as you wish. Two verses give it, one to him alone and one to the two of them together. Neither of them is told to earn it. Before the first prohibition in this story there is an abundance, and the order matters.',
      "اس رات کا آغاز کرنے والا حکم کوئی تنبیہ نہیں۔ یہ ایک عطیہ ہے، اور وہ فراخ ہے: تم اور تمہاری بیوی جنت میں رہو، اور اس میں سے جہاں سے چاہو، جتنا چاہو کھاؤ۔ دو آیتیں یہ دیتی ہیں، ایک اکیلا اس کے لیے اور ایک دونوں کے لیے۔ ان میں سے کسی کو یہ نہیں کہا گیا کہ اسے کمایا جائے۔ اس کہانی کی پہلی ممانعت سے پہلے ایک فراخی ہے، اور ترتیب اہم ہے۔",
      [Q('2:35'), Q('7:19')],
      {
        ref: 'Qur’an 2:35',
        arabic: 'وَقُلۡنَا يَٰٓـَٔادَمُ ٱسۡكُنۡ أَنتَ وَزَوۡجُكَ ٱلۡجَنَّةَ وَكُلَا مِنۡهَا رَغَدًا حَيۡثُ شِئۡتُمَا وَلَا تَقۡرَبَا هَٰذِهِ ٱلشَّجَرَةَ فَتَكُونَا مِنَ ٱلظَّٰلِمِينَ',
        english: '“Dwell, you and your wife, in the garden, and eat from it freely wherever you wish. But do not come near this tree, or you will be of the wrongdoers.”',
      },
    ),
    scene(
      'adam-light',
      'adam-light.png',
      'A wide field of soft light falling across dark ground',
      'One tree, and the word near',
      'Then the one prohibition, and it is not a fence around a fruit. Do not come near this tree. Not do not eat: do not come near. A boundary is drawn wider than the thing itself, and every later command in the Qur’an that keeps people from ruin is drawn the same way, with a margin between the person and the edge. And the sentence ends on a word that is not about punishment: you would be of the wrongdoers, those who have wronged themselves.',
      "پھر ایک ممانعت، اور یہ کسی پھل کے گرد باڑ نہیں۔ اس درخت کے قریب نہ جاؤ۔ کھاؤ نہیں نہیں، قریب نہ جاؤ۔ حد خود اس چیز سے زیادہ وسیع کھینچی گئی ہے، اور قرآن میں بعد میں آنے والا ہر حکم جو لوگوں کو تباہی سے بچاتا ہے اسی طرح کھینچا گیا ہے، شخص اور کنارے کے درمیان ایک فاصلہ رکھ کر۔ اور جملہ ایک ایسے لفظ پر ختم ہوتا ہے جو سزا کا نہیں: تم ظالموں میں سے ہو جاؤ گے، یعنی اپنے آپ پر ظلم کرنے والوں میں سے۔",
      [Q('2:35'), Q('7:19')],
      {
        ref: 'Qur’an 7:19',
        arabic: 'وَلَا تَقۡرَبَا هَٰذِهِ ٱلشَّجَرَةَ فَتَكُونَا مِنَ ٱلظَّٰلِمِينَ',
        english: '“And do not come near this tree, or you will be of the wrongdoers.”',
      },
    ),
    scene(
      'adam-threshold',
      'adam-threshold.png',
      'A bare dark tree trunk at the edge of the frame, no leaves and no fruit, with empty ground beside it',
      'The tree is not named',
      'Notice what the Qur an refuses to tell us. The most consequential object in this story is never identified. Not wheat, not a vine, not a fig. This tree, and no more. And the refusal is not an oversight, because the command is drawn around a margin rather than around a fruit. What matters is not what was on it but what was said about it, and the text keeps our eyes there by leaving everything else out.',
      "غور کریں کہ قرآن ہمیں کیا بتانے سے انکار کرتا ہے۔ اس کہانی کی سب سے اہم چیز کا نام کبھی نہیں بتایا جاتا۔ نہ گندم، نہ انگور، نہ انجیر۔ یہ درخت، بس۔ اور یہ انکار کوئی کوتاہی نہیں، کیونکہ حکم کسی پھل کے گرد نہیں بلکہ ایک فاصلے کے گرد کھینچا گیا ہے۔ اہم یہ نہیں کہ اس پر کیا تھا، اہم یہ ہے کہ اس کے بارے میں کیا کہا گیا، اور متن باقی سب چھوڑ کر ہماری نظریں وہیں رکھتا ہے۔",
      [Q('2:35'), Q('7:19'), { work: 'Tafsīr Ibn Kathīr', loc: 'on 2:35', degree: 'tafsir' }],
      {
        ref: 'Qur’an 7:19',
        arabic: 'وَلَا تَقۡرَبَا هَٰذِهِ ٱلشَّجَرَةَ فَتَكُونَا مِنَ ٱلظَّٰلِمِينَ',
        english: '“And do not come near this tree, or you will be of the wrongdoers.”',
      },
    ),
    scene(
      'adam-refusal',
      'adam-refusal.png',
      'A level field of pale light with one tall column of dark smoke standing at its edge',
      'The enemy, named',
      'Before any whisper is described, the Qur’an names the position. And We said: Adam, this is an enemy to you and to your wife, so do not let him drive you both out of the garden, and you become miserable. That is the whole sentence. Not a monster, not a serpent, not a shape in the dark. An enemy, announced in advance, with his tactic named in the same breath: he wants the two of them outside. The warning is given before there is anything to be warned against.',
      "کوئی بھی وسوسہ بیان کرنے سے پہلے، قرآن حیثیت واضح کرتا ہے۔ اور ہم نے کہا: اے آدم، یہ تیرا اور تیری بیوی کا دشمن ہے، اس لیے وہ تم دونوں کو جنت سے نہ نکال دے، ورنہ تم مشقت میں پڑ جاؤ گے۔ پورا جملہ یہی ہے۔ کوئی بھوت نہیں، کوئی سانپ نہیں، اندھیرے میں کوئی شکل نہیں۔ ایک دشمن، پہلے سے بتا دیا گیا، اور اسی سانس میں اس کا حربہ بھی بتا دیا گیا: وہ دونوں کو باہر دیکھنا چاہتا ہے۔ جس چیز سے ڈرایا جا رہا ہے اس کے وجود میں آنے سے پہلے ڈرایا جا چکا ہے۔",
      [Q('20:117'), Q('7:22'), Q('2:36')],
      {
        ref: 'Qur’an 20:117',
        arabic: 'فَقُلۡنَا يَٰٓـَٔادَمُ إِنَّ هَٰذَا عَدُوّٞ لَّكَ وَلِزَوۡجِكَ فَلَا يُخۡرِجَنَّكُمَا مِنَ ٱلۡجَنَّةِ فَتَشۡقَىٰٓ',
        english: '“So We said: Adam, this is an enemy to you and to your wife, so do not let him drive you both out of the garden, and you become miserable.”',
      },
    ),
    scene(
      'adam-earth',
      'adam-earth.png',
      'Dark earth broken open, rich and layered, lit by a low pale light',
      'Nothing to want',
      'And then the verses do something quietly devastating. They list what he has: no hunger, no nakedness, no thirst, no sun. Four needs, all met, all guaranteed in advance. So when the whisper comes offering something better, there is nothing missing to fill. That is the first fact of the fall, and it is easy to miss behind the drama of the tree: the offer was made to a man who already had enough, which is why it had to be a lie about what he lacked rather than a truth about what he wanted.',
      "اور پھر آیتیں ایک خاموشی سے تباہ کن کام کرتی ہیں۔ وہ گنتی ہیں جو اس کے پاس ہے: نہ بھوک، نہ برہنگی، نہ پیاس، نہ دھوپ۔ چار ضرورتیں، سب پوری، سب پہلے سے ضمانت شدہ۔ تو جب وسوسہ کچھ بہتر دینے کی پیشکش کرتا ہے، تو بھرنے کے لیے کچھ کمی نہیں۔ یہ زوال کی پہلی حقیقت ہے، اور درخت کے ڈرامے کے پیچھے اسے کھو دینا آسان ہے: پیشکش ایک ایسے شخص سے کی گئی جس کے پاس پہلے ہی کافی تھا، اسی لیے اسے جھوٹ بننا پڑا کہ اس کے پاس کیا نہیں ہے، نہ کہ سچ کہ وہ کیا چاہتا ہے۔",
      [Q('20:118'), Q('20:119'), Q('15:40')],
      {
        ref: 'Qur’an 20:118',
        arabic: 'إِنَّ لَكَ أَلَّا تَجُوعَ فِيهَا وَلَا تَعۡرَىٰ',
        english: '“You have in it that you neither hunger nor become naked.”',
      },
    ),
  ],
  leftOut: [
    {
      claim: 'What the tree was: wheat, or the grape, or figs, or the tree of knowledge.',
      reason: 'The Qur’an calls it "this tree" and gives no species. The identification is later narrative, and Ibn Kathīr treats the attempts as speculation. Naming it would add detail the text deliberately withholds.',
    },
    {
      claim: 'That Iblīs entered the garden disguised, or came in the form of a serpent, or spoke through an animal.',
      reason: 'Not in the Qur’an and not in the Two Ṣaḥīḥs. The verses describe whispering and nothing about the manner of entry.',
    },
    {
      claim: 'That Hawwa was the one who ate first, and then gave to Adam.',
      reason: 'This is not what the Qur’an says. It says the two of them were addressed together, and the two of them ate, and it never assigns the greater blame to her. The narrative that does is not Qur’anic and produced centuries of harm.',
    },
    {
      claim: 'That the garden was on earth, in a particular region, or that its rivers correspond to known rivers.',
      reason: 'Given in later geography and in no ṣaḥīḥ report. The verses place it where it is placed and say nothing of a location.',
    },
  ],
}


const adam6: Chapter = {
  id: 'adam-6',
  title: 'The Fall',
  kicker: 'Night VI',
  tint: ['#0A0809', '#1C1210'],
  scenes: [
    scene(
      'adam-threshold',
      'adam-threshold.png',
      'A bare dark tree trunk at the edge of the frame, with empty dark ground opening beside it',
      'He swore',
      'The whisper arrives in two sentences and both of them are false, and the second is worse than the first. Eat from this tree and you become angels, or you live forever. Then comes the part that makes the story land: he swore to them. He did not merely suggest. He took an oath. And the Qur’an records what they saw when they looked at him, which was not a monster. A well-wisher. That is the whole method, and it has not changed since.',
      "وسوسہ دو جملوں میں آتا ہے اور دونوں جھوٹے ہیں، اور دوسرا پہلے سے بدتر ہے۔ اس درخت سے کھاؤ تو تم فرشتے بن جاؤ گے، یا ہمیشہ رہو گے۔ پھر وہ حصہ آتا ہے جو کہانی کو جما دیتا ہے: اس نے ان کے سامنے قسم کھائی۔ اس نے محض مشورہ نہیں دیا۔ اس نے حلف لیا۔ اور قرآن لکھ دیتا ہے کہ جب انہوں نے اسے دیکھا تو کیا سمجھا، اور وہ کوئی بھوت نہیں تھا۔ ایک خیر خواہ۔ طریقہ یہی ہے، اور آج تک یہی ہے۔",
      [Q('7:20'), Q('7:21'), Q('20:120')],
      {
        ref: 'Qur’an 7:21',
        arabic: 'وَقَاسَمَهُمَآ إِنِّي لَكُمَا لَمِنَ ٱلنَّٰصِحِينَ',
        english: '“And he swore to them both: I am, to you, among the sincere advisers.”',
      },
    ),
    scene(
      'adam-garden',
      'adam-garden.png',
      'A dark garden before dawn, trees layered from shadow into warm light',
      'The promise was the oldest one',
      'Look closely at what he offered, because it was not a fruit. It was immortality and it was sovereignty, two things the first man had never been asked to want. And that is the same offer put to him again in every generation, and it is the reason the story is told as the origin of the human situation rather than as an anecdote about a garden. The first temptation was not to be wicked. It was to be more than he had been made to be.',
      "غور کریں کہ اس نے کیا پیش کیا، کیونکہ یہ کوئی پھل نہیں تھا۔ یہ لافانیت تھی اور یہ بادشاہی تھی، دو چیزیں جنہیں پہلے انسان سے کبھی نہیں کہا گیا تھا کہ وہ چاہے۔ اور یہی وہ پیشکش ہے جو اسے ہر نسل میں دوبارہ کی جاتی ہے، اور یہی وجہ ہے کہ یہ کہانی کسی باغی واقعے کی طرح نہیں بلکہ انسانی حالت کی ابتدا کی طرح سنائی جاتی ہے۔ پہلا وسوسہ بدکار ہونے کا نہیں تھا۔ یہ اس سے زیادہ ہونے کا تھا جس کے لیے اسے بنایا گیا تھا۔",
      [Q('7:20'), Q('20:120'), Q('7:27')],
      {
        ref: 'Qur’an 20:120',
        arabic: 'فَوَسۡوَسَ إِلَيۡهِ ٱلشَّيۡطَٰنُ قَالَ يَٰٓـَٔادَمُ هَلۡ أَدُلُّكَ عَلَىٰ شَجَرَةِ ٱلۡخُلۡدِ وَمُلۡكٖ لَّا يَبۡلَىٰ',
        english: '“Then Shayṭān whispered to him: Adam, shall I show you the tree of immortality, and a kingdom that does not decay?”',
      },
    ),
    scene(
      'adam-hollow',
      'adam-hollow.png',
      'A dark hollow opened in the earth, its rim lit, the inside unseen',
      'One slip, not a campaign',
      'And then the verse that refuses to make a drama of it. He caused them to slip. Not conquered, not seduced, not dragged. Slipped. A single event, on ground they were already standing on, in a place they were already safe. And the verse does not linger there, because the Qur’an is not interested in the mechanics of the failure. It is interested in what happens next, and the next word is the one that matters: when they tasted it.',
      "اور پھر وہ آیت جو اسے ڈرامہ بنانے سے انکار کرتی ہے۔ اس نے ان دونوں کو پھسلا دیا۔ فتح نہیں، مسحور نہیں، گھسیٹا نہیں۔ پھسلایا۔ ایک واقعہ، اسی زمین پر جہاں وہ پہلے سے کھڑے تھے، اسی جگہ جہاں وہ پہلے سے محفوظ تھے۔ اور آیت وہیں نہیں رکتی، کیونکہ قرآن کو ناکامی کی تفصیل سے دلچسپی نہیں۔ اسے اس سے دلچسپی ہے کہ آگے کیا ہوتا ہے، اور اگلا لفظ وہی ہے جو اہم ہے: جب انہوں نے اس کا ذائقہ چکھا۔",
      [Q('2:36'), Q('7:22'), Q('20:121')],
      {
        ref: 'Qur’an 2:36',
        arabic: 'فَأَزَلَّهُمَا ٱلشَّيۡطَٰنُ عَنۡهَا فَأَخۡرَجَهُمَا مِمَّا كَانَا فِيهِ',
        english: '“So Shayṭān caused them both to slip from it, and brought them out of what they had been in.”',
      },
    ),
    scene(
      'adam-leaf',
      'adam-leaf.png',
      'Broad leaves fallen and overlapping on dark ground, lit from one side',
      'They covered themselves',
      'And the thing that happened in the first moment after was not defiance. It was shame, and then it was work. Their covering was gone and they began to put leaves over themselves, one over another, in the garden. The Qur’an says they had been clothed, and the clothing was taken, and their response was to cover rather than to hide from each other. That is the first human act recorded after the fall, and it is not a sin. It is decency arriving in the wreckage.',
      "اور پہلے لمحے کے بعد جو ہوا وہ سرکشی نہیں تھی۔ یہ شرم تھی، اور پھر یہ محنت تھی۔ ان کا لباس جاتا رہا اور وہ اپنے اوپر پتے رکھنے لگے، ایک کے بعد دوسرا، جنت میں۔ قرآن کہتا ہے کہ وہ لباس پہنے ہوئے تھے، اور لباس لے لیا گیا، اور ان کا جواب یہ تھا کہ ایک دوسرے سے چھپنے کے بجائے ڈھانپ لیں۔ یہ زوال کے بعد پہلا انسانی فعل ہے، اور یہ گناہ نہیں۔ یہ ملبے میں آئی ہوئی شرم ہے۔",
      [Q('7:22'), Q('20:121'), Q('7:27')],
      {
        ref: 'Qur’an 7:22',
        arabic: 'فَلَمَّا ذَاقَا ٱلشَّجَرَةَ بَدَتۡ لَهُمَا سَوۡءَٰتُهُمَا وَطَفِقَا يَخۡصِفَانِ عَلَيۡهِمَا مِن وَرَقِ ٱلۡجَنَّةِ',
        english: '“When they tasted the tree, their shame became visible to them, and they began to cover themselves with leaves of the garden.”',
      },
    ),
    scene(
      'adam-barren',
      'adam-barren.png',
      'Dark wet earth stretching to a low horizon, with one shallow hollow prepared in it',
      'And He called to them',
      'Then the sentence the whole night was arranged to reach. Their Lord called to them. Not after a silence, not after a formal judgement was drawn up, not from a distance. Called. And what He called was a question that already contained the answer: did I not forbid you that tree, and did I not tell you this one is your clear enemy? He is asking them to say it themselves. And the Qur’an, having recorded the failure in full, records what comes next in three words that are not about them at all: then his Lord chose him.',
      "پھر وہ جملہ جس تک پوری رات ترتیب دی گئی تھی۔ ان کے رب نے انہیں پکارا۔ کسی خاموشی کے بعد نہیں، کوئی باقاعدہ فیصلہ لکھے جانے کے بعد نہیں، دور سے نہیں۔ پکارا۔ اور جو پکارا وہ ایک سوال تھا جس میں جواب پہلے سے موجود تھا: کیا میں نے تمہیں اس درخت سے منع نہیں کیا، اور کیا میں نے تمہیں نہیں کہا کہ یہ تمہارا کھلا دشمن ہے؟ وہ انہی سے کہلوایا جا رہا ہے۔ اور قرآن نے ناکامی پوری طرح لکھ کر جو اگلا لکھا وہ تین لفظ ہیں جو ان کے بارے میں ہی نہیں: پھر اس کے رب نے اسے چن لیا۔",
      [Q('7:22'), Q('2:37'), Q('20:122')],
      {
        ref: 'Qur’an 7:22',
        arabic: 'وَنَادَىٰهُمَا رَبُّهُمَآ أَلَمۡ أَنۡهَكُمَا عَن تِلۡكُمَا ٱلشَّجَرَةِ وَأَقُل لَّكُمَآ إِنَّ ٱلشَّيۡطَٰنَ لَكُمَا عَدُوّٞ مُّبِينٞ',
        english: '“And their Lord called to them: did I not forbid you that tree, and did I not say to you that Shayṭān is a clear enemy to you?”',
      },
    ),
  ],
  leftOut: [
    {
      claim: 'That the eating was sexual, and the tree was desire, and the fall was the discovery of the body.',
      reason: 'Not in the Qur’an. The text says they tasted the tree, that their shame became visible, and that they covered. Reading the fruit as sexual knowledge is later material from outside this tradition, and it changes the story from a failure of restraint into a doctrine about the body.',
    },
    {
      claim: 'That Adam was driven out in anger, or that the expulsion was final and without a way back.',
      reason: 'The verses say he was chosen, his repentance was accepted, and he was guided, before the descent is even narrated. The leaving is real and the mercy precedes it. Night VII carries that.',
    },
    {
      claim: 'That Shayṭān was present in the garden, or that the whisper was heard with the ears.',
      reason: 'The Qur’an says he whispered. It describes no entrance, no form, no audience. The verses, and the warning of 20:117 that he is an enemy, are the whole of what is given.',
    },
    {
      claim: 'The exact sequence of the covering, the exact number of leaves, or the tree the leaves came from.',
      reason: 'Detail invented to fill a silence. The text says leaves of the garden, and stops.',
    },
  ],
}


const adam7: Chapter = {
  id: 'adam-7',
  title: 'The Word He Was Taught',
  kicker: 'Night VII',
  tint: ['#080A0B', '#151310'],
  scenes: [
    scene(
      'adam-word',
      'adam-word.png',
      'A single narrow shaft of pale light falling through total darkness onto bare dark earth',
      'He was given the words',
      'The verse does not say Adam found the words, or thought of them, or composed a prayer that was accepted. It says he received them. They were put in front of him at the worst moment of his life by the one he had just disobeyed, and they were the only reason anything could be said afterwards. Whatever repentance is in this story, it began as a gift, and the very first thing that happens after the fall is teaching.',
      "آیت یہ نہیں کہتی کہ آدم نے یہ الفاظ ڈھونڈے، یا سوچے، یا کوئی دعا لکھی جو قبول ہو گئی۔ یہ کہتی ہے کہ اسے یہ الفاظ ملے۔ انہیں اس کی زندگی کے بدترین لمحے میں اسی ذات نے سامنے رکھا جس کی اس نے ابھی نافرمانی کی تھی، اور یہی واحد وجہ تھی کہ اس کے بعد کچھ کہا جا سکا۔ اس کہانی میں توبہ کچھ بھی ہو، وہ ایک عطیے کے طور پر شروع ہوئی، اور زوال کے بعد سب سے پہلے جو ہوا وہ تعلیم تھی۔",
      [Q('2:37')],
      {
        ref: 'Qur’an 2:37',
        arabic: 'فَتَلَقَّىٰٓ ءَادَمُ مِن رَّبِّهِۦ كَلِمَٰتٖ فَتَابَ عَلَيۡهِۚ إِنَّهُۥ هُوَ ٱلتَّوَّابُ ٱلرَّحِيمُ',
        english: '“Then Adam received words from his Lord, and He turned to him in mercy. He is the Ever Returning, the Merciful.”',
      },
    ),
    scene(
      'adam-dawn',
      'adam-dawn.png',
      'A wide horizon at first light graded from indigo through ash to a warm band of light on the earth',
      'And what the words were',
      'The words are given to us, and they are two of them, and they are the shortest and heaviest sentence in the whole season. Our Lord, we have wronged ourselves. And if You do not forgive us, and have mercy on us, we will surely be among the losers. Look at who is speaking. Not a serpent, not a woman, not one person passing it to another. Both of them, saying it together, taking it between them with no blame distributed.',
      "یہ الفاظ ہمیں دے دیے گئے، اور وہ دو ہیں، اور وہ پورے سیزن کا مختصر اور سب سے بھاری جملہ ہیں۔ اے ہمارے رب، ہم نے اپنے آپ پر ظلم کیا۔ اور اگر تو نے ہمیں معاف نہ کیا اور ہم پر رحم نہ کیا، تو ہم یقیناً نقصان اٹھانے والوں میں سے ہو جائیں گے۔ دیکھیں کون کہہ رہا ہے۔ کوئی سانپ نہیں، کوئی عورت نہیں، کوئی شخص کسی دوسرے کو بات نہیں پکڑا رہا۔ دونوں، ساتھ ساتھ، الفاظ کو اپنے درمیان لے کر، اور الزام کہیں تقسیم نہیں ہوا۔",
      [Q('7:23'), Q('2:37')],
      {
        ref: 'Qur’an 7:23',
        arabic: 'قَالَا رَبَّنَا ظَلَمۡنَآ أَنفُسَنَا وَإِن لَّمۡ تَغۡفِرۡ لَنَا وَتَرۡحَمۡنَا لَنَكُونَنَّ مِنَ ٱلۡخَٰسِرِينَ',
        english: '“They both said: our Lord, we have wronged ourselves, and if You do not forgive us and have mercy on us, we will surely be among the losers.”',
      },
    ),
    scene(
      'adam-earth',
      'adam-earth.png',
      'Dark earth broken open and layered, lit by a low pale light',
      'Wronged ourselves',
      'And the confession is exact, which is why it is worth hearing slowly. They do not say we sinned against You. They say we wronged ourselves. The harm is stated where it actually landed, and the ones who did it are the ones naming it, without a defence and without a comparison to anyone else. That is what the Qur’an keeps calling tawbah: not an apology offered to avert a punishment, but a person finally describing the damage accurately in the presence of the one who can repair it.',
      "اور اعتراف بالکل درست ہے، اسی لیے اسے آہستہ سننا چاہیے۔ انہوں نے یہ نہیں کہا کہ ہم نے تیرے خلاف گناہ کیا۔ انہوں نے کہا کہ ہم نے اپنے آپ پر ظلم کیا۔ نقصان وہیں بتایا گیا جہاں وہ واقع ہوا تھا، اور جس نے کیا وہی اس کا نام لے رہا ہے، بغیر کسی صفائی کے اور بغیر کسی سے موازنے کے۔ قرآن اسی کو توبہ کہتا رہتا ہے: سزا ٹالنے کے لیے معافی مانگنا نہیں، بلکہ یہ کہ انسان آخرکار نقصان کو درست نام دے، اس ذات کی موجودگی میں جو اسے ٹھیک کر سکتی ہے۔",
      [Q('7:23'), Q('2:37')],
      {
        ref: 'Qur’an 7:23',
        arabic: 'رَبَّنَا ظَلَمۡنَآ أَنفُسَنَا',
        english: '“Our Lord, we have wronged ourselves.”',
      },
    ),
    scene(
      'adam-light',
      'adam-light.png',
      'A wide field of soft light falling across dark ground',
      'Chosen, not tolerated',
      'Now watch the order of the verbs in the verse that reports the outcome, because it is not the order anyone would write. He was chosen. His repentance was accepted. He was guided. Three things, and the first is not forgiveness but selection: he was picked out, at the lowest point, before he had done anything. And all of it is stated in one verse that runs past the failure without pausing on it. The fall is not the end of the story and it is not even the centre of it.',
      "اب اس آیت میں فعل کی ترتیب دیکھیں جو نتیجہ بتاتی ہے، کیونکہ یہ وہ ترتیب نہیں جو کوئی لکھتا۔ اسے چن لیا گیا۔ اس کی توبہ قبول کی گئی۔ اسے ہدایت دی گئی۔ تین چیزیں، اور پہلی معافی نہیں بلکہ انتخاب ہے: اسے سب سے نیچے کے مقام پر، کچھ کرنے سے پہلے چن لیا گیا۔ اور یہ سب ایک ہی آیت میں کہا گیا ہے جو ناکامی کو بغیر رکے پیچھے چھوڑ دیتی ہے۔ زوال کہانی کا انجام نہیں، اور مرکز بھی نہیں۔",
      [Q('20:122'), Q('2:37')],
      {
        ref: 'Qur’an 20:122',
        arabic: 'ثُمَّ ٱجۡتَبَٰهُ رَبُّهُۥ فَتَابَ عَلَيۡهِ وَهَدَىٰ',
        english: '“Then his Lord chose him, and turned to him in mercy, and guided him.”',
      },
    ),
    scene(
      'adam-guidance',
      'adam-guidance.png',
      'A worn pale path crossing a dark plain toward a distant band of warm light',
      'The promise that outlasts the door',
      'The season ends outside the garden, and it ends with a promise rather than a sentence. Go down, all of you, from here. Then, in the same breath: if guidance comes to you from Me, whoever follows My guidance will have no fear and will not grieve. And the other side of it is said too, plainly, because the Qur’an does not soften a warning to make a story end well: whoever turns away will have a cramped life and will be raised blind on the Day of Rising, and will ask why.',
      "سیزن باغ کے باہر ختم ہوتا ہے، اور یہ کسی سزا کے بجائے ایک وعدے پر ختم ہوتا ہے۔ تم سب یہاں سے اتر جاؤ۔ پھر اسی سانس میں: اگر تمہارے پاس میری طرف سے ہدایت آئے، تو جو میری ہدایت کی پیروی کرے گا اس پر نہ کوئی خوف ہوگا اور نہ وہ غمگین ہوں گے۔ اور دوسری طرف بھی صاف کہی گئی ہے، کیونکہ قرآن کہانی اچھی طرح ختم کرنے کے لیے تنبیہ کو نرم نہیں کرتا: جو منہ موڑے گا اس کی زندگی تنگ ہوگی اور قیامت کے دن وہ اندھا اٹھایا جائے گا، اور پوچھے گا کیوں۔",
      [Q('2:38'), Q('2:39'), Q('20:123'), Q('20:124')],
      {
        ref: 'Qur’an 2:38',
        arabic: 'فَإِمَّا يَأۡتِيَنَّكُم مِّنِّي هُدٗى فَمَن تَبِعَ هُدَايَ فَلَا خَوۡفٌ عَلَيۡهِمۡ وَلَا هُمۡ يَحۡزَنُونَ',
        english: '“If guidance comes to you from Me, whoever follows My guidance, no fear will be upon them, nor will they grieve.”',
      },
    ),
  ],
  leftOut: [
    {
      claim: 'That the words Adam received were a specific formula to be recited, with a set number of repetitions or a fixed time.',
      reason: 'The Qur’an gives the words themselves in 7:23 and calls them words from his Lord. It gives no instruction to recite them a set number of times, and no report in the Two Ṣaḥīḥs attaches a count. What is given is the content, and the content is the lesson.',
    },
    {
      claim: 'That Adam and Hawwa were sent to different places on earth, or that they were separated for a period and reunited at Arafat.',
      reason: 'Not in the Qur’an and not in the Two Ṣaḥīḥs. The verses send them down together, and the reunion narrative is later material. It also quietly reintroduces the idea that she was the cause, which the text refuses.',
    },
    {
      claim: 'That the descent was a punishment from which they were later released.',
      reason: 'The Qur’an reports the choosing, the acceptance and the guidance before it reports the descent. The leaving is the setting of the next act, not the sentence of a court.',
    },
    {
      claim: 'That this life is the punishment for the fall, and that every child is born owing a debt for it.',
      reason: 'The Qur’an says no soul bears the burden of another, and it gives the promise of guidance to whoever follows it, without a debt to be paid first. The inherited-guilt reading is not in the text.',
    },
  ],
}


const nuh1: Chapter = {
  id: 'nuh-1',
  title: 'The Long Call',
  kicker: 'Night I',
  tint: ['#08090A', '#191512'],
  scenes: [
    scene(
      'nuh-plain',
      'nuh-plain.png',
      'A vast dark plain under heavy cloud, small standing stones on the horizon',
      'Nine hundred and fifty',
      'The Qur’an gives the number plainly, and it is the only figure of its kind in the book. He stayed among them a thousand years, less fifty. Not a lifetime. Not a generation. Fifty years short of a millennium, in a place where the ground was already hard and the stones were already standing. And the verse does not present this as a marvel. It gives it as a duration, the way a record states a fact.',
      "قرآن یہ عدد صاف بتا دیتا ہے، اور یہ کتاب میں اپنی نوعیت کا واحد عدد ہے۔ وہ ان کے درمیان ہزار سال رہے، پچاس کم۔ ایک عمر نہیں۔ ایک نسل نہیں۔ ہزار سال سے پچاس کم، ایسی جگہ جہاں زمین پہلے ہی سخت تھی اور پتھر پہلے ہی کھڑے تھے۔ اور آیت اسے کوئی معجزہ بنا کر پیش نہیں کرتی۔ وہ اسے ایک مدت بتاتی ہے، جیسے کوئی ریکارڈ حقیقت بتاتا ہے۔",
      [Q('29:14')],
      {
        ref: 'Qur’an 29:14',
        arabic: 'وَلَقَدۡ أَرۡسَلۡنَا نُوحًا إِلَىٰ قَوۡمِهِۦ فَلَبِثَ فِيهِمۡ أَلۡفَ سَنَةٍ إِلَّا خَمۡسِينَ عَامٗا',
        english: '“And We sent Nūḥ to his people, and he stayed among them a thousand years less fifty.”',
      },
    ),
    scene(
      'nuh-rain',
      'nuh-rain.png',
      'Heavy rain falling through darkness onto already flooded ground',
      'Warn them',
      'Every form of the call opens the same way, and the mission is stated without ceremony: warn your people before a painful punishment comes to them. Not convince, not reason until they agree. Warn. And the Qur’an reports this same opening in five different surahs, which is its own kind of emphasis: this message was delivered, it was delivered plainly, and no one will be able to say at the end that they were not told.',
      "دعوت کی ہر شکل اسی طرح کھلتی ہے، اور مشن بغیر کسی تکلف کے بتا دیا جاتا ہے: اپنی قوم کو ڈرا اس سے پہلے کہ ان پر دردناک عذاب آ جائے۔ قائل کرنا نہیں، راضی کرنا نہیں۔ ڈرانا۔ اور قرآن یہی آغاز پانچ مختلف سورتوں میں بیان کرتا ہے، جو اپنے آپ میں ایک تاکید ہے: یہ پیغام پہنچا، صاف پہنچا، اور آخر میں کسی کو یہ کہنے کا موقع نہیں ملے گا کہ انہیں بتایا نہیں گیا تھا۔",
      [Q('71:1'), Q('71:2'), Q('11:25'), Q('7:59')],
      {
        ref: 'Qur’an 71:1',
        arabic: 'إِنَّآ أَرۡسَلۡنَا نُوحًا إِلَىٰ قَوۡمِهِۦٓ أَنۡ أَنذِرۡ قَوۡمَكَ مِن قَبۡلِ أَن يَأۡتِيَهُمۡ عَذَابٌ أَلِيمٞ',
        english: '“We sent Nūḥ to his people: warn your people before a painful punishment comes to them.”',
      },
    ),
    scene(
      'adam-light',
      'adam-light.png',
      'A wide field of soft light falling across dark ground',
      'Three things, and a promise',
      'And what the warning asks is not heroic. Worship God, be mindful of Him, and obey me. Then the promise: He will forgive you some of your sins, and give you respite to a named term. That is the offer, and it is almost modest. Not paradise first, not victory first. Forgiveness, and time. He is asking a people who have nothing to lose and everything to gain, and it is worth holding that in view for the rest of the night.',
      "اور یہ تنبیہ کوئی بہادری نہیں مانگتی۔ اللہ کی عبادت کرو، اس کا تقویٰ رکھو، اور میری اطاعت کرو۔ پھر وعدہ: وہ تمہارے کچھ گناہ معاف کر دے گا، اور تمہیں ایک مقررہ وقت تک مہلت دے گا۔ یہ ہے پیشکش، اور یہ تقریباً معمولی ہے۔ جنت پہلے نہیں، فتح پہلے نہیں۔ معافی، اور وقت۔ وہ ایسی قوم سے مانگ رہا ہے جس کے پاس کھونے کو کچھ نہیں اور پانے کو سب کچھ ہے، اور اسے پوری رات یاد رکھنے کے قابل ہے۔",
      [Q('71:3'), Q('71:4'), Q('11:26')],
      {
        ref: 'Qur’an 71:4',
        arabic: 'يَغۡفِرۡ لَكُم مِّن ذُنُوبِكُمۡ وَيُؤَخِّرۡكُمۡ إِلَىٰٓ أَجَلٖ مُّسَمًّى',
        english: '“He will forgive you some of your sins, and give you respite to a named term.”',
      },
    ),
    scene(
      'nuh-plain',
      'nuh-plain.png',
      'A vast dark plain under heavy cloud, small standing stones on the horizon',
      'They said the same three things',
      'And the answer is the answer every warner receives, because it is not really an answer to an argument. You are only a man like us. Only the lowest of us follow you. You have no superiority over us. We think you are lying. Three objections, and not one of them is about God. It is about the messenger’s standing and the followers’ worth, which means the case was never being tried on its merits.',
      "اور جواب وہی ہے جو ہر ڈرانے والے کو ملتا ہے، کیونکہ یہ دراصل کسی دلیل کا جواب نہیں۔ تم ہماری طرح ایک انسان ہو۔ صرف ہمارے پست لوگ تمہاری پیروی کرتے ہیں۔ تمہیں ہم پر کوئی برتری نہیں۔ ہمارے خیال میں تم جھوٹے ہو۔ تین اعتراضات، اور ایک بھی اللہ کے بارے میں نہیں۔ یہ پیغام لانے والے کی حیثیت اور پیروی کرنے والوں کی قدر کے بارے میں ہے، یعنی معاملہ کبھی اپنی حقیقت پر نہیں سنا گیا۔",
      [Q('11:27')],
      {
        ref: 'Qur’an 11:27',
        arabic: 'مَا نَرَىٰكَ إِلَّا بَشَرٗا مِّثۡلَنَا وَمَا نَرَىٰكَ ٱتَّبَعَكَ إِلَّا ٱلَّذِينَ هُمۡ أَرَاذِلُنَا بَادِيَ ٱلرَّأۡي',
        english: '“We see you as only a man like us, and only the lowest of us, acting on impulse, have followed you.”',
      },
    ),
    scene(
      'nuh-surge',
      'nuh-surge.png',
      'Vast dark swells rising toward the frame, one far swell taller than the rest',
      'I will not drive them away',
      'And this is where the night turns, because the wazir of a people is offered a bargain and refuses it on the one point that cannot be conceded. He does not ask for a wage. He does not claim to hold the treasures of God, or to know the unseen, or to be an angel. And the people you want me to drive away, he says, the ones your eyes despise: I will not drive them out. Their Lord knows what is in them. If I did that, I would be among the wrongdoers.',
      "اور یہیں رات کا رخ بدلتا ہے، کیونکہ قوم کا یہ داعی ایک سودا پیش کیا جاتا ہے اور اسے اس ایک نکتے پر ٹھکرا دیتا ہے جہاں جھکنا ممکن نہیں۔ وہ اجر نہیں مانگتا۔ وہ نہ یہ کہتا ہے کہ اللہ کے خزانے اس کے پاس ہیں، نہ غیب کا علم، نہ یہ کہ وہ فرشتہ ہے۔ اور جنہیں تم نکلوا دینا چاہتے ہو، کہتا ہے، جنہیں تمہاری آنکھیں حقیر سمجھتی ہیں: میں انہیں نکالوں گا نہیں۔ ان کے رب کو معلوم ہے جو ان کے اندر ہے۔ اگر میں ایسا کرتا تو ظالموں میں سے ہوتا۔",
      [Q('11:29'), Q('11:30'), Q('11:31')],
      {
        ref: 'Qur’an 11:29',
        arabic: 'وَمَآ أَنَا۠ بِطَارِدِ ٱلَّذِينَ ءَامَنُوٓاْۚ إِنَّهُم مُّلَٰقُواْ رَبِّهِم',
        english: '“And I will not drive away those who believe. They are going to meet their Lord.”',
      },
    ),
    scene(
      'nuh-rain',
      'nuh-rain.png',
      'Heavy rain falling through darkness onto already flooded ground',
      'Bring it, then',
      'And the end of the argument is not a refutation. It is a challenge thrown at a man who has just told them he holds nothing: we have argued enough, so bring on what you threaten, if you are truthful. And he answers it by stepping aside from it entirely. The knowledge is with God. I am only a clear warner. He will not pretend to a power he was never given, which is the difference between a prophet and every man who has ever claimed one.',
      "اور بحث کا انجام کوئی تردید نہیں۔ یہ ایک چیلنج ہے جو ایسے شخص پر پھینکا جاتا ہے جس نے ابھی کہا تھا کہ اس کے پاس کچھ نہیں: ہم نے بحث بہت کر لی، اب لے آؤ جو تم ڈراتے ہو، اگر تم سچے ہو۔ اور وہ اس کا جواب اس سے کنارہ کش ہو کر دیتا ہے۔ علم اللہ کے پاس ہے۔ میں صرف ایک صاف ڈرانے والا ہوں۔ وہ ایسی طاقت کا دعویٰ نہیں کرے گا جو اسے کبھی دی نہیں گئی، اور یہی فرق ہے ایک نبی اور دنیا کے ہر ایسے شخص کے درمیان جس نے نبی ہونے کا دعویٰ کیا۔",
      [Q('11:32'), Q('11:33'), Q('11:35')],
      {
        ref: 'Qur’an 11:32',
        arabic: 'قَالُواْ يَٰنُوحُ قَدۡ جَٰدَلۡتَنَا فَأَكۡثَرۡتَ جِدَٰلَنَا فَأۡتِنَا بِمَا تَعِدُنَآ إِن كُنتَ مِنَ ٱلصَّـٰدِقِين',
        english: '“They said: Nūḥ, you have argued with us and argued at length, so bring us what you threaten us with, if you are truthful.”',
      },
    ),
  ],
  leftOut: [
    {
      claim: 'That the people of Nūḥ were giants, or that they lived for centuries each, or that their buildings reached the sky.',
      reason: 'Given in later narrative and in no ṣaḥīḥ report, and the Qur’an does not describe their stature or their lifespan. The verses give one figure only, and it is the length of his call, not of their lives.',
    },
    {
      claim: 'That the names of the five idols in 71:23 were originally righteous men who were later venerated.',
      reason: 'Bukhārī 4920 records that these were names of righteous men, then idols, which is why the surah names them. We cite what the verse names and what the hadith adds, and do not invent a biography for each.',
    },
    {
      claim: 'That Nūḥ was the first man to plant a tree, or to make bread, or to weave.',
      reason: 'Not in the Qur’an and not in the Two Ṣaḥīḥs. These belong to the wider legends, and narrating them would present cultural memory as revelation.',
    },
    {
      claim: 'That the mud of the plain was the place where the ark was built, or that the people came out daily to mock its construction.',
      reason: 'The Qur’an says he was mocked while building, which is in 11:38. It does not fix where, and it does not narrate a daily procession.',
    },
  ],
}


const nuh2: Chapter = {
  id: 'nuh-2',
  title: 'Patience',
  kicker: 'Night II',
  tint: ['#08090A', '#191512'],
  scenes: [
    scene(
      'nuh-ears',
      'nuh-ears.png',
      'A dense stand of reeds bent hard to one side by wind, crossing into a barrier',
      'Then he complained',
      'After that answer, the Qur’an does something unusual and very human: it lets the prophet speak. And what he says is not a curse. It is a report, given to God, and it is almost a sigh. Lord, I have called my people night and day, and my calling has only made them flee further. That is the whole confession, and it is worth noticing how much of this story is Nūḥ talking rather than preaching.',
      "اس جواب کے بعد قرآن ایک غیر معمولی اور بہت انسانی کام کرتا ہے: یہ نبی کو بولنے دیتا ہے۔ اور وہ جو کہتے ہیں وہ کوئی بددعا نہیں۔ یہ ایک رپورٹ ہے، اللہ کے سامنے دی گئی، اور تقریباً ایک آہ ہے۔ اے رب، میں نے اپنی قوم کو رات اور دن بلایا، اور میری دعوت نے انہیں صرف مزید بھڑکا کر بھگا دیا۔ پوری شکایت یہی ہے، اور غور طلب ہے کہ اس کہانی کا کتنا حصہ نبی سبق دے رہا ہے، اور کتنا اپنے رب سے کچھ کہہ رہا ہے۔",
      [Q('71:5'), Q('71:6')],
      {
        ref: 'Qur’an 71:5',
        arabic: 'قَالَ رَبِّ إِنِّي دَعَوۡتُ قَوۡمِي لَيۡلٗا وَنَهَارٗا',
        english: '“He said: my Lord, I have called my people night and day.”',
      },
    ),
    scene(
      'nuh-rain',
      'nuh-rain.png',
      'Heavy rain falling through darkness onto already flooded ground',
      'Fingers in their ears',
      'Then the sentence that makes the whole night. Every time I called them, that You might forgive them, they put their fingers in their ears, wrapped themselves in their clothes, persisted, and grew more arrogant. Picture it. Not a debate being lost. A man speaking to people who have physically blocked the sound of him. There is no answer to a closed ear, and he kept speaking anyway for nine hundred and fifty years.',
      "پھر وہ جملہ جو پوری رات بنا دیتا ہے۔ جب بھی میں نے انہیں بلایا کہ تو انہیں معاف کر دے، انہوں نے اپنے کانوں میں انگلیاں ٹھونس لیں، اپنے کپڑوں میں لپٹ گئے، اپنی بات پر اڑے رہے، اور اور زیادہ تکبر کیا۔ اسے دیکھیں۔ کوئی بحث ہارتی ہوئی نہیں۔ ایک شخص کچھ کہہ رہا ہے اور سننے والوں نے اس کی آواز کو جسمانی طور پر بند کر لیا ہے۔ بند کان کا کوئی جواب نہیں ہوتا، اور اس نے پھر بھی نو سو پچاس سال تک کہتے رہے۔",
      [Q('71:7')],
      {
        ref: 'Qur’an 71:7',
        arabic: 'جَعَلُوٓاْ أَصَٰبِعَهُمۡ فِيٓ ءَاذَانِهِمۡ وَٱسۡتَغۡشَوۡاْ ثِيَابَهُمۡ وَأَصَرُّواْ وَٱسۡتَكۡبَرُواْ ٱسۡتِكۡبَارٗا',
        english: '“They put their fingers in their ears, covered themselves with their clothes, persisted, and were arrogant with great arrogance.”',
      },
    ),
    scene(
      'adam-light',
      'adam-light.png',
      'A wide field of soft light falling across dark ground',
      'Then the argument changed',
      'And here is the move that separates him from every angry preacher. He does not raise his voice. He changes his approach, five times over, and the Qur’an gives each door a name: openly, then in secret, then by night, then by day, then in a way that lets them reflect on what they were given. Not one method, repeated for a thousand years. Five, and he records the whole sequence as his own record of effort.',
      "اور یہاں وہ بات ہے جو انہیں ہر غصے میں آکر وعظ کرنے والے سے الگ کرتی ہے۔ وہ آواز نہیں اٹھاتے۔ وہ اپنا طریقہ بدلتے ہیں، پانچ بار، اور قرآن ہر دروازے کو نام دیتا ہے: علی الاعلان، پھر چپکے سے، پھر رات، پھر دن، پھر ایک ایسے انداز میں کہ وہ غور کریں کہ انہیں کیا دیا گیا ہے۔ ایک طریقہ ہزار سال دہرانے کے بجائے پانچ۔ اور وہ پورا تسلسل اپنی محنت کے ریکارڈ کے طور پر بیان کرواتا ہے۔",
      [Q('71:8'), Q('71:9'), Q('71:10')],
      {
        ref: 'Qur’an 71:9',
        arabic: 'ثُمَّ إِنِّيٓ أَعۡلَنتُ لَهُمۡ وَأَسۡرَرۡتُ لَهُمۡ إِسۡرَارٗا',
        english: '“Then I spoke to them openly, and I spoke to them in secret.”',
      },
    ),
    scene(
      'nuh-oven',
      'nuh-oven.png',
      'A low clay oven sunk into dark ground, its mouth glowing ember red, smoke rising',
      'The most ordinary weapon',
      'And this is where the season turns outward again, because the argument he makes is not about God’s power. It is about rain. Ask forgiveness of your Lord, He is ever forgiving, and He will send the sky on you in abundance, and increase you in wealth and children, and give you gardens and rivers. Grain, water, children, land. He offered them the small ordinary things they actually wanted, and said the door was still open. Heaven can wait; here is what you need tomorrow.',
      "اور یہیں سیزن پھر باہر کی طرف مڑتا ہے، کیونکہ اس کی دلیل اللہ کی قدرت کے بارے میں نہیں۔ یہ بارش کے بارے میں ہے۔ اپنے رب سے معافی مانگو، وہ بہت بخشنے والا ہے، وہ آسمان سے تم پر خوب برسائے گا، اور مال اور اولاد میں تمہیں بڑھائے گا، اور تمہیں باغ اور نہریں دے گا۔ اناج، پانی، اولاد، زمین۔ اس نے انہیں وہی معمولی چیزیں پیش کیں جو وہ واقعی چاہتے تھے، اور کہا کہ دروازہ اب بھی کھلا ہے۔ جنت بعد میں، یہ ہے جو تمہیں کل چاہیے۔",
      [Q('71:10'), Q('71:11'), Q('71:12')],
      {
        ref: 'Qur’an 71:11',
        arabic: 'يُرۡسِلِ ٱلسَّمَآءَ عَلَيۡكُم مِّدۡرَارٗا',
        english: '“He will send the sky on you in abundance.”',
      },
    ),
    scene(
      'nuh-surge',
      'nuh-surge.png',
      'Vast dark swells rising toward the frame, one far swell taller than the rest',
      'What they were doing all along',
      'But the Qur’an does not let the offer stand alone, because it shows what the refusal actually consisted of. They said to each other: do not abandon your gods. Wadd, Suwāʿ, Yaghūth, Yaʿūq, Nasr. Five names, and the surah holds them up so no one can pretend the objection was philosophy. And with it, a deeper thing: they made a great plan, and they used their money and their children to keep others away from the call.',
      "لیکن قرآن اس پیشکش کو تنہا نہیں رہنے دیتا، کیونکہ وہ دکھاتا ہے کہ انکار حقیقت میں کیا تھا۔ وہ ایک دوسرے سے کہتے رہے: اپنے معبودوں کو نہ چھوڑو۔ ود، سواع، یغوث، یعوق، نسر۔ پانچ نام، اور سورت انہیں سامنے رکھتی ہے تاکہ کوئی یہ نہ کہہ سکے کہ اعتراض فلسفے کا تھا۔ اور اس کے ساتھ ایک گہری بات: انہوں نے بڑی چال چلی، اور اپنے مال اور اولاد سے دوسروں کو اس دعوت سے دور رکھا۔",
      [Q('71:23'), Q('71:22'), Q('71:21')],
      {
        ref: 'Qur’an 71:23',
        arabic: 'وَقَالُواْ لَا تَذَرُنَّ ءَالِهَتَكُمۡ وَلَا تَذَرُنَّ وَدّٗا وَلَا سُوَاعٗا وَلَا يَغُوثَ وَيَعُوقَ وَنَسۡرٗا',
        english: '“And they said: do not abandon your gods, and do not abandon Wadd, nor Suwāʿ, nor Yaghūth, Yaʿūq and Nasr.”',
      },
    ),
    scene(
      'nuh-judiyy',
      'nuh-judiyy.png',
      'A dark mountain ridge across still black water, its summit lost in cloud',
      'How much is left',
      'And the answer to that prayer is not a rebuke, and it is not a consolation either. It is an instruction. Build the ark, under Our eyes and by Our revelation, and do not speak to Me about those who have done wrong, for they are to be drowned. That is what nine hundred and fifty years of refusal had come to, and the verse that carries it says something easy to miss: he was told this because no one else was going to believe.',
      "اور اس دعا کا جواب کوئی ڈانٹ نہیں، اور کوئی تسلی بھی نہیں۔ یہ ایک ہدایت ہے۔ کشتی بنا، ہماری آنکھوں کے سامنے اور ہمارے وحی سے، اور ظلم کرنے والوں کے بارے میں مجھ سے بات نہ کر، کیونکہ وہ ڈوبنے والے ہیں۔ نو سو پچاس سال کے انکار کا انجام یہی نکلا، اور آیت نے جو بات اتنی آسان لگتی ہے وہ یہ کہی گئی، ساتھ ایک ایسی وجہ سے جو چھوٹ جانے کے قابل ہے: اب تمہاری قوم میں سے کوئی ایمان نہیں لائے گا، جو لے آئے ہیں وہی بس ہیں۔",
      [Q('11:36'), Q('11:37')],
      {
        ref: 'Qur’an 11:37',
        arabic: 'وَٱصۡنَعِ ٱلۡفُلۡكَ بِأَعۡيُنِنَا وَوَحۡيِنَا',
        english: '“And build the ark under Our eyes and Our revelation.”',
      },
    ),
  ],
  leftOut: [
    {
      claim: 'That the ark was built in a place chosen by a sign, or that a bird, or a cat, showed him where to build it.',
      reason: 'Not in the Qur’an and not in the Two Ṣaḥīḥs. The verses say he was told to build and that he was mocked while he built. The rest is later storytelling.',
    },
    {
      claim: 'The measurements of the ark, its number of stories, and the animals it carried.',
      reason: 'The Qur’an says pairs, two of each kind, and does not give dimensions or a manifest. Giving measurements would present the particular numbers of later narratives as revelation.',
    },
    {
      claim: 'That everyone in the ark, including Nūḥ’s wife, was saved because of his kinship.',
      reason: 'The Qur’an says otherwise about both his son in 11:46 and his wife in 66:10. Kinship was not the criterion, and stating it clearly is part of the story rather than an omission.',
    },
    {
      claim: 'That the call lasted the full nine hundred and fifty years before the ark was built.',
      reason: 'The verse in 29:14 states the duration of his stay among them. It does not divide that time into calling and building, so we do not divide it either.',
    },
  ],
}


const nuh3: Chapter = {
  id: 'nuh-3',
  title: 'The Ark',
  kicker: 'Night III',
  tint: ['#08090A', '#191512'],
  scenes: [
    scene(
      'nuh-ark',
      'nuh-ark.png',
      'The dark flank of a wooden hull seen close, heavy planks and wet seams between them',
      'Under Our eyes',
      'The instruction is short and it is the strangest commission in the Qur’an: build a ship. Not on water, not beside water, on dry ground, in front of a people who have spent centuries telling him he is a liar. And the phrase that governs it is worth holding on to: under Our eyes, and by Our revelation. He is not building a boat against a flood he can see coming. He is building an argument out of timber, and he is being watched while he does it.',
      "ہدایت مختصر ہے اور یہ قرآن کا سب سے عجیب فرمان ہے: کشتی بناؤ۔ پانی پر نہیں، پانی کے کنارے نہیں، خشک زمین پر، ان لوگوں کے سامنے جنہوں نے صدیوں تک اسے جھوٹا کہا۔ اور جو جملہ اس کام پر حاکم ہے وہ تھامنے کے قابل ہے: ہماری آنکھوں کے سامنے، اور ہماری وحی سے۔ وہ کسی نظر آنے والے سیلاب کے خلاف کشتی نہیں بنا رہا۔ وہ لکڑی سے ایک دلیل بنا رہا ہے، اور اسے بناتے ہوئے دیکھا جا رہا ہے۔",
      [Q('11:37'), Q('23:27')],
      {
        ref: 'Qur’an 23:27',
        arabic: 'فَأَوۡحَيۡنَآ إِلَيۡهِ أَنِ ٱصۡنَعِ ٱلۡفُلۡكَ بِأَعۡيُنِنَا وَوَحۡيِنَا',
        english: '“So We revealed to him: build the ark under Our eyes and by Our revelation.”',
      },
    ),
    scene(
      'nuh-plain',
      'nuh-plain.png',
      'A vast dark plain under heavy cloud, small standing stones on the horizon',
      'And they laughed',
      'And this is the detail that makes the scene real: every time a group of his people passed him, they mocked him. Not once, at the announcement. Every time, at the work. They watched a very old man measure and saw and haul timber across a plain, day after day, and they made him a joke. And his answer is the most patient sentence in the season. If you mock us now, we will mock you as you mock, and then you will know who it is that a humbling punishment comes to.',
      "اور یہی وہ تفصیل ہے جو منظر کو حقیقی بناتی ہے: جب بھی ان کی قوم کا کوئی گروہ اس کے پاس سے گزرتا، وہ اس کا مذاق اڑاتا۔ ایک بار نہیں، اعلان کے وقت نہیں۔ ہر بار، کام کے وقت۔ وہ ایک بہت بوڑھے آدمی کو میدان میں ناپتے، چیرتے اور لکڑی ڈھوتے دیکھتے رہے، دن بہ دن، اور اسے مذاق بنا دیا۔ اور اس کا جواب سیزن کا سب سے صبر والا جملہ ہے۔ اگر تم اب ہم پر ہنستے ہو، تو ہم بھی تم پر ایسے ہنسیں گے جیسے تم ہنستے ہو، اور پھر تم جان لو گے کہ رسوا کرنے والا عذاب کس پر آتا ہے۔",
      [Q('11:38'), Q('11:39')],
      {
        ref: 'Qur’an 11:38',
        arabic: 'وَيَصۡنَعُ ٱلۡفُلۡكَ وَكُلَّمَا مَرَّ عَلَيۡهِ مَلَأٞ مِّن قَوۡمِهِۦ سَخِرُواْ مِنۡه',
        english: '“And he built the ark, and every time a group of his people passed by they mocked him.”',
      },
    ),
    scene(
      'nuh-oven',
      'nuh-oven.png',
      'A low clay oven sunk into dark ground, its mouth glowing ember red, thin smoke rising',
      'Until the oven',
      'The sign is not thunder and it is not an angel. It is an oven. When Our command comes and the oven boils over, load it with two of every kind, and your family, except those against whom the word has already passed, and whoever believes. That is the whole signal, and it is deliberately ordinary: a domestic thing, in a house, in a village, boiling when it should not. And the verse closes with the number that carries the rest of the night: and none believed with him except a few.',
      "نشانی گرج نہیں ہے اور فرشتہ نہیں۔ یہ ایک تنور ہے۔ جب ہمارا حکم آ جائے اور تنور ابلنے لگے، تو اس میں ہر قسم کے دو دو سوار کر لو، اور اپنے گھر والے، سوائے اس کے جس کے بارے میں بات پہلے ہو چکی ہے، اور جو ایمان لائے۔ پورا اشارہ یہی ہے، اور یہ جان بوجھ کر معمولی ہے: گھر کی ایک چیز، ایک گاؤں میں، جب ابلنا نہ چاہیے تب ابل رہی ہے۔ اور آیت اسی عدد پر ختم ہوتی ہے جو باقی رات اٹھائے ہوئے ہے: اور ان کے ساتھ کچھ ہی لوگ ایمان لائے تھے۔",
      [Q('11:40'), Q('23:27')],
      {
        ref: 'Qur’an 11:40',
        arabic: 'حَتَّىٰٓ إِذَا جَآءَ أَمۡرُنَا وَفَارَ ٱلتَّنُّورُ قُلۡنَا ٱحۡمِلۡ فِيهَا مِن كُلّٖ زَوۡجَيۡنِ ٱثۡنَيۡن',
        english: '“Until, when Our command came and the oven boiled over, We said: load it with two of every kind.”',
      },
    ),
    scene(
      'adam-light',
      'adam-light.png',
      'A wide field of soft light falling across dark ground',
      'A few',
      'Hold on that last clause, because it is the most surprising thing in a story remembered for a ship full of animals. And none believed with him except a few. Not a multitude rescued from a wicked world. A few. After nine hundred and fifty years of speaking, in the same tone, by day and by night, openly and in secret, with a promise of rain and forgiveness and children. The yield of the longest sermon in history, and the Qur’an states it without a word of complaint.',
      "اس آخری جملے کو تھام لیں، کیونکہ یہ اس کہانی کی سب سے حیران کن بات ہے جسے جانوروں سے بھری کشتی کی کہانی کے طور پر یاد رکھا جاتا ہے۔ اور ان کے ساتھ کچھ ہی لوگ ایمان لائے۔ کسی ظالم دنیا سے بچائے گئے ہزاروں نہیں۔ چند ایک۔ نو سو پچاس سال تک اسی لہجے میں، دن اور رات، اعلانیہ اور چپکے سے، بارش اور معافی اور اولاد کے وعدے کے ساتھ بولنے کے بعد۔ تاریخ کے سب سے لمبے وعظ کی حاصل، اور قرآن اسے بغیر کسی شکایت کے بیان کر دیتا ہے۔",
      [Q('11:40')],
      {
        ref: 'Qur’an 11:40',
        arabic: 'وَمَآ ءَامَنَ مَعَهُۥٓ إِلَّا قَلِيلٞ',
        english: '“And none believed with him except a few.”',
      },
    ),
    scene(
      'nuh-judiyy',
      'nuh-judiyy.png',
      'A dark mountain ridge across still black water, its summit lost in low cloud',
      'Pairs',
      'And the cargo is stated with the same spareness. Two of every kind, so that the thing being saved is not a household but a living world, and your family, and whoever believes. No measurements, no manifest, no list of species, no system for feeding them. The Qur’an gives the principle and refuses the inventory, which is the same discipline it keeps everywhere else in this season: say what was said, and let the silence stay silent.',
      "اور سامان بھی اسی مختصر انداز میں بتایا گیا۔ ہر قسم کے دو دو، تاکہ جو بچایا جا رہا ہے وہ کوئی گھر نہ ہو بلکہ ایک زندہ دنیا ہو، اور اپنے گھر والے، اور جو ایمان لائے۔ کوئی پیمائش نہیں، کوئی فہرست نہیں، کسی نوع کے نام نہیں، انہیں کھلانے کا کوئی نظام نہیں۔ قرآن اصول دیتا ہے اور فہرست سے انکار کر دیتا ہے، اور یہی وہ نظم ہے جو وہ اس پورے سیزن میں ہر جگہ برتتا ہے: جو کہا گیا وہ کہو، اور خاموشی کو خاموش رہنے دو۔",
      [Q('11:40'), Q('23:27'), Q('11:41')],
      {
        ref: 'Qur’an 11:41',
        arabic: 'وَقَالَ ٱرۡكَبُواْ فِيهَا بِسۡمِ ٱللَّهِ مَجۡرٜىٰهَا وَمُرۡسَىٰهَا',
        english: '“And he said: embark in it, in the name of God, in its course and its coming to rest.”',
      },
    ),
  ],
  leftOut: [
    {
      claim: 'That the ark carried every species on earth, or a fixed number such as eighty people and their pairs of animals.',
      reason: 'The Qur’an says two of every kind and gives no count of people or species. The traditional figures are later reports and differ from one another; presenting one as the number would be dressing a guess as revelation.',
    },
    {
      claim: 'That the oven that boiled was in a particular house, or that it was a sign Adam had left, or that it was the oven of a specific woman.',
      reason: 'Not in the Qur’an and not in the Two Ṣaḥīḥs. The verses say the oven boiled. Everything about whose oven and which town is later narrative.',
    },
    {
      claim: 'That the unbelievers were invited aboard and refused, one by one, as the water rose.',
      reason: 'Not in the Qur’an. The verses give an instruction to load and a statement that few believed. No scene of refusal at the ramp is narrated.',
    },
    {
      claim: 'That the ship had three decks, or was built of a particular wood, or took a hundred years to build.',
      reason: 'Absent from the Qur’an and from the Two Ṣaḥīḥs. Giving a build time would also contradict the plain sense of 29:14, which states how long he stayed among them and not how long he worked.',
    },
  ],
}


const nuh4: Chapter = {
  id: 'nuh-4',
  title: 'The Flood',
  kicker: 'Night IV',
  tint: ['#07090B', '#171717'],
  scenes: [
    scene(
      'nuh-rain',
      'nuh-rain.png',
      'Sheets of heavy rain falling through near darkness onto already flooded ground',
      'The gates',
      'When it comes, it does not come as a wave. The Qur’an describes plumbing. We opened the gates of the sky with water pouring down, and We burst the earth with springs, so the water met, by a command already measured. Two sources, above and below, arriving together on purpose. Not a storm that happened to be large. An opening that was made, in both directions, and then the meeting of what came out of them.',
      "جب وہ آتا ہے تو لہر کی طرح نہیں آتا۔ قرآن نلکاری بیان کرتا ہے۔ ہم نے آسمان کے دروازے کھول دیے ایسے پانی سے جو مسلسل برستا رہا، اور زمین کو ہم نے چشموں سے پھاڑ دیا، تو پانی آپس میں مل گیا، ایک ایسے حکم سے جو پہلے سے ناپا ہوا تھا۔ دو منبع، اوپر سے اور نیچے سے، جان بوجھ کر ایک وقت پر۔ کوئی طوفان جو اتفاق سے بڑا ہو گیا نہیں۔ ایک دروازہ جو دونوں طرف سے کھولا گیا، اور پھر ان دونوں سے نکلنے والے کا ملنا۔",
      [Q('54:11'), Q('54:12')],
      {
        ref: 'Qur’an 54:11',
        arabic: 'فَفَتَحۡنَآ أَبۡوَٰبَ ٱلسَّمَآءِ بِمَآءٖ مُّنۡهَمِر',
        english: '“So We opened the gates of the sky with water pouring down.”',
      },
    ),
    scene(
      'nuh-ark',
      'nuh-ark.png',
      'The dark flank of a wooden hull seen close, heavy wet planks',
      'Planks and pegs',
      'And the vessel itself is described in four words, and they are all you get: boards and pegs. Dhuwāti alwāḥin wa dusur. No cabin, no rudder, no sail, no figurehead, no painted name. A thing nailed together out of planks, which is what a ship is before it becomes a symbol. And the Qur’an adds the line that turns it from an object into a claim: it sails under Our eyes, a recompense for the one who was denied.',
      "اور خود کشتی چار لفظوں میں بیان ہوتی ہے، اور بس اتنا ہی ملتا ہے: تختے اور میخیں۔ ذَاتِ أَلْوَاحٍ وَدُسُرٍ۔ کوئی کیبن نہیں، کوئی پتوار نہیں، کوئی بادبان نہیں، کوئی مجسمہ نہیں، کوئی رنگا ہوا نام نہیں۔ تختوں سے جوڑی ہوئی ایک چیز، اور کشتی علامت بننے سے پہلے یہی ہوتی ہے۔ اور قرآن وہ جملہ جوڑتا ہے جو اسے چیز سے دعویٰ بنا دیتا ہے: وہ ہماری آنکھوں کے سامنے چلتی ہے، اس کا بدلہ جس کا انکار کیا گیا۔",
      [Q('54:13'), Q('54:14')],
      {
        ref: 'Qur’an 54:13',
        arabic: 'وَحَمَلۡنَٰهُ عَلَىٰ ذَاتِ أَلۡوَٰحٖ وَدُسُر',
        english: '“And We carried him on a vessel of boards and pegs.”',
      },
    ),
    scene(
      'nuh-surge',
      'nuh-surge.png',
      'Vast dark water rising in long swells toward the frame',
      'As mountains',
      'And then the water is given a scale that makes the ship small, which is the point: and it sailed with them among waves like mountains. Mountains. The same word the Qur’an uses for the things he had told them to look at as proof of a stable earth. Now the mountains are moving and the water has taken their shape. And the ark is described not as safe but as moving through that, under an eye.',
      "اور پھر پانی کو ایسا حجم دے دیا جاتا کہ کشتی چھوٹی لگے، اور یہی مقصد ہے: اور وہ انہیں لے کر موجوں میں چلی، موجیں پہاڑوں کی طرح۔ پہاڑوں کی طرح۔ وہی لفظ جو قرآن ان چیزوں کے لیے استعمال کرتا ہے جنہیں دیکھ کر اس نے زمین کے قائم رہنے کی دلیل دی تھی۔ اب پہاڑ چل رہے ہیں اور پانی نے ان کی شکل لے لی ہے۔ اور کشتی کو محفوظ نہیں کہا گیا، اس کے اندر چلتی ہوئی کہا گیا، ایک آنکھ کے نیچے۔",
      [Q('11:42'), Q('54:14')],
      {
        ref: 'Qur’an 11:42',
        arabic: 'وَهِيَ تَجۡرِي بِهِمۡ فِي مَوۡجٖ كَٱلۡجِبَال',
        english: '“And it sailed with them among waves like mountains.”',
      },
    ),
    scene(
      'nuh-rain',
      'nuh-rain.png',
      'Heavy rain falling through darkness onto flooded ground',
      'So We carried you',
      'And the Qur’an keeps one more thing in view, and it is not the drowned but the reader. In Surah al-Ḥāqqah it says: when the water overflowed, We carried you in the running ship, so that We might make it a reminder for you, and a remembering ear might remember it. You. The people hearing the recitation, centuries later, are told that they were in the boat. The flood is not an event you observe. It is an event you survived, and the only question it asks is whether you remember.',
      "اور قرآن ایک اور بات کو سامنے رکھتا ہے، اور وہ ڈوبنے والے نہیں بلکہ سننے والا ہے۔ سورۃ الحاقہ میں ہے: جب پانی حد سے بڑھ گیا، ہم نے تمہیں چلتی ہوئی کشتی میں سوار کیا، تاکہ ہم اسے تمہارے لیے یاد دہانی بنائیں، اور یاد رکھنے والا کان اسے یاد رکھے۔ تمہیں۔ صدیاں بعد تلاوت سننے والوں سے کہا جا رہا ہے کہ تم اس کشتی میں تھے۔ سیلاب کوئی ایسا واقعہ نہیں جسے تم دیکھتے ہو۔ یہ ایسا واقعہ ہے جسے تم بچ کر گزرے ہو، اور وہ صرف یہ پوچھتا ہے کہ تمہیں یاد ہے یا نہیں۔",
      [Q('69:11'), Q('69:12')],
      {
        ref: 'Qur’an 69:11',
        arabic: 'إِنَّا لَمَّا طَغَا ٱلۡمَآءُ حَمَلۡنَٰكُمۡ فِي ٱلۡجَارِيَة',
        english: '“When the water overflowed, We carried you in the running ship.”',
      },
    ),
    scene(
      'nuh-plain',
      'nuh-plain.png',
      'A vast dark plain under heavy cloud, standing stones on the horizon',
      'A sign left standing',
      'And the last word of the flood in the Qur’an is not a body count. It is a monument. And We left it as a sign, so is there any who will take heed? The sign is not the water, which is gone. It is the thing that survived it and can still be looked at. The whole point of the flood, as the Qur’an tells it, is that it left something behind that will not stop asking a question, and that the question survives every generation that walks past it.',
      "اور قرآن میں سیلاب کا آخری لفظ لاشوں کی گنتی نہیں۔ یہ ایک نشان ہے۔ اور ہم نے اسے ایک نشانی کے طور پر باقی رکھا، تو کیا کوئی ہے جو نصیحت لے؟ نشانی پانی نہیں، وہ تو جا چکا۔ نشانی وہ چیز ہے جو اس سے بچ گئی اور اب بھی دیکھی جا سکتی ہے۔ سیلاب کا پورا مقصد، جیسے قرآن بیان کرتا ہے، یہ ہے کہ اس نے پیچھے ایسی چیز چھوڑی جو سوال کرنا بند نہیں کرے گی، اور وہ سوال ہر اس نسل سے آگے بڑھتا ہے جو اس کے پاس سے گزرتی ہے۔",
      [Q('54:15'), Q('69:12')],
      {
        ref: 'Qur’an 54:15',
        arabic: 'وَلَقَد تَّرَكۡنَٰهَآ ءَايَةٗ فَهَلۡ مِن مُّدَّكِر',
        english: '“And We left it as a sign, so is there any who will take heed?”',
      },
    ),
  ],
  leftOut: [
    {
      claim: 'That the flood covered the entire earth, or that it reached the height of the highest mountain by a stated number of cubits.',
      reason: 'The Qur’an says the water rose and the ark floated on waves like mountains, and that it came to rest on al-Jūdī. It does not state a global extent or a depth. Both are read into the text from other traditions.',
    },
    {
      claim: 'That the water was boiling hot, or that it came from the oven, or that it came out of the earth as fire.',
      reason: 'The oven boiling is the sign that the command had come, in 11:40 and 23:27. The verses do not describe the water itself as boiling, and making it so is a later elaboration.',
    },
    {
      claim: 'That the ark rose in the month of Rajab and rested in Muḥarram, or that it circled the Kaʿbah seven times.',
      reason: 'Dates and circuits of this kind come from later narrative and contradict one another. The Qur’an gives no calendar.',
    },
    {
      claim: 'That the drowned called out to Nūḥ to be saved and he refused them.',
      reason: 'Not in the Qur’an. The only voice from the water in the Qur’an is his son’s, and it is answered by God, not by Nūḥ. That belongs to Night V.',
    },
  ],
}


const nuh5: Chapter = {
  id: 'nuh-5',
  title: 'The Son',
  kicker: 'Night V',
  tint: ['#08090A', '#1A1413'],
  scenes: [
    scene(
      'nuh-surge',
      'nuh-surge.png',
      'Vast dark water rising, one far swell taller than the rest',
      'He called across the water',
      'In the middle of everything, with the ark moving on waves like mountains, Nūḥ calls out to his son, and the Qur’an records exactly what he says, which is not a sermon and not a rebuke. My son, come aboard with us, and do not be with the disbelievers. That is all. No argument, no reminder of what he had been told for decades, no appeal to the years. A father shouting one plain instruction across water, at the last possible moment.',
      "سب کچھ چلتے ہوئے، کشتی پہاڑوں جیسی موجوں پر چل رہی ہے، نوح اپنے بیٹے کو پکارتے ہیں، اور قرآن بالکل وہی الفاظ لکھتا ہے، جو نہ کوئی وعظ ہے نہ کوئی طعنہ۔ اے میرے بیٹے، ہمارے ساتھ سوار ہو جاؤ، اور کافروں کے ساتھ نہ رہو۔ بس۔ کوئی دلیل نہیں، کسی ایسی بات کی یاد نہیں جو عشرے تک اسے بتائی گئی، سالوں کی کوئی اپیل نہیں۔ ایک باپ آخری لمحے میں پانی کے پار ایک سادہ ہدایت پکار رہا ہے۔",
      [Q('11:42')],
      {
        ref: 'Qur’an 11:42',
        arabic: 'وَنَادَىٰ نُوحٌ ٱبۡنَهُۥ وَكَانَ فِي مَعۡزِلٖ يَٰبُنَيَّ ٱرۡكَب مَّعَنَا وَلَا تَكُن مَّعَ ٱلۡكَٰفِرِين',
        english: '“And Nūḥ called to his son, who was standing apart: my son, embark with us, and do not be with the disbelievers.”',
      },
    ),
    scene(
      'nuh-judiyy',
      'nuh-judiyy.png',
      'A dark mountain ridge across still black water, its summit lost in cloud',
      'The mountain',
      'And the answer is the most human sentence in the season, because it is not defiance and it is not argument. It is a plan. I will take refuge on a mountain, it will protect me from the water. He is not saying the flood is not real. He is looking at the same water his father is looking at and reaching for the one thing that has always held. A hill. A height. Something above the line. And his father answers with the only fact that was ever going to matter: there is no protector today from the command of God, except one upon whom He has mercy.',
      "اور جواب سیزن کا سب سے انسانی جملہ ہے، کیونکہ وہ کوئی سرکشی نہیں اور کوئی بحث نہیں۔ یہ ایک منصوبہ ہے۔ میں پہاڑ پر پناہ لے لوں گا، وہ مجھے پانی سے بچا لے گا۔ وہ یہ نہیں کہہ رہا کہ سیلاب حقیقی نہیں۔ وہ وہی پانی دیکھ رہا ہے جو اس کا باپ دیکھ رہا ہے اور اسی چیز کی طرف ہاتھ بڑھا رہا ہے جو ہمیشہ سے تھامتی آئی ہے۔ ایک پہاڑی۔ ایک اونچائی۔ سطح سے اوپر کوئی چیز۔ اور باپ وہی ایک حقیقت کہتا ہے جو کبھی اہم ہونے والی تھی: آج اللہ کے حکم سے کوئی بچانے والا نہیں، سوائے اس کے جس پر وہ رحم کرے۔",
      [Q('11:43')],
      {
        ref: 'Qur’an 11:43',
        arabic: 'قَالَ سَـَٔاوِيٓ إِلَىٰ جَبَلٖ يَعۡصِمُنِي مِنَ ٱلۡمَآءِۚ قَالَ لَا عَاصِمَ ٱلۡيَوۡمَ مِنۡ أَمۡرِ ٱللَّهِ إِلَّا مَن رَّحِم',
        english: '“He said: I will take refuge on a mountain that will protect me from the water. He said: there is no protector today from the command of God, except one upon whom He has mercy.”',
      },
    ),
    scene(
      'nuh-rain',
      'nuh-rain.png',
      'Heavy rain falling through darkness onto flooded ground',
      'And the wave came between them',
      'The verse does not describe a struggle, a hand reached out, a hesitation, or a last word. It gives four words and they are horrible in their economy: and the wave came between them, and he was among the drowned. Between them. The water is not described as cruel, only as between. That is what the whole season has been building toward, and the Qur’an states it and moves on, without a single sentence of commentary.',
      "آیت کسی کشمکش، کسی بڑھے ہوئے ہاتھ، کسی تردد یا کسی آخری لفظ کا ذکر نہیں کرتی۔ وہ چار لفظ دیتی ہے اور وہ اپنی کمی میں ہولناک ہیں: اور دونوں کے درمیان موج آ گئی، اور وہ ڈوبنے والوں میں سے ہو گیا۔ دونوں کے درمیان۔ پانی کو ظالم نہیں کہا گیا، صرف درمیان کہا گیا۔ پورا سیزن اسی طرف بڑھ رہا تھا، اور قرآن اسے بیان کر کے آگے بڑھ جاتا ہے، بغیر ایک جملہ تبصرہ کے۔",
      [Q('11:43')],
      {
        ref: 'Qur’an 11:43',
        arabic: 'وَحَالَ بَيۡنَهُمَا ٱلۡمَوۡجُ فَكَانَ مِنَ ٱلۡمُغۡرَقِين',
        english: '“And the wave came between them, and he was among the drowned.”',
      },
    ),
    scene(
      'nuh-plain',
      'nuh-plain.png',
      'A vast dark plain under heavy cloud, standing stones on the horizon',
      'Not of your family',
      'And then Nūḥ does the thing that should make any reader uncomfortable, because he was a prophet and he still did it. He calls on his Lord and reminds Him of a promise. My Lord, my son is of my family, and Your promise is true. And the answer is a correction: he is not of your family, it is an act that was not righteous, so do not ask about what you do not know. The tie that mattered was never blood. And the Qur’an lets its prophet be wrong about this, out loud, in the middle of the story.',
      "اور پھر نوح وہ کام کرتے ہیں جو ہر پڑھنے والے کو بے چین کر دینا چاہیے، کیونکہ وہ نبی تھے اور پھر بھی انہوں نے یہ کیا۔ وہ اپنے رب کو پکارتے ہیں اور اسے ایک وعدہ یاد دلاتے ہیں۔ اے میرے رب، میرا بیٹا میرے گھر والوں میں سے ہے، اور تیرا وعدہ سچا ہے۔ اور جواب ایک اصلاح ہے: وہ تیرے گھر والوں میں سے نہیں، وہ ایسا عمل ہے جو صالح نہ تھا، پس مجھ سے وہ نہ پوچھو جس کا تمہیں علم نہیں۔ جو رشتہ اہم تھا وہ کبھی خون کا نہیں تھا۔ اور قرآن اپنے نبی کو اس بارے میں غلط ہونے دیتا ہے، کھلے طور پر، کہانی کے بیچ میں۔",
      [Q('11:45'), Q('11:46')],
      {
        ref: 'Qur’an 11:46',
        arabic: 'قَالَ يَٰنُوحُ إِنَّهُۥ لَيۡسَ مِنۡ أَهۡلِكَۖ إِنَّهُۥ عَمَلٌ غَيۡرُ صَٰلِح',
        english: '“He said: Nūḥ, he is not of your family. It is an act that was not righteous.”',
      },
    ),
    scene(
      'adam-light',
      'adam-light.png',
      'A wide field of soft light falling across dark ground',
      'I seek refuge with You',
      'And what he says next is the reason this night is not only a tragedy. He does not argue, and he does not defend the request. He says: my Lord, I seek refuge with You from asking You about what I have no knowledge of, and unless You forgive me and have mercy on me, I will be among the losers. The same words his father Adam was taught on the way down, in a different key. A prophet, at the worst moment of his life, asking for forgiveness for a question he should not have asked.',
      "اور جو وہ اس کے بعد کہتے ہیں وہی وجہ ہے کہ یہ رات صرف ایک المیہ نہیں۔ وہ بحث نہیں کرتے، اور درخواست کا دفاع نہیں کرتے۔ وہ کہتے ہیں: اے میرے رب، میں تیری پناہ مانگتا ہوں اس سے کہ تجھ سے ایسی چیز پوچھوں جس کا مجھے علم نہیں، اور اگر تو نے مجھے معاف نہ کیا اور رحم نہ کیا، تو میں نقصان اٹھانے والوں میں سے ہو جاؤں گا۔ وہی الفاظ جو ان کے باپ آدم کو اترتے وقت سکھائے گئے تھے، دوسری آواز میں۔ ایک نبی، اپنی زندگی کے بدترین لمحے میں، ایسے سوال کی معافی مانگ رہا ہے جو اسے نہیں پوچھنا چاہیے تھا۔",
      [Q('11:47')],
      {
        ref: 'Qur’an 11:47',
        arabic: 'قَالَ رَبِّ إِنِّيٓ أَعُوذُ بِكَ أَنۡ أَسۡـَٔلَكَ مَا لَيۡسَ لِي بِهِۦ عِلۡمٞ',
        english: '“He said: my Lord, I seek refuge with You from asking You about what I have no knowledge of.”',
      },
    ),
    scene(
      'nuh-ark',
      'nuh-ark.png',
      'The dark flank of a wooden hull seen close, heavy wet planks',
      'And his wife',
      'And there is one more sentence in the season, in a different surah, that has to be said here because it belongs to this night. God gives the example of two women who disbelieved: the wife of Nūḥ and the wife of Lūṭ. They were under two righteous servants, and they betrayed them, and that did not help them at all. It is the other half of the same correction. Kinship saved no one who did not believe, and it condemned no one who did. And the Qur’an makes its prophet say so, twice.',
      "اور سیزن میں ایک اور جملہ ہے، دوسری سورت میں، جو یہیں کہنا ضروری ہے کیونکہ وہ اسی رات کا ہے۔ اللہ دو ایسی عورتوں کی مثال دیتا ہے جنہوں نے انکار کیا: نوح کی بیوی اور لوط کی بیوی۔ وہ دو صالح بندوں کے نکاح میں تھیں، اور انہوں نے خیانت کی، اور اس سے ان کے کچھ کام نہ آیا۔ یہ اسی اصلاح کا دوسرا نصف ہے۔ خون کے رشتے نے کسی کو نہ بچایا جو ایمان نہ لایا، اور کسی کو اس سے ہلاک نہیں کیا جو ایمان لایا۔ اور قرآن اپنے نبی سے یہ دونوں بار کہلواتا ہے۔",
      [Q('66:10'), Q('11:46')],
      {
        ref: 'Qur’an 66:10',
        arabic: 'ضَرَبَ ٱللَّهُ مَثَلٗا لِّلَّذِينَ كَفَرُواْ ٱمۡرَأَتَ نُوحٖ وَٱمۡرَأَتَ لُوط',
        english: '“God gives an example for those who disbelieve: the wife of Nūḥ and the wife of Lūṭ.”',
      },
    ),
  ],
  leftOut: [
    {
      claim: 'That the son was called Kanʿān, or Yām, and that his mother was a different woman from the wife mentioned in 66:10.',
      reason: 'The Qur’an does not name him, and the names come from later narrative, where they differ. We say the son, because that is what the text says.',
    },
    {
      claim: 'That Nūḥ saw his son drowning and called out to him a second time, or that his son answered with a final taunt.',
      reason: 'Not in the Qur’an. There is one exchange and then the wave. Adding a second exchange is storytelling, and it is not needed.',
    },
    {
      claim: 'That the mountain he named was al-Jūdī, so that he was reaching for the very hill the ark would rest on.',
      reason: 'The verses do not identify the mountain he mentioned. al-Jūdī is named as where the ark came to rest in 11:44, and joining the two is an inference, not a report.',
    },
    {
      claim: 'That his son was a hypocrite who had been pretending until then, or that he had never heard the message.',
      reason: 'Neither is stated. The Qur’an gives his words at the water, and God’s verdict that the act was not righteous. It does not narrate his history.',
    },
  ],
}


const nuh6: Chapter = {
  id: 'nuh-6',
  title: 'The Mountain of Rest',
  kicker: 'Night VI',
  tint: ['#080A0A', '#171412'],
  scenes: [
    scene(
      'nuh-judiyy',
      'nuh-judiyy.png',
      'A dark mountain ridge across still black water, its summit lost in low cloud',
      'Earth, swallow',
      'The end of the flood is not a gradual thing. It is an address, and the Qur’an gives it in the imperative, spoken to the world itself. Earth, swallow your water. Sky, hold back. And the water receded, and the matter was decided, and the ark came to rest on al-Jūdī. Four clauses, and the whole catastrophe is put away like a task finished. There is no account of the dying, no inventory of what was lost. Only the command, the falling water, and the hull settling onto a mountain.',
      "سیلاب کا خاتمہ کوئی آہستہ آہستہ ہونے والی چیز نہیں۔ یہ ایک خطاب ہے، اور قرآن اسے حکم کے صیغے میں دیتا ہے، خود دنیا سے کہا ہوا۔ اے زمین، اپنا پانی نگل جا۔ اے آسمان، رک جا۔ اور پانی اتر گیا، اور معاملہ طے ہو گیا، اور کشتی جودی پر جا ٹھہری۔ چار جملے، اور پوری تباہی ایسے رکھ دی گئی جیسے کوئی کام مکمل ہو گیا ہو۔ مرنے والوں کا کوئی بیان نہیں، کیا کھویا اس کی کوئی فہرست نہیں۔ صرف حکم، اترتا پانی، اور پہاڑ پر ٹھہرتی ہوئی کشتی۔",
      [Q('11:44')],
      {
        ref: 'Qur’an 11:44',
        arabic: 'وَقِيلَ يَـٰٓأَرۡضُ ٱبۡلَعِي مَآءَكِ وَيَٰسَمَآءُ أَقۡلِعِي وَغِيضَ ٱلۡمَآءُ وَقُضِيَ ٱلۡأَمۡرُ وَٱسۡتَوَتۡ عَلَى ٱلۡجُودِي',
        english: '“And it was said: earth, swallow your water; sky, hold back. And the water receded, and the matter was decided, and it came to rest on al-Jūdī.”',
      },
    ),
    scene(
      'nuh-rain',
      'nuh-rain.png',
      'Heavy rain falling through darkness onto flooded ground',
      'Away with the wrongdoers',
      'And the verse does not stop there, because the last clause is not about the ship. And it was said: away with the wrongdoing people. That is the ending the Qur’an gives the flood, and it is not a description of a punishment so much as a verdict on a project. A people who had been warned for nine hundred and fifty years, by a man standing in front of them, are dismissed in five words. No triumph, no gloating, and no letter of explanation. Just the sentence, and then the stillness.',
      "اور آیت وہیں نہیں رکتی، کیونکہ آخری جملہ کشتی کے بارے میں نہیں۔ اور کہا گیا: ظالم لوگوں پر لعنت ہو۔ یہی انجام قرآن سیلاب کو دیتا ہے، اور یہ کسی سزا کی تصویر سے زیادہ ایک منصوبے پر فیصلہ ہے۔ نو سو پچاس سال تک ڈرائے گئے لوگ، ایک آدمی کے سامنے کھڑے ہو کر، پانچ لفظوں میں رخصت کر دیے جاتے ہیں۔ کوئی فتح نہیں، کوئی غرور نہیں، کوئی وضاحتی خط نہیں۔ صرف جملہ، اور پھر خاموشی۔",
      [Q('11:44')],
      {
        ref: 'Qur’an 11:44',
        arabic: 'وَقِيلَ بُعۡدٗا لِّلۡقَوۡمِ ٱلظَّـٰلِمِين',
        english: '“And it was said: away with the wrongdoing people.”',
      },
    ),
    scene(
      'adam-light',
      'adam-light.png',
      'A wide field of soft light falling across dark ground',
      'Go down, in peace',
      'And then a word is spoken that no one in the boat could have expected. Go down, in peace from Us, and blessings upon you and upon the communities that will come from those with you. Peace, from the one who had just ended the world, and blessings, and a future plural: nations, more than one, coming out of a handful of survivors on a mountainside. And the same sentence, without a pause, says there are other nations who will be given their time and then a painful punishment. Both halves, in one breath.',
      "اور پھر ایسا لفظ کہا گیا جس کی کشتی میں کسی کو امید نہیں تھی۔ اتر جاؤ، ہماری طرف سے سلامتی کے ساتھ، اور برکتیں تم پر اور ان امتوں پر جو تمہارے ساتھ والوں سے ہوں گی۔ سلامتی، اس ذات کی طرف سے جس نے ابھی دنیا ختم کی تھی، اور برکتیں، اور ایک جمع کا مستقبل: امتیں، ایک سے زیادہ، پہاڑ کے دامن میں مٹھی بھر بچ جانے والوں سے۔ اور وہی جملہ بغیر کسی وقفے کے کہتا ہے کہ اور بھی امتیں ہیں جنہیں کچھ وقت دیا جائے گا اور پھر دردناک عذاب چھوئے گا۔ دونوں حصے، ایک ہی سانس میں۔",
      [Q('11:48')],
      {
        ref: 'Qur’an 11:48',
        arabic: 'قِيلَ يَٰنُوحُ ٱهۡبِطۡ بِسَلَٰمٖ مِّنَّا وَبَرَكَٰتٍ عَلَيۡكَ وَعَلَىٰٓ أُمَمٖ مِّمَّن مَّعَك',
        english: '“It was said: Nūḥ, go down in peace from Us, and blessings upon you and upon communities from those with you.”',
      },
    ),
    scene(
      'nuh-plain',
      'nuh-plain.png',
      'A vast dark plain under heavy cloud, standing stones on the horizon',
      'And he prayed against them',
      'And then the Qur’an records the last thing Nūḥ says, and it is not gentle. My Lord, do not leave on the earth a single dweller of the disbelievers. If You leave them they will mislead Your servants, and they will beget only the wicked and the ungrateful. This is the same man who refused to drive away the poor believers in Night I. He is not contradicting himself: he is asking that a machine for producing harm be stopped, and the next verse shows what he wants instead, and it is not revenge.',
      "اور پھر قرآن نوح کا آخری قول لکھتا ہے، اور وہ نرم نہیں۔ اے میرے رب، زمین پر کافروں میں سے کوئی رہنے والا نہ چھوڑ۔ اگر تو نے انہیں چھوڑا تو وہ تیرے بندوں کو گمراہ کریں گے، اور وہ صرف بدکار اور ناشکر ہی جنیں گے۔ یہ وہی شخص ہے جس نے پہلی رات میں غریب مومنوں کو نکالنے سے انکار کیا تھا۔ وہ اپنے خلاف نہیں جا رہا: وہ یہ مانگ رہا ہے کہ نقصان پیدا کرنے والی ایک مشین بند ہو، اور اگلی آیت دکھاتی ہے کہ وہ اس کے بدلے کیا چاہتا ہے، اور وہ بدلہ نہیں ہے۔",
      [Q('71:26'), Q('71:27')],
      {
        ref: 'Qur’an 71:26',
        arabic: 'وَقَالَ نُوحٞ رَّبِّ لَا تَذَرۡ عَلَى ٱلۡأَرۡضِ مِنَ ٱلۡكَٰفِرِينَ دَيَّارًا',
        english: '“And Nūḥ said: my Lord, do not leave on the earth a single dweller of the disbelievers.”',
      },
    ),
    scene(
      'nuh-oven',
      'nuh-oven.png',
      'A low clay oven sunk into dark ground, its mouth still faintly ember red',
      'Forgive me, my parents',
      'And the season ends on the prayer that answers it, and it is the widest prayer in the Qur’an. My Lord, forgive me, and my parents, and whoever enters my house as a believer, and the believing men and the believing women. After the flood, after his son, after a millennium of refusal, his last recorded words are a request for forgiveness, for himself first, then the two who raised him, then everyone who would ever shelter in his house, then every believing man and woman, everywhere, in every generation.',
      "اور سیزن اس دعا پر ختم ہوتا ہے جو اس کا جواب ہے، اور یہ قرآن کی سب سے فراخ دعا ہے۔ اے میرے رب، مجھے معاف کر، اور میرے والدین کو، اور جو بھی مومن ہو کر میرے گھر میں داخل ہو، اور مومن مردوں اور مومن عورتوں کو۔ سیلاب کے بعد، اپنے بیٹے کے بعد، ہزار سال کے انکار کے بعد، ان کے آخری محفوظ الفاظ معافی کی درخواست ہیں، پہلے اپنے لیے، پھر ان کے لیے جنہوں نے انہیں پالا، پھر ہر ایک کے لیے جو کبھی ان کے گھر میں پناہ لے، پھر ہر مومن مرد اور عورت کے لیے، ہر جگہ، ہر نسل میں۔",
      [Q('71:28')],
      {
        ref: 'Qur’an 71:28',
        arabic: 'رَّبِّ ٱغۡفِرۡ لِي وَلِوَٰلِدَيَّ وَلِمَن دَخَلَ بَيۡتِيَ مُؤۡمِنٗا وَلِلۡمُؤۡمِنِينَ وَٱلۡمُؤۡمِنَٰت',
        english: '“My Lord, forgive me, and my parents, and whoever enters my house as a believer, and the believing men and the believing women.”',
      },
    ),
    scene(
      'nuh-surge',
      'nuh-surge.png',
      'Vast dark water settling over a dark plain',
      'Not a story',
      'And the last thing the Qur’an says about this story is not about Nūḥ at all. These are accounts of the unseen that We reveal to you. You did not know them, nor did your people, before this. So be patient: the outcome belongs to the mindful. It is a reminder that the whole season has been a report, delivered to a man who was not there, about a man he never met, so that the patience of both could be the point. The flood ends. The instruction does not.',
      "اور اس کہانی کے بارے میں قرآن آخری بات نوح کے بارے میں نہیں کہتا۔ یہ غیب کی خبریں ہیں جو ہم تیری طرف وحی کرتے ہیں۔ نہ تو انہیں جانتا تھا، نہ تیری قوم، اس سے پہلے۔ پس صبر کر: انجام متقین کا ہے۔ یہ یاد دہانی ہے کہ پورا سیزن ایک رپورٹ رہا ہے، ایسے شخص کو پہنچایا گیا جو وہاں موجود نہ تھا، ایسے شخص کے بارے میں جس سے وہ کبھی نہ ملا، تاکہ دونوں کا صبر ہی اصل مقصد ٹھہرے۔ سیلاب ختم ہوتا ہے۔ ہدایت نہیں۔",
      [Q('11:49')],
      {
        ref: 'Qur’an 11:49',
        arabic: 'تِلۡكَ مِنۡ أَنۢبَآءِ ٱلۡغَيۡبِ نُوحِيهَآ إِلَيۡكَۖ مَا كُنتَ تَعۡلَمُهَآ أَنتَ وَلَا قَوۡمُكَ مِن قَبۡلِ هَٰذَاۖ فَٱصۡبِر',
        english: '“These are accounts of the unseen that We reveal to you. You did not know them, nor did your people, before this. So be patient.”',
      },
    ),
  ],
  leftOut: [
    {
      claim: 'That the ark came to rest on al-Jūdī in the month of Muḥarram, or on a specific day of a specific month.',
      reason: 'The Qur’an names al-Jūdī and gives no calendar. Dates for the resting come from later narrative and are not consistent with one another.',
    },
    {
      claim: 'That Nūḥ was told to make the land fertile again, or to plant the first vineyard after the flood, or that he was given a covenant with a rainbow.',
      reason: 'The rainbow and the vineyard belong to other traditions. The Qur’an gives peace, blessings, and communities, and says nothing about a sign in the sky or a first crop.',
    },
    {
      claim: 'That al-Jūdī is a particular mountain in a particular modern country, identified by travellers.',
      reason: 'The name is in the Qur’an; the location is a matter of later geography and dispute. We name the mountain and leave the map alone.',
    },
    {
      claim: 'That Nūḥ lived three hundred and fifty years after the flood, or that his grave is in a named town.',
      reason: 'Not in the Qur’an and not in the Two Ṣaḥīḥs. Lifespans and burial places for him are given in later sources, in figures that do not agree.',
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
    chapters: [net1, net2, net3, net4, net5, net6],
  },
  {
    id: 'adam',
    title: 'The First Morning',
    prophet: 'Ādam',
    arabic: 'آدم',
    categories: ['mercy'],
    blurb: 'Announced before he existed. Given a name before he was asked to use one.',
    cover: 'stars.png',
    accent: '#A8823F',
    status: 'ready',
    chapters: [adam1, adam2, adam3, adam4, adam5, adam6, adam7],
  },
  {
    id: 'nuh',
    title: 'The Long Rain',
    prophet: 'Nūḥ',
    arabic: 'نوح',
    categories: ['endurance', 'warning', 'mercy'],
    blurb: 'Nine hundred and fifty years of calling, and a ship built on dry ground.',
    cover: 'nuh-plain.png',
    accent: '#5E6B72',
    status: 'ready',
    chapters: [nuh1, nuh2, nuh3, nuh4, nuh5, nuh6],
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
    categories: ['mercy'],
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

/** Night numerals, in one place. */
export const roman = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'] as const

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
