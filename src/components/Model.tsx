import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type PointerEvent } from 'react'
import { rhythms, type Rhythm } from '../rhythms'
import type { ModelName } from '../studio/models'
import type { View } from '../studio/stage'

const media = (query: string) => {
  const watch = (f: () => void) => { const m = matchMedia(query); m.addEventListener('change', f); return () => m.removeEventListener('change', f) }
  return () => useSyncExternalStore(watch, () => matchMedia(query).matches, () => false)
}
export const useCalm = media('(prefers-reduced-motion: reduce)')
export const useNarrow = media('(max-width: 760px)')

export type Motion = { paused: boolean; onPause: (paused: boolean) => void }
type Part = [name: string, text: string]
type Props = {
  name: ModelName
  /** Width to height, on a wide screen and on a phone. */
  shape: [number, number]
  label: string
  caption?: string
  motion: Motion
  /** Numbered parts, shown while the model is taken apart. */
  parts?: Part[]
  /** Texts of the button that opens and closes it, and what the open state shows. */
  inspect?: [open: string, close: string, text: string]
  /** A sequence people can step through. */
  steps?: Part[]
  rhythm?: Rhythm
  onRhythm?: (r: Rhythm) => void
  pausable?: boolean
  /** Opens by itself once, when the visitor reaches it. */
  reveal?: boolean
  onOpen?: (open: boolean) => void
}

// The 3D code is large, so it waits for the visitor's first move. Until then the page shows pictures and text.
const signs = ['pointermove', 'pointerdown', 'touchstart', 'keydown', 'scroll', 'wheel'] as const
export const awake = typeof window === 'undefined' ? null : new Promise<void>((go) => {
  const start = () => { signs.forEach((n) => removeEventListener(n, start)); go() }
  signs.forEach((n) => addEventListener(n, start, { passive: true }))
})

