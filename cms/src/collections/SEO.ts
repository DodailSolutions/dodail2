import type { Access, CollectionConfig } from 'payload'
import { hasRole } from '../access'

const canManageSEO: Access = ({ req: { user } }) =>
  hasRole(user as never, 'super-admin', 'administrator', 'seo-manager', 'content-manager')

/**
 * 301 / 302 / 410 redirect rules managed by SEO Managers and Admins in Dodail Studio.
 */
export const Redirects: CollectionConfig = {
  slug: 'redirects',
  admin: { group: 'Website', useAsTitle: 'source', defaultColumns: ['source', 'destination', 'statusCode', 'enabled'] },
  access: {
    read: () => true,
    create: canManageSEO,
    update: canManageSEO,
    delete: canManageSEO,
  },
  fields: [
    {
      name: 'source',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: { description: 'Incoming path starting with "/", e.g. /old-service' },
      validate: (v: unknown) => (typeof v === 'string' && v.startsWith('/')) || 'Must start with /',
    },
    {
      name: 'destination',
      type: 'text',
      admin: { description: 'Target /path or https:// URL (leave blank for 410 Gone).' },
      validate: (v: unknown) => {
        if (v == null || v === '') return true
        return /^(\/(?!\/)|https:\/\/)/i.test(String(v)) || 'Use a /path or https:// URL'
      },
    },
    {
      name: 'statusCode',
      type: 'select',
      required: true,
      defaultValue: '301',
      options: [
        { label: '301 Permanent Redirect', value: '301' },
        { label: '302 Temporary Redirect', value: '302' },
        { label: '410 Gone', value: '410' },
      ],
    },
    { name: 'enabled', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar' } },
    { name: 'notes', type: 'textarea' },
  ],
}
