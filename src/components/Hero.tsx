import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { profile } from '../content'
import { createField, rhythms, type Field, type Rhythm } from '../field'
import { Terminal } from './Terminal'

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export function Hero() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const field = useRef<Field>(null)
  const drag = useRef({ x: 0, yaw: 0, on: false })
  const [rhythm, setRhythm] = useState<Rhythm>('raw')
  const [paused, setPaused] = useState(reducedMotion)
  const [drawable, setDrawable] = useState(true)

  useEffect(() => {
    field.current = createField(canvas.current!, () => setPaused(true))
    setDrawable(field.current !== null)
    return () => field.current?.destroy()
  }, [])
  useEffect(() => { field.current?.set({ rhythm }) }, [rhythm])
  useEffect(() => { field.current?.set({ paused }) }, [paused])

  const choose = (r: Rhythm) => { setRhythm(r); if (!reducedMotion()) setPaused(false) }

  const down = (e: PointerEvent<HTMLElement>) => {
    drag.current = { ...drag.current, x: e.clientX, on: true }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const move = (e: PointerEvent) => {
    const d = drag.current
    if (!d.on) return
    // Beyond about 0.5 radians the rows stop hiding each other correctly.
    d.yaw = Math.max(-0.5, Math.min(0.5, d.yaw + (e.clientX - d.x) / 700))
    d.x = e.clientX
    field.current?.set({ yaw: d.yaw })
  }
  const up = () => { drag.current.on = false }

  return (
    <section id="top" className="hero">
      <h1><span>Building Software. </span><span>Developing Intelligent Systems. </span><span>Solving <span className="whole">Real-World</span> Problems.</span></h1>
      <div className="intro">
        <p>I'm <strong>{profile.name}, a {profile.title}</strong> in Karachi, Pakistan. My work spans machine learning, computer vision, EEG signals, data science and secure systems. I like hard technical problems, and turning ideas into things that work.</p>
        <div className="actions">
          <a className="button primary" href="#projects">View my projects</a>
          {profile.cv && <a className="button" href={profile.cv} download>Download CV</a>}
          <a className="button" href={profile.github}>GitHub profile</a>
          <a className="button" href={profile.linkedin}>LinkedIn</a>
        </div>
      </div>
      <figure className="signal" hidden={!drawable}>
        <canvas ref={canvas} role="img" aria-label="Rows of moving signal traces, drawn like hills in ink with a few in bronze." onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />
        <figcaption>
          <div className="rhythms" role="group" aria-label="Signal shape">
            {(Object.keys(rhythms) as Rhythm[]).map((r) => <button key={r} aria-pressed={rhythm === r} onClick={() => choose(r)}>{r}</button>)}
          </div>
          <button onClick={() => setPaused(!paused)}>{paused ? 'Play motion' : 'Pause motion'}</button>
        </figcaption>
      </figure>
      <details className="console">
        <summary>Explore this site by typing</summary>
        <Terminal onRhythm={choose} />
      </details>
    </section>
  )
}
