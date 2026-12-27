import { useCallback, useEffect, useRef, useState } from 'react'
import { areas, channels, type Area } from './content'
import { createField, type Field, type Mode, type Rhythm } from './field'
import { Nav } from './components/Nav'
import { Hero } from './components/Hero'
import { About, Tools, Contact } from './components/Sections'
import { Projects } from './components/Projects'
import { GitHub } from './components/GitHub'

const sectionMode: Record<string, Mode> = { top: 'raw', about: 'wave', tools: 'bands', projects: 'peaks', github: 'year', contact: 'pulse' }

export function App() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const field = useRef<Field>(null)
  const [active, setActive] = useState('top')
  const [channel, setChannel] = useState(0)
  const [area, setArea] = useState<Area>('ai')
  const [published, setPublished] = useState<string[]>([])
  const [rhythm, setRhythm] = useState<Rhythm>('raw')
  const [paused, setPaused] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    field.current = createField(canvas.current!, channels.length, Object.keys(areas).length)
    const seen = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-50% 0px -50% 0px' },
    )
    document.querySelectorAll('main > section').forEach((s) => seen.observe(s))
    return () => { seen.disconnect(); field.current?.destroy() }
  }, [])

  useEffect(() => {
    field.current?.set({ mode: sectionMode[active], focus: active === 'tools' ? channel : active === 'projects' ? Object.keys(areas).indexOf(area) : -1, rhythm })
  }, [active, channel, area, rhythm])

  useEffect(() => {
    document.documentElement.toggleAttribute('data-still', paused)
    field.current?.set({ paused })
  }, [paused])

  const onData = useCallback((year: number[], repos: string[]) => { field.current?.set({ year }); setPublished(repos) }, [])

  return (
    <>
      <a className="skip" href="#about">Skip to content</a>
      <canvas ref={canvas} className="field" aria-hidden="true" />
      <Nav active={active} />
      <main>
        <Hero rhythm={rhythm} onRhythm={setRhythm} paused={paused} onPause={setPaused} onTurn={(yaw) => field.current?.set({ yaw })} />
        <About onSelect={setArea} />
        <Tools selected={channel} onSelect={setChannel} />
        <Projects area={area} onSelect={setArea} published={published} />
        <GitHub onData={onData} />
        <Contact />
      </main>
    </>
  )
}
