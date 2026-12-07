/* ==========================================================================
   SYSTÈME DE MOUVEMENT ERGONOMIQUE (GSAP + ScrollTrigger + Lenis)
   - Défilement fluide Lenis piloté exclusivement par le ticker GSAP.
   - Barre de progression de lecture fine + indicateur actif glissant navbar.
   - Révélations éditoriales calibrées par vue, encapsulées dans gsap.context()
     avec nettoyage strict à chaque changement de route (zéro fuite mémoire).
   - Animations ergonomiques utiles : compteurs tabulaires (>= 10), dessin des
     connecteurs d'architecture, tilt retenu (±2.2°), aimantation discrète
     sur les actions clés, et réorganisation animée des filtres sur place.
   - Zéro blocage sans JS (animations actives indépendamment du réglage OS).
   ========================================================================== */

window.PORTFOLIO_MOTION = (function () {
  let lenis = null;
  let initialized = false;
  let scrollLockDepth = 0;
  let viewCtx = null;
  let enterTl = null;
  let footerCtx = null;
  let progressBar = null;
  let navPill = null;
  let navLinksEl = null;
  let onScrollHook = null;

  function isFinePointer() {
    return window.matchMedia('(pointer: fine)').matches && window.matchMedia('(hover: hover)').matches;
  }

  function formatSpacedInt(n) {
    return Math.round(n)
      .toString()
      .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }

  /* Compteur tabulaire sobre uniquement pour les grandeurs >= 10 (ex: 17 294, 200 000, 434) */
  function attachCountUp(el, triggerOpts) {
    const gsap = window.gsap;
    if (!gsap || !el) return;
    const raw = (el.textContent || '').trim();
    if (!/^\d[\d\s\u00A0]*$/.test(raw)) return;
    const target = parseInt(raw.replace(/[\s\u00A0]+/g, ''), 10);
    if (!Number.isFinite(target) || target < 10) return;

    const obj = { val: Math.round(target * 0.25) };
    const tweenCfg = {
      val: target,
      duration: target >= 10000 ? 1.05 : 0.78,
      ease: 'power3.out',
      onUpdate: () => {
        el.textContent = formatSpacedInt(obj.val);
      },
      onComplete: () => {
        el.textContent = raw;
      }
    };

    if (triggerOpts) {
      tweenCfg.scrollTrigger = triggerOpts;
    }

    return gsap.to(obj, tweenCfg);
  }

  function updateReadingProgress() {
    if (!progressBar) return;
    const doc = document.documentElement;
    const maxScroll = Math.max(0, doc.scrollHeight - window.innerHeight);
    const y = lenis ? lenis.scroll : window.scrollY || doc.scrollTop || 0;
    const ratio = maxScroll > 20 ? Math.min(1, Math.max(0, y / maxScroll)) : 0;
    progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    progressBar.parentElement.dataset.visible = maxScroll > 140 && ratio > 0.008 ? 'true' : 'false';
  }

  function mountReadingProgress() {
    if (progressBar) return;
    const track = document.createElement('div');
    track.className = 'scroll-progress-track';
    track.setAttribute('aria-hidden', 'true');
    track.dataset.visible = 'false';

    progressBar = document.createElement('span');
    progressBar.className = 'scroll-progress-bar';
    track.appendChild(progressBar);
    document.body.appendChild(track);
  }

  /* Indicateur actif glissant sous le lien courant de la navbar desktop */
  function mountNavIndicator() {
    navLinksEl = document.querySelector('.nav-links');
    if (!navLinksEl) return;
    navPill = navLinksEl.querySelector('.nav-active-pill');
    if (!navPill) {
      navPill = document.createElement('span');
      navPill.className = 'nav-active-pill';
      navPill.setAttribute('aria-hidden', 'true');
      navLinksEl.insertBefore(navPill, navLinksEl.firstChild);
    }

    /* Les liens changent de taille (chargement des polices, repli de la navbar,
       redimensionnement) : on recale la pastille à chaque changement réel. */
    if (!navResizeObserver && 'ResizeObserver' in window) {
      let queued = 0;
      navResizeObserver = new ResizeObserver(() => {
        if (queued) return;
        queued = requestAnimationFrame(() => {
          queued = 0;
          syncNavIndicator(true);
        });
      });
      navResizeObserver.observe(navLinksEl);
      navLinksEl.querySelectorAll('.nav-link').forEach((link) => navResizeObserver.observe(link));
    }
  }

  let navResizeObserver = null;

  function syncNavIndicator(immediate = false) {
    if (navLinksEl && !navLinksEl.isConnected) {
      if (navResizeObserver) navResizeObserver.disconnect();
      navResizeObserver = null;
      navLinksEl = null;
      navPill = null;
    }
    if (!navLinksEl || !navPill) mountNavIndicator();
    if (!navLinksEl || !navPill) return;

    const currentLink = navLinksEl.querySelector('.nav-link[aria-current="page"]:not(.is-contact)');
    const gsap = window.gsap;

    if (!currentLink || window.innerWidth < 768) {
      if (gsap && !immediate) {
        gsap.to(navPill, { opacity: 0, duration: 0.2, ease: 'power2.out' });
      } else {
        navPill.style.opacity = '0';
      }
      return;
    }

    const x = currentLink.offsetLeft;
    const w = currentLink.offsetWidth;

    if (gsap && !immediate) {
      gsap.to(navPill, {
        x,
        width: w,
        opacity: 1,
        duration: 0.36,
        ease: 'power3.out',
        overwrite: 'auto'
      });
    } else {
      if (gsap) gsap.set(navPill, { x, width: w, opacity: 1 });
      else {
        navPill.style.transform = `translateX(${x}px)`;
        navPill.style.width = `${w}px`;
        navPill.style.opacity = '1';
      }
    }
  }

  /* Aimantation discrète (<= 6 px, pointeur fin desktop uniquement) */
  function bindMagnetic(root, selector, strength = 0.16) {
    const gsap = window.gsap;
    if (!gsap || !isFinePointer()) return [];

    const cleanups = [];
    root.querySelectorAll(selector).forEach((el) => {
      if (el.dataset.magneticBound === 'true') return;
      el.dataset.magneticBound = 'true';

      const xTo = gsap.quickTo(el, 'x', { duration: 0.38, ease: 'power3.out' });
      const yTo = gsap.quickTo(el, 'y', { duration: 0.38, ease: 'power3.out' });

      const onMove = (e) => {
        const rect = el.getBoundingClientRect();
        const dx = (e.clientX - rect.left - rect.width / 2) * strength;
        const dy = (e.clientY - rect.top - rect.height / 2) * strength;
        const max = 6;
        xTo(Math.max(-max, Math.min(max, dx)));
        yTo(Math.max(-max, Math.min(max, dy)));
      };

      const reset = () => {
        xTo(0);
        yTo(0);
      };

      el.addEventListener('pointermove', onMove, { passive: true });
      el.addEventListener('pointerleave', reset, { passive: true });
      el.addEventListener('pointerdown', reset, { passive: true });

      cleanups.push(() => {
        el.removeEventListener('pointermove', onMove);
        el.removeEventListener('pointerleave', reset);
        el.removeEventListener('pointerdown', reset);
        delete el.dataset.magneticBound;
        gsap.set(el, { clearProps: 'x,y' });
      });
    });

    return cleanups;
  }

  /* Tilt architectural très mesuré (±2.2° max) sur les cartes d'études de cas */
  function bindCardTilt(bentoEl) {
    const gsap = window.gsap;
    if (!gsap || !bentoEl || !isFinePointer()) return [];

    const cleanups = [];
    bentoEl.querySelectorAll('.case-tile').forEach((tile) => {
      const surface = tile.querySelector('.case-surface');
      if (!surface) return;

      const rxTo = gsap.quickTo(surface, 'rotationX', { duration: 0.48, ease: 'power3.out' });
      const ryTo = gsap.quickTo(surface, 'rotationY', { duration: 0.48, ease: 'power3.out' });

      const onMove = (e) => {
        const rect = tile.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        rxTo(-ny * 4.2);
        ryTo(nx * 4.2);
      };

      const onLeave = () => {
        rxTo(0);
        ryTo(0);
      };

      tile.addEventListener('pointermove', onMove, { passive: true });
      tile.addEventListener('pointerleave', onLeave, { passive: true });

      cleanups.push(() => {
        tile.removeEventListener('pointermove', onMove);
        tile.removeEventListener('pointerleave', onLeave);
        gsap.set(surface, { clearProps: 'rotationX,rotationY,transformPerspective' });
      });
    });

    return cleanups;
  }

  function init(options = {}) {
    if (initialized) return;
    initialized = true;
    onScrollHook = typeof options.onScroll === 'function' ? options.onScroll : null;

    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    const LenisCtor = window.Lenis;

    mountReadingProgress();
    mountNavIndicator();

    if (gsap && ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
      gsap.defaults({ ease: 'power3.out', duration: 0.8 });
      ScrollTrigger.config({ ignoreMobileResize: true });
    }

    if (gsap && ScrollTrigger) {
      document.documentElement.classList.add('has-motion');

      if (LenisCtor) {
        lenis = new LenisCtor({
          lerp: 0.088,
          smoothWheel: true,
          wheelMultiplier: 0.92,
          touchMultiplier: 1.4,
          anchors: false
        });

        lenis.on('scroll', () => {
          ScrollTrigger.update();
          updateReadingProgress();
          if (onScrollHook) onScrollHook();
        });

        gsap.ticker.add((time) => {
          lenis.raf(time * 1000);
        });
        gsap.ticker.lagSmoothing(0);
      } else {
        window.addEventListener(
          'scroll',
          () => {
            updateReadingProgress();
            if (onScrollHook) onScrollHook();
          },
          { passive: true }
        );
      }

      /* Aimantation sobre sur le CTA contact de la navbar et le bouton copier du footer */
      bindMagnetic(document, '.nav-link.is-contact, .contact-copy-btn', 0.14);

      /* Révélation éditoriale du pied de page contact */
      const footerEl = document.getElementById('contact');
      if (footerEl) {
        footerCtx = gsap.context(() => {
          const leadItems = footerEl.querySelectorAll('.contact-lead > *');
          const rows = footerEl.querySelectorAll('.contact-row');

          if (leadItems.length) {
            gsap.from(leadItems, {
              y: 22,
              autoAlpha: 0,
              duration: 0.72,
              stagger: 0.08,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: footerEl,
                start: 'top 98%',
                once: true
              }
            });
          }

          if (rows.length) {
            gsap.from(rows, {
              y: 18,
              autoAlpha: 0,
              duration: 0.68,
              stagger: 0.075,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: footerEl,
                start: 'top 98%',
                once: true
              }
            });
          }
        }, footerEl);
      }
    } else {
      window.addEventListener(
        'scroll',
        () => {
          updateReadingProgress();
          if (onScrollHook) onScrollHook();
        },
        { passive: true }
      );
    }

    window.addEventListener(
      'resize',
      () => {
        syncNavIndicator(true);
        updateReadingProgress();
        if (window.ScrollTrigger) window.ScrollTrigger.refresh();
      },
      { passive: true }
    );

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        syncNavIndicator(true);
        if (window.ScrollTrigger) window.ScrollTrigger.refresh();
      });
    }

    window.addEventListener('load', () => {
      syncNavIndicator(true);
      updateReadingProgress();
      if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    });
  }

  function pauseScroll() {
    scrollLockDepth += 1;
    if (lenis) lenis.stop();
  }

  function resumeScroll() {
    scrollLockDepth = Math.max(0, scrollLockDepth - 1);
    if (scrollLockDepth === 0 && lenis) {
      lenis.start();
    }
  }

  function scrollTo(target, opts = {}) {
    const immediate = Boolean(opts.immediate);
    const offset = typeof opts.offset === 'number' ? opts.offset : -88;

    if (lenis) {
      if (typeof target === 'number') {
        lenis.scrollTo(target, { immediate, force: true });
      } else {
        const el = typeof target === 'string' ? document.getElementById(target) : target;
        if (!el) return;
        lenis.scrollTo(el, {
          offset,
          immediate,
          duration: immediate ? 0 : 1.05,
          easing: (t) => 1 - Math.pow(1 - t, 4)
        });
      }
      updateReadingProgress();
      return;
    }

    if (typeof target === 'number') {
      window.scrollTo({ top: target, behavior: immediate ? 'auto' : 'smooth' });
    } else {
      const el = typeof target === 'string' ? document.getElementById(target) : target;
      if (el) {
        el.scrollIntoView({ behavior: immediate ? 'auto' : 'smooth', block: 'start' });
      }
    }
    updateReadingProgress();
  }

  function clearViewMotion() {
    if (enterTl) {
      enterTl.kill();
      enterTl = null;
    }
    if (viewCtx) {
      viewCtx.revert();
      viewCtx = null;
    }
    document.querySelectorAll('.is-gsap').forEach((el) => el.classList.remove('is-gsap'));
  }

  function wrapHeroLines(heroNameEl) {
    if (!heroNameEl || heroNameEl.dataset.linesWrapped === 'true') return [];
    const spans = Array.from(heroNameEl.children);
    const inners = [];
    spans.forEach((sp) => {
      const mask = document.createElement('span');
      mask.className = 'motion-line-mask';
      const inner = document.createElement('span');
      inner.className = 'motion-line';
      inner.textContent = sp.textContent;
      mask.appendChild(inner);
      sp.replaceWith(mask);
      inners.push(inner);
    });
    heroNameEl.dataset.linesWrapped = 'true';
    return inners;
  }

  /* Prépare toutes les animations GSAP + ScrollTrigger de la vue montée */
  function prepareView(mainEl, viewName, options = {}) {
    clearViewMotion();
    updateReadingProgress();

    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    if (!mainEl || !gsap || !ScrollTrigger) {
      /* Assure que l'animation KNIME reste lisible sans mouvement excessif */
      const knime = mainEl && mainEl.querySelector('.arch-pipeline.is-knime');
      if (knime) knime.classList.add('in-view');
      return;
    }

    /* Les transitions CSS (opacity/transform) combattent GSAP à chaque frame et figent
       les éléments à mi-course. Pendant tout tween d'apparition, on coupe les transitions
       (.is-gsap) puis on rend la main au CSS en fin de tween. */
    gsap.defaults({
      onStart() {
        if (!this.vars || (this.vars.autoAlpha === undefined && this.vars.opacity === undefined)) return;
        if (typeof this.targets !== 'function') return;
        this.targets().forEach((t) => t && t.classList && t.classList.add('is-gsap'));
      },
      onComplete() {
        if (!this.vars || (this.vars.autoAlpha === undefined && this.vars.opacity === undefined)) return;
        if (typeof this.targets !== 'function') return;
        const ts = this.targets().filter((t) => t && t.classList);
        gsap.set(ts, { clearProps: 'opacity,visibility,transform' });
        ts.forEach((t) => t.classList.remove('is-gsap'));
      }
    });

    const deferEnter = Boolean(options.deferEnter);
    const dynamicCleanups = [];

    viewCtx = gsap.context(() => {
      /* --- 1. Chorégraphie d'entrée au-dessus de la ligne de flottaison --- */
      enterTl = gsap.timeline({ paused: deferEnter });

      if (viewName === 'accueil') {
        const heroName = mainEl.querySelector('.hero-name');
        const heroLines = wrapHeroLines(heroName);
        const heroLead = mainEl.querySelector('.hero-lead');
        const heroBtns = mainEl.querySelectorAll('.hero-actions .btn');
        const heroWhere = mainEl.querySelector('.hero-where');
        const legendItems = mainEl.querySelectorAll('.refinery-legend .legend-item');

        if (heroLines.length) {
          enterTl.from(
            heroLines,
            {
              yPercent: 108,
              autoAlpha: 0,
              duration: 0.85,
              stagger: 0.09,
              ease: 'power4.out'
            },
            0.04
          );
        }
        if (heroLead) {
          enterTl.from(
            heroLead,
            { y: 20, autoAlpha: 0, duration: 0.72, ease: 'power3.out' },
            0.18
          );
        }
        if (heroBtns.length) {
          enterTl.from(
            heroBtns,
            { y: 16, autoAlpha: 0, duration: 0.62, stagger: 0.065, ease: 'power3.out' },
            0.28
          );
        }
        if (heroWhere) {
          enterTl.from(
            heroWhere,
            { y: 12, autoAlpha: 0, duration: 0.56, ease: 'power3.out' },
            0.38
          );
        }
        if (legendItems.length) {
          enterTl.from(
            legendItems,
            { y: 14, autoAlpha: 0, duration: 0.58, stagger: 0.055, ease: 'power3.out' },
            0.32
          );
        }
      } else if (viewName === 'labo' || viewName === 'parcours') {
        const headerH1 = mainEl.querySelector('.page-header h1');
        const headerP = mainEl.querySelector('.page-header p');
        const controls = mainEl.querySelectorAll('.filter-bar, .toolbox-controls');

        if (headerH1) {
          enterTl.from(headerH1, { y: 26, autoAlpha: 0, duration: 0.76, ease: 'power4.out' }, 0.04);
        }
        if (headerP) {
          enterTl.from(headerP, { y: 20, autoAlpha: 0, duration: 0.7, ease: 'power3.out' }, 0.14);
        }
        if (controls.length) {
          enterTl.from(controls[0], { y: 14, autoAlpha: 0, duration: 0.56, ease: 'power3.out' }, 0.22);
        }
      } else {
        /* Vue Étude de cas */
        const back = mainEl.querySelector('.back-link');
        const h1 = mainEl.querySelector('.cs-top h1');
        const lead = mainEl.querySelector('.cs-lead');
        const figures = mainEl.querySelectorAll('.cs-figure');
        const specRows = mainEl.querySelectorAll('.cs-spec-row');

        if (back) {
          enterTl.from(back, { x: -10, autoAlpha: 0, duration: 0.48, ease: 'power3.out' }, 0.02);
        }
        if (h1) {
          enterTl.from(h1, { y: 26, autoAlpha: 0, duration: 0.78, ease: 'power4.out' }, 0.06);
        }
        if (lead) {
          enterTl.from(lead, { y: 18, autoAlpha: 0, duration: 0.68, ease: 'power3.out' }, 0.16);
        }
        if (figures.length) {
          enterTl.from(
            figures,
            { y: 16, autoAlpha: 0, duration: 0.6, stagger: 0.07, ease: 'power3.out' },
            0.24
          );
          figures.forEach((fig) => {
            const strong = fig.querySelector('strong');
            const countTween = attachCountUp(strong);
            if (countTween) enterTl.add(countTween, 0.28);
          });
        }
        if (specRows.length) {
          enterTl.from(
            specRows,
            { y: 14, autoAlpha: 0, duration: 0.55, stagger: 0.055, ease: 'power3.out' },
            0.2
          );
        }
      }

      /* --- 2. Révélations au défilement (ScrollTrigger, once: true) --- */
      mainEl.querySelectorAll('.section-head, .diagram-heading').forEach((head) => {
        gsap.from(head, {
          y: 22,
          autoAlpha: 0,
          duration: 0.74,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: head,
            start: 'top 89%',
            once: true
          }
        });
      });

      /* Grille bento d'études de cas + compteur 200 000 + tilt tactile retenu */
      const bento = mainEl.querySelector('#case-bento');
      if (bento) {
        const tiles = bento.querySelectorAll('.case-tile');
        gsap.from(tiles, {
          y: 30,
          autoAlpha: 0,
          duration: 0.78,
          stagger: 0.068,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: bento,
            start: 'top 88%',
            once: true
          }
        });

        const metricNum = bento.querySelector('.vis-metric-num');
        if (metricNum) {
          attachCountUp(metricNum, {
            trigger: metricNum.closest('.case-tile') || bento,
            start: 'top 86%',
            once: true
          });
        }

        dynamicCleanups.push(...bindCardTilt(bento));
      }

      /* Section Ma façon de travailler */
      const methodGrid = mainEl.querySelector('.method-grid');
      if (methodGrid) {
        const methodItems = methodGrid.querySelectorAll('.method-item');
        gsap.from(methodItems, {
          y: 24,
          autoAlpha: 0,
          duration: 0.74,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: methodGrid,
            start: 'top 86%',
            once: true
          }
        });
      }

      /* Teaser Labo sur l'accueil */
      const teaserRow = mainEl.querySelector('.teaser-row');
      if (teaserRow) {
        gsap.from(teaserRow.children, {
          y: 22,
          autoAlpha: 0,
          duration: 0.72,
          stagger: 0.09,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: teaserRow,
            start: 'top 88%',
            once: true
          }
        });
      }

      /* Bloc de prose Le point de départ */
      const proseBlock = mainEl.querySelector('.cs-prose-block');
      if (proseBlock) {
        gsap.from(proseBlock.children, {
          y: 20,
          autoAlpha: 0,
          duration: 0.7,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: proseBlock,
            start: 'top 88%',
            once: true
          }
        });
      }

      /* Diagramme Pipeline / KNIME : flux vertical animé */
      const pipeline = mainEl.querySelector('.arch-pipeline');
      if (pipeline) {
        const pills = pipeline.querySelectorAll('.arch-step-pill');
        const tiers = pipeline.querySelectorAll('.arch-tier');
        const stems = pipeline.querySelectorAll('.arch-spine-stem');

        /* Les transitions CSS (opacity/transform) combattaient GSAP à chaque frame :
           on les coupe pendant l'intro, et on anime les enfants (pas .arch-tier,
           dont l'opacité sert à la mise en évidence au survol). */
        pipeline.classList.add('is-revealing');
        const pipeTl = gsap.timeline({
          scrollTrigger: {
            trigger: pipeline,
            start: 'top 92%',
            once: true,
            onEnter: () => {
              if (pipeline.classList.contains('is-knime')) {
                pipeline.classList.add('in-view');
              }
            }
          },
          onComplete: () => pipeline.classList.remove('is-revealing')
        });

        if (pills.length) {
          pipeTl.from(
            pills,
            { y: 10, autoAlpha: 0, duration: 0.45, stagger: 0.04, ease: 'power3.out', clearProps: 'transform,opacity,visibility' },
            0
          );
        }
        tiers.forEach((tier, i) => {
          const at = 0.1 + i * 0.1;
          const node = tier.querySelector('.arch-spine-node');
          const meta = tier.querySelector('.arch-tier-meta');
          const items = tier.querySelectorAll('.arch-node, .arch-knime-item');
          if (node) {
            pipeTl.from(node, { scale: 0.8, autoAlpha: 0, duration: 0.4, ease: 'back.out(1.6)', clearProps: 'transform,opacity,visibility' }, at);
          }
          if (meta) {
            pipeTl.from(meta, { y: 12, autoAlpha: 0, duration: 0.5, ease: 'power3.out', clearProps: 'transform,opacity,visibility' }, at + 0.04);
          }
          if (items.length) {
            pipeTl.from(items, { y: 10, autoAlpha: 0, duration: 0.45, stagger: 0.05, ease: 'power3.out', clearProps: 'transform,opacity,visibility' }, at + 0.1);
          }
        });
        if (stems.length) {
          pipeTl.from(
            stems,
            {
              scaleY: 0,
              transformOrigin: 'top center',
              duration: 0.5,
              stagger: 0.1,
              ease: 'power2.out',
              clearProps: 'transform'
            },
            0.2
          );
        }
      }

      /* Diagramme en étoile OLAP (Warriors) : tracé des jointures depuis la table de faits */
      const star = mainEl.querySelector('.star-blueprint');
      if (star) {
        const fact = star.querySelector('.star-table.is-fact');
        const dims = star.querySelectorAll('.star-table.is-dim');
        const edges = star.querySelectorAll('.star-edge');

        const starTl = gsap.timeline({
          scrollTrigger: {
            trigger: star,
            start: 'top 84%',
            once: true
          }
        });

        if (fact) {
          starTl.from(fact, { scale: 0.94, autoAlpha: 0, duration: 0.58, ease: 'power3.out' }, 0);
        }

        edges.forEach((edge, i) => {
          if (typeof edge.getTotalLength === 'function') {
            const len = edge.getTotalLength();
            gsap.set(edge, { strokeDasharray: len, strokeDashoffset: len });
            starTl.to(
              edge,
              {
                strokeDashoffset: 0,
                duration: 0.65,
                ease: 'power2.out',
                clearProps: 'strokeDasharray,strokeDashoffset'
              },
              0.16 + i * 0.06
            );
          }
        });

        if (dims.length) {
          starTl.from(
            dims,
            { y: 14, autoAlpha: 0, duration: 0.56, stagger: 0.065, ease: 'power3.out' },
            0.24
          );
        }
      }

      /* Circuit fermé DataLoop : séquence horaire 01 → 05 + pont central */
      const loop = mainEl.querySelector('.loop-circuit');
      if (loop) {
        const nodes = loop.querySelectorAll('.loop-node');
        const bridge = loop.querySelector('.loop-bridge');
        const loopTl = gsap.timeline({
          scrollTrigger: {
            trigger: loop,
            start: 'top 85%',
            once: true
          }
        });

        if (nodes.length) {
          loopTl.from(
            nodes,
            { y: 18, autoAlpha: 0, duration: 0.58, stagger: 0.075, ease: 'power3.out' },
            0
          );
        }
        if (bridge) {
          loopTl.from(bridge, { y: 10, autoAlpha: 0, duration: 0.54, ease: 'power3.out' }, 0.3);
        }
      }

      /* Étapes de construction & Journal d'incidents */
      const buildSteps = mainEl.querySelector('.build-steps');
      if (buildSteps) {
        gsap.from(buildSteps.querySelectorAll('.build-step'), {
          y: 18,
          autoAlpha: 0,
          duration: 0.64,
          stagger: 0.065,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: buildSteps,
            start: 'top 87%',
            once: true
          }
        });
      }

      const incidents = mainEl.querySelector('.incident-grid');
      if (incidents) {
        gsap.from(incidents.querySelectorAll('.incident-item'), {
          y: 20,
          autoAlpha: 0,
          duration: 0.66,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: incidents,
            start: 'top 87%',
            once: true
          }
        });
      }

      /* Bandeau Résultat & Pagination Précédent/Suivant */
      const resultGrid = mainEl.querySelector('.result-grid');
      if (resultGrid) {
        gsap.from(resultGrid.children, {
          y: 20,
          autoAlpha: 0,
          duration: 0.68,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: resultGrid,
            start: 'top 88%',
            once: true
          }
        });
      }

      /* Chronologie Parcours */
      const timelineList = mainEl.querySelector('.timeline-list');
      if (timelineList) {
        gsap.from(timelineList.querySelectorAll('.timeline-item'), {
          y: 22,
          autoAlpha: 0,
          duration: 0.68,
          stagger: 0.085,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: timelineList,
            start: 'top 86%',
            once: true
          }
        });
      }

      /* Répertoire Labo */
      const labDir = mainEl.querySelector('#lab-directory');
      if (labDir) {
        gsap.from(labDir.querySelectorAll('.lab-entry'), {
          y: 18,
          autoAlpha: 0,
          duration: 0.56,
          stagger: { amount: 0.34, from: 'start' },
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: labDir,
            start: 'top 88%',
            once: true
          }
        });
      }

      /* Boîte à outils Parcours */
      const toolboxContainer = mainEl.querySelector('#toolbox-groups-root');
      if (toolboxContainer) {
        gsap.from(toolboxContainer.querySelectorAll('.toolbox-group'), {
          y: 18,
          autoAlpha: 0,
          duration: 0.58,
          stagger: { amount: 0.3, from: 'start' },
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: toolboxContainer,
            start: 'top 88%',
            once: true
          }
        });
      }

      /* Extras (Langues et hors écran) */
      const extras = mainEl.querySelector('.extras-grid');
      if (extras) {
        gsap.from(extras.children, {
          y: 18,
          autoAlpha: 0,
          duration: 0.66,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: extras,
            start: 'top 89%',
            once: true
          }
        });
      }

      /* Aimantation ergonomique sur les boutons clés de la vue */
      dynamicCleanups.push(...bindMagnetic(mainEl, '.btn, .refinery-pause', 0.16));

      return () => {
        dynamicCleanups.forEach((fn) => fn());
      };
    }, mainEl);

    ScrollTrigger.refresh();
  }

  function playViewEnter() {
    if (enterTl) {
      enterTl.play(0);
    }
  }

  /* Animation ergonomique sur place lors d'un filtrage (Labo / Boîte à outils) */
  function animateFilteredItems(container, selector) {
    const gsap = window.gsap;
    if (!container || !gsap) {
      if (window.ScrollTrigger) window.ScrollTrigger.refresh();
      return;
    }

    const items = container.querySelectorAll(selector);
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    if (!items.length) return;

    gsap.killTweensOf(items);
    gsap.fromTo(
      items,
      { y: 12, autoAlpha: 0 },
      {
        y: 0,
        autoAlpha: 1,
        duration: 0.34,
        stagger: { amount: Math.min(0.22, items.length * 0.028), from: 'start' },
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        onComplete: () => {
          if (window.ScrollTrigger) window.ScrollTrigger.refresh();
        }
      }
    );
  }

  function animateDrawerOpen(drawerEl) {
    const gsap = window.gsap;
    if (!drawerEl || !gsap) return;
    const links = drawerEl.querySelectorAll('.mobile-drawer-link');
    if (!links.length) return;
    gsap.fromTo(
      links,
      { x: 16, autoAlpha: 0 },
      {
        x: 0,
        autoAlpha: 1,
        duration: 0.34,
        stagger: 0.04,
        delay: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity'
      }
    );
  }

  function animateThemeToggle(btn) {
    const gsap = window.gsap;
    if (!btn || !gsap) return;
    const svg = btn.querySelector('svg');
    if (!svg) return;
    gsap.fromTo(
      svg,
      { rotate: -35, scale: 0.82, opacity: 0.5 },
      { rotate: 0, scale: 1, opacity: 1, duration: 0.36, ease: 'power3.out', clearProps: 'transform,opacity' }
    );
  }

  function pulseFeedback(el) {
    const gsap = window.gsap;
    if (!el || !gsap) return;
    gsap.fromTo(
      el,
      { scale: 0.96 },
      { scale: 1, duration: 0.28, ease: 'power3.out', clearProps: 'transform' }
    );
  }

  function refresh() {
    updateReadingProgress();
    syncNavIndicator(true);
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  }

  return {
    init,
    pauseScroll,
    resumeScroll,
    scrollTo,
    prepareView,
    playViewEnter,
    clearViewMotion,
    syncNavIndicator,
    animateFilteredItems,
    animateDrawerOpen,
    animateThemeToggle,
    pulseFeedback,
    updateReadingProgress,
    refresh
  };
})();
