// Monthly report: health.md, also shown on the workflow's page. Ends with an error only for real problems.
import { spawnSync } from 'node:child_process'
import { stripVTControlCharacters } from 'node:util'
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs'

const run = (command) => {
  const { status, stdout, stderr } = spawnSync(command, { shell: true, encoding: 'utf8', maxBuffer: 1e8 })
  return { ok: status === 0, out: stripVTControlCharacters(`${stdout}${stderr}`).trim() }
}
const must = [], maybe = []
const need = (name, { ok, out }) => must.push([name, ok, ok ? '' : out.slice(-2500)])

need('Build', run('npm run build'))
need('Content, metadata, structured data and size', run('npm test'))
need('Known security problems in packages', run('npm audit --omit=dev --audit-level=moderate'))
const links = run('npm run --silent links')
need('Outside links', links)

const site = readFileSync('index.html', 'utf8').match(/rel="canonical" href="([^"]+)/)[1]
for (const path of ['', 'sitemap.xml', 'robots.txt', 'og.png']) {
  const r = await fetch(site + path).catch((e) => ({ ok: false, status: e.message }))
  need(`Live: /${path}`, { ok: r.ok, out: String(r.status) })
}
const age = (Date.now() - Date.parse(JSON.parse(readFileSync('public/github.json', 'utf8'))?.updated)) / 864e5
need('GitHub data', { ok: age < 2, out: 'No fresh data came back from GitHub.' })

const dev = run('npm audit --audit-level=moderate')
if (!dev.ok) maybe.push(`Development packages:\n${dev.out.slice(-1500)}`)
const old = run('npm outdated')
if (old.out) maybe.push(`Newer package versions:\n${old.out}`)
if (links.out.includes('Unclear')) maybe.push(links.out)

const broken = must.filter(([, ok]) => !ok)
const report = [
  `# Site health, ${new Date().toISOString().slice(0, 10)}`, '',
  broken.length ? `**${broken.length} to fix.**` : 'Nothing is broken.', '',
  ...must.map(([name, ok]) => `- ${ok ? 'Passed' : '**Failed**'}: ${name}`),
  ...broken.flatMap(([name, , out]) => ['', `## Failed: ${name}`, '```', out, '```']),
  ...(maybe.length ? ['', '## Worth a look, not urgent', ...maybe.flatMap((x) => ['```', x, '```'])] : []), '',
].join('\n')
writeFileSync('health.md', report)
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, report)
console.log(report)
if (broken.length) process.exitCode = 1
