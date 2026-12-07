# Eméric Soro — Synthèse de Marque & 2 Finalistes Retenues

Ce document rassemble la synthèse d'identité extraite de [index.html](file:///c:/THEBLACK/Emeric/index.html) et les spécifications des deux logos retenus dans `c:/THEBLACK/Emeric/logos/`.

---

## 1. Brand Discovery (Faits vérifiés dans `index.html`)

- **Nom exact** : **Eméric Soro** (initiales **ES**, accent aigu sur le **É**).
- **Positionnement** : Étudiant en Master 2 MIAGE parcours Data & Business Intelligence à l'Université de Rennes (double diplomation avec l'Université Félix-Houphouët-Boigny, Côte d'Ivoire). En recherche d'un stage de fin d'études de 6 mois dès mars 2027.
- **Cœur de métier** : Pipelines Talend, Snowflake, dbt / dbt Cloud et Power BI, architecture médaillon (**Bronze → Silver → Gold**), tables de rejets explicites, modélisation dimensionnelle et cubes OLAP.
- **Métaphore du portfolio** : *"le verre comme couche de raffinage, la donnée brute traverse des plaques bronze, silver et gold ; une raffinerie de verre où les particules changent de couleur et où les rejets sont écartés"*.
- **Typographie du site** : `Syne` (titres display) + `Instrument Sans` (texte courant).

---

## 2. Les 2 Finalistes Retenues

Chaque dossier contient 6 fichiers prêts à l'emploi : `symbol.svg`, `mono-dark.svg`, `mono-light.svg`, `app-icon-dark.svg`, `app-icon-light.svg` (carré plein cadre non masqué conforme à Apple HIG) et `preview-512.png`.

| N° | Dossier | Nom & Type | Idée en une phrase | Palette sobre | Usage idéal |
|---|---|---|---|---|---|
| **01** | `01-strates-medaillon/` | **Strates Médaillon** · *Symbole architectural isométrique* | Trois strates isométriques à 30° séparées par des canaux d'air francs ; l'éclat détaché sur l'aile droite matérialise les lignes rejetées mises de côté. | `#B36A44` `#647E9C` `#C49A42` | Symbole métier principal, favicon, écho direct au hero animé du portfolio |
| **02** | `02-ruban-soro-v1/` | **Ruban Soro (v1)** · *Lettre-symbole S en double boucle* | Deux boucles jumelles en symétrie centrale à 180° séparées par un canal horizontal net évoquent un S architectural, le double flux ETL et la boucle DataLoop. | `#191A1F` `#B46642` | Monogramme personnel (Soro), avatar LinkedIn/GitHub, signature CV & header |

---

## 3. Palettes Sobres & Contrastes WCAG 2.1

### 01 — Strates Médaillon
| Rôle | Mode clair | Contraste sur `#FAF9F5` | Mode sombre (`app-icon-dark`) | Contraste sur `#131829` |
|---|---|---|---|---|
| Bronze mat | `#B36A44` | `3.94:1` | `#CB7F57` | `5.60:1` |
| Acier givré | `#647E9C` | `3.98:1` | `#8FA8C5` | `7.14:1` |
| Laiton doré | `#C49A42` | `2.48:1` (masse graphique) | `#DAB058` | `9.05:1` |

### 02 — Ruban Soro (v1)
| Rôle | Mode clair | Contraste sur `#FAF9F5` | Mode sombre (`app-icon-dark`) | Contraste sur `#151518` |
|---|---|---|---|---|
| Charbon | `#191A1F` | `16.49:1` | `#F0EFEA` | `15.86:1` |
| Terracotta minérale | `#B46642` | `4.05:1` | `#CC7E58` | `5.72:1` |

---

## 4. Contrôle Qualité (`logo-design` & `apple-design`)

- **Audit vectoriel (`svg_audit.py`)** : **100/100** sur les 2 fichiers `symbol.svg` — zéro `<text>`, zéro filtre, zéro raster, zéro trait non vectorisé, marges équilibrées sur `viewBox="0 0 256 256"`.
- **Conformité Apple HIG** :
  - `app-icons.md › Icon shape` : tuiles `app-icon-dark.svg` et `app-icon-light.svg` fournies en carré plein cadre non masqué (`256×256`), symbole centré à 72 % pour respecter la zone sûre.
  - `color.md › Inclusive color` : les deux marques conservent toute leur lisibilité en monochrome pur (`mono-dark.svg` et `mono-light.svg`).
- **Aperçus visuels** : [overview-2-finalistes.png](file:///c:/THEBLACK/Emeric/logos/overview-2-finalistes.png) et galerie interactive [index.html](file:///c:/THEBLACK/Emeric/logos/index.html).
