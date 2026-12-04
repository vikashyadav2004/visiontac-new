/**
 * Reads the content in src/data and hands it to the pages in one consistent
 * shape. Pages and components only talk to this file, so the content could
 * later move to a CMS (Strapi, Sanity…) by changing this file alone.
 */
import { partners as rawPartners } from '@/data/catalog'
import { events as rawEvents, global, pages as rawPages } from '@/data/site'
import { postCategories, posts as rawPosts, type PostCategory } from '@/data/posts'
import { design } from '@/data/design'
import { img } from '@/data/helpers'
import { getWpCategories, getWpProduct, getWpProducts } from './products'
import { DEFAULT_LOCALE, LOCALES, type Lang } from './i18n'

/* eslint-disable @typescript-eslint/no-explicit-any */
export type Any = any

/** Image fields are { url, alternativeText }; this returns the URL. */
export const mediaUrl = (m: Any): string => (typeof m === 'string' ? m : (m?.url ?? ''))

/** The value for `lang`, falling back to English when a translation is missing. */
const pick = (byLang: Any, lang: Lang): Any => byLang?.[lang] ?? byLang?.[DEFAULT_LOCALE]

/* ---------- Header & Footer ---------- */
export const getSettings = async (lang: Lang) => {
  const g: Any = { ...global.shared, ...pick(global, lang) }
  return {
    siteTitle: g.siteName as string,
    logo: mediaUrl(g.logo) || '/images/logo.png',
    navItems: (g.navItems ?? []) as Any[],
    navCta: g.navCta ?? null,
    address: (g.address ?? '') as string,
    phone: (g.phone ?? '') as string,
    email: (g.email ?? '') as string,
    linkedin: (g.linkedin ?? '') as string,
    footerColumns: (g.footerColumns ?? []) as Any[],
    copyright: (g.copyright ?? '') as string,
    backToTop: (g.backToTop ?? 'Back to top') as string,
  }
}
export type Settings = Awaited<ReturnType<typeof getSettings>>

/* ---------- Design & Colours ---------- */
export const getDesign = async () => design

/* ---------- Categories (live from WordPress's product_cat taxonomy, see src/lib/products.ts) ---------- */
export const getCategories = async (lang: Lang): Promise<Any[]> => getWpCategories(lang)

/** Categories as a tree (top level, each with .kids). */
export async function getCategoryTree(lang: Lang): Promise<Any[]> {
  const all = await getCategories(lang)
  const byParent = (id: string | null): Any[] =>
    all.filter((c) => (c.parent?.documentId ?? null) === id).map((c) => ({ ...c, kids: byParent(c.documentId) }))
  return byParent(null)
}

/** The chain of categories from the top level down to `cat`. */
export async function categoryChain(lang: Lang, cat: Any): Promise<Any[]> {
  const all = await getCategories(lang)
  const chain: Any[] = []
  let cur = all.find((c) => c.documentId === cat?.documentId)
  while (cur && chain.length < 6) {
    chain.unshift(cur)
    const parentId = cur.parent?.documentId
    cur = parentId ? all.find((c) => c.documentId === parentId) : null
  }
  return chain
}
export const categoryHref = (chain: Any[]) => `/products/${chain.map((c) => c.slug).join('/')}`

/** Number of products in each category, including its sub-categories. */
export async function categoryCounts(lang: Lang): Promise<Record<string, number>> {
  const [all, products] = await Promise.all([getCategories(lang), getWpProducts(lang)])
  const desc = (slug: string): string[] => [slug, ...all.filter((c) => c.parent?.documentId === slug).flatMap((c) => desc(c.slug))]
  const out: Record<string, number> = {}
  for (const c of all) {
    const set = new Set(desc(c.slug))
    out[c.slug] = products.filter((p) => (p.categories ?? []).some((cat: Any) => set.has(cat.slug))).length
  }
  return out
}

/* ---------- Products (live from WordPress's `product` post type, see src/lib/products.ts) ---------- */
export type ProductQuery = {
  category?: string
  featured?: boolean
  page?: number
  pageSize?: number
  sort?: string
  q?: string
  slugs?: string[]
}

export async function getProducts(lang: Lang, opts: ProductQuery = {}): Promise<{ items: Any[]; total: number; pageCount: number }> {
  let list = await getWpProducts(lang, { category: opts.category })
  if (opts.featured) list = list.filter((p) => p.featured)
  if (opts.slugs) list = list.filter((p) => opts.slugs!.includes(p.slug))
  if (opts.q) {
    const q = opts.q.toLowerCase()
    list = list.filter((p) => [p.name, p.shortDescription, p.brand, p.tagline].some((s) => String(s).toLowerCase().includes(q)))
  }
  if (opts.sort === 'name:asc') list = [...list].sort((a, b) => a.name.localeCompare(b.name))
  else if (opts.sort === 'createdAt:desc') list = [...list].sort((a, b) => b.sortOrder - a.sortOrder)
  else list = [...list].sort((a, b) => a.sortOrder - b.sortOrder)

  const pageSize = opts.pageSize ?? 12
  const page = opts.page ?? 1
  return {
    items: list.slice((page - 1) * pageSize, page * pageSize),
    total: list.length,
    pageCount: Math.max(1, Math.ceil(list.length / pageSize)),
  }
}

export async function getProduct(slug: string, lang: Lang) {
  return { data: await getWpProduct(slug, lang) }
}

export const allProductSlugs = async () => (await getWpProducts(DEFAULT_LOCALE)).map((p) => p.slug)

