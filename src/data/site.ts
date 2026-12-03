/**
 * Header/footer, events and page content (English + French). Edit the text here.
 *
 * Home, About us and Contact are no longer defined here: those three pages
 * are wired live to the WordPress REST API (see src/lib/home.ts, about.ts,
 * contact.ts and src/pages/[lang]/index.astro, about-us.astro, contact-us.astro).
 * Every other page (rental form, support, and any future CMS page added
 * here) keeps working exactly as before, through src/pages/[lang]/[...slug].astro.
 */

import { link, p, set, t } from './helpers'


/* ------------------------------ Header & Footer ------------------------------ */
/**
 * Menu, contact details and footer. `en` and `fr` are the two languages.
 * A menu item with `showProductCategories: true` gets a dropdown of all product
 * categories; `children` gives it a dropdown of your own links.
 */
const global = {
  shared: {
    siteName: 'Visiontec Systems',
    logo: { url: '/images/logo.png', alternativeText: 'Visiontec Systems' },
    phone: '905-702-8901',
    email: '',
    linkedin: '', // e.g. 'https://www.linkedin.com/company/…'
  },
  en: {
    navItems: [
      { label: 'Products', href: '/products', showProductCategories: true, children: [] },
      { label: 'About us', href: '/about-us', showProductCategories: false, children: [] },
      { label: 'Blog', href: '/blog', showProductCategories: false, children: [] },
      { label: 'Contact', href: '/contact-us', showProductCategories: false, children: [link('Contact us', '/contact-us'), link('Rental form', '/rental-form'), link('Support', '/support')] },
    ],
    navCta: link('Request a quote', '/quote'),
    address: 'Visiontec Systems\n247 Armstrong Avenue, Unit 1\nGeorgetown, ON L7G 4X6\nCanada',
    footerColumns: [
      { heading: 'Products', links: [link('CBRNE detection', '/products/cbrne-detection'), link('Chemical detection', '/products/cbrne-detection/chemical-detection-identification'), link('All products', '/products')] },
      { heading: 'Industries we serve', links: [link('CBRN & HazMat', '/products/cbrne-detection'), link('Infrastructure protection', '/#solutions'), link('Equipment rental', '/rental-form')] },
      { heading: 'Company', links: [link('About us', '/about-us'), link('Blog', '/blog'), link('Support', '/support'), link('Contact', '/contact-us')] },
    ],
    copyright: '© 2026 Visiontec Systems. All rights reserved.',
    backToTop: 'Back to top',
  },
  fr: {
    navItems: [
      { label: 'Produits', href: '/products', showProductCategories: true, children: [] },
      { label: 'À propos', href: '/about-us', showProductCategories: false, children: [] },
      { label: 'Blogue', href: '/blog', showProductCategories: false, children: [] },
      { label: 'Contact', href: '/contact-us', showProductCategories: false, children: [link('Nous joindre', '/contact-us'), link('Formulaire de location', '/rental-form'), link('Soutien', '/support')] },
    ],
    navCta: link('Demander une soumission', '/quote'),
    address: 'Visiontec Systems\n247, avenue Armstrong, unité 1\nGeorgetown (Ontario) L7G 4X6\nCanada',
    footerColumns: [
      { heading: 'Produits', links: [link('Détection CBRNE', '/products/cbrne-detection'), link('Détection chimique', '/products/cbrne-detection/chemical-detection-identification'), link('Tous les produits', '/products')] },
      { heading: 'Secteurs desservis', links: [link('CBRN et matières dangereuses', '/products/cbrne-detection'), link('Protection des infrastructures', '/#solutions'), link('Location d’équipement', '/rental-form')] },
      { heading: 'Entreprise', links: [link('À propos', '/about-us'), link('Blogue', '/blog'), link('Soutien', '/support'), link('Contact', '/contact-us')] },
    ],
    copyright: '© 2026 Visiontec Systems. Tous droits réservés.',
    backToTop: 'Haut de page',
  },
}

