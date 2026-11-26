import { getPayload, Payload } from 'payload'
import config from '@/payload.config'

import { describe, it, beforeAll, expect } from 'vitest'

let payload: Payload

describe('DIGITAL MATTER Portfolio Payload API', () => {
  beforeAll(async () => {
    const payloadConfig = await config
    payload = await getPayload({ config: payloadConfig })
  })

  it('fetches general site settings for Mohamed Zoraa', async () => {
    const settings = await payload.findGlobal({
      slug: 'site-settings',
    })
    expect(settings).toBeDefined()
    expect(settings.name).toBe('Mohamed Zoraa')
    expect(settings.professionalTitle).toBe('Full Stack Developer')
  })

  it('fetches seeded portfolio projects in display order', async () => {
    const projects = await payload.find({
      collection: 'projects',
      sort: 'order',
    })
    expect(projects.docs.length).toBeGreaterThanOrEqual(3)
    expect(projects.docs.map((p) => p.title)).toEqual(
      expect.arrayContaining(['EventHive', 'Dev Blog', 'Promptobia']),
    )
  })

  it('fetches seeded technical skills across categories', async () => {
    const skills = await payload.find({
      collection: 'skills',
      limit: 20,
      sort: 'order',
    })
    expect(skills.docs.length).toBeGreaterThanOrEqual(10)
    expect(skills.docs.map((s) => s.name)).toEqual(
      expect.arrayContaining([
        'React',
        'Next.js',
        'TypeScript',
        'Node.js',
        'Spring Boot',
        'PostgreSQL',
        'MongoDB',
      ]),
    )
  })
})
