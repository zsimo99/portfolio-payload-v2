import { FormationPoints, PointKind, type FormationContext } from './types'
import { getPortraitTones, PORTRAIT_GRID } from './portraitData'

/**
 * Halftone grid resolution per device tier (rows = columns). The picture includes its background,
 * so nearly every cell holds a dot: each tier uses the densest grid its particle budget allows
 * (desktop 22,200 → 148², laptop 13,600 → 116², phone 6,144 → 78²).
 */
export function portraitGridFor(count: number): number {
  if (count >= 20000) return 148
  if (count >= 12000) return 116
  return 78
}

/**
 * Samples the stored map at normalized image coords (u, v ∈ [0, 1], v down): bilinear tone in
 * [0, 1] (bytes are `1 + tone * 254`; 0 would mark a cell outside the picture).
 */
function sampleTone(tones: Uint8Array, u: number, v: number): number {
  const n = PORTRAIT_GRID
  const x = Math.min(n - 1, Math.max(0, u * n - 0.5))
  const y = Math.min(n - 1, Math.max(0, v * n - 0.5))
  const x0 = Math.floor(x)
  const y0 = Math.floor(y)
  const x1 = Math.min(n - 1, x0 + 1)
  const y1 = Math.min(n - 1, y0 + 1)
  // Picture edge: if any neighbour is outside, stay outside (keeps the outline crisp)
  if (!tones[y0 * n + x0] || !tones[y0 * n + x1] || !tones[y1 * n + x0] || !tones[y1 * n + x1]) {
    return 0
  }
  const fx = x - x0
  const fy = y - y0
  const t = (i: number) => (tones[i] - 1) / 254
  const a = t(y0 * n + x0) * (1 - fx) + t(y0 * n + x1) * fx
  const b = t(y1 * n + x0) * (1 - fx) + t(y1 * n + x1) * fx
  return a * (1 - fy) + b * fy
}

/**
 * Scene 02 — About: the owner's photo as a flat 2D halftone dot portrait (local space x, y ∈ [-1, 1],
 * z = 0; the scene never rotates it). Dot size and brightness follow the photo's own brightness,
 * unedited, background included.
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
