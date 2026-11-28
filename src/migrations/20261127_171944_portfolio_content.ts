import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-mongodb'
import type { RequiredDataFromCollectionSlug } from 'payload'

import type { About, Contact, SiteSetting } from '@/payload-types'

/**
 * Portfolio content snapshot, exported from the local CMS on 2026-11-27: Site Settings, About,
 * Contact, projects, skills, experience and education. Brings a fresh database (such as the hosted
 * one used in production) to the same content.
 *
 * Idempotent: a global that has already been saved, or a collection that already has documents,
 * is left untouched, so running this against a database that already holds content changes nothing.
 *
 * Not included: the admin user (create it at /admin on first visit) and uploaded media files
 * (the About profile photo is not shown on the site).
 */
type GlobalData<T> = Omit<T, 'id' | 'createdAt' | 'updatedAt' | 'globalType'>

const siteSettings: GlobalData<SiteSetting> = {
  name: 'Mohamed Zoraa',
  professionalTitle: 'Full Stack Developer',
  heroHeadlinePrefix: 'Turning Ideas Into',
  heroHeadlineHighlight: 'Digital Reality',
  heroDescription:
    'Crafting modern web experiences with cutting-edge technologies, from architectural concept to resilient production deployment.',
  primaryCtaLabel: 'Explore My Work',
  primaryCtaHref: '#projects',
  secondaryCtaLabel: 'Contact',
  secondaryCtaHref: '#contact',
  email: 'contact@mohamedzoraa.dev',
  availableForWork: true,
  availabilityLabel: 'Available for new opportunities',
  headerCtaLabel: "Let's Talk",
  headerCtaHref: '#contact',
  navItems: [
    {
      label: 'Home',
      href: '#hero',
      sceneIndex: 0,
    },
    {
      label: 'About',
      href: '#about',
      sceneIndex: 1,
    },
    {
      label: 'Expertise',
      href: '#expertise',
      sceneIndex: 2,
    },
    {
      label: 'Projects',
      href: '#projects',
      sceneIndex: 3,
    },
    {
      label: 'Contact',
      href: '#contact',
      sceneIndex: 4,
    },
  ],
  socialLinks: [
    {
      platform: 'github',
      label: 'GitHub',
      url: 'https://github.com/mohamedzoraa',
    },
    {
      platform: 'linkedin',
      label: 'LinkedIn',
      url: 'https://linkedin.com/in/mohamedzoraa',
    },
    {
      platform: 'x',
      label: 'X (Twitter)',
      url: 'https://x.com/mohamedzoraa',
    },
    {
      platform: 'email',
      label: 'Email',
      url: 'mailto:contact@mohamedzoraa.dev',
    },
  ],
}

const about: GlobalData<About> = {
  eyebrow: '01 / Architecture & Craft',
  headline: 'Engineering scalable systems wrapped in tactile digital craft.',
  introduction:
    'I am Mohamed Zoraa, a Full Stack Developer focused on building high-throughput web platforms, expressive interfaces, and clean domain architectures.',
  biographyText:
    'Bridging modern React and Next.js ecosystems with robust Node.js and Spring Boot backends, I treat software engineering as both rigorous systems design and refined visual communication. Every layer—from database schema indexing and API latency to fluid client motion—is shaped with intention, clarity, and longevity.',
  location: 'Tunisia · Remote Worldwide',
  focusStatement: 'Performance-first interfaces · Resilient APIs · Clean Architecture',
  pillars: [
    {
      indexLabel: '01',
      title: 'End-to-End Ownership',
      description:
        'Designing cohesive products from relational and document data modeling through typed APIs to responsive, interactive frontends.',
    },
    {
      indexLabel: '02',
      title: 'Engineered Performance',
      description:
        'Optimizing server rendering, caching boundaries, query execution, and 60 FPS interaction budgets without sacrificing clarity.',
    },
    {
      indexLabel: '03',
      title: 'Intentional Experience',
      description:
        'Pairing precision typography, spatial rhythm, and subtle motion to elevate utility into memorable digital experiences.',
    },
  ],
}

