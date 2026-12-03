import type { Media } from '@/payload-types'
import type { DefaultTypedEditorState } from '@payloadcms/richtext-lexical'

export type SocialPlatform = 'github' | 'linkedin' | 'x' | 'email' | 'website'

export interface SocialLinkItem {
  id?: string | null
  platform: SocialPlatform
  label: string
  url: string
}

export interface NavItem {
  id?: string | null
  label: string
  href: string
  sceneIndex?: number
}

export interface PortfolioSettings {
  name: string
  monogramText: string
  professionalTitle: string
  heroHeadlinePrefix: string
  heroHeadlineHighlight: string
  heroDescription: string
  primaryCtaLabel: string
  primaryCtaHref: string
  secondaryCtaLabel: string
  secondaryCtaHref: string
  headerCtaLabel: string
  headerCtaHref: string
  email: string
  availableForWork: boolean
  availabilityLabel: string
  logo?: Media | string | null
  shareImage?: Media | string | null
  navItems: NavItem[]
  socialLinks: SocialLinkItem[]
}

export interface ApproachPillar {
  id?: string | null
  indexLabel: string
  title: string
  description: string
}

export interface PortfolioAbout {
  eyebrow: string
  headline: string
  introduction: string
  biographyText: string
  biographyRichText?: DefaultTypedEditorState | null
  profileImage?: Media | string | null
  location?: string
  yearsOfExperience?: string
  focusStatement?: string
  pillars: ApproachPillar[]
}

export type SkillCategory = 'frontend' | 'backend' | 'database' | 'architecture'

export interface PortfolioSkill {
  id: string
  name: string
  category: SkillCategory
  descriptor?: string | null
  icon?: Media | string | null
  order: number
}

export interface ProjectGalleryItem {
  id?: string | null
  image: Media | string
  caption?: string | null
}

export interface PortfolioProject {
  id: string
  title: string
  slug: string
  subtitle?: string | null
  shortDescription: string
  detailedDescription: string
  detailedRichText?: DefaultTypedEditorState | null
  role?: string | null
  year?: string | null
  coverImage?: Media | string | null
  gallery: ProjectGalleryItem[]
  technologies: string[]
  liveUrl?: string | null
  githubUrl?: string | null
  featured: boolean
  order: number
  accentTone?: string | null
}

export interface PortfolioExperience {
  id: string
  company: string
  position: string
  description: string
  startDate: string
  endDate?: string | null
  current?: boolean | null
  technologies: string[]
  order: number
}

export interface PortfolioEducation {
  id: string
  institution: string
  degree: string
  description?: string | null
  startDate: string
  endDate?: string | null
  order: number
}

export interface PortfolioContact {
  eyebrow: string
  headline: string
  supportingCopy: string
  email: string
  availabilityMessage: string
  ctaLabel: string
  locationLabel?: string | null
  socialLinks: SocialLinkItem[]
}

export interface PortfolioData {
  settings: PortfolioSettings
  about: PortfolioAbout
  skills: PortfolioSkill[]
  projects: PortfolioProject[]
  experience: PortfolioExperience[]
  education: PortfolioEducation[]
  contact: PortfolioContact
}

