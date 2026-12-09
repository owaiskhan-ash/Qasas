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
import { setAppearance, useAppearance, type Appearance } from '../lib/appearance'
import { useTokens } from '../lib/tokens'

/** Kept in step with package.json when a release is cut. */
const APP_VERSION = '1.11.0'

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
  const appearance = useAppearance()
  const tk = useTokens()
  const [confirm, setConfirm] = useState<null | 'progress' | 'kept' | 'downloads'>(null)

  const started = Object.keys(loadProgress()).length
  const stats = useMemo(() => {
    const nights = allChapters.length
    const scenes = allChapters.reduce((n, c) => n + c.scenes.length, 0)
    const citations = allChapters.reduce((n, c) => n + c.scenes.reduce((m, s) => m + s.refs.length, 0), 0)
    return { seasons: readyStories.length, nights, scenes, citations }
  }, [])

  return (
    <div className="settings-page" style={{ paddingBottom: 140 }}>
      {/* header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '4px 24px 20px',
        }}
      >
        <h1 style={{ fontFamily: font.display, fontSize: 40, color: tk.bone, margin: 0, letterSpacing: -0.8 }}>
          Settings
        </h1>
        <button
          onClick={onClose}
          style={{
            border: `1px solid ${tk.smoke}`,
            background: 'transparent',
            color: tk.ash,
            borderRadius: 2,
            padding: '7px 13px',
            fontFamily: font.mono,
            fontSize: 9,
            letterSpacing: 2,
            textTransform: 'uppercase',
            cursor: 'pointer',
          }}
          className="q-chip"
        >
          Done
        </button>
      </div>

      <div style={{ padding: '0 24px' }}>
        {/* ── appearance ── */}
        <Group label="Appearance">
          <Choice
            options={[
              { id: 'light', label: 'Paper' },
              { id: 'dark', label: 'Night' },
            ]}
            value={appearance}
            onPick={(v) => setAppearance(v as Appearance)}
          />
          <Note>Paper is the layered day and its cut-out illustrations. Night brings back the dark reading room and the paintings it shipped with.</Note>
        </Group>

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
        <Group label="Listening">
          <Toggle
            title="Autoplay the next chapter"
            detail="When a chapter ends, begin the next one after a short pause."
            on={prefs.autoplay}
            onChange={(v) => prefsStore.set('autoplay', v)}
          />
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
          <Toggle
            title="Sanctuary echo"
            detail="A very subtle warm reverb around the narration voice."
            on={prefs.echo}
            onChange={(v) => prefsStore.set('echo', v)}
          />
          <Toggle
            title="Stereo earphones"
            detail="Gentle left-right spatial depth tuned for earphones."
            on={prefs.stereo}
            onChange={(v) => prefsStore.set('stereo', v)}
          />
          <div style={{ padding: '12px 0 4px' }}>
            <div style={{ fontFamily: font.body, fontSize: 14, color: tk.bone, fontWeight: 400 }}>Reverence</div>
            <div
              style={{
                fontFamily: font.body,
                fontSize: 11.5,
                color: tk.muted,
                lineHeight: 1.55,
                margin: '3px 0 10px',
                fontWeight: 300,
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
              color: tk.ash,
              lineHeight: 1.8,
              fontWeight: 300,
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
          <div style={{ fontFamily: font.display, fontSize: 26, color: tk.bone, lineHeight: 1.15, letterSpacing: -0.4 }}>
            Qasas
          </div>
          <div
            style={{
              fontFamily: font.arabic,
              fontSize: 19,
              color: `${tk.ember}CC`,
              direction: 'rtl',
              marginTop: 6,
              marginBottom: 14,
            }}
          >
            قصص الأنبياء
          </div>

          <div style={{ fontFamily: font.body, fontSize: 13, color: tk.ash, lineHeight: 1.8, fontWeight: 300 }}>
            Stories of the prophets and the righteous, told slowly across {stats.seasons} seasons:{' '}
            {readyStories.map((s) => s.prophet).join(', ')}. Each chapter is built to be listened to in the dark and
            ends somewhere it is possible to stop.
          </div>

          <div
            style={{
              fontFamily: font.body,
              fontSize: 13,
              color: tk.ash,
              lineHeight: 1.8,
              fontWeight: 300,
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
              color: tk.ash,
              lineHeight: 1.8,
              fontWeight: 300,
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
              gap: 24,
              marginTop: 20,
              paddingTop: 16,
              borderTop: `1px solid ${tk.smoke}`,
            }}
          >
            <Stat value={String(stats.seasons)} label="Seasons" />
            <Stat value={String(stats.nights)} label="Chapters" />
            <Stat value={String(stats.scenes)} label="Scenes" />
            <Stat value={String(stats.citations)} label="Citations" />
          </div>

          <div style={{ fontFamily: font.mono, fontSize: 8.5, letterSpacing: 2, color: tk.muted, textTransform: 'uppercase', marginTop: 18 }}>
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
            src="assets/app-icon.png"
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
              fontSize: 8,
              letterSpacing: 3.4,
              color: tk.muted,
              textTransform: 'uppercase',
              marginTop: 14,
            }}
          >
            Qasas · قصص
          </div>
          <div
            style={{
              fontFamily: font.body,
              fontSize: 10.5,
              color: '#33302C',
              fontWeight: 300,
              marginTop: 6,
              textAlign: 'center',
              lineHeight: 1.6,
            }}
          >
            A lamp on a page, lit for reading.
          </div>
        </div>
      </div>
    </div>
  )
}

