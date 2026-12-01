'use client'

import React, { useEffect, useState } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import gsap from 'gsap'
import { CAMERA_FOV, CAMERA_Z, DigitalMatterPoints } from './DigitalMatterPoints'
import { experienceController, PARTICLES_SCROLL_LOCK } from '../state/experienceStore'

/**
 * Renders the WebGL frame from the GSAP ticker instead of R3F's own rAF loop, so the
 * particles update in the exact same tick as Lenis' scroll (no one-frame lag behind the DOM).
 * Lenis registers itself with priority, so it always runs before this callback.
 */
const TickerFrameDriver: React.FC = () => {
  const advance = useThree((s) => s.advance)
  useEffect(() => {
    const tick = (time: number) => advance(time)
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, [advance])
  return null
}

interface TierSpec {
  cols: number
  rows: number
  maxDpr: number
  isMobile: boolean
}

function detectDeviceTier(): TierSpec {
  if (typeof window === 'undefined') {
    return { cols: 160, rows: 100, maxDpr: 1.75, isMobile: false }
  }

  const width = window.innerWidth
  const cores = navigator.hardwareConcurrency || 4
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (width < 768) {
    return { cols: 96, rows: 64, maxDpr: 1.5, isMobile: true }
  }

  if (prefersReduced || width < 1180 || cores <= 4) {
    return { cols: 160, rows: 85, maxDpr: 1.75, isMobile: false }
  }

  return { cols: 185, rows: 120, maxDpr: 2.0, isMobile: false }
}

function detectWebGLSupport(): boolean {
  if (typeof document === 'undefined') return true
  try {
    const testCanvas = document.createElement('canvas')
    return Boolean(testCanvas.getContext('webgl2') || testCanvas.getContext('webgl'))
  } catch {
    return false
  }
}

/** Static aura when WebGL is unavailable: there is no 3D model to wait for, so free scrolling */
const NoWebGLBackdrop: React.FC = () => {
  useEffect(() => {
    experienceController.setParticlesReady(true)
    experienceController.unlockScroll(PARTICLES_SCROLL_LOCK)
  }, [])

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(ellipse_at_50%_68%,rgba(128,102,255,0.14),transparent_65%)]"
    />
  )
}

export const ParticleCanvas: React.FC = () => {
  const [tier, setTier] = useState<TierSpec>(() => detectDeviceTier())
  const [webglSupported] = useState<boolean>(() => detectWebGLSupport())

  // Mounted = the engine's code is here; the scene is built next
  useEffect(() => experienceController.setEngineStage('loaded'), [])

  useEffect(() => {
    const onResize = () => {
      const next = detectDeviceTier()
      setTier((prev) =>
        prev.cols !== next.cols || prev.isMobile !== next.isMobile ? next : prev,
      )
    }

    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1
      const ny = -((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1)
      experienceController.setPointer(nx, ny, e.pointerType === 'touch' ? 0.45 : 1.0)
    }

    const onPointerLeave = () => {
      experienceController.setPointer(
        experienceController.state.pointerX,
        experienceController.state.pointerY,
        0,
      )
    }

    window.addEventListener('resize', onResize, { passive: true })
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerleave', onPointerLeave, { passive: true })

    return () => {
      window.removeEventListener('resize', onResize)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerleave', onPointerLeave)
    }
  }, [])

  if (!webglSupported) {
    return <NoWebGLBackdrop />
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#030303]"
    >
      {/* Subtle atmospheric violet horizon aura behind WebGL points */}
      <div
        className="absolute inset-x-0 bottom-[-12%] h-[58vh] opacity-55"
        style={{
          background:
            'radial-gradient(52% 46% at 50% 62%, rgba(128, 102, 255, 0.16) 0%, rgba(184, 166, 255, 0.05) 45%, rgba(3, 3, 3, 0) 100%)',
        }}
      />

      <Canvas
        dpr={[1, tier.maxDpr]}
        frameloop="never"
        camera={{ position: [0, 0, CAMERA_Z], fov: CAMERA_FOV, near: 0.5, far: 60 }}
        gl={{
          antialias: false,
          alpha: true,
          powerPreference: 'high-performance',
          stencil: false,
          depth: false,
        }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0)
          experienceController.setEngineStage('built')
        }}
      >
        <TickerFrameDriver />
        <DigitalMatterPoints cols={tier.cols} rows={tier.rows} isMobile={tier.isMobile} />
      </Canvas>

      {/* Subtle top & bottom edge vignette preserving full radiance across the particle wave */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(3,3,3,0.68) 0%, rgba(3,3,3,0.06) 18%, rgba(3,3,3,0.0) 82%, rgba(3,3,3,0.52) 100%)',
        }}
      />
    </div>
  )
}
