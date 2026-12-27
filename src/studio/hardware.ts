// Machines built from their real parts: a pin tumbler lock, the energy meter from my photo, and a small network.
import { BoxGeometry, CylinderGeometry, ExtrudeGeometry, Mesh, MeshStandardMaterial, Path, PlaneGeometry, Shape, type Material, type Object3D } from 'three'
import { at, ball, balls, bolt, box, bronze, clay, coal, coil, copper, disc, finish, forest, gold, group, ivory, label, lathe, many, orange, print, ring, rod, rubber, say, sheet, steel, v } from './kit'
import { Ball, Cable, simulate, Spring } from './physics'
import { clamp, ease, type Build } from './stage'

const { sin, PI, max, min, abs, floor } = Math
const wrap = (x: number) => x - floor(x)
const come = (o: Object3D, k: number) => { o.visible = k > 0.001; o.scale.setScalar(max(k, 0.001)) }
const turn = (p: number, i: number, n: number) => ease(p * (1 + n * 0.25) - i * 0.25)
const solid = (s: Shape, depth: number, m: Material, bevel = 0.01) => { const g = new ExtrudeGeometry(s, { depth: depth - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 28 }); g.translate(0, 0, bevel - depth / 2); return new Mesh(g, m) }
const chrome = () => new MeshStandardMaterial({ color: '#dfe2d9', metalness: 1, roughness: 0.07 })

/* Breachwright: a lock cut open. Each key lifts five sprung pins. Only when every joint between two pins meets
   the edge of the cylinder can the cylinder turn. The key follows a script; pins, springs and cylinder are simulated. */
