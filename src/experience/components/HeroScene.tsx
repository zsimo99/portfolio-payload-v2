'use client'

import React, { useEffect, useState, useSyncExternalStore } from 'react'
import { ArrowRight } from 'lucide-react'
import type { PortfolioSettings } from '@/lib/portfolio/types'
import { cn } from '@/utilities/ui'
import { experienceController } from '../state/experienceStore'

interface HeroSceneProps {
  settings: PortfolioSettings
}

/** Gives up on the loader if the 3D engine never reports ready (matches the scroll-lock safety) */
const LOADER_MAX_MS = 10000

/**
 * Shown from the first paint where the 3D "ZM" monogram will appear (right column on desktop,
 * under the copy when stacked), until the particle engine renders its first frame: then it fades
 * out as the monogram starts assembling.
 */
const HeroStageLoader: React.FC = () => {
  const engineReady = useSyncExternalStore(
    experienceController.subscribe,
    () => experienceController.state.particlesReady,
    () => false,
  )
  const [timedOut, setTimedOut] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setTimedOut(true), LOADER_MAX_MS)
    return () => clearTimeout(timer)
  }, [])
  const done = engineReady || timedOut

  return (
    <div
      role="status"
      aria-hidden={done}
      className={cn(
        // Centred on the monogram's measured on-screen centre: ~76% down when stacked, the
        // right column's stage (73.5% of the container, 52% down) on desktop
        'pointer-events-none absolute left-1/2 top-[76dvh] flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-5 transition-opacity duration-700 lg:top-[52%] lg:left-[73.5%]',
        done ? 'opacity-0' : 'opacity-100',
      )}
    >
      <span aria-hidden="true" className="relative block h-14 w-14">
        <span className="absolute inset-0 rounded-full border border-white/[0.09]" />
        <span className="dm-loader-arc absolute inset-0 rounded-full border border-transparent border-t-[#B8A6FF]/85" />
        <span className="dm-loader-core absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_14px_4px_rgba(184,166,255,0.75)]" />
      </span>
      <span className="whitespace-nowrap font-mono text-[10px] tracking-[0.32em] uppercase text-[#B4B4C0]">
        Assembling digital matter
      </span>
    </div>
  )
}

/**
 * Splits "Turning Ideas Into" cleanly into two balanced lines ("Turning Ideas" / "Into")
 * matching the editorial composition of the hero direction.
 */
function splitHeadlinePrefix(prefix: string): { line1: string; line2Prefix: string } {
  const words = prefix.trim().split(/\s+/)
  if (words.length >= 3) {
    const lastWord = words[words.length - 1]
    const firstPart = words.slice(0, -1).join(' ')
    return { line1: firstPart, line2Prefix: `${lastWord} ` }
  }
  return { line1: prefix, line2Prefix: '' }
}

