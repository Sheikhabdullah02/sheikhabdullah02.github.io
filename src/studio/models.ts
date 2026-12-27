import { BoxGeometry, Color, DoubleSide, MeshStandardMaterial, PlaneGeometry, Shape, BufferAttribute, Mesh, type Object3D } from 'three'
import { at, ball, balls, bolt, box, bronze, clay, coal, coil, Copies, copper, curve, disc, extrude, forest, gold, group, ivory, label, lay, many, orange, pale, print, ring, rod, rods, sheet, steel, tube, v } from './kit'
import { anatomy, type Anatomy } from './anatomy'
import { clamp, ease, type Build, type Model } from './stage'
import { clauses, lens, patients } from './evidence'
import { drive, fins, lock, meter, security } from './hardware'
import { globe } from './globe'
import { wines } from './wines'

const { sin, cos, PI, abs, exp, max, min, floor, hypot } = Math
const mix = (a: number, b: number, k: number) => a + (b - a) * k
/** Progress of item i of n when they start one after another. */
const turn = (p: number, i: number, n: number, overlap = 0.6) => { const w = 1 / (1 + (n - 1) * (1 - overlap)); return ease((p - i * w * (1 - overlap)) / w) }
const wrap = (x: number) => x - floor(x)
const hide = (o: Object3D, k: number) => { o.visible = k > 0.001; o.scale.setScalar(max(k, 0.001)) }

/* 1. Packetarium: see globe.ts. */

