import type { CollectionConfig } from 'payload'
import { anyone } from '../access/anyone'
import { authenticated } from '../access/authenticated'
import {
  revalidatePortfolioCollection,
  revalidatePortfolioDelete,
} from '../hooks/revalidatePortfolio'

export const Education: CollectionConfig = {
  slug: 'education',
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  admin: {
    group: 'Portfolio',
    useAsTitle: 'degree',
    defaultColumns: ['degree', 'institution', 'startDate', 'endDate', 'order'],
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'institution',
          type: 'text',
          required: true,
          admin: { width: '50%' },
        },
        {
          name: 'degree',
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
          admin: { width: '50%' },
        },
        {
          name: 'endDate',
          type: 'text',
          admin: { width: '50%' },
        },
      ],
    },
    {
      name: 'description',
      type: 'textarea',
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

