import type { CollectionConfig } from 'payload'
import { canAuthor, canPublish, publishedOrAuthor } from '../access'
import { enforcePublishRole } from '../access/hooks'
import { link } from '../blocks'
import { marketField, seoFields } from '../fields'

const SITE_URL = process.env.PUBLIC_SITE_URL || 'http://localhost:3000'
const base = {
  versions: { maxPerDoc: 50, drafts: { autosave: { interval: 1500 }, schedulePublish: true } },
  hooks: { beforeChange: [enforcePublishRole] },
  access: { read: publishedOrAuthor, create: canAuthor, update: canAuthor, delete: canPublish },
} satisfies Partial<CollectionConfig>

const slug = {
  name: 'slug',
  type: 'text',
  required: true,
  unique: true,
  index: true,
  admin: { position: 'sidebar' },
  validate: (v: unknown) => (typeof v === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v)) || 'Lowercase letters, numbers and hyphens only.',
} as const

/** Dodail products (BillBooky, WhatsApp CRM, Rentcot, Manufacturing OS, TinyRide). Records are created by the team; none are pre-seeded. */
export const Products: CollectionConfig = {
  slug: 'products',
  admin: { group: 'Products and portfolio', useAsTitle: 'name', defaultColumns: ['name', 'lifecycle', '_status'], livePreview: { url: ({ data }) => `${SITE_URL}/products/${data?.slug ?? ''}` } },
  ...base,
  fields: [
    { name: 'name', type: 'text', required: true },
    slug,
    {
      name: 'lifecycle',
      type: 'select',
      required: true,
      defaultValue: 'in-development',
      options: [
        { label: 'Live', value: 'live' },
        { label: 'In development', value: 'in-development' },
        { label: 'Approved for marketing', value: 'approved' },
      ],
      admin: { position: 'sidebar', description: 'Only products approved for public marketing should be published.' },
    },
    { name: 'featured', type: 'checkbox', admin: { position: 'sidebar' } },
    { name: 'category', type: 'text' },
    { name: 'logo', type: 'upload', relationTo: 'media' },
    { name: 'shortDescription', type: 'textarea', maxLength: 240 },
    { name: 'description', type: 'richText' },
    { name: 'features', type: 'array', fields: [{ name: 'title', type: 'text', required: true }, { name: 'description', type: 'textarea' }] },
    { name: 'benefits', type: 'array', fields: [{ name: 'text', type: 'text', required: true }] },
    { name: 'screenshots', type: 'array', fields: [{ name: 'image', type: 'upload', relationTo: 'media', required: true }] },
    { name: 'videoUrl', type: 'text' },
    {
      name: 'plans',
      type: 'array',
      admin: { description: 'Real pricing only. Leave empty if pricing is not public.' },
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'price', type: 'number' },
        { name: 'currency', type: 'select', options: ['INR', 'USD', 'AED'], defaultValue: 'INR' },
        { name: 'interval', type: 'select', options: ['month', 'year', 'one-time'], defaultValue: 'month' },
        { name: 'features', type: 'array', fields: [{ name: 'text', type: 'text', required: true }] },
      ],
    },
    link('demoLink'),
    link('docsLink'),
    { name: 'faqs', type: 'array', fields: [{ name: 'question', type: 'text', required: true }, { name: 'answer', type: 'textarea', required: true }] },
    { name: 'integrations', type: 'array', fields: [{ name: 'name', type: 'text', required: true }] },
    marketField,
    seoFields,
  ],
}

/** Portfolio projects and the case studies generated from them. Results must be verified. */
export const Projects: CollectionConfig = {
  slug: 'projects',
  admin: { group: 'Products and portfolio', useAsTitle: 'title', defaultColumns: ['title', 'industry', 'featured', '_status'], livePreview: { url: ({ data }) => `${SITE_URL}/work/${data?.slug ?? ''}` } },
  ...base,
  fields: [
    { name: 'title', type: 'text', required: true },
    slug,
    { name: 'featured', type: 'checkbox', admin: { position: 'sidebar' } },
    { name: 'industry', type: 'text' },
    { name: 'services', type: 'array', fields: [{ name: 'name', type: 'text', required: true }] },
    { name: 'technologies', type: 'array', fields: [{ name: 'name', type: 'text', required: true }] },
    { name: 'status', type: 'select', defaultValue: 'completed', options: ['planned', 'in-progress', 'completed'] },
    { name: 'duration', type: 'text' },
    { name: 'projectUrl', type: 'text' },
    { name: 'clientName', type: 'text', admin: { description: 'Only with written client permission.' } },
    { name: 'clientPermission', type: 'checkbox', defaultValue: false, admin: { description: 'Confirm the client authorised publishing their name and project.' } },
    { name: 'summary', type: 'textarea' },
    { name: 'challenge', type: 'richText' },
    { name: 'solution', type: 'richText' },
    {
      name: 'results',
      type: 'array',
      admin: { description: 'Only measured, verifiable outcomes.' },
      fields: [
        { name: 'metric', type: 'text', required: true },
        { name: 'value', type: 'text', required: true },
        { name: 'verifiedBy', type: 'text', required: true, admin: { description: 'How this was verified (e.g. client analytics export, date).' } },
      ],
    },
    { name: 'gallery', type: 'array', fields: [{ name: 'image', type: 'upload', relationTo: 'media', required: true }, { name: 'caption', type: 'text' }] },
    { name: 'videoUrl', type: 'text' },
    { name: 'publishAsCaseStudy', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar', description: 'Publish a public case-study page from this project.' } },
    marketField,
    seoFields,
  ],
}