/* 2. How I work: a small machine that is built, tested, broken at one part and improved. */
function gear(r: number, teeth: number, hole: number) {
  const s = new Shape(), n = teeth * 4
  for (let i = 0; i <= n; i++) { const a = (i / n) * 2 * PI, q = i % 4 === 0 || i % 4 === 3 ? r - 0.045 : r + 0.045; s[i ? 'lineTo' : 'moveTo'](cos(a) * q, sin(a) * q) }
  const h = new Shape(); h.absarc(0, 0, hole, 0, 2 * PI, true); s.holes.push(h)
  // Material is cut out where it carries no load.
  for (let i = 0; i < 5; i++) { const w = new Shape(), a = (i * 2 * PI) / 5, m = (r + hole) / 2; w.absarc(cos(a) * m, sin(a) * m, (r - hole) * 0.26, 0, 2 * PI, true); s.holes.push(w) }
  return s
}
const assembly: Build = () => {
  const half = () => { const s = new Shape(); s.absarc(0, 0, 0.62, -PI / 2, PI / 2, false); s.lineTo(0, -0.62); return s }
  const base = group(box(2.5, 0.22, 1.7, coal(), 0.06)), feet = [[-1.05, -0.65], [1.05, -0.65], [-1.05, 0.65], [1.05, 0.65]].map(([x, z]) => at(bolt(0.09, 0.07), x, 0.13, z))
  base.add(...feet)
  const big = extrude(gear(0.62, 24, 0.2), 0.16, steel()), small = extrude(gear(0.31, 12, 0.08), 0.16, copper())
  const column = group(disc(0.19, 0.74, ivory(), 0.02), at(ring(0.19, 0.27, 0.09, bronze()), 0, -0.2, 0), at(ring(0.27, 0.31, 0.05, gold()), 0, -0.24, 0)), pin = disc(0.075, 0.42, steel(), 0.015, 32)
  const left = extrude(half(), 0.18, clay()), right = extrude(half(), 0.18, clay())
  left.geometry.rotateY(PI)
  for (const [lid, a] of [[left, PI / 2], [right, -PI / 2]] as const) for (let i = 1; i < 6; i++) { const slot = at(box(0.17, 0.03, 0.035, coal(), 0.012), cos(a + i * PI / 6) * 0.24, 0.09, sin(a + i * PI / 6) * 0.24); slot.rotation.y = -(a + i * PI / 6); lid.add(slot) }
  const band = group(ring(0.63, 0.74, 0.26, copper(), 0.03), ...[0.4, 1.97, 3.54, 5.11].map((a) => at(ball(0.045, coal()), cos(a) * 0.74, 0, sin(a) * 0.74))), bolts = [0.5, 2.64, 3.64, 5.78].map((a) => ({ a, o: bolt(0.058, 0.12) }))
  const spring = coil(0.15, 0.022, 6, steel())
  const press = group(at(disc(0.08, 0.7, steel()), 0, 0.42, 0), at(disc(0.22, 0.08, orange()), 0, 0.03, 0), at(disc(0.22, 0.07, coal()), 0, 0.78, 0), at(spring, 0, 0.07, 0))
  const lamps = [0, 1, 2].map((i) => at(ball(0.045, new MeshStandardMaterial({ color: '#3b4a44', emissive: '#F2351F', emissiveIntensity: 0, roughness: 0.5 })), 0.2 + i * 0.17, 0.12, 0.68))
  base.add(...lamps)
  const root = group(base, big, small, column, pin, left, right, band, press, ...bolts.map((b) => b.o))
  root.position.y = 0
  return {
    root, size: [1.5, 1.42], floor: -1.0, steps: 4, closed: { yaw: -0.5, pitch: 0.42 },
    pose({ enter, step, t }) {
      const test = clamp(1 - abs(step - 1)), broke = clamp(1 - abs(step - 2)), better = clamp(step - 2), running = clamp(step)
      const come = (o: Object3D, i: number, x: number, y: number, z: number, up: number) => { const k = turn(enter, i, 7, 0.5); o.visible = k > 0.001; o.position.set(x, y + (1 - k) * up, z) }
      come(base, 0, 0, -0.85, 0, -0.35)
      come(big, 1, -0.28, -0.6, 0, 0.7); come(small, 1, 0.65, -0.6, 0, 0.7)
      come(column, 2, -0.28, -0.24, 0, 0.9); come(pin, 2, 0.65, -0.52, 0, 0.9)
      // Only the lid gives way. Its two halves slide apart and tip a little.
      come(left, 3, -0.28 - broke * 0.42, 0.22 - broke * 0.03, 0, 1); left.rotation.z = broke * 0.3
      come(right, 3, -0.28 + broke * 0.42, 0.22 - broke * 0.03, 0, 1); right.rotation.z = -broke * 0.3
      bolts.forEach(({ a, o }, i) => { const s = i === 0 || i === 3 ? 1 : -1; come(o, 5, -0.28 + cos(a) * 0.46 + s * broke * 0.42, 0.36 + broke * 0.26, sin(a) * 0.46, 1.2) })
      // The press comes down in the test, stays for the break, then leaves.
      const down = clamp(step) * clamp(3 - step)
      press.visible = down > 0.001
      press.scale.setScalar(max(0.001, min(1, down * 3)))
      spring.scale.y = 0.67 - test * 0.06 * (0.5 - 0.5 * sin(t * 5)) - broke * 0.2
      const tap = test * 0.05 * (0.5 + 0.5 * sin(t * 5))
      press.position.set(-0.28, mix(1.25, 0.33, min(1, down)) + tap - broke * 0.12, 0)
      band.visible = better > 0.001
      band.scale.setScalar(max(0.001, min(1, better * 2)))
      band.position.set(-0.28, 0.22 + (1 - better) * 0.9, 0)
      const a = t * 0.7 * running
      big.rotation.y = a
      small.rotation.y = -a * 2 + PI / 12
      lamps.forEach((l, i) => { (l.material as MeshStandardMaterial).emissiveIntensity = clamp(step * 3 - i) * (broke > 0.5 && i === 1 ? 0 : 0.9) })
    },
  }
}

