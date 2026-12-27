import { areas, channels, path, profile, type Area } from '../content'
import { inArea } from './Projects'

export function About({ onSelect }: { onSelect: (a: Area) => void }) {
  return (
    <section id="about">
      <div className="about">
        <h2>I build it, then I try to break it.</h2>
        <div>
          <p>I'm {profile.name}, an {profile.title} in Karachi, Pakistan. I make assistants that show their sources, tools that catch attacks, networks that keep departments apart, and engineering models that run before anything is built.</p>
          <p>Every project here says what it found, and what it could not prove. A model that scores 99% often has a mistake in its test, and I would rather find it myself.</p>
        </div>
      </div>
      <ul className="path">
        {path.map((step) => (
          <li key={step.verb}>
            <h3>{step.verb}</h3>
            <p>{step.text}</p>
            <ul>{step.areas.map((a) => <li key={a}><a href="#projects" onClick={() => onSelect(a)}>{areas[a].name}</a><small>{inArea(a).length} projects</small></li>)}</ul>
          </li>
        ))}
      </ul>
    </section>
  )
}

// A small trace per channel: more cycles further down, like the bands in the background.
const wave = (cycles: number) =>
  'M' + Array.from({ length: 201 }, (_, i) => {
    const u = i / 200
    return `${i * 2} ${(20 - 15 * Math.sin(u * Math.PI) * Math.sin(u * Math.PI * 2 * cycles)).toFixed(1)}`
  }).join('L')

export function Tools({ selected, onSelect }: { selected: number; onSelect: (i: number) => void }) {
  return (
    <section id="tools">
      <h2>Tools I work with</h2>
      <p className="lead">Each group is one channel of the signal. Choose one to bring it forward.</p>
      <ul className="channels">
        {channels.map((c, i) => (
          <li key={c.name} data-on={i === selected || undefined} onPointerEnter={(e) => e.pointerType === 'mouse' && onSelect(i)}>
            <button aria-pressed={i === selected} onClick={() => onSelect(i)}>{c.name}</button>
            <svg viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true"><path d={wave(2 + i * 2.5)} /></svg>
            <p>{c.tools.map((t) => <span key={t}>{t}</span>)}</p>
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

export function Contact() {
  const links = [
    { label: 'Email', text: profile.email, href: profile.email && `mailto:${profile.email}` },
    { label: 'LinkedIn', text: 'View profile', href: profile.linkedin },
    { label: 'GitHub', text: `@${profile.login}`, href: profile.github },
  ].filter((l) => l.href)
  return (
    <section id="contact">
      <h2>Have something to build, test or protect?</h2>
      <p className="lead">Tell me what it should do and what worries you about it. These are good places to start.</p>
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
