import type { GlobalConfig } from 'payload'
import { authenticated } from '../access/authenticated'
import { revalidatePortfolioGlobal } from '../hooks/revalidatePortfolio'

export const About: GlobalConfig = {
  slug: 'about',
  label: 'About Section',
  admin: {
    group: 'Portfolio',
  },
  access: {
    read: () => true,
    update: authenticated,
  },
  fields: [
    {
      name: 'eyebrow',
      type: 'text',
      defaultValue: '01 / Architecture & Craft',
    },
    {
      name: 'headline',
      type: 'text',
      required: true,
      defaultValue: 'Engineering scalable systems wrapped in tactile digital craft.',
    },
    {
      name: 'introduction',
      type: 'textarea',
      required: true,
    },
    {
      name: 'biographyText',
      type: 'textarea',
      label: 'Biography Summary (Plain Text)',
    },
    {
      name: 'biography',
      type: 'richText',
      label: 'Rich Biography (Optional — overrides plain text when populated)',
    },
    {
      name: 'profileImage',
      type: 'upload',
      relationTo: 'media',
    },
    {
      type: 'row',
      fields: [
        {
          name: 'location',
          type: 'text',
          defaultValue: 'Tunisia · Remote Worldwide',
          admin: { width: '50%' },
        },
        {
          name: 'focusStatement',
          type: 'text',
          defaultValue: 'Performance-first interfaces · Resilient APIs · Clean Architecture',
          admin: { width: '50%' },
        },
      ],
    },
    {
      name: 'pillars',
      type: 'array',
      label: 'Engineering Approach Pillars',
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'indexLabel',
              type: 'text',
              required: true,
              defaultValue: '01',
              admin: { width: '20%' },
            },
            {
              name: 'title',
              type: 'text',
              required: true,
              admin: { width: '80%' },
            },
          ],
        },
        {
          name: 'description',
          type: 'textarea',
          required: true,
        },
      ],
    },
  ],
  hooks: {
    afterChange: [revalidatePortfolioGlobal],
  },
}

