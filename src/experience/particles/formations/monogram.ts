import { FormationPoints, PointKind, seededRandom, type FormationContext } from './types'

type Vec2 = [number, number]
type Vec3 = [number, number, number]

/**
 * The "ZM" ligature monogram, measured from the brand artwork (pixel units, y-down, ~410 px tall).
 *
 * Every stroke has the same width and every pair of parallel lines the same gap (50 px):
 *  - Z: line A carries the top bar at cap height, line B the bottom bar on the baseline;
 *    both diagonals are parallel and the bar ends are cut flush.
 *  - M: no left leg. Its double V (lines C and D) starts against a virtual third line parallel
 *    to the Z diagonal (so the left ends are cut at the Z's angle), rises to a sharp peak /
 *    inner corner and drops into two right legs that end on the Z's baseline.
 */
const STROKE_HALF_WIDTH = 15
const STROKE_HALF_DEPTH = 19

/** dx/dy shared by every Z diagonal */
const Z_SLOPE = -0.785
const zDiagonalX = (centerAt450: number, y: number) => centerAt450 + Z_SLOPE * (y - 450)

/** Left edge of the mark: both top bars start here */
const MARK_LEFT = 704
const Z_LINE_A: Vec2[] = [
  [MARK_LEFT, 370.5],
  [zDiagonalX(998, 370.5), 370.5],
  [zDiagonalX(998, 691), 691],
  [1070, 691],
]
/** Line B's bottom-left corner is cut flush with the mark's left edge (as in the artwork) */
const B_CLIP_X = MARK_LEFT + STROKE_HALF_WIDTH
const Z_LINE_B: Vec2[] = [
  [MARK_LEFT, 420.5],
  [zDiagonalX(933.5, 420.5), 420.5],
  [B_CLIP_X, 450 + (B_CLIP_X - 933.5) / Z_SLOPE],
  [B_CLIP_X, 741],
  [1070, 741],
]

/** dx/dy of the M's V arms: left arm runs down-right, right arm up-right */
const LEFT_ARM_SLOPE = 1.06
const RIGHT_ARM_SLOPE = -1.1
/** The V's left arms are cut by the left edge of a virtual diagonal one gap right of Z line A */
const CUT_CENTER_AT_450 = 1042
const CUT_DIRECTION: Vec2 = [Z_SLOPE, 1]
const BASELINE = 756

/** Where a V's left-arm centre-line meets the cut line */
function vStart(apex: Vec2): Vec2 {
  const y =
    (CUT_CENTER_AT_450 - 450 * Z_SLOPE - apex[0] + LEFT_ARM_SLOPE * apex[1]) /
    (LEFT_ARM_SLOPE - Z_SLOPE)
  return [apex[0] + LEFT_ARM_SLOPE * (y - apex[1]), y]
}

/** Where a V's right arm meets its vertical leg */
function legCorner(apex: Vec2, legX: number): Vec2 {
  return [legX, apex[1] + (legX - apex[0]) / RIGHT_ARM_SLOPE]
}

const M_APEX_C: Vec2 = [1053.5, 586.2]
const M_APEX_D: Vec2 = [1053.6, 653.6]
const M_LINE_C: Vec2[] = [vStart(M_APEX_C), M_APEX_C, legCorner(M_APEX_C, 1280.5), [1280.5, BASELINE]]
const M_LINE_D: Vec2[] = [vStart(M_APEX_D), M_APEX_D, legCorner(M_APEX_D, 1229.5), [1229.5, BASELINE]]

/** Specular flare points on the metal (as in the artwork), drawn as small violet-white sparkles */
const FLARES: Vec2[] = [
  [945, 357],
  [1288, 575],
  [925, 678],
]

/** Artwork px → local units: centred on the mark, y-up, total height = 2 */
const ART_BOUNDS = { left: MARK_LEFT, right: 1295.5, top: 345.9, bottom: BASELINE }
const ART_CENTER: Vec2 = [
  (ART_BOUNDS.left + ART_BOUNDS.right) / 2,
  (ART_BOUNDS.top + ART_BOUNDS.bottom) / 2,
]
const ART_SCALE = 2 / (ART_BOUNDS.bottom - ART_BOUNDS.top)

interface StrokeEnds {
  /** Extend open ends by the half width (SVG square caps); otherwise ends are cut flush */
  squareCaps?: boolean
  /** Cut the start of the stroke along this direction instead of perpendicular to it */
  startCut?: Vec2
}

interface Edge {
  a: Vec3
  b: Vec3
  /** Draw-order parameter [0..1] at each end */
  pa: number
  pb: number
  /** Brightness of the particles on this edge */
  role: number
  /** Relative particle density */
  weight: number
}

