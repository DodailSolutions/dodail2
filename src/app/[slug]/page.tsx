import { draftMode } from "next/headers";
import { notFound } from "next/navigation";
import { isPostLive } from "@/lib/cms/blog";
import { DynamicBlockRenderer } from "@/components/cms/DynamicBlockRenderer";
import { PayloadLivePreview } from "@/components/cms/PayloadLivePreview";
import { JsonLd } from "@/components/seo/StructuredData";
import { getPageBySlug, getPublishedPages } from "@/lib/cms/api";
import { getPayloadUrl } from "@/lib/cms/payload";
import { getContent } from "@/lib/cms/content/store";
import { pageMetadata } from "@/lib/seo/metadata";
import { breadcrumbSchema, faqSchema, graph, webPageSchema } from "@/lib/seo/schema";
import type { CMSPage, FAQsBlock } from "@/lib/cms/types";

/**
 * Custom pages built in Admin → Custom Pages, served at /<slug>.
 * Built-in routes (/about, /contact, …) always take precedence over this catch-all.
 */
type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ preview?: string }> };

/** The seeded "home" page is the homepage's block layout, not a standalone URL. */
const RESERVED = new Set(["home", "admin", "api"]);

async function loadPage(slug: string, allowPreviewQuery = false): Promise<{ page: CMSPage | null; isPreview: boolean }> {
  if (RESERVED.has(slug)) return { page: null, isPreview: false };
  // Editors previewing (Draft Mode, or ?preview=1 in dev) may see unpublished pages; visitors only live ones.
  const isPreview = (await draftMode()).isEnabled || (allowPreviewQuery && process.env.NODE_ENV !== "production");
  const page = await getPageBySlug(slug, isPreview ? "preview" : undefined);
  if (!page) return { page: null, isPreview };
  if (isPreview || isPostLive(page)) return { page, isPreview };
  return { page: null, isPreview };
}

export async function generateStaticParams() {
  return (await getPublishedPages()).filter((p) => !RESERVED.has(p.slug) && !p.slug.includes("/")).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { page } = await loadPage((await params).slug);
  if (!page) return { title: "Page not found", robots: { index: false } };
  const meta = page.seo_metadata ?? {};
  return pageMetadata(meta.canonical_url || `/${page.slug}`, { title: meta.meta_title || page.title, description: meta.meta_description || "" }, { noIndex: meta.no_index });
}

export default async function CustomPage({ params, searchParams }: Props) {
  const sp = await searchParams;
  const { page, isPreview } = await loadPage((await params).slug, sp.preview === "1");
  if (!page) notFound();

  const seo = await getContent("site/seo");
  const sections = (page.sections ?? []).filter((s) => s.enabled !== false);
  const faqs = sections.filter((s): s is FAQsBlock => s.type === "faqs").flatMap((s) => s.items);
  const description = page.seo_metadata?.meta_description || "";

  return (
    <>
      <JsonLd
        data={graph(
          webPageSchema(seo, `/${page.slug}`, { title: page.title, description }),
          breadcrumbSchema(seo, [{ name: page.title, path: `/${page.slug}` }]),
          faqSchema(faqs)
        )}
      />
      <PayloadLivePreview cmsOrigin={getPayloadUrl()} isDraft={isPreview} />
      <div className="bg-bg text-fg">
        {/* Every page needs exactly one <h1>; the hero block provides it when present. */}
        {!sections.some((s) => s.type === "hero") && <h1 className="sr-only">{page.title}</h1>}
        <DynamicBlockRenderer sections={sections} />
      </div>
    </>
  );
}
