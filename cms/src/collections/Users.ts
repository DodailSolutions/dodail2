import type { CollectionConfig } from 'payload'
import { ROLES, hasRole, isAdmin } from '../access'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Team member', plural: 'Team' },
  admin: { useAsTitle: 'email', defaultColumns: ['name', 'email', 'roles'], group: 'Settings' },
  auth: {
    tokenExpiration: 60 * 60 * 8, // 8h sessions
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    useSessions: true,
    cookies: { sameSite: 'Lax', secure: process.env.NODE_ENV === 'production' },
  },
  access: {
    // Admin panel access is limited to staff with at least one role.
    admin: ({ req: { user } }) => Boolean(user && (user as { roles?: unknown[] }).roles?.length),
    create: isAdmin,
    delete: isAdmin,
    // Users can read/update themselves; admins can manage everyone.
    read: ({ req: { user } }) => {
      if (!user) return false
      if (hasRole(user as never, 'super-admin', 'administrator')) return true
      return { id: { equals: user.id } }
    },
    update: ({ req: { user } }) => {
      if (!user) return false
      if (hasRole(user as never, 'super-admin', 'administrator')) return true
      return { id: { equals: user.id } }
    },
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      name: 'roles',
      type: 'select',
      hasMany: true,
      required: true,
      defaultValue: ['editor'],
      options: [...ROLES],
      saveToJWT: true,
      access: {
        // Only admins can change roles (prevents privilege escalation).
        create: ({ req: { user } }) => hasRole(user as never, 'super-admin', 'administrator') || !user,
        update: ({ req: { user } }) => hasRole(user as never, 'super-admin', 'administrator'),
      },
    },
  ],
}