interface Quad {
  corners: [Vec3, Vec3, Vec3, Vec3]
  pa: number
  pb: number
  role: number
  weight: number
}

/**
 * Front face = the bright polished metal of the artwork; back and sides stay dim so the
 * extrusion adds depth without turning each bar into four equally bright lines.
 */
const FRONT_EDGE = { role: 0.92, weight: 1.35 }
const BACK_EDGE = { role: 0.4, weight: 0.55 }
const CREASE = { role: 0.5, weight: 0.8 }
const FRONT_FACE = { role: 0.44, weight: 1.7 }
const BACK_FACE = { role: 0.18, weight: 0.4 }
const SIDE_FACE = { role: 0.24, weight: 0.6 }

function toLocal(p: Vec2, z: number): Vec3 {
  return [(p[0] - ART_CENTER[0]) * ART_SCALE, -(p[1] - ART_CENTER[1]) * ART_SCALE, z * ART_SCALE]
}

function len3(a: Vec3, b: Vec3): number {
  return Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])
}

function lerp3(a: Vec3, b: Vec3, t: number): Vec3 {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
}

function intersectLines(p: Vec2, d: Vec2, q: Vec2, e: Vec2): Vec2 {
  const denom = d[0] * e[1] - d[1] * e[0]
  if (Math.abs(denom) < 1e-9) return p
  const t = ((q[0] - p[0]) * e[1] - (q[1] - p[1]) * e[0]) / denom
  return [p[0] + d[0] * t, p[1] + d[1] * t]
}

/** Offsets a polyline by ±halfWidth with miter joins, returning both outline sides */
function offsetPolyline(
  path: Vec2[],
  halfWidth: number,
  ends: StrokeEnds = {},
): { left: Vec2[]; right: Vec2[] } {
  const dirs: Vec2[] = []
  for (let i = 0; i < path.length - 1; i++) {
    const dx = path[i + 1][0] - path[i][0]
    const dy = path[i + 1][1] - path[i][1]
    const l = Math.hypot(dx, dy) || 1
    dirs.push([dx / l, dy / l])
  }
  const normal = (d: Vec2): Vec2 => [-d[1], d[0]]

  const left: Vec2[] = []
  const right: Vec2[] = []
  for (let i = 0; i < path.length; i++) {
    const p = path[i]
    const isStart = i === 0
    const isEnd = i === path.length - 1

    if (isStart && ends.startCut) {
      const d = dirs[0]
      const n = normal(d)
      const l0: Vec2 = [p[0] + n[0] * halfWidth, p[1] + n[1] * halfWidth]
      const r0: Vec2 = [p[0] - n[0] * halfWidth, p[1] - n[1] * halfWidth]
      left.push(intersectLines(l0, d, p, ends.startCut))
      right.push(intersectLines(r0, d, p, ends.startCut))
      continue
    }

    let base: Vec2 = p
    let offset: Vec2
    if (isStart || isEnd) {
      const d = isStart ? dirs[0] : dirs[dirs.length - 1]
      if (ends.squareCaps) {
        const capSign = isStart ? -1 : 1
        base = [p[0] + d[0] * halfWidth * capSign, p[1] + d[1] * halfWidth * capSign]
      }
      const n = normal(d)
      offset = [n[0] * halfWidth, n[1] * halfWidth]
    } else {
      const n0 = normal(dirs[i - 1])
      const n1 = normal(dirs[i])
      const mx = n0[0] + n1[0]
      const my = n0[1] + n1[1]
      const ml = Math.hypot(mx, my) || 1
      const miter: Vec2 = [mx / ml, my / ml]
      const miterLength = halfWidth / Math.max(0.2, miter[0] * n1[0] + miter[1] * n1[1])
      offset = [miter[0] * miterLength, miter[1] * miterLength]
    }

    left.push([base[0] + offset[0], base[1] + offset[1]])
    right.push([base[0] - offset[0], base[1] - offset[1]])
  }
  return { left, right }
}

