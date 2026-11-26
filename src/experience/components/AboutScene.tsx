import React from 'react'
import type {
  PortfolioAbout,
  PortfolioEducation,
  PortfolioExperience,
} from '@/lib/portfolio/types'
import RichText from '@/components/RichText'
import { Media } from '@/components/Media'

interface AboutSceneProps {
  about: PortfolioAbout
  experience: PortfolioExperience[]
  education: PortfolioEducation[]
}

export const AboutScene: React.FC<AboutSceneProps> = ({
  about,
  experience,
  education,
}) => {
  return (
    <section
      id="about"
      className="relative z-10 mx-auto max-w-[1380px] scroll-mt-20 px-6 py-28 md:px-14 md:py-36"
    >
      <div className="grid grid-cols-1 gap-16 lg:grid-cols-12 lg:gap-12">
        {/* Left Editorial Narrative Column — Protected by feathered obsidian scrim */}
        <div className="dm-column-scrim dm-text-halo lg:col-span-7">
          <div data-dm-reveal className="flex items-center gap-3">
            <span aria-hidden="true" className="h-px w-8 bg-[#8066FF]" />
            <p className="font-mono text-[11px] tracking-[0.28em] uppercase text-[#B8A6FF]">
              {about.eyebrow}
            </p>
          </div>

          <h2
            data-dm-reveal
            className="mt-6 text-[2rem] leading-[1.14] font-light tracking-[-0.025em] text-white sm:text-[2.65rem] md:text-[3.1rem]"
          >
            {about.headline}
          </h2>

          <p
            data-dm-reveal
            className="mt-8 text-lg leading-[1.68] font-light text-[#F5F5F5]/95 sm:text-xl"
          >
            {about.introduction}
          </p>

          <div
            data-dm-reveal
            className="mt-6 text-[15px] leading-[1.8] text-[#B0B0BE] sm:text-base"
          >
            {about.biographyRichText ? (
              <RichText
                data={about.biographyRichText}
                enableGutter={false}
                className="prose-invert max-w-none text-[#B0B0BE] prose-p:leading-[1.8] prose-strong:text-white"
              />
            ) : (
              <p>{about.biographyText}</p>
            )}
          </div>

          {/* Coordinates & Discipline Metadata Bar — Kept cleanly in left editorial column away from the 3D Sphere */}
          {(about.location || about.focusStatement) && (
            <div
              data-dm-reveal
              className="mt-10 grid grid-cols-1 gap-6 border-y border-white/[0.1] py-6 sm:grid-cols-2"
            >
              {about.location && (
                <div>
                  <p className="font-mono text-[10px] tracking-[0.24em] uppercase text-[#A0A0B0]">
                    Coordinates
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-white">{about.location}</p>
                </div>
              )}
              {about.focusStatement && (
                <div>
                  <p className="font-mono text-[10px] tracking-[0.24em] uppercase text-[#A0A0B0]">
                    Discipline
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#CFC4FF]">
                    {about.focusStatement}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Engineering Approach Pillars — Minimal Hairline Ledger */}
          {about.pillars.length > 0 && (
            <div data-dm-reveal className="mt-10">
              <dl className="divide-y divide-white/[0.09]">
                {about.pillars.map((pillar) => (
                  <div
                    key={pillar.id || pillar.indexLabel}
                    className="grid grid-cols-1 gap-2 py-6 sm:grid-cols-12 sm:gap-6"
                  >
                    <dt className="flex items-baseline gap-3 sm:col-span-5">
                      <span className="font-mono text-xs text-[#B8A6FF]">
                        {pillar.indexLabel}
                      </span>
                      <span className="text-[15.5px] font-medium tracking-[-0.01em] text-white">
                        {pillar.title}
                      </span>
                    </dt>
                    <dd className="text-sm leading-[1.7] text-[#B0B0BE] sm:col-span-7">
                      {pillar.description}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {/* Experience & Education Chronological Ledger (CMS Driven) */}
          {(experience.length > 0 || education.length > 0) && (
            <div
              data-dm-reveal
              className="mt-12 grid grid-cols-1 gap-10 border-t border-white/[0.1] pt-10 sm:grid-cols-2"
            >
              {experience.length > 0 && (
                <div>
                  <h3 className="font-mono text-[10.5px] tracking-[0.26em] uppercase text-[#A0A0B0]">
                    Experience
                  </h3>
                  <ul className="mt-5 space-y-6" role="list">
                    {experience.map((exp) => (
                      <li key={exp.id} className="group">
                        <p className="font-mono text-[11px] text-[#B8A6FF]">
                          {exp.startDate} — {exp.current ? 'Present' : exp.endDate || 'Present'}
                        </p>
                        <p className="mt-1 text-base font-medium text-white">
                          {exp.position}
                        </p>
                        <p className="text-sm text-[#F5F5F5]/85">{exp.company}</p>
                        {exp.description && (
                          <p className="mt-2 text-[13.5px] leading-relaxed text-[#B0B0BE]">
                            {exp.description}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {education.length > 0 && (
                <div>
                  <h3 className="font-mono text-[10.5px] tracking-[0.26em] uppercase text-[#A0A0B0]">
                    Education
                  </h3>
                  <ul className="mt-5 space-y-6" role="list">
                    {education.map((edu) => (
                      <li key={edu.id}>
                        <p className="font-mono text-[11px] text-[#B8A6FF]">
                          {edu.startDate}
                          {edu.endDate ? ` — ${edu.endDate}` : ''}
                        </p>
                        <p className="mt-1 text-base font-medium text-white">
                          {edu.degree}
                        </p>
                        <p className="text-sm text-[#F5F5F5]/85">{edu.institution}</p>
                        {edu.description && (
                          <p className="mt-2 text-[13.5px] leading-relaxed text-[#B0B0BE]">
                            {edu.description}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Dedicated Negative-Space Stage for the 3D Geodesic Particle Sphere */}
        <div className="relative flex flex-col justify-center lg:col-span-5">
          {about.profileImage && typeof about.profileImage === 'object' && (
            <div
              data-dm-reveal
              className="max-w-xs overflow-hidden rounded-sm border border-white/15 bg-[#050508]/92 p-2 shadow-2xl lg:ml-auto"
            >
              <Media
                resource={about.profileImage}
                imgClassName="aspect-[4/5] w-full object-cover grayscale contrast-110 transition-all duration-700 hover:grayscale-0"
              />
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
