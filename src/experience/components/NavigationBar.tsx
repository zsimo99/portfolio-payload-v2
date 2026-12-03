'use client'

import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import Link from 'next/link'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { MonogramLogo } from './MonogramLogo'
import { experienceController } from '../state/experienceStore'
import type { NavItem } from '@/lib/portfolio/types'
import { Media } from '@/components/Media'
import type { Media as MediaType } from '@/payload-types'
import { cn } from '@/utilities/ui'

interface NavigationBarProps {
  name: string
  navItems: NavItem[]
  ctaLabel: string
  ctaHref: string
  logo?: MediaType | string | null
  isHomeExperience?: boolean
}

const getActiveScene = () => experienceController.state.activeScene

export const NavigationBar: React.FC<NavigationBarProps> = ({
  name,
  navItems,
  ctaLabel,
  ctaHref,
  logo,
  isHomeExperience = true,
}) => {
  const activeScene = useSyncExternalStore(
    experienceController.subscribe,
    getActiveScene,
    () => 0,
  )
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 32
      setScrolled((prev) => (prev !== next ? next : prev))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  /**
   * The mobile menu is a native modal <dialog> (focus trap, Escape, focus returned to the trigger)
   * animated through `data-state` (CSS in globals.css): it opens as a circle growing out of the menu
   * button, and closing plays the reverse before the dialog actually closes.
   */
  const openMobileMenu = () => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current)
    const trigger = triggerRef.current?.getBoundingClientRect()
    if (trigger) {
      dialog.style.setProperty('--dm-menu-x', `${trigger.left + trigger.width / 2}px`)
      dialog.style.setProperty('--dm-menu-y', `${trigger.top + trigger.height / 2}px`)
    }
    if (!dialog.open) dialog.showModal()
    // Keyboard and screen-reader users start on the close button
    dialog.querySelector<HTMLButtonElement>('button')?.focus({ preventScroll: true })
    // Next frame, so the closed state is painted first and the reveal transitions from it
    requestAnimationFrame(() => requestAnimationFrame(() => (dialog.dataset.state = 'open')))
    setMobileOpen(true)
  }

  const closeMobileMenu = () => {
    const dialog = dialogRef.current
    setMobileOpen(false)
    if (!dialog?.open || dialog.dataset.state === 'closing') return
    dialog.dataset.state = 'closing'
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    closeTimerRef.current = setTimeout(
      () => {
        dialog.close()
        delete dialog.dataset.state
      },
      reduced ? 220 : 640,
    )
  }

  // Escape: play the closing animation instead of the instant native close
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    const onCancel = (event: Event) => {
      event.preventDefault()
      closeMobileMenu()
    }
    dialog.addEventListener('cancel', onCancel)
    return () => {
      dialog.removeEventListener('cancel', onCancel)
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current)
    }
  }, [])

  const handleAnchorClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (isHomeExperience && href.startsWith('#')) {
      closeMobileMenu()
      if (experienceController.scrollTo(href)) {
        e.preventDefault()
      }
    } else {
      closeMobileMenu()
    }
  }

  const resolveHref = (href: string) => {
    if (!isHomeExperience && href.startsWith('#')) {
      return `/${href}`
    }
    return href
  }

  return (
    <>
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-40 transition-colors duration-500',
          scrolled
            ? 'bg-[#030303]/78 backdrop-blur-md border-b border-white/[0.06]'
            : 'bg-transparent border-b border-transparent',
        )}
      >
        <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between px-6 md:px-12">
          {/* Brand Monogram */}
          <Link
            href={isHomeExperience ? '#hero' : '/'}
            onClick={(e) => handleAnchorClick(e, isHomeExperience ? '#hero' : '/')}
            aria-label={`${name} — Home`}
            className="group relative flex items-center gap-3 py-2 focus-visible:outline-2 focus-visible:outline-[#B8A6FF] focus-visible:outline-offset-4"
          >
            {logo && typeof logo === 'object' ? (
              <Media resource={logo} size="160px" imgClassName="h-7 w-auto object-contain" />
            ) : (
              <MonogramLogo className="group-hover:scale-[1.04]" />
            )}
          </Link>

          {/* Centered Desktop Navigation */}
          <nav aria-label="Primary" className="hidden md:block">
            <ul className="flex items-center gap-9" role="list">
              {navItems.map((item, idx) => {
                const isActive = isHomeExperience && activeScene === (item.sceneIndex ?? idx)
                return (
                  <li key={item.id || item.href}>
                    <a
                      href={resolveHref(item.href)}
                      onClick={(e) => handleAnchorClick(e, item.href)}
                      aria-current={isActive ? 'location' : undefined}
                      className={cn(
                        'relative inline-flex min-h-6 items-center py-2 text-[13px] tracking-[0.04em] transition-colors duration-300',
                        isActive
                          ? 'font-medium text-white'
                          : 'font-normal text-[#858585] hover:text-[#F5F5F5]',
                      )}
                    >
                      {item.label}
                      <span
                        aria-hidden="true"
                        className={cn(
                          'pointer-events-none absolute inset-x-0 -bottom-0.5 h-[1.5px] rounded-full bg-gradient-to-r from-transparent via-[#B8A6FF] to-transparent transition-all duration-500',
                          isActive
                            ? 'opacity-100 scale-x-100 shadow-[0_0_12px_rgba(184,166,255,0.85)]'
                            : 'opacity-0 scale-x-50',
                        )}
                      />
                    </a>
                  </li>
                )
              })}
            </ul>
          </nav>

          {/* Right Pill CTA & Mobile Trigger */}
          <div className="flex items-center gap-3">
            <a
              href={resolveHref(ctaHref)}
              onClick={(e) => handleAnchorClick(e, ctaHref)}
              className="group hidden sm:inline-flex min-h-9 items-center gap-2 rounded-full border border-white/[0.16] bg-white/[0.02] px-5 py-2 text-[12.5px] font-medium tracking-[0.03em] text-[#F5F5F5] transition-all duration-300 hover:border-[#B8A6FF]/60 hover:bg-[#8066FF]/10 hover:text-white hover:shadow-[0_0_24px_rgba(128,102,255,0.22)]"
            >
              <span>{ctaLabel}</span>
              <ArrowUpRight
                aria-hidden="true"
                className="h-3.5 w-3.5 text-[#B8A6FF] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </a>

            <button
              ref={triggerRef}
              type="button"
              onClick={openMobileMenu}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-dialog"
              aria-label="Open navigation menu"
              className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-full border border-white/[0.14] bg-white/[0.03] text-[#F5F5F5] transition-colors hover:border-[#B8A6FF]/50 md:hidden"
            >
              <Menu aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile navigation: full-screen native modal <dialog>, revealed from the menu button */}
      <dialog
        ref={dialogRef}
        id="mobile-nav-dialog"
        data-lenis-prevent
        aria-label="Site Navigation"
        className="dm-menu"
      >
        <div className="dm-menu-panel">
          <div className="mx-auto flex min-h-full max-w-[1440px] flex-col px-6 md:px-12">
            {/* Same geometry as the header, so the close button sits exactly on the menu button */}
            <div className="flex h-20 shrink-0 items-center justify-between">
              <span className="dm-menu-fade">
                <MonogramLogo />
              </span>
              <button
                type="button"
                onClick={closeMobileMenu}
                aria-label="Close navigation menu"
                className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-full border border-white/[0.14] bg-white/[0.03] text-[#F5F5F5] transition-colors hover:border-[#B8A6FF]/60"
              >
                <X aria-hidden="true" className="dm-menu-close-icon h-4 w-4" />
              </button>
            </div>

            <nav aria-label="Mobile" className="flex flex-1 flex-col justify-center py-8">
              <p
                className="dm-menu-item font-mono text-[10px] tracking-[0.32em] uppercase text-[#858585]"
                style={{ '--i': 0 } as React.CSSProperties}
              >
                Navigate
              </p>
              <ul className="mt-5" role="list">
                {navItems.map((item, idx) => {
                  const isActive = isHomeExperience && activeScene === (item.sceneIndex ?? idx)
                  return (
                    <li
                      key={item.id || item.href}
                      className="dm-menu-item border-b border-white/[0.07]"
                      style={{ '--i': idx + 1 } as React.CSSProperties}
                    >
                      <a
                        href={resolveHref(item.href)}
                        onClick={(e) => handleAnchorClick(e, item.href)}
                        aria-current={isActive ? 'location' : undefined}
                        className={cn(
                          'group flex items-baseline gap-4 py-4 transition-colors duration-300',
                          isActive
                            ? 'text-white'
                            : 'text-white/55 hover:text-white active:text-white',
                        )}
                      >
                        <span className="w-6 font-mono text-[11px] text-[#B8A6FF]/80">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="text-[2.15rem] leading-none font-light tracking-[-0.025em] transition-transform duration-300 group-hover:translate-x-1">
                          {item.label}
                        </span>
                        {isActive && (
                          <span
                            aria-hidden="true"
                            className="ml-auto h-1.5 w-1.5 self-center rounded-full bg-[#B8A6FF] shadow-[0_0_12px_3px_rgba(184,166,255,0.7)]"
                          />
                        )}
                      </a>
                    </li>
                  )
                })}
              </ul>
            </nav>

            <div
              className="dm-menu-item shrink-0 pb-10"
              style={{ '--i': navItems.length + 1 } as React.CSSProperties}
            >
              <a
                href={resolveHref(ctaHref)}
                onClick={(e) => handleAnchorClick(e, ctaHref)}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#FFFFFF] via-[#F2EDFF] to-[#DCD0FF] px-5 py-3.5 text-sm font-medium text-[#030303] shadow-[0_0_32px_rgba(184,166,255,0.35)] transition-shadow hover:shadow-[0_0_42px_rgba(184,166,255,0.6)]"
              >
                <span>{ctaLabel}</span>
                <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </dialog>
    </>
  )
}
