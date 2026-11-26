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

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 32
      setScrolled((prev) => (prev !== next ? next : prev))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Fallback light-dismiss for browsers without native <dialog closedby="any">
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    const handleClose = () => setMobileOpen(false)
    dialog.addEventListener('close', handleClose)

    let cleanupFallback: (() => void) | undefined
    if (typeof HTMLDialogElement !== 'undefined' && !('closedBy' in HTMLDialogElement.prototype)) {
      const onClick = (event: MouseEvent) => {
        if (event.target !== dialog) return
        const rect = dialog.getBoundingClientRect()
        const isInside =
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width
        if (!isInside) {
          dialog.close()
        }
      }
      dialog.addEventListener('click', onClick)
      cleanupFallback = () => dialog.removeEventListener('click', onClick)
    }

    return () => {
      dialog.removeEventListener('close', handleClose)
      cleanupFallback?.()
    }
  }, [])

  const openMobileMenu = () => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (!dialog.open) {
      dialog.showModal()
      setMobileOpen(true)
    }
  }

  const closeMobileMenu = () => {
    const dialog = dialogRef.current
    if (dialog?.open) {
      dialog.close()
    }
    setMobileOpen(false)
  }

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
              <Media resource={logo} imgClassName="h-7 w-auto object-contain" />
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

      {/* Accessible Native Modal Navigation Drawer for Mobile */}
      <dialog
        ref={dialogRef}
        id="mobile-nav-dialog"
        data-lenis-prevent
        {...({ closedby: 'any' } as React.DialogHTMLAttributes<HTMLDialogElement>)}
        aria-label="Site Navigation"
        className="dm-dialog fixed inset-0 m-0 ml-auto h-dvh w-full max-w-xs border-l border-white/10 bg-[#050507]/95 p-7 text-[#F5F5F5] backdrop-blur-xl"
      >
        <div className="flex h-full flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-5">
              <MonogramLogo />
              <button
                type="button"
                onClick={closeMobileMenu}
                aria-label="Close navigation menu"
                className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-full border border-white/[0.14] text-[#F5F5F5] hover:border-[#B8A6FF]/60"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>

            <nav aria-label="Mobile" className="mt-8">
              <ul className="flex flex-col gap-2" role="list">
                {navItems.map((item, idx) => {
                  const isActive = isHomeExperience && activeScene === (item.sceneIndex ?? idx)
                  return (
                    <li key={item.id || item.href}>
                      <a
                        href={resolveHref(item.href)}
                        onClick={(e) => handleAnchorClick(e, item.href)}
                        className={cn(
                          'flex items-center justify-between rounded-lg px-3 py-3.5 text-base tracking-wide transition-colors',
                          isActive
                            ? 'bg-white/[0.05] font-medium text-white'
                            : 'text-[#858585] hover:text-white',
                        )}
                      >
                        <span>{item.label}</span>
                        <span className="font-mono text-[11px] text-[#858585]">
                          0{idx + 1}
                        </span>
                      </a>
                    </li>
                  )
                })}
              </ul>
            </nav>
          </div>

          <div className="border-t border-white/[0.08] pt-6">
            <a
              href={resolveHref(ctaHref)}
              onClick={(e) => handleAnchorClick(e, ctaHref)}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#F5F5F5] px-5 py-3 text-sm font-medium text-[#030303] transition-colors hover:bg-[#B8A6FF]"
            >
              <span>{ctaLabel}</span>
              <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </a>
          </div>
        </div>
      </dialog>
    </>
  )
}