/* ---------- Pages ---------- */
/** Fills in references inside sections (e.g. the hero's featured product slug). */
async function resolveSections(sections: Any[], lang: Lang) {
  const needsProducts = sections.some((b) => (b.__component === 'blocks.hero' && typeof b.featuredProduct === 'string') || (b.__component === 'blocks.products' && Array.isArray(b.selected)))
  const products = needsProducts ? await getWpProducts(lang) : []
  const bySlug = (slug: string) => products.find((p) => p.slug === slug) ?? null
  return sections.map((b) => {
    if (b.__component === 'blocks.hero' && typeof b.featuredProduct === 'string') {
      return { ...b, featuredProduct: bySlug(b.featuredProduct) }
    }
    if (b.__component === 'blocks.products' && Array.isArray(b.selected)) {
      return {
        ...b,
        selected: b.selected
          .map((s: Any) => bySlug(typeof s === 'string' ? s : s.slug))
          .filter(Boolean),
      }
    }
    if (b.__component === 'blocks.products' && typeof b.category === 'string') {
      return { ...b, category: { slug: b.category } }
    }
    return b
  })
}

export async function getPage(slug: string, lang: Lang) {
  const raw = (rawPages as Any)[slug]
  const tr = pick(raw, lang)
  if (!tr) return { data: null }
  return { data: { documentId: slug, slug, title: tr.title, seo: tr.seo ?? null, sections: await resolveSections(tr.sections ?? [], lang) } }
}

export const allPageSlugs = () => Object.keys(rawPages)

/* ---------- Blog ---------- */
const byDate = [...rawPosts].sort((a, b) => b.date.localeCompare(a.date))

function toPost(raw: (typeof rawPosts)[number], lang: Lang) {
  const tr = pick(raw as Any, lang) as Any
  const text: string[] = []
  const walk = (n: Any): void => {
    if (Array.isArray(n)) return n.forEach(walk)
    if (!n) return
    if (typeof n.text === 'string') text.push(n.text)
    walk(n.children)
  }
  walk(tr.body)
  const words = text.join(' ').split(/\s+/).filter(Boolean).length
  return {
    documentId: raw.slug,
    slug: raw.slug,
    date: raw.date,
    category: raw.category,
    categoryLabel: postCategories[raw.category]?.[lang] ?? raw.category,
    image: raw.image,
    author: raw.author,
    title: tr.title as string,
    excerpt: tr.excerpt as string,
    body: tr.body as Any[],
    readMinutes: Math.max(1, Math.ceil(words / 200)),
  }
}
export type BlogPost = ReturnType<typeof toPost>

export async function getPosts(lang: Lang, opts: { category?: string; limit?: number; exclude?: string } = {}) {
  let list = byDate.map((p) => toPost(p, lang))
  if (opts.category) list = list.filter((p) => p.category === opts.category)
  if (opts.exclude) list = list.filter((p) => p.slug !== opts.exclude)
  return opts.limit ? list.slice(0, opts.limit) : list
}

export async function getPost(slug: string, lang: Lang) {
  const raw = rawPosts.find((p) => p.slug === slug)
  return raw ? toPost(raw, lang) : null
}

export const getPostCategories = (lang: Lang) =>
  (Object.keys(postCategories) as PostCategory[])
    .filter((k) => rawPosts.some((p) => p.category === k))
    .map((k) => ({ slug: k, label: postCategories[k][lang] }))

export const allPostSlugs = () => rawPosts.map((p) => p.slug)

/** Kept for the homepage News block: posts as simple cards. */
export async function getArticles(lang: Lang, limit = 3) {
  return (await getPosts(lang, { limit })).map((p) => ({
    title: p.title,
    excerpt: p.excerpt,
    image: p.image,
    href: `/blog/${p.slug}`,
    date: p.date,
    categoryLabel: p.categoryLabel,
  }))
}

/* ---------- Other collections ---------- */
export async function getEvents(lang: Lang) {
  return rawEvents.map((e: Any) => ({ ...pick(e, lang), href: '' }))
}

export async function getPartners() {
  return rawPartners.map(([name, file]) => ({ name, logo: img(file, name), url: '' }))
}

/* ---------- Search ---------- */
export async function searchPages(lang: Lang, q: string) {
  const needle = q.toLowerCase()
  return allPageSlugs()
    .map((slug) => ({ slug, ...(pick((rawPages as Any)[slug], lang) as Any) }))
    .filter((p) => [p.title, p.seo?.metaDescription].some((s) => String(s ?? '').toLowerCase().includes(needle)))
    .map((p) => ({ documentId: p.slug, slug: p.slug, title: p.title, seo: p.seo ?? null }))
}

export async function searchPosts(lang: Lang, q: string) {
  const needle = q.toLowerCase()
  return (await getPosts(lang)).filter((p) => [p.title, p.excerpt].some((s) => s.toLowerCase().includes(needle)))
}

/* ---------- Helpers ---------- */
export function formatPrice(value: unknown, currency: string, lang: Lang) {
  const n = Number(value)
  if (value === null || value === undefined || value === '' || !Number.isFinite(n)) return ''
  return new Intl.NumberFormat(lang === 'fr' ? 'fr-CA' : 'en-CA', { style: 'currency', currency }).format(n)
}

export function formatDate(iso: string, lang: Lang) {
  return new Intl.DateTimeFormat(lang === 'fr' ? 'fr-CA' : 'en-CA', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }).format(
    new Date(`${iso}T00:00:00Z`),
  )
}

export const allLangs = () => [...LOCALES]