const PINS = [-0.64, -0.32, 0, 0.32, 0.64], R = 0.4, REST = -0.12
const CUTS = [[0.08, -0.06, 0.09, -0.08, 0.04], [-0.07, 0.09, -0.05, 0.08, -0.08], [0.02, -0.08, 0.07, -0.04, 0.09]] // Two wrong keys, then the right one.
const edge = (cuts: number[]) => [[-1.0, 0.13], [-0.82, 0.13], ...cuts.flatMap((h, i) => [[PINS[i] - 0.045, h], [PINS[i] + 0.045, h]]), [0.74, -0.05], [0.88, -0.2]]
const height = (points: number[][], x: number) => { if (x > 0.88) return -9; if (x < -1) return 0.13; let i = 0; while (points[i + 1][0] < x) i++; const [a, h] = points[i], [b, k] = points[i + 1]; return h + ((k - h) * (x - a)) / (b - a) }
export const lock: Build = () => {
  const profile = new Shape(); profile.moveTo(0, -0.72); profile.lineTo(0.6, -0.72); profile.lineTo(0.6, 0.98); profile.lineTo(0, 0.98); profile.lineTo(0, R - 0.2); profile.absarc(0, -0.2, R, PI / 2, -PI / 2, true); profile.lineTo(0, -0.72)
  const body = solid(profile, 1.9, forest(), 0.012); body.geometry.rotateY(PI / 2)
  const brass = gold(), dark = coal(), housing = group(body, at(box(1.88, 0.74, 0.012, steel(), 0), 0, 0.596, 0.009), at(box(1.88, 0.09, 0.012, steel(), 0), 0, -0.665, 0.009))
  for (const x of PINS) housing.add(at(box(0.17, 0.72, 0.004, dark, 0), x, 0.57, 0.015))
  housing.add(at(box(1.9, 0.07, 0.62, copper(), 0.02), 0, 1.0, -0.3), ...[-0.8, 0.8].map((x) => at(bolt(0.055, 0.05), x, 1.055, -0.3)))
  const drum = new Mesh(new CylinderGeometry(R - 0.008, R - 0.008, 2.0, 64, 1, false, PI / 2, PI), brass); drum.geometry.rotateZ(PI / 2)
  const rim = new Mesh(new CylinderGeometry(0.5, 0.5, 0.09, 64, 1, false, PI / 2, PI), brass); rim.geometry.rotateZ(PI / 2)
  const cylinder = group(drum, at(rim, -1.02, 0, 0), at(box(2.0, R * 2 - 0.02, 0.01, brass, 0), 0, 0, 0.012), at(box(0.09, 0.99, 0.01, brass, 0), -1.02, 0, 0.012), at(box(2.08, 0.4, 0.004, dark, 0), -0.03, -0.09, 0.017))
  for (const x of PINS) cylinder.add(at(box(0.17, 0.4, 0.004, dark, 0), x, 0.19, 0.017))
  cylinder.position.y = -0.2
  const pointed = (h: number, m: Material) => { const o = lathe([[0, 0], [0.03, 0.004], [0.066, 0.05], [0.066, h - 0.012], [0.055, h - 0.002], [0, h - 0.002]], m, 32); return o }
  const right = CUTS[2], low = PINS.map((_, i) => pointed(R - right[i], copper())), high = PINS.map(() => disc(0.066, 0.2, orange(), 0.012, 32)), springs = PINS.map(() => coil(0.055, 0.013, 7, ivory()))
  cylinder.add(...low); housing.add(...high, ...springs)
  const keys = CUTS.map((cuts, n) => {
    const points = edge(cuts), s = new Shape(); s.moveTo(-1.0, -0.27); points.forEach(([x, h]) => s.lineTo(x, h)); s.lineTo(0.8, -0.27); s.lineTo(-1.0, -0.27)
    const m = n < 2 ? orange() : finish(steel(), 'brushed'), blade = solid(s, 0.075, m, 0.008), b = new Shape(); b.absarc(0, 0, 0.36, 0, 2 * PI); const h = new Path(); h.absarc(-0.13, 0, 0.1, 0, 2 * PI, true); b.holes.push(h)
    return group(blade, at(solid(b, 0.1, m, 0.02), -1.3, -0.07, 0), at(box(0.16, 0.42, 0.1, m, 0.02), -1.02, -0.07, 0), at(box(1.6, 0.03, 0.082, dark, 0), -0.1, -0.2, 0))
  })
  cylinder.add(...keys)
  const root = group(at(group(housing, cylinder), 1.05, 0, 0)), edges = CUTS.map(edge)
  const y = PINS.map(() => REST), speed = PINS.map(() => 0); let angle = 0, spin = 0, held = false
  const plan = (t: number) => { const q = t / 4.6, n = floor(q) % 3, s = wrap(q) * 4.6; return { n, slide: ease(s / 1.25) * (1 - ease((s - 3.15) / 0.85)), hand: clamp((s - 1.55) / 0.45) * clamp((2.95 - s) / 0.4), flip: s > 4.3 ? (s - 4.3) / 0.3 : s < 0.15 ? s / 0.15 - 1 : 0 } }
  const run = simulate((dt, t) => {
    const { n, slide, hand } = plan(t), x0 = (slide - 1) * 1.95
    held = abs(angle) > 0.03 // The turned cylinder now carries the upper pins, so nothing can move up or down.
    let open = slide > 0.99
    PINS.forEach((x, i) => {
      if (held) return
      const under = max(REST, height(edges[n], x - x0)), into = under - y[i]
      let force = -9.8 - 70 * (y[i] + 0.34) - 1.5 * speed[i]
      if (into > 0) force += 11000 * into - 75 * speed[i] // Contact with the key pushes, and never pulls.
      speed[i] += force * dt; y[i] += speed[i] * dt
      if (abs(y[i] - right[i]) > 0.02) open = false
    })
    let torque = 70 * (hand * 0.95 - angle) - 9 * spin
    if (!open && !held && abs(angle) > 0.012) torque -= 9000 * (angle - Math.sign(angle) * 0.012) + 40 * spin // The pins jam it.
    spin += torque * dt; angle += spin * dt
  })
  return {
    root, size: [2.32, 1.2], floor: -0.74, closed: { yaw: -0.3, pitch: 0.2 }, lasting: true,
    pose({ enter, t }) {
      run(t)
      const k = turn(enter, 0, 3), { n, slide, flip } = plan(t); come(root, k); root.position.y = (1 - k) * 0.4
      cylinder.rotation.x = angle
      const jam = held ? 0 : angle
      PINS.forEach((x, i) => {
        low[i].position.set(x, y[i], 0)
        const base = held ? -0.2 + R : -0.2 + y[i] + R - right[i]
        high[i].position.set(x + jam * 0.1, base + 0.1, 0); springs[i].position.set(x, base + 0.2, 0); springs[i].scale.y = max(0.05, 0.965 - base - 0.2)
      })
      keys.forEach((o, i) => { o.visible = i === n && enter > 0.6; o.position.x = (slide - 1) * 1.95; o.rotation.y = 0; const w = abs(flip); o.scale.setScalar(1); if (w) o.rotation.x = flip * PI * 0.5; else o.rotation.x = 0 })
    },
  }
}

