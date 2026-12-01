'use client'

import React, { useEffect, useSyncExternalStore } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { experienceController } from '../state/experienceStore'

gsap.registerPlugin(ScrollTrigger)

const expOutEasing = (t: number): number => Math.min(1, 1.001 - Math.pow(2, -10 * t))

/**
 * Integrates Lenis inertial smooth scrolling on the unified GSAP ticker so
 * DOM typography reveals, ScrollTrigger scrubs, and 3D WebGL particle morphs
 * advance on the exact same animation frame without jitter.
 * Automatically yields to native scrolling when `prefers-reduced-motion: reduce`
 * or the accessible HUD motion-pause toggle is active.
 */
export const SmoothScrollProvider: React.FC = () => {
  const motionPaused = useSyncExternalStore(
    experienceController.subscribe,
    () => experienceController.state.motionPaused,
    () => false,
  )
  const reducedMotion = useSyncExternalStore(
    experienceController.subscribe,
    () => experienceController.state.reducedMotion,
    () => false,
  )

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced || reducedMotion || motionPaused) {
      experienceController.registerScrollHandler(null)
      return
    }

    const lenis = new Lenis({
      autoRaf: false,
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.15,
      syncTouch: false,
      // A glide left running through a link click would scroll the next page down as it mounts
      stopInertiaOnNavigate: true,
      // Let native <dialog> modals and [data-lenis-prevent] elements handle their own scroll containment
      prevent: (node) => Boolean(node?.closest?.('dialog, [data-lenis-prevent]')),
    })

    const onLenisScroll = (e: { velocity: number }) => {
      ScrollTrigger.update()
      const clampedVel = Math.max(-1.5, Math.min(1.5, e.velocity / 26))
      experienceController.setScrollVelocity(clampedVel)
    }

    lenis.on('scroll', onLenisScroll)

    const updateTicker = (time: number) => {
      lenis.raf(time * 1000)
    }

    // Prioritised so Lenis always moves the page before the WebGL frame renders in the same tick
    gsap.ticker.add(updateTicker, false, true)
    gsap.ticker.lagSmoothing(0)

    experienceController.registerScrollHandler((targetSelector: string, offset = -64) => {
      if (targetSelector === '#hero') {
        lenis.scrollTo(0, { duration: 1.3, easing: expOutEasing })
        return true
      }
      const el = document.querySelector<HTMLElement>(targetSelector)
      if (!el) return false
      lenis.scrollTo(el, {
        offset,
        duration: 1.35,
        easing: expOutEasing,
      })
      return true
    })

    ScrollTrigger.refresh()

    return () => {
      experienceController.registerScrollHandler(null)
      gsap.ticker.remove(updateTicker)
      lenis.off('scroll', onLenisScroll)
      lenis.destroy()
    }
  }, [motionPaused, reducedMotion])

  return null
}