export const HeroScene: React.FC<HeroSceneProps> = ({ settings }) => {
  const { line1, line2Prefix } = splitHeadlinePrefix(settings.heroHeadlinePrefix)

  const handleSmoothAnchor = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (experienceController.scrollTo(href)) {
      e.preventDefault()
    }
  }

  return (
    <section
      id="hero"
      className="relative flex min-h-[105dvh] w-full flex-col items-center justify-start overflow-hidden px-6 pt-20 pb-[44vh] md:px-12 md:pt-22 md:pb-[48vh] lg:min-h-dvh lg:justify-center lg:px-0 lg:pt-24 lg:pb-16"
    >
      {/*
        Subtle celestial orbital hairline arc. Stacked layouts: centred behind the copy.
        Desktop (lg+): frames the 3D "ZM" monogram in the right column of the 1380px container
        (the particle engine uses the same HERO_STAGE_CENTER = 73.5%).
      */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 mx-auto lg:max-w-[1380px]"
      >
        <div
          className="pointer-events-none absolute left-1/2 top-[9%] -z-0 h-[540px] w-[540px] -translate-x-1/2 rounded-full border border-white/[0.065] sm:h-[680px] sm:w-[680px] md:h-[780px] md:w-[780px] lg:top-[52%] lg:left-[73.5%] lg:h-[min(80vh,720px)] lg:w-[min(80vh,720px)] lg:-translate-y-1/2"
          style={{
            maskImage:
              'linear-gradient(180deg, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.32) 55%, transparent 78%)',
            WebkitMaskImage:
              'linear-gradient(180deg, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.32) 55%, transparent 78%)',
          }}
        />
      </div>

      {/* Loader on the monogram's stage until the 3D engine is ready (same container geometry) */}
      <div className="pointer-events-none absolute inset-0 mx-auto lg:max-w-[1380px]">
        <HeroStageLoader />
      </div>

      {/* Copy column: centred when stacked, left column of the 1380px grid on desktop */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1380px] flex-col items-center lg:items-start lg:px-14">
        <div className="flex w-full flex-col items-center lg:max-w-[34rem] lg:items-start xl:max-w-[40rem]">
          {/* Vertical light thread + 4-point star flare above FULL STACK DEVELOPER */}
          <div
            aria-hidden="true"
            className="pointer-events-none relative mb-3.5 flex flex-col items-center lg:ml-1"
          >
            <span className="h-9 w-px bg-gradient-to-b from-transparent via-white/30 to-white/85 md:h-11" />
            <span className="relative -mt-0.5 flex h-2 w-2 items-center justify-center">
              <span className="absolute h-1.5 w-1.5 rounded-full bg-white shadow-[0_0_16px_4px_rgba(184,166,255,0.95)]" />
              <span className="absolute h-px w-7 bg-gradient-to-r from-transparent via-white/90 to-transparent" />
              <span className="absolute h-7 w-px bg-gradient-to-b from-transparent via-white/90 to-transparent" />
            </span>
          </div>

          {/* Eyebrow Label */}
          <div className="dm-text-halo relative z-10 flex items-center gap-4">
            <span
              aria-hidden="true"
              className="h-px w-10 bg-gradient-to-r from-transparent to-white/25 sm:w-16 lg:hidden"
            />
            <p className="font-mono text-[10px] font-normal tracking-[0.32em] uppercase text-[#B4B4C0]">
              {settings.professionalTitle}
            </p>
            <span
              aria-hidden="true"
              className="h-px w-10 bg-gradient-to-l from-transparent to-white/25 sm:w-16"
            />
          </div>

          {/* Primary Hero Headline */}
          <h1
            id="hero-heading"
            tabIndex={-1}
            className="dm-text-halo relative z-10 mt-3.5 max-w-4xl text-center text-[2.25rem] lg:text-left leading-[1.08] font-light tracking-[-0.03em] text-white sm:text-[3.05rem] md:text-[3.65rem] lg:text-[3.3rem] xl:text-[4.05rem]"
          >
            <span className="block">{line1}</span>
            <span className="mt-1 block">
              {line2Prefix && <span>{line2Prefix}</span>}
              <span className="dm-headline-glow font-medium">{settings.heroHeadlineHighlight}</span>
            </span>
          </h1>

          {/* Supporting Editorial Description */}
          <p className="dm-text-halo relative z-10 mt-4 max-w-[33rem] text-center text-[13.5px] lg:text-left lg:text-[15px] leading-[1.65] font-normal text-[#A8A8B6] sm:text-[14.5px]">
            {settings.heroDescription}
          </p>

          {/* Primary & Secondary Action Pills */}
          <div className="relative z-10 mt-6 flex flex-wrap items-center justify-center gap-3.5 lg:mt-8 lg:justify-start">
            <a
              href={settings.primaryCtaHref}
              onClick={(e) => handleSmoothAnchor(e, settings.primaryCtaHref)}
              className="group inline-flex min-h-11 items-center gap-2.5 rounded-full bg-gradient-to-b from-[#FFFFFF] via-[#F2EDFF] to-[#DCD0FF] px-6 py-2.5 text-[13px] font-medium tracking-[0.02em] text-[#030303] shadow-[0_0_32px_rgba(184,166,255,0.42)] transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_0_42px_rgba(184,166,255,0.68)]"
            >
              <span>{settings.primaryCtaLabel}</span>
              <ArrowRight
                aria-hidden="true"
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
              />
            </a>

            <a
              href={settings.secondaryCtaHref}
              onClick={(e) => handleSmoothAnchor(e, settings.secondaryCtaHref)}
              className="inline-flex min-h-11 items-center gap-2.5 rounded-full border border-white/[0.16] bg-[#030303]/65 px-6 py-2.5 text-[13px] font-normal tracking-[0.02em] text-[#F5F5F5] backdrop-blur-sm transition-all duration-300 hover:border-[#B8A6FF]/60 hover:bg-[#8066FF]/12 hover:text-white"
            >
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[#B8A6FF] shadow-[0_0_8px_#B8A6FF]"
              />
              <span>{settings.secondaryCtaLabel}</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