const contact: GlobalData<Contact> = {
  eyebrow: '05 / Initiate Dialogue',
  headline: "Let's Build Something Extraordinary.",
  supportingCopy:
    'Have an ambitious product, creative engineering challenge, or full-stack role in mind? Reach out and let us shape ideas into living digital matter.',
  email: 'contact@mohamedzoraa.dev',
  ctaLabel: 'Start a Conversation',
  availabilityMessage: 'Currently open to select full-stack roles and high-impact collaborations.',
  locationLabel: 'Based in Tunisia · Collaborating Worldwide',
  socialLinks: [
    {
      platform: 'github',
      label: 'GitHub',
      url: 'https://github.com/mohamedzoraa',
    },
    {
      platform: 'linkedin',
      label: 'LinkedIn',
      url: 'https://linkedin.com/in/mohamedzoraa',
    },
    {
      platform: 'x',
      label: 'X (Twitter)',
      url: 'https://x.com/mohamedzoraa',
    },
  ],
}

const projects: RequiredDataFromCollectionSlug<'projects'>[] = [
  {
    title: 'EventHive',
    subtitle: 'Event Management & Real-Time Ticketing Platform',
    shortDescription:
      'Event management and ticketing platform engineered for seamless discovery, tiered seat reservations, organizer analytics, and instant digital passes.',
    detailedDescription:
      'EventHive unifies high-concurrency ticket booking, venue capacity controls, QR pass verification, and real-time revenue dashboards for event organizers. Designed around transactional integrity so concurrent checkouts never oversell inventory while maintaining sub-second discovery filtering across categories, dates, and locations.',
    role: 'Full Stack Architecture & Product Engineering',
    year: '2025',
    technologies: [
      {
        name: 'Next.js',
      },
      {
        name: 'TypeScript',
      },
      {
        name: 'Node.js',
      },
      {
        name: 'PostgreSQL',
      },
      {
        name: 'Tailwind CSS',
      },
    ],
    liveUrl: 'https://eventhive-demo.vercel.app',
    githubUrl: 'https://github.com/mohamedzoraa/eventhive',
    meta: {},
    featured: true,
    order: 1,
    generateSlug: false,
    slug: 'eventhive',
    _status: 'published',
    gallery: [],
  },
  {
    title: 'Dev Blog',
    subtitle: 'Developer Knowledge & Q&A Platform',
    shortDescription:
      'A developer blogging and technical knowledge platform inspired by Stack Overflow, featuring structured discussions, reputation mechanics, and syntax-rich authoring.',
    detailedDescription:
      'Dev Blog combines long-form engineering articles with community-curated Q&A threads, accepted solutions, tag taxonomies, voting reputation, and full-text search. Built with fast server-rendered pages, optimistic interaction states, and clean code block rendering tailored for daily developer workflows.',
    role: 'Full Stack Developer',
    year: '2025',
    technologies: [
      {
        name: 'Next.js',
      },
      {
        name: 'React',
      },
      {
        name: 'TypeScript',
      },
      {
        name: 'MongoDB',
      },
      {
        name: 'Node.js',
      },
    ],
    liveUrl: 'https://devblog-demo.vercel.app',
    githubUrl: 'https://github.com/mohamedzoraa/dev-blog',
    meta: {},
    featured: true,
    order: 2,
    generateSlug: false,
    slug: 'dev-blog',
    _status: 'published',
    gallery: [],
  },
  {
    title: 'Promptobia',
    subtitle: 'Collaborative AI Prompt Engineering Hub',
    shortDescription:
      'A MERN-based AI prompt platform for discovering, remixing, tagging, and sharing high-performing prompts across modern generative workflows.',
    detailedDescription:
      'Promptobia empowers creators and engineers to curate reusable prompt templates, filter instantaneously by model tag, keyword, or creator profile, and one-click copy tested structures. Authenticated workspaces enable rapid publishing, editing, and community curation backed by MongoDB indexing.',
    role: 'Full Stack Developer',
    year: '2024',
    technologies: [
      {
        name: 'React',
      },
      {
        name: 'Next.js',
      },
      {
        name: 'MongoDB',
      },
      {
        name: 'Express',
      },
      {
        name: 'Node.js',
      },
      {
        name: 'JavaScript',
      },
    ],
    liveUrl: 'https://promptobia-demo.vercel.app',
    githubUrl: 'https://github.com/mohamedzoraa/promptobia',
    meta: {},
    featured: true,
    order: 3,
    generateSlug: false,
    slug: 'promptobia',
    _status: 'published',
    gallery: [],
  },
]

