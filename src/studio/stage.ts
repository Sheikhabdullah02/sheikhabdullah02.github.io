// One WebGL renderer draws every model on the page, then copies the picture to that model's own canvas.
// A model never animates itself: its pose is calculated from the progress values in Pose. So a part always
// returns to exactly where it started, and two animations can never pull on it at once.
import { BackSide, BoxGeometry, MeshBasicMaterial, NeutralToneMapping, DirectionalLight, HemisphereLight, Mesh, PCFShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, ShadowMaterial, Vector3, WebGLRenderer, type Group, type Object3D, type Texture } from 'three'
import { Spring } from './physics'

export type Pose = {
  enter: number // 0 to 1 while the model assembles.
  open: number // 0 closed, 1 taken apart.
  step: number // Position in a sequence, for models that have one.
  t: number // Seconds of motion so far.
  amp: number
  freq: number
  push: number // Turning force on the model, which loose cables feel.
}
type Aim = { yaw: number; pitch: number; zoom?: number }
export type Model = {
  root: Group
  size: [number, number] // Half of the width and height the camera must always show.
  floor: number
  closed: Aim
  open?: Aim
  parts?: Object3D[] // In the order of the numbered labels.
  spin?: number // Radians a second.
  lasting?: boolean // Keeps moving while on screen. The others come to rest.
  turn?: Object3D // Dragging turns only this, and not the whole model.
  steps?: number
  quiet?: boolean // Nothing moves by itself, so it only draws when something changes.
  pose(p: Pose): void
}
export type Build = (narrow: boolean) => Model
export type Phase = 'initial' | 'assembling' | 'idle' | 'expanding' | 'inspecting' | 'collapsing' | 'still'
type Options = { calm: boolean; marks: HTMLElement[]; onStep: (step: number) => void }

const { min, max, exp, tan, PI, round } = Math
export const clamp = (x: number, a = 0, b = 1) => min(b, max(a, x))
export const ease = (x: number) => { const k = clamp(x); return k * k * k * (k * (k * 6 - 15) + 10) }

const FOV = 24, ENTER = 1.5, OPEN = 0.85, STEP = 0.9, HOLD = 1.3, PLAY = 9, SETTLE = 2
const LENS = tan((FOV * PI) / 360)

let gl: WebGLRenderer | undefined
let light: Texture
const views = new Set<View>()
let raf = 0, last = 0

/** The room that metal and lacquer reflect: a dim studio with one large soft lamp above, a tall one on each side and a warm card in front. */
function studio() {
  const s = new Scene(), lamp = (color: string, power: number, w: number, h: number, d: number, x: number, y: number, z: number) => {
    const m = new MeshBasicMaterial({ color, side: BackSide }); m.color.multiplyScalar(power); if (w < 20) m.side = 0
    const o = new Mesh(new BoxGeometry(w, h, d), m); o.position.set(x, y, z); s.add(o)
  }
  lamp('#8d9286', 0.55, 24, 16, 24, 0, 0, 0); lamp('#fffdf5', 9, 9, 0.2, 6, -1, 7, 1); lamp('#fff6e6', 9, 0.2, 9, 2.2, -10, 1, 3); lamp('#eefaf4', 5, 0.2, 9, 1.4, 10, 2, -2); lamp('#E6E1C6', 2.2, 10, 3, 0.2, 2, -1, 11); lamp('#a9ab98', 0.9, 22, 0.2, 22, 0, -7.5, 0)
  return s
}

/** Throws when the browser has no WebGL. The caller then keeps the still picture. */
function renderer() {
  if (gl) return gl
  const r = new WebGLRenderer({ alpha: true, antialias: true })
  r.toneMapping = NeutralToneMapping
  r.toneMappingExposure = 0.92
  r.shadowMap.enabled = true
  r.shadowMap.type = PCFShadowMap
  r.autoClear = false
  light = new PMREMGenerator(r).fromScene(studio(), 0.02).texture
  // After a lost context the canvases keep their last picture.
  r.domElement.addEventListener('webglcontextlost', () => { cancelAnimationFrame(raf); views.clear() })
  return (gl = r)
}