export function Model({ name, shape, label, caption, motion, parts, inspect, steps, rhythm, onRhythm, pausable, reveal, onOpen }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const marks = useRef<HTMLElement[]>([])
  const view = useRef<View>(null)
  const drag = useRef<number>(null)
  const calm = useCalm(), narrow = useNarrow()
  const [open, setOpen] = useState(false)
  const [part, setPart] = useState(0)
  const [step, setStep] = useState(0)
  const [state, setState] = useState<'waiting' | 'live' | 'failed'>('waiting')
  // Without motion the 3D code loads only when someone asks for a change.
  const picture = calm && !(open || step > 0 || (rhythm && rhythm !== 'raw'))

  const latest = useRef({ open, step, part, rhythm, paused: motion.paused })
  useEffect(() => { latest.current = { open, step, part, rhythm, paused: motion.paused } })

  useEffect(() => {
    if (picture) return
    let gone = false
    const near = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) return
      near.disconnect()
      await awake
      if (gone) return
      try {
        const [{ mount }, build] = await Promise.all([import('../studio/stage'), import('../studio/models').then(({ load }) => load(name, narrow))])
        if (gone) return
        const v = mount(canvas.current!, build, narrow, { calm, marks: marks.current, onStep: setStep })
        view.current = v
        const now = latest.current
        v.set({ paused: now.paused, open: now.open, focus: now.part, ...(now.rhythm && { wave: rhythms[now.rhythm] }), ...(now.step && { step: now.step }) })
        setState('live')
      } catch {
        setState('failed')
      }
    }, { rootMargin: '500px' })
    near.observe(box.current!)
    return () => { gone = true; near.disconnect(); view.current?.destroy(); view.current = null }
  }, [name, narrow, calm, picture])

  useEffect(() => { view.current?.set({ open, focus: part }) }, [open, part])
  useEffect(() => { view.current?.set({ paused: motion.paused }) }, [motion.paused])
  useEffect(() => { if (rhythm) view.current?.set({ wave: rhythms[rhythm] }) }, [rhythm])

  useEffect(() => { onOpen?.(open) }, [open, onOpen])
  useEffect(() => {
    if (!reveal || calm || state !== 'live') return
    let wait = 0
    const reached = new IntersectionObserver(([e]) => {
      clearTimeout(wait)
      if (e.isIntersecting) wait = window.setTimeout(() => { reached.disconnect(); setOpen(true) }, 2200)
    }, { rootMargin: '-45% 0px' })
    reached.observe(box.current!)
    return () => { clearTimeout(wait); reached.disconnect() }
  }, [reveal, calm, state])

  const go = (i: number) => { setStep(i); view.current?.set({ step: i }) }
  const point = (e: PointerEvent) => {
    const r = box.current!.getBoundingClientRect()
    if (drag.current !== null) {
      view.current?.drag((e.clientX - drag.current) / 220, true)
      drag.current = e.clientX
    } else if (e.pointerType === 'mouse') view.current?.point(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1)
  }
  const grab = (e: PointerEvent<HTMLElement>) => { drag.current = e.clientX; e.currentTarget.setPointerCapture(e.pointerId) }
  const release = () => { if (drag.current !== null) { drag.current = null; view.current?.drag(0, false) } }
  const leave = () => { if (drag.current === null) view.current?.point(0, 0) }
  const escape = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }

  const still = picture || state === 'failed'
  const live = state === 'live' && !picture
  const size = narrow ? 'phone' : 'wide'
  return (
    <figure className={`model m-${name}`} onKeyDown={escape} style={{ '--shape': shape[0], '--shape-phone': shape[1] }}>
      <div className="view" ref={box} data-live={live} data-state={picture ? 'still' : state} onPointerDown={grab} onPointerMove={point} onPointerUp={release} onPointerCancel={release} onPointerLeave={leave}>
        {still && <img src={`./models/${name}-${size}.webp`} alt="" loading="lazy" />}
        <canvas ref={canvas} role="img" aria-label={label} />
        {parts && <div className="marks" data-on={open && live} aria-hidden="true">{parts.map(([n], i) => <span key={n} ref={(e) => { if (e) marks.current[i] = e }}><i data-on={i === part}>{i + 1}</i></span>)}</div>}
      </div>
      <figcaption>
        {steps && (
          <>
            <div className="chips" role="group" aria-label="Steps">{steps.map(([n], i) => <button key={n} aria-pressed={i === step} onClick={() => go(i)}>{n}</button>)}</div>
            <div className="texts" aria-live="polite">{steps.map(([n, text], i) => <p key={n} data-on={i === step}>{text}</p>)}</div>
          </>
        )}
        {onRhythm && <div className="chips" role="group" aria-label="Signal shape">{(Object.keys(rhythms) as Rhythm[]).map((r) => <button key={r} aria-pressed={rhythm === r} onClick={() => onRhythm(r)}>{r[0].toUpperCase() + r.slice(1)}</button>)}</div>}
        {(inspect || pausable) && (
          <div className="switches" data-off={state === 'failed'}>
            {inspect && <button className="switch" aria-expanded={open} onClick={() => setOpen(!open)}>{inspect[open ? 1 : 0]}</button>}
            {pausable && !calm && <button onClick={() => motion.onPause(!motion.paused)}>{motion.paused ? 'Play motion' : 'Pause motion'}</button>}
          </div>
        )}
        {/* All texts share one place, so opening the model or choosing a part never moves the page. */}
        {(caption || inspect) && (
          <div className="texts">
            <p data-on={!open}>{caption}</p>
            {inspect && (
              <div data-on={open} aria-live="polite">
                {parts && <div className="chips" role="group" aria-label="Parts">{parts.map(([n], i) => <button key={n} aria-pressed={i === part} onClick={() => setPart(i)}><small>{i + 1}</small> {n}</button>)}</div>}
                {parts ? <div className="texts">{parts.map(([n, text], i) => <p key={n} data-on={open && i === part}>{text}</p>)}</div> : <p>{inspect[2]}</p>}
              </div>
            )}
          </div>
        )}
      </figcaption>
    </figure>
  )
}
