// Shared materials and shapes, so every model looks made in the same workshop.
import { BoxGeometry, BufferGeometry, CanvasTexture, CatmullRomCurve3, Color, CylinderGeometry, ExtrudeGeometry, Group, InstancedMesh, LatheGeometry, Matrix4, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, Quaternion, Shape, SphereGeometry, SRGBColorSpace, TubeGeometry, Vector2, Vector3, type Curve, type Material, type Object3D } from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

// Every surface has fine detail, calculated in the model's own units, so a small part and a large one match in scale.
const NOISE = `varying vec3 vAt;
float hash(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float grain(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z); }`
type Finish = { at: string; bump: number; vary: number; clearcoat?: number; sheen?: number; clearcoatRoughness?: number }
const finishes = {
  moulded: { at: 'vAt*85.', bump: 0.0016, vary: 0.12 }, // Injection-moulded plastic: a fine, even texture.
  painted: { at: 'vAt*38.', bump: 0.0011, vary: 0.08, clearcoat: 0.55, clearcoatRoughness: 0.28 }, // Lacquer over metal: a hard clear layer.
  brushed: { at: 'vec3(vAt.x*4.,vAt.y*190.,vAt.z*190.)', bump: 0.0007, vary: 0.3 }, // Lines left by a brush.
  turned: { at: 'vec3(length(vAt.xz)*190.,vAt.y*190.,1.)', bump: 0.0007, vary: 0.3 }, // Rings left by a lathe.
  rubber: { at: 'vAt*120.', bump: 0.002, vary: 0.06, sheen: 0.35 },
  paper: { at: 'vAt*vec3(60.,60.,60.)', bump: 0.0009, vary: 0.05, sheen: 0.2 },
} satisfies Record<string, Finish>
export function finish<T extends MeshStandardMaterial>(m: T, kind: keyof typeof finishes) {
  const f: Finish = finishes[kind]
  m.customProgramCacheKey = () => kind
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt=position;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${NOISE}`)
      // Detail smaller than a pixel fades out, so nothing shimmers.
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\nvec3 q=${f.at}; float seen=1.-smoothstep(.35,1.1,length(fwidth(q))), fine=mix(.5,grain(q),seen);\nroughnessFactor=clamp(roughnessFactor+(fine-.5)*${f.vary.toFixed(3)}+(grain(vAt*3.1)-.5)*.1,.06,1.);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n{ vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition),c=cross(b,normal),d=cross(normal,a); float e=dot(a,c)*faceDirection; vec2 h=vec2(dFdx(fine),dFdy(fine))*${f.bump.toFixed(5)}*seen; normal=normalize(abs(e)*normal-sign(e)*(h.x*c+h.y*d)); }`)
  }
  return m
}
const made = (color: string, roughness: number, metalness: number, kind: keyof typeof finishes) => () => {
  const { clearcoat, clearcoatRoughness, sheen } = finishes[kind] as Finish
  return finish(clearcoat || sheen ? new MeshPhysicalMaterial({ color, roughness, metalness, clearcoat, clearcoatRoughness, sheen, sheenRoughness: 0.6 }) : new MeshStandardMaterial({ color, roughness, metalness }), kind)
}
export const ivory = made('#E6E1C6', 0.55, 0, 'moulded'), clay = made('#1f6350', 0.5, 0, 'painted'), orange = made('#F2351F', 0.45, 0, 'painted'), forest = made('#0F4A3C', 0.45, 0, 'painted'),
  coal = made('#14231e', 0.6, 0.1, 'moulded'), rubber = made('#12201b', 0.85, 0, 'rubber'), copper = made('#5f8f7e', 0.34, 1, 'brushed'), bronze = made('#a9ae97', 0.42, 1, 'brushed'), steel = made('#c3c6bb', 0.33, 1, 'brushed'), gold = made('#ead08a', 0.42, 1, 'brushed'),
  pale = made('#f7f5ea', 0.8, 0, 'paper')

/** Text or a picture on a part, drawn on a canvas. */
export function print(w: number, h: number, back: string, draw: (c: CanvasRenderingContext2D) => void, glow = 0) {
  const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h
  const c = canvas.getContext('2d')!; c.fillStyle = back; c.fillRect(0, 0, w, h); draw(c)
  const map = new CanvasTexture(canvas); map.colorSpace = SRGBColorSpace; map.anisotropy = 8
  return new MeshStandardMaterial({ map, roughness: 0.6, ...(glow && { emissive: '#ffffff', emissiveMap: map, emissiveIntensity: glow }) })
}
export const say = (c: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, color: string, align: CanvasTextAlign = 'center') => { c.font = `800 ${size}px 'Manrope Variable', sans-serif`; c.textAlign = align; c.fillStyle = color; c.fillText(text, x, y) }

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
export const lathe = (points: [number, number][], m: Material, n = 96) => mesh(new LatheGeometry(points.map(([x, y]) => new Vector2(x, y)), n), m instanceof MeshStandardMaterial && m.metalness === 1 ? finish(m, 'turned') : m)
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

/** Many equal parts, each standing at its own place. */
export const many = (g: BufferGeometry, m: Material, spots: Vector3[]) => { const c = new Copies(g, m, spots.length); spots.forEach((p, i) => c.put(i, p)); return c }
/** A printed face lying flat on top of a part. */
export const sheet = (w: number, d: number, m: Material) => { const o = mesh(new PlaneGeometry(w, d), m); o.rotation.x = -Math.PI / 2; return o }
/** A coil spring one unit tall, standing on its base. */
export const coil = (r: number, wire: number, turns: number, m: Material) => mesh(new TubeGeometry(new CatmullRomCurve3(Array.from({ length: turns * 12 + 1 }, (_, i) => v(Math.cos((i / 6) * Math.PI) * r, i / (turns * 12), Math.sin((i / 6) * Math.PI) * r))), turns * 16, wire, 7), m)
/** A bolt with a six-sided socket. */
export const bolt = (r: number, h: number, m: Material = steel()) => group(disc(r, h, m, r * 0.18, 32), at(mesh(new CylinderGeometry(r * 0.52, r * 0.52, 0.004, 6), coal()), 0, h / 2, 0))
