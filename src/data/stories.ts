/**
 * Qasas: the script.
 *
 * Every scene is sourced. `refs` renders inline beside the narration as small
 * citation tags; `degree` is the grading of that report (Qur'anic / ṣaḥīḥ /
 * ḥasan / tafsīr / NOT narrated).
 *
 * Grading rules (docs/content.md):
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
  /** Roman Hindi/Hinglish narration, matching the Hinglish audio track. */
  textHi?: string
  refs: Ref[]
  verse?: { ref: string; arabic: string; english: string }
  /**
   * Qur'anic wording this scene reads as plain narration, without quotation
   * marks. `text` must be copied exactly from `text`. The audio engine holds
   * a beat before these lines and gives them the hall, as it does for quotes.
   */
  recited?: { loc: string; text: string }[]
}

export type Chapter = {
  id: string
  title: string
  kicker: string
  scenes: Scene[]
  tint: [string, string]
  leftOut?: { claim: string; reason: string }[]
  /** Languages that actually have a recording. Omitted means all of them. */
  audioLanguages?: ('en' | 'hi')[]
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

/**
 * A long-form retelling in preparation. These stay separate from the ordinary
 * season shelf and its counts, but a ready chapter uses the same script and
 * audio player as any other chapter. Long-form chapters only autoplay into
 * the next long-form chapter, never into a season night.
 */
export type LongerChapter = {
  id: string
  title: string
  reference: string
  status: 'writing' | 'ready'
  audio?: { en?: string; hi?: string }
  duration?: { en?: number; hi?: number }
  /**
   * The chapter's own painting. Black and white oil, with one vibrant hint of
   * the chapter's central object. `alt` describes the painting for a reader who
   * cannot see it. Chapters without one fall back to the version cover.
   */
  art?: { image: string; alt: string }
}

export type LongerVersion = {
  id: string
  title: string
  subtitle: string
  blurb: string
  cover: string
  status: 'writing' | 'ready'
  chapters: LongerChapter[]
}

type Category = { id: string; label: string; blurb: string; image: string; color: string }

const scene = (
  id: string,
  image: string,
  alt: string,
  caption: string,
  text: string,
  refs: Ref[],
  verse?: Scene['verse'],
  textHi?: string,
  audioEn?: string,
  recited?: Scene['recited'],
): Scene => ({
  id,
  image,
  alt,
  caption,
  text,
  ...(textHi ? { textHi } : {}),
  ...(audioEn ? { audioEn } : {}),
  ...(recited ? { recited } : {}),
  refs,
  verse,
})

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
  kicker: 'Chapter I',
  tint: ['#0B0D10', '#1A1410'],
  scenes: [
    scene(
      'stars',
      'stars.png',
      'Eleven faint stars burning unevenly in a heavy, oppressive night sky',
      'Canaan',
      'In Canaan a boy dreamed. He woke with it still burning in him, and he could not keep it to himself. He went to his father and told him plainly what he had seen: eleven stars, and the sun, and the moon, all of them bowed low before him.',
      [Q('12:4')],
      {
        ref: 'Qur’an 12:4',
        arabic: 'إِنِّي رَأَيۡتُ أَحَدَ عَشَرَ كَوۡكَبٗا وَٱلشَّمۡسَ وَٱلۡقَمَرَ رَأَيۡتُهُمۡ لِي سَٰجِدِينَ',
        english: '“I saw eleven stars, and the sun and the moon: I saw them bowing down to me.”',
      },"Kana’an mein ek ladke ne khwaab dekha. Neend khuli, lekin khwaab andar hi andar roshan tha. Woh use apne tak nahi rakh paaya. Abbu ke paas gaya aur seedha bataya: \"Maine khwaab mein gyarah sitare dekhe, suraj aur chaand bhi. Sab mere saamne jhuk rahe the.\"",
    ),
    scene(
      'dunes',
      'dunes.png',
      'Dark dunes receding into haze',
      'What the dream cost',
      'Yaqub understood what his son did not. His first word was not joy. It was a warning. Say nothing of this to your brothers, or they will plot against you; Shayṭān is to man a clear enemy. A father knew his own house well enough to be afraid of it.',
      [Q('12:5'), { work: 'Tafsīr Ibn Kathīr', loc: 'on 12:5', degree: 'tafsir' }],
      undefined,"Yaqub samajh gaye ki is khwaab ka wazan unka beta abhi nahi samajh sakta. Unka pehla jawaab khushi nahi, ek narm si hidayat thi: \"Beta, yeh baat apne bhaiyon ko mat batana. Woh tumhare khilaaf chaal chal sakte hain. Shaitaan insaan ka khula dushman hai.\" Ek baap ko kabhi kabhi apne hi ghar ka darr pehle dikh jaata hai.",
    ),
    scene(
      'ruins',
      'ruins.png',
      'Collapsed mudbrick walls half buried in sand at dusk',
      'The house',
      'For the dream did not stay in that room. It became a splinter in the brothers’ hearts. They counted themselves many and him one; they counted that they were stronger, and therefore that they were owed. Envy rarely announces itself. It arrives disguised as a grievance.',
      [Q('12:8'), Q('12:9')],
      undefined,"Khwaab us kamre mein band nahi raha. Bhaiyon ke dil mein chubhan ban kar reh gaya. Woh apni tadaad gin rahe the, Yusuf ki tanhaai gin rahe the, phir apni taaqat ko apna haq samajhne lage. Hasad aksar apna naam nahi batata. Pehle woh shikayat ban kar aata hai.",
    ),
    scene(
      'shirt',
      'shirt.png',
      'A torn linen garment on dark wet stone',
      'The pact',
      'And so it was settled among them: do not kill him, cast him into the depths of the well, some caravan will take him away. They said it to each other as though it were mercy. Then they came back to their father weeping with a shirt in their hands.',
      [Q('12:10'), Q('12:16')],
      undefined,"Phir bhaiyon ne aapas mein faisla kar liya: \"Yusuf ko maarna nahi. Kuen mein daal do. Koi musafir qafila use le jaayega.\" Unhone is sakht faisle ko apne saamne reham jaisa bana kar rakha. Shaam ko wahi log aansu liye ghar laute, haath mein Yusuf ki qameez.",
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
        arabic: 'فَصَبۡرٞ جَمِيلٞۖ وَٱللَّهُ ٱلۡمُسۡتَعَانُ',
        english: '“So: beautiful patience. And God is the one whose help is sought.”',
      },"Qameez par jhootha khoon tha. Yaqub ne use dekha, aur kahani par yaqeen nahi kiya; qameez bhi unke lafzon se mel nahi khaati thi. Magar jo ho chuka tha, use palta nahi sakte the. Unhone bas kaha: \"Sabr-e-jameel.\" Usi waqt, andhere kuen mein, ek ladka aasmaan ke chhote se tukde ko dekh raha tha.",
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
  kicker: 'Chapter II',
  tint: ['#080B0F', '#141A1E'],
  scenes: [
    scene(
      'dunes',
      'dunes.png',
      'A caravan reduced to faint silhouettes on vast dark dunes',
      'The depths',
      'They took him out past the last fields, to where the ground gives way. And they cast him into the depths of the well. The Qur’an gives no sound to it, no plea, no record of what he said. Only the well, and the boy inside it.',
      [Q('12:10')],
      undefined,"Bhai Yusuf ko aakhri kheton se bhi aage le gaye, jahan zameen achanak neeche khul jaati thi. Phir use kuen ke andar phenk diya. Qur’an yahan na cheekh sunata hai, na faryaad; bas ek kuan, aur uske andar akela ladka. Kahani humein itna hi dikhati hai.",
    ),
    scene(
      'well',
      'well.png',
      'Looking straight down into a black well mouth',
      'A circle of sky',
      'He sat below in the cool and the dark. What he had was a circle of sky and the few stars still burning in it, and the memory of a dream that now looked like a cruelty rather than a promise.',
      [Q('12:10'), { work: 'Tafsīr Ibn Kathīr', loc: 'on 12:10', degree: 'tafsir' }],
      undefined,"Neeche thandak thi, andhera tha. Upar bas aasmaan ka ek chhota gol tukda aur kuch jalte sitare. Yusuf ko apna khwaab yaad aaya hoga; ab woh waada kam, zulm zyada lagta hoga. Kabhi kabhi umeed bhi andhere mein baith kar khud se sawaal karti hai.",
    ),
    scene(
      'shirt',
      'shirt.png',
      'A tattered, bloodstained shirt',
      'The lie',
      'Above, the brothers were already rehearsing it. They came to their father in the evening weeping, and they gave him the shirt. A wolf took him, they said. He looked at the tear and at the blood and knew the two did not agree. But grief is not always permitted to speak, so he kept it inside his chest.',
      [Q('12:16'), Q('12:17'), Q('12:18')],
      undefined,"Upar, bhai apni kahani tayyar kar chuke the. Shaam ko rote hue Yaqub ke paas aaye, qameez unke haath mein thi. \"Bhediya Yusuf ko kha gaya,\" unhone kaha. Yaqub ne phati qameez aur khoon dekha; dono baatein saath sach nahi ho sakti thin. Gham ko awaaz dene ka mauka nahi mila, toh woh chup rahe.",
    ),
    scene(
      'dunes',
      'dunes.png',
      'Dunes disappearing into dust haze',
      'A caravan',
      'Then a caravan passed, and their water-drawer let down his bucket, and the boy was drawn up out of the earth into the light. They did not see him as a deliverance. They saw merchandise. He was sold for a handful of dirhams, and taken away into a country he had never seen.',
      [Q('12:19'), Q('12:20')],
      undefined,"Phir ek qafila guzra. Paani bharne wale ne balti kuen mein utaari, aur Yusuf zameen ke andhere se roshni mein aa gaya. Un logon ne use bachcha nahi samjha; maal samjha. Kuch dirham mein bech diya, aur woh ek anjaan mulk ke safar par nikal pada.",
    ),
    scene(
      'ruins',
      'ruins.png',
      'Ruin in the desert at dusk',
      'The one left behind',
      'What the story keeps in view is not the boy who rose. It is the old man who stayed, and aged, and lost his sight in the years that followed, and who told his sons that he knew from God what they did not know.',
      [Q('12:86'), Q('12:96')],
      undefined,"Yusuf ki kahani mein nazar sirf upar pahunchne wale ladke par nahi rehti. Yaqub par bhi rehti hai: woh buzurg baap jo peeche reh gaye, saalon tak intezaar karte rahe, aankhon ki roshni kho baithe, phir bhi kehte rahe, Allah ki taraf se main woh jaanta hoon jo tum nahi jaante.",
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
  kicker: 'Chapter III',
  tint: ['#08090D', '#1B1A18'],
  scenes: [
    scene(
      'prison',
      'prison.png',
      'A bare stone cell with one high slit of cold light',
      'The accusation',
      'He grew up in a house that was not his, in a country that was not his. And then he was accused of a thing he had not done. He spoke the truth and it was not enough. The door closed anyway.',
      [Q('12:21'), Q('12:23'), Q('12:25')],
      undefined,"Yusuf ek aise ghar mein bade hue jo unka nahi tha, ek aise mulk mein jo unka nahi tha. Phir un par us kaam ka ilzaam aaya jo unhone kiya hi nahi. Sach bola, phir bhi kaafi na hua. Darwaza unke peeche band ho gaya. Kabhi sach tumhein foran azaad nahi karta; kabhi bas tumhein apni jagah seedha khada rakhta hai.",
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
        arabic: 'رَبِّ ٱلسِّجۡنُ أَحَبُّ إِلَيَّ مِمَّا يَدۡعُونَنِيٓ إِلَيۡهِ',
        english: '“My Lord, prison is dearer to me than that to which they invite me.”',
      },"Unke saamne aasaan raasta tha, lekin uski keemat unki sachchai hoti. Yusuf ne saaf kaha: \"Mujhe us kaam se qaidkhana manzoor hai jiski taraf tum bula rahe ho.\" Unhein qaid kar diya gaya. Andhera lamba tha, magar unhone apne Rabb se shikayat nahi ki. Apni had par qayam rehna bhi ek tarah ka sabr hai.",
    ),
    scene(
      'hall',
      'hall.png',
      'A vast dark hall, one shaft of light, a silver cup',
      'Two dreams',
      'Years, in a room. Then two prisoners came to him with dreams, and he read them truly. And he did not ask to be let out. He asked instead that his case be remembered. The one who should have remembered forgot, and the years went on.',
      [Q('12:36'), Q('12:41'), Q('12:42')],
      undefined,"Saal ek hi kamre mein guzre. Phir do qaidi apne khwaab lekar aaye. Yusuf ne dono ki baat samjhi, unke khwaab ka matlab bataya. Rihai maangne ke bajaye bas itna kaha: \"Baahar jaakar mera maamla yaad rakhna.\" Jise yaad rakhna tha, woh bhool gaya. Saal phir aage badhte rahe.",
    ),
    scene(
      'hall',
      'hall.png',
      'The hall, lit from above',
      'The king’s dream',
      'At last a king dreamed seven thin cows devouring seven fat, and seven dry ears of corn, and no one in that kingdom could read it. The forgotten man was remembered. Seven years of plenty, then seven of want: store the grain. He gave the reading and asked for nothing.',
      [Q('12:43'), Q('12:46'), Q('12:47'), Q('12:49')],
      undefined,"Aakhir badshah ko khwaab aaya: saat dubli gaayein saat moti gaayon ko nigal rahi hain, aur saat sookhi baaliyan. Mahal mein koi matlab na samajh saka. Tab us qaidi ko yaad kiya gaya jise sab bhool chuke the. Yusuf ne kaha: \"Saat saal bharpoor fasal hogi, phir saat saal qahat. Anaaj sambhaal kar rakhna.\" Jawaab tha, aur uske saath ek poora plan.",
    ),
    scene(
      'dawn',
      'dawn.png',
      'A heavy grey sky breaking to a thin band of ember light',
      'Out of the prison',
      'And then he walked out of the prison into a palace in a single morning. But before he would take the keys, he asked a question: what became of the women whose case was the reason for all this? He would not accept a position on top of a reputation that had not been cleared.',
      [Q('12:51'), Q('12:54'), Q('12:55')],
      undefined,"Ek hi subah qaidkhane ka darwaza khula aur mahal ka raasta saamne tha. Lekin Yusuf ne pehle ek sawaal uthaya: \"Un auraton ka kya maamla tha?\" Jis ilzaam ne unhein qaid tak pahunchaya, uski sachchai pehle saamne aani chahiye thi. Woh aisi izzat qabool nahi karenge jiske neeche purana daagh chhupa ho.",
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
  kicker: 'Chapter IV',
  tint: ['#0A0B0E', '#221A16'],
  scenes: [
    scene(
      'hall',
      'hall.png',
      'A silver cup on a bare table in a dark hall',
      'Bring me your brother',
      'When the years of plenty had been gathered, he said to the men who came for grain: bring me a brother of yours, that I may see him. He asked for one thing only. It had been years since he had asked for anything.',
      [Q('12:59'), Q('12:68')],
      undefined,"Jab anaaj ke liye log Misr aaye, Yusuf ne ek hi baat kahi: \"Agli baar apne chhote bhai ko bhi saath laana. Main use dekhna chahta hoon.\" Bas itni si darkhwast. Itne saalon mein pehli baar unhone kisi se kuch maanga tha.",
    ),
    scene(
      'hall',
      'hall.png',
      'The dark hall, a single cold shaft of light',
      'What he did not say',
      'He did not say: I am your brother, the one you left at the bottom of a well. He fed them and gave them their measure, and then he placed the cup in the bag of the youngest. There was a purpose in it: a way to keep the boy close without naming the wound.',
      [Q('12:70'), Q('12:76')],
      undefined,"Yusuf ne unse yeh nahi kaha, \"Main tumhara wahi bhai hoon jise tum kuen mein chhod aaye the.\" Unhone khana khilaya, har ek ka hissa poora diya, phir sabse chhote bhai ki bori mein pyaala rakhwa diya. Unke paas ek wajah thi: ladke ko paas rokna, bina abhi purane zakhm ka naam liye.",
    ),
    scene(
      'prison',
      'prison.png',
      'Cold light in a stone cell',
      'You are thieves',
      'The call went out before the caravan had gone far. They were brought back, and they protested, and then the cup was found, and their faces fell. One of them had lost a brother already and now had lost his place. None of them had been told the truth of what was happening to them.',
      [Q('12:70'), Q('12:77')],
      undefined,"Qafila zyada door nahi gaya tha ki peeche se awaaz aayi: \"Ruko! Badshah ka pyaala chori hua hai!\" Bhai lautaye gaye, sabne inkaar kiya, phir pyaala mil gaya. Chehre utar gaye. Pehle ek bhai kho chuke the, ab doosre ki baari thi. Unhein abhi tak samajh nahi aa raha tha ki yeh sab kis liye ho raha hai.",
    ),
    scene(
      'dawn',
      'dawn.png',
      'A thin band of first light under heavy cloud',
      'I am Yusuf',
      'And then Yusuf spoke, and everything they had believed about that day in the desert was set on its head. He said it without triumph. Do you know what you did to Yusuf and to his brother, when you were ignorant? They saw him. They said: are you truly Yusuf?',
      [Q('12:89'), Q('12:90')],
      {
        ref: 'Qur’an 12:90',
        arabic: 'قَالَ أَنَا۠ يُوسُفُ وَهَٰذَآ أَخِي',
        english: '“I am Yusuf, and this is my brother.”',
      },"Phir Yusuf ne unki taraf dekha aur kaha: \"Kya tumhein yaad hai, naasamajhi ke din tumne Yusuf aur uske bhai ke saath kya kiya tha?\" Unke chehre badal gaye. \"Kya tum hi Yusuf ho?\" Unki awaaz mein pehchaan bhi thi, yakeen na aane ka darr bhi.",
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
        arabic: 'لَا تَثۡرِيبَ عَلَيۡكُمُ ٱلۡيَوۡمَ',
        english: '“No blame upon you today. May God forgive you.”',
      },"Yusuf ne kaha: \"Jo Allah se darte hain aur sabr karte hain, Allah unki neki ka ajr zaya nahi karta.\" Bhaiyon ne sar jhuka kar kaha: \"Allah ne tumhein hum par fazeelat di.\" Yusuf chahte toh har baat ka hisaab maang sakte the. Unhone bas kaha: \"Aaj tum par koi ilzaam nahi.\"",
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
  kicker: 'Chapter V',
  tint: ['#0C0A08', '#2A1D12'],
  scenes: [
    scene(
      'dawn',
      'dawn.png',
      'A first, thin light over a black horizon',
      'The caravan left',
      'When the caravan left Egypt, their father said in Canaan: I can indeed smell Yusuf, if only you did not think me senile. His family told him he was lost in an old thought. He said: I know from God what you do not know.',
      [Q('12:94'), Q('12:95'), Q('12:96')],
      undefined,"Jab qafila Misr se nikla, Kana’an mein Yaqub ne kaha: \"Mujhe Yusuf ki khushboo aa rahi hai. Bas tum mujhe budhape ki baat samajh kar taal mat dena.\" Ghar walon ne unhein purane khayalon mein khoya hua samjha. Yaqub ne kaha: \"Allah ki taraf se main woh jaanta hoon jo tum nahi jaante.\"",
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
        arabic: 'فَلَمَّآ أَن جَآءَ ٱلۡبَشِيرُ أَلۡقَىٰهُ عَلَىٰ وَجۡهِهِۦ فَٱرۡتَدَّ بَصِيرٗا',
        english: '“Then, when the bearer of good news arrived, he cast it over his face, and his sight returned.”',
      },"Khushkhabri laane wala aaya. Usne Yusuf ki qameez Yaqub ke chehre par rakhi, aur unki nazar laut aayi. Itne saal tak koi khabar nahi thi. Woh boodhe hue, dekh nahi paate the, aur log kehte the woh purani baat chhod nahi rahe. Phir bhi unhone sabr ka daaman nahi chhoda.",
    ),
    scene(
      'cover',
      'cover.png',
      'A monumental dark desert under a heavy sky',
      'The interpretation',
      'And they all came, and bowed, and the dream from the desert made sense at last. The sun and the moon and the eleven, after all the years of waiting. He said: my Lord has made it true. Not: I have arrived.',
      [Q('12:99'), Q('12:100')],
      undefined,"Sab ghar wale ikattha hue. Gyarah sitare, suraj aur chaand, jo bachpan ke khwaab mein jhuke the, ab unke saamne haqeeqat ban kar khade the. Yusuf ne aasman ki taraf dekha: \"Mere Rabb ne mera khwaab sach kar diya.\" Unhone kamyabi ka sehra apne sar nahi baandha.",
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
        arabic: 'تَوَفَّنِي مُسۡلِمٗا وَأَلۡحِقۡنِي بِٱلصَّـٰلِحِينَ',
        english: '“Take my soul in the fold of those who surrendered, and join me with the righteous.”',
      },"Itni bulandi par bhi Yusuf ne apni tareef nahi ki. Unhone dua ki: \"Mere Rabb, mujhe apne saamne farmabardaar rakh, aur nek logon ke saath mila.\" Kuen se mahal tak ka safar poora tha; ab unki fikr bas yeh thi ki aakhri manzil bhi seedhi ho.",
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
  kicker: 'Chapter VI',
  tint: ['#0A0909', '#1E1812'],
  scenes: [
    scene(
      'n6-telling',
      'n6-telling.png',
      'A vast dark landscape under a heavy sky',
      'The story itself',
      'It would be easy to remember only the ends and forget what lies between them. He began in a well and finished above a kingdom, yes. But there was a life in the middle, and the middle is where the patience was spent.',
      [Q('12:102')],
      {
        ref: 'Qur’an 12:102',
        arabic: 'ذَٰلِكَ مِنۡ أَنۢبَآءِ ٱلۡغَيۡبِ نُوحِيهِ إِلَيۡكَ',
        english: '“That is of the tidings of the unseen which We reveal to you.”',
      },"Kahani ka anjaam yaad rakhna aasaan hai: kuen se nikla ladka aakhir mein saltanat ke qareeb pahunchta hai. Magar beech mein ek poori zindagi thi. Sabr wahin kharch hua, un lamhon mein jinka koi jashn nahi manata.",
    ),
    scene(
      'n6-road',
      'n6-road.png',
      'A single pale path cutting through dark dunes',
      'The straight road',
      'And He said of that story what no telling of it had said before: most people, however much you wish it, will not believe. So the telling was never a bargain to be struck. It was a road to be walked with clear sight, and then left in God’s hands.',
      [Q('12:103'), Q('12:104'), Q('12:108')],
      {
        ref: 'Qur’an 12:108',
        arabic: 'قُلۡ هَٰذِهِۦ سَبِيلِيٓ أَدۡعُوٓاْ إِلَى ٱللَّهِۚ عَلَىٰ بَصِيرَةٍ',
        english: '“Say: this is my way. I invite to God with clear insight.”',
      },"Surah humein ek sach yaad dilati hai: \"Aksar log, tum jitna bhi chaho, imaan nahi laayenge.\" Is kahani ko sunana koi sauda nahi tha, jahan har koi maan jaaye. Yeh bas sach dekh kar raaste par chalna tha, aur nateeja Allah ke hawale kar dena tha.",
    ),
    scene(
      'n6-signs',
      'n6-signs.png',
      'Cracked earth and old foundations half buried in sand',
      'Passing the signs',
      'Walk the earth, and look at the end of those who came before you. That is what the close of the surah asks of a reader: not to admire the story, but to read the ground. There are signs in the heavens and the earth, and people pass them by with their faces turned away.',
      [Q('12:105'), Q('12:106'), Q('12:109')],
      undefined,"Zameen par safar karo. Dekho, tumse pehle guzre logon ka anjaam kya hua. Surah ke aakhir mein paigham yahi hai: kahani ki tareef par mat ruk jao; zameen ko padho. Aasmaan aur mitti mein nishaniyan har taraf hain. Sawal yeh hai: kya hum unhein dekh bhi rahe hain?",
    ),
    scene(
      'n6-despaired',
      'n6-despaired.png',
      'A ruined stone shelter open to a thin band of light',
      'Until it seemed lost',
      'And then the verse that keeps every long thing honest. When the messengers had nearly given up, and thought that they themselves had been lied to, Our help came. Not earlier. When everything had run out first.',
      [Q('12:110')],
      {
        ref: 'Qur’an 12:110',
        arabic: 'حَتَّىٰٓ إِذَا ٱسۡتَيۡـَٔسَ ٱلرُّسُلُ وَظَنُّوٓاْ أَنَّهُمۡ قَدۡ كُذِبُواْ جَآءَهُمۡ نَصۡرُنَا',
        english: '“Until, when the messengers despaired and thought that they had been lied to, Our help came to them.”',
      },"Phir woh aayat aati hai jo intezaar ko jhoothi tasalli nahi banne deti. Jab paighambar lagbhag mayoos ho gaye, aur logon ne unhein jhutla diya, tab Allah ki madad aayi. Pehle nahi. Jab raaste band lagne lage, tab.",
    ),
    scene(
      'n6-closing',
      'n6-closing.png',
      'Eleven stars settling toward a lit horizon',
      'A lesson for those who reason',
      'In their stories there is a lesson for people of understanding. This was no invented tale. And so the season closes where it opened, on a boy under eleven stars, except that now we know what it cost him to stand beneath them again.',
      [Q('12:111')],
      undefined,"Unke qisson mein samajhne walon ke liye ek sabak hai. Yeh banayi hui kahani nahi. Aur is tarah hum wapas usi tasveer par aate hain: gyarah sitaron ke neeche ek ladka. Ab hum jaante hain, us khwaab ko sach hote dekhne tak usne kitna kuch saha.",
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
  kicker: 'Chapter I',
  tint: ['#080A0C', '#171410'],
  scenes: [
    scene(
      'adam-c1-ground',
      'adam-c1-ground.png',
      'Vast dark wet earth under a black sky, one shallow hollow prepared in it',
      'Before there was anyone to watch',
      'Before there was anyone to watch, the earth was already here. Wide, dark, wet. Picture it: no name on any part of it, and no one to give one. And in the unseen, the angels stood in their ranks. They praised, and they declared His holiness. That was their work. Then the stillness broke. The first words ever spoken about the one who would walk this ground were spoken there, over the dust.',
      [Q('2:30')],
      undefined,"Koi dekhne wala nahi tha. Koi ghar nahi tha jahan se laut kar aaya jaaye. Bas zameen thi, chaudi aur andheri, baarish ke baad ki mitti jaisi. Upar, farishte apne maqam par khade the. Phir khamoshi tooti. Farishton ne pehli baar suna ki zameen par aane wale insaan ke baare mein kya kaha gaya.",
      '[hushed] Before there was anyone to watch, the earth was already here. [long pause] Wide, dark, wet. [pause] Picture it: no name on any part of it, and no one to give one. [pause] And in the unseen, the angels stood in their ranks. They praised, and they declared His holiness. That was their work. [long pause] Then the stillness broke. [slowly] The first words ever spoken about the one who would walk this ground were spoken there, over the dust.',
    ),
    scene(
      'adam-c1-decree',
      'adam-c1-decree.png',
      'A single blade of amber light falling from a black sky onto one bare patch of earth',
      'I am placing',
      'Then your Lord spoke to the angels: "I am placing in the earth a successor." A khalīfah. One who comes after, who stands in a place, and who answers for what he does with it. God did not describe a crown. He described a trust, laid on bare ground before the one who would carry it had been made. And the word has not changed. Someone is answerable for this earth. That someone is you.',
      [Q('2:30'), { work: 'Tafsīr Ibn Kathīr', loc: 'on 2:30', degree: 'tafsir' }],
      {
        ref: 'Qur’an 2:30',
        arabic: 'وَإِذۡ قَالَ رَبُّكَ لِلۡمَلَٰٓئِكَةِ إِنِّي جَاعِلٞ فِي ٱلۡأَرۡضِ خَلِيفَةٗ',
        english: '“And when your Lord said to the angels: I am placing in the earth a successor.”',
      },"Phir tumhare Rabb ne farishton se kaha: \"Main zameen par ek khalifa rakhne wala hoon.\" Khalifa, yaani woh jo baad mein aaye, zameen par rahe, aur apne kiye ka jawaab de. Taaj ki baat nahi thi. Yeh ek zimmedaari thi, jo insaan ke aane se pehle hi uske naam ho chuki thi. Aaj bhi yeh baat hum par lagu hoti hai.",
      '[calm] Then your Lord spoke to the angels: [pause] "I am placing in the earth a successor." [long pause] [serious] A khalīfah. One who comes after, who stands in a place, and who answers for what he does with it. [pause] God did not describe a crown. He described a trust, laid on bare ground before the one who would carry it had been made. [long pause] [slowly] And the word has not changed. Someone is answerable for this earth. [pause] That someone is you.',
    ),
    scene(
      'adam-c1-ranks',
      'adam-c1-ranks.png',
      'Ranks of pale luminous columns standing in ordered rows on a dark plain',
      'The ones who were already there',
      'The angels did not argue. They asked. "Will You place in it one who corrupts it and sheds blood, while we glorify You with praise and declare Your holiness?" It is an honest question. They knew what a creature with a choice can do. They were not refusing, and they were not jealous. They asked, plainly, and then they kept standing at their posts. A question is not a rebellion. They knew the difference.',
      [Q('2:30'), { work: 'Tafsīr Ibn Kathīr', loc: 'on 2:30', degree: 'tafsir' }],
      {
        ref: 'Qur’an 2:30',
        arabic: 'قَالُوٓاْ أَتَجۡعَلُ فِيهَا مَن يُفۡسِدُ فِيهَا وَيَسۡفِكُ ٱلدِّمَآءَ وَنَحۡنُ نُسَبِّحُ بِحَمۡدِكَ وَنُقَدِّسُ لَكَ',
        english: '“Will You place in it one who will corrupt it and shed blood, while we glorify You with praise and declare Your holiness?”',
      },"Farishton ne inkaar nahi kiya. Unhone seedha sawaal kiya: \"Kya Aap wahan aisi makhlooq rakhenge jo fasaad kare aur khoon bahaaye, jabki hum Aapki tasbeeh karte hain aur Aapki paaki bayaan karte hain?\" Sawaal sachcha tha. Ikhtiyaar mile toh koi kya kar sakta hai, woh jaante the. Sawaal karna baghawat nahi hota. Phir woh apne maqam par khade rahe.",
      '[calm] The angels did not argue. They asked. [pause] [curious] "Will You place in it one who corrupts it and sheds blood, while we glorify You with praise and declare Your holiness?" [long pause] [calm] It is an honest question. They knew what a creature with a choice can do. They were not refusing, and they were not jealous. They asked, plainly, and then they kept standing at their posts. [pause] [serious] A question is not a rebellion. They knew the difference.',
    ),
    scene(
      'adam-c1-cloud',
      'adam-c1-cloud.png',
      'A wall of black cloud over a thin lit horizon, one point of light held behind the dark',
      'What He knew',
      'The answer came back short. "I know what you do not know." No rebuke in it, and no promise that blood would never be shed. Only a knowledge the angels had not been given, held somewhere behind the dark. And that is where this story lives: in what God knew and they did not. Everything that follows, the clay, the names, the garden, the fall, is that one sentence opening.',
      [Q('2:30'), { work: 'Tafsīr Ibn Kathīr', loc: 'on 2:30', degree: 'tafsir' }],
      {
        ref: 'Qur’an 2:30',
        arabic: 'قَالَ إِنِّيٓ أَعۡلَمُ مَا لَا تَعۡلَمُونَ',
        english: '“He said: I know what you do not know.”',
      },"Jawaab chhota tha: \"Main woh jaanta hoon jo tum nahi jaante.\" Na daant, na yeh waada ki aage kabhi khoon nahi bahega. Bas ek aisa ilm tha jo farishton ko nahi diya gaya. Kahani isi farq ke andar basti hai: jo Allah jaanta tha, aur woh nahi jaante the. Mitti, naam, baagh, phir girna, sab usi ek jawaab ka khulna hai.",
      '[serious] The answer came back short. [pause] [reverent] "I know what you do not know." [long pause] [calm] No rebuke in it, and no promise that blood would never be shed. Only a knowledge the angels had not been given, held somewhere behind the dark. [pause] And that is where this story lives: in what God knew and they did not. [long pause] [slowly] Everything that follows, the clay, the names, the garden, the fall, is that one sentence opening.',
    ),
    scene(
      'adam-c1-clay',
      'adam-c1-clay.png',
      'The cut face of a bank of raw wet clay, a handful-shaped hollow taken from it',
      'The shape of the answer',
      'Then the answer began to take a shape. The Qur’an says it plainly: He created him from dust. Clay, and water, and a length of time the Qur’an does not count. Until that moment the successor had existed only as a sentence spoken to angels. Now the earth itself was asked to give something. And the story bent down to the dust, where you and I begin.',
      [Q('2:30'), Q('3:59')],
      undefined,"Phir yeh baat ek roop lene lagi. Kitaab batati hai ki insaan ki shuruaat mitti se hui. Mitti aur paani, phir ek aisa waqt jiska zikr kitaab nahi karti. Ab tak khalifa farishton se kaha gaya ek jumla tha. Ab zameen se kuch liya jaana tha. Kahani aasmaan se jhuki aur mitti tak aa pahunchi. Hum sab wahin se aaye.",
      '[calm] Then the answer began to take a shape. [pause] [reverent] The Qur’an says it plainly: He created him from dust. [long pause] [hushed] Clay, and water, and a length of time the Qur’an does not count. Until that moment the successor had existed only as a sentence spoken to angels. Now the earth itself was asked to give something. [pause] [slowly] And the story bent down to the dust, where you and I begin.',
      [{ loc: '3:59', text: 'He created him from dust.' }],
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
  kicker: 'Chapter II',
  tint: ['#0A0907', '#1C1710'],
  scenes: [
    scene(
      'adam-c2-handful',
      'adam-c2-handful.png',
      'Damp raw soil in low light, clods and small stones of many colours, a cupped hollow taken from it',
      'What He took',
      'Before the first man was a handful. The ḥadīth says it was taken from the earth itself, from every kind of ground: red and white and black, soft and hard. The Qur’an gives the making four names. Dust. Clay. Clay left standing until it changed. Clay that rings when it is struck. Four words for one slow work, and not one of them is gold.',
      [{ work: 'Sunan Abī Dāwūd', loc: '4693', degree: 'sahih' }, { work: 'Sunan al-Tirmidhī', loc: '2955, ḥasan ṣaḥīḥ', degree: 'hasan' }, Q('32:7')],
      {
        ref: 'Qur’an 32:7',
        arabic: 'ٱلَّذِيٓ أَحۡسَنَ كُلَّ شَيۡءٍ خَلَقَهُۥۖ وَبَدَأَ خَلۡقَ ٱلۡإِنسَٰنِ مِن طِينٖ',
        english: '“He who made everything He created good, and began the creation of man from clay.”',
      },"Pehle insaan se pehle, zameen se uthayi gayi ek mutthi thi. Hadees batati hai ki mitti har tarah ki jagah se li gayi: kahin laal, kahin safed, kahin kaali; kahin narm, kahin sakht. Qur'an us banawat ko chaar naam deta hai: khaak, geeli mitti, badal kar jam chuki mitti, aur thokne par goonjti mitti. Dheere dheere ek badan bana. Sona nahi, mitti.",
    ),
    scene(
      'adam-c1-clay',
      'adam-c1-clay.png',
      'The cut face of a bank of raw wet clay, lit along its upper ridge',
      'The clay that rings',
      'Then the clay was left to stand. It dried, and changed, and lost its wetness. What was left was a hollow form, and when it was struck it rang like a fired pot. That is the Qur’an’s own image for a man’s beginning. Something that sounded empty, because nothing had been put inside it yet. The body came first. The breath was still to come.',
      [Q('55:14'), Q('15:26')],
      {
        ref: 'Qur’an 55:14',
        arabic: 'خَلَقَ ٱلۡإِنسَٰنَ مِن صَلۡصَٰلٖ كَٱلۡفَخَّارِ',
        english: '“He created man from a clay that rings, like pottery.”',
      },"Phir us mitti ko waqt diya gaya. Woh sookhi, badli, aur ek khokhli shakl ban gayi. Thokar do toh paki hui handi ki tarah awaaz aaye. Insaan ki shuruaat ke liye Qur'an yahi tasveer deta hai: ek jism, jo abhi andar se khaali tha. Jism pehle tha. Saans abhi aani thi.",
    ),
    scene(
      'adam-c2-vessel',
      'adam-c2-vessel.png',
      'A tall rough mass of wet clay standing in dim light, hollowed at the top, a circling trail of dust at its base',
      'Hollow',
      'The form stood for as long as God willed. And Iblīs walked around it. He looked at it, and turned it over, and worked out what it was. Then he found the one thing that made it different from everything else made until then. It was hollow. It could be entered. It could be filled, and it could be emptied. He remembered that.',
      [{ work: 'Ṣaḥīḥ Muslim', loc: '2611a', degree: 'sahih' }],
      undefined,"Woh shakl utni der wahin rahi jitni Allah ne chaha. Iblees uske gird ghooma, use dekha, samajhne ki koshish ki. Phir usne ek baat pakdi: yeh andar se khaali hai. Iske andar kuch aa sakta hai, kuch bas sakta hai, aur kuch nikal bhi sakta hai. Usne yeh baat apne zehan mein rakh li.",
    ),
    scene(
      'adam-c1-decree',
      'adam-c1-decree.png',
      'A blade of warm light falling from a black sky onto the standing clay form',
      'Then We shaped him',
      'Then came the command, in its own order. "So when I have shaped him, and breathed into him of My spirit, fall down before him prostrate." The form first. Then the breath. And only then the bowing. Not a body made and a spirit added later, as an afterthought. Everything worth bowing to arrived with the breath.',
      [Q('15:29'), Q('38:72'), Q('17:61')],
      {
        ref: 'Qur’an 15:29',
        arabic: 'فَإِذَا سَوَّيۡتُهُۥ وَنَفَخۡتُ فِيهِ مِن رُّوحِي فَقَعُواْ لَهُۥ سَٰجِدِينَ',
        english: '“So when I have shaped him and breathed into him of My spirit, fall down before him prostrate.”',
      },"Phir hukm aaya: \"Jab Main ise poora bana doon aur ismein apni taraf se rooh phoonk doon, toh iske aage sajde mein jhuk jaana.\" Tarteeb par gaur karo: pehle badan, phir rooh, phir farishton ka sajda. Rooh baad mein jodi gayi koi cheez nahi thi. Insaan ko sajde ke laayak banane wali baat us saans ke saath aayi.",
    ),
    scene(
      'adam-c2-hollow',
      'adam-c2-hollow.png',
      'One hollow clay form in a pool of low light, many-coloured grains scattered at its base',
      'Why the children differ',
      'This is why the handful mattered. It was taken from every kind of ground, so that his children would come out like the ground. Red and white and black, and every shade between. Soft and hard. Gentle and difficult. No one is a copy of anyone else. Each of us is a different piece of the same earth, carried in one body. That is not a metaphor. It is how the making was done.',
      [{ work: 'Sunan Abī Dāwūd', loc: '4693', degree: 'sahih' }, { work: 'Sunan al-Tirmidhī', loc: '2955, ḥasan ṣaḥīḥ', degree: 'hasan' }],
      undefined,"Us mutthi mein har tarah ki mitti thi, isi liye usse aane wale log bhi ek jaise nahi. Rang alag, mizaj alag; koi narm-dil, koi sakht. Hum mein se koi kisi ki copy nahi. Sab ek hi zameen se aaye, par har kisi ki apni shakl hai. Yeh sirf misaal nahi. Insaan ki banawat aise hi hui.",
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
      reason: 'In Tirmidhī 3368, graded ḥasan ṣaḥīḥ by al-Albānī but ḥasan gharīb by Tirmidhī himself, and in no Ṣaḥīḥ. Left out to stay within the Qur’an and the Two Ṣaḥīḥs.',
    },
    {
      claim: 'Which day, or which part of the earth, or that the clay was gathered by the angel of death.',
      reason: 'Friday is in Muslim 2789, but the angel of death, and the specific grounds, are later narrative. Not narrated further.',
    },
  ],
}


const adam3: Chapter = {
  id: 'adam-3',
  title: 'The Names',
  kicker: 'Chapter III',
  tint: ['#08090B', '#191410'],
  scenes: [
    scene(
      'adam-c3-names',
      'adam-c3-names.png',
      'Many small unlike objects scattered on dark earth in pale light, each faintly lit as if named',
      'He taught him the names',
      'The question was not settled by power. It was settled by a lesson. God taught the man the names of things, all of them. Then He set the named things in front of the angels and said: "Tell Me their names, if you are truthful." If the new creature were really the lesser one, this would have been a small test. It was not.',
      [Q('2:31')],
      {
        ref: 'Qur’an 2:31',
        arabic: 'وَعَلَّمَ ءَادَمَ ٱلۡأَسۡمَآءَ كُلَّهَا ثُمَّ عَرَضَهُمۡ عَلَى ٱلۡمَلَـٰٓئِكَةِ فَقَالَ أَنۢبِـُٔونِي بِأَسۡمَآءِ هَـٰٓؤُلَآءِ إِن كُنتُمۡ صَٰدِقِينَ',
        english: '“And He taught Adam the names, all of them, then set them before the angels and said: tell Me the names of these, if you are truthful.”',
      },"Yeh sawaal taaqat se hal nahi hua. Ek sabak se hua. Allah ne Adam ko cheezon ke naam sikhaye, sab ke sab. Phir un cheezon ko farishton ke saamne rakh kar kaha: \"Agar tum apni baat mein sachche ho, toh inke naam batao.\" Agar insaan waqai kamtar hota, toh yeh aasaan imtehaan hota. Magar baat itni seedhi nahi thi.",
    ),
    scene(
      'adam-c1-decree',
      'adam-c1-decree.png',
      'A blade of warm amber light falling on one bare patch of dark earth',
      'What the angels said',
      'The angels did not guess, and they did not argue. They gave the only honest answer a being can give when knowledge has not been handed to it. "Glory be to You. We have no knowledge except what You have taught us. You are the All-Knowing, the All-Wise." They named their own limit. Then they called it His wisdom.',
      [Q('2:32')],
      {
        ref: 'Qur’an 2:32',
        arabic: 'قَالُواْ سُبۡحَٰنَكَ لَا عِلۡمَ لَنَآ إِلَّا مَا عَلَّمۡتَنَآۖ إِنَّكَ أَنتَ ٱلۡعَلِيمُ ٱلۡحَكِيمُ',
        english: '“They said: glory be to You. We have no knowledge except what You have taught us. You are the All-Knowing, the All-Wise.”',
      },"Farishton ne andaza nahi lagaya. Unhone behas bhi nahi ki. Bas sach kaha: \"Aap paak hain. Humein utna hi ilm hai jitna Aapne humein sikhaya. Beshak Aap sab jaante hain, har baat hikmat se karte hain.\" Unhone apni had maan li. Aur us had ko Allah ki hikmat ke hawale kar diya.",
    ),
    scene(
      'adam-c1-ground',
      'adam-c1-ground.png',
      'Vast dark wet earth under a black sky, one shallow hollow prepared in it',
      'Say their names',
      'Then the command turned to the man. "O Adam, tell them their names." And he told them. One by one, correctly, in front of everyone who had asked. Then God said: "Did I not tell you that I know the unseen of the heavens and the earth, and I know what you disclose and what you conceal?" There was nothing left to argue about.',
      [Q('2:33')],
      {
        ref: 'Qur’an 2:33',
        arabic: 'قَالَ يَـٰٓـَٔادَمُ أَنۢبِئۡهُم بِأَسۡمَآئِهِمۡۖ فَلَمَّآ أَنۢبَأَهُم بِأَسۡمَآئِهِمۡ قَالَ أَلَمۡ أَقُل لَّكُمۡ إِنِّيٓ أَعۡلَمُ غَيۡبَ ٱلسَّمَٰوَٰتِ وَٱلۡأَرۡضِ وَأَعۡلَمُ مَا تُبۡدُونَ وَمَا كُنتُمۡ تَكۡتُمُونَ',
        english: '“He said: O Adam, tell them their names. And when he had told them their names, He said: did I not tell you that I know the unseen of the heavens and the earth, and I know what you disclose and what you concealed?”',
      },"Ab hukm Adam ki taraf aaya: \"Adam, inhein in cheezon ke naam batao.\" Adam ne ek ek karke sahi naam bata diye. Phir Allah ne farishton ko yaad dilaya: \"Kya Maine tumse nahi kaha tha ki main aasmaan aur zameen ki chhupi baatein jaanta hoon? Jo tum saamne laate ho, aur jo chhupa lete ho, woh bhi.\" Ab jawaab saamne tha.",
    ),
    scene(
      'adam-c3-bow',
      'adam-c3-bow.png',
      'A field of pale light where luminous columns bow low, one tall column of dark smoke standing at its edge',
      'But one',
      'Then came the command the whole story had been reaching for. "Bow to him." And they bowed, all together, creatures of light going low at once. Except one. Not because the command was unclear. Not because he had a question. Because he had an answer of his own, and he was keeping it.',
      [Q('2:34'), Q('15:30'), Q('15:31'), Q('7:11')],
      undefined,"Phir woh hukm aaya jahan tak poori kahani pahunch rahi thi: \"Adam ke aage sajde mein jhuk jao.\" Noor se bane farishte ek saath jhuk gaye. Ek ko chhod kar. Usne hukm galat samjha nahi tha, na hi use koi sawaal rok raha tha. Uske zehan mein apna hi jawaab tha, aur woh usse chhodne ko tayyar nahi tha.",
    ),
    scene(
      'adam-c3-fire',
      'adam-c3-fire.png',
      'A single column of smokeless fire burning apart among ranks of pale luminous columns',
      'Not one of them',
      'The Qur’an is clear about him, and it is easy to miss. He was not an angel who slipped. He was of the jinn, made of smokeless fire, standing in the ranks of light when the command came. And the verse says it plainly: "He was of the jinn, and he broke away from the command of his Lord."',
      [Q('18:50'), { work: 'Ṣaḥīḥ Muslim', loc: '2996', degree: 'sahih' }, { work: 'Sunan al-Tirmidhī', loc: 'on the three creations', degree: 'hasan' }],
      {
        ref: 'Qur’an 18:50',
        arabic: 'إِلَّآ إِبۡلِيسَ كَانَ مِنَ ٱلۡجِنِّ فَفَسَقَ عَنۡ أَمۡرِ رَبِّهِۦٓ',
        english: '“Except Iblīs: he was of the jinn, and he broke away from the command of his Lord.”',
      },"Qur'an ek zaroori baat saaf karta hai: Iblees farishta nahi tha. Woh jinnon mein se tha, aag se bana tha. Farishton ki saf mein maujood tha jab hukm aaya. Aur aayat saaf kehti hai: \"Woh jinnon mein se tha, aur usne apne Rabb ke hukm se munh mod liya.\" Yahin se uski kahani insaan ki kahani se takraati hai.",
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
      reason: 'The dialogue about fire and clay is in 7:12 and 38:76, but the exchanges the storytellers add, about his name, his former rank, and his service among the angels, are not in the Qur’an or the Two Ṣaḥīḥs. He refuses in Chapter IV, where the questioning belongs.',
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
  kicker: 'Chapter IV',
  tint: ['#0A0708', '#1D1210'],
  scenes: [
    scene(
      'adam-c3-bow',
      'adam-c3-bow.png',
      'A field of pale light where luminous columns bow low, one tall column of dark smoke standing upright at its edge',
      'What are you',
      'The question came three times, and each time it closed a door. "What prevented you from bowing? Were you proud, or were you of the high ones?" And again: "What kept you from bowing to what I made with My own two hands?" And once more, shorter: "What is with you that you are not among those who bow?" None of them invite a story. They invite an answer.',
      [Q('7:12'), Q('38:75'), Q('15:32')],
      {
        ref: 'Qur’an 38:75',
        arabic: 'قَالَ يَـٰٓإِبۡلِيسُ مَا مَنَعَكَ أَن تَسۡجُدَ لِمَا خَلَقۡتُ بِيَدَيَّۖ أَسۡتَكۡبَرۡتَ أَمۡ كُنتَ مِنَ ٱلۡعَالِينَ',
        english: '“Iblīs, what prevented you from bowing to what I created with My own two hands? Were you proud, or were you of the high ones?”',
      },"Sawaal baar baar aaya, magar baat ek hi thi: \"Tujhe sajde se kis cheez ne roka? Kya tu ghamand mein tha, ya apne aap ko uncha samajhta tha?\" Phir: \"Maine apne haathon se jise banaya, uske aage jhukne se tujhe kisne roka?\" Ek baar aur, bilkul seedha: \"Tujhe kya hua ki tu sajda karne walon mein nahi tha?\" Koi sawaal kahani nahi maang raha tha. Bas ek seedha jawaab.",
    ),
    scene(
      'adam-c4-made',
      'adam-c4-made.png',
      'Two mounds side by side on dark ground, one of glowing ember-fire and one of dark clay, under one shaft of light',
      'The comparison',
      'And his answer is the first argument in the story. "I am better than him. You created me from fire, and You created him from clay." He answered a command with a comparison. And nobody had asked him what the two of them were made of. Both were made by the same hands. Every error that comes after this one begins in that small step.',
      [Q('7:12'), Q('38:76'), Q('15:33'), Q('17:61')],
      {
        ref: 'Qur’an 7:12',
        arabic: 'قَالَ أَنَا۠ خَيۡرٞ مِّنۡهُ خَلَقۡتَنِي مِن نَّارٖ وَخَلَقۡتَهُۥ مِن طِينٖ',
        english: '“I am better than him. You created me from fire, and You created him from clay.”',
      },"Aur yeh uska jawaab tha: \"Main isse behtar hoon. Tune mujhe aag se banaya, aur ise mitti se.\" Hukm ka jawaab usne muqable se diya. Kisi ne usse yeh nahi poocha tha ki dono kis cheez se bane hain. Dono Allah ki makhlooq the. Usne apni qeemat khud tay ki, aur yahi pehli galti thi.",
    ),
    scene(
      'adam-c4-fall',
      'adam-c4-fall.png',
      'One thin streak of falling ember across a vast black plain, a seam of pale light far above',
      'Get out',
      'The reply was not a debate. It was a dismissal, three times over, and the words grow shorter and heavier. "Get down from here, for it is not for you to be proud in it." "Get out: you are among the humiliated." "Get out from here, for you are outcast." A going down. Not a lifting up.',
      [Q('7:13'), Q('15:34'), Q('38:77'), Q('7:18')],
      {
        ref: 'Qur’an 7:13',
        arabic: 'قَالَ فَٱهۡبِطۡ مِنۡهَا فَمَا يَكُونُ لَكَ أَن تَتَكَبَّرَ فِيهَا فَٱخۡرُجۡ إِنَّكَ مِنَ ٱلصَّـٰغِرِينَ',
        english: '“Get down from here. It is not for you to be proud in it. So get out: you are among the humiliated.”',
      },"Behas nahi hui. Hukm ke baad hukm aaya: \"Yahan se neeche utar, tujhe yahan ghamand karne ka haq nahi.\" Phir: \"Nikal ja, tu zaleel kiya gaya.\" Aur phir: \"Yahan se chala ja, tu dhutkaara gaya.\" Har baar lafz aur bhaari hue. Yeh bulandi nahi thi. Yeh neeche girna tha.",
    ),
    scene(
      'adam-c4-road',
      'adam-c4-road.png',
      'A single straight pale road running to a dark vanishing point across a black plain',
      'Respite',
      'Then he did the thing that makes him dangerous rather than merely wrong. He did not curse. He did not sulk. He asked for time. "My Lord, give me respite until the day they are raised." And it was granted, to a fixed term he was not told. He was not forgiven. He was permitted. Those are not the same thing.',
      [Q('7:14'), Q('7:15'), Q('15:36'), Q('15:37'), Q('15:38'), Q('38:79'), Q('38:80')],
      {
        ref: 'Qur’an 15:36',
        arabic: 'قَالَ رَبِّ فَأَنظِرۡنِيٓ إِلَىٰ يَوۡمِ يُبۡعَثُونَ',
        english: '“My Lord, give me respite until the day they are raised.”',
      },"Phir usne kuch aisa maanga jisne use sirf ghalat nahi, khatarnaak bana diya. Usne waqt maanga: \"Mere Rabb, mujhe us din tak mohlat de jab sab dobara uthaye jaayenge.\" Mohlat mil gayi, ek tay waqt tak. Maafi nahi mili. Sirf waqt mila. Dono baatein ek jaisi nahi hoti.",
    ),
    scene(
      'adam-c4-watch',
      'adam-c4-watch.png',
      'A straight pale road with four faint dark wisps crouched at its four edges, never on the road itself',
      'The straight path, watched',
      'Then he said what he would do with the time, and the honesty of it is the chilling part. "Because You have led me astray, I will sit in wait for them on Your straight path." From before them, and behind them, on their right and on their left. Not to block the road. To stand beside it, and make it look uncertain. And then, in the same breath: "except Your sincere servants."',
      [Q('7:16'), Q('7:17'), Q('15:39'), Q('15:40'), Q('38:82'), Q('38:83')],
      {
        ref: 'Qur’an 7:16',
        arabic: 'قَالَ فَبِمَآ أَغۡوَيۡتَنِي لَأَقۡعُدَنَّ لَهُمۡ صِرَٰطَكَ ٱلۡمُسۡتَقِيمَ',
        english: '“Because You have led me astray, I will sit in wait for them on Your straight path.”',
      },"Phir usne bataya ki woh us waqt ka kya karega: \"Tune mujhe gumraah hone diya, ab main Tere seedhe raaste par insaan ka intezaar karunga.\" Aage se, peeche se, daayein se, baayein se. Raasta band karne ke liye nahi, us par chalna mushkil dikhane ke liye. Aur phir usne khud hi ek had bhi maani: \"Tere sachche bandon par mera zor nahi chalega.\"",
      undefined,
      [{ loc: '7:17', text: 'From before them, and behind them, on their right and on their left.' }],
    ),
    scene(
      'adam-c1-ground',
      'adam-c1-ground.png',
      'Vast dark wet earth under a black sky, one shallow hollow prepared in it',
      'No authority',
      'And the answer to that speech is not a threat. It is a limit. "Over My servants you have no authority, except those who follow you of their own choosing." He was given time. He was not given power. Every whisper he will ever make has to be accepted by someone before it can do anything. The road stays straight. He can only stand beside it, and talk.',
      [Q('15:42'), Q('17:65'), Q('7:27')],
      {
        ref: 'Qur’an 15:42',
        arabic: 'إِنَّ عِبَادِي لَيۡسَ لَكَ عَلَيۡهِمۡ سُلۡطَٰنٌ إِلَّا مَنِ ٱتَّبَعَكَ مِنَ ٱلۡغَاوِينَ',
        english: '“Over My servants you have no authority, except those who follow you, of the astray.”',
      },"Jawaab dhamki nahi tha. Ek had thi: \"Mere bandon par tera koi ikhtiyaar nahi, siwaye unke jo apni marzi se tere peeche chalenge.\" Iblees ko waqt mila, kisi par zabardasti karne ki taaqat nahi. Uska behkaawa tabhi kuch karta hai jab koi use apna le. Raasta ab bhi seedha hai. Woh bas kinaare khada hokar awaaz de sakta hai.",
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
  kicker: 'Chapter V',
  tint: ['#080A09', '#181710'],
  scenes: [
    scene(
      'adam-c5-garden',
      'adam-c5-garden.png',
      'A dark garden before dawn, trees layered from shadow into warm light, a pale path between them, fruit faintly glowing',
      'Dwell',
      'The first word about the garden is not a warning. It is a gift. "Dwell, you and your wife, in the garden, and eat from it freely, wherever you wish." No one was told to earn it. No one was told to deserve it. Before the first prohibition in this story there is abundance. The order matters.',
      [Q('2:35'), Q('7:19')],
      {
        ref: 'Qur’an 2:35',
        arabic: 'وَقُلۡنَا يَـٰٓـَٔادَمُ ٱسۡكُنۡ أَنتَ وَزَوۡجُكَ ٱلۡجَنَّةَ وَكُلَا مِنۡهَا رَغَدًا حَيۡثُ شِئۡتُمَا وَلَا تَقۡرَبَا هَٰذِهِ ٱلشَّجَرَةَ فَتَكُونَا مِنَ ٱلظَّـٰلِمِينَ',
        english: '“Dwell, you and your wife, in the garden, and eat from it freely wherever you wish. But do not come near this tree, or you will be of the wrongdoers.”',
      },"Baagh ke baare mein pehli baat manaahi nahi, ek tohfa thi: \"Tum aur tumhari biwi yahan raho. Jahan se dil chahe, aaraam se khao.\" Na kisi ne kamane ko kaha, na apne aap ko saabit karne ko. Is kahani mein pehle farakhi aati hai. Uske baad ek had. Yeh tarteeb maayne rakhti hai.",
    ),
    scene(
      'adam-c1-decree',
      'adam-c1-decree.png',
      'A blade of warm amber light falling on one bare patch of dark earth',
      'One tree, and the word near',
      'Then one prohibition, and it is wider than the fruit. "Do not come near this tree." Not: do not eat. Do not come near. A boundary drawn with a margin between the person and the edge, the way every later command in the Qur’an keeps people from ruin. And it ends on a quiet word: "or you will be of the wrongdoers."',
      [Q('2:35'), Q('7:19')],
      {
        ref: 'Qur’an 7:19',
        arabic: 'وَلَا تَقۡرَبَا هَٰذِهِ ٱلشَّجَرَةَ فَتَكُونَا مِنَ ٱلظَّـٰلِمِينَ',
        english: '“And do not come near this tree, or you will be of the wrongdoers.”',
      },"Phir ek baat se roka gaya, aur lafz phal se bade the: \"Is ped ke paas bhi mat jaana.\" Sirf khaane se mana nahi kiya. Paas jaane se bhi roka. Jaise kinaare se pehle hi ek faasla bana diya ho. Baat aakhir mein dheere se aati hai: \"Warna tum apne hi saath bura kar baithoge.\"",
    ),
    scene(
      'adam-c5-tree',
      'adam-c5-tree.png',
      'A bare dark tree trunk at the edge of the frame, no leaves and no fruit, a wide clear margin around its base',
      'The tree is not named',
      'Notice what is never said. The most important object in the story is never named. Not wheat. Not a vine. Not a fig. This tree, and no more. What matters is not what grew on it, but what was said about it. The text leaves the rest out on purpose, to keep our eyes on the word.',
      [Q('2:35'), Q('7:19'), { work: 'Tafsīr Ibn Kathīr', loc: 'on 2:35', degree: 'tafsir' }],
      {
        ref: 'Qur’an 7:19',
        arabic: 'وَلَا تَقۡرَبَا هَٰذِهِ ٱلشَّجَرَةَ فَتَكُونَا مِنَ ٱلظَّـٰلِمِينَ',
        english: '“And do not come near this tree, or you will be of the wrongdoers.”',
      },"Kya tumne dekha, ped ka naam kahin nahi aata? Na gehun, na angoor, na anjeer. Bas ek ped. Kyunki baat us par lage phal ki nahi thi. Baat us hukm ki thi jo uske baare mein diya gaya. Kitaab baaki tafseel jaan-boojh kar nahi batati, taaki hamari nazar asal baat se na hate.",
    ),
    scene(
      'adam-c5-enemy',
      'adam-c5-enemy.png',
      'The edge of a dark garden with warm light between its trees, a coiling column of dark smoke waiting at the gate',
      'The enemy, named',
      'Before a single whisper is described, the danger is named. "Adam, this is an enemy to you and to your wife, so do not let him drive you both out of the garden, and you become miserable." Not a monster. Not a serpent in the dark. An enemy, announced in advance, with his one tactic told. He wants you outside.',
      [Q('20:117'), Q('7:22'), Q('2:36')],
      {
        ref: 'Qur’an 20:117',
        arabic: 'فَقُلۡنَا يَـٰٓـَٔادَمُ إِنَّ هَٰذَا عَدُوّٞ لَّكَ وَلِزَوۡجِكَ فَلَا يُخۡرِجَنَّكُمَا مِنَ ٱلۡجَنَّةِ فَتَشۡقَىٰٓ',
        english: '“So We said: Adam, this is an enemy to you and to your wife, so do not let him drive you both out of the garden, and you become miserable.”',
      },"Kisi waswase ka zikr aane se pehle hi dushman ke baare mein bata diya gaya: \"Adam, yeh tum dono ka dushman hai. Dekhna, tumhein baagh se nikaal na de, phir zindagi mushkil ho jaayegi.\" Koi andhere ka bhoot nahi. Dushman pehle se pehchaan karwa diya gaya, aur uska maqsad bhi: tum dono ko yahan se baahar karna.",
    ),
    scene(
      'adam-c5-enough',
      'adam-c5-enough.png',
      'Rich dark earth bearing a spring, the shadow of a broad leaf, and ripe faintly glowing fruit',
      'Nothing to want',
      'Then the verses list what he already had. No hunger in it, and no nakedness. No thirst, and no burning sun. Four needs, all met, all guaranteed before anyone asked. So when the whisper came offering more, there was nothing missing for it to fill. The offer had to be a lie about what he lacked. The truth of what he wanted was already his.',
      [Q('20:118'), Q('20:119'), Q('15:40')],
      {
        ref: 'Qur’an 20:118',
        arabic: 'إِنَّ لَكَ أَلَّا تَجُوعَ فِيهَا وَلَا تَعۡرَىٰ',
        english: '“You have in it that you neither hunger nor become naked.”',
      },"Phir aayatein yaad dilati hain ki Adam ke paas kya tha: na bhookh, na be-pardagi, na pyaas, na dhoop ki jalan. Chaar zarooratein, sab poori. Jab waswasa aaya, bharne ko koi kami thi hi nahi. Use yeh jhooth dikhana tha ki kuch kami hai. Jo Adam chahte the, woh unke paas pehle se tha.",
      undefined,
      [{ loc: '20:118', text: 'No hunger in it, and no nakedness.' }, { loc: '20:119', text: 'No thirst, and no burning sun.' }],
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
  kicker: 'Chapter VI',
  tint: ['#0A0809', '#1C1210'],
  scenes: [
    scene(
      'adam-c5-tree',
      'adam-c5-tree.png',
      'A bare dark tree trunk at the edge of the frame, no leaves and no fruit, a wide clear margin around its base',
      'He swore',
      'The whisper arrived quietly, and it did not sound like a trap. It offered them the tree, and with it a life that never ends. Both were false. Then comes the detail that makes the story land. He swore to them: "I am to you a sincere adviser." Not a suggestion. An oath. And when they looked at him, they saw no monster. They saw a well-wisher. That is the whole method, and it has not changed since.',
      [Q('7:20'), Q('7:21'), Q('20:120')],
      {
        ref: 'Qur’an 7:21',
        arabic: 'وَقَاسَمَهُمَآ إِنِّي لَكُمَا لَمِنَ ٱلنَّـٰصِحِينَ',
        english: '“And he swore to them both: I am, to you, among the sincere advisers.”',
      },"Waswasa dheere se aaya. Jaise koi khair ki baat ho. Usne ped ka zikr kiya aur aisi zindagi ka jo kabhi khatam na ho. Dono baatein jhooth thi. Phir woh tafseel aati hai jo baat ko aur kareeb le aati hai: usne qasam kha kar kaha, \"Main tum dono ka sachcha khair-khwah hoon.\" Sirf mashwara nahi, qasam. Unhein koi darawna dushman nahi dikha. Ek apna sa lagne wala shakhs dikha. Tareeqa tab bhi yahi tha, aaj bhi.",
    ),
    scene(
      'adam-c5-garden',
      'adam-c5-garden.png',
      'A dark garden before dawn, trees layered from shadow into warm light, a pale path between them, fruit faintly glowing',
      'The promise was the oldest one',
      'Look closely at what he offered, because it was not a fruit. "Shall I show you the tree of immortality, and a kingdom that does not decay?" Everlasting life, and a rule that never fades. Two things the first man had never been asked to want. The first temptation was not to be wicked. It was to be more than he had been made to be.',
      [Q('7:20'), Q('20:120'), Q('7:27')],
      {
        ref: 'Qur’an 20:120',
        arabic: 'فَوَسۡوَسَ إِلَيۡهِ ٱلشَّيۡطَٰنُ قَالَ يَـٰٓـَٔادَمُ هَلۡ أَدُلُّكَ عَلَىٰ شَجَرَةِ ٱلۡخُلۡدِ وَمُلۡكٖ لَّا يَبۡلَىٰ',
        english: '“Then Shayṭān whispered to him: Adam, shall I show you the tree of immortality, and a kingdom that does not decay?”',
      },"Zara gaur karo ki usne kya pesh kiya. Phal ki baat nahi thi: \"Kya main tumhein hamesha ki zindagi aur aisi hukoomat ka raasta dikhaun jo kabhi khatam na ho?\" Na-mitne wali zindagi, aur kabhi na dhalne wali taaqat. Adam se pehle kisi ne yeh khwaahish unke saamne rakhi hi nahi thi. Pehla laalach bura banne ka nahi tha. Apni had se zyada banne ka tha.",
    ),
    scene(
      'adam-c2-hollow',
      'adam-c2-hollow.png',
      'One hollow clay form in a pool of low light, many-coloured grains scattered at its base',
      'One slip, not a campaign',
      'And then the verse refuses to make a drama of it. "So Shayṭān caused them both to slip." Not conquered. Not seduced. Not dragged. Slipped. One movement, on ground where they were already standing, in a place where they were already safe. The Qur’an does not linger on the fall. It moves to the next word: when they tasted it.',
      [Q('2:36'), Q('7:22'), Q('20:121')],
      {
        ref: 'Qur’an 2:36',
        arabic: 'فَأَزَلَّهُمَا ٱلشَّيۡطَٰنُ عَنۡهَا فَأَخۡرَجَهُمَا مِمَّا كَانَا فِيهِ',
        english: '“So Shayṭān caused them both to slip from it, and brought them out of what they had been in.”',
      },"Phir Qur'an baat ko seedha rakhta hai: \"Shaitaan ne un dono ko phisla diya.\" Na zabardasti se haraya, na kheench kar le gaya. Bas ek phisalna. Usi jagah, jahan woh mehfooz the. Kitaab girne ko lamba kissa nahi banati. Woh foran agle lamhe par jaati hai: jab unhone us ped ka phal chakha.",
      undefined,
      [{ loc: '7:22', text: 'when they tasted it.' }],
    ),
    scene(
      'adam-c6-leaves',
      'adam-c6-leaves.png',
      'Broad leaves fallen and overlapping on dark ground, layered over each other in haste',
      'They covered themselves',
      'The first thing that happened after was not defiance. It was shame. And then it was work. Their covering was gone, and they began to lay the garden’s leaves over themselves, one over another. Not hiding from each other. Covering. The first human act after the fall is not a sin. It is decency, arriving in the wreckage.',
      [Q('7:22'), Q('20:121'), Q('7:27')],
      {
        ref: 'Qur’an 7:22',
        arabic: 'فَلَمَّا ذَاقَا ٱلشَّجَرَةَ بَدَتۡ لَهُمَا سَوۡءَٰتُهُمَا وَطَفِقَا يَخۡصِفَانِ عَلَيۡهِمَا مِن وَرَقِ ٱلۡجَنَّةِ',
        english: '“When they tasted the tree, their shame became visible to them, and they began to cover themselves with leaves of the garden.”',
      },"Girne ke baad pehla ehsaas baghawat nahi tha. Sharm thi. Dono ne baagh ke patte uthaye aur ek ke upar ek rakh kar khud ko dhak liya. Yeh ek doosre se chhupna nahi tha; bas apne badan ko dhakna tha. Ghalti ke baad unka pehla qadam ek insaani sharaafat thi.",
      undefined,
      [{ loc: '7:22', text: 'Their covering was gone, and they began to lay the garden’s leaves over themselves, one over another.' }],
    ),
    scene(
      'adam-c1-ground',
      'adam-c1-ground.png',
      'Vast dark wet earth under a black sky, one shallow hollow prepared in it',
      'And He called to them',
      'Then their Lord called to them. Not after a long silence. Not from a distance. Not with a verdict already written. Called. And what He called was a question that already held the answer. "Did I not forbid you that tree, and did I not tell you that Shayṭān is your clear enemy?" He was asking them to say it themselves.',
      [Q('7:22'), Q('2:37'), Q('20:122')],
      {
        ref: 'Qur’an 7:22',
        arabic: 'وَنَادَىٰهُمَا رَبُّهُمَآ أَلَمۡ أَنۡهَكُمَا عَن تِلۡكُمَا ٱلشَّجَرَةِ وَأَقُل لَّكُمَآ إِنَّ ٱلشَّيۡطَٰنَ لَكُمَا عَدُوّٞ مُّبِينٞ',
        english: '“And their Lord called to them: did I not forbid you that tree, and did I not say to you that Shayṭān is a clear enemy to you?”',
      },"Phir unke Rabb ne unhein awaaz di. Na bahut der baad, na kisi doori se, aur na pehle se sunaaye gaye faisle ke saath. Bas pukaara. Sawaal kiya: \"Kya Maine tumhein us ped se mana nahi kiya tha? Kya Maine nahi bataya tha ki Shaitaan tumhara khula dushman hai?\" Sawaal mein jawaab bhi tha. Unhein khud yaad karna tha.",
    ),
  ],
  leftOut: [
    {
      claim: 'That the eating was sexual, and the tree was desire, and the fall was the discovery of the body.',
      reason: 'Not in the Qur’an. The text says they tasted the tree, that their shame became visible, and that they covered. Reading the fruit as sexual knowledge is later material from outside this tradition, and it changes the story from a failure of restraint into a doctrine about the body.',
    },
    {
      claim: 'That Adam was driven out in anger, or that the expulsion was final and without a way back.',
      reason: 'The verses say he was chosen, his repentance was accepted, and he was guided, before the descent is even narrated. The leaving is real and the mercy precedes it. Chapter VII carries that.',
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
  kicker: 'Chapter VII',
  tint: ['#080A0B', '#151310'],
  scenes: [
    scene(
      'adam-c7-shaft',
      'adam-c7-shaft.png',
      'A single narrow shaft of pale light falling through total darkness onto bare dark earth',
      'He was given the words',
      'The verse does not say Adam found the words. It does not say he composed them. It says he received them. "Then Adam received words from his Lord." They were put in front of him at the worst moment of his life, by the One he had just disobeyed. Repentance in this story begins as a gift. The first thing after the fall is teaching.',
      [Q('2:37')],
      {
        ref: 'Qur’an 2:37',
        arabic: 'فَتَلَقَّىٰٓ ءَادَمُ مِن رَّبِّهِۦ كَلِمَٰتٖ فَتَابَ عَلَيۡهِۚ إِنَّهُۥ هُوَ ٱلتَّوَّابُ ٱلرَّحِيمُ',
        english: '“Then Adam received words from his Lord, and He turned to him in mercy. He is the Ever Returning, the Merciful.”',
      },"Aayat yeh nahi kehti ki Adam ne apne liye alfaaz dhoondhe. Na yeh ki unhone khud bana liye. Kehti hai, unhein alfaaz sikhaye gaye: \"Phir Adam ne apne Rabb se kuch kalime seekhe.\" Zindagi ke sabse bhaari lamhe mein, usi Rabb ki taraf se jinki naafarmaani hui thi. Yahan tauba ki shuruaat ek tohfe se hoti hai. Girne ke baad pehla qadam taleem tha.",
    ),
    scene(
      'adam-c7-dawn',
      'adam-c7-dawn.png',
      'A wide horizon at first light graded from indigo through ash to a warm band of light on the earth',
      'And what the words were',
      'And the words are given to us. "Our Lord, we have wronged ourselves. And if You do not forgive us and have mercy on us, we will surely be among the losers." Look at who is speaking. Not one of them, blaming the other. Both of them, together, carrying it between them. It is the shortest sentence in the story, and the heaviest.',
      [Q('7:23'), Q('2:37')],
      {
        ref: 'Qur’an 7:23',
        arabic: 'قَالَا رَبَّنَا ظَلَمۡنَآ أَنفُسَنَا وَإِن لَّمۡ تَغۡفِرۡ لَنَا وَتَرۡحَمۡنَا لَنَكُونَنَّ مِنَ ٱلۡخَٰسِرِينَ',
        english: '“They both said: our Lord, we have wronged ourselves, and if You do not forgive us and have mercy on us, we will surely be among the losers.”',
      },"Woh alfaaz humein bhi sikha diye gaye: \"Ae hamare Rabb, humne apne hi saath na-insaafi ki. Agar Tu humein maaf na kare aur hum par reham na kare, toh hum ghaate mein reh jaayenge.\" Dekho, kaun bol raha hai. Na Adam Hawwa ko dosh de rahe hain, na Hawwa Adam ko. Dono saath khade hain. Chhota sa jumla, magar poori kahani ka bojh ismein hai.",
    ),
    scene(
      'adam-c7-open',
      'adam-c7-open.png',
      'Dark earth broken open and layered, lit by a low pale light',
      'Wronged ourselves',
      'Hear the confession slowly, because it is exact. They do not say: we sinned against You. They say: we wronged ourselves. The harm is named where it actually landed, by the ones who did it, with no defence and no comparison. That is what the Qur’an calls tawbah. A person finally describing the damage accurately, in the presence of the One who can repair it.',
      [Q('7:23'), Q('2:37')],
      {
        ref: 'Qur’an 7:23',
        arabic: 'رَبَّنَا ظَلَمۡنَآ أَنفُسَنَا',
        english: '“Our Lord, we have wronged ourselves.”',
      },"Is iqraar ko aahista suno. Woh yeh nahi kehte ki Tere saath bura kiya; woh kehte hain apne hi saath na-insaafi ki. Jo nuqsaan hua, uska naam seedha liya. Na safai, na kisi aur se muqabla. Tauba shayad yahin se shuru hoti hai: jab insaan nuqsaan ko pehchaan kar, uske saamne sach bolta hai jo use sudhaar sakta hai.",
    ),
    scene(
      'adam-c1-decree',
      'adam-c1-decree.png',
      'A blade of warm amber light falling on one bare patch of dark earth',
      'Chosen, not tolerated',
      'Now the verse that reports the outcome. Watch its order. "Then his Lord chose him, and turned to him in mercy, and guided him." Three things, and the first is not forgiveness. It is selection. He was picked out at his lowest point, before he had done anything new. The fall is not the end of this story. It is not even the centre.',
      [Q('20:122'), Q('2:37')],
      {
        ref: 'Qur’an 20:122',
        arabic: 'ثُمَّ ٱجۡتَبَٰهُ رَبُّهُۥ فَتَابَ عَلَيۡهِ وَهَدَىٰ',
        english: '“Then his Lord chose him, and turned to him in mercy, and guided him.”',
      },"Ab nateeje ki aayat suno: \"Phir unke Rabb ne unhein chun liya, unki tauba qubool ki, aur raasta dikha diya.\" Teen baatein. Sabse pehle, Allah ne unhein chuna. Unki sabse kamzor ghadi mein, agla qadam uthane se pehle. Is kahani mein girna aakhri baat nahi. Aur na hi sabse badi baat.",
    ),
    scene(
      'adam-c7-road',
      'adam-c7-road.png',
      'A worn pale path crossing a dark plain toward a distant band of warm light',
      'The promise that outlasts the door',
      'The story ends outside the garden, and it ends on a promise. "Go down, all of you, from here." And in the same breath: "if guidance comes to you from Me, whoever follows My guidance will have no fear, and they will not grieve." The door closed. The road did not. And whoever follows it walks without fear, and without grief.',
      [Q('2:38'), Q('2:39'), Q('20:123'), Q('20:124')],
      {
        ref: 'Qur’an 2:38',
        arabic: 'فَإِمَّا يَأۡتِيَنَّكُم مِّنِّي هُدٗى فَمَن تَبِعَ هُدَايَ فَلَا خَوۡفٌ عَلَيۡهِمۡ وَلَا هُمۡ يَحۡزَنُونَ',
        english: '“If guidance comes to you from Me, whoever follows My guidance, no fear will be upon them, nor will they grieve.”',
      },"Kahani baagh ke baahar khatam hoti hai, magar umeed ke baghair nahi: \"Tum sab yahan se utar jao.\" Aur usi saans mein: \"Jab Meri taraf se tumhare paas hidayat aaye, jo us par chalega, uske liye na khauf hoga, na gham.\" Darwaaza band hua, raasta nahi. Us raaste par chalne wale ko kal ka darr aur guzre kal ka gham akela nahi chhodta.",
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
  kicker: 'Chapter I',
  tint: ['#08090A', '#191512'],
  scenes: [
    scene(
      'nuh-plain',
      'nuh-plain.png',
      'A vast dark plain under heavy cloud, small standing stones on the horizon',
      'Nine hundred and fifty',
      'The Qur’an gives the number plainly, and it is the only figure of its kind in the book. He stayed among them a thousand years, less fifty. Not a lifetime. Not a generation. Fifty years short of a millennium, in a place where the ground was already hard and the stones were already standing. And the verse does not present this as a marvel. It gives it as a duration, the way a record states a fact.',
      [Q('29:14')],
      {
        ref: 'Qur’an 29:14',
        arabic: 'وَلَقَدۡ أَرۡسَلۡنَا نُوحًا إِلَىٰ قَوۡمِهِۦ فَلَبِثَ فِيهِمۡ أَلۡفَ سَنَةٍ إِلَّا خَمۡسِينَ عَامٗا',
        english: '“And We sent Nūḥ to his people, and he stayed among them a thousand years less fifty.”',
      },
      "Qur’an ek khaas ginti batata hai: Nuh apni qaum ke beech nau sau pachaas saal rahe. Yeh ek umr nahi, poora daur tha. Dharti purani thi, patthar pehle se khade the. Aayat isse koi ajuba bana kar nahi sunati; bas itne waqt ka seedha record deti hai.",
    ),
    scene(
      'nuh-rain',
      'nuh-rain.png',
      'Heavy rain falling through darkness onto already flooded ground',
      'Warn them',
      'Every form of the call opens the same way, and the mission is stated without ceremony: warn your people before a painful punishment comes to them. Not convince, not reason until they agree. Warn. And the Qur’an reports this same opening in five different surahs, which is its own kind of emphasis: this message was delivered, it was delivered plainly, and no one will be able to say at the end that they were not told.',
      [Q('71:1'), Q('71:2'), Q('11:25'), Q('7:59')],
      {
        ref: 'Qur’an 71:1',
        arabic: 'إِنَّآ أَرۡسَلۡنَا نُوحًا إِلَىٰ قَوۡمِهِۦٓ أَنۡ أَنذِرۡ قَوۡمَكَ مِن قَبۡلِ أَن يَأۡتِيَهُمۡ عَذَابٌ أَلِيمٞ',
        english: '“We sent Nūḥ to his people: warn your people before a painful punishment comes to them.”',
      },
      "Paigham seedha tha: apni qaum ko khabardar karo, usse pehle ki un par dardnaak azaab aaye. Manao nahi, lambi behas nahi, pehle saaf taur par batao. Qur’an yeh shuruat kai suraton mein dohrata hai. Nuh ne apni qaum ko paigham pahunchaya; baad mein koi yeh nahi keh sakta tha ki unhein khabar hi nahi thi.",
    ),
    scene(
      'adam-light',
      'adam-light.png',
      'A wide field of soft light falling across dark ground',
      'Three things, and a promise',
      'And what the warning asks is not heroic. Worship God, be mindful of Him, and obey me. Then the promise: He will forgive you some of your sins, and give you respite to a named term. That is the offer, and it is almost modest. Not paradise first, not victory first. Forgiveness, and time. He is asking a people who have nothing to lose and everything to gain, and it is worth holding that in view for the rest of the night.',
      [Q('71:3'), Q('71:4'), Q('11:26')],
      {
        ref: 'Qur’an 71:4',
        arabic: 'يَغۡفِرۡ لَكُم مِّن ذُنُوبِكُمۡ وَيُؤَخِّرۡكُمۡ إِلَىٰٓ أَجَلٖ مُّسَمًّى',
        english: '“He will forgive you some of your sins, and give you respite to a named term.”',
      },
      "Unse kaha gaya: Allah ki ibadat karo, usse darte raho, aur meri baat maano. Phir waada tha, Allah kuch gunaah maaf karega aur ek muqarrar waqt tak mohlat dega. Pehle jeet ya jannat ki baat nahi; maafi aur waqt. Nuh apni qaum ko bata rahe the ki lautne ka raasta abhi khula hai.",
    ),
    scene(
      'nuh-plain',
      'nuh-plain.png',
      'A vast dark plain under heavy cloud, small standing stones on the horizon',
      'They said the same three things',
      'And the answer is the answer every warner receives, because it is not really an answer to an argument. You are only a man like us. Only the lowest of us follow you. You have no superiority over us. We think you are lying. Three objections, and not one of them is about God. It is about the messenger’s standing and the followers’ worth, which means the case was never being tried on its merits.',
      [Q('11:27')],
      {
        ref: 'Qur’an 11:27',
        arabic: 'مَا نَرَىٰكَ إِلَّا بَشَرٗا مِّثۡلَنَا وَمَا نَرَىٰكَ ٱتَّبَعَكَ إِلَّا ٱلَّذِينَ هُمۡ أَرَاذِلُنَا بَادِيَ ٱلرَّأۡيِ',
        english: '“We see you as only a man like us, and only the lowest of us, acting on impulse, have followed you.”',
      },
      "Jawab teen aitraaz mein aaya: tum hamare jaise insaan ho; tumhare peeche kamzor log hain; humein lagta hai tum jhooth bolte ho. Allah ke paigham ka jawab dene ke bajaye, unhone paighambar aur unke saathiyon ki haisiyat par ungli uthayi. Unka faisla sach par nahi, logon ke rutbe par tha.",
    ),
    scene(
      'nuh-surge',
      'nuh-surge.png',
      'Vast dark swells rising toward the frame, one far swell taller than the rest',
      'I will not drive them away',
      'And this is where the night turns, because the warner of a people is offered a bargain and refuses it on the one point that cannot be conceded. He does not ask for a wage. He does not claim to hold the treasures of God, or to know the unseen, or to be an angel. And the people you want me to drive away, he says, the ones your eyes despise: I will not drive them out. Their Lord knows what is in them. If I did that, I would be among the wrongdoers.',
      [Q('11:29'), Q('11:30'), Q('11:31')],
      {
        ref: 'Qur’an 11:29',
        arabic: 'وَمَآ أَنَا۠ بِطَارِدِ ٱلَّذِينَ ءَامَنُوٓاْۚ إِنَّهُم مُّلَٰقُواْ رَبِّهِمۡ',
        english: '“And I will not drive away those who believe. They are going to meet their Lord.”',
      },
      "Nuh ne koi ujrat nahi maangi, na Allah ke khazane ya gaib ka ilm hone ka daawa kiya. Unhone bas kaha: jin logon ko tum kam samajhte ho, main unhein door nahi karunga. Unka haal Allah jaanta hai. Agar main unhein nikaal doon, toh main hi zulm karunga. Imaan laane walon ki izzat par sauda nahi ho sakta tha.",
    ),
    scene(
      'nuh-rain',
      'nuh-rain.png',
      'Heavy rain falling through darkness onto already flooded ground',
      'Bring it, then',
      'And the end of the argument is not a refutation. It is a challenge thrown at a man who has just told them he holds nothing: we have argued enough, so bring on what you threaten, if you are truthful. And he answers it by stepping aside from it entirely. The knowledge is with God. I am only a clear warner. He will not pretend to a power he was never given, which is the difference between a prophet and every man who has ever claimed one.',
      [Q('11:32'), Q('11:33'), Q('11:35')],
      {
        ref: 'Qur’an 11:32',
        arabic: 'قَالُواْ يَٰنُوحُ قَدۡ جَٰدَلۡتَنَا فَأَكۡثَرۡتَ جِدَٰلَنَا فَأۡتِنَا بِمَا تَعِدُنَآ إِن كُنتَ مِنَ ٱلصَّـٰدِقِينَ',
        english: '“They said: Nūḥ, you have argued with us and argued at length, so bring us what you threaten us with, if you are truthful.”',
      },
      "Aakhir unhone kaha: Nuh, tumne bahut behas kar li. Ab woh azaab le aao jiska waada karte ho, agar sachche ho. Unka jawab tha: uska ilm Allah ke paas hai. Mera kaam sirf saaf taur par khabardar karna hai. Woh apne paas aisi taaqat ka daawa nahi karte jo unhein di hi nahi gayi thi.",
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
  kicker: 'Chapter II',
  tint: ['#08090A', '#191512'],
  scenes: [
    scene(
      'nuh-ears',
      'nuh-ears.png',
      'A dense stand of reeds bent hard to one side by wind, crossing into a barrier',
      'Then he complained',
      'After that answer, the Qur’an does something unusual and very human: it lets the prophet speak. And what he says is not a curse. It is a report, given to God, and it is almost a sigh. Lord, I have called my people night and day, and my calling has only made them flee further. That is the whole confession, and it is worth noticing how much of this story is Nūḥ talking rather than preaching.',
      [Q('71:5'), Q('71:6')],
      {
        ref: 'Qur’an 71:5',
        arabic: 'قَالَ رَبِّ إِنِّي دَعَوۡتُ قَوۡمِي لَيۡلٗا وَنَهَارٗا',
        english: '“He said: my Lord, I have called my people night and day.”',
      },
      "Phir Nuh ne apne Rabb se kaha: maine apni qaum ko raat-din pukara, magar meri pukaar ne unhein aur door kar diya. Yeh baddua nahi, ek nabi ki apne Rabb ke saamne rakhi hui baat thi. Nau sau pachaas saal ki daawat ke baad bhi woh Allah se hi guftagu kar rahe the.",
    ),
    scene(
      'nuh-rain',
      'nuh-rain.png',
      'Heavy rain falling through darkness onto already flooded ground',
      'Fingers in their ears',
      'Then the sentence that makes the whole night. Every time I called them, that You might forgive them, they put their fingers in their ears, wrapped themselves in their clothes, persisted, and grew more arrogant. Picture it. Not a debate being lost. A man speaking to people who have physically blocked the sound of him. There is no answer to a closed ear, and he kept speaking anyway for nine hundred and fifty years.',
      [Q('71:7')],
      {
        ref: 'Qur’an 71:7',
        arabic: 'جَعَلُوٓاْ أَصَٰبِعَهُمۡ فِيٓ ءَاذَانِهِمۡ وَٱسۡتَغۡشَوۡاْ ثِيَابَهُمۡ وَأَصَرُّواْ وَٱسۡتَكۡبَرُواْ ٱسۡتِكۡبَارٗا',
        english: '“They put their fingers in their ears, covered themselves with their clothes, persisted, and were arrogant with great arrogance.”',
      },
      "Nuh kehte hain: jab bhi maine unhein maafi ki taraf bulaya, unhone kaanon mein ungliyan daal leen, kapde odh liye, aur ghamand se ade rahe. Socho, woh sunna hi nahi chahte the. Yeh kisi daleel ka haarna nahi tha, unhone awaaz apne kaanon tak aane hi nahi di. Phir bhi Nuh pukarte rahe.",
    ),
    scene(
      'adam-light',
      'adam-light.png',
      'A wide field of soft light falling across dark ground',
      'Then the argument changed',
      'And here is the move that separates him from every angry preacher. He does not raise his voice. He changes his approach, turning every door he can find: by night and by day, openly, then publicly and in secret, and then calling them to seek forgiveness.',
      [Q('71:8'), Q('71:9'), Q('71:10')],
      {
        ref: 'Qur’an 71:9',
        arabic: 'ثُمَّ إِنِّيٓ أَعۡلَنتُ لَهُمۡ وَأَسۡرَرۡتُ لَهُمۡ إِسۡرَارٗا',
        english: '“Then I spoke to them openly, and I spoke to them in secret.”',
      },
      "Nuh ne gusse mein awaaz oonchi nahi ki. Unhone har raasta azmaya: raat ko bhi, din mein bhi; khul kar bhi, akele mein bhi. Phir baar-baar unhein kaha ki apne Rabb se maafi maango. Daawat ka tareeqa badalta raha, lekin maqsad wahi raha: unke liye lautne ka darwaza khula tha.",
    ),
    scene(
      'nuh-oven',
      'nuh-oven.png',
      'A low clay oven sunk into dark ground, its mouth glowing ember red, smoke rising',
      'The most ordinary weapon',
      'And this is where the season turns outward again, because the argument he makes is not about God’s power. It is about rain. Ask forgiveness of your Lord, He is ever forgiving, and He will send the sky on you in abundance, and increase you in wealth and children, and give you gardens and rivers. Grain, water, children, land. He offered them the small ordinary things they actually wanted, and said the door was still open. Heaven can wait; here is what you need tomorrow.',
      [Q('71:10'), Q('71:11'), Q('71:12')],
      {
        ref: 'Qur’an 71:11',
        arabic: 'يُرۡسِلِ ٱلسَّمَآءَ عَلَيۡكُم مِّدۡرَارٗا',
        english: '“He will send the sky on you in abundance.”',
      },
      "Unse kaha gaya: apne Rabb se maafi maango, woh bahut maaf karne wala hai. Woh aasman se baarish bhejega, maal aur aulaad mein barkat dega, baagh aur nahrein dega. Paani, rozi, ghar, Nuh ne un cheezon ki yaad dilayi jo log roz chahte hain. Unka paigham tha: maafi maango, abhi der nahi hui.",
    ),
    scene(
      'nuh-surge',
      'nuh-surge.png',
      'Vast dark swells rising toward the frame, one far swell taller than the rest',
      'What they were doing all along',
      'But the Qur’an does not let the offer stand alone, because it shows what the refusal actually consisted of. They said to each other: do not abandon your gods. Wadd, Suwāʿ, Yaghūth, Yaʿūq, Nasr. Five names, and the surah holds them up so no one can pretend the objection was philosophy. And with it, a deeper thing: they made a great plan, and they used their money and their children to keep others away from the call.',
      [Q('71:23'), Q('71:22'), Q('71:21')],
      {
        ref: 'Qur’an 71:23',
        arabic: 'وَقَالُواْ لَا تَذَرُنَّ ءَالِهَتَكُمۡ وَلَا تَذَرُنَّ وَدّٗا وَلَا سُوَاعٗا وَلَا يَغُوثَ وَيَعُوقَ وَنَسۡرٗا',
        english: '“And they said: do not abandon your gods, and do not abandon Wadd, nor Suwāʿ, nor Yaghūth, Yaʿūq and Nasr.”',
      },
      "Phir bhi woh apne maaboodon ko chhodne ko tayyar nahi the: Wadd, Suwa, Yaghuth, Ya'uq aur Nasr. Surah unke naam leti hai, taaki unka inkaar dhundhla na rahe. Unhone logon ko Allah ke raaste se rokne ke liye badi chaalein bhi chaleen. Unke maal aur aulaad tak ko is daawat ke khilaaf istemal kiya gaya.",
    ),
    scene(
      'nuh-judiyy',
      'nuh-judiyy.png',
      'A dark mountain ridge across still black water, its summit lost in cloud',
      'How much is left',
      'And what followed their persistence was not a rebuke, and it was not a consolation either. It was an instruction. Build the ark, under Our eyes and by Our revelation, and do not speak to Me about those who have done wrong, for they are to be drowned. That is what nine hundred and fifty years of refusal had come to, and the verse that carries it says something easy to miss: he was told this because no one else was going to believe.',
      [Q('11:36'), Q('11:37')],
      {
        ref: 'Qur’an 11:37',
        arabic: 'وَٱصۡنَعِ ٱلۡفُلۡكَ بِأَعۡيُنِنَا وَوَحۡيِنَا',
        english: '“And build the ark under Our eyes and Our revelation.”',
      },
      "Nuh ko hukm mila: Hamari nigrani mein aur Hamari hidayat ke mutabiq kashti banao. Zaalimon ke liye mujhse sifarish mat karna; woh doobne wale hain. Itne arse ke inkaar ke baad daawat ka waqt khatam ho chuka tha. Ab Nuh ko wahi karna tha jo Allah ne hukm diya.",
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
  kicker: 'Chapter III',
  tint: ['#08090A', '#191512'],
  scenes: [
    scene(
      'nuh-ark',
      'nuh-ark.png',
      'The dark flank of a wooden hull seen close, heavy planks and wet seams between them',
      'Under Our eyes',
      'The instruction is short and it is the strangest commission in the Qur’an: build a ship. Not on water, not beside water, on dry ground, in front of a people who have spent centuries telling him he is a liar. And the phrase that governs it is worth holding on to: under Our eyes, and by Our revelation. He is not building a boat against a flood he can see coming. He is building an argument out of timber, and he is being watched while he does it.',
      [Q('11:37'), Q('23:27')],
      {
        ref: 'Qur’an 23:27',
        arabic: 'فَأَوۡحَيۡنَآ إِلَيۡهِ أَنِ ٱصۡنَعِ ٱلۡفُلۡكَ بِأَعۡيُنِنَا وَوَحۡيِنَا',
        english: '“So We revealed to him: build the ark under Our eyes and by Our revelation.”',
      },
      "Hukm bas itna tha: kashti banao. Sukhi zameen par, usi qaum ke saamne jo sadiyon se unhein jhutlati aayi thi. Nuh lakdi se kashti tayyar kar rahe the, aur Allah ki nigrani aur hidayat mein kaam kar rahe the. Samne paani nahi tha; phir bhi woh hukm par amal karte rahe.",
    ),
    scene(
      'nuh-plain',
      'nuh-plain.png',
      'A vast dark plain under heavy cloud, small standing stones on the horizon',
      'And they laughed',
      'And this is the detail that makes the scene real: every time a group of his people passed him, they mocked him. Not once, at the announcement. Every time, at the work. They watched a very old man measure and saw and haul timber across a plain, day after day, and they made him a joke. And his answer is the most patient sentence in the season. If you mock us now, we will mock you as you mock, and then you will know who it is that a humbling punishment comes to.',
      [Q('11:38'), Q('11:39')],
      {
        ref: 'Qur’an 11:38',
        arabic: 'وَيَصۡنَعُ ٱلۡفُلۡكَ وَكُلَّمَا مَرَّ عَلَيۡهِ مَلَأٞ مِّن قَوۡمِهِۦ سَخِرُواْ مِنۡهُ',
        english: '“And he built the ark, and every time a group of his people passed by they mocked him.”',
      },
      "Jab bhi qaum ka koi giroh wahan se guzarta, kashti banate Nuh ka mazaak udata. Nuh ne kaha: aaj tum hum par haste ho; ek din hum bhi tumhein tumhare anjaam se waqif karenge. Tumhein pata chal jaayega ki ruswa karne wala azaab kis par aata hai. Woh kaam karte rahe, chahe log hanste rahe.",
    ),
    scene(
      'nuh-oven',
      'nuh-oven.png',
      'A low clay oven sunk into dark ground, its mouth glowing ember red, thin smoke rising',
      'Until the oven',
      'The sign is not thunder and it is not an angel. It is an oven. When Our command comes and the oven boils over, load it with two of every kind, and your family, except those against whom the word has already passed, and whoever believes. That is the whole signal, and it is deliberately ordinary: a domestic thing, in a house, in a village, boiling when it should not. And the verse closes with the number that carries the rest of the night: and none believed with him except a few.',
      [Q('11:40'), Q('23:27')],
      {
        ref: 'Qur’an 11:40',
        arabic: 'حَتَّىٰٓ إِذَا جَآءَ أَمۡرُنَا وَفَارَ ٱلتَّنُّورُ قُلۡنَا ٱحۡمِلۡ فِيهَا مِن كُلّٖ زَوۡجَيۡنِ ٱثۡنَيۡنِ',
        english: '“Until, when Our command came and the oven boiled over, We said: load it with two of every kind.”',
      },
      "Nuh ko hukm mila: jab Hamara faisla aaye aur tandoor ubalne lage, toh kashti mein har qisam ke jode, apne ghar wale aur imaan laane walon ko le lo, siwaye unke jin par pehle hi faisla ho chuka. Imaan laane wale bahut kam the. Nishani kisi aasmani hungame ki nahi, ek aam tandoor ke ubalne ki thi.",
    ),
    scene(
      'adam-light',
      'adam-light.png',
      'A wide field of soft light falling across dark ground',
      'A few',
      'Hold on that last clause, because it is the most surprising thing in a story remembered for a ship full of animals. And none believed with him except a few. Not a multitude rescued from a wicked world. A few. After nine hundred and fifty years of speaking, in the same tone, by day and by night, openly and in secret, with a promise of rain and forgiveness and children. The yield of the longest sermon in history, and the Qur’an states it without a word of complaint.',
      [Q('11:40')],
      {
        ref: 'Qur’an 11:40',
        arabic: 'وَمَآ ءَامَنَ مَعَهُۥٓ إِلَّا قَلِيلٞ',
        english: '“And none believed with him except a few.”',
      },
      "Is kahani ko jaanwaron se bhari kashti ke liye yaad rakhna aasaan hai. Magar aayat ek aur baat kehti hai: Nuh ke saath imaan laane wale bahut kam the. Nau sau pachaas saal ki daawat ke baad, ginti chhoti rahi. Qur’an is nateeje ko bina shikayat aur bina sajawat ke darj karta hai.",
    ),
    scene(
      'nuh-judiyy',
      'nuh-judiyy.png',
      'A dark mountain ridge across still black water, its summit lost in low cloud',
      'Pairs',
      'And the cargo is stated with the same spareness. Two of every kind, so that the thing being saved is not a household but a living world, and your family, and whoever believes. No measurements, no manifest, no list of species, no system for feeding them. The Qur’an gives the principle and refuses the inventory, which is the same discipline it keeps everywhere else in this season: say what was said, and let the silence stay silent.',
      [Q('11:40'), Q('23:27'), Q('11:41')],
      {
        ref: 'Qur’an 11:41',
        arabic: 'وَقَالَ ٱرۡكَبُواْ فِيهَا بِسۡمِ ٱللَّهِ مَجۡرٜىٰهَا وَمُرۡسَىٰهَآ',
        english: '“And he said: embark in it, in the name of God, in its course and its coming to rest.”',
      },
      "Kashti ke liye hukm tha: har qisam ka ek joda, Nuh ke ghar wale, aur baaki imaan laane wale. Qur’an na jaanwaron ki poori fehrist deta hai, na safar ka intezam. Jitna bataya gaya, utna hi kaafi hai. Kahani bhi yahi karti hai, jo kaha gaya use suno, aur jo nahi kaha gaya usmein apni taraf se baat na jodo.",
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
  kicker: 'Chapter IV',
  tint: ['#07090B', '#171717'],
  scenes: [
    scene(
      'nuh-rain',
      'nuh-rain.png',
      'Sheets of heavy rain falling through near darkness onto already flooded ground',
      'The gates',
      'When it comes, it does not come as a wave. The Qur’an describes plumbing. We opened the gates of the sky with water pouring down, and We burst the earth with springs, so the water met, by a command already measured. Two sources, above and below, arriving together on purpose. Not a storm that happened to be large. An opening that was made, in both directions, and then the meeting of what came out of them.',
      [Q('54:11'), Q('54:12')],
      {
        ref: 'Qur’an 54:11',
        arabic: 'فَفَتَحۡنَآ أَبۡوَٰبَ ٱلسَّمَآءِ بِمَآءٖ مُّنۡهَمِرٖ',
        english: '“So We opened the gates of the sky with water pouring down.”',
      },
      "Aakhir aasman ke darwaze khul gaye, aur zameen se chashme phoot nikle. Upar se aur neeche se paani aaya, aur dono ek tay kiye hue hukm ke mutabiq mil gaye. Yeh achanak aaya toofan nahi tha. Allah ka faisla dono taraf se aa raha tha.",
    ),
    scene(
      'nuh-ark',
      'nuh-ark.png',
      'The dark flank of a wooden hull seen close, heavy wet planks',
      'Planks and pegs',
      'And the vessel itself is described in four words, and they are all you get: boards and pegs. Dhāti alwāḥin wa dusur. No cabin, no rudder, no sail, no figurehead, no painted name. A thing nailed together out of planks, which is what a ship is before it becomes a symbol. And the Qur’an adds the line that turns it from an object into a claim: it sails under Our eyes, a recompense for the one who was denied.',
      [Q('54:13'), Q('54:14')],
      {
        ref: 'Qur’an 54:13',
        arabic: 'وَحَمَلۡنَٰهُ عَلَىٰ ذَاتِ أَلۡوَٰحٖ وَدُسُرٖ',
        english: '“And We carried him on a vessel of boards and pegs.”',
      },
      "Kashti ka zikr bas takhton aur keelon se hota hai. Na sajawat, na tafseeli naqsha, lakdi ko jod kar bani ek kashti. Phir Qur’an kehta hai ki woh Allah ki nigrani mein chal rahi thi. Jo cheez lakdi aur keel se bani thi, ab jhutlaye gaye paighambar ke liye ek khuli gawahi ban chuki thi.",
    ),
    scene(
      'nuh-surge',
      'nuh-surge.png',
      'Vast dark water rising in long swells toward the frame',
      'As mountains',
      'And then the water is given a scale that makes the ship small, which is the point: and it sailed with them among waves like mountains. Mountains. The same word the Qur’an uses for the things he had told them to look at as proof of a stable earth. Now the mountains are moving and the water has taken their shape. And the ark is described not as safe but as moving through that, under an eye.',
      [Q('11:42'), Q('54:14')],
      {
        ref: 'Qur’an 11:42',
        arabic: 'وَهِيَ تَجۡرِي بِهِمۡ فِي مَوۡجٖ كَٱلۡجِبَالِ',
        english: '“And it sailed with them among waves like mountains.”',
      },
      "Kashti pahaadon jaisi lehron ke beech chal rahi thi. Wahi lafz jo pehle zameen ke mazboot pahaadon ke liye aaya, ab lehron ki bulandi batata hai. Har taraf paani tha; kashti uske beech chalti rahi, Allah ki hifazat aur nigrani mein.",
    ),
    scene(
      'nuh-rain',
      'nuh-rain.png',
      'Heavy rain falling through darkness onto flooded ground',
      'So We carried you',
      'And the Qur’an keeps one more thing in view, and it is not the drowned but the reader. In Surah al-Ḥāqqah it says: when the water overflowed, We carried you in the running ship, so that We might make it a reminder for you, and a remembering ear might remember it. You. The people hearing the recitation, centuries later, are told that they were in the boat. The flood is not an event you observe. It is an event you survived, and the only question it asks is whether you remember.',
      [Q('69:11'), Q('69:12')],
      {
        ref: 'Qur’an 69:11',
        arabic: 'إِنَّا لَمَّا طَغَا ٱلۡمَآءُ حَمَلۡنَٰكُمۡ فِي ٱلۡجَارِيَةِ',
        english: '“When the water overflowed, We carried you in the running ship.”',
      },
      "Qur’an baad mein is kashti ko sunne walon ke liye yaad-dihani banata hai: jab paani had se badha, Allah ne unhein kashti mein sawaar kiya, taaki yeh waqia yaad rahe. Sailaab sirf door ka qissa nahi. Qur’an poochta hai: kya tum is nishani ko yaad rakhoge, aur isse kuch seekhoge?",
    ),
    scene(
      'nuh-plain',
      'nuh-plain.png',
      'A vast dark plain under heavy cloud, standing stones on the horizon',
      'A sign left standing',
      'And the last word of the flood in the Qur’an is not a body count. It is a monument. And We left it as a sign, so is there any who will take heed? The sign is not the water, which is gone. It is the thing that survived it and can still be looked at. The whole point of the flood, as the Qur’an tells it, is that it left something behind that will not stop asking a question, and that the question survives every generation that walks past it.',
      [Q('54:15'), Q('69:12')],
      {
        ref: 'Qur’an 54:15',
        arabic: 'وَلَقَد تَّرَكۡنَٰهَآ ءَايَةٗ فَهَلۡ مِن مُّدَّكِرٖ',
        english: '“And We left it as a sign, so is there any who will take heed?”',
      },
      "Paani utar gaya, magar us waqie ki nishani baaki rahi. Qur’an kehta hai: Humne ise ek nishani chhod diya, kya koi hai jo naseehat le? Sailaab khatam hua, lekin uska sawaal khatam nahi. Har nasl ke saamne wahi baat hai: kya hum nishani dekh kar sochenge?",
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
      reason: 'Not in the Qur’an. The only voice from the water in the Qur’an is his son’s, and it is answered by God, not by Nūḥ. That belongs to Chapter V.',
    },
  ],
}


const nuh5: Chapter = {
  id: 'nuh-5',
  title: 'The Son',
  kicker: 'Chapter V',
  tint: ['#08090A', '#1A1413'],
  scenes: [
    scene(
      'nuh-surge',
      'nuh-surge.png',
      'Vast dark water rising, one far swell taller than the rest',
      'He called across the water',
      'In the middle of everything, with the ark moving on waves like mountains, Nūḥ calls out to his son, and the Qur’an records exactly what he says, which is not a sermon and not a rebuke. My son, come aboard with us, and do not be with the disbelievers. That is all. No argument, no reminder of what he had been told for decades, no appeal to the years. A father shouting one plain instruction across water, at the last possible moment.',
      [Q('11:42')],
      {
        ref: 'Qur’an 11:42',
        arabic: 'وَنَادَىٰ نُوحٌ ٱبۡنَهُۥ وَكَانَ فِي مَعۡزِلٖ يَٰبُنَيَّ ٱرۡكَب مَّعَنَا وَلَا تَكُن مَّعَ ٱلۡكَٰفِرِينَ',
        english: '“And Nūḥ called to his son, who was standing apart: my son, embark with us, and do not be with the disbelievers.”',
      },
      "Kashti pahaadon jaisi lehron par chal rahi thi. Nuh ne apne bete ko pukara: beta, hamare saath sawaar ho jao; inkaar karne walon ke saath mat raho. Na lambi baat, na guzre saalon ka zikr. Bas ek baap ki pukaar, us pal jab abhi bhi bachne ka raasta tha.",
    ),
    scene(
      'nuh-judiyy',
      'nuh-judiyy.png',
      'A dark mountain ridge across still black water, its summit lost in cloud',
      'The mountain',
      'And the answer is the most human sentence in the season, because it is not defiance and it is not argument. It is a plan. I will take refuge on a mountain, it will protect me from the water. He is not saying the flood is not real. He is looking at the same water his father is looking at and reaching for the one thing that has always held. A hill. A height. Something above the line. And his father answers with the only fact that was ever going to matter: there is no protector today from the command of God, except one upon whom He has mercy.',
      [Q('11:43')],
      {
        ref: 'Qur’an 11:43',
        arabic: 'قَالَ سَـَٔاوِيٓ إِلَىٰ جَبَلٖ يَعۡصِمُنِي مِنَ ٱلۡمَآءِۚ قَالَ لَا عَاصِمَ ٱلۡيَوۡمَ مِنۡ أَمۡرِ ٱللَّهِ إِلَّا مَن رَّحِمَ',
        english: '“He said: I will take refuge on a mountain that will protect me from the water. He said: there is no protector today from the command of God, except one upon whom He has mercy.”',
      },
      "Beta bola: main kisi pahaad par chadh jaunga, woh mujhe paani se bacha lega. Usne sailaab dekha, magar pahaad ko panah samjha. Nuh ne kaha: aaj Allah ke hukm se koi nahi bacha sakta, siwaye uske jis par Allah reham kare. Phir lehr un dono ke beech aa gayi.",
    ),
    scene(
      'nuh-rain',
      'nuh-rain.png',
      'Heavy rain falling through darkness onto flooded ground',
      'And the wave came between them',
      'The verse does not describe a struggle, a hand reached out, a hesitation, or a last word. It gives four words and they are horrible in their economy: and the wave came between them, and he was among the drowned. Between them. The water is not described as cruel, only as between. That is what the whole season has been building toward, and the Qur’an states it and moves on, without a single sentence of commentary.',
      [Q('11:43')],
      {
        ref: 'Qur’an 11:43',
        arabic: 'وَحَالَ بَيۡنَهُمَا ٱلۡمَوۡجُ فَكَانَ مِنَ ٱلۡمُغۡرَقِينَ',
        english: '“And the wave came between them, and he was among the drowned.”',
      },
      "Qur’an bas itna kehta hai: ek lehr dono ke beech aa gayi, aur beta doobne walon mein ho gaya. Na koi lambi vidaai, na aakhri guftagu. Paani beech mein aaya, aur baap-bete ka raasta alag ho gaya. Kahani bina izafa kiye aage badhti hai.",
    ),
    scene(
      'nuh-plain',
      'nuh-plain.png',
      'A vast dark plain under heavy cloud, standing stones on the horizon',
      'Not of your family',
      'And then Nūḥ does the thing that should make any reader uncomfortable, because he was a prophet and he still did it. He calls on his Lord and reminds Him of a promise. My Lord, my son is of my family, and Your promise is true. And the answer is a correction: he is not of your family, it is an act that was not righteous, so do not ask about what you do not know. The tie that mattered was never blood. And the Qur’an lets its prophet be wrong about this, out loud, in the middle of the story.',
      [Q('11:45'), Q('11:46')],
      {
        ref: 'Qur’an 11:46',
        arabic: 'قَالَ يَٰنُوحُ إِنَّهُۥ لَيۡسَ مِنۡ أَهۡلِكَۖ إِنَّهُۥ عَمَلٌ غَيۡرُ صَٰلِحٖ',
        english: '“He said: Nūḥ, he is not of your family. It is an act that was not righteous.”',
      },
      "Nuh ne apne Rabb se kaha: mera beta mere ghar walon mein se hai, aur Tera waada sach hai. Jawab aaya: woh tere ghar walon mein se nahi; uska amal theek nahi. Jis baat ka tujhe ilm nahi, uske baare mein mujhse mat pooch. Yahan rishta khoon ka nahi, imaan aur amal ka tha.",
    ),
    scene(
      'adam-light',
      'adam-light.png',
      'A wide field of soft light falling across dark ground',
      'I seek refuge with You',
      'And what he says next is the reason this night is not only a tragedy. He does not argue, and he does not defend the request. He says: my Lord, I seek refuge with You from asking You about what I have no knowledge of, and unless You forgive me and have mercy on me, I will be among the losers. The same words his father Adam was taught on the way down, in a different key. A prophet, at the worst moment of his life, asking for forgiveness for a question he should not have asked.',
      [Q('11:47')],
      {
        ref: 'Qur’an 11:47',
        arabic: 'قَالَ رَبِّ إِنِّيٓ أَعُوذُ بِكَ أَنۡ أَسۡـَٔلَكَ مَا لَيۡسَ لِي بِهِۦ عِلۡمٞ',
        english: '“He said: my Lord, I seek refuge with You from asking You about what I have no knowledge of.”',
      },
      "Nuh ne foran kaha: mere Rabb, main Teri panah maangta hoon ki aisi baat poochhun jiska mujhe ilm nahi. Agar Tu mujhe maaf na kare aur mujh par reham na kare, toh main nuksaan uthane walon mein ho jaunga. Unhone apni baat par zid nahi ki; maafi aur reham maanga.",
    ),
    scene(
      'nuh-ark',
      'nuh-ark.png',
      'The dark flank of a wooden hull seen close, heavy wet planks',
      'And his wife',
      'And there is one more sentence in the season, in a different surah, that has to be said here because it belongs to this night. God gives the example of two women who disbelieved: the wife of Nūḥ and the wife of Lūṭ. They were under two righteous servants, and they betrayed them, and that did not help them at all. It is the other half of the same correction. Kinship saved no one who did not believe, and it condemned no one who did. And the Qur’an makes its prophet say so, twice.',
      [Q('66:10'), Q('11:46')],
      {
        ref: 'Qur’an 66:10',
        arabic: 'ضَرَبَ ٱللَّهُ مَثَلٗا لِّلَّذِينَ كَفَرُواْ ٱمۡرَأَتَ نُوحٖ وَٱمۡرَأَتَ لُوطٖ',
        english: '“God gives an example for those who disbelieve: the wife of Nūḥ and the wife of Lūṭ.”',
      },
      "Qur’an Nuh aur Lut ki biwiyon ki misaal deta hai: dono nek bandon ke nikah mein thin, lekin unhone imaan nahi laaya. Unke shohar Allah ke saamne unke kaam na aaye. Rishta apne aap nijaat nahi deta. Iske baraks, Nuh ke ghar mein bhi har shakhs ne imaan ka raasta nahi chuna.",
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
  kicker: 'Chapter VI',
  tint: ['#080A0A', '#171412'],
  scenes: [
    scene(
      'nuh-judiyy',
      'nuh-judiyy.png',
      'A dark mountain ridge across still black water, its summit lost in low cloud',
      'Earth, swallow',
      'The end of the flood is not a gradual thing. It is an address, and the Qur’an gives it in the imperative, spoken to the world itself. Earth, swallow your water. Sky, hold back. And the water receded, and the matter was decided, and the ark came to rest on al-Jūdī. Four clauses, and the whole catastrophe is put away like a task finished. There is no account of the dying, no inventory of what was lost. Only the command, the falling water, and the hull settling onto a mountain.',
      [Q('11:44')],
      {
        ref: 'Qur’an 11:44',
        arabic: 'وَقِيلَ يَـٰٓأَرۡضُ ٱبۡلَعِي مَآءَكِ وَيَٰسَمَآءُ أَقۡلِعِي وَغِيضَ ٱلۡمَآءُ وَقُضِيَ ٱلۡأَمۡرُ وَٱسۡتَوَتۡ عَلَى ٱلۡجُودِيِّ',
        english: '“And it was said: earth, swallow your water; sky, hold back. And the water receded, and the matter was decided, and it came to rest on al-Jūdī.”',
      },
      "Sailaab rukne ka hukm seedha aaya: ae zameen, apna paani nigal le; ae aasman, tham ja. Paani utar gaya, faisla poora hua, aur kashti al-Judi par ja thehri. Tabahi ka zikr khatam hua, ek hukm, utarta paani, aur pahaad par rukti kashti.",
    ),
    scene(
      'nuh-rain',
      'nuh-rain.png',
      'Heavy rain falling through darkness onto flooded ground',
      'Away with the wrongdoers',
      'And the verse does not stop there, because the last clause is not about the ship. And it was said: away with the wrongdoing people. That is the ending the Qur’an gives the flood, and it is not a description of a punishment so much as a verdict on a project. A people who had been warned for nine hundred and fifty years, by a man standing in front of them, are dismissed in five words. No triumph, no gloating, and no letter of explanation. Just the sentence, and then the stillness.',
      [Q('11:44')],
      {
        ref: 'Qur’an 11:44',
        arabic: 'وَقِيلَ بُعۡدٗا لِّلۡقَوۡمِ ٱلظَّـٰلِمِينَ',
        english: '“And it was said: away with the wrongdoing people.”',
      },
      "Phir kaha gaya: door ho jaayein zalim log. Qur’an sailaab ka anjaam isi faisle se batata hai. Na jashn, na taana, na lambi wazahat. Bas ek qaum ka faisla, aur uske baad khamoshi.",
    ),
    scene(
      'adam-light',
      'adam-light.png',
      'A wide field of soft light falling across dark ground',
      'Go down, in peace',
      'And then a word is spoken that no one in the boat could have expected. Go down, in peace from Us, and blessings upon you and upon the communities that will come from those with you. Peace, from the one who had just ended the world, and blessings, and a future plural: nations, more than one, coming out of a handful of survivors on a mountainside. And the same sentence, without a pause, says there are other nations who will be given their time and then a painful punishment. Both halves, in one breath.',
      [Q('11:48')],
      {
        ref: 'Qur’an 11:48',
        arabic: 'قِيلَ يَٰنُوحُ ٱهۡبِطۡ بِسَلَٰمٖ مِّنَّا وَبَرَكَٰتٍ عَلَيۡكَ وَعَلَىٰٓ أُمَمٖ مِّمَّن مَّعَكَ',
        english: '“It was said: Nūḥ, go down in peace from Us, and blessings upon you and upon communities from those with you.”',
      },
      "Phir Nuh se kaha gaya: salamti aur barkaton ke saath neeche utro, tum par aur tumhare saath se aane wali qaumon par. Sailaab ke baad mustaqbil bhi tha, aur barkat bhi. Magar aayat yeh bhi kehti hai ki kuch qaumein apna waqt paayengi, phir dardnaak azaab ka saamna karengi. Dono baatein saath yaad rakhni hain.",
    ),
    scene(
      'nuh-plain',
      'nuh-plain.png',
      'A vast dark plain under heavy cloud, standing stones on the horizon',
      'And he prayed against them',
      'And then the Qur’an records the last thing Nūḥ says, and it is not gentle. My Lord, do not leave on the earth a single dweller of the disbelievers. If You leave them they will mislead Your servants, and they will beget only the wicked and the ungrateful. This is the same man who refused to drive away the poor believers in Chapter I. He is not contradicting himself: he is asking that a machine for producing harm be stopped, and the next verse shows what he wants instead, and it is not revenge.',
      [Q('71:26'), Q('71:27')],
      {
        ref: 'Qur’an 71:26',
        arabic: 'وَقَالَ نُوحٞ رَّبِّ لَا تَذَرۡ عَلَى ٱلۡأَرۡضِ مِنَ ٱلۡكَٰفِرِينَ دَيَّارًا',
        english: '“And Nūḥ said: my Lord, do not leave on the earth a single dweller of the disbelievers.”',
      },
      "Nuh ne apne Rabb se dua ki: zameen par inkaar karne walon mein se kisi ko baaki na chhod. Agar woh rahe, toh Tere bandon ko gumrah karenge, aur unki nasl se badkaar aur na-shukre hi paida honge. Yeh faisla gusse ka nahi, unke anjaam ko dekh kar ki gayi dua thi.",
    ),
    scene(
      'nuh-oven',
      'nuh-oven.png',
      'A low clay oven sunk into dark ground, its mouth still faintly ember red',
      'Forgive me, my parents',
      'And the season ends on the prayer that answers it, and it is the widest prayer in the Qur’an. My Lord, forgive me, and my parents, and whoever enters my house as a believer, and the believing men and the believing women. After the flood, after his son, after a millennium of refusal, his last recorded words are a request for forgiveness, for himself first, then the two who raised him, then everyone who would ever shelter in his house, then every believing man and woman, everywhere, in every generation.',
      [Q('71:28')],
      {
        ref: 'Qur’an 71:28',
        arabic: 'رَّبِّ ٱغۡفِرۡ لِي وَلِوَٰلِدَيَّ وَلِمَن دَخَلَ بَيۡتِيَ مُؤۡمِنٗا وَلِلۡمُؤۡمِنِينَ وَٱلۡمُؤۡمِنَٰتِ',
        english: '“My Lord, forgive me, and my parents, and whoever enters my house as a believer, and the believing men and the believing women.”',
      },
      "Phir Nuh ne dua ki: mere Rabb, mujhe maaf kar, mere maa-baap ko, mere ghar mein imaan ke saath aane walon ko, aur sab momin mardon aur auraton ko. Sailaab aur bete ke gham ke baad bhi, unki dua maafi ke liye thi, apne liye, ghar walon ke liye, aur har momin ke liye.",
    ),
    scene(
      'nuh-surge',
      'nuh-surge.png',
      'Vast dark water settling over a dark plain',
      'Not a story',
      'And the last thing the Qur’an says about this story is not about Nūḥ at all. These are accounts of the unseen that We reveal to you. You did not know them, nor did your people, before this. So be patient: the outcome belongs to the mindful. It is a reminder that the whole season has been a report, delivered to a man who was not there, about a man he never met, so that the patience of both could be the point. The flood ends. The instruction does not.',
      [Q('11:49')],
      {
        ref: 'Qur’an 11:49',
        arabic: 'تِلۡكَ مِنۡ أَنۢبَآءِ ٱلۡغَيۡبِ نُوحِيهَآ إِلَيۡكَۖ مَا كُنتَ تَعۡلَمُهَآ أَنتَ وَلَا قَوۡمُكَ مِن قَبۡلِ هَٰذَاۖ فَٱصۡبِرۡ',
        english: '“These are accounts of the unseen that We reveal to you. You did not know them, nor did your people, before this. So be patient.”',
      },
      "Qur’an kehta hai: yeh gaib ki khabrein hain jo Allah wahi karta hai. Isse pehle na tum jaante the, na tumhari qaum. Phir paigham hai: sabr karo, aakhirkaar anjaam parhezgaron ke haq mein hai. Nuh ki kahani yahin khatam hoti hai, magar uski yaad-dihani ab bhi baaki hai.",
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

/* ═════════════════════════ MARYAM · NIGHT 1: THE VOW ═════════════════════════ */

const maryam1: Chapter = {
  id: 'maryam-1',
  title: 'The Vow',
  kicker: 'Chapter I',
  tint: ['#090A0D', '#191410'],
  scenes: [
    scene(
      'm1-house',
      'maryam-vow.png',
      'Dark stone sanctuary doorway lit softly from within by an oil lamp, a veiled dark shadow standing quietly outside',
      'The House of ʿImrān',
      "Maryam’s story begins before she is born. The Qur’an places her family alongside the families of Ādam, Nūḥ, and Ibrāhīm. Her mother was expecting a child when she made a promise to God: “My Lord, I have vowed to You what is in my womb. Please accept it from me.” She hoped the child would serve at the sanctuary. She could not yet know what that child’s life would become.",
      [Q('3:33'), Q('3:34'), Q('3:35')],
      {
        ref: 'Qur’an 3:35',
        arabic: 'إِذۡ قَالَتِ ٱمۡرَأَتُ عِمۡرَٰنَ رَبِّ إِنِّي نَذَرۡتُ لَكَ مَا فِي بَطۡنِي مُحَرَّرٗا فَتَقَبَّلۡ مِنِّيٓۖ إِنَّكَ أَنتَ ٱلسَّمِيعُ ٱلۡعَلِيمُ',
        english: '“When the wife of ʿImrān said: My Lord, I have pledged to You what is in my womb, consecrated to Your service, so accept this from me.”',
      },
      "Maryam ki kahani unke paida hone se pehle shuru hoti hai. Qur’an unke gharane ko Adam, Nuh aur Ibrahim ke gharane ke saath yaad karta hai. Unki maa ne apne hone wale bachche ko Allah ki ibadat ke liye waqf kar diya: \"Mere Rabb, mere pet mein jo hai, use Teri khidmat ke liye qubool farma.\" Unhone bachche ke duniyaavi mustaqbil ki nahi, Allah ki raza ki dua ki.",
    ),
    scene(
      'm1-birth',
      'maryam-chosen.png',
      'A dark vaulted sanctuary room, a diagonal shaft of light over a prayer mat with a veiled black shadow kneeling beside it',
      'A female',
      "When the baby was born, Maryam’s mother had a daughter, not the son she had expected. She said, “My Lord, I have delivered a girl.” The Qur’an reminds us that God knew exactly what He had given her. Her mother named the child Maryam, asked God to protect her and her descendants, and placed them in His care. That was the beginning of Maryam’s life in the sanctuary.",
      [Q('3:36')],
      {
        ref: 'Qur’an 3:36',
        arabic: 'فَلَمَّا وَضَعَتۡهَا قَالَتۡ رَبِّ إِنِّي وَضَعۡتُهَآ أُنثَىٰ وَٱللَّهُ أَعۡلَمُ بِمَا وَضَعَتۡ وَلَيۡسَ ٱلذَّكَرُ كَٱلۡأُنثَىٰۖ',
        english: '“When she delivered her, she said: My Lord, I have delivered a female, and God knew best what she delivered, and the male is not like the female.”',
      },
      "Maryam ki maa ne dua ki: \"Mere Rabb, mujhe beti hui hai.\" Allah behtar jaanta tha. Unhone bachchi ka naam Maryam rakha, aur uske saath aane wali aulaad ko bhi Allah ki panah mein de diya. Maa ki pehli fikr thi bachchi ki hifazat.",
    ),
    scene(
      'm1-refuge',
      'maryam-vow.png',
      'Warm oil-lamp glow inside an arched stone threshold while a silent dark figure stands in stillness outside',
      'Untouched',
      "Maryam’s mother prayed beside her newborn daughter. The Prophet later told Abū Hurayrah that every child is touched by Shayṭān at birth, except Maryam and her son. Abū Hurayrah then recalled her mother’s prayer: “I place her and her descendants in Your protection from Shayṭān, the outcast.” The Qur’an records that prayer. The Prophet’s words tell us that it was answered.",
      [Q('3:36'), { work: 'Ṣaḥīḥ al-Bukhārī', loc: '3431', degree: 'sahih' }, { work: 'Ṣaḥīḥ Muslim', loc: '2366', degree: 'sahih' }],
      {
        ref: 'Qur’an 3:36',
        arabic: 'وَإِنِّيٓ أُعِيذُهَا بِكَ وَذُرِّيَّتَهَا مِنَ ٱلشَّيۡطَٰنِ ٱلرَّجِيمِ',
        english: '“And I seek refuge for her in You and for her descendants from Shayṭān the outcast.”',
      },
      "Maryam ki maa ne navzaat bachchi ke paas dua ki. Baad mein Nabi ne bataya ki har bachche ko paidaish par shaitan chhoota hai, siwaye Maryam aur unke bete ke. Abu Hurayrah ne phir unki maa ki dua yaad dilayi: \"Main ise aur iski aulaad ko thukraye hue shaitan se Teri panah mein deti hoon.\" Yeh sirf umeed ke alfaaz nahi the; dua qubool hui.",
    ),
    scene(
      'm1-pens',
      'maryam-reeds.png',
      'Dark stone sanctuary steps beside still water where cut reed pens rest in dim candlelight',
      'The reeds',
      "The Qur’an says God accepted Maryam and gave her a good upbringing. When she was brought to the sanctuary, the people there disagreed about who should care for her. They cast their reed pens to decide. Zakariyyā was chosen. The Qur’an later reminds us that the Prophet was not there when they argued or cast lots. He could know this only through revelation.",
      [Q('3:37'), Q('3:44'), { work: 'Ṣaḥīḥ Muslim', loc: '2379', degree: 'sahih' }],
      {
        ref: 'Qur’an 3:44',
        arabic: 'وَمَا كُنتَ لَدَيۡهِمۡ إِذۡ يُلۡقُونَ أَقۡلَٰمَهُمۡ أَيُّهُمۡ يَكۡفُلُ مَرۡيَمَ وَمَا كُنتَ لَدَيۡهِمۡ إِذۡ يَخۡتَصِمُونَ',
        english: '“You were not with them when they cast their pens as to which of them should take charge of Maryam, nor when they disputed.”',
      },
      "Allah ne Maryam ko khoob qubool kiya aur achhi parwarish di. Jab unhein ibadat-gaah laya gaya, toh logon mein behas hui ki unki dekhbhal ka zimma kise mile. Unhone paani mein apni sarkande ki qalmein daal kar qura nikala. Faisla Zakariyya ke haq mein aaya. Qur’an yaad dilata hai: tum wahan nahi the jab woh is par behas kar rahe the.",
    ),
    scene(
      'm1-mihrab',
      'maryam-mihrab.png',
      'Inside a stone prayer chamber with an oil lamp beside a woven bowl of fresh fruit and a dark standing figure at the arch',
      'In the chamber',
      "Maryam grew up in the prayer chamber, away from the noise outside. Whenever Zakariyyā came to see her, he found food with her. He asked, “Maryam, where did this come from?” She answered, “It is from God. God provides for whoever He wills, without limit.” Seeing this strengthened Zakariyyā’s hope. He turned to God and asked for a child of his own, even though he and his wife were old.",
      [Q('3:37'), Q('3:38'), { work: 'Tafsīr Ibn Kathīr', loc: 'on 3:37', degree: 'tafsir' }],
      {
        ref: 'Qur’an 3:37',
        arabic: 'كُلَّمَا دَخَلَ عَلَيۡهَا زَكَرِيَّا ٱلۡمِحۡرَابَ وَجَدَ عِندَهَا رِزۡقٗاۖ قَالَ يَٰمَرۡيَمُ أَنَّىٰ لَكِ هَٰذَاۖ قَالَتۡ هُوَ مِنۡ عِندِ ٱللَّهِۖ إِنَّ ٱللَّهَ يَرۡزُقُ مَن يَشَآءُ بِغَيۡرِ حِسَابٍ',
        english: '“Every time Zakariyyā entered the prayer chamber to see her, he found provision with her. He said: Maryam, where is this from? She said: It is from God.”',
      },
      "Maryam mihrab mein ibadat karti aur duniya ke shor se door rehti thin. Zakariyya jab unki khabar lene aate, unke paas rizq paate. Unhone poocha: \"Maryam, yeh tumhare paas kahan se aaya?\" Unka jawab tha: \"Allah ki taraf se. Allah jise chahta hai, behisaab rizq deta hai.\" Yeh dekh kar Zakariyya ne bhi apne Rabb se aulaad ki dua maangi.",
    ),
  ],
  leftOut: [
    {
      claim: 'That Maryam’s mother was named Ḥannah, that she had been barren for years until she saw a bird feeding its chick, or that she was sister to Zakariyyā’s wife.',
      reason: 'Present in historical and exegetical lore, not in the Qur’an or the Two Ṣaḥīḥs. Surah Āl ʿImrān 3:35 refers to her solely as the wife of ʿImrān.',
    },
    {
      claim: 'That the provision Zakariyyā found in the chamber was specifically summer fruit in winter and winter fruit in summer.',
      reason: 'Reported in commentary traditions from early scholars, not stated in Qur’an 3:37 or in the Two Ṣaḥīḥs. The verse says simply rizqan, provision.',
    },
    {
      claim: 'That the reed pens were cast into a flowing river where all sank or drifted away except Zakariyyā’s, which stood upright against the current.',
      reason: 'Commentary expansion around Qur’an 3:44, not verified in the Two Ṣaḥīḥs. The verse mentions only that they cast their pens and disputed.',
    },
    {
      claim: 'That ʿImrān had died while Maryam was still in her mother’s womb.',
      reason: 'Mentioned in biographical collections, absent from the Qur’an and the Two Ṣaḥīḥs.',
    },
  ],
}

/* ═══════════════════════ MARYAM · NIGHT 2: CHOSEN ═══════════════════════ */

const maryam2: Chapter = {
  id: 'maryam-2',
  title: 'Chosen Above All Women',
  kicker: 'Chapter II',
  tint: ['#090A0D', '#16140E'],
  scenes: [
    scene(
      'm2-chosen',
      'maryam-chosen.png',
      'A veiled dark shadow kneeling in stillness beside an illuminated prayer rug in an empty stone chamber',
      'Chosen and purified',
      "Years went by, and Maryam kept worshipping in the sanctuary. Then the angels spoke to her: “Maryam, God has chosen you, purified you, and chosen you above the women of all worlds.” Ibn Kathīr explains that the choosing is mentioned twice: first for her devotion and purity, and again for the special sign she would be given. Long before that moment, Maryam had been faithful in private, with no crowd there to see it.",
      [Q('3:42'), { work: 'Tafsīr Ibn Kathīr', loc: 'on 3:42', degree: 'tafsir' }],
      {
        ref: 'Qur’an 3:42',
        arabic: 'وَإِذۡ قَالَتِ ٱلۡمَلَـٰٓئِكَةُ يَٰمَرۡيَمُ إِنَّ ٱللَّهَ ٱصۡطَفَىٰكِ وَطَهَّرَكِ وَٱصۡطَفَىٰكِ عَلَىٰ نِسَآءِ ٱلۡعَٰلَمِينَ',
        english: '“And when the angels said: O Maryam, indeed God has chosen you and purified you and chosen you above the women of the worlds.”',
      },
      "Saal guzre, phir farishton ne Maryam ko pukara: \"Allah ne tumhein chuna, paak kiya, aur duniya ki auraton par fazilat di.\" Tafsir mein chune jaane ke do pehlu bayan hote hain: ibadat aur sachchai ke liye, phir Isa ko bina baap ke janam dene wali nishani ke liye. Pehle unki bandagi thi; phir woh mojiza aaya jise duniya dekhegi.",
    ),
    scene(
      'm2-devotion',
      'maryam-tidings.png',
      'Starlight streaming through an arched stone window onto a folded linen prayer cloth and a clay lamp',
      'Stand, prostrate, bow',
      "Being honoured did not mean Maryam could simply rest. The angels gave her an instruction: “Maryam, remain devoted to your Lord. Prostrate and bow with those who bow.” Later, the Qur’an describes her as one of the deeply obedient. Her strength was not about making a name for herself. It grew through a life of worship, one prayer at a time.",
      [Q('3:43'), Q('66:12')],
      {
        ref: 'Qur’an 3:43',
        arabic: 'يَٰمَرۡيَمُ ٱقۡنُتِي لِرَبِّكِ وَٱسۡجُدِي وَٱرۡكَعِي مَعَ ٱلرَّـٰكِعِينَ',
        english: '“O Maryam, be devoutly obedient to your Lord, and prostrate, and bow with those who bow.”',
      },
      "Chune jaane ka matlab aaraam se baithna nahi tha. Farishton ne kaha: \"Maryam, apne Rabb ki farmabardari mein khadi raho, sajda karo, aur ruku karne walon ke saath ruku karo.\" Baad mein Qur’an unhein Allah ki itaat mein sabit-qadam logon mein ginta hai. Aane wale imtihaan ke liye unki taqat ibadat se bani thi.",
    ),
    scene(
      'm2-word',
      'maryam-tidings.png',
      'A stone prayer room at night lit by one arched window opening to stars and a small oil flame',
      'A Word from Him',
      "Then the angels brought Maryam news that would change her life. God would give her a son, the Messiah, ʿĪsā. He would be honoured in this world and the next, and close to God. They told her he would speak in the cradle and as an adult, and that God would teach him scripture and wisdom. Before he was born, he was already known as ʿĪsā, son of Maryam.",
      [Q('3:45'), Q('3:46'), Q('3:48')],
      {
        ref: 'Qur’an 3:45',
        arabic: 'إِذۡ قَالَتِ ٱلۡمَلَـٰٓئِكَةُ يَٰمَرۡيَمُ إِنَّ ٱللَّهَ يُبَشِّرُكِ بِكَلِمَةٖ مِّنۡهُ ٱسۡمُهُ ٱلۡمَسِيحُ عِيسَى ٱبۡنُ مَرۡيَمَ وَجِيهٗا فِي ٱلدُّنۡيَا وَٱلۡأٓخِرَةِ وَمِنَ ٱلۡمُقَرَّبِينَ',
        english: '“O Maryam, indeed God gives you good tidings of a Word from Him, whose name will be the Messiah, ʿĪsā son of Maryam, honoured in this world and the Hereafter.”',
      },
      "Phir farishton ne khushkhabri di: Allah ki taraf se ek Kalima, Masih Isa ibn Maryam. Woh duniya aur aakhirat mein izzat wale honge, Allah ke qareeb, aur nek logon mein. Unhein bachpan se aur badi umr mein logon se baat karne ka ilm diya jayega. Unka naam paidaish se pehle hi Maryam ke naam ke saath jod diya gaya: Isa, Maryam ke bete.",
    ),
    scene(
      'm2-question',
      'maryam-chosen.png',
      'Dark stone arches and a veiled black silhouette seated beside a quiet shaft of light',
      'No man has touched me',
      "Maryam heard the news, then asked the question anyone might ask: “My Lord, how can I have a child when no man has touched me?” She was not rejecting God’s power. She was trying to understand what she had just been told. The Qur’an gives her question plainly, and it gives us the answer too: God can bring about what people cannot explain.",
      [Q('3:47')],
      {
        ref: 'Qur’an 3:47',
        arabic: 'قَالَتۡ رَبِّ أَنَّىٰ يَكُونُ لِي وَلَدٞ وَلَمۡ يَمۡسَسۡنِي بَشَرٞۖ قَالَ كَذَٰلِكِ ٱللَّهُ يَخۡلُقُ مَا يَشَآءُۚ إِذَا قَضَىٰٓ أَمۡرٗا فَإِنَّمَا يَقُولُ لَهُۥ كُن فَيَكُونُ',
        english: '“She said: My Lord, how can I have a child when no man has touched me? He said: Thus is God; He creates what He wills. When He decrees a matter, He only says to it: Be, and it is.”',
      },
      "Maryam ne khushkhabri suni, phir ek seedha sawaal kiya: \"Mere Rabb, mere bachcha kaise hoga, jab kisi insaan ne mujhe chhua tak nahi?\" Yeh inkaar nahi tha; woh samajhna chahti thin ki yeh kaise mumkin hoga. Qur’an mein sachche sawaal ko saza nahi milti. Uska jawab aata hai.",
    ),
    scene(
      'm2-decree',
      'maryam-tidings.png',
      'Moonlight cutting across an empty stone floor beside a quiet prayer cloth',
      'Be, and it is',
      "The answer was simple: God creates whatever He wills. When He decides something, He says, “Be,” and it is. Later, the Qur’an compares ʿĪsā’s creation to Ādam’s: God created Ādam from dust, then said, “Be,” and he was. The story asks us to see that a miracle does not limit God. He created Ādam without parents, and He created ʿĪsā with a mother and no father.",
      [Q('3:47'), Q('3:59')],
      {
        ref: 'Qur’an 3:59',
        arabic: 'إِنَّ مَثَلَ عِيسَىٰ عِندَ ٱللَّهِ كَمَثَلِ ءَادَمَۖ خَلَقَهُۥ مِن تُرَابٖ ثُمَّ قَالَ لَهُۥ كُن فَيَكُونُ',
        english: '“Indeed, the example of ʿĪsā before God is like that of Ādam: He created him from dust, then said to him: Be, and he was.”',
      },
      "Jawab sabab ki tafseel nahi, Allah ki qudrat tha: \"Jab Woh kisi kaam ka faisla karta hai, bas kehta hai: Ho ja, aur woh ho jaata hai.\" Qur’an Isa ki paidaish ko Adam ki paidaish se milata hai: Allah ne unhein mitti se banaya, phir farmaya, \"Ho ja,\" aur woh ho gaye. Allah ka hukm sabab ka mohtaaj nahi.",
    ),
  ],
  leftOut: [
    {
      claim: 'That Maryam was ten, thirteen, or fifteen years old when the angels spoke to her or when she entered the sanctuary.',
      reason: 'Neither the Qur’an nor the Two Ṣaḥīḥs mention Maryam’s age at any stage of her life.',
    },
    {
      claim: 'Whether the angels in 3:42 and 3:45 spoke as an unseen voice in the chamber or appeared in visible form.',
      reason: 'The Qur’an states simply that the angels said these words to her, without describing how they appeared.',
    },
    {
      claim: 'Detailed descriptions of her daily chores inside the temple or miraculous childhood acts beyond her provision.',
      reason: 'Absent from the Qur’an and the Two Ṣaḥīḥs; only her devotion, guardianship, and provision in 3:37 and 3:43 are established.',
    },
  ],
}

/* ══════════════════ MARYAM · NIGHT 3: THE EASTERN PLACE ══════════════════ */

const maryam3: Chapter = {
  id: 'maryam-3',
  title: 'The Eastern Place',
  kicker: 'Chapter III',
  tint: ['#080A0E', '#13161E'],
  scenes: [
    scene(
      'm3-east',
      'maryam-east.png',
      'A vast dark Judean valley before sunrise with a tiny veiled dark shadow walking east toward a faint amber horizon',
      'Toward the east',
      "When Surah Maryam begins telling her story, Maryam has stepped away from her family. The Qur’an says she withdrew to an eastern place. She wanted time alone to worship, away from familiar voices and eyes. No crowd witnessed what happened next. The story begins in solitude, with Maryam and God.",
      [Q('19:16')],
      {
        ref: 'Qur’an 19:16',
        arabic: 'وَٱذۡكُرۡ فِي ٱلۡكِتَٰبِ مَرۡيَمَ إِذِ ٱنتَبَذَتۡ مِنۡ أَهۡلِهَا مَكَانٗا شَرۡقِيّٗا',
        english: '“And mention in the Book, Maryam, when she withdrew from her people to an eastern place.”',
      },
      "Surah Maryam mein kahani unke ghar se door jaane se khulti hai: Maryam apne ghar walon se alag, mashriq ki taraf ek jagah chali gayin. Unhein ibadat ke liye tanhaai chahiye thi. Kahani ke bade mod bheed ke beech nahi aaye; woh aise lamhon mein aaye jab unke saath bas Allah tha.",
    ),
    scene(
      'm3-screen',
      'maryam-veil.png',
      'A heavy linen curtain in a stone room with a veiled black shadow behind it and warm light crossing the floor',
      'A screen',
      "Maryam put a screen between herself and the people around her. Then God sent His Spirit to her. Ibn Kathīr identifies the Spirit as the angel Jibrīl, who appeared to her as a well-formed man. Imagine being alone behind a screen, then seeing a stranger appear. Maryam did not know who he was, and she had no one nearby to call for help.",
      [Q('19:17'), { work: 'Tafsīr Ibn Kathīr', loc: 'on 19:17', degree: 'tafsir' }],
      {
        ref: 'Qur’an 19:17',
        arabic: 'فَٱتَّخَذَتۡ مِن دُونِهِمۡ حِجَابٗا فَأَرۡسَلۡنَآ إِلَيۡهَا رُوحَنَا فَتَمَثَّلَ لَهَا بَشَرٗا سَوِيّٗا',
        english: '“And she took a screen between herself and them. Then We sent to her Our Spirit, and he took the likeness of a well-proportioned man.”',
      },
      "Maryam ne apne aur doosron ke beech parda kar liya. Phir Allah ne apni Rooh bheji, tafseer ke mutabiq farishta Jibril, jo unke saamne ek poore insaan ki shakal mein aaye. Socho, tanha ibadat karti ek jawaan aurat parda hata kar dekhe, aur saamne ek anjaan mard khada ho. Unka darr bilkul fitri tha.",
    ),
    scene(
      'm3-refuge',
      'maryam-veil.png',
      'Linen curtain shadowed in stone arches with a single golden shaft of light across bare floor',
      'The Most Merciful',
      "Maryam’s first response was to seek God’s protection. She said, “I seek refuge in the Most Merciful from you, if you fear God.” She did not know who the stranger was, but she appealed to God and to the man’s conscience. He answered at once: “I am only a messenger from your Lord. I have come to give you a pure son.”",
      [Q('19:18'), Q('19:19')],
      {
        ref: 'Qur’an 19:18',
        arabic: 'قَالَتۡ إِنِّيٓ أَعُوذُ بِٱلرَّحۡمَٰنِ مِنكَ إِن كُنتَ تَقِيّٗا',
        english: '“She said: Indeed, I seek refuge in the Most Merciful from you, if you fear God.”',
      },
      "Unke paas na hathiyar tha, na madad ke liye ghar wale. Unhone foran kaha: \"Main tumse Rahman ki panah maangti hoon, agar tum Allah se darte ho.\" Unhone pehle Allah ko pukara. Ajnabi ne turant bataya: \"Main tumhare Rabb ka bheja hua paighambar hoon; tumhein ek paak beta dene aaya hoon.\"",
    ),
    scene(
      'm3-chaste',
      'maryam-chosen.png',
      'Dark vaulted chamber, a single window beam touching a woven prayer mat beside a shadowed figure',
      'Nor was I unchaste',
      "Maryam was still trying to understand. She asked, “How can I have a son when no man has touched me, and I have not been unchaste?” Jibrīl told her that this was what her Lord had decreed. God would make the child a sign for people and a mercy from Him. It was already decided. Maryam’s question was honest, and the answer met it directly.",
      [Q('19:20'), Q('19:21')],
      {
        ref: 'Qur’an 19:21',
        arabic: 'قَالَ كَذَٰلِكِ قَالَ رَبُّكِ هُوَ عَلَيَّ هَيِّنٞۖ وَلِنَجۡعَلَهُۥٓ ءَايَةٗ لِّلنَّاسِ وَرَحۡمَةٗ مِّنَّاۚ وَكَانَ أَمۡرٗا مَّقۡضِيّٗا',
        english: '“He said: Thus it will be; your Lord says, It is easy for Me, and We will make him a sign to the people and a mercy from Us. It is a matter decreed.”',
      },
      "Maryam ne hairat se poocha: \"Mere haan beta kaise hoga, jab kisi insaan ne mujhe chhua nahi, aur main badkaar bhi nahi?\" Jawab aaya: \"Tumhare Rabb ne kaha, yeh Mere liye aasaan hai. Hum use logon ke liye nishani aur Apni taraf se rehmat banayenge. Faisla ho chuka hai.\" Woh bachcha duniya ke liye nishani tha, aur Maryam ke liye ek bhaari imtihaan bhi.",
    ),
    scene(
      'm3-conceive',
      'maryam-east.png',
      'Lonely dark rocky road winding east toward a dim amber streak on the horizon',
      'A remote place',
      "The Qur’an speaks about Maryam’s pregnancy with care and few details. It says that she guarded her chastity, and that God breathed into her of His Spirit. Then the story moves forward: “She conceived him and withdrew with him to a distant place.” She had left her family before the announcement. Now she went farther away, where people could not watch or judge what God was bringing about.",
      [Q('19:22'), Q('21:91'), Q('66:12')],
      {
        ref: 'Qur’an 19:22',
        arabic: 'فَحَمَلَتۡهُ فَٱنتَبَذَتۡ بِهِۦ مَكَانٗا قَصِيّٗا',
        english: '“So she conceived him, and she withdrew with him to a remote place.”',
      },
      "Qur’an is lamhe ki tafseel nahi banata. Ek jagah kehta hai ki Maryam ne apni paakeezgi ki hifazat ki; yahan bas itna: woh hamila hui aur Isa ko lekar ek door jagah chali gayin. Na logon ki nazar, na sargoshi, na sawaal. Khamoshi mein Allah ka faisla poora ho raha tha.",
    ),
  ],
  leftOut: [
    {
      claim: 'The specific reason she went east, such as washing after menstruation or fetching water, and conversations with her cousin Joseph the carpenter.',
      reason: 'Exegetical and historical accounts not mentioned in Qur’an 19:16 or the Two Ṣaḥīḥs. The Qur’an names only that she withdrew to an eastern place.',
    },
    {
      claim: 'How Jibrīl blew into the opening of her sleeve or collar and how long that breath took to descend.',
      reason: 'Qur’an 21:91 and 66:12 say only that We breathed of Our Spirit; graphic details come from later narrative reports not verified in the Two Ṣaḥīḥs.',
    },
    {
      claim: 'Whether the pregnancy lasted nine months, eight months, or a single hour between conception and birth.',
      reason: 'Ibn Kathīr records several conflicting reports from early scholars; neither the Qur’an nor the Two Ṣaḥīḥs fix the length of the pregnancy.',
    },
  ],
}

/* ════════════════════ MARYAM · NIGHT 4: THE PALM TREE ════════════════════ */

const maryam4: Chapter = {
  id: 'maryam-4',
  title: 'The Palm Tree',
  kicker: 'Chapter IV',
  tint: ['#080A0C', '#181410'],
  scenes: [
    scene(
      'm4-labour',
      'maryam-palm.png',
      'A lone dark palm trunk under moonlight with a bowed black silhouette resting against its base in a dark valley',
      'The palm trunk',
      "The Qur’an shows Maryam at her most vulnerable beneath a date palm. She was in labour, alone, and frightened about returning to her people with a baby. In that pain she said, “I wish I had died before this and been forgotten.” These are not the words of someone asking for praise. They are the words of a person overwhelmed by what lies ahead.",
      [Q('19:23')],
      {
        ref: 'Qur’an 19:23',
        arabic: 'فَأَجَآءَهَا ٱلۡمَخَاضُ إِلَىٰ جِذۡعِ ٱلنَّخۡلَةِ قَالَتۡ يَٰلَيۡتَنِي مِتُّ قَبۡلَ هَٰذَا وَكُنتُ نَسۡيٗا مَّنسِيّٗا',
        english: '“And the pains of childbirth drove her to the trunk of a palm tree. She said: Oh, I wish I had died before this and was a thing forgotten, utterly forgotten.”',
      },
      "Paidaish ka dard Maryam ko khajoor ke tane ke paas le aaya. Woh akeli thin, dard mein, aur soch rahi thin ki bachche ko lekar ghar walon ke saamne kaise jaayengi. Unke dil se nikla: \"Kaash main isse pehle mar gayi hoti, aur bilkul bhula di gayi hoti.\" Qur’an unke dukh ko chhupata nahi.",
    ),
    scene(
      'm4-stream',
      'maryam-stream.png',
      'Thick dark brushstrokes hinting at a palm root where a narrow stream of water catches amber starlight',
      'A stream beneath you',
      "Maryam wanted to disappear. Instead, help came: “Do not grieve. Your Lord has placed a stream beneath you.” Ibn Kathīr records two views about who spoke: it may have been Jibrīl, or the newborn ʿĪsā. The verse does not tell us which. It keeps our attention on what Maryam needed right then: comfort, water, and a little relief before she faced the people.",
      [Q('19:24'), { work: 'Tafsīr Ibn Kathīr', loc: 'on 19:24', degree: 'tafsir' }],
      {
        ref: 'Qur’an 19:24',
        arabic: 'فَنَادَىٰهَا مِن تَحۡتِهَآ أَلَّا تَحۡزَنِي قَدۡ جَعَلَ رَبُّكِ تَحۡتَكِ سَرِيّٗا',
        english: '“Then he called to her from beneath her: Do not grieve; your Lord has provided beneath you a stream.”',
      },
      "Maryam mit jaana chahti thin. Neeche se aawaaz aayi: \"Gham na karo. Tumhare Rabb ne tumhare neeche paani ka chashma baha diya hai.\" Tafsir mein is aawaaz ke baare mein do raay milti hain: Jibril ki, ya navzaat Isa ki. Qur’an bolne wale ka naam nahi deta; woh maa ki dekhbhal ko saamne rakhta hai.",
    ),
    scene(
      'm4-shake',
      'maryam-palm.png',
      'The tall rugged trunk of a palm at night in pale moonlight over dark sand',
      'Shake the trunk',
      "Then Maryam was told, “Shake the trunk of the palm tree toward you. It will drop fresh, ripe dates for you.” She had just given birth, and the trunk was far too heavy for her to move much. Still, she was asked to reach for it. The effort was hers to make; the dates came by God’s provision. The story lets both things be true at once.",
      [Q('19:25')],
      {
        ref: 'Qur’an 19:25',
        arabic: 'وَهُزِّيٓ إِلَيۡكِ بِجِذۡعِ ٱلنَّخۡلَةِ تُسَٰقِطۡ عَلَيۡكِ رُطَبٗا جَنِيّٗا',
        english: '“And shake toward you the trunk of the palm tree; it will drop upon you ripe, fresh dates.”',
      },
      "Phir unhein kaha gaya: \"Khajoor ke tane ko apni taraf hilaao; taazi paki khajoorein tum par girengi.\" Bachcha janam dene ke baad ek mazboot tane ko hilaana aasaan nahi tha. Phir bhi Maryam ko koshish karne ko kaha gaya. Insaan apna haath badhata hai; phal Allah deta hai.",
    ),
    scene(
      'm4-comfort',
      'maryam-dates.png',
      'Muted dark oil painting of ripe amber dates resting on coarse cloth beside an earthen cup under a palm trunk',
      'Cool your eye',
      "Next came three gentle instructions: “Eat, drink, and be at ease.” Maryam had been through labour alone. Before she had to return to her people, she was given time to rest beside the stream, eat some dates, and drink water. The Qur’an does not rush past her needs. It shows care for her body and her heart.",
      [Q('19:26')],
      {
        ref: 'Qur’an 19:26',
        arabic: 'فَكُلِي وَٱشۡرَبِي وَقَرِّي عَيۡنٗاۖ',
        english: '“So eat, and drink, and cool your eye.”',
      },
      "Phir teen chhote hukm: \"Khaao, piyo, aur apni aankhen thandi karo.\" Aankh thandi hona yaani dil ko sukoon milna. Bheed aur ilzaam abhi saamne the, lekin pehle Maryam ko aaraam, paani aur khana mila. Rehmat unhein ghar lautne se pehle sambhaal rahi thi.",
    ),
    scene(
      'm4-vow',
      'maryam-dates.png',
      'Fresh fallen dates and a dark earthenware bowl half buried in nocturnal impasto shadow',
      'A fast of silence',
      "Once Maryam had eaten and rested, she was told what to do if she met anyone: “I have vowed a fast to the Most Merciful, so I will not speak to anyone today.” Ibn Kathīr explains that this was a fast from speaking, as practised by some earlier people. Maryam would not have to argue her case. When she returned, her child would speak for himself.",
      [Q('19:26'), { work: 'Tafsīr Ibn Kathīr', loc: 'on 19:26', degree: 'tafsir' }],
      {
        ref: 'Qur’an 19:26',
        arabic: 'فَإِمَّا تَرَيِنَّ مِنَ ٱلۡبَشَرِ أَحَدٗا فَقُولِيٓ إِنِّي نَذَرۡتُ لِلرَّحۡمَٰنِ صَوۡمٗا فَلَنۡ أُكَلِّمَ ٱلۡيَوۡمَ إِنسِيّٗا',
        english: '“And if you see anyone of humankind, say: I have vowed a fast to the Most Merciful, so I will not speak today to any human.”',
      },
      "Aaraam ke baad unhein kaha gaya: agar kisi se milo, keh dena, \"Maine Rahman ke liye khamoshi ka roza maana hai, aaj kisi se baat nahi karungi.\" Tafsir ke mutabiq pehle ke logon mein bolne se roza rakhne ka tareeqa tha. Maryam ko behas nahi karni thi. Paalne mein ek bachcha unki taraf se bolega.",
    ),
  ],
  leftOut: [
    {
      claim: 'That the remote valley was Bayt Laḥm (Bethlehem), or the exact distance in miles she travelled from Jerusalem.',
      reason: 'The Qur’an says only makānan qaṣiyyan, a remote place (19:22), and neither it nor the Two Ṣaḥīḥs name the town.',
    },
    {
      claim: 'That the palm tree was dry, dead winter wood that instantly sprouted green leaves, blossoms, and ripe dates.',
      reason: 'Reported in later narrative commentary, not stated in Qur’an 19:23 to 25 or in the Two Ṣaḥīḥs.',
    },
    {
      claim: 'A definitive identification of whether the speaker in 19:24 (“from beneath her”) was Jibrīl or the infant ʿĪsā.',
      reason: 'Ibn Kathīr records both explanations from early scholars; the verse itself leaves the speaker unnamed, so we preserve both possibilities without guessing.',
    },
    {
      claim: 'Midwives, shepherds, a crowded inn, or a star guiding visitors from the east.',
      reason: 'Extra-Qur’anic traditions not found in the Qur’an or the Two Ṣaḥīḥs.',
    },
  ],
}

/* ═════════════════════ MARYAM · NIGHT 5: THE RETURN ═════════════════════ */

const maryam5: Chapter = {
  id: 'maryam-5',
  title: 'The Return',
  kicker: 'Chapter V',
  tint: ['#090A0D', '#161314'],
  scenes: [
    scene(
      'm5-walk',
      'maryam-return.png',
      'Loose twilight painting of vague ancient stone arches in mist, a lone black cloaked silhouette holding a shadow bundle facing faint waiting shadows',
      'Carrying him',
      "Maryam did not stay hidden. She picked up her baby and went back to her people in daylight. The Qur’an puts it simply: she came to them carrying him. She was walking back into the very place where people would see her and ask questions. Maryam had no speech ready to defend herself. She went anyway, trusting the vow she had been given.",
      [Q('19:27')],
      {
        ref: 'Qur’an 19:27',
        arabic: 'فَأَتَتۡ بِهِۦ قَوۡمَهَا تَحۡمِلُهُۥۖ قَالُواْ يَٰمَرۡيَمُ لَقَدۡ جِئۡتِ شَيۡـٔٗا فَرِيّٗا',
        english: '“Then she brought him to her people, carrying him. They said: O Maryam, you have certainly done an unprecedented thing.”',
      },
      "Maryam ne bachche ko godh mein uthaya aur seedha apne logon ke paas laut aayin. Woh chhup kar nahi aayin; Isa unki baahon mein the. Qur’an ke chhote se jumle mein unki himmat samayi hai: woh use uthaye hue apni qaum ke paas aayi. Unke haath mein sach tha, aur unhone khamosh rehne ka waada kiya tha.",
    ),
    scene(
      'm5-charge',
      'maryam-return.png',
      'Misty stone arches in dusk brushwork with a lone dark silhouette carrying a swaddled shadow bundle before dim figures',
      'An unprecedented thing',
      "The accusations came quickly. They said, “Maryam, you have done something terrible.” They knew her as someone devoted to worship, but now they saw a baby in her arms and judged her. Another verse calls what people said about her a tremendous slander. Their words spread, and Maryam stood there without answering them.",
      [Q('19:27'), Q('4:156')],
      {
        ref: 'Qur’an 19:27',
        arabic: 'فَأَتَتۡ بِهِۦ قَوۡمَهَا تَحۡمِلُهُۥۖ قَالُواْ يَٰمَرۡيَمُ لَقَدۡ جِئۡتِ شَيۡـٔٗا فَرِيّٗا',
        english: '“They said: O Maryam, you have certainly brought a thing monstrous and unprecedented.”',
      },
      "Logon ne unhein dekhte hi kaha: \"Maryam, tum toh bahut buri aur anokhi baat le aayi ho.\" Unhein Maryam ki ibadat aur paakeezgi maloom thi, phir bhi godh ke bachche ko dekh kar ilzaam laga diya. Qur’an baad mein is baat ko azeem bohtaan kehta hai. Jaldi mein bole lafz, bolne walon ke baad bhi zinda rahe.",
    ),
    scene(
      'm5-harun',
      'maryam-return.png',
      'Distant featureless standing silhouettes emerging out of heavy dusk fog beneath half-suggested arches',
      'O sister of Hārūn',
      "Then they appealed to her family’s name: “Sister of Hārūn, your father was not a bad man, and your mother was not unchaste.” Later, in Najrān, people asked al-Mughīrah ibn Shuʿbah how Maryam could be called Hārūn’s sister when Mūsā’s brother lived much earlier. The Prophet explained that people used to name themselves after prophets and righteous people. Her accusers were using her family’s honour against her.",
      [Q('19:28'), { work: 'Ṣaḥīḥ Muslim', loc: '2135', degree: 'sahih' }],
      {
        ref: 'Qur’an 19:28',
        arabic: 'يَـٰٓأُخۡتَ هَٰرُونَ مَا كَانَ أَبُوكِ ٱمۡرَأَ سَوۡءٖ وَمَا كَانَتۡ أُمُّكِ بَغِيّٗا',
        english: '“O sister of Hārūn, your father was not a man of evil, nor was your mother unchaste.”',
      },
      "Phir unhone khandaan ka naam lekar kaha: \"Ae Harun ki behen, tumhare baap bure aadmi nahi the, na tumhari maa badkaar thi.\" Hadith mein samjhaya gaya ki log apne nek buzurgon aur paighambaron ke naam par naam rakhte the. Woh Maryam ke gharane ki izzat ko unke khilaaf istemal kar rahe the.",
    ),
    scene(
      'm5-gesture',
      'maryam-point.png',
      'Dark stone courtyard oil painting where a flat black veiled silhouette stands silently pointing toward an empty woven cradle',
      'She pointed',
      "Maryam said nothing. She did not argue or try to defend her family’s name. She kept the vow of silence she had been given beneath the palm tree. Instead, she pointed to her baby. It was a quiet act of trust: she left her defence to God, and let the child become the witness.",
      [Q('19:29')],
      {
        ref: 'Qur’an 19:29',
        arabic: 'فَأَشَارَتۡ إِلَيۡهِۖ قَالُواْ كَيۡفَ نُكَلِّمُ مَن كَانَ فِي ٱلۡمَهۡدِ صَبِيّٗا',
        english: '“So she pointed to him. They said: How can we speak to one who is in the cradle, a child?”',
      },
      "Maryam ne koi jawab nahi diya. Na awaaz buland ki, na apni maa-baap ki safai pesh ki. Khajoor ke ped ke paas unhein khamosh rehne ka hukm mila tha. Unhone bas bachche ki taraf ishara kiya. Apni safai Allah ke hawale kar di, ab ek navzaat bachcha unki gawahi dene wala tha.",
    ),
    scene(
      'm5-cradle',
      'maryam-point.png',
      'Warm lamp light illuminating woven cradle linen beside dark shadowed stone arches',
      'In the cradle',
      "Her silence only made the people angrier. They said, “How can we speak to a baby in the cradle?” They thought Maryam was mocking them. But their question opened the way for what came next. They had rejected every ordinary explanation. Now the baby they had pointed to would answer them.",
      [Q('19:29'), { work: 'Tafsīr Ibn Kathīr', loc: 'on 19:29', degree: 'tafsir' }],
      {
        ref: 'Qur’an 19:29',
        arabic: 'فَأَشَارَتۡ إِلَيۡهِۖ قَالُواْ كَيۡفَ نُكَلِّمُ مَن كَانَ فِي ٱلۡمَهۡدِ صَبِيّٗا',
        english: '“They said: How can we speak to one who is in the cradle, a child?”',
      },
      "Logon ne unki khamoshi ko mazaak samjha: \"Hum paalne ke bachche se kaise baat karein?\" Gussa apni had par tha. Unhein maloom nahi tha ki unka sawaal hi mojize ka darwaza banega. Har insaani safai band ho chuki thi. Phir paalne se aawaaz uthi.",
    ),
  ],
  leftOut: [
    {
      claim: 'That forty days of seclusion passed after childbirth before Maryam carried ʿĪsā back to her people.',
      reason: 'Neither Qur’an 19:27 nor the Two Ṣaḥīḥs state how many days passed between the birth and the return.',
    },
    {
      claim: 'Accounts involving a righteous cousin named Yūsuf al-Najjār noticing her pregnancy, debating fleeing with her, or accompanying her home.',
      reason: 'Mentioned in later narrative and Isrāʾīliyyāt collections, absent from the Qur’an and the Two Ṣaḥīḥs.',
    },
    {
      claim: 'That the people lifted stones to stone her right before the infant spoke.',
      reason: 'Found in storytellers’ collections; the Qur’an mentions only their words of shock and slander.',
    },
  ],
}

/* ══════════════════ MARYAM · NIGHT 6: THE CRADLE SPEAKS ══════════════════ */

const maryam6: Chapter = {
  id: 'maryam-6',
  title: 'The Cradle Speaks',
  kicker: 'Chapter VI',
  tint: ['#08090C', '#14151B'],
  scenes: [
    scene(
      'm6-servant',
      'maryam-cradle.png',
      'Minimal dark impasto still life of a woven reed cradle corner and warm cream linen under muted golden light',
      'Servant of God',
      "The Prophet told his companions that only a few people had spoken as infants, and ʿĪsā was one of them. His first words were: “I am the servant of God. He has given me the Scripture and made me a prophet.” The crowd was looking at Maryam, ready to accuse her. Before speaking about his mother, ʿĪsā made clear who he was: a servant of God.",
      [Q('19:30'), { work: 'Ṣaḥīḥ al-Bukhārī', loc: '3436', degree: 'sahih' }, { work: 'Ṣaḥīḥ Muslim', loc: '2550', degree: 'sahih' }],
      {
        ref: 'Qur’an 19:30',
        arabic: 'قَالَ إِنِّي عَبۡدُ ٱللَّهِ ءَاتَىٰنِيَ ٱلۡكِتَٰبَ وَجَعَلَنِي نَبِيّٗا',
        english: '“He said: Indeed, I am the servant of God. He has given me the Scripture and made me a prophet.”',
      },
      "Nabi ne farmaya ki paalne mein teen bachchon ne baat ki; unmein pehle Isa ibn Maryam the. Gusse se bhari bheed ne Maryam ko ghera hua tha. Isa ne kaha: \"Main Allah ka banda hoon. Usne mujhe Kitaab di aur nabi banaya.\" Unhone na gussa dikhaya, na khudai ka daawa. Pehle apna rishta Allah se bataya.",
    ),
    scene(
      'm6-mother',
      'maryam-cradle.png',
      'Soft amber light falling onto coarse linen wraps inside a shadowed cradle in dark stone stillness',
      'Dutiful to my mother',
      "Then ʿĪsā spoke about the life ahead of him. God had made him blessed, told him to pray and give charity, and made him dutiful to his mother for as long as he lived. In that courtyard, after Maryam had been accused, those words mattered. His care for her was part of what God had commanded him. He did not need to give a long defence; his words honoured her.",
      [Q('19:31'), Q('19:32')],
      {
        ref: 'Qur’an 19:32',
        arabic: 'وَبَرَّۢا بِوَٰلِدَتِي وَلَمۡ يَجۡعَلۡنِي جَبَّارٗا شَقِيّٗا',
        english: '“And dutiful to my mother, and He has not made me a wretched tyrant.”',
      },
      "Isa ne apni zindagi ke baare mein kaha: Allah ne mujhe barkat wala banaya, namaz aur zakat ka hukm diya, aur maa ke saath nek sulook karne wala banaya. Saath hi farmaya: main zabardasti karne wala badbakht nahi. Maryam ka naam jis aangan mein uchhala gaya tha, wahin unke bete ne unki izzat ko apni zindagi ka farz bataya.",
    ),
    scene(
      'm6-peace',
      'maryam-sanctuary.png',
      'Loose misty hills at early dawn with faint amber horizon and calm water shimmering below',
      'Peace upon me',
      "ʿĪsā’s words ended with a prayer for peace: “Peace be upon me the day I was born, the day I die, and the day I am raised alive.” Birth, death, and resurrection: the whole human journey, held in one sentence. Maryam had kept silent in the courtyard. Her son spoke, and God cleared her name without her having to break her vow.",
      [Q('19:33')],
      {
        ref: 'Qur’an 19:33',
        arabic: 'وَٱلسَّلَٰمُ عَلَيَّ يَوۡمَ وُلِدتُّ وَيَوۡمَ أَمُوتُ وَيَوۡمَ أُبۡعَثُ حَيّٗا',
        english: '“And peace is upon me the day I was born, and the day I die, and the day I am raised alive.”',
      },
      "Isa ne kaha: \"Mujh par salam ho jis din main paida hua, jis din main wafat paaunga, aur jis din dobara zinda uthaya jaaunga.\" Paidaish, maut, aur qayamat, har marhale ko salamti gher leti hai. Maryam chup rahi thin; unke bete ki baat ne unhein bina khamoshi tode be-gunaah sabit kar diya.",
    ),
    scene(
      'm6-truth',
      'maryam-cradle.png',
      'A corner of a wooden cradle and rolled parchment scrolls resting in deep nocturnal shadow',
      'Word of truth',
      "After the cradle speaks, Surah Maryam makes its point clear. ʿĪsā is the son of Maryam, and this is the truth people dispute. God does not have a son. When He decides something, He says, “Be,” and it is. The surah ends with a call to worship God alone. The same chapter that defends Maryam also makes clear who her son is, and who God is.",
      [Q('19:34'), Q('19:35'), Q('19:36')],
      {
        ref: 'Qur’an 19:34',
        arabic: 'ذَٰلِكَ عِيسَى ٱبۡنُ مَرۡيَمَۖ قَوۡلَ ٱلۡحَقِّ ٱلَّذِي فِيهِ يَمۡتَرُونَ',
        english: '“That is ʿĪsā, the son of Maryam, the word of truth about which they dispute.”',
      },
      "Bachche ki baat ke baad Surah Maryam saaf hadd khinchti hai: Isa Maryam ke bete hain, sachchi baat. Allah ke liye beta hona munasib nahi; Woh paak hai. Jab faisla karta hai, kehta hai, \"Ho ja,\" aur woh ho jaata hai. Isa ka paigham bhi seedha tha: Allah mera Rabb aur tumhara Rabb hai, usi ki ibadat karo.",
    ),
    scene(
      'm6-shelter',
      'maryam-sanctuary.png',
      'Elevated misty hills catching early morning light above a still flowing stream',
      'High ground',
      "The Qur’an describes ʿĪsā as a messenger and a word from God, and warns people not to go too far in religion. It also tells us that God sheltered Maryam and her son on high ground, with flowing water. Ibn Kathīr records different views about which place this was. The Qur’an does not name it, so we do not need to guess. What matters is that they were given refuge.",
      [Q('23:50'), Q('4:171'), { work: 'Tafsīr Ibn Kathīr', loc: 'on 23:50', degree: 'tafsir' }],
      {
        ref: 'Qur’an 23:50',
        arabic: 'وَجَعَلۡنَا ٱبۡنَ مَرۡيَمَ وَأُمَّهُۥٓ ءَايَةٗ وَءَاوَيۡنَٰهُمَآ إِلَىٰ رَبۡوَةٖ ذَاتِ قَرَارٖ وَمَعِينٖ',
        english: '“And We made the son of Maryam and his mother a sign, and sheltered them upon high ground with settled comfort and flowing water.”',
      },
      "Qur’an maa aur bete ko khatre mein chhod kar aage nahi badhta. Isa Allah ke Rasool aur Maryam ki taraf bheja gaya Kalima the; deen mein hadd se aage na jaane ki hidayat bhi aayi. Phir ek aayat batati hai: Humne Maryam aur unke bete ko buland jagah par panah di, jahan thaharna aasaan tha aur paani behta tha. Jagah ka naam nahi diya gaya; unki hifazat par dhyan hai.",
    ),
  ],
  leftOut: [
    {
      claim: 'Whether ʿĪsā returned to normal infant silence after speaking in the cradle until ordinary speech age.',
      reason: 'Not stated in Qur’an 19:30 to 34 or the Two Ṣaḥīḥs.',
    },
    {
      claim: 'Narratives of the flight to Egypt, how many years they stayed there, and childhood miracles outside his later prophetic ministry.',
      reason: 'The Qur’an places the miracles of healing and shaping birds of clay within his prophethood (3:49, 5:110), and gives no timeline for a childhood stay in Egypt.',
    },
    {
      claim: 'Fixing the exact city meant by “high ground with flowing water” in 23:50, Damascus, Ramla, Jerusalem, or Egypt.',
      reason: 'Ibn Kathīr records all four views from early scholars; since the Qur’an leaves the place unnamed, we do not assign a specific city.',
    },
  ],
}

/* ══════════════════ MARYAM · NIGHT 7: WHAT REMAINED ══════════════════ */

const maryam7: Chapter = {
  id: 'maryam-7',
  title: 'What Remained',
  kicker: 'Chapter VII',
  tint: ['#080A0D', '#18150E'],
  scenes: [
    scene(
      'm7-human',
      'maryam-dawn.png',
      'Empty quiet stone prayer alcove at first dawn, warm light touching a folded dark veil and a fading oil lamp',
      'Both ate food',
      "Later in the Qur’an, Maryam’s story is brought back to ordinary human life. ʿĪsā was a messenger, and Maryam was a woman of truth. The verse adds that they both ate food. They knew hunger and the needs of daily life, just like other people. Their closeness to God did not make them less human. It showed what faithfulness can look like in a human life.",
      [Q('5:75'), Q('4:171')],
      {
        ref: 'Qur’an 5:75',
        arabic: 'مَّا ٱلۡمَسِيحُ ٱبۡنُ مَرۡيَمَ إِلَّا رَسُولٞ قَدۡ خَلَتۡ مِن قَبۡلِهِ ٱلرُّسُلُ وَأُمُّهُۥ صِدِّيقَةٞۖ كَانَا يَأۡكُلَانِ ٱلطَّعَامَۗ',
        english: '“The Messiah, son of Maryam, was not but a messenger; messengers passed on before him. And his mother was a woman of truth; they both used to eat food.”',
      },
      "Baad ki suratein Maryam ke mojizon ke saath unki insaaniyat bhi yaad dilati hain. Isa Rasool the; unse pehle bhi Rasool aaye. Maryam sidq karne wali thin, sachchai mein poori. Dono khana khate the. Bhook, roti aur insaani zindagi unki buzurgi ko kam nahi karte. Unki sachchai isi duniya ki zindagi mein nazar aayi.",
    ),
    scene(
      'm7-example',
      'maryam-dawn.png',
      'Soft dawn amber across a stone ledge holding a folded veil, a dried palm frond, and a small oil lamp',
      'A sign and example',
      "At the end of Surah al-Taḥrīm, Maryam is held up as an example for every believer. The Qur’an remembers that she guarded her chastity, believed in the words of her Lord and His scriptures, and remained devoted to Him. Another verse says that Maryam and her son were made a sign for all people. Her story is not only something from the past. It still offers a measure of faithfulness.",
      [Q('66:12'), Q('21:91')],
      {
        ref: 'Qur’an 66:12',
        arabic: 'وَمَرۡيَمَ ٱبۡنَتَ عِمۡرَٰنَ ٱلَّتِيٓ أَحۡصَنَتۡ فَرۡجَهَا فَنَفَخۡنَا فِيهِ مِن رُّوحِنَا وَصَدَّقَتۡ بِكَلِمَٰتِ رَبِّهَا وَكُتُبِهِۦ وَكَانَتۡ مِنَ ٱلۡقَٰنِتِينَ',
        english: '“And Maryam, daughter of ʿImrān, who guarded her chastity, so We breathed into it of Our Spirit, and she believed in the words of her Lord and His scriptures, and was of the devoutly obedient.”',
      },
      "Surah al-Tahrim Maryam ko har zamane ke momin mardon aur auraton ke liye misaal ke taur par pesh karti hai. Unhone apni paakeezgi ki hifazat ki, Allah ke kalimaat aur kitaabon par imaan rakha, aur farmabardari mein sabit-qadam rahin. Doosri aayat Maryam aur unke bete ko duniya ke liye nishani kehti hai. Woh sirf guzre hue waqt ki yaad nahi.",
    ),
    scene(
      'm7-best',
      'maryam-chosen.png',
      'Dark vaulted chamber with a veiled black silhouette kneeling quietly in stillness beside sunlit woven prayer rug',
      'Best of her world',
      "Long after Maryam’s time, people still spoke of her with honour. In reports narrated by al-Bukhārī and Muslim, ʿAlī ibn Abī Ṭālib said he heard the Prophet name Maryam and Khadījah among the best of women. They lived in different times, but both stood close to revelation before others understood what was happening: Maryam beneath a palm tree, and Khadījah supporting the Prophet in Mecca.",
      [{ work: 'Ṣaḥīḥ al-Bukhārī', loc: '3432', degree: 'sahih' }, { work: 'Ṣaḥīḥ Muslim', loc: '2430', degree: 'sahih' }],
      undefined,
      "Sadiyon baad bhi Nabi ne Maryam ka zikr izzat se kiya. Sahih riwayat mein aata hai: apne zamane ki auraton mein sabse afzal Maryam bint Imran hain; aur Khadija bint Khuwaylid bhi. Do alag zamane, dono ne wahi aane se pehle uska bojh uthaya, ek khajoor ke ped ke neeche akeli, doosri Makkah mein paighambar ke saath.",
    ),
    scene(
      'm7-perfection',
      'maryam-vow.png',
      'Stone sanctuary doorway warmed by a single oil lamp while a pure black silhouette stands quietly in prayer',
      'Perfection',
      "In another report narrated by al-Bukhārī and Muslim, the Prophet said that many men reached perfection, while among women it was reached by Āsiyah, the wife of Firʿawn, and Maryam, the daughter of ʿImrān. But honour does not mean worship. The Prophet also warned people not to praise him beyond what was true, as Christians had done with ʿĪsā. He said, “I am God’s servant, so call me God’s servant and messenger.”",
      [
        { work: 'Ṣaḥīḥ al-Bukhārī', loc: '3411', degree: 'sahih' },
        { work: 'Ṣaḥīḥ Muslim', loc: '2431', degree: 'sahih' },
        { work: 'Ṣaḥīḥ al-Bukhārī', loc: '3445', degree: 'sahih' },
      ],
      undefined,
      "Ek aur sahih riwayat mein Nabi ne farmaya ki mardon mein kai log kamal tak pahunche, aur auraton mein Asiya, Firawn ki biwi, aur Maryam bint Imran. Magar mohabbat mein bhi hadd hai. Nabi ne apni tareef mein hadd se badhne se mana kiya: main Allah ka banda hoon; mujhe Allah ka banda aur Rasool kaho. Maryam se mohabbat, unhein mabood banana nahi.",
    ),
    scene(
      'm7-silence',
      'maryam-dawn.png',
      'A folded linen veil, a palm frond, and a dying oil flame on a stone prayer threshold at first light',
      'What stayed',
      "The Qur’an and the Prophet do not tell us where Maryam spent her final years, how old she was, or where she was buried. The story leaves those details open. What it does leave us with is enough: her mother’s promise, Maryam’s worship and courage, the pain beneath the palm tree, her silence in the courtyard, and the voice of her child. One day, the Qur’an says, God will address ʿĪsā and remind him of His favour upon him and his mother.",
      [Q('19:16'), Q('5:110'), Q('66:12')],
      {
        ref: 'Qur’an 5:110',
        arabic: 'إِذۡ قَالَ ٱللَّهُ يَٰعِيسَى ٱبۡنَ مَرۡيَمَ ٱذۡكُرۡ نِعۡمَتِي عَلَيۡكَ وَعَلَىٰ وَٰلِدَتِكَ',
        english: '“When God will say: O ʿĪsā, son of Maryam, remember My favour upon you and upon your mother.”',
      },
      "Maryam ki aakhri umr, unki wafat ki jagah, ya qabr ke baare mein Qur’an aur Nabi ne kuch nahi bataya. Jo reh gaya, woh kaafi hai: paidaish se pehle maa ki nazar, tanhaai, sachcha sawaal, khajoor ke ped ke neeche aansu, bohtaan ke saamne khamoshi, aur paalne ki aawaaz. Qayamat ke din bhi unka naam pukara jaayega: \"Isa, Maryam ke bete, meri ne’mat yaad karo jo tum par aur tumhari maa par hui.\"",
    ),
  ],
  leftOut: [
    {
      claim: 'The date of Maryam’s death, her age when she passed away, or whether her tomb lies in Jerusalem or Ephesus.',
      reason: 'Absent from the Qur’an and the Two Ṣaḥīḥs. Later traditions differ sharply and cannot be verified.',
    },
    {
      claim: 'Whether Maryam held formal prophethood (nubuwwah) alongside her Qur’anic title of ṣiddīqah.',
      reason: 'Classical scholars discussed this point (Ibn Kathīr cites both positions), while the Qur’an explicitly names her ṣiddīqah (5:75) and confines messengers elsewhere to men (12:109). We narrate her Qur’anic title without claiming what revelation left open.',
    },
    {
      claim: 'Apocryphal accounts of her later travels, miracles after ʿĪsā’s raising, or bodily assumption into heaven.',
      reason: 'Extra-canonical narratives absent from the Qur’an and the Two Ṣaḥīḥs.',
    },
  ],
}


const hud1: Chapter = {
  id: 'hud-1',
  title: "A Brother to His People",
  kicker: 'Chapter I',
  tint: ['#080B0F', '#17130F'],
  scenes: [
    scene(
      "hud-1-0",
      "hud-ahqaf.png",
      "Long wind-shaped sand ridges at twilight",
      "Al-Aḥqāf",
      "The Qur’an remembers a people called ‘Ād, and a messenger sent from among them: Hūd, their brother. It places his warning at al-Aḥqāf. The name stays in the text; its exact place on a modern map does not. The story begins with a call, not a monument.",
      [Q("46:21"), Q("7:65"), Q("11:50")],
      undefined, "Qur’an ‘Aad naam ki qaum ko yaad karta hai, aur unhi mein bheje gaye ek paighambar ko: Hud, unke apne logon mein se. Unki da‘wat al-Ahqaf mein yaad ki gayi hai. Yeh jagah aaj ke naqshay par kahan thi, Qur’an nahi batata. Kahani kisi imaarat se nahi, ek pukaar se shuru hoti hai.",
    ),
    scene(
      "hud-1-1",
      "hud-pillars.png",
      "Weathered stone markers on a high desert ridge",
      "One God",
      "Hūd’s message was clear: worship Allah alone. He asked his people to be mindful of their Lord and to leave every rival they had set beside Him. There is no long list of secret teachings here. The central invitation is the one the Qur’an repeats: turn back to the One who made you.",
      [Q("7:65"), Q("11:50"), Q("26:124"), Q("26:125"), Q("26:126"), Q("46:21")],
      undefined, "Hud ka paighaam saaf tha: sirf Allah ki ibaadat karo. Apne Rabb ka taqwa ikhtiyar karo, aur jinhein tumne Uske saath shareek bana liya hai unse rujoo hatao. Yahan koi chhupi hui lambi taleem nahi di gayi. Bunyadi da‘wat wahi hai jo Qur’an baar baar deta hai: apne Khaliq ki taraf laut aao.",
    ),
    scene(
      "hud-1-2",
      "hud-ahqaf.png",
      "Long wind-shaped sand ridges at twilight",
      "No wage",
      "He asked no payment for the warning. He did not make belief a bargain, or place a price on listening. His reward, he told them, was with the One who created him. The measure of a message is not what it earns its messenger, but whether it is truthfully delivered.",
      [Q("11:51"), Q("26:127")],
      undefined, "Unhone is da‘wat ke badle koi ujrat nahi maangi. Imaan ko sauda nahi banaya, aur sunne ki koi qeemat nahi rakhi. Unhone kaha, unka ajr unke Khaliq ke paas hai. Paighaam ki sachchai isse nahi toli jaati ki paighambar ko usse kya mila; balki isse ki usne amanat se baat pahunchayi ya nahi.",
    ),
    scene(
      "hud-1-3",
      "hud-cloud.png",
      "A dense cloud approaching a broad, dry valley",
      "Turn back",
      "Then came an invitation with mercy in it: ask your Lord to forgive you, and turn back to Him. Hūd spoke of rain sent in abundance, and strength added to strength. The promise was not a licence for pride. It was a door back to gratitude, before strength became the only thing they trusted.",
      [Q("11:52")],
      undefined, "Phir maafi aur rujoo ki da‘wat aayi: apne Rabb se maghfirat maango, aur usi ki taraf palat aao. Hud ne baarish ki farawani aur quwwat mein izafe ka zikr kiya. Yeh waada takabbur ka bahaana nahi tha. Yeh shukr ki taraf lautne ka darwaza tha, isse pehle ki quwwat hi unka bharosa ban jaaye.",
    ),
    scene(
      "hud-1-4",
      "hud-ahqaf.png",
      "Long wind-shaped sand ridges at twilight",
      "A warning, and an adviser",
      "He called himself a messenger from the Lord of all worlds, and a sincere adviser to his people. He warned them because he feared for them, not because he wished them harm. The Qur’an gives us his purpose plainly: convey the message, advise honestly, and leave the response with Allah.",
      [Q("7:67"), Q("7:68"), Q("26:125"), Q("26:126"), Q("26:127"), Q("46:21")],
      undefined, "Hud ne apne aap ko saare jahaan ke Rabb ka rasool aur apni qaum ka khairkhwah bataya. Woh unhein isliye dara rahe the kyunki unke liye fikrmand the, na ki unka bura chahte the. Qur’an unka maqsad saaf rakhta hai: paighaam pahunchana, sachchi naseehat dena, aur jawaab Allah par chhod dena.",
    ),
  ],
  leftOut: [
    {
      claim: 'That al-Aḥqāf can be fixed at one named place on a modern map.',
      reason: 'The Qur’an names al-Aḥqāf in 46:21 but gives no coordinates and identifies no modern archaeological site, so the narration leaves its location as the text leaves it.',
    },
    {
      claim: 'The names of ‘Ād’s idols, rulers, or members of Hūd’s household.',
      reason: 'The cited passages do not supply those names. Later lists differ, and none is needed to understand the call to worship Allah alone.',
    },
  ],
}


const hud2: Chapter = {
  id: 'hud-2',
  title: "Strength Is Not a God",
  kicker: 'Chapter II',
  tint: ['#080B0F', '#17130F'],
  scenes: [
    scene(
      "hud-2-0",
      "hud-pillars.png",
      "Weathered stone markers on a high desert ridge",
      "After Nūḥ",
      "Hūd reminded ‘Ād that they had come after the people of Nūḥ. The Qur’an says they were given added stature. Their strength was real; so were the gifts around them. But inheritance and power were not proof that they could live beyond every limit.",
      [Q("7:69")],
      undefined, "Hud ne ‘Aad ko yaad dilaya ki woh Nuh ki qaum ke baad aaye the. Qur’an kehta hai ke unhein qad-o-qamat mein wus‘at di gayi thi. Unki quwwat haqeeqat thi; unke aas paas ki ne‘matein bhi. Lekin viraasat aur taaqat is baat ka saboot nahi the ki woh har had se aage jee sakte hain.",
    ),
    scene(
      "hud-2-1",
      "hud-ahqaf.png",
      "Long wind-shaped sand ridges at twilight",
      "Landmarks on the heights",
      "The Qur’an asks about the landmarks they built on every height, as if making a mark on the horizon were enough. Hūd’s question is not an argument against skill or beauty. It asks what happens when building becomes vanity, and a people begin to build only to be seen.",
      [Q("26:128")],
      undefined, "Qur’an un buland jagahon par banaye gaye nishaanon ke baare mein sawaal uthata hai, jaise door se nazar aana hi kaafi ho. Hud hunar ya khoobsurti ke khilaaf baat nahi kar rahe. Sawaal yeh hai: jab tameer dikhave mein badal jaaye, aur log sirf nazar aane ke liye banane lagen, tab kya hota hai?",
    ),
    scene(
      "hud-2-2",
      "hud-pillars.png",
      "Weathered stone markers on a high desert ridge",
      "As if forever",
      "He also asks about the great structures they made, as though they expected to remain forever. Stone can outlast a builder; it cannot make the builder eternal. The warning reaches beyond one old people: what we raise with our hands cannot promise that time will stop for us.",
      [Q("26:129")],
      undefined, "Hud un badi tameeron ka bhi zikr karte hain, jaise banane walon ko lagta ho ki woh hamesha yahin rahenge. Patthar banaane wale se zyada arsa reh sakta hai; use amar nahi kar sakta. Yeh tanbeeh sirf ek purani qaum ke liye nahi: hamare haath jo khada karte hain, woh waqt ko rokne ka waada nahi karta.",
    ),
    scene(
      "hud-2-3",
      "hud-ahqaf.png",
      "Long wind-shaped sand ridges at twilight",
      "Gifts already given",
      "Their provision was not hidden: livestock, children, gardens, springs. Hūd names what the people already know they have. The point is not to shame them for receiving good things. It is to ask whether abundance has made them remember the Giver, or made them forget Him.",
      [Q("26:132"), Q("26:133"), Q("26:134")],
      undefined, "Unki ne‘matein chhupi hui nahi thi: maweshi, aulaad, baagh aur chashme. Hud un cheezon ka naam lete hain jinse qaum khud waaqif thi. Maqsad yeh nahi ki ne‘mat milne par unhein sharminda kiya jaaye. Sawaal bas yeh hai: farawani ne dene wale ki yaad badhai, ya use bhula diya?",
    ),
    scene(
      "hud-2-4",
      "hud-pillars.png",
      "Weathered stone markers on a high desert ridge",
      "The boast",
      "The Qur’an gives their boast in one hard question: who is stronger than us? Hūd reminds them that the One who created them is greater in strength. Might was never theirs to worship. And when force is used without justice, strength stops being a gift and becomes a warning.",
      [Q("26:130"), Q("26:131"), Q("26:132"), Q("26:133"), Q("26:134"), Q("26:135"), Q("41:15")],
      undefined, "Qur’an unka ek sakht da‘wa sunata hai: humse zyada taaqatwar kaun hai? Hud yaad dilate hain ki jis Allah ne unhein paida kiya, woh unse zyada quwwat wala hai. Taqaat ibaadat ke laayak nahi thi. Aur jab quwwat insaaf ke baghair chalti hai, toh ne‘mat khud tanbeeh ban jaati hai.",
    ),
  ],
  leftOut: [
    {
      claim: 'Exact measurements for ‘Ād’s bodies, buildings, or pillars.',
      reason: '7:69 establishes their added stature and 26:128–129 their building, but neither passage gives the dimensions supplied in later reports.',
    },
    {
      claim: 'That every high structure was an idol, or that Iram is one particular excavated ruin.',
      reason: 'The verses challenge building for vanity and name Iram, but they do not establish either identification. The narration does not turn a warning into an archaeological claim.',
    },
  ],
}


const hud3: Chapter = {
  id: 'hud-3',
  title: "The Message Rejected",
  kicker: 'Chapter III',
  tint: ['#080B0F', '#17130F'],
  scenes: [
    scene(
      "hud-3-0",
      "hud-rejection.png",
      "A deserted settlement with low monumental stone forms under a dim sky",
      "They called him foolish",
      "The chiefs who rejected him answered with contempt. They saw Hūd as foolish and called him a liar. He did not return insult for insult. He answered that he was no fool: he was a messenger from the Lord of all worlds, carrying a warning his people did not want to hear.",
      [Q("7:66"), Q("7:67")],
      undefined, "Jin sardaaron ne inkaar kiya, unhone tahqeer se jawaab diya. Unhein Hud bewaqoof lage, aur unhone unhein jhoota kaha. Hud ne gaali ka jawaab gaali se nahi diya. Unhone kaha ki woh bewaqoof nahi; saare jahaan ke Rabb ke rasool hain, aur apni qaum tak woh tanbeeh la rahe hain jise qaum sunna nahi chahti.",
    ),
    scene(
      "hud-3-1",
      "hud-cloud.png",
      "A dense cloud approaching a broad, dry valley",
      "No clear proof, they said",
      "In another retelling, the people say Hūd has brought no clear proof. They will not leave their gods because he has spoken, and they will not believe. The Qur’an preserves their refusal without giving us a private debate to fill in. Their answer is short; its consequence is not.",
      [Q("11:53"), Q("46:22")],
      undefined, "Ek aur Qur’ani riwayat mein log kehte hain: Hud koi wazeh daleel nahi laaye. Sirf unke kehne par woh apne ma‘bood nahi chhodenge, aur un par imaan nahi laayenge. Qur’an unka inkaar mehfooz rakhta hai, lekin koi ghair-maujood munazara humse nahi likhwata. Jawaab chhota tha; uska anjaam nahi.",
    ),
    scene(
      "hud-3-2",
      "hud-ahqaf.png",
      "Long wind-shaped sand ridges at twilight",
      "What the elders worshipped",
      "They ask whether Hūd has come to make them abandon what their forefathers worshipped. The old way feels safe because it is old. But age alone cannot turn a claim into truth. Hūd calls them away from inherited worship and back to the One with no partner.",
      [Q("7:70"), Q("11:53")],
      undefined, "Woh poochte hain: kya Hud isliye aaye hain ki hum apne baap-daada ke ma‘bood chhod dein? Purana tareeqa sirf purana hone ki wajah se mehfooz mehsoos hota hai. Magar umar kisi da‘we ko sach nahi bana deti. Hud unhein viraasat mein mili ibaadat se hata kar be-sharik Allah ki taraf bula rahe the.",
    ),
    scene(
      "hud-3-3",
      "hud-pillars.png",
      "Weathered stone markers on a high desert ridge",
      "Blame the gods",
      "They say their gods must have harmed him. Hūd answers that he is free of what they associate with Allah, and calls them to bear witness. His confidence is not a claim that he controls what comes next. It is a refusal to fear powerless gods.",
      [Q("11:54"), Q("11:55")],
      undefined, "Woh kehte hain ki shayad unke ma‘boodon ne Hud ko nuqsaan pahunchaya hai. Hud kehte hain ki Allah ke saath jinhein woh shareek karte hain, unse unka koi ta‘alluq nahi; aur woh log khud is par gawah rahen. Yeh bharosa aane wale kal ko apne qabze mein samajhna nahi. Yeh be-bas ma‘boodon se na darna hai.",
    ),
    scene(
      "hud-3-4",
      "hud-ahqaf.png",
      "Long wind-shaped sand ridges at twilight",
      "Trust placed in Allah",
      "Hūd tells them to make their plans, all together, and not delay. Then he states where his trust rests: in Allah, his Lord and theirs. If they turn away, he has delivered the message. Their rejection cannot diminish Allah; Hūd has done what he was sent to do.",
      [Q("11:55"), Q("11:56"), Q("11:57")],
      undefined, "Hud kehte hain: tum sab mil kar jo chaaho tadbeer kar lo, mohlat bhi mat do. Phir woh batate hain ki unka bharosa kahan hai: Allah par, jo unka bhi Rabb hai aur unki qaum ka bhi. Agar log munh mod lein, tab bhi paighaam pahunch chuka. Unka inkaar Allah ko kam nahi kar sakta; Hud ne apni amanat ada kar di.",
    ),
  ],
  leftOut: [
    {
      claim: 'A fuller transcript of the debates between Hūd and the chiefs.',
      reason: 'The Qur’an preserves their objections and his answers, but not private exchanges, named speakers, or additional arguments beyond those passages.',
    },
    {
      claim: 'A particular miracle demanded by ‘Ād beyond the punishment they challenged Hūd to bring.',
      reason: '7:70 and 46:22 record the demand for the threatened punishment. The cited passages supply no further miracle narrative to narrate.',
    },
  ],
}


const hud4: Chapter = {
  id: 'hud-4',
  title: "The Cloud Over the Valley",
  kicker: 'Chapter IV',
  tint: ['#080B0F', '#17130F'],
  scenes: [
    scene(
      "hud-4-0",
      "hud-cloud.png",
      "A dense cloud approaching a broad, dry valley",
      "Bring what you warn us of",
      "The people challenge Hūd to bring the punishment he warns about. In another passage, they say warnings make no difference to them. This is not courage; it is certainty without knowledge. Hūd has warned them of a tremendous day, but he does not claim to command its arrival.",
      [Q("7:70"), Q("7:71"), Q("26:135"), Q("26:136"), Q("26:137"), Q("26:138"), Q("46:22")],
      undefined, "Log Hud ko challenge karte hain: jis azaab se dara rahe ho, use le aao. Ek aur jagah woh kehte hain ki naseehat ka un par koi asar nahi. Yeh himmat nahi; bina ilm ke yaqeen hai. Hud ne ek bade din se daraaya, lekin uske aane ka waqt apne haath mein hone ka da‘wa nahi kiya.",
    ),
    scene(
      "hud-4-1",
      "hud-cloud.png",
      "A dense cloud approaching a broad, dry valley",
      "Its time belongs to Allah",
      "Hūd answers with restraint: knowledge of its time belongs to Allah. His own task is to convey what he was sent with. A messenger can warn; he does not own the unseen. The difference matters. Hūd does not pretend to know more than the message gives him.",
      [Q("46:23")],
      undefined, "Hud sambhal kar jawaab dete hain: us waqt ka ilm Allah ke paas hai. Unka apna kaam wahi paighaam pahunchana hai jiske saath bheje gaye. Rasool khabardaar kar sakta hai; ghaib ka maalik nahi hota. Yeh farq aham hai. Hud wahi jaante hain jo unhein paighaam mein diya gaya hai.",
    ),
    scene(
      "hud-4-2",
      "hud-cloud.png",
      "A dense cloud approaching a broad, dry valley",
      "A cloud comes near",
      "Then they see a cloud approaching their valleys. They read it as relief: rain at last. The Qur’an lets that mistaken hope sit in the scene for a moment. What they wanted to see, they saw. But the cloud carried something they had dared the warning to bring.",
      [Q("46:24")],
      undefined, "Phir woh apni waadiyon ki taraf aata hua baadal dekhte hain. Unhein usmein rahat nazar aati hai: aakhir baarish aa rahi hai. Qur’an ek lamhe ke liye is ghalat umeed ko wahin rehne deta hai. Jo woh dekhna chahte the, unhein wahi dikha. Magar baadal ke saath woh cheez aa rahi thi jise laane ka unhone challenge diya tha.",
    ),
    scene(
      "hud-4-3",
      "hud-wind.png",
      "A fierce wall of wind sweeping across an empty desert valley",
      "Not rain",
      "The answer comes: not a rain-bearing cloud, but the wind they hurried to demand, carrying painful punishment. The same sky can hold a promise or a warning. The difference is not always visible from the ground, and certainty cannot be built from what we wish were true.",
      [Q("46:24"), Q("46:25")],
      undefined, "Jawaab aata hai: yeh baarish laane wala baadal nahi; yeh wahi hawa hai jiska azaab tum jaldi maang rahe the. Ek hi aasmaan mein waada bhi ho sakta hai aur tanbeeh bhi. Zameen se dono ka farq har baar nazar nahi aata. Sirf apni tamanna se haqeeqat ka faisla nahi hota.",
    ),
    scene(
      "hud-4-4",
      "hud-cloud.png",
      "A dense cloud approaching a broad, dry valley",
      "What was promised",
      "The warning is no longer a sentence spoken between people. It has arrived. The Qur’an says the wind destroyed what it came upon by the command of its Lord, until only their homes could be seen. It does not invite us to invent the cries, the routes, or the last words of those caught in it.",
      [Q("46:24"), Q("46:25"), Q("46:26"), Q("11:57")],
      undefined, "Ab tanbeeh sirf logon ke darmiyan kahi gayi baat nahi rahi. Woh aa chuki thi. Qur’an kehta hai ki hawa ne apne Rabb ke hukm se jis cheez ko chhua use tabah kar diya, yahan tak ki unke gharon ke siwa kuch nazar na aaya. Humein cheekhein, bhaagne ke raaste, ya aakhri alfaaz gadhne ko nahi kaha gaya.",
    ),
  ],
  leftOut: [
    {
      claim: 'The exact date or season of the wind, and signs by which its arrival could have been calculated.',
      reason: '46:23 assigns knowledge of the time to Allah. The passage describes the cloud and the wind, but gives no calendar date.',
    },
    {
      claim: 'What named individuals did, said, or felt as the storm arrived.',
      reason: '46:24–25 describes the cloud, the wind, and the destruction. Private final words, escape routes, and invented reactions are not in the text.',
    },
  ],
}


const hud5: Chapter = {
  id: 'hud-5',
  title: "The Wind, and Those Who Were Saved",
  kicker: 'Chapter V',
  tint: ['#080B0F', '#17130F'],
  scenes: [
    scene(
      "hud-5-0",
      "hud-wind.png",
      "A fierce wall of wind sweeping across an empty desert valley",
      "A furious wind",
      "The Qur’an describes a furious, devastating wind. It gives no human voice to the storm and no glory to the destruction. The account is a warning: ‘Ād rejected the truth after their messenger had called them back, and the punishment they dismissed became real.",
      [Q("41:16"), Q("51:41"), Q("51:42"), Q("54:18"), Q("54:19"), Q("54:20"), Q("69:6")],
      undefined, "Qur’an ek sakht, tabaah-kun hawa ka zikr karta hai. Toofaan ko insaani awaaz nahi deta, aur barbaadi ko tamasha nahi banata. Yeh waaqia ek tanbeeh hai: ‘Aad ne apne rasool ki rujoo ki da‘wat ko thukraya, aur jis azaab ko woh jhutla rahe the, woh haqeeqat ban kar aaya.",
    ),
    scene(
      "hud-5-1",
      "hud-after.png",
      "A quiet, deserted settlement after the storm",
      "Seven nights, eight days",
      "One passage names the span: seven nights and eight days, without a break. It describes people fallen like hollow palm trunks, then asks whether any remained. These are the Qur’an’s words. We keep their weight, without adding scenes the verses do not tell.",
      [Q("69:6"), Q("69:7"), Q("69:8")],
      undefined, "Ek Qur’ani passage is muddat ka naam leta hai: saat raatein aur aath din, lagataar. Woh logon ko gire hue khokhle khajoor ke tanon jaisa batata hai, phir poochta hai: kya unmein se koi baaqi dikhta hai? Yeh Qur’an ke alfaaz ka mafhoom hai. Hum inka wazan rakhte hain, un manzaron ko jode baghair jo aayat nahi batati.",
    ),
    scene(
      "hud-5-2",
      "hud-after.png",
      "A quiet, deserted settlement after the storm",
      "Strength could not save them",
      "They had asked who could be stronger than them. The answer is not a rival army. The Qur’an turns the question back toward the Creator who gave them strength. Hearing, sight, and understanding were gifts; none could help while they kept denying the signs.",
      [Q("41:15"), Q("41:16"), Q("46:25"), Q("46:26")],
      undefined, "Unhone poocha tha: humse zyada taaqatwar kaun hai? Jawaab mein koi dushman fauj nahi aayi. Qur’an sawaal ko us Khaliq ki taraf lautaata hai jisne unhein quwwat di thi. Sunna, dekhna aur samajhna ne‘matein thi; jab woh nishaaniyon ka inkaar karte rahe, toh koi ne‘mat unke kaam nahi aayi.",
    ),
    scene(
      "hud-5-3",
      "hud-ahqaf.png",
      "Long wind-shaped sand ridges at twilight",
      "Hūd and the believers",
      "The account does not end with ‘Ād. It says Allah saved Hūd and those who believed with him by mercy. It gives no count and no travel details. It gives us what matters: faith was not forgotten, and the people who trusted the message were delivered from the harsh punishment.",
      [Q("7:72"), Q("11:58")],
      undefined, "Riwayat ‘Aad par khatam nahi hoti. Qur’an kehta hai ki Allah ne Hud aur unke saath imaan laane walon ko apni rehmat se bacha liya. Kitne log the ya kahan gaye, iska tafseeli zikr nahi. Jo baat di gayi hai wahi kaafi hai: imaan bhulaya nahi gaya, aur azaab se nijaat mili.",
    ),
    scene(
      "hud-5-4",
      "hud-after.png",
      "A quiet, deserted settlement after the storm",
      "What remains",
      "The Qur’an remembers ‘Ād through their rejection, their arrogance, and the warning that followed. It also names Hūd, the messenger who called them with patience and trust. The story leaves a question with every age: when strength, comfort, and old habits speak loudly, will we still hear the truth?",
      [Q("11:59"), Q("11:60"), Q("26:139"), Q("26:140"), Q("89:6"), Q("89:7"), Q("89:8")],
      undefined, "Qur’an ‘Aad ko unke inkaar, takabbur aur uske baad aayi tanbeeh ke saath yaad karta hai. Aur Hud ko bhi, us rasool ko jisne sabr aur tawakkul ke saath apni qaum ko pukara. Yeh kahani har daur se ek sawaal karti hai: jab taaqat, aaraam aur purani aadatein zor se bolen, kya hum phir bhi sach sunenge?",
    ),
  ],
  leftOut: [
    {
      claim: 'How many believers were saved with Hūd, where they went, or how they were sheltered.',
      reason: '7:72 and 11:58 state that Hūd and those with him were saved by mercy, without a headcount, travel itinerary, or shelter narrative.',
    },
    {
      claim: 'Where Hūd or the believers who were saved with him were buried.',
      reason: 'The cited passages do not say. Later tomb traditions are not narrated as established history.',
    },
  ],
}


const hud: Story = {
  id: 'hud',
  title: 'Strength Is Not a God',
  prophet: 'Hūd',
  arabic: 'هود',
  categories: ['warning', 'endurance'],
  blurb: 'A people strong in the land, and a messenger who called them back to Allah.',
  cover: 'cover-hud.png',
  accent: '#8A8578',
  // Unlocked on this branch for testing. Season 2 remains a separate release
  // decision; do not merge this status change as a public release by accident.
  status: 'ready',
  chapters: [hud1, hud2, hud3, hud4, hud5],
}

export const stories: Story[] = [
  {
    id: 'yusuf',
    title: 'The Best of Stories',
    prophet: 'Yūsuf',
    arabic: 'يوسف',
    categories: ['betrayal', 'exile', 'endurance', 'mercy'],
    blurb: 'A boy, a dream, a well, and the long years of what it cost.',
    cover: 'cover-yusuf.png',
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
    cover: 'cover-adam.png',
    accent: '#A8823F',
    status: 'soon',
    chapters: [adam1, adam2, adam3, adam4, adam5, adam6, adam7],
  },
  {
    id: 'nuh',
    title: 'The Long Rain',
    prophet: 'Nūḥ',
    arabic: 'نوح',
    categories: ['endurance', 'warning', 'mercy'],
    blurb: 'Nine hundred and fifty years of calling, and a ship built on dry ground.',
    cover: 'cover-nuh.png',
    accent: '#5E6B72',
    status: 'soon',
    chapters: [nuh1, nuh2, nuh3, nuh4, nuh5, nuh6],
  },
  hud,
  {
    id: 'musa',
    title: 'The Burning Bush',
    prophet: 'Mūsā',
    arabic: 'موسى',
    categories: ['exile', 'endurance'],
    blurb: 'A basket on the water, a people in chains.',
    cover: 'cover-musa.png',
    accent: '#6E7B70',
    status: 'soon',
    chapters: [],
  },
  {
    id: 'maryam',
    title: 'The Palm Tree',
    prophet: 'Maryam',
    arabic: 'مريم',
    categories: ['endurance', 'mercy'],
    blurb: 'Pledged before her birth, spoken to in solitude, and vindicated from a cradle.',
    cover: 'cover-maryam.png',
    accent: '#9A8B7A',
    status: 'ready',
    chapters: [maryam1, maryam2, maryam3, maryam4, maryam5, maryam6, maryam7],
  },
]

export const longerVersions: LongerVersion[] = [
  {
    id: 'yusuf-in-depth',
    title: 'Yūsuf in Depth',
    subtitle: 'The Best of Stories',
    blurb: 'The whole surah, given room: the dream, the well, the prison, the reunion, and the lessons between.',
    cover: 'cover-yusuf.png',
    status: 'ready',
    chapters: [
      {
        id: 'yusuf-in-depth-1',
        title: 'The Best of Stories',
        reference: 'Qur’an 12:1–7',
        status: 'ready',
        audio: {
          en: 'audio/longer/en/yusuf-in-depth-1.mp3',
          hi: 'audio/longer/hi/yusuf-in-depth-1.mp3',
        },
        duration: { en: 326.504, hi: 363.24 },
        art: {
          image: 'yusuf-in-depth-01.png',
          alt: 'Eleven stars, a small sun and a crescent moon in gold above black dunes',
        },
      },
      {
        id: 'yusuf-in-depth-2',
        title: "The Brothers' Plot",
        reference: 'Qur’an 12:8–10',
        status: 'ready',
        audio: {
          en: 'audio/longer/en/yusuf-in-depth-2.mp3',
          hi: 'audio/longer/hi/yusuf-in-depth-2.mp3',
        },
        duration: { en: 264.229, hi: 270.504 },
        art: {
          image: 'yusuf-in-depth-02.png',
          alt: 'A dagger wrapped in dark cloth on desert stone, its edge red',
        },
      },
      {
        id: 'yusuf-in-depth-3',
        title: 'The Well',
        reference: 'Qur’an 12:11–15',
        status: 'ready',
        audio: {
          en: 'audio/longer/en/yusuf-in-depth-3.mp3',
          hi: 'audio/longer/hi/yusuf-in-depth-3.mp3',
        },
        duration: { en: 236.539, hi: 266.472 },
        art: {
          image: 'yusuf-in-depth-03.png',
          alt: 'A rope and bucket above a well, its water glowing green far below',
        },
      },
      {
        id: 'yusuf-in-depth-4',
        title: 'The Shirt and the Caravan',
        reference: 'Qur’an 12:16–20',
        status: 'ready',
        audio: {
          en: 'audio/longer/en/yusuf-in-depth-4.mp3',
          hi: 'audio/longer/hi/yusuf-in-depth-4.mp3',
        },
        duration: { en: 303.36, hi: 347.448 },
        art: {
          image: 'yusuf-in-depth-04.png',
          alt: 'A torn linen shirt stranded on sand, wide wolf tracks around it, a caravan on the horizon',
        },
      },
      {
        id: 'yusuf-in-depth-5',
        title: 'The House of al-‘Azīz',
        reference: 'Qur’an 12:21–22',
        status: 'ready',
        audio: {
          en: 'audio/longer/en/yusuf-in-depth-5.mp3',
          hi: 'audio/longer/hi/yusuf-in-depth-5.mp3',
        },
        duration: { en: 177.998, hi: 202.224 },
        art: {
          image: 'yusuf-in-depth-05.png',
          alt: 'A lamp-lit Egyptian room with a cedar door, a chest, and a gold signet ring',
        },
      },
      {
        id: 'yusuf-in-depth-6',
        title: 'The Closed Doors',
        reference: 'Qur’an 12:23–29',
        status: 'ready',
        audio: {
          en: 'audio/longer/en/yusuf-in-depth-6.mp3',
          hi: 'audio/longer/hi/yusuf-in-depth-6.mp3',
        },
        duration: { en: 209.946, hi: 245.664 },
        art: {
          image: 'yusuf-in-depth-06.png',
          alt: 'A corridor of closed doors, a strip of torn linen, and cold moonlight',
        },
      },
      {
        id: 'yusuf-in-depth-7',
        title: 'The Women of the City',
        reference: 'Qur’an 12:30–34',
        status: 'ready',
        audio: {
          en: 'audio/longer/en/yusuf-in-depth-7.mp3',
          hi: 'audio/longer/hi/yusuf-in-depth-7.mp3',
        },
        duration: { en: 206.184, hi: 227.784 },
        art: {
          image: 'yusuf-in-depth-07.png',
          alt: 'A dark banquet table with silver knives and one split scarlet pomegranate',
        },
      },
      {
        id: 'yusuf-in-depth-8',
        title: 'The Prison and the Two Dreams',
        reference: 'Qur’an 12:35–42',
        status: 'ready',
        audio: {
          en: 'audio/longer/en/yusuf-in-depth-8.mp3',
          hi: 'audio/longer/hi/yusuf-in-depth-8.mp3',
        },
        duration: { en: 236.069, hi: 264.768 },
        art: {
          image: 'yusuf-in-depth-08.png',
          alt: 'A prison cell with bread and a cup, and a blue bird at the window',
        },
      },
      {
        id: 'yusuf-in-depth-9',
        title: 'The King’s Dream',
        reference: 'Qur’an 12:43–49',
        status: 'ready',
        audio: {
          en: 'audio/longer/en/yusuf-in-depth-9.mp3',
          hi: 'audio/longer/hi/yusuf-in-depth-9.mp3',
        },
        duration: { en: 197.616, hi: 217.824 },
        art: {
          image: 'yusuf-in-depth-09.png',
          alt: 'Seven ears of gold wheat on a sill, lean cattle standing in the dream river beyond',
        },
      },
      {
        id: 'yusuf-in-depth-10',
        title: 'The Truth Before Freedom',
        reference: 'Qur’an 12:50–53',
        status: 'ready',
        audio: {
          en: 'audio/longer/en/yusuf-in-depth-10.mp3',
          hi: 'audio/longer/hi/yusuf-in-depth-10.mp3',
        },
        duration: { en: 185.652, hi: 218.232 },
        art: {
          image: 'yusuf-in-depth-10.png',
          alt: 'A prison door standing open, its key in the lock, and gold dawn light on the straw',
        },
      },
      {
        id: 'yusuf-in-depth-11',
        title: 'The Storehouses of the Land',
        reference: 'Qur’an 12:54–57',
        status: 'ready',
        audio: {
          en: 'audio/longer/en/yusuf-in-depth-11.mp3',
          hi: 'audio/longer/hi/yusuf-in-depth-11.mp3',
        },
        duration: { en: 181.838, hi: 208.584 },
        art: {
          image: 'yusuf-in-depth-11.png',
          alt: 'A stone storehouse of grain silos, one sack spilled and glowing amber',
        },
      },
      {
        id: 'yusuf-in-depth-12',
        title: 'The Brothers Return',
        reference: 'Qur’an 12:58–68',
        status: 'ready',
        audio: {
          en: 'audio/longer/en/yusuf-in-depth-12.mp3',
          hi: 'audio/longer/hi/yusuf-in-depth-12.mp3',
        },
        duration: { en: 209.267, hi: 238.008 },
        art: {
          image: 'yusuf-in-depth-12.png',
          alt: 'A granary scale and a saddlebag counter, the returned coins glowing silver',
        },
      },
      {
        id: 'yusuf-in-depth-13',
        title: 'The Cup and the Search',
        reference: 'Qur’an 12:69–79',
        status: 'ready',
        audio: {
          en: 'audio/longer/en/yusuf-in-depth-13.mp3',
          hi: 'audio/longer/hi/yusuf-in-depth-13.mp3',
        },
        duration: { en: 220.682, hi: 234.24 },
        art: {
          image: 'yusuf-in-depth-13.png',
          alt: 'An opened saddlebag by a kneeling camel, a brass cup lying tipped in the dust',
        },
      },
      {
        id: 'yusuf-in-depth-14',
        title: 'The Father’s Grief',
        reference: 'Qur’an 12:80–87',
        status: 'ready',
        audio: {
          en: 'audio/longer/en/yusuf-in-depth-14.mp3',
          hi: 'audio/longer/hi/yusuf-in-depth-14.mp3',
        },
        duration: { en: 198.191, hi: 222.888 },
        art: {
          image: 'yusuf-in-depth-14.png',
          alt: 'An empty chair and a walking staff, and one pearl white tear on the sill',
        },
      },
      {
        id: 'yusuf-in-depth-15',
        title: 'I Am Yūsuf',
        reference: 'Qur’an 12:88–93',
        status: 'ready',
        audio: {
          en: 'audio/longer/en/yusuf-in-depth-15.mp3',
          hi: 'audio/longer/hi/yusuf-in-depth-15.mp3',
        },
        duration: { en: 193.855, hi: 196.176 },
        art: {
          image: 'yusuf-in-depth-15.png',
          alt: 'A folded linen shirt with a gold embroidered hem, waiting on a granary counter',
        },
      },
      {
        id: 'yusuf-in-depth-16',
        title: 'The Dream Fulfilled',
        reference: 'Qur’an 12:94–101',
        status: 'ready',
        audio: {
          en: 'audio/longer/en/yusuf-in-depth-16.mp3',
          hi: 'audio/longer/hi/yusuf-in-depth-16.mp3',
        },
        duration: { en: 217.731, hi: 254.712 },
        art: {
          image: 'yusuf-in-depth-16.png',
          alt: 'A palace colonnade at night under the same gold stars as the first dream',
        },
      },
      {
        id: 'yusuf-in-depth-17',
        title: 'Lessons for Those Who Ask',
        reference: 'Qur’an 12:102–111',
        status: 'ready',
        audio: {
          en: 'audio/longer/en/yusuf-in-depth-17.mp3',
          hi: 'audio/longer/hi/yusuf-in-depth-17.mp3',
        },
        duration: { en: 276.637, hi: 297.792 },
        art: {
          image: 'yusuf-in-depth-17.png',
          alt: 'An old well head beside an open blank book, a single gold thread between them',
        },
      },
    ],
  },
]

export const readyStories = stories.filter((s) => s.status === 'ready' && s.chapters.length > 0)

export type ChapterRef = Chapter & { storyId: string; storyTitle: string; index: number }

/** Night numerals, in one place. Long-form chapters can run to XVII. */
export const roman = [
  'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X',
  'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII',
] as const

export const allChapters: ChapterRef[] = stories.flatMap((s) =>
  s.status === 'ready'
    ? s.chapters.map((c, i) => ({ ...c, storyId: s.id, storyTitle: s.prophet, index: i }))
    : [],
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
