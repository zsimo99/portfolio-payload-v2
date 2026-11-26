import type { CollectionConfig } from 'payload'
import { anyone } from '../access/anyone'
import { authenticated } from '../access/authenticated'
import {
  revalidatePortfolioCollection,
  revalidatePortfolioDelete,
} from '../hooks/revalidatePortfolio'

export const Skills: CollectionConfig = {
  slug: 'skills',
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  admin: {
    group: 'Portfolio',
    useAsTitle: 'name',
    defaultColumns: ['name', 'category', 'descriptor', 'order'],
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'name',
          type: 'text',
          label: 'Technology Name',
          required: true,
          admin: { width: '50%' },
        },
        {
          name: 'category',
          type: 'select',
          required: true,
          defaultValue: 'frontend',
          options: [
            { label: 'Frontend & Interactive', value: 'frontend' },
            { label: 'Backend & Distributed Systems', value: 'backend' },
            { label: 'Databases & Persistence', value: 'database' },
            { label: 'Cloud & Architecture', value: 'architecture' },
          ],
          admin: { width: '50%' },
        },
      ],
    },
    {
      name: 'descriptor',
      type: 'text',
      label: 'Architectural Descriptor',
      admin: {
        description: 'Concise subtitle shown beneath the technology name in Scene 03.',
      },
    },
    {
      name: 'icon',
      type: 'upload',
      relationTo: 'media',
      label: 'Optional Icon / Emblem',
    },
    {
      name: 'order',
      type: 'number',
      required: true,
      defaultValue: 1,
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