const skills: RequiredDataFromCollectionSlug<'skills'>[] = [
  {
    name: 'React',
    category: 'frontend',
    descriptor: 'Concurrent UI & Interactive Systems',
    order: 1,
  },
  {
    name: 'Next.js',
    category: 'frontend',
    descriptor: 'App Router, RSC & Edge Caching',
    order: 2,
  },
  {
    name: 'TypeScript',
    category: 'frontend',
    descriptor: 'End-to-End Type-Safe Architecture',
    order: 3,
  },
  {
    name: 'JavaScript',
    category: 'frontend',
    descriptor: 'Modern ESNext, DOM & WebGL Runtimes',
    order: 4,
  },
  {
    name: 'Node.js',
    category: 'backend',
    descriptor: 'Event-Driven Services & Workers',
    order: 5,
  },
  {
    name: 'Express',
    category: 'backend',
    descriptor: 'RESTful Gateways & Middleware Pipelines',
    order: 6,
  },
  {
    name: 'Java',
    category: 'backend',
    descriptor: 'Object-Oriented Enterprise Foundations',
    order: 7,
  },
  {
    name: 'Spring Boot',
    category: 'backend',
    descriptor: 'Distributed Microservices & Security',
    order: 8,
  },
  {
    name: 'PostgreSQL',
    category: 'database',
    descriptor: 'Relational Modeling, ACID & Indexing',
    order: 9,
  },
  {
    name: 'MongoDB',
    category: 'database',
    descriptor: 'Document Aggregations & Flexible Schemas',
    order: 10,
  },
]

const experience: RequiredDataFromCollectionSlug<'experience'>[] = [
  {
    company: 'Independent & Product Engineering',
    position: 'Full Stack Developer',
    startDate: '2023',
    endDate: 'Present',
    current: true,
    description:
      'Architecting end-to-end web applications, headless CMS platforms, RESTful services, and interactive frontend experiences across TypeScript, React, Next.js, Node.js, and Spring Boot.',
    technologies: [
      {
        name: 'Next.js',
      },
      {
        name: 'TypeScript',
      },
      {
        name: 'React',
      },
      {
        name: 'Node.js',
      },
      {
        name: 'Spring Boot',
      },
      {
        name: 'PostgreSQL',
      },
      {
        name: 'MongoDB',
      },
    ],
    order: 1,
  },
  {
    company: 'Independent & Product Engineering',
    position: 'Full Stack Developer',
    startDate: '2023',
    endDate: 'Present',
    current: true,
    description:
      'Architecting end-to-end web applications, headless CMS platforms, RESTful services, and interactive frontend experiences across TypeScript, React, Next.js, Node.js, and Spring Boot.',
    technologies: [
      {
        name: 'Next.js',
      },
      {
        name: 'TypeScript',
      },
      {
        name: 'React',
      },
      {
        name: 'Node.js',
      },
      {
        name: 'Spring Boot',
      },
      {
        name: 'PostgreSQL',
      },
      {
        name: 'MongoDB',
      },
    ],
    order: 1,
  },
  {
    company: 'Independent & Product Engineering',
    position: 'Full Stack Developer',
    startDate: '2023',
    endDate: 'Present',
    current: true,
    description:
      'Architecting end-to-end web applications, headless CMS platforms, RESTful services, and interactive frontend experiences across TypeScript, React, Next.js, Node.js, and Spring Boot.',
    technologies: [
      {
        name: 'Next.js',
      },
      {
        name: 'TypeScript',
      },
      {
        name: 'React',
      },
      {
        name: 'Node.js',
      },
      {
        name: 'Spring Boot',
      },
      {
        name: 'PostgreSQL',
      },
      {
        name: 'MongoDB',
      },
    ],
    order: 1,
  },
]

