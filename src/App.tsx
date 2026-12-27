import { useEffect, useState } from 'react'
import type { Area } from './content'
import type { Rhythm } from './rhythms'
import { Nav } from './components/Nav'
import { Hero } from './components/Hero'
import { About, Skills, Research, Experience, Twist, Writing, Contact } from './components/Sections'
import { Archive, Featured } from './components/Projects'
import { GitHub } from './components/GitHub'

// Sections without their own entry in the menu.
const home: Record<string, string> = { 'all-projects': 'projects', security: 'tools', systems: 'tools', twist: 'tools', writing: 'projects' }

export function App() {
  const [active, setActive] = useState('top')
  const [paused, setPaused] = useState(false)
  const [rhythm, setRhythm] = useState<Rhythm>('raw')
  const [area, setArea] = useState<Area>('ai')
  // null until GitHub's data arrives. Links stay visible without it.
  const [published, setPublished] = useState<string[] | null>(null)

  const motion = { paused, onPause: setPaused }
  const showRhythm = (r: Rhythm) => { setRhythm(r); setPaused(false); document.querySelector('.m-brain')?.scrollIntoView({ block: 'center' }) }

  useEffect(() => {
    const seen = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(home[e.target.id] ?? e.target.id)),
      { rootMargin: '-50% 0px -50% 0px' },
    )
    document.querySelectorAll('main > section').forEach((s) => seen.observe(s))
    return () => seen.disconnect()
  }, [])

  return (
    <>
      <a className="skip" href="#tools">Skip to content</a>
      <Nav active={active} />
      <main>
        <Hero motion={motion} />
        <Skills onSelect={setArea} motion={motion} rhythm={rhythm} onRhythm={setRhythm} />
        <Twist motion={motion} />
        <About motion={motion} onRhythm={showRhythm} />
        <Featured published={published} motion={motion} />
        <Research published={published} />
        <Archive area={area} onSelect={setArea} published={published} motion={motion} />
        <Writing />
        <Experience />
        <GitHub onData={setPublished} />
        <Contact motion={motion} />
      </main>
    </>
  )
}