/** Builds the wireframe edges and surface quads of one extruded stroke */
function buildStroke(
  path: Vec2[],
  halfWidth: number,
  halfDepth: number,
  paramRange: [number, number],
  ends: StrokeEnds = {},
) {
  const { left, right } = offsetPolyline(path, halfWidth, ends)

  const centerLengths = [0]
  for (let i = 1; i < path.length; i++) {
    centerLengths.push(
      centerLengths[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]),
    )
  }
  const total = centerLengths[centerLengths.length - 1]
  const param = (i: number) =>
    paramRange[0] + (paramRange[1] - paramRange[0]) * (centerLengths[i] / total)

  const edges: Edge[] = []
  const quads: Quad[] = []
  const zf = halfDepth
  const zb = -halfDepth

  for (let i = 0; i < path.length - 1; i++) {
    const pa = param(i)
    const pb = param(i + 1)
    const lf0 = toLocal(left[i], zf)
    const lf1 = toLocal(left[i + 1], zf)
    const lb0 = toLocal(left[i], zb)
    const lb1 = toLocal(left[i + 1], zb)
    const rf0 = toLocal(right[i], zf)
    const rf1 = toLocal(right[i + 1], zf)
    const rb0 = toLocal(right[i], zb)
    const rb1 = toLocal(right[i + 1], zb)

    // Four long silhouette edges of the bar
    edges.push({ a: lf0, b: lf1, pa, pb, ...FRONT_EDGE })
    edges.push({ a: lb0, b: lb1, pa, pb, ...BACK_EDGE })
    edges.push({ a: rf0, b: rf1, pa, pb, ...FRONT_EDGE })
    edges.push({ a: rb0, b: rb1, pa, pb, ...BACK_EDGE })

    // Surfaces: front, back and both sides
    quads.push({ corners: [lf0, lf1, rf1, rf0], pa, pb, ...FRONT_FACE })
    quads.push({ corners: [lb0, lb1, rb1, rb0], pa, pb, ...BACK_FACE })
    quads.push({ corners: [lf0, lf1, lb1, lb0], pa, pb, ...SIDE_FACE })
    quads.push({ corners: [rf0, rf1, rb1, rb0], pa, pb, ...SIDE_FACE })
  }

  // Depth creases at every outline vertex (joints + ends) give the extrusion its 3D read
  for (let i = 0; i < path.length; i++) {
    const p = param(i)
    edges.push({ a: toLocal(left[i], zf), b: toLocal(left[i], zb), pa: p, pb: p, ...CREASE })
    edges.push({ a: toLocal(right[i], zf), b: toLocal(right[i], zb), pa: p, pb: p, ...CREASE })
  }

  // End faces (flush, square or angled cut)
  for (const i of [0, path.length - 1]) {
    const p = param(i)
    const lf = toLocal(left[i], zf)
    const rf = toLocal(right[i], zf)
    const lb = toLocal(left[i], zb)
    const rb = toLocal(right[i], zb)
    edges.push({ a: lf, b: rf, pa: p, pb: p, ...FRONT_EDGE })
    edges.push({ a: lb, b: rb, pa: p, pb: p, ...BACK_EDGE })
    quads.push({ corners: [lf, rf, rb, lb], pa: p, pb: p, ...SIDE_FACE })
  }

  return { edges, quads, length: total }
}

function quadArea(q: Quad): number {
  const [a, b, c, d] = q.corners
  // Two-triangle approximation (planar quads)
  const tri = (p: Vec3, r: Vec3, s: Vec3) => {
    const ux = r[0] - p[0]
    const uy = r[1] - p[1]
    const uz = r[2] - p[2]
    const vx = s[0] - p[0]
    const vy = s[1] - p[1]
    const vz = s[2] - p[2]
    return 0.5 * Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx)
  }
  return tri(a, b, c) + tri(a, c, d)
}

/** Distributes `count` points (stratified) along a set of edges by length × density weight */
function sampleEdges(out: FormationPoints, edges: Edge[], count: number, seed: number): void {
  const lengths = edges.map((e) => len3(e.a, e.b) * e.weight)
  const total = lengths.reduce((s, l) => s + l, 0)
  let emitted = 0
  let carried = 0
  for (let e = 0; e < edges.length; e++) {
    const exact = (lengths[e] / total) * count + carried
    const n = e === edges.length - 1 ? count - emitted : Math.floor(exact)
    carried = exact - n
    const edge = edges[e]
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5 + (seededRandom(seed + emitted * 1.31) - 0.5) * 0.6) / n
      const p = lerp3(edge.a, edge.b, t)
      out.push(p[0], p[1], p[2], edge.role, PointKind.Rigid, edge.pa + (edge.pb - edge.pa) * t)
      emitted++
    }
  }
}

