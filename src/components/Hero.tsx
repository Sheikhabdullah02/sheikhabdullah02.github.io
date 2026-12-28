import { useEffect, useRef, useState } from 'react'
import { newTab, profile } from '../content'
import { items } from '../hero-topics'
import { HeroCards } from './HeroCards'
import { awake, useCalm, useNarrow, type Motion } from './Model'

type Room = Awaited<ReturnType<typeof import('../studio/room').room>>

export function Hero({ motion }: { motion: Motion }) {
  const calm = useCalm(), narrow = useNarrow()
  const [chosen, setChosen] = useState(-1), [live, setLive] = useState(false), [up, setUp] = useState(false), [seen, setSeen] = useState(true)
  const canvas = useRef<HTMLCanvasElement>(null), scene = useRef<Room>(null), frame = useRef<HTMLDivElement>(null), from = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    let gone = false
    awake!.then(() => gone ? undefined : import('../studio/room')).then((m) => m?.room(canvas.current!, narrow ? 'phone' : 'wide', calm)).then((r) => {
      if (gone) return r?.destroy()
      scene.current = r!
      setLive(true)
    }).catch(() => {}) // Without WebGL the picture stays, and the topics still work.
    return () => { gone = true; scene.current?.destroy(); scene.current = null; setLive(false) }
  }, [narrow, calm])
  useEffect(() => { awake!.then(() => setUp(true)) }, [])
  useEffect(() => { // The cards rest once they are scrolled away.
    const eye = new IntersectionObserver(([e]) => setSeen(e.isIntersecting))
    eye.observe(frame.current!)
    return () => eye.disconnect()
  }, [])
  useEffect(() => { scene.current?.play(!motion.paused) }, [motion.paused, live])

  const item = items[chosen]
  const pick = (i: number, button: HTMLButtonElement) => { from.current = button; setChosen(i === chosen ? -1 : i) }
  const close = () => { setChosen(-1); from.current?.focus() }
  return (
    <section id="top" onKeyDown={(e) => { if (e.key === 'Escape' && item) close() }}
      onPointerMove={(e) => { if (e.pointerType !== 'mouse' || calm) return; const r = canvas.current!.getBoundingClientRect(); scene.current?.aim(((e.clientX - r.x) / r.width) * 2 - 1, 1 - ((e.clientY - r.y) / r.height) * 2) }}>
      <div className="hero">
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
        <picture><source media="(max-width: 760px)" srcSet="./hero/still-phone.webp" /><img src="./hero/still-wide.webp" alt="Sheikh Abdullah in a green jacket, standing on a round platform in a dark green room." fetchPriority="high" /></picture>
        <canvas key={String(narrow)} ref={canvas} aria-hidden="true" />
        {!calm && up && <button className="button hold" onClick={() => motion.onPause(!motion.paused)}>{motion.paused ? 'Play motion' : 'Pause motion'}</button>}
      </div>
      <div className="note-place" aria-live="polite">
        {item && <div className="note"><h2>{item.title}</h2><p>{item.text}</p><a href={item.link} {...newTab(item.link)}>{item.go}</a><button aria-label="Close" onClick={close}>×</button></div>}
      </div>
      </div>
      <div className="frame" ref={frame}><HeroCards items={items} chosen={chosen} moving={up && seen && !calm && !motion.paused} onPick={pick} /></div>
    </section>
  )
}
