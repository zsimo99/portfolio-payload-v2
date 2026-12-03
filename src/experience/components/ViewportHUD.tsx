'use client'

import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Mail, Pause, Play } from 'lucide-react'
import { experienceController } from '../state/experienceStore'
import { ScrollToTopButton } from './ScrollToTopButton'
import type { SocialLinkItem } from '@/lib/portfolio/types'
import { cn } from '@/utilities/ui'

interface ViewportHUDProps {
  availableForWork: boolean
  availabilityLabel: string
  socialLinks: SocialLinkItem[]
  email: string
}

const SCENE_NAMES = ['INTRO', 'ABOUT', 'EXPERTISE', 'PROJECTS', 'CONTACT'] as const

const SocialGlyph: React.FC<{ platform: SocialLinkItem['platform'] }> = ({ platform }) => {
  switch (platform) {
    case 'github':
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current">
          <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.09 3.29 9.4 7.86 10.92.58.1.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.71.08-.71 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11.02 11.02 0 0 1 5.78 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.24 2.76.12 3.05.74.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.38-5.26 5.67.42.36.78 1.06.78 2.14 0 1.55-.01 2.79-.01 3.17 0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
        </svg>
      )
    case 'linkedin':
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current">
          <path d="M19 3A2 2 0 0 1 21 5v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
        </svg>
      )
    case 'x':
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      )
    default:
      return <Mail aria-hidden="true" className="h-3.5 w-3.5" />
  }
}

