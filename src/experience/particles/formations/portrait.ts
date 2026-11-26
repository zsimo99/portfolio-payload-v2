import { FormationPoints, PointKind, type FormationContext } from './types'
import { getPortraitTones, PORTRAIT_GRID } from './portraitData'

/**
 * Halftone grid resolution per device tier (rows = columns). Desktop ≈ 4–5 px between dots,
 * which reads as a classic halftone; lower tiers use fewer, slightly larger dots.
 */
export function portraitGridFor(count: number): number {
  if (count >= 20000) return 132
  if (count >= 12000) return 112
  return 84
}

function smoothstep(e0: number, e1: number, v: number): number {
  const t = Math.min(1, Math.max(0, (v - e0) / (e1 - e0)))
  return t * t * (3 - 2 * t)
}

/** Bilinear sample of the stored tone map at normalized image coords (u, v ∈ [0, 1], v down) */
function sampleTone(tones: Uint8Array, u: number, v: number): number {
  const n = PORTRAIT_GRID
  const x = Math.min(n - 1, Math.max(0, u * n - 0.5))
  const y = Math.min(n - 1, Math.max(0, v * n - 0.5))
  const x0 = Math.floor(x)
  const y0 = Math.floor(y)
  const x1 = Math.min(n - 1, x0 + 1)
  const y1 = Math.min(n - 1, y0 + 1)
  const fx = x - x0
  const fy = y - y0
  const a = tones[y0 * n + x0] * (1 - fx) + tones[y0 * n + x1] * fx
  const b = tones[y1 * n + x0] * (1 - fx) + tones[y1 * n + x1] * fx
  // Silhouette edge: if any neighbour is outside, stay outside (keeps the outline crisp)
  if (!tones[y0 * n + x0] || !tones[y0 * n + x1] || !tones[y1 * n + x0] || !tones[y1 * n + x1]) {
    return 0
  }
  return (a * (1 - fy) + b * fy) / 255
}

/**
 * Approximate bust relief (local units, +z toward the camera): ellipsoid head with a nose ridge,
 * a neck cylinder and rounded shoulders. Gives the halftone real parallax when it turns.
 */
function reliefDepth(x: number, y: number, tone: number): number {
  const hx = (x + 0.05) / 0.47
  const hy = (y - 0.25) / 0.72
  const head = 0.24 * Math.sqrt(Math.max(0, 1 - hx * hx - hy * hy))
  const nose = 0.06 * Math.exp(-((x + 0.05) ** 2 + (y - 0.17) ** 2) / (2 * 0.07 * 0.07))
  const neckX = (x + 0.03) / 0.33
  const neck = y < -0.1 && y > -0.55 ? 0.12 * Math.sqrt(Math.max(0, 1 - neckX * neckX)) : 0
  const torso = 0.16 * Math.sqrt(Math.max(0, 1 - (x / 1.05) ** 2)) * smoothstep(-0.3, -0.45, y)
  return Math.max(head, neck, torso) + nose * smoothstep(-0.1, 0.05, y) + tone * 0.03
}

/**
 * Scene 02 — About: the owner's face as a 3D halftone dot portrait (local space x, y ∈ [-1, 1]).
 * Dot size and brightness follow the photo's tone; dark areas keep faint dots so the
 * head-and-shoulders silhouette always reads.
 */
export function generatePortraitFormation(ctx: FormationContext): FormationPoints {
  const out = new FormationPoints('portrait', [3.5, -0.2, 0], 2.7)
  const tones = getPortraitTones()
  const grid = portraitGridFor(ctx.count)

  for (let row = 0; row < grid; row++) {
    for (let col = 0; col < grid; col++) {
      const u = (col + 0.5) / grid
      const v = (row + 0.5) / grid
      const tone = sampleTone(tones, u, v)
      if (tone <= 0.02) continue
      const x = u * 2 - 1
      const y = 1 - v * 2
      out.push(x, y, reliefDepth(x, y, tone), tone, PointKind.Halftone)
    }
  }

  return out
}