/* Terravolt: the board in my photo, part by part. The wire is a simulated cable, held only by the current clamp. */
export const meter: Build = (narrow) => {
  const W = 2.7, D = 2.3, face = print(1350, 1150, '#0e4637', (c) => {
    for (let x = 0; x < 54; x++) for (let y = 0; y < 46; y++) { c.fillStyle = '#7d9a87'; c.beginPath(); c.arc(12.5 + x * 25, 12.5 + y * 25, 6.5, 0, 7); c.fill(); c.fillStyle = '#06251d'; c.beginPath(); c.arc(12.5 + x * 25, 12.5 + y * 25, 3.6, 0, 7); c.fill() }
    c.strokeStyle = '#d9d6bd'; c.lineWidth = 2.5; for (let i = 0; i <= 9; i++) { c.beginPath(); c.moveTo(i * 150, 0); c.lineTo(i * 150, 1150); c.moveTo(0, i * 150); c.lineTo(1350, i * 150); c.stroke() }
  })
  const board = group(box(W, 0.06, D, forest(), 0.015), at(sheet(W - 0.02, D - 0.02, face), 0, 0.0315, 0)), feet = [[-1.25, -1.05], [1.25, -1.05], [-1.25, 1.05], [1.25, 1.05]].map(([x, z]) => group(at(disc(0.05, 0.2, gold(), 0.01, 6), x, -0.13, z), at(bolt(0.055, 0.04), x, 0.05, z))); board.add(...feet)
  const glow = () => new MeshStandardMaterial({ color: '#F2351F', emissive: '#F2351F', emissiveIntensity: 1.6 }), lamp = (x: number, y: number, z: number) => at(box(0.05, 0.025, 0.03, glow(), 0.006), x, y, z)
  const chip = (w: number, d: number, legs: number, x: number, y: number, z: number) => at(group(box(w, 0.05, d, coal(), 0.01), many(new BoxGeometry(0.035, 0.02, d / legs / 2), steel(), Array.from({ length: legs * 2 }, (_, i) => v((i < legs ? -1 : 1) * (w / 2 + 0.015), -0.015, ((i % legs) - (legs - 1) / 2) * (d / legs))))), x, y, z)
  const pins = (n: number, x: number, z: number, along: 'x' | 'z', y = 0) => { const spots = Array.from({ length: n }, (_, i) => { const s = (i - (n - 1) / 2) * 0.058; return along === 'x' ? v(x + s, y, z) : v(x, y, z + s) }); const l = n * 0.058; return group(at(box(along === 'x' ? l : 0.05, 0.07, along === 'x' ? 0.05 : l, coal(), 0.006), x, y - 0.035, z), many(new BoxGeometry(0.02, 0.17, 0.02), gold(), spots)) }
  const bits = (list: number[][], y: number) => many(new BoxGeometry(0.045, 0.025, 0.028), bronze(), list.map(([x, z]) => v(x, y, z)))
  const can = print(300, 300, '#aeb3a8', (c) => { say(c, 'ESP32', 150, 170, 62, '#4a554e') })
  // ESP32 board: shielded radio, printed antenna, two rows of pins and its USB socket.
  const esp = group(box(0.5, 0.035, 1.0, coal(), 0.01), at(box(0.34, 0.06, 0.36, steel(), 0.012), 0, 0.05, 0.2), at(sheet(0.3, 0.3, can), 0, 0.0815, 0.2), at(box(0.17, 0.07, 0.13, chrome(), 0.02), 0, 0.05, -0.47), pins(15, -0.22, 0.02, 'z', 0.0), pins(15, 0.22, 0.02, 'z', 0.0), chip(0.1, 0.12, 4, -0.08, 0.045, -0.2), lamp(0.1, 0.035, -0.14), bits([[0.1, -0.24], [0.1, -0.3], [-0.12, -0.33], [0, -0.1], [-0.08, -0.08], [0.14, -0.05]], 0.03), ...[-0.14, 0.14].map((x) => at(box(0.07, 0.04, 0.07, ivory(), 0.01), x, 0.035, -0.42)))
  for (let i = 0; i < 6; i++) esp.add(at(box(0.018, 0.004, 0.08, gold(), 0), -0.13 + i * 0.05, 0.02, 0.44), at(box(0.05, 0.004, 0.014, gold(), 0), -0.105 + i * 0.05, 0.02, 0.44 + (i % 2 ? 0.035 : -0.035)))
  // ZMPT101B: a small transformer that measures the mains without touching it.
  const volts = group(box(0.38, 0.035, 0.95, clay(), 0.01), at(box(0.34, 0.32, 0.36, clay(), 0.025), 0, 0.18, -0.25), at(sheet(0.28, 0.28, print(256, 256, '#e6e1c6', (c) => { say(c, 'ZMPT', 128, 112, 60, '#14302a'); say(c, '101B', 128, 180, 60, '#14302a') })), 0, 0.3415, -0.25), chip(0.12, 0.17, 4, 0, 0.045, 0.18), at(box(0.11, 0.12, 0.08, orange(), 0.012), -0.12, 0.08, 0.02), at(disc(0.022, 0.03, gold(), 0.004, 16), -0.12, 0.145, 0.02), lamp(0.12, 0.035, 0.22), bits([[-0.13, 0.2], [-0.13, 0.27], [0.12, 0.13], [0.06, 0.33], [-0.05, 0.34], [0.13, 0.32]], 0.03))
  const can2 = (r: number, h: number) => group(at(disc(r, h, rubber(), 0.012, 40), 0, h / 2, 0), at(disc(r * 0.8, 0.012, steel(), 0.004, 40), 0, h, 0), at(box(0.012, h * 0.86, r * 0.7, ivory(), 0), r - 0.003, h / 2, 0))
  const supply = group(box(0.4, 0.035, 0.72, forest(), 0.01), at(can2(0.07, 0.24), 0.11, 0.02, -0.02), at(box(0.28, 0.2, 0.2, coal(), 0.02), -0.03, 0.12, 0.17), at(box(0.13, 0.22, 0.21, gold(), 0.02), -0.03, 0.12, 0.17), lamp(0.13, 0.035, 0.31), at(can2(0.09, 0.2), -0.07, 0.02, -0.22))
  const terminal = () => group(at(box(0.27, 0.22, 0.2, clay(), 0.012), 0, 0.12, 0), ...[-0.065, 0.065].flatMap((x) => [at(disc(0.045, 0.01, steel(), 0.003, 24), x, 0.233, 0), at(box(0.066, 0.006, 0.012, coal(), 0), x, 0.24, 0), at(box(0.08, 0.08, 0.01, coal(), 0), x, 0.09, 0.1)]))
  const resistor = (x: number, z: number, a: number) => { const g = lathe([[0, -0.09], [0.03, -0.088], [0.038, -0.07], [0.028, -0.045], [0.028, 0.045], [0.038, 0.07], [0.03, 0.088], [0, 0.09]], ivory(), 24), o = group(g, ...[[-0.066, 'r'], [-0.025, 'g'], [0.01, 'r'], [0.066, 'y']].map(([y, k]) => at(ring(0.02, +(abs(y as number) > 0.05 ? 0.0395 : 0.03), 0.014, k === 'r' ? orange() : k === 'g' ? coal() : gold(), 0.001), 0, y as number, 0)), rod(v(0, -0.2, 0), v(0, 0.2, 0), 0.007, steel()), rod(v(0, -0.2, 0), v(0.04, -0.2, 0), 0.007, steel()), rod(v(0, 0.2, 0), v(0.04, 0.2, 0), 0.007, steel())); o.rotation.set(0, a, PI / 2); return at(o, x, 0.07, z) }
  // The display and the small board that drives it.
  const text = print(1024, 288, '#0f6a53', (c) => { c.font = '700 104px "Martian Mono Variable", monospace'; c.fillStyle = '#effbe9'; c.textAlign = 'left'; c.fillText('V: 189.03 V', 70, 122); c.fillText('A: 1.140 A', 70, 246) }, 0.75)
  const lcd = group(box(1.56, 0.045, 0.72, clay(), 0.012), at(box(1.4, 0.13, 0.5, coal(), 0.02), 0, 0.08, 0.02), at(sheet(1.2, 0.337, text), 0, 0.1465, 0.02), pins(16, -0.25, -0.32, 'x', 0.05), ...[[-0.73, -0.31], [0.73, -0.31], [-0.73, 0.31], [0.73, 0.31]].map(([x, z]) => at(bolt(0.03, 0.03), x, 0.035, z)))
  const driver = group(box(0.95, 0.035, 0.34, coal(), 0.01), chip(0.13, 0.22, 8, 0.05, 0.05, 0.0), at(box(0.17, 0.12, 0.17, clay(), 0.015), -0.24, 0.08, 0.02), at(disc(0.045, 0.02, gold(), 0.004, 24), -0.24, 0.145, 0.02), lamp(0.33, 0.035, -0.05), bits([[0.25, 0.08], [0.25, 0.0], [0.33, 0.09], [-0.1, 0.1], [-0.1, 0.02]], 0.03), pins(4, -0.42, 0, 'z', 0.05))
  // SCT-013: a split ring that closes round one wire.
  const half = (top: boolean) => { const s = new Shape(), w = 0.3; if (top) { s.moveTo(-w, 0); s.lineTo(-w, 0.24); s.quadraticCurveTo(-w, 0.34, -w + 0.1, 0.34); s.lineTo(w - 0.1, 0.34); s.quadraticCurveTo(w, 0.34, w, 0.24); s.lineTo(w, 0); s.lineTo(0.13, 0); s.lineTo(0.13, 0.12); s.lineTo(-0.13, 0.12); s.lineTo(-0.13, 0) } else { s.moveTo(-w, 0); s.lineTo(-0.13, 0); s.lineTo(-0.13, -0.12); s.lineTo(0.13, -0.12); s.lineTo(0.13, 0); s.lineTo(w, 0); s.lineTo(w, -0.58); s.lineTo(w - 0.06, -0.64); s.lineTo(-w + 0.06, -0.64); s.lineTo(-w, -0.58) } return solid(s, 0.34, clay(), 0.018) }
  const plate = new Mesh(new PlaneGeometry(0.44, 0.34), print(440, 340, '#e6e1c6', (c) => { say(c, 'SCT-013', 220, 150, 84, '#14302a'); say(c, '5 A', 220, 260, 84, '#c62512') }))
  const clamp3 = group(half(true), half(false), at(plate, 0, -0.38, 0.172), at(box(0.06, 0.3, 0.16, coal(), 0.012), 0.325, 0.02, 0), at(rod(v(0, 0, -0.1), v(0, 0, 0.1), 0.025, steel()), -0.31, 0.0, 0)), CX = 0.96, CZ = -0.55, CY = 0.68
  const on = (x: number, z: number) => (abs(x) < W / 2 && abs(z) < D / 2 ? 0.04 : -0.24)
  const wire = new Cable([v(1.25, -0.2, -1.75), v(CX, CY + 0.0, CZ - 0.2), v(CX, CY + 0.0, CZ + 0.2), v(1.0, 0.1, 1.1), v(0.7, -0.2, 1.75)], 1.13, 0.045, orange(), on, narrow ? 24 : 34, 0.35)
  const lead = new Cable([v(CX, 0.08, CZ + 0.16), v(0.7, 0.1, 0.1), v(0.25, 0.08, 0.05)], 1.15, 0.024, rubber(), on, 18, 0.3), usb = new Cable([v(-0.9, 0.12, -1.12), v(-0.95, 0.0, -1.5), v(-1.5, -0.2, -1.75)], 1.1, 0.035, rubber(), on, 14, 0.4)
  const hole = v(CX, CY - 0.02, CZ), nearest = wire.p.reduce((b, q, j) => (q.distanceTo(hole) < wire.p[b].distanceTo(hole) ? j : b), 0); wire.pins.set(nearest, hole)
  const parts: [Object3D, number, number, number][] = [[esp, -0.95, 0.13, -0.6], [volts, -0.2, 0.09, -0.58], [supply, 0.33, 0.09, -0.52], [lcd, -0.12, 0.13, 0.74], [driver, -0.3, 0.13, 0.17], [clamp3, CX, CY, CZ]]
  const small = [at(terminal(), -0.42, 0.03, -1.02), at(terminal(), 0.3, 0.03, -1.02), resistor(-0.55, 0.0 - 0.12, 0), resistor(-0.3, -0.05, 0.25), at(can2(0.05, 0.16), 0.52, 0.03, 0.12)], plug = at(box(0.2, 0.1, 0.24, rubber(), 0.03), -0.95, 0.18, -1.2)
  usb.pins.set(0, v(-0.95, 0.18, -1.3))
  const beads = balls(0.066, ivory(), 5), root = group(board, ...parts.map(([o]) => o), ...small, plug, wire, lead, usb, beads), p = v(0, 0, 0); let push = 0
  root.position.y = 0.1; root.scale.setScalar(0.9)
  const run = simulate((dt) => { wire.step(dt, push); lead.step(dt, push); usb.step(dt, push) }, 1 / 200)
  return {
    root, size: narrow ? [1.75, 1.4] : [1.9, 1.38], floor: -0.12, closed: { yaw: -0.36, pitch: 0.66 }, lasting: true,
    pose({ enter, t, push: q }) {
      push = q * 0.8; run(t); wire.shape(); lead.shape(); usb.shape()
      const rise = turn(enter, 0, 6); come(board, rise)
      parts.forEach(([o, x, y, z], i) => { const k = turn(enter, 1 + i * 0.7, 6); o.position.set(x, y + (1 - k) * 0.7, z); come(o, k) })
      small.forEach((o, i) => come(o, turn(enter, 2 + i * 0.4, 6))); for (const o of [wire, lead, usb, plug]) o.visible = enter > 0.85
      for (let i = 0; i < 5; i++) { const s = wrap(t * 0.14 + i / 5); beads.put(i, wire.at(s, p), enter > 0.9 ? min(1, sin(s * PI) * 4) : 0) }
    },
  }
}