export const ViewportHUD: React.FC<ViewportHUDProps> = ({
  availableForWork,
  availabilityLabel,
  socialLinks,
  email,
}) => {
  const activeScene = useSyncExternalStore(
    experienceController.subscribe,
    () => experienceController.state.activeScene,
    () => 0,
  )
  const motionPaused = useSyncExternalStore(
    experienceController.subscribe,
    () => experienceController.state.motionPaused,
    () => false,
  )
  // The scroll cue only appears once scrolling works (locked until the hero monogram is formed)
  const scrollLocked = useSyncExternalStore(
    experienceController.subscribe,
    () => experienceController.isScrollLocked,
    () => true,
  )

  const beadRef = useRef<HTMLSpanElement>(null)
  const [pastHero, setPastHero] = useState(false)

  useEffect(() => {
    let rafId = 0
    const updateRail = () => {
      const progress = experienceController.state.scrollProgress
      if (beadRef.current) {
        beadRef.current.style.transform = `translate3d(0, ${progress * 116}px, 0)`
      }
      const nextPastHero = progress > 0.08
      setPastHero((prev) => (prev !== nextPastHero ? nextPastHero : prev))
      rafId = window.requestAnimationFrame(updateRail)
    }
    rafId = window.requestAnimationFrame(updateRail)
    return () => window.cancelAnimationFrame(rafId)
  }, [])

  const linksToRender: SocialLinkItem[] =
    socialLinks.length > 0
      ? socialLinks
      : email
        ? [{ id: 'fallback-mail', platform: 'email', label: 'Email', url: `mailto:${email}` }]
        : []

  const hasEmailIcon = linksToRender.some((l) => l.platform === 'email')
  const normalizedSocials =
    !hasEmailIcon && email
      ? [...linksToRender, { id: 'hud-email', platform: 'email' as const, label: 'Email', url: `mailto:${email}` }]
      : linksToRender

  return (
    <>
      {/* Left Vertical Telemetry & Scene Progress Rail (Desktop) */}
      <aside
        aria-label="Scene progress"
        className="pointer-events-none fixed left-6 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center gap-3 xl:left-10 lg:flex"
      >
        <span className="font-mono text-[9px] tracking-[0.25em] text-[#858585]">
          0{activeScene + 1}
        </span>

        <div className="relative h-[124px] w-px bg-white/[0.12]">
          <span
            ref={beadRef}
            className="absolute -left-[2.5px] top-0 h-1.5 w-1.5 rounded-full bg-white shadow-[0_0_10px_2px_rgba(184,166,255,0.9)] will-change-transform"
          />
        </div>

        <span
          className="mt-2 font-mono text-[8.5px] tracking-[0.28em] text-[#858585]/80"
          style={{ writingMode: 'vertical-rl' }}
        >
          {SCENE_NAMES[activeScene] ?? 'MATTER'} · 05
        </span>
      </aside>

      {/* Bottom Editorial Chrome Bar */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 mx-auto flex max-w-[1440px] items-end justify-between px-6 pb-6 md:px-12 md:pb-8">
        {/* Bottom-Left Availability Status */}
        <div className="pointer-events-auto hidden items-center gap-3 sm:flex">
          <span className="relative flex h-2 w-2">
            {availableForWork && (
              <span className="dm-pulse-ring absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            )}
            <span
              className={cn(
                'relative inline-flex h-2 w-2 rounded-full',
                availableForWork
                  ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]'
                  : 'bg-[#858585]',
              )}
            />
          </span>
          <span className="text-[11.5px] tracking-[0.04em] text-[#F5F5F5]/80">
            {availabilityLabel}
          </span>
          <span aria-hidden="true" className="ml-1 hidden h-px w-12 bg-gradient-to-r from-white/20 to-transparent md:inline-block" />
        </div>

        {/* Bottom-Center Scroll Cue */}
        <a
          href="#about"
          onClick={(e) => {
            if (experienceController.scrollTo('#about')) {
              e.preventDefault()
            }
          }}
          className={cn(
            'pointer-events-auto mx-auto flex flex-col items-center gap-2 transition-opacity duration-500 sm:mx-0',
            pastHero || scrollLocked
              ? 'pointer-events-none opacity-0'
              : 'opacity-90 hover:opacity-100',
          )}
        >
          <span
            aria-hidden="true"
            className="flex h-6 w-3.5 items-start justify-center rounded-full border border-white/30 p-1"
          >
            <span className="dm-scroll-wheel h-1.5 w-0.5 rounded-full bg-[#B8A6FF]" />
          </span>
          <span className="text-[10.5px] tracking-[0.14em] uppercase text-[#858585]">
            Scroll to explore
          </span>
          <span aria-hidden="true" className=" -mb-8 h-5 w-px bg-gradient-to-b from-white/25 to-transparent" />
        </a>

        {/* Bottom-Right Social Icons & Accessible Motion Pause Control */}
        <div className="pointer-events-auto relative flex items-center gap-2.5">
          {/* Back to top: stacked above the pause button, centred on it */}
          <ScrollToTopButton className="absolute -right-1 bottom-full mb-3" />
          {normalizedSocials.slice(0, 4).map((item) => {
            const isMail = item.platform === 'email' || item.url.startsWith('mailto:')
            return (
              <a
                key={item.id || item.url}
                href={item.url}
                target={isMail ? undefined : '_blank'}
                rel={isMail ? undefined : 'noopener noreferrer'}
                aria-label={item.label}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.13] bg-[#030303]/65 text-[#F5F5F5]/75 backdrop-blur-sm transition-all duration-300 hover:border-[#B8A6FF]/60 hover:text-white hover:shadow-[0_0_16px_rgba(184,166,255,0.28)]"
              >
                <SocialGlyph platform={item.platform} />
              </a>
            )
          })}

          {/* WCAG 2.2.2 Pause, Stop, Hide control for persistent WebGL particle animation */}
          <button
            type="button"
            onClick={() => experienceController.setMotionPaused(!motionPaused)}
            aria-label={motionPaused ? 'Play particle motion' : 'Pause particle motion'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.13] bg-[#030303]/65 text-[#858585] backdrop-blur-sm transition-all duration-300 hover:border-[#B8A6FF]/60 hover:text-white"
          >
            {motionPaused ? (
              <Play aria-hidden="true" className="h-3 w-3 translate-x-[0.5px]" />
            ) : (
              <Pause aria-hidden="true" className="h-3 w-3" />
            )}
          </button>
        </div>
      </div>
    </>
  )
}

