import { areas, certificates, channels, education, experience, experiments, pillars, profile, projects, type Area, notes, websites } from '../content'
import type { Rhythm } from '../rhythms'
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

export function About({ motion }: { motion: Motion }) {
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
          <p>That habit pays off. A heart disease model of mine scored 99.5%, until I found the same patients repeated in its test. Counted once, the honest score was 82%.</p>
          <p>I work across the whole system: models, databases, web apps, networks and circuits. I have also seen aircraft maintenance at PIA, where mistakes are expensive, and trained image models at CodeAlpha.</p>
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

export function Skills({ onSelect, motion }: { onSelect: (a: Area) => void; motion: Motion }) {
  return (
    <>
      <section id="tools">
        <h2>What I do, and what I use</h2>
        {pillars.map((pillar, i) => (
          <article key={pillar.name} className="pillar">
            {looks[pillar.model](motion)}
            <div>
              <h3><span className="number" aria-hidden="true">{i + 1}</span>{pillar.name}</h3>
              <p>{pillar.text}</p>
              {pillar.channels.map((c) => <Channel key={c} name={c} />)}
              <ul className="shortcuts">{pillar.areas.map((a) => <li key={a}><a href="#all-projects" onClick={() => onSelect(a)}>{areas[a].name}</a> <small>{inArea(a).length} projects</small></li>)}</ul>
            </div>
          </article>
        ))}
      </section>
      <section id="security" className="green">
        <div>
          <h2>Cybersecurity and networks</h2>
          <Channel name="Cybersecurity and networks" title={false} />
        </div>
        <Model name="security" shape={[1.75, 1.05]} motion={motion}
          label="A 3D model of a network. Three outside computers reach a wall with one gate. Behind it, a switch connects three servers, and a ring inspects them one by one."
          caption="Traffic has one way in. An inspection finds the weak server, shown in red, until it is repaired. An illustration, not a live system."
          inspect={['Inspect the network', 'Close', '']}
          parts={[
            ['Outside', 'Anyone can knock.'],
            ['Gate', 'Rules decide what passes. One visitor is stopped here.'],
            ['Switch', 'Keeps each group on its own part of the network.'],
            ['Servers', 'The part worth protecting, inside its own boundary.'],
            ['Inspection', 'Checks each server, because walls alone are not enough.'],
          ]} />
        <p className="script">A result is only as good as its test.</p>
      </section>
    </>
  )
}

export function Writing() {
  return (
    <section id="writing">
      <h2>Writing</h2>
      <p className="lead">What a project taught me, with the code and the numbers, so you can check it yourself.</p>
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
            <details>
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
                <p className="go">{w.links.map((l) => <a key={l.href} href={l.href} aria-label={`${l.text}: ${w.name}`}>{l.text}</a>)}</p>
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

export function Research({ published, motion, rhythm, onRhythm }: { published: string[] | null; motion: Motion; rhythm: Rhythm; onRhythm: (r: Rhythm) => void }) {
  return (
    <section id="research" className="green">
      <div className="opening">
        <h2>Research and experiments</h2>
        <div>
          <h3>Biomedical signal processing</h3>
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
      <h2 className="second">Two studies you can repeat</h2>
      <p className="lead">Neither gave a clean win, and both say so. The code and results are public.</p>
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
      <p className="lead">A study, an internship project and a prototype. Their code is not public, so I show the method and give no scores.</p>
      <ul className="work experiments">
        {experiments.map((e) => (
          <li key={e.title}>
            <details>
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
          <h2>Have something to build, test or protect?</h2>
          <p className="lead">Tell me what it should do and what worries you about it. These are good places to start.</p>
          <a className="button primary" href={`mailto:${profile.email}`}>Email me</a>
        </div>
        <Model name="together" shape={[1.4, 1.6]} motion={motion} label="A small 3D model of five linked discs. The red one joins last." />
      </div>
      <ul className="asks">
        {asks.map(([title, text]) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}
      </ul>
      <ul className="links">
        {links.map((l) => <li key={l.label}><a href={l.href}><span>{l.label}</span><strong>{l.text}</strong></a></li>)}
      </ul>
      <footer>
        <p>The 3D models are drawn in your browser. None of them shows a recorded brain signal.</p>
        <a href="#top">Back to top</a>
      </footer>
    </section>
  )
}
