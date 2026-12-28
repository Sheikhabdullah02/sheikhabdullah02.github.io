import { useEffect, useRef, useState } from 'react'
import { facts, newTab, profile } from '../content'
import { items } from '../hero-topics'
import { awake, useCalm, useNarrow, type Motion } from './Model'

type Room = Awaited<ReturnType<typeof import('../studio/room').room>>

export function Hero({ motion }: { motion: Motion }) {
  const calm = useCalm(), narrow = useNarrow()
  const [chosen, setChosen] = useState(-1), [live, setLive] = useState(false)
  const canvas = useRef<HTMLCanvasElement>(null), scene = useRef<Room>(null), from = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    let gone = false
    awake!.then(() => gone ? undefined : import('../studio/room')).then((m) => m?.room(canvas.current!, narrow ? 'phone' : 'wide', calm)).then((r) => {
      if (gone) return r?.destroy()
      scene.current = r!
      setLive(true)
    }).catch(() => {}) // Without WebGL the picture stays, and the topics still work.
    return () => { gone = true; scene.current?.destroy(); scene.current = null; setLive(false) }
  }, [narrow, calm])
  useEffect(() => { scene.current?.choose(chosen) }, [chosen, live])
  useEffect(() => { scene.current?.play(!motion.paused) }, [motion.paused, live])

  const item = items[chosen]
  const pick = (i: number) => setChosen(i === chosen ? -1 : i)
  const close = () => { setChosen(-1); from.current?.focus() }
  const place = (e: { clientX: number; clientY: number }) => { const r = canvas.current!.getBoundingClientRect(); return [(e.clientX - r.x) / r.width, (e.clientY - r.y) / r.height] as const }
  return (
    <section id="top" className="hero" onKeyDown={(e) => { if (e.key === 'Escape' && item) close() }}
      onPointerMove={(e) => { if (e.pointerType !== 'mouse' || calm) return; const [x, y] = place(e); scene.current?.aim(x * 2 - 1, 1 - y * 2) }}>
      <div className="intro">
        <h1><span>I build it. </span><span className="red">Break it. </span><span>Understand it. </span><span>Rebuild it.</span></h1>
        <p>I have a habit of asking one question too many. A business problem can lead me into building an application, a curious pattern can turn into an AI experiment, and a brain signal can send me down a biomedical rabbit hole. I follow the trail and build things along the way. Before long, I’m trying my hardest to break them, questioning the results and finding things I wasn’t even looking for. I guess I just have trouble leaving things unexplored.</p>
        <p className="motto">Curiosity builds. Skepticism makes it better.</p>
        <div className="actions">
          <a className="button primary" href="#projects">Explore My Work</a>
          {profile.cv && <a className="button" href={profile.cv} download>Download CV</a>}
        </div>
      </div>
      <div className="stage" data-live={live}>
        <picture><source media="(max-width: 760px)" srcSet="./hero/still-phone.webp" /><img src="./hero/still-wide.webp" alt="Sheikh Abdullah in a green jacket, standing between six glass displays." fetchPriority="high" /></picture>
        <canvas key={String(narrow)} ref={canvas} aria-hidden="true" onClick={(e) => { const i = scene.current?.at(...place(e)) ?? -1; if (i >= 0) pick(i) }} />
        {!calm && live && <button className="button hold" onClick={() => motion.onPause(!motion.paused)}>{motion.paused ? 'Play motion' : 'Pause motion'}</button>}
        <div className="bar">
          <div className="topics" role="group" aria-label="What I work on">
            {items.map((x, i) => <button key={x.id} aria-pressed={chosen === i} onClick={(e) => { from.current = e.currentTarget; pick(i) }}>{x.name}</button>)}
          </div>
        </div>
      </div>
      <div className="note-place" aria-live="polite">
        {item && <div className="note"><h2>{item.title}</h2><p>{item.text}</p><a href={item.link} {...newTab(item.link)}>{item.go}</a><button aria-label="Close" onClick={close}>×</button></div>}
      </div>
      <dl className="glance">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
    </section>
  )
}
