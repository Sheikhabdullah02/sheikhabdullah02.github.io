// The pictures on the hero's six displays. Each has its own canvas, so each can move and light up by itself.
import { CanvasTexture, SRGBColorSpace } from 'three'

import type { Item } from '../hero-topics'

const RED = '#F2351F', IVORY = '#F6F3E6', SAGE = '#8FC4AE'
const W = 960, H = 500, L = 52, R = W - 52
type C = CanvasRenderingContext2D
const { sin, exp, PI } = Math

const line = (c: C, col: string, w: number, pts: [number, number][]) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke() }
const dot = (c: C, col: string, x: number, y: number, r: number) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 2 * PI); c.fill() }
const say = (c: C, col: string, size: number, text: string, x: number, y: number, weight = 700) => { c.fillStyle = col; c.font = `${weight} ${size}px "Manrope Variable", Manrope, sans-serif`; c.fillText(text, x, y) }
const wave = (c: C, col: string, x0: number, x1: number, y: number, f: (u: number) => number, w: number) => line(c, col, w, Array.from({ length: 161 }, (_, i) => [x0 + ((x1 - x0) * i) / 160, y - f(i / 160)]))

/** One picture for each display. The number and its few words stand on the left. */
const draw: Record<string, (c: C, t: number) => void> = {
  sec(c, t) {
    for (let i = 0; i < 24; i++) { const x = 540 + (i % 6) * 62, y = 190 + ((i / 6) | 0) * 62, hot = [4, 13, 20].includes(i); c.globalAlpha = hot ? 1 : Math.abs(((t * 4) % 30) - i) < 1.5 ? 0.9 : 0.35; c.fillStyle = hot ? RED : SAGE; c.fillRect(x, y, 46, 46) }
    c.globalAlpha = 1
  },
  sw(c, t) {
    const k = (t * 0.35) % 1
    ;[0, 1, 2].forEach((i) => { const x = 560 + i * 34, y = 356 - i * 78, p: [number, number][] = [[x, y], [x + 190, y - 34], [x + 290, y + 14], [x + 96, y + 50], [x, y]]; c.fillStyle = i === 1 ? RED : SAGE; c.globalAlpha = i === 1 ? 0.9 : 0.28; c.beginPath(); p.forEach(([a, b]) => c.lineTo(a, b)); c.fill(); c.globalAlpha = 1; line(c, i === 1 ? RED : IVORY, 4, p) })
    dot(c, IVORY, 700 + k * 68, 366 - k * 156, 10)
  },
  ai(c, t) {
    const cols = [[215, 300, 385], [175, 258, 342, 425], [258, 342]], x = [560, 720, 880], k = (t * 0.6) % 1, n = (t * 0.6) | 0
    ;[0, 1].forEach((s) => cols[s].forEach((a) => cols[s + 1].forEach((b) => { c.globalAlpha = 0.45; line(c, SAGE, 3, [[x[s], a], [x[s + 1], b]]) }))); c.globalAlpha = 1
    const p: [number, number][] = [[x[0], cols[0][n % 3]], [x[1], cols[1][(n * 3 + 1) % 4]], [x[2], cols[2][n % 2]]]; line(c, RED, 6, p)
    cols.forEach((col, i) => col.forEach((y) => dot(c, p[i][1] === y ? RED : IVORY, x[i], y, 15)))
    const s = k < 0.5 ? 0 : 1, u = (k * 2) % 1; dot(c, IVORY, p[s][0] + (p[s + 1][0] - p[s][0]) * u, p[s][1] + (p[s + 1][1] - p[s][1]) * u, 9)
  },
  eeg(c, t) {
    const at = 0.55 + 0.12 * sin(t * 0.3), f = (u: number) => 26 * sin(u * 21 - t * 1.4) + 12 * sin(u * 47 + t) + 70 * exp(-((u - at) ** 2) / 0.0035) * sin(u * 330 - t * 6)
    wave(c, SAGE, 500, R, 225, (u) => 22 * sin(u * 26 - t * 1.6) + 8 * sin(u * 61), 5); wave(c, IVORY, 500, R, 360, f, 5)
    c.save(); c.beginPath(); c.rect(500 + (R - 500) * (at - 0.1), 260, (R - 500) * 0.2, 200); c.clip(); wave(c, RED, 500, R, 360, f, 7); c.restore()
  },
  iot(c, t) { c.globalAlpha = 0.4; line(c, SAGE, 3, [[500, 305], [R, 305]]); c.globalAlpha = 1; wave(c, IVORY, 500, R, 305, (u) => 105 * sin(12.5 * u - t * 1.6), 7); wave(c, RED, 500, R, 305, (u) => 66 * sin(12.5 * u - t * 1.6 - 0.7), 7) },
  cloud(c, t) {
    const k = (t * 0.45) % 1, at: [number, number][] = [[720, 200], [575, 385], [865, 385]]
    line(c, SAGE, 4, [at[1], at[0], at[2]]); at.forEach(([x, y], i) => { c.fillStyle = i ? '#123d32' : RED; c.fillRect(x - 58, y - 42, 116, 84); c.strokeStyle = i ? IVORY : RED; c.lineWidth = 5; c.strokeRect(x - 58, y - 42, 116, 84); line(c, IVORY, 6, [[x - 32, y - 12], [x + 14, y - 12]]); line(c, IVORY, 6, [[x - 32, y + 14], [x + 14, y + 14]]); dot(c, IVORY, x + 34, y - 12, 6); dot(c, IVORY, x + 34, y + 14, 6) })
    ;[1, 2].forEach((i) => dot(c, RED, 720 + (at[i][0] - 720) * k, 200 + 185 * k, 10))
  },
}
const facts: Record<string, [string, string]> = { sec: ['82%', 'on a harder test'], sw: ['109', 'pages, live'], ai: ['82.9%', 'not 99.5%'], eeg: ['30', 'sleep recordings'], iot: ['189 V', 'still to calibrate'], cloud: ['3.44×', 'faster on three'] }

/** `small` is for phones, where a drawing would be too fine to read. */
export function display({ id, name }: Item, small: boolean) {
  const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H
  const c = canvas.getContext('2d')!, [big, words] = facts[id]; c.lineJoin = c.lineCap = 'round'
  const map = new CanvasTexture(canvas); map.colorSpace = SRGBColorSpace; map.anisotropy = 8
  return {
    map,
    draw(t: number) {
      c.clearRect(0, 0, W, H)
      const glass = c.createLinearGradient(0, 0, W, H); glass.addColorStop(0, 'rgba(34,96,79,.82)'); glass.addColorStop(0.45, 'rgba(12,48,39,.82)'); glass.addColorStop(1, 'rgba(7,30,24,.86)'); c.fillStyle = glass; c.fillRect(0, 0, W, H)
      c.strokeStyle = 'rgba(230,225,198,.55)'; c.lineWidth = 5; c.strokeRect(2.5, 2.5, W - 5, H - 5)
      if (small) { say(c, IVORY, 104, name, L, 170); say(c, IVORY, 190, big, L, 400, 800) }
      else { say(c, IVORY, 60, name, L, 104); draw[id](c, t); say(c, IVORY, 128, big, L, 340, 800); say(c, SAGE, 46, words, L, 420, 600) }
      map.needsUpdate = true
    },
  }
}
