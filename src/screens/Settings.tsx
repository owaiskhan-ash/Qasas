import { useState } from 'react'
import { font, t } from '../lib/theme'
import { useLang } from '../lib/lang'
import { usePrefs, prefsStore, SPEEDS, type Speed } from '../lib/prefs'
import { useSleep, sleepStore } from '../lib/sleep'
import { keptStore, useKept } from '../lib/kept'
import { loadProgress, clearProgress } from '../lib/store'
import { tick, press } from '../lib/haptics'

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
  const [confirm, setConfirm] = useState<null | 'progress' | 'kept'>(null)

  const started = Object.keys(loadProgress()).length

  return (
    <div style={{ paddingBottom: 60 }}>
      {/* header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '4px 24px 20px',
        }}
      >
        <h1 style={{ fontFamily: font.display, fontSize: 40, color: t.bone, margin: 0, letterSpacing: -0.8 }}>
          Settings
        </h1>
        <button
          onClick={onClose}
          style={{
            border: `1px solid ${t.smoke}`,
            background: 'transparent',
            color: t.ash,
            borderRadius: 2,
            padding: '7px 13px',
            fontFamily: font.mono,
            fontSize: 9,
            letterSpacing: 2,
            textTransform: 'uppercase',
            cursor: 'pointer',
          }}
        >
          Done
        </button>
      </div>

      <div style={{ padding: '0 24px' }}>
        {/* ── language ── */}
        <Group label="Narration language">
          <Choice
            options={[
              { id: 'en', label: 'English' },
              { id: 'ur', label: 'اردو' },
            ]}
            value={lang}
            onPick={(v) => {
              setLang(v as 'en' | 'ur')
              void tick()
            }}
          />
          <Note>
            Changes the voice, the script and the recitation together. The night you are on stays where it is,
            by scene.
          </Note>
        </Group>

        {/* ── reading ── */}
        <Group label="Speed">
          <Choice
            options={SPEEDS.map((s) => ({ id: s, label: s === 1 ? 'Normal' : `${s}x` }))}
            value={prefs.speed}
            onPick={(v) => prefsStore.setSpeed(v as Speed)}
          />
          <Note>Applies immediately, and to every night after this one.</Note>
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
          <Note>Urdu in Nastaliq needs more room than English. Large is worth trying.</Note>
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
            title="Autoplay the next night"
            detail="When a night ends, begin the next one after a short pause."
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
        </Group>

        {/* ── sleep timer ── */}
        <Group label="Sleep timer">
          <Choice
            options={[
              { id: 'off', label: 'Off' },
              { id: 10, label: '10m' },
              { id: 20, label: '20m' },
              { id: 30, label: '30m' },
              { id: 'night', label: 'End of night' },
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
              fontWeight: 300,
            }}
          >
            {started} {started === 1 ? 'night' : 'nights'} opened, {kept.length}{' '}
            {kept.length === 1 ? 'verse' : 'verses'} kept. All of it stays on this device.
          </div>

          <Danger
            label={confirm === 'progress' ? 'Tap again to clear' : 'Clear listening progress'}
            detail="Nights forget where you stopped. Kept verses are untouched."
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
          <div style={{ fontFamily: font.body, fontSize: 12.5, color: t.ash, lineHeight: 1.85, fontWeight: 300 }}>
            <strong style={{ color: t.bone, fontWeight: 400 }}>Qasas</strong> · six nights of Yūsuf, 29 scenes, in
            English and Urdu.
            <br />
            Every line is sourced. Qur’an first, then the Two Ṣaḥīḥs, then Tafsīr Ibn Kathīr. Where the sources
            are silent, the app says so.
            <br />
            Qur’an recitation is always a human reciter. Story prose is synthesised.
          </div>
          <div
            style={{
              marginTop: 14,
              fontFamily: font.mono,
              fontSize: 8.5,
              letterSpacing: 2,
              color: '#3F3D38',
              textTransform: 'uppercase',
            }}
          >
            Version 1.1.0
          </div>
        </Group>
      </div>
    </div>
  )
}

/* ── pieces ── */

function Group({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 34 }}>
      <div
        style={{
          fontFamily: font.mono,
          fontSize: 9,
          letterSpacing: 3,
          color: t.ember,
          textTransform: 'uppercase',
          paddingBottom: 10,
          borderBottom: `1px solid ${t.smoke}`,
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
              borderRadius: 2,
              padding: '9px 15px',
              fontFamily: font.mono,
              fontSize: 9.5,
              letterSpacing: 1.4,
              textTransform: 'uppercase',
              cursor: 'pointer',
            }}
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
        <div style={{ fontFamily: font.body, fontSize: 14, color: t.bone, fontWeight: 400 }}>{title}</div>
        <div style={{ fontFamily: font.body, fontSize: 11.5, color: '#5C5A56', lineHeight: 1.55, marginTop: 3, fontWeight: 300 }}>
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
      >
        <span
          style={{
            position: 'absolute',
            top: 2,
            left: on ? 19 : 2,
            width: 15,
            height: 15,
            borderRadius: '50%',
            background: on ? t.ember : '#4A4844',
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
    >
      <div
        style={{
          fontFamily: font.mono,
          fontSize: 9,
          letterSpacing: 1.8,
          color: armed ? '#C86A5E' : t.ash,
          textTransform: 'uppercase',
        }}
      >
        {label}
      </div>
      <div style={{ fontFamily: font.body, fontSize: 11, color: '#5C5A56', marginTop: 4, fontWeight: 300, lineHeight: 1.5 }}>
        {detail}
      </div>
    </button>
  )
}

function Note({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        fontFamily: font.body,
        fontSize: 11.5,
        color: '#5C5A56',
        lineHeight: 1.65,
        marginTop: 11,
        fontWeight: 300,
      }}
    >
      {children}
    </div>
  )
}
