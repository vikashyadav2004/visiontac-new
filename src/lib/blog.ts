/**
 * Live blog content from the standard WordPress wp/v2/posts and
 * wp/v2/categories endpoints.
 *
 * The "blog" page's ACF (see getBlogPage in src/lib/wp.ts and WpBlogAcf in
 * src/types/wp.ts) only configures the index page's chrome: hero copy,
 * filter/empty/read-more labels, the featured-article slot and the
 * upcoming-events list. Its article_listing.categories is an empty array
 * and featured_article.post is blank in the supplied sample, which means
 * the actual posts live on WordPress's own post type, not inside that ACF
 * group. No custom post schema was supplied, so this reads the standard,
 * documented wp/v2/posts shape (with _embed for featured image, author and
 * category terms) rather than inventing one.
 */
import type { WpRestCategory, WpRestPost } from '@/types/wp'
import { DEFAULT_LOCALE, type Lang } from './i18n'

const BASE = (import.meta.env.WP_API_BASE_URL || 'https://myclientwebsite.com/headless/wp-json/wp/v2').replace(/\/+$/, '')

async function wpFetch<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${BASE}${path}`, { headers: { Accept: 'application/json' } })
    if (!res.ok) return null
    return (await res.json()) as T
  } catch {
    return null
  }
}

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#8217;|&#039;/g, '’')
    .replace(/&#8220;|&#8221;/g, '"')
    .replace(/\s+/g, ' ')
    .trim()
}

export type MappedPost = {
  slug: string
  date: string
  title: string
  excerpt: string
  contentHtml: string
  image: { url: string; alternativeText: string }
  category: string
  categoryLabel: string
  author: string
  readMinutes: number
}

// Cached per language: the blog's post categories can themselves be
// translated (Polylang/WPML give each language its own category terms).
const categoriesCache = new Map<Lang, WpRestCategory[]>()

export async function getWpCategories(lang: Lang = DEFAULT_LOCALE): Promise<WpRestCategory[]> {
  const cached = categoriesCache.get(lang)
  if (cached) return cached
  const categories = (await wpFetch<WpRestCategory[]>(`/categories?per_page=100&hide_empty=true&lang=${lang}`)) ?? []
  categoriesCache.set(lang, categories)
  return categories
}

function mapPost(raw: WpRestPost, categories: WpRestCategory[]): MappedPost {
  const terms = raw._embedded?.['wp:term']?.flat().filter((t) => t.taxonomy === 'category') ?? []
  const cat = terms[0] ?? categories.find((c) => raw.categories?.includes(c.id))
  const media = raw._embedded?.['wp:featuredmedia']?.[0]
  const words = stripHtml(raw.content?.rendered || '').split(/\s+/).filter(Boolean).length
  return {
    slug: raw.slug,
    date: raw.date?.slice(0, 10) || '',
    title: stripHtml(raw.title?.rendered || ''),
    excerpt: stripHtml(raw.excerpt?.rendered || ''),
    contentHtml: raw.content?.rendered || '',
    image: { url: media?.source_url || '', alternativeText: media?.alt_text || '' },
    category: cat?.slug || '',
    categoryLabel: cat?.name || '',
    author: raw._embedded?.author?.[0]?.name || '',
    readMinutes: Math.max(1, Math.ceil(words / 200)),
  }
}

export async function getWpPosts(
  opts: { category?: string; perPage?: number; excludeSlug?: string } = {},
  lang: Lang = DEFAULT_LOCALE,
): Promise<MappedPost[]> {
  const categories = await getWpCategories(lang)
  const params = new URLSearchParams({ _embed: '1', per_page: String(opts.perPage ?? 100), lang })
  if (opts.category) {
    const cat = categories.find((c) => c.slug === opts.category)
    if (!cat) return []
    params.set('categories', String(cat.id))
  }
  const rows = (await wpFetch<WpRestPost[]>(`/posts?${params.toString()}`)) ?? []
  let posts = rows.map((r) => mapPost(r, categories))
  if (opts.excludeSlug) posts = posts.filter((p) => p.slug !== opts.excludeSlug)
  return posts
}

export async function getWpPost(slug: string, lang: Lang = DEFAULT_LOCALE): Promise<MappedPost | null> {
  const categories = await getWpCategories(lang)
  const rows = await wpFetch<WpRestPost[]>(`/posts?slug=${encodeURIComponent(slug)}&_embed=1&lang=${lang}`)
  const raw = rows?.[0]
  return raw ? mapPost(raw, categories) : null
}

export const allWpCategorySlugs = async (lang: Lang = DEFAULT_LOCALE) => (await getWpCategories(lang)).map((c) => c.slug)
