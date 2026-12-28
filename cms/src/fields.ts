import type { Field } from 'payload'

/** Shared SEO + AEO/GEO fields (brief §13). Attached to every public collection. */
export const seoFields: Field = {
  name: 'seo',
  label: 'SEO, AEO and GEO',
  type: 'group',
  fields: [
    { name: 'title', type: 'text', maxLength: 70, admin: { description: 'Title tag, ideally under 60 characters.' } },
    { name: 'description', type: 'textarea', maxLength: 170, admin: { description: 'Meta description, ideally 120 to 160 characters.' } },
    { name: 'canonicalUrl', type: 'text', admin: { description: 'Leave empty to use the page URL.' } },
    { name: 'noindex', type: 'checkbox', label: 'Hide from search engines (noindex)', defaultValue: false },
    { name: 'ogTitle', type: 'text' },
    { name: 'ogDescription', type: 'textarea' },
    { name: 'ogImage', type: 'upload', relationTo: 'media' },
    {
      name: 'schemaType',
      type: 'select',
      defaultValue: 'WebPage',
      options: ['WebPage', 'Service', 'Product', 'Article', 'AboutPage', 'ContactPage', 'FAQPage'],
    },
    { name: 'primaryKeyword', type: 'text', admin: { description: 'Primary search intent / topic for this page.' } },
    { name: 'secondaryKeywords', type: 'text', admin: { description: 'Comma-separated supporting topics (avoid keyword stuffing).' } },
    {
      name: 'internalLinks',
      type: 'array',
      admin: { description: 'Recommended internal links to strengthen crawlable topic clusters.' },
      fields: [
        { name: 'anchorText', type: 'text', required: true },
        { name: 'targetPath', type: 'text', required: true },
      ],
    },
    {
      name: 'aeo',
      label: 'AEO / GEO (Answer & Generative Engine Optimization)',
      type: 'group',
      fields: [
        { name: 'conciseAnswer', type: 'textarea', admin: { description: '40 to 60 word direct answer to the page’s main question.' } },
        { name: 'serviceDefinition', type: 'textarea', admin: { description: 'Clear entity & service definition for AI answer engines.' } },
        { name: 'entitySummary', type: 'textarea', admin: { description: 'Who Dodail serves, markets (IN/US/AE), and verified scope.' } },
        { name: 'expertAuthor', type: 'relationship', relationTo: 'authors' },
        { name: 'originalResearch', type: 'textarea', admin: { description: 'First-party data, benchmarks, or case-study evidence.' } },
        {
          name: 'keyQuestions',
          type: 'array',
          fields: [
            { name: 'question', type: 'text', required: true },
            { name: 'answer', type: 'textarea', required: true },
          ],
        },
        {
          name: 'sources',
          type: 'array',
          admin: { description: 'Only list real, verifiable sources.' },
          fields: [
            { name: 'label', type: 'text', required: true },
            { name: 'url', type: 'text', required: true },
          ],
        },
        {
          name: 'qualityChecklist',
          type: 'group',
          label: 'Content quality review',
          fields: [
            { name: 'factsVerified', type: 'checkbox', label: 'All statistics and claims are verified', defaultValue: false },
            { name: 'sourcesLinked', type: 'checkbox', label: 'Author and primary sources attached', defaultValue: false },
          ],
        },
      ],
    },
  ],
}

/** Which markets (India / USA / UAE) this record applies to. Empty = all. */
export const marketField: Field = {
  name: 'markets',
  type: 'select',
  hasMany: true,
  options: [
    { label: 'India', value: 'in' },
    { label: 'USA', value: 'us' },
    { label: 'UAE', value: 'ae' },
  ],
  admin: { position: 'sidebar', description: 'Leave empty to show in all markets.' },
}
