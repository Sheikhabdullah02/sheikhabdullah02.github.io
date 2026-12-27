import { areas, channels, education, experience, experiments, pillars, profile, projects, type Area } from '../content'
import { Loop, Pipeline } from './Diagrams'
import { inArea, Links, Visual } from './Projects'

export function About({ onSelect }: { onSelect: (a: Area) => void }) {
  return (
    <section id="about">
      <div className="about">
        <div>
          <h2>How I work</h2>
          <Loop />
        </div>
        <div>
          <p>I like working software more than slides about software. I build a first version quickly, then look for the input that breaks it.</p>
          <p>That habit pays off. A heart disease model of mine scored 99.5%, until I found the same patients repeated in its test. Counted once, the honest score was 82%.</p>
          <p>I work across the whole system: models, databases, web apps, networks and circuits. I have also seen aircraft maintenance at PIA, where mistakes are expensive, and trained image models at CodeAlpha.</p>
        </div>
      </div>
      <ul className="pillars">
        {pillars.map((pillar, i) => (
          <li key={pillar.name}>
            <h3><span className="number" aria-hidden="true">{i + 1}</span>{pillar.name}</h3>
            <div>
              <p>{pillar.text}</p>
              <p>{pillar.detail}</p>
            </div>
            <ul>{pillar.areas.map((a) => <li key={a}><a href="#all-projects" onClick={() => onSelect(a)}>{areas[a].name}</a> <small>{inArea(a).length} projects</small></li>)}</ul>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function Skills() {
  return (
    <section id="tools">
      <h2>What I do, and what I use</h2>
      <ul className="skills">
        {channels.map((c) => (
          <li key={c.name}>
            <h3>{c.name}</h3>
            <p>{c.does.map((t, i) => (i ? t[0].toLowerCase() + t.slice(1) : t)).join(', ')}</p>
            <div>
              <p className="core">{c.core.join(', ')}</p>
              <p>Also used: {c.used.join(', ')}</p>
              {c.exploring && <p>Exploring: {c.exploring}</p>}
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function Experience() {
  return (
    <section id="experience" className="white">
      <div className="career">
        <h2>Experience</h2>
        <ol>
          {experience.map((e) => (
            <li key={e.name}>
              <p className="when">{e.kind}</p>
              <div>
                <h3>{e.name}</h3>
                <p className="what">{e.role}</p>
                <p>{e.text}</p>
                {e.links && <p className="go">{e.links.map((l) => <a key={l.href} href={l.href} aria-label={`${l.text}: ${e.name}`}>{l.text}</a>)}</p>}
              </div>
            </li>
          ))}
        </ol>
        <h2 id="education">Education</h2>
        <ol>
          <li><p className="when">{education.when}</p><div><h3>{education.name}</h3><p className="what">{education.where}</p></div></li>
        </ol>
      </div>
    </section>
  )
}

export function Research({ published }: { published: string[] | null }) {
  return (
    <section id="research" className="forest">
      <h2>Research and experiments</h2>
      <p className="lead">Two published studies. Neither gave a clean win, and both say so. Anyone can check the code and results.</p>
      <div className="papers">
        {projects.filter((p) => p.status === 'Research').map((p) => (
          <article key={p.title}>
            <Visual p={p} dark />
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
      <div className="experiments">
        {experiments.map((e) => (
          <article key={e.title}>
            <div>
              <p className="kind">{e.kind}</p>
              <h3>{e.title}</h3>
              <p>{e.problem}</p>
              <p className="what">{e.text}</p>
              <p className="what">{e.limit}</p>
              <p className="stack">{e.stack}</p>
            </div>
            <Pipeline name={e.concept} />
          </article>
        ))}
      </div>
    </section>
  )
}

const asks = [
  ['An assistant for your documents', 'It answers from your files, links each source and says when it is not sure.'],
  ['A second look at a model', 'I check whether a high score is real or comes from a mistake in the test.'],
  ['A safer app or network', 'I find the weak spot, fix it and leave a test that proves it stays fixed.'],
]

export function Contact() {
  const links = [
    { label: 'Email', text: profile.email, href: profile.email && `mailto:${profile.email}` },
    { label: 'LinkedIn', text: 'View profile', href: profile.linkedin },
    { label: 'GitHub', text: `@${profile.login}`, href: profile.github },
  ].filter((l) => l.href)
  return (
    <section id="contact" className="dark">
      <h2>Have something to build, test or protect?</h2>
      <p className="lead">Tell me what it should do and what worries you about it. These are good places to start.</p>
      <a className="button primary" href={`mailto:${profile.email}`}>Email me</a>
      <ul className="asks">
        {asks.map(([title, text]) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}
      </ul>
      <ul className="links">
        {links.map((l) => <li key={l.label}><a href={l.href}><span>{l.label}</span><strong>{l.text}</strong></a></li>)}
      </ul>
      <footer>
        <p>The moving signal is generated in your browser. It is not recorded brain data.</p>
        <a href="#top">Back to top</a>
      </footer>
    </section>
  )
}
