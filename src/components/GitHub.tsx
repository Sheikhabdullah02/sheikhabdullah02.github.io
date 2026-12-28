import { useEffect, useState } from 'react'
import { newTab, profile } from '../content'

type Data = {
  updated: string; total: number; repoCount: number
  days: { week: number; day: number; date: string; count: number; level: number }[]
  languages: { name: string; share: number }[]
  published: string[]
  repos: { name: string; description: string | null; url: string; stars: number; language: string | null }[]
}
const plural = (n: number, word: string) => `${n.toLocaleString('en')} ${n === 1 ? word : word + 's'}`
const months = new Intl.DateTimeFormat('en', { month: 'short', timeZone: 'UTC' })

function Calendar({ days, total }: Data) {
  const starts = days.filter((d) => d.date.endsWith('-01') && d.week < 51)
  return (
    <svg className="calendar" viewBox="0 0 742 118" role="img" aria-label={`Contribution calendar: ${plural(total, 'contribution')} in the last year`}>
      {starts.map((d) => <text key={d.date} x={d.week * 14} y="10">{months.format(new Date(d.date))}</text>)}
      {days.map((d) => <rect key={d.date} x={d.week * 14} y={20 + d.day * 14} width="11" height="11" data-level={d.level}><title>{`${plural(d.count, 'contribution')} on ${d.date}`}</title></rect>)}
    </svg>
  )
}

const shades = ['#0F4A3C', '#F2351F', '#669080', '#14231e', '#9db59c', '#ff9282']
const Ring = ({ languages }: { languages: Data['languages'] }) => (
  <svg className="ring" viewBox="0 0 200 200" aria-hidden="true">
    <circle cx="100" cy="100" r="78" stroke="var(--line)" />
    {languages.map((l, i) => <circle key={l.name} cx="100" cy="100" r="78" pathLength="1" stroke={shades[i]} strokeDasharray={`${Math.max(l.share - 0.006, 0.004)} 1`} strokeDashoffset={-languages.slice(0, i).reduce((sum, x) => sum + x.share, 0)} />)}
  </svg>
)

export function GitHub({ onData }: { onData: (published: string[]) => void }) {
  const [data, setData] = useState<Data | 'loading' | null>('loading')

  useEffect(() => {
    fetch('./github.json')
      .then((r) => (r.ok ? r.json() : null))
      .then((d: Data | null) => {
        if (!d?.days?.length) return setData(null)
        setData(d)
        onData(d.published)
      })
      .catch(() => setData(null)) // Offline or blocked: the text below points to the live profile.
  }, [onData])

  if (data === 'loading') return <section id="github" className="waiting"><h2>On GitHub</h2><p className="lead" role="status">Loading my activity.</p><div className="skeleton" aria-hidden="true"><i /><i /><i /></div></section>

  return (
    <section id="github">
      <h2>On GitHub</h2>
      {data ? <>
        <div className="split">
          <div>
            <h3>Recent public repositories</h3>
            <ul className="repos">
              {data.repos.map((r) => (
                <li key={r.name}>
                  <a href={r.url} {...newTab(r.url)}>{r.name}</a>
                  {r.description && <p>{r.description}</p>}
                  <small>{[r.language, r.stars > 0 && plural(r.stars, 'star')].filter(Boolean).join(', ')}</small>
                </li>
              ))}
            </ul>
          </div>
          {data.languages.length > 0 && <div>
            <h3>Languages in public code, without notebooks</h3>
            <Ring languages={data.languages} />
            <ul className="languages">
              {data.languages.map((l, i) => <li key={l.name}><i style={{ background: shades[i] }} /><span>{l.name}</span><span>{Math.round(l.share * 100) || '<1'}%</span></li>)}
              <li><i style={{ background: 'var(--line)' }} /><span>Other</span><span>{Math.round((1 - data.languages.reduce((sum, l) => sum + l.share, 0)) * 100)}%</span></li>
            </ul>
          </div>}
        </div>
        {/* A year with few active days says little, so it waits until there is something to see. */}
        {data.days.filter((d) => d.count).length >= 20 && <div className="scroll-x" ref={(el) => el?.scrollTo(el.scrollWidth, 0)} tabIndex={0} role="group" aria-label="Contribution calendar, scrolls sideways on small screens"><Calendar {...data} /></div>}
        <p className="updated">{plural(data.total, 'contribution')} in the last year. Updated from GitHub on {data.updated}. <a href={profile.github} {...newTab(profile.github)}>Open my profile</a></p>
      </> : <>
        <p className="lead">Activity isn't available in this copy of the site. My profile has the live version.</p>
        <a className="button" href={profile.github} {...newTab(profile.github)}>Open my GitHub profile</a>
      </>}
    </section>
  )
}
