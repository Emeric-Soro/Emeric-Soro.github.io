/* ==========================================================================
   SIMULATION INTERACTIVE DE LA RAFFINERIE MÉDAILLON (Bronze → Silver → Gold)
   - Particules Canvas légères, adaptées au DPR et au thème clair/sombre.
   - Rejets isolés à droite vers l'éclat détaché de la strate Silver.
   - Bouton Pause/Lecture accessible + mise en pause hors écran / onglet caché.
   ========================================================================== */

window.PORTFOLIO_MEDALLION = (function () {
  let teardownCurrent = null;

  function unmount() {
    if (window.PORTFOLIO_LOGO3D) {
      window.PORTFOLIO_LOGO3D.unmount();
    }
    if (teardownCurrent) {
      teardownCurrent();
      teardownCurrent = null;
    }
  }

  function readColors() {
    const style = getComputedStyle(document.documentElement);
    return {
      raw: style.getPropertyValue('--ink-3').trim() || '#57657a',
      bronze: style.getPropertyValue('--bronze').trim() || '#b36a44',
      silver: style.getPropertyValue('--silver').trim() || '#647e9c',
      gold: style.getPropertyValue('--gold').trim() || '#c49a42',
      reject: style.getPropertyValue('--reject').trim() || '#b03645'
    };
  }

  function mount(siteUi) {
    unmount();

    /* Priorité au rendu 3D Three.js du logo Strates Médaillon, repli 2D automatique si WebGL absent */
    if (window.PORTFOLIO_LOGO3D && window.PORTFOLIO_LOGO3D.mount(siteUi)) {
      return;
    }

    const stage = document.getElementById('refinery-stage');
    const canvas = document.getElementById('refinery-canvas');
    const legend = document.getElementById('refinery-legend');
    const pauseBtn = document.getElementById('refinery-pause');
    if (!stage || !canvas || !canvas.getContext) return;

    const ctx = canvas.getContext('2d');
    const ac = new AbortController();
    const { signal } = ac;

    let palette = readColors();
    let width = 0;
    let height = 0;
    let particles = [];
    let running = false;
    let userPaused = false;
    let inView = true;
    let lastTs = 0;
    let rafId = 0;
    let lockedLayer = null;

    /* Mise en évidence interactive d'une strate (clic/tap ou survol) */
    function setActiveLayer(layerId) {
      if (layerId) stage.dataset.active = layerId;
      else delete stage.dataset.active;

      if (legend) {
        legend.querySelectorAll('[data-layer-btn]').forEach((btn) => {
          btn.setAttribute('aria-pressed', btn.dataset.layerBtn === layerId ? 'true' : 'false');
        });
      }
    }

    stage.querySelectorAll('.refinery-layer').forEach((g) => {
      const id = g.dataset.layer;
      g.addEventListener('pointerenter', () => {
        if (!lockedLayer) setActiveLayer(id);
      }, { signal });
      g.addEventListener('pointerleave', () => {
        if (!lockedLayer) setActiveLayer(null);
      }, { signal });
      g.addEventListener('click', () => {
        lockedLayer = lockedLayer === id ? null : id;
        setActiveLayer(lockedLayer);
      }, { signal });
    });

    if (legend) {
      legend.querySelectorAll('[data-layer-btn]').forEach((btn) => {
        const id = btn.dataset.layerBtn;
        btn.addEventListener('pointerenter', () => {
          if (!lockedLayer) setActiveLayer(id);
        }, { signal });
        btn.addEventListener('pointerleave', () => {
          if (!lockedLayer) setActiveLayer(null);
        }, { signal });
        btn.addEventListener('click', () => {
          lockedLayer = lockedLayer === id ? null : id;
          setActiveLayer(lockedLayer);
        }, { signal });
      });
    }

    /* Particules de données traversant les strates */
    function spawnParticle(p, scattered) {
      p.x = width * 0.5 + (Math.random() - 0.5) * width * 0.14;
      p.y = scattered
        ? height * (0.12 + Math.random() * 0.74)
        : height * (0.1 + Math.random() * 0.04);
      p.speed = height * (0.075 + Math.random() * 0.055);
      p.radius = 2 + Math.random() * 1.8;
      p.invalid = Math.random() < 0.17;
      p.rejected = false;
      p.vx = 0;
      p.alpha = 1;
      return p;
    }

    function zoneForY(y) {
      if (y < height * 0.28) return 'raw';
      if (y < height * 0.48) return 'bronze';
      if (y < height * 0.68) return 'silver';
      return 'gold';
    }

    function drawFrame(dt) {
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        if (dt > 0) {
          if (p.rejected) {
            p.x += p.vx * dt;
            p.y += p.speed * 0.18 * dt;
            p.alpha -= dt * 0.75;
            if (p.alpha <= 0 || p.x > width * 0.94) spawnParticle(p, false);
          } else {
            p.y += p.speed * dt;
            if (p.invalid && p.y > height * 0.52) {
              p.rejected = true;
              p.vx = width * (0.24 + Math.random() * 0.12);
            }
            if (p.y > height * 0.88) spawnParticle(p, false);
          }
        }

        const fadeOut = p.rejected
          ? Math.max(0, p.alpha)
          : Math.max(0, Math.min(1, (height * 0.88 - p.y) / (height * 0.08)));
        const fadeIn = Math.max(0, Math.min(1, (p.y - height * 0.09) / (height * 0.06)));
        const opacity = fadeOut * fadeIn * 0.88;
        if (opacity <= 0.01) continue;

        const color = p.rejected ? palette.reject : palette[zoneForY(p.y)];
        ctx.save();
        ctx.globalAlpha = opacity;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        if (p.invalid) {
          ctx.lineWidth = 1.6;
          ctx.strokeStyle = color;
          ctx.stroke();
        } else {
          ctx.fillStyle = color;
          ctx.fill();
        }
        ctx.restore();
      }
    }

    function tick(now) {
      if (!running) return;
      const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;
      drawFrame(dt);
      rafId = requestAnimationFrame(tick);
    }

    function start() {
      if (running || userPaused || !inView || document.hidden) return;
      running = true;
      lastTs = performance.now();
      rafId = requestAnimationFrame(tick);
    }

    function stop() {
      running = false;
      cancelAnimationFrame(rafId);
    }

    function syncPauseButton() {
      if (!pauseBtn) return;
      const icons = window.PORTFOLIO_ICONS;
      pauseBtn.setAttribute('aria-pressed', userPaused ? 'true' : 'false');
      pauseBtn.setAttribute(
        'aria-label',
        userPaused ? siteUi.playAnimation : siteUi.pauseAnimation
      );
      pauseBtn.replaceChildren(icons.ui(userPaused ? 'play' : 'pause'));
    }

    if (pauseBtn) {
      syncPauseButton();
      pauseBtn.addEventListener('click', () => {
        userPaused = !userPaused;
        syncPauseButton();
        if (userPaused) stop();
        else start();
      }, { signal });
    }

    function resize() {
      const rect = stage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      palette = readColors();
      const count = Math.max(28, Math.min(64, Math.round((width * height) / 3800)));
      particles = Array.from({ length: count }, () => spawnParticle({}, true));
      drawFrame(0);
    }

    const ro = new ResizeObserver(resize);
    ro.observe(stage);

    const io = new IntersectionObserver((entries) => {
      inView = entries[0].isIntersecting;
      if (inView) start();
      else stop();
    });
    io.observe(stage);

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stop();
      else start();
    }, { signal });

    window.addEventListener('portfolio:themechange', () => {
      palette = readColors();
      drawFrame(0);
    }, { signal });

    resize();
    start();

    teardownCurrent = function () {
      stop();
      ro.disconnect();
      io.disconnect();
      ac.abort();
    };
  }

  return { mount, unmount };
})();
