import type { GlobalConfig } from 'payload'
import { authenticated } from '../access/authenticated'
import { revalidatePortfolioGlobal } from '../hooks/revalidatePortfolio'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'General Settings',
  admin: {
    group: 'Portfolio',
  },
  access: {
    read: () => true,
    update: authenticated,
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Identity & Hero',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'name',
                  type: 'text',
                  required: true,
                  defaultValue: 'Mohamed Zoraa',
                  admin: { width: '50%' },
                },
                {
                  name: 'professionalTitle',
                  type: 'text',
                  required: true,
                  defaultValue: 'Full Stack Developer',
                  admin: { width: '50%' },
                },
              ],
            },
            {
              name: 'logo',
              type: 'upload',
              relationTo: 'media',
              label: 'Custom Logo (Leave empty to use Geometric M Monogram)',
            },
            {
              name: 'shareImage',
              type: 'upload',
              relationTo: 'media',
              label: 'Share Image',
              admin: {
                description:
                  'Preview picture shown when the home page link is shared (WhatsApp, LinkedIn, X…). Cropped to 1200×630 around its focal point. Leave empty to use the first project cover.',
              },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'heroHeadlinePrefix',
                  type: 'text',
                  required: true,
                  defaultValue: 'Turning Ideas Into',
                  admin: { width: '50%' },
                },
                {
                  name: 'heroHeadlineHighlight',
                  type: 'text',
                  required: true,
                  defaultValue: 'Digital Reality',
                  admin: { width: '50%' },
                },
              ],
            },
            {
              name: 'heroDescription',
              type: 'textarea',
              required: true,
              defaultValue:
                'Crafting modern web experiences with cutting-edge technologies, from architectural concept to resilient production deployment.',
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'primaryCtaLabel',
                  type: 'text',
                  defaultValue: 'Explore My Work',
                  admin: { width: '25%' },
                },
                {
                  name: 'primaryCtaHref',
                  type: 'text',
                  defaultValue: '#projects',
                  admin: { width: '25%' },
                },
                {
                  name: 'secondaryCtaLabel',
                  type: 'text',
                  defaultValue: 'Contact',
                  admin: { width: '25%' },
                },
                {
                  name: 'secondaryCtaHref',
                  type: 'text',
                  defaultValue: '#contact',
                  admin: { width: '25%' },
                },
              ],
            },
          ],
        },
        {
          label: 'Navigation & Status',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'email',
                  type: 'email',
                  required: true,
                  defaultValue: 'contact@mohamedzoraa.dev',
                  admin: { width: '40%' },
                },
                {
                  name: 'availableForWork',
                  type: 'checkbox',
                  defaultValue: true,
                  label: 'Available for Opportunities',
                  admin: { width: '25%', style: { alignSelf: 'flex-end' } },
                },
                {
                  name: 'availabilityLabel',
                  type: 'text',
                  defaultValue: 'Available for new opportunities',
                  admin: { width: '35%' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'headerCtaLabel',
                  type: 'text',
                  defaultValue: "Let's Talk",
                  admin: { width: '50%' },
                },
                {
                  name: 'headerCtaHref',
                  type: 'text',
                  defaultValue: '#contact',
                  admin: { width: '50%' },
                },
              ],
            },
            {
              name: 'navItems',
              type: 'array',
              label: 'Navigation Links',
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'label',
                      type: 'text',
                      required: true,
                      admin: { width: '40%' },
                    },
                    {
                      name: 'href',
                      type: 'text',
                      required: true,
                      admin: { width: '40%' },
                    },
                    {
                      name: 'sceneIndex',
                      type: 'number',
                      defaultValue: 0,
                      admin: { width: '20%' },
                    },
                  ],
                },
              ],
            },
            {
              name: 'socialLinks',
              type: 'array',
              label: 'Social Media Links',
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
        },
      ],
    },
  ],
  hooks: {
    afterChange: [revalidatePortfolioGlobal],
  },
}

