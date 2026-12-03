'use client'

import React, { useEffect, useRef, useState } from 'react'
import { ArrowUp } from 'lucide-react'
import { experienceController } from '../state/experienceStore'
import { cn } from '@/utilities/ui'

const RING_RADIUS = 19
const RING_LENGTH = 2 * Math.PI * RING_RADIUS

/**
 * Round "back to top" button whose ring fills with the page's scroll progress. It appears once the
 * visitor is most of a screen down and hides again at the top. Positioning is left to the caller.
 */
export const ScrollToTopButton: React.FC<{ className?: string }> = ({ className }) => {
  const ringRef = useRef<SVGCircleElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    let rafId = 0
    const update = () => {
      rafId = 0
      const { scrollY, innerHeight } = window
      const maxScroll = document.documentElement.scrollHeight - innerHeight
      const progress = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0
      if (ringRef.current) {
        ringRef.current.style.strokeDashoffset = String(RING_LENGTH * (1 - progress))
      }
      const next = scrollY > innerHeight * 0.75
      setVisible((prev) => (prev !== next ? next : prev))
    }
    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      if (rafId) window.cancelAnimationFrame(rafId)
    }
  }, [])

  const handleClick = () => {
    experienceController.scrollToTop()
    // The button hides at the top, so focus moves to the start of the content rather than being lost
    const main = document.getElementById('main-content')
    if (main) {
      main.tabIndex = -1
      main.focus({ preventScroll: true })
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label="Scroll back to top"
      inert={!visible}
      className={cn(
        'group relative inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#030303]/65 text-[#F5F5F5]/80 backdrop-blur-sm transition-[opacity,translate,color,box-shadow] duration-500 ease-out hover:text-white hover:shadow-[0_0_18px_rgba(184,166,255,0.3)]',
        visible
          ? 'translate-y-0 opacity-100'
          : 'pointer-events-none translate-y-3 opacity-0 motion-reduce:translate-y-0',
        className,
      )}
    >
      <svg aria-hidden="true" viewBox="0 0 40 40" className="absolute inset-0 h-full w-full -rotate-90">
        <circle cx="20" cy="20" r={RING_RADIUS} fill="none" strokeWidth="1" className="stroke-white/[0.16]" />
        <circle
          ref={ringRef}
          cx="20"
          cy="20"
          r={RING_RADIUS}
          fill="none"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeDasharray={RING_LENGTH}
          strokeDashoffset={RING_LENGTH}
          className="stroke-[#B8A6FF] drop-shadow-[0_0_3px_rgba(184,166,255,0.8)]"
        />
      </svg>
      <ArrowUp
        aria-hidden="true"
        className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5"
      />
    </button>
  )
}
