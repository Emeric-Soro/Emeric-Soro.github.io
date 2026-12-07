/* ==========================================================================
   TRANSITION DE PAGE ÉDITORIALE AVEC NOM DE LA VUE SÉLECTIONNÉE
   - Remet et améliore l'ancien rideau #wipe de la v1 en l'alignant sur le
     système « Atelier Minéral & Strates Médaillon » (zéro flou lourd / néon).
   - Affiche le repère de rubrique, le symbole Strates Médaillon, le titre
     exact de la page sélectionnée et ses tags principaux.
   - Orchestré par GSAP (power4.inOut / expo.out), ~760 ms au total, file
     d'attente propre en cas de clics rapides, arrêt/reprise Lenis synchronisé.
   - Annonce ARIA de changement de vue et repli instantané si GSAP est absent.
   ========================================================================== */

window.PORTFOLIO_TRANSITION = (function () {
  let rootEl = null;
  let curtainEl = null;
  let barSegs = [];
  let markEl = null;
  let eyebrowEl = null;
  let titleEl = null;
  let subEl = null;
  let announcerEl = null;

  let busy = false;
  let queuedPayload = null;

  function ensureDom() {
    if (rootEl) return;

    const icons = window.PORTFOLIO_ICONS;

    rootEl = document.createElement('div');
    rootEl.className = 'page-transition';
    rootEl.id = 'page-transition';
    rootEl.setAttribute('aria-hidden', 'true');

    curtainEl = document.createElement('div');
    curtainEl.className = 'pt-curtain';

    const edgeBar = document.createElement('div');
    edgeBar.className = 'pt-edge-bar';
    ['bronze', 'silver', 'gold'].forEach((tone) => {
      const seg = document.createElement('span');
      seg.className = `pt-bar-seg is-${tone}`;
      edgeBar.appendChild(seg);
      barSegs.push(seg);
    });

    const stage = document.createElement('div');
    stage.className = 'pt-stage';

    const head = document.createElement('div');
    head.className = 'pt-head';

    markEl = document.createElement('span');
    markEl.className = 'pt-mark';
    if (icons && typeof icons.brandMark === 'function') {
      markEl.appendChild(icons.brandMark('pt-mark-svg', true));
    }

    const eyebrowMask = document.createElement('span');
    eyebrowMask.className = 'pt-mask';
    eyebrowEl = document.createElement('span');
    eyebrowEl.className = 'pt-eyebrow';
    eyebrowMask.appendChild(eyebrowEl);

    head.append(markEl, eyebrowMask);

    const titleMask = document.createElement('div');
    titleMask.className = 'pt-mask pt-title-mask';
    titleEl = document.createElement('span');
    titleEl.className = 'pt-title';
    titleMask.appendChild(titleEl);

    const subMask = document.createElement('div');
    subMask.className = 'pt-mask pt-sub-mask';
    subEl = document.createElement('span');
    subEl.className = 'pt-sub';
    subMask.appendChild(subEl);

    stage.append(head, titleMask, subMask);
    curtainEl.append(edgeBar, stage);
    rootEl.appendChild(curtainEl);
    document.body.appendChild(rootEl);

    announcerEl = document.createElement('p');
    announcerEl.className = 'sr-only';
    announcerEl.id = 'route-live-announcer';
    announcerEl.setAttribute('aria-live', 'polite');
    announcerEl.setAttribute('aria-atomic', 'true');
    document.body.appendChild(announcerEl);
  }

  function announce(meta) {
    if (!announcerEl || !meta) return;
    announcerEl.textContent = '';
    requestAnimationFrame(() => {
      announcerEl.textContent = `Page affichée : ${meta.title}`;
    });
  }

  /* Résout les métadonnées éditoriales de chaque vue directement depuis PORTFOLIO_CONTENT */
  function describeView(viewName, content, direction) {
    const { site, projects, labo, parcours } = content;
    const dirPrefix = direction === 'prev' ? '← ' : direction === 'next' ? '→ ' : '';

    if (viewName === 'labo') {
      return {
        eyebrow: `${dirPrefix}LABO · EXPÉRIMENTATIONS`,
        title: labo.title,
        sub: 'Big Data · IA · Automatisation · Modélisation'
      };
    }

    if (viewName === 'parcours') {
      return {
        eyebrow: `${dirPrefix}PARCOURS · PROFIL & OUTILS`,
        title: parcours.title,
        sub: 'Formation MIAGE · Expérience · Boîte à outils'
      };
    }

    const pIdx = projects.findIndex((p) => p.id === viewName);
    if (pIdx !== -1) {
      const proj = projects[pIdx];
      const num = String(pIdx + 1).padStart(2, '0');
      return {
        eyebrow: `${dirPrefix}${num} · ÉTUDE DE CAS`,
        title: proj.navTitle,
        sub: (proj.card && proj.card.tags ? proj.card.tags : []).join(' · ')
      };
    }

    return {
      eyebrow: `${dirPrefix}00 · PORTFOLIO`,
      title: site.home.viewTitle || site.brand.homeLabel,
      sub: `${site.brand.fullName} · Data Engineering`
    };
  }

  /* Rideau diagonal : bord à 45° balayant du coin bas-gauche vers le coin haut-droit.
     enter : s 0→200 couvre l'écran ; leave : s 0→200 le dévoile. Coordonnées en %. */
  const diag = { s: 0 };
  const CLIP_HIDDEN = 'polygon(0% 100%, 0% 100%, 0% 100%)';
  function clipCover(s) {
    return `polygon(-100% 200%, ${s + 100}% 200%, ${s - 200}% -100%, -100% -100%)`;
  }
  function clipLeave(s) {
    return `polygon(${s + 100}% 200%, 200% 200%, 200% -100%, ${s - 200}% -100%)`;
  }
  function setClip(v) {
    curtainEl.style.clipPath = v;
    curtainEl.style.webkitClipPath = v;
  }

  function run(options) {
    const { meta, onSwap, onEnterReady, onComplete } = options;
    ensureDom();

    const motion = window.PORTFOLIO_MOTION;
    const gsap = window.gsap;

    /* Repli direct si GSAP est indisponible */
    if (!gsap) {
      onSwap();
      announce(meta);
      if (onEnterReady) onEnterReady();
      if (onComplete) onComplete();
      return;
    }

    if (busy) {
      queuedPayload = options;
      return;
    }

    busy = true;
    queuedPayload = null;

    eyebrowEl.textContent = meta.eyebrow || '';
    titleEl.textContent = meta.title || '';
    subEl.textContent = meta.sub || '';
    subEl.parentElement.style.display = meta.sub ? '' : 'none';

    if (motion && typeof motion.pauseScroll === 'function') {
      motion.pauseScroll();
    }

    rootEl.classList.add('is-active');

    /* Prépare les états initiaux sans aucun flash (y: 0 pour éviter tout cumul CSS) */
    setClip(CLIP_HIDDEN);
    gsap.set(barSegs, { scaleX: 0, transformOrigin: 'left center' });
    gsap.set(markEl, { y: 12, yPercent: 0, autoAlpha: 0, scale: 0.92 });
    gsap.set([eyebrowEl, titleEl, subEl], { y: 0, yPercent: 115, autoAlpha: 0 });

    const tl = gsap.timeline({
      onComplete: () => {
        rootEl.classList.remove('is-active');
        setClip(CLIP_HIDDEN);
        if (motion && typeof motion.resumeScroll === 'function') {
          motion.resumeScroll();
        }
        busy = false;
        if (onComplete) onComplete();

        if (queuedPayload) {
          const nextRun = queuedPayload;
          queuedPayload = null;
          run(nextRun);
        }
      }
    });

    /* Phase 1 : montée du rideau architectural + révélation du nom de page sélectionné */
    diag.s = 0;
    tl.fromTo(diag, { s: 0 }, {
      s: 210,
      immediateRender: false,
      duration: 0.42,
      ease: 'power3.inOut',
      onUpdate: () => setClip(clipCover(diag.s))
    })
      .to(
        barSegs,
        {
          scaleX: 1,
          duration: 0.3,
          stagger: 0.045,
          ease: 'power3.out'
        },
        0.1
      )
      .to(
        markEl,
        {
          y: 0,
          scale: 1,
          autoAlpha: 1,
          duration: 0.28,
          ease: 'power3.out'
        },
        0.13
      )
      .to(
        eyebrowEl,
        {
          yPercent: 0,
          autoAlpha: 1,
          duration: 0.26,
          ease: 'power4.out'
        },
        0.14
      )
      .to(
        titleEl,
        {
          yPercent: 0,
          autoAlpha: 1,
          duration: 0.32,
          ease: 'power4.out'
        },
        0.17
      )
      .to(
        subEl,
        {
          yPercent: 0,
          autoAlpha: 0.85,
          duration: 0.26,
          ease: 'power3.out'
        },
        0.22
      )
      /* Bascule silencieuse du DOM pendant que le rideau couvre intégralement l'écran */
      .add(() => {
        onSwap();
        announce(meta);
      }, 0.37)
      /* Courte respiration lisible pour identifier le nom de la page (~240 ms) */
      .to(
        [markEl, eyebrowEl, titleEl, subEl],
        {
          yPercent: -108,
          autoAlpha: 0,
          duration: 0.2,
          stagger: 0.02,
          ease: 'power3.in'
        },
        0.61
      )
      /* Phase 2 : lever du rideau vers le haut et entrée chorégraphiée de la nouvelle vue */
      .fromTo(
        diag,
        { s: 0 },
        {
          s: 210,
          immediateRender: false,
          duration: 0.44,
          ease: 'power3.inOut',
          onUpdate: () => setClip(clipLeave(diag.s))
        },
        0.67
      )
      .add(() => {
        if (onEnterReady) onEnterReady();
      }, 0.8);
  }

  function isBusy() {
    return busy;
  }

  return {
    describeView,
    run,
    isBusy
  };
})();
