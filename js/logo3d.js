/* ==========================================================================
   ANIMATION 3D THREE.JS DU LOGO OFFICIEL « STRATES MÉDAILLON »
   - Géométrie isométrique exacte issue de logos/01-strates-medaillon/symbol.svg
     en projection orthographique (zéro distorsion de marque).
   - Technique unique (logo-animation) : assemblage architectural « build-on »
     en 1,35 s (Gold → Silver → Bronze → éclat Rejets) avec settle franc.
   - Flux instancié 3D de particules Bronze → Silver → Gold + déviation Rejets.
   - Raycasting sur les strates synchronisé avec la légende interactive.
   - Synchronisation thème clair/sombre, Pause/Lecture, IntersectionObserver
     et fallback SVG si WebGL indisponible.
   - Hook ?logo-t=N / window.PORTFOLIO_LOGO3D.seek(t) pour capture déterministe.
   ========================================================================== */

(function () {
  'use strict';

  const THREE = window.THREE;
  if (!THREE) return;

  const REVEAL_DURATION = 1.35;

/* Crée une forme 2D polygone à coins arrondis tangents (convexe ou concave) */
function createRoundedPolygonShape(points, radius) {
  const shape = new THREE.Shape();
  const count = points.length;

  for (let i = 0; i < count; i++) {
    const prev = points[(i - 1 + count) % count];
    const curr = points[i];
    const next = points[(i + 1) % count];

    const v1x = prev[0] - curr[0];
    const v1y = prev[1] - curr[1];
    const len1 = Math.hypot(v1x, v1y);

    const v2x = next[0] - curr[0];
    const v2y = next[1] - curr[1];
    const len2 = Math.hypot(v2x, v2y);

    const r = Math.min(radius, len1 * 0.42, len2 * 0.42);
    const p1x = curr[0] + (v1x / len1) * r;
    const p1y = curr[1] + (v1y / len1) * r;
    const p2x = curr[0] + (v2x / len2) * r;
    const p2y = curr[1] + (v2y / len2) * r;

    if (i === 0) {
      shape.moveTo(p1x, p1y);
    } else {
      shape.lineTo(p1x, p1y);
    }
    shape.quadraticCurveTo(curr[0], curr[1], p2x, p2y);
  }
  shape.closePath();
  return shape;
}

/* Extrude une dalle horizontale centrée en Y (plan XZ) avec chanfrein fin */
function createSlabGeometry(shape, depth = 0.22, bevel = 0.045) {
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: -bevel * 0.15,
    bevelSegments: 4,
    curveSegments: 14
  });

  /* Extrusion le long de +Z local ; rotation +90° autour de X mappe (u, v) -> (x, z) et w -> -y */
  geo.rotateX(Math.PI / 2);
  /* Recentrer verticalement autour de y = 0 */
  geo.translate(0, depth * 0.5, 0);
  geo.computeVertexNormals();
  return geo;
}

function readThemePalette() {
  const root = document.documentElement;
  const style = getComputedStyle(root);
  const explicit = root.getAttribute('data-theme');
  const dark =
    explicit === 'dark' ||
    (explicit !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches);

  return {
    dark,
    raw: style.getPropertyValue('--ink-3').trim() || (dark ? '#899bb4' : '#57657a'),
    bronze: style.getPropertyValue('--bronze').trim() || (dark ? '#cb7f57' : '#b36a44'),
    silver: style.getPropertyValue('--silver').trim() || (dark ? '#8fa8c5' : '#647e9c'),
    gold: style.getPropertyValue('--gold').trim() || (dark ? '#dab058' : '#c49a42'),
    reject: style.getPropertyValue('--reject').trim() || (dark ? '#e47482' : '#b03645'),
    guide: dark ? '#6c7e98' : '#64748b',
    edgeTint: dark ? '#eef2f8' : '#111827'
  };
}

function detectWebGL() {
  try {
    const testCanvas = document.createElement('canvas');
    const gl =
      testCanvas.getContext('webgl2', { alpha: true, antialias: true }) ||
      testCanvas.getContext('webgl', { alpha: true, antialias: true });
    if (!gl) return false;
    const ext = gl.getExtension('WEBGL_lose_context');
    if (ext) ext.loseContext();
    return true;
  } catch (_) {
    return false;
  }
}

