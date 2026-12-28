import type { CollectionConfig } from 'payload'
import { canAuthor, canPublish, publishedOrAuthor } from '../access'
import { enforcePublishRole } from '../access/hooks'
import { marketField, seoFields } from '../fields'

const SITE_URL = process.env.PUBLIC_SITE_URL || 'http://localhost:3000'
const draftsAndAccess = {
  versions: { maxPerDoc: 50, drafts: { autosave: { interval: 1500 }, schedulePublish: true } },
  hooks: { beforeChange: [enforcePublishRole] },
  access: { read: publishedOrAuthor, create: canAuthor, update: canAuthor, delete: canPublish },
} satisfies Partial<CollectionConfig>

const slugField = {
  name: 'slug',
  type: 'text',
  required: true,
  unique: true,
  index: true,
  admin: { position: 'sidebar' },
  validate: (v: unknown) => (typeof v === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v)) || 'Lowercase letters, numbers and hyphens only.',
} as const

export const Categories: CollectionConfig = {
  slug: 'categories',
  admin: { group: 'Content', useAsTitle: 'name' },
  access: { read: () => true, create: canAuthor, update: canAuthor, delete: canPublish },
  fields: [{ name: 'name', type: 'text', required: true }, slugField],
}

export const Authors: CollectionConfig = {
  slug: 'authors',
  admin: { group: 'Content', useAsTitle: 'name' },
  access: { read: () => true, create: canAuthor, update: canAuthor, delete: canPublish },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'role', type: 'text' },
    { name: 'bio', type: 'textarea' },
    { name: 'photo', type: 'upload', relationTo: 'media' },
    { name: 'sameAs', type: 'array', admin: { description: 'Real profile URLs (LinkedIn etc.) used for Person schema.' }, fields: [{ name: 'url', type: 'text', required: true }] },
  ],
}

export const Posts: CollectionConfig = {
  slug: 'posts',
  admin: {
    group: 'Content',
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', '_status', 'publishedAt'],
    livePreview: { url: ({ data }) => `${SITE_URL}/blog/${data?.slug ?? ''}` },
    preview: (doc) => `${SITE_URL}/blog/${doc?.slug ?? ''}?preview=1`,
  },
  ...draftsAndAccess,
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField,
    { name: 'excerpt', type: 'textarea', maxLength: 300 },
    { name: 'heroImage', type: 'upload', relationTo: 'media' },
    { name: 'content', type: 'richText' },
    { name: 'category', type: 'relationship', relationTo: 'categories', admin: { position: 'sidebar' } },
    { name: 'author', type: 'relationship', relationTo: 'authors', admin: { position: 'sidebar' } },
    { name: 'publishedAt', type: 'date', admin: { position: 'sidebar', date: { pickerAppearance: 'dayAndTime' } } },
    marketField,
    seoFields,
  ],
}
