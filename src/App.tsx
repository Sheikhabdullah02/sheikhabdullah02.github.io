import { useEffect, useState } from 'react'
import type { Area } from './content'
import { Nav } from './components/Nav'
import { Hero } from './components/Hero'
import { About, Skills, Experience, Research, Contact } from './components/Sections'
import { Projects } from './components/Projects'
import { GitHub } from './components/GitHub'

export function App() {
  const [active, setActive] = useState('top')
  const [area, setArea] = useState<Area>('ai')
  // null until GitHub's data arrives. Links stay visible without it.
  const [published, setPublished] = useState<string[] | null>(null)

  useEffect(() => {
    const seen = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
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
        <Projects area={area} onSelect={setArea} published={published} />
        <Experience />
        <Research published={published} />
        <GitHub onData={setPublished} />
        <Contact />
      </main>
    </>
  )
}
