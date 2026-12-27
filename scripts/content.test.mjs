// Catches missing fields, missing pictures and broken metadata before a build is published.
// The checks on the built page need `npm run build` first.
import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { read } from './articles.mjs'
import { items } from '../src/hero-topics.ts'
import { areas, caseStudies, notes, profile, projects } from '../src/content.ts'

test('every project is complete and its pictures exist', () => {
  assert.equal(new Set(projects.map((p) => p.title)).size, projects.length, 'two projects share a title')
  for (const p of projects) {
    for (const key of ['title', 'what', 'summary', 'status']) assert.ok(p[key], `${p.title}: ${key} is missing`)
    for (const key of ['problem', 'approach', 'tested', 'limit']) assert.ok(p.study[key], `${p.title}: study.${key} is missing`)
    assert.ok(areas[p.area], `${p.title}: unknown area`)
    assert.ok(p.stack.length, `${p.title}: stack is empty`)
    assert.ok(p.image || p.output, `${p.title}: needs a picture or an output`)
    if (p.image) assert.ok(p.image.alt.length > 15, `${p.title}: describe the picture`)
    for (const src of [p.image?.src]) if (src) assert.ok(existsSync(`public/${src}`), `${p.title}: ${src} is missing`)
    if (p.live) assert.equal(new URL(p.live).protocol, 'https:')
    if (p.repo) assert.match(p.repo, /^[\w.-]+$/)
  }
  for (const url of [profile.github, profile.linkedin]) assert.equal(new URL(url).protocol, 'https:')
  if (profile.cv) assert.ok(existsSync(`public/${profile.cv}`), 'the CV file is missing')
})

test('the built page can be read without JavaScript', () => {
  const html = readFileSync('dist/index.html', 'utf8')
  const text = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<!-- -->/g, '').replaceAll('&#x27;', "'").replaceAll('&amp;', '&').replaceAll('&quot;', '"').replaceAll('&gt;', '>').replaceAll('&lt;', '<')
  // The approved opening, word for word.
  for (const line of ['I build it. Break it. Understand it. Rebuild it.', 'Curiosity builds. Skepticism makes it better.', 'I have a habit of asking one question too many. A business problem can lead me into building an application, a curious pattern can turn into an AI experiment, and a brain signal can send me down a biomedical rabbit hole. I follow the trail and build things along the way. Before long, I’m trying my hardest to break them, questioning the results and finding things I wasn’t even looking for. I guess I just have trouble leaving things unexplored.']) assert.ok(text.replace(/<[^>]+>/g, '').includes(line), line)
  for (const p of projects) assert.ok(text.includes(p.summary), `${p.title} is not in the page`)
  assert.equal(html.match(/<h1/g).length, 1)
  assert.doesNotMatch(html, /noindex/)

  const title = html.match(/<title>([^<]+)/)[1], description = html.match(/name="description" content="([^"]+)/)[1]
  assert.ok(title.length <= 65, 'the title is too long for a search result')
  assert.ok(description.length >= 70 && description.length <= 160, `the description has ${description.length} characters`)
  assert.match(description, new RegExp(`\\b${projects.length} projects`), 'the description states the wrong number of projects')

  const site = html.match(/rel="canonical" href="([^"]+)/)[1]
  assert.ok(html.includes(`property="og:url" content="${site}"`))
  assert.ok(readFileSync('dist/sitemap.xml', 'utf8').includes(`<loc>${site}</loc>`))
  assert.ok(readFileSync('dist/robots.txt', 'utf8').includes(`${site}sitemap.xml`))
  const data = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph']
  const ids = data.map((x) => x['@id'])
  assert.deepEqual(data.map((x) => x['@type']), ['WebSite', 'ProfilePage', 'Person', 'ItemList'])
  assert.ok(ids.includes(data[1].mainEntity['@id']))
  assert.equal(data[3].itemListElement.length, projects.length)
  for (const [, id] of html.matchAll(/href="#([\w-]+)"/g)) assert.ok(html.includes(`id="${id}"`), `#${id} leads nowhere`)
})

test('every topic in the hero leads to a page or a project that exists', () => {
  for (const { id, link } of items) assert.ok(link.startsWith('./') ? existsSync(`dist/${link}index.html`) : projects.some((p) => link === `${profile.github}/${p.repo}`), `${id}: ${link}`)
})

test('every article is linked, complete and leads nowhere wrong', () => {
  assert.deepEqual(read('work').map((a) => a.slug).sort(), Object.values(caseStudies).sort())
  assert.deepEqual(read('notes').map((a) => [a.slug, a.title]).sort(), notes.map(([slug, title]) => [slug, title]).sort())
  for (const title of Object.keys(caseStudies)) assert.ok(projects.some((p) => p.title === title), `${title} is not a project`)
  const sitemap = readFileSync('dist/sitemap.xml', 'utf8')
  for (const a of [...read('work'), ...read('notes')]) {
    const html = readFileSync(`dist/${a.kind}/${a.slug}/index.html`, 'utf8')
    assert.ok(sitemap.includes(`/${a.kind}/${a.slug}/`), `${a.slug} is not in the sitemap`)
    assert.ok(a.description.length >= 70 && a.description.length <= 160, `${a.slug}: the description has ${a.description.length} characters`)
    assert.equal(html.match(/<h1/g).length, 1, a.slug)
    for (const [, path] of html.matchAll(/(?:src|href)="\.\.\/\.\.\/([^"#]*)/g)) assert.ok(existsSync(`dist/${path}`), `${a.slug}: ${path} is missing`)
  }
})

// Compressed kilobytes. Raise a limit only for something visitors will notice.
test('the page stays within its size budget', () => {
  const size = (file) => gzipSync(readFileSync(file)).length / 1024
  const built = (name) => { const f = readdirSync('dist/assets').find((x) => x.startsWith(name) && /\.(js|css)$/.test(x)); assert.ok(f, `${name} was not built`); return size(`dist/assets/${f}`) }
  const js = readdirSync('dist/assets').find((x) => /^index-.*\.js$/.test(x)), css = readdirSync('dist/assets').find((x) => /^index-.*\.css$/.test(x))
  for (const [what, kb, limit, least = 0] of [
    ['page', size('dist/index.html'), 45, 20], ['first JavaScript', size(`dist/assets/${js}`), 110, 40], ['styles', size(`dist/assets/${css}`), 15, 4],
    ['3D engine (loaded later)', readdirSync('dist/assets').filter((x) => x.endsWith('.js') && x !== js && !x.startsWith('models')).reduce((sum, x) => sum + size(`dist/assets/${x}`), 0), 170, 100], ['3D models (loaded later)', built('models'), 20],
    ['brain, wide', size('public/models/brain-wide.bin'), 600], ['brain, phone', size('public/models/brain-phone.bin'), 300],
  ]) {
    console.log(`${what}: ${kb.toFixed(0)} kB of ${limit}`)
    assert.ok(kb <= limit, `${what} is ${kb.toFixed(0)} kB, over ${limit}`)
    assert.ok(kb >= least, `${what} is ${kb.toFixed(0)} kB, so something is missing from it`)
  }
})
