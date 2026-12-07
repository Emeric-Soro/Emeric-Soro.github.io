/* ==========================================================================
   ÉTUDES DE CAS (6 projets détaillés)
   Pour modifier un texte, un chiffre ou un outil, éditez directement l'entrée
   correspondante. Les morceaux entre `accents graves` s'affichent en code.
   ========================================================================== */

window.PORTFOLIO_CONTENT = window.PORTFOLIO_CONTENT || {};

window.PORTFOLIO_CONTENT.projects = [
  {
    id: 'ecommerce',
    priority: 'flagship',
    navTitle: 'Entrepôt e-commerce',
    ariaLabel: 'Étude de cas : entrepôt e-commerce',
    card: {
      title: 'Entrepôt e-commerce en architecture médaillon',
      summary: "Bronze, silver et gold sur Snowflake, avec l'historique SCD2 des clients et des produits.",
      tags: ['Talend', 'Snowflake', 'dbt'],
      highlight: { value: '3 couches', detail: 'SCD2 sur Snowflake' },
      glyph: 'strata'
    },
    hero: {
      title: 'Entrepôt e-commerce',
      lead: "Une architecture médaillon sur Snowflake, avec Talend et dbt : des tables sources brutes jusqu'à un schéma en étoile historisé.",
      figures: [
        { value: '3', label: 'couches dans Snowflake' },
        { value: '2', label: 'snapshots SCD2' },
        { value: '17 294', label: 'lignes dans DIM_CUSTOMER' }
      ],
      specs: [
        { label: 'Cadre', value: "Projet académique, cours d'entrepôt de données, M2 MIAGE" },
        { label: 'Période', value: 'Septembre à octobre 2026' },
        { label: 'Mon rôle', value: 'Modèles dbt et table de faits' },
        { label: 'Outils', value: 'Talend, Snowflake, dbt, SQL, GitLab' }
      ]
    },
    start: "Les données d'une plateforme e-commerce arrivent avec des doublons et des lignes invalides. Il faut en tirer une table de faits des ventes, analysable par client, par produit et par date, sans perdre l'historique des changements sur les clients et les produits.",
    diagram: {
      title: "L'architecture",
      type: 'flow',
      stages: [
        {
          name: 'Sources',
          items: ['Tables de la plateforme']
        },
        {
          name: 'Bronze',
          via: 'via Talend',
          tone: 'bronze',
          items: ['Tables sources', 'Vues STG dédoublonnées', '`STG_*_REJECTED`']
        },
        {
          name: 'Silver',
          via: 'via dbt',
          tone: 'silver',
          items: ['Dimensions et `FACT_SALE`', '`SNAP_CUSTOMER`', '`SNAP_PRODUCT`', 'Tables rejetées']
        },
        {
          name: 'Gold',
          via: 'via dbt',
          tone: 'gold',
          items: ['`FACT_SALE`', '`DIM_CUSTOMER`', '`DIM_PRODUCT`', '`DIM_CALENDAR`']
        }
      ]
    },
    builtTitle: "Ce que j'ai construit",
    steps: [
      {
        title: 'Charger',
        text: 'Talend charge les tables sources dans la couche bronze de la base ICOMMERCE.'
      },
      {
        title: 'Dédoublonner et isoler',
        text: 'Des vues STG dédoublonnent les sources. Les lignes invalides partent dans des tables de rejet.'
      },
      {
        title: 'Historiser',
        text: "Les snapshots dbt gardent chaque version d'un client ou d'un produit, avec ses dates `valid_from` et `valid_to`."
      },
      {
        title: 'Modéliser',
        text: 'La couche gold expose `FACT_SALE` et trois dimensions : client, produit et calendrier.'
      }
    ],
    bugs: [
      {
        code: 'id_dim_customer IS NULL',
        title: 'Des clés vides dans la table de faits',
        text: 'Dans `FACT_SALE`, `id_dim_customer` et `id_dim_product` restaient à NULL. Diagnostic : des écarts de casse sur `customer_id` et `cd_product` entre `stg_sale`, `stg_detail_sale` et les dimensions, et des jointures sur les périodes de validité des snapshots.'
      },
      {
        code: 'upper(postal_code)',
        title: 'Une dimension client à reprendre',
        text: '`DIM_CUSTOMER` a été corrigée en normalisant le code postal en majuscules dans `stg_customer`.'
      },
      {
        code: 'dbt.exe',
        title: 'dbt bloqué par Windows',
        text: "Une stratégie de contrôle d'application Windows empêchait `dbt.exe` de s'exécuter dans l'environnement virtuel `dbt-env`."
      }
    ],
    result: "Du chargement Talend jusqu'au schéma en étoile historisé, la base ICOMMERCE est prête pour l'analyse des ventes.",
    prev: { id: 'flickr', label: 'Tags Flickr de Rennes' },
    next: { id: 'prets', label: 'Pipeline de prêts' }
  },

  {
    id: 'prets',
    priority: 'major',
    navTitle: 'Pipeline de prêts',
    ariaLabel: 'Étude de cas : pipeline de gestion de prêts',
    card: {
      title: 'Pipeline de gestion de prêts',
      summary: "Des CSV de prêts jusqu'à une chaîne bronze, silver, gold orchestrée dans dbt Cloud.",
      tags: ['Talend', 'Snowflake', 'dbt Cloud'],
      highlight: { value: '200 000', detail: 'lignes lues par un seul sous-job Talend générique' },
      glyph: 'metric'
    },
    hero: {
      title: 'Pipeline de prêts',
      lead: "De Talend à dbt Cloud : des fichiers CSV jusqu'à une chaîne bronze, silver, gold orchestrée, démontrée en direct.",
      figures: [
        { value: '200 000', label: 'lignes lues par le sous-job générique' },
        { value: '8', label: 'tables validées en staging' },
        { value: '10', label: 'minutes de démo, refaite depuis zéro' }
      ],
      specs: [
        { label: 'Cadre', value: "Projet académique, cours d'entrepôt de données, M2 MIAGE" },
        { label: 'Soutenance', value: '2 décembre 2026' },
        { label: 'Mon rôle', value: 'Réalisation de bout en bout : Talend, dbt et démo' },
        { label: 'Outils', value: 'Talend Open Studio 8, Snowflake, dbt, dbt Cloud, Power BI' }
      ]
    },
    start: "Les données d'une activité de prêts arrivent en fichiers CSV stockés dans Google Drive : emprunteurs et types d'emprunteur, prêts, remboursements, modes et périodicités de remboursement. Il faut les charger dans Snowflake, les fiabiliser, puis les exploiter dans Power BI.",
    diagram: {
      title: "L'architecture",
      type: 'flow',
      stages: [
        {
          name: 'Sources',
          items: ['CSV dans Google Drive']
        },
        {
          name: 'Bronze',
          via: 'via Talend',
          tone: 'bronze',
          items: [
            '`TB_EMPRUNTEUR`',
            '`TB_TYPE_EMPRUNTEUR`',
            '`TB_PRET`',
            '`TB_REMBOURSEMENT`',
            '`TB_MODE_REMBOURSEMENT`',
            '`TB_PERIODICITE_REMBOURSEMENT`'
          ]
        },
        {
          name: 'Silver',
          via: 'via dbt',
          tone: 'silver',
          items: [
            '`_stg_<table>_deduplicated`',
            '`stg_<table>`',
            '`stg_<table>_rejected`',
            'Seed `file_zone_geographique`'
          ]
        },
        {
          name: 'Gold',
          via: 'via dbt',
          tone: 'gold',
          items: ['Modèles gold', 'Tests unitaires dbt']
        },
        {
          name: 'Pilotage',
          items: ['Jobs dbt Cloud', 'Power BI, en cours']
        }
      ]
    },
    builtTitle: "Ce que j'ai construit",
    steps: [
      {
        title: 'Un sous-job générique',
        text: '`J_read_file_generic` sert de base aux jobs de lecture et de chargement, un par table source.'
      },
      {
        title: 'Un job maître',
        text: '`J_MASTER_BRONZE` enchaîne les chargements avec des `tRunJob` et se lance depuis un script `.bat`.'
      },
      {
        title: 'Trois modèles par table',
        text: 'Dans la couche silver, chaque table passe par un modèle de dédoublonnage, un modèle de staging et un modèle de rejets.'
      },
      {
        title: 'Une macro contre les faux vides',
        text: '`null_if_placeholder` transforme les valeurs Null, N/A, tiret ou vides en vrai NULL.'
      },
      {
        title: 'Des règles de rejet écrites',
        text: 'Un emprunteur sans identifiant, nom, type ou statut, ou avec un identifiant en double, part en rejet. Une civilité, un email ou un code postal absent reste à NULL.'
      },
      {
        title: 'Un référentiel géographique',
        text: "Le seed ajoute la région, le département et le code postal, à partir d'un fichier au séparateur `|`."
      },
      {
        title: 'Tester et orchestrer',
        text: 'Tests unitaires dbt, puis connexion du projet à dbt Cloud pour orchestrer les jobs.'
      }
    ],
    bugs: [
      {
        code: 'OutOfMemoryError: Java heap space',
        title: 'Mémoire saturée',
        text: 'Le job `JReadAndLoadTB_REMBOURSEMENT` a dépassé la mémoire Java allouée à Talend.'
      },
      {
        title: "Un job qui n'écrivait rien",
        text: "Un job Talend s'exécutait sans charger aucune ligne dans Snowflake."
      },
      {
        code: 'Table TB_TYPE_EMPRUNTEUR introuvable',
        title: 'Une table absente le jour J',
        text: "L'erreur est apparue le 2 décembre, jour de la soutenance."
      }
    ],
    result: 'La chaîne bronze, silver, gold tourne de bout en bout, orchestrée dans dbt Cloud. Les tableaux de bord Power BI sur la couche gold sont en cours.',
    prev: { id: 'ecommerce', label: 'Entrepôt e-commerce' },
    next: { id: 'warriors', label: 'Golden State Warriors' }
  },

  {
    id: 'warriors',
    priority: 'major',
    navTitle: 'Golden State Warriors',
    ariaLabel: 'Étude de cas : cube OLAP des Golden State Warriors',
    card: {
      title: 'Golden State Warriors en cube OLAP',
      summary: 'Entrepôt MySQL, cube SSAS et requêtes MDX sur les matchs de la franchise.',
      tags: ['MySQL', 'SSAS', 'MDX', 'Power BI'],
      highlight: { value: '4 dimensions', detail: 'Cube SSAS et 5 requêtes MDX' },
      glyph: 'star'
    },
    hero: {
      title: 'Warriors en cube OLAP',
      lead: 'Un entrepôt MySQL, un cube SSAS et des tableaux de bord Power BI pour analyser les matchs des Golden State Warriors.',
      figures: [
        { value: '4', label: 'dimensions autour de fait_match' },
        { value: '5', label: 'requêtes MDX' }
      ],
      specs: [
        { label: 'Cadre', value: 'Projet BI' },
        { label: 'Outils', value: 'MySQL, DataGrip, SQL Server 2022, SSAS Multidimensional, MDX, Power BI, Excel' },
        { label: 'Livrables', value: 'Cube OLAP, tableaux de bord, régression Excel, rapport Word' }
      ]
    },
    start: 'Des fichiers CSV de matchs de la franchise, à transformer en entrepôt de données puis en cube interrogeable par adversaire, lieu, période et type de match.',
    diagram: {
      title: 'Le schéma en étoile',
      type: 'star',
      ariaLabel: 'Schéma en étoile : la table de faits fait_match reliée à dim_adversaire, dim_lieu, dim_temps et dim_type_match',
      fact: 'fait_match',
      dimensions: ['dim_adversaire', 'dim_lieu', 'dim_temps', 'dim_type_match']
    },
    builtTitle: "Ce que j'ai construit",
    steps: [
      {
        title: 'Préparer',
        text: 'Imports CSV, formules Excel au séparateur point-virgule, dédoublonnage et gestion des contraintes de clés étrangères dans MySQL.'
      },
      {
        title: 'Modéliser',
        text: 'Schéma en étoile dans la base `entrepot_gsw`, travaillée dans DataGrip.'
      },
      {
        title: 'Construire le cube',
        text: 'Cube SSAS Multidimensional sur SQL Server 2022.'
      },
      {
        title: 'Interroger et restituer',
        text: "Des requêtes MDX, des tableaux de bord Power BI, une régression avec l'Analysis ToolPak d'Excel et un rapport Word généré par programme."
      }
    ],
    bugs: [
      {
        code: 'BIT / UnsignedInt',
        title: 'Un dépassement de type dans SSAS',
        text: 'Un dépassement lié aux types BIT et UnsignedInt dans SSAS, corrigé.'
      }
    ],
    result: 'Une chaîne BI de bout en bout, du fichier CSV au cube OLAP et aux tableaux de bord.',
    prev: { id: 'prets', label: 'Pipeline de prêts' },
    next: { id: 'soutra', label: 'Soutra Finance' }
  },

  {
    id: 'soutra',
    priority: 'compact',
    navTitle: 'Soutra Finance',
    ariaLabel: 'Étude de cas : Soutra Finance',
    card: {
      title: 'Soutra Finance',
      summary: "Comptes, crédits et échéanciers d'une microfinance, en transactions ACID sous Oracle.",
      tags: ['Spring Boot', 'Oracle XE', 'Power BI'],
      highlight: { value: 'ACID', detail: 'Comptes, Crédits, Échéanciers' },
      glyph: 'ledger'
    },
    hero: {
      title: 'Soutra Finance',
      lead: 'Une application de microfinance : comptes, crédits et échéanciers côté opérations, portefeuille de prêts côté direction.',
      figures: [
        { value: '2', label: 'portails : back-office et client' }
      ],
      specs: [
        { label: 'Cadre', value: 'Projet académique en équipe' },
        { label: 'Période', value: 'Mai à juillet 2026' },
        { label: 'Mon rôle', value: 'Backend, base Oracle, déploiement et tableaux de bord' },
        { label: 'Outils', value: 'Java, Spring Boot, Oracle XE, PL/SQL, Docker, Flyway, JWT, Power BI, DBeaver' }
      ]
    },
    start: "Une institution de microfinance gère des comptes, des crédits et leurs échéanciers. Une opération financière ne doit jamais s'arrêter à moitié, et la direction financière doit suivre son portefeuille de prêts.",
    diagram: {
      title: "L'architecture",
      type: 'flow',
      stages: [
        {
          name: 'Portails',
          items: ['Back-office', 'Portail client']
        },
        {
          name: 'API',
          via: 'Spring Boot',
          items: ['Authentification JWT', 'Menu filtré par rôle', 'Comptes, crédits, échéanciers']
        },
        {
          name: 'Base',
          via: 'Oracle XE',
          items: ['Conteneur Docker', 'Migrations Flyway', 'PL/SQL', 'Transactions ACID']
        },
        {
          name: 'Pilotage',
          via: 'Power BI',
          items: ['Portefeuille de prêts', 'KPI de la direction financière']
        }
      ]
    },
    builtTitle: "Ce que j'ai construit",
    steps: [
      {
        title: 'Le backend',
        text: "Architecture Spring Boot et serveur d'application pour les opérations sur les comptes, les crédits et les échéanciers."
      },
      {
        title: "L'intégrité",
        text: "Transactions ACID sous Oracle pour sécuriser les flux financiers, et corrections d'erreurs d'exécution PL/SQL."
      },
      {
        title: 'Une base partagée',
        text: 'Oracle XE dans Docker, migrations Flyway, export DDL et diagramme entité-association pour les coéquipiers.'
      },
      {
        title: 'La sécurité',
        text: "API protégée par JWT et menu latéral filtré selon le rôle de l'utilisateur."
      },
      {
        title: 'Le déploiement',
        text: 'Application installée sur plusieurs postes du réseau local, avec des IP statiques et des URLs de base corrigées dans le fichier `.env`.'
      },
      {
        title: 'Le pilotage',
        text: 'Tableaux de bord Power BI pour suivre le portefeuille de prêts et les KPI de la direction financière.'
      }
    ],
    bugs: [],
    result: "Une application qui couvre les opérations de microfinance et leur pilotage, déployée sur le réseau local de l'équipe.",
    prev: { id: 'warriors', label: 'Golden State Warriors' },
    next: { id: 'dataloop', label: 'DataLoop' }
  },

  {
    id: 'dataloop',
    priority: 'compact',
    navTitle: 'DataLoop',
    ariaLabel: 'Étude de cas : DataLoop',
    card: {
      title: 'DataLoop',
      summary: "Annotation collaborative de données en 3 jours de hackathon, à la tête d'une équipe de 5.",
      tags: ['Flutter', 'Spring Boot', 'API REST'],
      highlight: { value: '3 jours', detail: 'Équipe de 5, texte, image et audio' },
      glyph: 'loop'
    },
    hero: {
      title: 'DataLoop',
      lead: "Une plateforme d'annotation collaborative pour constituer des jeux de données dans les langues locales de Côte d'Ivoire.",
      figures: [
        { value: '3', label: 'jours de hackathon' },
        { value: '5', label: "personnes dans l'équipe" },
        { value: '3', label: 'formats : texte, image, audio' }
      ],
      specs: [
        { label: 'Cadre', value: 'Hackathon Data & IA, en bootcamp' },
        { label: 'Dates', value: 'Du 22 au 24 avril 2026' },
        { label: 'Mon rôle', value: "Chef de projet et développeur de l'API d'ingestion" },
        { label: 'Outils', value: 'Flutter, Java, Spring Boot, MySQL, API REST' }
      ]
    },
    start: "L'idée : faire contribuer des locuteurs du dioula, du baoulé ou du nouchi pour constituer des jeux de données d'entraînement, dans l'esprit d'une IA souveraine.",
    diagram: {
      title: 'La boucle',
      type: 'loop',
      ariaLabel: 'Boucle DataLoop : contributeurs, ingestion, annotation, consensus, jeux de données, puis retour aux contributeurs',
      center: 'DataLoop',
      nodes: [
        { title: 'Contributeurs', detail: 'application Flutter' },
        { title: 'Ingestion', detail: 'API REST : texte, image, audio' },
        { title: 'Annotation', detail: 'collaborative' },
        { title: 'Consensus', detail: 'filtre du bruit' },
        { title: 'Jeux de données', detail: 'labellisés et fiabilisés' }
      ]
    },
    builtTitle: "Ce que j'ai fait",
    steps: [
      {
        title: 'Piloter',
        text: "Pilotage de l'équipe projet pendant tout le hackathon."
      },
      {
        title: 'Ingérer',
        text: "Développement de l'API REST qui centralise les annotations multi-formats."
      },
      {
        title: 'Valider',
        text: 'Validation par consensus entre contributeurs pour filtrer le bruit et fiabiliser les données labellisées.'
      },
      {
        title: 'Trancher',
        text: 'Choix produit : vendre des jeux de données fiables plutôt que créer notre propre IA, avec la qualité de la base comme priorité.'
      }
    ],
    bugs: [],
    result: 'Un prototype (MVP) livré à la fin du hackathon.',
    prev: { id: 'soutra', label: 'Soutra Finance' },
    next: { id: 'flickr', label: 'Tags Flickr de Rennes' }
  },

  {
    id: 'flickr',
    priority: 'compact',
    navTitle: 'Tags Flickr de Rennes',
    ariaLabel: 'Étude de cas : text mining sur les tags Flickr de Rennes',
    card: {
      title: 'Ce que les tags Flickr disent de Rennes',
      summary: '434 itemsets fermés extraits sous KNIME, cluster par cluster.',
      tags: ['KNIME', 'Text Mining', 'Itemsets'],
      highlight: { value: '434', detail: 'itemsets fermés sur ~35 clusters' },
      glyph: 'clusters'
    },
    hero: {
      title: 'Les tags Flickr de Rennes',
      lead: 'Du texte brut aux itemsets fermés sous KNIME : décrire des zones de la ville à partir des mots que les photographes y associent.',
      figures: [
        { value: '2 635', label: 'photos environ' },
        { value: '35', label: 'clusters environ' },
        { value: '434', label: 'itemsets retenus' }
      ],
      specs: [
        { label: 'Cadre', value: 'Mini-projet de fouille de données, M2 MIAGE' },
        { label: 'Données', value: 'Tags, titre et cluster de chaque photo' },
        { label: 'Outils', value: 'KNIME 5.12, extension Itemset Mining' }
      ]
    },
    start: 'Des photos Flickr de Rennes, déjà regroupées en clusters géographiques. Il reste à dire ce qui caractérise chaque cluster, à partir des tags et des titres.',
    diagram: {
      title: 'Le workflow KNIME',
      type: 'knime',
      stages: [
        {
          name: 'Préparer',
          items: ['Row Filter', 'Column Filter', 'Column Merger', 'Strings to Document']
        },
        {
          name: 'Nettoyer',
          items: [
            'Punctuation Erasure',
            'N Chars Filter (3)',
            'Number Filter',
            'Case Converter',
            'Stop Word Filter (français)',
            'Snowball Stemmer (français)'
          ]
        },
        {
          name: 'Représenter',
          items: ['Bag of Words Creator', 'Document Vector', 'Category to Class', 'Create Bit Vector']
        },
        {
          name: 'Fouiller',
          items: [
            'Group Loop Start',
            'Item Set Finder (Borgelt, itemsets fermés, support 10 %)',
            'Loop End'
          ]
        }
      ]
    },
    builtTitle: "Ce que j'ai construit",
    steps: [
      {
        title: 'Fusionner',
        text: 'Les tags et le titre de chaque photo sont fusionnés dans une colonne `tags_title`, puis convertis en documents.'
      },
      {
        title: 'Nettoyer',
        text: 'Ponctuation, nombres et mots de moins de 3 caractères supprimés, casse unifiée, mots vides français retirés, racinisation Snowball.'
      },
      {
        title: 'Représenter',
        text: 'Sac de mots, vecteurs de documents, puis vecteurs binaires pour la fouille.'
      },
      {
        title: 'Fouiller par cluster',
        text: 'Une boucle par cluster lance Item Set Finder en mode fermé, avec un support minimum de 10 %.'
      },
      {
        title: 'Filtrer',
        text: "Seuls les itemsets avec un support d'au moins 5 sont gardés."
      },
      {
        title: 'Documenter',
        text: 'Un rapport détaille le paramétrage de chaque node, à partir de `workflow.knime` et des fichiers `settings.xml`.'
      }
    ],
    bugs: [],
    result: 'Chaque zone de Rennes décrite par ses combinaisons de mots fréquentes, cluster par cluster.',
    prev: { id: 'dataloop', label: 'DataLoop' },
    next: { id: 'ecommerce', label: 'Entrepôt e-commerce' }
  }
];
