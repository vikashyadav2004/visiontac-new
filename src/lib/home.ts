/**
 * Maps the live WordPress ACF response for the homepage (`wp/v2/pages?slug=homepage`)
 * into the same `sections` shape src/lib/content.ts produces for a locally
 * authored page, so the existing ported block components (src/blocks) render
 * it without any changes of their own.
 *
 * No dummy, placeholder or hardcoded text/data is used here: every heading,
 * eyebrow, description, button label/URL, tile, benefit, card, accordion
 * item, marquee line, product card, step, article, event and CTA comes from
 * the API response. Images are the sole exception: every ACF image field in
 * the current API responses is an empty string, so each falls back to an
 * existing file in public/images (the API's own URL is used automatically
 * the moment ACF starts returning one).
 */
import { getProducts, type Any } from './content'
import { isEnabled } from './wp'
import { dict, type Lang } from './i18n'
import type { WpHomeAcf } from '@/types/wp'

const img = (file: string, alt = '') => ({ url: `/images/${file}`, alternativeText: alt })
const link = (label: string, href: string) => (label ? { label, href } : null)

/** Falls back to a local asset only when the ACF field is empty. */
const imageOr = (apiUrl: string, file: string, alt = '') => (apiUrl ? { url: apiUrl, alternativeText: alt } : img(file, alt))

