'use client'

import dynamic from 'next/dynamic'
import React, { useEffect } from 'react'
import {
  experienceController,
  HERO_INTRO_SCROLL_LOCK,
  PARTICLES_SCROLL_LOCK,
} from '../state/experienceStore'

/**
 * Longest the page waits for the particle engine before scrolling is allowed anyway. Only a safety
 * net for broken devices: a cold first load can take several seconds to reach the first frame
 */
const PARTICLES_SCROLL_LOCK_MAX_MS = 10000

const DynamicParticleCanvas = dynamic(
  () => import('./ParticleCanvas').then((mod) => mod.ParticleCanvas),
  {
    ssr: false,
    loading: () => (
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 bg-[#030303]" />
    ),
  },
)

export const ParticleBackdrop: React.FC = () => {
  // Hold scrolling until the engine shows the formation for the current section, so the visitor
  // never scrolls past a scene before its 3D model appears (released in DigitalMatterPoints).
  // Engine state is reset here, when leaving the home page: this wrapper mounts before the engine
  // renders anything, so React's dev double-mount can't open a gap in the lock
  useEffect(() => {
    experienceController.lockScroll(PARTICLES_SCROLL_LOCK, PARTICLES_SCROLL_LOCK_MAX_MS)
    // Take over from the inline pre-hydration lock (root layout, scroll/preHydrationScrollLock.ts)
    ;(window as Window & { __dmReleasePreLock?: () => void }).__dmReleasePreLock?.()
    return () => {
      experienceController.setParticlesReady(false)
      experienceController.setEngineStage('waiting')
      experienceController.unlockScroll(PARTICLES_SCROLL_LOCK)
      experienceController.unlockScroll(HERO_INTRO_SCROLL_LOCK)
    }
  }, [])

  return <DynamicParticleCanvas />
}
