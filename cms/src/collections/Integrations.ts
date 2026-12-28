import type { CollectionConfig } from 'payload'
import { isAdmin } from '../access'

/**
 * Integration connection status & permission registry in Dodail Studio.
 * Never stores raw OAuth tokens in Payload fields; tokens live encrypted in integration_accounts.
 */
export const Integrations: CollectionConfig = {
  slug: 'integrations',
  admin: { group: 'Settings', useAsTitle: 'displayName', defaultColumns: ['displayName', 'provider', 'status', 'lastCheckedAt'] },
  access: { read: isAdmin, create: isAdmin, update: isAdmin, delete: isAdmin },
  fields: [
    { name: 'displayName', type: 'text', required: true },
    {
      name: 'provider',
      type: 'select',
      required: true,
      unique: true,
      options: [
        { label: 'Meta Lead Ads (Facebook)', value: 'meta_lead_ads' },
        { label: 'Instagram Professional', value: 'instagram' },
        { label: 'LinkedIn Lead Gen', value: 'linkedin' },
        { label: 'WhatsApp Business Platform', value: 'whatsapp' },
        { label: 'Google Analytics 4', value: 'google_analytics' },
        { label: 'Google Search Console', value: 'google_search_console' },
        { label: 'Google Business Profile', value: 'google_business_profile' },
        { label: 'Google Ads', value: 'google_ads' },
        { label: 'Email (SMTP / API)', value: 'email' },
        { label: 'Custom Webhook', value: 'webhook' },
      ],
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'disconnected',
      options: [
        { label: 'Disconnected', value: 'disconnected' },
        { label: 'Pending Platform Approval', value: 'pending_approval' },
        { label: 'Connected (Verified)', value: 'connected' },
        { label: 'Error', value: 'error' },
      ],
      admin: { description: 'Only mark Connected after a live OAuth or signed webhook verification succeeds.' },
    },
    { name: 'webhookUrl', type: 'text', admin: { readOnly: true, description: 'Configure this endpoint in the provider developer console.' } },
    { name: 'scopes', type: 'array', fields: [{ name: 'scope', type: 'text', required: true }] },
    { name: 'lastCheckedAt', type: 'date' },
    { name: 'lastError', type: 'textarea' },
  ],
}
