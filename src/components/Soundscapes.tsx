import { environments, presets, prefsStore, usePrefs, type Preset, type Sound } from '../lib/prefs'
import { tick } from '../lib/haptics'
import './soundscapes.css'

const sounds: Record<Sound,[string,string]> = {
  rain:['Rain','M5 14a4 4 0 1 1 2-8 6 6 0 0 1 11 2 3 3 0 0 1 0 6M9 13l-2 4m6-4-3 7m7-7-2 5'],
  waves:['Waves','M2 7q3-3 6 0t6 0 7 0M2 12q3-3 6 0t6 0 7 0M2 17q3-3 6 0t6 0 7 0'],
  desert:['Desert','M2 9h11a3 3 0 1 0-3-3M4 12h15a2 2 0 1 0-2-2M2 15h12a3 3 0 1 1-3 3'],
  fire:['Campfire','M12 2c2 6-6 7-3 11 1-1 2-2 2-4 5 4 6 7 1 10-7-1-9-7-5-12-1 4 0 4 1 3M12 2c7 6 12 13 3 17M4 22l16-2M4 20l16 2'],
  forest:['Forest','M9 3 3 12h3l-4 6h14l-4-6h3ZM9 18v4M16 6l5 7h-2l3 5h-4M17 18v4'],
  thunder:['Thunder','M6 15a4 4 0 1 1 1-8 6 6 0 0 1 11 2 3 3 0 1 1 0 6M13 10l-5 7h4l-1 5 5-8h-4Z'],
  night:['Night','M20 15a9 9 0 0 1-11-12A9 9 0 1 0 20 15ZM17 2v6M14 5h6'],
}
export function SoundIcon({kind}:{kind?:Sound}) {
  return <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={kind ? sounds[kind][1] : 'M3 10v4m4.5-8v12M12 3v18m4.5-13v8M21 10v4'}/>
  </svg>
}

export function Presets({onCinema}: {onCinema?: () => void}) {
  const prefs = usePrefs()
  return <div className="listen-presets" aria-label="Listening presets" role="group">
    {(Object.keys(presets) as Preset[]).map(name => {
      const selected = Object.entries(presets[name]).every(([k,v]) => prefs[k as keyof typeof prefs] === v)
      return <button key={name} aria-pressed={selected} onClick={() => {
        if (name === 'Cinema') {
          sessionStorage.setItem('qasas.playerMode', 'Cinema')
          onCinema?.()
        }
        prefsStore.patch(presets[name])
        void tick()
      }}>{name}</button>
    })}
  </div>
}

export function Soundscapes(){
  const {environment:a,secondSound:b,environmentLevel:x,secondLevel:y,adaptive} = usePrefs()
  const full = !adaptive && a !== 'off' && b !== 'off'
  function toggle(sound:Sound) {
    void tick()
    if (adaptive || a === 'off') prefsStore.patch({adaptive:false, environment:sound, secondSound:'off'})
    else if (a === sound && b === 'off') prefsStore.set('environment','off')
    else if (a === sound) prefsStore.patch({environment:b,environmentLevel:y,secondSound:'off',secondLevel:x})
    else prefsStore.set('secondSound', b === sound ? 'off' : sound)
  }
  return <section className="soundscape">
    <div className="sound-grid">
      <button aria-pressed={!adaptive && a==='off' && b==='off'} onClick={()=>prefsStore.patch({adaptive:false,environment:'off',secondSound:'off'})}>
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><path d="M12 3v8M7 6a8 8 0 1 0 10 0"/></svg>Off
      </button>
      {environments.map(sound => {
        const on = !adaptive && (sound===a || sound===b)
        return <button key={sound} aria-pressed={on} disabled={full && !on} onClick={()=>toggle(sound)}>
          <SoundIcon kind={sound}/>{sounds[sound][0]}
        </button>
      })}
      <button aria-pressed={adaptive} onClick={()=>prefsStore.patch({adaptive:true,environment:'off',secondSound:'off'})}><SoundIcon/>Story</button>
    </div>
    <p>{adaptive ? 'Story mode follows the scene automatically.' : full ? 'Turn one sound off to replace it.' : 'Mix up to two sounds under the narration.'}</p>
    {[a,b].map((sound,i)=>{
      if (sound==='off' && !(adaptive && i===0)) return null
      const name = sound==='off' ? 'Story' : sounds[sound][0]
      const level = i===0 ? x : y
      return <label key={name}>{name}<input type="range" min="0" max="100" value={level} aria-label={name+' volume'}
        onChange={e=>prefsStore.set(i===0 ? 'environmentLevel':'secondLevel',e.currentTarget.valueAsNumber)}/><output>{level}%</output></label>
    })}
  </section>
}