/* ── pieces ── */

function Group({ label, children }: { label: string; children: React.ReactNode }) {
  const tk = useTokens()
  return (
    <div style={{ marginBottom: 34 }}>
      <div
        style={{
          fontFamily: font.mono,
          fontSize: 9,
          letterSpacing: 3,
          color: tk.ember,
          textTransform: 'uppercase',
          paddingBottom: 10,
          borderBottom: `1px solid ${tk.smoke}`,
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
  const tk = useTokens()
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
              border: `1px solid ${on ? `${tk.ember}90` : tk.smoke}`,
              background: on ? `${tk.ember}18` : 'transparent',
              color: on ? tk.ember : tk.ash,
              borderRadius: 2,
              padding: '9px 15px',
              fontFamily: font.mono,
              fontSize: 9.5,
              letterSpacing: 1.4,
              textTransform: 'uppercase',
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
  const tk = useTokens()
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
        <div style={{ fontFamily: font.body, fontSize: 14, color: tk.bone, fontWeight: 400 }}>{title}</div>
        <div style={{ fontFamily: font.body, fontSize: 11.5, color: tk.muted, lineHeight: 1.55, marginTop: 3, fontWeight: 300 }}>
          {detail}
        </div>
      </div>
      <span
        style={{
          flex: '0 0 auto',
          width: 38,
          height: 21,
          borderRadius: 11,
          border: `1px solid ${on ? `${tk.ember}90` : '#2A2723'}`,
          background: on ? `${tk.ember}30` : 'transparent',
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
            background: on ? tk.ember : tk.muted,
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
  const tk = useTokens()
  return (
    <button
      onClick={onPress}
      style={{
        display: 'block',
        width: '100%',
        textAlign: 'left',
        marginTop: 12,
        border: `1px solid ${armed ? `${tk.blood}` : tk.smoke}`,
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
          fontSize: 9,
          letterSpacing: 1.8,
          color: armed ? '#C86A5E' : tk.ash,
          textTransform: 'uppercase',
        }}
      >
        {label}
      </div>
      <div style={{ fontFamily: font.body, fontSize: 11, color: tk.muted, marginTop: 4, fontWeight: 300, lineHeight: 1.5 }}>
        {detail}
      </div>
    </button>
  )
}

function Stat({ value, label }: { value: string; label: string }) {
  const tk = useTokens()
  return (
    <div>
      <div style={{ fontFamily: font.display, fontSize: 24, color: tk.bone, lineHeight: 1 }}>{value}</div>
      <div
        style={{
          fontFamily: font.mono,
          fontSize: 7.5,
          letterSpacing: 1.6,
          color: tk.muted,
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
  const tk = useTokens()
  return (
    <div
      style={{
        fontFamily: font.body,
        fontSize: 11.5,
        color: tk.muted,
        lineHeight: 1.65,
        marginTop: 11,
        fontWeight: 300,
      }}
    >
      {children}
    </div>
  )
}