/* 3. AI: a picture of a digit goes in, and one answer comes out. */
const network: Build = (narrow) => {
  const seven = ['.....', '#####', '....#', '...#.', '..#..', '.#...', '.#...']
  const sizes = [[5, 7, 0.2], [4, 5, 0.34], [3, 4, 0.42], [1, 3, 0.5]], xs = narrow ? [-1.25, -0.4, 0.45, 1.2] : [-1.75, -0.6, 0.6, 1.7]
  const spots = sizes.map(([c, r, gap]) => Array.from({ length: c * r }, (_, i) => v(0, ((r - 1) / 2 - floor(i / c)) * gap, ((i % c) - (c - 1) / 2) * gap)))
  const lit = seven.join('').split('').map((x) => x === '#')
  const grey = new Color('#cfccb4'), hot = new Color('#F2351F'), green = new Color('#1f6350'), dark = new Color('#22332c'), c = new Color()
  const pixels = new Copies(box(0.07, 0.175, 0.175, ivory(), 0.02).geometry, new MeshStandardMaterial({ roughness: 0.65 }), 35)
  const nodes = [1, 2, 3].map((l) => balls(l === 3 ? 0.13 : 0.092, new MeshStandardMaterial({ roughness: 0.5 }), spots[l].length))
  const frames = [1, 2, 3].map((l) => { const [cc, r, g] = sizes[l], h = (r - 1) * g + 0.42, d = (cc - 1) * g + 0.42; const m = coal(); return group(at(box(0.05, 0.045, d, m, 0.015), 0, h / 2, 0), at(box(0.05, 0.045, d, m, 0.015), 0, -h / 2, 0), at(box(0.05, h, 0.045, m, 0.015), 0, 0, d / 2), at(box(0.05, h, 0.045, m, 0.015), 0, 0, -d / 2)) })
  const layers = [group(pixels), ...nodes.map((n, i) => group(n, frames[i]))]
  // Each node reads its nearest neighbours in the layer before it.
  const links = [1, 2, 3].flatMap((l) => spots[l].flatMap((b, j) => spots[l - 1].map((a, i) => ({ l, i, j, d: hypot(a.y * 0.8 - b.y, a.z * 0.8 - b.z) })).filter((e) => l > 1 || lit[e.i]).sort((a, b) => a.d - b.d).slice(0, 3)))
  const wires = rods(0.0085, new MeshStandardMaterial({ color: '#8b917c', roughness: 0.5, metalness: 0.6 }), links.length), beads = balls(0.034, orange(), 30)
  const root = group(wires, beads, ...layers), a = v(0, 0, 0), b = v(0, 0, 0)
  const spread = narrow ? 1.12 : 1.22
  return {
    root, size: narrow ? [1.62, 1.55] : [2.22, 1.3], floor: -1.12, closed: { yaw: narrow ? -0.72 : -0.55, pitch: 0.2 }, open: { yaw: narrow ? -0.6 : -0.32, pitch: 0.16, zoom: 0.92 }, parts: layers,
    pose({ enter, open, t }) {
      const x = xs.map((q) => q * mix(1, spread, open)), wave = wrap(t / 3.6) * 4.4 // Where the signal is, counted in layers.
      layers.forEach((g, l) => { const k = turn(enter, l, 6); g.position.set(x[l], (1 - k) * -0.25, 0); hide(g, k) })
      spots[0].forEach((p, i) => { pixels.put(i, p); pixels.tint(i, c.copy(lit[i] ? hot : grey)) })
      nodes.forEach((n, l) => spots[l + 1].forEach((p, i) => {
        const on = exp(-(((wave - (l + 1)) * 2.6) ** 2)) * ((i * 7 + l) % 3 ? 1 : 0.15) * ease(enter * 5 - 4)
        n.put(i, p, 1 + on * 0.12)
        n.tint(i, c.copy(l === 2 && i === 1 ? hot : l === 1 ? green : dark).lerp(hot, l === 2 ? 0 : on))
      }))
      let bead = 0
      links.forEach(({ l, i, j }, n) => {
        a.copy(spots[l - 1][i]).setX(x[l - 1]); b.copy(spots[l][j]).setX(x[l])
        const k = turn(enter, l + 2, 6)
        wires.link(n, a, b.clone().lerp(a, 1 - max(k, 0.001)), k > 0.001 ? 1 : 0.001)
        const s = wave - (l - 1)
        if (n % 3 === 0 && bead < 30) beads.put(bead++, a.lerp(b, clamp(s)), s > 0 && s < 1 ? ease(enter * 5 - 4) : 0)
      })
    },
  }
}

