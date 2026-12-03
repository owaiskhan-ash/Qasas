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
      },
      'Kana’an mein ek ladke ne khwaab dekha. Jab woh jaaga, toh woh khwaab ab bhi uske andar jal raha tha, aur woh use apne paas chhupa kar nahi rakh saka. Woh apne abbu ke paas gaya aur bilkul saaf bata diya jo usne dekha tha: gyarah sitare, aur suraj, aur chaand, sab ke sab uske saamne jhuke hue the.',
    ),
    scene(
      'dunes',
      'dunes.png',
      'Dark dunes receding into haze',
      'What the dream cost',
      'Yaqub understood what his son did not. His first word was not joy. It was a warning. Say nothing of this to your brothers, or they will plot against you; Shayṭān is to man a clear enemy. A father knew his own house well enough to be afraid of it.',
      [Q('12:5'), { work: 'Tafsīr Ibn Kathīr', loc: 'on 12:5', degree: 'tafsir' }],
      undefined,
      'Ya’qub woh baat samajh gaye jo unka beta abhi nahi samajhta tha. Unka pehla lafz khushi ka nahi tha. Woh ek warning thi. Apne bhaiyon ko is khwaab ke baare mein kuch mat batana, warna woh tumhare khilaaf koi chaal chalenge; shaitaan insaan ka khula dushman hai. Ek baap apne hi ghar ko itna jaanta tha ki use apne ghar se darr lag gaya.',
    ),
    scene(
      'ruins',
      'ruins.png',
      'Collapsed mudbrick walls half buried in sand at dusk',
      'The house',
      'For the dream did not stay in that room. It became a splinter in the brothers’ hearts. They counted themselves many and him one; they counted that they were stronger, and therefore that they were owed. Envy rarely announces itself. It arrives disguised as a grievance.',
      [Q('12:8'), Q('12:9')],
      undefined,
      'Kyunki woh khwaab sirf us kamre ke andar nahi ruka. Woh bhaiyon ke dil mein ek kaante ki tarah chubh gaya. Unhone khud ko gina ki woh zyada hain aur woh akela hai; unhone hisaab lagaya ki woh zyada taaqatwar hain, isliye jo kuch hai unka haq banta hai. Hasad kabhi apna naam lekar saamne nahi aata. Woh hamesha kisi shikayat ka parda odh kar aata hai.',
    ),
    scene(
      'shirt',
      'shirt.png',
      'A torn linen garment on dark wet stone',
      'The pact',
      'And so it was settled among them: do not kill him, cast him into the depths of the well, some caravan will take him away. They said it to each other as though it were mercy. Then they came back to their father weeping with a shirt in their hands.',
      [Q('12:10'), Q('12:16')],
      undefined,
      'Aur is tarah unke beech yeh tay ho gaya: use jaan se mat maaro, bas ek gehre kuen ke andar daal do, koi qafila guzrega toh use utha kar le jayega. Unhone aapas mein yeh baat is tarah ki jaise koi reham kar rahe hon. Aur phir shaam ko woh rote hue apne abbu ke paas laute, haath mein ek qameez liye.',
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
      },
      'Unhone us qameez par jhootha khoon lagaya tha. Unke abbu ne us qameez ko dekha aur unki baat par yaqeen nahi kiya. Qameez khud unki banayi kahani se mel nahi khaati thi. Lekin jo ho chuka tha uske aage woh kuch kar bhi nahi sakte the. Unhone sirf itna kaha: sabr-e-jameel, ek khoobsurat sabr. Aur wahan andhere mein, ek kuen ke andar, ek ladka upar aasmaan ke ek chhote se daayre ko dekh raha tha.',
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
      undefined,
      'Woh use aakhri kheton se bhi door le gaye, wahan jahan zameen bilkul khul jaati hai. Aur unhone use kuen ki gehrai mein daal diya. Qur’an is manzar ko koi aawaz nahi deta, na koi faryaad, na is baat ka koi zikr ki usne kya kaha. Bas woh kuan tha, aur uske andar woh ladka.',
    ),
    scene(
      'well',
      'well.png',
      'Looking straight down into a black well mouth',
      'A circle of sky',
      'He sat below in the cool and the dark. What he had was a circle of sky and the few stars still burning in it, and the memory of a dream that now looked like a cruelty rather than a promise.',
      [Q('12:10'), { work: 'Tafsīr Ibn Kathīr', loc: 'on 12:10', degree: 'tafsir' }],
      undefined,
      'Woh neeche thandak aur andhere mein baitha raha. Uske paas bas upar aasmaan ka ek chhota sa daayra tha, aur usmein chamakte kuch sitare jo ab bhi baki the, aur us khwaab ki yaad jo ab kisi waade se zyada ek saza jaisi lag rahi thi.',
    ),
    scene(
      'shirt',
      'shirt.png',
      'A tattered, bloodstained shirt',
      'The lie',
      'Above, the brothers were already rehearsing it. They came to their father in the evening weeping, and they gave him the shirt. A wolf took him, they said. He looked at the tear and at the blood and knew the two did not agree. But grief is not always permitted to speak, so he kept it inside his chest.',
      [Q('12:16'), Q('12:17'), Q('12:18')],
      undefined,
      'Upar, uske bhai pehle se hi apni kahani taiyaar kar rahe the. Woh shaam hote hi rote hue apne abbu ke paas aaye aur woh qameez unhein de di. Unhone kaha, ek bhediya use kha gaya. Abbu ne phati hui qameez aur us par lage khoon ko dekha, aur turant jaan liya ki yeh dono baatein aapas mein mel nahi khaati. Magar har gham ko bolne ki ijaazat nahi hoti, isliye unhone yeh baat apne seene mein hi dafan rakhi.',
    ),
    scene(
      'dunes',
      'dunes.png',
      'Dunes disappearing into dust haze',
      'A caravan',
      'Then a caravan passed, and their water-drawer let down his bucket, and the boy was drawn up out of the earth into the light. They did not see him as a deliverance. They saw merchandise. He was sold for a handful of dirhams, and taken away into a country he had never seen.',
      [Q('12:19'), Q('12:20')],
      undefined,
      'Phir wahan se ek qafila guzra, aur unke paani bharne wale ne apni balti neeche daali, aur woh ladka zameen ki gehrai se baahar roshni mein nikal aaya. Un logon ne use koi najaat ya rehmat samajh kar nahi dekha. Unhein toh usmein sirf bikne wala maal nazar aaya. Woh sirf kuch chand dirham mein bech diya gaya, aur ek aise mulk mein le jaaya gaya jise usne pehle kabhi dekha hi nahi tha.',
    ),
    scene(
      'ruins',
      'ruins.png',
      'Ruin in the desert at dusk',
      'The one left behind',
      'What the story keeps in view is not the boy who rose. It is the old man who stayed, and aged, and lost his sight in the years that followed, and who told his sons that he knew from God what they did not know.',
      [Q('12:86'), Q('12:96')],
      undefined,
      'Yeh kahani sirf us ladke par nazar nahi rakhti jo upar bulandi par pahuncha. Yeh us boodhe baap ko bhi saamne rakhti hai jo peeche reh gaye, jo guzarte saalon ke saath aur boodhe hote gaye, jinhone is intezar mein apni aankhon ki roshni tak kho di, aur jinhone apne beton se kaha ki main Allah ki taraf se woh jaanta hoon jo tum nahi jaante.',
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
      undefined,
      'Woh ek aise ghar mein bade hue jo unka apna nahi tha, ek aise mulk mein jo unka nahi tha. Aur phir un par ek aisi galti ka ilzaam lagaya gaya jo unhone kabhi ki hi nahi thi. Unhone sach kaha, magar sirf sach kehna bhi kaafi nahi hua. Darwaza phir bhi unke peeche band ho gaya.',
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
      },
      'Unhein wahan se bach nikalne ka ek raasta dikhaya gaya jiski qimat unki izzat aur saaf-dil hona thi, aur unhone saaf inkaar kar diya. Unhone khul kar kaha ki unhein qaidkhana zyada pasand hai us kaam se jis ki taraf unhein bulaya ja raha hai. Isliye unhein qaid kar diya gaya. Aur us andhere mein bhi unhone Allah se kabhi koi shikayat nahi ki.',
    ),
    scene(
      'hall',
      'hall.png',
      'A vast dark hall, one shaft of light, a silver cup',
      'Two dreams',
      'Years, in a room. Then two prisoners came to him with dreams, and he read them truly. And he did not ask to be let out. He asked instead that his case be remembered. The one who should have remembered forgot, and the years went on.',
      [Q('12:36'), Q('12:41'), Q('12:42')],
      undefined,
      'Saal guzarte gaye, ek hi band kamre mein. Phir do qaidi apne khwaab lekar unke paas aaye, aur Yusuf ne dono ke khwaabon ka bilkul sach matlab bataya. Aur unhone apne liye rihai nahi maangi. Bas itna kaha ki baahar jaakar unke maamle ko yaad rakha jaaye. Magar jise yaad rakhna tha woh bhool gaya, aur saal yunhi aage guzarte chale gaye.',
    ),
    scene(
      'hall',
      'hall.png',
      'The hall, lit from above',
      'The king’s dream',
      'At last a king dreamed seven thin cows devouring seven fat, and seven dry ears of corn, and no one in that kingdom could read it. The forgotten man was remembered. Seven years of plenty, then seven of want: store the grain. He gave the reading and asked for nothing.',
      [Q('12:43'), Q('12:46'), Q('12:47'), Q('12:49')],
      undefined,
      'Aakhir ek din badshah ne khwaab dekha ki saat dubli gaayein saat moti gaayon ko kha rahi hain, aur saat sookhi baaliyan hain — aur us poori saltanat mein koi bhi use samajh nahi saka. Tab us bhoole hue insaan ko yaad kiya gaya. Saat saal khush-hali ke, phir saat saal qahat ke: anaaj sambhal kar jama karo. Unhone khwaab ka matlab bataya, aur badle mein kuch bhi nahi maanga.',
    ),
    scene(
      'dawn',
      'dawn.png',
      'A heavy grey sky breaking to a thin band of ember light',
      'Out of the prison',
      'And then he walked out of the prison into a palace in a single morning. But before he would take the keys, he asked a question: what became of the women whose case was the reason for all this? He would not accept a position on top of a reputation that had not been cleared.',
      [Q('12:51'), Q('12:54'), Q('12:55')],
      undefined,
      'Aur phir woh ek hi subah qaidkhane se nikal kar seedhe mahal mein aa gaye. Magar khazaane ki chaabiyan lene se pehle unhone ek sawaal poocha: un auraton ka kya maamla tha jiski wajah se yeh sab kuch hua? Woh aisi kisi izzat ya ohde par baithne ko taiyaar nahi the jahan unke naam par laga daagh pehle poori tarah saaf na hua ho.',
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
      undefined,
      'Jab khush-hali ke saalon ka anaaj jama ho chuka, toh unhone un logon se kaha jo galla lene aate the: apna ek aur bhai bhi mere paas lekar aana, taaki main use dekh sakoon. Unhone bas ek hi cheez maangi. Guzre saalon mein yeh pehli baar tha jab unhone kisi se kuch maanga tha.',
    ),
    scene(
      'hall',
      'hall.png',
      'The dark hall, a single cold shaft of light',
      'What he did not say',
      'He did not say: I am your brother, the one you left at the bottom of a well. He fed them and gave them their measure, and then he placed the cup in the bag of the youngest. There was a purpose in it: a way to keep the boy close without naming the wound.',
      [Q('12:70'), Q('12:76')],
      undefined,
      'Unhone yeh nahi kaha: main tumhara wahi bhai hoon jise tum ek kuen ki gehrai mein chhod aaye the. Unhone unhein khana khilaya, unka poora anaaj naap kar diya, aur phir sabse chhote bhai ke saamaan mein woh chandi ka pyaala rakhwa diya. Iske peeche ek maqsad tha: us ladke ko apne paas rok lene ka ek tareeqa, bina us purane zakhm ka naam liye.',
    ),
    scene(
      'prison',
      'prison.png',
      'Cold light in a stone cell',
      'You are thieves',
      'The call went out before the caravan had gone far. They were brought back, and they protested, and then the cup was found, and their faces fell. One of them had lost a brother already and now had lost his place. None of them had been told the truth of what was happening to them.',
      [Q('12:70'), Q('12:77')],
      undefined,
      'Qafila abhi zyada door nahi gaya tha ki peeche se pukaar aa gayi. Sab ko waapas bulaya gaya, unhone saaf inkaar kiya, aur phir woh pyaala nikal aaya, aur sab ke chehre utar gaye. Unmein se ek bhai ko toh woh pehle hi kho chuke the, aur ab usne apna yeh bharosa bhi kho diya tha. Unmein se kisi ko bhi abhi yeh sach nahi bataya gaya tha ki unke saath kya ho raha hai.',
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
      },
      'Aur phir Yusuf bole, aur us ek pal mein woh sab kuch jo unhone sehra ke us din ke baare mein maan rakha tha, poori tarah palat gaya. Unhone bina kisi ghamand ke kaha: kya tumhein yaad hai tumne Yusuf aur uske bhai ke saath kya kiya tha, jab tum naadaan the? Unhone unhein gaur se dekha. Aur woh bol pade: kya tum waqayi Yusuf ho?',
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
      },
      'Yusuf ne unhein bataya ki us andhere waqt mein kis cheez ne unhein thaam rakha tha: jo Allah se darta hai aur sabr karta hai, Allah nek kaam karne walon ka badla kabhi zaya nahi karta. Bhaiyon ne kaha: Allah ne tumhein hum par fazeelat di hai. Aur unke paas poora haq tha ki woh har hisaab ginate, magar unhone sirf itna kaha: aaj tum par koi ilzaam nahi hai.',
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
      undefined,
      'Jab woh qafila Misr se rawana hua, toh Kana’an mein unke abbu ne kaha: mujhe waqayi Yusuf ki khushboo aa rahi hai, bas agar tum log mujhe sathiyaaya hua na samjho. Ghar walon ne kaha ki woh ab bhi apni purani baaton aur khayal mein khoye hue hain. Unhone jawaab diya: main Allah ki taraf se woh jaanta hoon jo tum nahi jaante.',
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
      },
      'Phir khushkhabri laane wala pahuncha, aur usne woh qameez unke chehre par daal di, aur usi waqt unki aankhon ki roshni laut aayi. Unhone itne lambe saal intezar mein guzaare the jab koi khabar nahi aayi. Woh boodhe ho chuke the, beenai kho chuke the, logon ne unhein sathiyaaya hua kaha tha. Aur is poore waqt mein unhone bas yahi kaha tha: sabr-e-jameel.',
    ),
    scene(
      'cover',
      'cover.png',
      'A monumental dark desert under a heavy sky',
      'The interpretation',
      'And they all came, and bowed, and the dream from the desert made sense at last. The sun and the moon and the eleven, after all the years of waiting. He said: my Lord has made it true. Not: I have arrived.',
      [Q('12:99'), Q('12:100')],
      undefined,
      'Aur phir woh sab aaye, aur jhuk gaye, aur sehra mein dekha gaya woh khwaab aakhirkaar poora maani paa gaya. Suraj, chaand, aur woh gyarah sitare, intezar ke in saare saalon ke baad. Yusuf ne kaha: mere Rabb ne mera woh khwaab sach kar dikhaya. Yeh nahi kaha ki main khud yahan tak pahuncha hoon.',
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
      },
      'Itni bulandi par pahunch kar bhi unhone apni tareef mein kuch nahi kaha. Unhone bas yeh dua ki ki unki rooh usi farmabardari ke raaste par nikle jis par woh chalte rahe, aur unhein nek logon ke saath mila diya jaaye. Aur kahani yahin khatam hoti hai, ek aise insaan par jo ek kuen se nikal kar mahal tak pahuncha, aur jo yeh maang raha tha ki uska anjaam uske sabr se zyada bada na ho.',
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
      },
      'Is kahani ke sirf shuru aur aakhir ko yaad rakhna aur beech ke safar ko bhool jaana bahut aasaan hai. Haan, unhone shuruat ek kuen se ki aur ek saltanat ke upar khatam kiya. Magar iske beech mein ek poori zindagi guzri thi, aur asal sabr usi beech ke waqt mein kharch hua tha.',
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
      },
      'Aur Allah ne is kahani ke baare mein woh baat kahi jo pehle kisi bayaan mein nahi kahi gayi thi: aksar log, chahe tum kitni bhi koshish kar lo, yaqeen nahi layenge. Isliye is paigham ko sunana kabhi koi sauda nahi tha. Yeh bas poori samajh aur baseerat ke saath ek raaste par chalna tha, aur phir sab kuch Allah ke bharose chhod dena.',
    ),
    scene(
      'n6-signs',
      'n6-signs.png',
      'Cracked earth and old foundations half buried in sand',
      'Passing the signs',
      'Walk the earth, and look at the end of those who came before you. That is what the close of the surah asks of a reader: not to admire the story, but to read the ground. There are signs in the heavens and the earth, and people pass them by with their faces turned away.',
      [Q('12:105'), Q('12:106'), Q('12:109')],
      undefined,
      'Zameen par chalo phiro, aur dekho ki jo log tumse pehle guzre unka anjaam kya hua. Surah ka aakhri hissa padhne wale se bas yahi maangta hai: kahani ki sirf taareef mat karo, balki zameen ki haqeeqat ko padho. Aasmaanon aur zameen mein kitni hi nishaniyan bikhri hain, aur log unse munh pher kar guzar jaate hain.',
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
      },
      'Aur phir woh aayat aati hai jo har lambe intezar ko sachcha rakhti hai. Jab paighambar lagbhag na-ummeed hone lage, aur unhein lagne laga ki unki baat ko jhutla diya gaya hai, tab Hamari madad un tak pahunchi. Usse pehle nahi. Jab sab kuch poori tarah khatam hota dikha, tab madad aayi.',
    ),
    scene(
      'n6-closing',
      'n6-closing.png',
      'Eleven stars settling toward a lit horizon',
      'A lesson for those who reason',
      'In their stories there is a lesson for people of understanding. This was no invented tale. And so the season closes where it opened, on a boy under eleven stars, except that now we know what it cost him to stand beneath them again.',
      [Q('12:111')],
      undefined,
      'Unke in qisson mein samajhne aur sochne walon ke liye ek gehri naseehat hai. Yeh koi man-ghadant kahani nahi thi. Aur is tarah yeh hissa wahin khatam hota hai jahan se shuru hua tha, gyarah sitaron ke neeche khade ek ladke par — bas ab hum yeh jaante hain ki un sitaron ke neeche dobara khade hone ki qimat kya chukani padi thi.',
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
      },"Girne ke baad pehla ehsaas baghawat nahi tha. Sharm thi. Phir unhone kuch karna shuru kiya. Parda chala gaya tha, toh baagh ke patte ek ke upar ek rakh kar apne aap ko dhakne lage. Ek doosre se chhupne ke liye nahi, apne badan ko dhakne ke liye. Ghalti ke baad pehla kaam ek insaani sharaafat thi.",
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
      'Qur’an yeh ginti bilkul saaf likhta hai, aur poori kitaab mein apni tarah ka yeh akela hisaab hai. Woh unke beech ek hazaar saal rahe, bas pachaas kam. Sirf ek umr nahi. Sirf ek peedhi nahi. Ek hazaar saal mein pachaas kam, ek aisi dharti par jahan mitti pehle se thos thi aur patthar pehle se wahan the. Aur aayat ise koi ajuba bana kar pesh nahi karti. Yeh ise bas ek sachche waqt ki tarah likhti hai, bilkul waise hi jaise koi itihaas ek haqeeqat darj karta hai.',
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
      'Daawat ki har shuruat ek hi tarah hoti hai, aur unka maqsad bina kisi dikhawe ke keh diya jaata hai: apni qaum ko darao isse pehle ki un par ek dardnaak azaab aa jaaye. Yeh nahi kaha ki unhein manao, ya jab tak woh raazi na hon behas karo. Bas khabardar karo. Aur Qur’an yahi shuruat paanch alag-alag suraton mein dohrata hai, jo khud is baat ka saboot hai: yeh paigham diya gaya, bilkul saaf diya gaya, aur aakhir mein koi yeh nahi keh payega ki hamein bataya nahi gaya tha.',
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
      'Aur yeh chetavni koi bahut mushkil shart nahi rakhti. Allah ki ibaadat karo, Us se daro, aur meri baat maano. Phir yeh waada: Woh tumhare kuch gunaah maaf kar dega, aur tumhein ek tay waqt tak mohlat dega. Bas itna sa offer hai, aur kitna saadharan hai. Pehle jannat nahi, pehle jeet nahi. Bas maafi, aur waqt. Woh ek aisi qaum se yeh keh rahe the jinke paas khone ko kuch nahi tha aur paane ko sab kuch, aur poori raat is baat ko yaad rakhna zaroori hai.',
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
      'Aur jawaab wahi mila jo har khabardar karne wale ko milta hai, kyunki asal mein woh kisi daleel ka jawaab nahi tha. Tum toh bas hamare jaise ek aam insaan ho. Tumhare peeche toh hamare sabse kamzor aur neeche darje ke log chalte hain. Tumhein hum par koi badayi haasil nahi hai. Hamein toh lagta hai tum jhooth bol rahe ho. Teen aiteraz, aur unmein se ek bhi Allah ke baare mein nahi. Saara masla paigham laane wale ke ohde aur maan-ne walon ki haisiyat par tha, yaani haqeeqat par kabhi gaur kiya hi nahi gaya.',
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
      'Aur yahin se is raat ka rukh badalta hai, kyunki qaum ke is paighambar ke saamne ek sauda rakha jaata hai aur woh us ek baat par inkaar kar dete hain jahan koi samjhauta nahi ho sakta. Woh koi badla nahi maangte. Woh yeh daawa nahi karte ki unke paas Allah ke khazaane hain, ya woh gaib jaante hain, ya woh koi farishta hain. Aur jin logon ko tum chahte ho ki main door kar doon, jinhein tumhari aankhein haqeer samajhti hain: main unhein kabhi nahi bhagaunga. Unka Rabb behtar jaanta hai ki unke dilon mein kya hai. Agar main aisa karoon, toh main khud zaalimon mein se ho jaunga.',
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
      'Aur is behas ka aakhir kisi daleel se nahi hota. Yeh ek challenge bankar us insaan par phenka jaata hai jisne abhi-abhi kaha tha ki uske haath mein kuch nahi: Nūḥ, tumne humse bahut behas kar li, toh ab le aao woh azaab jiska darr dikhate ho, agar tum sachche ho. Aur woh uska jawaab is poore maamle se ek taraf hat kar dete hain. Ilm sirf Allah ke paas hai. Main toh bas khula khabardar karne wala hoon. Woh kisi aisi taaqat ka dikhawa nahi karenge jo unhein kabhi di hi nahi gayi — aur yahi farq hota hai ek sachche nabi aur kisi bhi daawedari karne wale insaan ke beech.',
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
      'Is jawaab ke baad, Qur’an kuch bahut anokha aur bahut insaani karta hai: woh paighambar ko khud bolne deta hai. Aur jo woh kehte hain woh koi baddua nahi hai. Woh Allah ke saamne pesh ki gayi ek report hai, aur lagbhag ek gehri aah jaisi hai. Mere Rabb, maine apni qaum ko raat aur din pukara, magar meri is pukaar ne unhein aur door bhagane ke siwa kuch nahi kiya. Poori baat bas itni si hai, aur yeh dhyan dene laayak hai ki is kahani mein Nūḥ updesh dene se zyada apne Rabb se baat kar rahe hain.',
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
      'Phir woh line aati hai jo is poori raat ki tasveer bana deti hai. Jab bhi maine unhein bulaya ki Tu unhein maaf kar de, unhon ne apne kaanon mein ungliyan thoons leen, khud ko apne kapdon se dhak liya, apni zidd par ade rahe, aur bahut bade ghamand mein aa gaye. Zara is manzar ko socho. Yeh koi haarti hui behas nahi thi. Ek insaan un logon se bol raha tha jinhon ne khud hi uski aawaaz ko apne kaanon tak aane se rok liya tha. Band kaan ka koi jawaab nahi hota, phir bhi woh nau sau pachaas saal tak kehte rahe.',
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
      'Aur yahin woh mod hai jo unhein har gusse mein aakar bolne wale se alag karta hai. Woh apni aawaaz oonchi nahi karte. Woh apna tareeqa badalte hain, har mumkin darwaza khatkhatate hain: raat ko bhi aur din mein bhi, khul kar sabke saamne, phir khuleaam bhi aur chupke se alag bhi, aur phir unhein maafi maangne ki taraf bulate hain.',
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
      'Aur yahin se kahani phir baahar ki duniya ki oar mudti hai, kyunki woh jo baat rakhte hain woh Allah ki taaqat par nahi, balki baarish par hai. Apne Rabb se maafi maango, woh bahut maaf karne wala hai, woh tum par aasman se jhamajham baarish bhejega, tumhare maal aur bachchon mein barkat dega, aur tumhein baag aur nahrein ata karega. Anaaj, paani, aulad, zameen. Unhon ne unke saamne wahi aam cheezein rakheen jo woh asal mein chahte the, aur bataya ki darwaza ab bhi khula hai.',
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
      'Lekin Qur’an is peshkash ko akela nahi chhodta, kyunki woh dikhata hai ki unka inkaar asal mein kya tha. Woh aapas mein kehte rahe: apne maaboodon ko mat chhodo. Wadd, Suwāʿ, Yaghūth, Yaʿūq, aur Nasr. Paanch naam, aur surah inhein saamne rakhti hai taaki koi yeh na keh sake ki aiteraz kisi falsafe ka tha. Aur iske saath ek aur gehri baat: unhon ne badi chaal chali, aur apne maal aur aulad ke zariye doosron ko is daawat se door rakha.',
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
      'Aur unki zidd ke baad jo hukm aaya woh koi daant nahi tha, aur koi tasalli bhi nahi thi. Woh ek seedha hukm tha. Hamari nigrani mein aur Hamari wahi ke mutabiq kashti banao, aur zaalimon ke baare mein Mujhse baat mat karna, kyunki woh sab doobne wale hain. Nau sau pachaas saal ke inkaar ka anjaam yahin aakar ruka, aur is aayat mein ek aisi baat chhupi hai jo aksar nazar se chhoot jaati hai: unhein yeh isliye kaha gaya kyunki ab unki qaum mein se aur koi imaan nahi laane wala tha.',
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
      'Hukm chhota hai aur yeh Qur’an ka sabse anokha farman hai: ek kashti banao. Paani par nahi, paani ke kinare bhi nahi, balki sukhi zameen par, un logon ke saamne jinhon ne sadiyon tak unhein jhootha kaha tha. Aur jis lafz par yeh poora kaam tika hai, use yaad rakhna zaroori hai: Hamari aankhon ke saamne, aur Hamari wahi se. Woh kisi aane wale dikhaye dene wale sailaab ke khilaf naav nahi bana rahe. Woh lakdi se ek daleel bana rahe hain, aur jab woh ise bana rahe hain, unhein upar se dekha ja raha hai.',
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
      'Aur yahi woh tafseel hai jo is manzar ko haqeeqi banati hai: jab bhi unki qaum ka koi giroh unke paas se guzarta, woh unka mazaak udata. Sirf ek baar nahi, sirf elaan ke waqt nahi. Har baar, jab woh kaam kar rahe hote. Woh ek bahut boodhe insaan ko maidan mein lakdi naapte, cheerte aur dhote dekhte, din ba din, aur unhein hasi ka nishana bana lete. Aur unka jawaab is poore hisse ka sabse sabr wala jumla hai: agar tum aaj hum par haste ho, toh hum bhi tum par waise hi hasenge jaise tum haste ho, aur jald jaan loge ki ruswa karne wala azaab kis par aata hai.',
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
      'Nishani koi baadal ki garaj nahi aur koi farishta nahi hai. Nishani ek tandoor hai. Jab Hamara hukm aa jaaye aur tandoor ubalne lage, toh us kashti mein har tarah ke jodon mein se do-do sawaar kar lo, aur apne ghar walon ko bhi, siwaye unke jin par pehle se faisla ho chuka hai, aur har us shakhs ko jo imaan laaya. Poora ishaara bas itna hi hai, aur yeh jaan-boojh kar ek aam si baat hai: ghar ke aangan ki ek cheez, ek basti mein, tab ubal rahi hai jab use nahi ubalna chahiye. Aur aayat us ginti par khatam hoti hai jo baaki poori raat ka bhoj uthati hai: aur unke saath bas kuch hi log imaan laaye the.',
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
      'Is aakhri jumle par zara theher jaaiye, kyunki ek aisi kahani mein jise jaanwaron se bhari kashti ke liye yaad rakha jaata hai, yeh sabse hairaan karne wali baat hai. Aur unke saath bas kuch hi log imaan laaye. Kisi bigdi hui duniya se bachayi gayi badi bheed nahi. Bas kuch log. Nau sau pachaas saal tak ek hi lehje mein, din aur raat, khuleaam aur chupke se, baarish aur maafi aur aulad ke waade ke saath bolne ke baad. Itihaas ki sabse lambi daawat ka nateeja bas itna, aur Qur’an bina kisi shikayat ke ise darj kar deta hai.',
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
      'Aur kashti ka saaman bhi utne hi sade lafzon mein bataya gaya hai. Har kisam ke do-do, taaki jo bachaya ja raha hai woh sirf ek gharana na ho balki ek poori zinda duniya ho, aur aapka parivaar, aur har imaan laane wala. Koi naap-taul nahi, koi lambi fihrist nahi, janwaron ke naam nahi, unhein khilane ka koi intezam nahi. Qur’an usool batata hai aur ginti ki tafseel se door rehta hai, bilkul waise hi jaise yeh poori kahani har jagah karti hai: jo kaha gaya woh kaho, aur jo chup hai use chup rehne do.',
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
      'Jab woh aata hai toh kisi ek lehar ki tarah nahi aata. Qur’an pani ke poore bahav ki baat karta hai. Humne aasman ke darwaze lagatar baraste pani se khol diye, aur zameen ko chashmon se phaad diya, toh dono taraf ka pani ek pehle se tay kiye gaye hukm ke mutabiq aapas mein aa mila. Do srot, upar se aur neeche se, ek saath ek maqsad se milte hue. Yeh koi achanak bada ho gaya toofan nahi tha. Yeh woh darwaza tha jo dono or se khola gaya, aur phir un dono se nikle hue pani ka milna.',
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
      'Aur khud kashti ka zikr sirf chaar lafzon mein hota hai, aur aapko bas itna hi milta hai: takhte aur keelein. Dhāti alwāḥin wa dusur. Koi kamra nahi, koi patwar nahi, koi baadbaan nahi, koi sajawat nahi, koi likha hua naam nahi. Bas lakdi ke takhton aur keelon se jodi gayi ek cheez, aur koi bhi kashti nishani ban-ne se pehle yahi hoti hai. Aur phir Qur’an woh jumla jodta hai jo ise ek cheez se uthakar ek gawahi bana deta hai: woh Hamari aankhon ke saamne chalti hai, us insaan ki taraf se ek badla jise jhutlaya gaya tha.',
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
      'Aur phir paani ko ek aisa paimana diya jaata hai jisse woh kashti bahut chhoti lagne lagti hai, aur yahi baat samjhani hai: aur woh unhein lekar pahaadon jaisi lehron ke beech chali. Pahaad. Wahi lafz jo Qur’an un cheezon ke liye istemal karta hai jinhein dikha kar Nūḥ ne unse kaha tha ki zameen ki buniyad mazboot hai. Ab pahaad chal rahe hain aur paani ne unka roop le liya hai. Aur kashti ko mehfooz nahi kaha gaya, balki us toofan ke andar chalti hui bataya gaya hai, ek nigehbaan nazar ke saaye mein.',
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
      'Aur Qur’an ek aur baat saamne rakhta hai, aur woh doobne walon ke baare mein nahi balki padhne wale ke liye hai. Surah al-Ḥāqqah mein aata hai: jab paani had se badh gaya, toh Humne tumhein chalti hui kashti mein sawaar kar diya, taaki Hum ise tumhare liye ek yaad-dihani bana dein, aur yaad rakhne wala kaan ise samajh kar rakh le. Tumhein. Sadiyon baad tilawat sun-ne walon se kaha ja raha hai ki tum us kashti mein the. Sailaab koi aisa waqia nahi jise aap door se dekhte hain. Yeh woh hadsa hai jisse aap bach kar guzre hain, aur yeh bas itna poochta hai ki kya aapko yaad hai.',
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
      'Aur Qur’an mein is sailaab ka aakhri lafz kisi ginti ka hisaab nahi hai. Woh ek nishani hai. Aur Humne ise ek nishani ke taur par baaki chhod diya, toh kya koi hai jo naseehat le? Nishani woh paani nahi hai, kyunki woh toh utar gaya. Nishani woh cheez hai jo us se bach gayi aur ab bhi dekhi ja sakti hai. Sailaab ka poora maqsad, jaisa Qur’an bayaan karta hai, yahi hai ki usne peeche kuch aisa chhoda jo sawaal poochhna band nahi karega, aur woh sawaal har aane wali nasl ke saamne khada rahega.',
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
      'Sab kuch chalta rehta hai, kashti pahaadon jaisi lehron par badh rahi hai, aur beech mein Nūḥ apne bete ko pukarte hain, aur Qur’an bilkul wahi lafz likhta hai jo na koi bhashan hain aur na koi taana. Mere bete, hamare saath sawaar ho jaao, aur inkaar karne walon ke saath mat raho. Bas itna. Koi daleel nahi, dahaiyon tak batayi gayi baaton ka koi tazkira nahi, guzre saalon ki koi duhai nahi. Ek baap aakhri mumkin pal mein paani ke paar bas ek seedhi si pukaar laga raha hai.',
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
      'Aur bete ka jawaab is poori kahani ka sabse insaani jumla hai, kyunki usmein na koi bagawat hai aur na koi behas. Usmein bas ek tadbeer hai. Main kisi pahaad ki panah le loonga, woh mujhe paani se bacha lega. Woh yeh nahi keh raha ki sailaab jhooth hai. Woh wahi paani dekh raha hai jo uska baap dekh raha hai, aur us ek cheez ka sahaara dhoondh raha hai jisne hamesha thama hai. Ek pahaad. Ek oonchai. Paani ki satah se upar kuch. Aur baap woh akeli haqeeqat kehta hai jo aakhir mein maayne rakhne wali thi: aaj Allah ke hukm se koi bachane wala nahi, siwaye uske jis par Woh reham farmaye.',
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
      'Yeh aayat kisi kashmakash, kisi badhaye gaye haath, kisi hichkichahat, ya kisi aakhri lafz ka zikr nahi karti. Yeh sirf chaar shabd deti hai, aur apni chhoti si ginti mein woh dil hila dene wale hain: aur un dono ke beech ek lehar aa gayi, aur woh doobne walon mein shamil ho gaya. Dono ke beech. Paani ko zalim nahi kaha gaya, sirf beech mein aaya bataya gaya. Poora safar yahin tak aa raha tha, aur Qur’an ise bina ek bhi extra lafz ke bayaan karke aage badh jaata hai.',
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
      'Aur phir Nūḥ woh kaam karte hain jo har padhne wale ko bechain kar sakta hai, kyunki woh ek nabi the aur phir bhi unhon ne yeh kaha. Woh apne Rabb ko pukarte hain aur Unhein Unka waada yaad dilate hain. Mere Rabb, mera beta mere ghar walon mein se hai, aur Tera waada sachcha hai. Aur jawaab mein unhein seedha tok diya jaata hai: woh tere ghar walon mein se nahi hai, uska kaam sahi nahi tha, isliye Mujhse us baat ka sawaal mat kar jiska tujhe ilm nahi. Jo rishta maayne rakhta tha woh kabhi khoon ka nahi tha. Aur Qur’an apne nabi ko is baat par sabke saamne galat saabit hone deta hai.',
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
      'Aur uske baad jo woh kehte hain, wahi wajah hai ki yeh raat sirf ek dukh bhari kahani nahi rehti. Woh koi behas nahi karte, aur apni fariyaad ko sahi thehrane ki koshish nahi karte. Woh kehte hain: mere Rabb, main Teri panah maangta hoon ki Tujhse aisi cheez poochhun jiska mujhe ilm nahi, aur agar Tu ne mujhe maaf na kiya aur mujh par reham na farmaya, toh main nuksaan uthane walon mein ho jaunga. Wahi alfaaz jo unke dada Ādam ko utarte waqt sikhaye gaye the, bas ek alag sur mein. Ek nabi, apni zindagi ke sabse bhaari lamhe mein, ek aise sawaal ki maafi maang raha hai jo use nahi poochhna chahiye tha.',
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
      'Aur is kahani mein ek aur aayat hai, ek doosri surah mein, jise yahin kehna zaroori hai kyunki woh isi raat se judi hai. Allah un logon ke liye jinhon ne inkaar kiya do auraton ki misaal deta hai: Nūḥ ki biwi aur Lūṭ ki biwi. Woh dono Hamare do nek bandon ke nikah mein thin, magar unhon ne unke saath vafadari nahi ki, toh woh dono nabi Allah ke saamne unke kisi kaam na aa sake. Yeh usi sachai ka doosra hissa hai. Khoon ya nikah ke rishte ne kisi aise ko nahi bachaya jo imaan nahi laaya, aur kisi ko is wajah se saza nahi di. Aur Qur’an apne nabi se yeh baat do baar kehlwata hai.',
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
      'Sailab ka khatam hona koi dheeme-dheeme hone wali baat nahi thi. Woh ek seedha hukm hai, aur Qur’an ise bilkul farman ke andaaz mein deta hai, jo seedha is duniya se kaha gaya. Ae zameen, apna paani nigal ja. Ae aasman, tham ja. Aur paani utar gaya, faisla poora ho gaya, aur kashti al-Jūdī pahaad par ja ruki. Chaar chhote hisse, aur poori tabahi aise samet di gayi jaise koi kaam poora ho chuka ho. Marne walon ki koi tafseel nahi, jo khoya gaya uski koi ginti nahi. Bas ek hukm, ghat-ta hua paani, aur ek pahaad par theharti hui kashti.',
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
      'Aur yeh aayat wahin nahi rukti, kyunki uska aakhri hissa kashti ke baare mein nahi hai. Aur keh diya gaya: door hon yeh zaalim log. Sailab ko Qur’an yahi anjaam deta hai, aur yeh kisi saza ki tasveer se zyada ek bigde hue daur par aakhri faisla hai. Ek aisi qaum jise nau sau pachaas saal tak unke saamne khade ek insaan ne khabardar kiya, bas paanch shabdon mein khatam kar di jaati hai. Koi jashn nahi, koi taana nahi, koi safai ka khat nahi. Bas ek faisla, aur phir gehra sannaata.',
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
      'Aur phir ek aisa lafz bola jaata hai jiski kashti mein baithe kisi insaan ko shayad ummeed nahi thi. Hamari taraf se salamti aur barkaton ke saath neeche utro, tum par bhi aur un aane wali qaumon par bhi jo tumhare saath walon se niklengi. Salamti, Us zaat ki taraf se jisne abhi duniya ko sameta tha, aur barkatein, aur aage badhta hua mustaqbil: kai qaumein, sirf ek nahi, pahaad ki dhalan par bache hue mutthi bhar logon se phailti hui. Aur wahi aayat bina ruke yeh bhi kehti hai ki kuch aur qaumein hongi jinhein unka waqt diya jayega aur phir ek dardnaak azaab unhein chhuyega. Dono baatein, ek hi saans mein.',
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
      'Aur phir Qur’an woh aakhri baat darj karta hai jo Nūḥ kehte hain, aur woh baat narm nahi hai. Mere Rabb, zameen par inkaar karne walon mein se ek bhi rehne wale ko baaki mat chhod. Agar Tu ne inhein chhod diya toh yeh Tere bandon ko gumrah kar denge, aur inki nasl se sirf badkaar aur naashukre log hi paida honge. Yeh wahi insaan hain jinhon ne pehli raat mein gareeb imaan walon ko door karne se inkaar kiya tha. Woh khud ke khilaf nahi jaa rahe: woh bas yeh maang rahe hain ki burai paida karne wala yeh silsila yahin ruk jaaye — aur agli hi aayat dikhati hai ki woh iske badle mein kya chahte hain, aur woh badla lena nahi hai.',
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
      'Aur yeh poori kahani us dua par khatam hoti hai jo uska asal jawaab hai, aur yeh Qur’an ki sabse badi aur khule dil wali duaon mein se ek hai. Mere Rabb, mujhe maaf farma, aur mere maa-baap ko, aur har us shakhs ko jo imaan laakar mere ghar mein dakhil ho, aur sabhi momin mardon aur momin auraton ko. Sailaab ke baad, apne bete ke baad, hazaar saal ke inkaar ke baad, unke aakhri likhe hue alfaaz maafi ki ek iltija hain — pehle apne liye, phir un do ke liye jinhon ne unhein paala, phir har us shakhs ke liye jo kabhi unke ghar mein panah le, phir har jagah aur har peedhi ke momin mardon aur auraton ke liye.',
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
      'Aur is kahani ke baare mein Qur’an jo aakhri baat kehta hai, woh Nūḥ ke baare mein hai hi nahi. Yeh gaib ki woh khabrein hain jo Hum aap par wahi karte hain. Isse pehle na aap inhein jaante the, aur na aapki qaum. Toh sabr kijiye: aakhir mein jeet parhezgaron ki hi hai. Yeh ek yaad-dihani hai ki yeh poora safar ek aisi gawahi raha hai jo ek aise nabi ko sunayi gayi jo wahan maujood nahi the, ek aise insaan ke baare mein jinse woh kabhi mile nahi — taaki dono ka sabr hi asal maqsad ban sake. Sailaab tham jaata hai. Magar yeh naseehat kabhi khatam nahi hoti.',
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
      'Before Maryam ever drew breath, her story opened inside a chosen lineage. The Qur’an places the House of ʿImrān beside Ādam, Nūḥ, and the House of Ibrāhīm, descendants raised one from another in a single thread of devotion. Out of that house, a woman stood before God carrying an unseen child and pledged what no human eye could yet measure: My Lord, I have vowed to You what is in my womb, freed for Your sanctuary alone, so accept this from me; indeed, You are the Hearing, the Knowing. She did not ask what the child might inherit in this world. She gave the child away before birth.',
      [Q('3:33'), Q('3:34'), Q('3:35')],
      {
        ref: 'Qur’an 3:35',
        arabic: 'إِذۡ قَالَتِ ٱمۡرَأَتُ عِمۡرَٰنَ رَبِّ إِنِّي نَذَرۡتُ لَكَ مَا فِي بَطۡنِي مُحَرَّرٗا فَتَقَبَّلۡ مِنِّيٓۖ إِنَّكَ أَنتَ ٱلسَّمِيعُ ٱلۡعَلِيمُ',
        english: '“When the wife of ʿImrān said: My Lord, I have pledged to You what is in my womb, consecrated to Your service, so accept this from me.”',
      },
      'Maryam ke saans lene se pehle hi, unki kahani ek chune hue gharane ke andar shuru hui. Qur’an Āl-e-ʿImrān ko Ādam, Nūḥ, aur Āl-e-Ibrāhīm ke saath rakhta hai — ek hi ibadat aur wafa ki dori mein ek doosre se nikli hui naslein. Usi ghar se ek aurat Allah ke saamne khadi hui, apne andar ek andekhi jaan liye hue, aur usne woh nazar maani jise koi insaani aankh abhi dekh bhi nahi sakti thi: mere Rabb, jo mere pet mein hai main use sirf Teri bandagi ke liye aazaad karke Tere naam karti hoon, toh mujhse yeh qubool farma; beshak Tu sab kuch sun-ne wala, sab kuch jaan-ne wala hai. Usne yeh nahi poocha ki duniya mein us bachche ko kya milega. Usne paidaish se pehle hi use Allah ke supurd kar diya.',
    ),
    scene(
      'm1-birth',
      'maryam-chosen.png',
      'A dark vaulted sanctuary room, a diagonal shaft of light over a prayer mat with a veiled black shadow kneeling beside it',
      'A female',
      'When the child was born, it was not the son she had pictured serving the temple corridors. Her first words carried astonishment mixed with surrender: My Lord, I have delivered a female. The verse pauses immediately to correct the scale of human expectation: God knew best what she had delivered, and the male she had hoped for was not like the female He had just given. Then the mother did two things that anchored the child’s entire life. She named her Maryam, servant of the Lord, and she placed both her and her coming offspring in the protection of God against the outcast Shayṭān.',
      [Q('3:36')],
      {
        ref: 'Qur’an 3:36',
        arabic: 'فَلَمَّا وَضَعَتۡهَا قَالَتۡ رَبِّ إِنِّي وَضَعۡتُهَآ أُنثَىٰ وَٱللَّهُ أَعۡلَمُ بِمَا وَضَعَتۡ وَلَيۡسَ ٱلذَّكَرُ كَٱلۡأُنثَىٰۖ',
        english: '“When she delivered her, she said: My Lord, I have delivered a female, and God knew best what she delivered, and the male is not like the female.”',
      },
      'Jab bachche ki paidaish hui, toh woh woh beta nahi tha jiski tasveer unhon ne ibadat-gaah ke aangan mein seva karte hue dekhi thi. Unke pehle alfaaz hairat aur sar jhuka kar maanne se bhare hue the: mere Rabb, maine toh ek beti ko janam diya hai. Aayat turant insaani ummeed ke paimane ko theek karne ke liye rukti hai: Allah behtar jaanta tha jo unhon ne jana tha, aur woh ladka jiski unhein aas thi us ladki jaisa nahi tha jo Unhon ne abhi ata ki thi. Phir us maa ne do aise kaam kiye jinhon ne us bachchi ki poori zindagi thaam li. Unhon ne uska naam Maryam rakha, Rabb ki bandi, aur unhon ne use aur uski aane wali aulad ko thukraye hue shaitan se Allah ki panah mein de diya.',
    ),
    scene(
      'm1-refuge',
      'maryam-vow.png',
      'Warm oil-lamp glow inside an arched stone threshold while a silent dark figure stands in stillness outside',
      'Untouched',
      'A mother whispers a prayer beside a newborn, expecting no one else in history to trace whether it worked. Centuries later, the Messenger of God told Abū Hurayrah what happened in the unseen world whenever a child entered the air of this earth: there is none born among the children of Ādam except that Shayṭān touches him at birth, so he cries out sharply from that touch, except Maryam and her son. And Abū Hurayrah added right after narrating it: recite, if you wish, I seek refuge for her in You and for her descendants from Shayṭān the outcast. That prayer was not rhetoric. It was answered at the threshold of breath.',
      [Q('3:36'), { work: 'Ṣaḥīḥ al-Bukhārī', loc: '3431', degree: 'sahih' }, { work: 'Ṣaḥīḥ Muslim', loc: '2366', degree: 'sahih' }],
      {
        ref: 'Qur’an 3:36',
        arabic: 'وَإِنِّيٓ أُعِيذُهَا بِكَ وَذُرِّيَّتَهَا مِنَ ٱلشَّيۡطَٰنِ ٱلرَّجِيمِ',
        english: '“And I seek refuge for her in You and for her descendants from Shayṭān the outcast.”',
      },
      'Ek maa ek navzaat bachchi ke sirhane chupke se ek dua maangti hai, yeh bina soche ki itihaas mein kabhi koi yeh ginti karega ki woh dua kaise poori hui. Sadiyon baad, Allah ke Rasool ne Abū Hurayrah ko bataya ki gaib ki duniya mein kya hota hai jab bhi koi bachcha is zameen ki hawa mein pehla saans leta hai: Ādam ki aulad mein se har bachche ko paidaish ke waqt shaitan chhoota hai, isliye woh us chhuan se zor se rota hai — siwaye Maryam aur unke bete ke. Aur yeh hadees sunane ke turant baad Abū Hurayrah ne kaha: agar tum chaho toh yeh aayat padho, main ise aur iski aulad ko thukraye hue shaitan se Teri panah mein deti hoon. Woh dua sirf lafz nahi thi. Woh pehle saans ki chaukhat par hi qubool ho chuki thi.',
    ),
    scene(
      'm1-pens',
      'maryam-reeds.png',
      'Dark stone sanctuary steps beside still water where cut reed pens rest in dim candlelight',
      'The reeds',
      'Her Lord accepted her with a gracious acceptance and made her grow like a tender, wholesome plant. Yet when she was brought into the sanctuary, the scholars and worshippers disputed over who would be honoured with her guardianship. They turned to drawing lots by casting their reed pens into the water. The lot settled upon Zakariyyā, a carpenter by trade, as the Prophet told us in Ṣaḥīḥ Muslim, and even this scene is marked in revelation as an unseen witness: you were not beside them when they cast their pens to decide who should care for Maryam, nor were you there when they argued.',
      [Q('3:37'), Q('3:44'), { work: 'Ṣaḥīḥ Muslim', loc: '2379', degree: 'sahih' }],
      {
        ref: 'Qur’an 3:44',
        arabic: 'وَمَا كُنتَ لَدَيۡهِمۡ إِذۡ يُلۡقُونَ أَقۡلَٰمَهُمۡ أَيُّهُمۡ يَكۡفُلُ مَرۡيَمَ وَمَا كُنتَ لَدَيۡهِمۡ إِذۡ يَخۡتَصِمُونَ',
        english: '“You were not with them when they cast their pens as to which of them should take charge of Maryam, nor when they disputed.”',
      },
      'Unke Rabb ne unhein bahut khubsurti se qubool kiya aur ek komal, paakeeza paudhe ki tarah unki parwarish ki. Lekin jab unhein ibadat-gaah mein laaya gaya, toh aalimon aur ibadat-guzaron mein is baat par behas chhid gayi ki unki dekhbhal ka sharaf kise milega. Aakhirkaar unhon ne paani mein apni sarkande ki qalmein daal kar qura nikala. Yeh zimmedari Zakariyyā ko mili, jo peshe se ek badhai the, jaisa ki Allah ke Rasool ne Ṣaḥīḥ Muslim mein bataya hai — aur wahi mein is manzar ko bhi ek gaib ki gawahi ke taur par darj kiya gaya hai: aap unke paas maujood nahi the jab woh apni qalmein daal kar yeh faisla kar rahe the ki Maryam ka zimmedar kaun hoga, aur na hi aap tab wahan the jab woh aapas mein behas kar rahe the.',
    ),
    scene(
      'm1-mihrab',
      'maryam-mihrab.png',
      'Inside a stone prayer chamber with an oil lamp beside a woven bowl of fresh fruit and a dark standing figure at the arch',
      'In the chamber',
      'She grew up inside the prayer chamber, the miḥrāb, withdrawn from noise. Yet every time Zakariyyā entered to look after her, he found fresh provision already set beside her. O Maryam, he asked, from where has this come to you? Her reply was bare of boast: It is from God; indeed, God provides for whom He wills without measure. Classical commentators note that seeing nourishment arrive without human hands shook something open in the aged prophet himself. Right there in that doorway, Zakariyyā turned to his Lord and asked for an heir of his own, trusting for the first time that impossibility only lived on the human side of a closed door.',
      [Q('3:37'), Q('3:38'), { work: 'Tafsīr Ibn Kathīr', loc: 'on 3:37', degree: 'tafsir' }],
      {
        ref: 'Qur’an 3:37',
        arabic: 'كُلَّمَا دَخَلَ عَلَيۡهَا زَكَرِيَّا ٱلۡمِحۡرَابَ وَجَدَ عِندَهَا رِزۡقٗاۖ قَالَ يَٰمَرۡيَمُ أَنَّىٰ لَكِ هَٰذَاۖ قَالَتۡ هُوَ مِنۡ عِندِ ٱللَّهِۖ إِنَّ ٱللَّهَ يَرۡزُقُ مَن يَشَآءُ بِغَيۡرِ حِسَابٍ',
        english: '“Every time Zakariyyā entered the prayer chamber to see her, he found provision with her. He said: Maryam, where is this from? She said: It is from God.”',
      },
      'Woh ibadat-gaah ke hujre, yaani miḥrāb ke andar, duniya ke shor se alag badi huin. Magar jab bhi Zakariyyā unki khabar lene andar aate, toh unke paas taaza rizq pehle se rakha hua paate. Unhon ne poocha: Ae Maryam, yeh tumhare paas kahan se aaya? Unka jawaab kisi bhi ghamand se khaali tha: Yeh Allah ki taraf se hai; beshak Allah jise chahta hai behisaab rizq deta hai. Mufassireen likhte hain ki bina kisi insaani haath ke yeh khana aata dekh kar us boodhe nabi ke andar bhi ek band darwaza khul gaya. Wahin us chaukhat par khade hokar Zakariyyā ne apne Rabb ko pukara aur apne liye ek waaris maanga — pehli baar yeh bharosa karke ki naamumkin sirf insaan ki taraf se hota hai.',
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
      'Years passed in stillness inside that stone wall until the silence broke. The angels addressed her directly, twice calling out the verb of selection: O Maryam, indeed God has chosen you, and purified you, and chosen you above the women of all worlds. Ibn Kathīr notes why the choosing is named twice: chosen first for devotion, truthfulness, and inner purity long before any trial came; and chosen again above every woman of her age to bear a sign without a father. Purity came first. The miracle followed years of hidden worship no crowd ever clapped for.',
      [Q('3:42'), { work: 'Tafsīr Ibn Kathīr', loc: 'on 3:42', degree: 'tafsir' }],
      {
        ref: 'Qur’an 3:42',
        arabic: 'وَإِذۡ قَالَتِ ٱلۡمَلَـٰٓئِكَةُ يَٰمَرۡيَمُ إِنَّ ٱللَّهَ ٱصۡطَفَىٰكِ وَطَهَّرَكِ وَٱصۡطَفَىٰكِ عَلَىٰ نِسَآءِ ٱلۡعَٰلَمِينَ',
        english: '“And when the angels said: O Maryam, indeed God has chosen you and purified you and chosen you above the women of the worlds.”',
      },
      'Un patthar ki deewaron ke andar khamoshi mein saal guzarte gaye, jab tak ki ek din woh sannaata toot nahi gaya. Farishton ne seedha unse baat ki, aur do baar unhein chune jaane ki khabar di: Ae Maryam, beshak Allah ne tumhein chun liya hai, tumhein paak kiya hai, aur tumhein saare jahan ki auraton par chun kar darja diya hai. Ibn Kathīr samjhate hain ki chune jaane ka zikr do baar kyun aaya: pehle unhein ibadat, sachai aur dil ki paakeezgi ke liye chuna gaya, kisi bhi aazmaish ke aane se bahut pehle; aur doosri baar apne daur ki har aurat se upar isliye chuna gaya ki woh bina baap ke ek nishani ko janam dein. Pehle paakeezgi aayi. Chamatkar us chhupi hui ibadat ke saalon baad aaya jis par kisi bheed ne kabhi taali nahi bajayi thi.',
    ),
    scene(
      'm2-devotion',
      'maryam-tidings.png',
      'Starlight streaming through an arched stone window onto a folded linen prayer cloth and a clay lamp',
      'Stand, prostrate, bow',
      'Honour in the Qur’an never arrives to make someone idle; it arrives asking them to stand longer in prayer. Immediately after declaring her chosen above the women of the worlds, the angels gave her an instruction: O Maryam, remain devoutly obedient to your Lord, and prostrate, and bow with those who bow. Later in Surah al-Taḥrīm, the Book will describe her as one who stood so steadily in obedience that she is numbered among the qānitīn, the persistently devoted. What braced her for what lay ahead was not confidence in her own name. It was her knees upon cold stone.',
      [Q('3:43'), Q('66:12')],
      {
        ref: 'Qur’an 3:43',
        arabic: 'يَٰمَرۡيَمُ ٱقۡنُتِي لِرَبِّكِ وَٱسۡجُدِي وَٱرۡكَعِي مَعَ ٱلرَّـٰكِعِينَ',
        english: '“O Maryam, be devoutly obedient to your Lord, and prostrate, and bow with those who bow.”',
      },
      'Qur’an mein izzat kabhi kisi ko sust karne ke liye nahi aati; woh hamesha namaz mein aur zyada der khade rehne ka hukm lekar aati hai. Saare jahanon ki auraton par chune jaane ka elaan karne ke turant baad, farishton ne unhein ek hidayat di: Ae Maryam, apne Rabb ki bandagi mein jhuk kar khadi raho, sajda karo, aur ruku karne walon ke saath ruku karo. Baad mein Surah al-Taḥrīm mein, yeh Kitaab unhein ek aisi aurat ke taur par yaad karti hai jo itni mazbooti se ibadat mein khadi rahi ki unka naam qānitīn — yaani hamesha wafa ke saath jhuke rehne walon mein likha gaya. Aane wale waqt ke liye unhein kisi bharose ne nahi, balki thande patthar par tike unke ghutnon ne taiyaar kiya tha.',
    ),
    scene(
      'm2-word',
      'maryam-tidings.png',
      'A stone prayer room at night lit by one arched window opening to stars and a small oil flame',
      'A Word from Him',
      'Then came the announcement that split history around her room. The angels said: O Maryam, indeed God gives you good tidings of a Word from Him; his name will be the Messiah, ʿĪsā son of Maryam, honoured in this world and in the Hereafter, and among those brought near to God. They told her even before he existed that he would speak to people from the cradle and in full maturity, and be among the righteous, taught Scripture, wisdom, the Torah, and the Gospel. Notice how his name was already fixed to hers before a single breath was drawn: ʿĪsā, son of Maryam.',
      [Q('3:45'), Q('3:46'), Q('3:48')],
      {
        ref: 'Qur’an 3:45',
        arabic: 'إِذۡ قَالَتِ ٱلۡمَلَـٰٓئِكَةُ يَٰمَرۡيَمُ إِنَّ ٱللَّهَ يُبَشِّرُكِ بِكَلِمَةٖ مِّنۡهُ ٱسۡمُهُ ٱلۡمَسِيحُ عِيسَى ٱبۡنُ مَرۡيَمَ وَجِيهٗا فِي ٱلدُّنۡيَا وَٱلۡأٓخِرَةِ وَمِنَ ٱلۡمُقَرَّبِينَ',
        english: '“O Maryam, indeed God gives you good tidings of a Word from Him, whose name will be the Messiah, ʿĪsā son of Maryam, honoured in this world and the Hereafter.”',
      },
      'Phir woh elaan aaya jisne unke kamre ke ird-gird itihaas ko hamesha ke liye badal diya. Farishton ne kaha: Ae Maryam, beshak Allah tumhein Apni taraf se ek Kalime ki khushkhabri deta hai; uska naam Maseeh, ʿĪsā ibn-e-Maryam hoga, duniya aur aakhirat mein izzat wala aur Allah ke qareeb kiye gaye logon mein se. Unhon ne bachche ke wajood mein aane se pehle hi yeh bhi bata diya ki woh paalne se bhi logon se baat karega aur poori umr mein bhi, aur nek logon mein hoga, jise Kitaab, hikmat, Tawrāt aur Injīl sikhayi jayegi. Ghaur kijiye ki ek bhi saans lene se pehle uska naam maa ke naam se jod diya gaya tha: ʿĪsā, Maryam ka beta.',
    ),
    scene(
      'm2-question',
      'maryam-chosen.png',
      'Dark stone arches and a veiled black silhouette seated beside a quiet shaft of light',
      'No man has touched me',
      'She listened to the entire honour, Messiah, brought near, speaking in the cradle, and then asked the one honest question any human being in a locked chamber would ask. My Lord, she said, how shall I have a child when no human being has ever touched me? She did not rebel, and she did not doubt God’s power; she simply stood inside the laws God Himself had written for human bodies and asked how this could come to pass. In the Qur’an, sincere bewilderment before God is never punished. It is answered.',
      [Q('3:47')],
      {
        ref: 'Qur’an 3:47',
        arabic: 'قَالَتۡ رَبِّ أَنَّىٰ يَكُونُ لِي وَلَدٞ وَلَمۡ يَمۡسَسۡنِي بَشَرٞۖ قَالَ كَذَٰلِكِ ٱللَّهُ يَخۡلُقُ مَا يَشَآءُۚ إِذَا قَضَىٰٓ أَمۡرٗا فَإِنَّمَا يَقُولُ لَهُۥ كُن فَيَكُونُ',
        english: '“She said: My Lord, how can I have a child when no man has touched me? He said: Thus is God; He creates what He wills. When He decrees a matter, He only says to it: Be, and it is.”',
      },
      'Unhon ne yeh poori izzat bhari khabar suni — Maseeh, Allah ke qareeb, paalne mein bolne wala — aur phir woh ek sachcha sawaal poocha jo ek band hujre mein koi bhi insaan poochhta. Unhon ne kaha: Mere Rabb, mere haan bachcha kaise hoga jabki mujhe kisi insaan ne chhua tak nahi? Unhon ne bagawat nahi ki, aur na hi Allah ki qudrat par shaq kiya; woh bas unhi niyamon ke andar khadi thin jo Allah ne khud insaani jism ke liye likhe the, aur poochh rahi thin ki yeh kaise poora hoga. Qur’an mein Allah ke saamne ki gayi sachchi hairat ko kabhi saza nahi milti. Use jawaab milta hai.',
    ),
    scene(
      'm2-decree',
      'maryam-tidings.png',
      'Moonlight cutting across an empty stone floor beside a quiet prayer cloth',
      'Be, and it is',
      'The reply did not offer a physical explanation. It pointed higher than cause and effect: Thus is God; He creates what He wills. When He decrees a matter, He only says to it: Be, and it is. Later in the same surah, God settles every debate around ʿĪsā’s origin in one sentence that links two prophets across all of human time: Indeed, the likeness of ʿĪsā before God is like the likeness of Ādam, He created him from dust, then said to him, Be, and he was. If creation could begin with neither father nor mother once, it could surely begin with a mother alone.',
      [Q('3:47'), Q('3:59')],
      {
        ref: 'Qur’an 3:59',
        arabic: 'إِنَّ مَثَلَ عِيسَىٰ عِندَ ٱللَّهِ كَمَثَلِ ءَادَمَۖ خَلَقَهُۥ مِن تُرَابٖ ثُمَّ قَالَ لَهُۥ كُن فَيَكُونُ',
        english: '“Indeed, the example of ʿĪsā before God is like that of Ādam: He created him from dust, then said to him: Be, and he was.”',
      },
      'Jawaab mein koi jismani wajah nahi samjhayi gayi. Usne sabab aur nateeje se bhi upar ishara kiya: Allah isi tarah karta hai; Woh jo chahta hai paida karta hai. Jab Woh kisi baat ka faisla kar leta hai, toh bas us se kehta hai: Ho ja, aur woh ho jaati hai. Usi surah mein aage chalkar, Allah ʿĪsā ki paidaish par har behas ko ek hi jumle mein khatam kar deta hai jo saare insaani waqt ke do nabiyon ko jodta hai: Beshak Allah ke nazdeek ʿĪsā ki misaal Ādam ki tarah hai — Usne unhein mitti se banaya, phir unse kaha: Ho ja, aur woh ho gaye. Agar paidaish ek baar bina maa aur bina baap ke shuru ho sakti hai, toh woh sirf ek maa se toh zaroor shuru ho sakti hai.',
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
      'When Surah Maryam opens her story at verse sixteen, it does not open in a crowded hall. It opens with her stepping away from everyone she knew: And mention in the Book, Maryam, when she withdrew from her family to an eastern place. Distance comes before revelation here. Away from voices, away from familiar eyes, she sought solitude for worship and privacy in a direction facing the first light. Almost every turning point in this surah happens far from applause, on bare ground where no witness stands except God.',
      [Q('19:16')],
      {
        ref: 'Qur’an 19:16',
        arabic: 'وَٱذۡكُرۡ فِي ٱلۡكِتَٰبِ مَرۡيَمَ إِذِ ٱنتَبَذَتۡ مِنۡ أَهۡلِهَا مَكَانٗا شَرۡقِيّٗا',
        english: '“And mention in the Book, Maryam, when she withdrew from her people to an eastern place.”',
      },
      'Jab Surah Maryam aayat solah par unki kahani shuru karti hai, toh woh kisi bhari hui mehfil se shuru nahi hoti. Woh unke har jaan-ne wale se door jaane se shuru hoti hai: Aur is Kitaab mein Maryam ka zikr kijiye, jab woh apne ghar walon se alag hokar mashriq ki taraf ek jagah chali gayin. Yahan wahi se pehle doori aati hai. Aawaazon se door, jaani-pehchani nazron se door, unhon ne ibadat aur tanhai ke liye ek aisi simt mein sukoon dhoondha jahan pehli roshni aati hai. Is surah ka lagbhag har bada mod taaliyon se door, us khaali zameen par aata hai jahan Allah ke siwa koi gawaah nahi hota.',
    ),
    scene(
      'm3-screen',
      'maryam-veil.png',
      'A heavy linen curtain in a stone room with a veiled black shadow behind it and warm light crossing the floor',
      'A screen',
      'Even in solitude she drew a curtain between herself and the outside world: she took a screen, a ḥijāb, to veil herself from them. Then into that screened quietness God sent His Spirit, whom Ibn Kathīr identifies in commentary on this verse as the angel Jibrīl, taking the form before her eyes of a complete, well-proportioned human being. Imagine the terror of a young woman locked behind a cloth in deliberate modesty, looking up and finding an unknown man standing inside her sanctuary.',
      [Q('19:17'), { work: 'Tafsīr Ibn Kathīr', loc: 'on 19:17', degree: 'tafsir' }],
      {
        ref: 'Qur’an 19:17',
        arabic: 'فَٱتَّخَذَتۡ مِن دُونِهِمۡ حِجَابٗا فَأَرۡسَلۡنَآ إِلَيۡهَا رُوحَنَا فَتَمَثَّلَ لَهَا بَشَرٗا سَوِيّٗا',
        english: '“And she took a screen between herself and them. Then We sent to her Our Spirit, and he took the likeness of a well-proportioned man.”',
      },
      'Tanhai mein bhi unhon ne apne aur baahar ki duniya ke beech ek parda daal liya: unhon ne logon se alag hone ke liye ek parda, yaani ḥijāb le liya. Phir us parde se dhaki khamoshi mein Allah ne Apni Rooh ko bheja, jise Ibn Kathīr is aayat ki tafseer mein farishta Jibrīl batate hain, jo unki aankhon ke saamne ek poore, barabar insaan ke roop mein aaye. Zara us ghabrahat ke lamhe ko sochiye: ek jawaan aurat jo jaan-boojh kar haya aur parde ke peeche band baithi hai, aur upar dekhti hai toh apne hujre ke andar ek anjaan aadmi ko khada paati hai.',
    ),
    scene(
      'm3-refuge',
      'maryam-veil.png',
      'Linen curtain shadowed in stone arches with a single golden shaft of light across bare floor',
      'The Most Merciful',
      'She had no weapon in her hands and no family within reach of a shout. Yet her very first reflex showed what lived deepest in her heart: Indeed, I seek refuge in the Most Merciful from you, if you are one who fears God. She spoke the name al-Raḥmān, placing God between herself and the stranger, and appealed to his conscience before anything else. The visitor did not prolong her fear for a single instant: I am only a messenger of your Lord, sent to bestow upon you a pure boy.',
      [Q('19:18'), Q('19:19')],
      {
        ref: 'Qur’an 19:18',
        arabic: 'قَالَتۡ إِنِّيٓ أَعُوذُ بِٱلرَّحۡمَٰنِ مِنكَ إِن كُنتَ تَقِيّٗا',
        english: '“She said: Indeed, I seek refuge in the Most Merciful from you, if you fear God.”',
      },
      'Unke haath mein koi hathiyar nahi tha aur itni door tak koi parivaar nahi tha jo ek awaaz par pahunch sake. Phir bhi unke dil ka pehla jawaab batata hai ki unke dil mein sabse gehre kya basa tha: Beshak, main tumse sabse zyada meharban Rabb, yaani al-Raḥmān ki panah maangti hoon, agar tum Allah se darne wale ho. Unhon ne al-Raḥmān ka naam liya, apne aur us ajnabi ke beech Allah ko laakar rakh diya, aur har baat se pehle uske zameer ko pukara. Aane wale ne ek pal ke liye bhi unka darr badhne nahi diya: Main toh sirf tumhare Rabb ka bheja hua ek farishta hoon, taaki tumhein ek paakeeza beta ata karoon.',
    ),
    scene(
      'm3-chaste',
      'maryam-chosen.png',
      'Dark vaulted chamber, a single window beam touching a woven prayer mat beside a shadowed figure',
      'Nor was I unchaste',
      'Her words returned with the same stunned truthfulness, sharper now because she was looking at the messenger directly: How can I have a boy when no human has touched me, and I have never been unchaste? He answered cleanly: Thus it shall be; your Lord says, It is easy for Me, and We will make him a sign to humankind and a mercy from Us, and it is a matter already decreed. A child who would be both a sign to the world and a weight upon his mother until the world finally understood.',
      [Q('19:20'), Q('19:21')],
      {
        ref: 'Qur’an 19:21',
        arabic: 'قَالَ كَذَٰلِكِ قَالَ رَبُّكِ هُوَ عَلَيَّ هَيِّنٞۖ وَلِنَجۡعَلَهُۥٓ ءَايَةٗ لِّلنَّاسِ وَرَحۡمَةٗ مِّنَّاۚ وَكَانَ أَمۡرٗا مَّقۡضِيّٗا',
        english: '“He said: Thus it will be; your Lord says, It is easy for Me, and We will make him a sign to the people and a mercy from Us. It is a matter decreed.”',
      },
      'Unke lafz phir usi hairat bhari sachai ke saath laute, aur ab aur bhi teekhe kyunki woh seedha paigham laane wale ko dekh rahi thin: Mere haan ladka kaise ho sakta hai jabki mujhe kisi insaan ne chhua nahi, aur main kabhi badkaar nahi rahi? Farishte ne bilkul saaf jawaab diya: Baat aisi hi hogi; tumhare Rabb ne farmaya hai ki yeh Mere liye bahut aasan hai, aur Hum ise logon ke liye ek nishani aur Apni taraf se ek rehmat banayenge, aur yeh aisa faisla hai jo pehle hi ho chuka hai. Ek aisa bachcha jo duniya ke liye ek nishani bhi hoga, aur jab tak duniya baat samajh na le, apni maa ke liye ek bhaari zimmedari bhi.',
    ),
    scene(
      'm3-conceive',
      'maryam-east.png',
      'Lonely dark rocky road winding east toward a dim amber streak on the horizon',
      'A remote place',
      'The Qur’an treats the moment of conception with brief, guarded reverence: elsewhere in the Book it says only that she guarded her chastity and We breathed into it of Our Spirit; and here in Surah Maryam, a single verse steps straight from the decree to her second departure: So she conceived him, and withdrew with him to a remote place. Not merely an eastern room now, near her kin, but a distant place far out where nobody could watch, whisper, or measure what God was building in silence.',
      [Q('19:22'), Q('21:91'), Q('66:12')],
      {
        ref: 'Qur’an 19:22',
        arabic: 'فَحَمَلَتۡهُ فَٱنتَبَذَتۡ بِهِۦ مَكَانٗا قَصِيّٗا',
        english: '“So she conceived him, and she withdrew with him to a remote place.”',
      },
      'Qur’an hamal theherne ke is lamhe ko bade adab aur chhote lafzon mein samet-ta hai: Kitaab mein doosri jagah sirf itna aata hai ki unhon ne apni paakeezgi ki hifazat ki aur Humne usmein Apni Rooh phoonk di; aur yahan Surah Maryam mein ek hi aayat faisle se seedha unke doosre safar par chalti hai: Toh unhein hamal thehra, aur woh use lekar ek bahut door ki jagah chali gayin. Ab yeh apne ghar walon ke paas mashriq ka kamra nahi tha, balki ek aisi door ki jagah jahan koi dekh na sake, koi sargoshi na kar sake, aur koi andaza na laga sake ki Allah khamoshi mein kya rach raha hai.',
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
      'No woman in the Qur’an is quoted in a moment more bare than Maryam under the date palm. The pains of childbirth drove her against the rough trunk of a palm tree, utterly alone, carrying both physical agony and the terror of what awaited her when she walked back into town with an infant in her arms. She broke down and wished not for comfort, not for applause, not even for vindication, she wished for erasure: Oh, would that I had died before this and had become a thing forgotten, completely forgotten.',
      [Q('19:23')],
      {
        ref: 'Qur’an 19:23',
        arabic: 'فَأَجَآءَهَا ٱلۡمَخَاضُ إِلَىٰ جِذۡعِ ٱلنَّخۡلَةِ قَالَتۡ يَٰلَيۡتَنِي مِتُّ قَبۡلَ هَٰذَا وَكُنتُ نَسۡيٗا مَّنسِيّٗا',
        english: '“And the pains of childbirth drove her to the trunk of a palm tree. She said: Oh, I wish I had died before this and was a thing forgotten, utterly forgotten.”',
      },
      'Qur’an mein kisi aurat ke alfaaz us pal se zyada khule aur sachche kahin nahi aate jitna Maryam ke khajoor ke ped ke neeche aate hain. Paidaish ki dard unhein ek khajoor ke ped ke sukhe tane ke paas le aayi, bilkul akeli, jahan unhein jism ki peeda ke saath is baat ka bhi khauf tha ki jab woh goad mein ek bachcha liye shahar lautengi toh kya hoga. Woh toot gayin aur unhon ne kisi aaraam ke liye nahi, kisi taali ke liye nahi, yahan tak ki apni safai ke liye bhi nahi — bas mit jaane ki dua maangi: Kaash main isse pehle mar gayi hoti aur bilkul bhooli hui, sabke dil se mita di gayi hoti.',
    ),
    scene(
      'm4-stream',
      'maryam-stream.png',
      'Thick dark brushstrokes hinting at a palm root where a narrow stream of water catches amber starlight',
      'A stream beneath you',
      'She wanted to vanish, and heaven answered her with ground water and kindness. A voice called to her from beneath her: Do not grieve; your Lord has already set beneath you a stream. Ibn Kathīr records two views among early commentators on who spoke those words, either Jibrīl calling up from lower down the slope, or the newborn ʿĪsā himself, while the verse leaves the speaker hidden so the focus stays on the care itself. Before a single defence is spoken to a crowd, God first tends to the mother’s thirst and grief.',
      [Q('19:24'), { work: 'Tafsīr Ibn Kathīr', loc: 'on 19:24', degree: 'tafsir' }],
      {
        ref: 'Qur’an 19:24',
        arabic: 'فَنَادَىٰهَا مِن تَحۡتِهَآ أَلَّا تَحۡزَنِي قَدۡ جَعَلَ رَبُّكِ تَحۡتَكِ سَرِيّٗا',
        english: '“Then he called to her from beneath her: Do not grieve; your Lord has provided beneath you a stream.”',
      },
      'Woh mit jaana chahti thin, aur aasman ne unhein zameen ke paani aur meharbani se jawaab diya. Unke neeche se ek aawaaz ne unhein pukara: Gham mat karo; tumhare Rabb ne tumhare neeche ek chashma baha diya hai. Ibn Kathīr batate hain ki shuruati aalimon ke beech do raay thin ki woh lafz kisne kahe — ya toh dhalan ke neeche se Jibrīl ne awaz di, ya khud navzaat ʿĪsā ne — jabki aayat bolne wale ka naam chhupa kar rakhti hai taaki poora dhyan sirf is khayal rakhne par rahe. Kisi bheed ke saamne ek bhi safai bole jaane se pehle, Allah sabse pehle maa ki pyaas aur unke dukh ki khabar leta hai.',
    ),
    scene(
      'm4-shake',
      'maryam-palm.png',
      'The tall rugged trunk of a palm at night in pale moonlight over dark sand',
      'Shake the trunk',
      'Then comes a quiet instruction that reveals how mercy works: And shake toward yourself the trunk of the palm tree; it will drop upon you ripe, fresh dates. Think of a palm trunk, thick, rooted, unmoving even in desert wind, and a woman who has just given birth alone on dark earth. She could never dislodge dates from that height by muscle. Yet she is still asked to reach out and pull. Effort belongs to the human hand; the harvest belongs to God.',
      [Q('19:25')],
      {
        ref: 'Qur’an 19:25',
        arabic: 'وَهُزِّيٓ إِلَيۡكِ بِجِذۡعِ ٱلنَّخۡلَةِ تُسَٰقِطۡ عَلَيۡكِ رُطَبٗا جَنِيّٗا',
        english: '“And shake toward you the trunk of the palm tree; it will drop upon you ripe, fresh dates.”',
      },
      'Phir ek shant si hidayat aati hai jo dikhati hai ki rehmat kaise kaam karti hai: Aur khajoor ke tane ko apni taraf hilaao; woh tum par taazi, paki hui khajoorein gira dega. Ek khajoor ke ped ke tane ka khayal kijiye — mota, gehri jadon wala, jo registan ki hawa mein bhi nahi hilta — aur ek aisi aurat jisne abhi khaali zameen par akele ek bachche ko janam diya hai. Woh apni taaqat se itni oonchai se kabhi khajoorein nahi gira sakti thin. Phir bhi unse haath badha kar koshish karne ko kaha jaata hai. Mehnat insaan ke haath ki hoti hai; phal Allah ki taraf se aata hai.',
    ),
    scene(
      'm4-comfort',
      'maryam-dates.png',
      'Muted dark oil painting of ripe amber dates resting on coarse cloth beside an earthen cup under a palm trunk',
      'Cool your eye',
      'And look at the next three commands before she is asked to take a single step back toward her people: So eat, and drink, and cool your eye. In Arabic, cooling the eye means tears drying into deep, settled peace. There is no haste in God’s mercy. Before the slander begins, before a town stares at the child in her arms, she is told to sit beside the stream, taste fresh dates, drink clear water, and let her frightened heart grow still.',
      [Q('19:26')],
      {
        ref: 'Qur’an 19:26',
        arabic: 'فَكُلِي وَٱشۡرَبِي وَقَرِّي عَيۡنٗاۖ',
        english: '“So eat, and drink, and cool your eye.”',
      },
      'Aur in teen hukmon ko dekhiye jo unhein apni qaum ki taraf ek bhi qadam wapas rakhne se pehle diye jaate hain: Toh khaao, aur piyo, aur apni aankhon ko thanda karo. Arbi mein aankh thandi karne ka matlab hota hai aansuon ka ruk kar ek gehre, thehre hue sukoon mein badal jaana. Allah ki rehmat mein koi jaldi nahi hoti. Tohmatein shuru hone se pehle, poore shahar ke unki goad ke bachche ko ghoor kar dekhne se pehle, unse kaha jaata hai ki chashme ke paas baithein, taazi khajoorein chakhein, saaf paani piyein, aur apne dare hue dil ko shaant hone dein.',
    ),
    scene(
      'm4-vow',
      'maryam-dates.png',
      'Fresh fallen dates and a dark earthenware bowl half buried in nocturnal impasto shadow',
      'A fast of silence',
      'Only after she has eaten and rested does she receive the shield she will carry into town: If you see anyone of humankind, say: Indeed I have vowed to the Most Merciful a fast, so I will not speak today to any human being. Ibn Kathīr explains that ṣawm here meant fasting from speech, a practice known among earlier peoples. She was not sent back to debate men who had already made up their minds. She was commanded to fall silent, because a child in a cradle was about to speak where a mother’s voice would never have been heard.',
      [Q('19:26'), { work: 'Tafsīr Ibn Kathīr', loc: 'on 19:26', degree: 'tafsir' }],
      {
        ref: 'Qur’an 19:26',
        arabic: 'فَإِمَّا تَرَيِنَّ مِنَ ٱلۡبَشَرِ أَحَدٗا فَقُولِيٓ إِنِّي نَذَرۡتُ لِلرَّحۡمَٰنِ صَوۡمٗا فَلَنۡ أُكَلِّمَ ٱلۡيَوۡمَ إِنسِيّٗا',
        english: '“And if you see anyone of humankind, say: I have vowed a fast to the Most Merciful, so I will not speak today to any human.”',
      },
      'Khaane aur aaraam karne ke baad hi unhein woh dhaal milti hai jise woh shahar mein lekar jaayengi: Agar tum kisi bhi insaan ko dekho toh keh dena: Beshak maine al-Raḥmān ke liye ek roze ki nazar maani hai, isliye aaj main kisi insaan se baat nahi karoongi. Ibn Kathīr samjhate hain ki yahan ṣawm ka matlab bolne se roza rakhna tha, jo pehle ke logon mein ek jaani hui baat thi. Unhein aise logon se behas karne wapas nahi bheja gaya tha jo apna mann pehle hi bana chuke the. Unhein khamosh rehne ka hukm diya gaya, kyunki paalne mein ek bachcha ab wahan bolne wala tha jahan ek maa ki aawaaz kabhi suni hi nahi jaati.',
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
      'She did not stay hidden in the valley until the years erased her name. She lifted the newborn into her arms and walked straight back to her own people, carrying him in open daylight. The verse uses four short Arabic words that carry the entire weight of her courage: fa-atat bihi qawmahā taḥmiluhu, then she brought him to her people, carrying him. Nobody had to drag her out of hiding. She walked into the gaze of a town with nothing in her arms except the truth and a vow of silence.',
      [Q('19:27')],
      {
        ref: 'Qur’an 19:27',
        arabic: 'فَأَتَتۡ بِهِۦ قَوۡمَهَا تَحۡمِلُهُۥۖ قَالُواْ يَٰمَرۡيَمُ لَقَدۡ جِئۡتِ شَيۡـٔٗا فَرِيّٗا',
        english: '“Then she brought him to her people, carrying him. They said: O Maryam, you have certainly done an unprecedented thing.”',
      },
      'Woh us waadi mein tab tak chhupi nahi rahin jab tak ki guzarte saal unka naam mita dein. Unhon ne us navzaat bachche ko apni baanhon mein uthaya aur khule din mein seedhe apne hi logon ke saamne chal padin, use sabke saamne lekar. Aayat mein chaar chhote Arbi shabd aate hain jo unki poori himmat ka bhoj uthaye hue hain: fa-atat bihi qawmahā taḥmiluhu — phir woh use lekar apni qaum ke paas aayin, use god mein uthaye hue. Kisi ko unhein chhupne ki jagah se ghasit kar baahar nahi laana pada. Woh shahar ki nazron ke saamne chal kar aayin, jahan unki baanhon mein sirf sachai aur khamoshi ki ek nazar thi.',
    ),
    scene(
      'm5-charge',
      'maryam-return.png',
      'Misty stone arches in dusk brushwork with a lone dark silhouette carrying a swaddled shadow bundle before dim figures',
      'An unprecedented thing',
      'The reaction broke before she could reach a doorway: O Maryam, you have brought a thing monstrous and unheard of. They knew her devotion in the chamber, they knew she lived behind a screen, and yet their eyes stopped at the bundle in her arms and convicted her in one breath. Elsewhere the Qur’an looks back on this hour and names the cruelty of what spread from it: for their disbelief and their speaking against Maryam a tremendous slander, buhtānan ʿaẓīman. Words spoken in haste outlived the people who uttered them.',
      [Q('19:27'), Q('4:156')],
      {
        ref: 'Qur’an 19:27',
        arabic: 'فَأَتَتۡ بِهِۦ قَوۡمَهَا تَحۡمِلُهُۥۖ قَالُواْ يَٰمَرۡيَمُ لَقَدۡ جِئۡتِ شَيۡـٔٗا فَرِيّٗا',
        english: '“They said: O Maryam, you have certainly brought a thing monstrous and unprecedented.”',
      },
      'Unke kisi chaukhat tak pahunchne se pehle hi shor uth khada hua: Ae Maryam, tumne toh ek behad anokha aur bhari kaam kar daala hai. Log hujre mein unki ibadat jaante the, jaante the ki woh parde ke peeche rehti thin — aur phir bhi unki nazrein unki baanhon ke bachche par ruk gayin aur ek hi saans mein unhein doshi thehra diya. Qur’an doosri jagah is ghadi par laut-ta hai aur isse phailne wali berahmi ka naam leta hai: unke inkaar ki wajah se aur Maryam par ek bahut bada jhootha ilzam — buhtānan ʿaẓīman — lagane ki wajah se. Jaldbaazi mein kahe gaye lafz unhein bolne walon se kahin zyada waqt tak zinda rahe.',
    ),
    scene(
      'm5-harun',
      'maryam-return.png',
      'Distant featureless standing silhouettes emerging out of heavy dusk fog beneath half-suggested arches',
      'O sister of Hārūn',
      'Then they pressed closer with her family’s good name: O sister of Hārūn, your father was not a wicked man, nor was your mother unchaste. Centuries later in Najrān, people asked al-Mughīrah ibn Shuʿbah how Maryam could be called sister of Hārūn when Mūsā’s brother lived generations earlier. Al-Mughīrah brought the question back to the Prophet in Medina, as recorded in Ṣaḥīḥ Muslim, and the Prophet answered plainly: they used to name themselves after their prophets and the righteous before them. Her people were holding up a lineage of honour to shame her against it.',
      [Q('19:28'), { work: 'Ṣaḥīḥ Muslim', loc: '2135', degree: 'sahih' }],
      {
        ref: 'Qur’an 19:28',
        arabic: 'يَـٰٓأُخۡتَ هَٰرُونَ مَا كَانَ أَبُوكِ ٱمۡرَأَ سَوۡءٖ وَمَا كَانَتۡ أُمُّكِ بَغِيّٗا',
        english: '“O sister of Hārūn, your father was not a man of evil, nor was your mother unchaste.”',
      },
      'Phir unhon ne unke khandan ke nek naam ka vaasta dekar unhein aur ghera: Ae Hārūn ki behan, na tumhara baap koi bura insaan tha aur na hi tumhari maa badkaar thin. Sadiyon baad Najrān mein logon ne al-Mughīrah ibn Shuʿbah se poocha ki Maryam ko Hārūn ki behan kaise kaha ja sakta hai jabki Mūsā ke bhai Hārūn kai peedhiyon pehle guzar chuke the. Al-Mughīrah yeh sawaal Madinah mein Allah ke Rasool ke paas le gaye, jaisa ki Ṣaḥīḥ Muslim mein darj hai, aur Nabi ne seedha jawaab diya: woh log apne nabiyon aur apne se pehle guzre nek logon ke naam par apne naam rakha karte the. Unki qaum unhein sharminda karne ke liye unke khandan ki izzat ko unke saamne rakh rahi thi.',
    ),
    scene(
      'm5-gesture',
      'maryam-point.png',
      'Dark stone courtyard oil painting where a flat black veiled silhouette stands silently pointing toward an empty woven cradle',
      'She pointed',
      'No word crossed her lips. She did not raise her voice to clear her father’s memory, and she did not argue theology with a courtyard shouting at her in twilight. Faithful to the fast of silence she had been taught beside the palm tree, she answered every accusation with one quiet motion of her hand: she pointed toward him. It was complete surrender of her own defence into the hands of God, letting a newborn child carry a witness that no adult speech could force them to accept.',
      [Q('19:29')],
      {
        ref: 'Qur’an 19:29',
        arabic: 'فَأَشَارَتۡ إِلَيۡهِۖ قَالُواْ كَيۡفَ نُكَلِّمُ مَن كَانَ فِي ٱلۡمَهۡدِ صَبِيّٗا',
        english: '“So she pointed to him. They said: How can we speak to one who is in the cradle, a child?”',
      },
      'Unke honthon se ek lafz bhi bahar nahi nikla. Unhon ne apne baap ki yaad ko saaf karne ke liye apni aawaaz oonchi nahi ki, aur shaam ke waqt chillaate hue aangan se unhon ne koi behas nahi ki. Khajoor ke ped ke paas sikhaye gaye khamoshi ke roze par qayam rehte hue, unhon ne har ilzam ka jawaab apne haath ke ek shant ishaare se diya: unhon ne us bachche ki taraf ishara kar diya. Yeh apni poori safai ko Allah ke haath mein saump dena tha — ek navzaat bachche ko ek aisi gawahi dene dena jise kisi bade insaan ki bhasha kabhi unse manwa nahi sakti thi.',
    ),
    scene(
      'm5-cradle',
      'maryam-point.png',
      'Warm lamp light illuminating woven cradle linen beside dark shadowed stone arches',
      'In the cradle',
      'The courtyard read her silence as mockery: How can we speak to one who is still an infant in the cradle? Ibn Kathīr notes that their anger reached its edge right at that question, they felt insulted being referred to a baby who could not yet form a syllable. Yet without knowing it, they had just asked the exact question that invited the miracle. Every ordinary defense was closed. Every human witness had turned away. Only then did the cradle move.',
      [Q('19:29'), { work: 'Tafsīr Ibn Kathīr', loc: 'on 19:29', degree: 'tafsir' }],
      {
        ref: 'Qur’an 19:29',
        arabic: 'فَأَشَارَتۡ إِلَيۡهِۖ قَالُواْ كَيۡفَ نُكَلِّمُ مَن كَانَ فِي ٱلۡمَهۡدِ صَبِيّٗا',
        english: '“They said: How can we speak to one who is in the cradle, a child?”',
      },
      'Aangan ne unki khamoshi ko ek mazaak samjha: Hum us se kaise baat karein jo abhi paalne mein ek bachcha hai? Ibn Kathīr batate hain ki isi sawaal par unka gussa apni had tak pahunch gaya — unhein laga ki ek aise bachche ki taraf ishara karke unka mazaak udaya ja raha hai jo abhi ek shabd bhi nahi bol sakta. Lekin bina jaane, unhon ne abhi wahi sawaal pooch liya tha jisne mojize ko bulaya tha. Har aam safai band ho chuki thi. Har insaani gawaah munh mod chuka tha. Tab jaakar paalne mein halchal hui.',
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
      'In both Ṣaḥīḥ al-Bukhārī and Ṣaḥīḥ Muslim, the Prophet told his companions that none spoke in the cradle except three, and the first of them was ʿĪsā son of Maryam. Look at the very first word that crossed the infant’s lips when an angry crowd looked down at his mother. He did not open with anger, and he did not claim divinity. He said: Indeed, I am the servant of God, He has given me the Scripture and made me a prophet. Before defending Maryam’s honour to men, he settled who he himself belonged to before God.',
      [Q('19:30'), { work: 'Ṣaḥīḥ al-Bukhārī', loc: '3436', degree: 'sahih' }, { work: 'Ṣaḥīḥ Muslim', loc: '2550', degree: 'sahih' }],
      {
        ref: 'Qur’an 19:30',
        arabic: 'قَالَ إِنِّي عَبۡدُ ٱللَّهِ ءَاتَىٰنِيَ ٱلۡكِتَٰبَ وَجَعَلَنِي نَبِيّٗا',
        english: '“He said: Indeed, I am the servant of God. He has given me the Scripture and made me a prophet.”',
      },
      'Ṣaḥīḥ al-Bukhārī aur Ṣaḥīḥ Muslim dono mein, Nabi ne apne saathiyon se farmaya ki paalne mein sirf teen bachchon ne baat ki, aur unmein sabse pehle Maryam ke bete ʿĪsā the. Zara us sabse pehle lafz ko dekhiye jo us navzaat ke honthon se nikla jab ek gusse se bhari bheed uski maa ko neeche ghoor rahi thi. Usne gusse se shuruat nahi ki, aur na hi khudai ka daawa kiya. Usne kaha: Beshak, main Allah ka banda hoon; Usne mujhe kitaab di hai aur mujhe nabi banaya hai. Logon ke saamne Maryam ki izzat bachane se pehle, usne yeh tay kar diya ki Allah ke saamne woh khud kaun hai.',
    ),
    scene(
      'm6-mother',
      'maryam-cradle.png',
      'Soft amber light falling onto coarse linen wraps inside a shadowed cradle in dark stone stillness',
      'Dutiful to my mother',
      'Then the infant unfolded his entire life in four quiet measures: He has made me blessed wherever I may be, and enjoined upon me prayer and charity as long as I remain alive, and dutiful to my mother, and He has not made me a wretched tyrant. Hear that phrase inside the courtyard where her name was just dragged through dust: barran bi-wālidatī, dutiful and tender toward my mother. He did not need to preach a sermon about her innocence. Naming her dignity as a divine duty placed upon a prophet cleared the air in one sentence.',
      [Q('19:31'), Q('19:32')],
      {
        ref: 'Qur’an 19:32',
        arabic: 'وَبَرَّۢا بِوَٰلِدَتِي وَلَمۡ يَجۡعَلۡنِي جَبَّارٗا شَقِيّٗا',
        english: '“And dutiful to my mother, and He has not made me a wretched tyrant.”',
      },
      'Phir us bachche ne chaar shant baaton mein apni poori zindagi khol di: Usne mujhe jahan bhi main rahoon barkat wala banaya hai, aur mujh par jab tak main zinda rahoon namaaz aur zakaat farz ki hai, aur apni maa ke saath nek sulook karne wala banaya hai, aur mujhe ek badbakht sarkash nahi banaya. Us aangan mein jahan abhi unki maa ka naam mitti mein ghasita gaya tha, yeh lafz suniye: barran bi-wālidatī — apni maa ke liye naram aur wafadaar. Use unki begunahi par koi lamba bhashan dene ki zaroorat nahi padi. Ek nabi par apni maa ke adab ko farz batana hi poori fiza ko ek hi jumle mein saaf kar gaya.',
    ),
    scene(
      'm6-peace',
      'maryam-sanctuary.png',
      'Loose misty hills at early dawn with faint amber horizon and calm water shimmering below',
      'Peace upon me',
      'His speech from the cradle closes on three stations that belong to every human soul, spoken here without fear: And peace be upon me the day I was born, and the day I die, and the day I am raised alive. The very birth that had terrified Maryam beside a palm trunk, the death that closes every earthly road, and the rising on the Last Day, all three are wrapped inside peace from the beginning. And with that declaration, the mother who stayed silent in the courtyard was vindicated without ever breaking her vow.',
      [Q('19:33')],
      {
        ref: 'Qur’an 19:33',
        arabic: 'وَٱلسَّلَٰمُ عَلَيَّ يَوۡمَ وُلِدتُّ وَيَوۡمَ أَمُوتُ وَيَوۡمَ أُبۡعَثُ حَيّٗا',
        english: '“And peace is upon me the day I was born, and the day I die, and the day I am raised alive.”',
      },
      'Paalne se uski baat har insaan ki zindagi ke teen bade padaavon par khatam hoti hai, bina kisi dar ke: Aur mujh par salaam hai jis din main paida hua, aur jis din main maroonga, aur jis din main phir se zinda uthaya jaaoonga. Wahi paidaish jisne khajoor ke tane ke paas Maryam ko dara diya tha, wahi maut jo har duniyawi safar khatam karti hai, aur aakhiri din uthna — yeh teeno shuru se hi salaam ke andar lapet diye gaye. Aur is ailaan ke saath, woh maa jo aangan mein khamosh khadi rahin, apni nazar tode bina hi sachchi sabit ho gayin.',
    ),
    scene(
      'm6-truth',
      'maryam-cradle.png',
      'A corner of a wooden cradle and rolled parchment scrolls resting in deep nocturnal shadow',
      'Word of truth',
      'Immediately after recording the child’s voice, Surah Maryam steps back and draws a boundary against every distortion centuries later: That is ʿĪsā, the son of Maryam, the statement of truth about which they are in dispute. It is not befitting for God to take a son; exalted is He! When He decrees a matter, He only says to it: Be, and it is. Both slander against the mother and exaggeration around the son fall before the same straight line: God is my Lord and your Lord, so worship Him, that is a straight path.',
      [Q('19:34'), Q('19:35'), Q('19:36')],
      {
        ref: 'Qur’an 19:34',
        arabic: 'ذَٰلِكَ عِيسَى ٱبۡنُ مَرۡيَمَۖ قَوۡلَ ٱلۡحَقِّ ٱلَّذِي فِيهِ يَمۡتَرُونَ',
        english: '“That is ʿĪsā, the son of Maryam, the word of truth about which they dispute.”',
      },
      'Bachche ke alfaaz likhne ke fauran baad, Surah Maryam ek qadam peeche hat-ti hai aur sadiyon baad aane wali har ghalat baat ke aage ek had kheench deti hai: Yahi hain Maryam ke bete ʿĪsā — sachai ki woh baat jiske baare mein yeh log jhagad rahe hain. Allah ke laayaq nahi ki Woh koi beta banaye; Woh Paak hai! Jab Woh kisi baat ka faisla kar leta hai, toh bas use kehta hai: Ho ja, aur woh ho jaati hai. Maa par ilzam bhi, aur bete ke baare mein had se aage badh jaana bhi — dono ek hi seedhi baat ke saamne gir jaate hain: Allah mera bhi Rabb hai aur tumhara bhi Rabb hai, isliye Usi ki ibadat karo; yahi seedha rasta hai.',
    ),
    scene(
      'm6-shelter',
      'maryam-sanctuary.png',
      'Elevated misty hills catching early morning light above a still flowing stream',
      'High ground',
      'Neither Surah al-Nisāʾ nor Surah al-Muʾminūn leaves mother and son wandering in danger after that day. One verse clarifies that ʿĪsā was a messenger of God, His word cast to Maryam, and a spirit created by Him, warning people not to go beyond truth in religion. The other gives them a quiet refuge in a single line: And We made the son of Maryam and his mother a sign, and We sheltered them upon high ground, having settled shelter and flowing water. Ibn Kathīr notes commentators differed on which elevated land it was, Damascus, Ramla, Jerusalem, or Egypt, and the Qur’an leaves the city unnamed so only their safety stays in view.',
      [Q('23:50'), Q('4:171'), { work: 'Tafsīr Ibn Kathīr', loc: 'on 23:50', degree: 'tafsir' }],
      {
        ref: 'Qur’an 23:50',
        arabic: 'وَجَعَلۡنَا ٱبۡنَ مَرۡيَمَ وَأُمَّهُۥٓ ءَايَةٗ وَءَاوَيۡنَٰهُمَآ إِلَىٰ رَبۡوَةٖ ذَاتِ قَرَارٖ وَمَعِينٖ',
        english: '“And We made the son of Maryam and his mother a sign, and sheltered them upon high ground with settled comfort and flowing water.”',
      },
      'Na toh Surah al-Nisāʾ aur na hi Surah al-Muʾminūn us din ke baad maa aur bete ko khatre mein bhatakta chhodti hain. Ek aayat saaf karti hai ki ʿĪsā Allah ke Rasool the, Uska kalimah jo Maryam ki taraf bheja gaya, aur Uski taraf se paida ki gayi ek rooh the, aur logon ko deen mein had se aage na badhne ki chetavni deti hai. Doosri surah ek hi jumle mein unhein ek shaant panaah de deti hai: Aur Humne Maryam ke bete aur unki maa ko ek nishani banaya, aur unhein ek oonchi jagah par panaah di jahan theherne ki jagah aur behta hua saaf paani tha. Ibn Kathīr batate hain ki aalimon ke beech raay alag-alag thi ki woh oonchi zameen kaun-si thi — Dimashq, Ramlah, Jerusalem, ya Misr — aur Qur’an shahar ka naam ankaha chhod deta hai taaki sirf unki hifazat nazar ke saamne rahe.',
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
      'Later surahs return to Maryam not to add more marvels, but to ground the marvels firmly inside human life. In Surah al-Māʾidah, God addresses every myth built around mother and son with one plain sentence of earth and bread: The Messiah, son of Maryam, was no more than a messenger, messengers had passed away before him, and his mother was a woman of steadfast truth, ṣiddīqah; they both used to eat food. Hunger, daily bread, mortality, and truthfulness: her greatness never removed her from human clay. It proved what human clay can carry when it remains true.',
      [Q('5:75'), Q('4:171')],
      {
        ref: 'Qur’an 5:75',
        arabic: 'مَّا ٱلۡمَسِيحُ ٱبۡنُ مَرۡيَمَ إِلَّا رَسُولٞ قَدۡ خَلَتۡ مِن قَبۡلِهِ ٱلرُّسُلُ وَأُمُّهُۥ صِدِّيقَةٞۖ كَانَا يَأۡكُلَانِ ٱلطَّعَامَۗ',
        english: '“The Messiah, son of Maryam, was not but a messenger; messengers passed on before him. And his mother was a woman of truth; they both used to eat food.”',
      },
      'Baad ki surahein Maryam ki taraf aur zyada karishme jodne ke liye nahi, balki un karishmon ko mazbooti se insaani zindagi ke andar utarne ke liye laut-ti hain. Surah al-Māʾidah mein Allah maa aur bete ke ird-gird gadhi har kahani ka jawaab zameen aur roti ke ek seedhe jumle se deta hai: Maryam ke bete Masīḥ toh bas ek rasool the, unse pehle bhi rasool guzar chuke the, aur unki maa ek sachai par qayam aurat, yaani ṣiddīqah thin — woh dono khaana khaaya karte the. Bhookh, roz ki roti, fana hona, aur sachai: unki azmat ne unhein kabhi insaani mitti se alag nahi kiya. Usne sabit kiya ki jab insaan sachcha rahe, toh woh kya-kya sambhal sakta hai.',
    ),
    scene(
      'm7-example',
      'maryam-dawn.png',
      'Soft dawn amber across a stone ledge holding a folded veil, a dried palm frond, and a small oil lamp',
      'A sign and example',
      'At the close of Surah al-Taḥrīm, God holds up two women as living models for every believer in every century, men and women together. The second is Maryam daughter of ʿImrān, remembered across three acts of constancy: she guarded her chastity, she believed deeply in the words of her Lord and His scriptures, and she was among the devoutly obedient. In Surah al-Anbiyāʾ she is joined together with her son in one word: We made her and her son a sign for the worlds. Not a relic of the past, but an enduring measure.',
      [Q('66:12'), Q('21:91')],
      {
        ref: 'Qur’an 66:12',
        arabic: 'وَمَرۡيَمَ ٱبۡنَتَ عِمۡرَٰنَ ٱلَّتِيٓ أَحۡصَنَتۡ فَرۡجَهَا فَنَفَخۡنَا فِيهِ مِن رُّوحِنَا وَصَدَّقَتۡ بِكَلِمَٰتِ رَبِّهَا وَكُتُبِهِۦ وَكَانَتۡ مِنَ ٱلۡقَٰنِتِينَ',
        english: '“And Maryam, daughter of ʿImrān, who guarded her chastity, so We breathed into it of Our Spirit, and she believed in the words of her Lord and His scriptures, and was of the devoutly obedient.”',
      },
      'Surah al-Taḥrīm ke aakhir mein Allah har zamaane ke har momin ke liye — mardon aur auraton dono ke liye — do auraton ko jeeti-jaagti misaal bana kar saamne rakhta hai. Unmein doosri ʿImrān ki beti Maryam hain, jinhein sabit-qadmi ke teen kaamon se yaad kiya gaya: unhon ne apni paakeezgi ki hifazat ki, unhon ne apne Rabb ke kalimaat aur Uski kitaabon par gehra yaqeen rakha, aur woh sachche dil se farmaabardaar rehne walon mein se thin. Surah al-Anbiyāʾ mein unhein unke bete ke saath ek hi jumle mein jod diya gaya: Humne unhein aur unke bete ko tamaam jahaanon ke liye ek nishani bana diya. Beete waqt ka koi qissa nahi, balki hamesha rehne wala ek paimana.',
    ),
    scene(
      'm7-best',
      'maryam-chosen.png',
      'Dark vaulted chamber with a veiled black silhouette kneeling quietly in stillness beside sunlit woven prayer rug',
      'Best of her world',
      'And centuries after her chamber had returned to dust, her name was spoken with tears of honour in Arabia. In Ṣaḥīḥ al-Bukhārī and Ṣaḥīḥ Muslim, ʿAlī ibn Abī Ṭālib narrated that he heard the Messenger of God say: The best of its women is Maryam daughter of ʿImrān, and the best of its women is Khadījah. Two women across two eras who stood beside revelation before anyone else understood what was being born, one carrying a child alone under a palm tree, the other wrapping a trembling prophet in Mecca.',
      [{ work: 'Ṣaḥīḥ al-Bukhārī', loc: '3432', degree: 'sahih' }, { work: 'Ṣaḥīḥ Muslim', loc: '2430', degree: 'sahih' }],
      undefined,
      'Aur sadiyon baad jab unke hujre ka waqt guzar chuka tha, Arab ki sarzameen mein unka zikr bade ehtiraam aur muhabbat ke saath kiya gaya. Ṣaḥīḥ al-Bukhārī aur Ṣaḥīḥ Muslim mein ʿAlī ibn Abī Ṭālib ne bayan kiya ki unhon ne Allah ke Rasool ko farmate hue suna: Apne daur ki khawateen mein sabse behtar ʿImrān ki beti Maryam hain, aur is daur ki khawateen mein sabse behtar Khadījah hain. Do alag-alag zamaanon ki do nek hastiyan, jo waḥy ke saath us waqt khadi rahin jab baahar koi yeh samjha bhi nahi tha ki kya aaghaz ho raha hai — ek khajoor ke ped ke neeche akeli ek bachche ko god mein liye, aur doosri Makkah mein Nabi ko chaadar odhaati hui.',
    ),
    scene(
      'm7-perfection',
      'maryam-vow.png',
      'Stone sanctuary doorway warmed by a single oil lamp while a pure black silhouette stands quietly in prayer',
      'Perfection',
      'In another sound report agreed upon by both al-Bukhārī and Muslim, Abū Mūsā al-Ashʿarī reported the Messenger of God saying: Many among men attained perfection, and none among women attained perfection except Āsiyah, the wife of Firʿawn, and Maryam, the daughter of ʿImrān. Yet even at that summit, Islam guards the boundary between love and worship. Do not exaggerate in praising me, the Prophet warned in Ṣaḥīḥ al-Bukhārī, as the Christians exaggerated regarding the son of Maryam; I am only a servant of God, so say: the servant of God and His messenger.',
      [
        { work: 'Ṣaḥīḥ al-Bukhārī', loc: '3411', degree: 'sahih' },
        { work: 'Ṣaḥīḥ Muslim', loc: '2431', degree: 'sahih' },
        { work: 'Ṣaḥīḥ al-Bukhārī', loc: '3445', degree: 'sahih' },
      ],
      undefined,
      'Ṣaḥīḥ al-Bukhārī aur Ṣaḥīḥ Muslim ki ek aur ṣaḥīḥ riwayat mein Abū Mūsā al-Ashʿarī ne bayan kiya ki Allah ke Rasool ne farmaya: Mardon mein bahut se log kamaal tak pahunche, lekin khawateen mein Firʿawn ki biwi Āsiyah aur ʿImrān ki beti Maryam ke siwa koi kamaal tak nahi pahunchi. Phir bhi is bulandi par aakar Islam muhabbat aur ibadat ke beech ki had ki hifazat karta hai. Ṣaḥīḥ al-Bukhārī mein Nabi ne taakeed farmaai: Meri taareef mein had se aage mat badh jaana, jaise pehle ke logon ne Maryam ke bete ke baare mein had paar ki; main toh sirf Allah ka ek banda hoon, isliye kaho: Allah ka banda aur Uska rasool.',
    ),
    scene(
      'm7-silence',
      'maryam-dawn.png',
      'A folded linen veil, a palm frond, and a dying oil flame on a stone prayer threshold at first light',
      'What stayed',
      'Where she spent her final years, how old she was when she died, and where her grave lies, the Book does not say, and neither did the Messenger of God. What remained is what was needed: a mother’s vow before birth, a daughter’s solitude inside a chamber, the courage to ask how without rebellion, tears beneath a palm tree, silence before slander, and the voice of a cradle. And on the Day when every human stands before God, even then her name is heard once more from heaven: O ʿĪsā, son of Maryam, remember My favour upon you and upon your mother.',
      [Q('19:16'), Q('5:110'), Q('66:12')],
      {
        ref: 'Qur’an 5:110',
        arabic: 'إِذۡ قَالَ ٱللَّهُ يَٰعِيسَى ٱبۡنَ مَرۡيَمَ ٱذۡكُرۡ نِعۡمَتِي عَلَيۡكَ وَعَلَىٰ وَٰلِدَتِكَ',
        english: '“When God will say: O ʿĪsā, son of Maryam, remember My favour upon you and upon your mother.”',
      },
      'Unhon ne apne aakhiri saal kahan guzaare, duniya se rukhsat hote waqt unki umr kya thi, aur unki aakhiri aaramgah kahan hai — yeh na Kitaab mein likha hai, aur na hi Allah ke Rasool ne bataya. Jo baaqi raha woh wahi hai jiski zaroorat thi: paidaish se pehle ek maa ki nazar, hujre ke andar ek beti ki tanhaai, bina kisi shikaayat ke yeh poochne ki sachai ki yeh kaise hoga, khajoor ke ped ke neeche ke aansu, ilzam ke saamne khamoshi, aur paalne se aayi aawaaz. Aur us din jab har insaan Allah ke saamne khada hoga, tab bhi aasman se ek baar phir unka naam liya jaayega: Ae Maryam ke bete ʿĪsā, Meri us neʿmat ko yaad karo jo Maine tum par aur tumhari maa par ata ki.',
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


export const stories: Story[] = [
  {
    id: 'yusuf',
    title: 'The Best of Stories',
    prophet: 'Yūsuf',
    arabic: 'يوسف',
    categories: ['betrayal', 'exile', 'endurance', 'mercy'],
    blurb: 'A boy, a dream, a well, and the long years of what it cost.',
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
    categories: ['endurance', 'mercy'],
    blurb: 'Pledged before her birth, spoken to in solitude, and vindicated from a cradle.',
    cover: 'maryam-palm.png',
    accent: '#9A8B7A',
    status: 'ready',
    chapters: [maryam1, maryam2, maryam3, maryam4, maryam5, maryam6, maryam7],
  },
]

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
