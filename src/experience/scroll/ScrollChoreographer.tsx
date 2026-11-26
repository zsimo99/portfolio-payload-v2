'use client'

import React, { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { experienceController, type SceneTransitionWindow } from '../state/experienceStore'

gsap.registerPlugin(ScrollTrigger)

const SCENE_SELECTORS = ['#hero', '#about', '#expertise', '#projects', '#contact']

/**
 * Measures where each scene-to-scene morph should happen, from the real section offsets:
 * the morph starts as the next section's top enters the bottom of the viewport and finishes
 * when it reaches ~22% from the top — so every shape is fully formed while its section is read.
 */
function measureTransitionWindows(): SceneTransitionWindow[] {
  const vh = window.innerHeight
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh)
  const windows: SceneTransitionWindow[] = []

  for (let i = 1; i < SCENE_SELECTORS.length; i++) {
    const el = document.querySelector<HTMLElement>(SCENE_SELECTORS[i])
    if (!el) continue
    const top = el.getBoundingClientRect().top + window.scrollY
    let startY = top - vh * 0.92
    let endY = top - vh * 0.22
    // Hero → About starts with the very first pixel of scroll
    if (i === 1) startY = Math.min(startY, vh * 0.02)
    endY = Math.min(endY, maxScroll - 2)
    startY = Math.max(0, Math.min(startY, endY - vh * 0.3))
    windows.push({ startY, endY: Math.max(startY + 1, endY) })
  }
  return windows
}

/**
 * Synchronizes window scroll & section intersection with the WebGL Particle Engine
 * using GSAP & ScrollTrigger without triggering React component re-renders.
 */
export const ScrollChoreographer: React.FC = () => {
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const syncReducedMotion = () => {
      const isReduced = mediaQuery.matches
      experienceController.setReducedMotion(isReduced)
    }
    syncReducedMotion()
    mediaQuery.addEventListener('change', syncReducedMotion)

    const remeasure = () => {
      experienceController.state.transitionWindows = measureTransitionWindows()
    }
    remeasure()
    ScrollTrigger.addEventListener('refresh', remeasure)
    window.addEventListener('resize', remeasure, { passive: true })
    // Content height changes (images, fonts, CMS rich text) shift section offsets
    const resizeObserver = new ResizeObserver(remeasure)
    const mainEl = document.querySelector('#main-content')
    if (mainEl) resizeObserver.observe(mainEl)

    // Global progress for the HUD rail (particle morphs read scroll directly every frame)
    const masterTrigger = ScrollTrigger.create({
      trigger: '#main-content',
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        experienceController.state.scrollProgress = self.progress
      },
    })

    const sectionTriggers = SCENE_SELECTORS.map((selector, index) =>
      ScrollTrigger.create({
        trigger: selector,
        start: 'top 52%',
        end: 'bottom 52%',
        onEnter: () => experienceController.setActiveScene(index),
        onEnterBack: () => experienceController.setActiveScene(index),
      }),
    )

    // Soften the particles behind the dense "Technical Stack & Craft" list (#expertise)
    const expertiseOpacityTrigger = ScrollTrigger.create({
      trigger: '#expertise',
      start: 'top 86%',
      end: 'bottom 14%',
      scrub: true,
      onUpdate: (self) => {
        const t = self.progress
        const enter = Math.max(0, Math.min(1, t / 0.24))
        const exit = Math.max(0, Math.min(1, (1 - t) / 0.24))
        const bell = Math.min(enter, exit)
        const smoothDim = 0.5 - 0.5 * Math.cos(bell * Math.PI)
        experienceController.state.sectionOpacityScale = 1.0 - smoothDim * 0.58
      },
      onLeave: () => {
        experienceController.state.sectionOpacityScale = 1.0
      },
      onLeaveBack: () => {
        experienceController.state.sectionOpacityScale = 1.0
      },
    })

    let revealCtx: gsap.Context | null = null
    if (!mediaQuery.matches) {
      revealCtx = gsap.context(() => {
        const items = gsap.utils.toArray<HTMLElement>('[data-dm-reveal]')
        items.forEach((el) => {
          gsap.fromTo(
            el,
            { y: 24, opacity: 0.01 },
            {
              y: 0,
              opacity: 1,
              duration: 0.9,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: el,
                start: 'top 88%',
                toggleActions: 'play none none none',
              },
            },
          )
        })
      })
    }

    return () => {
      ScrollTrigger.removeEventListener('refresh', remeasure)
      window.removeEventListener('resize', remeasure)
      resizeObserver.disconnect()
      mediaQuery.removeEventListener('change', syncReducedMotion)
      masterTrigger.kill()
      expertiseOpacityTrigger.kill()
      sectionTriggers.forEach((t) => t.kill())
      revealCtx?.revert()
    }
  }, [])

  return null
}
