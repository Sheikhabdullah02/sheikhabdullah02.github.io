// Drawings that explain an idea. None of them shows recorded data or a result.
const wave = (x0: number, x1: number, y: number, f: (t: number) => number) =>
  'M' + Array.from({ length: 121 }, (_, i) => `${(x0 + ((x1 - x0) * i) / 120).toFixed(1)} ${(y - f(i / 120)).toFixed(1)}`).join('L')
const { sin, PI } = Math
const sum = (...parts: [cycles: number, size: number][]) => (t: number) => parts.reduce((a, [c, s], i) => a + sin(t * c * 2 * PI + i * 1.3) * s, 0)

const bands: [string, number, number][] = [['Delta', 3, 11], ['Theta', 6, 9], ['Alpha', 11, 8], ['Beta', 24, 5]]
const groupA = [[372, 118], [390, 136], [362, 146], [404, 112], [384, 162], [352, 126], [412, 138]]
const groupB = [[428, 186], [446, 204], [418, 214], [456, 178], [440, 228], [464, 208], [404, 200]]

function Eeg() {
  return <>
    <path className="ink" d={wave(8, 472, 38, (t) => sum([3, 7], [11, 6], [24, 4], [51, 4])(t))} />
    <text x="8" y="82">Recorded signal, split into bands</text>
    {bands.map(([name, cycles, size], i) => (
      <g key={name}>
        <text className="soft" x="8" y={125 + i * 44}>{name}</text>
        <path className={name === 'Alpha' ? 'accent' : 'ink'} d={wave(66, 300, 120 + i * 44, sum([cycles, size]))} />
      </g>
    ))}
    <path className="accent" d="M312 186h18m-6-5 6 5-6 5" />
    <rect className="box" x="340" y="98" width="132" height="146" />
    <path className="accent" strokeDasharray="5 5" d="M340 206 472 136" />
    {groupA.map(([x, y]) => <circle key={`${x}-${y}`} className="dot" cx={x} cy={y} r="4.5" />)}
    {groupB.map(([x, y]) => <rect key={`${x}-${y}`} className="mark" x={x - 4} y={y - 4} width="8" height="8" />)}
    <text x="340" y="268">SVM and KNN</text>
    <text className="soft" x="340" y="288">separate two groups</text>
  </>
}

function Food() {
  return <>
    <rect className="box" x="8" y="92" width="84" height="84" />
    <path className="ink" d="M50 116c-8-9-26-5-26 13 0 17 14 31 21 31 3 0 3-2 5-2s2 2 5 2c7 0 21-14 21-31 0-18-18-22-26-13ZM50 116c0-8 3-12 8-15" />
    <text x="8" y="204">Photo</text>
    {[[118, 104], [142, 88], [166, 72], [196, 56], [220, 42]].map(([x, size]) => <path key={x} className="box" d={`M${x} ${134 - size / 2}l22-14v${size}l-22 14Z`} />)}
    <path className="ink" d="M118 218h126M118 212v12M244 212v12" />
    <text x="118" y="246">Learned already,</text>
    <text x="118" y="265">from other images</text>
    {[0, 1, 2, 3].map((i) => [0, 1].map((j) => <path key={`${i}${j}`} className="accent thin" d={`M294 ${92 + i * 28}L362 ${110 + j * 48}`} />))}
    {[0, 1, 2, 3].map((i) => <circle key={i} className="dot" cx="294" cy={92 + i * 28} r="6" />)}
    <path className="ink" d="M250 134h22m-6-5 6 5-6 5" />
    <circle className="ring" cx="368" cy="110" r="7" /><circle className="ring" cx="368" cy="158" r="7" />
    <text x="384" y="115">Acceptable</text>
    <text x="384" y="163">Spoiled</text>
    <path className="accent" d="M284 218h90M284 212v12M374 212v12" />
    <text x="284" y="246">Trained on food</text>
  </>
}

function Local() {
  const box = (x: number, title: string, text: string, className = 'box') => <>
    <rect className={className} x={x} y="112" width="116" height="78" />
    <text x={x + 14} y="146">{title}</text>
    <text className="soft" x={x + 14} y="168">{text}</text>
  </>
  return <>
    <rect className="ink" strokeDasharray="2 6" x="8" y="52" width="464" height="196" />
    <text x="24" y="82">My computer</text>
    {box(24, 'Python', 'sends a task')}
    {box(182, 'Ollama', 'runs the AI')}
    {box(340, 'Qwen', 'writes a reply', 'box lit')}
    <path className="accent" d="M144 140h32m-6-5 6 5-6 5M302 140h32m-6-5 6 5-6 5M334 164h-32m6-5-6 5 6 5M176 164h-32m6-5-6 5 6 5" />
    <text className="soft" x="24" y="228">Task and reply stay on one machine</text>
  </>
}

/** The way I work, as a loop. */
export function Loop() {
  return (
    <svg className="diagram loop" viewBox="0 0 340 250" role="img" aria-label="A loop with four steps: build, test, break, improve, then build again.">
      <path className="ink" d="M112 48h84m-6-5 6 5-6 5M272 86v68m-5-6 5 6 5-6M232 196h-78m6-5-6 5 6 5" />
      <path className="accent" d="M68 156V88m-5 6 5-6 5 6" />
      {([['Build', 68, 48], ['Test', 238, 48], ['Break', 272, 196], ['Improve', 100, 196]] as const).map(([word, x, y]) =>
        <text key={word} className={word === 'Break' ? 'step lit' : 'step'} x={x} y={y + 7} textAnchor="middle">{word}</text>)}
    </svg>
  )
}

export const concepts = {
  eeg: { Drawing: Eeg, alt: 'A brain signal is split into delta, theta, alpha and beta bands. Two classifiers, SVM and KNN, then separate two groups.' },
  food: { Drawing: Food, alt: 'A food photo passes through layers already trained on other images, then a final layer trained on food, which answers acceptable or spoiled.' },
  local: { Drawing: Local, alt: 'On one computer, Python sends a task to Ollama, which runs a Qwen model and returns the reply.' },
}

export function Concept({ name }: { name: keyof typeof concepts }) {
  const { Drawing, alt } = concepts[name]
  return (
    <figure>
      <svg className="diagram" viewBox="0 0 480 300" role="img" aria-label={alt}><Drawing /></svg>
      <figcaption>Drawing of the method, not a result</figcaption>
    </figure>
  )
}
