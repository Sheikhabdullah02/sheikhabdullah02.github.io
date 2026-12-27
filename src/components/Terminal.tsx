import { useEffect, useRef, useState, type FormEvent } from 'react'
import { areas, channels, profile, projects, sections } from '../content'
import { rhythms, type Rhythm } from '../field'

type Line = { input?: string; output: string }

const replies: Record<Rhythm, string> = {
  raw: 'Back to the raw signal.',
  alpha: 'Alpha rhythm, 8 to 13 Hz in a real recording. Slow and regular.',
  beta: 'Beta rhythm, 13 to 30 Hz in a real recording. Faster and smaller.',
  noise: 'Noise. This is what filtering is for.',
  flat: 'Flat. Check the sensor.',
}

export function Terminal({ rhythm, onRhythm }: { rhythm: Rhythm; onRhythm: (r: Rhythm) => void }) {
  const [lines, setLines] = useState<Line[]>([{ output: 'Change the signal behind this page, or type help.' }])
  const [value, setValue] = useState('')
  const log = useRef<HTMLDivElement>(null)

  useEffect(() => { log.current?.scrollTo(0, log.current.scrollHeight) }, [lines])

  function run(raw: string) {
    const input = raw.trim()
    const command = input.toLowerCase()
    if (!command) return
    if (command === 'clear') return setLines([])
    let output = `No command called "${input}". Type help to see the list.`
    if (Object.hasOwn(rhythms, command)) {
      onRhythm(command as Rhythm)
      output = replies[command as Rhythm]
    } else if (command === 'help') {
      output = `Signal: ${Object.keys(rhythms).join(', ')}\nFacts: whoami, skills, work, clear\nGo to: ${sections.map((s) => s.id).join(', ')}`
    } else if (command === 'whoami') {
      output = `${profile.name}, ${profile.title}. I work in: ${Object.values(areas).map((a) => a.name).join(', ')}.`
    } else if (command === 'skills') {
      output = channels.map((c) => `${c.name}: ${c.tools.join(', ')}`).join('\n')
    } else if (command === 'work') {
      output = Object.entries(areas).map(([k, a]) => `${a.name}: ${projects.filter((p) => p.area === k).map((p) => p.title).join(', ')}`).join('\n')
    } else if (sections.some((s) => s.id === command)) {
      document.getElementById(command)?.scrollIntoView()
      output = `Going to ${command}.`
    }
    setLines((l) => [...l.slice(-20), { input, output }])
  }

  const submit = (e: FormEvent) => { e.preventDefault(); run(value); setValue('') }

  return (
    <div className="terminal">
      <div className="log" ref={log} role="log" aria-label="Terminal output" tabIndex={0}>
        {lines.map((l, i) => <div key={i}>{l.input && <b>{l.input}</b>}<p>{l.output}</p></div>)}
      </div>
      <form onSubmit={submit}>
        <label htmlFor="cmd">Command</label>
        <input id="cmd" value={value} onChange={(e) => setValue(e.target.value)} autoComplete="off" autoCapitalize="none" spellCheck={false} placeholder="help" />
      </form>
      <div className="presets">
        {(Object.keys(rhythms) as Rhythm[]).map((r) => <button key={r} aria-pressed={rhythm === r} onClick={() => run(r)}>{r}</button>)}
      </div>
    </div>
  )
}
