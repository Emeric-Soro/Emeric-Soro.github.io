/* ==========================================================================
   CONTENU GÉNÉRAL DU PORTFOLIO (Accueil, Navigation, Méthode, Contact, SEO)
   Modifiez librement les textes ci-dessous sans toucher au HTML ni au CSS.
   Les fragments de code inline s'écrivent entre accents graves : `exemple`.
   ========================================================================== */

window.PORTFOLIO_CONTENT = window.PORTFOLIO_CONTENT || {};

window.PORTFOLIO_CONTENT.site = {
  brand: {
    firstName: 'Eméric',
    lastName: 'Soro',
    fullName: 'Eméric Soro',
    homeLabel: 'Accueil',
    baseTitle: 'Portfolio Eméric Soro'
  },

  nav: [
    { label: 'Projets', view: 'accueil', scroll: 'work' },
    { label: 'Labo', view: 'labo' },
    { label: 'Parcours', view: 'parcours' },
    { label: 'Contact', scroll: 'contact', isAction: true }
  ],

  ui: {
    skipToContent: 'Aller au contenu principal',
    openMenu: 'Ouvrir le menu',
    closeMenu: 'Fermer le menu',
    menuLabel: 'Menu',
    themeToDark: 'Passer en mode sombre',
    themeToLight: 'Passer en mode clair',
    allCaseStudies: 'Toutes les études de cas',
    readCaseStudy: "Lire l'étude de cas",
    previousStudy: 'Précédent',
    nextStudy: 'Suivant',
    copyEmail: "Copier l'adresse",
    emailCopied: 'Adresse copiée',
    copyBlocked: "Copie bloquée, sélectionnez l'adresse",
    pauseAnimation: "Mettre l'animation en pause",
    playAnimation: "Relancer l'animation",
    allCategories: 'Tous',
    caseStudyStart: 'Le point de départ',
    caseStudyBugs: 'Ce qui a coincé',
    caseStudyResult: 'Résultat',
    bannerLabel: 'Disponibilité'
  },

  home: {
    viewTitle: 'Accueil',
    availability: "Disponible en stage de fin d'études : 6 mois dès mars 2027",
    lead: 'Étudiant en Master 2 MIAGE Data & Business Intelligence à Rennes. Je construis des pipelines de données avec Talend, Snowflake et dbt, du fichier brut au tableau de bord.',
    primaryCta: 'Voir les études de cas',
    secondaryCta: 'Me contacter',
    location: 'Basé à Rennes, mobile dans toute la France.',

    medallion: {
      ariaLabel: 'Schéma animé : des fichiers sources traversent trois strates, bronze, silver puis gold. Les lignes invalides sont écartées vers une table de rejets, les autres arrivent dans un tableau de bord Power BI.',
      sourceLabel: 'Fichiers CSV',
      outputLabel: 'Power BI',
      layers: [
        {
          id: 'bronze',
          name: 'Bronze',
          detail: 'données brutes, chargées par Talend'
        },
        {
          id: 'silver',
          name: 'Silver',
          detail: 'dédoublonnées et historisées avec dbt'
        },
        {
          id: 'rejets',
          name: 'Rejets',
          detail: 'lignes invalides mises de côté'
        },
        {
          id: 'gold',
          name: 'Gold',
          detail: 'faits et dimensions pour Power BI'
        }
      ]
    },

    workSection: {
      title: 'Études de cas',
      intro: "Pour chaque projet : le problème, l'architecture, ce qui a coincé et le résultat."
    },

    methodSection: {
      title: 'Ma façon de travailler',
      items: [
        {
          icon: 'restart',
          title: 'Je refais la démo depuis zéro avant de la présenter.',
          text: 'La démo complète du pipeline de prêts a été refaite depuis zéro pour la soutenance du 2 décembre 2026.'
        },
        {
          icon: 'document',
          title: 'Je documente le réglage de chaque étape.',
          text: 'Le rapport de mon workflow KNIME reprend les paramètres de chaque node.'
        },
        {
          icon: 'tray',
          title: 'Je garde une trace des lignes rejetées.',
          text: 'Mes deux pipelines Snowflake isolent les lignes invalides dans des tables de rejet.'
        },
        {
          icon: 'target',
          title: 'Je préfère une correction ciblée à une réécriture.',
          text: "Dans l'entrepôt e-commerce, un seul `upper(postal_code)` dans le staging a réparé `DIM_CUSTOMER`."
        }
      ]
    },

    labTeaser: {
      title: 'Au labo',
      text: 'Un cluster Hadoop sur Google Cloud, Spark SQL, PyTorch, Odoo 19, une alerte CROUS sur GitHub Actions, de la veille et des pitchs en anglais.',
      cta: 'Ouvrir le labo'
    }
  },

  contact: {
    heading: 'Un stage de 6 mois à partir de mars 2027 ?',
    email: 'soroemeric@gmail.com',
    links: [
      {
        label: 'Email',
        display: 'soroemeric@gmail.com',
        href: 'mailto:soroemeric@gmail.com',
        copyable: true
      },
      {
        label: 'LinkedIn',
        display: 'linkedin.com/in/emeric-soro',
        href: 'https://www.linkedin.com/in/emeric-soro/',
        external: true
      },
      {
        label: 'GitHub',
        display: 'github.com/Emeric-Soro',
        href: 'https://github.com/Emeric-Soro',
        external: true
      }
    ],
    footerLeft: 'Eméric Soro, Rennes',
    footerRight: 'Page mise à jour le 4 décembre 2026'
  }
};
