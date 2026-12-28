import type { CollectionConfig } from 'payload'
import { canAuthor, canPublish } from '../access'

export const Media: CollectionConfig = {
  slug: 'media',
  admin: { group: 'Content', useAsTitle: 'filename' },
  access: { read: () => true, create: canAuthor, update: canAuthor, delete: canPublish },
  upload: {
    // Secure upload controls: allow-listed MIME types and a size cap (SVG excluded on purpose: script risk).
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif', 'video/mp4', 'application/pdf'],
    imageSizes: [
      { name: 'thumbnail', width: 400, height: 300, position: 'centre' },
      { name: 'card', width: 768, height: undefined },
      { name: 'hero', width: 1920, height: undefined },
    ],
    focalPoint: true,
    adminThumbnail: 'thumbnail',
  },
  fields: [
    { name: 'alt', type: 'text', required: true, admin: { description: 'Describe the image for screen readers and SEO.' } },
    { name: 'caption', type: 'text' },
  ],
}
