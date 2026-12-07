/* ==========================================================================
   LABO (travaux courts, veille, expérimentations)
   Ajoutez, modifiez ou réordonnez les entrées ci-dessous.
   Les filtres de catégorie en haut de la page se génèrent automatiquement.
   ========================================================================== */

window.PORTFOLIO_CONTENT = window.PORTFOLIO_CONTENT || {};

window.PORTFOLIO_CONTENT.labo = {
  title: 'Labo',
  ariaLabel: 'Labo',
  lead: 'Hadoop sur Google Cloud, Spark, PyTorch, Odoo, GitHub Actions et des exercices de modélisation : les travaux plus courts, hors études de cas.',
  listHeading: 'Travaux et expérimentations',
  items: [
    {
      category: 'Big Data',
      tone: 'steel',
      title: 'Cluster Hadoop sur Google Cloud',
      text: "En équipe de 3, un cluster multi-machines avec HDFS, YARN, Hive (metastore MySQL) et Mahout pour analyser la European Soccer Database. Ma part : l'authentification gcloud, la vérification de la réplication et la préparation de la démo."
    },
    {
      category: 'IA',
      tone: 'bronze',
      title: 'Deep learning avec PyTorch',
      text: 'Perceptron multicouche sur MNIST, puis un réseau convolutif (Conv2D 3x3, padding 1). FashionMNIST et CIFAR10 viennent ensuite.',
      status: 'Réseau convolutif en cours'
    },
    {
      category: 'Automatisation',
      tone: 'emerald',
      title: "Alerte d'annonces CROUS",
      text: "Fork d'un notifier open source, lancé toutes les 15 minutes par GitHub Actions : emails via SMTP, déduplication par fichier d'état JSON, sélecteurs de repli et capture de debug après un changement de la page de connexion."
    },
    {
      category: 'Big Data',
      tone: 'steel',
      title: 'Spark dans Docker',
      text: 'Un wordcount lancé avec `spark-submit` dans un conteneur, puis des requêtes Spark SQL dans Jupyter.',
      status: 'En cours'
    },
    {
      category: 'ERP',
      tone: 'gold',
      title: 'Odoo 19',
      text: "Scénarios d'entreprise de la vente jusqu'à la facture payée, champs et modèles ajoutés avec Odoo Studio, imports et exports de données."
    },
    {
      category: 'IA',
      tone: 'bronze',
      title: 'Data science',
      text: "Classification MNIST avec descripteurs HOG sous scikit-image, élagage d'arbres de décision avec `ccp_alpha`, programmation logique inductive en Prolog avec Aleph sur les problèmes de Bongard."
    },
    {
      category: 'Qualité',
      tone: 'crimson',
      title: 'Audit de documentation CheckMaster',
      text: "Correction des incohérences de la documentation d'un schéma MySQL de 71 tables."
    },
    {
      category: 'Modélisation',
      tone: 'gold',
      title: 'Modèles dimensionnels',
      text: 'Processus de prêt et de remboursement en étoile et en flocon, puis saisie des dépenses avec catégories et sous-catégories en flocon.'
    },
    {
      category: 'Modélisation',
      tone: 'gold',
      title: 'UML des réclamations',
      text: "Cas d'utilisation, classes, états-transitions, activités et séquences pour un système de gestion des réclamations."
    },
    {
      category: 'Analyse',
      tone: 'steel',
      title: 'Ingénierie des exigences',
      text: "Retrouver le besoin à l'origine d'Uber et d'Instagram, puis classer les parties prenantes dans une matrice de Mendelow. Pour Instagram : prendre une photo, la rendre belle et la partager avec ses proches."
    },
    {
      category: 'Veille',
      tone: 'slate',
      title: 'Veille IA et réglementation',
      text: "Bulletins factuels et sourcés pour une entreprise fictive de conformité IA, par exemple sur l'appel de l'ONU à encadrer l'IA."
    },
    {
      category: 'Veille',
      tone: 'slate',
      title: 'Data Warehouses et Data Lakes',
      text: "Veille active en équipe de 3 : quelle architecture pour quel cas d'usage, avec un axe IA et un axe gouvernance, en 13 diapositives."
    },
    {
      category: 'Algorithmique',
      tone: 'emerald',
      title: 'Exercices Java',
      text: 'Arbres binaires de recherche avec itérateur, parcours de graphes en largeur et en profondeur, composantes fortement connexes.'
    },
    {
      category: 'Oral',
      tone: 'bronze',
      title: 'Pitch PlayStation 3',
      text: "En anglais et en équipe, vendre la PS3 à l'E3 2006. Ma partie : les caractéristiques techniques."
    },
    {
      category: 'Produit',
      tone: 'crimson',
      title: 'SignLens',
      text: 'Une idée de lunettes de réalité augmentée qui sous-titrent la langue des signes, défendue en cours comme un produit qui mérite le CES.'
    },
    {
      category: 'Anglais',
      tone: 'gold',
      title: 'MEiMEL',
      text: "Projet en binôme pour pratiquer l'anglais au quotidien : discussions, stratégies d'échecs, séries en VO. Objectif : passer de B2 à C1."
    }
  ]
};