/* 4. Software: four levels, with a request running from the screen to the database and back. */
const architecture: Build = () => {
  const slab = (m: Parameters<typeof box>[3]) => box(2.3, 0.1, 1.7, m, 0.045)
  // The screen shows a drawn page, not a real product.
  const page = print(1100, 800, '#f3f0e0', (c) => {
    const bar = (color: string, x: number, y: number, w: number, h: number) => { c.fillStyle = color; c.fillRect(x, y, w, h) }
    bar('#14231e', 0, 0, 1100, 76); ['#F2351F', '#8b917c', '#E6E1C6'].forEach((k, i) => { c.fillStyle = k; c.beginPath(); c.arc(44 + i * 40, 38, 12, 0, 7); c.fill() }); bar('#2c4039', 200, 22, 620, 32)
    bar('#0F4A3C', 0, 76, 300, 724); [0, 1, 2, 3, 4].forEach((i) => bar(i ? '#3d7563' : '#E6E1C6', 44, 130 + i * 62, 150 + ((i * 53) % 70), 20))
    bar('#14302a', 350, 126, 420, 40); bar('#9aa396', 350, 190, 620, 16); bar('#9aa396', 350, 220, 520, 16); bar('#F2351F', 350, 270, 210, 62)
    ;[0, 1, 2].forEach((i) => { bar('#E6E1C6', 350 + i * 236, 390, 212, 340); bar(['#1f6350', '#F2351F', '#8b917c'][i], 350 + i * 236, 390, 212, 170); bar('#14302a', 372 + i * 236, 590, 130, 18); bar('#9aa396', 372 + i * 236, 626, 160, 12); bar('#9aa396', 372 + i * 236, 650, 120, 12) })
  }, 0.12)
  const front = group(box(2.3, 0.09, 1.7, coal(), 0.04), at(sheet(2.18, 1.58, page), 0, 0.0465, 0))
  const edgePins = many(new BoxGeometry(0.03, 0.02, 0.1), gold(), Array.from({ length: 24 }, (_, i) => v(-0.8 + i * 0.07, 0.035, 0.32)))
  const gate = group(box(1.9, 0.05, 0.76, forest(), 0.012), edgePins, at(box(0.44, 0.07, 0.44, coal(), 0.015), 0, 0.06, -0.05), at(box(0.32, 0.03, 0.32, steel(), 0.01), 0, 0.105, -0.05), ...[-0.62, 0.62].flatMap((x) => [-0.18, 0.06].map((z) => at(box(0.34, 0.05, 0.16, coal(), 0.01), x, 0.05, z))), ...[[-0.88, -0.31], [0.88, -0.31], [-0.88, 0.31], [0.88, 0.31]].map(([x, z]) => at(bolt(0.03, 0.03), x, 0.04, z)))
  const service = (x: number, z: number, m: Parameters<typeof box>[3], h: number) => group(at(box(0.54, h, 0.54, m, 0.03), x, 0.05 + h / 2, z), fins(0.4, 0.12, 0.42, steel(), x, 0.05 + h, z), ...[0, 1, 2].map((i) => at(box(0.07, 0.05, 0.012, coal(), 0), x - 0.12 + i * 0.12, 0.05 + h * 0.4, z + 0.272)))
  const back = group(slab(coal()), service(-0.75, -0.4, ivory(), 0.24), service(-0.75, 0.4, clay(), 0.18), service(0, -0.4, forest(), 0.18), service(0, 0.4, ivory(), 0.18), service(0.75, -0.4, clay(), 0.24), service(0.75, 0.4, orange(), 0.24))
  const drives = [-0.7, 0, 0.7].map((_, i) => drive(i * 2.3)), store = group(slab(forest()), ...drives.map((d, i) => at(d.g, (i - 1) * 0.7, 0.05, 0)))
  const levels = [front, gate, back, store], shut = [0.98, 0.52, 0.0, -0.82], wide = [1.46, 0.72, -0.16, -1.3]
  const posts = [[-1.02, -0.72], [1.02, -0.72], [-1.02, 0.72], [1.02, 0.72]], legs = posts.map(() => rod(v(0, 0, 0), v(0, 1, 0), 0.022, steel()))
  const beads = balls(0.05, orange(), 3), cables = [-0.7, 0, 0.7].map(() => rod(v(0, 0, 0), v(0, 1, 0), 0.016, copper()))
  const root = group(...levels, ...legs, ...cables, beads), a = v(0, 0, 0), b = v(0, 0, 0)
  return {
    root, size: [1.75, 1.75], floor: -1.42, closed: { yaw: -0.62, pitch: 0.42 }, open: { yaw: -0.62, pitch: 0.3, zoom: 0.9 }, parts: levels, lasting: true,
    pose({ enter, open, t }) {
      const y = levels.map((_, i) => mix(shut[i], wide[i], open))
      // Front, services, pathways, database: the order in which they join up.
      ;[0, 2, 1, 3].forEach((order, i) => { const k = turn(enter, order, 6); levels[i].position.y = y[i] + (1 - k) * (i < 2 ? 0.5 : -0.4); hide(levels[i], k) })
      const join = ease(enter * 4 - 3)
      legs.forEach((l, i) => { l.visible = join > 0; lay(l, a.set(posts[i][0], y[3], posts[i][1]), b.set(posts[i][0], mix(y[3], y[0], max(join, 0.001)), posts[i][1])) })
      cables.forEach((c, i) => { c.visible = join > 0; const x = (i - 1) * 0.7; lay(c, a.set(x, y[3] + 0.17, -0.15), b.set(x, mix(y[3] + 0.17, y[2], max(join, 0.001)), -0.15)) })
      drives.forEach((d) => d.move(t))
      for (let i = 0; i < 3; i++) {
        const s = wrap(t * 0.14 + i / 3), down = s < 0.5 ? s * 2 : 2 - s * 2, x = (i - 1) * 0.7
        beads.put(i, a.set(x * clamp(down * 3 - 1), mix(y[0], y[3] + 0.2, down), clamp(1 - down * 2) * 0.86 + 0.0), join * min(1, sin(s * PI) * 6))
      }
    },
  }
}

