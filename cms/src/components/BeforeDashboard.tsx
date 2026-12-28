import React from 'react'

/** Dashboard intro with real shortcuts only. Business metrics arrive in later phases from measured data. */
export const BeforeDashboard = () => (
  <section className="dodail-dash-intro" aria-labelledby="dodail-dash-title">
    <p className="dodail-eyebrow">Dodail Studio</p>
    <h2 id="dodail-dash-title">Manage the Dodail platform</h2>
    <p>
      Edit pages with live preview, publish content, and manage products and portfolio. Drafts never change the public site until a
      publisher approves them.
    </p>
    <ul className="dodail-dash-links">
      <li><a href="/admin/collections/pages">Pages</a></li>
      <li><a href="/admin/collections/posts">Blog posts</a></li>
      <li><a href="/admin/collections/products">Products</a></li>
      <li><a href="/admin/collections/projects">Projects</a></li>
      <li><a href="/admin/collections/media">Media library</a></li>
    </ul>
  </section>
)
