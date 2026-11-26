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
 * Scene 02 — About: the owner's face as a flat 2D halftone dot portrait (local space x, y ∈ [-1, 1],
 * z = 0; the scene never rotates it). Dot size and brightness follow the photo's tone; dark areas
 * keep faint dots so the head-and-shoulders silhouette always reads.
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
      out.push(u * 2 - 1, 1 - v * 2, 0, tone, PointKind.Halftone)
    }
  }

  return out
}
