'use client'

import React, { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowUpRight, ExternalLink, Sparkles } from 'lucide-react'
import type { PortfolioProject } from '@/lib/portfolio/types'
import { experienceController } from '../state/experienceStore'
import { cn } from '@/utilities/ui'
import { ProjectLink } from './ProjectLink'
import { ProjectVisual } from './ProjectVisual'

gsap.registerPlugin(ScrollTrigger)

interface ProjectsSceneProps {
  projects: PortfolioProject[]
}

export const ProjectsScene: React.FC<ProjectsSceneProps> = ({ projects }) => {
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
          Production full-stack platforms engineered with clean domain models, modern frontends, and
          resilient APIs.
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
              <div className={cn('lg:col-span-7', isEven ? 'lg:order-2' : 'lg:order-1')}>
                {/* Clicking the picture opens the case study; the picture flies into the page's hero */}
                <ProjectLink
                  slug={project.slug}
                  tabIndex={-1}
                  aria-hidden="true"
                  className="block cursor-pointer"
                >
                  <ProjectVisual project={project} index={idx} variant="card" />
                </ProjectLink>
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
                  <ProjectLink
                    slug={project.slug}
                    className="transition-colors duration-300 hover:text-[#CFC4FF] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B8A6FF]"
                  >
                    {project.title}
                  </ProjectLink>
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
                  <ProjectLink
                    slug={project.slug}
                    aria-label={`Inspect ${project.title} case study`}
                    className="inline-flex min-h-10 items-center gap-2 rounded-full bg-white px-5 py-2 text-xs font-medium tracking-[0.04em] uppercase text-[#030303] transition-all duration-300 hover:bg-[#B8A6FF]"
                  >
                    <span>Inspect Case Study</span>
                    <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                  </ProjectLink>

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
    </section>
  )
}
