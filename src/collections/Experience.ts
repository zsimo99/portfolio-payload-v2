import type { CollectionConfig } from 'payload'
import { anyone } from '../access/anyone'
import { authenticated } from '../access/authenticated'
import {
  revalidatePortfolioCollection,
  revalidatePortfolioDelete,
} from '../hooks/revalidatePortfolio'

export const Experience: CollectionConfig = {
  slug: 'experience',
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  admin: {
    group: 'Portfolio',
    useAsTitle: 'position',
    defaultColumns: ['position', 'company', 'startDate', 'endDate', 'order'],
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'company',
          type: 'text',
          required: true,
          admin: { width: '50%' },
        },
        {
          name: 'position',
          type: 'text',
          required: true,
          admin: { width: '50%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'startDate',
          type: 'text',
          required: true,
          label: 'Start Date (e.g. 2023 or Jan 2024)',
          admin: { width: '40%' },
        },
        {
          name: 'endDate',
          type: 'text',
          label: 'End Date',
          admin: { width: '40%' },
        },
        {
          name: 'current',
          type: 'checkbox',
          defaultValue: false,
          label: 'Current Role',
          admin: { width: '20%', style: { alignSelf: 'flex-end' } },
        },
      ],
    },
    {
      name: 'description',
      type: 'textarea',
      required: true,
    },
    {
      name: 'technologies',
      type: 'array',
      fields: [
        {
          name: 'name',
          type: 'text',
          required: true,
        },
      ],
    },
    {
      name: 'order',
      type: 'number',
      defaultValue: 1,
      required: true,
      index: true,
      admin: {
        position: 'sidebar',
      },
    },
  ],
  hooks: {
    afterChange: [revalidatePortfolioCollection],
    afterDelete: [revalidatePortfolioDelete],
  },
}

