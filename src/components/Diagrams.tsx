import type { ReactNode } from 'react'

// Drawings that explain an idea. None of them shows recorded data or a result.
const wave = (x0: number, x1: number, y: number, f: (t: number) => number) =>
  'M' + Array.from({ length: 121 }, (_, i) => `${(x0 + ((x1 - x0) * i) / 120).toFixed(1)} ${(y - f(i / 120)).toFixed(1)}`).join('L')
const { sin, PI } = Math
const sine = (cycles: number, size: number) => (t: number) => sin(t * cycles * 2 * PI) * size

const groupA = [[52, 34], [70, 52], [42, 62], [84, 28], [64, 78], [32, 42], [92, 54]]
const groupB = [[128, 82], [146, 100], [118, 110], [156, 74], [140, 122], [164, 104], [104, 96]]

type Step = [title: string, text: string, drawing: ReactNode]
const steps: Record<'eeg' | 'food' | 'local', Step[]> = {
  eeg: [
    ['Record', 'A Muse 2 headset reads four points around the head.', <>
      <path className="ink" d="M100 16c-36 0-54 26-54 58s18 54 54 54 54-22 54-54-18-58-54-58ZM90 17l10-11 10 11M46 64c-9-2-11 22 0 22M154 64c9-2 11 22 0 22" />
      <path className="accent" d="M47 72c8-38 98-38 106 0" />
      {[[47, 74], [76, 47], [124, 47], [153, 74]].map(([x, y]) => <circle key={x} className="dot" cx={x} cy={y} r="6" />)}
    </>],
    ['Filter', 'The signal is split into slow and fast bands.', <>
      {([[2, 11], [5, 9], [9, 9], [20, 7]] as const).map(([c, a], i) => <path key={c} className={i === 2 ? 'accent' : 'ink'} d={wave(14, 186, 22 + i * 32, sine(c, a))} />)}
    </>],
    ['Store', 'Each recording is kept in a database.', <>
      <path className="ink" d="M50 30v80c0 9 22 16 50 16s50-7 50-16V30" />
      <path className="ink" d="M50 57c0 9 22 16 50 16s50-7 50-16M50 84c0 9 22 16 50 16s50-7 50-16" />
      <ellipse className="accent" cx="100" cy="30" rx="50" ry="16" />
    </>],
    ['Compare', 'SVM draws a border. KNN asks the nearest neighbours.', <>
      <path className="ink" d="M18 10v120h166" />
      <path className="accent" strokeDasharray="6 5" d="M30 124 172 26" />
      {groupA.map(([x, y]) => <circle key={x} className="dot" cx={x} cy={y} r="5" />)}
      {groupB.map(([x, y]) => <rect key={x} className="mark" x={x - 5} y={y - 5} width="10" height="10" />)}
    </>],
  ],
  food: [
    ['Photo', 'One picture of food goes in.', <>
      <rect className="ink" x="42" y="12" width="116" height="116" />
      <path className="ink" d="M100 48c-13-12-36-6-36 17 0 24 19 43 29 43 4 0 4-3 7-3s3 3 7 3c10 0 29-19 29-43 0-23-23-29-36-17Z" />
      <path className="accent" d="M100 48c0-11 4-17 12-21" />
    </>],
    ['Learned layers', 'They already know edges, colour and texture from other images.', <>
      {[[14, 108], [50, 88], [86, 68], [122, 50], [156, 34]].map(([x, h]) => <path key={x} className="ink" d={`M${x} ${74 - h / 2}l26-10v${h}l-26 10Z`} />)}
    </>],
    ['New last layer', 'Only this part is trained on food.', <>
      {[0, 1, 2, 3].map((i) => [0, 1].map((j) => <path key={`${i}${j}`} className="accent thin" d={`M50 ${22 + i * 32}L150 ${46 + j * 48}`} />))}
      {[0, 1, 2, 3].map((i) => <circle key={i} className="dot" cx="50" cy={22 + i * 32} r="8" />)}
      <circle className="ring" cx="150" cy="46" r="10" /><circle className="ring" cx="150" cy="94" r="10" />
    </>],
    ['Answer', 'Acceptable or spoiled.', <>
      <circle className="ink" cx="58" cy="70" r="34" /><path className="ink" d="m43 71 11 11 20-23" />
      <circle className="accent" cx="146" cy="70" r="34" /><path className="accent" d="m134 58 24 24m0-24-24 24" />
    </>],
  ],
  local: [
    ['Python', 'A small script writes the task.', <>
      <path className="ink" d="M20 14h160v112H20ZM20 34h160" />
      <path className="accent" d="m38 56 14 12-14 12M62 82h34" />
      <path className="ink" d="M38 104h84" />
    </>],
    ['Ollama', 'It loads the model on this computer.', <>
      <path className="ink" d="M52 24h96v92H52Z" />
      <path className="accent" d="M74 46h52v48H74Z" />
      <path className="ink" d="M70 24V10m20 14V10m20 14V10m20 14V10M70 116v14m20-14v14m20-14v14m20-14v14M52 44H38m14 26H38m14 26H38m110-52h14m-14 26h14m-14 26h14" />
    </>],
    ['Qwen', 'The language model works out a reply.', <>
      {[30, 70, 110].map((y) => [50, 90].map((z) => <path key={`${y}${z}`} className="accent thin" d={`M40 ${y}L100 ${z}`} />))}
      {[50, 90].map((y) => [30, 70, 110].map((z) => <path key={`${y}${z}`} className="accent thin" d={`M100 ${y}L160 ${z}`} />))}
      {[30, 70, 110].map((y) => <circle key={y} className="dot" cx="40" cy={y} r="8" />)}
      {[50, 90].map((y) => <circle key={y} className="ring" cx="100" cy={y} r="9" />)}
      {[30, 70, 110].map((y) => <circle key={y} className="dot" cx="160" cy={y} r="8" />)}
    </>],
    ['Reply', 'Nothing left the computer.', <>
      <path className="ink" d="M24 18h152v82H92l-26 24v-24H24Z" />
      <path className="ink" d="M44 42h112M44 60h88" /><path className="accent" d="M44 78h52" />
    </>],
  ],
}

