import { FormationPoints, PointKind, seededRandom, type FormationContext } from './types'
import { sampleMonogram } from './monogram'

/** Must match the camera in ParticleCanvas (used to keep floors inside the frustum) */
const CAMERA_Z = 11
const HALF_FOV_TAN = Math.tan((42 * Math.PI) / 360)

export function staticWaveElevation(x: number, z: number): number {
  return (
    Math.sin(x * 0.32 + 0.4) * Math.cos(z * 0.27 - 0.2) * 0.42 +
    Math.sin(x * 0.61 - z * 0.38 + 1.1) * 0.16
  )
}

/**
 * Perspective-aware floor grid: every row spans the visible width at its depth, so
 * almost no particles are wasted off-screen and the dot spacing stays even on screen.
 */
function sampleFloor(
  out: FormationPoints,
  cols: number,
  rows: number,
  opts: { y: number; zNear: number; zFar: number; aspect: number; role: number; seed: number },
): void {
  for (let r = 0; r < rows; r++) {
    const v = rows > 1 ? r / (rows - 1) : 0
    // Slightly denser rows near the camera reads as a smoother surface
    const z = opts.zNear + (opts.zFar - opts.zNear) * Math.pow(v, 1.18)
    const halfWidth = (CAMERA_Z - z) * HALF_FOV_TAN * opts.aspect + 1.2
    for (let c = 0; c < cols; c++) {
      const u = cols > 1 ? c / (cols - 1) : 0.5
      const i = r * cols + c
      const x = (u - 0.5) * 2 * halfWidth + (seededRandom(opts.seed + i * 2.13) - 0.5) * 0.05
      const elevation = staticWaveElevation(x, z)
      const crest = Math.max(0, Math.min(1, (elevation + 0.5) / 1.1))
      out.push(
        x,
        opts.y + elevation,
        z,
        opts.role * (0.7 + crest * 0.6),
        PointKind.Wave,
        Math.min(1, Math.hypot(u - 0.5, v * 0.8) * 1.6),
      )
    }
  }
}

/** Scene 01 — Hero: the 3D extruded "ZM" ligature monogram hovering above a flowing particle floor */
export function generateMonogramFormation(ctx: FormationContext): FormationPoints {
  const { count, cols, rows, isMobile } = ctx
  // Nominal placement for coherent particle assignment: right column on desktop, below the copy on phones
  const out = isMobile
    ? new FormationPoints('monogram', [0, -1.65, 1.2], 0.83)
    : new FormationPoints('monogram', [3.1, -0.15, 1.2], 1.5)

  const floorRows = Math.max(16, Math.floor(rows * (isMobile ? 0.48 : 0.58)))
  const floorCols = cols
  sampleFloor(out, floorCols, floorRows, {
    y: -4.1,
    zNear: 1.6,
    zFar: -24,
    aspect: isMobile ? 1.05 : 2.05,
    role: 0.34,
    seed: 3.1,
  })

  sampleMonogram(out, count - out.size, ctx)
  return out
}

/**
 * Scene 03 — Expertise: DNA double helix ("the DNA of the stack") laid along the local X axis.
 * Two fine ribbon strands, base-pair rungs and glowing nodes; it spins about its axis with scroll.
 */
