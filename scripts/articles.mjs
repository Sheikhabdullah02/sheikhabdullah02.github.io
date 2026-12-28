// Turns content/work and content/notes into plain pages that share the site's styles. They need no JavaScript.
import { cpSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { marked } from 'marked'

const esc = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')

export function read(kind) {
  return readdirSync(`content/${kind}`).filter((f) => f.endsWith('.md')).map((f) => {
    const [, head, body] = readFileSync(`content/${kind}/${f}`, 'utf8').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/) ?? []
    if (!head) throw new Error(`content/${kind}/${f} has no front matter`)
    const meta = Object.fromEntries(head.split('\n').map((l) => [l.slice(0, l.indexOf(':')), l.slice(l.indexOf(':') + 1).trim()]))
    for (const key of ['title', 'description', 'date', 'stack']) if (!meta[key]) throw new Error(`content/${kind}/${f}: ${key} is missing`)
    return { ...meta, kind, slug: f.slice(0, -3), body }
  })
}

/** Returns the address of every page it wrote. */
export function writeArticles({ site, profile, policy, css }) {
  cpSync('case-studies/xtreme', 'dist/case-studies/xtreme', { recursive: true, filter: (f) => !/\.(md|gif)$/.test(f) })
  const all = [...read('work'), ...read('notes')], up = '../../'
  for (const a of all) {
    const url = `${site}${a.kind}/${a.slug}/`, back = a.kind === 'work' ? ['projects', 'All projects'] : ['writing', 'All articles']
    let html = marked.parse(a.body).replaceAll(/(src|href)="\/(?!\/)/g, `$1="${up}`)
      .replaceAll('<img ', '<img loading="lazy" ').replaceAll('<pre>', '<pre tabindex="0">')
      .replaceAll('<table>', '<div class="scroll-x" tabindex="0"><table>').replaceAll('</table>', '</table></div>')
    // The diagram is the first picture, so it should not wait.
    html = html.replace('<img loading="lazy" ', '<img ')
    const next = all.filter((x) => x.kind === a.kind), after = next[(next.indexOf(a) + 1) % next.length]
    const data = { '@context': 'https://schema.org', '@type': a.kind === 'work' ? 'Article' : 'TechArticle', headline: a.title, description: a.description, datePublished: a.date, url, keywords: a.stack, author: { '@type': 'Person', '@id': `${site}#person`, name: profile.name, url: site }, ...(a.repo && { about: { '@type': 'SoftwareSourceCode', codeRepository: `${profile.github}/${a.repo}` } }) }
    mkdirSync(`dist/${a.kind}/${a.slug}`, { recursive: true })
    writeFileSync(`dist/${a.kind}/${a.slug}/index.html`, `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta http-equiv="Content-Security-Policy" content="${policy}" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${esc(a.title)} | ${profile.name}</title>
    <meta name="description" content="${esc(a.description)}" />
    <meta name="theme-color" content="#0F4A3C" />
    <link rel="canonical" href="${url}" />
    <link rel="icon" href="${up}favicon.svg" type="image/svg+xml" />
    <link rel="stylesheet" href="${up}${css}" />
    <meta property="og:type" content="article" />
    <meta property="og:title" content="${esc(a.title)}" />
    <meta property="og:description" content="${esc(a.description)}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:image" content="${site}og.png" />
    <script type="application/ld+json">${JSON.stringify(data).replaceAll('<', '\\u003c')}</script>
  </head>
  <body>
    <a class="skip" href="#text">Skip to content</a>
    <header class="nav green"><a class="home" href="${up}">${profile.name}</a><nav aria-label="Main"><a href="${up}#${back[0]}">${back[1]}</a></nav></header>
    <main id="text" class="article">
      <h1>${esc(a.title)}</h1>
      <p class="lead">${esc(a.description)}</p>
      <p class="stack">${esc(a.stack)}</p>
      ${a.repo ? `<p class="go"><a href="${profile.github}/${a.repo}">View the code</a></p>` : ''}
      ${html}
    </main>
    <footer class="article-end green"><p>Next: <a href="${up}${a.kind}/${after.slug}/">${esc(after.title)}</a></p><p>${profile.name}, <a href="mailto:${profile.email}">${profile.email}</a></p></footer>
  </body>
</html>
`.replaceAll('<a href="http', '<a target="_blank" rel="noopener noreferrer" href="http'))
    a.url = url
  }
  return all.map((a) => ({ url: a.url, date: a.date }))
}
