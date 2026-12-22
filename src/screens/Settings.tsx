import { Presets } from '../components/Soundscapes'
import { useMemo, useState } from 'react'
import { font, t } from '../lib/theme'
import { useLang, type Lang } from '../lib/lang'
import { usePrefs, prefsStore, SPEEDS, type Reverence, type Speed } from '../lib/prefs'
import { useSleep, sleepStore } from '../lib/sleep'
import { keptStore, useKept } from '../lib/kept'
import { loadProgress, clearProgress } from '../lib/store'
import { allChapters, readyStories } from '../data/stories'
import { tick, press } from '../lib/haptics'
import { downloads, useDownloads } from '../lib/downloads'

/** Kept in step with package.json when a release is cut. */
const APP_VERSION = '1.14.0'

const formatBytes = (n: number) =>
  n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1000))} KB`

/**
 * Settings.
 *
 * Everything here changes behaviour immediately, and the page says so where a
 * change would undo something the reader did earlier.
 */
export function Settings({ onClose }: { onClose: () => void }) {
  const { lang, setLang } = useLang()
  const prefs = usePrefs()
  const sleep = useSleep()
  const kept = useKept()
  const saved = useDownloads()
  const [confirm, setConfirm] = useState<null | 'progress' | 'kept' | 'downloads'>(null)

  const started = Object.keys(loadProgress()).length
  const stats = useMemo(() => {
    const nights = allChapters.length
    const scenes = allChapters.reduce((n, c) => n + c.scenes.length, 0)
    const citations = allChapters.reduce((n, c) => n + c.scenes.reduce((m, s) => m + s.refs.length, 0), 0)
    return { seasons: readyStories.length, nights, scenes, citations }
  }, [])

  return (
    <div className="settings-page">
      {/* header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '18px 22px 22px',
        }}
      >
        <h1 style={{ fontFamily: font.display, fontSize: 44, color: t.bone, margin: 0, letterSpacing: -0.8 }}>
          Settings
        </h1>
        <button
          onClick={onClose}
          style={{
            border: `1px solid ${t.smoke}`,
            background: 'transparent',
            color: t.ash,
            borderRadius: 20,
            padding: '10px 15px',
            fontFamily: font.mono,
            fontSize: 10,
            letterSpacing: 2,
            textTransform: 'uppercase',
            cursor: 'pointer',
          }}
          className="q-chip"
        >
          Done
        </button>
      </div>

      <div style={{ padding: '0 14px' }}>
        {/* ── language ── */}
        <Group label="Narration language">
          <Choice
            options={[
              { id: 'en', label: 'English' },
              { id: 'hi', label: 'Hinglish' },
            ]}
            value={lang}
            onPick={(v) => {
              setLang(v as Lang)
              void tick()
            }}
          />
          <Note>
            Changes the voice, the script and the recitation together. The chapter you are on stays where it is,
            by scene. Hinglish covers all {allChapters.length} chapters across {readyStories.map((s) => s.prophet).join(', ')}.
          </Note>
        </Group>

        {/* ── reading ── */}
        <Group label="Listening presets">
          <Presets />
          <p style={{fontSize:13, lineHeight:1.55, color:t.ash}}>
            Cinema follows the scene. Bedtime dims the artwork and adds rain. Pure Voice clears effects.
            Reflection slows the voice and extends pauses. Headphones adds subtle stereo depth.
          </p>
        </Group>
        <Group label="Speed">
          <Choice
            options={SPEEDS.map((s) => ({ id: s, label: `${s}x` }))}
            value={prefs.speed}
            onPick={(v) => prefsStore.setSpeed(v as Speed)}
          />
          <Note>Applies immediately, and to every chapter after this one.</Note>
        </Group>

        <Group label="Script font">
          <Choice
            options={[
              { id: 'serif', label: 'Serif' },
              { id: 'sans', label: 'Sans' },
            ]}
            value={prefs.scriptFont}
            onPick={(v) => {
              prefsStore.set('scriptFont', v as 'serif' | 'sans')
              void tick()
            }}
          />
          <Note>Book serif pairs with the story titles and italicises spoken lines; sans keeps strokes even.</Note>
        </Group>

        <Group label="Script size">
          <Choice
            options={[
              { id: 0, label: 'Small' },
              { id: 1, label: 'Normal' },
              { id: 2, label: 'Large' },
            ]}
            value={prefs.size}
            onPick={(v) => prefsStore.setSize(v as 0 | 1 | 2)}
          />
          <Note>Choose the size that feels comfortable for a long listen or read.</Note>
        </Group>

        <Group label="Reading">
          <Toggle
            title="Follow the voice"
            detail="Light the sentence being spoken as it is spoken."
            on={prefs.highlight}
            onChange={(v) => prefsStore.set('highlight', v)}
          />
          <Toggle
            title="Crossfade the paintings"
            detail="Dissolve from one scene to the next. Off makes the change instant."
            on={prefs.crossfade}
            onChange={(v) => prefsStore.set('crossfade', v)}
          />
        </Group>

        {/* ── listening ── */}
        <Group label="Smart resume">
          <Choice<'sentence' | 'rewind' | 'exact'> options={[
            {id:'sentence',label:'Sentence start'}, {id:'rewind',label:'Back 5s'}, {id:'exact',label:'Exact spot'}
          ]} value={prefs.resumeMode} onPick={v => prefsStore.set('resumeMode', v)} />
          <p style={{fontSize:13, color:t.ash}}>Applies after a pause of one minute or more.</p>
        </Group>
        <Group label="Between chapters">
          <Toggle
            title="Autoplay the next chapter"
            detail="Continue directly into the next chapter or the next item in your queue."
            on={prefs.autoplay}
            onChange={(v) => prefsStore.set('autoplay', v)}
          />
          <Choice<0 | 2 | 5> options={[
            {id:0,label:'No pause'}, {id:2,label:'2 seconds'}, {id:5,label:'5 seconds'}
          ]} value={prefs.chapterGap} onPick={v => prefsStore.set('chapterGap', v)} />
          <Toggle title="Announce next chapter" detail="Read the next title aloud if a device voice is available."
            on={prefs.announce} onChange={v => prefsStore.set('announce', v)} />
        </Group>
        <Group label="Listening">
          <Toggle
            title="Fade out on the sleep timer"
            detail="The last twenty seconds fall away rather than stopping dead."
            on={prefs.fade}
            onChange={(v) => prefsStore.set('fade', v)}
          />
          <Toggle
            title="Haptics"
            detail="A small physical tick at each scene change and verse reveal."
            on={prefs.haptics}
            onChange={(v) => {
              prefsStore.set('haptics', v)
              if (v) void press()
            }}
          />
        </Group>
        <Group label="Voice enhancements">
          <Toggle title="Clarity" detail="Bring consonants and quieter details forward."
            on={prefs.clarity} onChange={v => prefsStore.set('clarity', v)} />
          <Toggle title="Warmth" detail="Add body to the lower tones of the voice."
            on={prefs.warmth} onChange={v => prefsStore.set('warmth', v)} />
          <Toggle title="Night listening" detail="Soften loud passages for more even volume."
            on={prefs.nightVoice} onChange={v => prefsStore.set('nightVoice', v)} />
          <Toggle title="Auto ducking" detail="Lower the soundscape while the narrator speaks."
            on={prefs.ducking} onChange={v => prefsStore.set('ducking', v)} />
          <Toggle
            title="Sanctuary echo"
            detail="A very subtle warm reverb around the narration voice."
            on={prefs.echo}
            onChange={(v) => prefsStore.set('echo', v)}
          />
          <Toggle
            title="Spatial stereo"
            detail="Gentle left-right spatial depth tuned for earphones."
            on={prefs.stereo}
            onChange={(v) => prefsStore.set('stereo', v)}
          />
          <div style={{ padding: '12px 0 4px' }}>
            <div style={{ fontFamily: font.body, fontSize: 15, color: t.bone, fontWeight: 650 }}>Reverence</div>
            <div
              style={{
                fontFamily: font.body,
                fontSize: 13,
                color: t.muted,
                lineHeight: 1.55,
                margin: '3px 0 10px',
                fontWeight: 400,
              }}
            >
              Gives the quoted lines, the words spoken in the story, a larger and darker room than the narration around
              them. The voice itself does not change.
            </div>
            <Choice
              options={[
                { id: 0, label: 'Off' },
                { id: 1, label: 'Subtle' },
                { id: 2, label: 'Full' },
              ]}
              value={prefs.reverence}
              onPick={(v) => {
                prefsStore.set('reverence', v as Reverence)
                void tick()
              }}
            />
          </div>
        </Group>

        {/* ── downloads ── */}
        <Group label="Downloads">
          <Toggle
            title="Save upcoming chapters"
            detail="Keeps the chapter you are on, and the two after it, on this device, so the next scene and the next chapter start without a gap."
            on={prefs.autoDownload}
            onChange={(v) => prefsStore.set('autoDownload', v)}
          />
          <Toggle
            title="Only over Wi-Fi"
            detail="Hold the saving until you are on Wi-Fi. The clip you are playing still streams."
            on={prefs.wifiOnly}
            onChange={(v) => prefsStore.set('wifiOnly', v)}
          />
          <Note>
            {saved.files === 0
              ? 'Nothing is saved on this device yet.'
              : `${formatBytes(saved.bytes)} saved on this device across ${saved.files} files.`}
            {saved.active + saved.queued > 0 ? ` ${saved.active + saved.queued} still to come.` : ''}
          </Note>
          <Danger
            label={confirm === 'downloads' ? 'Tap again to clear' : 'Clear saved chapters'}
            detail="Removes the audio and paintings saved on this device. They are fetched again when needed."
            armed={confirm === 'downloads'}
            onPress={() => {
              if (confirm !== 'downloads') return setConfirm('downloads')
              void downloads.clear()
              setConfirm(null)
            }}
          />
        </Group>

        {/* ── sleep timer ── */}
        <Group label="Sleep timer">
          <Choice
            options={[
              { id: 'off', label: 'Off' },
              { id: 5, label: '5m' },
              { id: 10, label: '10m' },
              { id: 20, label: '20m' },
              { id: 30, label: '30m' },
              { id: 'night', label: 'End of chapter' },
            ]}
            value={
              sleep.mode.kind === 'minutes' ? sleep.mode.total : sleep.mode.kind === 'night' ? 'night' : 'off'
            }
            onPick={(v) => {
              sleepStore.set(v === 'off' ? 'off' : v === 'night' ? 'night' : (v as number))
              void tick()
            }}
          />
          <Note>
            {sleep.mode.kind === 'minutes'
              ? `${Math.ceil(sleep.remaining / 60)} minutes left.`
              : 'Timers count down whether or not you are listening, so pausing does not buy more time.'}
          </Note>
        </Group>

        {/* ── your data ── */}
        <Group label="Your data">
          <div
            style={{
              fontFamily: font.body,
              fontSize: 12.5,
              color: t.ash,
              lineHeight: 1.8,
              fontWeight: 400,
            }}
          >
            {started} {started === 1 ? 'chapter' : 'chapters'} opened, {kept.length}{' '}
            {kept.length === 1 ? 'verse' : 'verses'} kept. All of it stays on this device.
          </div>

          <Danger
            label={confirm === 'progress' ? 'Tap again to clear' : 'Clear listening progress'}
            detail="Chapters forget where you stopped. Kept verses are untouched."
            armed={confirm === 'progress'}
            onPress={() => {
              if (confirm !== 'progress') return setConfirm('progress')
              clearProgress()
              setConfirm(null)
            }}
          />
          <Danger
            label={confirm === 'kept' ? 'Tap again to clear' : 'Clear kept verses'}
            detail="Every verse you have kept is removed. Listening progress is untouched."
            armed={confirm === 'kept'}
            onPress={() => {
              if (confirm !== 'kept') return setConfirm('kept')
              keptStore.clear()
              setConfirm(null)
            }}
          />
          <Danger
            label="Reset all preferences"
            detail="Speed, size and every switch returns to its default. Language is kept."
            armed={false}
            onPress={() => {
              prefsStore.reset()
              void tick()
            }}
          />
        </Group>

        {/* ── about ── */}
        <Group label="About">
          <div style={{ fontFamily: font.display, fontSize: 26, color: t.bone, lineHeight: 1.15, letterSpacing: -0.4 }}>
            Qasas
          </div>
          <div
            style={{
              fontFamily: font.arabic,
              fontSize: 19,
              color: `${t.ember}CC`,
              direction: 'rtl',
              marginTop: 6,
              marginBottom: 14,
            }}
          >
            قصص الأنبياء
          </div>

          <div style={{ fontFamily: font.body, fontSize: 13, color: t.ash, lineHeight: 1.8, fontWeight: 400 }}>
            Stories of the prophets and the righteous, told slowly across {stats.seasons} seasons:{' '}
            {readyStories.map((s) => s.prophet).join(', ')}. Each chapter is built to be listened to in the dark and
            ends somewhere it is possible to stop.
          </div>

          <div
            style={{
              fontFamily: font.body,
              fontSize: 13,
              color: t.ash,
              lineHeight: 1.8,
              fontWeight: 400,
              marginTop: 12,
            }}
          >
            Every chapter is narrated in English or Hinglish, and the script follows the voice, so nothing
            drifts out of step. Each image changes at the sample where its narration ends, not on a guess.
          </div>

          <div
            style={{
              fontFamily: font.body,
              fontSize: 13,
              color: t.ash,
              lineHeight: 1.8,
              fontWeight: 400,
              marginTop: 12,
            }}
          >
            Nothing is invented. Every line is sourced from the Qur’an first, then the Two Ṣaḥīḥs, then Tafsīr Ibn
            Kathīr. Where the sources are silent, the app says so rather than filling the gap. Qur’anic quotations
            are displayed in Uthmani script and never synthesised; the story prose is narrated in English and
            conversational Roman Hinglish.
          </div>

          <div
            style={{
              display: 'flex',
              gap: 20,
              flexWrap: 'wrap',
              marginTop: 20,
              paddingTop: 16,
              borderTop: `1px solid ${t.smoke}`,
            }}
          >
            <Stat value={String(stats.seasons)} label="Seasons" />
            <Stat value={String(stats.nights)} label="Chapters" />
            <Stat value={String(stats.scenes)} label="Scenes" />
            <Stat value={String(stats.citations)} label="Citations" />
          </div>

          <div style={{ fontFamily: font.mono, fontSize: 10, letterSpacing: 2, color: t.muted, textTransform: 'uppercase', marginTop: 18 }}>
            Version {APP_VERSION}
          </div>
        </Group>

        {/* ── the mark ── */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            paddingTop: 8,
            paddingBottom: 10,
          }}
        >
          <img
            src="assets/qasas-noir.png"
            alt="Qasas"
            style={{
              width: 84,
              height: 84,
              borderRadius: 18,
              filter: 'saturate(0.95) contrast(1.04)',
              boxShadow: '0 16px 40px -18px rgba(0,0,0,0.95)',
            }}
          />
          <div
            style={{
              fontFamily: font.mono,
              fontSize: 10,
              letterSpacing: 3.4,
              color: t.muted,
              textTransform: 'uppercase',
              marginTop: 14,
            }}
          >
            Qasas · قصص
          </div>
          <div
            style={{
              fontFamily: font.body,
              fontSize: 12,
              color: t.muted,
              fontWeight: 400,
              marginTop: 6,
              textAlign: 'center',
              lineHeight: 1.6,
            }}
          >
            Stories of the prophets, read aloud.
          </div>
        </div>
      </div>
    </div>
  )
}

/* ── pieces ── */

function Group({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="settings-glass">
      <div
        style={{
          fontFamily: font.mono,
          fontSize: 10,
          letterSpacing: 1.8,
          color: t.ember,
          textTransform: 'uppercase',
          paddingBottom: 10,
          borderBottom: `1px solid ${t.smoke}`,
          // engraved: the cut line, then the lip of light below it
          boxShadow: '0 1px 0 rgba(232,226,214,0.045)',
          marginBottom: 16,
        }}
      >
        {label}
      </div>
      {children}
    </div>
  )
}

function Choice<T extends string | number>({
  options,
  value,
  onPick,
}: {
  options: { id: T; label: string }[]
  value: T
  onPick: (v: T) => void
}) {
  return (
    <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
      {options.map((o) => {
        const on = o.id === value
        return (
          <button
            key={String(o.id)}
            onClick={() => onPick(o.id)}
            aria-pressed={on}
            style={{
              border: `1px solid ${on ? `${t.ember}90` : t.smoke}`,
              background: on ? `${t.ember}18` : 'transparent',
              color: on ? t.ember : t.ash,
              borderRadius: 22,
              padding: '10px 14px',
              fontFamily: font.body,
              fontSize: 13,
              fontWeight: 650,
              cursor: 'pointer',
            }}
            className="q-chip"
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

function Toggle({
  title,
  detail,
  on,
  onChange,
}: {
  title: string
  detail: string
  on: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <button
      onClick={() => {
        onChange(!on)
        void tick()
      }}
      role="switch"
      aria-checked={on}
      style={{
        display: 'flex',
        width: '100%',
        alignItems: 'flex-start',
        gap: 14,
        textAlign: 'left',
        background: 'none',
        border: 'none',
        padding: '12px 0',
        cursor: 'pointer',
      }}
    >
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontFamily: font.body, fontSize: 15, color: t.bone, fontWeight: 650 }}>{title}</div>
        <div style={{ fontFamily: font.body, fontSize: 13, color: t.muted, lineHeight: 1.55, marginTop: 3, fontWeight: 400 }}>
          {detail}
        </div>
      </div>
      <span
        style={{
          flex: '0 0 auto',
          width: 38,
          height: 21,
          borderRadius: 11,
          border: `1px solid ${on ? `${t.ember}90` : '#2A2723'}`,
          background: on ? `${t.ember}30` : 'transparent',
          position: 'relative',
          marginTop: 2,
          transition: 'background 240ms ease, border-color 240ms ease',
        }}
        className="q-channel"
      >
        <span
          className="q-bead"
          style={{
            position: 'absolute',
            top: 2,
            left: on ? 19 : 2,
            width: 15,
            height: 15,
            borderRadius: '50%',
            background: on ? t.ember : t.muted,
            transition: 'left 240ms cubic-bezier(.2,.7,.2,1), background 240ms ease',
          }}
        />
      </span>
    </button>
  )
}

function Danger({
  label,
  detail,
  armed,
  onPress,
}: {
  label: string
  detail: string
  armed: boolean
  onPress: () => void
}) {
  return (
    <button
      onClick={onPress}
      style={{
        display: 'block',
        width: '100%',
        textAlign: 'left',
        marginTop: 12,
        border: `1px solid ${armed ? `${t.blood}` : t.smoke}`,
        background: armed ? 'rgba(107,42,36,0.16)' : 'transparent',
        borderRadius: 2,
        padding: '12px 14px',
        cursor: 'pointer',
      }}
      className="q-raise q-raise-1 q-press"
    >
      <div
        style={{
          fontFamily: font.mono,
          fontSize: 10,
          letterSpacing: 1.8,
          color: armed ? '#C86A5E' : t.ash,
          textTransform: 'uppercase',
        }}
      >
        {label}
      </div>
      <div style={{ fontFamily: font.body, fontSize: 12.5, color: t.muted, marginTop: 4, fontWeight: 400, lineHeight: 1.5 }}>
        {detail}
      </div>
    </button>
  )
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <div style={{ fontFamily: font.display, fontSize: 24, color: t.bone, lineHeight: 1 }}>{value}</div>
      <div
        style={{
          fontFamily: font.mono,
          fontSize: 10,
          letterSpacing: 1.6,
          color: t.muted,
          textTransform: 'uppercase',
          marginTop: 5,
        }}
      >
        {label}
      </div>
    </div>
  )
}

function Note({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        fontFamily: font.body,
        fontSize: 13,
        color: t.muted,
        lineHeight: 1.65,
        marginTop: 11,
        fontWeight: 400,
      }}
    >
      {children}
    </div>
  )
}
