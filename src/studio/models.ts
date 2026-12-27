import { Color, DoubleSide, MeshStandardMaterial, PlaneGeometry, Shape, BufferAttribute, Mesh, type Object3D } from 'three'
import { at, ball, balls, bronze, box, clay, coal, Copies, copper, curve, disc, extrude, forest, group, ivory, label, lathe, lay, orange, pale, ring, rod, rods, steel, tube, v } from './kit'
import { anatomy, type Anatomy } from './anatomy'
import { clamp, ease, type Build, type Model } from './stage'
import { wines } from './wines'

const { sin, cos, PI, abs, exp, max, min, floor, hypot } = Math
const mix = (a: number, b: number, k: number) => a + (b - a) * k
/** Progress of item i of n when they start one after another. */
const turn = (p: number, i: number, n: number, overlap = 0.6) => { const w = 1 / (1 + (n - 1) * (1 - overlap)); return ease((p - i * w * (1 - overlap)) / w) }
const wrap = (x: number) => x - floor(x)
const hide = (o: Object3D, k: number) => { o.visible = k > 0.001; o.scale.setScalar(max(k, 0.001)) }

/* 1. Hero: a layered core (what I build) inside three rings (how I test it). */
const core: Build = () => {
  const R = 0.78
  // Slices of one sphere, so the closed core is a perfect ball.
  const cuts = [-1, -0.52, -0.42, -0.05, 0.05, 0.42, 0.52, 1], skins = [coal(), copper(), forest(), orange(), ivory(), copper(), coal()]
  const slices = skins.map((skin, i) => {
    const y0 = cuts[i] * R + (i ? 0.008 : 0), y1 = cuts[i + 1] * R - (i < 6 ? 0.008 : 0), out = [1, 0.965, 1, 1.07, 1, 0.965, 1][i]
    const edge = Array.from({ length: 25 }, (_, k): [number, number] => { const y = mix(y0, y1, k / 24); return [Math.sqrt(max(0, R * R - y * y)) * out, y] })
    return lathe([[0, y0], ...edge, [0, y1]], skin)
  })
  const around = (n: number, make: (a: number) => Object3D) => Array.from({ length: n }, (_, i) => { const o = make((i / n) * 2 * PI), g = group(o); g.rotation.y = (i / n) * 2 * PI; return g })
  // Cooling ribs on the caps, ports in the ivory layer, teeth on the middle disc, studs on the inside faces.
  for (const [cap, s] of [[6, 1], [0, -1]]) slices[cap].add(...around(28, () => { const rib = at(box(0.2, 0.02, 0.016, bronze(), 0.006), 0.555, s * 0.575, 0); rib.rotation.z = -s * 0.8; return rib }), at(disc(0.2, 0.05, copper(), 0.015), 0, s * 0.765, 0), at(disc(0.09, 0.05, coal(), 0.015), 0, s * 0.785, 0))
  slices[4].add(...around(12, () => at(box(0.05, 0.1, 0.17, coal(), 0.02), R * 0.965, 0.17, 0)), ...around(12, () => at(ball(0.017, orange()), R * 0.965 + 0.024, 0.17, 0.045)))
  slices[2].add(...around(24, () => at(box(0.03, 0.17, 0.035, ivory(), 0.01), R * 0.972, -0.17, 0)))
  slices[3].add(...around(48, () => at(box(0.04, 0.05, 0.03, copper(), 0.008), R * 1.07, 0, 0)))
  slices.forEach((s, i) => { if (i < 6) s.add(...around(8, () => at(disc(0.03, 0.03, bronze(), 0.008, 24), 0.42, cuts[i + 1] * R, 0)), at(ring(0.2, 0.25, 0.02, copper(), 0.005), 0, cuts[i + 1] * R, 0)) })
  const spine = rod(v(0, -1, 0), v(0, 1, 0), 0.055, steel())
  const layers = [group(slices[6], slices[5]), group(slices[4]), group(slices[3]), group(slices[2]), group(slices[1], slices[0])]
  ;[0.55, 0.18, 0, -0.18, -0.55].forEach((y, i) => label(layers[i], 0, y, 0.7))

  const inner = group(ring(1.03, 1.09, 0.06, bronze())), middle = group(ring(1.28, 1.39, 0.05, coal()), ring(1.325, 1.345, 0.062, copper(), 0.004)), outer = group(ring(1.53, 1.6, 0.13, steel()), ring(1.6, 1.665, 0.07, coal()))
  const beads = balls(0.032, pale(), 12)
  const paths = Array.from({ length: 6 }, (_, i) => {
    const a = i * PI / 3, c = curve(v(cos(a) * 0.82, 0, sin(a) * 0.82), v(cos(a + 0.1) * 0.9, 0.05, sin(a + 0.1) * 0.9), v(cos(a + 0.2) * 1.06, 0, sin(a + 0.2) * 1.06))
    inner.add(tube(c, 0.013, copper(), 24), at(ball(i % 2 ? 0.055 : 0.075, i % 2 ? forest() : orange()), cos(a + 0.2) * 1.06, 0, sin(a + 0.2) * 1.06))
    return c
  })
  inner.add(beads)
  // Probes point at the core. They are the tests.
  for (let i = 0; i < 8; i++) {
    const a = i * PI / 4, probe = group(at(box(0.13, 0.1, 0.1, ivory(), 0.02), 1.335, 0, 0), rod(v(1.27, 0, 0), v(1.17, 0, 0), 0.017, steel()), at(ball(0.026, orange()), 1.17, 0, 0))
    probe.rotation.y = a
    middle.add(probe)
  }
  outer.add(...around(72, () => at(box(0.018, 0.012, 0.01, copper(), 0), 1.635, 0.038, 0)))
  // Shield plates ride on the outer ring.
  for (const a of [0.4, 0.4 + (2 * PI) / 3, 0.4 + (4 * PI) / 3]) { const plate = group(at(box(0.09, 0.26, 0.42, forest(), 0.035), 1.635, 0, 0), at(box(0.1, 0.04, 0.3, copper(), 0.015), 1.64, 0, 0)); plate.rotation.y = a; outer.add(plate) }
  // Every ring has its own axle, set once. The ring turns inside it.
  const rings = [inner, middle, outer], axles = rings.map((r) => group(r)), tilt = [[0.42, 0.25], [-0.62, 0.5], [0.95, -0.35]], drop = [0, -0.4, -0.82]
  const root = group(spine, ...layers, ...axles), rise = [0.92, 0.5, 0, -0.48, -0.86]
  const p = v(0, 0, 0)
  return {
    root, size: [1.72, 1.74], floor: -1.72, spin: 0.09, lasting: true, closed: { yaw: 0, pitch: 0.26 }, open: { yaw: 0, pitch: 0.36, zoom: 0.9 },
    parts: [layers[0], layers[1], layers[3], layers[4], label(axles[1], -1.33, 0, 0.1), label(axles[2], 1.5, 0, 0.7)],
    pose({ enter, open, t }) {
      layers.forEach((l, i) => { const k = turn(enter, i, 8); l.scale.setScalar(max(k, 0.001)); l.position.y = rise[i] * open + (1 - k) * (2 - i) * 0.35 })
      spine.scale.y = max(0.001, 2 * (0.3 + open * 0.95) * ease(enter * 2))
      rings.forEach((r, i) => {
        const k = turn(enter, i + 4, 8)
        axles[i].rotation.set(tilt[i][0] * (1 - open), 0, tilt[i][1] * (1 - open) + (1 - k) * 0.9)
        axles[i].position.y = drop[i] * open
        r.rotation.y = t * [0.1, -0.07, 0.05][i]
        axles[i].visible = k > 0.001
        axles[i].scale.setScalar(1)
        r.scale.setScalar(mix(0.7, 1, k) * (k > 0.001 ? 1 : 0.001))
      })
      for (let i = 0; i < 12; i++) { const s = wrap(t * 0.16 + i / 12 * 2.5), c = paths[i % 6]; beads.put(i, c.getPointAt(i < 6 ? s : 1 - s, p), sin(s * PI) * ease(enter * 4 - 3)) }
    },
  }
}

