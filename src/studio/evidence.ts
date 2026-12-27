// One model for each main project. Each shows the idea that project tests.
import { DoubleSide, LatheGeometry, Mesh, MeshPhysicalMaterial, PlaneGeometry, Vector2, type Object3D } from 'three'
import { at, ball, balls, bolt, box, coal, Copies, copper, finish, forest, group, ivory, orange, print, ring, rod, say, v } from './kit'
import { Cable, simulate } from './physics'
import { clamp, ease, type Build } from './stage'

const { sin, PI, max, min, abs, floor } = Math
const wrap = (x: number) => x - floor(x)
const come = (o: Object3D, k: number) => { o.visible = k > 0.001; o.scale.setScalar(max(k, 0.001)) }
/** Item i of n arrives a little after the one before it. */
const turn = (p: number, i: number, n: number) => ease(p * (1 + n * 0.25) - i * 0.25)

/** Clausewright: three policy pages, and an answer whose every line is tied to its clause by a hanging thread. */
export const clauses: Build = () => {
  const hits = [2, 4, 3], row = (i: number) => 0.36 - i * 0.145
  const pages = hits.map((hit) => {
    // A sheet of paper: it curls a little towards its free corner.
    const g = new PlaneGeometry(1, 1.4, 16, 16), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.09 * max(0, p.getX(i) + 0.1) ** 2 - 0.05 * max(0, -p.getY(i) - 0.2) ** 2 * (p.getX(i) - 0.5)); g.computeVertexNormals()
    const m = print(700, 980, '#f7f5ea', (c) => { c.fillStyle = '#0F4A3C'; c.fillRect(70, 84, 330, 34); for (let i = 0; i < 7; i++) { const y = 490 - row(i) * 700; if (i === hit) { c.fillStyle = '#F2351F'; c.fillRect(56, y - 30, 588, 62) } c.fillStyle = i === hit ? '#f7f5ea' : '#7b857b'; c.fillRect(70, y - 13, i === hit ? 540 : 410 + ((i * 7 + hit) % 4) * 45, 8); c.fillRect(70, y + 6, i === hit ? 470 : 300 + ((i * 5 + hit) % 5) * 50, 8) } })
    m.side = DoubleSide; m.roughness = 0.85
    return group(new Mesh(g, finish(m, 'paper')))
  })
  const spots = [v(-2.0, 0.02, -0.5), v(-1.25, 0.02, 0), v(-0.5, 0.02, 0.5)], rows = [0.32, 0, -0.32], home = v(1.4, 0.05, 0.1)
  const face = new Mesh(new PlaneGeometry(1.27, 1.12), print(890, 784, '#0F4A3C', (c) => rows.forEach((y) => { c.fillStyle = '#E6E1C6'; c.fillRect(190, 392 - y * 700 - 52, 590, 34); c.fillRect(190, 392 - y * 700 + 14, 430, 34) })))
  const answer = group(box(1.35, 1.2, 0.07, forest(), 0.03), at(face, 0, 0, 0.0365), ...rows.map((y) => { const b = bolt(0.055, 0.05, orange()); b.rotation.x = PI / 2; return at(b, -0.5, y, 0.055) }), ...[-0.4, 0.4].map((x) => at(box(0.08, 0.1, 0.5, coal(), 0.02), x, -0.63, -0.08)))
  const threads = hits.map((hit, i) => { const a = spots[i].clone().add(v(0.47, row(hit), 0.07)), b = home.clone().add(v(-0.52, rows[i], 0.17)); return new Cable([a, b], 1.09 + i * 0.03, 0.013, orange(), () => -0.75, 28, 0.02) })
  const beads = balls(0.042, orange(), 3), root = group(...pages, answer, ...threads, beads), p = v(0, 0, 0); let push = 0
  const run = simulate((dt) => threads.forEach((c) => c.step(dt, push)), 1 / 200)
  return {
    root, size: [2.25, 1.0], floor: -0.7, closed: { yaw: -0.12, pitch: 0.16 }, lasting: true,
    pose({ enter, t, push: q }) {
      push = q; run(t)
      pages.forEach((g, i) => { const k = turn(enter, i, 5); g.position.copy(spots[i]).setY(0.02 + (1 - k) * 0.5); g.rotation.y = 0.16; come(g, k) })
      const k = turn(enter, 3, 5); answer.position.copy(home); answer.rotation.y = -0.12; come(answer, k)
      threads.forEach((c, i) => { c.visible = enter > 0.85; c.shape(); const s = wrap(t * 0.22 + i / 3); beads.put(i, c.at(s, p), enter > 0.85 ? min(1, sin(s * PI) * 4) : 0) })
    },
  }
}

