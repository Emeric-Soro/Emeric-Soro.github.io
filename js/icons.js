/* ==========================================================================
   ICÔNES VECTORIELLES UNIFIÉES & SYMBOLE OFFICIEL STRATES MÉDAILLON
   Trait cohérent (1.65px, extrémités arrondies) + géométrie brand 100/100.
   ========================================================================== */

window.PORTFOLIO_ICONS = (function () {
  const SVG_NS = 'http://www.w3.org/2000/svg';

  function makeSvg(viewBox, className, children, ariaHidden = true) {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', viewBox);
    svg.setAttribute('fill', 'none');
    if (className) svg.setAttribute('class', className);
    if (ariaHidden) svg.setAttribute('aria-hidden', 'true');
    for (const spec of children) {
      const el = document.createElementNS(SVG_NS, spec.tag);
      for (const [k, v] of Object.entries(spec.attrs)) {
        el.setAttribute(k, String(v));
      }
      svg.appendChild(el);
    }
    return svg;
  }

  /* Symbole officiel Strates Médaillon (logos/01-strates-medaillon/symbol.svg) */
  function brandMark(className, useDarkPalette = false) {
    const bronze = useDarkPalette ? '#CB7F57' : 'var(--bronze)';
    const silver = useDarkPalette ? '#8FA8C5' : 'var(--silver)';
    const gold = useDarkPalette ? '#DAB058' : 'var(--gold)';

    return makeSvg('0 0 256 256', className, [
      {
        tag: 'path',
        attrs: {
          class: 'bm-bronze',
          d: 'M122.8 38.2 Q128 35.2 133.2 38.2 L210.8 83 Q216 86 210.8 89 L133.2 133.8 Q128 136.8 122.8 133.8 L45.2 89 Q40 86 45.2 83 Z',
          fill: bronze
        }
      },
      {
        tag: 'path',
        attrs: {
          class: 'bm-silver',
          d: 'M40 106 Q40 101 44.3 103.5 L124.1 149.6 Q128 151.8 131.9 149.6 L165 130.5 Q168 128.7 168 132.2 L168 150.2 Q168 153.7 165 155.5 L132.3 174.3 Q128 176.8 123.7 174.3 L44.3 128.5 Q40 126 40 121 Z',
          fill: silver
        }
      },
      {
        tag: 'path',
        attrs: {
          class: 'bm-reject',
          d: 'M184 123 Q184 119.5 187 117.7 L213 102.8 Q216 101 216 104.5 L216 122.5 Q216 126 213 127.8 L187 142.7 Q184 144.5 184 141 Z',
          fill: silver
        }
      },
      {
        tag: 'path',
        attrs: {
          class: 'bm-gold',
          d: 'M40 146 Q40 141 44.3 143.5 L124.1 189.6 Q128 191.8 131.9 189.6 L211.7 143.5 Q216 141 216 146 L216 161 Q216 166 211.7 168.5 L133.2 213.8 Q128 216.8 122.8 213.8 L44.3 168.5 Q40 166 40 161 Z',
          fill: gold
        }
      }
    ]);
  }

  const STROKE = {
    stroke: 'currentColor',
    'stroke-width': '1.7',
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round'
  };

  function ui(name, className) {
    switch (name) {
      case 'arrowRight':
        return makeSvg('0 0 20 20', className, [
          { tag: 'path', attrs: { d: 'M4 10h12M11 5l5 5-5 5', ...STROKE } }
        ]);
      case 'arrowLeft':
        return makeSvg('0 0 20 20', className, [
          { tag: 'path', attrs: { d: 'M16 10H4M9 5l-5 5 5 5', ...STROKE } }
        ]);
      case 'arrowDown':
        return makeSvg('0 0 20 20', className, [
          { tag: 'path', attrs: { d: 'M10 4v12M5 11l5 5 5-5', ...STROKE } }
        ]);
      case 'arrowUp':
        return makeSvg('0 0 20 20', className, [
          { tag: 'path', attrs: { d: 'M10 16V4M5 9l5-5 5 5', ...STROKE } }
        ]);
      case 'arrowUpRight':
        return makeSvg('0 0 20 20', className, [
          { tag: 'path', attrs: { d: 'M6 14L14 6M8 6h6v6', ...STROKE } }
        ]);
      case 'chevronRight':
        return makeSvg('0 0 20 20', className, [
          { tag: 'path', attrs: { d: 'M7.5 4.5L13 10l-5.5 5.5', ...STROKE } }
        ]);
      case 'menu':
        return makeSvg('0 0 24 24', className, [
          { tag: 'path', attrs: { d: 'M4 7h16M4 12h16M4 17h11', ...STROKE } }
        ]);
      case 'close':
        return makeSvg('0 0 24 24', className, [
          { tag: 'path', attrs: { d: 'M6 6l12 12M18 6L6 18', ...STROKE } }
        ]);
      case 'moon':
        return makeSvg('0 0 24 24', className, [
          { tag: 'path', attrs: { d: 'M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z', ...STROKE } }
        ]);
      case 'sun':
        return makeSvg('0 0 24 24', className, [
          { tag: 'circle', attrs: { cx: 12, cy: 12, r: 4, ...STROKE } },
          { tag: 'path', attrs: { d: 'M12 2.5v2.5M12 19v2.5M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M2.5 12H5M19 12h2.5M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8', ...STROKE } }
        ]);
      case 'copy':
        return makeSvg('0 0 20 20', className, [
          { tag: 'rect', attrs: { x: 7, y: 7, width: 9, height: 10, rx: 1.8, ...STROKE } },
          { tag: 'path', attrs: { d: 'M4 13V4.8A1.8 1.8 0 0 1 5.8 3H13', ...STROKE } }
        ]);
      case 'check':
        return makeSvg('0 0 20 20', className, [
          { tag: 'path', attrs: { d: 'M4 10.5l4 4 8-9', ...STROKE } }
        ]);
      case 'pause':
        return makeSvg('0 0 20 20', className, [
          { tag: 'path', attrs: { d: 'M7 5v10M13 5v10', ...STROKE, 'stroke-width': '2' } }
        ]);
      case 'play':
        return makeSvg('0 0 20 20', className, [
          { tag: 'path', attrs: { d: 'M7 5.2l8.5 4.8L7 14.8Z', fill: 'currentColor' } }
        ]);
      case 'table':
        return makeSvg('0 0 24 24', className, [
          { tag: 'rect', attrs: { x: 4, y: 4, width: 16, height: 16, rx: 2, ...STROKE } },
          { tag: 'path', attrs: { d: 'M4 9.5h16M4 14.5h16M10 9.5V20', ...STROKE } }
        ]);
      case 'bars':
        return makeSvg('0 0 24 24', className, [
          { tag: 'rect', attrs: { x: 3, y: 13, width: 3.6, height: 7, rx: 1, fill: 'var(--silver)' } },
          { tag: 'rect', attrs: { x: 8.8, y: 9, width: 3.6, height: 11, rx: 1, fill: 'var(--silver)' } },
          { tag: 'rect', attrs: { x: 14.6, y: 4, width: 3.6, height: 16, rx: 1, fill: 'var(--gold)' } },
          { tag: 'rect', attrs: { x: 20.4, y: 11, width: 3.6, height: 9, rx: 1, fill: 'var(--bronze)' } }
        ]);
      case 'restart':
        return makeSvg('0 0 24 24', className, [
          { tag: 'path', attrs: { d: 'M4 12a8 8 0 1 0 2.5-5.8', ...STROKE } },
          { tag: 'path', attrs: { d: 'M4 4v4.5h4.5', ...STROKE } }
        ]);
      case 'document':
        return makeSvg('0 0 24 24', className, [
          { tag: 'path', attrs: { d: 'M7 3h7l5 5v13H7V3Z', ...STROKE } },
          { tag: 'path', attrs: { d: 'M14 3v5h5M10 13h6M10 17h6', ...STROKE } }
        ]);
      case 'tray':
        return makeSvg('0 0 24 24', className, [
          { tag: 'path', attrs: { d: 'M4 13l2.2-8h11.6L20 13', ...STROKE } },
          { tag: 'path', attrs: { d: 'M4 13v6h16v-6h-5a3 3 0 0 1-6 0H4Z', ...STROKE } }
        ]);
      case 'target':
        return makeSvg('0 0 24 24', className, [
          { tag: 'circle', attrs: { cx: 12, cy: 12, r: 8, ...STROKE } },
          { tag: 'circle', attrs: { cx: 12, cy: 12, r: 3, ...STROKE } },
          { tag: 'path', attrs: { d: 'M12 2v3M12 19v3M2 12h3M19 12h3', ...STROKE } }
        ]);
      default:
        return makeSvg('0 0 20 20', className, []);
    }
  }

  /* Glyphes architecturaux sobres pour chaque ligne d'étude de cas */
  function projectGlyph(name, className) {
    switch (name) {
      case 'strata':
        return brandMark(className, false);
      case 'metric':
        return makeSvg('0 0 32 32', className, [
          { tag: 'path', attrs: { d: 'M4 22h24', stroke: 'var(--rule-strong)', 'stroke-width': '1.6', 'stroke-linecap': 'round' } },
          { tag: 'rect', attrs: { x: 5, y: 14, width: 5, height: 8, rx: 1, fill: 'var(--bronze)' } },
          { tag: 'rect', attrs: { x: 13.5, y: 10, width: 5, height: 12, rx: 1, fill: 'var(--silver)' } },
          { tag: 'rect', attrs: { x: 22, y: 5, width: 5, height: 17, rx: 1, fill: 'var(--gold)' } }
        ]);
      case 'star':
        return makeSvg('0 0 32 32', className, [
          { tag: 'path', attrs: { d: 'M16 16L6 7M16 16L26 7M16 16L6 25M16 16L26 25', stroke: 'var(--silver)', 'stroke-width': '1.5' } },
          { tag: 'circle', attrs: { cx: 16, cy: 16, r: 4.2, fill: 'var(--gold)' } },
          { tag: 'circle', attrs: { cx: 6, cy: 7, r: 2.5, fill: 'var(--ink)' } },
          { tag: 'circle', attrs: { cx: 26, cy: 7, r: 2.5, fill: 'var(--ink)' } },
          { tag: 'circle', attrs: { cx: 6, cy: 25, r: 2.5, fill: 'var(--ink)' } },
          { tag: 'circle', attrs: { cx: 26, cy: 25, r: 2.5, fill: 'var(--ink)' } }
        ]);
      case 'ledger':
        return makeSvg('0 0 32 32', className, [
          { tag: 'path', attrs: { d: 'M5 9h12M5 16h12M5 23h12', stroke: 'var(--ink)', 'stroke-width': '1.7', 'stroke-linecap': 'round' } },
          { tag: 'path', attrs: { d: 'M21 9l2 2 4-4M21 16l2 2 4-4M21 23l2 2 4-4', stroke: 'var(--live)', 'stroke-width': '1.8', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' } }
        ]);
      case 'loop':
        return makeSvg('0 0 32 32', className, [
          { tag: 'circle', attrs: { cx: 16, cy: 16, r: 10.5, stroke: 'var(--accent)', 'stroke-width': '1.7', 'stroke-dasharray': '4 3' } },
          { tag: 'circle', attrs: { cx: 16, cy: 5.5, r: 2.4, fill: 'var(--bronze)' } },
          { tag: 'circle', attrs: { cx: 25, cy: 21, r: 2.4, fill: 'var(--silver)' } },
          { tag: 'circle', attrs: { cx: 7, cy: 21, r: 2.4, fill: 'var(--gold)' } }
        ]);
      case 'clusters':
        return makeSvg('0 0 32 32', className, [
          { tag: 'circle', attrs: { cx: 8, cy: 10, r: 2, fill: 'var(--silver)' } },
          { tag: 'circle', attrs: { cx: 12, cy: 8, r: 2, fill: 'var(--silver)' } },
          { tag: 'circle', attrs: { cx: 10, cy: 13, r: 2, fill: 'var(--silver)' } },
          { tag: 'circle', attrs: { cx: 22, cy: 11, r: 2.2, fill: 'var(--bronze)' } },
          { tag: 'circle', attrs: { cx: 25, cy: 14, r: 2.2, fill: 'var(--bronze)' } },
          { tag: 'circle', attrs: { cx: 21, cy: 16, r: 2.2, fill: 'var(--bronze)' } },
          { tag: 'circle', attrs: { cx: 14, cy: 23, r: 2, fill: 'var(--gold)' } },
          { tag: 'circle', attrs: { cx: 18, cy: 24, r: 2, fill: 'var(--gold)' } },
          { tag: 'circle', attrs: { cx: 15, cy: 26, r: 2, fill: 'var(--gold)' } }
        ]);
      default:
        return brandMark(className, false);
    }
  }

  return { brandMark, ui, projectGlyph };
})();