/* Security: three laptops, a firewall, a switch and three racks, joined by hanging cables. Refused traffic really bounces off. */
export const security: Build = (narrow) => {
  const screen = print(400, 250, '#0d3f33', (c) => { c.fillStyle = '#E6E1C6'; c.fillRect(30, 30, 340, 26); for (let i = 0; i < 5; i++) { c.fillStyle = i === 2 ? '#F2351F' : '#5fa088'; c.fillRect(30, 80 + i * 30, 130 + ((i * 67) % 170), 12) } }, 0.6)
  const typing = print(400, 260, '#a9ada1', (c) => { c.fillStyle = '#1a2b25'; for (let y = 0; y < 5; y++) for (let x = 0; x < 13; x++) c.fillRect(24 + x * 27.5, 18 + y * 27, 23, 22); c.fillStyle = '#8f9488'; c.fillRect(135, 168, 130, 76) })
  const outside = [0, 1, 2].map((i) => { const lid = group(box(0.035, 0.5, 0.74, steel(), 0.015)), glass = new Mesh(new PlaneGeometry(0.68, 0.44), screen); glass.rotation.y = -PI / 2; lid.add(at(glass, -0.019, 0, 0)); lid.position.set(0.31, 0.27, 0); lid.rotation.z = -0.28; const keys = sheet(0.7, 0.46, typing); keys.rotation.z = PI / 2; const o = group(at(box(0.52, 0.035, 0.74, steel(), 0.015), 0, 0.03, 0), at(keys, 0.0, 0.0485, 0), lid); return at(o, -2.35, 0, (i - 1) * 0.95) })
  const port = (n: number, x: number, y: number, gap: number, face: number) => group(many(new BoxGeometry(0.02, 0.085, 0.1), steel(), Array.from({ length: n }, (_, i) => v(x, y, (i - (n - 1) / 2) * gap))), many(new BoxGeometry(0.022, 0.055, 0.07), coal(), Array.from({ length: n }, (_, i) => v(x + face * 0.004, y, (i - (n - 1) / 2) * gap))))
  const feet = (w: number, d: number) => [[-w, -d], [w, -d], [-w, d], [w, d]].map(([x, z]) => at(disc(0.04, 0.04, rubber(), 0.01, 20), x, 0.02, z))
  const slots = (n: number, x: number, y: number, l: number) => many(new BoxGeometry(l, 0.006, 0.02), coal(), Array.from({ length: n }, (_, i) => v(x, y, (i - (n - 1) / 2) * 0.05)))
  const wall = group(at(box(0.5, 0.3, 1.5, orange(), 0.035), 0, 0.19, 0), at(box(0.03, 0.24, 1.4, coal(), 0.012), -0.25, 0.19, 0), port(6, -0.262, 0.15, 0.16, -1), slots(18, 0.04, 0.341, 0.3), ...feet(0.18, 0.66), ...[-0.6, 0.6].flatMap((z) => [0.1, 0.28].map((y) => { const b = bolt(0.022, 0.02); b.rotation.z = PI / 2; return at(b, -0.27, y, z) })))
  wall.add(many(new BoxGeometry(0.02, 0.022, 0.04), new MeshStandardMaterial({ color: '#cfeee0', emissive: '#7fd6b4', emissiveIntensity: 1.2 }), Array.from({ length: 6 }, (_, i) => v(-0.264, 0.25, (i - 2.5) * 0.16)))); at(wall, -1.05, 0, 0)
  const hub = group(at(box(0.52, 0.17, 1.15, coal(), 0.025), 0, 0.13, 0), port(8, 0.258, 0.13, 0.125, 1), port(2, -0.258, 0.13, 0.2, -1), slots(12, 0, 0.217, 0.26), ...feet(0.2, 0.5)); at(hub, 0.1, 0, 0)
  const lamp = () => new MeshStandardMaterial({ color: '#4f8a78', emissive: '#5fa088', emissiveIntensity: 1, roughness: 0.4 }), lamps: MeshStandardMaterial[] = []
  // Each rack: a frame with rails, four servers with drive trays, handles and a lamp.
  const racks = [-0.86, 0, 0.86].map((z) => {
    const post = coal(), g = group(at(box(0.78, 0.05, 0.72, post, 0.012), 0, 0.045, 0), at(box(0.78, 0.04, 0.72, post, 0.012), 0, 1.28, 0), ...[[-0.36, -0.33], [-0.36, 0.33], [0.36, -0.33], [0.36, 0.33]].map(([x, d]) => at(box(0.05, 1.24, 0.05, post, 0.008), x, 0.66, d)), at(box(0.7, 1.18, 0.014, forest(), 0), 0, 0.66, -0.345), at(box(0.7, 1.18, 0.014, forest(), 0), 0, 0.66, 0.345))
    const trays: ReturnType<typeof v>[] = [], grips: ReturnType<typeof v>[] = []
    for (let i = 0; i < 4; i++) {
      const y = 0.22 + i * 0.27, m = lamp(); lamps.push(m)
      g.add(at(box(0.68, 0.22, 0.58, ivory(), 0.012), -0.02, y, 0), at(box(0.02, 0.21, 0.63, steel(), 0.006), -0.37, y, 0), at(ball(0.017, m), -0.386, y + 0.06, 0.285))
      for (let j = 0; j < 8; j++) trays.push(v(-0.385, y + (j < 4 ? 0.048 : -0.048), ((j % 4) - 1.6) * 0.118))
      grips.push(v(-0.41, y, -0.295), v(-0.41, y, 0.295))
    }
    g.add(many(box(0.025, 0.082, 0.108, coal(), 0.008).geometry, coal(), trays), many(new BoxGeometry(0.008, 0.05, 0.012), copper(), trays.map((p) => p.clone().add(v(-0.016, 0, 0.036)))), many(new BoxGeometry(0.03, 0.13, 0.018), steel(), grips))
    return at(g, 1.75, 0, z)
  })
  const fence = group(...[[0.95, -1.4, 3.1, 0.04], [0.95, 1.4, 3.1, 0.04], [2.5, 0, 0.04, 2.84]].map(([x, z, w, d]) => at(box(w, 0.07, d, copper(), 0.012), x, 0.035, z)))
  const servers = label(group(...racks), 1.6, 1.5, 0), sources = label(group(...outside), -2.35, 0.75, 0); label(wall, 0, 0.75, 0); label(hub, 0, 0.45, 0)
  const plate = at(box(3.14, 0.05, 2.84, finish(new MeshStandardMaterial({ color: '#0a3329', roughness: 0.85 }), 'moulded'), 0.015), 0.94, -0.03, 0)
  const scan = ring(0.55, 0.585, 0.03, orange()), scanner = group(scan), flat = () => 0, n = narrow ? 16 : 22
  const inbound = [-1, 0, 1].map((i) => new Cable([v(-2.0, 0.04, i * 0.95), v(-1.7, 0.03, i * 0.6), v(-1.33, 0.15, i * 0.16)], 1.12, 0.021, rubber(), flat, n, 0.3)), link = new Cable([v(-0.8, 0.15, 0), v(-0.5, 0.04, 0.1), v(-0.17, 0.13, 0.1)], 1.16, 0.024, copper(), flat, 14, 0.3)
  const out = [-1, 0, 1].map((i) => new Cable([v(0.37, 0.13, i * 0.25), v(0.8, 0.04, i * 0.6), v(1.36, 0.48, i * 0.86 + 0.12)], 1.14, 0.021, clay(), flat, n, 0.3)), cables = [...inbound, link, ...out]
  const beads = balls(0.05, ivory(), 7), blocked = new Ball(0.06), red = ball(0.06, orange()), root = group(plate, fence, sources, wall, hub, servers, scanner, ...cables, beads, red), p = v(0, 0, 0), sick = new MeshStandardMaterial({ color: '#F2351F' }).color, well = new MeshStandardMaterial({ color: '#5fa088' }).color
  root.position.y = -0.38; if (narrow) root.scale.setScalar(0.68)
  let push = 0, wide = 0, lift = 0, lap = -1
  const LAP = 7, run = simulate((dt, t) => {
    inbound.forEach((c, i) => c.pins.get(0)!.set(-2.0 - 0.28 * wide, 0.04, (i - 1) * 0.95))
    const e = link.p.length - 1; link.pins.get(e)!.y = 0.13 + lift; out.forEach((c) => { c.pins.get(0)!.y = 0.13 + lift; c.pins.get(c.p.length - 1)!.x = 1.36 + 0.12 * wide })
    cables.forEach((c) => c.step(dt, push))
    const s = wrap(t / LAP) * LAP, now = floor(t / LAP)
    if (s < 2) { inbound[2].at(ease(s / 2) * 0.97, blocked.p); blocked.p.y += 0.03; blocked.v.set(0, 0, 0) }
    else { if (lap !== now) { lap = now; blocked.v.set(-1.15, Ball.jump(0.42), 0.55) } blocked.step(dt, 0, -1.33) }
  }, 1 / 200)
  return {
    root, size: narrow ? [1.75, 1.45] : [2.95, 1.35], floor: narrow ? -0.43 : -0.44, closed: { yaw: narrow ? 0.95 : 0.5, pitch: narrow ? 0.6 : 0.44 }, open: { yaw: narrow ? 0.85 : 0.36, pitch: 0.66, zoom: 0.94 }, lasting: true,
    parts: [sources, wall, hub, servers, scanner],
    pose({ enter, open, t, push: q }) {
      push = q * 0.8; wide = open; lift = open * 0.45; run(t)
      const rise = (o: Object3D, i: number, y = -0.3) => { const k = turn(enter, i, 6); o.position.y = (1 - k) * y; come(o, k) }
      rise(plate, 0); plate.position.y -= 0.03; sources.position.x = -0.28 * open; rise(sources, 0); rise(hub, 1); rise(servers, 2); servers.position.x = 0.12 * open; rise(fence, 4, 0.4); rise(wall, 3, 0.6); hub.position.y += lift
      const flow = ease(enter * 6 - 5); cables.forEach((c) => { c.visible = flow > 0.01; c.shape() })
      const ways = [inbound[0], inbound[1], link, link, ...out]; ways.forEach((c, i) => { const s = wrap(t * 0.24 + i * 0.37); beads.put(i, c.at(s, p), flow * min(1, sin(s * PI) * 5)) })
      const s = wrap(t / LAP) * LAP; red.position.copy(blocked.p); come(red, flow * min(1, s * 4) * clamp((LAP - s) * 1.5))
      const look = clamp(t / 7), z = -0.86 + 1.72 * ease(look * 1.15); come(scanner, flow); scanner.position.set(1.75 + 0.12 * open, 0.1 + 1.12 * (0.5 + 0.5 * sin(t * 1.5)), z)
      lamps.forEach((m, i) => { m.color.copy(well).lerp(sick, i === 6 ? 1 - ease((look - 0.55) * 8) : 0); m.emissive.copy(m.color) })
    },
  }
}

