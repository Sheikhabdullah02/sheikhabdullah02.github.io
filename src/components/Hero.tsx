import { useRef, type PointerEvent } from 'react'
import { profile } from '../content'
import type { Rhythm } from '../field'
import { Terminal } from './Terminal'

type Props = { rhythm: Rhythm; onRhythm: (r: Rhythm) => void; paused: boolean; onPause: (p: boolean) => void; onTurn: (yaw: number) => void }

export function Hero({ rhythm, onRhythm, paused, onPause, onTurn }: Props) {
  const drag = useRef({ x: 0, yaw: 0, on: false })
  const down = (e: PointerEvent<HTMLElement>) => {
    if ((e.target as Element).closest('a, button, input, .terminal, h1, p')) return
    drag.current = { ...drag.current, x: e.clientX, on: true }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const move = (e: PointerEvent) => {
    const d = drag.current
    if (!d.on) return
    // Beyond about 0.5 radians the rows stop hiding each other correctly.
    d.yaw = Math.max(-0.5, Math.min(0.5, d.yaw + (e.clientX - d.x) / 700))
    d.x = e.clientX
    onTurn(d.yaw)
  }
  const up = () => { drag.current.on = false }

  return (
    <section id="top" className="hero" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
      <h1 aria-label={profile.name}>
        {profile.name.split(' ').map((word) => <span key={word} aria-hidden="true">{word}</span>)}
      </h1>
      <div className="intro">
        <p>I build data and AI tools, and check whether their results hold up. Computer Systems Engineering student at UIT University, Karachi.</p>
        <div className="actions">
          <a className="button primary" href="#projects">See projects</a>
          <a className="button" href={profile.github}>GitHub profile</a>
        </div>
      </div>
      <Terminal rhythm={rhythm} onRhythm={onRhythm} />
      <div className="hero-foot">
        <a href="#about" className="scroll">Scroll to follow the signal</a>
        <button className="quiet" onClick={() => onPause(!paused)}>{paused ? 'Play motion' : 'Pause motion'}</button>
      </div>
    </section>
  )
}