/** Mirrorbeat: each figure stands for ten rows. The red ones repeat a patient, and fold back into one. */
const enamel = () => finish(new MeshPhysicalMaterial({ roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.2 }), 'moulded')
export const patients: Build = () => {
  const cols = 14, rows = 7, n = cols * rows, body = new LatheGeometry([[0, -0.12], [0.075, -0.12], [0.08, -0.108], [0.072, -0.09], [0.04, -0.06], [0.038, 0], [0.062, 0.065], [0.066, 0.09], [0.05, 0.112], [0.022, 0.122], [0.02, 0.14]].map(([x, y]) => new Vector2(x, y)), 28)
  const bodies = new Copies(body, enamel(), n), heads = balls(0.05, enamel(), n)
  const spot = (i: number) => v((i % cols - (cols - 1) / 2) * 0.235, 0, (floor(i / cols) - (rows - 1) / 2) * 0.25)
  // 302 of the 1,025 rows are different patients: 29 of these 98 figures.
  const real = Array.from({ length: n }, (_, i) => i).filter((i) => (i * 29) % n < 29), first = new Map<number, number>()
  const green = ivory().color, red = orange().color
  for (let i = 0; i < n; i++) {
    const own = real.includes(i); bodies.tint(i, own ? green : red); heads.tint(i, own ? green : red)
    if (!own) first.set(i, real.reduce((a, b) => (spot(b).distanceTo(spot(i)) < spot(a).distanceTo(spot(i)) ? b : a)))
  }
  const board = box(3.6, 0.1, 2.0, coal(), 0.04), root = group(at(board, 0, -0.42, 0), bodies, heads), p = v(0, 0, 0)
  return {
    root, size: [2.05, 1.5], floor: -0.5, closed: { yaw: -0.42, pitch: 0.55 }, open: { yaw: -0.16, pitch: 0.62, zoom: 1.04 }, quiet: true,
    pose({ enter, open: fold }) {
      for (let i = 0; i < n; i++) {
        const k = clamp(enter * 2.4 - (i % cols) * 0.09), to = first.get(i)
        p.copy(spot(i)); if (to !== undefined) p.lerp(spot(to), fold)
        const lift = to === undefined ? 0 : fold * (1 - fold) * 4 * 0.4, size = ease(k) * (to === undefined ? 1 + fold * 0.18 : 1 - ease(fold * 3 - 2))
        bodies.put(i, p.setY(-0.37 + 0.12 * size + lift), size); heads.put(i, p.setY(-0.37 + 0.29 * size + lift), size)
      }
    },
  }
}

/** Numeralith: a lens passes over house numbers, and the one under it is read. */
export const lens: Build = () => {
  const digits = ['4', '7', '2', '9', '1', '5', '8', '3', '6']
  const tile = (d: string, hot: boolean) => print(256, 256, hot ? '#F2351F' : '#f3f0e0', (c) => say(c, d, 128, 200, 200, hot ? '#f7f5ea' : '#14302a'))
  const faces = digits.map((d) => [tile(d, false), tile(d, true)]), spots = digits.map((_, i) => v((i % 3 - 1) * 0.72, (1 - floor(i / 3)) * 0.72, 0))
  const tiles = digits.map((_, i) => { const m = new Mesh(box(0.6, 0.6, 0.03, ivory(), 0).geometry, faces[i][0]); return group(at(box(0.64, 0.64, 0.1, forest(), 0.03), 0, 0, -0.06), m) })
  const glass = ball(0.42, new MeshPhysicalMaterial({ color: '#f4fbf6', transmission: 1, thickness: 0.5, ior: 1.5, roughness: 0.02 })) , rim = ring(0.42, 0.52, 0.12, copper(), 0.025)
  glass.scale.z = 0.24
  const head = group(glass, rim, ring(0.52, 0.56, 0.05, coal())); head.children.slice(1).forEach((c) => { c.rotation.x = PI / 2 }); head.add(rod(v(0.4, -0.4, 0), v(0.95, -0.95, 0.1), 0.07, coal()), rod(v(0.36, -0.36, 0), v(0.5, -0.5, 0.02), 0.085, orange()))
  const root = group(...tiles, head), order = [0, 1, 4, 5, 8, 7, 6, 3]
  return {
    root, size: [1.5, 1.3], floor: -1.2, closed: { yaw: -0.42, pitch: 0.1 }, lasting: true,
    pose({ enter, t }) {
      const s = wrap(t / 14) * order.length, i = floor(s), a = spots[order[i]], b = spots[order[(i + 1) % order.length]], k = ease((s - i) * 2.4 - 1.4)
      head.position.copy(a).lerp(b, k).setZ(0.42 + (1 - ease(enter * 3 - 2)) * 0.8); come(head, ease(enter * 3 - 2))
      tiles.forEach((g, n) => { const e = turn(enter, n * 0.4, 5), near = clamp(1 - abs(spots[n].distanceTo(head.position.clone().setZ(0))) * 2.2) * ease(enter * 3 - 2); g.position.copy(spots[n]).setZ(near * 0.14); come(g, e); (g.children[1] as Mesh).material = faces[n][near > 0.45 ? 1 : 0] })
    },
  }
}