/* 2. How I work: a small machine that is built, tested, broken at one part and improved. */
function gear(r: number, teeth: number, hole: number) {
  const s = new Shape(), n = teeth * 4
  for (let i = 0; i <= n; i++) { const a = (i / n) * 2 * PI, q = i % 4 === 0 || i % 4 === 3 ? r - 0.045 : r + 0.045; s[i ? 'lineTo' : 'moveTo'](cos(a) * q, sin(a) * q) }
  const h = new Shape(); h.absarc(0, 0, hole, 0, 2 * PI, true); s.holes.push(h)
  return s
}
const assembly: Build = () => {
  const half = () => { const s = new Shape(); s.absarc(0, 0, 0.62, -PI / 2, PI / 2, false); s.lineTo(0, -0.62); return s }
  const base = group(box(2.5, 0.22, 1.7, coal(), 0.06)), feet = [[-1.05, -0.65], [1.05, -0.65], [-1.05, 0.65], [1.05, 0.65]].map(([x, z]) => at(disc(0.09, 0.07, bronze(), 0.015, 32), x, 0.13, z))
  base.add(...feet)
  const big = extrude(gear(0.62, 24, 0.2), 0.16, steel()), small = extrude(gear(0.31, 12, 0.08), 0.16, copper())
  const column = group(disc(0.19, 0.74, ivory(), 0.02), at(disc(0.26, 0.08, bronze()), 0, -0.2, 0)), pin = disc(0.075, 0.42, steel(), 0.015, 32)
  const left = extrude(half(), 0.18, clay()), right = extrude(half(), 0.18, clay())
  left.geometry.rotateY(PI)
  for (const [lid, a] of [[left, PI / 2], [right, -PI / 2]] as const) for (let i = 1; i < 6; i++) { const slot = at(box(0.17, 0.03, 0.035, coal(), 0.012), cos(a + i * PI / 6) * 0.24, 0.09, sin(a + i * PI / 6) * 0.24); slot.rotation.y = -(a + i * PI / 6); lid.add(slot) }
  const band = group(ring(0.63, 0.74, 0.26, copper(), 0.03), ...[0.4, 1.97, 3.54, 5.11].map((a) => at(ball(0.045, coal()), cos(a) * 0.74, 0, sin(a) * 0.74))), bolts = [0.5, 2.64, 3.64, 5.78].map((a) => ({ a, o: disc(0.055, 0.12, steel(), 0.012, 24) }))
  const press = group(at(disc(0.13, 0.7, coal()), 0, 0.42, 0), at(disc(0.2, 0.08, orange()), 0, 0.03, 0))
  const lamps = [0, 1, 2].map((i) => at(ball(0.045, new MeshStandardMaterial({ color: '#4b4f4b', emissive: '#c9572a', emissiveIntensity: 0, roughness: 0.5 })), 0.2 + i * 0.17, 0.12, 0.68))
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
  const grey = new Color('#cfc4b3'), hot = new Color('#c9572a'), green = new Color('#3c6353'), dark = new Color('#3a403c'), c = new Color()
  const pixels = new Copies(box(0.07, 0.175, 0.175, ivory(), 0.02).geometry, new MeshStandardMaterial({ roughness: 0.65 }), 35)
  const nodes = [1, 2, 3].map((l) => balls(l === 3 ? 0.13 : 0.092, new MeshStandardMaterial({ roughness: 0.5 }), spots[l].length))
  const frames = [1, 2, 3].map((l) => { const [cc, r, g] = sizes[l], h = (r - 1) * g + 0.42, d = (cc - 1) * g + 0.42; const m = coal(); return group(at(box(0.05, 0.045, d, m, 0.015), 0, h / 2, 0), at(box(0.05, 0.045, d, m, 0.015), 0, -h / 2, 0), at(box(0.05, h, 0.045, m, 0.015), 0, 0, d / 2), at(box(0.05, h, 0.045, m, 0.015), 0, 0, -d / 2)) })
  const layers = [group(pixels), ...nodes.map((n, i) => group(n, frames[i]))]
  // Each node reads its nearest neighbours in the layer before it.
  const links = [1, 2, 3].flatMap((l) => spots[l].flatMap((b, j) => spots[l - 1].map((a, i) => ({ l, i, j, d: hypot(a.y * 0.8 - b.y, a.z * 0.8 - b.z) })).filter((e) => l > 1 || lit[e.i]).sort((a, b) => a.d - b.d).slice(0, 3)))
  const wires = rods(0.0085, new MeshStandardMaterial({ color: '#a08a74', roughness: 0.5, metalness: 0.6 }), links.length), beads = balls(0.034, orange(), 30)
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
  const card = (x: number, z: number, w: number, d: number, m: Parameters<typeof box>[3], h = 0.05) => at(box(w, h, d, m, 0.015), x, 0.05 + h / 2, z)
  const front = group(slab(ivory()), card(0, -0.68, 2.1, 0.16, coal()), card(-0.72, 0.14, 0.62, 1.25, forest()), card(0.34, -0.14, 1.32, 0.66, pale()), card(0.0, 0.52, 0.62, 0.46, bronze()), card(0.7, 0.52, 0.6, 0.46, orange(), 0.08))
  for (let i = 0; i < 3; i++) front.add(at(ball(0.03, [orange(), bronze(), ivory()][i]), -0.95 + i * 0.1, 0.1, -0.68))
  const gate = group(ring(0.34, 0.44, 0.12, copper()), box(1.9, 0.06, 0.22, coal(), 0.02), box(0.22, 0.06, 1.3, coal(), 0.02), at(disc(0.24, 0.13, forest()), 0, 0, 0))
  const service = (x: number, z: number, m: Parameters<typeof box>[3], h: number) => group(at(box(0.52, h, 0.52, m, 0.04), x, 0.05 + h / 2, z), at(box(0.3, 0.02, 0.3, copper(), 0.008), x, 0.06 + h, z))
  const back = group(slab(coal()), service(-0.75, -0.4, ivory(), 0.3), service(-0.75, 0.4, clay(), 0.22), service(0, -0.4, forest(), 0.22), service(0, 0.4, ivory(), 0.22), service(0.75, -0.4, clay(), 0.3), service(0.75, 0.4, forest(), 0.3))
  const drum = (x: number) => group(...[0, 1, 2].map((i) => at(disc(0.33, 0.13, i === 1 ? copper() : ivory(), 0.025), x, 0.12 + i * 0.15, 0)))
  const store = group(slab(forest()), drum(-0.7), drum(0), drum(0.7))
  const levels = [front, gate, back, store], shut = [0.98, 0.52, 0.0, -0.82], wide = [1.46, 0.72, -0.16, -1.3]
  const posts = [[-1.02, -0.72], [1.02, -0.72], [-1.02, 0.72], [1.02, 0.72]], legs = posts.map(() => rod(v(0, 0, 0), v(0, 1, 0), 0.022, steel()))
  const beads = balls(0.05, orange(), 3), cables = [-0.7, 0, 0.7].map(() => rod(v(0, 0, 0), v(0, 1, 0), 0.016, copper()))
  const root = group(...levels, ...legs, ...cables, beads), a = v(0, 0, 0), b = v(0, 0, 0)
  return {
    root, size: [1.75, 1.75], floor: -1.42, closed: { yaw: -0.62, pitch: 0.42 }, open: { yaw: -0.62, pitch: 0.3, zoom: 0.9 }, parts: levels,
    pose({ enter, open, t }) {
      const y = levels.map((_, i) => mix(shut[i], wide[i], open))
      // Front, services, pathways, database: the order in which they join up.
      ;[0, 2, 1, 3].forEach((order, i) => { const k = turn(enter, order, 6); levels[i].position.y = y[i] + (1 - k) * (i < 2 ? 0.5 : -0.4); hide(levels[i], k) })
      const join = ease(enter * 4 - 3)
      legs.forEach((l, i) => { l.visible = join > 0; lay(l, a.set(posts[i][0], y[3], posts[i][1]), b.set(posts[i][0], mix(y[3], y[0], max(join, 0.001)), posts[i][1])) })
      cables.forEach((c, i) => { c.visible = join > 0; const x = (i - 1) * 0.7; lay(c, a.set(x, y[3] + 0.4, 0), b.set(x, mix(y[3] + 0.4, y[2], max(join, 0.001)), 0)) })
      for (let i = 0; i < 3; i++) {
        const s = wrap(t * 0.14 + i / 3), down = s < 0.5 ? s * 2 : 2 - s * 2, x = (i - 1) * 0.7
        beads.put(i, a.set(x * clamp(down * 3 - 1), mix(y[0], y[3] + 0.5, down), clamp(1 - down * 2) * 0.86 + 0.0), join * min(1, sin(s * PI) * 6))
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

/* 6. Security: traffic is checked at a gate, and an inspection finds and repairs one weak point. */
const security: Build = (narrow) => {
  const outside = [0, 1, 2].map(() => group(at(disc(0.26, 0.07, coal()), 0, 0.035, 0), rod(v(0, 0.05, 0), v(0, 0.35, 0), 0.03, steel()), at(ball(0.17, bronze()), 0, 0.46, 0)))
  outside.forEach((o, i) => at(o, -2.35, 0, (i - 1) * 0.95))
  const wall = group()
  for (let i = 0; i < 9; i++) if (i !== 4) wall.add(at(box(0.16, 0.72, 0.24, abs(i - 4) === 1 ? orange() : ivory(), 0.03), 0, 0.36, (i - 4) * 0.29))
  wall.add(at(box(0.22, 0.09, 2.66, copper(), 0.03), 0, 0.77, 0))
  at(wall, -1.15, 0, 0)
  const hub = group(at(box(0.8, 0.2, 0.9, forest(), 0.05), 0, 0.16, 0), ...[0, 1, 2, 3, 4].map((i) => at(box(0.03, 0.07, 0.09, copper(), 0.01), -0.4, 0.16, -0.3 + i * 0.15)))
  at(hub, 0.05, 0, 0)
  const lamp = () => new MeshStandardMaterial({ color: '#4a7061', roughness: 0.4 }), lamps: MeshStandardMaterial[] = []
  const racks = [-0.82, 0, 0.82].map((z) => {
    const g = group(at(box(0.62, 0.96, 0.56, ivory(), 0.04), 0, 0.48, 0))
    for (let i = 0; i < 4; i++) { const m = lamp(); lamps.push(m); g.add(at(box(0.03, 0.14, 0.44, coal(), 0.012), -0.31, 0.2 + i * 0.2, 0), at(ball(0.026, m), -0.335, 0.2 + i * 0.2, 0.15)) }
    return at(g, 1.75, 0, z)
  })
  // The boundary round the protected side.
  const fence = group(...[[1.05, -1.36, 2.9, 0.05], [1.05, 1.36, 2.9, 0.05], [2.5, 0, 0.05, 2.77]].map(([x, z, w, d]) => at(box(w, 0.12, d, forest(), 0.02), x, 0.06, z)))
  const servers = label(group(...racks), 1.6, 1.12, 0), sources = label(group(...outside), -2.35, 0.75, 0)
  label(wall, 0, 0.95, 0); label(hub, 0, 0.35, 0)
  const plate = at(box(2.94, 0.05, 2.7, new MeshStandardMaterial({ color: '#36413b', roughness: 0.85 }), 0.02), 1.04, -0.03, 0)
  const scan = ring(0.5, 0.545, 0.035, orange()), scanner = group(scan)
  const inbound = [-1, 0, 1].map((i) => curve(v(-2.1, 0.12, i * 0.95), v(-1.6, 0.12, i * 0.4), v(-1.15, 0.12, 0), v(-0.4, 0.12, 0))), out = [-1, 0, 1].map((i) => curve(v(0.45, 0.12, 0), v(0.8, 0.12, i * 0.3), v(1.05, 0.12, i * 0.75), v(1.42, 0.12, i * 0.82)))
  const pipes = group(...inbound.map((c) => tube(c, 0.018, bronze())), ...out.map((c) => tube(c, 0.022, copper())))
  const beads = balls(0.055, pale(), 6), blocked = ball(0.07, orange())
  const root = group(plate, fence, sources, wall, hub, servers, scanner, pipes, beads, blocked), p = v(0, 0, 0), sick = new Color('#c9572a'), well = new Color('#5d8a77')
  root.position.y = -0.3
  if (narrow) root.scale.setScalar(0.68)
  return {
    root, size: narrow ? [1.75, 1.45] : [2.95, 1.35], floor: narrow ? -0.35 : -0.38, closed: { yaw: narrow ? 0.95 : 0.5, pitch: narrow ? 0.6 : 0.44 }, open: { yaw: narrow ? 0.85 : 0.36, pitch: 0.66, zoom: 0.94 },
    parts: [sources, wall, hub, servers, scanner],
    pose({ enter, open, t }) {
      const come = (o: Object3D, i: number, y = -0.3) => { const k = turn(enter, i, 7); o.position.y = (1 - k) * y; hide(o, k); return k }
      come(plate, 0); plate.position.y -= 0.03
      sources.position.x = -0.28 * open; come(sources, 0)
      come(hub, 1); come(servers, 2)
      servers.position.x = 0.12 * open
      come(fence, 4, 0.4)
      come(wall, 3, 0.6)
      hub.position.y += open * 0.45
      const flow = ease(enter * 5 - 4)
      pipes.visible = enter > 0.55
      pipes.scale.setScalar(1)
      pipes.children.forEach((c) => { const g = (c as Mesh).geometry; g.setDrawRange(0, floor(ease((enter - 0.55) / 0.4) * 60) * 60) })
      for (let i = 0; i < 6; i++) { const s = wrap(t * 0.2 + i * 0.37); beads.put(i, (i < 3 ? inbound : out)[i % 3].getPointAt(s, p), flow * min(1, sin(s * PI) * 5)) }
      // One unwanted visitor reaches the wall beside the gate and goes no further.
      const b = wrap(t * 0.11)
      blocked.position.set(mix(-2.1, -1.32, ease(b * 1.6)), 0.14, mix(0.95, 0.6, ease(b * 1.6)))
      hide(blocked, flow * min(1, b * 12) * ease((1 - b) * 4))
      // The inspection visits each server. The weak one shows orange until it has been checked.
      const s = clamp(t / 7), z = mix(-0.82, 0.82, ease(s * 1.15))
      hide(scanner, flow)
      scanner.position.set(1.75 + 0.12 * open, 0.1 + 0.98 * (0.5 + 0.5 * sin(t * 1.5)), z)
      lamps.forEach((m, i) => m.color.copy(well).lerp(sick, i === 6 ? 1 - ease((s - 0.55) * 8) : 0))
    },
  }
}

/* 7. Data: 178 real wines. Two measurements mix the varieties, all thirteen separate them. */
const data: Build = (narrow) => {
  const tone = [new Color('#bd5226'), new Color('#f0e4d0'), new Color('#355a4c')], H = narrow ? 1.25 : 1.35, W = narrow ? 1.35 : 1.7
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
  const top = max(...dense), tint = new Float32Array(lp.count * 3), low = new Color('#3a413d'), high = new Color('#b9582e'), c = new Color()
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

const models = { core, assembly, network, architecture, security, data, together }
export type ModelName = keyof typeof models | 'brain'

export async function load(name: ModelName, narrow: boolean): Promise<Build> {
  if (name !== 'brain') return models[name]
  const shape = await anatomy(narrow)
  return () => brain(narrow, shape)
}
