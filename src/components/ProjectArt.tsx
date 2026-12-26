// Base figures feed derived ones, then a snapshot.
export function ProjectArt() {
  const a = [[80, 62], [80, 132], [80, 202], [80, 272]], b = [[250, 97], [250, 167], [250, 237]]
  const edges = [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [3, 2]]
  return <svg viewBox="0 0 564 320" className="art" aria-hidden="true">
    {edges.map(([i, j], k) => <path key={k} className="draw" pathLength="1" style={{ animationDelay: `${k * 60}ms` }} d={`M${a[i][0]} ${a[i][1]}C165 ${a[i][1]} 165 ${b[j][1]} ${b[j][0]} ${b[j][1]}`} />)}
    {b.map(([x, y], k) => <path key={k} className="draw blue" pathLength="1" style={{ animationDelay: `${400 + k * 60}ms` }} d={`M${x} ${y}C340 ${y} 330 167 396 167`} />)}
    {[...a, ...b].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i < 4 ? 11 : 15} className="node" />)}
    <rect x="396" y="107" width="126" height="120" rx="10" className="node" />
    {[34, 52, 44, 70, 62, 84].map((v, i) => <rect key={i} x={412 + i * 16.5} y={213 - v} width="10" height={v} className="dot" />)}
  </svg>
}
