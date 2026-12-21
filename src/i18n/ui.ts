/**
 * Every string on the page, in both languages.
 *
 * The French is written, not converted. Sales copy translated literally reads
 * as translated, which for an engineer selling judgement is the wrong first
 * impression, so a few lines say the same thing differently rather than the
 * same thing word for word. French spacing rules are respected: a narrow
 * no-break space (U+202F) before ? ! ; and a no-break space before :, so a
 * question mark can never be orphaned onto the next line.
 *
 * `en` is the shape of record, and `checks/i18n.test.mjs` asserts that every
 * other locale carries exactly the same keys — missing ones and extra ones both
 * fail. Run it with `npm test`.
 *
 * This used to say `fr: typeof en` guaranteed that at compile time. It did not
 * and could not: `en` is `as const`, so `typeof en` is a tree of string
 * *literal* types that every French string violates — 56 errors — and no
 * typechecker ran. Do not restore that annotation; the check is the guarantee.
 */

export const languages = {
  en: { label: 'English', short: 'EN', htmlLang: 'en' },
  fr: { label: 'Français', short: 'FR', htmlLang: 'fr' },
} as const;

export type Lang = keyof typeof languages;
export const defaultLang: Lang = 'en';

const en = {
  meta: {
    title: 'Hamza Kamkoum — Software engineer',
    description:
      'Hamza Kamkoum is a software engineer. I design the interface, build it with its backend, then deploy it and keep it secure: React, Spring Boot, FastAPI, Kubernetes, Terraform, AWS and Google Cloud.',
  },

  nav: {
    sections: 'Sections',
    backToTop: 'back to top',
    language: 'Language',
    footer: 'Footer',
    emailUs: 'Email me',
    items: [
      { href: '#build', label: 'What I do' },
      { href: '#projects', label: 'Projects' },
      { href: '#work', label: 'Experience' },
      { href: '#contact', label: 'Contact' },
    ],
  },

  hero: {
    label: 'Introduction',
    /* One sentence, cut in three around the two small pictures set inside it:
       his face after the first part, a screen after the second, and icons for
       code, cloud and security at the end. Read aloud, it is one sentence. */
    title: ['I’m', 'Hamza, and I build software from the first screen', 'to production'],
    cta: 'Get in touch',
    scroll: 'Scroll to see my work',
    stackLabel: 'Technologies I work with',
    imageAlt:
      'A still dark sea at night, ringed by concentric ripples around a glowing pool of blue light, with a pale horizon beyond.',
  },

  art: {
    devices: 'A desktop screen and a phone drawn in outline, sharing one interface',
  },

  about: {
    heading: 'About me',
    portraitAlt: 'Hamza Kamkoum, drawn as a 3D portrait',
    lead: 'I’m Hamza Kamkoum, a software engineer who builds products end to end, from the first screen to production.',
    body: 'I work with product teams to turn business problems into secure, reliable software, and I add AI where it brings clear value.',
    facts: [
      { label: 'Degree', value: 'Computer engineering, TEK-UP' },
      { label: 'Certifications', value: '6 exams: Kubernetes, AWS, Terraform, Linux' },
      { label: 'Based in', value: 'Tunisia' },
    ],
    action: 'See my projects',
  },

  build: {
    heading: 'What I do',
    intro:
      'Design, implement, deploy and secure. Take one part, or the whole path from architecture to production.',
    services: {
      engineering: {
        name: 'Design and implementation',
        body: 'Interfaces designed with care and built in Next.js and React, on backend services and APIs with Spring Boot, FastAPI and Node.js.',
      },
      ai: {
        name: 'System architecture',
        body: 'Services, queues and data stores drawn and argued before any code. Microservice and event-driven patterns where they pay for themselves.',
      },
      cloud: {
        name: 'Deployment and cloud',
        body: 'Kubernetes, Terraform and Docker on AWS and Google Cloud. Pipelines on GitHub Actions, GitLab CI and Cloud Build, so any environment rebuilds from the repository.',
      },
      security: {
        name: 'Security',
        body: 'Authentication and authorisation done properly, secrets in a secret manager and out of the repository, and least-privilege access by default.',
      },
    },
  },

  /* Products shipped at each company. They are the stops on that company's
     path, so built work lives here and Projects shows design work. */
  /* Experience is a sea chart at night: each company is a harbour, and each
     thing built there is a buoy on its route. {name}, {n}, {total} and
     {company} are replaced on the page. */
  experience: {
    heading: 'Where I’ve worked',
    intro: 'Two companies, eight things I built. Pick a light on the chart.',
    chartLabel: 'Projects on the chart',
    panelLabel: 'The project you picked',
    previous: 'Previous project',
    next: 'Next project',
    status: '{name}, {n} of {total}.',
    route: '{company} route',
    you: 'Your project',
    cta: 'Get in touch',
    jobs: [
      {
        company: 'Aidodev',
        role: 'Software Engineer',
        items: [
          { title: 'Bivouac', kind: 'Car rental', text: 'A car-rental platform.', tags: 'Next.js · Express · Cloud Run · Terraform' },
          { title: 'Carma', kind: 'Rental back office', text: 'A back office for rental agencies: fleet, customers, prices and rentals.', tags: 'Next.js · NestJS · Supabase' },
          { title: 'BodyGo', kind: 'Fitness platform', text: 'A fitness platform for gyms, coaches and athletes.', tags: 'Next.js · Supabase' },
          { title: 'Hallouchka', kind: 'Online shop', text: 'An online shop and back office for a children’s clothing brand in Tunis.', tags: 'Next.js · Supabase' },
          { title: 'CIAG Concept', kind: 'Engineering website', text: 'A website for a structural engineering firm in Tunis.', tags: 'Vite · VanJS · Firebase' },
        ],
      },
      {
        company: 'Activiity',
        role: 'Software Engineer',
        items: [
          {
            title: 'Activity Center',
            kind: 'Desktop app',
            text: 'A desktop app for Windows, macOS and Linux. I am its top contributor.',
            tags: 'Electron · TypeScript',
            notes: [
              { title: 'Release pipeline', text: 'One build for three environments. Installers for Windows, macOS and Linux, and updates inside the app.' },
              { title: 'Smaller installer', text: 'AI models now download on first run, and about 327 MB of unused libraries are gone.' },
            ],
          },
          { title: 'Loc-IMMO', kind: 'Rental flats app', text: 'An app to manage rental flats in France. I added it to the desktop app, in its own secure pane, with a one-time-code login.' },
          { title: 'Smart Paysage', kind: 'Planning app', text: 'A planning app for landscapers. I added it to the desktop app too, with the same Activity Center login.' },
        ],
      },
    ],
  },

  /* The design work in the Projects slider. Names are in src/designs.ts and
     stay the same in every language. {name}, {n}, {a} and the like are
     replaced on the page. */
  projects: {
    heading: 'Projects',
    groupsLabel: 'Show a group',
    all: 'All',
    dash: 'Dashboards',
    app: 'Phone apps',
    ai: 'AI agents',
    soon: 'Soon',
    open: 'Open full view',
    back: 'Back to projects',
    previous: 'Previous project',
    next: 'Next project',
    kindDash: 'Dashboard',
    kindApp: 'Phone app',
    dashMeta: 'Desktop and phone layouts',
    appMeta: '{a}, {b} and {c} screens',
    altDash: '{name} dashboard, desktop layout',
    altApp: '{name} app: three screens side by side',
    screenAlt: '{name} app, {screen} screen',
    status: '{name}, {n} of {total}.',
    statusOpen: '{name}, open in full.',
    items: {
      sagewell: { kind: 'Personal finance', desc: 'Spending, budget, cards and transfers in one view.' },
      studiolo: { kind: 'Online learning', desc: 'Lessons, a weekly schedule and course progress.' },
      nebbia: { kind: 'Cloud file storage', desc: 'Folders, recent files, storage and uploads.' },
      cartwell: { kind: 'Shop sales', desc: 'Sales, orders, best sellers and sales by channel.' },
      duskline: { kind: 'Personal planner', desc: 'Goals, tasks and weekly progress, in dark mode.' },
      pinlist: { kind: 'Hiring admin', desc: 'Users, jobs and applications, with approvals and a job table.' },
      groveway: { kind: 'Team projects', desc: 'Projects, team, reminders and a time tracker.' },
      portline: { kind: 'Cloud deployments', desc: 'A deploy pipeline, latency, services, cost and incidents.' },
      veyra: { kind: 'Health care', desc: 'Visits, vitals and booking a doctor.', screens: ['Home', 'Care', 'Doctor'] },
      margin: { kind: 'Bookshop', desc: 'Browse books, pick a format and check out.', screens: ['Home', 'Book', 'Bag'] },
      halve: { kind: 'Split bills', desc: 'Shared groups, balances and settling up.', screens: ['Home', 'Group', 'Settle up'] },
      kiosko: { kind: 'Shop owner', desc: 'Daily sales, orders and payments for a small shop.', screens: ['Today', 'Payments', 'Actions'] },
      daybook: { kind: 'Day planner', desc: 'A day and a week view, and quick new events.', screens: ['Today', 'Week', 'New event'] },
      fuelwise: { kind: 'Food and activity', desc: 'Meals, water, steps and calories for the day.', screens: ['Home', 'Stats', 'Log'] },
      encore: { kind: 'Event tickets', desc: 'Find events, pick seats and keep the ticket.', screens: ['Discover', 'Event', 'Ticket'] },
    },
  },

  certs: {
    heading: 'Certifications',
    intro: 'Six exams passed, across Kubernetes, AWS, Terraform and Linux.',
  },

  footer: {
    index: 'Sections',
    reach: 'Reach me',
    backToTop: 'Back to top',
    items: [
      { href: '#build', label: 'What I do' },
      { href: '#work', label: 'Experience' },
      { href: '#projects', label: 'Projects' },
      { href: '#certifications', label: 'Certifications' },
      { href: '#contact', label: 'Contact' },
    ],
    /* A colophon: true statements about how this site is made. Every claim
       must stay true: no analytics or cookies are loaded anywhere. */
    colophon: 'Set in Manrope. Built with Astro, served as static files. No analytics, no cookies, no trackers.',
  },

  contact: {
    heading: 'Get in touch',
    intro:
      'Tell me what you are building, or the role you are hiring for, and any constraint that already exists: a platform, a deadline, a codebase someone else wrote. Email is the fastest way to reach me.',
    direct: 'Or write to me directly',
    name: 'Your name',
    email: 'Email',
    message: 'Your message',
    send: 'Send',
    /* the subject line of the email the message arrives as */
    subject: 'New message from your portfolio',
    /* the button label while the message travels */
    sending: 'Sending',
    slow: 'Still sending. The mail service can take a few seconds.',
    sentTitle: 'Message sent',
    /* {email} is replaced by the address the visitor typed */
    sentBody: 'Thank you. I will reply to {email}.',
    again: 'Write another message',
    failed: 'Sending failed. Your message is still here.',
    slower: 'The mail service is slow right now. Please keep this page open. It can take up to two minutes.',
    byEmail: 'Send it by email',
    via: 'Delivered by FormSubmit. Nothing is stored on this site.',
    noticeTitle: 'Not connected yet.',
    noticeBody:
      'Sending is switched off until FORM_ENDPOINT is set in src/site.ts. Nothing typed here is sent or stored. Please use the email address instead.',
  },
} as const;

