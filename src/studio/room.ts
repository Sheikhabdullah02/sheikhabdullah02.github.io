// The hero scene, in real time: a room, six panes of glass and a photograph of me.
// The room's light was rendered once and is projected onto real geometry from the place the camera starts at.
// The person is a flat photograph, not a 3D model, so the camera only moves a little.
import { BoxGeometry, CanvasTexture, DoubleSide, Group, LatheGeometry, Matrix4, Mesh, MeshBasicMaterial, PerspectiveCamera, PlaneGeometry, Raycaster, Scene, ShaderMaterial, SRGBColorSpace, TextureLoader, Vector2, Vector3, WebGLRenderer } from 'three'
import { items } from '../hero-topics'
import { display } from './displays'

const D = 6.4, EYE = new Vector3(0, 1.38, D)
const layouts = {
  wide: { vh: 2.75, sx: -0.228, y: -0.36, x: 1.13, w: 1.06, plate: 2400 / 1350 },
  phone: { vh: 2.95, sx: 0, y: -0.26, x: 1.1, w: 1, plate: 1100 / 1375 },
}

export async function room(canvas: HTMLCanvasElement, kind: keyof typeof layouts, calm: boolean) {
  const l = layouts[kind], load = async (name: string) => { const t = await new TextureLoader().loadAsync(`./hero/${name}.webp`); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t }
  const [plate, photo] = await Promise.all([load(`room-${kind}`), load('portrait')])
  const gl = new WebGLRenderer({ canvas, antialias: true })
  const scene = new Scene(), camera = new PerspectiveCamera()

  // The room
  const hh = (l.vh * 1.18) / 2, hw = hh * l.plate, cx = l.sx * l.vh * l.plate, k = 0.1 / D
  const view = new Matrix4().makePerspective((cx - hw) * k, (cx + hw) * k, (l.y + hh) * k, (l.y - hh) * k, 0.1, 60).multiply(new Matrix4().makeTranslation(-EYE.x, -EYE.y, -EYE.z))
  const lit = new ShaderMaterial({ side: DoubleSide, uniforms: { map: { value: plate }, view: { value: view } },
    vertexShader: 'uniform mat4 view; varying vec4 p; void main(){ vec4 w=modelMatrix*vec4(position,1.); p=view*w; gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: 'uniform sampler2D map; varying vec4 p; void main(){ gl_FragColor=texture2D(map,p.xy/p.w*.5+.5);\n#include <colorspace_fragment>\n}' })
  const add = (g: PlaneGeometry | LatheGeometry, x = 0, y = 0, z = 0, rx = 0, ry = 0) => { const m = new Mesh(g, lit); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); scene.add(m) }
  const right = Math.PI / 2
  add(new PlaneGeometry(18, 16), 0, 0, 0, -right); add(new PlaneGeometry(18, 5), 0, 2.5, -7.45); add(new PlaneGeometry(18, 16), 0, 4.5, 0, right)
  add(new PlaneGeometry(16, 5), -7.9, 2.5, 0, 0, right); add(new PlaneGeometry(16, 5), 7.9, 2.5, 0, 0, -right)
  add(new LatheGeometry([[0, 0.12], [0.8, 0.12], [0.806, 0.121], [0.85, 0.121], [0.856, 0.115], [0.856, 0.075], [0.8, 0.069], [0.8, 0.045], [1.02, 0.045], [1.028, 0.039], [1.028, 0]].map(([r, y]) => new Vector2(r, y)), 128))

  // Three panes on each side, one above the other, turned a little towards the visitor.
  const h = (l.w * 500) / 960
  const panes = items.map((item, i) => {
    const side = i < 3 ? -1 : 1, art = display(item, kind === 'phone'), glass = new Mesh(new PlaneGeometry(l.w, h), new MeshBasicMaterial({ map: art.map, transparent: true }))
    const edge = new Mesh(new BoxGeometry(0.012, h, 0.03), new MeshBasicMaterial({ color: '#7fb5a0' })); edge.position.set((-side * l.w) / 2, 0, -0.015)
    const g = new Group(); g.add(edge, glass); g.position.set(side * l.x, 2.12 - (i % 3) * (h + 0.09), -2.5); g.rotation.y = -side * 0.3; scene.add(g); art.draw(1.2)
    return { g, glass, art, y: g.position.y, light: 1, near: 0 }
  })

  // The person, and the shadow where the shoes meet the floor
  const tall = (1520 / 1495) * 1.78, person = new Mesh(new PlaneGeometry((tall * 512) / 1520, tall), new MeshBasicMaterial({ map: photo, transparent: true }))
  person.position.set(0, 0.12 + tall / 2 - 0.045, 0.06); person.renderOrder = 3
  const dark = document.createElement('canvas'); dark.width = dark.height = 128; const c = dark.getContext('2d')!, fade = c.createRadialGradient(64, 64, 4, 64, 64, 62); fade.addColorStop(0, 'rgba(0,0,0,.85)'); fade.addColorStop(1, 'transparent'); c.fillStyle = fade; c.fillRect(0, 0, 128, 128)
  const shadow = new Mesh(new PlaneGeometry(0.95, 0.62), new MeshBasicMaterial({ map: new CanvasTexture(dark), transparent: true, depthWrite: false })); shadow.rotation.x = -right; shadow.position.y = 0.1225
  scene.add(shadow, person)

  let chosen = -1, w = 0, tallness = 0, raf = 0, last = 0, t = 1.2, next = 0, visible = true, alive = true, playing = !calm, slow = 0
  const aim = { x: 0, y: 0 }, now = { x: 0, y: 0 }, ray = new Raycaster()
  /** The view stays fixed on the person, and everything nearer or further moves past. */
  function look() {
    const aspect = w / tallness, high = Math.min(l.vh, (l.vh * l.plate * 1.1) / aspect), wide = high * aspect, dx = now.x * 0.2, dy = now.y * 0.07, s = 0.1 / D
    const x = l.sx * l.vh * l.plate + (kind === 'wide' ? (l.vh * l.plate - wide) * 0.42 : 0), y = l.y - (l.vh - high) * 0.2 - (kind === 'wide' ? 0.12 : 0) // Leaves floor for the row of topics.
    camera.position.set(EYE.x + dx, EYE.y + dy, EYE.z)
    camera.projectionMatrix.makePerspective((x - wide / 2 - dx) * s, (x + wide / 2 - dx) * s, (y + high / 2 - dy) * s, (y - high / 2 - dy) * s, 0.1, 40); camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert(); camera.updateMatrixWorld()
  }
  function paint(dt: number) {
    const e = calm ? 1 : 1 - Math.exp(-dt * 5); now.x += (aim.x - now.x) * e; now.y += (aim.y - now.y) * e
    if (playing) t += dt
    panes.forEach((p, i) => {
      p.light += ((chosen < 0 ? 1 : chosen === i ? 1.08 : 0.4) - p.light) * e; p.near += ((chosen === i ? 1 : 0) - p.near) * e
      p.glass.material.color.setScalar(p.light); p.g.position.y = p.y + 0.012 * Math.sin(t * 0.7 + i * 1.3); p.g.position.z = -2.5 + 0.45 * p.near
    })
    if (playing) panes[chosen < 0 ? next++ % 6 : chosen].art.draw(t) // One canvas a frame is enough.
    look(); gl.render(scene, camera)
  }
  function tick(ms: number) {
    raf = 0; if (!alive || !visible || document.hidden) return
    const dt = Math.min(0.1, (ms - last) / 1000); last = ms
    slow = dt > 0.034 ? slow + 1 : Math.max(0, slow - 1); if (slow > 40 && gl.getPixelRatio() > 0.75) { gl.setPixelRatio(gl.getPixelRatio() * 0.8); slow = 0; size() } // A weak device draws fewer pixels.
    paint(dt); wake()
  }
  const wake = () => { if (calm) paint(0); else if (!raf && alive) raf = requestAnimationFrame(tick) }
  function size() { w = canvas.clientWidth; tallness = canvas.clientHeight; if (w && tallness) { gl.setSize(w, tallness, false); paint(0) } }
  gl.setPixelRatio(Math.min(devicePixelRatio, kind === 'phone' ? 1.5 : 1.75))
  const sizes = new ResizeObserver(size), seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake() })
  size(); sizes.observe(canvas); seen.observe(canvas); document.addEventListener('visibilitychange', wake)

  return {
    choose(i: number) { chosen = i; wake() },
    aim(x: number, y: number) { aim.x = x; aim.y = y },
    play(on: boolean) { playing = on && !calm },
    /** The display under a point of the picture, or -1. */
    at(x: number, y: number) { ray.setFromCamera(new Vector2(x * 2 - 1, 1 - y * 2), camera); const hit = ray.intersectObjects(panes.map((p) => p.glass))[0]; return panes.findIndex((p) => p.glass === hit?.object) },
    destroy() {
      alive = false; cancelAnimationFrame(raf); sizes.disconnect(); seen.disconnect(); document.removeEventListener('visibilitychange', wake)
      scene.traverse((o) => { if (o instanceof Mesh) { o.geometry.dispose(); o.material.map?.dispose(); o.material.dispose() } }); plate.dispose(); gl.dispose()
    },
  }
}
