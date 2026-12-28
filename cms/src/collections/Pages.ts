import type { CollectionConfig } from 'payload'
import { canAuthor, canPublish, canPublishField, publishedOrAuthor } from '../access'
import { enforcePublishRole } from '../access/hooks'
import { pageBlocks } from '../blocks'
import { marketField, seoFields } from '../fields'

const SITE_URL = process.env.PUBLIC_SITE_URL || 'http://localhost:3000'

export const Pages: CollectionConfig = {
  slug: 'pages',
  admin: {
    group: 'Website',
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', '_status', 'updatedAt'],
    // Live preview of the public site (brief §7). Public site must expose /api/preview to render drafts.
    livePreview: {
      url: ({ data }) => `${SITE_URL}/${data?.slug === 'home' ? '' : (data?.slug ?? '')}`,
      breakpoints: [
        { label: 'Mobile', name: 'mobile', width: 375, height: 812 },
        { label: 'Tablet', name: 'tablet', width: 768, height: 1024 },
        { label: 'Desktop', name: 'desktop', width: 1440, height: 900 },
      ],
    },
    preview: (doc) => `${SITE_URL}/${doc?.slug === 'home' ? '' : (doc?.slug ?? '')}?preview=1`,
  },
  versions: {
    maxPerDoc: 50,
    drafts: { autosave: { interval: 1500 }, schedulePublish: true },
  },
  hooks: { beforeChange: [enforcePublishRole] },
  access: {
    read: publishedOrAuthor,
    create: canAuthor,
    update: canAuthor,
    delete: canPublish,
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: { position: 'sidebar', description: 'URL path without leading slash. Use "home" for the homepage.' },
      validate: (v: unknown) => (typeof v === 'string' && /^[a-z0-9]+(?:[-/][a-z0-9]+)*$/.test(v)) || 'Lowercase letters, numbers, hyphens and slashes only.',
    },
    marketField,
    {
      name: 'layout',
      type: 'blocks',
      blocks: pageBlocks,
      admin: { description: 'Drag to reorder. Duplicate, hide or delete sections from the row menu.' },
    },
    seoFields,
    // Publishing is restricted: only publishing roles may change status through this field.
    { name: 'publishNote', type: 'text', admin: { position: 'sidebar', description: 'Optional note shown in version history.' }, access: { update: canPublishField } },
  ],
}