const education: RequiredDataFromCollectionSlug<'education'>[] = [
  {
    institution: 'Software Engineering & Computer Science',
    degree: 'Bachelor / Engineering Studies in Computer Science',
    startDate: '2021',
    endDate: '2025',
    description:
      'Focused on distributed systems, software architecture, relational and NoSQL databases, algorithms, and full-stack web engineering.',
    order: 1,
  },
]

// Writes from a migration must not try to revalidate Next.js pages (no request context here)
const context = { disableRevalidate: true }

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const globalIsEmpty = async (slug: 'site-settings' | 'about' | 'contact') => {
    const existing = await payload.findGlobal({ slug, depth: 0, req })
    if (existing?.updatedAt) {
      payload.logger.info(`portfolio_content: ${slug} already has content, skipped`)
      return false
    }
    return true
  }
  if (await globalIsEmpty('site-settings')) {
    await payload.updateGlobal({ slug: 'site-settings', data: siteSettings, context, req })
  }
  if (await globalIsEmpty('about')) {
    await payload.updateGlobal({ slug: 'about', data: about, context, req })
  }
  if (await globalIsEmpty('contact')) {
    await payload.updateGlobal({ slug: 'contact', data: contact, context, req })
  }

  const collectionIsEmpty = async (
    collection: 'projects' | 'skills' | 'experience' | 'education',
  ) => {
    // Not payload.count: MongoDB (Atlas replica sets) can't run `count` inside the migration's
    // transaction. A one-document find without pagination doesn't count either
    const { docs } = await payload.find({
      collection,
      limit: 1,
      depth: 0,
      pagination: false,
      req,
    })
    if (docs.length > 0) {
      payload.logger.info(`portfolio_content: ${collection} already has content, skipped`)
      return false
    }
    return true
  }
  if (await collectionIsEmpty('projects')) {
    for (const data of projects) {
      await payload.create({ collection: 'projects', data, draft: false, context, req })
    }
  }
  if (await collectionIsEmpty('skills')) {
    for (const data of skills) {
      await payload.create({ collection: 'skills', data, context, req })
    }
  }
  if (await collectionIsEmpty('experience')) {
    for (const data of experience) {
      await payload.create({ collection: 'experience', data, context, req })
    }
  }
  if (await collectionIsEmpty('education')) {
    for (const data of education) {
      await payload.create({ collection: 'education', data, context, req })
    }
  }
}

export async function down({ payload, req }: MigrateDownArgs): Promise<void> {
  // Removes the snapshot's documents (matched by their natural keys). Globals keep their content:
  // a saved global cannot be "unsaved".
  await payload.delete({
    collection: 'projects',
    where: { slug: { in: projects.map((p) => p.slug).filter(Boolean) } },
    context,
    req,
  })
  await payload.delete({
    collection: 'skills',
    where: { name: { in: skills.map((s) => s.name) } },
    context,
    req,
  })
  await payload.delete({
    collection: 'experience',
    where: { company: { in: experience.map((e) => e.company) } },
    context,
    req,
  })
  await payload.delete({
    collection: 'education',
    where: { institution: { in: education.map((e) => e.institution) } },
    context,
    req,
  })
}
