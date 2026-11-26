'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, Check, Copy } from 'lucide-react'
import type { PortfolioContact } from '@/lib/portfolio/types'

interface ContactSceneProps {
  contact: PortfolioContact
  ownerName: string
}

export const ContactScene: React.FC<ContactSceneProps> = ({ contact, ownerName }) => {
  const [copied, setCopied] = useState(false)

  const handleCopyEmail = async () => {
    if (!contact.email) return
    try {
      await navigator.clipboard.writeText(contact.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2600)
    } catch {
      // Clipboard fallback ignored cleanly
    }
  }

  // Highlight last word of closing headline in luminous lavender-violet
  const headlineWords = contact.headline.trim().split(/\s+/)
  const lastWord = headlineWords.length > 1 ? headlineWords[headlineWords.length - 1] : ''
  const leadingPhrase =
    headlineWords.length > 1 ? headlineWords.slice(0, -1).join(' ') : contact.headline

  return (
    <section
      id="contact"
      className="relative z-10 flex min-h-[96dvh] scroll-mt-20 flex-col justify-between px-6 pt-28 pb-24 md:px-14 md:pt-32 md:pb-28"
    >
      <div className="dm-text-halo mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center text-center">
        <div data-dm-reveal className="flex items-center gap-3">
          <span aria-hidden="true" className="h-px w-8 bg-gradient-to-r from-transparent to-[#8066FF]" />
          <p className="font-mono text-[11px] tracking-[0.28em] uppercase text-[#B8A6FF]">
            {contact.eyebrow}
          </p>
          <span aria-hidden="true" className="h-px w-8 bg-gradient-to-l from-transparent to-[#8066FF]" />
        </div>

        <h2
          data-dm-reveal
          className="mt-6 max-w-3xl text-[2.35rem] leading-[1.08] font-light tracking-[-0.03em] text-white sm:text-[3.4rem] md:text-[4.35rem]"
        >
          {leadingPhrase}{' '}
          {lastWord && <span className="dm-headline-glow font-medium">{lastWord}</span>}
        </h2>

        <p
          data-dm-reveal
          className="mt-6 max-w-xl text-[15px] leading-[1.75] text-[#C0C0CE] sm:text-base"
        >
          {contact.supportingCopy}
        </p>

        {/* Primary Contact CTA & Direct Email Copy */}
        <div
          data-dm-reveal
          className="mt-10 flex flex-wrap items-center justify-center gap-4"
        >
          <a
            href={`mailto:${contact.email}`}
            className="group inline-flex min-h-12 items-center gap-3 rounded-full bg-gradient-to-b from-[#FFFFFF] via-[#F2EDFF] to-[#DCD0FF] px-8 py-3.5 text-sm font-medium tracking-[0.02em] text-[#030303] shadow-[0_0_36px_rgba(184,166,255,0.45)] transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_0_52px_rgba(184,166,255,0.72)]"
          >
            <span>{contact.ctaLabel}</span>
            <ArrowUpRight
              aria-hidden="true"
              className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </a>

          <button
            type="button"
            onClick={handleCopyEmail}
            aria-label={`Copy email address ${contact.email}`}
            className="inline-flex min-h-12 items-center gap-2.5 rounded-full border border-white/[0.18] bg-[#050508]/88 px-6 py-3.5 font-mono text-xs tracking-[0.03em] text-[#F5F5F5] backdrop-blur-sm transition-all duration-300 hover:border-[#B8A6FF]/60 hover:text-white"
          >
            <span>{contact.email}</span>
            {copied ? (
              <Check aria-hidden="true" className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Copy aria-hidden="true" className="h-3.5 w-3.5 text-[#B8A6FF]" />
            )}
          </button>
        </div>

        {/* Accessible Polite Status Region for Copy Feedback */}
        <div aria-live="polite" className="mt-3 h-5 font-mono text-[11px] text-[#CFC4FF]">
          {copied ? 'Email copied to clipboard.' : ''}
        </div>

        {/* Social Links Row */}
        {contact.socialLinks.length > 0 && (
          <ul
            data-dm-reveal
            className="mt-6 flex flex-wrap items-center justify-center gap-7 border-t border-white/[0.1] pt-8"
            role="list"
          >
            {contact.socialLinks.map((social) => (
              <li key={social.id || social.url}>
                <a
                  href={social.url}
                  target={social.url.startsWith('mailto:') ? undefined : '_blank'}
                  rel={social.url.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
                  className="group inline-flex min-h-8 items-center gap-1.5 text-xs font-medium tracking-[0.14em] uppercase text-[#C4C4D2] transition-colors duration-300 hover:text-white"
                >
                  <span>{social.label}</span>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="h-3.5 w-3.5 text-[#B8A6FF] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </a>
              </li>
            ))}
          </ul>
        )}

        {contact.availabilityMessage && (
          <p className="mt-6 text-xs text-[#B0B0BE]">{contact.availabilityMessage}</p>
        )}
      </div>

      {/* Minimal Editorial Footer Colophon */}
      <footer className="mx-auto mt-16 flex w-full max-w-[1380px] flex-col items-center justify-between gap-4 border-t border-white/[0.07] pt-6 pb-10 text-xs text-[#858585] sm:flex-row">
        <p>
          © {new Date().getFullYear()} {ownerName}. Engineered as{' '}
          <span className="text-[#F5F5F5]">DIGITAL MATTER</span>.
        </p>
        <div className="flex items-center gap-6 font-mono text-[11px]">
          {contact.locationLabel && <span>{contact.locationLabel}</span>}
          <Link href="/admin" className="text-[#858585]/70 transition-colors hover:text-[#B8A6FF]">
            CMS
          </Link>
        </div>
      </footer>
    </section>
  )
}

