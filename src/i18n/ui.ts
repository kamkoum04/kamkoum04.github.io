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
      { href: '#certifications', label: 'Certifications' },
      { href: '#contact', label: 'Contact' },
    ],
  },

  hero: {
    title: 'Software, from the first screen to production.',
    lede: 'I am Hamza Kamkoum, a software engineer. I design the interface, build it with its backend, then deploy it and keep it secure.',
    cta: 'Get in touch',
    imageAlt:
      'A still dark sea at night, ringed by concentric ripples around a glowing pool of blue light, with a pale horizon beyond.',
    stackLabel: 'Technologies I work with',
  },

  art: {
    devices: 'A desktop screen and a phone drawn in outline, sharing one interface',
  },

  why: {
    heading: 'How I work',
    intro:
      'One person from the first diagram to the running system, so the design, the code and the infrastructure agree with each other.',
    cards: {
      scale: {
        title: 'Designed for scale',
        body: 'Clear service boundaries, real migrations, and load paths considered before they matter. Scaling later is a decision made early, or it is a rewrite.',
        alt: 'Three isometric stacks of increasing height, rising from left to right',
      },
      global: {
        title: 'Built to stay up',
        body: 'Several control-plane nodes, a load balancer in front, and rollouts that can be undone. I have built this on DigitalOcean with Terraform and Ansible.',
        alt: 'A wireframe globe with lit regions and a tilted orbit passing around it',
      },
      support: {
        title: 'A direct line',
        body: 'You talk to the person who wrote the code and runs the cluster. No ticket queue in between, during the build or after it.',
        alt: 'A direct signal between two points, with a queue crossed out below',
      },
      ecosystem: {
        title: 'Connected systems',
        body: 'A product rarely lives alone. I connect it to the authentication, storage, data and messaging services around it, with integrations that are documented and testable.',
        alt: 'A core system with three tilted orbits, each carrying a connected service',
      },
      ai: {
        title: 'Agentic AI, applied',
        body: 'Multi-agent flows with Google ADK, Gemini and local Ollama models, used where they improve the product and measured after they ship.',
        alt: 'A constructed robot face with a lit visor, flanked by the four-pointed spark used to mark AI',
      },
      creative: {
        title: 'Design before code',
        body: 'I think the system through before I write it: the data, the queues, the failure cases. And if I do something twice, I script it.',
        alt: 'A lamp with a lit filament, casting light',
      },
    },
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

  projects: {
    heading: 'Projects',
    folders: 'Folders',
    /* An empty place: a card that is waiting for its work. The sample strings
       stand where that work's own title, text and tools will go, so the layout
       can be judged before the work exists. */
    soon: 'Coming soon',
    sample: {
      title: 'Work title',
      text: 'A short text about this work.',
      tool: 'Tool',
    },
    /* "Work 2": the name of a work that has no title yet, and "2 of 5". */
    work: 'Work',
    of: 'of',
    tools: 'Tools',
    visit: 'Open the live site',
    /* the three lights of the window, and the arrows */
    close: 'Close the folder',
    back: 'Back to the works',
    full: 'Full screen',
    previous: 'Previous work',
    next: 'Next work',
  },

  certs: {
    heading: 'Certifications',
    intro: 'Six exams passed, across Kubernetes, AWS, Terraform and Linux.',
  },

  footer: {
    index: 'Sections',
    reach: 'Reach me',
    backToTop: 'Back to top',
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
      { href: '#certifications', label: 'Certifications' },
      { href: '#contact', label: 'Contact' },
    ],
  },

  hero: {
    title: 'Du logiciel, du premier écran à la production.',
    lede: "Je suis Hamza Kamkoum, ingénieur logiciel. Je conçois l'interface, je la développe avec son backend, puis je la déploie et je la sécurise.",
    cta: 'Me contacter',
    imageAlt:
      "Une mer sombre et immobile la nuit, cernée de rides concentriques autour d'un bassin de lumière bleue, avec un horizon pâle au loin.",
    stackLabel: "Les technologies que j'utilise",
  },

  art: {
    devices: 'Un écran de bureau et un téléphone dessinés au trait, partageant une même interface',
  },

  why: {
    heading: 'Ma façon de travailler',
    intro:
      "Une seule personne du premier schéma au système en production : la conception, le code et l'infrastructure restent cohérents.",
    cards: {
      scale: {
        title: "Conçu pour l'échelle",
        body: "Des frontières de services claires, de vraies migrations, et les chemins de charge pensés avant qu'ils ne comptent. Passer à l'échelle plus tard, cela se décide tôt, sinon c'est une réécriture.",
        alt: 'Trois piles isométriques de hauteur croissante, montant de gauche à droite',
      },
      global: {
        title: 'Fait pour rester en ligne',
        body: "Plusieurs nœuds de contrôle, un répartiteur de charge devant, et des déploiements que l'on peut annuler. Je l'ai construit sur DigitalOcean avec Terraform et Ansible.",
        alt: 'Un globe filaire aux régions éclairées, traversé par une orbite inclinée',
      },
      support: {
        title: 'Un contact direct',
        body: "Vous parlez à la personne qui a écrit le code et qui fait tourner le cluster. Aucune file de tickets entre nous, pendant la construction comme après.",
        alt: 'Un signal direct entre deux points, avec une file d’attente barrée en dessous',
      },
      ecosystem: {
        title: 'Des systèmes connectés',
        body: "Un produit vit rarement seul. Je le relie aux services d'authentification, de stockage, de données et de messagerie qui l'entourent, avec des intégrations documentées et testables.",
        alt: 'Un système central entouré de trois orbites inclinées, chacune portant un service connecté',
      },
      ai: {
        title: 'IA agentique, appliquée',
        body: "Des flux multi-agents avec Google ADK, Gemini et des modèles Ollama locaux, utilisés là où ils améliorent le produit et mesurés une fois livrés.",
        alt: 'Un visage de robot construit, à la visière éclairée, encadré par l’étincelle à quatre branches qui signale l’IA',
      },
      creative: {
        title: 'Concevoir avant de coder',
        body: "Je pense le système avant de l'écrire : les données, les files, les cas de panne. Et ce que je fais deux fois, je l'automatise.",
        alt: 'Une lampe au filament allumé, projetant sa lumière',
      },
    },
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

  projects: {
    heading: 'Projets',
    folders: 'Dossiers',
    soon: 'Bientôt',
    sample: {
      title: 'Titre de la réalisation',
      text: 'Un court texte sur cette réalisation.',
      tool: 'Outil',
    },
    work: 'Réalisation',
    of: 'sur',
    tools: 'Outils',
    visit: 'Voir le site en ligne',
    close: 'Fermer le dossier',
    back: 'Revenir aux réalisations',
    full: 'Plein écran',
    previous: 'Réalisation précédente',
    next: 'Réalisation suivante',
  },

  certs: {
    heading: 'Certifications',
    intro: 'Six examens réussis, autour de Kubernetes, AWS, Terraform et Linux.',
  },

  footer: {
    index: 'Sections',
    reach: 'Me joindre',
    backToTop: 'Haut de page',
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
