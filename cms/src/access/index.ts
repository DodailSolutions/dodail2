import type { Access, FieldAccess } from 'payload'

/** Roles from the Dodail brief §15. Enforced server-side by Payload on every Local/REST/GraphQL operation. */
export const ROLES = [
  { label: 'Super Admin', value: 'super-admin' },
  { label: 'Administrator', value: 'administrator' },
  { label: 'Content Manager', value: 'content-manager' },
  { label: 'Editor', value: 'editor' },
  { label: 'SEO Manager', value: 'seo-manager' },
  { label: 'Sales Manager', value: 'sales-manager' },
  { label: 'Sales Executive', value: 'sales-executive' },
  { label: 'Project Manager', value: 'project-manager' },
  { label: 'Analyst', value: 'analyst' },
] as const

export type Role = (typeof ROLES)[number]['value']

type UserLike = { roles?: Role[] | null } | null | undefined

export const hasRole = (user: UserLike, ...roles: Role[]): boolean =>
  Boolean(user?.roles?.some((r) => roles.includes(r)))

const ADMINS: Role[] = ['super-admin', 'administrator']
const PUBLISHERS: Role[] = [...ADMINS, 'content-manager']
const AUTHORS: Role[] = [...PUBLISHERS, 'editor', 'seo-manager']

export const isAdmin: Access = ({ req: { user } }) => hasRole(user as UserLike, ...ADMINS)
export const isAdminField: FieldAccess = ({ req: { user } }) => hasRole(user as UserLike, ...ADMINS)
export const isLoggedIn: Access = ({ req: { user } }) => Boolean(user)

const PREVIEW_SECRET =
  process.env.PAYLOAD_PREVIEW_SECRET || (process.env.NODE_ENV !== 'production' ? 'dev-preview-secret' : '')

/** Anyone can read published docs; staff with authoring roles (or authenticated server preview) can also read drafts. */
export const publishedOrAuthor: Access = ({ req }) => {
  if (hasRole(req.user as UserLike, ...AUTHORS, 'analyst')) return true
  if (PREVIEW_SECRET && req.headers.get('x-dodail-preview') === PREVIEW_SECRET) return true
  return { _status: { equals: 'published' } }
}

export const canAuthor: Access = ({ req: { user } }) => hasRole(user as UserLike, ...AUTHORS)
/** Only publishing roles may delete content; editors can draft but not remove. */
export const canPublish: Access = ({ req: { user } }) => hasRole(user as UserLike, ...PUBLISHERS)
export const canPublishField: FieldAccess = ({ req: { user } }) => hasRole(user as UserLike, ...PUBLISHERS)
