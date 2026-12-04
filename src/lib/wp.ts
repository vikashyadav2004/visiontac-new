/**
 * Typed fetcher for the WordPress REST API (wp/v2/pages + ACF).
 * Home, About Us and Contact Us read their content from here – see
 * src/lib/home.ts, src/lib/about.ts and src/lib/contact.ts for the mapping
 * from these raw ACF fields into the props the ported UI blocks expect.
 */
import type { WpAboutPage, WpBlogPage, WpContactPage, WpHomePage } from '@/types/wp'
import type { Lang } from './i18n'

const BASE = (import.meta.env.WP_API_BASE_URL || 'https://myclientwebsite.com/headless/wp-json/wp/v2').replace(/\/+$/, '')

export class WpFetchError extends Error {
  constructor(
    message: string,
    public readonly slug: string,
  ) {
    super(message)
    this.name = 'WpFetchError'
  }
}

/**
 * GET {WP_API_BASE_URL}/pages?slug=...&lang=... – the endpoint always
 * returns an array (0 or 1 items) for a slug lookup, matching the three
 * sample responses this client was built from.
 *
 * `lang` is only ever sent for these locally-authored-in-WordPress pages
 * (Home, About Us, Contact Us, Blog) – see getHomePage/getAboutPage/
 * getContactPage/getBlogPage below. Products and categories (src/lib/
 * products.ts) are intentionally left unfiltered by language, as asked.
 *
 * This assumes the WordPress site runs a multilingual plugin (Polylang or
 * WPML) that understands a `lang` query parameter on wp/v2/pages, which is
 * the standard convention for both. If the live site isn't set up that way
 * yet, this parameter is simply ignored by WordPress and both languages
 * keep showing the same (English) content, exactly as before – nothing
 * breaks either way.
 */
async function fetchPageBySlug<T>(slug: string, lang?: Lang): Promise<T | null> {
  const url = `${BASE}/pages?slug=${encodeURIComponent(slug)}${lang ? `&lang=${lang}` : ''}`
  let res: Response
  try {
    res = await fetch(url, { headers: { Accept: 'application/json' } })
  } catch (e) {
    throw new WpFetchError(`Could not reach the WordPress API at ${url}: ${(e as Error).message}`, slug)
  }
  if (!res.ok) {
    throw new WpFetchError(`WordPress API returned ${res.status} for ${url}`, slug)
  }
  const data = (await res.json()) as T[]
  return Array.isArray(data) && data.length ? data[0] : null
}

/**
 * GET {WP_API_BASE_URL}{path} – a generic JSON fetch used by the product /
 * product_cat wiring (src/lib/products.ts), which needs full collection
 * responses (arrays), not just the single-slug page lookup above.
 */
export async function fetchJSON<T>(path: string): Promise<T> {
  const url = `${BASE}${path}`
  let res: Response
  try {
    res = await fetch(url, { headers: { Accept: 'application/json' } })
  } catch (e) {
    throw new WpFetchError(`Could not reach the WordPress API at ${url}: ${(e as Error).message}`, path)
  }
  if (!res.ok) {
    throw new WpFetchError(`WordPress API returned ${res.status} for ${url}`, path)
  }
  return (await res.json()) as T
}

export const getHomePage = (lang?: Lang) => fetchPageBySlug<WpHomePage>('homepage', lang)
export const getAboutPage = (lang?: Lang) => fetchPageBySlug<WpAboutPage>('about-us', lang)
export const getContactPage = (lang?: Lang) => fetchPageBySlug<WpContactPage>('contact-us', lang)
export const getBlogPage = (lang?: Lang) => fetchPageBySlug<WpBlogPage>('blog', lang)

/** `enabled` is only ever `false` for an explicitly disabled block/slot – treat a missing flag as enabled. */
export const isEnabled = (v: { enabled?: boolean } | undefined | null) => v?.enabled !== false

/**
 * ACF text fields come back as plain text with `\r\n\r\n` paragraph breaks
 * (see company_overview.description, did_you_know.description, …), not as
 * the rich-text node arrays src/data/helpers.ts produces. This turns such a
 * field into the same `{ type: 'paragraph', children: [...] }[]` shape the
 * ported RichText component already knows how to render, so API copy goes
 * through the exact same markup as the local content.
 */
export function richTextFromPlain(text: string | undefined | null): Record<string, unknown>[] {
  if (!text) return []
  return text
    .split(/\r?\n\r?\n/)
    .map((block) => block.replace(/\r?\n/g, ' ').trim())
    .filter(Boolean)
    .map((para) => ({ type: 'paragraph', children: [{ type: 'text', text: para }] }))
}
