/**
 * Blog posts (English + French). Newest first is worked out from `date`.
 * Add a post: copy one object, give it a new `slug`, a date (YYYY-MM-DD),
 * an image from public/images and the text in both languages.
 * The body uses the helpers from ./helpers: p(), h(), ul(), quote(), a(), t().
 */
import { a, h, img, p, quote, t, ul } from './helpers'

export const postCategories = {
  guides: { en: 'Guides', fr: 'Guides' },
  events: { en: 'Events', fr: 'Événements' },
  industry: { en: 'Industry', fr: 'Industrie' },
} as const

export type PostCategory = keyof typeof postCategories

export const posts = [
  {
    slug: 'lithium-ion-battery-fires',
    date: '2026-09-18',
    category: 'guides' as PostCategory,
    image: img('news-lithium.jpg', 'Lithium-ion battery fire'),
    author: 'Visiontec Systems',
    en: {
      title: 'How to detect the hidden danger of lithium-ion battery fires',
      excerpt: 'Lithium-ion battery fires are a growing public safety concern. Here is what responders should know about the gases they release.',
      body: [
        p('Lithium-ion batteries power everything from phones and e-bikes to grid-scale storage. When one fails, the fire is only part of the danger: the gases released during thermal runaway can be just as harmful to responders and the public.'),
        h(2, 'What happens in thermal runaway'),
        p('When a cell is damaged, overcharged or overheated, it can enter thermal runaway – a self-sustaining reaction that spreads heat from cell to cell. The battery vents a mixture of flammable and toxic gases, often before any flames are visible.'),
        ul(
          t('Flammable gases such as hydrogen and hydrocarbons, which can ignite or build up in enclosed spaces'),
          t('Toxic gases including carbon monoxide and hydrogen fluoride'),
          t('Fine particulates that linger after the fire is out'),
        ),
        h(2, 'Why detection matters'),
        p('Because off-gassing can start before a fire is visible, monitoring the air gives crews an early warning. Continuous multi-gas monitoring helps teams decide when an area is safe to enter, when ventilation is needed and when to keep the public back.'),
        quote('The most dangerous moment is often after the flames are out, when crews relax but the battery keeps venting.'),
        h(2, 'Choosing the right equipment'),
        p(
          t('Look for detectors that cover both flammable and toxic gases, work in the field, and log readings for later review. Multi-sensor platforms such as the '),
          a('/product/sentry', 'Sentry'),
          t(' combine several sensing technologies in one unit, so one deployment covers the full range of hazards.'),
        ),
        p('Our team can help you match detection equipment to your fleet, facilities or storage sites. Contact us to talk through your risks.'),
      ],
    },
    fr: {
      title: 'Comment détecter le danger caché des incendies de batteries lithium-ion',
      excerpt: 'Les incendies de batteries lithium-ion sont une préoccupation croissante pour la sécurité publique. Voici ce que les intervenants doivent savoir sur les gaz libérés.',
      body: [
        p('Les batteries lithium-ion alimentent tout, des téléphones et vélos électriques aux systèmes de stockage d’énergie. Lorsqu’une batterie fait défaut, le feu n’est qu’une partie du danger : les gaz libérés lors de l’emballement thermique peuvent être tout aussi nocifs pour les intervenants et le public.'),
        h(2, 'Qu’est-ce que l’emballement thermique?'),
        p('Lorsqu’une cellule est endommagée, surchargée ou surchauffée, elle peut entrer en emballement thermique – une réaction auto-entretenue qui propage la chaleur d’une cellule à l’autre. La batterie libère un mélange de gaz inflammables et toxiques, souvent avant même l’apparition de flammes.'),
        ul(
          t('Des gaz inflammables comme l’hydrogène et des hydrocarbures, qui peuvent s’enflammer ou s’accumuler dans les espaces clos'),
          t('Des gaz toxiques, dont le monoxyde de carbone et le fluorure d’hydrogène'),
          t('De fines particules qui persistent après l’extinction'),
        ),
        h(2, 'Pourquoi la détection est essentielle'),
        p('Comme le dégazage peut commencer avant que le feu soit visible, la surveillance de l’air donne un avertissement précoce aux équipes. Une surveillance multigaz continue aide à décider quand une zone est sûre, quand ventiler et quand tenir le public à distance.'),
        quote('Le moment le plus dangereux survient souvent après l’extinction des flammes, lorsque les équipes se détendent mais que la batterie continue de dégazer.'),
        h(2, 'Choisir le bon équipement'),
        p(
          t('Privilégiez des détecteurs qui couvrent les gaz inflammables et toxiques, fonctionnent sur le terrain et enregistrent les lectures. Les plateformes multicapteurs comme le '),
          a('/product/sentry', 'Sentry'),
          t(' combinent plusieurs technologies dans un seul appareil, pour couvrir tous les dangers en un seul déploiement.'),
        ),
        p('Notre équipe peut vous aider à choisir l’équipement de détection adapté à votre parc, vos installations ou vos sites d’entreposage. Contactez-nous pour en discuter.'),
      ],
    },
  },
  {
    slug: 'renting-security-equipment-for-events',
    date: '2026-07-30',
    category: 'events' as PostCategory,
    image: img('news-events.jpg', 'Public event screening'),
    author: 'Visiontec Systems',
    en: {
      title: '5 factors to keep in mind when renting security equipment for public events',
      excerpt: 'Set your attendee screening procedure early. Here are five things to plan before you rent.',
      body: [
        p('Renting screening and detection equipment is a cost-effective way to secure a summit, concert or sporting event. Planning early makes the difference between a smooth entry and long queues at the gate.'),
        h(2, '1. Define your screening procedure first'),
        p('Decide what you are screening for and how attendees will move through each checkpoint. The procedure determines the equipment, not the other way round.'),
        h(2, '2. Estimate your peak flow'),
        p('Work out how many people arrive in the busiest hour. Throughput per lane tells you how many walk-through detectors, handheld units and staff you need.'),
        h(2, '3. Plan the space and power'),
        p('Check the footprint of each checkpoint, cable runs, power outlets and shelter from the weather. Outdoor sites often need tents and barriers as part of the rental.'),
        h(2, '4. Train the operators'),
        p('Equipment is only as good as the people using it. Schedule hands-on training before the event and keep a technician available on site.'),
        h(2, '5. Book early'),
        p(
          t('Large events across the country compete for the same equipment. Reserve as soon as your dates are confirmed using our '),
          a('/rental-form', 'rental form'),
          t(', and we will confirm availability and send a quote.'),
        ),
      ],
    },
    fr: {
      title: '5 facteurs à considérer pour louer de l’équipement de sécurité pour un événement public',
      excerpt: 'Établissez tôt votre procédure de contrôle des participants. Voici cinq points à planifier avant de louer.',
      body: [
        p('La location d’équipement de contrôle et de détection est une façon économique de sécuriser un sommet, un concert ou un événement sportif. Une bonne planification fait toute la différence entre une entrée fluide et de longues files d’attente.'),
        h(2, '1. Définissez d’abord votre procédure de contrôle'),
        p('Déterminez ce que vous recherchez et comment les participants passeront chaque point de contrôle. La procédure détermine l’équipement, et non l’inverse.'),
        h(2, '2. Estimez l’affluence maximale'),
        p('Évaluez le nombre de personnes qui arrivent pendant l’heure la plus achalandée. Le débit par voie indique le nombre de portiques, d’appareils portatifs et d’employés nécessaires.'),
        h(2, '3. Prévoyez l’espace et l’alimentation'),
        p('Vérifiez l’empreinte de chaque point de contrôle, le passage des câbles, les prises électriques et la protection contre les intempéries. Les sites extérieurs nécessitent souvent des tentes et des barrières.'),
        h(2, '4. Formez les opérateurs'),
        p('L’équipement ne vaut que par les personnes qui l’utilisent. Prévoyez une formation pratique avant l’événement et un technicien sur place.'),
        h(2, '5. Réservez tôt'),
        p(
          t('Les grands événements se disputent le même équipement. Réservez dès que vos dates sont confirmées à l’aide de notre '),
          a('/rental-form', 'formulaire de location'),
          t('; nous confirmerons la disponibilité et vous enverrons une soumission.'),
        ),
      ],
    },
  },
  {
    slug: 'protecting-naval-vessels-from-cbrn-threats',
    date: '2026-06-12',
    category: 'industry' as PostCategory,
    image: img('news-naval.jpg', 'Naval vessel'),
    author: 'Visiontec Systems',
    en: {
      title: 'Shielding the seas: why we need to protect naval vessels from CBRN threats',
      excerpt: 'Naval platforms are often deployed to dangerous environments. Detection on board buys crews the time to respond.',
      body: [
        p('A ship at sea is a closed community. If a chemical, biological or radiological agent gets on board, there is nowhere to evacuate to – which is why early detection matters even more afloat than ashore.'),
        h(2, 'A unique environment'),
        p('Ventilation systems can spread contaminants quickly through a vessel. Salt air, vibration and confined spaces also put extra demands on detection equipment, which must stay reliable through long deployments.'),
        h(2, 'Layers of protection'),
        ul(
          t('Fixed monitoring on air intakes and in critical compartments'),
          t('Portable detectors for boarding parties and damage-control teams'),
          t('Clear procedures that link an alarm to an immediate crew response'),
        ),
        p(
          t('Fixed-site and vehicle-mounted detectors such as the '),
          a('/product/ap4c-f', 'AP4C-F'),
          t(' and '),
          a('/product/ap4c-v', 'AP4C-V'),
          t(' show how one detection technology can be adapted to different platforms.'),
        ),
        h(2, 'Planning for the whole mission'),
        p('Protection is not only about the detector. Training, maintenance at sea and spare parts all determine whether a system is ready when it is needed. Our team can help you plan a solution that fits your fleet.'),
      ],
    },
    fr: {
      title: 'Protéger les mers : pourquoi protéger les navires contre les menaces CBRN',
      excerpt: 'Les plateformes navales sont souvent déployées dans des environnements dangereux. La détection à bord donne aux équipages le temps de réagir.',
      body: [
        p('Un navire en mer est une communauté fermée. Si un agent chimique, biologique ou radiologique se retrouve à bord, il n’y a nulle part où évacuer – c’est pourquoi la détection précoce est encore plus importante en mer qu’à terre.'),
        h(2, 'Un environnement unique'),
        p('Les systèmes de ventilation peuvent propager rapidement les contaminants dans un navire. L’air salin, les vibrations et les espaces confinés imposent aussi des exigences particulières à l’équipement, qui doit rester fiable pendant de longs déploiements.'),
        h(2, 'Plusieurs niveaux de protection'),
        ul(
          t('Surveillance fixe des prises d’air et des compartiments critiques'),
          t('Détecteurs portatifs pour les équipes d’arraisonnement et de contrôle des avaries'),
          t('Des procédures claires qui relient une alarme à une réaction immédiate de l’équipage'),
        ),
        p(
          t('Les détecteurs fixes et embarqués comme l’'),
          a('/product/ap4c-f', 'AP4C-F'),
          t(' et l’'),
          a('/product/ap4c-v', 'AP4C-V'),
          t(' montrent comment une même technologie peut s’adapter à différentes plateformes.'),
        ),
        h(2, 'Planifier toute la mission'),
        p('La protection ne se limite pas au détecteur. La formation, l’entretien en mer et les pièces de rechange déterminent si un système est prêt au moment voulu. Notre équipe peut vous aider à planifier une solution adaptée à votre flotte.'),
      ],
    },
  },
  {
    slug: 'screening-at-the-g7-summit',
    date: '2026-04-22',
    category: 'events' as PostCategory,
    image: img('about-cansec.jpg', 'Security screening tent'),
    author: 'Visiontec Systems',
    en: {
      title: 'Lessons from the field: security screening at international summits',
      excerpt: 'From the G7 Summit in Charlevoix to CANSEC, here is what we have learned about screening large events.',
      body: [
        p('Visiontec was selected to provide security screening and detection equipment for the international G7 Summit in Charlevoix, Quebec, in June 2018. Our team was on site from May 24 to June 11, providing equipment, installation, training and support.'),
        h(2, 'Start long before the event'),
        p('A summit site is built in weeks. Equipment has to be delivered, installed, tested and handed over to trained operators before the first delegation arrives.'),
        h(2, 'Design for the flow of people'),
        p('At CANSEC, Canada’s largest defence show, we provided the OPENGATE system as the first step in the screening process, helping attendees enter as efficiently and safely as possible.'),
        quote('The best checkpoint is the one visitors barely notice – fast, calm and thorough.'),
        h(2, 'Stay through the last day'),
        p('Being on site for the whole event means problems are solved in minutes, not hours. It also means the equipment is checked and packed properly when the event ends.'),
        p(t('Planning an event? '), a('/rental-form', 'Tell us about it'), t(' and we will help you design the screening.')),
      ],
    },
    fr: {
      title: 'Leçons du terrain : le contrôle de sécurité lors des sommets internationaux',
      excerpt: 'Du Sommet du G7 à Charlevoix au salon CANSEC, voici ce que nous avons appris sur le contrôle des grands événements.',
      body: [
        p('Visiontec a été choisie pour fournir l’équipement de contrôle et de détection du Sommet international du G7 à Charlevoix (Québec), en juin 2018. Notre équipe était sur place du 24 mai au 11 juin pour l’équipement, l’installation, la formation et le soutien.'),
        h(2, 'Commencer bien avant l’événement'),
        p('Un site de sommet se construit en quelques semaines. L’équipement doit être livré, installé, testé et remis à des opérateurs formés avant l’arrivée de la première délégation.'),
        h(2, 'Penser au flux des personnes'),
        p('Au salon CANSEC, le plus grand salon de la défense au Canada, nous avons fourni le système OPENGATE comme première étape du contrôle, afin d’accueillir les participants de façon efficace et sécuritaire.'),
        quote('Le meilleur point de contrôle est celui que les visiteurs remarquent à peine – rapide, calme et rigoureux.'),
        h(2, 'Rester jusqu’au dernier jour'),
        p('Être présents pendant tout l’événement permet de régler les problèmes en quelques minutes. Cela garantit aussi que l’équipement est vérifié et remballé correctement à la fin.'),
        p(t('Vous planifiez un événement? '), a('/rental-form', 'Parlez-nous-en'), t(' et nous vous aiderons à concevoir le contrôle.')),
      ],
    },
  },
]

export type Post = (typeof posts)[number]