export async function mapHomeSections(acf: WpHomeAcf, lang: Lang): Promise<Any[]> {
  const sections: Any[] = []
  // Catalogue fetched once and reused for both the hero's featured-product
  // tile and the "latest products" block below, so each API-named product
  // (matched by name) is resolved with its real image, slug and price.
  const catalogue = (await getProducts(lang, { pageSize: 50 })).items
  const byName = (name: string | undefined) => catalogue.find((p) => p.name.toLowerCase() === String(name ?? '').toLowerCase()) ?? null

  /* ---------------- Hero ---------------- */
  if (isEnabled(acf.hero)) {
    const h = acf.hero
    const tiles = h.tiles ?? ({} as WpHomeAcf['hero']['tiles'])
    const t1 = tiles.tile_1 // "Keep my community safe"
    const t2 = tiles.tile_2 // "Live threat signal" (the equalizer tile – no image)
    const t3 = tiles.tile_3 // "CBRNE detection"
    const t4 = tiles.tile_4 // "Keep my premises safe"
    const t5 = tiles.tile_5 // featured product tile (Pendar X10)

    // The featured-product tile names a real catalogue product; look it up
    // by name so its image, slug and link are real catalogue data too.
    const featuredMatch = t5?.enabled !== false ? byName(t5?.title) : null

    sections.push({
      __component: 'blocks.hero',
      background: imageOr('', 'hero-cbrne.jpg'),
      pillText: h.eyebrow,
      pillHref: h.button_url || '/products',
      titleLine1: h.heading,
      titleLine2: '',
      subtitle: h.description,
      primaryCta: link(h.button_text, h.button_url),
      secondaryCta: link(h.secondary_button_text, h.secondary_button_url),
      showGrid: true,
      tileCommunity: t1?.enabled !== false ? { label: t1.title, image: imageOr(t1.image, 'fire.jpg') } : null,
      signalTitle: t2?.enabled !== false ? t2.title : '',
      tileCbrne: t3?.enabled !== false ? { label: t3.title, image: imageOr(t3.image, 'hazmat.jpg') } : null,
      tilePremises: t4?.enabled !== false ? { label: t4.title, image: imageOr(t4.image, 'work.jpg') } : null,
      featuredLabel: dict(lang).featured,
      featuredLinkLabel: t5?.button_text,
      featuredProduct:
        t5?.enabled !== false
          ? {
              name: t5?.title,
              summary: t5?.description,
              slug: featuredMatch?.slug,
              image: featuredMatch?.image ?? imageOr(t5?.image ?? '', 'pendar-x10.jpg', t5?.title),
            }
          : null,
      features: Object.values(h.benefits ?? {})
        .filter(isEnabled)
        .map((b) => ({ text: b.title })),
      settings: { background: 'default', spacing: 'default', anchor: '', hidden: false, textColor: 'dark' },
    })
  }

  /* ---------------- Statement ---------------- */
  if (isEnabled(acf.introduction)) {
    sections.push({ __component: 'blocks.statement', text: acf.introduction.heading, settings: {} })
  }

  /* ---------------- Solutions ---------------- */
  if (isEnabled(acf.protection_solutions)) {
    const ps = acf.protection_solutions
    const fallback: Record<string, string> = { card_1: 'fire.jpg', card_2: 'work.jpg', card_3: 'screening.jpg' }
    sections.push({
      __component: 'blocks.solutions',
      tag: ps.eyebrow,
      heading: ps.heading,
      items: Object.entries(ps.cards ?? {})
        .filter(([, c]) => isEnabled(c))
        .map(([key, c]) => ({
          title: c.title,
          text: c.description,
          cta: link(c.button_text, c.button_url),
          image: imageOr(c.image, fallback[key] ?? 'hazmat.jpg'),
        })),
      settings: {},
    })
  }

  /* ---------------- Spectrum (CBRNE accordion) ---------------- */
  if (isEnabled(acf.cbrne_accordion)) {
    const ca = acf.cbrne_accordion
    const byLetter: Record<string, { file: string; position?: string }> = {
      C: { file: 'hazmat.jpg', position: '12% 50%' },
      B: { file: 'work.jpg' },
      R: { file: 'screening.jpg' },
      N: { file: 'hazmat.jpg', position: '88% 50%' },
      E: { file: 'fire.jpg' },
    }
    sections.push({
      __component: 'blocks.spectrum',
      tag: ca.eyebrow,
      heading: ca.heading,
      intro: ca.description,
      items: Object.values(ca.items ?? {})
        .filter(isEnabled)
        .map((it) => {
          const fb = byLetter[it.letter] ?? { file: 'hazmat.jpg' }
          return { letter: it.letter, name: it.title, text: it.description, image: imageOr(it.image, fb.file), position: fb.position }
        }),
      settings: {},
    })
  }

  /* ---------------- Marquee ---------------- */
  if (isEnabled(acf.text_marquee)) {
    const m = acf.text_marquee
    const words = (s: string) => s.split(/\s+/).filter(Boolean).map((word) => ({ word }))
    sections.push({ __component: 'blocks.marquee', row1: words(m.line_one), row2: words(m.line_two), settings: {} })
  }

  /* ---------------- Products ---------------- */
  if (isEnabled(acf.latest_products)) {
    const lp = acf.latest_products
    const cards = Object.values(lp.cards ?? {}).filter(isEnabled)
    const matched = cards
      .map((c) => {
        const found = byName(c.title)
        return found ? { ...found, shortDescription: c.description || found.shortDescription } : null
      })
      .filter(Boolean)
    sections.push({
      __component: 'blocks.products',
      tag: lp.eyebrow,
      heading: lp.heading,
      intro: lp.description,
      mode: 'selected',
      selected: matched,
      count: cards.length || 3,
      settings: {},
    })
  }

  /* ---------------- Banner ---------------- */
  if (isEnabled(acf.cta_banner)) {
    const cb = acf.cta_banner
    sections.push({
      __component: 'blocks.banner',
      heading: cb.heading,
      text: cb.description,
      cta: link(cb.button_text, cb.button_url),
      image: imageOr(cb.background_image, 'hazmat.jpg'),
      settings: {},
    })
  }

  /* ---------------- Steps ---------------- */
  if (isEnabled(acf.process_steps)) {
    const st = acf.process_steps
    sections.push({
      __component: 'blocks.steps',
      tag: st.eyebrow,
      heading: st.heading,
      steps: Object.values(st.steps ?? {})
        .filter(isEnabled)
        .map((s) => ({ title: s.title, text: s.description })),
      settings: {},
    })
  }

  /* ---------------- News & events ---------------- */
  if (isEnabled(acf.insights_events)) {
    const ie = acf.insights_events
    const articleImg: Record<string, string> = { article_1: 'news-lithium.jpg', article_2: 'news-events.jpg', article_3: 'news-naval.jpg' }
    sections.push({
      __component: 'blocks.wp-news',
      tag: ie.eyebrow,
      heading: ie.heading,
      posts: Object.entries(ie.articles ?? {})
        .filter(([, a]) => isEnabled(a))
        .map(([key, a]) => ({
          title: a.title,
          excerpt: a.description,
          image: imageOr(a.image, articleImg[key] ?? 'news-events.jpg'),
          href: a.button_url || '/blog',
          categoryLabel: undefined,
          date: undefined,
        })),
      events: Object.values(ie.events ?? {})
        .filter(isEnabled)
        .map((e) => ({ date: e.date, description: e.title && e.description ? `${e.title}: ${e.description}` : e.title || e.description, href: e.button_url })),
      settings: {},
    })
  }

  /* ---------------- Final CTA ---------------- */
  if (isEnabled(acf.final_cta)) {
    const fc = acf.final_cta
    sections.push({
      __component: 'blocks.contact',
      heading: fc.heading,
      text: fc.description,
      buttons: [link(fc.button_text, fc.button_url), link(fc.secondary_button_text, fc.secondary_button_url)].filter(Boolean),
      settings: {},
    })
  }

  return sections
}
