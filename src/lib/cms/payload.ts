import type { CMSBlock, CMSPage, BlogPost, CardsBlock, CTABlock, FAQsBlock, HeroBlock, RichTextBlock, StatsBlock } from "./types";

/**
 * Client for Dodail Studio (Payload CMS).
 * Reads from PAYLOAD_CMS_URL (defaults to http://localhost:3002 in development only).
 * Fails fast and returns null/[] if the CMS is unreachable so public pages always fall back cleanly.
 */

export function getPayloadUrl(): string | null {
  const env = process.env.PAYLOAD_CMS_URL?.trim();
  if (env) return env.replace(/\/+$/, "");
  return process.env.NODE_ENV !== "production" ? "http://localhost:3002" : null;
}

async function fetchPayload<T>(path: string, { draft = false }: { draft?: boolean } = {}): Promise<T | null> {
  const base = getPayloadUrl();
  if (!base) return null;
  const sep = path.includes("?") ? "&" : "?";
  const url = `${base}${path}${draft ? `${sep}draft=true` : ""}`;
  const previewSecret =
    process.env.PAYLOAD_PREVIEW_SECRET || (process.env.NODE_ENV !== "production" ? "dev-preview-secret" : "");
  try {
    const res = await fetch(url, {
      cache: draft ? "no-store" : "force-cache",
      next: draft ? undefined : { revalidate: 60 },
      headers: draft && previewSecret ? { "x-dodail-preview": previewSecret } : undefined,
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

function lexicalToPlainText(node: unknown): string {
  if (!node || typeof node !== "object") return "";
  const n = node as { text?: string; children?: unknown[] };
  const own = typeof n.text === "string" ? n.text : "";
  const kids = Array.isArray(n.children) ? n.children.map(lexicalToPlainText).join(" ") : "";
  return (own + (kids ? " " + kids : "")).replace(/\s+/g, " ").trim();
}

function mapPayloadBlock(b: Record<string, unknown>, idx: number): CMSBlock | null {
  if (b.hidden === true) return null;
  const id = String(b.id || `block-${idx}`);
  const type = String(b.blockType || "");

  switch (type) {
    case "hero": {
      const p = b.primaryCta as { label?: string; url?: string } | undefined;
      const s = b.secondaryCta as { label?: string; url?: string } | undefined;
      const block: HeroBlock = {
        id,
        type: "hero",
        badge: (b.eyebrow as string) || undefined,
        headline: String(b.heading || ""),
        subheadline: String(b.body || ""),
        ctaPrimaryLabel: p?.label || undefined,
        ctaPrimaryLink: p?.url || undefined,
        ctaSecondaryLabel: s?.label || undefined,
        ctaSecondaryLink: s?.url || undefined,
      };
      return block;
    }
    case "textImage": {
      const block: RichTextBlock = {
        id,
        type: "rich_text",
        title: String(b.heading || ""),
        content: lexicalToPlainText(b.body),
      };
      return block;
    }
    case "featureGrid": {
      const items = Array.isArray(b.items) ? b.items : [];
      const block: CardsBlock = {
        id,
        type: "cards",
        title: String(b.heading || ""),
        description: (b.intro as string) || undefined,
        items: items.map((it: Record<string, unknown>) => ({
          title: String(it.title || ""),
          description: String(it.description || ""),
          icon: (it.icon as string) || undefined,
          link: (it.link as { url?: string } | undefined)?.url || undefined,
        })),
      };
      return block;
    }
    case "stats": {
      const items = Array.isArray(b.items) ? b.items : [];
      const block: StatsBlock = {
        id,
        type: "stats",
        title: (b.heading as string) || undefined,
        items: items.map((it: Record<string, unknown>) => ({
          value: String(it.value || ""),
          label: String(it.label || ""),
          sublabel: (it.sourceNote as string) || undefined,
        })),
      };
      return block;
    }
    case "process": {
      const steps = Array.isArray(b.steps) ? b.steps : [];
      const block: CardsBlock = {
        id,
        type: "cards",
        title: String(b.heading || "Process"),
        items: steps.map((st: Record<string, unknown>, i: number) => ({
          title: `${i + 1}. ${String(st.title || "")}`,
          description: String(st.description || ""),
        })),
      };
      return block;
    }
    case "faq": {
      const items = Array.isArray(b.items) ? b.items : [];
      const block: FAQsBlock = {
        id,
        type: "faqs",
        title: String(b.heading || "Frequently asked questions"),
        items: items.map((it: Record<string, unknown>) => ({
          question: String(it.question || ""),
          answer: String(it.answer || ""),
        })),
      };
      return block;
    }
    case "cta": {
      const p = b.primaryCta as { label?: string; url?: string } | undefined;
      const block: CTABlock = {
        id,
        type: "cta",
        headline: String(b.heading || ""),
        description: String(b.body || ""),
        buttonLabel: p?.label || "Get in touch",
        buttonLink: p?.url || "/consultation",
      };
      return block;
    }
    case "contactForm": {
      const block: CTABlock = {
        id,
        type: "cta",
        headline: String(b.heading || "Talk to Dodail"),
        description: String(b.intro || ""),
        buttonLabel: "Book a consultation",
        buttonLink: `/consultation?source=${encodeURIComponent(String(b.formSource || "cms-page"))}`,
      };
      return block;
    }
    default:
      return null;
  }
}

interface PayloadPageDoc {
  id: string | number;
  title: string;
  slug: string;
  _status?: "draft" | "published";
  createdAt?: string;
  updatedAt?: string;
  layout?: Array<Record<string, unknown>>;
  seo?: {
    title?: string;
    description?: string;
    canonicalUrl?: string;
    noindex?: boolean;
  };
}

function mapPayloadPage(doc: PayloadPageDoc): CMSPage {
  const sections = (doc.layout ?? [])
    .map((b, i) => mapPayloadBlock(b, i))
    .filter((b): b is CMSBlock => b !== null);

  return {
    id: `payload-${doc.id}`,
    slug: doc.slug,
    title: doc.title,
    template: "default",
    status: doc._status === "published" ? "published" : "draft",
    author_email: "studio@dodail.com",
    created_at: doc.createdAt || new Date().toISOString(),
    updated_at: doc.updatedAt || new Date().toISOString(),
    sections,
    seo_metadata: {
      meta_title: doc.seo?.title || doc.title,
      meta_description: doc.seo?.description || "",
      canonical_url: doc.seo?.canonicalUrl || undefined,
      no_index: doc.seo?.noindex ?? false,
    },
  };
}

export async function getPayloadPageBySlug(slug: string, draft = false): Promise<CMSPage | null> {
  const norm = slug.replace(/^\/+|\/+$/g, "");
  const q = new URLSearchParams({ "where[slug][equals]": norm, limit: "1", depth: "1" });
  if (!draft) q.set("where[_status][equals]", "published");
  const data = await fetchPayload<{ docs?: PayloadPageDoc[] }>(`/api/pages?${q.toString()}`, { draft });
  const doc = data?.docs?.[0];
  return doc ? mapPayloadPage(doc) : null;
}

export async function getPayloadPublishedPages(): Promise<CMSPage[]> {
  const q = new URLSearchParams({ "where[_status][equals]": "published", limit: "100", depth: "1" });
  const data = await fetchPayload<{ docs?: PayloadPageDoc[] }>(`/api/pages?${q.toString()}`);
  return (data?.docs ?? []).map(mapPayloadPage);
}

export interface PayloadProduct {
  id: string;
  name: string;
  slug: string;
  lifecycle: "live" | "in-development" | "approved";
  featured?: boolean;
  category?: string;
  shortDescription?: string;
  features: Array<{ title: string; description?: string }>;
  demoUrl?: string;
  demoLabel?: string;
}

export async function getPayloadProducts(): Promise<PayloadProduct[]> {
  const q = new URLSearchParams({ "where[_status][equals]": "published", limit: "50", depth: "1" });
  const data = await fetchPayload<{ docs?: Array<Record<string, unknown>> }>(`/api/products?${q.toString()}`);
  return (data?.docs ?? []).map((d) => {
    const demo = d.demoLink as { label?: string; url?: string } | undefined;
    const feats = Array.isArray(d.features) ? d.features : [];
    return {
      id: String(d.id),
      name: String(d.name || ""),
      slug: String(d.slug || ""),
      lifecycle: (d.lifecycle as PayloadProduct["lifecycle"]) || "in-development",
      featured: Boolean(d.featured),
      category: (d.category as string) || undefined,
      shortDescription: (d.shortDescription as string) || undefined,
      features: feats.map((f: Record<string, unknown>) => ({
        title: String(f.title || ""),
        description: (f.description as string) || undefined,
      })),
      demoUrl: demo?.url || undefined,
      demoLabel: demo?.label || undefined,
    };
  });
}

export interface PayloadProject {
  id: string;
  title: string;
  slug: string;
  industry?: string;
  summary?: string;
  services: string[];
  technologies: string[];
  results: Array<{ metric: string; value: string; verifiedBy: string }>;
  publishAsCaseStudy: boolean;
  featured: boolean;
}

export async function getPayloadProjects({ caseStudiesOnly = false }: { caseStudiesOnly?: boolean } = {}): Promise<PayloadProject[]> {
  const q = new URLSearchParams({ "where[_status][equals]": "published", limit: "50", depth: "1" });
  if (caseStudiesOnly) q.set("where[publishAsCaseStudy][equals]", "true");
  const data = await fetchPayload<{ docs?: Array<Record<string, unknown>> }>(`/api/projects?${q.toString()}`);
  return (data?.docs ?? []).map((d) => ({
    id: String(d.id),
    title: String(d.title || ""),
    slug: String(d.slug || ""),
    industry: (d.industry as string) || undefined,
    summary: (d.summary as string) || undefined,
    services: Array.isArray(d.services) ? d.services.map((s: Record<string, unknown>) => String(s.name || "")).filter(Boolean) : [],
    technologies: Array.isArray(d.technologies) ? d.technologies.map((t: Record<string, unknown>) => String(t.name || "")).filter(Boolean) : [],
    results: Array.isArray(d.results)
      ? d.results.map((r: Record<string, unknown>) => ({
          metric: String(r.metric || ""),
          value: String(r.value || ""),
          verifiedBy: String(r.verifiedBy || ""),
        }))
      : [],
    publishAsCaseStudy: Boolean(d.publishAsCaseStudy),
    featured: Boolean(d.featured),
  }));
}

export async function getPayloadPublishedPosts(): Promise<BlogPost[]> {
  const q = new URLSearchParams({ "where[_status][equals]": "published", limit: "50", depth: "1" });
  const data = await fetchPayload<{ docs?: Array<Record<string, unknown>> }>(`/api/posts?${q.toString()}`);
  return (data?.docs ?? []).map((d) => ({
    id: `payload-post-${d.id}`,
    slug: String(d.slug || ""),
    title: String(d.title || ""),
    excerpt: String(d.excerpt || ""),
    content: lexicalToPlainText(d.content),
    category: (d.category as { name?: string } | undefined)?.name || "Insights",
    tags: [],
    author_name: (d.author as { name?: string } | undefined)?.name || "Dodail Team",
    status: "published",
    publish_date: (d.publishedAt as string) || (d.createdAt as string) || new Date().toISOString(),
    created_at: (d.createdAt as string) || new Date().toISOString(),
    updated_at: (d.updatedAt as string) || new Date().toISOString(),
  }));
}
