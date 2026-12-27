import { profile } from '../content'
import type { Rhythm } from '../rhythms'
import { Model, type Motion } from './Model'
import { Terminal } from './Terminal'

export function Hero({ motion, onRhythm }: { motion: Motion; onRhythm: (r: Rhythm) => void }) {
  return (
    <section id="top" className="hero">
      <div className="intro">
        <h1><span>Building <b>Software.</b> </span><span>Developing <b>Intelligent Systems.</b> </span><span>Solving <b><span className="whole">Real-World</span> Problems.</b></span></h1>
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
          <Terminal onRhythm={onRhythm} />
        </details>
      </div>
      <Model name="core" shape={[1, 1.05]} motion={motion} pausable
        label="A 3D model of a system: a ball made of layers, held inside three metal rings. Small probes on the middle ring point at the layers."
        caption="A system, and the tests that surround it."
        inspect={['Take it apart', 'Put it back', '']}
        parts={[
          ['Interface', 'What people see and use.'],
          ['Software', 'The services that do the work.'],
          ['Models', 'AI that has to show how it reached an answer.'],
          ['Data', 'What everything above depends on.'],
          ['Tests', 'Eight probes push on every layer until something gives.'],
          ['Protection', 'Keeps out what should not get in.'],
        ]} />
    </section>
  )
}
