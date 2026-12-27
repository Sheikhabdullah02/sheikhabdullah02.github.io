// Fetches real GitHub activity at build time and writes:
//   public/github.json  read by the site (null when no token is set)
//   public/signal.svg   the contribution year drawn as a trace, used by the profile README
import { writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const LOGIN = 'sheikhabdullah-dev'
const LEVELS = ['NONE', 'FIRST_QUARTILE', 'SECOND_QUARTILE', 'THIRD_QUARTILE', 'FOURTH_QUARTILE']
const QUERY = `query($login:String!){user(login:$login){
  followers{totalCount}
  contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount contributionLevel weekday}}}}
  repositories(first:100,privacy:PUBLIC,ownerAffiliations:OWNER,isFork:false,orderBy:{field:PUSHED_AT,direction:DESC}){
    totalCount nodes{name description url stargazerCount pushedAt languages(first:10){edges{size node{name}}}}}
}}`

export function shape(user) {
  const calendar = user.contributionsCollection.contributionCalendar
  const sizes = {}
  for (const repo of user.repositories.nodes)
    for (const { size, node } of repo.languages.edges)
      // A notebook's size is mostly its saved charts, so it would drown out the real code.
      if (node.name !== 'Jupyter Notebook') sizes[node.name] = (sizes[node.name] ?? 0) + size
  const bytes = Object.values(sizes).reduce((a, b) => a + b, 0)
  return {
    updated: new Date().toISOString().slice(0, 10),
    total: calendar.totalContributions,
    followers: user.followers.totalCount,
    repoCount: user.repositories.totalCount,
    days: calendar.weeks.flatMap((week, w) =>
      week.contributionDays.map((d) => ({ week: w, day: d.weekday, date: d.date, count: d.contributionCount, level: LEVELS.indexOf(d.contributionLevel) }))),
    languages: Object.entries(sizes).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([name, size]) => ({ name, share: size / bytes })),
    published: user.repositories.nodes.map((r) => r.name),
    repos: user.repositories.nodes.filter((r) => ![LOGIN, `${LOGIN.toLowerCase()}.github.io`].includes(r.name)).slice(0, 6)
      .map((r) => ({ name: r.name, description: r.description, url: r.url, stars: r.stargazerCount, language: r.languages.edges.toSorted((a, b) => b.size - a.size)[0]?.node.name ?? null })),
  }
}

export function signalSvg({ days, total }) {
  const W = 840, base = 150, top = 46, x0 = 30, step = (W - 60) / Math.max(1, days.length - 1)
  const peak = Math.max(1, ...days.map((d) => d.count))
  const points = days.map((d, i) => `${(x0 + i * step).toFixed(1)} ${(base - Math.sqrt(d.count / peak) * (base - top)).toFixed(1)}`)
  const line = 'M' + points.join('L')
  const label = `${total.toLocaleString('en')} contributions in the last year`
  const font = 'font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Helvetica,Arial,sans-serif"'
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} 200" role="img" aria-label="${label}, drawn as a signal trace">
<style>.p{stroke-dasharray:60 2000;animation:p 7s linear infinite}@keyframes p{from{stroke-dashoffset:60}to{stroke-dashoffset:-2000}}@media(prefers-reduced-motion:reduce){.p{animation:none;opacity:0}}</style>
<defs><linearGradient id="g"><stop stop-color="#F2351F"/><stop offset="1" stop-color="#0F4A3C"/></linearGradient></defs>
<rect width="${W}" height="200" fill="#E6E1C6"/>
<path d="${line}L${W - 30} ${base}L${x0} ${base}Z" fill="url(#g)" opacity=".12"/>
<path d="${line}" fill="none" stroke="url(#g)" stroke-width="1.6" stroke-linejoin="round"/>
<path class="p" d="${line}" fill="none" stroke="#F2351F" stroke-width="2.6" stroke-linecap="round" pathLength="2000"/>
<text x="30" y="180" ${font} font-size="17" fill="#0F4A3C">${label}</text>
</svg>
`
}

/** Asks GitHub first. If that fails, reuses the data on the live site, so a bad token never stops a build. */
export async function load(token, get = fetch) {
  const json = async (url, options) => { const res = await get(url, { signal: AbortSignal.timeout(20_000), ...options }); if (!res.ok) throw new Error(`${new URL(url).host} answered ${res.status}`); return res.json() }
  try {
    if (!token) throw new Error('GITHUB_TOKEN is missing')
    const body = await json('https://api.github.com/graphql', {
      method: 'POST',
      headers: { authorization: `bearer ${token}`, 'content-type': 'application/json', 'user-agent': 'portfolio-build' },
      body: JSON.stringify({ query: QUERY, variables: { login: LOGIN } }),
    })
    if (!body.data?.user) throw new Error('GitHub returned no account')
    return shape(body.data.user)
  } catch (e) {
    console.warn(`GitHub data: ${e.message}. Using the last published copy.`)
    if (process.env.CI) console.log('::warning::GitHub data is from the last published copy.')
    const old = await json(`https://${LOGIN}.github.io/github.json`).catch(() => null)
    return Array.isArray(old?.days) && Array.isArray(old.repos) ? old : null
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const data = await load(process.env.GITHUB_TOKEN)
  writeFileSync('public/github.json', JSON.stringify(data))
  if (data) writeFileSync('public/signal.svg', signalSvg(data))
  console.log(data ? `Saved ${data.days.length} days and ${data.repos.length} repositories, from ${data.updated}.` : 'No GitHub data: the section will show its empty state.')
}
