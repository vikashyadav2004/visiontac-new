/**
 * Live product catalogue from WordPress's `product_cat` taxonomy and
 * `product` post type (WooCommerce), each carrying its own ACF field group:
 *
 *   GET {WP_API_BASE_URL}/product_cat?per_page=100   (+ ?slug=... for one)
 *   GET {WP_API_BASE_URL}/product?per_page=100       (+ ?slug=... for one)
 *
 * This file maps those two live responses into the exact shape
 * src/lib/content.ts already produces from src/data/catalog.ts (same field
 * names: documentId, slug, name, description, image, heroImage, parent,
 * categories, price, availability, specs, sections, seo, ...), so every
 * page and component that reads products/categories through content.ts
 * (src/pages/[lang]/products/index.astro, products/[...path].astro,
 * product/[slug].astro, CategoryGrid.astro, ShopSidebar.astro, Listing.astro,
 * ProductCard.astro) renders this live data with no changes of their own.
 *
 * No dummy, placeholder or hardcoded product copy is used here: every name,
 * description, spec, feature section, highlight and technology comes from
 * the API response. Images are the sole exception: every ACF image field in
 * the supplied sample responses is empty, so each falls back to an existing
 * file in public/images (the API's own URL is used automatically the
 * moment ACF starts returning one).
 */
import { fetchJSON, richTextFromPlain, isEnabled } from './wp'
import type { Any } from './content'
import type { Lang } from './i18n'
import type {
  WpRestProduct,
  WpRestProductCat,
  WpFeatureSection,
  WpTechnologyItem,
  WpHighlightCard,
  WpProductSpec,
} from '@/types/wp'

