// The signal field: rows of traces in 3D, drawn back to front so near rows hide far ones.
// All shapes are generated in the browser. None of it is recorded brain data.
export const modes = ['raw', 'wave', 'bands', 'peaks', 'year', 'pulse'] as const
export type Mode = (typeof modes)[number]
export const rhythms = { raw: [1, 1], alpha: [0.75, 1.1], beta: [2.4, 0.6], noise: [3, 1.2], flat: [0.6, 0.05] } as const
export type Rhythm = keyof typeof rhythms

const look: Record<Mode, { alpha: number; horizon: number }> = {
  raw: { alpha: 1, horizon: 0.5 },
  wave: { alpha: 0.42, horizon: 0.6 },
  bands: { alpha: 0.34, horizon: 0.5 },
  peaks: { alpha: 0.36, horizon: 0.58 },
  year: { alpha: 0.42, horizon: 0.56 },
  pulse: { alpha: 0.95, horizon: 0.6 },
}
const { sin, cos, exp, abs, max, min, floor } = Math
const mix = (a: number, b: number, k: number) => a + (b - a) * k

export type Field = ReturnType<typeof createField>

export function createField(canvas: HTMLCanvasElement, bandCount: number, peakCount: number) {
  const ctx = canvas.getContext('2d')!
  const weights: number[] = modes.map((_, i) => (i ? 0 : 1))
  const state = { mode: 'raw' as Mode, focus: -1, rhythm: 'raw' as Rhythm, year: [] as number[], yaw: 0, paused: false }
  const cur = { alpha: 1, horizon: 0.5, yaw: 0, freq: 1, amp: 0, focus: 0 }
  const pointer = { x: -999, y: -999 }
  let w = 0, h = 0, rows = 0, cols = 0, t = 0, last = 0, raf = 0, shown = -1, detail = 1, pace = 16

  function height(m: number, u: number, v: number, r: number) {
    switch (modes[m]) {
      case 'raw': {
        const e = 0.12 + exp(-((u - 0.22) ** 2) * 7)
        const f = cur.freq
        return e * cur.amp * abs(sin(u * 11 * f + r * 1.7 + t * 0.9) * 0.45 + sin(u * 27 * f - t * 1.3 + r * 4.1) * 0.32 + sin(u * 61 * f + t * 2 + r * 2.3) * 0.2)
      }
      case 'wave': return 0.3 + 0.28 * sin(u * 4 + v * 3 + t * 0.6)
      case 'bands': {
        const b = min(bandCount - 1, floor(v * bandCount))
        return (0.16 + 0.14 * sin(u * (3 + b * 5) + t * (0.6 + b * 0.25))) * (b === shown ? 1 + 1.8 * cur.focus : 1)
      }
      case 'peaks': {
        let s = 0.03
        for (let i = 0; i < peakCount; i++) {
          const du = u - mix(-0.8, 0.8, i / (peakCount - 1)), dv = v - (0.35 + 0.3 * sin(i * 2.4))
          s += (0.32 + (i === shown ? 0.55 * cur.focus : 0)) * exp(-du * du * 90 - dv * dv * 22)
        }
        return s
      }
      case 'year': {
        const week = min(52, floor(((u + 1) / 2) * 53)), day = min(6, floor(v * 7))
        return 0.03 + 0.5 * (state.year[week * 7 + day] ?? 0) / 4
      }
      case 'pulse': {
        const d = u - (((t * 0.28 + v * 0.25) % 2.4) - 1.2)
        return 0.02 + 0.85 * exp(-d * d * 900) - 0.16 * exp(-((d + 0.05) ** 2) * 1600)
      }
    }
  }

  function draw() {
    ctx.clearRect(0, 0, w, h)
    const f = max(w * 0.62, 420), sinY = sin(cur.yaw), cosY = cos(cur.yaw)
    ctx.lineJoin = 'round'
    for (let r = 0; r < rows; r++) {
      const v = r / (rows - 1)
      ctx.beginPath()
      let x0 = 0, x1 = 0
      const Z = mix(1.7, -1.7, v)
      // Near rows only span what the camera sees, so their detail is not wasted off screen.
      const span = min(2.6, (0.75 * w * (3 + Z)) / f + abs(sinY) * 1.6)
      for (let c = 0; c <= cols; c++) {
        const X = ((c / cols) * 2 - 1) * span, u = X / 2.6
        let y = 0
        for (let m = 0; m < modes.length; m++) if (weights[m] > 0.005) y += weights[m] * height(m, u, v, r)!
        const z = 3 + X * sinY + Z * cosY
        const sx = w / 2 + (f * (X * cosY - Z * sinY)) / z
        const base = h * cur.horizon + (f * 0.62) / z - f * 0.13
        const dx = (sx - pointer.x) / 90, dy = (base - pointer.y - 30) / 80
        const near = dx * dx + dy * dy
        const sy = base - (f * y * 0.8) / z - (near < 6 ? 46 * exp(-near) * (0.7 + 0.3 * sin(sx * 0.09 - t * 6)) : 0)
        if (c) ctx.lineTo(sx, sy)
        else { ctx.moveTo(sx, sy); x0 = sx }
        x1 = sx
      }
      // Teal in front, electric blue at the back.
      const colour = `rgba(${mix(70, 45, v) | 0},${mix(120, 230, v) | 0},${mix(255, 210, v) | 0},`
      ctx.strokeStyle = colour + mix(0.22, 0.95, v) + ')'
      ctx.lineWidth = mix(0.8, 1.7, v)
      ctx.stroke()
      ctx.lineTo(x1, h + 4)
      ctx.lineTo(x0, h + 4)
      ctx.closePath()
      ctx.fillStyle = 'rgba(5,11,22,0.88)'
      ctx.fill()
    }
    canvas.style.opacity = String(cur.alpha)
  }

  function settle(k: number) {
    const target = look[state.mode], [freq, amp] = rhythms[state.rhythm]
    modes.forEach((m, i) => { weights[i] = mix(weights[i], m === state.mode ? 1 : 0, k) })
    cur.alpha = mix(cur.alpha, target.alpha, k)
    cur.horizon = mix(cur.horizon, target.horizon, k)
    cur.yaw = mix(cur.yaw, state.yaw, k)
    cur.freq = mix(cur.freq, freq, k)
    cur.amp = mix(cur.amp, amp, k * 0.6)
    if (state.focus !== shown && cur.focus < 0.05) shown = state.focus
    cur.focus = mix(cur.focus, state.focus === shown && shown >= 0 ? 1 : 0, min(1, k * 2.5))
  }

  function frame(now: number) {
    const dt = min(0.05, (now - last) / 1000)
    last = now
    t += dt
    // Slow devices get fewer lines, so the motion stays smooth.
    pace = mix(pace, dt * 1000, 0.08)
    if (pace > 26 && detail > 0.35) { detail *= 0.75; pace = 16; resize() }
    settle(1 - exp(-dt * 3.2))
    draw()
    raf = requestAnimationFrame(frame)
  }

  function still() { // One settled frame, used when motion is off.
    cur.amp = rhythms[state.rhythm][1]
    shown = state.focus
    settle(1)
    cur.amp = rhythms[state.rhythm][1]
    draw()
  }

  function run() {
    cancelAnimationFrame(raf)
    if (document.hidden) return
    if (state.paused) return still()
    last = performance.now()
    raf = requestAnimationFrame(frame)
  }

  function resize() {
    const dpr = min(devicePixelRatio || 1, detail < 0.6 ? 1 : 1.5)
    w = innerWidth
    h = canvas.clientHeight
    canvas.width = w * dpr
    canvas.height = h * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    rows = floor((w < 700 ? 28 : 42) * detail)
    cols = floor((w < 700 ? 90 : 190) * detail ** 0.4)
    if (state.paused) still()
  }

  const move = (e: PointerEvent) => { if (e.pointerType === 'mouse') { pointer.x = e.clientX; pointer.y = e.clientY } }
  const leave = () => { pointer.x = pointer.y = -999 }
  addEventListener('resize', resize)
  addEventListener('pointermove', move)
  document.documentElement.addEventListener('pointerleave', leave)
  document.addEventListener('visibilitychange', run)
  resize()

  return {
    set(next: Partial<typeof state>) {
      Object.assign(state, next)
      if ('paused' in next) run()
      else if (state.paused) still()
    },
    destroy() {
      cancelAnimationFrame(raf)
      removeEventListener('resize', resize)
      removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', leave)
      document.removeEventListener('visibilitychange', run)
    },
  }
}
