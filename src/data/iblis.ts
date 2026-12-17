import type { Chapter, Ref, Scene, Story } from './stories.ts'
import { verseText } from './verses.ts'

/**
 * English-first, Qur'an-only script draft for the Iblis collection.
 *
 * The narration voice is selected, but this remains staged (`status: 'soon'`)
 * until all recordings are complete and symbolic scene artwork is commissioned.
 * The placeholder image is never used by the script-preview screen.
 */

const Q = (loc: string): Ref => ({ work: 'Qur’an', loc, degree: 'quran' })
const ROMAN = [
  'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII',
  'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI', 'XXII', 'XXIII', 'XXIV',
]
const tintByBatch: [string, string][] = [
  ['#090C12', '#181923'],
  ['#090B10', '#191310'],
  ['#080B10', '#151921'],
  ['#0C0B11', '#201716'],
  ['#080B0F', '#171923'],
]

 type VerseMeaning = { loc: string; english: string }
type SceneDraft = {
  caption: string
  text: string
  refs: string[]
  verse?: VerseMeaning
}

function makeScene(chapterNo: number, sceneNo: number, draft: SceneDraft): Scene {
  const verse = draft.verse
    ? {
        ref: `Qur’an ${draft.verse.loc}`,
        arabic: verseText(draft.verse.loc) ?? '',
        english: draft.verse.english,
      }
    : undefined
  if (draft.verse && !verse?.arabic) throw new Error(`Missing Uthmani text for ${draft.verse.loc}`)
  return {
    id: `iblis-${chapterNo}-${sceneNo}`,
    // A neutral, existing scene file is only a type-safe draft placeholder.
    // The reader-facing script preview does not render this image.
    image: 'cover.png',
    alt: 'Symbolic placeholder only; no unseen being is depicted.',
    caption: draft.caption,
    text: draft.text,
    refs: draft.refs.map(Q),
    ...(verse ? { verse } : {}),
  }
}

function chapter(
  no: number,
  title: string,
  scenes: SceneDraft[],
  leftOut: { claim: string; reason: string }[],
): Chapter {
  return {
    id: `iblis-${no}`,
    title,
    kicker: `Chapter ${ROMAN[no - 1]}`,
    tint: tintByBatch[Math.floor((no - 1) / 5)],
    scenes: scenes.map((draft, index) => makeScene(no, index + 1, draft)),
    leftOut,
  }
}

