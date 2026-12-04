/**
 * Types for the WordPress REST API responses this site consumes:
 * GET {WP_API_BASE_URL}/pages?slug=homepage|about-us|contact-us
 * (wp/v2/pages with the ACF plugin's fields embedded under `acf`).
 *
 * These mirror the exact shape of the three sample responses supplied for
 * the Home, About Us and Contact Us pages. Every field the site renders is
 * typed as optional/nullable where the API can plausibly omit or empty it,
 * since ACF repeats an empty string (never `null`) for an unset image or
 * text field.
 */

export type WpRendered = { rendered: string; protected?: boolean }

export type WpImageField = string // ACF "Image URL" field – "" when unset

/** A generic WordPress `wp/v2/pages` entry carrying ACF fields of type T. */
export interface WpPage<T> {
  id: number
  date: string
  date_gmt: string
  guid: { rendered: string }
  modified: string
  modified_gmt: string
  slug: string
  status: string
  type: string
  link: string
  title: WpRendered
  content: WpRendered
  excerpt: WpRendered
  author: number
  featured_media: number
  parent: number
  menu_order: number
  acf: T
}

/* ------------------------------------------------------------------ */
/* Home ("homepage")                                                   */
/* ------------------------------------------------------------------ */

export interface WpHeroTile {
  enabled: boolean
  title: string
  description: string
  image: WpImageField
  button_text: string
  button_url: string
}

export interface WpHeroBenefit {
  enabled: boolean
  title: string
  icon: string
}

export interface WpHomeHero {
  enabled: boolean
  eyebrow: string
  heading: string
  description: string
  button_text: string
  button_url: string
  secondary_button_text: string
  secondary_button_url: string
  tiles: Record<'tile_1' | 'tile_2' | 'tile_3' | 'tile_4' | 'tile_5', WpHeroTile>
  benefits: Record<'benefit_1' | 'benefit_2' | 'benefit_3' | 'benefit_4', WpHeroBenefit>
}

export interface WpIntroduction {
  enabled: boolean
  heading: string
}

export interface WpSolutionCard {
  enabled: boolean
  title: string
  description: string
  image: WpImageField
  button_text: string
  button_url: string
  background_color: string
}

export interface WpProtectionSolutions {
  enabled: boolean
  eyebrow: string
  heading: string
  cards: Record<'card_1' | 'card_2' | 'card_3', WpSolutionCard>
}

export interface WpCbrneItem {
  enabled: boolean
  letter: string
  title: string
  description: string
  image: WpImageField
  button_text: string
  button_url: string
}

export interface WpCbrneAccordion {
  enabled: boolean
  eyebrow: string
  heading: string
  description: string
  items: Record<'item_1' | 'item_2' | 'item_3' | 'item_4' | 'item_5', WpCbrneItem>
}

export interface WpTextMarquee {
  enabled: boolean
  line_one: string
  line_two: string
  duration_seconds: number
}

export interface WpProductCard {
  enabled: boolean
  title: string
  description: string
  image: WpImageField
  button_text: string
  button_url: string
}

export interface WpLatestProducts {
  enabled: boolean
  eyebrow: string
  heading: string
  description: string
  cards: Record<'product_1' | 'product_2' | 'product_3', WpProductCard>
  view_all_text: string
  view_all_url: string
}

export interface WpCtaBanner {
  enabled: boolean
  heading: string
  description: string
  background_image: WpImageField
  button_text: string
  button_url: string
}

export interface WpProcessStep {
  enabled: boolean
  title: string
  description: string
  icon: string
}

export interface WpProcessSteps {
  enabled: boolean
  eyebrow: string
  heading: string
  steps: Record<'step_1' | 'step_2' | 'step_3' | 'step_4', WpProcessStep>
}

export interface WpArticle {
  enabled: boolean
  title: string
  description: string
  image: WpImageField
  button_text: string
  button_url: string
}

export interface WpEvent {
  enabled: boolean
  date: string
  title: string
  description: string
  button_text: string
  button_url: string
}

export interface WpInsightsEvents {
  enabled: boolean
  eyebrow: string
  heading: string
  articles: Record<'article_1' | 'article_2' | 'article_3', WpArticle>
  events_heading: string
  events: Record<'event_1' | 'event_2' | 'event_3', WpEvent>
}

export interface WpFinalCta {
  enabled: boolean
  heading: string
  description: string
  button_text: string
  button_url: string
  secondary_button_text: string
  secondary_button_url: string
  background_image: WpImageField
}

export interface WpHomeAcf {
  hero: WpHomeHero
  introduction: WpIntroduction
  protection_solutions: WpProtectionSolutions
  cbrne_accordion: WpCbrneAccordion
  text_marquee: WpTextMarquee
  latest_products: WpLatestProducts
  cta_banner: WpCtaBanner
  process_steps: WpProcessSteps
  insights_events: WpInsightsEvents
  final_cta: WpFinalCta
}

export type WpHomePage = WpPage<WpHomeAcf>

/* ------------------------------------------------------------------ */
/* About Us ("about-us")                                               */
/* ------------------------------------------------------------------ */

export interface WpAboutFact {
  enabled: boolean
  title: string
  description: string
}

export interface WpAboutHero {
  enabled: boolean
  show_breadcrumb: boolean
  breadcrumb_label: string
  heading: string
  description: string
  background_image: WpImageField
  overlay_opacity: number
  facts: Record<'fact_1' | 'fact_2' | 'fact_3', WpAboutFact>
}

