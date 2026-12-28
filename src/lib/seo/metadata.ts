import type { Metadata } from "next";
import { getContent } from "@/lib/cms/content/store";
import type { SeoContent } from "@/lib/cms/content/defaults/site";
import { getRoute, normalizePath, requireRoute } from "@/content/routes";

export interface PageSeo {
  title: string;
  description: string;
  /** Added to every CMS page's seo block by the content registry. */
  image?: string;
  noIndex?: boolean;
}

interface PageMetadataOptions {
  type?: "website" | "article";
  image?: string;
  publishedTime?: string;
  modifiedTime?: string;
  noIndex?: boolean;
  /** Use the title exactly as written (registry titles already include the brand where it fits). */
  exactTitle?: boolean;
}

export function siteUrl(seo: Pick<SeoContent, "siteUrl">): string {
  return seo.siteUrl.replace(/\/+$/, "") || "https://www.dodail.com";
}

/** Absolute URL for a site path, with the trailing slash the site uses (`trailingSlash: true`). */
export function absoluteUrl(seo: Pick<SeoContent, "siteUrl">, path: string): string {
  if (path.startsWith("http")) return path;
  return `${siteUrl(seo)}${normalizePath(path.startsWith("/") ? path : `/${path}`)}`;
}

/** Trim a string at a word boundary so it never exceeds maxLen. */
function trimWords(text: string, maxLen: number): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  const slice = clean.slice(0, maxLen).replace(/[\s,;:–—-]+$/, "");
  const lastSpace = slice.lastIndexOf(" ");
  return (lastSpace > Math.floor(maxLen * 0.55) ? slice.slice(0, lastSpace) : slice).replace(/[\s,;:–—-]+$/, "");
}

/** Brand suffix is added only when the CMS title doesn't already name the brand, always capped at 60 chars for Google SERPs. */
export function fullTitle(title: string, seo: Pick<SeoContent, "titleSuffix">): string {
  const brand = seo.titleSuffix.trim();
  const clean = title.replace(/\s+/g, " ").trim();
  if (!brand) return trimWords(clean, 60);
  const firstWord = brand.split(/\s+/)[0].toLowerCase();
  const candidate = clean.toLowerCase().includes(firstWord) ? clean : `${clean} | ${brand}`;
  if (candidate.length <= 60) return candidate;
  const withoutBrand = clean.replace(/\s*[|–—-]\s*dodail(?:\s+solutions)?$/i, "").trim();
  const suffix = ` | ${brand.split(/\s+/)[0]}`;
  return `${trimWords(withoutBrand, 60 - suffix.length)}${suffix}`;
}

/** Normalize meta descriptions into Google's 140–155 character snippet sweet spot. */
export function normalizeDescription(raw: string): string {
  const clean = raw.replace(/\s+/g, " ").trim();
  if (!clean) return clean;
  if (clean.length >= 140 && clean.length <= 155) return clean;
  if (clean.length > 155) {
    const trimmed = trimWords(clean, 154).replace(/[.!?]+$/, "");
    return `${trimmed}.`;
  }
  const base = clean.endsWith(".") ? clean : `${clean}.`;
  const additions = [
    " Practical guide by Dodail Solutions, Hyderabad.",
    " Built for high-growth teams by Dodail Solutions, Hyderabad.",
    " Actionable engineering and growth insights from Dodail Solutions in Hyderabad.",
  ];
  for (const add of additions) {
    const merged = `${base}${add}`;
    if (merged.length >= 140 && merged.length <= 155) return merged;
    if (merged.length > 155) {
      const trimmed = trimWords(merged, 154).replace(/[.!?]+$/, "");
      return `${trimmed}.`;
    }
  }
  return trimWords(`${base} Practical engineering, SEO and AI growth insights from Dodail Solutions, Hyderabad.`, 154) + ".";
}

/**
 * Complete per-page metadata: absolute title, description, canonical URL and
 * page-specific Open Graph / Twitter cards (so shared links never show the homepage card).
 */
export async function pageMetadata(path: string, page: PageSeo, options: PageMetadataOptions = {}): Promise<Metadata> {
  const seo = await getContent("site/seo");
  // Registry titles are written to fit 60 characters with the brand where it fits; never add a suffix to them.
  const exact = options.exactTitle || (page.title && getRoute(path)?.title === page.title);
  const title = exact && page.title && page.title.length <= 60 ? page.title : fullTitle(page.title || seo.defaultTitle, seo);
  const description = normalizeDescription(page.description || seo.description);
  const url = absoluteUrl(seo, path);
  const image = options.image || page.image || seo.shareImage;
  const images = image ? [{ url: absoluteUrl(seo, image), width: 1200, height: 630, alt: title }] : undefined;

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: {
      type: options.type ?? "website",
      url,
      title,
      description,
      siteName: seo.siteName,
      locale: seo.locale,
      ...(images && { images }),
      ...(options.publishedTime && { publishedTime: options.publishedTime }),
      ...(options.modifiedTime && { modifiedTime: options.modifiedTime }),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(images && { images: images.map((i) => i.url) }),
    },
    ...((options.noIndex || page.noIndex) && { robots: { index: false, follow: true } }),
  };
}

/** Metadata for a page in the route registry (src/content/routes): title, description, canonical, OG. */
export function routeMetadata(path: string, options: Omit<PageMetadataOptions, "exactTitle"> = {}): Promise<Metadata> {
  const route = requireRoute(path);
  return pageMetadata(route.path, { title: route.title, description: route.description }, { ...options, exactTitle: true });
}
