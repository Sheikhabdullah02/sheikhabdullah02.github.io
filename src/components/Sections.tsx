import { useState } from 'react'
import { areas, certificates, channels, education, experience, experiments, newTab, pillars, profile, projects, type Area, notes, websites } from '../content'
import type { Rhythm } from '../rhythms'
import { Terminal } from './Terminal'
import { Pipeline } from './Diagrams'
import { Model, type Motion } from './Model'
import { inArea, Links, Visual } from './Projects'

const channel = (name: string) => channels.find((c) => c.name === name)!
const list = (items: string[]) => items.map((t, i) => (i ? t[0].toLowerCase() + t.slice(1) : t)).join(', ')

function Channel({ name, title = true }: { name: string; title?: boolean }) {
  const c = channel(name)
  return (
    <div className="channel">
      {title && <h4>{c.name}</h4>}
      <p>{list(c.does)}.</p>
      <p className="core">{c.core.join(', ')}</p>
      <p>Also used: {c.used.join(', ')}</p>
      {c.exploring && <p>Exploring: {c.exploring}</p>}
    </div>
  )
}

export function About({ motion, onRhythm }: { motion: Motion; onRhythm: (r: Rhythm) => void }) {
  return (
    <section id="about">
      <div className="about">
        <Model name="assembly" shape={[1.06, 1.06]} motion={motion}
          label="A 3D model of a small machine with two gears, a column and a lid. It is built, tested under a press, breaks at the lid, and gets a copper band that holds the lid together."
          steps={[
            ['Build', 'A first version, put together quickly.'],
            ['Test', 'It runs. Now it has to work under pressure.'],
            ['Break', 'I push until one part gives way.'],
            ['Improve', 'The weak part comes back stronger.'],
          ]} />
        <div>
          <h2>How I work</h2>
          <p>I like working software more than slides about software. I build a first version quickly, then look for the input that breaks it.</p>
          <p>I work across the whole system: models, databases, web apps, networks and circuits. I have also seen aircraft maintenance at PIA, where mistakes are expensive, and trained image models at CodeAlpha.</p>
          <details className="console">
            <summary>Explore this site by typing</summary>
            <Terminal onRhythm={onRhythm} />
          </details>
        </div>
      </div>
    </section>
  )
}

const looks = {
  network: (motion: Motion) => (
    <Model name="network" shape={[1.5, 1.05]} motion={motion}
      label="A 3D model of a neural network. A picture of the number seven enters on the left and passes through two layers of nodes to three possible answers."
      caption="How a network reads a picture. An illustration, not one of my models."
      inspect={['Inspect the layers', 'Close', '']}
      parts={[
        ['Picture', 'Every square is one number the network can read.'],
        ['First layer', 'Finds small things, such as edges.'],
        ['Second layer', 'Joins the edges into shapes.'],
        ['Answer', 'Each node stands for one possible answer.'],
      ]} />
  ),
  architecture: (motion: Motion) => (
    <Model name="architecture" shape={[1.05, 1]} motion={motion}
      label="A 3D model of an application in four levels: a screen on top, an API, six services and a database."
      caption="A request travels from the screen to the database and back."
      inspect={['Separate the levels', 'Close', '']}
      parts={[
        ['Frontend', 'The pages and buttons people use.'],
        ['API', 'The single door between the screen and everything below.'],
        ['Services', 'Each does one job: sign-in, orders, search.'],
        ['Database', 'Keeps the records, even when two people press Buy at once.'],
      ]} />
  ),
  data: (motion: Motion) => (
    <Model name="data" shape={[1.5, 1.15]} motion={motion}
      label="A 3D chart of 178 wines in three colours, one for each grape variety. They form three groups above a surface that rises where more wines are close together."
      caption="Real data: 178 wines from my Marginalia project, placed by all 13 measurements. Each colour is a grape variety, and the surface rises where wines crowd together."
      inspect={['Use only 2 measurements', 'Use all 13', 'With only alcohol and malic acid, the three varieties overlap. One picture can hide what the full data shows.']} />
  ),
}

const next = (text: string) => <p className="next">{text}</p>