export interface WpAboutFeature {
  enabled: boolean
  title: string
  description: string
  icon: string
}

export interface WpCompanyOverview {
  enabled: boolean
  eyebrow: string
  heading: string
  description: string
  features: Record<'feature_1' | 'feature_2' | 'feature_3' | 'feature_4', WpAboutFeature>
}

export interface WpImageTextSection {
  enabled: boolean
  heading: string
  description: string
  image: WpImageField
  badge: string
  image_position: 'left' | 'right'
}

export interface WpPartnerLogo {
  enabled: boolean
  title: string
  image: WpImageField
  website_url: string
}

export interface WpPartnerLogos {
  enabled: boolean
  eyebrow: string
  heading: string
  description: string
  logos: Record<string, WpPartnerLogo>
}

export interface WpAboutAcf {
  hero: WpAboutHero
  company_overview: WpCompanyOverview
  did_you_know: WpImageTextSection
  our_history: WpImageTextSection
  our_associations: WpImageTextSection
  partner_logos: WpPartnerLogos
  final_cta: WpFinalCta
}

export type WpAboutPage = WpPage<WpAboutAcf>

/* ------------------------------------------------------------------ */
/* Contact Us ("contact-us")                                           */
/* ------------------------------------------------------------------ */

export interface WpContactHeroFact {
  enabled: boolean
  title: string
  description: string
  link_url: string
}

export interface WpContactHero {
  enabled: boolean
  show_breadcrumb: boolean
  breadcrumb_label: string
  heading: string
  description: string
  background_image: WpImageField
  overlay_opacity: number
  facts: Record<'fact_1' | 'fact_2', WpContactHeroFact>
}

export interface WpContactCard {
  enabled: boolean
  title: string
  description: string
  icon: string
  icon_image: WpImageField
  button_text: string
  button_url: string
}

export interface WpContactCards {
  enabled: boolean
  cards: Record<'card_1' | 'card_2' | 'card_3', WpContactCard>
}

export interface WpContactInfo {
  eyebrow: string
  heading: string
  description: string
  phone_label: string
  phone: string
  phone_url: string
  address_label: string
  company_name: string
  address_line_1: string
  city_region_postcode: string
  country: string
}

export interface WpContactMap {
  enabled: boolean
  button_text: string
  button_url: string
  embed_url: string
}

export interface WpContactFormField {
  label: string
  placeholder: string
  is_required: boolean
}

export interface WpContactForm {
  enabled: boolean
  fields: {
    name: WpContactFormField
    company: WpContactFormField
    email: WpContactFormField
    phone: WpContactFormField
    message: WpContactFormField
  }
  submit_text: string
  submitting_text: string
  success_message: string
  error_message: string
}

export interface WpContactFormMap {
  enabled: boolean
  contact_info: WpContactInfo
  map: WpContactMap
  form: WpContactForm
}

export interface WpContactAcf {
  hero: WpContactHero
  contact_cards: WpContactCards
  contact_form_map: WpContactFormMap
}

export type WpContactPage = WpPage<WpContactAcf>

/* ------------------------------------------------------------------ */
/* Blog index ("blog") – chrome only; actual posts come from the       */
/* standard wp/v2/posts + wp/v2/categories endpoints (see src/lib/blog.ts) */
/* ------------------------------------------------------------------ */

export interface WpBlogHero {
  enabled: boolean
  show_breadcrumb: boolean
  breadcrumb_home_label: string
  breadcrumb_label: string
  heading: string
  description: string
  background_image: WpImageField
  background_color: string
  accent_color: string
  show_grid: boolean
}

export interface WpArticleListing {
  enabled: boolean
  show_filters: boolean
  all_label: string
  categories: string[]
  posts_per_page: number
  show_category: boolean
  show_date: boolean
  show_excerpt: boolean
  show_reading_time: boolean
  read_more_label: string
  enable_pagination: boolean
  empty_message: string
  load_more_label: string
}

export interface WpFeaturedArticle {
  enabled: boolean
  post: string
  badge_label: string
  show_category: boolean
  show_date: boolean
  show_reading_time: boolean
  show_excerpt: boolean
  read_more_label: string
}

export interface WpBlogEvent {
  enabled: boolean
  date_label: string
  title: string
  description: string
  venue: string
  location: string
  start_date: string | null
  end_date: string | null
  url: string
}

export interface WpUpcomingEvents {
  enabled: boolean
  heading: string
  hide_past_events: boolean
  empty_message: string
  events: Record<'event_1' | 'event_2' | 'event_3', WpBlogEvent>
}

export interface WpBlogAcf {
  hero: WpBlogHero
  article_listing: WpArticleListing
  featured_article: WpFeaturedArticle
  upcoming_events: WpUpcomingEvents
  final_cta: WpFinalCta
}

export type WpBlogPage = WpPage<WpBlogAcf>

/* ------------------------------------------------------------------ */
/* Standard wp/v2/posts + wp/v2/categories (actual blog content)       */
/* ------------------------------------------------------------------ */

export interface WpRestPost {
  id: number
  slug: string
  date: string
  title: WpRendered
  excerpt: WpRendered
  content: WpRendered
  categories: number[]
  _embedded?: {
    'wp:featuredmedia'?: { source_url?: string; alt_text?: string }[]
    'wp:term'?: { id: number; slug: string; name: string; taxonomy: string }[][]
    author?: { name?: string }[]
  }
}

export interface WpRestCategory {
  id: number
  slug: string
  name: string
  count: number
}
