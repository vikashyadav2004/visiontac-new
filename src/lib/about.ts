/**
 * Maps the live WordPress ACF response for About Us (`wp/v2/pages?slug=about-us`)
 * into the `sections` shape the ported block components already render.
 * See src/lib/home.ts for the same approach and its "no dummy data" rule.
 */
import { richTextFromPlain, isEnabled } from './wp'
import type { Any } from './content'
import type { WpAboutAcf } from '@/types/wp'

const img = (file: string, alt = '') => ({ url: `/images/${file}`, alternativeText: alt })
const imageOr = (apiUrl: string, file: string, alt = '') => (apiUrl ? { url: apiUrl, alternativeText: alt } : img(file, alt))
const link = (label: string, href: string) => (label ? { label, href } : null)

/** Best-effort match of a partner's name to one of the existing public/images/partner-*.png files. */
const PARTNER_LOGO: Record<string, string> = {
  'opec cbrne': 'partner-opec.png',
  ceia: 'partner-ceia.png',
  leidos: 'partner-leidos.png',
  morphix: 'partner-morphix.png',
  'od security': 'partner-od-security.png',
  pendar: 'partner-pendar.png',
  proengin: 'partner-proengin.png',
  scantech: 'partner-scantech.png',
  scintrex: 'partner-scentroid.png', // closest existing asset; no partner-scintrex.png shipped
  'rapiscan systems': 'partner-arc-xray.png', // no partner-rapiscan.png shipped; nearest unused logo asset
}
const logoFor = (title: string) => PARTNER_LOGO[title.trim().toLowerCase()] ?? ''

export function mapAboutSections(acf: WpAboutAcf): Any[] {
  const sections: Any[] = []

  /* ---------------- Page header ---------------- */
  if (isEnabled(acf.hero)) {
    const h = acf.hero
    sections.push({
      __component: 'blocks.page-header',
      title: h.heading,
      subtitle: h.description,
      image: imageOr(h.background_image, 'hazmat.jpg'),
      showBreadcrumb: h.show_breadcrumb !== false,
      facts: Object.values(h.facts ?? {})
        .filter(isEnabled)
        .map((f) => ({ label: f.title, value: f.description })),
    })
  }

  /* ---------------- Intro (who we are) ---------------- */
  if (isEnabled(acf.company_overview)) {
    const co = acf.company_overview
    sections.push({
      __component: 'blocks.intro',
      tag: co.eyebrow,
      heading: co.heading,
      body: richTextFromPlain(co.description),
      highlights: Object.values(co.features ?? {})
        .filter(isEnabled)
        .map((f) => ({ icon: f.icon || 'shield', title: f.title, text: f.description })),
      settings: {},
    })
  }

  /* ---------------- Image + text sections ---------------- */
  const imageTextFallback: Record<string, string> = { did_you_know: 'about-cansec.jpg', our_history: 'about-founder.jpg', our_associations: 'about-canada.jpg' }
  for (const key of ['did_you_know', 'our_history', 'our_associations'] as const) {
    const sec = acf[key]
    if (!isEnabled(sec)) continue
    sections.push({
      __component: 'blocks.image-text',
      heading: sec.heading,
      badge: sec.badge,
      body: richTextFromPlain(sec.description),
      image: imageOr(sec.image, imageTextFallback[key]),
      imagePosition: sec.image_position || 'left',
      settings: {},
    })
  }

  /* ---------------- Partner logos ---------------- */
  if (isEnabled(acf.partner_logos)) {
    const pl = acf.partner_logos
    sections.push({
      __component: 'blocks.wp-partners',
      tag: pl.eyebrow,
      heading: pl.heading,
      intro: pl.description,
      partners: Object.values(pl.logos ?? {})
        .filter((l) => isEnabled(l) && l.title)
        .map((l) => ({ name: l.title, logo: l.image ? { url: l.image, alternativeText: l.title } : null, logoFile: logoFor(l.title), url: l.website_url })),
      settings: { background: 'dark', spacing: 'default', anchor: 'partners', hidden: false, textColor: 'light' },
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
