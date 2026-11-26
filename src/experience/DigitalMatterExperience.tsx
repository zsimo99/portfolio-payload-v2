import React from 'react'
import type { PortfolioData } from '@/lib/portfolio/types'
import { ParticleBackdrop } from './particles/ParticleBackdrop'
import { ScrollChoreographer } from './scroll/ScrollChoreographer'
import { SmoothScrollProvider } from './scroll/SmoothScrollProvider'
import { NavigationBar } from './components/NavigationBar'
import { ViewportHUD } from './components/ViewportHUD'
import { HeroScene } from './components/HeroScene'
import { AboutScene } from './components/AboutScene'
import { ExpertiseScene } from './components/ExpertiseScene'
import { ProjectsScene } from './components/ProjectsScene'
import { ContactScene } from './components/ContactScene'

interface DigitalMatterExperienceProps {
  data: PortfolioData
}

export const DigitalMatterExperience: React.FC<DigitalMatterExperienceProps> = ({ data }) => {
  return (
    <div className="relative min-h-dvh w-full bg-[#030303] text-[#F5F5F5]">
      {/* Persistent Independent 3D WebGL Particle Engine */}
      <ParticleBackdrop />

      {/* Lenis Smooth Scrolling + GSAP ScrollTrigger Synchronizer */}
      <SmoothScrollProvider />
      <ScrollChoreographer />

      {/* Minimal Top Navigation */}
      <NavigationBar
        name={data.settings.name}
        navItems={data.settings.navItems}
        ctaLabel={data.settings.headerCtaLabel}
        ctaHref={data.settings.headerCtaHref}
        logo={data.settings.logo}
        isHomeExperience
      />

      {/* Editorial Viewport Telemetry & Accessible Motion Controls */}
      <ViewportHUD
        availableForWork={data.settings.availableForWork}
        availabilityLabel={data.settings.availabilityLabel}
        socialLinks={data.settings.socialLinks}
        email={data.settings.email}
      />

      {/* Continuous Scroll-Driven Narrative Journey */}
      <main id="main-content" className="relative z-10">
        <HeroScene settings={data.settings} />
        <AboutScene
          about={data.about}
          experience={data.experience}
          education={data.education}
        />
        <ExpertiseScene skills={data.skills} />
        <ProjectsScene projects={data.projects} />
        <ContactScene contact={data.contact} ownerName={data.settings.name} />
      </main>
    </div>
  )
}

