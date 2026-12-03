/**
 * Maps the live WordPress ACF response for Contact Us (`wp/v2/pages?slug=contact-us`)
 * into the `sections` shape the ported block components render. The contact
 * cards map straight onto the existing `blocks.links` component (its fields
 * already match `icon`/`title`/`text`/`href`/`cta` one-for-one). The
 * enquiry/contact-details/map panel is its own `blocks.wp-enquiry` component
 * because the original `blocks.enquiry-form` reads address/phone from the
 * site-wide settings, not from a page's own API data – the brief asks the
 * contact page's address, phone and form copy to come from this response.
 */
import { richTextFromPlain, isEnabled } from './wp'
import type { Any } from './content'
import type { WpContactAcf } from '@/types/wp'

const img = (file: string, alt = '') => ({ url: `/images/${file}`, alternativeText: alt })
const imageOr = (apiUrl: string, file: string, alt = '') => (apiUrl ? { url: apiUrl, alternativeText: alt } : img(file, alt))

export function mapContactSections(acf: WpContactAcf): Any[] {
  const sections: Any[] = []

  /* ---------------- Page header ---------------- */
  if (isEnabled(acf.hero)) {
    const h = acf.hero
    sections.push({
      __component: 'blocks.page-header',
      title: h.heading,
      subtitle: h.description,
      image: imageOr(h.background_image, 'work.jpg'),
      showBreadcrumb: h.show_breadcrumb !== false,
      facts: Object.values(h.facts ?? {})
        .filter(isEnabled)
        .map((f) => ({ label: f.title, value: f.description })),
    })
  }

  /* ---------------- Contact cards ---------------- */
  if (isEnabled(acf.contact_cards)) {
    sections.push({
      __component: 'blocks.links',
      items: Object.values(acf.contact_cards.cards ?? {})
        .filter(isEnabled)
        .map((c) => ({ icon: c.icon, title: c.title, text: c.description, href: c.button_url, cta: c.button_text })),
      settings: {},
    })
  }

  /* ---------------- Enquiry form + contact details + map ---------------- */
  if (isEnabled(acf.contact_form_map)) {
    const cfm = acf.contact_form_map
    const info = cfm.contact_info
    const addressLines = [info.company_name, info.address_line_1, info.city_region_postcode, info.country].filter(Boolean)
    const mapQuery = addressLines.join(', ')
    sections.push({
      __component: 'blocks.wp-enquiry',
      tag: info.eyebrow,
      heading: info.heading,
      body: richTextFromPlain(info.description),
      phoneLabel: info.phone_label,
      phone: info.phone,
      phoneUrl: info.phone_url,
      addressLabel: info.address_label,
      addressLines,
      showMap: isEnabled(cfm.map),
      mapEmbedUrl: cfm.map?.embed_url || (mapQuery ? `https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&output=embed` : ''),
      form: isEnabled(cfm.form)
        ? {
            fields: cfm.form.fields,
            submitLabel: cfm.form.submit_text,
            sendingLabel: cfm.form.submitting_text,
            successMessage: cfm.form.success_message,
            errorMessage: cfm.form.error_message,
          }
        : null,
      settings: { background: 'default', spacing: 'default', anchor: 'enquiry', hidden: false, textColor: 'dark' },
    })
  }

  return sections
}