export function generateHelixFormation(ctx: FormationContext): FormationPoints {
  const { count } = ctx
  const out = new FormationPoints('helix', [0, 0, 0], 5.6)

  const turns = 3.25
  const radius = 0.17
  const twist = (u: number) => u * turns * Math.PI * 2
  // Strands thin out towards both tips so the helix fades in from the edges of the screen
  const tipFade = (u: number) => Math.min(1, Math.min(u, 1 - u) / 0.12)

  // 1. Two backbone strands (phase π apart), each a 3-thread ribbon
  const strandCount = Math.floor(count * 0.17)
  const steps = Math.ceil(strandCount / 6)
  for (let i = 0; i < strandCount; i++) {
    const strand = i % 2
    const thread = Math.floor(i / 2) % 3
    const u = (Math.floor(i / 6) + 0.5) / steps
    const angle = twist(u) + strand * Math.PI + (thread - 1) * 0.035
    const r = radius * (1 + (thread - 1) * 0.05)
    out.push(
      u * 2 - 1,
      Math.cos(angle) * r,
      Math.sin(angle) * r,
      (thread === 1 ? 0.78 : 0.42) * (0.3 + 0.7 * tipFade(u)),
      PointKind.Rigid,
    )
  }

  // 2. Base-pair rungs bridging the strands (with a small split in the middle)
  const rungs = 34
  const rungDots = Math.max(6, Math.floor((count * 0.05) / rungs))
  const nodeDots = Math.max(4, Math.floor(count * 0.0005))
  for (let k = 0; k < rungs; k++) {
    const u = (k + 0.5) / rungs
    const angle = twist(u)
    const x = u * 2 - 1
    const ay = Math.cos(angle) * radius
    const az = Math.sin(angle) * radius
    const fade = 0.3 + 0.7 * tipFade(u)

    for (let j = 0; j < rungDots; j++) {
      let t = 0.1 + (0.8 * (j + 0.5)) / rungDots
      if (Math.abs(t - 0.5) < 0.035) t += t < 0.5 ? -0.035 : 0.035
      const y = ay + (-ay - ay) * t
      const z = az + (-az - az) * t
      out.push(x, y, z, 0.3 * fade, PointKind.Rigid)
    }

    // Glowing nodes where each rung meets a strand (violet on alternating pairs)
    for (let j = 0; j < nodeDots * 2; j++) {
      const side = j < nodeDots ? 1 : -1
      const jitter = 0.012
      out.push(
        x + (seededRandom(k * 17.3 + j * 1.9) - 0.5) * jitter,
        ay * side + (seededRandom(k * 7.7 + j * 3.1) - 0.5) * jitter,
        az * side + (seededRandom(k * 5.3 + j * 4.7) - 0.5) * jitter,
        0.85 * fade,
        k % 2 === 0 ? PointKind.RigidAccent : PointKind.Rigid,
      )
    }
  }

  return out
}

/** Scene 04 — Projects: low, calm horizon floor that keeps the editorial stage clear */
export function generateHorizonFormation(ctx: FormationContext): FormationPoints {
  const { cols, rows, isMobile } = ctx
  const out = new FormationPoints('horizon')
  sampleFloor(out, cols, Math.max(14, Math.floor(rows * 0.48)), {
    y: -4.35,
    zNear: 0.5,
    zFar: -30,
    aspect: isMobile ? 1.05 : 2.05,
    role: 0.36,
    seed: 9.7,
  })
  return out
}

/** Scene 05 — Contact: gyroscope portal of three crossing rings framing the closing CTA */
export function generatePortalFormation(ctx: FormationContext): FormationPoints {
  const { count } = ctx
  const out = new FormationPoints('portal', [0, 0.2, 0], 3.3)

  const rings: Array<{ tiltX: number; tiltY: number; role: number }> = [
    { tiltX: 0.22, tiltY: 0, role: 0.62 },
    { tiltX: 1.28, tiltY: 0.18, role: 0.5 },
    { tiltX: 0.55, tiltY: 1.12, role: 0.46 },
  ]
  const perRing = Math.floor(count * 0.085)
  rings.forEach((ring, r) => {
    for (let j = 0; j < perRing; j++) {
      const strand = j % 3
      const angle = (j / perRing) * Math.PI * 2 * 3 + r
      const radius = 1 + (strand - 1) * 0.022
      const x0 = Math.cos(angle) * radius
      const y0 = Math.sin(angle) * radius
      // Tilt around X, then Y
      const y1 = y0 * Math.cos(ring.tiltX)
      const z1 = y0 * Math.sin(ring.tiltX)
      const x2 = x0 * Math.cos(ring.tiltY) + z1 * Math.sin(ring.tiltY)
      const z2 = -x0 * Math.sin(ring.tiltY) + z1 * Math.cos(ring.tiltY)
      out.push(x2, y1, z2, strand === 1 ? ring.role : ring.role * 0.55, PointKind.Rigid)
    }
  })

  // Sparse luminous dust shell around the rings
  const dust = Math.floor(count * 0.05)
  for (let i = 0; i < dust; i++) {
    const y = 1 - 2 * seededRandom(i * 1.91 + 4.2)
    const theta = seededRandom(i * 2.73 + 8.1) * Math.PI * 2
    const rr = Math.sqrt(Math.max(0, 1 - y * y))
    const radius = 1.12 + seededRandom(i * 4.37) * 0.5
    out.push(
      Math.cos(theta) * rr * radius,
      y * radius,
      Math.sin(theta) * rr * radius,
      0.22 + seededRandom(i * 6.1) * 0.25,
      i % 11 === 0 ? PointKind.RigidAccent : PointKind.Rigid,
    )
  }

  return out
}