function createController() {
  let activeInstance = null;

  function unmount() {
    if (activeInstance) {
      activeInstance.dispose();
      activeInstance = null;
    }
  }

  function seek(t) {
    if (activeInstance && typeof activeInstance.seek === 'function') {
      activeInstance.seek(t);
    }
  }

  function mount(siteUi) {
    unmount();

    const stage = document.getElementById('refinery-stage');
    const legend = document.getElementById('refinery-legend');
    const pauseBtn = document.getElementById('refinery-pause');
    if (!stage) return false;

    const frozenParam = new URLSearchParams(window.location.search).get('logo-t');
    const isFrozenHarness = frozenParam !== null && !Number.isNaN(parseFloat(frozenParam));

    if (!detectWebGL()) {
      stage.dataset.renderer = 'svg-fallback';
      return false;
    }

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: isFrozenHarness
      });
    } catch (_) {
      stage.dataset.renderer = 'svg-fallback';
      return false;
    }

    const ac = new AbortController();
    const { signal } = ac;

    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;

    const webglCanvas = renderer.domElement;
    webglCanvas.className = 'refinery-webgl';
    webglCanvas.setAttribute('aria-hidden', 'true');

    /* Insère le canvas WebGL et les callouts typographiques synchronisés */
    stage.querySelectorAll('.refinery-webgl, .refinery-labels-3d').forEach((n) => n.remove());
    stage.insertBefore(webglCanvas, stage.firstChild);

    const labelsLayer = document.createElement('div');
    labelsLayer.className = 'refinery-labels-3d';
    labelsLayer.setAttribute('aria-hidden', 'true');
    const labelSpecs = [
      { id: 'bronze', text: 'Bronze', side: 'left', anchor: new THREE.Vector3(-1.06, 0.78, 1.06) },
      { id: 'silver', text: 'Silver', side: 'left', anchor: new THREE.Vector3(-1.06, 0.0, 1.06) },
      { id: 'gold', text: 'Gold', side: 'left', anchor: new THREE.Vector3(-1.06, -0.78, 1.06) },
      { id: 'rejets', text: 'Rejets', side: 'right', anchor: new THREE.Vector3(1.14, 0.0, -1.14) }
    ];
    const labelEls = new Map();
    for (const spec of labelSpecs) {
      const span = document.createElement('span');
      span.className = `refinery-callout is-${spec.side}`;
      span.dataset.layer = spec.id;
      span.textContent = spec.text;
      labelsLayer.appendChild(span);
      labelEls.set(spec.id, { el: span, spec });
    }
    stage.appendChild(labelsLayer);

    /* Active le mode 3D (masque le SVG statique sans le supprimer pour le fallback) */
    stage.dataset.renderer = 'three';

    /* Scène et caméra orthographique isométrique pure (azimuth 45°, élévation 35.264°) */
    const scene = new THREE.Scene();
    const FRUSTUM_HALF = 2.42;
    const camera = new THREE.OrthographicCamera(-FRUSTUM_HALF, FRUSTUM_HALF, FRUSTUM_HALF, -FRUSTUM_HALF, 0.1, 40);
    camera.position.set(7.5, 7.5, 7.5);
    camera.lookAt(0, 0, 0);

    /* Éclairage studio minéral 3 points (zéro néon, contraste architectural net) */
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x3b4963, 1.35);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.65);
    keyLight.position.set(5.5, 11, 4.2);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xd8e8fa, 0.9);
    fillLight.position.set(-8, 3.5, 6);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xf6e6c8, 0.6);
    rimLight.position.set(-4, -5, -8);
    scene.add(rimLight);

    /* Groupe racine (parallaxe douce + settle final) */
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const palette = readThemePalette();
    const geometriesToDispose = [];
    const materialsToDispose = [];

    /* --- 1. Géométries des 4 pièces exactes du symbole Strates Médaillon --- */
    const fullSquareShape = createRoundedPolygonShape(
      [
        [-0.98, -0.98],
        [0.98, -0.98],
        [0.98, 0.98],
        [-0.98, 0.98]
      ],
      0.11
    );

    /* Strate Silver principale avec encoche franche côté +X / -Z (fidèle à symbol.svg) */
    const silverMainShape = createRoundedPolygonShape(
      [
        [-0.98, -0.98],
        [0.18, -0.98],
        [0.18, -0.04],
        [0.98, -0.04],
        [0.98, 0.98],
        [-0.98, 0.98]
      ],
      0.095
    );

    /* Éclat Rejets détaché sur l'aile droite (canal d'air franc v = -0.34..-0.04) */
    const rejectShardShape = createRoundedPolygonShape(
      [
        [0.34, -0.98],
        [0.98, -0.98],
        [0.98, -0.34],
        [0.34, -0.34]
      ],
      0.08
    );

    const bronzeGeo = createSlabGeometry(fullSquareShape, 0.2, 0.042);
    const silverGeo = createSlabGeometry(silverMainShape, 0.25, 0.042);
    const rejectGeo = createSlabGeometry(rejectShardShape, 0.25, 0.042);
    const goldGeo = createSlabGeometry(fullSquareShape, 0.25, 0.042);
    geometriesToDispose.push(bronzeGeo, silverGeo, rejectGeo, goldGeo);

    function makeStratumMaterial(hexColor) {
      const mat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(hexColor),
        roughness: 0.36,
        metalness: 0.16,
        clearcoat: 0.28,
        clearcoatRoughness: 0.36,
        transparent: true,
        opacity: 1
      });
      materialsToDispose.push(mat);
      return mat;
    }

    function makeStratumUnit(id, geo, hexColor, restPos, hoverOffset) {
      const group = new THREE.Group();
      group.position.copy(restPos);

      const mat = makeStratumMaterial(hexColor);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.userData.layerId = id;
      group.add(mesh);

      const edgeGeo = new THREE.EdgesGeometry(geo, 32);
      geometriesToDispose.push(edgeGeo);
      const edgeMat = new THREE.LineBasicMaterial({
        color: new THREE.Color(palette.edgeTint),
        transparent: true,
        opacity: palette.dark ? 0.18 : 0.12
      });
      materialsToDispose.push(edgeMat);
      const edges = new THREE.LineSegments(edgeGeo, edgeMat);
      group.add(edges);

      rootGroup.add(group);

      return {
        id,
        group,
        mesh,
        mat,
        edgeMat,
        restPos: restPos.clone(),
        hoverOffset: hoverOffset.clone(),
        baseColor: new THREE.Color(hexColor),
        revealState: { yOffset: 0, xOffset: 0, zOffset: 0, scale: 1, opacity: 1 },
        focusState: { lift: 0, dim: 0 }
      };
    }

    const strata = {
      bronze: makeStratumUnit(
        'bronze',
        bronzeGeo,
        palette.bronze,
        new THREE.Vector3(0, 0.78, 0),
        new THREE.Vector3(0, 0.16, 0)
      ),
      silver: makeStratumUnit(
        'silver',
        silverGeo,
        palette.silver,
        new THREE.Vector3(0, 0.0, 0),
        new THREE.Vector3(0, 0.12, 0)
      ),
      rejets: makeStratumUnit(
        'rejets',
        rejectGeo,
        palette.reject,
        new THREE.Vector3(0.06, 0.0, -0.06),
        new THREE.Vector3(0.24, 0.08, -0.24)
      ),
      gold: makeStratumUnit(
        'gold',
        goldGeo,
        palette.gold,
        new THREE.Vector3(0, -0.78, 0),
        new THREE.Vector3(0, -0.14, 0)
      )
    };

    const strataList = Object.values(strata);
    const pickableMeshes = strataList.map((s) => s.mesh);

    /* --- 2. Guides d'axe de raffinage (axe vertical central + canal de rejets) --- */
    const guideMat = new THREE.LineDashedMaterial({
      color: new THREE.Color(palette.guide),
      dashSize: 0.09,
      gapSize: 0.09,
      transparent: true,
      opacity: 0.34
    });
    materialsToDispose.push(guideMat);

    const vAxisGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 1.72, 0),
      new THREE.Vector3(0, -1.72, 0)
    ]);
    geometriesToDispose.push(vAxisGeo);
    const vAxisLine = new THREE.Line(vAxisGeo, guideMat);
    vAxisLine.computeLineDistances();
    rootGroup.add(vAxisLine);

    const rAxisGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0.18, 0.0, -0.18),
      new THREE.Vector3(1.18, 0.0, -1.18)
    ]);
    geometriesToDispose.push(rAxisGeo);
    const rAxisLine = new THREE.Line(rAxisGeo, guideMat);
    rAxisLine.computeLineDistances();
    rootGroup.add(rAxisLine);

    /* --- 3. Flux de données 3D instancié (un seul draw call) --- */
    const PARTICLE_COUNT = 42;
    const pGeo = new THREE.OctahedronGeometry(0.044, 1);
    const pMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.3,
      metalness: 0.1,
      transparent: true,
      opacity: 0.92
    });
    geometriesToDispose.push(pGeo);
    materialsToDispose.push(pMat);

    const particleMesh = new THREE.InstancedMesh(pGeo, pMat, PARTICLE_COUNT);
    particleMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    rootGroup.add(particleMesh);

    const flowState = { opacity: 1 };
    const particles = [];
    const dummy = new THREE.Object3D();
    const tmpColor = new THREE.Color();
    const cRaw = new THREE.Color(palette.raw);
    const cBronze = new THREE.Color(palette.bronze);
    const cSilver = new THREE.Color(palette.silver);
    const cGold = new THREE.Color(palette.gold);
    const cReject = new THREE.Color(palette.reject);

    /* PRNG déterministe pour une composition équilibrée dès la frame 0 */
    let seed = 4217;
    function rand() {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    }

    function resetParticle(p, scattered) {
      const angle = rand() * Math.PI * 2;
      const spread = 0.05 + rand() * 0.28;
      /* Légèrement avancé vers le plan frontal (+0.22, +0.22) pour rester lisible entre les strates */
      p.x = 0.22 + Math.cos(angle) * spread;
      p.z = 0.22 + Math.sin(angle) * spread;
      p.y = scattered ? -1.62 + rand() * 3.3 : 1.56 + rand() * 0.16;
      p.speed = 0.46 + rand() * 0.28;
      p.scale = 0.78 + rand() * 0.52;
      p.invalid = rand() < 0.2;
      p.rejected = false;
      p.rejectT = 0;
      p.spin = (rand() - 0.5) * 1.4;
      return p;
    }

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push(resetParticle({}, true));
    }

    function updateParticles(dt) {
      const baseOpacity = flowState.opacity;
      pMat.opacity = 0.94 * baseOpacity;
      guideMat.opacity = (palette.dark ? 0.36 : 0.28) * baseOpacity;

      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const p = particles[i];

        if (dt > 0) {
          if (p.rejected) {
            p.rejectT += dt * 0.95;
            /* Déviation nette le long du canal isométrique droit (+X, -Z) vers l'éclat Rejets */
            p.x += dt * 1.05;
            p.z -= dt * 1.05;
            p.y -= dt * 0.05;
            if (p.rejectT >= 1.0) resetParticle(p, false);
          } else {
            p.y -= p.speed * dt;
            if (p.invalid && p.y <= 0.12) {
              p.rejected = true;
              p.rejectT = 0;
            }
            if (p.y < -1.68) resetParticle(p, false);
          }
        }

        let fade = 1;
        if (p.rejected) {
          fade = Math.max(0, 1 - p.rejectT);
        } else {
          const fadeIn = Math.max(0, Math.min(1, (1.68 - p.y) / 0.28));
          const fadeOut = Math.max(0, Math.min(1, (p.y + 1.68) / 0.28));
          fade = fadeIn * fadeOut;
        }

        const finalScale = p.scale * Math.max(0.001, fade) * (0.25 + 0.75 * baseOpacity);
        dummy.position.set(p.x, p.y, p.z);
        dummy.rotation.set(p.y * 2.2, p.spin * p.y, 0);
        dummy.scale.setScalar(p.invalid ? finalScale * 1.15 : finalScale);
        dummy.updateMatrix();
        particleMesh.setMatrixAt(i, dummy.matrix);

        if (p.rejected) {
          tmpColor.copy(cReject);
        } else if (p.y > 0.84) {
          tmpColor.copy(cRaw);
        } else if (p.y > 0.08) {
          tmpColor.copy(cBronze);
        } else if (p.y > -0.72) {
          tmpColor.copy(cSilver);
        } else {
          tmpColor.copy(cGold);
        }
        particleMesh.setColorAt(i, tmpColor);
      }

      particleMesh.instanceMatrix.needsUpdate = true;
      if (particleMesh.instanceColor) particleMesh.instanceColor.needsUpdate = true;
    }

    /* --- 4. Animation « build-on » du logo (1 seule technique, 1,35 s) --- */
    const revealTl = window.gsap
      ? window.gsap.timeline({ paused: true })
      : null;

    if (revealTl) {
      /* État initial de l'assemblage */
      strata.gold.revealState = { yOffset: -0.44, xOffset: 0, zOffset: 0, scale: 0.92, opacity: 0 };
      strata.silver.revealState = { yOffset: -0.22, xOffset: 0, zOffset: 0, scale: 0.92, opacity: 0 };
      strata.bronze.revealState = { yOffset: 0.48, xOffset: 0, zOffset: 0, scale: 0.92, opacity: 0 };
      strata.rejets.revealState = { yOffset: 0, xOffset: -0.26, zOffset: 0.26, scale: 0.9, opacity: 0 };
      flowState.opacity = 0;

      revealTl
        .to(
          strata.gold.revealState,
          { yOffset: 0, scale: 1, opacity: 1, duration: 0.62, ease: 'power4.out' },
          0.0
        )
        .to(
          strata.silver.revealState,
          { yOffset: 0, scale: 1, opacity: 1, duration: 0.62, ease: 'power4.out' },
          0.14
        )
        .to(
          strata.bronze.revealState,
          { yOffset: 0, scale: 1, opacity: 1, duration: 0.64, ease: 'power4.out' },
          0.28
        )
        .to(
          strata.rejets.revealState,
          { xOffset: 0, zOffset: 0, scale: 1, opacity: 1, duration: 0.6, ease: 'expo.out' },
          0.48
        )
        .to(
          flowState,
          { opacity: 1, duration: 0.5, ease: 'power2.out' },
          0.82
        )
        .fromTo(
          rootGroup.scale,
          { x: 0.985, y: 0.985, z: 0.985 },
          { x: 1, y: 1, z: 1, duration: 0.35, ease: 'power2.out' },
          0.95
        );
    }

    /* --- 5. Interaction strates (légende + raycasting direct sur le modèle 3D) --- */
    let activeLayer = null;
    let lockedLayer = null;
    const dimColor = new THREE.Color();

    function setActiveLayer(layerId) {
      if (activeLayer === layerId) return;
      activeLayer = layerId;

      if (layerId) stage.dataset.active = layerId;
      else delete stage.dataset.active;

      if (legend) {
        legend.querySelectorAll('[data-layer-btn]').forEach((btn) => {
          btn.setAttribute('aria-pressed', btn.dataset.layerBtn === lockedLayer ? 'true' : 'false');
          btn.dataset.active = btn.dataset.layerBtn === layerId ? 'true' : 'false';
        });
      }

      for (const s of strataList) {
        const isTarget = layerId === s.id;
        const isDimmed = Boolean(layerId && !isTarget);
        const labelEntry = labelEls.get(s.id);
        if (labelEntry) {
          labelEntry.el.dataset.active = isTarget ? 'true' : 'false';
          labelEntry.el.dataset.dimmed = isDimmed ? 'true' : 'false';
        }

        if (window.gsap) {
          window.gsap.to(s.focusState, {
            lift: isTarget ? 1 : 0,
            dim: isDimmed ? 1 : 0,
            duration: 0.42,
            ease: 'power3.out',
            overwrite: 'auto'
          });
        } else {
          s.focusState.lift = isTarget ? 1 : 0;
          s.focusState.dim = isDimmed ? 1 : 0;
        }
      }
    }

    if (legend) {
      legend.querySelectorAll('[data-layer-btn]').forEach((btn) => {
        const id = btn.dataset.layerBtn;
        btn.addEventListener(
          'pointerenter',
          () => {
            if (!lockedLayer) setActiveLayer(id);
          },
          { signal }
        );
        btn.addEventListener(
          'pointerleave',
          () => {
            if (!lockedLayer) setActiveLayer(null);
          },
          { signal }
        );
        btn.addEventListener(
          'click',
          () => {
            lockedLayer = lockedLayer === id ? null : id;
            setActiveLayer(lockedLayer);
          },
          { signal }
        );
      });
    }

    /* Parallaxe pointeur retenue (±6° yaw, ±3.5° pitch) + raycasting sur les dalles */
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const pointerTarget = { rx: 0, ry: 0 };
    const pointerCurrent = { rx: 0, ry: 0 };
    const finePointer = window.matchMedia('(pointer: fine)').matches;

    function updateRayHit(clientX, clientY) {
      const rect = webglCanvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(pickableMeshes, false);
      return hits.length ? hits[0].object.userData.layerId : null;
    }

    if (finePointer) {
      stage.addEventListener(
        'pointermove',
        (e) => {
          const rect = stage.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
          pointerTarget.ry = nx * 0.11;
          pointerTarget.rx = ny * 0.065;
          const hit = updateRayHit(e.clientX, e.clientY);
          stage.style.cursor = hit ? 'pointer' : '';
          if (!lockedLayer) setActiveLayer(hit);
        },
        { signal }
      );

      stage.addEventListener(
        'pointerleave',
        () => {
          pointerTarget.rx = 0;
          pointerTarget.ry = 0;
          stage.style.cursor = '';
          if (!lockedLayer) setActiveLayer(null);
        },
        { signal }
      );
    }

    stage.addEventListener(
      'click',
      (e) => {
        if (e.target.closest('button')) return;
        const hit = updateRayHit(e.clientX, e.clientY);
        if (!hit && !lockedLayer) return;
        lockedLayer = hit && lockedLayer !== hit ? hit : null;
        setActiveLayer(lockedLayer);
      },
      { signal }
    );

    /* --- 6. Synchronisation des couleurs au changement de thème --- */
    function applyThemeColors() {
      const next = readThemePalette();
      palette.dark = next.dark;
      palette.raw = next.raw;
      palette.bronze = next.bronze;
      palette.silver = next.silver;
      palette.gold = next.gold;
      palette.reject = next.reject;
      palette.guide = next.guide;
      palette.edgeTint = next.edgeTint;

      strata.bronze.baseColor.set(next.bronze);
      strata.silver.baseColor.set(next.silver);
      strata.rejets.baseColor.set(next.reject);
      strata.gold.baseColor.set(next.gold);

      cRaw.set(next.raw);
      cBronze.set(next.bronze);
      cSilver.set(next.silver);
      cGold.set(next.gold);
      cReject.set(next.reject);

      guideMat.color.set(next.guide);
      hemiLight.intensity = next.dark ? 1.15 : 1.42;
      keyLight.intensity = next.dark ? 1.85 : 1.62;
      fillLight.intensity = next.dark ? 1.05 : 0.88;
      for (const s of strataList) {
        s.edgeMat.color.set(next.edgeTint);
      }

      if (isFrozenHarness) renderOnce(0);
    }

    window.addEventListener('portfolio:themechange', applyThemeColors, { signal });

    /* --- 7. Projection précise des labels HTML sur les strates 3D --- */
    const projVec = new THREE.Vector3();
    let stageW = 0;
    let stageH = 0;

    function updateProjectedLabels() {
      if (!stageW || !stageH) return;
      rootGroup.updateMatrixWorld(true);

      for (const { el, spec } of labelEls.values()) {
        const unit = strata[spec.id];
        projVec.copy(spec.anchor);
        if (unit) {
          projVec.x += unit.group.position.x - unit.restPos.x;
          projVec.y += unit.group.position.y - unit.restPos.y;
          projVec.z += unit.group.position.z - unit.restPos.z;
        }
        projVec.applyMatrix4(rootGroup.matrixWorld);
        projVec.project(camera);

        const px = (projVec.x * 0.5 + 0.5) * stageW;
        const py = (-projVec.y * 0.5 + 0.5) * stageH;
        el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0)`;
        el.style.opacity = String(Math.max(0, Math.min(1, unit ? unit.revealState.opacity : 1)));
      }
    }

    /* --- 8. Boucle de rendu sobre, pausable, sensible à la visibilité --- */
    let elapsed = 0;
    let running = false;
    let userPaused = false;
    let inView = true;
    let lastTs = 0;
    let rafId = 0;

    function applyStrataTransforms(timeSec) {
      const dimTargetHex = palette.dark ? 0x1b2436 : 0xcbd3df;
      dimColor.setHex(dimTargetHex);

      strataList.forEach((s, idx) => {
        const rs = s.revealState;
        const fs = s.focusState;
        const breathe =
          userPaused || isFrozenHarness
            ? 0
            : Math.sin(timeSec * 1.15 + idx * 0.95) * 0.022;

        s.group.position.set(
          s.restPos.x + rs.xOffset + s.hoverOffset.x * fs.lift,
          s.restPos.y + rs.yOffset + s.hoverOffset.y * fs.lift + breathe,
          s.restPos.z + rs.zOffset + s.hoverOffset.z * fs.lift
        );
        s.group.scale.setScalar(rs.scale);

        s.mat.color.copy(s.baseColor).lerp(dimColor, fs.dim * 0.62);
        s.mat.opacity = rs.opacity * (1 - fs.dim * 0.28);
        s.edgeMat.opacity =
          rs.opacity *
          (fs.lift > 0.05
            ? palette.dark
              ? 0.42
              : 0.34
            : palette.dark
              ? 0.17
              : 0.11) *
          (1 - fs.dim * 0.5);
      });
    }

    function renderOnce(dt) {
      if (!isFrozenHarness && dt > 0) {
        const smooth = 1 - Math.exp(-7.5 * dt);
        pointerCurrent.rx += (pointerTarget.rx - pointerCurrent.rx) * smooth;
        pointerCurrent.ry += (pointerTarget.ry - pointerCurrent.ry) * smooth;
        rootGroup.rotation.x = pointerCurrent.rx;
        rootGroup.rotation.y = pointerCurrent.ry;
      }

      applyStrataTransforms(elapsed);
      updateParticles(userPaused || isFrozenHarness ? 0 : dt);
      renderer.render(scene, camera);
      updateProjectedLabels();
    }

    function tick(now) {
      if (!running) return;
      const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;
      if (!userPaused) elapsed += dt;
      renderOnce(dt);
      rafId = requestAnimationFrame(tick);
    }

    function start() {
      if (running || isFrozenHarness || !inView || document.hidden) return;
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
      if (icons) pauseBtn.replaceChildren(icons.ui(userPaused ? 'play' : 'pause'));
    }

    if (pauseBtn) {
      syncPauseButton();
      pauseBtn.addEventListener(
        'click',
        () => {
          userPaused = !userPaused;
          syncPauseButton();
          if (userPaused) {
            if (revealTl && revealTl.isActive()) revealTl.pause();
          } else {
            if (revealTl && revealTl.progress() < 1) revealTl.play();
            start();
          }
          renderOnce(0);
        },
        { signal }
      );
    }

    function resize() {
      const rect = stage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      stageW = rect.width;
      stageH = rect.height;
      const aspect = stageW / stageH;

      camera.left = -FRUSTUM_HALF * aspect;
      camera.right = FRUSTUM_HALF * aspect;
      camera.top = FRUSTUM_HALF;
      camera.bottom = -FRUSTUM_HALF;
      camera.updateProjectionMatrix();

      renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
      renderer.setSize(stageW, stageH, false);
      renderOnce(0);
    }

    const ro = new ResizeObserver(resize);
    ro.observe(stage);

    const io = new IntersectionObserver((entries) => {
      inView = entries[0].isIntersecting;
      if (inView) start();
      else stop();
    });
    io.observe(stage);

    document.addEventListener(
      'visibilitychange',
      () => {
        if (document.hidden) stop();
        else start();
      },
      { signal }
    );

    /* Gestion propre d'une perte de contexte GPU -> bascule transparente sur le SVG */
    webglCanvas.addEventListener(
      'webglcontextlost',
      (e) => {
        e.preventDefault();
        stop();
        stage.dataset.renderer = 'svg-fallback';
      },
      { signal }
    );

    resize();

    /* Mode capture déterministe (?logo-t=N) ou lancement normal */
    function seekTo(timeSec) {
      const clamped = Math.max(0, Number(timeSec) || 0);
      if (revealTl) {
        revealTl.pause();
        revealTl.seek(Math.min(REVEAL_DURATION, clamped));
      }
      elapsed = clamped;
      renderOnce(0);
    }

    if (isFrozenHarness) {
      seekTo(parseFloat(frozenParam));
      window.__logoReady = true;
    } else {
      if (revealTl) revealTl.play(0);
      start();
      window.__logoReady = true;
    }

    activeInstance = {
      seek: seekTo,
      dispose() {
        stop();
        if (revealTl) revealTl.kill();
        if (window.gsap) {
          strataList.forEach((s) => window.gsap.killTweensOf(s.focusState));
        }
        ro.disconnect();
        io.disconnect();
        ac.abort();
        geometriesToDispose.forEach((g) => g.dispose());
        materialsToDispose.forEach((m) => m.dispose());
        renderer.dispose();
        webglCanvas.remove();
        labelsLayer.remove();
        delete stage.dataset.renderer;
      }
    };

    return true;
  }

  return {
    mount,
    unmount,
    seek,
    duration: REVEAL_DURATION,
    isSupported: detectWebGL
  };
}

  window.PORTFOLIO_LOGO3D = createController();
  window.dispatchEvent(new CustomEvent('portfolio:logo3d-ready'));
})();
