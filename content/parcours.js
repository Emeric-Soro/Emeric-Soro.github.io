/* ==========================================================================
   PARCOURS, BOÎTE À OUTILS, LANGUES ET LOISIRS
   Modifiez les étapes, compétences ou liens vers les projets directement ici.
   ========================================================================== */

window.PORTFOLIO_CONTENT = window.PORTFOLIO_CONTENT || {};

window.PORTFOLIO_CONTENT.parcours = {
  title: 'Parcours',
  ariaLabel: 'Parcours',
  lead: "Mon cursus MIAGE s'est fait en double diplomation entre l'Université Félix-Houphouët-Boigny, en Côte d'Ivoire, et l'Université de Rennes, où je suis aujourd'hui en Master 2.",
  timelineHeading: 'Formation et expérience',

  timeline: [
    {
      period: '2022 à 2025',
      title: 'Licence MIAGE',
      place: 'Université Félix-Houphouët-Boigny'
    },
    {
      period: 'Été 2025',
      title: 'Stage développeur back-end Laravel et Spring Boot',
      place: 'MasterSolut, de juillet à septembre 2025',
      bullets: [
        'Microservice de géolocalisation et API REST pour une plateforme immobilière.',
        'Back-office vendeur : gestion des biens, flux de données métier, sécurisation des accès.',
        'Indexation et pagination pour accélérer les requêtes volumineuses.'
      ]
    },
    {
      period: '2025 à 2026',
      title: 'Master 1 MIAGE',
      place: 'Université Félix-Houphouët-Boigny'
    },
    {
      period: 'Depuis 2026',
      title: 'Master 2 MIAGE, parcours Data & Business Intelligence',
      place: "Université de Rennes. Entrepôts de données, Cloud et Big Data, apprentissage profond, fouille de données, ingénierie des exigences, management des SI, ERP et veille.",
      current: true
    }
  ],

  toolbox: {
    title: 'Boîte à outils',
    intro: "Chaque groupe renvoie aux projets où je l'ai utilisé.",
    filterLabel: 'Filtrer par projet',
    allProjectsLabel: 'Tous',
    openProjectLabel: "Ouvrir l'étude de cas",
    openLabLabel: 'Ouvrir le labo',
    trademarkNote: 'Les noms et logos de produits sont des marques de leurs propriétaires respectifs.',
    pillars: [
      { id: 'data', label: 'Chaîne Data & Business Intelligence' },
      { id: 'eng', label: 'Ingénierie, IA et méthodes' }
    ],
    projectFilters: [
      { id: 'all', label: 'Tous' },
      { id: 'ecommerce', label: 'e-commerce' },
      { id: 'prets', label: 'prêts' },
      { id: 'warriors', label: 'Warriors' },
      { id: 'soutra', label: 'Soutra Finance' },
      { id: 'dataloop', label: 'DataLoop' },
      { id: 'flickr', label: 'Flickr' },
      { id: 'labo', label: 'Labo' }
    ],
    /* Association nom d'outil -> fichier SVG local dans assets/icons/tools/ */
    toolIcons: {
      'Talend Open Studio': { file: 'talend.svg' },
      'dbt': { file: 'dbt-icon.svg' },
      'dbt Cloud': { file: 'dbt-icon.svg' },
      'KNIME': { file: 'knime.svg' },
      'Snowflake': { file: 'snowflake-icon.svg' },
      'SQL': { file: 'sql.svg' },
      'PostgreSQL': { file: 'postgresql.svg' },
      'MySQL': { file: 'mysql-icon.svg' },
      'Oracle et PL/SQL': { file: 'oracle.svg', wide: true },
      'SQL Server': { file: 'sql.svg' },
      'Power BI': { file: 'microsoft-power-bi.svg' },
      'Excel': { file: 'excel.svg' },
      'Java': { file: 'java.svg' },
      'Spring Boot': { file: 'spring-icon.svg' },
      'PHP': { file: 'php.svg', wide: true },
      'Laravel': { file: 'laravel.svg' },
      'JavaScript': { file: 'javascript.svg' },
      'Flutter': { file: 'flutter-icon.svg' },
      'Python': { file: 'python.svg' },
      'Pandas': { file: 'pandas-icon.svg', lightPlate: true },
      'scikit-learn': { file: 'scikitlearn.svg', wide: true },
      'PyTorch': { file: 'pytorch-icon.svg' },
      'Spark SQL': { file: 'apache-spark.svg', wide: true, lightPlate: true },
      'Notions de Hadoop': { file: 'hadoop.svg' },
      'Git': { file: 'git-icon.svg' },
      'GitHub': { file: 'github-icon.svg', ink: true },
      'GitLab': { file: 'gitlab-icon.svg' },
      'Docker': { file: 'docker-icon.svg' },
      'GitHub Actions': { file: 'github-actions.svg' },
      'Flyway': { file: 'flyway.svg' },
      'DBeaver': { file: 'dbeaver.svg', ink: true },
      'DataGrip': { file: 'datagrip.svg' },
      'Google Cloud': { file: 'google-cloud.svg' }
    },
    groups: [
      {
        title: 'Ingestion et transformation',
        pillar: 'data',
        accent: 'bronze',
        projects: ['ecommerce', 'prets', 'flickr'],
        tools: ['Talend Open Studio', 'dbt', 'dbt Cloud', 'KNIME'],
        seenPrefix: 'Vu dans ',
        seenParts: [
          { label: 'e-commerce', view: 'ecommerce' },
          { text: ', ' },
          { label: 'prêts', view: 'prets' },
          { text: ' et ' },
          { label: 'Flickr', view: 'flickr' }
        ]
      },
      {
        title: 'Entrepôts et modélisation',
        pillar: 'data',
        accent: 'silver',
        projects: ['ecommerce', 'prets', 'warriors'],
        tools: ['Snowflake', 'Architecture médaillon', 'Étoile et flocon', 'SCD2', 'SSAS', 'MDX'],
        seenPrefix: 'Vu dans ',
        seenParts: [
          { label: 'e-commerce', view: 'ecommerce' },
          { text: ', ' },
          { label: 'prêts', view: 'prets' },
          { text: ' et ' },
          { label: 'Warriors', view: 'warriors' }
        ]
      },
      {
        title: 'Bases de données',
        pillar: 'data',
        accent: 'steel',
        projects: ['soutra', 'warriors'],
        tools: ['SQL', 'PostgreSQL', 'MySQL', 'Oracle et PL/SQL', 'SQL Server', 'Transactions ACID'],
        seenPrefix: 'Vu dans ',
        seenParts: [
          { label: 'Soutra Finance', view: 'soutra' },
          { text: ' et ' },
          { label: 'Warriors', view: 'warriors' }
        ]
      },
      {
        title: 'Restitution',
        pillar: 'data',
        accent: 'gold',
        projects: ['soutra', 'warriors'],
        tools: ['Power BI', 'Excel'],
        seenPrefix: 'Vu dans ',
        seenParts: [
          { label: 'Soutra Finance', view: 'soutra' },
          { text: ' et ' },
          { label: 'Warriors', view: 'warriors' }
        ]
      },
      {
        title: 'Développement',
        pillar: 'eng',
        projects: ['soutra', 'dataloop'],
        tools: ['Java', 'Spring Boot', 'PHP', 'Laravel', 'JavaScript', 'Flutter', 'API REST', 'JWT'],
        seenPrefix: 'Vu dans ',
        seenParts: [
          { label: 'Soutra Finance', view: 'soutra' },
          { text: ', ' },
          { label: 'DataLoop', view: 'dataloop' },
          { text: ' et mon stage chez MasterSolut' }
        ]
      },
      {
        title: 'Data science et Big Data',
        pillar: 'eng',
        projects: ['labo'],
        tools: ['Python', 'Pandas', 'scikit-learn', 'PyTorch', 'Spark SQL', 'Notions de Hadoop'],
        seenPrefix: 'Vu dans ',
        seenParts: [
          { label: 'le labo', view: 'labo' }
        ]
      },
      {
        title: 'Outils',
        pillar: 'eng',
        projects: ['ecommerce', 'soutra', 'labo'],
        tools: ['Git', 'GitHub', 'GitLab', 'Docker', 'GitHub Actions', 'Flyway', 'DBeaver', 'DataGrip', 'Google Cloud'],
        seenPrefix: 'Vu dans ',
        seenParts: [
          { label: 'e-commerce', view: 'ecommerce' },
          { text: ', ' },
          { label: 'Soutra Finance', view: 'soutra' },
          { text: ' et ' },
          { label: 'le labo', view: 'labo' }
        ]
      },
      {
        title: 'Méthodes',
        pillar: 'eng',
        projects: ['flickr', 'labo'],
        tools: ['UML', 'Ingénierie des exigences', 'Matrice de Mendelow', 'Documentation technique'],
        seenPrefix: 'Vu dans ',
        seenParts: [
          { label: 'Flickr', view: 'flickr' },
          { text: ' et ' },
          { label: 'le labo', view: 'labo' }
        ]
      }
    ]
  },

  extras: {
    ariaLabel: 'Langues et loisirs',
    heading: 'Langues et hors écran',
    languages: {
      title: 'Langues',
      lines: [
        'Français, langue maternelle.',
        'Anglais B2, certifié EF SET en septembre 2026. Objectif : C1.'
      ]
    },
    offscreen: {
      title: 'Hors écran',
      lines: ['Basketball, dessin et échecs.']
    }
  }
};
