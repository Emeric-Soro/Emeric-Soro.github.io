/* ==========================================================================
   CONTRÔLEUR PRINCIPAL :
   - Routage par hash (#accueil, #ecommerce, #prets, ..., #labo, #parcours)
   - Navbar animée se rétractant en largeur au défilement (desktop + mobile)
   - Tiroir mobile accessible avec piège de focus et fermeture Échap
   - Filtre instantané des catégories du Labo
   - Bascule thème clair / sombre + copie de l'adresse email
   ========================================================================== */

(function () {
  const content = window.PORTFOLIO_CONTENT;
  const render = window.PORTFOLIO_RENDER;
  const icons = window.PORTFOLIO_ICONS;
  const motion = window.PORTFOLIO_MOTION;
  const transition = window.PORTFOLIO_TRANSITION;
  if (!content || !render) return;

  const { site, projects, labo, parcours } = content;
  const projectMap = new Map(projects.map((p) => [p.id, p]));

  const bannerEl = document.getElementById('avail-banner');
  const headerEl = document.getElementById('site-header');
  const mainEl = document.getElementById('app-main');
  const footerEl = document.getElementById('contact');

  /* 1. Injection initiale de la banderole, de la navbar, du tiroir et du footer */
  if (bannerEl) {
    bannerEl.replaceChildren(render.renderAvailabilityBanner(site));
  }
  headerEl.replaceChildren(render.renderHeader(site));
  const { backdrop: drawerBackdrop, drawer: drawerEl } = render.renderMobileDrawer(site);
  document.body.append(drawerBackdrop, drawerEl);
  footerEl.replaceChildren(render.renderFooter(site));

  const navShell = headerEl.querySelector('.nav-shell');
  const mobileContextEl = document.getElementById('nav-mobile-context');
  const menuOpenBtn = document.getElementById('mobile-menu-open');
  const menuCloseBtn = document.getElementById('mobile-menu-close');
  const themeBtn = document.getElementById('theme-toggle');

  /* 2. Gestion du thème clair / sombre */
  function isDarkActive() {
    const explicit = document.documentElement.getAttribute('data-theme');
    if (explicit === 'dark') return true;
    if (explicit === 'light') return false;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  function syncThemeButton() {
    if (!themeBtn) return;
    const dark = isDarkActive();
    themeBtn.setAttribute('aria-label', dark ? site.ui.themeToLight : site.ui.themeToDark);
    themeBtn.replaceChildren(icons.ui(dark ? 'sun' : 'moon'));
  }

  if (themeBtn) {
    syncThemeButton();
    themeBtn.addEventListener('click', () => {
      const next = isDarkActive() ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try {
        localStorage.setItem('emeric-theme', next);
      } catch (_) {}
      syncThemeButton();
      if (motion && typeof motion.animateThemeToggle === 'function') {
        motion.animateThemeToggle(themeBtn);
      }
      window.dispatchEvent(new CustomEvent('portfolio:themechange', { detail: { theme: next } }));
    });
  }

  /* 3. Navbar fluide rétractable en largeur (interpolation amortie continue) */
  let drawerOpen = false;
  let currentP = 0;
  let targetP = 0;
  let navRaf = 0;
  let lastFrameTs = 0;
  let bannerHeight = bannerEl ? bannerEl.offsetHeight : 0;

  function clamp01(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  function applyNavbarProgress(p, scrollY) {
    if (!navShell) return;
    const vw = document.documentElement.clientWidth || window.innerWidth;
    const isMobile = vw < 768;

    /* Courbe douce smoothstep pour une accélération et décélération naturelles */
    const e = p * p * (3 - 2 * p);

    const fullW = vw;
    const compactW = isMobile ? Math.min(vw - 32, 316) : Math.min(vw - 32, 576);
    const curW = fullW + (compactW - fullW) * e;

    const fullH = isMobile ? 60 : 68;
    const compactH = isMobile ? 52 : 56;
    const curH = fullH + (compactH - fullH) * e;

    const gutter = Math.max(18, Math.min(48, vw * 0.04));
    const fullPad = isMobile ? gutter : Math.max(gutter, (vw - 1160) / 2);
    const compactPL = isMobile ? 10 : 14;
    const compactPR = isMobile ? 8 : 10;
    const curPL = fullPad + (compactPL - fullPad) * e;
    const curPR = fullPad + (compactPR - fullPad) * e;

    /* Suit la sortie de la banderole puis glisse en douceur vers sa position flottante */
    const bannerVisible = Math.max(0, bannerHeight - scrollY);
    const floatTop = isMobile ? 10 : 12;
    const curY = bannerVisible * (1 - e) + floatTop * e;

    const curRadius = 32 * e;

    /* Repli fluide du nom "Eméric Soro" : opacité à 0 avant la réduction de largeur */
    const brandO = clamp01(1 - clamp01((e - 0.04) / 0.24));
    const brandFold = clamp01((e - 0.22) / 0.52);
    const brandW = 148 * (1 - brandFold);
    const brandGap = 10 * (1 - brandFold);

    /* Apparition douce du contexte mobile & repli du libellé "Menu" */
    const ctxReveal = clamp01((e - 0.5) / 0.45);
    const menuFold = clamp01((e - 0.2) / 0.45);

    navShell.style.setProperty('--nav-w', `${curW.toFixed(1)}px`);
    navShell.style.setProperty('--nav-h-cur', `${curH.toFixed(1)}px`);
    navShell.style.setProperty('--nav-pl', `${curPL.toFixed(1)}px`);
    navShell.style.setProperty('--nav-pr', `${curPR.toFixed(1)}px`);
    navShell.style.setProperty('--nav-y', `${curY.toFixed(1)}px`);
    navShell.style.setProperty('--nav-radius', `${curRadius.toFixed(1)}px`);
    navShell.style.setProperty('--nav-float', e.toFixed(3));
    navShell.style.setProperty('--nav-brand-w', `${brandW.toFixed(1)}px`);
    navShell.style.setProperty('--nav-brand-o', brandO.toFixed(3));
    navShell.style.setProperty('--nav-brand-gap', `${brandGap.toFixed(1)}px`);
    navShell.style.setProperty('--nav-ctx-w', `${(152 * ctxReveal).toFixed(1)}px`);
    navShell.style.setProperty('--nav-ctx-o', ctxReveal.toFixed(3));
    navShell.style.setProperty('--nav-menu-lbl-w', `${(46 * (1 - menuFold)).toFixed(1)}px`);
    navShell.style.setProperty('--nav-menu-lbl-o', (1 - menuFold).toFixed(3));
    navShell.style.setProperty('--nav-menu-gap', `${(8 * (1 - menuFold)).toFixed(1)}px`);

    headerEl.setAttribute('data-scrolled', e > 0.12 ? 'true' : 'false');
  }

  function stepNavbar(now) {
    navRaf = 0;
    const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
    const dt = lastFrameTs ? Math.min(0.05, Math.max(0.001, (now - lastFrameTs) / 1000)) : 0.016;
    lastFrameTs = now;

    /* Amortissement exponentiel indépendant du taux de rafraîchissement (~60/120/144Hz) */
    const alpha = 1 - Math.exp(-9.5 * dt);
    currentP += (targetP - currentP) * alpha;

    if (Math.abs(targetP - currentP) < 0.0008) {
      currentP = targetP;
    }

    applyNavbarProgress(currentP, scrollY);

    if (currentP !== targetP) {
      navRaf = requestAnimationFrame(stepNavbar);
    } else {
      lastFrameTs = 0;
    }
  }

  function updateNavbarScroll(immediate = false) {
    if (drawerOpen) return;
    bannerHeight = bannerEl ? bannerEl.offsetHeight : 0;
    const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
    targetP = clamp01((scrollY - 4) / 160);

    if (immediate) {
      currentP = targetP;
      if (navRaf) {
        cancelAnimationFrame(navRaf);
        navRaf = 0;
      }
      lastFrameTs = 0;
      applyNavbarProgress(currentP, scrollY);
      return;
    }

    if (!navRaf) {
      lastFrameTs = 0;
      navRaf = requestAnimationFrame(stepNavbar);
    }
  }

  if (motion && typeof motion.init === 'function') {
    motion.init({ onScroll: () => updateNavbarScroll(false) });
  } else {
    window.addEventListener('scroll', () => updateNavbarScroll(false), { passive: true });
  }
  window.addEventListener('resize', () => updateNavbarScroll(true), { passive: true });
  if (bannerEl && 'ResizeObserver' in window) {
    new ResizeObserver(() => updateNavbarScroll(true)).observe(bannerEl);
  }
  updateNavbarScroll(true);

  /* 4. Tiroir de navigation mobile accessible */
  function openDrawer() {
    if (drawerOpen) return;
    drawerOpen = true;
    drawerEl.hidden = false;
    requestAnimationFrame(() => {
      drawerEl.setAttribute('data-open', 'true');
      drawerBackdrop.setAttribute('data-open', 'true');
      if (motion && typeof motion.animateDrawerOpen === 'function') {
        motion.animateDrawerOpen(drawerEl);
      }
    });
    if (menuOpenBtn) menuOpenBtn.setAttribute('aria-expanded', 'true');
    if (motion && typeof motion.pauseScroll === 'function') motion.pauseScroll();
    document.body.style.overflow = 'hidden';
    if (menuCloseBtn) menuCloseBtn.focus();
  }

  function closeDrawer(restoreFocus = true) {
    if (!drawerOpen) return;
    drawerOpen = false;
    drawerEl.removeAttribute('data-open');
    drawerBackdrop.removeAttribute('data-open');
    if (menuOpenBtn) menuOpenBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    if (motion && typeof motion.resumeScroll === 'function') motion.resumeScroll();
    setTimeout(() => {
      if (!drawerOpen) drawerEl.hidden = true;
    }, 320);
    if (restoreFocus && menuOpenBtn) menuOpenBtn.focus();
    updateNavbarScroll();
  }

  if (menuOpenBtn) menuOpenBtn.addEventListener('click', openDrawer);
  if (menuCloseBtn) menuCloseBtn.addEventListener('click', () => closeDrawer(true));
  drawerBackdrop.addEventListener('click', () => closeDrawer(true));

  document.addEventListener('keydown', (e) => {
    if (!drawerOpen) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeDrawer(true);
      return;
    }
    if (e.key === 'Tab') {
      const focusables = drawerEl.querySelectorAll(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  /* 5. Observer pour l'animation discrète du workflow KNIME */
  const animObserver =
    'IntersectionObserver' in window
      ? new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (entry.isIntersecting) {
                entry.target.classList.add('in-view');
                animObserver.unobserve(entry.target);
              }
            }
          },
          { threshold: 0.2 }
        )
      : null;

  /* 6. Routage des vues avec transition éditoriale nommée */
  let currentView = null;
  let pendingScrollTarget = null;
  let pendingDirection = 'default';
  let activeLabCategory = site.ui.allCategories;
  let activeToolProject = 'all';
  let touchTileObserver = null;

  function resolveViewName() {
    const raw = (window.location.hash || '').replace(/^#/, '').trim();
    if (raw === 'labo' || raw === 'parcours' || projectMap.has(raw)) return raw;
    return 'accueil';
  }

  function scrollToElement(id, immediate = false) {
    if (motion && typeof motion.scrollTo === 'function') {
      motion.scrollTo(id, { immediate });
      return;
    }
    const target = document.getElementById(id);
    if (!target) return;
    target.scrollIntoView({
      behavior: immediate ? 'auto' : 'smooth',
      block: 'start'
    });
  }

  function syncNavCurrent(viewName, immediate = false) {
    const isProject = projectMap.has(viewName);
    document.querySelectorAll('[data-go]').forEach((el) => {
      const go = el.dataset.go;
      const hasScroll = Boolean(el.dataset.scroll);
      let isCurrent = false;
      if (go === viewName && !hasScroll) isCurrent = true;
      else if (isProject && go === 'accueil' && el.dataset.scroll === 'work') isCurrent = true;

      if (isCurrent) el.setAttribute('aria-current', 'page');
      else el.removeAttribute('aria-current');
    });

    if (mobileContextEl) {
      if (viewName === 'accueil') mobileContextEl.textContent = site.brand.fullName;
      else if (viewName === 'labo') mobileContextEl.textContent = labo.title;
      else if (viewName === 'parcours') mobileContextEl.textContent = parcours.title;
      else if (projectMap.has(viewName)) mobileContextEl.textContent = projectMap.get(viewName).navTitle;
    }

    if (motion && typeof motion.syncNavIndicator === 'function') {
      motion.syncNavIndicator(immediate);
    }
  }

  function mountView(viewName, isInitial, opts = {}) {
    const deferEnter = Boolean(opts.deferEnter);
    const manageScroll = opts.manageScroll !== false;

    /* Nettoie proprement la scène 3D, les observers et les ScrollTriggers précédents */
    if (window.PORTFOLIO_MEDALLION && typeof window.PORTFOLIO_MEDALLION.unmount === 'function') {
      window.PORTFOLIO_MEDALLION.unmount();
    }
    if (touchTileObserver) {
      touchTileObserver.disconnect();
      touchTileObserver = null;
    }

    currentView = viewName;

    let fragment;
    let pageTitle = site.brand.baseTitle;

    if (viewName === 'labo') {
      fragment = render.renderLabo(site, labo, activeLabCategory);
      pageTitle = `${labo.title} | ${site.brand.baseTitle}`;
    } else if (viewName === 'parcours') {
      fragment = render.renderParcours(site, parcours, activeToolProject);
      pageTitle = `${parcours.title} | ${site.brand.baseTitle}`;
    } else if (projectMap.has(viewName)) {
      const proj = projectMap.get(viewName);
      fragment = render.renderCaseStudy(site, proj);
      pageTitle = `${proj.navTitle} | ${site.brand.baseTitle}`;
    } else {
      fragment = render.renderHome(site, projects);
      pageTitle = site.brand.baseTitle;
    }

    mainEl.replaceChildren(fragment);
    document.title = pageTitle;
    syncNavCurrent(viewName, isInitial);

    if (manageScroll && !pendingScrollTarget) {
      if (motion && typeof motion.scrollTo === 'function') {
        motion.scrollTo(0, { immediate: true });
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
      updateNavbarScroll(true);
    }

    if (viewName === 'accueil' && window.PORTFOLIO_MEDALLION) {
      window.PORTFOLIO_MEDALLION.mount(site.ui);
    }

    /* Sur écrans tactiles sans survol, réveille les visuels des études de cas au passage */
    const bento = mainEl.querySelector('#case-bento');
    if (bento && 'IntersectionObserver' in window && !window.matchMedia('(hover: hover)').matches) {
      touchTileObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            entry.target.classList.toggle('is-in-view', entry.isIntersecting);
          }
        },
        { threshold: 0.45 }
      );
      bento.querySelectorAll('.case-tile').forEach((t) => touchTileObserver.observe(t));
    }

    if (animObserver && !motion) {
      mainEl.querySelectorAll('[data-anim]').forEach((el) => animObserver.observe(el));
    }

    mountArchitectureInteractions(mainEl);

    if (motion && typeof motion.prepareView === 'function') {
      motion.prepareView(mainEl, viewName, { deferEnter });
    }

    if (manageScroll && pendingScrollTarget) {
      const targetId = pendingScrollTarget;
      pendingScrollTarget = null;
      requestAnimationFrame(() => scrollToElement(targetId));
    } else if (manageScroll && !isInitial && !deferEnter) {
      const heading = mainEl.querySelector('h1');
      if (heading) heading.focus({ preventScroll: true });
    }
  }

  /* Si le module ES Three.js termine son chargement juste après le montage initial d'accueil */
  window.addEventListener('portfolio:logo3d-ready', () => {
    if (currentView === 'accueil' && window.PORTFOLIO_MEDALLION) {
      const stage = document.getElementById('refinery-stage');
      if (stage && stage.dataset.renderer !== 'three') {
        window.PORTFOLIO_MEDALLION.mount(site.ui);
      }
    }
  });

  /* 6b. Interactions des diagrammes d'architecture (pipeline, étoile, boucle) */
  function mountArchitectureInteractions(root) {
    const canHover = window.matchMedia('(hover: hover)').matches;

    /* Pipeline en couches (flow & KNIME) */
    const pipeline = root.querySelector('[data-arch-interactive="pipeline"]');
    if (pipeline) {
      let locked = null;
      const pills = pipeline.querySelectorAll('.arch-step-pill[data-arch-step]');
      const triggers = pipeline.querySelectorAll('.arch-tier-trigger[data-arch-step]');
      const tiers = pipeline.querySelectorAll('.arch-tier[data-arch-tier]');

      const applyStage = (idx) => {
        if (idx === null || idx === undefined) {
          pipeline.removeAttribute('data-active-stage');
        } else {
          pipeline.setAttribute('data-active-stage', String(idx));
        }
        pills.forEach((btn) => {
          const match = idx !== null && btn.dataset.archStep === String(idx);
          btn.dataset.isActive = match ? 'true' : 'false';
          btn.setAttribute('aria-pressed', locked !== null && btn.dataset.archStep === String(locked) ? 'true' : 'false');
        });
        triggers.forEach((btn) => {
          btn.setAttribute('aria-pressed', locked !== null && btn.dataset.archStep === String(locked) ? 'true' : 'false');
        });
        tiers.forEach((tier) => {
          const match = idx !== null && tier.dataset.archTier === String(idx);
          tier.dataset.isActive = match ? 'true' : 'false';
        });
      };

      pipeline.addEventListener('click', (e) => {
        const trigger = e.target.closest('[data-arch-step]');
        if (!trigger) return;
        const idx = trigger.dataset.archStep;
        locked = locked === idx ? null : idx;
        applyStage(locked);
      });

      if (canHover) {
        pills.forEach((btn) => {
          btn.addEventListener('mouseenter', () => {
            if (locked === null) applyStage(btn.dataset.archStep);
          });
          btn.addEventListener('mouseleave', () => {
            if (locked === null) applyStage(null);
          });
        });
        tiers.forEach((tier) => {
          tier.addEventListener('mouseenter', () => {
            if (locked === null) applyStage(tier.dataset.archTier);
          });
          tier.addEventListener('mouseleave', () => {
            if (locked === null) applyStage(null);
          });
        });
      }

      pipeline.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && locked !== null) {
          locked = null;
          applyStage(null);
        }
      });
    }

    /* Schéma en étoile OLAP (Warriors) */
    const star = root.querySelector('[data-arch-interactive="star"]');
    if (star) {
      let locked = null;
      const nodes = star.querySelectorAll('[data-star-node]');
      const edges = star.querySelectorAll('[data-star-edge]');

      const applyStar = (target) => {
        if (!target) {
          star.removeAttribute('data-active-star');
          nodes.forEach((n) => {
            n.dataset.isActive = 'false';
            n.setAttribute('aria-pressed', 'false');
          });
          edges.forEach((e) => {
            e.dataset.isActive = 'false';
          });
          return;
        }
        star.setAttribute('data-active-star', target);
        nodes.forEach((n) => {
          const id = n.dataset.starNode;
          const active = target === 'fact' || id === 'fact' || id === target;
          n.dataset.isActive = active ? 'true' : 'false';
          n.setAttribute('aria-pressed', locked === id ? 'true' : 'false');
        });
        edges.forEach((e) => {
          const active = target === 'fact' || e.dataset.starEdge === target;
          e.dataset.isActive = active ? 'true' : 'false';
        });
      };

      star.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-star-node]');
        if (!btn) return;
        const id = btn.dataset.starNode;
        locked = locked === id ? null : id;
        applyStar(locked);
      });

      if (canHover) {
        nodes.forEach((btn) => {
          btn.addEventListener('mouseenter', () => {
            if (locked === null) applyStar(btn.dataset.starNode);
          });
          btn.addEventListener('mouseleave', () => {
            if (locked === null) applyStar(null);
          });
        });
      }
    }

    /* Boucle fermée (DataLoop) */
    const loop = root.querySelector('[data-arch-interactive="loop"]');
    if (loop) {
      let locked = null;
      const steps = loop.querySelectorAll('[data-loop-step]');

      const applyLoop = (idx) => {
        if (idx === null || idx === undefined) {
          loop.removeAttribute('data-active-loop');
        } else {
          loop.setAttribute('data-active-loop', String(idx));
        }
        steps.forEach((btn) => {
          const match = idx !== null && btn.dataset.loopStep === String(idx);
          btn.dataset.isActive = match ? 'true' : 'false';
          btn.setAttribute('aria-pressed', locked !== null && btn.dataset.loopStep === String(locked) ? 'true' : 'false');
        });
      };

      loop.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-loop-step]');
        if (!btn) return;
        const id = btn.dataset.loopStep;
        locked = locked === id ? null : id;
        applyLoop(locked);
      });

      if (canHover) {
        steps.forEach((btn) => {
          btn.addEventListener('mouseenter', () => {
            if (locked === null) applyLoop(btn.dataset.loopStep);
          });
          btn.addEventListener('mouseleave', () => {
            if (locked === null) applyLoop(null);
          });
        });
      }
    }
  }

  function handleRouteChange(isInitial) {
    const targetView = resolveViewName();
    if (targetView === currentView && !isInitial) {
      if (pendingScrollTarget) {
        const id = pendingScrollTarget;
        pendingScrollTarget = null;
        scrollToElement(id);
      }
      pendingDirection = 'default';
      return;
    }

    if (isInitial || !transition || currentView === null) {
      pendingDirection = 'default';
      mountView(targetView, isInitial, { deferEnter: false });
      return;
    }

    const direction = pendingDirection;
    pendingDirection = 'default';
    const scrollAfter = pendingScrollTarget;
    pendingScrollTarget = null;
    const meta = transition.describeView(targetView, content, direction);

    transition.run({
      meta,
      onSwap: () => {
        mountView(targetView, false, { deferEnter: true, manageScroll: false });
        if (scrollAfter) {
          /* Positionne déjà le scroll vers la section visée avant le lever du rideau */
          scrollToElement(scrollAfter, true);
          updateNavbarScroll(true);
        } else {
          if (motion && typeof motion.scrollTo === 'function') {
            motion.scrollTo(0, { immediate: true });
          } else {
            window.scrollTo({ top: 0, behavior: 'auto' });
          }
          updateNavbarScroll(true);
        }
      },
      onEnterReady: () => {
        if (motion && typeof motion.playViewEnter === 'function') {
          motion.playViewEnter();
        }
      },
      onComplete: () => {
        if (!scrollAfter) {
          const heading = mainEl.querySelector('h1');
          if (heading) heading.focus({ preventScroll: true });
        }
        if (motion && typeof motion.refresh === 'function') {
          motion.refresh();
        }
      }
    });
  }

  /* Délégation des clics de navigation et des filtres animés sur place */
  document.addEventListener('click', (e) => {
    const toolFilterBtn = e.target.closest('[data-tool-filter]');
    if (toolFilterBtn) {
      const nextFilter = toolFilterBtn.dataset.toolFilter;
      if (nextFilter === activeToolProject) return;
      activeToolProject = nextFilter;

      mainEl.querySelectorAll('[data-tool-filter]').forEach((btn) => {
        btn.setAttribute('aria-pressed', btn.dataset.toolFilter === activeToolProject ? 'true' : 'false');
      });

      const groupsRoot = document.getElementById('toolbox-groups-root');
      const jumpSlot = document.getElementById('toolbox-jump-slot');
      if (groupsRoot && typeof render.buildToolboxContent === 'function') {
        const { jumpEl, pillarBlocks, count } = render.buildToolboxContent(parcours, activeToolProject);
        groupsRoot.replaceChildren(...pillarBlocks);
        if (jumpSlot) {
          jumpSlot.replaceChildren(...(jumpEl ? [jumpEl] : []));
        }
        const status = document.getElementById('toolbox-filter-status');
        if (status) {
          status.textContent = `${count} groupes d'outils affichés.`;
        }
        if (motion && typeof motion.animateFilteredItems === 'function') {
          motion.animateFilteredItems(groupsRoot, '.toolbox-group');
        }
      }
      return;
    }

    const filterBtn = e.target.closest('[data-lab-filter]');
    if (filterBtn) {
      const nextCat = filterBtn.dataset.labFilter;
      if (nextCat === activeLabCategory) return;
      activeLabCategory = nextCat;

      mainEl.querySelectorAll('[data-lab-filter]').forEach((btn) => {
        btn.setAttribute('aria-pressed', btn.dataset.labFilter === activeLabCategory ? 'true' : 'false');
      });

      const directory = document.getElementById('lab-directory');
      if (directory && typeof render.renderLabEntries === 'function') {
        const entries = render.renderLabEntries(site, labo, activeLabCategory);
        directory.replaceChildren(...entries);
        const status = document.getElementById('lab-filter-status');
        if (status) {
          status.textContent = `${entries.length} travaux affichés pour la catégorie ${activeLabCategory}.`;
        }
        if (motion && typeof motion.animateFilteredItems === 'function') {
          motion.animateFilteredItems(directory, '.lab-entry');
        }
      }
      return;
    }

    const navTrigger = e.target.closest('[data-go], [data-scroll]');
    if (!navTrigger || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

    e.preventDefault();
    const go = navTrigger.dataset.go;
    const scroll = navTrigger.dataset.scroll;
    const dir = navTrigger.dataset.dir || 'default';

    if (drawerOpen) closeDrawer(false);

    if (go && go !== currentView) {
      pendingScrollTarget = scroll || null;
      pendingDirection = dir;
      window.location.hash = go;
    } else if (scroll) {
      scrollToElement(scroll);
    } else {
      if (motion && typeof motion.scrollTo === 'function') {
        motion.scrollTo(0);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  });

  window.addEventListener('hashchange', () => handleRouteChange(false));

  /* Lumière directionnelle discrète sur les surfaces d'études de cas (desktop) */
  if (window.matchMedia('(hover: hover)').matches) {
    document.addEventListener(
      'pointermove',
      (e) => {
        const surface = e.target.closest && e.target.closest('.case-surface');
        if (!surface) return;
        const r = surface.getBoundingClientRect();
        surface.style.setProperty('--px', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
        surface.style.setProperty('--py', `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
      },
      { passive: true }
    );
  }

  /* 7. Copie d'email avec retour accessible */
  const copyBtn = document.getElementById('copy-email-btn');
  const copyLabel = document.getElementById('copy-email-label');
  const copyStatus = document.getElementById('copy-live-status');
  let copyTimer = 0;

  if (copyBtn && copyLabel) {
    copyBtn.addEventListener('click', async () => {
      let message = site.ui.emailCopied;
      let ok = false;
      try {
        await navigator.clipboard.writeText(site.contact.email);
        ok = true;
      } catch (_) {
        message = site.ui.copyBlocked;
      }

      copyLabel.textContent = message;
      copyBtn.replaceChildren(icons.ui(ok ? 'check' : 'copy'), copyLabel);
      if (motion && typeof motion.pulseFeedback === 'function') {
        motion.pulseFeedback(copyBtn);
      }
      if (copyStatus) copyStatus.textContent = message;

      clearTimeout(copyTimer);
      copyTimer = setTimeout(() => {
        copyLabel.textContent = site.ui.copyEmail;
        copyBtn.replaceChildren(icons.ui('copy'), copyLabel);
      }, 2400);
    });
  }

  /* Rendu initial */
  handleRouteChange(true);
})();
