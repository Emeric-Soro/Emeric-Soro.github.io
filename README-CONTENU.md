# Guide d'édition du contenu | Portfolio Eméric Soro

Tous les textes affichés sur le site sont regroupés dans le dossier `content/`. Vous n'avez pas besoin de modifier `index.html`, le CSS ou les scripts de rendu pour mettre à jour une date, un projet ou une compétence.

## Quel fichier ouvrir ?

| Vous voulez modifier… | Fichier à éditer |
| --- | --- |
| Nom, accroche, disponibilité de stage, schéma médaillon, méthode de travail, bandeau labo, liens de contact, date de mise à jour | `content/site.js` |
| Une des 6 études de cas (chiffres, outils, étapes, architecture, problèmes rencontrés, résultat) | `content/projects.js` |
| Une entrée du labo ou ajouter un nouveau travail court | `content/labo.js` |
| La chronologie MIAGE / stage, la boîte à outils, les langues ou les loisirs | `content/parcours.js` |

## Conventions simples

- **Texte en police code** : entourez un nom de table, de job ou de commande d'accents graves, par exemple `` `FACT_SALE` `` ou `` `upper(postal_code)` ``. Le site le met automatiquement en `<code>`.
- **Métadonnées SEO** (titre de l'onglet et aperçu LinkedIn/Open Graph) : si vous changez la disponibilité de stage ou le résumé global, mettez aussi à jour les balises `<meta>` en haut de `index.html`.
- **Déploiement** : le site est 100 % statique (aucune compilation requise). Il fonctionne directement sur GitHub Pages ou en ouvrant `index.html` dans un navigateur.

## Structure du projet

- `index.html` : structure sémantique de la page, polices, favicon Strates Médaillon et chargement des modules.
- `content/` : données et textes uniquement.
- `styles/` : système de design séparé par rôle (`tokens.css`, `base.css`, `nav.css`, `layout.css`, `components.css`).
- `js/` : icônes vectorielles (`icons.js`), rendu DOM sécurisé (`render.js`), schéma médaillon interactif (`medallion.js`), navigation et navbar rétractable (`app.js`).
- `logos/` : fichiers sources de l'identité visuelle (Strates Médaillon et Ruban Soro).