/** Distributes `count` points over a set of planar quads by area × density weight */
function sampleQuads(out: FormationPoints, quads: Quad[], count: number, seed: number): void {
  const areas = quads.map((q) => quadArea(q) * q.weight)
  const total = areas.reduce((s, a) => s + a, 0)
  let emitted = 0
  let carried = 0
  for (let q = 0; q < quads.length; q++) {
    const exact = (areas[q] / total) * count + carried
    const n = q === quads.length - 1 ? count - emitted : Math.floor(exact)
    carried = exact - n
    const [a, b, c, d] = quads[q].corners
    for (let k = 0; k < n; k++) {
      const u = seededRandom(seed + emitted * 2.17)
      const v = seededRandom(seed + emitted * 3.73 + 0.5)
      const p = lerp3(lerp3(a, b, u), lerp3(d, c, u), v)
      const quad = quads[q]
      out.push(p[0], p[1], p[2], quad.role, PointKind.Rigid, quad.pa + (quad.pb - quad.pa) * u)
      emitted++
    }
  }
}

/**
 * Flat outline polygons of the four strokes in artwork px (y-down), relative to the mark's
 * top-left corner. Used to generate the 2D `MonogramLogo` SVG from the same geometry.
 */
export function getMonogramOutlines(): { width: number; height: number; polygons: Vec2[][] } {
  const strokes: Array<[Vec2[], StrokeEnds]> = [
    [Z_LINE_A, {}],
    [Z_LINE_B, {}],
    [M_LINE_C, { startCut: CUT_DIRECTION }],
    [M_LINE_D, { startCut: CUT_DIRECTION }],
  ]
  const polygons = strokes.map(([path, ends]) => {
    const { left, right } = offsetPolyline(path, STROKE_HALF_WIDTH, ends)
    return [...left, ...right.reverse()].map(
      ([x, y]): Vec2 => [x - ART_BOUNDS.left, y - ART_BOUNDS.top],
    )
  })
  return {
    width: ART_BOUNDS.right - ART_BOUNDS.left,
    height: ART_BOUNDS.bottom - ART_BOUNDS.top,
    polygons,
  }
}

/** Local-space bounding size of the "ZM" mark (width, height) for responsive layout */
export const MONOGRAM_SIZE = {
  width: (ART_BOUNDS.right - ART_BOUNDS.left) * ART_SCALE,
  height: (ART_BOUNDS.bottom - ART_BOUNDS.top) * ART_SCALE,
}

/**
 * Samples the extruded 3D "ZM" monogram into `out`: crisp glowing wireframe edges, softer
 * surface fill and small specular flares. `introParam` = draw order (Z first, then the M).
 */
export function sampleMonogram(out: FormationPoints, count: number, ctx: FormationContext): void {
  const Z_RANGE: [number, number] = [0, 0.6]
  const M_RANGE: [number, number] = [0.4, 1]
  const w = STROKE_HALF_WIDTH
  const d = STROKE_HALF_DEPTH
  const strokes = [
    { geo: buildStroke(Z_LINE_A, w, d, Z_RANGE), seed: 11.3 },
    { geo: buildStroke(Z_LINE_B, w, d, Z_RANGE), seed: 37.1 },
    { geo: buildStroke(M_LINE_C, w, d, M_RANGE, { startCut: CUT_DIRECTION }), seed: 53.9 },
    { geo: buildStroke(M_LINE_D, w, d, M_RANGE, { startCut: CUT_DIRECTION }), seed: 71.3 },
  ]

  const flareDots = Math.max(10, Math.floor(count * 0.004))
  const strokeCount = count - flareDots * FLARES.length
  // Equal stroke widths → budget by length so line density is even across the mark
  const lengthSum = strokes.reduce((a, s) => a + s.geo.length, 0)

  // Edges carry the crisp silhouette; the front face fill gives the polished-metal body
  const edgeShare = ctx.isMobile ? 0.62 : 0.5
  let assigned = 0
  strokes.forEach((stroke, i) => {
    const n =
      i === strokes.length - 1
        ? strokeCount - assigned
        : Math.floor((stroke.geo.length / lengthSum) * strokeCount)
    assigned += n
    const edgeCount = Math.floor(n * edgeShare)
    sampleEdges(out, stroke.geo.edges, edgeCount, stroke.seed)
    sampleQuads(out, stroke.geo.quads, n - edgeCount, stroke.seed + 12.6)
  })

  // Specular flares sitting just in front of the face, like the highlights in the artwork
  FLARES.forEach((flare, f) => {
    const c = toLocal(flare, STROKE_HALF_DEPTH + 2)
    for (let i = 0; i < flareDots; i++) {
      const angle = seededRandom(f * 31.7 + i * 2.3) * Math.PI * 2
      // Mostly a horizontal streak, like a lens flare
      const r = Math.pow(seededRandom(f * 17.1 + i * 5.9), 1.6) * 0.07
      out.push(
        c[0] + Math.cos(angle) * r * 1.8,
        c[1] + Math.sin(angle) * r * 0.35,
        c[2],
        0.8,
        PointKind.RigidAccent,
        0.95,
      )
    }
  })
}
