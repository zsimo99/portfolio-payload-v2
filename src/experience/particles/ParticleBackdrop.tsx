'use client'

import dynamic from 'next/dynamic'
import React, { useEffect } from 'react'
import { experienceController } from '../state/experienceStore'

/** Longest the page waits for the particle engine before scrolling is allowed anyway */
const PARTICLES_SCROLL_LOCK_MAX_MS = 3500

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
  // never scrolls past a scene before its 3D model appears (released in DigitalMatterPoints)
  useEffect(() => {
    experienceController.lockScroll('particles', PARTICLES_SCROLL_LOCK_MAX_MS)
    // Take over from the inline pre-hydration lock (root layout, scroll/preHydrationScrollLock.ts)
    ;(window as Window & { __dmReleasePreLock?: () => void }).__dmReleasePreLock?.()
    return () => experienceController.unlockScroll('particles')
  }, [])

  return <DynamicParticleCanvas />
}
