// The drawing in the hero: rows of signal traces in 3D, drawn back to front so near rows hide far ones,
// with a small network above that reads them.
// It plays for a few seconds, then rests until someone uses it. Scrolling turns it a little.
// Every shape is generated in the browser. None of it is recorded brain data.
export const rhythms = { raw: [1, 1], alpha: [0.75, 1.1], beta: [2.4, 0.6], noise: [3, 1.2], flat: [0.6, 0.05] } as const
export type Rhythm = keyof typeof rhythms

const { sin, cos, exp, abs, max, min, floor } = Math
const mix = (a: number, b: number, k: number) => a + (b - a) * k

const PLAY_MS = 9000, SLOW_MS = 2500, SCROLL_TURN = 0.4, GROUND = 0.56
const calm = matchMedia('(prefers-reduced-motion: reduce)')

export type Field = NonNullable<ReturnType<typeof createField>>

/** Returns null when the browser cannot draw on a canvas. */
export function createField(canvas: HTMLCanvasElement, onRest: () => void) {
  const ctx = canvas.getContext('2d')!
  if (!ctx) return null
  const colour = (name: string) => getComputedStyle(canvas).getPropertyValue(name)
  const ivory = colour('--ivory'), peach = colour('--peach'), deep = colour('--primary'), orange = colour('--tertiary'), label = `12px ${colour('--mono')}`
  const state = { rhythm: 'raw' as Rhythm, yaw: 0, paused: false }
  const cur = { yaw: 0, freq: 1, amp: 0 }
  const pointer = { x: -999, y: -999 }
  let w = 0, h = 0, rows = 0, cols = 0, t = 0, last = 0, raf = 0, detail = 1, pace = 16, visible = true, left = PLAY_MS

  function height(u: number, r: number) {
    const e = 0.08 + exp(-((u - 0.12) ** 2) * 9)
    const f = cur.freq
    return e * cur.amp * abs(sin(u * 11 * f + r * 1.7 + t * 0.9) * 0.45 + sin(u * 27 * f - t * 1.3 + r * 4.1) * 0.32 + sin(u * 61 * f + t * 2 + r * 2.3) * 0.2)
  }

  // The network above the hills: points on the signal, joined into features, then one answer.
  function network(inputs: [number, number][], turn: number) {
    const mid = w / 2 - sin(turn) * 60
    const hidden = [0, 1, 2, 3].map((i): [number, number] => [mid + (i - 1.5) * w * 0.17, h * (i % 2 ? 0.27 : 0.23)])
    const top: [number, number] = [mid - sin(turn) * 40, h * 0.07]
    const edges = [...inputs.flatMap((a, i) => hidden.filter((_, j) => abs(i / 1.67 - j) < 1.5).map((b) => [a, b])), ...hidden.map((a) => [a, top])]
    ctx.strokeStyle = ctx.fillStyle = peach
    ctx.lineWidth = 1
    edges.forEach(([a, b], i) => {
      ctx.globalAlpha = 0.6
      ctx.beginPath()
      ctx.moveTo(...a)
      ctx.lineTo(...b)
      ctx.stroke()
      ctx.globalAlpha = 1
      if (i % 3) return
      const k = (t * 0.5 + i * 0.13) % 1
      dot(mix(a[0], b[0], k), mix(a[1], b[1], k), 2)
    })
    inputs.forEach(([x, y]) => dot(x, y, 4))
    dot(...top, 8)
    ctx.strokeStyle = ivory
    ctx.lineWidth = 2
    hidden.forEach(([x, y]) => { ctx.fillStyle = deep; dot(x, y, 5.5); ctx.stroke() })
    ctx.fillStyle = ivory
    ctx.font = label
    ctx.fillText('Answer', top[0] + 18, top[1] + 4)
    ctx.fillText('Features', max(0, hidden[0][0] - 78), hidden[0][1] - 12)
  }
  function dot(x: number, y: number, r: number) {
    ctx.beginPath()
    ctx.arc(x, y, r, 0, 7)
    ctx.fill()
  }

  function draw() {
    const inputs: [number, number][] = [], reads = floor(rows * 0.45)
    ctx.clearRect(0, 0, w, h)
    const f = max(w * 0.62, 420), yaw = cur.yaw + (calm.matches ? 0 : min(1, scrollY / innerHeight) * SCROLL_TURN), sinY = sin(yaw), cosY = cos(yaw), lift = min(1, h / (f * 0.62))
    ctx.lineJoin = 'round'
    for (let r = 0; r < rows; r++) {
      const v = r / (rows - 1)
      ctx.beginPath()
      let x0 = 0, x1 = 0
      const Z = mix(1.7, -1.7, v)
      // Near rows only span what the camera sees, so their detail is not wasted off screen.
      const span = min(2.6, (0.75 * w * (3 + Z)) / f + abs(sinY) * 1.6)
      for (let c = 0; c <= cols; c++) {
        const X = ((c / cols) * 2 - 1) * span
        const z = 3 + X * sinY + Z * cosY
        const sx = w / 2 + (f * (X * cosY - Z * sinY)) / z
        const base = h * GROUND + ((f * 0.62) / z - f * 0.13) * lift
        const dx = (sx - pointer.x) / 90, dy = (base - pointer.y - 20) / 60
        const near = dx * dx + dy * dy
        const sy = base - (f * height(X / 2.6, r) * 0.55 * lift) / z - (near < 6 ? 26 * exp(-near) : 0)
        if (r === reads && c % floor(cols / 7) === 0 && c && inputs.length < 6) inputs.push([sx, sy])
        if (c) ctx.lineTo(sx, sy)
        else { ctx.moveTo(sx, sy); x0 = sx }
        x1 = sx
      }
      ctx.strokeStyle = r % 6 === 3 ? peach : ivory
      ctx.lineWidth = r % 6 === 3 ? 1.8 : mix(0.5, 1.1, v)
      ctx.globalAlpha = r % 6 === 3 ? 1 : mix(0.3, 0.85, v)
      ctx.stroke()
      ctx.globalAlpha = 1
      ctx.lineTo(x1, h + 4)
      ctx.lineTo(x0, h + 4)
      ctx.closePath()
      ctx.fillStyle = deep
      ctx.fill()
      ctx.fillStyle = orange // Nearer rows are lighter.
      ctx.globalAlpha = v * v
      ctx.fill()
      ctx.globalAlpha = 1
    }
    network(inputs, yaw)
  }

  function settle(k: number) {
    const [freq, amp] = rhythms[state.rhythm]
    cur.yaw = mix(cur.yaw, state.yaw, k)
    cur.freq = mix(cur.freq, freq, k)
    cur.amp = mix(cur.amp, amp, k * 0.6)
  }

  function frame(now: number) {
    const dt = min(0.05, (now - last) / 1000)
    last = now
    left -= dt * 1000
    if (left <= 0) return onRest()
    t += dt * 0.45 * min(1, left / SLOW_MS) // Slows down before it rests.
    // Slow devices get fewer lines, so the motion stays smooth.
    pace = mix(pace, dt * 1000, 0.08)
    if (pace > 26 && detail > 0.35) { detail *= 0.75; pace = 16; resize() }
    settle(1 - exp(-dt * 3.2))
    draw()
    raf = requestAnimationFrame(frame)
  }

  function still() { // One settled frame, used when motion is off.
    settle(1)
    cur.amp = rhythms[state.rhythm][1]
    draw()
  }

  function run() {
    cancelAnimationFrame(raf)
    if (document.hidden || !visible) return
    if (state.paused) return still()
    last = performance.now()
    raf = requestAnimationFrame(frame)
  }

  function resize() {
    const dpr = min(devicePixelRatio || 1, detail < 0.6 ? 1 : 2)
    w = canvas.clientWidth
    h = canvas.clientHeight
    canvas.width = w * dpr
    canvas.height = h * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    rows = floor((w < 700 ? 22 : 34) * detail)
    cols = floor((w < 700 ? 90 : 190) * detail ** 0.4)
    if (state.paused) still()
  }

  const move = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    const box = canvas.getBoundingClientRect()
    pointer.x = e.clientX - box.left
    pointer.y = e.clientY - box.top
  }
  const scroll = () => { if (visible && state.paused && !calm.matches) draw() }
  const leave = () => { pointer.x = pointer.y = -999 }
  const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; run() })
  seen.observe(canvas)
  addEventListener('resize', resize)
  addEventListener('scroll', scroll, { passive: true })
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointerleave', leave)
  document.addEventListener('visibilitychange', run)
  resize()

  return {
    set(next: Partial<typeof state>) {
      Object.assign(state, next)
      left = PLAY_MS
      if ('paused' in next) run()
      else if (state.paused) still()
    },
    destroy() {
      cancelAnimationFrame(raf)
      seen.disconnect()
      removeEventListener('resize', resize)
      removeEventListener('scroll', scroll)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerleave', leave)
      document.removeEventListener('visibilitychange', run)
    },
  }
}
