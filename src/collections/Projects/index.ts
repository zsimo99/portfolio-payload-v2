import type { CollectionConfig } from 'payload'
import { slugField } from 'payload'
import {
  FixedToolbarFeature,
  HeadingFeature,
  HorizontalRuleFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'
import {
  MetaDescriptionField,
  MetaImageField,
  MetaTitleField,
  OverviewField,
} from '@payloadcms/plugin-seo/fields'

import { authenticated } from '../../access/authenticated'
import { authenticatedOrPublished } from '../../access/authenticatedOrPublished'
import { populatePublishedAt } from '../../hooks/populatePublishedAt'
import {
  revalidatePortfolioCollection,
  revalidatePortfolioDelete,
} from '../../hooks/revalidatePortfolio'

export const Projects: CollectionConfig = {
  slug: 'projects',
  access: {
    create: authenticated,
    delete: authenticated,
    read: authenticatedOrPublished,
    update: authenticated,
  },
  admin: {
    group: 'Portfolio',
    useAsTitle: 'title',
    defaultColumns: ['title', 'featured', 'order', '_status', 'updatedAt'],
    livePreview: {
      url: ({ data }) => `/projects/${typeof data?.slug === 'string' ? data.slug : ''}`,
    },
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'subtitle',
      type: 'text',
      label: 'Subtitle / Tagline',
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Case Study',
          fields: [
            {
              name: 'shortDescription',
              type: 'textarea',
              label: 'Short Summary',
              required: true,
            },
            {
              name: 'detailedDescription',
              type: 'textarea',
              label: 'Detailed Overview (Plain Text)',
            },
            {
              name: 'content',
              type: 'richText',
              label: 'Rich Case Study Narrative',
              editor: lexicalEditor({
                features: ({ rootFeatures }) => [
                  ...rootFeatures,
                  HeadingFeature({ enabledHeadingSizes: ['h2', 'h3', 'h4'] }),
                  FixedToolbarFeature(),
                  InlineToolbarFeature(),
                  HorizontalRuleFeature(),
                ],
              }),
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'role',
                  type: 'text',
                  label: 'Role',
                  admin: { width: '50%' },
                },
                {
                  name: 'year',
                  type: 'text',
                  label: 'Year',
                  admin: { width: '50%' },
                },
              ],
            },
            {
              name: 'technologies',
              type: 'array',
              label: 'Technologies',
              labels: {
                singular: 'Technology',
                plural: 'Technologies',
              },
              fields: [
                {
                  name: 'name',
                  type: 'text',
                  required: true,
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'liveUrl',
                  type: 'text',
                  label: 'Live Demo URL',
                  admin: { width: '50%' },
                },
                {
                  name: 'githubUrl',
                  type: 'text',
                  label: 'GitHub Repository URL',
                  admin: { width: '50%' },
                },
              ],
            },
          ],
        },
        {
          label: 'Media & Gallery',
          fields: [
            {
              name: 'coverImage',
              type: 'upload',
              relationTo: 'media',
              label: 'Cover Image',
            },
            {
              name: 'gallery',
              type: 'array',
              label: 'Project Gallery',
              fields: [
                {
                  name: 'image',
                  type: 'upload',
                  relationTo: 'media',
                  required: true,
                },
                {
                  name: 'caption',
                  type: 'text',
                },
              ],
            },
          ],
        },
        {
          name: 'meta',
          label: 'SEO',
          fields: [
            OverviewField({
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
              imagePath: 'meta.image',
            }),
            MetaTitleField({ hasGenerateFn: true }),
            MetaImageField({ relationTo: 'media' }),
            MetaDescriptionField({}),
          ],
        },
      ],
    },
    {
      name: 'featured',
      type: 'checkbox',
      defaultValue: true,
      index: true,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'order',
      type: 'number',
      defaultValue: 1,
      index: true,
      required: true,
      admin: {
        position: 'sidebar',
        description: 'Lower numbers appear first.',
      },
    },
    {
      name: 'publishedAt',
      type: 'date',
      admin: {
        position: 'sidebar',
      },
    },
    slugField(),
  ],
  hooks: {
    beforeChange: [populatePublishedAt],
    afterChange: [revalidatePortfolioCollection],
    afterDelete: [revalidatePortfolioDelete],
  },
  versions: {
    drafts: {
      autosave: {
        interval: 250,
      },
      schedulePublish: true,
    },
    maxPerDoc: 50,
  },
}
