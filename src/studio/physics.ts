// Small, real simulations: fixed time steps, masses, gravity, springs, damping and contact.
import { BufferAttribute, BufferGeometry, Mesh, Vector3, type Material } from 'three'

const { max, min, sqrt, cos, sin, PI, abs, hypot } = Math

/** Runs a simulation in equal steps up to the model's own clock, so it pauses and replays with it. */
export function simulate(step: (dt: number, now: number) => void, dt = 1 / 480) {
  let now = 0
  return (t: number) => { if (t - now > 4) now = t - 4; while (now + dt <= t) step(dt, (now += dt)) }
}

/** A weight on a spring with a damper. ratio below 1 swings past its goal before it settles. */
export class Spring {
  x = 0
  v = 0
  k: number
  c: number
  constructor(hertz: number, ratio: number) { const w = 2 * PI * hertz; this.k = w * w; this.c = 2 * ratio * w }
  step(dt: number, goal: number) { this.v += (this.k * (goal - this.x) - this.c * this.v) * dt; return (this.x += this.v * dt) }
}

/** A flexible cable: weights joined by lengths that cannot stretch, stiff against bending, lying on whatever is under it. */
export class Cable extends Mesh<BufferGeometry, Material> {
  p: Vector3[]
  old: Vector3[]
  pins = new Map<number, Vector3>()
  gap: number
  r: number
  stiff: number
  floor: (x: number, z: number) => number
  constructor(path: Vector3[], slack: number, r: number, m: Material, floor: (x: number, z: number) => number, n = 26, stiff = 0.25) {
    super(new BufferGeometry(), m)
    const long = path.slice(1).map((q, i) => q.distanceTo(path[i])), all = long.reduce((a, b) => a + b)
    this.p = Array.from({ length: n }, (_, i) => { let s = (i / (n - 1)) * all, j = 0; while (j < long.length - 1 && s > long[j]) s -= long[j++]; return path[j].clone().lerp(path[j + 1], min(1, s / long[j])) })
    this.old = this.p.map((q) => q.clone())
    this.gap = (all * slack) / (n - 1); this.r = r; this.floor = floor; this.stiff = stiff
    this.pins.set(0, path[0].clone()); this.pins.set(n - 1, path[path.length - 1].clone())
    this.frustumCulled = false
    const side = 9, index: number[] = []
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < side; j++) { const a = i * side + j, b = i * side + ((j + 1) % side); index.push(a, a + side, b, b, a + side, b + side) }
    this.geometry.setAttribute('position', new BufferAttribute(new Float32Array(n * side * 3), 3)).setAttribute('normal', new BufferAttribute(new Float32Array(n * side * 3), 3)).setIndex(index)
  }
  /** push: how strongly the whole model is being turned, so cables lag behind it. */
  step(dt: number, push = 0) {
    const { p, old, gap, r } = this, n = p.length, drag = 1 - 2.2 * dt
    for (let i = 0; i < n; i++) {
      const q = p[i], o = old[i], x = q.x, y = q.y, z = q.z
      q.x += (x - o.x) * drag - push * z * dt * dt; q.y += (y - o.y) * drag - 9.8 * dt * dt; q.z += (z - o.z) * drag + push * x * dt * dt
      o.set(x, y, z)
    }
    for (let round = 0; round < 10; round++) {
      for (let i = 0; i < n - 1; i++) { D.copy(p[i + 1]).sub(p[i]); const d = D.length() || 1e-6; D.multiplyScalar(((d - gap) / d) * 0.5); p[i].add(D); p[i + 1].sub(D) }
      for (let i = 0; i < n - 2; i++) { D.copy(p[i + 2]).sub(p[i]); const d = D.length() || 1e-6, want = gap * 1.96; if (d < want) { D.multiplyScalar(((d - want) / d) * 0.5 * this.stiff); p[i].add(D); p[i + 2].sub(D) } }
      for (const [i, at] of this.pins) p[i].copy(at)
      for (let i = 0; i < n; i++) { const y = this.floor(p[i].x, p[i].z) + r; if (p[i].y < y && !this.pins.has(i)) { p[i].y = y; old[i].x += (p[i].x - old[i].x) * 0.2; old[i].z += (p[i].z - old[i].z) * 0.2 } }
    }
  }
  /** A place along the cable, from 0 to 1. */
  at(s: number, out: Vector3) { const f = min(0.9999, max(0, s)) * (this.p.length - 1), i = f | 0; return out.copy(this.p[i]).lerp(this.p[i + 1], f - i) }
  shape() {
    const { p, r } = this, pos = this.geometry.attributes.position as BufferAttribute, nor = this.geometry.attributes.normal as BufferAttribute, side = 9
    N.set(0.31, 0.9, 0.29)
    for (let i = 0, k = 0; i < p.length; i++) {
      D.copy(p[min(i + 1, p.length - 1)]).sub(p[max(i - 1, 0)]).normalize(); N.addScaledVector(D, -N.dot(D)).normalize(); B.crossVectors(D, N)
      for (let j = 0; j < side; j++, k++) { const a = (j / side) * 2 * PI, c = cos(a), s = -sin(a), x = N.x * c + B.x * s, y = N.y * c + B.y * s, z = N.z * c + B.z * s; pos.setXYZ(k, p[i].x + x * r, p[i].y + y * r, p[i].z + z * r); nor.setXYZ(k, x, y, z) }
    }
    pos.needsUpdate = nor.needsUpdate = true
  }
}
const D = new Vector3(), N = new Vector3(), B = new Vector3()

/** A ball with weight: it falls, bounces with a loss of energy, and rolls until friction stops it. */
export class Ball {
  p = new Vector3()
  v = new Vector3()
  r: number
  constructor(r: number) { this.r = r }
  step(dt: number, floor: number, wall: number) {
    const { p, v, r } = this
    v.y -= 9.8 * dt; p.addScaledVector(v, dt)
    if (p.y < floor + r && v.y < 0) { p.y = floor + r; v.y = abs(v.y) < 0.25 ? 0 : -v.y * 0.5; const s = hypot(v.x, v.z), k = s && max(0, s - 1.1 * dt) / s; v.x *= k; v.z *= k }
    if (p.x > wall - r && v.x > 0) { p.x = wall - r; v.x *= -0.45 }
  }
  /** Speed needed to rise this high. */
  static jump = (height: number) => sqrt(2 * 9.8 * height)
}