/* 5. Biomedical: a real brain shape, and the way a signal goes from the head to a number. */
const brain = (narrow: boolean, [right, left, lower]: Anatomy): Model => {
  // The four places a Muse 2 headset reads: two on the forehead, two behind the ears.
  const strap = tube(curve(...Array.from({ length: 29 }, (_, i) => { const a = -0.3 + (i / 28) * (PI + 0.6); return v(cos(a) * 1.0, -0.1 + max(0, sin(a)) * 0.34, sin(a) * 1.24 - 0.02) })), 0.014, coal(), 120)
  const spots = [v(-0.97, -0.13, -0.33), v(-0.36, 0.23, 1.15), v(0.36, 0.23, 1.15), v(0.97, -0.13, -0.33)], pads = spots.map((p) => at(ball(0.05, orange()), p.x, p.y, p.z))
  const sensors = group(strap, ...pads)
  // Drawn paths from the surface to each sensor. They show the idea, not measured routes.
  const SPREAD = 1.2, GAP = 0.4, inside = group(...spots.flatMap((p, i) => {
    const s = i < 2 ? -1 : 1, end = p.clone().multiplyScalar(SPREAD), from = i % 3 ? [v(0.22, 0.5, 0.78), v(0.5, 0.34, 0.76), v(0.3, 0.12, 0.98)] : [v(0.84, 0.12, 0.05), v(0.86, 0.2, -0.35), v(0.8, -0.25, 0.2)]
    return from.map((q) => { const a = v(s * (q.x + GAP), q.y, q.z), mid = a.clone().lerp(end, 0.5).multiplyScalar(1.09); return group(tube(curve(a, mid, end), 0.011, copper(), 24), at(ball(0.026, orange()), a.x, a.y, a.z)) })
  }))
  const folds = label(group(left), 0.2, 0.6, 0.35), hind = label(group(lower), 0.62, -0.5, -0.4), stem = label(group(), 0, -0.98, -0.2)
  const turning = group(right, folds, hind, stem, sensors, inside), all = group(turning)
  const N = 220, line = new Float32Array(442), traces = [0, 1, 2, 3].map((i) => {
    const g = new PlaneGeometry(1, 0.1, N, 1), m = (i % 2 ? orange : ivory)()
    m.side = DoubleSide
    return new Mesh(g, m)
  })
  const filter = group(...[-0.72, 0.72].map((z) => at(box(0.07, 1.9, 0.07, coal(), 0.02), 0, 0, z * 0.4)), ...[0, 1, 2, 3, 4].map((i) => at(box(0.06, 0.05, 0.6, i % 4 ? copper() : coal(), 0.015), 0, 0.9 - i * 0.45, 0)))
  const bars = Array.from({ length: 4 }, () => group(...[0, 1, 2].map((j) => at(box(0.1, 0.1, 0.1, [ivory, orange, bronze][j](), 0.02), j * 0.15, 0, 0)))), results = group(...bars)
  filter.rotation.y = 0.75
  label(sensors, -1.16, -0.16, -0.4); label(inside, -0.9, 0.42, 0.76); label(filter, 0, narrow ? -1.2 : 1.05, 0); label(results, 0.15, 1.05, 0)
  const flow = group(...traces, filter, results), signal = group(), clean = group()
  const root = group(all, flow, signal, clean)
  const L = narrow ? 2.7 : 3.1, scale = narrow ? 0.8 : 1.12
  all.position.set(narrow ? 0 : -1.75, narrow ? 0.82 : 0.05, 0)
  flow.position.set(narrow ? -1.36 : -0.42, narrow ? -0.95 : 0.05, 0)
  flow.scale.setScalar(narrow ? 0.95 : 1)
  return {
    root, size: narrow ? [1.55, 1.8] : [2.95, 1.25], floor: narrow ? -1.8 : -1.18, lasting: true, closed: { yaw: narrow ? -0.1 : -0.16, pitch: 0.2 }, open: { yaw: narrow ? -0.1 : -0.16, pitch: 0.24, zoom: 0.97 },
    turn: turning, parts: [folds, hind, stem, sensors, inside, signal, filter, results],
    pose({ enter, open, t, amp, freq }) {
      const k = turn(enter, 0, 4, 0.5), on = turn(enter, 2, 4, 0.5), gate = 1.62, gap = narrow ? 0.3 : 0.45
      all.scale.setScalar(max(k, 0.001) * scale)
      // From the side when closed, and further to the front when open, so both halves can be seen.
      all.rotation.y = mix(1.3, 0.78, open)
      all.position.x = narrow ? 0 : mix(-1.72, -1.86, open)
      left.position.x = GAP * open
      right.position.x = -GAP * open
      strap.scale.setScalar(mix(1, SPREAD - 0.02, open))
      pads.forEach((p, i) => p.position.copy(spots[i]).multiplyScalar(mix(1, SPREAD, open)))
      for (const o of [folds, hind, stem, sensors, signal]) o.scale.setScalar(1)
      hide(inside, open)
      flow.visible = on > 0.001
      hide(filter, turn(enter, 1, 4, 0.5)); hide(results, turn(enter, 3, 4, 0.5))
      filter.position.set(gate, 0, 0)
      results.position.set(L, 0, 0)
      signal.position.set(flow.position.x + 0.7 * flow.scale.x, flow.position.y + gap * 1.5 + 0.3, 0)
      traces.forEach((m, i) => {
        const g = m.geometry, p = g.attributes.position as BufferAttribute, y0 = (1.5 - i) * gap
        for (let c = 0; c <= N; c++) {
          const s = c / N, x = s * (L - 0.16) * on, u = x * 3.1 * freq - t * 1.5 + i * 1.7
          // Before the filter: the rhythm with fast noise on top. After it: the rhythm alone.
          const noise = 1 - ease((x - gate + 0.12) / 0.24), rough = sin(u * 5.3 + i) * 0.42 + sin(u * 9.1 + i * 3) * 0.33 + sin(u * 16.7) * 0.2
          const y = y0 + amp * 0.11 * (sin(u * 1.6) * 0.9 + rough * noise) * min(1, s * 14)
          line[c * 2] = x; line[c * 2 + 1] = y
        }
        // A flat band that keeps its width, however steep the signal.
        for (let c = 0; c <= N; c++) {
          const a = max(0, c - 1) * 2, b = min(N, c + 1) * 2, dx = line[b] - line[a], dy = line[b + 1] - line[a + 1], d = 0.02 / (hypot(dx, dy) || 1), x = line[c * 2], y = line[c * 2 + 1]
          p.setXYZ(c, x - dy * d, y + dx * d, 0); p.setXYZ(c + N + 1, x + dy * d, y - dx * d, 0)
        }
        p.needsUpdate = true
        g.computeVertexNormals()
      })
      // Illustrative sizes only: they follow the chosen rhythm.
      bars.forEach((b, i) => { b.position.y = (1.5 - i) * gap - 0.1; b.children.forEach((q, j) => { const near = exp(-((freq - [0.7, 1.3, 2.4][j]) ** 2) * 1.2); q.scale.y = max(0.2, amp * (0.5 + near * 2.2)); q.position.y = q.scale.y * 0.05 }) })
    },
  }
}

