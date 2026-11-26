import type { GlobalConfig } from 'payload'
import { authenticated } from '../access/authenticated'
import { revalidatePortfolioGlobal } from '../hooks/revalidatePortfolio'

export const Contact: GlobalConfig = {
  slug: 'contact',
  label: 'Contact Section',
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
      defaultValue: '05 / Initiate Dialogue',
    },
    {
      name: 'headline',
      type: 'text',
      required: true,
      defaultValue: "Let's Build Something Extraordinary.",
    },
    {
      name: 'supportingCopy',
      type: 'textarea',
    },
    {
      type: 'row',
      fields: [
        {
          name: 'email',
          type: 'email',
          required: true,
          defaultValue: 'contact@mohamedzoraa.dev',
          admin: { width: '50%' },
        },
        {
          name: 'ctaLabel',
          type: 'text',
          defaultValue: 'Start a Conversation',
          admin: { width: '50%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'availabilityMessage',
          type: 'text',
          admin: { width: '50%' },
        },
        {
          name: 'locationLabel',
          type: 'text',
          admin: { width: '50%' },
        },
      ],
    },
    {
      name: 'socialLinks',
      type: 'array',
      label: 'Contact Social Links',
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'platform',
              type: 'select',
              required: true,
              defaultValue: 'github',
              options: [
                { label: 'GitHub', value: 'github' },
                { label: 'LinkedIn', value: 'linkedin' },
                { label: 'X / Twitter', value: 'x' },
                { label: 'Email', value: 'email' },
                { label: 'Website', value: 'website' },
              ],
              admin: { width: '30%' },
            },
            {
              name: 'label',
              type: 'text',
              required: true,
              admin: { width: '30%' },
            },
            {
              name: 'url',
              type: 'text',
              required: true,
              admin: { width: '40%' },
            },
          ],
        },
      ],
    },
  ],
  hooks: {
    afterChange: [revalidatePortfolioGlobal],
  },
}

