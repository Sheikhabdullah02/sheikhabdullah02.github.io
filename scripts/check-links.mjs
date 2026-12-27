// Opens every outside link in the built page. Fails only on "not found" answers and dead addresses.
import { readFileSync } from 'node:fs'

const html = readFileSync('dist/index.html', 'utf8')
const links = [...new Set([...html.matchAll(/<a [^>]*href="(https:[^"]+)"/g)].map((m) => m[1].replaceAll('&amp;', '&')))]
// These sites refuse automated visitors, so their answer says nothing.
const guarded = /linkedin\.com/
const bad = [], unclear = []
for (const url of links) {
  if (guarded.test(url)) { unclear.push(`${url} (not checked: refuses automated visitors)`); continue }
  try {
    const { status } = await fetch(url, { signal: AbortSignal.timeout(20_000), headers: { 'user-agent': 'portfolio-link-check' } })
    if (status === 404 || status === 410) bad.push(`${url} (${status})`)
    else if (status >= 400) unclear.push(`${url} (${status})`)
  } catch (e) {
    bad.push(`${url} (${e.cause?.code ?? e.name})`)
  }
}
console.log(`${links.length} links: ${bad.length} broken, ${unclear.length} unclear`)
for (const x of bad) console.log(`- Broken: ${x}`)
for (const x of unclear) console.log(`- Unclear: ${x}`)
if (bad.length) process.exitCode = 1