export function Skills({ onSelect, motion, rhythm, onRhythm }: { onSelect: (a: Area) => void; motion: Motion; rhythm: Rhythm; onRhythm: (r: Rhythm) => void }) {
  const chapter = (n: number, name: string) => <h3><span className="number" aria-hidden="true">{n}</span>{name}</h3>
  const shortcuts = (keys: Area[]) => <ul className="shortcuts">{keys.map((a) => <li key={a}><a href="#all-projects" onClick={() => onSelect(a)}>{areas[a].name}</a> <small>{inArea(a).length} projects</small></li>)}</ul>
  return (
    <>
      <section id="tools" className="green chapter">
        <div className="opening">
          <h2>Can a ripple tell two epilepsies apart?</h2>
          <div>
            {chapter(1, 'Brain signals')}
            <p>I measured fast ripples in the sleep recordings of 30 patients. One group seemed to have more, but the difference could be chance. <a href="./work/ripplecortex/">Read the study</a></p>
            <Channel name="Biomedical signal processing" title={false} />
          </div>
        </div>
        <Model name="brain" shape={[2.25, 0.86]} motion={motion} pausable rhythm={rhythm} onRhythm={onRhythm}
          label="A 3D anatomical model of a human brain with a headband of four sensors around it. Four signal lines run from it through a filter, which removes the fast noise, and end in small bars."
          caption="A teaching model. The brain's shape comes from the Colin 27 reference brain. The headband, paths and signal are drawings, not recorded data."
          inspect={['Look inside', 'Close and reset', '']}
          parts={[
            ['Cortex', 'The folded outer layer. EEG picks up the electrical activity of its cells. Drag the brain to turn it.'],
            ['Cerebellum', 'The finely folded part at the back, which helps with balance and movement.'],
            ['Brainstem', 'Joins the brain to the spinal cord.'],
            ['Sensors', 'A Muse 2 headset reads four places: two on the forehead, two behind the ears.'],
            ['Pathways', 'Many brain cells working together make a signal strong enough to measure. These paths are illustrative.'],
            ['Raw signal', 'Four channels, full of noise from muscles and mains power.'],
            ['Filter', 'Removes what is too fast or too slow to come from the rhythm.'],
            ['Bands', 'The clean signal is measured in slow, middle and fast bands.'],
          ]} />
        {next('That study asked what a signal can prove. The next one asked who can get in.')}
      </section>
      <section id="security" className="surface chapter">
        <div>
          <h2>23,116 guesses. All blocked.</h2>
          {chapter(2, 'Cybersecurity and networks')}
          <p>I broke into two weak apps in a Kali Linux lab and repaired them. The repaired sign-in logged every guess it refused. <a href="./work/breachwright/">See the attack and the fix</a></p>
          <Channel name="Cybersecurity and networks" title={false} />
          {shortcuts(['security', 'networks'])}
        </div>
        <Model name="security" shape={[1.75, 1.05]} motion={motion}
          label="A 3D model of a network. Three laptops outside connect to a red firewall. Behind it, a switch feeds three racks of servers. A packet the firewall refuses bounces back."
          caption="Traffic has one way in, and the firewall turns a bad packet away. An illustration, not a live system."
          inspect={['Inspect the network', 'Close', '']}
          parts={[
            ['Outside', 'Anyone can knock.'],
            ['Firewall', 'Rules decide what passes. One packet is refused here.'],
            ['Switch', 'Keeps each group on its own part of the network.'],
            ['Servers', 'The part worth protecting, inside its own boundary.'],
            ['Inspection', 'Checks each server, because walls alone are not enough.'],
          ]} />
        {next('A lock stops the attacks you planned for. New ones are harder.')}
      </section>
      <section id="systems" className="chapter">
        {pillars.map((pillar, i) => (
          <article key={pillar.name} className="pillar">
            {looks[pillar.model](motion)}
            <div>
              <h2>{pillar.line}</h2>
              {chapter(i + 3, pillar.name)}
              <p>{pillar.text}</p>
              {pillar.channels.map((c) => <Channel key={c} name={c} title={pillar.channels.length > 1} />)}
              {shortcuts(pillar.areas)}
            </div>
            {pillar.next && next(pillar.next)}
          </article>
        ))}
        <p className="script">Only 302 of them are different people.</p>
      </section>
    </>
  )
}

/** The turn in the story. Both numbers stay readable without motion or JavaScript. */
export function Twist({ motion }: { motion: Motion }) {
  const [folded, setFolded] = useState(false)
  return (
    <section id="twist" className="green" data-folded={folded}>
      <div className="fall">
        <h2>My heart disease model was almost perfect.</h2>
        <p><strong>99.5%</strong> <span>on 1,025 records. Then I looked at who was in them.</span></p>
        <p><strong>82.9%</strong> <span>is the best honest score. 723 records were copies, so the model had already seen the answers.</span></p>
        <p className="go"><a href="./work/mirrorbeat/">Read how I found it</a></p>
      </div>
      <Model name="patients" shape={[1.35, 1.2]} motion={motion} reveal onOpen={setFolded}
        label="A board with 98 small figures, one for about every ten records. 69 red ones are copies. They fold into 29 pale ones, the real patients, and disappear."
        caption="Each figure stands for about ten records. The red ones repeat a patient."
        inspect={['Remove the copies', 'Bring the copies back', 'Only real patients are left, each counted once.']} />
    </section>
  )
}

