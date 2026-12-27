import { areas, profile, projects, type Area } from '../content'

const keys = Object.keys(areas) as Area[]
export const inArea = (area: Area) => projects.filter((p) => p.area === area)

export function Projects({ area, onSelect, published }: { area: Area; onSelect: (a: Area) => void; published: string[] }) {
  return (
    <section id="projects">
      <h2>Projects</h2>
      <p className="lead">{projects.length} things I built, with what they found and where they fall short. Choose an area.</p>
      <div className="areas" role="group" aria-label="Project areas">
        {keys.map((k) => (
          <button key={k} aria-pressed={k === area} onClick={() => onSelect(k)}>{areas[k].name} <small>{inArea(k).length}</small></button>
        ))}
      </div>
      <p className="area-text" aria-live="polite">{areas[area].text}</p>
      <ul className="work">
        {inArea(area).map((p) => (
          <li key={p.title}>
            <figure>
              {p.image && <img src={p.image.src} alt={p.image.alt} width={p.image.width} height={p.image.height} data-screenshot={p.image.screenshot} loading="lazy" />}
              {p.output && <pre tabIndex={0} aria-label={`Text from ${p.title}`}><b>{p.output.command}</b>{'\n'}{p.output.text}</pre>}
              {p.image?.caption && <figcaption>{p.image.caption}</figcaption>}
            </figure>
            <div>
              <h3>{p.title}<span>{p.what}</span></h3>
              <p>{p.summary}</p>
              <p className="stack">{p.stack.join(', ')}{p.status !== 'Completed' && ` (${p.status.toLowerCase()})`}</p>
              {p.live && <a href={p.live}>Open {p.title}</a>}
              {p.repo && published.includes(p.repo) && <a href={`${profile.github}/${p.repo}${p.folder ? `/tree/main/${p.folder}` : ''}`} aria-label={`${p.linkText ?? 'View the code'}: ${p.title}`}>{p.linkText ?? 'View the code'}</a>}
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
