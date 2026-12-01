'use client'

import React, { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import {
  experienceController,
  FORMATION_ORDER,
  type FormationId,
  type SceneTransitionWindow,
  HERO_INTRO_SCROLL_LOCK,
  PARTICLES_SCROLL_LOCK,
} from '../state/experienceStore'
import { buildAllFormations } from './formations'
import { seededRandom } from './formations/types'
import { MONOGRAM_SIZE } from './formations/monogram'
import { portraitGridFor } from './formations/portrait'
import { particleVertexShader } from './shaders/particle.vert'
import { particleFragmentShader } from './shaders/particle.frag'

export const CAMERA_Z = 11
export const CAMERA_FOV = 42
const HALF_FOV_TAN = Math.tan(THREE.MathUtils.degToRad(CAMERA_FOV / 2))
const LAST_SEGMENT = FORMATION_ORDER.length - 2
/** Must match the `max-w-[1380px]` content container used by the scenes */
const CONTENT_MAX_WIDTH = 1380
/** Horizontal centre of the hero's 3D stage column within that container (matches the orbit ring) */
const HERO_STAGE_CENTER = 0.735
/** Hero monogram assembly: linear clock, per-particle easing/stagger happens in the shader */
const INTRO_DELAY = 0.25
const INTRO_DURATION = 3.4
/**
 * Intro progress at which the "ZM" monogram reads as fully formed: the last strokes start at 0.68
 * and are ~99% landed 0.26 later (cubic ease-out in the shader). Scrolling stays locked until then
 * when the page opens on the hero.
 */
const HERO_FORMED_INTRO = 0.94
/**
 * Safety release for the hero lock. Below 10 fps the intro clock (capped at 0.1s per frame) runs
 * slower than real time, so allow about twice the intro
 */
const HERO_LOCK_MAX_MS = (INTRO_DELAY + INTRO_DURATION) * 2000 + 1000

interface DigitalMatterPointsProps {
  cols: number
  rows: number
  isMobile: boolean
}

let desktopQuery: MediaQueryList | null = null
/**
 * Same test as Tailwind's `lg` breakpoint. Media queries include the scrollbar while the canvas
 * width does not, so comparing the canvas width would disagree with the CSS layout near 1024px.
 */
function isDesktopLayout(): boolean {
  if (typeof window === 'undefined') return true
  desktopQuery ??= window.matchMedia('(min-width: 1024px)')
  return desktopQuery.matches
}

/** Frame-rate independent exponential smoothing */
function damp(current: number, target: number, lambda: number, dt: number): number {
  return THREE.MathUtils.lerp(current, target, 1 - Math.exp(-lambda * dt))
}

/** Maps the scroll position onto a continuous scene timeline [0 .. scenes-1] */
function timelineAt(scrollY: number, windows: SceneTransitionWindow[]): number {
  let t = 0
  for (let i = 0; i < windows.length; i++) {
    const w = windows[i]
    if (scrollY >= w.endY) {
      t = i + 1
    } else {
      if (scrollY > w.startY) t = i + (scrollY - w.startY) / Math.max(1, w.endY - w.startY)
      break
    }
  }
  return t
}

interface FrameInputs {
  time: number
  scrollY: number
  visW: (z: number) => number
  visH: (z: number) => number
  pointerX: number
  pointerY: number
  isMobile: boolean
  /** Viewport below the `lg` breakpoint, where scene layouts collapse to one column */
  stacked: boolean
  /** Canvas width in CSS px (for aligning with the 1380px content container) */
  viewportPx: number
  motion: number
}

const tmpEuler = new THREE.Euler()
const tmpQuat = new THREE.Quaternion()
const tmpPos = new THREE.Vector3()
const tmpScale = new THREE.Vector3()

/**
 * Per-formation placement: responsive anchor + scale + rotation driven by time, scroll
 * position and pointer. Scroll-linked rotation makes every shape respond 1:1 to scrolling.
 */
function composeFormationMatrix(
  id: FormationId,
  f: FrameInputs,
  out: THREE.Matrix4,
): { focus: number; scale: number; opacity: number } {
  const { time: t, scrollY, isMobile, motion } = f
  const scrollTurn = scrollY * 0.0011 * motion
  let x = 0
  let y = 0
  let z = 0
  let s = 1
  let rx = 0
  let ry = 0
  let rz = 0
  let order: THREE.EulerOrder = 'YXZ'
  let focus = CAMERA_Z
  let opacity = 1

  switch (id) {
    case 'monogram': {
      z = 1.2
      const h = f.visH(z)
      const w = f.visW(z)
      const bob = Math.sin(t * 0.9) * 0.05 * motion
      let yawBase = 0
      if (isMobile || f.stacked) {
        // Stacked hero: copy on top, monogram centred underneath
        s = Math.min(
          (h * (isMobile ? 0.22 : 0.27)) / MONOGRAM_SIZE.height,
          (w * (isMobile ? 0.84 : 0.55)) / MONOGRAM_SIZE.width,
        )
        y = h * (0.5 - (isMobile ? 0.72 : 0.75)) + bob
      } else {
        // Two-column hero (lg+): copy on the left, monogram centred in the right column of the
        // same 1380px container the copy aligns to (so it never drifts out on wide screens),
        // turned slightly toward the copy for a three-quarter view
        const containerPx = Math.min(f.viewportPx, CONTENT_MAX_WIDTH)
        const containerShare = containerPx / Math.max(1, f.viewportPx)
        const columnCenter =
          ((f.viewportPx - containerPx) / 2 + containerPx * HERO_STAGE_CENTER) / f.viewportPx
        // Width capped to the right column so it never crowds the copy on 1024–1279px screens
        s = Math.min(
          (h * 0.4) / MONOGRAM_SIZE.height,
          (w * containerShare * 0.34) / MONOGRAM_SIZE.width,
        )
        x = (columnCenter - 0.5) * w
        y = -h * 0.02 + bob
        yawBase = -0.16
      }
      ry = yawBase + (Math.sin(t * 0.42) * 0.42 + f.pointerX * 0.32) * motion + scrollTurn * 0.6
      rx = (0.06 + Math.sin(t * 0.33) * 0.07 - f.pointerY * 0.16) * motion
      focus = CAMERA_Z - z
      break
    }
    case 'portrait': {
      const h = f.visH(0)
      const w = f.visW(0)
      if (isMobile) {
        s = Math.min(w * 0.44, h * 0.24)
        y = h * 0.16
      } else if (f.stacked) {
        // Single-column About layout: tuck the portrait into the upper right
        s = Math.min(w * 0.24, h * 0.26)
        x = w * 0.5 - s * 1.12
        y = h * 0.12
      } else {
        // Centred in the About section's right-hand stage column (lg:col-span-5). The picture is a
        // full square (background included), so it is sized to clear the text column down to lg
        s = Math.min(h * 0.3, w * 0.155)
        x = Math.min(w * 0.26, w * 0.5 - s * 1.05)
        y = -h * 0.02
      }
      // Single-column layouts put the text right over the picture: keep it a faint backdrop there
      if (isMobile || f.stacked) opacity = 0.3
      // The portrait is a flat 2D halftone print: it never rotates (no sway, pointer or scroll turn)
      break
    }
    case 'helix': {
      const h = f.visH(0)
      const w = f.visW(0)
      // Slightly softened so it sits behind the skills list
      opacity = 0.85
      // Spin about the helix axis first (X), then tilt (Z), then yaw (Y) for perspective depth
      order = 'YZX'
      rx = (t * 0.3 + scrollY * 0.0024) * motion
      if (isMobile) {
        // Portrait: stand the helix upright
        s = h * 0.36
        rz = Math.PI / 2 - 0.12
        ry = 0.25
      } else {
        // Laid across the section, slightly rising to the right
        s = Math.min(w * 0.42, h * 0.95)
        rz = 0.16
        ry = -0.32
      }
      break
    }
    case 'horizon': {
      focus = CAMERA_Z + 2
      break
    }
    case 'portal': {
      const h = f.visH(0)
      const w = f.visW(0)
      s = Math.min(h * 0.43, w * 0.44)
      y = h * 0.02
      ry = t * 0.08 * motion + scrollTurn * 0.8
      rx = 0.12 + Math.sin(t * 0.2) * 0.1 * motion
      break
    }
  }

  tmpEuler.set(rx, ry, rz, order)
  tmpQuat.setFromEuler(tmpEuler)
  tmpPos.set(x, y, z)
  tmpScale.set(s, s, s)
  out.compose(tmpPos, tmpQuat, tmpScale)
  return { focus, scale: s, opacity }
}

export const DigitalMatterPoints: React.FC<DigitalMatterPointsProps> = ({
  cols,
  rows,
  isMobile,
}) => {
  const count = cols * rows
  const portraitGrid = portraitGridFor(count)
  const materialRef = useRef<THREE.ShaderMaterial>(null)
  const { size } = useThree()

  const timelineRef = useRef(0)
  const elapsedRef = useRef(0)
  // Starts on the first rendered frame so the intro is never missed behind a slow WebGL init
  const introClockRef = useRef(0)
  const settleFramesRef = useRef(0)
  const pointerRef = useRef({ x: 0, y: 0, active: 0 })
  const opacityRef = useRef(1)

  const formationSet = useMemo(
    () => buildAllFormations({ count, cols, rows, isMobile }),
    [count, cols, rows, isMobile],
  )

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry()
    const seeds = new Float32Array(count * 4)
    for (let i = 0; i < count; i++) {
      seeds[i * 4] = seededRandom(i * 1.37 + 0.1)
      seeds[i * 4 + 1] = 0.75 + seededRandom(i * 3.91 + 0.7) * 0.55
      seeds[i * 4 + 2] = seededRandom(i * 7.13 + 2.3) * Math.PI * 2
      seeds[i * 4 + 3] = seededRandom(i * 11.47 + 5.1)
    }

    // `position` holds the intro start offset (three.js needs a position attribute for draw count)
    geo.setAttribute('position', new THREE.BufferAttribute(formationSet.introOffsets, 3))
    geo.setAttribute('aIntroParam', new THREE.BufferAttribute(formationSet.introParams, 1))
    FORMATION_ORDER.forEach((id, index) => {
      geo.setAttribute(`aF${index}`, new THREE.BufferAttribute(formationSet.formations[id].data, 4))
    })
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 4))
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 60)
    return geo
  }, [count, formationSet])

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uIntro: { value: 0 },
      uFrom: { value: 0 },
      uTo: { value: 1 },
      uMorph: { value: 0 },
      uMatFrom: { value: new THREE.Matrix4() },
      uMatTo: { value: new THREE.Matrix4() },
      uShiftFrom: { value: new THREE.Vector3() },
      uShiftTo: { value: new THREE.Vector3() },
      uPixelRatio: { value: 1 },
      uProjScale: { value: 1000 },
      uAspect: { value: 1 },
      uFocus: { value: CAMERA_Z },
      uMotion: { value: 1 },
      uPointer: { value: new THREE.Vector2() },
      uPointerActive: { value: 0 },
      uOpacity: { value: 1 },
      uGlint: { value: -4 },
      uDotSize: { value: 0.05 },
    }),
    [],
  )

  useEffect(() => () => geometry.dispose(), [geometry])
  // Whether this engine took the hero-intro scroll lock (released once the monogram is formed;
  // ParticleBackdrop releases it too when the home page unmounts)
  const heroLockHeldRef = useRef(false)

  useFrame((state, delta) => {
    const mat = materialRef.current
    if (!mat) return
    const u = mat.uniforms
    const ctrl = experienceController.state
    const dt = Math.min(Math.max(delta, 0), 0.1)
    const reduced = ctrl.reducedMotion
    const motion = reduced ? 0 : 1

    if (!ctrl.motionPaused && !reduced) elapsedRef.current += dt
    const t = elapsedRef.current

    // ---- Scroll → scene timeline (Lenis already eases the scroll; this only absorbs jumps) ----
    const scrollY = window.scrollY
    const target = timelineAt(scrollY, ctrl.transitionWindows)
    // Until the engine is ready, show the current scene's formation directly (e.g. arriving back
    // at #projects) instead of flying through every formation from the hero. Ready = the section
    // windows are measured, so this frame shows the right model: release the scroll lock
    const settling = !ctrl.particlesReady
    if (settling && (ctrl.transitionWindows.length > 0 || ++settleFramesRef.current > 90)) {
      experienceController.setParticlesReady(true)
      // Opening on the hero: the right model is the assembled "ZM", so keep scrolling locked
      // through the intro (taken before the first-frame lock is released, so there is no gap)
      if (!reduced && target < 0.5) {
        experienceController.lockScroll(HERO_INTRO_SCROLL_LOCK, HERO_LOCK_MAX_MS)
        heroLockHeldRef.current = true
      }
      experienceController.unlockScroll(PARTICLES_SCROLL_LOCK)
    }
    timelineRef.current = reduced || settling ? target : damp(timelineRef.current, target, 14, dt)
    if (Math.abs(timelineRef.current - target) < 1e-4) timelineRef.current = target
    const timeline = timelineRef.current
    const segment = Math.min(LAST_SEGMENT, Math.max(0, Math.floor(timeline)))
    const morph = Math.min(1, Math.max(0, timeline - segment))

    // ---- Viewport-derived layout helpers ----
    const aspect = size.width / Math.max(1, size.height)
    const visH = (z: number) => 2 * (CAMERA_Z - z) * HALF_FOV_TAN
    const visW = (z: number) => visH(z) * aspect

    const p = pointerRef.current
    p.x = damp(p.x, ctrl.pointerX, 5, dt)
    p.y = damp(p.y, ctrl.pointerY, 5, dt)
    p.active = damp(p.active, ctrl.motionPaused || reduced ? 0 : ctrl.pointerActive, 4, dt)

    const inputs: FrameInputs = {
      time: t,
      scrollY,
      visW,
      visH,
      pointerX: p.x,
      pointerY: p.y,
      isMobile,
      stacked: !isDesktopLayout(),
      viewportPx: size.width,
      motion,
    }
    const fromId = FORMATION_ORDER[segment]
    const toId = FORMATION_ORDER[segment + 1]
    const placedFrom = composeFormationMatrix(fromId, inputs, u.uMatFrom.value)
    const placedTo = composeFormationMatrix(toId, inputs, u.uMatTo.value)
    // Halftone dot sprite = 1.2× the portrait's grid spacing, so the brightest discs almost touch
    const portraitScale = fromId === 'portrait' ? placedFrom.scale : placedTo.scale
    u.uDotSize.value = ((2 * portraitScale) / portraitGrid) * 1.2

    // The outgoing shape scrolls up with the page while the next one rises into place
    const travel = visH(0) * 0.3
    u.uShiftFrom.value.set(0, travel * morph, 0)
    u.uShiftTo.value.set(0, -travel * (1 - morph), 0)

    u.uFrom.value = segment
    u.uTo.value = segment + 1
    u.uMorph.value = morph
    u.uFocus.value = THREE.MathUtils.lerp(placedFrom.focus, placedTo.focus, morph)
    u.uTime.value = t
    introClockRef.current += dt
    u.uIntro.value = reduced
      ? 1
      : THREE.MathUtils.clamp((introClockRef.current - INTRO_DELAY) / INTRO_DURATION, 0, 1)
    if (heroLockHeldRef.current && u.uIntro.value >= HERO_FORMED_INTRO) {
      heroLockHeldRef.current = false
      experienceController.unlockScroll(HERO_INTRO_SCROLL_LOCK)
    }
    u.uMotion.value = motion
    u.uPixelRatio.value = state.gl.getPixelRatio()
    u.uProjScale.value = size.height / (2 * HALF_FOV_TAN)
    u.uAspect.value = aspect
    u.uPointer.value.set(p.x, p.y)
    u.uPointerActive.value = p.active

    const formationOpacity = THREE.MathUtils.lerp(placedFrom.opacity, placedTo.opacity, morph)
    opacityRef.current = damp(
      opacityRef.current,
      ctrl.sectionOpacityScale * formationOpacity,
      6,
      dt,
    )
    u.uOpacity.value = opacityRef.current

    // Glint sweeps across the "ZM" monogram for ~2.6s every 6.5s
    const glintPhase = (t / 6.5) % 1
    u.uGlint.value = -2.4 + THREE.MathUtils.smoothstep(glintPhase, 0, 0.4) * 4.8

    // Subtle camera parallax (kept small so on-screen layout stays stable)
    const cam = state.camera
    cam.position.x = damp(cam.position.x, p.x * 0.16 * motion, 4, dt)
    cam.position.y = damp(cam.position.y, p.y * 0.1 * motion, 4, dt)
    cam.lookAt(0, 0, 0)
  })

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={materialRef}
        vertexShader={particleVertexShader}
        fragmentShader={particleFragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        depthTest={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}