/** A method, drawn as four steps. */
export function Pipeline({ name }: { name: keyof typeof steps }) {
  return (
    <figure>
      <ol className="pipeline">
        {steps[name].map(([title, text, drawing]) => (
          <li key={title}>
            <svg className="diagram" viewBox="0 0 200 140" aria-hidden="true">{drawing}</svg>
            <strong>{title}</strong>
            <p>{text}</p>
          </li>
        ))}
      </ol>
      <figcaption>Drawing of the method, not a result</figcaption>
    </figure>
  )
}

/** Pins as listed in the repository. */
export function Wiring() {
  const box = (x: number, y: number, w: number, h: number, title: string, text: string) => <>
    <rect className="box" x={x} y={y} width={w} height={h} />
    <text x={x + 14} y={y + 30}>{title}</text>
    <text className="soft" x={x + 14} y={y + 52}>{text}</text>
  </>
  return (
    <svg className="diagram wiring" viewBox="0 0 400 350" role="img" aria-label="Wiring of the meter. The voltage sensor on pin 34 and the current sensor on pin 35 feed an ESP32, which sends the reading to a display on pins 21 and 22.">
      {box(4, 10, 180, 70, 'ZMPT101B', 'mains voltage')}
      {box(216, 10, 180, 70, 'SCT-013', 'current')}
      <path className="accent" d="M94 80v62m-6-7 6 7 6-7M306 80v62m-6-7 6 7 6-7" />
      <text className="soft" x="106" y="116">pin 34</text><text className="soft" x="318" y="116">pin 35</text>
      <rect className="box lit" x="4" y="144" width="392" height="70" />
      <text x="18" y="174">ESP32</text><text className="soft" x="18" y="196">samples for one second, works out true power</text>
      <path className="accent" d="M200 214v54m-6-7 6 7 6-7" />
      <text className="soft" x="212" y="246">pins 21, 22</text>
      {box(90, 270, 220, 70, '16x2 display', 'volts, amps and cost')}
    </svg>
  )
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