/** Strips tags and decodes the handful of entities WP sends (&amp;, &#8217;, ...). */
function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#8217;|&#039;/g, '’')
    .replace(/&#8220;|&#8221;/g, '"')
    .replace(/&#8211;|&#8212;/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
}

const FALLBACK_IMAGES = ['hazmat.jpg', 'cat-chemical.jpg', 'cat-biological.jpg', 'cat-radiation.jpg', 'cat-explosives.jpg', 'cat-ugs.jpg', 'cat-uas.jpg']
const fallbackFor = (id: number) => FALLBACK_IMAGES[id % FALLBACK_IMAGES.length]

const img = (file: string, alt = '') => ({ url: `/images/${file}`, alternativeText: alt })
/** Falls back to a local asset only when the ACF/media field is empty. */
const imageOr = (apiUrl: string | null | undefined, file: string, alt = '') => (apiUrl ? { url: apiUrl, alternativeText: alt } : img(file, alt))

/* ---------- Fetching (non-throwing: an unreachable API yields an empty catalogue) ---------- */

async function wpFetch<T>(path: string): Promise<T | null> {
  try {
    return await fetchJSON<T>(path)
  } catch {
    return null
  }
}

let catCache: { at: number; terms: WpRestProductCat[] } | null = null
let productCache: { at: number; items: WpRestProduct[] } | null = null
const TTL = 60_000

async function fetchCategoryTerms(): Promise<WpRestProductCat[]> {
  if (catCache && Date.now() - catCache.at < TTL) return catCache.terms
  const terms = (await wpFetch<WpRestProductCat[]>('/product_cat?per_page=100&hide_empty=false&_fields=id,count,description,link,name,slug,taxonomy,parent,menu_order,acf')) ?? []
  catCache = { at: Date.now(), terms }
  return terms
}

async function fetchProductList(): Promise<WpRestProduct[]> {
  if (productCache && Date.now() - productCache.at < TTL) return productCache.items
  const items = (await wpFetch<WpRestProduct[]>('/product?per_page=100&_embed=wp:featuredmedia')) ?? []
  productCache = { at: Date.now(), items }
  return items
}

/* ---------- Categories (product_cat) ---------- */

function toCategory(term: WpRestProductCat, idToSlug: Map<number, string>): Any {
  const acf = term.acf ?? {}
  const hero = acf.hero ?? {}
  const card = acf.category_card ?? {}
  const name = stripHtml(term.name)
  const description = (term.description || hero.description || '').trim()
  const cardImg = card.image || hero.background_image || null
  const heroImg = hero.background_image || card.image || null
  const parentSlug = term.parent ? idToSlug.get(term.parent) : undefined
  return {
    documentId: term.slug,
    slug: term.slug,
    name,
    description,
    image: imageOr(cardImg, fallbackFor(term.id), name),
    heroImage: imageOr(heroImg, fallbackFor(term.id), name),
    parent: parentSlug ? { documentId: parentSlug } : null,
    sortOrder: card.display_order ?? term.menu_order ?? term.id,
  }
}

/** All product categories, flattened, in the shape content.ts's getCategories() returns. */
export async function getWpCategories(_lang: Lang): Promise<Any[]> {
  const terms = await fetchCategoryTerms()
  const idToSlug = new Map(terms.map((t) => [t.id, t.slug]))
  return terms.map((t) => toCategory(t, idToSlug)).sort((a, b) => a.sortOrder - b.sortOrder)
}

/* ---------- Products ---------- */

const specs = (o: Any): { label: string; value: string }[] => {
  const out: { label: string; value: string }[] = []
  for (let i = 1; i <= 12; i++) {
    const s: WpProductSpec | undefined = o?.[`specification_${i}`]
    if (s?.label || s?.value) out.push({ label: s!.label ?? '', value: s!.value ?? '' })
  }
  return out
}

/** The image-text alternating sections (product_feature_sections.section_1..3) as `blocks.image-text`. */
function featureSections(group: Any): Any[] {
  if (!isEnabled(group)) return []
  const out: Any[] = []
  for (const key of ['section_1', 'section_2', 'section_3']) {
    const s: WpFeatureSection | undefined = group?.[key]
    if (!s || isEnabled(s) === false) continue
    if (!s.heading && !s.description) continue
    out.push({
      __component: 'blocks.image-text',
      heading: s.heading || '',
      body: richTextFromPlain(s.description),
      image: s.image ? { url: s.image, alternativeText: s.image_alt || '' } : null,
      imagePosition: s.image_position || 'right',
    })
  }
  return out
}

/** product_highlights.card_1..4 as a `blocks.cards` grid (reuses the existing Cards component). */
function highlightsBlock(group: Any): Any | null {
  if (!isEnabled(group)) return null
  const items: Any[] = []
  for (const key of ['card_1', 'card_2', 'card_3', 'card_4']) {
    const c: WpHighlightCard | undefined = group?.[key]
    if (!c || isEnabled(c) === false) continue
    if (!c.title && !c.description) continue
    items.push({ title: c.title || '', text: c.description || '', image: c.icon ? { url: c.icon, alternativeText: c.title || '' } : null })
  }
  if (!items.length) return null
  return { __component: 'blocks.cards', tag: '', heading: group.heading || '', intro: group.description || '', columns: Math.min(items.length, 4), items }
}

/** product_technologies.technology_1..6 as a second `blocks.cards` grid. */
function technologiesBlocks(group: Any): Any[] {
  if (!isEnabled(group)) return []
  const out: Any[] = []
  if (group.heading || group.description) {
    out.push({ __component: 'blocks.rich-text', heading: group.heading || '', body: richTextFromPlain(group.description), settings: { anchor: 'product-downloads' } })
  }
  const items: Any[] = []
  for (const key of ['technology_1', 'technology_2', 'technology_3', 'technology_4', 'technology_5', 'technology_6']) {
    const t: WpTechnologyItem | undefined = group?.[key]
    if (!t || isEnabled(t) === false) continue
    if (!t.title && !t.description) continue
    items.push({ title: t.title || '', text: t.description || '', image: null })
  }
  if (items.length) out.push({ __component: 'blocks.cards', tag: '', heading: '', intro: '', columns: Math.min(items.length, 3), items })
  return out
}

function toProduct(raw: WpRestProduct, idToSlug: Map<number, string>): Any {
  const acf = raw.acf ?? {}
  const hero = acf.product_hero ?? {}
  const overview = acf.product_overview ?? {}
  const intro = acf.product_introduction ?? {}
  const enquiry = acf.product_enquiry ?? {}
  const tech = acf.product_technologies ?? {}
  const name = stripHtml(raw.title?.rendered || '')
  const excerpt = stripHtml(raw.excerpt?.rendered || '')
  const featuredUrl = raw._embedded?.['wp:featuredmedia']?.[0]?.source_url || ''
  const heroImageUrl = hero.hero_image || featuredUrl || ''
  const categories = (raw.product_cat ?? []).map((id) => idToSlug.get(id)).filter(Boolean).map((slug) => ({ documentId: slug, slug }))
  const brochure = tech.datasheet || tech.brochure || tech.manual || null

  const sections: Any[] = [
    ...featureSections(acf.product_feature_sections),
    ...(highlightsBlock(acf.product_highlights) ? [highlightsBlock(acf.product_highlights)] : []),
    ...technologiesBlocks(tech),
  ]

  const facts = [1, 2, 3, 4]
    .map((i) => acf.product_facts?.[`fact_${i}` as 'fact_1'])
    .filter((f) => f && isEnabled(f) !== false && (f.label || f.value))
    .map((f) => ({ label: f!.label || '', value: f!.value || '', url: f!.url || '' }))

  return {
    documentId: raw.slug,
    slug: raw.slug,
    name,
    brand: '',
    sku: '',
    image: imageOr(heroImageUrl, fallbackFor(raw.id), name),
    gallery: heroImageUrl ? [imageOr(heroImageUrl, fallbackFor(raw.id), name)] : [],
    categories,
    price: null,
    salePrice: null,
    showPrice: false,
    availability: 'onRequest',
    canQuote: hero.primary_button ? isEnabled(hero.primary_button) : true,
    canRent: false,
    featured: false,
    showEnquiryForm: isEnabled(enquiry),
    brochure: brochure ? { url: brochure, alternativeText: name } : null,
    related: [],
    sortOrder: raw.id,
    tagline: hero.subtitle || '',
    shortDescription: hero.description || excerpt,
    description: richTextFromPlain(overview.description || intro.description),
    specs: specs(overview),
    sections,
    seo: null,
    facts,
    enquiry: {
      enabled: isEnabled(enquiry),
      eyebrow: enquiry.eyebrow || '',
      heading: (enquiry.heading || '').replace('{product_name}', name),
      description: enquiry.description || '',
      contactInfo: enquiry.contact_info ?? undefined,
      fields: enquiry.form?.fields ?? undefined,
      submitLabel: enquiry.form?.submit_text,
      loadingLabel: enquiry.form?.loading_message,
      successMessage: enquiry.form?.success_message,
      errorMessage: enquiry.form?.error_message,
    },
  }
}

export type ProductListQuery = { category?: string }

export async function getWpProducts(_lang: Lang, opts: ProductListQuery = {}): Promise<Any[]> {
  const [items, terms] = await Promise.all([fetchProductList(), fetchCategoryTerms()])
  const idToSlug = new Map(terms.map((t) => [t.id, t.slug]))
  let list = items.map((p) => toProduct(p, idToSlug))
  if (opts.category) list = list.filter((p) => p.categories.some((c: Any) => c.slug === opts.category))
  return list
}

export async function getWpProduct(slug: string, _lang: Lang): Promise<Any | null> {
  const [single, terms] = await Promise.all([
    wpFetch<WpRestProduct[]>(`/product?slug=${encodeURIComponent(slug)}&_embed=wp:featuredmedia`),
    fetchCategoryTerms(),
  ])
  const raw = single?.[0]
  if (!raw) return null
  const idToSlug = new Map(terms.map((t) => [t.id, t.slug]))
  return toProduct(raw, idToSlug)
}