/* ------------------------------ Events ------------------------------ */
const events = [
  {
    en: { date: 'May 27 to 28', description: "CANSEC, Canada's leading defence, security and emerging technology event. EY Centre, Ottawa, Ont." },
    fr: { date: '27 et 28 mai', description: 'CANSEC, le principal salon canadien de la défense, de la sécurité et des technologies émergentes. Centre EY, Ottawa (Ontario).' },
  },
  {
    en: { date: 'July 14 to 16, 2026', description: "Maritime and Arctic Security and Safety Conference. St. John's Convention Centre, Newfoundland." },
    fr: { date: '14 au 16 juillet 2026', description: 'Conférence sur la sûreté et la sécurité maritimes et arctiques. Centre des congrès de St. John’s (Terre-Neuve).' },
  },
  {
    en: { date: 'From October 6, 2026', description: 'DEFSEC Atlantic. Halifax Convention Centre, Halifax, Nova Scotia.' },
    fr: { date: 'À partir du 6 octobre 2026', description: 'DEFSEC Atlantic. Centre des congrès d’Halifax (Nouvelle-Écosse).' },
  },
];

/* ------------------------------ Pages ------------------------------ */
/** Each page: (img, ids) => sections, for 'en' and 'fr'. 'pendar-x10' = documentId */
const pages = {
  'rental-form': {
    en: {
      title: 'Rental form',
      sections: [
        { __component: 'blocks.page-header', title: 'Equipment rental', subtitle: 'Screening and detection equipment for summits, venues and temporary events.', image: { url: '/images/screening.jpg', alternativeText: '' }, showBreadcrumb: true, facts: [{ label: 'Includes', value: 'Delivery, set-up and training' }, { label: 'Trusted at', value: 'G7 Summit and CANSEC' }] },
        { __component: 'blocks.enquiry-form', tag: 'Rental request', heading: 'Tell us about your event.', body: [p(t('Share your dates, venue and the equipment you have in mind. We’ll confirm availability and send a rental quote.'))], formType: 'rental', showContactDetails: true, showCompany: true, showPhone: true, showDates: true, submitLabel: 'Send rental request', successMessage: 'Thank you – we’ll confirm availability shortly.', settings: set('enquiry') },
      ],
    },
    fr: {
      title: 'Formulaire de location',
      sections: [
        { __component: 'blocks.page-header', title: 'Location d’équipement', subtitle: 'Équipement de contrôle et de détection pour sommets, salles et événements temporaires.', image: { url: '/images/screening.jpg', alternativeText: '' }, showBreadcrumb: true, facts: [{ label: 'Comprend', value: 'Livraison, installation et formation' }, { label: 'Choisie pour', value: 'Sommet du G7 et CANSEC' }] },
        { __component: 'blocks.enquiry-form', tag: 'Demande de location', heading: 'Parlez-nous de votre événement.', body: [p(t('Indiquez vos dates, le lieu et l’équipement envisagé. Nous confirmerons la disponibilité et vous enverrons une soumission.'))], formType: 'rental', showContactDetails: true, showCompany: true, showPhone: true, showDates: true, submitLabel: 'Envoyer la demande', successMessage: 'Merci – nous confirmerons la disponibilité sous peu.', settings: set('enquiry') },
      ],
    },
  },

  support: {
    en: {
      title: 'Support',
      seo: { metaDescription: 'Service, repair, training and technical support for your Visiontec equipment.' },
      sections: [
        { __component: 'blocks.page-header', title: 'Support', subtitle: 'Service, repair and training for the equipment you rely on – any time.', image: { url: '/images/hazmat.jpg', alternativeText: '' }, showBreadcrumb: true },
        {
          __component: 'blocks.steps',
          tag: 'How we help',
          heading: 'Support that stays after delivery.',
          steps: [
            { title: 'Installation', text: 'Our team sets up your equipment on site and checks it is running optimally.' },
            { title: 'Training', text: 'Hands-on training for operators, from first use to advanced procedures.' },
            { title: 'Maintenance', text: 'Scheduled servicing keeps your system up to date and compliant.' },
            { title: 'Repair', text: 'Fast repair and loaner options so you are never left unprotected.' },
          ],
          settings: set(),
        },
        {
          __component: 'blocks.faq',
          tag: 'FAQ',
          heading: 'Common questions.',
          intro: 'Can’t find your answer? Send us a support request below.',
          items: [
            { question: 'How do I request a repair?', answer: 'Use the form below with your product name and serial number. We will confirm the next steps within one business day.' },
            { question: 'Do you offer training for new operators?', answer: 'Yes. We provide on-site and remote training for every product we supply, including refresher sessions.' },
            { question: 'Can I get a loaner unit during repairs?', answer: 'For many products, yes. Ask about loaner availability when you submit your request.' },
            { question: 'Do you service equipment bought elsewhere?', answer: 'Contact us with the make and model. We support most products from the manufacturers we represent.' },
          ],
          settings: set('faq', 'white'),
        },
        { __component: 'blocks.enquiry-form', tag: 'Support request', heading: 'Tell us what you need.', body: [p(t('Include the product name, serial number and a short description of the issue.'))], formType: 'support', showContactDetails: true, showCompany: true, showPhone: true, showDates: false, submitLabel: 'Send support request', successMessage: 'Thank you – our support team will be in touch shortly.', settings: set('enquiry') },
      ],
    },
    fr: {
      title: 'Soutien',
      seo: { metaDescription: 'Entretien, réparation, formation et soutien technique pour votre équipement Visiontec.' },
      sections: [
        { __component: 'blocks.page-header', title: 'Soutien', subtitle: 'Entretien, réparation et formation pour l’équipement sur lequel vous comptez – en tout temps.', image: { url: '/images/hazmat.jpg', alternativeText: '' }, showBreadcrumb: true },
        {
          __component: 'blocks.steps',
          tag: 'Notre aide',
          heading: 'Un soutien qui se poursuit après la livraison.',
          steps: [
            { title: 'Installation', text: 'Notre équipe installe votre équipement sur place et vérifie son bon fonctionnement.' },
            { title: 'Formation', text: 'Formation pratique des opérateurs, de la première utilisation aux procédures avancées.' },
            { title: 'Entretien', text: 'Un entretien planifié garde votre système à jour et conforme.' },
            { title: 'Réparation', text: 'Réparations rapides et appareils de prêt pour ne jamais rester sans protection.' },
          ],
          settings: set(),
        },
        {
          __component: 'blocks.faq',
          tag: 'FAQ',
          heading: 'Questions fréquentes.',
          intro: 'Vous ne trouvez pas la réponse? Envoyez-nous une demande ci-dessous.',
          items: [
            { question: 'Comment demander une réparation?', answer: 'Utilisez le formulaire ci-dessous en indiquant le produit et le numéro de série. Nous confirmerons les prochaines étapes en un jour ouvrable.' },
            { question: 'Offrez-vous de la formation pour les nouveaux opérateurs?', answer: 'Oui. Nous offrons de la formation sur place et à distance pour chaque produit que nous fournissons, y compris des séances de rappel.' },
            { question: 'Puis-je obtenir un appareil de prêt pendant une réparation?', answer: 'Pour de nombreux produits, oui. Informez-vous de la disponibilité lors de votre demande.' },
            { question: 'Entretenez-vous l’équipement acheté ailleurs?', answer: 'Indiquez-nous la marque et le modèle. Nous soutenons la plupart des produits des fabricants que nous représentons.' },
          ],
          settings: set('faq', 'white'),
        },
        { __component: 'blocks.enquiry-form', tag: 'Demande de soutien', heading: 'Dites-nous ce dont vous avez besoin.', body: [p(t('Indiquez le nom du produit, le numéro de série et une brève description du problème.'))], formType: 'support', showContactDetails: true, showCompany: true, showPhone: true, showDates: false, submitLabel: 'Envoyer la demande', successMessage: 'Merci – notre équipe de soutien vous répondra sous peu.', settings: set('enquiry') },
      ],
    },
  },
};

export { global, events, pages }
