import { Wiring } from './Diagrams'
import { Model, type Motion } from './Model'
import type { ModelName } from '../studio/models'
import { areas, caseStudies, newTab, profile, projects, type Area, type Project } from '../content'

const keys = Object.keys(areas) as Area[]
export const inArea = (area: Area) => projects.filter((p) => p.area === area)

const meter = 'IoT-based Smart Energy Meter System'
// The most striking comes first. Mirrorbeat has its own section, the twist.
const featured = ['XTREME website', 'Breachwright', 'Packetarium', 'Clausewright', meter].map((t) => projects.find((p) => p.title === t)!)

type Published = string[] | null

// The skeleton behind a picture stops once it has loaded.
const shown = (el: HTMLImageElement | null) => { if (el?.complete) el.dataset.loaded = '' }

export function Visual({ p }: { p: Project }) {
  return (
    <figure>
      {p.image && <img ref={shown} onLoad={(e) => shown(e.currentTarget)} src={p.image.src} alt={p.image.alt} width={p.image.width} height={p.image.height} data-screenshot={p.image.screenshot} loading="lazy" />}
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

const shows: Record<string, { name: ModelName; label: string; caption: string }> = {
  Clausewright: { name: 'clauses', label: 'Three policy pages in 3D. A red line on each page is tied by a thread to one line of the answer.', caption: 'Every line of the answer is tied to its clause.' },
  Breachwright: { name: 'lock', label: 'A lock cut open in 3D, with five pins on springs. Wrong keys push the pins to the wrong height and nothing turns. Only the right key opens it.', caption: 'A repaired sign-in works like this lock. A wrong key moves the pins, but only the right one turns it.' },
  Packetarium: { name: 'globe', label: 'A globe of linked points around a processor, drawn in green light. A few points are red.', caption: 'A network, with the attacks in red. An illustration, not recorded traffic.' },
  [meter]: { name: 'meter', label: 'A 3D model of the energy meter. A red mains wire runs through a current clamp. An ESP32, a voltage sensor and a display sit on the board.', caption: 'The clamp measures current, the green sensor measures voltage, and the ESP32 turns both into power and cost. The display repeats the reading in the photo.' },
}
const Show = ({ p, motion }: { p: Project; motion: Motion }) => {
  const proof = p.title === meter ? <Meter /> : <Visual p={p} />, show = shows[p.title]
  return show ? <div className="show"><Model {...show} shape={[1.6, 1.2]} motion={motion} />{proof}</div> : proof
}

export function Links({ p, published }: { p: Project; published: Published }) {
  const text = p.linkText ?? 'View the code'
  return (
    <p className="go">
      {caseStudies[p.title] && <a href={`./work/${caseStudies[p.title]}/`} aria-label={`Read the case study: ${p.title}`}>Read the case study</a>}
      {p.live && <a href={p.live} {...newTab(p.live)}>Open {p.title}</a>}
      {p.repo && (!published || published.includes(p.repo)) && <a href={`${profile.github}/${p.repo}${p.folder ? `/tree/main/${p.folder}` : ''}`} aria-label={`${text}: ${p.title}`} {...newTab(profile.github)}>{text}</a>}
    </p>
  )
}

export const Study = ({ p }: { p: Project }) => (
  <dl className="facts">
    {p.study.part && <><dt>My part</dt><dd>{p.study.part}</dd></>}
    <dt>Problem</dt><dd>{p.study.problem}</dd>
    <dt>How it works</dt><dd>{p.study.approach}</dd>
    <dt>How it was tested</dt><dd>{p.study.tested}</dd>
    <dt>Limits</dt><dd>{p.study.limit}</dd>
  </dl>
)

export function Featured({ published, motion }: { published: Published; motion: Motion }) {
  return (
    <section id="projects">
      <h2>Five projects, and where each one stops</h2>
      <p className="lead">What was wrong, what I did about it, and what is still missing.</p>
      {featured.map((p, i) => (
        <article key={p.title} className="study">
          <Show p={p} motion={motion} />
          <div className="story">
            <span className="number" aria-hidden="true">{i + 1}</span>
            <h3>{p.title}</h3>
            <p className="what">{p.what}</p>
            <p className="result">{p.study.result}</p>
            <p className="part"><b>My part:</b> {p.study.part}</p>
            <p className="stack">{p.stack.join(', ')}</p>
            <Links p={p} published={published} />
            <details>
              <summary>How it works, and where it stops</summary>
              <Study p={{ ...p, study: { ...p.study, part: undefined } }} />
            </details>
          </div>
        </article>
      ))}
    </section>
  )
}

const scenes: Record<Area, [ModelName, string]> = {
  ai: ['network', 'A small neural network reading the number seven.'],
  security: ['lock', 'A lock cut open, turning away the wrong keys.'],
  networks: ['security', 'Machines joined to servers through a firewall.'],
  vision: ['lens', 'A magnifying glass passing over house numbers. The one under it turns red.'],
  matlab: ['meter', 'A smart energy meter: a wire through a clamp, an ESP32 and a display.'],
  data: ['data', 'Points gathered into three groups above a surface.'],
  apps: ['architecture', 'An app in four levels, from the screen to the database.'],
}

// The strongest three in each subject get a picture. The rest open from a line.
const best = new Set(['Portlantern', 'Junctura', 'Socratide', 'Reelverdict', 'Affectometer', 'Wardencraft', 'Intruvane', 'Ironquill', 'Smart home', 'Office network', 'Nodeweaver', 'Numeralith', 'Joulethrift', 'Foldatlas', 'Ripplecortex', 'Crestfall', 'Fulgurguard', 'Exitlume', 'Yarraledger', 'Sextant', 'Weftmarket', 'Courtlore', 'Academia Assistance'])

const Words = ({ p, published }: { p: Project; published: Published }) => (
  <>
    <p className="what">{p.what}{p.status !== 'Completed' && ` (${p.status.toLowerCase()})`}</p>
    <p>{p.summary}</p>
    <ul className="tags" aria-label="Built with">{p.stack.map((t) => <li key={t}>{t}</li>)}</ul>
    <Links p={p} published={published} />
  </>
)

export function Archive({ area, onSelect, published, motion }: { area: Area; onSelect: (a: Area) => void; published: Published; motion: Motion }) {
  return (
    <section id="all-projects" className="surface">
      <div className="opening">
        <div>
          <h2>All {projects.length} projects</h2>
          <p className="lead">Choose a subject. Each project says what it does, what came out and what it was built with.</p>
          <div className="areas" role="group" aria-label="Project areas">
            {keys.map((k) => (
              <button key={k} aria-pressed={k === area} onClick={() => onSelect(k)}>{areas[k].name} <small>{inArea(k).length}</small></button>
            ))}
          </div>
          <p className="area-text" aria-live="polite">{areas[area].text}</p>
        </div>
        <Model key={area} name={scenes[area][0]} label={scenes[area][1]} shape={[1.35, 1.2]} motion={motion} />
      </div>
      {/* Every area is in the page, so search engines can read all projects. */}
      {keys.map((k) => <div key={k} className="area" hidden={k !== area}>
        <ul className="wall">
          {inArea(k).filter((p) => best.has(p.title)).map((p) => (
            <li key={p.title}>
              <Visual p={p} />
              <h3>{p.title}</h3>
              <Words p={p} published={published} />
              <details>
                <summary>How it works and was tested</summary>
                <Study p={p} />
              </details>
            </li>
          ))}
        </ul>
        <ul className="work">
          {inArea(k).filter((p) => !best.has(p.title)).map((p) => (
            <li key={p.title}>
              <details>
                <summary><h3>{p.title}</h3><span>{p.what}</span></summary>
                <div className="entry">
                  <div><Words p={p} published={published} /></div>
                  <Visual p={p} />
                  <Study p={p} />
                </div>
              </details>
            </li>
          ))}
        </ul>
      </div>)}
    </section>
  )
}
