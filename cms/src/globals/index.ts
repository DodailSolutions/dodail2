import type { GlobalConfig } from 'payload'
import { canPublish, isAdmin } from '../access'
import { link } from '../blocks'

const navItems = (name: string) => ({
  name,
  type: 'array' as const,
  fields: [
    link('link'),
    { name: 'children', type: 'array' as const, fields: [link('link')] },
  ],
})

export const Header: GlobalConfig = {
  slug: 'header',
  admin: { group: 'Website' },
  access: { read: () => true, update: canPublish },
  versions: { max: 25, drafts: false },
  fields: [navItems('nav'), link('cta'), { name: 'announcement', type: 'group', fields: [{ name: 'enabled', type: 'checkbox', defaultValue: false }, { name: 'text', type: 'text' }, link('link')] }],
}

export const Footer: GlobalConfig = {
  slug: 'footer',
  admin: { group: 'Website' },
  access: { read: () => true, update: canPublish },
  versions: { max: 25, drafts: false },
  fields: [
    { name: 'tagline', type: 'textarea' },
    { name: 'columns', type: 'array', fields: [{ name: 'title', type: 'text', required: true }, { name: 'links', type: 'array', fields: [link('link')] }] },
    { name: 'legal', type: 'text' },
  ],
}

/** Business entity information used for Organization/LocalBusiness schema. Enter only verified details. */
export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site settings',
  admin: { group: 'Settings' },
  access: { read: () => true, update: isAdmin },
  fields: [
    { name: 'legalName', type: 'text' },
    { name: 'tradingName', type: 'text' },
    { name: 'logo', type: 'upload', relationTo: 'media' },
    {
      name: 'offices',
      type: 'array',
      fields: [
        { name: 'market', type: 'select', options: [{ label: 'India', value: 'in' }, { label: 'USA', value: 'us' }, { label: 'UAE', value: 'ae' }], required: true },
        { name: 'city', type: 'text' },
        { name: 'address', type: 'textarea' },
        { name: 'phone', type: 'text' },
        { name: 'email', type: 'email' },
        { name: 'currency', type: 'select', options: ['INR', 'USD', 'AED'] },
      ],
    },
    { name: 'socialProfiles', type: 'array', fields: [{ name: 'platform', type: 'text', required: true }, { name: 'url', type: 'text', required: true }] },
  ],
}