/** An opened hard drive. The disc runs up to speed and the arm finds each track like a weight on a spring. */
export function drive(seed: number) {
  const disk = group(disc(0.27, 0.016, chrome(), 0.004, 80), at(disc(0.075, 0.035, steel(), 0.008, 40), 0, 0.012, 0)), arm = group(at(box(0.05, 0.014, 0.4, copper(), 0.005), 0, 0, -0.17), at(disc(0.06, 0.06, steel(), 0.01, 32), 0, 0, 0.02), at(box(0.035, 0.02, 0.05, coal(), 0.004), 0, 0, -0.37), at(box(0.17, 0.03, 0.1, coal(), 0.012), 0, 0, 0.1))
  const g = group(at(box(0.62, 0.1, 0.96, bronze(), 0.03), 0, 0.05, 0), at(box(0.58, 0.012, 0.92, coal(), 0.004), 0, 0.103, 0), at(disk, -0.0, 0.135, -0.15), at(arm, 0.19, 0.15, 0.3), ...[[-0.27, -0.43], [0.27, -0.43], [-0.27, 0.43], [0.27, 0.43]].map(([x, z]) => at(bolt(0.024, 0.02), x, 0.115, z)), at(box(0.3, 0.05, 0.1, coal(), 0.01), -0.12, 0.12, 0.4))
  for (let i = 0; i < 5; i++) g.add(at(ball(0.012, gold()), -0.22 + i * 0.05, 0.15, 0.4))
  const seek = new Spring(3.2, 0.38); let spin = 0, speed = 0
  const run = simulate((dt, t) => { speed += (9 - speed) * 1.1 * dt; spin += speed * dt; seek.step(dt, sin(floor(t * 1.1 + seed) * 7.3 + seed) * 0.2) }, 1 / 240)
  return { g, move(t: number) { run(t); disk.rotation.y = -spin; arm.rotation.y = 0.42 + seek.x } }
}
export const fins = (w: number, h: number, d: number, m: Material, x: number, y: number, z: number) => group(at(box(w, 0.04, d, m, 0.01), x, y + 0.02, z), many(new BoxGeometry(w, h, d * 0.045), m, Array.from({ length: 9 }, (_, i) => v(x, y + h / 2 + 0.03, z + (i - 4) * d * 0.115))))
