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
      <h1><span>Building <b>Software.</b> </span><span>Developing <b>Intelligent Systems.</b> </span><span>Solving <b><span className="whole">Real-World</span> Problems.</b></span></h1>
      <div className="intro">
        <p className="motto">I build it, then I try to break it.</p>
        <p>I'm {profile.name}, a software developer in Karachi working on AI and intelligent systems. I build software, experiment with AI, and test how both behave until I know where they fail and how to improve them.</p>
        <div className="actions">
          <a className="button primary" href="#projects">View my projects</a>
          {profile.cv && <a className="button" href={profile.cv} download>Download CV</a>}
          <a className="button" href={profile.github}>GitHub profile</a>
          <a className="button" href={profile.linkedin}>LinkedIn</a>
        </div>
        <details className="console">
          <summary>Explore this site by typing</summary>
          <Terminal onRhythm={choose} />
        </details>
      </div>
      <figure className="signal" hidden={!drawable}>
        <canvas ref={canvas} role="img" aria-label="A drawing of an idea. Signal traces form a row of hills, and a small network reads points on them and joins them into one answer." onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />
        <figcaption>
          <div className="rhythms" role="group" aria-label="Signal shape">
            {(Object.keys(rhythms) as Rhythm[]).map((r) => <button key={r} aria-pressed={rhythm === r} onClick={() => choose(r)}>{r}</button>)}
          </div>
          <button onClick={() => setPaused(!paused)}>{paused ? 'Play motion' : 'Pause motion'}</button>
        </figcaption>
      </figure>
    </section>
  )
}
