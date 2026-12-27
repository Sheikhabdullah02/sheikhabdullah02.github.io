import { Wiring } from './Diagrams'
import { areas, caseStudies, profile, projects, type Area, type Project } from '../content'

const keys = Object.keys(areas) as Area[]
export const inArea = (area: Area) => projects.filter((p) => p.area === area)

// The order tells the story: a client website, AI, checking a result, security, AI for security, then hardware.
const featured = ['XTREME website', 'Clausewright', 'Mirrorbeat', 'Breachwright', 'Packetarium', 'Terravolt'].map((t) => projects.find((p) => p.title === t)!)

type Published = string[] | null

export function Visual({ p }: { p: Project }) {
  return (
    <figure>
      {p.image && <img src={p.image.src} alt={p.image.alt} width={p.image.width} height={p.image.height} data-screenshot={p.image.screenshot} loading="lazy" />}
      {p.output && <pre tabIndex={0} aria-label={`Text from ${p.title}`}><b>{p.output.command}</b>{'\n'}{p.output.text}</pre>}
      {p.image?.caption && <figcaption>{p.image.caption}</figcaption>}
    </figure>
  )
}

const Meter = () => (
  <figure className="meter">
    <img src="./projects/terravolt-photo.webp" alt="The meter on its circuit board. Its blue display reads 189.03 volts and 1.140 amps." width="470" height="410" loading="lazy" />
    <Wiring />
  </figure>
)

export function Links({ p, published }: { p: Project; published: Published }) {
  const text = p.linkText ?? 'View the code'
  return (
    <p className="go">
      {caseStudies[p.title] && <a href={`./work/${caseStudies[p.title]}/`} aria-label={`Read the case study: ${p.title}`}>Read the case study</a>}
      {p.live && <a href={p.live}>Open {p.title}</a>}
      {p.repo && (!published || published.includes(p.repo)) && <a href={`${profile.github}/${p.repo}${p.folder ? `/tree/main/${p.folder}` : ''}`} aria-label={`${text}: ${p.title}`}>{text}</a>}
    </p>
  )
}

export const Study = ({ p }: { p: Project }) => (
  <dl className="facts">
    <dt>Problem</dt><dd>{p.study.problem}</dd>
    <dt>How it works</dt><dd>{p.study.approach}</dd>
    <dt>How it was tested</dt><dd>{p.study.tested}</dd>
    <dt>Limits</dt><dd>{p.study.limit}</dd>
  </dl>
)

export function Featured({ published }: { published: Published }) {
  return (
    <section id="projects">
      <h2>Six projects, and what they proved</h2>
      <p className="lead">The case studies explain the problem, the method, the tests and the limits. Every other project does too, in the full list below.</p>
      {featured.map((p, i) => (
        <article key={p.title} className="study">
          {p.title === 'Terravolt' ? <Meter /> : <Visual p={p} />}
          <div className="story">
            <span className="number" aria-hidden="true">{i + 1}</span>
            <h3>{p.title}</h3>
            <p className="what">{p.what}</p>
            <p className="result">{p.study.result}</p>
            <p className="stack">{p.stack.join(', ')}</p>
            <Links p={p} published={published} />
          </div>
        </article>
      ))}
    </section>
  )
}

export function Archive({ area, onSelect, published }: { area: Area; onSelect: (a: Area) => void; published: Published }) {
  return (
    <section id="all-projects" className="surface">
      <h2>All {projects.length} projects</h2>
      <div className="areas" role="group" aria-label="Project areas">
        {keys.map((k) => (
          <button key={k} aria-pressed={k === area} onClick={() => onSelect(k)}>{areas[k].name} <small>{inArea(k).length}</small></button>
        ))}
      </div>
      <p className="area-text" aria-live="polite">{areas[area].text}</p>
      {/* Every area is in the page, so search engines can read all projects. */}
      {keys.map((k) => <ul key={k} className="work" hidden={k !== area}>
        {inArea(k).map((p) => (
          <li key={p.title}>
            <details>
              <summary><h3>{p.title}</h3><span>{p.what}</span></summary>
              <div className="entry">
                <Visual p={p} />
                <div>
                  <p>{p.summary}</p>
                  <p className="stack">{p.stack.join(', ')}{p.status !== 'Completed' && ` (${p.status.toLowerCase()})`}</p>
                  <Links p={p} published={published} />
                </div>
                <Study p={p} />
              </div>
            </details>
          </li>
        ))}
      </ul>)}
    </section>
  )
}
