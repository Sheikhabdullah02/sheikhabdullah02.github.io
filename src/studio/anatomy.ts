import { BufferAttribute, BufferGeometry, Color, Mesh, MeshStandardMaterial } from 'three'

export type Anatomy = readonly [right: Mesh, left: Mesh, lower: Mesh]

/** The real shape of a human brain, from the Colin 27 reference brain. How the file was made: scripts/brain.py. */
export async function anatomy(narrow: boolean): Promise<Anatomy> {
  const file = await fetch(`./models/brain-${narrow ? 'phone' : 'wide'}.bin`)
  if (!file.ok) throw new Error(`brain model: ${file.status}`)
  const data = new DataView(await new Response(file.body!.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
  const skin = new MeshStandardMaterial({ vertexColors: true, roughness: 0.52, envMapIntensity: 0.8 }), top = new Color('#c9ab9b'), deep = new Color('#532a25'), c = new Color()
  let at = 0
  // Numbers are stored as differences, low bytes first and high bytes after them, because that compresses best.
  const byte = (i: number) => data.getUint8(at + i)
  const part = () => {
    const n = data.getUint32(at, true), m = data.getUint32(at + 4, true)
    at += 8
    const position = new Float32Array(n * 3), normal = new Int8Array(n * 3), color = new Float32Array(n * 3), index = new Uint16Array(m)
    // Millimetres, x right, y front, z up, become scene units with the face towards the viewer.
    for (const [axis, to, sign, middle] of [[0, 0, -1, 0], [1, 2, 1, -17], [2, 1, 1, 8]]) {
      for (let i = 0, sum = 0; i < n; i++) {
        sum += ((byte(axis * 2 * n + i) | (byte((axis * 2 + 1) * n + i) << 8)) << 16) >> 16
        position[i * 3 + to] = (sign * (sum / 200 - middle)) / 78
        normal[i * 3 + to] = sign * ((byte((6 + axis) * n + i) << 24) >> 24)
      }
    }
    // Deep folds are darker, as less light and more blood vessels are there.
    for (let i = 0; i < n; i++) c.lerpColors(top, deep, Math.min(1, Math.max(0, (byte(9 * n + i) / 255 - 0.16) / 0.46))).toArray(color, i * 3)
    at += 10 * n
    for (let i = 0, high = 0; i < m; i++) {
      index[i] = high - (byte(i) | (byte(m + i) << 8))
      if (index[i] === high) high++
    }
    at += 2 * m
    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(position, 3)).setAttribute('normal', new BufferAttribute(normal, 3, true)).setAttribute('color', new BufferAttribute(color, 3)).setIndex(new BufferAttribute(index, 1))
    return new Mesh(g, skin)
  }
  return [part(), part(), part()]
}
