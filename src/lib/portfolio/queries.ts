import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { unstable_cache } from 'next/cache'

import { PORTFOLIO_CACHE_TAG } from '@/hooks/revalidatePortfolio'
import { defaultPortfolioData } from './defaults'
import type {
  PortfolioData,
  PortfolioProject,
  PortfolioSkill,
  SkillCategory,
  SocialLinkItem,
  SocialPlatform,
} from './types'

function normalizeSocialPlatform(val?: string | null): SocialPlatform {
  if (val === 'github' || val === 'linkedin' || val === 'x' || val === 'email' || val === 'website') {
    return val
  }
  return 'website'
}

function normalizeSkillCategory(val?: string | null): SkillCategory {
  if (val === 'frontend' || val === 'backend' || val === 'database' || val === 'architecture') {
    return val
  }
  return 'frontend'
}

async function fetchPortfolioUncached(draft: boolean): Promise<PortfolioData> {
  try {
    const payload = await getPayload({ config: configPromise })

    const [
      siteSettingsDoc,
      aboutDoc,
      contactDoc,
      projectsRes,
      skillsRes,
      experienceRes,
      educationRes,
    ] = await Promise.all([
      payload.findGlobal({ slug: 'site-settings', depth: 1, draft }),
      payload.findGlobal({ slug: 'about', depth: 1, draft }),
      payload.findGlobal({ slug: 'contact', depth: 1, draft }),
      payload.find({
        collection: 'projects',
        depth: 2,
        draft,
        overrideAccess: draft,
        limit: 50,
        pagination: false,
        sort: 'order',
      }),
      payload.find({
        collection: 'skills',
        depth: 1,
        limit: 100,
        pagination: false,
        sort: 'order',
      }),
      payload.find({
        collection: 'experience',
        depth: 1,
        limit: 50,
        pagination: false,
        sort: 'order',
      }),
      payload.find({
        collection: 'education',
        depth: 1,
        limit: 50,
        pagination: false,
        sort: 'order',
      }),
    ])

    // Determine whether Payload CMS has been seeded/configured yet
    const isCmsInitialized =
      Boolean(siteSettingsDoc?.updatedAt) ||
      projectsRes.docs.length > 0 ||
      skillsRes.docs.length > 0

    if (!isCmsInitialized) {
      return defaultPortfolioData
    }

    const mappedSocials: SocialLinkItem[] =
      siteSettingsDoc?.socialLinks && siteSettingsDoc.socialLinks.length > 0
        ? siteSettingsDoc.socialLinks.map((s) => ({
            id: s.id,
            platform: normalizeSocialPlatform(s.platform),
            label: s.label,
            url: s.url,
          }))
        : defaultPortfolioData.settings.socialLinks

    const settings: PortfolioData['settings'] = {
      name: siteSettingsDoc?.name || defaultPortfolioData.settings.name,
      monogramText: (siteSettingsDoc?.name || 'M').trim().charAt(0).toUpperCase(),
      professionalTitle:
        siteSettingsDoc?.professionalTitle || defaultPortfolioData.settings.professionalTitle,
      heroHeadlinePrefix:
        siteSettingsDoc?.heroHeadlinePrefix || defaultPortfolioData.settings.heroHeadlinePrefix,
      heroHeadlineHighlight:
        siteSettingsDoc?.heroHeadlineHighlight ||
        defaultPortfolioData.settings.heroHeadlineHighlight,
      heroDescription:
        siteSettingsDoc?.heroDescription || defaultPortfolioData.settings.heroDescription,
      primaryCtaLabel:
        siteSettingsDoc?.primaryCtaLabel || defaultPortfolioData.settings.primaryCtaLabel,
      primaryCtaHref:
        siteSettingsDoc?.primaryCtaHref || defaultPortfolioData.settings.primaryCtaHref,
      secondaryCtaLabel:
        siteSettingsDoc?.secondaryCtaLabel || defaultPortfolioData.settings.secondaryCtaLabel,
      secondaryCtaHref:
        siteSettingsDoc?.secondaryCtaHref || defaultPortfolioData.settings.secondaryCtaHref,
      headerCtaLabel:
        siteSettingsDoc?.headerCtaLabel || defaultPortfolioData.settings.headerCtaLabel,
      headerCtaHref:
        siteSettingsDoc?.headerCtaHref || defaultPortfolioData.settings.headerCtaHref,
      email: siteSettingsDoc?.email || defaultPortfolioData.settings.email,
      availableForWork:
        typeof siteSettingsDoc?.availableForWork === 'boolean'
          ? siteSettingsDoc.availableForWork
          : defaultPortfolioData.settings.availableForWork,
      availabilityLabel:
        siteSettingsDoc?.availabilityLabel || defaultPortfolioData.settings.availabilityLabel,
      logo: siteSettingsDoc?.logo || null,
      shareImage: siteSettingsDoc?.shareImage || null,
      navItems:
        siteSettingsDoc?.navItems && siteSettingsDoc.navItems.length > 0
          ? siteSettingsDoc.navItems.map((n, i) => ({
              id: n.id,
              label: n.label,
              href: n.href,
              sceneIndex: typeof n.sceneIndex === 'number' ? n.sceneIndex : i,
            }))
          : defaultPortfolioData.settings.navItems,
      socialLinks: mappedSocials,
    }

    const about: PortfolioData['about'] = {
      eyebrow: aboutDoc?.eyebrow || defaultPortfolioData.about.eyebrow,
      headline: aboutDoc?.headline || defaultPortfolioData.about.headline,
      introduction: aboutDoc?.introduction || defaultPortfolioData.about.introduction,
      biographyText: aboutDoc?.biographyText || defaultPortfolioData.about.biographyText,
      biographyRichText: aboutDoc?.biography || null,
      profileImage: aboutDoc?.profileImage || null,
      location: aboutDoc?.location ?? defaultPortfolioData.about.location,
      focusStatement: aboutDoc?.focusStatement ?? defaultPortfolioData.about.focusStatement,
      pillars:
        aboutDoc?.pillars && aboutDoc.pillars.length > 0
          ? aboutDoc.pillars.map((p) => ({
              id: p.id,
              indexLabel: p.indexLabel,
              title: p.title,
              description: p.description,
            }))
          : defaultPortfolioData.about.pillars,
    }

    const skills: PortfolioSkill[] = skillsRes.docs.map((s) => ({
      id: String(s.id),
      name: s.name,
      category: normalizeSkillCategory(s.category),
      descriptor: s.descriptor || null,
      icon: s.icon || null,
      order: typeof s.order === 'number' ? s.order : 1,
    }))

    const projects: PortfolioProject[] = projectsRes.docs.map((p) => ({
      id: String(p.id),
      title: p.title,
      slug: p.slug || String(p.id),
      subtitle: p.subtitle || null,
      shortDescription: p.shortDescription,
      detailedDescription: p.detailedDescription || p.shortDescription,
      detailedRichText: p.content || null,
      role: p.role || null,
      year: p.year || null,
      coverImage: p.coverImage || null,
      gallery: (p.gallery || []).map((g) => ({
        id: g.id,
        image: g.image,
        caption: g.caption || null,
      })),
      technologies: (p.technologies || []).map((t) => t.name).filter(Boolean),
      liveUrl: p.liveUrl || null,
      githubUrl: p.githubUrl || null,
      featured: Boolean(p.featured),
      order: typeof p.order === 'number' ? p.order : 1,
    }))

    const experience: PortfolioData['experience'] = experienceRes.docs.map((e) => ({
      id: String(e.id),
      company: e.company,
      position: e.position,
      description: e.description,
      startDate: e.startDate,
      endDate: e.endDate || null,
      current: Boolean(e.current),
      technologies: (e.technologies || []).map((t) => t.name).filter(Boolean),
      order: typeof e.order === 'number' ? e.order : 1,
    }))

    const education: PortfolioData['education'] = educationRes.docs.map((ed) => ({
      id: String(ed.id),
      institution: ed.institution,
      degree: ed.degree,
      description: ed.description || null,
      startDate: ed.startDate,
      endDate: ed.endDate || null,
      order: typeof ed.order === 'number' ? ed.order : 1,
    }))

    const contact: PortfolioData['contact'] = {
      eyebrow: contactDoc?.eyebrow || defaultPortfolioData.contact.eyebrow,
      headline: contactDoc?.headline || defaultPortfolioData.contact.headline,
      supportingCopy:
        contactDoc?.supportingCopy || defaultPortfolioData.contact.supportingCopy,
      email: contactDoc?.email || settings.email,
      availabilityMessage:
        contactDoc?.availabilityMessage ?? defaultPortfolioData.contact.availabilityMessage,
      ctaLabel: contactDoc?.ctaLabel || defaultPortfolioData.contact.ctaLabel,
      locationLabel: contactDoc?.locationLabel ?? defaultPortfolioData.contact.locationLabel,
      socialLinks:
        contactDoc?.socialLinks && contactDoc.socialLinks.length > 0
          ? contactDoc.socialLinks.map((s) => ({
              id: s.id,
              platform: normalizeSocialPlatform(s.platform),
              label: s.label,
              url: s.url,
            }))
          : mappedSocials.filter((s) => s.platform !== 'email'),
    }

    return {
      settings,
      about,
      skills,
      projects,
      experience,
      education,
      contact,
    }
  } catch (err) {
    console.error('[DIGITAL MATTER] Falling back to default portfolio data:', err)
    return defaultPortfolioData
  }
}

const getCachedPortfolioData = unstable_cache(
  async () => fetchPortfolioUncached(false),
  ['digital-matter-portfolio'],
  {
    tags: [PORTFOLIO_CACHE_TAG],
  },
)

export async function getPortfolioData(options?: { draft?: boolean }): Promise<PortfolioData> {
  if (options?.draft) {
    return fetchPortfolioUncached(true)
  }
  return getCachedPortfolioData()
}

export async function getProjectBySlug(
  slug: string,
  options?: { draft?: boolean },
): Promise<{
  project: PortfolioProject | null
  /** Position in the Selected Works list (drives the generative visual variant) */
  index: number
  settings: PortfolioData['settings']
}> {
  const data = await getPortfolioData(options)
  const index = data.projects.findIndex((p) => p.slug === slug)
  return { project: index >= 0 ? data.projects[index] : null, index, settings: data.settings }
}

