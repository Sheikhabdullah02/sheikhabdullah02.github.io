// Runs after `vite build`. Writes the page's text, structured data and security policy into
// dist/index.html, so readers without JavaScript (most AI crawlers, some search bots) see everything.
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { writeArticles } from './articles.mjs'

process.env.NODE_ENV = 'production'
const { createServer } = await import('vite')
const { createElement } = await import('react')
const { renderToString } = await import('react-dom/server')

const vite = await createServer({ mode: 'production', logLevel: 'error', appType: 'custom', server: { middlewareMode: true, ws: false, watch: null } })
const { App } = await vite.ssrLoadModule('/src/App.tsx')
const { profile, projects } = await vite.ssrLoadModule('/src/content.ts')
const body = renderToString(createElement(App))
await vite.close()

const file = 'dist/index.html'
let html = readFileSync(file, 'utf8')
const site = html.match(/rel="canonical" href="([^"]+)"/)[1]
const description = html.match(/name="description" content="([^"]+)"/)[1]
const modified = execFileSync('git', ['log', '-1', '--format=%cs'], { encoding: 'utf8' }).trim()

// Repository links are listed only when GitHub reports the repository as public.
const published = JSON.parse(readFileSync('dist/github.json', 'utf8'))?.published ?? []
const person = { '@id': `${site}#person` }
const graph = [
  { '@type': 'WebSite', '@id': `${site}#website`, url: site, name: profile.name, inLanguage: 'en', publisher: person },
  { '@type': 'ProfilePage', '@id': `${site}#page`, url: site, name: `${profile.name}, ${profile.title}`, description, dateModified: modified, isPartOf: { '@id': `${site}#website` }, mainEntity: person },
  {
    '@type': 'Person', ...person, name: profile.name, url: site, jobTitle: 'Software developer', email: `mailto:${profile.email}`,
    address: { '@type': 'PostalAddress', addressLocality: 'Karachi', addressCountry: 'PK' }, sameAs: [profile.github, profile.linkedin],
    knowsAbout: ['Software development', 'Artificial intelligence', 'Machine learning', 'Data science', 'Cybersecurity', 'EEG signal processing', 'Internet of things'],
  },
  {
    '@type': 'ItemList', '@id': `${site}#projects`, name: 'Projects', numberOfItems: projects.length,
    itemListElement: projects.map((p, i) => ({
      '@type': 'ListItem', position: i + 1,
      item: {
        '@type': published.includes(p.repo) ? 'SoftwareSourceCode' : 'CreativeWork', name: p.title, headline: p.what, abstract: p.summary,
        creativeWorkStatus: p.status, keywords: p.stack.join(', '), creator: person,
        ...(p.live && { url: p.live }),
        ...(p.image && { image: new URL(p.image.src, site).href }),
        ...(published.includes(p.repo) && { codeRepository: `${profile.github}/${p.repo}` }),
      },
    })),
  },
]
// Styles need 'unsafe-inline' because React writes sizes as style attributes. Scripts do not.
const policy = "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'none'"
const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c')

const put = (find, text) => {
  if (!html.includes(find)) throw new Error(`index.html no longer contains ${find}`)
  html = html.replace(find, () => text)
}
put('<meta charset="utf-8" />', `<meta charset="utf-8" />\n    <meta http-equiv="Content-Security-Policy" content="${policy}" />`)
put('</head>', `  <script type="application/ld+json">${json}</script>\n  </head>`)
put('<div id="root"></div>', `<div id="root">${body}</div>`)
writeFileSync(file, html)
const pages = writeArticles({ site, profile, policy, css: html.match(/href="\.\/(assets\/index-[^"]+\.css)"/)[1] })
writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${site}</loc><lastmod>${modified}</lastmod></url>
${pages.map((p) => `  <url><loc>${p.url}</loc><lastmod>${p.date}</lastmod></url>`).join('\n')}
</urlset>
`)
console.log(`Wrote ${projects.length} projects into the page, and ${pages.length} articles.`)
