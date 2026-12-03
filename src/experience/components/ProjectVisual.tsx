import React from 'react'
import type { Media as CoverMedia } from '@/payload-types'
import type { PortfolioProject } from '@/lib/portfolio/types'
import { Media } from '@/components/Media'
import { cn } from '@/utilities/ui'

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
            <path d="M120 200 H520 M320 48 V352" stroke="rgba(255,255,255,0.07)" strokeWidth="1" />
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
            <line
              x1="274"
              y1="192"
              x2="382"
              y2="192"
              stroke="#FFFFFF"
              strokeWidth="2"
              strokeOpacity="0.85"
            />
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

/**
 * A CMS cover shown whole, whatever its proportions: padded inside the 16:10 frame, over a blurred,
 * darkened copy of itself that fills the rest. The layout scales with the frame (percentages and
 * container units), so the page transition's flying copy keeps the same composition at every size.
 */
const CoverStage: React.FC<{ cover: CoverMedia; priority?: boolean }> = ({ cover, priority }) => {
  const ratio = cover.width && cover.height ? cover.width / cover.height : 16 / 10

  return (
    <div className="relative aspect-[16/10] w-full overflow-hidden">
      {/* Oversized so the blur's soft edges stay outside the frame; blurred, so a tiny file is enough */}
      <div aria-hidden="true" className="absolute -inset-[12%]">
        <Media
          resource={cover}
          htmlElement={null}
          fill
          pictureClassName="absolute inset-0"
          size="160px"
          priority={priority}
          imgClassName="object-cover blur-2xl brightness-[0.55] saturate-150"
        />
      </div>

      <div className="absolute inset-0 flex items-center justify-center p-[6%] [container-type:size]">
        {/* Largest box with the picture's own proportions that fits the padded area. The hover zoom is a
            real `transform` (not Tailwind's `scale`): that is what the page transition carries over */}
        <div
          className="relative overflow-hidden rounded-md shadow-[0_18px_50px_-12px_rgba(0,0,0,0.75)] ring-1 ring-white/10 transition-transform duration-700 group-hover:[transform:scale(1.02)]"
          style={{ aspectRatio: ratio, width: `min(100cqw, ${100 * ratio}cqh)` }}
        >
          <Media
            resource={cover}
            htmlElement={null}
            fill
            pictureClassName="absolute inset-0"
            // Same for card and hero (sized for the hero), so the page transition's copy of the card
            // already holds the file the hero shows
            size="(min-width: 1120px) 1024px, 100vw"
            priority={priority}
            imgClassName="object-cover"
          />
        </div>
      </div>
    </div>
  )
}

interface ProjectVisualProps {
  project: PortfolioProject
  index: number
  /** `card` on the home page, `hero` on the project page: the page transition flies a copy of the card into the hero */
  variant: 'card' | 'hero'
  priority?: boolean
  className?: string
}

/**
 * The project's picture (CMS cover image, or the generative stage when none is uploaded), shared by
 * the home page card and the project page hero so the page transition can morph one into the other.
 * Both render the same 16:10 frame; `data-project-visual` / `data-project-hero` let the transition
 * find them (see `transitions/projectTransition.ts`).
 */
export const ProjectVisual: React.FC<ProjectVisualProps> = ({
  project,
  index,
  variant,
  priority,
  className,
}) => {
  const cover =
    project.coverImage && typeof project.coverImage === 'object' ? project.coverImage : null

  return (
    <div
      data-project-visual={project.slug}
      {...(variant === 'hero' ? { 'data-project-hero': project.slug } : {})}
      className={cn(
        'relative overflow-hidden rounded-sm border border-white/[0.12] bg-[#06060a] transition-colors duration-500 group-hover:border-[#B8A6FF]/45',
        className,
      )}
    >
      {cover ? (
        <CoverStage cover={cover} priority={priority} />
      ) : (
        <GenerativeProjectStage project={project} index={index} />
      )}
    </div>
  )
}