/* 7. Data: 178 real wines. Two measurements mix the varieties, all thirteen separate them. */
const data: Build = (narrow) => {
  const tone = [new Color('#F2351F'), new Color('#E6E1C6'), new Color('#1f6350')], H = narrow ? 1.25 : 1.35, W = narrow ? 1.35 : 1.7
  const points = balls(0.046, new MeshStandardMaterial({ roughness: 0.5 }), wines.length)
  const all = wines.map(([, x, y, z]) => v(x / 100 * W * 0.92, 0.42 + (y / 100 + 1) * 0.72, z / 100 * H * 0.88)), two = wines.map(([, , , , a, m]) => v(a / 100 * W * 0.92, 0.16, m / 100 * H * 0.88))
  wines.forEach(([kind], i) => points.tint(i, tone[kind]))
  const plate = box(W * 2 + 0.2, 0.08, H * 2 + 0.2, coal(), 0.04), axes = group()
  const corner = v(-W, 0.04, -H), ends = [v(W, 0.04, -H), v(-W, 2.05, -H), v(-W, 0.04, H)]
  const arms = ends.map(() => rod(v(0, 0, 0), v(0, 1, 0), 0.016, copper())), tips = ends.map(() => ball(0.045, copper()))
  axes.add(...arms, ...tips)
  for (let i = 1; i < 8; i++) axes.add(at(box(0.012, 0.012, H * 2, bronze(), 0), -W + (i * W) / 4, 0.045, 0), at(box(W * 2, 0.012, 0.012, bronze(), 0), 0, 0.045, -H + (i * H) / 4))
  // The surface is higher where more wines sit close together.
  const n = narrow ? 36 : 56, land = new PlaneGeometry(W * 2, H * 2, n, n).rotateX(-PI / 2), lp = land.attributes.position as BufferAttribute, dense = new Float32Array(lp.count)
  for (let i = 0; i < lp.count; i++) { let s = 0; for (const q of all) s += exp(-((q.x - lp.getX(i)) ** 2 + (q.z - lp.getZ(i)) ** 2) * 16); dense[i] = s }
  const top = max(...dense), tint = new Float32Array(lp.count * 3), low = new Color('#1b3a31'), high = new Color('#F2351F'), c = new Color()
  dense.forEach((s, i) => { c.copy(low).lerp(high, s / top); tint.set([c.r, c.g, c.b], i * 3); lp.setY(i, (s / top) * 0.5) })
  land.setAttribute('color', new BufferAttribute(tint, 3))
  land.computeVertexNormals()
  const surface = new Mesh(land, new MeshStandardMaterial({ vertexColors: true, roughness: 0.7, side: DoubleSide }))
  const root = group(plate, axes, surface, points), p = v(0, 0, 0), q = v(0, 0, 0)
  root.position.y = -0.88
  return {
    root, quiet: true, size: narrow ? [1.95, 1.6] : [2.4, 1.5], floor: -0.94, closed: { yaw: -0.5, pitch: 0.36 }, open: { yaw: -0.12, pitch: 0.95, zoom: 0.94 },
    pose({ enter, open }) {
      hide(plate, ease(enter * 3))
      const reach = ease((enter - 0.25) * 3)
      axes.visible = reach > 0
      arms.forEach((a, i) => { const long = i === 1 ? reach * mix(1, 0.05, open) : reach; lay(a, corner, q.copy(corner).lerp(ends[i], max(long, 0.001))); tips[i].position.copy(q) })
      const grow = ease((enter - 0.6) * 2.5) * (1 - open)
      surface.visible = grow > 0.001
      surface.scale.y = max(grow, 0.001)
      surface.position.y = 0.055
      all.forEach((a, i) => {
        const k = turn(enter, i % 30, 30, 0.93)
        // The points start in a flat, even sheet, then gather into their groups.
        p.set(((i % 18) / 17 - 0.5) * 2 * W * 0.9, 1.1, (floor(i / 18) / 9 - 0.5) * 2 * H * 0.85).lerp(a, ease(enter * 2 - 1)).lerp(two[i], ease(clamp(open * 1.25 - (i % 12) / 48)))
        points.put(i, p, k)
      })
    },
  }
}

