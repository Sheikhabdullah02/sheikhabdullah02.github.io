import { Concept } from './Diagrams'
import { areas, profile, projects, unpublished, type Area, type Project } from '../content'

const keys = Object.keys(areas) as Area[]
export const inArea = (area: Area) => projects.filter((p) => p.area === area)

// The order tells the story: AI, security, checking a result, a client website, AI for security, then hardware.
const featured = ['Clausewright', 'Breachwright', 'Mirrorbeat', 'XTREME website', 'Packetarium', 'Terravolt'].map((t) => projects.find((p) => p.title === t)!)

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

export function Links({ p, published }: { p: Project; published: Published }) {
  const text = p.linkText ?? 'View the code'
  return (
    <p className="go">
      {p.live && <a href={p.live}>Open {p.title}</a>}
      {p.repo && (!published || published.includes(p.repo)) && <a href={`${profile.github}/${p.repo}${p.folder ? `/tree/main/${p.folder}` : ''}`} aria-label={`${text}: ${p.title}`}>{text}</a>}
    </p>
  )
}

export function Projects({ area, onSelect, published }: { area: Area; onSelect: (a: Area) => void; published: Published }) {
  return (
    <section id="projects">
      <h2>Six projects, and what they proved</h2>
      <div className="studies">
        {featured.map((p, i) => (
          <article key={p.title} className={p.output ? 'study dark' : 'study'}>
            <Visual p={p} />
            <div>
              <span className="number" aria-hidden="true">{i + 1}</span>
              <h3>{p.title}</h3>
              <p className="what">{p.what} ({p.status.toLowerCase()})</p>
              <dl>
                <dt>Problem</dt><dd>{p.study!.problem}</dd>
                <dt>Approach</dt><dd>{p.study!.approach}</dd>
                <dt>Result</dt><dd className="result">{p.study!.result}</dd>
                <dt>Limits</dt><dd>{p.study!.limit}</dd>
                <dt>Technologies</dt><dd>{p.stack.join(', ')}</dd>
              </dl>
              <Links p={p} published={published} />
            </div>
          </article>
        ))}
      </div>

      <div className="unpublished">
        <h2>Three more, not yet published</h2>
        <p className="lead">Research, an internship and a prototype. Their code and results are not public, so I give no scores.</p>
        <ul>
          {unpublished.map((u) => (
            <li key={u.title}>
              <Concept name={u.concept} />
              <div>
                <p className="kind">{u.kind}</p>
                <h3>{u.title}</h3>
                <p>{u.text}</p>
                <p>{u.limit}</p>
                <p className="stack">{u.stack}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="index" id="all-projects">
        <h2>All {projects.length} published projects</h2>
        <div className="areas" role="group" aria-label="Project areas">
          {keys.map((k) => (
            <button key={k} aria-pressed={k === area} onClick={() => onSelect(k)}>{areas[k].name} <small>{inArea(k).length}</small></button>
          ))}
        </div>
        <p className="area-text" aria-live="polite">{areas[area].text}</p>
        <ul className="work">
          {inArea(area).map((p) => (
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
                </div>
              </details>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
