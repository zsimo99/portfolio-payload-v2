import type { FormationId } from '../../state/experienceStore'

/**
 * How the vertex shader treats a formation point. Packed into the 4th float of each
 * formation attribute as `role + kind * 2` (role is always in [0, 1], so kinds stay decodable).
 */
export const PointKind = {
  /** Fixed world-space point */
  World: 0,
  /** Local-space point carried by the formation's per-frame transform (rotation / layout) */
  Rigid: 1,
  /** World-space point displaced by the animated wave field (floors / horizons) */
  Wave: 2,
  /** Rigid point rendered in the violet accent colour (e.g. monogram flares) */
  RigidAccent: 3,
  /** Rigid halftone dot: size and brightness follow the role (tone) on an even grid */
  Halftone: 4,
} as const

export type PointKindValue = (typeof PointKind)[keyof typeof PointKind]

/**
 * A formation's visible points, before they are assigned to particle indices.
 * Each formation only lists the points it needs; leftover particles fade out in place.
 */
export class FormationPoints {
  readonly positions: number[] = []
  readonly roles: number[] = []
  readonly kinds: PointKindValue[] = []
  /** Optional per-point value forwarded to the intro animation (draw order along the logo strokes) */
  readonly introParams: number[] = []

  constructor(
    readonly id: FormationId,
    /**
     * Approximate desktop world-space placement of rigid points. Only used to build
     * spatially coherent particle assignments; the real placement is a per-frame uniform.
     */
    readonly nominalOffset: [number, number, number] = [0, 0, 0],
    readonly nominalScale = 1,
  ) {}

  push(x: number, y: number, z: number, role: number, kind: PointKindValue, introParam = 0): void {
    this.positions.push(x, y, z)
    this.roles.push(Math.max(0.02, Math.min(1, role)))
    this.kinds.push(kind)
    this.introParams.push(introParam)
  }

  get size(): number {
    return this.roles.length
  }
}

/** GPU-ready formation: `count * 4` floats (xyz + packed role/kind; role 0 = particle hidden) */
export interface FormationBuffer {
  id: FormationId
  data: Float32Array
  visibleCount: number
}

export interface FormationContext {
  count: number
  cols: number
  rows: number
  isMobile: boolean
}

/** Deterministic pseudo-random generator for reproducible particle identity across formations */
export function seededRandom(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453123
  return x - Math.floor(x)
}
