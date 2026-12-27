// A network drawn in light: a processor inside a globe of linked machines. The red points stand for attacks.
import { AdditiveBlending, BufferGeometry, BoxGeometry, DoubleSide, EdgesGeometry, Float32BufferAttribute, Group, IcosahedronGeometry, InstancedMesh, LineBasicMaterial, LineSegments, Matrix4, Mesh, MeshBasicMaterial, SphereGeometry, TorusGeometry, Vector3 } from 'three'
import { ease, type Model } from './stage'
const glow = (color: string, opacity: number) => ({ color, opacity, transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false })
export function globe(): Model {
  const root = new Group(), net = new Group(), chip = new Group(), orbits = new Group()
  const teal = '#1f9d78', ivory = '#e6e1c6', red = '#f2351f'
  // The network: evenly spread points, each joined to its nearest neighbours.
  const pts = Array.from({ length: 150 }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / 150, r = Math.sqrt(1 - y * y), a = i * 2.399963; return new Vector3(Math.cos(a) * r, y, Math.sin(a) * r) })
  const lines: number[] = [], main: number[] = []
  pts.forEach((p, i) => pts.map((q, j) => ({ j, d: p.distanceTo(q) })).filter((n) => n.j > i).sort((a, b) => a.d - b.d).slice(0, 3).forEach(({ j }) => { if (p.distanceTo(pts[j]) < 0.42) (i % 13 ? lines : main).push(...p.toArray(), ...pts[j].toArray()) }))
  const seg = (a: number[], c: string, o: number) => new LineSegments(new BufferGeometry().setAttribute('position', new Float32BufferAttribute(a, 3)), new LineBasicMaterial(glow(c, o)))
  net.add(seg(lines, teal, 0.75), seg(main, ivory, 0.8))
  const dots = (every: (i: number) => boolean, r: number, c: string) => { const at = pts.filter((_, i) => every(i)), m = new InstancedMesh(new SphereGeometry(r, 10, 8), new MeshBasicMaterial(glow(c, 0.95)), at.length); at.forEach((p, i) => m.setMatrixAt(i, new Matrix4().setPosition(p))); return m }
  net.add(dots((i) => i % 13 !== 0 && i % 37 !== 5, 0.012, '#5fd3ac'), dots((i) => i % 13 === 0, 0.022, ivory), dots((i) => i % 37 === 5, 0.026, red))
  net.add(new Mesh(new IcosahedronGeometry(0.985, 5), new MeshBasicMaterial({ ...glow(teal, 0.035), side: DoubleSide })))
  // The processor: seven thin plates with bright edges, and pins on every side.
  for (let i = 0; i < 7; i++) { const w = [0.62, 0.62, 0.5, 0.5, 0.38, 0.38, 0.22][i], g = new BoxGeometry(w, 0.02, w), y = (i - 3) * 0.075; const e = new LineSegments(new EdgesGeometry(g), new LineBasicMaterial(glow(i === 6 ? red : i % 2 ? teal : ivory, 0.95))), f = new Mesh(g, new MeshBasicMaterial(glow(i === 6 ? red : teal, i === 6 ? 0.4 : 0.14))); e.position.y = f.position.y = y; chip.add(e, f) }
  const pins: number[] = []; for (let s = 0; s < 4; s++) for (let i = 0; i < 9; i++) { const u = (i - 4) * 0.062, c = Math.cos((s * Math.PI) / 2), n = Math.sin((s * Math.PI) / 2), p = (r: number, y: number) => pins.push(c * r - n * u, y, n * r + c * u); p(0.31, -0.22); p(0.42, -0.22); p(0.42, -0.22); p(0.42, -0.3) }
  chip.add(seg(pins, ivory, 0.85))
  // The cloud: three thin orbits, each with machines on it.
  ;[[1.16, 0.32, 0.1], [1.28, -0.5, 0.45], [1.4, 0.12, -0.55]].forEach(([r, x, z], k) => { const o = new Group(); o.add(new Mesh(new TorusGeometry(r, 0.0035, 6, 180), new MeshBasicMaterial(glow(k ? teal : ivory, 0.8)))); for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2 + k, g = new BoxGeometry(0.075, 0.05, 0.075), m = new LineSegments(new EdgesGeometry(g), new LineBasicMaterial(glow(i || k ? ivory : red, 0.95))), f = new Mesh(g, new MeshBasicMaterial(glow(teal, 0.4))); m.position.set(Math.cos(a) * r, Math.sin(a) * r, 0); f.position.copy(m.position); o.add(m, f) } o.rotation.set(Math.PI / 2 + x, z, 0); orbits.add(o) })
  root.add(net, chip, orbits)
  return {
    root, size: [1.4, 1.12], floor: -3, closed: { yaw: 0, pitch: 0.2 }, lasting: true, spin: 0.1,
    pose({ enter, t }) {
      root.scale.setScalar(0.6 + 0.4 * ease(enter))
      chip.rotation.y = 0.6 - t * 0.3
      chip.children.forEach((c, i) => { if (i < 14) c.position.y = ((i >> 1) - 3) * (0.075 + 0.012 * Math.sin(t * 0.9)) })
      orbits.children.forEach((o, i) => { o.rotation.z = t * 0.1 * (i % 2 ? -1 : 1) })
    },
  }
}
