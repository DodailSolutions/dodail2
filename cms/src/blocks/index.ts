import type { Block, Field } from 'payload'

/**
 * Validated page-builder blocks (brief §7). No block accepts raw HTML or script:
 * text is plain text/Lexical, links are validated by `link`, colours come from a fixed token list.
 */

const tokenTone: Field = {
  name: 'tone',
  type: 'select',
  defaultValue: 'default',
  options: [
    { label: 'Default', value: 'default' },
    { label: 'Surface', value: 'surface' },
    { label: 'Accent', value: 'accent' },
  ],
}

const spacing: Field = {
  name: 'spacing',
  type: 'select',
  defaultValue: 'md',
  options: [
    { label: 'Compact', value: 'sm' },
    { label: 'Standard', value: 'md' },
    { label: 'Spacious', value: 'lg' },
  ],
  admin: { description: 'Padding is limited to approved steps.' },
}

const visibility: Field = {
  name: 'visibility',
  type: 'select',
  hasMany: true,
  defaultValue: ['desktop', 'tablet', 'mobile'],
  options: ['desktop', 'tablet', 'mobile'],
  admin: { description: 'Devices on which this section is shown.' },
}

const hidden: Field = { name: 'hidden', type: 'checkbox', defaultValue: false, admin: { description: 'Hide without deleting.' } }

/** Safe link: relative path, anchor, https, mailto or tel only. Blocks javascript: and protocol-relative URLs. */
export const link = (name = 'link'): Field => ({
  name,
  type: 'group',
  fields: [
    { name: 'label', type: 'text' },
    {
      name: 'url',
      type: 'text',
      validate: (v: unknown) => {
        if (v == null || v === '') return true
        return /^(\/(?!\/)|#|https:\/\/|mailto:|tel:)/i.test(String(v)) || 'Use a /path, #anchor, https:// URL, mailto: or tel:'
      },
    },
    { name: 'newTab', type: 'checkbox', defaultValue: false },
  ],
})

const common: Field[] = [tokenTone, spacing, visibility, hidden]

export const Hero: Block = {
  slug: 'hero',
  labels: { singular: 'Hero', plural: 'Heroes' },
  fields: [
    { name: 'eyebrow', type: 'text' },
    { name: 'heading', type: 'text', required: true },
    { name: 'highlight', type: 'text', admin: { description: 'Part of the heading shown in the accent colour.' } },
    { name: 'body', type: 'textarea' },
    link('primaryCta'),
    link('secondaryCta'),
    { name: 'image', type: 'upload', relationTo: 'media' },
    ...common,
  ],
}

export const TextImage: Block = {
  slug: 'textImage',
  labels: { singular: 'Text and image', plural: 'Text and image' },
  fields: [
    { name: 'heading', type: 'text', required: true },
    { name: 'body', type: 'richText' },
    { name: 'image', type: 'upload', relationTo: 'media' },
    { name: 'imageSide', type: 'select', defaultValue: 'right', options: ['left', 'right'] },
    link('cta'),
    ...common,
  ],
}

export const FeatureGrid: Block = {
  slug: 'featureGrid',
  labels: { singular: 'Feature grid', plural: 'Feature grids' },
  fields: [
    { name: 'heading', type: 'text' },
    { name: 'intro', type: 'textarea' },
    {
      name: 'items',
      type: 'array',
      minRows: 1,
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'description', type: 'textarea' },
        { name: 'icon', type: 'text', admin: { description: 'Lucide icon name, e.g. "workflow".' } },
        link('link'),
      ],
    },
    ...common,
  ],
}

export const Stats: Block = {
  slug: 'stats',
  labels: { singular: 'Statistics', plural: 'Statistics' },
  fields: [
    { name: 'heading', type: 'text' },
    {
      name: 'items',
      type: 'array',
      fields: [
        { name: 'value', type: 'text', required: true },
        { name: 'label', type: 'text', required: true },
        { name: 'sourceNote', type: 'text', required: true, admin: { description: 'Where this number comes from. Unverified statistics must not be published.' } },
      ],
    },
    ...common,
  ],
}

export const Process: Block = {
  slug: 'process',
  labels: { singular: 'Process timeline', plural: 'Process timelines' },
  fields: [
    { name: 'heading', type: 'text' },
    { name: 'steps', type: 'array', fields: [{ name: 'title', type: 'text', required: true }, { name: 'description', type: 'textarea' }] },
    ...common,
  ],
}

export const Faq: Block = {
  slug: 'faq',
  labels: { singular: 'FAQ', plural: 'FAQs' },
  fields: [
    { name: 'heading', type: 'text' },
    { name: 'items', type: 'array', minRows: 1, fields: [{ name: 'question', type: 'text', required: true }, { name: 'answer', type: 'textarea', required: true }] },
    ...common,
  ],
}

export const Cta: Block = {
  slug: 'cta',
  labels: { singular: 'Call to action', plural: 'Calls to action' },
  fields: [
    { name: 'heading', type: 'text', required: true },
    { name: 'body', type: 'textarea' },
    link('primaryCta'),
    link('secondaryCta'),
    ...common,
  ],
}

export const ContactForm: Block = {
  slug: 'contactForm',
  labels: { singular: 'Contact form', plural: 'Contact forms' },
  fields: [
    { name: 'heading', type: 'text' },
    { name: 'intro', type: 'textarea' },
    { name: 'formSource', type: 'text', required: true, admin: { description: 'Identifier stored on the lead (e.g. "home-contact"). Submissions are created as CRM leads.' } },
    ...common,
  ],
}

export const pageBlocks: Block[] = [Hero, TextImage, FeatureGrid, Stats, Process, Faq, Cta, ContactForm]
