import type { ReactNode } from 'react'
import type { Item } from '../hero-topics'

// Six small drawings, each 240 by 100. Styles and movement are in styles.css, under "Hero cards".
const go = (path: string) => ({ offsetPath: `path('${path}')` })

const devices: [x: number, y: number][] = [[34, 20], [34, 80], [88, 88], [152, 12], [206, 24]]
function Network() {
  return (
    <>
      <path className="thin" d={devices.map(([x, y]) => `M120 50L${x} ${y}`).join('')} />
      <path className="hot dashed" d="M120 50L200 78" />
      <path className="thin faint" d="M34 20V80M152 12L206 24" />
      {devices.map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <rect className="solid" x="-13" y="-8" width="26" height="16" rx="2" />
          <path className="thin" d="M-8 -2H3M-8 3H0" /><circle className="ok" cx="8" cy="0" r="2" style={{ animationDelay: `${i * 0.7}s` }} />
        </g>
      ))}
      <circle className="solid" cx="120" cy="50" r="15" /><circle className="thin" cx="120" cy="50" r="9" /><circle className="ok" cx="120" cy="50" r="3.5" />
      <circle className="hot ping" cx="200" cy="78" r="13" />
      <rect className="solid hot" x="187" y="70" width="26" height="16" rx="2" /><path className="hot" d="M196 74L204 82M204 74L196 82" />
      <path className="scan" d="M0 2V98" />
    </>
  )
}

function Code() {
  const lines: ReactNode[] = [
    <><tspan className="key">def</tspan> <tspan className="name">build_solution</tspan>(problem):</>,
    <>{'    '}<tspan className="name">understand</tspan>(problem)</>,
    <>{'    '}<tspan className="name">test_ideas</tspan>()</>,
    <>{'    '}<tspan className="key">return</tspan> <tspan className="name">improve</tspan>()</>,
  ]
  return (
    <>
      <rect className="solid" x="1" y="1" width="238" height="98" rx="3" />
      <path className="thin faint" d="M1 19H239M27 19V99" />
      <circle className="fill-hot" cx="11" cy="10" r="2.5" /><circle className="fill" cx="20" cy="10" r="2.5" /><text className="quiet" x="32" y="13.5">solution.py</text>
      <rect className="active" x="27" y="77" width="211" height="18" />
      {lines.map((line, i) => <g key={i}><text className="quiet" x="19" y={33.5 + i * 18.5} textAnchor="end">{i + 1}</text><text className="code" x="33" y={33.5 + i * 18.5}>{line}</text></g>)}
      <rect className="cursor" x="158" y="80" width="1.6" height="12" />
    </>
  )
}

const layers = [[24, 50, 76], [12, 31, 50, 69, 88], [12, 31, 50, 69, 88], [34, 66]], column = (i: number) => 26 + i * 63
const route = [1, 3, 1, 0], point = (l: number, n: number) => `${column(l)} ${layers[l][n]}`
const wires = layers.slice(1).flatMap((next, i) => layers[i].flatMap((a) => next.map((b) => `M${column(i)} ${a}L${column(i + 1)} ${b}`))).join('')
const routes = [route, [0, 1, 3, 0]].map((r) => 'M' + r.map((n, l) => point(l, n)).join('L'))
function Neurons() {
  return (
    <>
      <path className="thin faint" d={wires} />
      <path className="hot" d={routes[0]} />
      {layers.map((ys, l) => ys.map((y, n) => l === 0
        ? <rect key={`${l}${n}`} className={route[l] === n ? 'fill-hot' : 'fill'} x={column(l) - 5} y={y - 5} width="10" height="10" />
        : <circle key={`${l}${n}`} className={route[l] === n ? 'solid hot' : l === 3 ? 'fill' : 'solid'} cx={column(l)} cy={y} r={l === 3 ? 7 : 5} />))}
      <circle className="fill-hot" cx={column(3)} cy={layers[3][0]} r="3.5" />
      {routes.map((r, i) => <circle key={r} className="pulse" r="3" style={{ ...go(r), animationDelay: `${i * 1.6}s` }} />)}
    </>
  )
}

// A drawn signal: slow and fast waves mixed as in an EEG. It repeats every 200, so it can scroll without a jump.
// Written as whole steps on a finer scale, which keeps the page small.
const trace = (seed: number) => {
  const ys = Array.from({ length: 200 }, (_, x) => {
    let y = 0
    for (let k = 1; k <= 34; k++) y += Math.sin((2 * Math.PI * k * x) / 200 + seed * k * k * 1.7) * (k > 16 && k < 21 ? 1 : 1.5 / Math.sqrt(k))
    return Math.round(y * 3.1)
  })
  return `M0 ${ys[0]}l` + ys.map((y, x) => `2 ${ys[(x + 1) % 200] - y}`).join(' ')
}
const channels = ['TP9', 'AF7', 'AF8', 'TP10'].map((name, i) => ({ name, d: trace(i + 1.3) })) // The four sensors of a Muse 2.
function Eeg() {
  return (
    <>
      <path className="thin grid" d={[36, 66, 96, 126, 156, 186, 216].map((x) => `M${x} 2V98`).join('') + 'M36 13H238M36 38H238M36 62H238M36 87H238'} />
      {channels.map((c, i) => <text key={c.name} className="quiet" x="0" y={16.5 + i * 24.7}>{c.name}</text>)}
      <svg x="36" width="202" height="100" viewBox="0 0 202 100">
        {channels.map((c, i) => <g key={c.name} transform={`translate(0 ${13 + i * 24.7}) scale(0.5)`}><g className={i === 1 ? 'wave hot' : 'wave'}><path id={c.name} d={c.d} /><use href={`#${c.name}`} x="400" /></g></g>)}
      </svg>
    </>
  )
}

