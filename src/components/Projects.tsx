import { more, profile, projects } from '../content'
import { ProjectArt } from './ProjectArt'

export function Projects({ selected, onSelect, published }: { selected: number; onSelect: (i: number) => void; published: string[] }) {
  const link = (repo: string, text: string) => published.includes(repo) ? <a href={`${profile.github}/${repo}`}>{text}</a> : null
  return (
    <section id="projects">
      <h2>Project lab</h2>
      <p className="lead">Things I built, with what they found and where they fall short.</p>
      <div className="lab" style={{ '--count': projects.length } as React.CSSProperties}>
        {projects.map((p, i) => (
          <div key={p.title} className="project">
            <h3>
              <button aria-expanded={i === selected} aria-controls={`project-${i}`} onClick={() => onSelect(i)}>
                <span>{p.title}</span><small>{p.what}</small>
              </button>
            </h3>
            <div id={`project-${i}`} className="scope" hidden={i !== selected}>
              {i === selected && <>
                {p.image && <img src={p.image.src} alt={p.image.alt} width={p.image.width} height={p.image.height} />}
                {!p.image && <ProjectArt />}
                <div className="scope-text">
                  <p>{p.summary}</p>
                  <dl>
                    <div><dt>Status</dt><dd>{p.status}</dd></div>
                    {p.stack.length > 0 && <div><dt>Built with</dt><dd>{p.stack.join(', ')}</dd></div>}
                    {p.live && <div><dt>Try it</dt><dd><a href={p.live}>Open the prototype</a></dd></div>}
                    <div><dt>Code</dt><dd>{(p.repo && link(p.repo, 'View repository')) || 'Not public yet'}</dd></div>
                    <div><dt>Picture</dt><dd>{p.image?.caption ?? 'Illustration, not a screenshot'}</dd></div>
                  </dl>
                </div>
              </>}
            </div>
          </div>
        ))}
      </div>
      <h3 className="more-title">More work</h3>
      {more.map(({ area, repos }) => (
        <div key={area}>
          <h4>{area}</h4>
          <ul className="more">
            {repos.map(([repo, what]) => { const name = repo[0].toUpperCase() + repo.slice(1); return <li key={repo}><strong>{link(repo, name) ?? name}</strong><span>{what}</span></li> })}
          </ul>
        </div>
      ))}
    </section>
  )
}
