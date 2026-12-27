// Shared materials and shapes, so every model looks made in the same workshop.
import { BoxGeometry, BufferGeometry, CatmullRomCurve3, Color, CylinderGeometry, ExtrudeGeometry, Group, InstancedMesh, LatheGeometry, Matrix4, Mesh, MeshStandardMaterial, Quaternion, Shape, SphereGeometry, TubeGeometry, Vector2, Vector3, type Curve, type Material, type Object3D } from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

const matte = (color: string, roughness = 0.72, metalness = 0) => () => new MeshStandardMaterial({ color, roughness, metalness })
export const ivory = matte('#e6dac8'), clay = matte('#a1451f', 0.62), orange = matte('#bd5226', 0.55), forest = matte('#2f4c41', 0.55),
  coal = matte('#282c2a', 0.42, 0.55), copper = matte('#c07048', 0.32, 1), bronze = matte('#8f6c49', 0.36, 1), steel = matte('#b8b1a5', 0.38, 1), pale = matte('#fff8ee', 0.6)

export const v = (x: number, y: number, z: number) => new Vector3(x, y, z)
/** Where a numbered label points, measured from the part. */
export const label = <T extends Object3D>(o: T, x: number, y: number, z: number) => { o.userData.label = v(x, y, z); return o }
export const group = (...items: Object3D[]) => { const g = new Group(); if (items.length) g.add(...items); return g }
export const at = <T extends Object3D>(o: T, x: number, y: number, z: number) => { o.position.set(x, y, z); return o }
const mesh = (g: BufferGeometry, m: Material) => new Mesh(g, m)

export const box = (w: number, h: number, d: number, m: Material, r = 0.04) => mesh(r ? new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1)) : new BoxGeometry(w, h, d), m)
export const ball = (r: number, m: Material) => mesh(new SphereGeometry(r, 40, 28), m)
export const rod = (a: Vector3, b: Vector3, r: number, m: Material) => {
  const o = mesh(new CylinderGeometry(r, r, 1, 12), m)
  lay(o, a, b)
  return o
}
/** Puts a one-unit rod between two points. */
export function lay(o: Object3D, a: Vector3, b: Vector3) {
  o.position.copy(a).lerp(b, 0.5)
  o.scale.set(1, Math.max(a.distanceTo(b), 0.0001), 1)
  o.quaternion.setFromUnitVectors(UP, DIR.copy(b).sub(a).normalize())
}
const UP = v(0, 1, 0), DIR = v(0, 0, 0)

/** A turned part: points are [radius, height] around the outline. */
export const lathe = (points: [number, number][], m: Material, n = 96) => mesh(new LatheGeometry(points.map(([x, y]) => new Vector2(x, y)), n), m)
/** A disc with softened edges. */
export function disc(r: number, h: number, m: Material, b = 0.02, n = 64) {
  const y = h / 2
  return lathe([[0, -y], [r - b, -y], [r - b * 0.3, -y + b * 0.3], [r, -y + b], [r, y - b], [r - b * 0.3, y - b * 0.3], [r - b, y], [0, y]], m, n)
}
/** A flat ring with softened edges. */
export function ring(inner: number, outer: number, h: number, m: Material, b = 0.012) {
  const y = h / 2
  return lathe([[inner, -y + b], [inner + b, -y], [outer - b, -y], [outer, -y + b], [outer, y - b], [outer - b, y], [inner + b, y], [inner, y - b], [inner, -y + b]], m, 128)
}
export const extrude = (shape: Shape, depth: number, m: Material, bevel = 0.02) => {
  const g = new ExtrudeGeometry(shape, { depth: depth - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 32 })
  g.translate(0, 0, -(depth / 2 - bevel))
  g.rotateX(-Math.PI / 2)
  return mesh(g, m)
}
export const curve = (...points: Vector3[]) => new CatmullRomCurve3(points, false, 'catmullrom', 0.4)
export const tube = (c: Curve<Vector3>, r: number, m: Material, n = 60) => mesh(new TubeGeometry(c, n, r, 10), m)

const M = new Matrix4(), Q = new Quaternion(), S = v(1, 1, 1), NONE = new Quaternion()
/** Many copies of one shape, drawn in a single call. */
export class Copies extends InstancedMesh {
  constructor(g: BufferGeometry, m: Material, n: number, color = '#ffffff') {
    super(g, m, n)
    this.frustumCulled = false
    for (let i = 0; i < n; i++) this.setColorAt(i, new Color(color))
  }
  put(i: number, p: Vector3, size = 1) {
    this.setMatrixAt(i, M.compose(p, NONE, S.setScalar(Math.max(size, 0.0001))))
    this.instanceMatrix.needsUpdate = true
  }
  link(i: number, a: Vector3, b: Vector3, r = 1) {
    Q.setFromUnitVectors(UP, DIR.copy(b).sub(a).normalize())
    this.setMatrixAt(i, M.compose(MID.copy(a).lerp(b, 0.5), Q, S.set(Math.max(r, 0.0001), Math.max(a.distanceTo(b), 0.0001), Math.max(r, 0.0001))))
    this.instanceMatrix.needsUpdate = true
  }
  tint(i: number, c: Color) {
    this.setColorAt(i, c)
    this.instanceColor!.needsUpdate = true
  }
}
const MID = v(0, 0, 0)
export const balls = (r: number, m: Material, n: number, color?: string) => new Copies(new SphereGeometry(r, 24, 16), m, n, color)
export const rods = (r: number, m: Material, n: number, color?: string) => new Copies(new CylinderGeometry(r, r, 1, 8), m, n, color)
