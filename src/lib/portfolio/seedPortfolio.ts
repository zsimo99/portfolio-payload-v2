import type { Payload, PayloadRequest } from 'payload'
import { defaultPortfolioData } from './defaults'

/**
 * Seeds all DIGITAL MATTER portfolio Globals and Collections in Payload CMS.
 * Safe to invoke from CLI scripts or the Payload Admin Seed endpoint.
 */
export async function seedPortfolio({
  payload,
  req,
}: {
  payload: Payload
  req?: PayloadRequest
}): Promise<void> {
  payload.logger.info('— Seeding DIGITAL MATTER portfolio globals & collections...')

  const ctx = { disableRevalidate: true }

  // Clear existing portfolio collection documents cleanly
  await Promise.all([
    payload.db.deleteMany({ collection: 'projects', req, where: {} }),
    payload.db.deleteMany({ collection: 'skills', req, where: {} }),
    payload.db.deleteMany({ collection: 'experience', req, where: {} }),
    payload.db.deleteMany({ collection: 'education', req, where: {} }),
  ])

  if (payload.collections.projects?.config.versions) {
    await payload.db.deleteVersions({ collection: 'projects', req, where: {} })
  }

  // 1. Seed Globals: SiteSettings, About, Contact
  await payload.updateGlobal({
    slug: 'site-settings',
    context: ctx,
    req,
    data: {
      name: defaultPortfolioData.settings.name,
      professionalTitle: defaultPortfolioData.settings.professionalTitle,
      heroHeadlinePrefix: defaultPortfolioData.settings.heroHeadlinePrefix,
      heroHeadlineHighlight: defaultPortfolioData.settings.heroHeadlineHighlight,
      heroDescription: defaultPortfolioData.settings.heroDescription,
      primaryCtaLabel: defaultPortfolioData.settings.primaryCtaLabel,
      primaryCtaHref: defaultPortfolioData.settings.primaryCtaHref,
      secondaryCtaLabel: defaultPortfolioData.settings.secondaryCtaLabel,
      secondaryCtaHref: defaultPortfolioData.settings.secondaryCtaHref,
      headerCtaLabel: defaultPortfolioData.settings.headerCtaLabel,
      headerCtaHref: defaultPortfolioData.settings.headerCtaHref,
      email: defaultPortfolioData.settings.email,
      availableForWork: defaultPortfolioData.settings.availableForWork,
      availabilityLabel: defaultPortfolioData.settings.availabilityLabel,
      navItems: defaultPortfolioData.settings.navItems.map((n) => ({
        label: n.label,
        href: n.href,
        sceneIndex: n.sceneIndex ?? 0,
      })),
      socialLinks: defaultPortfolioData.settings.socialLinks.map((s) => ({
        platform: s.platform,
        label: s.label,
        url: s.url,
      })),
    },
  })

  await payload.updateGlobal({
    slug: 'about',
    context: ctx,
    req,
    data: {
      eyebrow: defaultPortfolioData.about.eyebrow,
      headline: defaultPortfolioData.about.headline,
      introduction: defaultPortfolioData.about.introduction,
      biographyText: defaultPortfolioData.about.biographyText,
      location: defaultPortfolioData.about.location,
      focusStatement: defaultPortfolioData.about.focusStatement,
      pillars: defaultPortfolioData.about.pillars.map((p) => ({
        indexLabel: p.indexLabel,
        title: p.title,
        description: p.description,
      })),
    },
  })

  await payload.updateGlobal({
    slug: 'contact',
    context: ctx,
    req,
    data: {
      eyebrow: defaultPortfolioData.contact.eyebrow,
      headline: defaultPortfolioData.contact.headline,
      supportingCopy: defaultPortfolioData.contact.supportingCopy,
      email: defaultPortfolioData.contact.email,
      availabilityMessage: defaultPortfolioData.contact.availabilityMessage,
      ctaLabel: defaultPortfolioData.contact.ctaLabel,
      locationLabel: defaultPortfolioData.contact.locationLabel || '',
      socialLinks: defaultPortfolioData.contact.socialLinks.map((s) => ({
        platform: s.platform,
        label: s.label,
        url: s.url,
      })),
    },
  })

  // 2. Seed Skills (sequential order preserved)
  for (const skill of defaultPortfolioData.skills) {
    await payload.create({
      collection: 'skills',
      context: ctx,
      req,
      data: {
        name: skill.name,
        category: skill.category,
        descriptor: skill.descriptor || '',
        order: skill.order,
      },
    })
  }

  // 3. Seed Projects (Published status)
  for (const project of defaultPortfolioData.projects) {
    await payload.create({
      collection: 'projects',
      context: ctx,
      req,
      data: {
        title: project.title,
        slug: project.slug,
        subtitle: project.subtitle || '',
        shortDescription: project.shortDescription,
        detailedDescription: project.detailedDescription,
        role: project.role || '',
        year: project.year || '',
        technologies: project.technologies.map((name) => ({ name })),
        liveUrl: project.liveUrl || '',
        githubUrl: project.githubUrl || '',
        featured: project.featured,
        order: project.order,
        _status: 'published',
      },
    })
  }

  // 4. Seed Experience & Education
  for (const exp of defaultPortfolioData.experience) {
    await payload.create({
      collection: 'experience',
      context: ctx,
      req,
      data: {
        company: exp.company,
        position: exp.position,
        description: exp.description,
        startDate: exp.startDate,
        endDate: exp.endDate || '',
        current: Boolean(exp.current),
        technologies: exp.technologies.map((name) => ({ name })),
        order: exp.order,
      },
    })
  }

  for (const edu of defaultPortfolioData.education) {
    await payload.create({
      collection: 'education',
      context: ctx,
      req,
      data: {
        institution: edu.institution,
        degree: edu.degree,
        description: edu.description || '',
        startDate: edu.startDate,
        endDate: edu.endDate || '',
        order: edu.order,
      },
    })
  }

  payload.logger.info('— Seeded DIGITAL MATTER portfolio content successfully!')
}

