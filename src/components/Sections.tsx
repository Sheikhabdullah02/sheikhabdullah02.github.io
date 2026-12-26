import { channels, path, profile } from '../content'

export function About() {
  return (
    <section id="about">
      <h2>Everything I'm interested in sits on one path.</h2>
      <ol className="path">
        {path.map((step) => (
          <li key={step.verb}>
            <h3>{step.verb}</h3>
            <p>{step.text}</p>
            <ul>{step.fields.map((f) => <li key={f}>{f}</li>)}</ul>
          </li>
        ))}
      </ol>
      <div className="study">
        <p>I study Computer Systems Engineering at UIT University in Karachi, Pakistan. The degree sits between hardware and software, which is where I want to work: close enough to the machine to understand the data, and close enough to people to make it useful.</p>
      </div>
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
      <h2>Tools I've worked with or explored</h2>
      <p className="lead">Each group is one channel of the signal. Choose one to bring it forward.</p>
      <ul className="channels">
        {channels.map((c, i) => (
          <li key={c.name} data-on={i === selected || undefined} onPointerEnter={(e) => e.pointerType === 'mouse' && onSelect(i)}>
            <button aria-pressed={i === selected} onClick={() => onSelect(i)}>{c.name}</button>
            <svg viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true"><path d={wave(2 + i * 2.5)} /></svg>
            <p>{c.tools.length ? c.tools.map((t) => <span key={t}>{t}</span>) : <em>An area I'm studying. Tools will appear with the first project.</em>}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function Contact() {
  const links = [
    { label: 'GitHub', text: `@${profile.login}`, href: profile.github },
    { label: 'LinkedIn', text: 'View profile', href: profile.linkedin },
    { label: 'Email', text: profile.email, href: profile.email && `mailto:${profile.email}` },
  ].filter((l) => l.href)
  return (
    <section id="contact">
      <h2>Working on something with a signal in it?</h2>
      <p className="lead">I'd like to hear about it, whether it's a sensor, a dataset or a system that needs building.</p>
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