export function Writing() {
  return (
    <section id="writing" className="green">
      <h2>Writing</h2>
      <p className="lead">Lessons from my projects, with the code to check them.</p>
      <ul className="writing">
        {notes.map(([slug, title, text]) => <li key={slug}><a href={`./notes/${slug}/`}><h3>{title}</h3><span>{text}</span></a></li>)}
      </ul>
    </section>
  )
}

const role = (e: (typeof experience)[number]) => (
  <li key={e.name + e.role}>
    <p className="when">{e.when}</p>
    <div>
      <h3>{e.role}</h3>
      <p className="what">{e.name}</p>
      <p>{e.text}</p>
    </div>
  </li>
)

export function Experience() {
  return (
    <section id="experience" className="surface">
      <div className="career">
        <div>
          <h2>Experience</h2>
          <a className="button" href={profile.cv} download>Download CV</a>
        </div>
        <ol>
          {experience.slice(0, 3).map(role)}
          <li className="wide">
            <details open>
              <summary>Earlier roles and internships</summary>
              <ol>{experience.slice(3).map(role)}</ol>
            </details>
          </li>
        </ol>
        <h2>Live websites</h2>
        <ol>
          {websites.map((w) => (
            <li key={w.name} className="wide">
              <div>
                <h3>{w.name}</h3>
                <p>{w.text}</p>
                <p className="go">{w.links.map((l) => <a key={l.href} href={l.href} {...newTab(l.href)} aria-label={`${l.text}: ${w.name}`}>{l.text}</a>)}</p>
              </div>
            </li>
          ))}
        </ol>
        <h2 id="education">Education and certificates</h2>
        <ol>
          <li><p className="when">{education.when}</p><div><h3>{education.name}</h3><p className="what">{education.where}</p></div></li>
          <li><p className="when">Certificates</p><ul>{certificates.map((c) => <li key={c} className="plain">{c}</li>)}</ul></li>
        </ol>
      </div>
    </section>
  )
}

export function Research({ published }: { published: string[] | null }) {
  return (
    <section id="research" className="green">
      <h2>Sometimes the honest answer is no.</h2>
      <p className="lead">Two studies that ended without a clean win. The code and results are public, so you can repeat them.</p>
      <div className="papers">
        {projects.filter((p) => p.status === 'Research').map((p) => (
          <article key={p.title}>
            <Visual p={p} />
            <h3>{p.title}</h3>
            <p className="what">{p.what}</p>
            <p>{p.summary}</p>
            <p className="stack">{p.stack.join(', ')}</p>
            <Links p={p} published={published} />
          </article>
        ))}
      </div>
      <h2 className="second">Three more, explained</h2>
      <p className="lead">Their code is not public, so I show the method and give no scores.</p>
      <ul className="work experiments">
        {experiments.map((e) => (
          <li key={e.title}>
            <details open>
              <summary><h3>{e.title}</h3><span>{e.problem}</span></summary>
              <div className="entry">
                <div>
                  <p className="kind">{e.kind}</p>
                  <p>{e.text}</p>
                  <p className="what">{e.limit}</p>
                  <p className="stack">{e.stack}</p>
                </div>
                <Pipeline name={e.concept} />
              </div>
            </details>
          </li>
        ))}
      </ul>
    </section>
  )
}

const asks = [
  ['An assistant for your documents', 'It answers from your files, links each source and says when it is not sure.'],
  ['A second look at a model', 'I check whether a high score is real or comes from a mistake in the test.'],
  ['A safer app or network', 'I find the weak spot, fix it and leave a test that proves it stays fixed.'],
]

export function Contact({ motion }: { motion: Motion }) {
  const links = [
    { label: 'Email', text: profile.email, href: profile.email && `mailto:${profile.email}` },
    { label: 'LinkedIn', text: 'View profile', href: profile.linkedin },
    { label: 'GitHub', text: `@${profile.login}`, href: profile.github },
  ].filter((l) => l.href)
  return (
    <section id="contact" className="green">
      <div className="opening">
        <div>
          <h2>What should we build?</h2>
          <p className="lead">Tell me what it should do, and what worries you about it.</p>
          <a className="button primary" href={`mailto:${profile.email}`}>Email me</a>
        </div>
        <Model name="together" shape={[1.4, 1.6]} motion={motion} label="A small 3D model of five linked discs. The red one joins last." />
      </div>
      <ul className="asks">
        {asks.map(([title, text]) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}
      </ul>
      <ul className="links">
        {links.map((l) => <li key={l.label}><a href={l.href} {...newTab(l.href)}><span>{l.label}</span><strong>{l.text}</strong></a></li>)}
      </ul>
      <footer>
        <p>The 3D models are drawn in your browser. None of them shows a recorded brain signal.</p>
        <a href="#top">Back to top</a>
      </footer>
    </section>
  )
}
