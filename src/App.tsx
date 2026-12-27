import { useEffect, useState } from 'react'
import type { Area } from './content'
import { Nav } from './components/Nav'
import { Hero } from './components/Hero'
import { About, Skills, Research, Experience, Contact } from './components/Sections'
import { Archive, Featured } from './components/Projects'
import { GitHub } from './components/GitHub'

export function App() {
  const [active, setActive] = useState('top')
  const [area, setArea] = useState<Area>('ai')
  // null until GitHub's data arrives. Links stay visible without it.
  const [published, setPublished] = useState<string[] | null>(null)

  useEffect(() => {
    const seen = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id === 'all-projects' ? 'projects' : e.target.id)),
      { rootMargin: '-50% 0px -50% 0px' },
    )
    document.querySelectorAll('main > section').forEach((s) => seen.observe(s))
    return () => seen.disconnect()
  }, [])

  return (
    <>
      <a className="skip" href="#about">Skip to content</a>
      <Nav active={active} />
      <main>
        <Hero />
        <About onSelect={setArea} />
        <Skills />
        <Featured published={published} />
        <Research published={published} />
        <Archive area={area} onSelect={setArea} published={published} />
        <Experience />
        <GitHub onData={setPublished} />
        <Contact />
      </main>
    </>
  )
}
