/* ==========================================================================
   MOTEUR DE RENDU DOM SÉCURISÉ
   Lit les données dans window.PORTFOLIO_CONTENT et construit des éléments
   HTML sémantiques propres, sans innerHTML non contrôlé.
   ========================================================================== */

window.PORTFOLIO_RENDER = (function () {
  const SVG_NS = 'http://www.w3.org/2000/svg';

  function el(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v === null || v === undefined || v === false) continue;
      if (k === 'className') node.className = v;
      else if (k === 'text') node.textContent = v;
      else if (k === 'dataset') {
        for (const [dk, dv] of Object.entries(v)) {
          if (dv !== undefined && dv !== null) node.dataset[dk] = String(dv);
        }
      } else if (k === 'style') {
        for (const [sk, sv] of Object.entries(v)) {
          node.style.setProperty(sk, String(sv));
        }
      } else if (v === true) {
        node.setAttribute(k, '');
      } else {
        node.setAttribute(k, String(v));
      }
    }
    for (const child of children) {
      if (child === null || child === undefined || child === false) continue;
      if (typeof child === 'string') node.appendChild(document.createTextNode(child));
      else node.appendChild(child);
    }
    return node;
  }

  /* Insère un <wbr> après chaque underscore dans les identifiants SQL longs */
  function createCodeNode(codeText) {
    const code = document.createElement('code');
    const parts = codeText.split('_');
    parts.forEach((part, idx) => {
      if (idx > 0) {
        code.appendChild(document.createTextNode('_'));
        code.appendChild(document.createElement('wbr'));
      }
      code.appendChild(document.createTextNode(part));
    });
    return code;
  }

  /* Transforme `code` inline dans les textes en véritables éléments <code> */
  function appendRichText(parent, text) {
    const segments = String(text).split(/(`[^`]+`)/g);
    for (const seg of segments) {
      if (!seg) continue;
      if (seg.startsWith('`') && seg.endsWith('`') && seg.length > 2) {
        parent.appendChild(createCodeNode(seg.slice(1, -1)));
      } else {
        parent.appendChild(document.createTextNode(seg));
      }
    }
    return parent;
  }

  function richEl(tag, attrs, text) {
    const node = el(tag, attrs);
    return appendRichText(node, text);
  }

  /* ------------------------------------------------------------------------
     BANDEROLE DE DISPONIBILITÉ EN HAUT DE PAGE & RAPPEL DISCRET
     ------------------------------------------------------------------------ */
  function renderAvailabilityBanner(site) {
    const icons = window.PORTFOLIO_ICONS;
    return el(
      'button',
      {
        type: 'button',
        className: 'avail-banner-inner',
        dataset: { scroll: 'contact' }
      },
      [
        el('span', { className: 'avail-banner-lead' }, [
          el('span', { className: 'avail-banner-dot', 'aria-hidden': 'true' }),
          el('span', { className: 'avail-banner-text', text: site.home.availability })
        ]),
        el('span', { className: 'avail-banner-sep', 'aria-hidden': 'true' }),
        el('span', { className: 'avail-banner-loc', text: site.home.location }),
        el('span', { className: 'avail-banner-cta' }, [
          el('span', { text: site.home.secondaryCta }),
          icons.ui('arrowRight')
        ])
      ]
    );
  }

  function renderAvailabilityNote(site, extraClass = '') {
    const icons = window.PORTFOLIO_ICONS;
    return el('div', { className: `avail-inline${extraClass ? ' ' + extraClass : ''}` }, [
      el('span', { className: 'status-dot', 'aria-hidden': 'true' }),
      el('span', { text: site.home.availability }),
      el(
        'button',
        {
          type: 'button',
          className: 'avail-inline-action',
          dataset: { scroll: 'contact' }
        },
        [el('span', { text: site.home.secondaryCta }), icons.ui('arrowRight')]
      )
    ]);
  }

  /* ------------------------------------------------------------------------
     NAVBAR RÉTRACTABLE & TIROIR MOBILE
     ------------------------------------------------------------------------ */
  function renderHeader(site) {
    const icons = window.PORTFOLIO_ICONS;

    const brandLink = el(
      'a',
      {
        className: 'nav-brand',
        href: '#accueil',
        'aria-label': `${site.brand.fullName}, ${site.brand.homeLabel}`,
        dataset: { go: 'accueil' }
      },
      [
        icons.brandMark('nav-mark', false),
        el('span', { className: 'nav-brand-text', text: site.brand.fullName })
      ]
    );

    const mobileCtx = el('span', {
      className: 'nav-mobile-context',
      id: 'nav-mobile-context',
      text: site.brand.fullName
    });

    const navLinks = el(
      'nav',
      { className: 'nav-links', 'aria-label': 'Navigation principale' },
      site.nav.map((item) => {
        if (item.isAction) {
          return el('button', {
            type: 'button',
            className: 'nav-link is-contact',
            text: item.label,
            dataset: { scroll: item.scroll }
          });
        }
        return el('a', {
          className: 'nav-link',
          href: `#${item.view}`,
          text: item.label,
          dataset: { go: item.view, scroll: item.scroll || null }
        });
      })
    );

    const themeBtn = el(
      'button',
      {
        type: 'button',
        className: 'icon-btn',
        id: 'theme-toggle',
        'aria-label': site.ui.themeToDark
      },
      [icons.ui('moon')]
    );

    const menuBtn = el(
      'button',
      {
        type: 'button',
        className: 'nav-menu-btn',
        id: 'mobile-menu-open',
        'aria-label': site.ui.openMenu,
        'aria-expanded': 'false',
        'aria-controls': 'mobile-drawer'
      },
      [
        el('span', { className: 'nav-menu-btn-label', text: site.ui.menuLabel }),
        icons.ui('menu')
      ]
    );

    const actions = el('div', { className: 'nav-actions' }, [themeBtn, menuBtn]);

    const shell = el('div', { className: 'nav-shell' }, [
      brandLink,
      mobileCtx,
      navLinks,
      actions
    ]);

    return shell;
  }

  function renderMobileDrawer(site) {
    const icons = window.PORTFOLIO_ICONS;

    const backdrop = el('div', {
      className: 'mobile-drawer-backdrop',
      id: 'mobile-drawer-backdrop',
      'aria-hidden': 'true'
    });

    const closeBtn = el(
      'button',
      {
        type: 'button',
        className: 'icon-btn',
        id: 'mobile-menu-close',
        'aria-label': site.ui.closeMenu
      },
      [icons.ui('close')]
    );

    const head = el('div', { className: 'mobile-drawer-head' }, [
      el('span', { className: 'mobile-drawer-brand' }, [
        icons.brandMark('nav-mark', false),
        el('span', { text: site.brand.fullName })
      ]),
      closeBtn
    ]);

    const navItems = [
      { label: site.brand.homeLabel, view: 'accueil' },
      ...site.nav
    ];

    const nav = el(
      'nav',
      { className: 'mobile-drawer-nav', 'aria-label': 'Navigation mobile' },
      navItems.map((item) => {
        if (item.isAction) {
          return el(
            'button',
            {
              type: 'button',
              className: 'mobile-drawer-link',
              dataset: { scroll: item.scroll, closeDrawer: 'true' }
            },
            [el('span', { text: item.label }), icons.ui('chevronRight')]
          );
        }
        return el(
          'a',
          {
            className: 'mobile-drawer-link',
            href: `#${item.view}`,
            dataset: {
              go: item.view,
              scroll: item.scroll || null,
              closeDrawer: 'true'
            }
          },
          [el('span', { text: item.label }), icons.ui('chevronRight')]
        );
      })
    );

    const foot = el('div', { className: 'mobile-drawer-foot' }, [
      el('p', { className: 'mobile-drawer-status' }, [
        el('span', { className: 'status-dot', 'aria-hidden': 'true' }),
        el('span', { text: site.home.availability })
      ]),
      el('a', {
        className: 'mobile-drawer-email',
        href: `mailto:${site.contact.email}`,
        text: site.contact.email
      })
    ]);

    const drawer = el(
      'aside',
      {
        className: 'mobile-drawer',
        id: 'mobile-drawer',
        role: 'dialog',
        'aria-modal': 'true',
        'aria-label': 'Navigation principale',
        hidden: true
      },
      [head, nav, foot]
    );

    return { backdrop, drawer };
  }

  /* ------------------------------------------------------------------------
     SCHÉMA MÉDAILLON INTERACTIF (Hero)
     ------------------------------------------------------------------------ */
  function buildRefinerySvg(med) {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '-12 0 384 320');
    svg.setAttribute('class', 'refinery-svg');
    svg.setAttribute('aria-hidden', 'true');

    const guide = document.createElementNS(SVG_NS, 'path');
    guide.setAttribute('d', 'M180 42 V288 M228 160 H298');
    guide.setAttribute('stroke', 'var(--rule-strong)');
    guide.setAttribute('stroke-width', '1.2');
    guide.setAttribute('stroke-dasharray', '3 5');
    guide.setAttribute('fill', 'none');
    svg.appendChild(guide);

    const layers = [
      {
        id: 'gold',
        fill: 'var(--gold)',
        stroke: 'var(--bg)',
        d: 'M72 204 Q72 197 78 200.5 L174 256 Q180 259.5 186 256 L282 200.5 Q288 197 288 204 L288 221 Q288 228 282 231.5 L186 286 Q180 289.5 174 286 L78 231.5 Q72 228 72 221 Z',
        label: { x: 46, y: 242, text: 'Gold', anchor: 'end' }
      },
      {
        id: 'silver',
        fill: 'var(--silver)',
        stroke: 'var(--bg)',
        d: 'M72 150 Q72 143 78 146.5 L174 202 Q180 205.5 186 202 L226 179 Q230 176.5 230 181.5 L230 202 Q230 207 226 209.5 L186 232.5 Q180 236 174 232.5 L78 177.5 Q72 174 72 167 Z',
        label: { x: 46, y: 178, text: 'Silver', anchor: 'end' }
      },
      {
        id: 'rejets',
        fill: 'var(--reject)',
        stroke: 'var(--bg)',
        d: 'M252 166 Q252 161 256.5 158.5 L286 141.5 Q290 139 290 144 L290 165 Q290 170 286 172.5 L256.5 189.5 Q252 192 252 187 Z',
        label: { x: 302, y: 163, text: 'Rejets', anchor: 'start' }
      },
      {
        id: 'bronze',
        fill: 'var(--bronze)',
        stroke: 'var(--bg)',
        d: 'M173 65 Q180 61 187 65 L282 120 Q289 124 282 128 L187 183 Q180 187 173 183 L78 128 Q71 124 78 120 Z',
        label: { x: 46, y: 118, text: 'Bronze', anchor: 'end' }
      }
    ];

    for (const layer of layers) {
      const g = document.createElementNS(SVG_NS, 'g');
      g.setAttribute('class', 'refinery-layer');
      g.dataset.layer = layer.id;

      const path = document.createElementNS(SVG_NS, 'path');
      path.setAttribute('d', layer.d);
      path.setAttribute('fill', layer.fill);
      path.setAttribute('stroke', layer.stroke);
      path.setAttribute('stroke-width', '2.5');
      path.setAttribute('stroke-linejoin', 'round');
      g.appendChild(path);

      const txt = document.createElementNS(SVG_NS, 'text');
      txt.setAttribute('x', String(layer.label.x));
      txt.setAttribute('y', String(layer.label.y));
      txt.setAttribute('text-anchor', layer.label.anchor);
      txt.setAttribute('font-family', 'var(--font-display)');
      txt.setAttribute('font-size', '13');
      txt.setAttribute('font-weight', '700');
      txt.setAttribute('fill', 'var(--ink-2)');
      txt.textContent = layer.label.text;
      g.appendChild(txt);

      svg.appendChild(g);
    }

    return svg;
  }

  /* ------------------------------------------------------------------------
     VISUELS ANIMÉS SUR MESURE POUR CHAQUE CARD D'ÉTUDE DE CAS
     ------------------------------------------------------------------------ */
  function svgEl(tag, attrs = {}, children = []) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
    for (const c of children) node.appendChild(c);
    return node;
  }

  function renderCaseVisual(proj) {
    const g = proj.card.glyph;

    if (g === 'strata') {
      const svg = svgEl('svg', { viewBox: '24 18 312 224', class: 'vis-strata', 'aria-hidden': 'true' }, [
        svgEl('line', { x1: 180, y1: 24, x2: 180, y2: 232, stroke: 'rgba(242,245,249,0.18)', 'stroke-width': 1.2, 'stroke-dasharray': '3 5' }),
        svgEl('circle', { class: 'vs-pulse vs-p1', cx: 174, cy: 52, r: 3.2, fill: '#CB7F57' }),
        svgEl('circle', { class: 'vs-pulse vs-p2', cx: 186, cy: 52, r: 2.8, fill: '#8FA8C5' }),
        svgEl('circle', { class: 'vs-pulse vs-p3', cx: 180, cy: 52, r: 3.2, fill: '#DAB058' }),
        svgEl('g', { class: 'vs-layer vs-gold' }, [
          svgEl('path', {
            d: 'M78 152 Q78 146 84 149 L174 201 Q180 204.5 186 201 L276 149 Q282 146 282 152 L282 168 Q282 174 276 177.5 L186 229 Q180 232.5 174 229 L84 177.5 Q78 174 78 168 Z',
            fill: '#DAB058'
          })
        ]),
        svgEl('g', { class: 'vs-layer vs-silver' }, [
          svgEl('path', {
            d: 'M78 106 Q78 100 84 103 L174 155 Q180 158.5 186 155 L224 133 Q228 130.5 228 135 L228 154 Q228 158.5 224 161 L186 183 Q180 186.5 174 183 L84 131 Q78 128 78 122 Z',
            fill: '#8FA8C5'
          })
        ]),
        svgEl('g', { class: 'vs-layer vs-rejets' }, [
          svgEl('path', {
            d: 'M246 120 Q246 115.5 250 113 L278 97 Q282 94.5 282 99 L282 119 Q282 123.5 278 126 L250 142 Q246 144.5 246 140 Z',
            fill: '#E47482'
          })
        ]),
        svgEl('g', { class: 'vs-layer vs-bronze' }, [
          svgEl('path', {
            d: 'M174 34 Q180 30.5 186 34 L276 86 Q282 89.5 276 93 L186 145 Q180 148.5 174 145 L84 93 Q78 89.5 84 86 Z',
            fill: '#CB7F57'
          })
        ])
      ]);
      return el('div', { className: 'case-stage' }, [svg]);
    }

    if (g === 'metric') {
      return el('div', { className: 'case-stage' }, [
        el('div', { className: 'vis-metric' }, [
          el('div', { className: 'vis-metric-row' }, [
            el('strong', { className: 'vis-metric-num', text: proj.card.highlight.value }),
            el('span', { className: 'vis-metric-cap', text: proj.card.highlight.detail })
          ]),
          el('span', { className: 'vis-track', 'aria-hidden': 'true' }, [
            el('i', { className: 'vt-br' }),
            el('i', { className: 'vt-si' }),
            el('i', { className: 'vt-go' })
          ])
        ])
      ]);
    }

    if (g === 'star') {
      const svg = svgEl('svg', { viewBox: '0 0 240 104', class: 'vis-star', 'aria-hidden': 'true' }, [
        svgEl('path', { class: 'st-edge st-e1', pathLength: 1, d: 'M120 52L34 18', fill: 'none' }),
        svgEl('path', { class: 'st-edge st-e2', pathLength: 1, d: 'M120 52L206 18', fill: 'none' }),
        svgEl('path', { class: 'st-edge st-e3', pathLength: 1, d: 'M120 52L34 86', fill: 'none' }),
        svgEl('path', { class: 'st-edge st-e4', pathLength: 1, d: 'M120 52L206 86', fill: 'none' }),
        svgEl('circle', { class: 'st-dim', cx: 34, cy: 18, r: 8.5 }),
        svgEl('circle', { class: 'st-dim', cx: 206, cy: 18, r: 8.5 }),
        svgEl('circle', { class: 'st-dim', cx: 34, cy: 86, r: 8.5 }),
        svgEl('circle', { class: 'st-dim', cx: 206, cy: 86, r: 8.5 }),
        svgEl('circle', { class: 'st-fact', cx: 120, cy: 52, r: 14 })
      ]);
      return el('div', { className: 'case-stage' }, [svg]);
    }

    if (g === 'ledger') {
      const rows = ['Comptes', 'Crédits', 'Échéanciers'].map((label) =>
        el('li', {}, [
          el('span', { text: label }),
          svgEl('svg', { viewBox: '0 0 20 20', fill: 'none', 'aria-hidden': 'true' }, [
            svgEl('path', {
              pathLength: 1,
              d: 'M4 10.5l4 4 8-9',
              stroke: 'currentColor',
              'stroke-width': 2.2,
              'stroke-linecap': 'round',
              'stroke-linejoin': 'round'
            })
          ])
        ])
      );
      return el('div', { className: 'case-stage' }, [
        el('ul', { className: 'vis-ledger', 'aria-hidden': 'true' }, rows)
      ]);
    }

    if (g === 'loop') {
      const makeMini = (paths) =>
        svgEl(
          'svg',
          { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' },
          paths.map((spec) => svgEl(spec.t, spec.a))
        );

      const n1 = el('span', { className: 'vis-loop-node vis-loop-n1' }, [
        makeMini([{ t: 'path', a: { d: 'M5 7h14M5 12h14M5 17h9' } }])
      ]);
      const n2 = el('span', { className: 'vis-loop-node vis-loop-n2' }, [
        makeMini([
          { t: 'rect', a: { x: 3, y: 5, width: 18, height: 14, rx: 2 } },
          { t: 'path', a: { d: 'M3 16l5-5 4 4 3-3 6 6' } }
        ])
      ]);
      const n3 = el('span', { className: 'vis-loop-node vis-loop-n3' }, [
        makeMini([{ t: 'path', a: { d: 'M4 10v4M8 7v10M12 4v16M16 8v8M20 11v2' } }])
      ]);
      const core = svgEl('svg', { viewBox: '0 0 20 20', fill: 'none', class: 'vis-loop-core' }, [
        svgEl('path', { d: 'M4 10.5l4 4 8-9', stroke: 'currentColor', 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })
      ]);

      return el('div', { className: 'case-stage' }, [
        el('div', { className: 'vis-loop', 'aria-hidden': 'true' }, [
          el('span', { className: 'vis-loop-ring' }),
          el('div', { className: 'vis-loop-orbit' }, [n1, n2, n3]),
          core
        ])
      ]);
    }

    /* clusters (Flickr) */
    const clusters = [
      { cls: 'cl-1', pts: [[30, 28], [41, 24], [36, 37], [25, 40], [47, 34]] },
      { cls: 'cl-2', pts: [[102, 19], [114, 21], [108, 31], [120, 29], [97, 29]] },
      { cls: 'cl-focus', pts: [[172, 34], [184, 36], [178, 48], [189, 46], [167, 45], [180, 25]] },
      { cls: 'cl-4', pts: [[62, 82], [75, 80], [69, 92], [82, 90], [56, 93]] },
      { cls: 'cl-5', pts: [[144, 82], [158, 84], [150, 95], [164, 93], [139, 92]] }
    ];
    const svg = svgEl('svg', { viewBox: '0 0 218 112', class: 'vis-clusters', 'aria-hidden': 'true' }, [
      svgEl('circle', { class: 'cl-ring', cx: 179, cy: 38, r: 22 }),
      ...clusters.map((c) =>
        svgEl(
          'g',
          { class: c.cls },
          c.pts.map(([cx, cy]) => svgEl('circle', { cx, cy, r: 3.3 }))
        )
      )
    ]);
    return el('div', { className: 'case-stage' }, [svg]);
  }

  /* ------------------------------------------------------------------------
     VUE ACCUEIL
     ------------------------------------------------------------------------ */
  function renderHome(site, projects) {
    const icons = window.PORTFOLIO_ICONS;
    const h = site.home;

    /* 1. Hero (sans sur-titre : la disponibilité est portée par la banderole haute) */
    const heroLeft = el('div', {}, [
      el('h1', { className: 'hero-name', tabindex: '-1' }, [
        el('span', { text: site.brand.firstName }),
        el('span', { text: site.brand.lastName })
      ]),
      el('p', { className: 'hero-lead', text: h.lead }),
      el('div', { className: 'hero-actions' }, [
        el(
          'a',
          {
            className: 'btn btn-primary',
            href: '#accueil',
            dataset: { go: 'accueil', scroll: 'work' }
          },
          [el('span', { text: h.primaryCta }), icons.ui('arrowRight')]
        ),
        el('button', {
          type: 'button',
          className: 'btn btn-ghost',
          text: h.secondaryCta,
          dataset: { scroll: 'contact' }
        })
      ]),
      el('p', { className: 'hero-where', text: h.location })
    ]);

    const refineryStage = el(
      'div',
      {
        className: 'refinery-stage',
        id: 'refinery-stage',
        role: 'img',
        'aria-label': h.medallion.ariaLabel
      },
      [
        el('canvas', { className: 'refinery-canvas', id: 'refinery-canvas', 'aria-hidden': 'true' }),
        el('span', { className: 'refinery-io refinery-io-top', 'aria-hidden': 'true' }, [
          icons.ui('table'),
          el('span', { text: h.medallion.sourceLabel })
        ]),
        buildRefinerySvg(h.medallion),
        el('span', { className: 'refinery-io refinery-io-bottom', 'aria-hidden': 'true' }, [
          icons.ui('bars'),
          el('span', { text: h.medallion.outputLabel })
        ]),
        el(
          'button',
          {
            type: 'button',
            className: 'refinery-pause',
            id: 'refinery-pause',
            'aria-label': site.ui.pauseAnimation,
            'aria-pressed': 'false'
          },
          [icons.ui('pause')]
        )
      ]
    );

    const legend = el(
      'div',
      { className: 'refinery-legend', id: 'refinery-legend' },
      h.medallion.layers.map((layer) =>
        el(
          'button',
          {
            type: 'button',
            className: 'legend-item',
            'aria-pressed': 'false',
            dataset: { layerBtn: layer.id }
          },
          [
            el('span', { className: `legend-swatch is-${layer.id}`, 'aria-hidden': 'true' }),
            el('span', { className: 'legend-copy' }, [
              el('strong', { text: layer.name }),
              el('span', { text: layer.detail })
            ])
          ]
        )
      )
    );

    const heroRight = el('div', { className: 'refinery' }, [refineryStage, legend]);

    const heroBand = el('section', { className: 'hero-band', 'aria-label': 'Présentation' }, [
      el('div', { className: 'wrap hero-grid' }, [heroLeft, heroRight])
    ]);

    /* 2. Études de cas (Grille bento immersive ordonnée par priorité) */
    const projectTiles = projects.map((proj, idx) => {
      const tier = proj.priority || 'compact';
      return el(
        'a',
        {
          className: `case-tile is-${tier}`,
          href: `#${proj.id}`,
          dataset: { go: proj.id },
          style: { '--tile-idx': String(idx) }
        },
        [
          el('div', { className: 'case-surface' }, [
            renderCaseVisual(proj),
            el('div', { className: 'case-copy' }, [
              el('h3', { text: proj.card.title }),
              el('p', { text: proj.card.summary }),
              el('div', { className: 'case-foot' }, [
                el(
                  'p',
                  { className: 'case-tags' },
                  proj.card.tags.map((t) => el('span', { text: t }))
                ),
                el('span', { className: 'case-cta' }, [
                  el('span', { className: 'case-cta-label', text: site.ui.readCaseStudy }),
                  icons.ui('arrowRight')
                ])
              ])
            ])
          ])
        ]
      );
    });

    const workBand = el('section', { className: 'band', id: 'work', 'aria-labelledby': 'h-work' }, [
      el('div', { className: 'wrap' }, [
        el('div', { className: 'section-head' }, [
          el('h2', { id: 'h-work', text: h.workSection.title }),
          el('p', { text: h.workSection.intro })
        ]),
        el('div', { className: 'case-bento', id: 'case-bento' }, projectTiles)
      ])
    ]);

    /* 3. Ma façon de travailler (Bandeau tonal plein cadre, zéro cards) */
    const methodBand = el('section', { className: 'band band-alt', 'aria-labelledby': 'h-method' }, [
      el('div', { className: 'wrap method-layout' }, [
        el('div', { className: 'method-sticky' }, [
          el('h2', { id: 'h-method', text: h.methodSection.title })
        ]),
        el(
          'div',
          { className: 'method-grid' },
          h.methodSection.items.map((item) =>
            el('article', { className: 'method-item' }, [
              icons.ui(item.icon, 'method-icon'),
              el('h3', { text: item.title }),
              richEl('p', {}, item.text)
            ])
          )
        )
      ])
    ]);

    /* 4. Teaser Labo (ouvert sans carte) */
    const labTeaserBand = el('section', { className: 'band band-compact', 'aria-labelledby': 'h-lab-teaser' }, [
      el('div', { className: 'wrap teaser-row' }, [
        el('div', {}, [
          el('h2', { id: 'h-lab-teaser', text: h.labTeaser.title }),
          el('p', { text: h.labTeaser.text })
        ]),
        el(
          'a',
          {
            className: 'btn btn-primary',
            href: '#labo',
            dataset: { go: 'labo' }
          },
          [el('span', { text: h.labTeaser.cta }), icons.ui('arrowRight')]
        )
      ])
    ]);

    return el('div', { className: 'view-stage', dataset: { currentView: 'accueil' } }, [
      heroBand,
      workBand,
      methodBand,
      labTeaserBand
    ]);
  }

  /* ------------------------------------------------------------------------
     DIAGRAMMES D'ÉTUDES DE CAS (interactifs, incrustés, lisibles desktop & mobile)
     ------------------------------------------------------------------------ */
  const ARCH_TOOL_MATCHERS = [
    { id: 'talend', re: /\btalend\b/i, file: 'talend.svg' },
    { id: 'dbt', re: /\bdbt\b/i, file: 'dbt-icon.svg' },
    { id: 'snowflake', re: /\bsnowflake\b/i, file: 'snowflake-icon.svg' },
    { id: 'powerbi', re: /power\s*bi/i, file: 'microsoft-power-bi.svg' },
    { id: 'spring', re: /spring\s*boot/i, file: 'spring-icon.svg' },
    { id: 'oracle', re: /\boracle\b/i, file: 'oracle.svg', wide: true },
    { id: 'docker', re: /\bdocker\b/i, file: 'docker-icon.svg' },
    { id: 'flyway', re: /\bflyway\b/i, file: 'flyway.svg' },
    { id: 'knime', re: /\bknime\b/i, file: 'knime.svg' },
    { id: 'flutter', re: /\bflutter\b/i, file: 'flutter-icon.svg' },
    { id: 'mysql', re: /\bmysql\b/i, file: 'mysql-icon.svg' },
    { id: 'postgresql', re: /\bpostgres/i, file: 'postgresql.svg' },
    { id: 'gitlab', re: /\bgitlab\b/i, file: 'gitlab-icon.svg' },
    { id: 'github', re: /\bgithub\b/i, file: 'github-icon.svg', ink: true },
    { id: 'datagrip', re: /\bdatagrip\b/i, file: 'datagrip.svg' },
    { id: 'dbeaver', re: /\bdbeaver\b/i, file: 'dbeaver.svg', ink: true },
    { id: 'excel', re: /\bexcel\b/i, file: 'excel.svg' },
    { id: 'java', re: /\bjava\b/i, file: 'java.svg' },
    { id: 'python', re: /\bpython\b/i, file: 'python.svg' },
    { id: 'sql', re: /\bsql\b|pl\/sql/i, file: 'sql.svg' }
  ];

  function matchArchTool(text) {
    if (!text) return null;
    for (const m of ARCH_TOOL_MATCHERS) {
      if (m.re.test(text)) return m;
    }
    return null;
  }

  function makeArchToolIcon(meta) {
    return el('span', { className: `arch-tool-plate${meta.wide ? ' is-wide' : ''}`, 'aria-hidden': 'true' }, [
      el('img', {
        className: `arch-tool-img${meta.ink ? ' is-ink-mark' : ''}`,
        src: `assets/icons/tools/${meta.file}`,
        alt: '',
        width: meta.wide ? '22' : '16',
        height: '16',
        loading: 'lazy',
        decoding: 'async'
      })
    ]);
  }

  function isPureCodeItem(str) {
    const t = String(str).trim();
    return t.length > 2 && t.startsWith('`') && t.endsWith('`') && t.indexOf('`', 1) === t.length - 1;
  }

  function isRejectItem(str) {
    return /rejected|rejet[ée]e?s?/i.test(String(str));
  }

  function isSourceItem(str) {
    return /\bcsv\b|tables de la plateforme/i.test(String(str));
  }

  function renderDiagram(diagram) {
    const icons = window.PORTFOLIO_ICONS;

    if (diagram.type === 'flow' || diagram.type === 'knime') {
      const isKnime = diagram.type === 'knime';
      let stepCounter = 0;

      /* Mini-carte haute du flux : vue d'ensemble cliquable en un coup d'œil */
      const minimapItems = [];
      if (isKnime) {
        minimapItems.push(
          el('span', { className: 'arch-minimap-brand', 'aria-hidden': 'true' }, [
            makeArchToolIcon({ file: 'knime.svg' })
          ])
        );
      }

      diagram.stages.forEach((stage, sIdx) => {
        const toneClass = stage.tone ? ` is-${stage.tone}` : '';
        minimapItems.push(
          el(
            'button',
            {
              type: 'button',
              className: `arch-step-pill${toneClass}`,
              'aria-pressed': 'false',
              'aria-label': `Mettre en évidence l'étape ${sIdx + 1} : ${stage.name}`,
              dataset: { archStep: String(sIdx) }
            },
            [
              el('span', { className: 'arch-step-dot', 'aria-hidden': 'true' }),
              el('span', { className: 'arch-step-num tabular', text: `0${sIdx + 1}` }),
              el('span', { className: 'arch-step-name', text: stage.name })
            ]
          )
        );
        if (sIdx < diagram.stages.length - 1) {
          minimapItems.push(icons.ui('chevronRight', 'arch-minimap-sep'));
        }
      });

      const minimap = el(
        'div',
        {
          className: 'arch-minimap',
          role: 'group',
          'aria-label': "Étapes de l'architecture"
        },
        minimapItems
      );

      /* Couches horizontales reliées par une colonne vertébrale de flux continu */
      const tiers = el(
        'ol',
        { className: 'arch-tiers' },
        diagram.stages.map((stage, sIdx) => {
          const isLast = sIdx === diagram.stages.length - 1;
          const toneClass = stage.tone ? ` is-${stage.tone}` : '';
          const viaTool = matchArchTool(stage.via);

          const spine = el('div', { className: 'arch-spine', 'aria-hidden': 'true' }, [
            el('span', { className: 'arch-spine-node tabular', text: `0${sIdx + 1}` }),
            !isLast
              ? el('span', { className: 'arch-spine-track' }, [
                  el('span', { className: 'arch-spine-stem' }),
                  icons.ui('arrowDown', 'arch-spine-arrow')
                ])
              : null
          ]);

          const viaChip = stage.via
            ? el('span', { className: 'arch-via-chip' }, [
                viaTool ? makeArchToolIcon(viaTool) : null,
                el('span', { text: stage.via })
              ])
            : null;

          const tierMeta = el('div', { className: 'arch-tier-meta' }, [
            el(
              'button',
              {
                type: 'button',
                className: 'arch-tier-trigger',
                'aria-pressed': 'false',
                dataset: { archStep: String(sIdx) }
              },
              [
                el('span', { className: 'arch-tier-title', text: stage.name }),
                viaChip
              ]
            )
          ]);

          let bodyContent;
          if (isKnime) {
            const hasClusterLoop = stage.items.some((it) => /loop start/i.test(it));
            const chain = el(
              'ul',
              { className: 'arch-knime-chain' },
              stage.items.map((itemText, iIdx) => {
                const isLoopEdge = /loop/i.test(itemText);
                return el(
                  'li',
                  {
                    className: `arch-knime-item${isLoopEdge ? ' is-loop-edge' : ''}`,
                    style: { '--step-idx': String(stepCounter++) }
                  },
                  [
                    el('span', { className: 'arch-knime-chip' }, [
                      el('span', { className: 'arch-knime-port', 'aria-hidden': 'true' }),
                      richEl('span', { className: 'arch-knime-label' }, itemText)
                    ]),
                    iIdx < stage.items.length - 1
                      ? icons.ui('arrowRight', 'arch-knime-next')
                      : null
                  ]
                );
              })
            );

            bodyContent = hasClusterLoop
              ? el('div', { className: 'arch-knime-loop-wrap' }, [
                  el('span', { className: 'arch-knime-loop-badge', 'aria-hidden': 'true' }, [
                    icons.ui('restart')
                  ]),
                  chain
                ])
              : chain;
          } else {
            bodyContent = el(
              'ul',
              { className: 'arch-item-list' },
              stage.items.map((itemText) => {
                const pureCode = isPureCodeItem(itemText);
                const reject = isRejectItem(itemText);
                const itemTool = matchArchTool(itemText);
                const showToolIcon = Boolean(itemTool && (!viaTool || itemTool.id !== viaTool.id));
                const showSourceIcon = !showToolIcon && !pureCode && !reject && isSourceItem(itemText);

                let cue;
                if (showToolIcon) {
                  cue = makeArchToolIcon(itemTool);
                } else if (showSourceIcon) {
                  cue = icons.ui('table', 'arch-node-svg');
                } else {
                  cue = el('span', { className: 'arch-node-dot', 'aria-hidden': 'true' });
                }

                const labelNode = pureCode
                  ? el('span', { className: 'arch-node-code' }, [
                      createCodeNode(String(itemText).trim().slice(1, -1))
                    ])
                  : richEl('span', { className: 'arch-node-text' }, itemText);

                return el(
                  'li',
                  {
                    className: `arch-node${pureCode ? ' is-pure-code' : ''}${reject ? ' is-reject' : ''}${showToolIcon ? ' has-tool' : ''}`
                  },
                  [cue, labelNode]
                );
              })
            );
          }

          const tierBody = el('div', { className: 'arch-tier-body' }, [bodyContent]);

          return el(
            'li',
            {
              className: `arch-tier${toneClass}${isLast ? ' is-last' : ''}`,
              dataset: { archTier: String(sIdx) }
            },
            [spine, tierMeta, tierBody]
          );
        })
      );

      return el(
        'div',
        {
          className: `arch-pipeline${isKnime ? ' is-knime' : ''}`,
          dataset: {
            archInteractive: 'pipeline',
            anim: isKnime ? 'true' : null
          }
        },
        [minimap, tiers]
      );
    }

    if (diagram.type === 'star') {
      const svg = document.createElementNS(SVG_NS, 'svg');
      svg.setAttribute('viewBox', '0 0 900 300');
      svg.setAttribute('preserveAspectRatio', 'none');
      svg.setAttribute('class', 'star-edges');
      svg.setAttribute('aria-hidden', 'true');

      const edgePaths = [
        'M 318 150 H 291 V 54 H 264',
        'M 582 150 H 609 V 54 H 636',
        'M 318 150 H 291 V 246 H 264',
        'M 582 150 H 609 V 246 H 636'
      ];
      edgePaths.forEach((d, idx) => {
        const path = document.createElementNS(SVG_NS, 'path');
        path.setAttribute('d', d);
        path.setAttribute('fill', 'none');
        path.setAttribute('vector-effect', 'non-scaling-stroke');
        path.setAttribute('class', 'star-edge');
        path.dataset.starEdge = String(idx);
        svg.appendChild(path);
      });

      const legend = el('div', { className: 'star-legend', 'aria-hidden': 'true' }, [
        el('span', { className: 'star-legend-item' }, [
          el('span', { className: 'star-swatch is-fact' }),
          el('span', { text: 'Table de faits' })
        ]),
        el('span', { className: 'star-legend-item' }, [
          el('span', { className: 'star-swatch is-dim' }),
          el('span', { text: 'Dimensions' })
        ]),
        el('span', { className: 'star-legend-card tabular', text: '1 : N' })
      ]);

      const factBtn = el(
        'button',
        {
          type: 'button',
          className: 'star-table is-fact',
          'aria-pressed': 'false',
          dataset: { starNode: 'fact' }
        },
        [
          el('span', { className: 'star-table-head', 'aria-hidden': 'true' }, [
            el('span', { className: 'star-role', text: 'FAIT' }),
            el('span', { className: 'star-card-tag tabular', text: 'N' })
          ]),
          el('strong', { className: 'star-table-name', text: diagram.fact })
        ]
      );

      const dimBtns = diagram.dimensions.map((dimName, idx) =>
        el(
          'button',
          {
            type: 'button',
            className: `star-table is-dim star-d${idx + 1}`,
            'aria-pressed': 'false',
            dataset: { starNode: String(idx) }
          },
          [
            el('span', { className: 'star-table-head', 'aria-hidden': 'true' }, [
              el('span', { className: 'star-role', text: 'DIM' }),
              el('span', { className: 'star-card-tag tabular', text: '1' })
            ]),
            el('span', { className: 'star-table-name', text: dimName })
          ]
        )
      );

      return el(
        'div',
        {
          className: 'star-blueprint',
          dataset: { archInteractive: 'star' }
        },
        [
          legend,
          el(
            'div',
            { className: 'star-canvas', role: 'group', 'aria-label': diagram.ariaLabel },
            [svg, factBtn, ...dimBtns]
          )
        ]
      );
    }

    if (diagram.type === 'loop') {
      const stepDirs = ['arrowRight', 'arrowRight', 'arrowDown', 'arrowLeft', 'arrowUp'];
      const stepNodes = diagram.nodes.map((n, idx) => {
        const toolMeta = matchArchTool(n.detail);
        return el(
          'button',
          {
            type: 'button',
            className: `loop-node loop-s${idx + 1}`,
            'aria-pressed': 'false',
            dataset: { loopStep: String(idx) }
          },
          [
            el('span', { className: 'loop-node-head' }, [
              el('span', { className: 'loop-node-num tabular', text: `0${idx + 1}` }),
              toolMeta ? makeArchToolIcon(toolMeta) : null,
              icons.ui(stepDirs[idx] || 'arrowRight', 'loop-node-dir')
            ]),
            el('strong', { className: 'loop-node-title', text: n.title }),
            el('span', { className: 'loop-node-detail', text: n.detail })
          ]
        );
      });

      const bridge = el('div', { className: 'loop-bridge', 'aria-hidden': 'true' }, [
        el('span', { className: 'loop-leg loop-leg-return' }, [
          icons.ui('arrowUp', 'loop-leg-arrow'),
          el('span', { className: 'loop-leg-line' })
        ]),
        el('span', { className: 'loop-hub' }, [
          icons.ui('restart', 'loop-hub-icon'),
          el('span', { className: 'loop-hub-name', text: diagram.center }),
          el('span', {
            className: 'loop-hub-cycle',
            text: `${diagram.nodes[diagram.nodes.length - 1].title} → ${diagram.nodes[0].title}`
          })
        ]),
        el('span', { className: 'loop-leg loop-leg-turn' }, [
          el('span', { className: 'loop-leg-line' }),
          icons.ui('arrowDown', 'loop-leg-arrow')
        ])
      ]);

      return el(
        'div',
        {
          className: 'loop-circuit',
          role: 'group',
          'aria-label': diagram.ariaLabel,
          dataset: { archInteractive: 'loop' }
        },
        [...stepNodes, bridge]
      );
    }

    return null;
  }

  /* ------------------------------------------------------------------------
     VUE ÉTUDE DE CAS
     ------------------------------------------------------------------------ */
  function renderCaseStudy(site, proj) {
    const icons = window.PORTFOLIO_ICONS;

    const backLink = el(
      'a',
      {
        className: 'back-link',
        href: '#accueil',
        dataset: { go: 'accueil', scroll: 'work' }
      },
      [icons.ui('arrowLeft'), el('span', { text: site.ui.allCaseStudies })]
    );

    const figures = el(
      'div',
      { className: 'cs-figures' },
      proj.hero.figures.map((f) =>
        el('div', { className: 'cs-figure' }, [
          el('strong', { text: f.value }),
          el('span', { text: f.label })
        ])
      )
    );

    const specs = el(
      'dl',
      { className: 'cs-specs' },
      proj.hero.specs.map((s) => {
        const isToolsRow = s.label === 'Outils';
        if (isToolsRow) {
          const toolTokens = String(s.value)
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean);
          const chips = el(
            'ul',
            { className: 'cs-tools-list' },
            toolTokens.map((toolName) => {
              const meta = matchArchTool(toolName);
              if (meta) {
                return el('li', { className: 'cs-tool-chip is-brand' }, [
                  makeArchToolIcon(meta),
                  el('span', { text: toolName })
                ]);
              }
              return el('li', { className: 'cs-tool-chip is-concept' }, [
                el('span', { className: 'tool-concept-dot', 'aria-hidden': 'true' }),
                el('span', { text: toolName })
              ]);
            })
          );
          return el('div', { className: 'cs-spec-row is-tools' }, [
            el('dt', { text: s.label }),
            el('dd', {}, [chips])
          ]);
        }
        return el('div', { className: 'cs-spec-row' }, [
          el('dt', { text: s.label }),
          el('dd', { text: s.value })
        ]);
      })
    );

    const topSection = el('section', { className: 'cs-top', 'aria-label': proj.ariaLabel }, [
      el('div', { className: 'wrap' }, [
        backLink,
        el('div', { className: 'cs-hero-grid' }, [
          el('div', {}, [
            el('h1', { tabindex: '-1', text: proj.hero.title }),
            el('p', { className: 'cs-lead', text: proj.hero.lead }),
            figures
          ]),
          specs
        ])
      ])
    ]);

    const startSection = el('section', { className: 'band band-compact' }, [
      el('div', { className: 'wrap cs-prose-block' }, [
        el('h2', { text: site.ui.caseStudyStart }),
        richEl('p', { className: 'cs-prose' }, proj.start)
      ])
    ]);

    const diagramSection = el('section', { className: 'band band-alt' }, [
      el('div', { className: 'wrap' }, [
        el('h2', { className: 'diagram-heading', text: proj.diagram.title }),
        renderDiagram(proj.diagram)
      ])
    ]);

    const builtSection = el('section', { className: 'band' }, [
      el('div', { className: 'wrap' }, [
        el('h2', { className: 'diagram-heading', text: proj.builtTitle }),
        el(
          'ol',
          { className: 'build-steps' },
          proj.steps.map((step) =>
            el('li', { className: 'build-step' }, [
              el('h3', { text: step.title }),
              richEl('p', {}, step.text)
            ])
          )
        )
      ])
    ]);

    const sections = [topSection, startSection, diagramSection, builtSection];

    if (proj.bugs && proj.bugs.length > 0) {
      const bugsSection = el('section', { className: 'band band-compact' }, [
        el('div', { className: 'wrap' }, [
          el('h2', { className: 'diagram-heading', text: site.ui.caseStudyBugs }),
          el(
            'div',
            { className: 'incident-grid' },
            proj.bugs.map((bug) =>
              el('article', { className: 'incident-item' }, [
                bug.code ? el('span', { className: 'incident-code', text: bug.code }) : null,
                el('h3', { text: bug.title }),
                richEl('p', {}, bug.text)
              ])
            )
          )
        ])
      ]);
      sections.push(bugsSection);
    }

    const resultSection = el('section', { className: 'result-band' }, [
      el('div', { className: 'wrap result-grid' }, [
        el('h2', { text: site.ui.caseStudyResult }),
        el('div', { className: 'result-body' }, [
          richEl('p', {}, proj.result),
          renderAvailabilityNote(site, 'result-avail')
        ])
      ])
    ]);

    const pager = el('div', { className: 'wrap' }, [
      el('nav', { className: 'study-pager', 'aria-label': 'Autres études de cas' }, [
        el(
          'a',
          { className: 'pager-link is-prev', href: `#${proj.prev.id}`, dataset: { go: proj.prev.id, dir: 'prev' } },
          [
            el('span', { className: 'pager-dir' }, [
              icons.ui('arrowLeft'),
              el('span', { text: site.ui.previousStudy })
            ]),
            el('span', { className: 'pager-title', text: proj.prev.label })
          ]
        ),
        el(
          'a',
          { className: 'pager-link is-next', href: `#${proj.next.id}`, dataset: { go: proj.next.id, dir: 'next' } },
          [
            el('span', { className: 'pager-dir' }, [
              el('span', { text: site.ui.nextStudy }),
              icons.ui('arrowRight')
            ]),
            el('span', { className: 'pager-title', text: proj.next.label })
          ]
        )
      ])
    ]);

    sections.push(resultSection, pager);

    return el('div', { className: 'view-stage', dataset: { currentView: proj.id } }, sections);
  }

  /* ------------------------------------------------------------------------
     VUE LABO (Catalogue filtrable sans cards, hiérarchie h1 → h2 → h3 valide)
     ------------------------------------------------------------------------ */
  function renderLabEntries(site, labo, activeCategory = 'Tous') {
    const visibleItems =
      activeCategory === site.ui.allCategories
        ? labo.items
        : labo.items.filter((item) => item.category === activeCategory);

    return visibleItems.map((item) =>
      el('article', { className: 'lab-entry' }, [
        el('div', { className: 'lab-meta' }, [
          el('span', { className: 'lab-cat' }, [
            el('span', { className: `lab-cat-dot tone-${item.tone}`, 'aria-hidden': 'true' }),
            el('span', { text: item.category })
          ]),
          item.status ? el('span', { className: 'lab-status', text: item.status }) : null
        ]),
        el('h3', { text: item.title }),
        richEl('p', {}, item.text)
      ])
    );
  }

  function renderLabo(site, labo, activeCategory = 'Tous') {
    const categories = [
      site.ui.allCategories,
      ...Array.from(new Set(labo.items.map((item) => item.category)))
    ];

    const header = el('section', { className: 'page-header', 'aria-label': labo.ariaLabel }, [
      el('div', { className: 'wrap page-header-grid' }, [
        el('h1', { tabindex: '-1', text: labo.title }),
        el('p', { text: labo.lead })
      ])
    ]);

    const filterBar = el(
      'div',
      { className: 'filter-bar', role: 'group', 'aria-label': 'Filtrer les travaux par catégorie' },
      categories.map((cat) =>
        el('button', {
          type: 'button',
          className: 'filter-btn',
          text: cat,
          'aria-pressed': cat === activeCategory ? 'true' : 'false',
          dataset: { labFilter: cat }
        })
      )
    );

    const directory = el(
      'div',
      { className: 'lab-directory', id: 'lab-directory' },
      renderLabEntries(site, labo, activeCategory)
    );

    const liveStatus = el('p', {
      className: 'sr-only',
      id: 'lab-filter-status',
      'aria-live': 'polite'
    });

    const catalogSection = el('section', { className: 'band band-compact', 'aria-labelledby': 'h-lab-list' }, [
      el('div', { className: 'wrap' }, [
        el('h2', { className: 'sr-only', id: 'h-lab-list', text: labo.listHeading }),
        filterBar,
        liveStatus,
        directory
      ])
    ]);

    return el('div', { className: 'view-stage', dataset: { currentView: 'labo' } }, [
      header,
      catalogSection
    ]);
  }

  function buildToolboxContent(parcours, activeToolProject = 'all') {
    const icons = window.PORTFOLIO_ICONS;
    const tb = parcours.toolbox;
    const visibleGroups =
      activeToolProject === 'all'
        ? tb.groups
        : tb.groups.filter((g) => (g.projects || []).includes(activeToolProject));

    function renderToolGroup(grp) {
      const toolItems = grp.tools.map((toolName) => {
        const meta = tb.toolIcons && tb.toolIcons[toolName];
        if (meta && meta.file) {
          const plateCls = `tool-icon-plate${meta.lightPlate ? ' is-light-plate' : ''}${meta.wide ? ' is-wide' : ''}`;
          const imgCls = `tool-icon-img${meta.ink ? ' is-ink-mark' : ''}`;
          return el('li', { className: 'tool-item is-brand' }, [
            el('span', { className: plateCls, 'aria-hidden': 'true' }, [
              el('img', {
                className: imgCls,
                src: `assets/icons/tools/${meta.file}`,
                alt: '',
                width: meta.wide ? '24' : '18',
                height: '18',
                loading: 'lazy',
                decoding: 'async'
              })
            ]),
            el('span', { className: 'tool-name', text: toolName })
          ]);
        }
        return el('li', { className: 'tool-item is-concept' }, [
          el('span', { className: 'tool-concept-dot', 'aria-hidden': 'true' }),
          el('span', { className: 'tool-name', text: toolName })
        ]);
      });

      const seenP = el('p', { className: 'toolbox-seen' }, [
        el('span', { className: 'toolbox-seen-prefix', text: grp.seenPrefix.trim() })
      ]);
      for (const part of grp.seenParts) {
        if (part.view) {
          seenP.appendChild(
            el(
              'a',
              {
                className: `toolbox-proof-link${part.view === activeToolProject ? ' is-match' : ''}`,
                href: `#${part.view}`,
                dataset: { go: part.view }
              },
              [el('span', { text: part.label }), icons.ui('arrowUpRight')]
            )
          );
        } else {
          const cleanText = part.text.trim();
          if (cleanText && cleanText !== ',' && cleanText !== 'et') {
            seenP.appendChild(el('span', { className: 'toolbox-seen-sep', text: cleanText }));
          }
        }
      }

      return el('article', { className: 'toolbox-group' }, [
        el('div', { className: 'toolbox-group-head' }, [
          el('h3', { className: 'toolbox-group-title' }, [
            grp.accent
              ? el('span', { className: `toolbox-accent-dot accent-${grp.accent}`, 'aria-hidden': 'true' })
              : null,
            el('span', { text: grp.title })
          ]),
          el('span', { className: 'toolbox-group-count tabular', text: `${grp.tools.length}` })
        ]),
        el('ul', { className: 'toolbox-tool-list' }, toolItems),
        seenP
      ]);
    }

    const jumpEl =
      activeToolProject !== 'all'
        ? el(
            'a',
            {
              className: 'toolbox-jump',
              href: `#${activeToolProject}`,
              dataset: { go: activeToolProject }
            },
            [
              el('span', {
                text:
                  activeToolProject === 'labo'
                    ? tb.openLabLabel
                    : `${tb.openProjectLabel} : ${
                        (tb.projectFilters.find((f) => f.id === activeToolProject) || {}).label || ''
                      }`
              }),
              icons.ui('arrowRight')
            ]
          )
        : null;

    const pillarBlocks =
      activeToolProject === 'all'
        ? tb.pillars.map((pillar) => {
            const pGroups = visibleGroups.filter((g) => g.pillar === pillar.id);
            return el('div', { className: 'toolbox-pillar' }, [
              el('p', { className: 'toolbox-pillar-title', text: pillar.label }),
              el('div', { className: 'toolbox-grid' }, pGroups.map(renderToolGroup))
            ]);
          })
        : [el('div', { className: 'toolbox-grid' }, visibleGroups.map(renderToolGroup))];

    return { jumpEl, pillarBlocks, count: visibleGroups.length };
  }

  /* ------------------------------------------------------------------------
     VUE PARCOURS (Chronologie éditoriale, boîte à outils, langues & loisirs)
     ------------------------------------------------------------------------ */
  function renderParcours(site, parcours, activeToolProject = 'all') {
    const tb = parcours.toolbox;
    const header = el('section', { className: 'page-header', 'aria-label': parcours.ariaLabel }, [
      el('div', { className: 'wrap page-header-grid' }, [
        el('h1', { tabindex: '-1', text: parcours.title }),
        el('p', { text: parcours.lead })
      ])
    ]);

    const timeline = el('section', { className: 'band band-compact', 'aria-labelledby': 'h-timeline' }, [
      el('div', { className: 'wrap' }, [
        el('h2', { className: 'sr-only', id: 'h-timeline', text: parcours.timelineHeading }),
        el(
          'ol',
          { className: 'timeline-list' },
          parcours.timeline.map((step) =>
            el('li', { className: `timeline-item${step.current ? ' is-current' : ''}` }, [
              el('p', { className: 'timeline-period' }, [
                el('span', { className: 'timeline-dot', 'aria-hidden': 'true' }),
                el('span', { text: step.period })
              ]),
              el('div', { className: 'timeline-content' }, [
                el('h3', { text: step.title }),
                el('p', { className: 'timeline-place', text: step.place }),
                step.bullets
                  ? el(
                      'ul',
                      { className: 'timeline-bullets' },
                      step.bullets.map((b) => el('li', { text: b }))
                    )
                  : null,
                step.current ? renderAvailabilityNote(site, 'timeline-avail') : null
              ])
            ])
          )
        )
      ])
    ]);

    const { jumpEl, pillarBlocks } = buildToolboxContent(parcours, activeToolProject);

    const projectFilterBar = el(
      'div',
      {
        className: 'toolbox-controls',
        role: 'group',
        'aria-label': tb.filterLabel
      },
      [
        el(
          'div',
          { className: 'filter-bar toolbox-filter-bar' },
          tb.projectFilters.map((f) => {
            const count =
              f.id === 'all'
                ? tb.groups.length
                : tb.groups.filter((g) => (g.projects || []).includes(f.id)).length;
            return el(
              'button',
              {
                type: 'button',
                className: 'filter-btn',
                'aria-pressed': f.id === activeToolProject ? 'true' : 'false',
                dataset: { toolFilter: f.id }
              },
              [
                el('span', { text: f.label }),
                el('span', { className: 'filter-count', text: String(count) })
              ]
            );
          })
        ),
        el('div', { id: 'toolbox-jump-slot', className: 'toolbox-jump-slot' }, jumpEl ? [jumpEl] : [])
      ]
    );

    const toolbox = el('section', { className: 'band band-alt', 'aria-labelledby': 'h-toolbox' }, [
      el('div', { className: 'wrap' }, [
        el('div', { className: 'section-head' }, [
          el('h2', { id: 'h-toolbox', text: tb.title }),
          el('p', { text: tb.intro })
        ]),
        projectFilterBar,
        el('p', { className: 'sr-only', id: 'toolbox-filter-status', 'aria-live': 'polite' }),
        el('div', { id: 'toolbox-groups-root' }, pillarBlocks),
        el('p', { className: 'toolbox-trademark', text: tb.trademarkNote })
      ])
    ]);

    const extras = el('section', { className: 'band band-compact', 'aria-labelledby': 'h-extras' }, [
      el('div', { className: 'wrap' }, [
        el('h2', { className: 'sr-only', id: 'h-extras', text: parcours.extras.heading }),
        el('div', { className: 'extras-grid' }, [
          el('article', { className: 'extras-col' }, [
            el('h3', { text: parcours.extras.languages.title }),
            ...parcours.extras.languages.lines.map((line) => el('p', { text: line }))
          ]),
          el('article', { className: 'extras-col' }, [
            el('h3', { text: parcours.extras.offscreen.title }),
            ...parcours.extras.offscreen.lines.map((line) => el('p', { text: line }))
          ])
        ])
      ])
    ]);

    return el('div', { className: 'view-stage', dataset: { currentView: 'parcours' } }, [
      header,
      timeline,
      toolbox,
      extras
    ]);
  }

  /* ------------------------------------------------------------------------
     PIED DE PAGE CONTACT (bande sombre ancrée, zéro cartes imbriquées)
     ------------------------------------------------------------------------ */
  function renderFooter(site) {
    const icons = window.PORTFOLIO_ICONS;
    const c = site.contact;

    const rows = c.links.map((item) => {
      const linkAttrs = {
        className: 'contact-link',
        href: item.href,
        text: item.display
      };
      if (item.external) {
        linkAttrs.target = '_blank';
        linkAttrs.rel = 'noopener noreferrer';
      }

      const rightControl = item.copyable
        ? el(
            'button',
            {
              type: 'button',
              className: 'contact-copy-btn',
              id: 'copy-email-btn'
            },
            [icons.ui('copy'), el('span', { id: 'copy-email-label', text: site.ui.copyEmail })]
          )
        : icons.ui('arrowUpRight', 'contact-ext-icon');

      return el('div', { className: 'contact-row' }, [
        el('div', { className: 'contact-meta' }, [
          el('span', { className: 'contact-label', text: item.label }),
          el('a', linkAttrs)
        ]),
        rightControl
      ]);
    });

    return el('div', { className: 'wrap' }, [
      el('div', { className: 'contact-grid' }, [
        el('div', { className: 'contact-lead' }, [
          icons.brandMark('contact-brand-mark', true),
          el('h2', { text: c.heading }),
          el('p', { className: 'contact-avail' }, [
            el('span', { className: 'avail-banner-dot', 'aria-hidden': 'true' }),
            el('span', { text: site.home.location })
          ])
        ]),
        el('div', { className: 'contact-list' }, rows)
      ]),
      el('p', {
        className: 'sr-only',
        id: 'copy-live-status',
        'aria-live': 'polite'
      }),
      el('div', { className: 'footer-colophon' }, [
        el('span', { text: c.footerLeft }),
        el('span', { text: c.footerRight })
      ])
    ]);
  }

  return {
    renderAvailabilityBanner,
    renderHeader,
    renderMobileDrawer,
    renderHome,
    renderCaseStudy,
    renderLabo,
    renderLabEntries,
    renderParcours,
    buildToolboxContent,
    renderFooter
  };
})();
