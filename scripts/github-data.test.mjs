import test from 'node:test'
import assert from 'node:assert/strict'
import { shape, signalSvg } from './github-data.mjs'

const user = (nodes, counts) => ({
  followers: { totalCount: 1 },
  contributionsCollection: { contributionCalendar: { totalContributions: counts.reduce((a, b) => a + b, 0), weeks: [{ contributionDays: counts.map((c, i) => ({ date: `2026-01-0${i + 1}`, contributionCount: c, contributionLevel: c ? 'FOURTH_QUARTILE' : 'NONE', weekday: i })) }] } },
  repositories: { totalCount: nodes.length, nodes },
})
const repo = (name, ...langs) => ({ name, description: null, url: `https://github.com/x/${name}`, stargazerCount: 0, languages: { edges: langs.map(([n, size]) => ({ size, node: { name: n } })) } })

test('shares add up, main language wins, profile, site and notebooks are left out', () => {
  const d = shape(user([repo('a', ['CSS', 10], ['TypeScript', 60], ['Jupyter Notebook', 900]), repo('sheikhabdullah-dev.github.io'), repo('sheikhabdullah-dev', ['CSS', 30])], [0, 4]))
  assert.deepEqual(d.languages, [{ name: 'TypeScript', share: 0.6 }, { name: 'CSS', share: 0.4 }])
  assert.deepEqual(d.repos.map((r) => [r.name, r.language]), [['a', 'Jupyter Notebook']])
  assert.deepEqual(d.days.map((x) => x.level), [0, 4])
})

test('an empty account gives a flat, valid trace', () => {
  const svg = signalSvg(shape(user([], [0, 0, 0])))
  assert.doesNotMatch(svg, /NaN|Infinity/)
  assert.match(svg, /0 contributions/)
})
