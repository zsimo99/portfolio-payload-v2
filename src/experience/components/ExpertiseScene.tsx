'use client'

import React, { useState } from 'react'
import type { PortfolioSkill, SkillCategory } from '@/lib/portfolio/types'
import { Media } from '@/components/Media'
import { cn } from '@/utilities/ui'

interface ExpertiseSceneProps {
  skills: PortfolioSkill[]
}

const DOMAIN_METADATA: Record<
  SkillCategory,
  { index: string; label: string; clusterId: number; note: string }
> = {
  frontend: {
    index: '01',
    label: 'Frontend & Interactive Interfaces',
    clusterId: 0,
    note: 'Component architecture, SSR/RSC rendering, type safety & WebGL motion',
  },
  backend: {
    index: '02',
    label: 'Backend & Distributed Systems',
    clusterId: 1,
    note: 'Service orchestration, REST/GraphQL APIs, authentication & enterprise runtimes',
  },
  database: {
    index: '03',
    label: 'Persistence & Data Architecture',
    clusterId: 2,
    note: 'Relational ACID schemas, document aggregations, indexing & caching',
  },
  architecture: {
    index: '04',
    label: 'Cloud, Tooling & Architecture',
    clusterId: 3,
    note: 'Containers, CI/CD pipelines, testing & observability',
  },
}

const CATEGORY_ORDER: SkillCategory[] = ['frontend', 'backend', 'database', 'architecture']

export const ExpertiseScene: React.FC<ExpertiseSceneProps> = ({ skills }) => {
  const [activeSkillId, setActiveSkillId] = useState<string | null>(null)

  const grouped = CATEGORY_ORDER.map((category) => ({
    category,
    meta: DOMAIN_METADATA[category],
    items: skills
      .filter((s) => s.category === category)
      .sort((a, b) => a.order - b.order),
  })).filter((group) => group.items.length > 0)

  const handleEnterSkill = (skillId: string) => {
    setActiveSkillId(skillId)
  }

  const handleLeaveSkill = () => {
    setActiveSkillId(null)
  }

  return (
    <section
      id="expertise"
      className="dm-text-halo relative z-10 mx-auto max-w-[1380px] scroll-mt-20 px-6 py-28 md:px-14 md:py-36"
    >
      {/* Editorial Section Header */}
      <div className="flex flex-col justify-between gap-6 border-b border-white/[0.12] pb-12 md:flex-row md:items-end">
        <div data-dm-reveal>
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="h-px w-8 bg-[#8066FF]" />
            <p className="font-mono text-[11px] tracking-[0.28em] uppercase text-[#B8A6FF]">
              02 / Technical Stack & Craft
            </p>
          </div>
          <h2 className="mt-5 max-w-2xl text-[2rem] leading-[1.12] font-light tracking-[-0.025em] text-white sm:text-[2.75rem] md:text-[3.25rem]">
            Precision tools across the{' '}
            <span className="dm-headline-glow font-normal">modern stack.</span>
          </h2>
        </div>

        <p
          data-dm-reveal
          className="max-w-sm text-sm leading-[1.7] text-[#B0B0BE] md:text-right"
        >
          Core technologies and runtimes across interactive interfaces, distributed backends, and data systems.
        </p>
      </div>

      {/* Typographic Domain Compositions (Zero Skill Cards / Zero Progress Bars) */}
      <div className="divide-y divide-white/[0.1]">
        {grouped.map(({ category, meta, items }) => (
          <div
            key={category}
            data-dm-reveal
            onMouseLeave={handleLeaveSkill}
            className="grid grid-cols-1 gap-8 py-12 lg:grid-cols-12 lg:gap-10 lg:py-16"
          >
            {/* Domain Column */}
            <div className="lg:col-span-4">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-xs text-[#B8A6FF]">{meta.index}</span>
                <h3 className="text-base font-medium tracking-[0.01em] text-white">
                  {meta.label}
                </h3>
              </div>
              <p className="mt-2.5 max-w-xs text-[13px] leading-relaxed text-[#B0B0BE]">
                {meta.note}
              </p>
            </div>

            {/* Editorial Typographic Stream */}
            <div className="lg:col-span-8">
              <ul className="flex flex-wrap items-baseline gap-x-7 gap-y-5 sm:gap-x-10" role="list">
                {items.map((skill, idx) => {
                  const isHovered = activeSkillId === skill.id
                  const isDimmed = activeSkillId !== null && !isHovered

                  return (
                    <li key={skill.id} className="group relative">
                      <button
                        type="button"
                        onMouseEnter={() => handleEnterSkill(skill.id)}
                        onFocus={() => handleEnterSkill(skill.id)}
                        onBlur={handleLeaveSkill}
                        className="text-left focus-visible:outline-2 focus-visible:outline-[#B8A6FF] focus-visible:outline-offset-4"
                      >
                        <span className="flex items-baseline gap-2.5">
                          {skill.icon && typeof skill.icon === 'object' && (
                            <Media
                              resource={skill.icon}
                              size="40px"
                              imgClassName="h-5 w-5 object-contain opacity-80"
                            />
                          )}
                          <span
                            className={cn(
                              'text-[1.75rem] leading-none font-light tracking-[-0.03em] transition-all duration-300 sm:text-[2.35rem] md:text-[2.75rem]',
                              isHovered
                                ? 'text-white drop-shadow-[0_0_22px_rgba(184,166,255,0.65)]'
                                : isDimmed
                                  ? 'text-white/45'
                                  : 'text-[#F5F5F5] hover:text-white',
                            )}
                          >
                            {skill.name}
                          </span>
                          <span className="font-mono text-[10px] text-[#B8A6FF]">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                        </span>

                        {skill.descriptor && (
                          <span
                            className={cn(
                              'mt-1.5 block font-mono text-[11px] tracking-[0.04em] transition-colors duration-300',
                              isHovered ? 'text-[#CFC4FF]' : 'text-[#A8A8B8]',
                            )}
                          >
                            {skill.descriptor}
                          </span>
                        )}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