class View {
  pose: Pose = { enter: 0, open: 0, step: 0, t: 0, amp: 1, freq: 1, push: 0 }
  scene = new Scene()
  camera = new PerspectiveCamera(FOV, 1, 1, 60)
  ctx: CanvasRenderingContext2D
  model: Model
  w = 0
  h = 0
  dpr = 1
  opening = 0 // Moves evenly from 0 to 1. pose.open is the eased version.
  stepping = 0
  wave = { amp: 1, freq: 1 }
  want = { open: 0, step: 0, paused: false, auto: false, held: 0 }
  aim = { yaw: 0, pitch: 0, toYaw: 0, toPitch: 0, drag: 0, held: false }
  table = new Spring(0.55, 0.42) // The turntable under a dragged model: it has weight, so it swings back and settles.
  turned = 0
  life = PLAY
  pace = 16
  slow = false
  dirty = true
  visible = false
  phase: Phase = 'initial'
  focus = -1
  lift: number[]
  sizes: ResizeObserver
  seen: IntersectionObserver
  canvas: HTMLCanvasElement
  options: Options

  constructor(canvas: HTMLCanvasElement, build: Build, narrow: boolean, options: Options) {
    this.canvas = canvas
    this.options = options
    renderer()
    this.ctx = canvas.getContext('2d')!
    this.model = build(narrow)
    this.lift = (this.model.parts ?? []).map(() => 0)
    this.want.auto = !!this.model.steps
    const [hw, hh] = this.model.size, reach = max(hw, hh) * 1.3
    this.scene.environment = light
    this.scene.environmentIntensity = 0.6
    const sun = new DirectionalLight('#fff7e8', 2.3)
    sun.position.set(-3.2, 6.5, 4.6)
    sun.castShadow = true
    sun.shadow.mapSize.setScalar(1024)
    sun.shadow.radius = 6
    sun.shadow.normalBias = 0.025
    sun.shadow.bias = -0.0008
    Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: 18 })
    const ground = new Mesh(new PlaneGeometry(40, 40), new ShadowMaterial({ color: '#0c1f19', opacity: 0.3 }))
    ground.rotation.x = -PI / 2
    ground.position.y = this.model.floor
    ground.receiveShadow = true
    this.model.root.traverse((o) => { if (o instanceof Mesh) o.castShadow = o.receiveShadow = !o.material.transparent })
    // A wide lamp overhead leaves the soft, dark edge where a part touches the ground. Phones do without it.
    if (!narrow) {
      const top = new DirectionalLight('#fffdf5', 0.45)
      top.position.set(0.6, 8, 0.4); top.castShadow = true; top.shadow.mapSize.setScalar(512); top.shadow.radius = 7; top.shadow.normalBias = 0.04; top.shadow.bias = -0.001
      Object.assign(top.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: 18 })
      this.scene.add(top)
    }
    this.scene.add(sun, new HemisphereLight('#fffaf0', '#5b6e62', 0.2), ground, this.model.root)
    this.sizes = new ResizeObserver(() => this.resize())
    this.sizes.observe(canvas)
    // Assembles once enough of it can be seen. A picture that has started keeps its state when it leaves.
    this.seen = new IntersectionObserver(([e]) => {
      this.visible = e.isIntersecting && (e.intersectionRatio >= 0.25 || this.pose.enter > 0)
      if (this.visible) wake()
    }, { threshold: [0, 0.25] })
    this.seen.observe(canvas)
    this.resize()
    if (options.calm) this.still()
  }

  resize() {
    this.w = this.canvas.clientWidth
    this.h = this.canvas.clientHeight
    if (!this.w || !this.h) return
    this.dpr = min(devicePixelRatio || 1, this.w < 520 ? 1.5 : 2) * (this.slow ? 0.6 : 1)
    this.canvas.width = round(this.w * this.dpr)
    this.canvas.height = round(this.h * this.dpr)
    this.dirty = true
    // Redraws at once, because setting the size clears the canvas.
    if (this.pose.enter > 0) this.draw()
  }

  /** The finished picture with no motion, for people who ask for less of it. */
  still() {
    this.pose.enter = 1
    this.opening = this.want.open
    this.stepping = this.want.step
    this.pose.t = 3
    Object.assign(this.pose, this.wave)
    this.lift = this.lift.map((_, i) => (i === this.focus ? 1 : 0))
    this.draw()
    this.report('still')
  }

  report(phase: Phase) {
    if (phase !== this.phase) this.canvas.dataset.phase = this.phase = phase
  }

  /** Moves every value forward. Returns whether anything changed. */
  advance(dt: number) {
    const { pose, want, aim, model } = this
    let busy = this.dirty
    const toward = (now: number, goal: number, seconds: number) => {
      if (now === goal) return now
      busy = true
      const by = dt / seconds
      return goal > now ? min(goal, now + by) : max(goal, now - by)
    }
    pose.enter = toward(pose.enter, 1, ENTER)
    this.opening = toward(this.opening, want.open, OPEN)
    this.stepping = toward(this.stepping, want.step, STEP)
    // The first visit plays the whole sequence, holding on each step.
    if (want.auto && !want.paused && pose.enter === 1 && this.stepping === want.step) {
      busy = true
      if ((want.held += dt) > HOLD) {
        want.held = 0
        if (want.step < model.steps! - 1) this.options.onStep(++want.step)
        else want.auto = false
      }
    }
    if (!want.paused && !model.quiet && (model.lasting || this.life > 0)) {
      busy = true
      this.life -= dt
      const speed = model.lasting ? 1 : ease(this.life / SETTLE)
      pose.t += dt * speed
      if (!want.open && pose.enter === 1) this.turned += dt * (model.spin ?? 0)
    }
    const k = 1 - exp(-dt * 5)
    const glide = (now: number, goal: number) => {
      if (Math.abs(goal - now) < 0.0005) return goal
      busy = true
      return now + (goal - now) * k
    }
    const { table } = this, before = table.v
    if (aim.held) { const to = glide(table.x, aim.drag); table.v += ((to - table.x) / dt - table.v) * min(1, dt * 14); table.x = to }
    else if (want.open) { if (Math.abs(table.v) > 0.002) { busy = true; table.v *= exp(-dt * 3); table.x += table.v * dt } } // Rolls out against friction, and stays.
    else if (table.x || table.v) { busy = true; for (let i = 0; i < 8; i++) table.step(dt / 8, 0); if (Math.abs(table.x) + Math.abs(table.v) < 0.002) table.x = table.v = 0; aim.drag = table.x }
    pose.push = dt ? clamp((table.v - before) / dt, -60, 60) : 0
    aim.yaw = glide(aim.yaw, aim.toYaw)
    aim.pitch = glide(aim.pitch, aim.toPitch)
    pose.amp = glide(pose.amp, this.wave.amp)
    pose.freq = glide(pose.freq, this.wave.freq)
    this.lift = this.lift.map((l, i) => glide(l, i === this.focus && want.open ? 1 : 0))
    this.report(pose.enter < 1 ? 'assembling' : this.opening === want.open ? (want.open ? 'inspecting' : 'idle') : want.open ? 'expanding' : 'collapsing')
    this.dirty = false
    return busy
  }

  draw() {
    if (!this.w || !gl) return
    const { model, pose, aim, camera } = this
    pose.open = ease(this.opening)
    pose.step = Math.floor(this.stepping) + ease(this.stepping % 1)
    const o = pose.open, a = model.closed, b = model.open ?? a, blend = (x: number, y: number) => x + (y - x) * o
    // A turned model comes back to the front by the shorter way, and returns to the same angle on closing.
    const full = 2 * PI, spun = ((((this.turned + PI) % full) + full) % full) - PI
    model.root.rotation.y = blend(a.yaw, b.yaw) + spun * (1 - o) + aim.yaw + (model.turn ? 0 : this.table.x)
    if (model.turn) model.turn.rotation.y = this.table.x
    const pitch = blend(a.pitch, b.pitch) + aim.pitch, [hw, hh] = model.size
    const far = hh / LENS + 2
    camera.position.set(0, Math.sin(pitch) * far, Math.cos(pitch) * far)
    camera.lookAt(0, 0, 0)
    camera.aspect = this.w / this.h
    camera.zoom = min(1, camera.aspect / (hw / hh)) * blend(a.zoom ?? 1, b.zoom ?? 1) * (0.94 + 0.06 * ease(pose.enter))
    camera.updateProjectionMatrix()
    model.pose(pose)
    model.parts?.forEach((part, i) => part.scale.multiplyScalar(1 + 0.07 * this.lift[i]))

    const W = this.canvas.width, H = this.canvas.height, el = gl.domElement
    if (el.width < W || el.height < H) gl.setSize(max(el.width, W), max(el.height, H), false)
    gl.setViewport(0, 0, W, H)
    gl.setScissor(0, 0, W, H)
    gl.setScissorTest(true)
    gl.clear()
    gl.render(this.scene, camera)
    this.ctx.clearRect(0, 0, W, H)
    this.ctx.drawImage(el, 0, el.height - H, W, H, 0, 0, W, H)
    const placed: [number, number][] = []
    model.parts?.forEach((_, i) => {
      const p = model.parts![i]
      p.localToWorld(part.copy(p.userData.label ?? ORIGIN)).project(camera)
      const mark = this.options.marks[i]
      let x = ((part.x + 1) / 2) * this.w
      const y = ((1 - part.y) / 2) * this.h
      // A label that would cover an earlier one moves aside.
      for (const [px, py] of [...placed].sort((a, b) => a[0] - b[0])) if (Math.abs(px - x) < 28 && Math.abs(py - y) < 28) x = px + 28
      placed.push([x, y])
      if (mark) mark.style.transform = `translate(${round(x)}px, ${round(y)}px)`
    })
  }

  set(next: { open?: boolean; step?: number; focus?: number; paused?: boolean; wave?: readonly [number, number] }) {
    const { want } = this
    if (next.open !== undefined) want.open = +next.open
    if (next.step !== undefined) { want.step = next.step; want.auto = false }
    if (next.focus !== undefined) this.focus = next.focus
    if (next.wave) this.wave = { freq: next.wave[0], amp: next.wave[1] }
    if (next.paused !== undefined) want.paused = next.paused
    this.life = max(this.life, 5)
    this.dirty = true
    if (this.options.calm) this.still()
    else wake()
  }

  /** x and y run from -1 to 1 across the canvas. */
  point(x: number, y: number) {
    this.aim.toYaw = x * 0.16
    this.aim.toPitch = y * 0.07
    wake()
  }

  drag(by: number, held: boolean) {
    const limit = this.model.turn ? PI : 1.1
    this.aim.drag = clamp(this.aim.drag + by, -limit, limit)
    this.aim.held = held
    this.life = max(this.life, 3)
    wake()
  }

  destroy() {
    views.delete(this)
    this.seen.disconnect()
    this.sizes.disconnect()
    this.scene.traverse((o) => {
      if (o instanceof Mesh) { o.geometry.dispose(); [o.material].flat().forEach((m) => m.dispose()) }
      if (o instanceof DirectionalLight) o.dispose()
    })
  }
}
export type { View }
const part = new Vector3(), ORIGIN = new Vector3()

function frame(now: number) {
  const gap = now - last, dt = min(0.1, gap / 1000)
  last = now
  let busy = false
  for (const v of views) {
    if (!v.visible || v.options.calm) continue
    if (!v.advance(dt)) {
      if (v.slow) { v.slow = false; v.pace = 16; v.resize(); v.dirty = false } // At rest it can be sharp again.
      continue
    }
    busy = true
    v.draw()
    v.pace += (min(gap, 200) - v.pace) * 0.05
    if (!v.slow && v.pace > 40) { v.slow = true; v.resize() } // A slow device gets fewer pixels while things move.
  }
  raf = busy && !document.hidden ? requestAnimationFrame(frame) : 0
}
function wake() {
  if (raf || document.hidden) return
  last = performance.now()
  raf = requestAnimationFrame(frame)
}
document.addEventListener('visibilitychange', wake)

export function mount(canvas: HTMLCanvasElement, build: Build, narrow: boolean, options: Options) {
  const view = new View(canvas, build, narrow, options)
  views.add(view)
  wake()
  return view
}
