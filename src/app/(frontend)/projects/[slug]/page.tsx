import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'
import React from 'react'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'

import { LivePreviewListener } from '@/components/LivePreviewListener'
import { Media } from '@/components/Media'
import RichText from '@/components/RichText'
import { NavigationBar } from '@/experience/components/NavigationBar'
import { ProjectBackLink } from '@/experience/components/ProjectLink'
import { ProjectVisual } from '@/experience/components/ProjectVisual'
import { ScrollToTopButton } from '@/experience/components/ScrollToTopButton'
import { SmoothScrollProvider } from '@/experience/scroll/SmoothScrollProvider'
import { getPortfolioData, getProjectBySlug } from '@/lib/portfolio/queries'

type Args = {
  params: Promise<{
    slug: string
  }>
}

export async function generateStaticParams() {
  const data = await getPortfolioData()
  return data.projects.map((p) => ({ slug: p.slug }))
}

export default async function ProjectCaseStudyPage({ params }: Args) {
  const { slug } = await params
  const { isEnabled: draft } = await draftMode()
  const { project, index, settings } = await getProjectBySlug(decodeURIComponent(slug), { draft })

  if (!project) {
    notFound()
  }

  return (
    <div className="min-h-dvh bg-[#030303] text-[#F5F5F5]">
      <SmoothScrollProvider />
      {draft && <LivePreviewListener />}

      <NavigationBar
        name={settings.name}
        navItems={settings.navItems}
        ctaLabel={settings.headerCtaLabel}
        ctaHref={settings.headerCtaHref}
        logo={settings.logo}
        isHomeExperience={false}
      />

      <main id="main-content" className="mx-auto max-w-[1120px] px-6 pt-32 pb-28 md:px-12 md:pt-40">
        <ProjectBackLink
          slug={project.slug}
          className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.18em] uppercase text-[#858585] transition-colors hover:text-[#B8A6FF]"
        >
          <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
          <span>Back to Selected Works</span>
        </ProjectBackLink>

        {/* Hero visual: the same picture as the home page card, which flies here on navigation */}
        <ProjectVisual project={project} index={index} variant="hero" priority className="mt-8" />

        <header className="mt-12 border-b border-white/10 pb-12">
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs tracking-[0.2em] uppercase text-[#B8A6FF]">
            <span>{project.role || 'Full Stack Case Study'}</span>
            {project.year && <span>· {project.year}</span>}
          </div>

          <h1 className="mt-4 text-4xl font-light tracking-[-0.03em] text-white sm:text-5xl md:text-6xl">
            {project.title}
          </h1>

          {project.subtitle && (
            <p className="mt-3 text-lg font-light text-[#B8A6FF]">{project.subtitle}</p>
          )}

          <p className="mt-6 max-w-3xl text-base leading-[1.8] text-[#858585] sm:text-lg">
            {project.shortDescription}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-6 py-2.5 text-xs font-medium tracking-[0.06em] uppercase text-[#030303] transition-colors hover:bg-[#B8A6FF]"
              >
                <span>Live Demo</span>
                <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
              </a>
            )}
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/16 px-6 py-2.5 text-xs tracking-[0.06em] uppercase text-[#F5F5F5] transition-colors hover:border-[#B8A6FF]"
              >
                <span>GitHub Repository</span>
                <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
              </a>
            )}
          </div>
        </header>

        <div className="mt-14 grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <h2 className="font-mono text-[11px] tracking-[0.24em] uppercase text-[#B8A6FF]">
              Overview & Engineering
            </h2>
            <div className="mt-5 text-base leading-[1.85] text-[#F5F5F5]/85">
              {project.detailedRichText ? (
                <RichText
                  data={project.detailedRichText}
                  enableGutter={false}
                  className="prose-invert max-w-none text-[#858585]"
                />
              ) : (
                <p className="text-[#858585]">{project.detailedDescription}</p>
              )}
            </div>
          </div>

          <aside className="lg:col-span-4">
            <div className="border-l border-white/12 pl-6">
              <h2 className="font-mono text-[11px] tracking-[0.24em] uppercase text-[#858585]">
                Technologies
              </h2>
              <ul className="mt-4 flex flex-wrap gap-2" role="list">
                {project.technologies.map((tech) => (
                  <li
                    key={tech}
                    className="rounded-full border border-white/12 bg-white/[0.03] px-3.5 py-1 font-mono text-xs text-[#F5F5F5]"
                  >
                    {tech}
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>

        {project.gallery.length > 0 && (
          <section aria-label="Project gallery" className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2">
            {project.gallery.map((g, i) =>
              typeof g.image === 'object' ? (
                <figure
                  key={g.id || i}
                  className="overflow-hidden rounded-sm border border-white/10 bg-[#06060a]"
                >
                  <Media resource={g.image} imgClassName="aspect-[16/10] w-full object-cover" />
                  {g.caption && (
                    <figcaption className="px-4 py-3 font-mono text-xs text-[#858585]">
                      {g.caption}
                    </figcaption>
                  )}
                </figure>
              ) : null,
            )}
          </section>
        )}
      </main>

      <ScrollToTopButton className="fixed right-6 bottom-6 z-30 md:right-12 md:bottom-8" />
    </div>
  )
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { slug } = await params
  const { project, settings } = await getProjectBySlug(decodeURIComponent(slug))
  if (!project) {
    return { title: 'Project Not Found' }
  }
  return {
    title: `${project.title} — Case Study`,
    description: project.shortDescription,
    openGraph: {
      title: `${project.title} | ${settings.name}`,
      description: project.shortDescription,
    },
  }
}

