import type { PortfolioData } from './types'

/**
 * Default structured portfolio data used both as the initial Payload CMS seed dataset
 * and as a resilient server fallback if an optional CMS document has not been created yet.
 */
export const defaultPortfolioData: PortfolioData = {
  settings: {
    name: 'Mohamed Zoraa',
    monogramText: 'M',
    professionalTitle: 'Full Stack Developer',
    heroHeadlinePrefix: 'Turning Ideas Into',
    heroHeadlineHighlight: 'Digital Reality',
    heroDescription:
      'Crafting modern web experiences with cutting-edge technologies, from architectural concept to resilient production deployment.',
    primaryCtaLabel: 'Explore My Work',
    primaryCtaHref: '#projects',
    secondaryCtaLabel: 'Contact',
    secondaryCtaHref: '#contact',
    headerCtaLabel: "Let's Talk",
    headerCtaHref: '#contact',
    email: 'contact@mohamedzoraa.dev',
    availableForWork: true,
    availabilityLabel: 'Available for new opportunities',
    logo: null,
    shareImage: null,
    navItems: [
      { id: 'nav-home', label: 'Home', href: '#hero', sceneIndex: 0 },
      { id: 'nav-about', label: 'About', href: '#about', sceneIndex: 1 },
      { id: 'nav-skills', label: 'Expertise', href: '#expertise', sceneIndex: 2 },
      { id: 'nav-projects', label: 'Projects', href: '#projects', sceneIndex: 3 },
      { id: 'nav-contact', label: 'Contact', href: '#contact', sceneIndex: 4 },
    ],
    socialLinks: [
      {
        id: 'soc-github',
        platform: 'github',
        label: 'GitHub',
        url: 'https://github.com/mohamedzoraa',
      },
      {
        id: 'soc-linkedin',
        platform: 'linkedin',
        label: 'LinkedIn',
        url: 'https://linkedin.com/in/mohamedzoraa',
      },
      {
        id: 'soc-x',
        platform: 'x',
        label: 'X (Twitter)',
        url: 'https://x.com/mohamedzoraa',
      },
      {
        id: 'soc-email',
        platform: 'email',
        label: 'Email',
        url: 'mailto:contact@mohamedzoraa.dev',
      },
    ],
  },
  about: {
    eyebrow: '01 / Architecture & Craft',
    headline: 'Engineering scalable systems wrapped in tactile digital craft.',
    introduction:
      'I am Mohamed Zoraa, a Full Stack Developer focused on building high-throughput web platforms, expressive interfaces, and clean domain architectures.',
    biographyText:
      'Bridging modern React and Next.js ecosystems with robust Node.js and Spring Boot backends, I treat software engineering as both rigorous systems design and refined visual communication. Every layer—from database schema indexing and API latency to fluid client motion—is shaped with intention, clarity, and longevity.',
    biographyRichText: null,
    profileImage: null,
    location: 'Tunisia · Remote Worldwide',
    yearsOfExperience: 'Full-Stack Engineering',
    focusStatement: 'Performance-first interfaces · Resilient APIs · Clean Architecture',
    pillars: [
      {
        id: 'pillar-1',
        indexLabel: '01',
        title: 'End-to-End Ownership',
        description:
          'Designing cohesive products from relational and document data modeling through typed APIs to responsive, interactive frontends.',
      },
      {
        id: 'pillar-2',
        indexLabel: '02',
        title: 'Engineered Performance',
        description:
          'Optimizing server rendering, caching boundaries, query execution, and 60 FPS interaction budgets without sacrificing clarity.',
      },
      {
        id: 'pillar-3',
        indexLabel: '03',
        title: 'Intentional Experience',
        description:
          'Pairing precision typography, spatial rhythm, and subtle motion to elevate utility into memorable digital experiences.',
      },
    ],
  },
  skills: [
    {
      id: 'skill-react',
      name: 'React',
      category: 'frontend',
      descriptor: 'Concurrent UI & Interactive Systems',
      order: 1,
    },
    {
      id: 'skill-nextjs',
      name: 'Next.js',
      category: 'frontend',
      descriptor: 'App Router, RSC & Edge Caching',
      order: 2,
    },
    {
      id: 'skill-typescript',
      name: 'TypeScript',
      category: 'frontend',
      descriptor: 'End-to-End Type-Safe Architecture',
      order: 3,
    },
    {
      id: 'skill-javascript',
      name: 'JavaScript',
      category: 'frontend',
      descriptor: 'Modern ESNext, DOM & WebGL Runtimes',
      order: 4,
    },
    {
      id: 'skill-nodejs',
      name: 'Node.js',
      category: 'backend',
      descriptor: 'Event-Driven Services & Workers',
      order: 5,
    },
    {
      id: 'skill-express',
      name: 'Express',
      category: 'backend',
      descriptor: 'RESTful Gateways & Middleware Pipelines',
      order: 6,
    },
    {
      id: 'skill-java',
      name: 'Java',
      category: 'backend',
      descriptor: 'Object-Oriented Enterprise Foundations',
      order: 7,
    },
    {
      id: 'skill-springboot',
      name: 'Spring Boot',
      category: 'backend',
      descriptor: 'Distributed Microservices & Security',
      order: 8,
    },
    {
      id: 'skill-postgresql',
      name: 'PostgreSQL',
      category: 'database',
      descriptor: 'Relational Modeling, ACID & Indexing',
      order: 9,
    },
    {
      id: 'skill-mongodb',
      name: 'MongoDB',
      category: 'database',
      descriptor: 'Document Aggregations & Flexible Schemas',
      order: 10,
    },
  ],
  projects: [
    {
      id: 'proj-eventhive',
      title: 'EventHive',
      slug: 'eventhive',
      subtitle: 'Event Management & Real-Time Ticketing Platform',
      shortDescription:
        'Event management and ticketing platform engineered for seamless discovery, tiered seat reservations, organizer analytics, and instant digital passes.',
      detailedDescription:
        'EventHive unifies high-concurrency ticket booking, venue capacity controls, QR pass verification, and real-time revenue dashboards for event organizers. Designed around transactional integrity so concurrent checkouts never oversell inventory while maintaining sub-second discovery filtering across categories, dates, and locations.',
      detailedRichText: null,
      role: 'Full Stack Architecture & Product Engineering',
      year: '2025',
      coverImage: null,
      gallery: [],
      technologies: ['Next.js', 'TypeScript', 'Node.js', 'PostgreSQL', 'Tailwind CSS'],
      liveUrl: 'https://eventhive-demo.vercel.app',
      githubUrl: 'https://github.com/mohamedzoraa/eventhive',
      featured: true,
      order: 1,
      accentTone: '#B8A6FF',
    },
    {
      id: 'proj-devblog',
      title: 'Dev Blog',
      slug: 'dev-blog',
      subtitle: 'Developer Knowledge & Q&A Platform',
      shortDescription:
        'A developer blogging and technical knowledge platform inspired by Stack Overflow, featuring structured discussions, reputation mechanics, and syntax-rich authoring.',
      detailedDescription:
        'Dev Blog combines long-form engineering articles with community-curated Q&A threads, accepted solutions, tag taxonomies, voting reputation, and full-text search. Built with fast server-rendered pages, optimistic interaction states, and clean code block rendering tailored for daily developer workflows.',
      detailedRichText: null,
      role: 'Full Stack Developer',
      year: '2025',
      coverImage: null,
      gallery: [],
      technologies: ['Next.js', 'React', 'TypeScript', 'MongoDB', 'Node.js'],
      liveUrl: 'https://devblog-demo.vercel.app',
      githubUrl: 'https://github.com/mohamedzoraa/dev-blog',
      featured: true,
      order: 2,
      accentTone: '#8066FF',
    },
    {
      id: 'proj-promptobia',
      title: 'Promptobia',
      slug: 'promptobia',
      subtitle: 'Collaborative AI Prompt Engineering Hub',
      shortDescription:
        'A MERN-based AI prompt platform for discovering, remixing, tagging, and sharing high-performing prompts across modern generative workflows.',
      detailedDescription:
        'Promptobia empowers creators and engineers to curate reusable prompt templates, filter instantaneously by model tag, keyword, or creator profile, and one-click copy tested structures. Authenticated workspaces enable rapid publishing, editing, and community curation backed by MongoDB indexing.',
      detailedRichText: null,
      role: 'Full Stack Developer',
      year: '2024',
      coverImage: null,
      gallery: [],
      technologies: ['React', 'Next.js', 'MongoDB', 'Express', 'Node.js', 'JavaScript'],
      liveUrl: 'https://promptobia-demo.vercel.app',
      githubUrl: 'https://github.com/mohamedzoraa/promptobia',
      featured: true,
      order: 3,
      accentTone: '#B8A6FF',
    },
  ],
  experience: [
    {
      id: 'exp-fullstack',
      company: 'Independent & Product Engineering',
      position: 'Full Stack Developer',
      description:
        'Architecting end-to-end web applications, headless CMS platforms, RESTful services, and interactive frontend experiences across TypeScript, React, Next.js, Node.js, and Spring Boot.',
      startDate: '2023',
      endDate: 'Present',
      current: true,
      technologies: ['Next.js', 'TypeScript', 'React', 'Node.js', 'Spring Boot', 'PostgreSQL', 'MongoDB'],
      order: 1,
    },
  ],
  education: [
    {
      id: 'edu-cs',
      institution: 'Software Engineering & Computer Science',
      degree: 'Bachelor / Engineering Studies in Computer Science',
      description:
        'Focused on distributed systems, software architecture, relational and NoSQL databases, algorithms, and full-stack web engineering.',
      startDate: '2021',
      endDate: '2025',
      order: 1,
    },
  ],
  contact: {
    eyebrow: '05 / Initiate Dialogue',
    headline: "Let's Build Something Extraordinary.",
    supportingCopy:
      'Have an ambitious product, creative engineering challenge, or full-stack role in mind? Reach out and let us shape ideas into living digital matter.',
    email: 'contact@mohamedzoraa.dev',
    availabilityMessage: 'Currently open to select full-stack roles and high-impact collaborations.',
    ctaLabel: 'Start a Conversation',
    locationLabel: 'Based in Tunisia · Collaborating Worldwide',
    socialLinks: [
      {
        id: 'con-github',
        platform: 'github',
        label: 'GitHub',
        url: 'https://github.com/mohamedzoraa',
      },
      {
        id: 'con-linkedin',
        platform: 'linkedin',
        label: 'LinkedIn',
        url: 'https://linkedin.com/in/mohamedzoraa',
      },
      {
        id: 'con-x',
        platform: 'x',
        label: 'X (Twitter)',
        url: 'https://x.com/mohamedzoraa',
      },
    ],
  },
}

