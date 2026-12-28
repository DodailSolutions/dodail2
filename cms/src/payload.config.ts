import path from 'path'
import { fileURLToPath } from 'url'
import { buildConfig } from 'payload'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { sqliteAdapter } from '@payloadcms/db-sqlite'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Pages } from './collections/Pages'
import { Authors, Categories, Posts } from './collections/Posts'
import { Products, Projects } from './collections/Catalogue'
import { Activities, Companies, Deals, Leads, Tasks } from './collections/CRM'
import { Integrations } from './collections/Integrations'
import { Redirects } from './collections/SEO'
import { Footer, Header, SiteSettings } from './globals'

const dirname = path.dirname(fileURLToPath(import.meta.url))

const secret = process.env.PAYLOAD_SECRET
if (!secret && process.env.NODE_ENV === 'production') {
  throw new Error('PAYLOAD_SECRET must be set in production.')
}

const SITE_URL = process.env.PUBLIC_SITE_URL || 'http://localhost:3000'
const CMS_URL = process.env.CMS_URL || 'http://localhost:3002'

/**
 * Database: Postgres when DATABASE_URL is set (staging/production), otherwise a local SQLite file for development.
 * Never point local development at the production database.
 */
const db = process.env.DATABASE_URL
  ? postgresAdapter({ pool: { connectionString: process.env.DATABASE_URL } })
  : sqliteAdapter({ client: { url: process.env.SQLITE_URL || 'file:./dev.db' } })

export default buildConfig({
  secret: secret || 'dev-only-insecure-secret-change-me',
  serverURL: CMS_URL,
  // Only the public site and the CMS itself may call the API from a browser.
  cors: [SITE_URL, CMS_URL],
  csrf: [SITE_URL, CMS_URL],
  db,
  sharp,
  editor: lexicalEditor(),
  collections: [Users, Media, Pages, Posts, Categories, Authors, Products, Projects, Companies, Leads, Deals, Tasks, Activities, Integrations, Redirects],
  globals: [Header, Footer, SiteSettings],
  admin: {
    user: Users.slug,
    // Dodail-branded admin: logo/icon, login screen, navigation, dashboard, theme tokens.
    components: {
      graphics: { Logo: '/components/Logo#Logo', Icon: '/components/Icon#Icon' },
      beforeLogin: ['/components/BeforeLogin#BeforeLogin'],
      beforeDashboard: ['/components/BeforeDashboard#BeforeDashboard'],
    },
    meta: {
      titleSuffix: ' · Dodail Studio',
      description: 'Dodail Studio: manage the Dodail website, products, portfolio and SEO.',
      icons: [{ rel: 'icon', url: '/favicon.ico' }],
    },
    importMap: { baseDir: path.resolve(dirname) },
  },
  localization: false, // English first; add locales (e.g. ar) later without schema rewrites for new fields.
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
})
