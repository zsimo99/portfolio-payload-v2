import { FORMATION_ORDER, type FormationId } from '../../state/experienceStore'
import {
  PointKind,
  seededRandom,
  type FormationBuffer,
  type FormationContext,
  type FormationPoints,
} from './types'
import {
  generateHorizonFormation,
  generateHelixFormation,
  generateMonogramFormation,
  generatePortalFormation,
} from './sceneFormations'
import { generatePortraitFormation } from './portrait'

const GENERATORS: Record<FormationId, (ctx: FormationContext) => FormationPoints> = {
  monogram: generateMonogramFormation,
  portrait: generatePortraitFormation,
  helix: generateHelixFormation,
  horizon: generateHorizonFormation,
  portal: generatePortalFormation,
}

const CAMERA_Z = 11
/** Screen-space columns used for the coherent particle-to-point assignment */
const ASSIGNMENT_COLUMNS = 40

export interface FormationSet {
  formations: Record<FormationId, FormationBuffer>
  /** Per particle: world-space offset the particle starts from during the hero intro */
  introOffsets: Float32Array
  /** Per particle: draw-order (monogram) / radial distance (floor) used to stagger the intro */
  introParams: Float32Array
}

/**
 * Orders a formation's points by approximate screen position: split into vertical
 * columns by x, then bottom→top within each column. Giving particle *i* the i-th point
 * of every formation means neighbouring particles stay neighbours across all scenes,
 * so morphs flow coherently instead of particles criss-crossing the screen.
 */
function screenOrder(points: FormationPoints): number[] {
  const n = points.size
  const sx = new Float32Array(n)
  const sy = new Float32Array(n)
  const [ox, oy, oz] = points.nominalOffset
  const s = points.nominalScale

  for (let i = 0; i < n; i++) {
    const kind = points.kinds[i]
    const rigid = kind === PointKind.Rigid || kind === PointKind.RigidAccent
    const x = rigid ? points.positions[i * 3] * s + ox : points.positions[i * 3]
    const y = rigid ? points.positions[i * 3 + 1] * s + oy : points.positions[i * 3 + 1]
    const z = rigid ? points.positions[i * 3 + 2] * s + oz : points.positions[i * 3 + 2]
    const depth = Math.max(0.5, CAMERA_Z - z)
    sx[i] = x / depth
    sy[i] = y / depth
  }

  const byX = Array.from({ length: n }, (_, i) => i).sort((a, b) => sx[a] - sx[b])
  const ordered: number[] = []
  for (let c = 0; c < ASSIGNMENT_COLUMNS; c++) {
    const start = Math.floor((c * n) / ASSIGNMENT_COLUMNS)
    const end = Math.floor(((c + 1) * n) / ASSIGNMENT_COLUMNS)
    const column = byX.slice(start, end).sort((a, b) => sy[a] - sy[b])
    for (const idx of column) ordered.push(idx)
  }
  return ordered
}

export function buildAllFormations(ctx: FormationContext): FormationSet {
  const { count } = ctx

  // Fixed visibility priority: a formation with n points uses the n highest-priority
  // particles, so visible sets are nested and as few particles as possible fade in/out.
  const priorityKey = Float32Array.from({ length: count }, (_, i) => seededRandom(i * 0.731 + 0.19))
  const priority = Array.from({ length: count }, (_, i) => i).sort(
    (a, b) => priorityKey[a] - priorityKey[b],
  )

  const formations = {} as Record<FormationId, FormationBuffer>
  const introOffsets = new Float32Array(count * 3)
  const introParams = new Float32Array(count)

  for (const id of FORMATION_ORDER) {
    const points = GENERATORS[id](ctx)
    const n = Math.min(count, points.size)
    const order = screenOrder(points)
    const selected = priority.slice(0, n).sort((a, b) => a - b)
    const data = new Float32Array(count * 4)

    for (let k = 0; k < n; k++) {
      // Even subsampling if a generator ever exceeds the particle budget
      const src = order[Math.floor((k * points.size) / n)]
      const particle = selected[k]
      const kind = points.kinds[src]
      data[particle * 4] = points.positions[src * 3]
      data[particle * 4 + 1] = points.positions[src * 3 + 1]
      data[particle * 4 + 2] = points.positions[src * 3 + 2]
      data[particle * 4 + 3] = points.roles[src] + kind * 2

      if (id === 'monogram') {
        const param = points.introParams[src]
        introParams[particle] = param
        const r1 = seededRandom(particle * 1.17 + 0.3)
        const r2 = seededRandom(particle * 2.71 + 0.9)
        const r3 = seededRandom(particle * 3.37 + 1.7)

        if (kind === PointKind.Wave) {
          // Floor rises out of the dark below and behind
          introOffsets[particle * 3] = (r1 - 0.5) * 0.8
          introOffsets[particle * 3 + 1] = -1.6 - r2 * 1.8
          introOffsets[particle * 3 + 2] = -1.5 - r3 * 3.5
        } else {
          // Monogram particles converge from a deep scattered cloud
          const theta = r1 * Math.PI * 2
          const yDir = r2 * 2 - 1
          const ring = Math.sqrt(Math.max(0, 1 - yDir * yDir))
          const dist = 3 + r3 * 5
          introOffsets[particle * 3] = Math.cos(theta) * ring * dist
          introOffsets[particle * 3 + 1] = yDir * dist * 0.6
          introOffsets[particle * 3 + 2] = -Math.abs(Math.sin(theta) * ring * dist) - 1.5
        }
      }
    }

    formations[id] = { id, data, visibleCount: n }
  }

  return { formations, introOffsets, introParams }
}