const chapters: Chapter[] = [
  // BATCH ONE · Chapters I–V · What revelation says, and where the account begins.
  chapter(1, 'The Story We Are Given', [
    { caption: 'Begin with what is known', text: 'When a story turns toward Iblis, it is tempting to fill every silence with a legend. Let’s not. The Qur’an gives no childhood, private history, or earlier name. It gives one clear beginning for this account: Iblis was of the jinn, and he disobeyed his Lord.', refs: ['18:50'], verse: { loc: '18:50', english: 'He was one of the jinn, and he rebelled against the command of his Lord.' } },
    { caption: 'A creature, not a rival power', text: 'That sentence sets the scale. Iblis is not a second power beside God. He is a created being, answerable to the One who created him. The Qur’an will show him asking for time, receiving an answer, and being given a limit. His rebellion never makes him sovereign.', refs: ['18:50', '7:14-15', '15:42'] },
    { caption: 'A story with boundaries', text: 'We will stay with the scenes revelation gives us: the command, the refusal, the announced attempt to mislead, the encounter with Adam and his spouse, and the warnings sent to humankind. Where revelation is quiet, this narration will be quiet too.', refs: ['2:34', '15:39-42', '7:19-23'] },
    { caption: 'No invented biography', text: 'So there will be no secret conversation before the command, no made-up face or voice, and no claim that Iblis was once an angel. The Qur’an names him as one of the jinn. We will let that distinction stand without dressing it up.', refs: ['18:50', '2:34'] },
    { caption: 'The warning reaches us', text: 'The account is ancient in its first scene, but its warning is not distant. The Qur’an calls Satan an enemy and tells the children of Adam not to be deceived by him. This is not a tale to admire from far away. It is a warning to hear close.', refs: ['7:27', '35:6'] },
  ], [
    { claim: 'Iblis’s childhood, earlier name, rank, or a detailed biography before the command.', reason: 'The Qur’an does not provide these details. This script begins only where the revealed account gives us evidence.' },
    { claim: 'That Iblis was a fallen angel or a power equal to God.', reason: '18:50 identifies him as one of the jinn, and the Qur’an consistently places him under God’s command and judgment.' },
  ]),

  chapter(2, 'The Enemy We Cannot See', [
    { caption: 'A warning to Adam’s children', text: 'The Qur’an turns from the first generation and speaks to every child of Adam: do not let Satan tempt you as he caused your parents to leave the Garden. The warning is direct. It does not ask us to be fascinated by the unseen; it asks us to stay awake.', refs: ['7:27'] },
    { caption: 'Seen from where we are blind', text: 'The same verse says that Satan and his tribe see people from where people do not see them. It does not give us their appearance. It gives us a boundary of knowledge—and a reason not to confuse imagination with revelation.', refs: ['7:27'], verse: { loc: '7:27', english: 'He and his tribe see you from where you do not see them.' } },
    { caption: 'An enemy, not an object of worship', text: 'Another verse makes the relationship plain: Satan is your enemy, so take him as an enemy. The language is not a call to fear him as though he controls the world. It is a call to recognize what he invites people toward.', refs: ['35:6'] },
    { caption: 'A whisper, not a spectacle', text: 'The closing surah of the Qur’an teaches refuge from the whisperer who withdraws, the one who whispers into people’s hearts, from among jinn and humankind. The danger is named by its work. The text does not supply a portrait for us to invent.', refs: ['114:1', '114:4-6'], verse: { loc: '114:4-6', english: 'From the evil of the retreating whisperer, who whispers in people’s hearts—from jinn and humankind.' } },
    { caption: 'Keep the boundary clear', text: 'That is the first discipline of this story: take the warning seriously, but do not claim to see what God has kept unseen. Iblis is real in the Qur’an’s account. His likeness, private thoughts, and unseen movements are not ours to manufacture.', refs: ['7:27', '114:4-6', '17:36'] },
  ], [
    { claim: 'A physical description, costume, voice, or visible form for Iblis and his tribe.', reason: '7:27 says they see humans from where humans do not see them; it does not describe their appearance.' },
    { claim: 'A detailed map of how unseen beings move through the world.', reason: 'The Qur’an gives a warning and a limit of human perception, not a travelogue of the unseen.' },
  ]),

  chapter(3, 'Fire Before Clay', [
    { caption: 'Two origins named', text: 'The Qur’an names two origins without turning them into a contest. Humanity is created from clay. The jinn were created earlier from fire. Neither material is a measure of worth; the story itself will show what happens when one creature turns a created difference into a claim of superiority.', refs: ['15:26-27', '55:14-15'], verse: { loc: '55:15', english: 'And He created the jinn from a smokeless flame of fire.' } },
    { caption: 'Earlier, but not above', text: 'The Qur’an says the jinn were created before humanity. It does not say that being created earlier made Iblis better, wiser, or entitled to refuse. Time in creation is not permission to disobey the Creator.', refs: ['15:26-27', '18:50'] },
    { caption: 'One of the jinn', text: 'Later, the Qur’an states the point without ambiguity: Iblis was of the jinn. That is why this account does not call him an angel. The angels receive a command; Iblis is present, but his kind is named separately.', refs: ['18:50', '2:34'] },
    { caption: 'A difference is not a verdict', text: 'Fire and clay are both created. Neither can speak for the heart that carries it. The Qur’an will quote Iblis making that comparison himself. For now, hold onto the quiet fact beneath it: a difference in origin is not a license to become proud.', refs: ['15:26-27', '55:14-15', '7:12'] },
    { caption: 'The beginning is not a biography', text: 'We know what the Qur’an says about the jinn’s creation and Iblis’s identity. We are not told the day, place, or full story of Iblis’s early life. So the camera stays with the revealed words—not with imagined history.', refs: ['15:27', '18:50'] },
  ], [
    { claim: 'Iblis’s exact age, place of origin, former title, or worship before the command.', reason: 'The Qur’an identifies him as jinn and describes his refusal, but gives no such biography.' },
    { claim: 'That fire is inherently nobler than clay, or that all jinn share Iblis’s choice.', reason: 'The Qur’an records Iblis’s comparison as his argument; it does not endorse it or make every jinn responsible for him.' },
  ]),

  chapter(4, 'The Human Made from Clay', [
    { caption: 'A human being is formed', text: 'The Qur’an describes the beginning of Adam with words of earth: dust, clay, and shaped clay. It does not give us a laboratory sequence or a camera angle. It tells us enough to know that human life is created, not self-made.', refs: ['15:26', '32:7', '38:71-72'], verse: { loc: '38:71-72', english: 'I am creating a human being from clay. When I have formed him and breathed into him of My spirit, fall down before him in prostration.' } },
    { caption: 'The Creator gives life', text: 'Then comes the command for the angels to prostrate after Adam is formed. The Qur’an joins creation and command, but does not ask us to invent how long either took. The moment belongs to God’s knowledge, not to our speculation.', refs: ['15:28-29', '38:71-72'] },
    { caption: 'A human, not a rival', text: 'The Qur’an does not present Adam as a rival to God or as a god. He is a created human being, honored by a command that comes from God. That distinction matters when Iblis later tries to turn the command into a debate about materials.', refs: ['15:28-29', '7:12'] },
    { caption: 'A breath of honor', text: 'The verse speaks of God breathing into Adam of His spirit. We keep the verse’s wording and do not try to explain the unseen mechanics of it. The honor is given by the Creator; it is not something Iblis can measure by comparing fire with clay.', refs: ['15:29', '38:72'] },
    { caption: 'The command is near', text: 'The scene is ready for what follows. Adam has been formed. The angels are told to prostrate. The Qur’an has not described Iblis’s thoughts in advance; it shows us his response when the command arrives.', refs: ['15:28-31', '38:71-74'] },
  ], [
    { claim: 'A precise timeline, location, or physical process for Adam’s creation beyond the revealed wording.', reason: 'The cited verses name clay, formation, and the command; they do not provide a scientific or geographic sequence.' },
    { claim: 'A human interpretation of “My spirit” that goes beyond the verse.', reason: 'The script preserves the Qur’anic wording and does not speculate about the unseen.' },
  ]),

  chapter(5, 'Knowledge Given', [
    { caption: 'The names are taught', text: 'Before the prostration command, the Qur’an gives us a scene of knowledge. God teaches Adam the names, then presents them to the angels. The text does not list those names for us. It shows the gift, and what the angels say when asked.', refs: ['2:31'] },
    { caption: 'The angels answer honestly', text: 'They do not pretend to know. They answer: “Glory be to You; we know only what You have taught us.” Their humility is spoken aloud. Knowledge is received from God, and admitting its limits is not weakness.', refs: ['2:32'], verse: { loc: '2:32', english: 'Glory be to You; we have no knowledge except what You have taught us.' } },
    { caption: 'Adam is asked to speak', text: 'Adam names what he has been taught. The Qur’an does not turn this into a contest of intelligence; it makes the source clear. The knowledge came from God. Adam’s answer is a gift being returned, not a claim of self-made greatness.', refs: ['2:31-33'] },
    { caption: 'What is known and what is hidden', text: 'The passage closes with God saying that He knows what is revealed and what is concealed. No creature’s rank is self-certified. Knowledge, honor, and command all belong first to the One who knows the unseen.', refs: ['2:33'] },
    { caption: 'A different kind of measure', text: 'The next scene will turn on a test of obedience. The question will not be which material sounds more impressive. It will be whether a servant hears a command and submits to the One who gave it.', refs: ['2:33-34', '7:12'] },
  ], [
    { claim: 'A list of the names Adam was taught or a complete theory of what “the names” include.', reason: '2:31-33 does not list them. The narration leaves the scope of the teaching as the verse leaves it.' },
    { claim: 'An argument between Adam and the angels, or a private reaction from Iblis during this scene.', reason: 'The Qur’an records the teaching and the angels’ answer, not those added conversations.' },
  ]),

  // BATCH TWO · Chapters VI–X · The command, the refusal, and its consequence.
  chapter(6, 'The Command', [
    { caption: 'A command from God', text: 'Then the command comes: prostrate before Adam. The Qur’an says the angels prostrated. This was obedience to God’s instruction—not worship of Adam. The difference is in the verse itself: the order comes from God, and the response is submission to Him.', refs: ['2:34', '7:11', '15:30', '38:73'] },
    { caption: 'All together', text: 'In the account of the angels, the Qur’an stresses that they prostrated, all of them. The line is complete and emphatic. The scene is not framed as a human ceremony; it is a test of whether the command will be obeyed.', refs: ['15:30', '38:73'], verse: { loc: '15:30', english: 'So the angels prostrated—all of them together.' } },
    { caption: 'One exception', text: 'Then the sentence turns: except Iblis. One name interrupts the whole line. The Qur’an does not soften the fact or hide it inside a long story. He refused to be among those who prostrated.', refs: ['15:30-31', '2:34'] },
    { caption: 'The moment is enough', text: 'No thunder is described. No argument has yet been heard. The Qur’an gives the command and the refusal. Its restraint makes the choice carry its own weight: the instruction was clear, and Iblis did not obey.', refs: ['2:34', '15:31', '38:74'] },
    { caption: 'A choice revealed', text: 'The story’s first rupture is not that Iblis lacked information. He knew the command. The rupture is that he placed his own judgment above it. In the next scenes, the Qur’an lets him explain the reason he gave.', refs: ['7:12', '38:76'] },
  ], [
    { claim: 'A claim that the prostration was worship of Adam.', reason: 'The Qur’an presents it as a command from God and obedience to that command.' },
    { claim: 'A physical setting, sounds, or gestures beyond the prostration the verses name.', reason: 'The Qur’an gives the command and response without adding cinematic stage directions.' },
  ]),

  chapter(7, 'The One Who Refused', [
    { caption: 'The exception is named', text: 'The Qur’an repeats the scene in more than one place, and the repeated detail is the same: the command was given, the angels prostrated, and Iblis did not. He was not swept along by accident. The verse names his refusal.', refs: ['7:11', '2:34', '15:31'] },
    { caption: 'A refusal, not a mistake', text: 'The Qur’an describes him as refusing and becoming arrogant. That is a moral choice, not a slip of the tongue. In this account, the distance between hearing a command and obeying it becomes the distance between humility and pride.', refs: ['2:34', '7:13'] },
    { caption: 'The question is asked', text: 'God asks him what prevented him from prostrating when he was commanded. The question brings the choice into the open. Iblis is not asked to guess what happened; he is asked to answer for what he chose.', refs: ['7:12', '38:75'], verse: { loc: '38:75', english: 'What prevented you from prostrating to what I created with My hands? Were you arrogant, or among the exalted?' } },
    { caption: 'He answers with a ranking', text: 'Iblis answers by comparing himself with Adam. The Qur’an gives us his own words, not a narrator’s guess about what he might have felt. He claims a higher rank because of what he was made from.', refs: ['7:12', '38:76'] },
    { caption: 'A choice that becomes a path', text: 'This is why the first refusal matters. It is not only a moment in the past; it becomes the root of an invitation Iblis later announces. But the Qur’an will also say that his reach is limited. The story contains both danger and boundary.', refs: ['15:39-42', '17:65'] },
  ], [
    { claim: 'A private emotion or facial expression at the instant of refusal.', reason: 'The Qur’an records the refusal, arrogance, question, and answer, not an invented close-up of Iblis’s feelings.' },
    { claim: 'That Iblis was unable to understand the command.', reason: 'The verses describe a refusal and give his stated reason; they do not describe confusion.' },
  ]),

  chapter(8, '“I Am Better”', [
    { caption: 'His answer', text: 'The words are blunt: “I am better than him. You created me from fire and created him from clay.” The Qur’an places the sentence in Iblis’s mouth. It is not the narrator’s judgment, and it is not a truth the story asks us to accept.', refs: ['7:12'], verse: { loc: '7:12', english: 'I am better than him: You created me from fire and created him from clay.' } },
    { caption: 'A comparison that misses the point', text: 'Iblis compares the materials of creation. But the command was not to grade clay against fire. It was to obey God. His answer moves the focus from the One who gave the command to the creature who wants to rank himself.', refs: ['7:12', '38:76'] },
    { caption: 'The same claim returns', text: 'In another passage, the same answer appears: “I am better than him.” The repetition matters because the argument is clear. Iblis does not deny the command. He objects to it by making himself the measure.', refs: ['38:75-76', '17:61'] },
    { caption: 'A rank self-awarded', text: 'No verse says that fire makes Iblis superior. That conclusion belongs to his own claim. The Qur’an exposes the error by recording it, then showing the command and judgment that follow.', refs: ['7:12-13', '38:76-78'] },
    { caption: 'Pride begins in the comparison', text: 'The danger is familiar: “I am better.” The sentence can wear a hundred disguises, but the Qur’an shows its original shape here. A servant sees another creature, judges by what he can measure, and forgets the One he must answer to.', refs: ['7:12-13', '38:75-78'] },
  ], [
    { claim: 'A ruling that one created material is intrinsically nobler than another.', reason: 'The Qur’an records that as Iblis’s argument; it does not affirm his comparison.' },
    { claim: 'A detailed theological explanation of every phrase in the exchange.', reason: 'This narrative stays with the Qur’anic wording and does not present disputed commentary as fact.' },
  ]),

  chapter(9, 'Cast Out', [
    { caption: 'The answer is judgment', text: 'The answer to Iblis’s refusal is not a debate about which material is stronger. He is told to descend and not to be arrogant there. The Qur’an names the real issue: pride before the One who gave the command.', refs: ['7:13'] },
    { caption: 'A rejected place', text: 'In another passage, the command is shorter still: leave, for you are rejected. The word is severe. The Qur’an does not invite us to soften what happened or to make Iblis the hero of his own account.', refs: ['15:34-35'], verse: { loc: '15:34-35', english: 'Leave it, for you are rejected; and the curse is upon you until the Day of Judgment.' } },
    { caption: 'No throne of his own', text: 'Iblis is expelled; he is not enthroned. The story does not set him up as a rival ruler. Even his next request will be a request made to God, and even his campaign will be bounded by God’s decree.', refs: ['7:13-15', '15:34-38'] },
    { caption: 'A warning about arrogance', text: 'The Qur’an names arrogance as the thing that does not belong in that place. This is not a detail about Iblis alone. It is a warning to anyone who mistakes a gift, a skill, or a kind of origin for a right to disobey.', refs: ['7:13', '38:75-78'] },
    { caption: 'The story keeps moving', text: 'Then Iblis asks for time. The Qur’an does not describe him pacing, plotting in secret, or escaping judgment. It shows him speaking, asking, and receiving an answer. The sequence stays under God’s authority from beginning to end.', refs: ['7:14-15', '15:36-38'] },
  ], [
    { claim: 'A map of the place from which Iblis was expelled or the physical route he took.', reason: 'The verses say to leave or descend; they do not describe a location or journey.' },
    { claim: 'A throne, independent kingdom, or power equal to God after the expulsion.', reason: 'The Qur’an presents Iblis as a creature under command and judgment, not a rival deity.' },
  ]),

  chapter(10, 'One of the Jinn', [
    { caption: 'The Qur’an clarifies his kind', text: 'Later, the Qur’an gives a sentence that guards the story from a familiar mistake: Iblis was of the jinn, and he broke the command of his Lord. He is not called a fallen angel in the Qur’an. We should not replace its wording with folklore.', refs: ['18:50'], verse: { loc: '18:50', english: 'He was one of the jinn, and he rebelled against the command of his Lord.' } },
    { caption: 'His descendants are mentioned', text: 'That same verse warns people not to take Iblis and his offspring as allies instead of God. It tells us descendants exist; it does not name them, count them, or tell their biographies. A revealed warning is not permission to invent a family tree.', refs: ['18:50'] },
    { caption: 'The command and the category', text: 'The Qur’an can say that the angels were commanded to prostrate and also say that Iblis was a jinn. The two statements belong together. The exception was present in the scene, but he was not made an angel by being present there.', refs: ['2:34', '18:50', '7:11'] },
    { caption: 'Not every jinn is Iblis', text: 'The Qur’an speaks of jinn as a created kind, and of Iblis as a particular rebel among them. It does not let us turn his choice into an accusation against every jinn. The story holds one accountable for his own refusal.', refs: ['18:50', '72:11-14'] },
    { caption: 'The text is enough', text: 'We do not need an embellished origin story to understand the warning. Iblis was a jinn, he disobeyed, he sought respite, and he announced his intention to mislead. Every step the script takes from here will stay tied to a verse.', refs: ['18:50', '7:14-17', '15:39-42'] },
  ], [
    { claim: 'The names, number, powers, or life stories of Iblis’s offspring.', reason: '18:50 mentions his offspring but provides no names or biographies.' },
    { claim: 'That all jinn are evil or share Iblis’s refusal.', reason: 'The Qur’an distinguishes Iblis’s act from the wider created kind; 72:11-14 describes jinn with differing paths.' },
  ]),

  // BATCH THREE · Chapters XI–XIV · Respite, the announced plan, and its limit.
  chapter(11, 'A Request for Time', [
    { caption: 'He asks', text: 'Iblis asks to be given respite until the day people are raised. The Qur’an records the request without adding a private motive for it. He asks for time; he does not ask to be forgiven in these verses.', refs: ['7:14', '15:36', '38:79'], verse: { loc: '7:14', english: 'Grant me respite until the day they are raised.' } },
    { caption: 'The answer comes', text: 'He is told that he is among those granted respite. The language is not that he won a contest or broke free. The time is granted by God, who remains the One setting the terms.', refs: ['7:15', '15:37', '38:80'] },
    { caption: 'Until an appointed time', text: 'Another passage makes the limit explicit: respite lasts until the known appointed time. The Qur’an does not say that Iblis is immortal, or that he can postpone judgment forever. Time is given, but it is not his to own.', refs: ['15:38', '38:81'], verse: { loc: '15:38', english: 'Until the time appointed and known.' } },
    { caption: 'A pause, not a pardon', text: 'Respite is not the same as approval. The refusal remains a refusal. The judgment remains a judgment. The story lets us see that a delay in consequence is not proof that a wrong choice has become right.', refs: ['7:13-15', '15:34-38'] },
    { caption: 'What he does with the time', text: 'The next verses show what Iblis says he will do with this reprieve: try to mislead human beings. His plan is revealed, not hidden from God. And the Qur’an will tell us just as plainly that his authority is limited.', refs: ['7:16-18', '15:39-42'] },
  ], [
    { claim: 'The exact duration of Iblis’s respite in years or a calendar date for its end.', reason: 'The Qur’an calls it an appointed and known time but does not give a date or number of years.' },
    { claim: 'That the respite means God approved of Iblis’s rebellion or forgave it.', reason: 'The same passages preserve the judgment against him and the limit placed on his time.' },
  ]),

  chapter(12, 'The Vow to Mislead', [
    { caption: 'A plan spoken aloud', text: 'Iblis announces his intention: he will make what is on earth appear attractive to people and try to mislead them. The Qur’an records this as his vow. It does not present the vow as a power equal to God’s will.', refs: ['15:39'], verse: { loc: '15:39', english: 'I will make things on earth appear beautiful to them, and I will mislead them all.' } },
    { caption: 'The exception he names', text: 'Then he names an exception: God’s sincere servants. The sentence matters. Even in Iblis’s own announcement, the claim is not that he controls everyone. The Qur’an has already shown that the door of obedience is not locked by his vow.', refs: ['15:40', '38:82-83'] },
    { caption: 'A boundary from God', text: 'God answers that His servants are not under Iblis’s authority, except those who choose to follow him among the deviating. The boundary is not an equal struggle. It is God who names the limit.', refs: ['15:42'], verse: { loc: '15:42', english: 'My servants—you have no authority over them, except those who follow you among the deviating.' } },
    { caption: 'The oath in another passage', text: 'In another passage, Iblis swears by God’s might that he will mislead them all—then repeats the exception of God’s sincere servants. The Qur’an shows the vow and its limit in the same breath.', refs: ['38:82-83'] },
    { caption: 'Not a decree over every heart', text: 'This is a declared intention, not a prophecy that every human must fall. Iblis can invite and adorn. God says His servants are not under his authority. The tension between those truths runs through every chapter that follows.', refs: ['15:39-42', '17:65', '16:99'] },
  ], [
    { claim: 'That Iblis’s vow makes every human sin inevitable.', reason: '15:40 and 15:42 explicitly state an exception and a limit on his authority.' },
    { claim: 'That Iblis can act independently of God’s permission.', reason: 'The Qur’an records his request and the boundary God sets; it does not present him as an equal power.' },
  ]),

  chapter(13, 'From Every Side', [
    { caption: 'The path he names', text: 'Iblis says he will lie in wait for human beings on God’s straight path. The threat is aimed at people trying to walk toward what is right. The verse is frank about opposition, but it does not say the path disappears.', refs: ['7:16'], verse: { loc: '7:16', english: 'I will sit in wait for them on Your straight path.' } },
    { caption: 'Front and behind', text: 'He says he will come from before them and from behind them. The Qur’an gives the directions as part of the vow. It does not turn them into a map of physical routes or a guide to seeing the unseen.', refs: ['7:17'] },
    { caption: 'Right and left', text: 'He names the right and the left as well, then says he expects most people not to be grateful. The verse exposes a campaign of distraction and ingratitude. We do not add a hidden technique the text never names.', refs: ['7:17'], verse: { loc: '7:17', english: 'I will come at them from before them, from behind them, from their right, and from their left.' } },
    { caption: 'The straight path remains', text: 'Notice what Iblis does not say: that he can erase the straight path, or force every servant off it. His threat is to approach it. The Qur’an elsewhere says he has no authority over God’s servants who trust in their Lord.', refs: ['7:16-17', '16:99'] },
    { caption: 'The directions are a warning', text: 'So the scene is cinematic in its pressure, but precise in its claims. The words give us a sense of being approached from all sides. They do not authorize a literal compass theory of Satan’s movements.', refs: ['7:17', '17:65'] },
  ], [
    { claim: 'A literal map of four directions, or a technical account of how Iblis approaches people.', reason: '7:17 records the directions in his vow; it does not explain them as a physical route or method.' },
    { claim: 'That no one can remain on the straight path.', reason: 'The same Qur’an promises that Satan has no authority over God’s servants who believe and rely upon Him.' },
  ]),

  chapter(14, 'The Limit of His Reach', [
    { caption: 'A limit is spoken', text: 'The Qur’an does not leave Iblis’s vow hanging in the air as though nothing can answer it. God says that His servants are not under Iblis’s authority, except those who follow him among the deviating. The line is a boundary, not a small-print footnote.', refs: ['15:42'], verse: { loc: '17:65', english: 'As for My servants, you have no authority over them. Your Lord is enough as their guardian.' } },
    { caption: 'A guardian greater than the threat', text: 'Another verse says the same in a different cadence: God’s servants are beyond Iblis’s authority, and God is enough as their guardian. The warning is real. So is the protection promised to those who turn to Him.', refs: ['17:65'] },
    { caption: 'Faith and reliance', text: 'The Qur’an adds that Iblis has no authority over those who believe and rely upon their Lord. His authority belongs to those who take him as an ally and associate partners with God. The distinction is about allegiance and response.', refs: ['16:99-100'] },
    { caption: 'Not a contest between equals', text: 'This is not a balance of two armies with equal power. Iblis is allowed a test and a limited invitation; God remains Lord, Judge, and guardian. No part of the story asks a listener to worship fear.', refs: ['15:42', '17:65', '16:99'] },
    { caption: 'A door stays open', text: 'The promise of protection does not mean a person never faces temptation. It means temptation is not the same as compulsion. The Qur’an keeps the responsibility with the human being and the final refuge with God.', refs: ['16:99-100', '7:200-201'] },
  ], [
    { claim: 'That believers never experience temptation or struggle.', reason: 'The verses speak about authority and protection, not a life without tests or choices.' },
    { claim: 'That God and Iblis are competing powers of equal rank.', reason: 'The Qur’an describes Iblis as created, limited, and answerable to God.' },
  ]),

  // BATCH FOUR · Chapters XV–XX · Adam, his spouse, the whisper, and repentance.
  chapter(15, 'A Garden and One Boundary', [
    { caption: 'A home is given', text: 'The Qur’an places Adam and his spouse in the Garden and allows them to eat freely from it. One tree is placed beyond the boundary. The text does not name the tree, its species, or a fruit. It gives the command, and the warning matters.', refs: ['2:35', '7:19'] },
    { caption: 'An enemy is named', text: 'Before the temptation, Adam is told that Satan is an enemy to him and his spouse. This warning is not vague. It is given before the whisper, before the promise, and before the choice.', refs: ['20:117'], verse: { loc: '20:117', english: 'Adam, this is an enemy to you and to your wife; do not let him drive you both out of the Garden.' } },
    { caption: 'Food, shelter, and ease', text: 'The next verses describe provision in the Garden: no hunger, no nakedness, no thirst, no heat of the sun. The Qur’an gives those details to show what Adam could lose. It does not tell us to invent a landscape beyond what it says.', refs: ['20:118-119'] },
    { caption: 'One command inside abundance', text: 'There is abundance, and there is one prohibition. The story is not a trap with no warning. The command is clear, and the enemy is named. That clarity will make the whisper that follows more serious, not less.', refs: ['2:35', '7:19', '20:117'] },
    { caption: 'The story’s next voice', text: 'The Qur’an now shows Satan approaching Adam with a promise. It does not give a snake, a fruit name, or a private conversation beyond the words it records. We will keep the scene inside those limits.', refs: ['7:20-21', '20:120'] },
  ], [
    { claim: 'The name or species of the forbidden tree or fruit.', reason: 'The Qur’an calls it a tree and does not identify it more specifically.' },
    { claim: 'A detailed geography or visual description of the Garden.', reason: 'The cited verses describe its provision and boundary, not a map or landscape for us to invent.' },
  ]),

  chapter(16, 'The Whispered Promise', [
    { caption: 'A voice of temptation', text: 'The Qur’an says Satan whispered to Adam. In another telling, he whispers to the pair. The temptation is not described as force. It comes as an appeal: what if the forbidden tree could give you something more?', refs: ['7:20', '20:120'] },
    { caption: 'The promise of forever', text: 'The words recorded in Surah Ṭā Hā are direct: “Adam, shall I guide you to the tree of eternity and a kingdom that does not fade?” The offer is permanence. The forbidden choice is dressed as a way to keep what no human can hold forever.', refs: ['20:120'], verse: { loc: '20:120', english: 'Adam, shall I guide you to the tree of eternity and a kingdom that does not fade?' } },
    { caption: 'A claim about the boundary', text: 'In another passage, Satan tells them the tree was forbidden only to keep them from becoming angels or from living forever. The Qur’an identifies this as his whisper. It is not a trustworthy explanation of God’s command.', refs: ['7:20'] },
    { caption: 'The warning still stands', text: 'Adam had already been told that Satan was an enemy. A promise can sound generous while pulling against a clear command. The Qur’an does not ask us to admire the cleverness of the deception; it shows what the deception did.', refs: ['20:117', '7:20-22'] },
    { caption: 'No extra dialogue', text: 'The account gives us the promise of eternity and the claim about becoming angels. It does not record a long debate, private doubts, or every word spoken. The silence remains part of the source boundary.', refs: ['7:20', '20:120'] },
  ], [
    { claim: 'A long dialogue, a disguise, or a physical appearance for Satan in the Garden.', reason: 'The Qur’an records the whisper and its claims, not a costume or extended conversation.' },
    { claim: 'That the tree was a particular fruit or that the promise was true.', reason: 'The Qur’an names a tree, not a species, and presents the promise as deception.' },
  ]),

  chapter(17, 'The Oath of a Deceiver', [
    { caption: 'He swears he is sincere', text: 'The Qur’an adds a sharper detail: Satan swears to Adam and his spouse that he is one of their sincere advisers. A lie does not always arrive sounding like a threat. Sometimes it borrows the language of care.', refs: ['7:21'], verse: { loc: '7:21', english: 'I am truly one of your sincere advisers.' } },
    { caption: 'Trust is used as a tool', text: 'The oath is part of the deception. The verse does not tell us what tone he used, or how long the exchange lasted. It tells us the claim he made and calls it what it was: delusion.', refs: ['7:21-22'] },
    { caption: 'The promised result', text: 'He had suggested they could become angels or live forever. The promise appealed to what human beings long for: safety from loss, permanence, a life beyond its limit. But a desire does not make a false path true.', refs: ['7:20', '20:120'] },
    { caption: 'A warning for every listener', text: 'The story teaches us to test a voice by the truth of what it invites us to do. A claim to be sincere cannot cancel a clear command. The Qur’an names the enemy; the listener must learn to recognize the invitation.', refs: ['7:20-21', '35:6'] },
    { caption: 'The boundary gives way', text: 'The Qur’an then says Satan led them through delusion. The scene turns from words to action. We do not need to invent a dramatic gesture; the result itself is enough to carry the weight.', refs: ['7:22', '20:121'] },
  ], [
    { claim: 'The tone, gestures, or exact timing of Satan’s oath.', reason: '7:21 records the oath’s meaning, not its delivery or setting.' },
    { claim: 'That sincerity was proved by the oath itself.', reason: 'The passage presents the oath as deception and says Satan led them through delusion.' },
  ]),

  chapter(18, 'The Choice and the Leaves', [
    { caption: 'They taste the tree', text: 'Adam and his spouse eat from the tree. The Qur’an says their nakedness becomes apparent, and they begin covering themselves with leaves from the Garden. It does not call the food an apple or name any fruit. We will not add one.', refs: ['7:22', '20:121'], verse: { loc: '20:121', english: 'They both ate from it, and their nakedness became apparent to them; they began covering themselves with leaves of the Garden.' } },
    { caption: 'The consequence is real', text: 'The choice has a consequence. The Qur’an does not make the scene into gore or spectacle. It gives us the change they experienced, the leaves they gathered, and the call from their Lord that follows.', refs: ['7:22', '20:121'] },
    { caption: 'A reminder of the warning', text: 'God reminds them: had I not forbidden you from that tree, and told you Satan was a clear enemy? The earlier warning returns. It is not hidden in a footnote; it is placed inside the reckoning.', refs: ['7:22'] },
    { caption: 'Adam’s own responsibility', text: 'Surah Ṭā Hā says Adam disobeyed his Lord and went astray. The Qur’an does not make Satan’s whisper a force that removed Adam’s choice. Temptation is real; responsibility remains real too.', refs: ['20:121', '7:20-22'] },
    { caption: 'The story does not end in despair', text: 'The next line is not a claim that Adam was beyond mercy. The Qur’an gives us a prayer, then says God accepted his repentance. The failure is serious—but turning back is also part of the revelation.', refs: ['7:23', '2:37', '20:122'] },
  ], [
    { claim: 'The forbidden fruit was an apple or any named species.', reason: 'The Qur’an says “the tree”; it does not name a fruit.' },
    { claim: 'A detailed physical reaction, dialogue, or scene of panic beyond the verses.', reason: 'The Qur’an gives the eating, the leaves, and the call; other dramatic details are not narrated as fact.' },
  ]),

  chapter(19, 'A Prayer Instead of Excuses', [
    { caption: 'They speak to their Lord', text: 'Adam and his spouse do not answer by blaming the whisperer. They turn to God and say: “Our Lord, we have wronged ourselves. If You do not forgive us and show us mercy, we will surely be among the lost.”', refs: ['7:23'], verse: { loc: '7:23', english: 'Our Lord, we have wronged ourselves. If You do not forgive us and have mercy on us, we will surely be among the lost.' } },
    { caption: 'The difference between pride and repentance', text: 'The contrast is quiet but profound. Iblis answered with “I am better.” Adam and his spouse answer with “we have wronged ourselves.” One response defends the self; the other asks for mercy.', refs: ['7:12', '7:23'] },
    { caption: 'Words are taught', text: 'The Qur’an says Adam received words from his Lord, and God accepted his repentance. The verse does not list those words here. It gives the outcome: the One who turns back is met by the One who accepts repentance and is merciful.', refs: ['2:37'], verse: { loc: '2:37', english: 'Adam received words from his Lord, and He accepted his repentance. He is the Accepter of repentance, the Merciful.' } },
    { caption: 'Chosen and guided', text: 'Another passage says God chose Adam, accepted his repentance, and guided him. The failure is not erased from the story, but neither is mercy. Repentance does not pretend the wrong never happened; it changes the direction afterward.', refs: ['20:122'] },
    { caption: 'The end of the Garden scene', text: 'The Qur’an gives no comparable repentance from Iblis in the passages that tell this story. We should not invent one for him—or claim knowledge of every hidden thought. What we can say is what the text contrasts: his pride, and their prayer.', refs: ['7:12-18', '7:23', '20:122'] },
  ], [
    { claim: 'A name for Adam’s spouse in these Qur’anic passages, or extra words in their prayer.', reason: 'The verses name Adam’s spouse by relationship and preserve the prayer itself; this script does not add names or dialogue.' },
    { claim: 'A claim about every private thought Iblis may have had after his refusal.', reason: 'The Qur’an gives his recorded statements and actions, not access to every unseen thought.' },
  ]),

  chapter(20, 'The Road Down, and the Guidance', [
    { caption: 'A descent is commanded', text: 'The Qur’an says they must descend, and that some will be enemies to others. Earth becomes a place of dwelling and provision for a time. The verse does not give a landing site or a travel story.', refs: ['2:36', '7:24-25', '20:123'], verse: { loc: '20:123', english: 'Descend from it, all of you, as enemies to one another. When guidance comes from Me, whoever follows My guidance will not go astray or suffer.' } },
    { caption: 'An earthbound life', text: 'The Qur’an names life on earth as a place to live and receive provision for a while. It does not tell us where Adam and his spouse arrived, what they built first, or how Iblis crossed the distance. Those details stay unclaimed.', refs: ['2:36', '7:24-25'] },
    { caption: 'Guidance will come', text: 'The descent is not the end of the message. God promises that guidance will come. Whoever follows it will not be lost or made miserable. The human story includes danger, but it also includes a way back to direction.', refs: ['2:38', '20:123'] },
    { caption: 'A warning about turning away', text: 'Surah Ṭā Hā then warns that whoever turns away from God’s remembrance will face a constricted life and be raised blind on the Day of Resurrection. The Qur’an draws the consequence plainly; we do not need to embellish it.', refs: ['20:124'] },
    { caption: 'The test continues', text: 'The garden scene was one moment. The wider story now moves into human life: guidance, choices, whispering, remembrance, and return. This is not a claim that every later temptation is a new episode in Iblis’s biography. It is the Qur’an teaching us how to face the enemy.', refs: ['2:38-39', '20:123-124'] },
  ], [
    { claim: 'The geographical place where Adam and his spouse descended or later lived.', reason: 'The Qur’an describes the descent and life on earth, not a named landing site.' },
    { claim: 'A continuous day-by-day biography of Iblis after the Garden.', reason: 'The later chapters are thematic Qur’anic guidance, not invented chronology.' },
  ]),

  // BATCH FIVE · Chapters XXI–XXIV · The present warning, protection, and final reckoning.
  chapter(21, 'Do Not Follow the Steps', [
    { caption: 'A warning at the table', text: 'The Qur’an speaks to humankind: eat what is lawful and good, and do not follow the steps of Satan. It calls him a clear enemy. The warning is practical. A wrong path is not always entered in one dramatic leap.', refs: ['2:168'], verse: { loc: '2:168', english: 'Do not follow the steps of Satan; he is a clear enemy to you.' } },
    { caption: 'The steps are the danger', text: 'The next verse says Satan commands evil and shameful deeds, and urges people to say about God what they do not know. The Qur’an warns against both the action and the lie that dresses it up as religion.', refs: ['2:169'] },
    { caption: 'The pattern is not a script', text: 'The Qur’an does not give a numbered checklist of every temptation Iblis will ever use. It gives a principle: do not follow his steps. That leaves the listener responsible to examine where a choice is leading.', refs: ['2:168-169', '24:21'] },
    { caption: 'A refuge in the moment', text: 'If an impulse from Satan touches a person, the Qur’an says to seek refuge in God. The response is not to panic or to pretend no choice remains. It is to turn toward the One who hears and knows.', refs: ['7:200'], verse: { loc: '7:200', english: 'If a prompting from Satan touches you, seek refuge in God. He is the Hearing, the Knowing.' } },
    { caption: 'Remember, then see clearly', text: 'The next verse says that when the God-conscious are touched by a passing suggestion, they remember—and then they see clearly. That is the opposite of being swept away. Remembrance can interrupt a spiral and return a person to sight.', refs: ['7:201'] },
  ], [
    { claim: 'A complete list of specific modern behaviors as direct quotations from Iblis.', reason: 'The Qur’an gives broad warnings about Satan’s steps and commands; this script does not invent a catalogue.' },
    { claim: 'That being tempted is the same as being forced.', reason: 'The cited passages call people to seek refuge, remember, and choose a response.' },
  ]),

  chapter(22, 'Promises That Cannot Save', [
    { caption: 'A promise and a delusion', text: 'The Qur’an says Satan makes promises and stirs up desires, but his promises are only delusion. This is the old pattern from the Garden, now stated as a warning for people beyond that first scene.', refs: ['4:120'], verse: { loc: '4:120', english: 'He makes promises to them and stirs up desires, but Satan promises them only delusion.' } },
    { caption: 'The invitation has a limit', text: 'The Qur’an calls Satan an enemy and says he invites his party toward the Fire. An invitation can be persistent and still not be compulsion. The warning is urgent because the listener remains responsible for answering it.', refs: ['35:6'] },
    { caption: 'Adornment is not truth', text: 'Iblis’s first vow was to make earthly things look beautiful to people. Beauty itself is not evil; the danger is when a desire is decorated until a person stops asking whether it is true or right.', refs: ['15:39', '4:120'] },
    { caption: 'A separation at the end', text: 'The Qur’an records that Satan will speak to his followers after judgment: God’s promise was true; he made a promise and failed them. He says he had no authority over them except that he called and they responded.', refs: ['14:22'], verse: { loc: '14:22', english: 'I had no authority over you except that I called you and you answered me.' } },
    { caption: 'No one can carry another’s choice', text: 'The verse does not let the followers put all blame on the whisperer. He rejects their blame and tells them to blame themselves. The story’s warning is not only “beware of Satan.” It is also “own the answer you give.”', refs: ['14:22', '4:120'] },
  ], [
    { claim: 'That Satan can compel people to act against their will.', reason: '14:22 states that his authority was only to call and that people answered.' },
    { claim: 'A claim that every attractive thing is evil or satanic.', reason: 'The Qur’an warns about deception and false promises; it does not condemn beauty itself.' },
  ]),

  chapter(23, 'Seek Refuge', [
    { caption: 'The instruction is clear', text: 'When the Qur’an is recited, it instructs the listener to seek God’s protection from Satan, the rejected. The answer to a whisper is not fascination with the whisperer. It is refuge in the Lord who sent the guidance.', refs: ['16:98'], verse: { loc: '16:98', english: 'When you recite the Qur’an, seek refuge in God from Satan, the rejected.' } },
    { caption: 'When provoked', text: 'Another verse says that if a prompting from Satan stirs someone, they should seek refuge in God. God is the Hearing and the Knowing. The listener is not asked to decode the unseen; the listener is given a practice.', refs: ['41:36'] },
    { caption: 'The whisperer who withdraws', text: 'Surah An-Nās teaches people to seek refuge in the Lord, King, and God of humankind from the whisperer who withdraws. The surah describes whispering in people’s hearts and names both jinn and humans among its sources.', refs: ['114:1-6'], verse: { loc: '114:1-6', english: 'I seek refuge in the Lord of humankind … from the whisperer who withdraws, who whispers in people’s hearts, from jinn and humankind.' } },
    { caption: 'Faith, not fear', text: 'The Qur’an says the whisperer has no authority over those who believe and rely upon their Lord. That does not mean life has no struggle. It means fear is not the final authority, and refuge is not out of reach.', refs: ['16:99-100', '17:65'] },
    { caption: 'A return to remembrance', text: 'Iblis’s story began with a refusal to submit. The human response the Qur’an teaches is different: remember God, seek refuge, and follow guidance. The enemy is named, but the path back is named too.', refs: ['7:201', '16:98-100', '20:123'] },
  ], [
    { claim: 'A formula or ritual beyond the Qur’anic instruction to seek refuge in God.', reason: 'This chapter cites Qur’anic guidance only and does not add a practice as though it were a verse.' },
    { claim: 'That every intrusive thought is a direct message from Iblis.', reason: 'The verses teach refuge from whispering and temptation; they do not diagnose every thought.' },
  ]),

  chapter(24, 'When the Invitation Ends', [
    { caption: 'The final speech', text: 'The Qur’an lets us hear Iblis’s words to his followers after judgment. He says God promised the truth, while he promised and failed. Then he says what should have been obvious from the start: he had no authority over them except to invite them.', refs: ['14:22'], verse: { loc: '14:22', english: 'I had no authority over you except that I called you and you answered me.' } },
    { caption: 'The invitation was not a chain', text: 'He tells them not to blame him, but to blame themselves. He cannot answer their call for help, and they cannot answer his. The moment is devastating because the illusion of shared power is gone.', refs: ['14:22'] },
    { caption: 'The judgment is not hidden', text: 'The Qur’an records that Iblis and those who follow him will face the Fire. The verses give the warning without a tour of its scenes. We do not add flames, faces, or conversations the text does not describe.', refs: ['7:18', '15:43', '38:85'], verse: { loc: '38:85', english: 'I will surely fill Hell with you and those who follow you, all together.' } },
    { caption: 'A weak plan beside God', text: 'The Qur’an says that those who believe fight in God’s cause, while those who disbelieve fight in the cause of false powers; then it calls Satan’s plot weak. The conclusion is not that evil is unreal. It is that it is not ultimate.', refs: ['4:76'] },
    { caption: 'The warning, and the way home', text: 'So the story ends where its lesson began: do not trust pride, false promises, or a voice that asks you to disobey God. But do not despair either. The Qur’an tells us to seek refuge, remember, repent, and follow the guidance that has been sent.', refs: ['14:22', '7:201', '20:123', '2:37'] },
  ], [
    { claim: 'A detailed visual account of Iblis’s final appearance, speech, or punishment.', reason: '14:22 and the cited judgment verses give the words and outcome, not a cinematic description of the unseen.' },
    { claim: 'That Satan’s plan is harmless because the Qur’an calls it weak.', reason: 'The verse warns that the plan is weak, while the surrounding Qur’an still commands people to treat Satan as an enemy and seek refuge.' },
  ]),
]

export const iblisStory: Story = {
  id: 'iblis',
  title: 'The First Refusal',
  prophet: 'Iblīs',
  arabic: 'إبليس',
  categories: ['iblis'],
  blurb: 'A Qur’an-only account of Iblis, the refusal, and the warning that reaches every human heart. The later chapters are thematic guidance, not an invented biography.',
  cover: 'cover.png',
  accent: '#958397',
  // Keep the draft locked until all English narration and symbolic artwork are ready.
  status: 'soon',
  chapters,
}
