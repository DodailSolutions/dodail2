import type { Access, CollectionConfig } from 'payload'
import { hasRole } from '../access'

type UserLike = { id?: string | number; roles?: string[] | null } | null | undefined

const isSalesManagerOrAdmin: Access = ({ req: { user } }) =>
  hasRole(user as never, 'super-admin', 'administrator', 'sales-manager')

/** Sales managers/admins see all records; Sales Executives see records assigned to them. Editors/SEO have zero PII access. */
const canReadCRM: Access = ({ req: { user } }) => {
  if (!user) return false
  if (hasRole(user as never, 'super-admin', 'administrator', 'sales-manager', 'analyst')) return true
  if (hasRole(user as never, 'sales-executive')) {
    return { owner: { equals: (user as UserLike)?.id } }
  }
  return false
}

const canWriteCRM: Access = ({ req: { user } }) => {
  if (!user) return false
  if (hasRole(user as never, 'super-admin', 'administrator', 'sales-manager')) return true
  if (hasRole(user as never, 'sales-executive')) {
    return { owner: { equals: (user as UserLike)?.id } }
  }
  return false
}

const canCreateCRM: Access = ({ req: { user } }) =>
  hasRole(user as never, 'super-admin', 'administrator', 'sales-manager', 'sales-executive')

export const Companies: CollectionConfig = {
  slug: 'companies',
  admin: { group: 'CRM', useAsTitle: 'name', defaultColumns: ['name', 'industry', 'country'] },
  access: { read: canReadCRM, create: canCreateCRM, update: isSalesManagerOrAdmin, delete: isSalesManagerOrAdmin },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'domain', type: 'text' },
    { name: 'industry', type: 'text' },
    { name: 'country', type: 'select', options: ['India', 'USA', 'UAE', 'Other'], defaultValue: 'India' },
    { name: 'city', type: 'text' },
    { name: 'website', type: 'text' },
  ],
}

export const Leads: CollectionConfig = {
  slug: 'leads',
  admin: { group: 'CRM', useAsTitle: 'name', defaultColumns: ['name', 'email', 'status', 'priority', 'score', 'owner'] },
  access: { read: canReadCRM, create: canCreateCRM, update: canWriteCRM, delete: isSalesManagerOrAdmin },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'email', type: 'email', required: true, index: true },
    { name: 'phone', type: 'text' },
    { name: 'whatsappNumber', type: 'text' },
    { name: 'company', type: 'relationship', relationTo: 'companies' },
    { name: 'country', type: 'select', options: ['India', 'USA', 'UAE', 'Other'], defaultValue: 'India', admin: { position: 'sidebar' } },
    { name: 'city', type: 'text' },
    { name: 'industry', type: 'text' },
    { name: 'serviceInterest', type: 'text' },
    { name: 'budget', type: 'text' },
    { name: 'timeline', type: 'text' },
    { name: 'projectDescription', type: 'textarea' },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'new-lead',
      admin: { position: 'sidebar' },
      options: [
        { label: 'New Lead', value: 'new-lead' },
        { label: 'Contacted', value: 'contacted' },
        { label: 'Qualified', value: 'qualified' },
        { label: 'Discovery', value: 'discovery' },
        { label: 'Proposal Sent', value: 'proposal-sent' },
        { label: 'Negotiation', value: 'negotiation' },
        { label: 'Won', value: 'won' },
        { label: 'Lost', value: 'lost' },
        { label: 'Nurture', value: 'nurture' },
      ],
    },
    { name: 'priority', type: 'select', defaultValue: 'medium', options: ['low', 'medium', 'high'], admin: { position: 'sidebar' } },
    { name: 'score', type: 'number', min: 0, max: 100, defaultValue: 50, admin: { position: 'sidebar' } },
    { name: 'owner', type: 'relationship', relationTo: 'users', admin: { position: 'sidebar' } },
    { name: 'followUpDate', type: 'date', admin: { position: 'sidebar' } },
    { name: 'source', type: 'text', defaultValue: 'website' },
    { name: 'campaign', type: 'text' },
    { name: 'landingPage', type: 'text' },
    { name: 'externalId', type: 'text', index: true, admin: { description: 'Source identifier used to prevent duplicates across channels.' } },
    { name: 'consentRecorded', type: 'checkbox', defaultValue: false },
    { name: 'notes', type: 'textarea' },
  ],
}

export const Deals: CollectionConfig = {
  slug: 'deals',
  admin: { group: 'CRM', useAsTitle: 'title', defaultColumns: ['title', 'stage', 'value', 'currency', 'owner'] },
  access: { read: canReadCRM, create: canCreateCRM, update: canWriteCRM, delete: isSalesManagerOrAdmin },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'lead', type: 'relationship', relationTo: 'leads' },
    { name: 'company', type: 'relationship', relationTo: 'companies' },
    { name: 'value', type: 'number', required: true, defaultValue: 0 },
    { name: 'currency', type: 'select', options: ['INR', 'USD', 'AED'], defaultValue: 'INR' },
    {
      name: 'stage',
      type: 'select',
      required: true,
      defaultValue: 'discovery',
      options: [
        { label: 'New Lead', value: 'new-lead' },
        { label: 'Contacted', value: 'contacted' },
        { label: 'Qualified', value: 'qualified' },
        { label: 'Discovery', value: 'discovery' },
        { label: 'Proposal Sent', value: 'proposal-sent' },
        { label: 'Negotiation', value: 'negotiation' },
        { label: 'Won', value: 'won' },
        { label: 'Lost', value: 'lost' },
        { label: 'Nurture', value: 'nurture' },
      ],
    },
    { name: 'probability', type: 'number', min: 0, max: 100, defaultValue: 25 },
    { name: 'expectedCloseDate', type: 'date' },
    { name: 'lostReason', type: 'text' },
    { name: 'owner', type: 'relationship', relationTo: 'users', admin: { position: 'sidebar' } },
  ],
}

export const Tasks: CollectionConfig = {
  slug: 'tasks',
  admin: { group: 'CRM', useAsTitle: 'title', defaultColumns: ['title', 'status', 'priority', 'dueAt', 'owner'] },
  access: { read: canReadCRM, create: canCreateCRM, update: canWriteCRM, delete: isSalesManagerOrAdmin },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'lead', type: 'relationship', relationTo: 'leads' },
    { name: 'deal', type: 'relationship', relationTo: 'deals' },
    { name: 'dueAt', type: 'date' },
    { name: 'priority', type: 'select', defaultValue: 'medium', options: ['low', 'medium', 'high'] },
    { name: 'status', type: 'select', defaultValue: 'open', options: ['open', 'in-progress', 'done'] },
    { name: 'owner', type: 'relationship', relationTo: 'users', admin: { position: 'sidebar' } },
    { name: 'notes', type: 'textarea' },
  ],
}

export const Activities: CollectionConfig = {
  slug: 'activities',
  admin: { group: 'CRM', useAsTitle: 'title', defaultColumns: ['title', 'type', 'lead', 'createdAt'] },
  access: { read: canReadCRM, create: canCreateCRM, update: isSalesManagerOrAdmin, delete: isSalesManagerOrAdmin },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'lead', type: 'relationship', relationTo: 'leads', required: true },
    { name: 'type', type: 'select', required: true, defaultValue: 'note', options: ['note', 'call', 'meeting', 'email', 'whatsapp', 'form', 'status-change'] },
    { name: 'description', type: 'textarea' },
    { name: 'owner', type: 'relationship', relationTo: 'users' },
  ],
}