/* 8. Contact: four linked pieces and one that joins them. */
const together: Build = () => {
  const spots = [0, 1, 2, 3, 4].map((i) => { const a = PI / 2 + (i * 2 * PI) / 5; return v(cos(a) * 0.95, [0, 0.16, -0.1, 0.1, -0.12][i], sin(a) * 0.95) })
  const nodes = spots.map((_, i) => group(disc(0.27, 0.15, i ? [coal(), ivory(), bronze(), forest()][i - 1] : orange(), 0.03), at(disc(0.12, 0.05, i ? copper() : pale(), 0.012, 40), 0, 0.09, 0)))
  const links = spots.map(() => rod(v(0, 0, 0), v(0, 1, 0), 0.03, steel())), hub = ball(0.15, copper()), spokes = spots.map(() => rod(v(0, 0, 0), v(0, 1, 0), 0.014, bronze()))
  const root = group(...nodes, ...links, ...spokes, hub), a = v(0, 0, 0), o = v(0, 0, 0)
  return {
    root, quiet: true, size: [1.45, 1.05], floor: -0.72, closed: { yaw: 0.25, pitch: 0.55 },
    pose({ enter }) {
      hide(hub, ease(enter * 4))
      nodes.forEach((n, i) => { const k = turn(enter, i ? i - 1 : 5, 6); n.position.copy(spots[i]); if (!i) n.position.z += (1 - k) * 0.7; hide(n, k) })
      links.forEach((l, i) => { const k = ease(enter * 3 - 2); l.visible = k > 0.001; lay(l, spots[i], a.copy(spots[i]).lerp(spots[(i + 1) % 5], max(k, 0.001))) })
      spokes.forEach((s, i) => { const k = ease(enter * 3 - 1.4); s.visible = k > 0.001; lay(s, o, a.copy(spots[i]).multiplyScalar(max(k, 0.001))) })
    },
  }
}

const models = { globe, clauses, patients, lock, meter, lens, assembly, network, architecture, security, data, together }
export type ModelName = keyof typeof models | 'brain'

export async function load(name: ModelName, narrow: boolean): Promise<Build> {
  if (name !== 'brain') return models[name]
  const shape = await anatomy(narrow)
  return () => brain(narrow, shape)
}
