import { APIError, type CollectionBeforeChangeHook } from 'payload'
import { hasRole } from './index'

/**
 * Publishing is permission-controlled on the server (brief §7): authors (editor, SEO manager) may save drafts
 * but cannot move a document to "published". Autosave and draft saves are unaffected.
 */
export const enforcePublishRole: CollectionBeforeChangeHook = ({ data, originalDoc, req }) => {
  const publishing = data?._status === 'published' && originalDoc?._status !== 'published'
  const editingPublished = data?._status === 'published' && originalDoc?._status === 'published'
  if ((publishing || editingPublished) && !hasRole(req.user as never, 'super-admin', 'administrator', 'content-manager')) {
    throw new APIError('Your role can save drafts but cannot publish. Submit for approval instead.', 403)
  }
  return data
}