const fr = {
  meta: {
    title: 'Hamza Kamkoum — Ingénieur logiciel',
    description:
      "Hamza Kamkoum est ingénieur logiciel. Je conçois l'interface, je la développe avec son backend, puis je la déploie et je la sécurise : React, Spring Boot, FastAPI, Kubernetes, Terraform, AWS et Google Cloud.",
  },

  nav: {
    sections: 'Sections',
    backToTop: 'retour en haut',
    language: 'Langue',
    footer: 'Pied de page',
    emailUs: "M'écrire",
    items: [
      { href: '#build', label: 'Ce que je fais' },
      { href: '#projects', label: 'Projets' },
      { href: '#work', label: 'Parcours' },
      { href: '#contact', label: 'Contact' },
    ],
  },

  hero: {
    label: 'Présentation',
    title: ['Je suis', 'Hamza, et je crée des logiciels du premier écran', 'jusqu’à la production'],
    cta: 'Me contacter',
    scroll: 'Défiler pour voir mon travail',
    stackLabel: 'Les technologies que j’utilise',
    imageAlt:
      "Une mer sombre et immobile la nuit, cernée de rides concentriques autour d'un bassin de lumière bleue, avec un horizon pâle au loin.",
  },

  art: {
    devices: 'Un écran de bureau et un téléphone dessinés au trait, partageant une même interface',
  },

  about: {
    heading: 'À propos',
    portraitAlt: 'Hamza Kamkoum, dessiné en portrait 3D',
    lead: 'Je suis Hamza Kamkoum, ingénieur logiciel. Je construis des produits de bout en bout, du premier écran à la production.',
    body: 'Je travaille avec les équipes produit pour transformer des problèmes métier en logiciels sûrs et fiables, et j’ajoute de l’IA là où elle apporte une vraie valeur.',
    facts: [
      { label: 'Diplôme', value: 'Génie informatique, TEK-UP' },
      { label: 'Certifications', value: '6 examens : Kubernetes, AWS, Terraform, Linux' },
      { label: 'Basé en', value: 'Tunisie' },
    ],
    action: 'Voir mes projets',
  },

  build: {
    heading: 'Ce que je fais',
    intro:
      "Concevoir, développer, déployer et sécuriser. Prenez une seule étape, ou tout le chemin, de l'architecture à la production.",
    services: {
      engineering: {
        name: 'Conception et développement',
        body: "Des interfaces conçues avec soin et développées en Next.js et React, sur des services backend et des API en Spring Boot, FastAPI et Node.js.",
      },
      ai: {
        name: 'Architecture des systèmes',
        body: "Services, files et bases de données dessinés et discutés avant tout code. Microservices et architectures événementielles là où ils se justifient.",
      },
      cloud: {
        name: 'Déploiement et cloud',
        body: "Kubernetes, Terraform et Docker sur AWS et Google Cloud. Des pipelines GitHub Actions, GitLab CI et Cloud Build, pour que tout environnement se reconstruise depuis le dépôt.",
      },
      security: {
        name: 'Sécurité',
        body: "Authentification et autorisation faites correctement, secrets dans un gestionnaire de secrets et hors du dépôt, et moindre privilège par défaut.",
      },
    },
  },

  experience: {
    heading: 'Où j’ai travaillé',
    intro: 'Deux entreprises, huit choses que j’ai construites. Choisissez un feu sur la carte.',
    chartLabel: 'Les projets sur la carte',
    panelLabel: 'Le projet choisi',
    previous: 'Projet précédent',
    next: 'Projet suivant',
    status: '{name}, {n} sur {total}.',
    route: 'Route {company}',
    you: 'Votre projet',
    cta: 'Me contacter',
    jobs: [
      {
        company: 'Aidodev',
        role: 'Ingénieur logiciel',
        items: [
          { title: 'Bivouac', kind: 'Location de voitures', text: 'Une plateforme de location de voitures.', tags: 'Next.js · Express · Cloud Run · Terraform' },
          { title: 'Carma', kind: 'Back-office de location', text: 'Un back-office pour les agences de location : flotte, clients, tarifs et locations.', tags: 'Next.js · NestJS · Supabase' },
          { title: 'BodyGo', kind: 'Plateforme de fitness', text: 'Une plateforme de fitness pour les salles, les coachs et les sportifs.', tags: 'Next.js · Supabase' },
          { title: 'Hallouchka', kind: 'Boutique en ligne', text: 'Une boutique en ligne et son back-office pour une marque de vêtements pour enfants, à Tunis.', tags: 'Next.js · Supabase' },
          { title: 'CIAG Concept', kind: 'Site d’ingénierie', text: 'Un site web pour un bureau d’études en structure, à Tunis.', tags: 'Vite · VanJS · Firebase' },
        ],
      },
      {
        company: 'Activiity',
        role: 'Ingénieur logiciel',
        items: [
          {
            title: 'Activity Center',
            kind: 'Application de bureau',
            text: 'Une application de bureau pour Windows, macOS et Linux. J’en suis le principal contributeur.',
            tags: 'Electron · TypeScript',
            notes: [
              { title: 'Chaîne de livraison', text: 'Un seul build pour trois environnements. Des installeurs pour Windows, macOS et Linux, et des mises à jour dans l’application.' },
              { title: 'Un installeur plus léger', text: 'Les modèles d’IA se téléchargent au premier lancement, et environ 327 Mo de bibliothèques inutiles ont disparu.' },
            ],
          },
          { title: 'Loc-IMMO', kind: 'Gestion locative', text: 'Une application pour gérer des logements en location en France. Je l’ai ajoutée à l’application de bureau, dans son propre panneau sécurisé, avec une connexion par code à usage unique.' },
          { title: 'Smart Paysage', kind: 'Application de planning', text: 'Une application de planning pour les paysagistes. Je l’ai aussi ajoutée à l’application de bureau, avec la même connexion Activity Center.' },
        ],
      },
    ],
  },

  projects: {
    heading: 'Projets',
    groupsLabel: 'Afficher un groupe',
    all: 'Tous',
    dash: 'Tableaux de bord',
    app: 'Applis mobiles',
    ai: 'Agents IA',
    soon: 'Bientôt',
    open: 'Voir en grand',
    back: 'Retour aux projets',
    previous: 'Projet précédent',
    next: 'Projet suivant',
    kindDash: 'Tableau de bord',
    kindApp: 'Appli mobile',
    dashMeta: 'Versions ordinateur et téléphone',
    appMeta: 'Écrans {a}, {b} et {c}',
    altDash: 'Tableau de bord {name}, version ordinateur',
    altApp: 'Application {name} : trois écrans côte à côte',
    screenAlt: 'Application {name}, écran {screen}',
    status: '{name}, {n} sur {total}.',
    statusOpen: '{name}, affiché en grand.',
    items: {
      sagewell: { kind: 'Finances personnelles', desc: 'Dépenses, budget, cartes et virements en une seule vue.' },
      studiolo: { kind: 'Formation en ligne', desc: 'Cours, planning de la semaine et progression.' },
      nebbia: { kind: 'Stockage de fichiers', desc: 'Dossiers, fichiers récents, espace et envois.' },
      cartwell: { kind: 'Ventes d’une boutique', desc: 'Ventes, commandes, meilleures ventes et ventes par canal.' },
      duskline: { kind: 'Agenda personnel', desc: 'Objectifs, tâches et progression de la semaine, en mode sombre.' },
      pinlist: { kind: 'Admin du recrutement', desc: 'Utilisateurs, offres et candidatures, avec validations et tableau des offres.' },
      groveway: { kind: 'Projets d’équipe', desc: 'Projets, équipe, rappels et suivi du temps.' },
      portline: { kind: 'Déploiements cloud', desc: 'Pipeline de déploiement, latence, services, coûts et incidents.' },
      veyra: { kind: 'Santé', desc: 'Consultations, constantes et rendez-vous chez le médecin.', screens: ['Accueil', 'Soins', 'Médecin'] },
      margin: { kind: 'Librairie', desc: 'Parcourir les livres, choisir un format et payer.', screens: ['Accueil', 'Livre', 'Panier'] },
      halve: { kind: 'Partage de dépenses', desc: 'Groupes, soldes et remboursements.', screens: ['Accueil', 'Groupe', 'Régler'] },
      kiosko: { kind: 'Commerçant', desc: 'Ventes du jour, commandes et paiements d’une petite boutique.', screens: ['Aujourd’hui', 'Paiements', 'Actions'] },
      daybook: { kind: 'Agenda', desc: 'Vue du jour, vue de la semaine et ajout rapide d’événements.', screens: ['Aujourd’hui', 'Semaine', 'Nouvel événement'] },
      fuelwise: { kind: 'Repas et activité', desc: 'Repas, eau, pas et calories de la journée.', screens: ['Accueil', 'Stats', 'Journal'] },
      encore: { kind: 'Billetterie', desc: 'Trouver un événement, choisir sa place et garder son billet.', screens: ['Découvrir', 'Événement', 'Billet'] },
    },
  },

  certs: {
    heading: 'Certifications',
    intro: 'Six examens réussis, autour de Kubernetes, AWS, Terraform et Linux.',
  },

  footer: {
    index: 'Sections',
    reach: 'Me joindre',
    backToTop: 'Haut de page',
    items: [
      { href: '#build', label: 'Ce que je fais' },
      { href: '#work', label: 'Parcours' },
      { href: '#projects', label: 'Projets' },
      { href: '#certifications', label: 'Certifications' },
      { href: '#contact', label: 'Contact' },
    ],
    colophon: "Composé en Manrope. Construit avec Astro, servi en fichiers statiques. Aucune analyse d'audience, aucun cookie, aucun traceur.",
  },

  contact: {
    heading: 'Prenons contact',
    intro:
      "Dites-moi ce que vous construisez, ou le poste que vous cherchez à pourvoir, et toute contrainte qui existe déjà : une plateforme, une échéance, du code écrit par quelqu'un d'autre. L'e-mail est le moyen le plus rapide de me joindre.",
    direct: 'Ou écrivez-moi directement',
    name: 'Votre nom',
    email: 'E-mail',
    message: 'Votre message',
    send: 'Envoyer',
    subject: 'Nouveau message depuis le portfolio (FR)',
    sending: 'Envoi en cours',
    slow: "Envoi toujours en cours. Le service d'e-mail peut prendre quelques secondes.",
    sentTitle: 'Message envoyé',
    sentBody: 'Merci. Je vous répondrai à {email}.',
    again: 'Écrire un autre message',
    failed: "L'envoi a échoué. Votre message est toujours là.",
    slower: "Le service d'e-mail est lent en ce moment. Gardez cette page ouverte. Cela peut prendre jusqu'à deux minutes.",
    byEmail: "L'envoyer par e-mail",
    via: "Transmis par FormSubmit. Rien n'est conservé sur ce site.",
    noticeTitle: 'Pas encore connecté.',
    noticeBody:
      "L'envoi est désactivé tant que FORM_ENDPOINT n'est pas renseigné dans src/site.ts. Rien de ce qui est saisi ici n'est envoyé ni conservé. Utilisez plutôt l'adresse e-mail.",
  },
};

export const ui = { en, fr } as const;
