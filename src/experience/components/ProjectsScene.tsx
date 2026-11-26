'use client'

import React, { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowUpRight, ExternalLink, Sparkles, X } from 'lucide-react'
import type { PortfolioProject } from '@/lib/portfolio/types'
import { experienceController } from '../state/experienceStore'
import { Media } from '@/components/Media'
import RichText from '@/components/RichText'
import { cn } from '@/utilities/ui'

gsap.registerPlugin(ScrollTrigger)

interface ProjectsSceneProps {
  projects: PortfolioProject[]
}

/**
 * Bespoke architectural vector visualizers when a CMS project does not yet have an uploaded screenshot.
 * Keeps the showcase feeling like an award-winning digital art installation at all times.
 */
const GenerativeProjectStage: React.FC<{ project: PortfolioProject; index: number }> = ({
  project,
  index,
}) => {
  const variant = index % 3

  return (
    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#06060a]">
      {/* Subtle architectural grid & radial violet light */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-85"
        style={{
          backgroundImage: `
            radial-gradient(65% 65% at 50% 50%, rgba(128, 102, 255, 0.16) 0%, rgba(3, 3, 3, 0) 75%),
            linear-gradient(to right, rgba(255,255,255,0.035) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255,255,255,0.035) 1px, transparent 1px)
          `,
          backgroundSize: '100% 100%, 44px 44px, 44px 44px',
        }}
      />

      {/* Bespoke Geometric Composition per Project Archetype */}
      <svg
        aria-hidden="true"
        viewBox="0 0 640 400"
        fill="none"
        className="absolute inset-0 h-full w-full transition-transform duration-700 group-hover:scale-[1.03]"
      >
        {variant === 0 && (
          <>
            {/* EventHive: Concentric Amphitheater & Pass Telemetry Nodes */}
            <circle cx="320" cy="200" r="138" stroke="rgba(184,166,255,0.22)" strokeWidth="1" />
            <circle
              cx="320"
              cy="200"
              r="96"
              stroke="rgba(255,255,255,0.16)"
              strokeDasharray="3 6"
              strokeWidth="1.2"
            />
            <circle cx="320" cy="200" r="52" stroke="rgba(128,102,255,0.5)" strokeWidth="1.2" />
            <path
              d="M120 200 H520 M320 48 V352"
              stroke="rgba(255,255,255,0.07)"
              strokeWidth="1"
            />
            <rect
              x="228"
              y="156"
              width="184"
              height="88"
              rx="8"
              fill="rgba(8,8,14,0.86)"
              stroke="rgba(184,166,255,0.42)"
            />
            <circle cx="256" cy="200" r="5" fill="#B8A6FF" />
            <line x1="274" y1="192" x2="382" y2="192" stroke="#FFFFFF" strokeWidth="2" strokeOpacity="0.85" />
            <line x1="274" y1="210" x2="346" y2="210" stroke="#858585" strokeWidth="1.5" />
          </>
        )}

        {variant === 1 && (
          <>
            {/* Dev Blog: Knowledge Graph & Syntax Thread Topology */}
            <rect
              x="126"
              y="78"
              width="388"
              height="244"
              rx="10"
              fill="rgba(7,7,12,0.82)"
              stroke="rgba(255,255,255,0.14)"
            />
            <line x1="126" y1="114" x2="514" y2="114" stroke="rgba(255,255,255,0.1)" />
            <circle cx="150" cy="96" r="4" fill="rgba(255,255,255,0.28)" />
            <circle cx="166" cy="96" r="4" fill="rgba(184,166,255,0.5)" />
            <circle cx="182" cy="96" r="4" fill="rgba(128,102,255,0.8)" />
            <path
              d="M166 154 H316 M166 182 H446 M166 210 H392 M194 246 H462 M194 272 H356"
              stroke="rgba(245,245,245,0.32)"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M166 246 L178 258 L198 236"
              stroke="#B8A6FF"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        )}

        {variant === 2 && (
          <>
            {/* Promptobia: Generative Vector Constellation & Token Matrix */}
            <polygon
              points="320,66 446,138 446,262 320,334 194,262 194,138"
              stroke="rgba(184,166,255,0.34)"
              strokeWidth="1.2"
              fill="rgba(128,102,255,0.04)"
            />
            <polygon
              points="320,112 402,158 402,242 320,288 238,242 238,158"
              stroke="rgba(255,255,255,0.2)"
              strokeWidth="1"
            />
            <line x1="320" y1="66" x2="320" y2="334" stroke="rgba(184,166,255,0.16)" />
            <line x1="194" y1="138" x2="446" y2="262" stroke="rgba(184,166,255,0.16)" />
            <line x1="446" y1="138" x2="194" y2="262" stroke="rgba(184,166,255,0.16)" />
            <circle cx="320" cy="200" r="10" fill="#FFFFFF" />
            <circle cx="320" cy="200" r="24" stroke="#B8A6FF" strokeOpacity="0.65" />
          </>
        )}
      </svg>

      {/* Architectural Corner Telemetry */}
      <div className="pointer-events-none absolute inset-x-6 top-5 flex items-center justify-between font-mono text-[10px] tracking-[0.22em] uppercase text-[#858585]">
        <span>CASE // 0{index + 1}</span>
        <span>{project.year || 'SELECTED'}</span>
      </div>

      <div className="pointer-events-none absolute inset-x-6 bottom-5 flex items-end justify-between">
        <div>
          <p className="font-mono text-[10px] tracking-[0.24em] uppercase text-[#B8A6FF]">
            {project.subtitle || 'Case Study'}
          </p>
          <p className="mt-1 text-xl font-light tracking-[-0.02em] text-white sm:text-2xl">
            {project.title}
          </p>
        </div>
        <span className="rounded-full border border-white/15 bg-[#030303]/80 px-3 py-1 font-mono text-[10px] text-[#F5F5F5]">
          INTERACTIVE SPEC
        </span>
      </div>
    </div>
  )
}

export const ProjectsScene: React.FC<ProjectsSceneProps> = ({ projects }) => {
  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const itemRefs = useRef<Array<HTMLElement | null>>([])

  // Synchronize active project index with Particle Engine aperture phase
  useEffect(() => {
    const triggers = itemRefs.current
      .filter((el): el is HTMLElement => Boolean(el))
      .map((el, idx) =>
        ScrollTrigger.create({
          trigger: el,
          start: 'top 58%',
          end: 'bottom 42%',
          onEnter: () => {
            experienceController.state.activeProjectIndex = idx
          },
          onEnterBack: () => {
            experienceController.state.activeProjectIndex = idx
          },
        }),
      )

    return () => {
      triggers.forEach((t) => t.kill())
    }
  }, [projects.length])

  // Native <dialog closedby="any"> light-dismiss fallback for browsers without closedBy
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    const onClose = () => {
      dialog.returnValue = ''
      setSelectedProject(null)
    }
    dialog.addEventListener('close', onClose)

    let cleanupFallback: (() => void) | undefined
    if (typeof HTMLDialogElement !== 'undefined' && !('closedBy' in HTMLDialogElement.prototype)) {
      const onClick = (event: MouseEvent) => {
        if (event.target !== dialog) return
        const rect = dialog.getBoundingClientRect()
        const isDialogContent =
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width
        if (!isDialogContent) {
          dialog.close()
        }
      }
      dialog.addEventListener('click', onClick)
      cleanupFallback = () => dialog.removeEventListener('click', onClick)
    }

    return () => {
      dialog.removeEventListener('close', onClose)
      cleanupFallback?.()
    }
  }, [])

  const openCaseStudyModal = (project: PortfolioProject) => {
    setSelectedProject(project)
    const dialog = dialogRef.current
    if (dialog && !dialog.open) {
      dialog.showModal()
    }
  }

  const closeCaseStudyModal = () => {
    const dialog = dialogRef.current
    if (dialog?.open) {
      dialog.close()
    }
  }

  return (
    <section
      id="projects"
      className="relative z-10 mx-auto max-w-[1380px] scroll-mt-20 px-6 py-28 md:px-14 md:py-36"
    >
      {/* Section Header */}
      <div className="dm-text-halo flex flex-col justify-between gap-6 border-b border-white/[0.12] pb-12 md:flex-row md:items-end">
        <div data-dm-reveal>
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="h-px w-8 bg-[#8066FF]" />
            <p className="font-mono text-[11px] tracking-[0.28em] uppercase text-[#B8A6FF]">
              03 / Selected Works
            </p>
          </div>
          <h2 className="mt-5 text-[2rem] leading-[1.12] font-light tracking-[-0.025em] text-white sm:text-[2.75rem] md:text-[3.25rem]">
            Digital <span className="dm-headline-glow font-normal">Case Studies.</span>
          </h2>
        </div>

        <p data-dm-reveal className="max-w-sm text-sm leading-[1.7] text-[#B0B0BE]">
          Production full-stack platforms engineered with clean domain models, modern frontends, and resilient APIs.
        </p>
      </div>

      {/* Editorial Full-Stage Case Study Spreads */}
      <div className="divide-y divide-white/[0.1]">
        {projects.map((project, idx) => {
          const isEven = idx % 2 === 1
          const indexStr = String(idx + 1).padStart(2, '0')
          const totalStr = String(projects.length).padStart(2, '0')

          return (
            <article
              key={project.id}
              ref={(el) => {
                itemRefs.current[idx] = el
              }}
              data-dm-reveal
              className="group grid grid-cols-1 items-center gap-10 py-16 lg:grid-cols-12 lg:gap-14 lg:py-24"
            >
              {/* Visual Frame Column */}
              <div
                className={cn(
                  'lg:col-span-7',
                  isEven ? 'lg:order-2' : 'lg:order-1',
                )}
              >
                <div className="relative overflow-hidden rounded-sm border border-white/[0.12] bg-[#06060a] transition-colors duration-500 group-hover:border-[#B8A6FF]/45">
                  {project.coverImage && typeof project.coverImage === 'object' ? (
                    <div className="relative aspect-[16/10] w-full overflow-hidden">
                      <Media
                        resource={project.coverImage}
                        imgClassName="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                      />
                    </div>
                  ) : (
                    <GenerativeProjectStage project={project} index={idx} />
                  )}
                </div>
              </div>

              {/* Editorial Narrative Column */}
              <div
                className={cn(
                  'dm-column-scrim dm-text-halo lg:col-span-5',
                  isEven ? 'lg:order-1' : 'lg:order-2',
                )}
              >
                <div className="flex items-center gap-3 font-mono text-xs text-[#A8A8B8]">
                  <span className="text-[#B8A6FF]">{indexStr}</span>
                  <span>/</span>
                  <span>{totalStr}</span>
                  {project.featured && (
                    <span className="ml-2 inline-flex items-center gap-1 rounded-full border border-[#8066FF]/45 bg-[#080812]/90 px-2.5 py-0.5 text-[10px] tracking-[0.16em] uppercase text-[#CFC4FF]">
                      <Sparkles aria-hidden="true" className="h-2.5 w-2.5" />
                      Featured
                    </span>
                  )}
                </div>

                <h3 className="mt-4 text-3xl font-light tracking-[-0.025em] text-white sm:text-4xl md:text-[2.65rem]">
                  {project.title}
                </h3>

                {project.subtitle && (
                  <p className="mt-2 text-sm font-medium tracking-[0.02em] text-[#CFC4FF]">
                    {project.subtitle}
                  </p>
                )}

                <p className="mt-5 text-[15px] leading-[1.78] text-[#B4B4C2] sm:text-base">
                  {project.shortDescription}
                </p>

                {/* Technology Taxonomy */}
                {project.technologies.length > 0 && (
                  <ul
                    aria-label={`${project.title} technologies`}
                    className="mt-6 flex flex-wrap gap-2"
                    role="list"
                  >
                    {project.technologies.map((tech) => (
                      <li
                        key={tech}
                        className="rounded-full border border-white/[0.15] bg-[#050508]/85 px-3 py-1 font-mono text-[11px] text-[#F5F5F5]"
                      >
                        {tech}
                      </li>
                    ))}
                  </ul>
                )}

                {/* Case Study Actions */}
                <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-white/[0.1] pt-6">
                  <button
                    type="button"
                    onClick={() => openCaseStudyModal(project)}
                    aria-label={`Inspect ${project.title} case study`}
                    className="inline-flex min-h-10 items-center gap-2 rounded-full bg-white px-5 py-2 text-xs font-medium tracking-[0.04em] uppercase text-[#030303] transition-all duration-300 hover:bg-[#B8A6FF]"
                  >
                    <span>Inspect Case Study</span>
                    <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                  </button>

                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Live demo for ${project.title}`}
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-white/[0.18] bg-[#050508]/80 px-4 py-2 text-xs tracking-[0.04em] text-[#F5F5F5] transition-colors hover:border-[#B8A6FF]/60 hover:text-white"
                    >
                      <span>Live Demo</span>
                      <ExternalLink aria-hidden="true" className="h-3 w-3 text-[#B8A6FF]" />
                    </a>
                  )}

                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`GitHub source for ${project.title}`}
                      className="inline-flex min-h-10 items-center gap-1.5 px-2 py-2 text-xs text-[#B8B8C6] transition-colors hover:text-white"
                    >
                      <span>Source Code ↗</span>
                    </a>
                  )}
                </div>
              </div>
            </article>
          )
        })}
      </div>

      {/* Native Accessible Modal Case Study Reader (<dialog closedby="any">) */}
      <dialog
        ref={dialogRef}
        data-lenis-prevent
        {...({ closedby: 'any' } as React.DialogHTMLAttributes<HTMLDialogElement>)}
        aria-labelledby="case-study-dialog-title"
        className="m-auto max-h-[88dvh] w-[min(92vw,880px)] overflow-y-auto rounded-md border border-white/15 bg-[#06060a] p-0 text-[#F5F5F5] shadow-[0_24px_90px_rgba(0,0,0,0.85)]"
      >
        {selectedProject && (
          <div className="p-6 sm:p-10">
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-6">
              <div>
                <p className="font-mono text-[11px] tracking-[0.24em] uppercase text-[#B8A6FF]">
                  {selectedProject.role || 'Full Stack Case Study'}
                  {selectedProject.year ? ` · ${selectedProject.year}` : ''}
                </p>
                <h2
                  id="case-study-dialog-title"
                  className="mt-2 text-2xl font-light tracking-[-0.02em] text-white sm:text-4xl"
                >
                  {selectedProject.title}
                </h2>
              </div>

              <button
                type="button"
                autoFocus
                onClick={closeCaseStudyModal}
                aria-label="Close case study"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 text-[#F5F5F5] transition-colors hover:border-[#B8A6FF]/60 hover:text-white"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>

            {selectedProject.coverImage && typeof selectedProject.coverImage === 'object' && (
              <div className="mt-6 overflow-hidden rounded-sm border border-white/10">
                <Media
                  resource={selectedProject.coverImage}
                  imgClassName="aspect-[16/9] w-full object-cover"
                />
              </div>
            )}

            <div className="mt-6 space-y-4 text-[15px] leading-[1.8] text-[#F5F5F5]/85">
              <p className="text-base font-normal text-white">
                {selectedProject.shortDescription}
              </p>

              {selectedProject.detailedRichText ? (
                <RichText
                  data={selectedProject.detailedRichText}
                  enableGutter={false}
                  className="prose-invert max-w-none text-[#858585]"
                />
              ) : (
                <p className="text-[#858585]">{selectedProject.detailedDescription}</p>
              )}
            </div>

            {selectedProject.gallery.length > 0 && (
              <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {selectedProject.gallery.map((g, gIdx) =>
                  typeof g.image === 'object' ? (
                    <figure
                      key={g.id || gIdx}
                      className="overflow-hidden rounded-sm border border-white/10 bg-[#030303]"
                    >
                      <Media
                        resource={g.image}
                        imgClassName="aspect-[16/10] w-full object-cover"
                      />
                      {g.caption && (
                        <figcaption className="px-3 py-2 font-mono text-[11px] text-[#858585]">
                          {g.caption}
                        </figcaption>
                      )}
                    </figure>
                  ) : null,
                )}
              </div>
            )}

            <div className="mt-8 border-t border-white/10 pt-6">
              <p className="font-mono text-[10px] tracking-[0.24em] uppercase text-[#858585]">
                Architecture & Technologies
              </p>
              <ul className="mt-3 flex flex-wrap gap-2" role="list">
                {selectedProject.technologies.map((tech) => (
                  <li
                    key={tech}
                    className="rounded-full border border-white/12 bg-white/[0.03] px-3.5 py-1 font-mono text-xs text-[#F5F5F5]"
                  >
                    {tech}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
              <div className="flex flex-wrap items-center gap-3">
                {selectedProject.liveUrl && (
                  <a
                    href={selectedProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 items-center gap-2 rounded-full bg-white px-5 py-2 text-xs font-medium uppercase tracking-wider text-[#030303] hover:bg-[#B8A6FF]"
                  >
                    <span>Launch Live Demo</span>
                    <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                  </a>
                )}
                {selectedProject.githubUrl && (
                  <a
                    href={selectedProject.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/15 px-5 py-2 text-xs uppercase tracking-wider text-[#F5F5F5] hover:border-[#B8A6FF]"
                  >
                    <span>View GitHub</span>
                    <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>

              <Link
                href={`/projects/${selectedProject.slug}`}
                onClick={closeCaseStudyModal}
                className="font-mono text-xs text-[#B8A6FF] underline-offset-4 hover:underline"
              >
                Open standalone page →
              </Link>
            </div>
          </div>
        )}
      </dialog>
    </section>
  )
}