function Circuit() {
  const pins = [30, 38, 46, 54, 62, 70].map((y) => `M93 ${y}h-5M147 ${y}h5`).join('')
  const inputs = ['M56 24H74V38H88', 'M56 76H74V62H88']
  return (
    <>
      <path className="thin" d={inputs.join('') + 'M152 38H172V24H186M152 62H172V76H186'} />
      <rect className="solid" x="93" y="8" width="54" height="84" rx="3" /><path className="thin" d={pins + 'M101 21V14H107V21H113V14H119V21H125V14H131V21H138'} />
      <rect className="chip" x="100" y="34" width="40" height="32" rx="1.5" /><text x="120" y="53.5" textAnchor="middle" className="strong">ESP32</text>
      <rect className="thin" x="112" y="82" width="16" height="10" />
      {[24, 76].map((y) => <g key={y}><circle className="solid" cx="42" cy={y} r="14" /><path className="hot" d={y === 24 ? 'M33 24q4.5 -10 9 0t9 0' : 'M42 68a8 8 0 1 0 .1 0M42 76L47 71'} /></g>)}
      <text className="quiet" x="42" y="53.5" textAnchor="middle">SENSOR INPUT</text>
      <rect className="solid" x="186" y="12" width="42" height="24" rx="2" /><path className="hot" d="M209 15L203 25H211L205 34" /><text className="quiet" x="207" y="50" textAnchor="middle">POWER</text>
      <rect className="solid" x="186" y="64" width="42" height="24" rx="2" /><path className="thin" d="M192 72H222M192 80H212" /><text className="quiet" x="207" y="99" textAnchor="middle">DISPLAY</text>
      {[...inputs, 'M152 62H172V76H186'].map((d, i) => <circle key={d} className="pulse" r="2.6" style={{ ...go(d), animationDelay: `${i * 0.8}s` }} />)}
    </>
  )
}

function Cluster() {
  const roads = [32, 120, 208].map((x) => `M120 24V38H${x}V52`)
  return (
    <>
      <path className="thin" d={roads.join('')} />
      <rect className="solid hot" x="92" y="3" width="56" height="22" rx="2" />{[101, 113, 125, 137].map((x, i) => <rect key={x} className={i < 2 ? 'fill-hot' : 'fill'} x={x - 3.5} y="10.5" width="7" height="7" />)}
      {[32, 120, 208].map((x, i) => (
        <g key={x} transform={`translate(${x} 52)`}>
          <rect className="solid" x="-27" y="0" width="54" height="46" rx="2" /><path className="thin faint" d="M-27 18H27" />
          <text className="strong" x="-20" y="13">{'ABC'[i]}</text><path className="thin" d={['M4 9H20', 'M4 6H20M4 12H20', 'M4 5H20M4 9H20M4 13H20'][i]} />
          {[25, 34].map((y, n) => <g key={y}><rect className="track" x="-20" y={y} width="40" height="4" /><rect className={i === 1 ? 'work fill-hot' : 'work fill'} x="-20" y={y} width="40" height="4" style={{ animationDelay: `${-(i * 1.1 + n * 1.9)}s` }} /></g>)}
        </g>
      ))}
      {roads.map((d, i) => <rect key={d} className="pulse" x="-3.5" y="-3.5" width="7" height="7" style={{ ...go(d), animationDelay: `${i * 0.9}s` }} />)}
    </>
  )
}

const drawings: Record<Item['id'], () => ReactNode> = { sec: Network, sw: Code, ai: Neurons, eeg: Eeg, iot: Circuit, cloud: Cluster }

export function HeroCards({ items, chosen, moving, onPick }: { items: Item[]; chosen: number; moving: boolean; onPick: (i: number, from: HTMLButtonElement) => void }) {
  return (
    <div className="cards" role="group" aria-label="What I work on" data-moving={moving} data-open={chosen >= 0}>
      {items.map((x, i) => {
        const Drawing = drawings[x.id]
        return (
          <button key={x.id} className={`card c-${x.id}`} aria-pressed={chosen === i} onClick={(e) => onPick(i, e.currentTarget)}>
            <span className="tag">{x.name}</span>
            <svg viewBox="0 0 240 100" aria-hidden="true"><Drawing /></svg>
            <span className="line">{x.line}</span>
            <span className="tech">{x.tech.join('  /  ')}</span>
          </button>
        )
      })}
    </div>
  )
}
