/* ==========================================================================
   TouchMeter Interactive Controller (Streamlined Warm Tactile Paper Edition)
   - Interactive 5-Stage Tube-Transfer Cover (locator, tactile plate, color toggle)
   - Scroll Progress Rail, Animated Left Spine, Count-Up Metrics
   - Author <-> Institution Emblem Cross-Highlight
   - TBE Modality-Subset Routing Simulator
   - VOC vs. VOC-last Diagnostic Simulator
   - Morphing Policy RL & Controlled Ablation Charts
   - 7-Category Interactive Qualitative Case Explorer
   ========================================================================== */

(function () {
  'use strict';

  // Explicitly reset sticky browser history scrollRestoration back to 'auto'
  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'auto';
  }

  const C = {
    tm: '#1c58d9',
    rm: '#c4365b',
    notouch: '#6d46c7',
    rv: '#0f8a5f',
    gt: '#3a4a54',
    ap: '#5b6c75',
    ink: '#171614',
    grid: 'rgba(23, 22, 20, 0.14)',
    axis: '#171614',
    winObs: 'rgba(224, 152, 32, 0.18)',
    winFault: 'rgba(196, 54, 91, 0.15)',
    playhead: '#e04f26',
    platePure: '#ffffff'
  };

  /* ------------------------------------------------------------------------
     1. Interactive 5-Stage Tube-Transfer Cover (Full Original Color + Exact 5 Contours)
     ------------------------------------------------------------------------ */
  function initInteractiveCover() {
    const cover = document.getElementById('cover-widget');
    const svgEl = document.getElementById('cover-contours');
    if (!cover) return;

    const coverData = window.TOUCHMETER_COVER;
    const stages = [
      { letter: 'a', name: 'Approach', caption: 'Approach', color: '#4BA5CC', x: 25.8, y: 63.0, p: '0.14', k: '0.04 · Free space', d: '1.8 s' },
      { letter: 'b', name: 'Contact', caption: 'Contact keyframe', color: '#9576CC', x: 39.1, y: 72.0, p: '0.34', k: '0.96 · Contact', d: '4.5 s' },
      { letter: 'c', name: 'Transfer', caption: 'In transit', color: '#D68A60', x: 50.3, y: 58.0, p: '0.58', k: '0.06 · Holding', d: '3.3 s' },
      { letter: 'd', name: 'Release', caption: 'Release keyframe', color: '#C49A41', x: 64.4, y: 72.0, p: '0.86', k: '0.94 · Release', d: '1.2 s' },
      { letter: 'e', name: 'Withdraw', caption: 'Withdrawal', color: '#59AA8F', x: 77.4, y: 58.5, p: '0.99', k: '0.03 · Complete', d: '—' }
    ];

    // Render all 5 exact vector arm & test-tube contour groups over the full-color composite
    let contourGroups = [];
    if (svgEl && coverData && Array.isArray(coverData.stages)) {
      svgEl.innerHTML = coverData.stages.map(st => {
        const halos = st.paths.map(d => `<path class="contour-halo" d="${d}"/>`).join('');
        const strokes = st.paths.map(d => `<path class="contour-stroke" stroke="${st.color}" d="${d}"/>`).join('');
        return `<g class="contour-group${st.idx === 1 ? ' is-active' : ''}" data-stage="${st.idx}">${halos}${strokes}</g>`;
      }).join('');
      contourGroups = Array.from(svgEl.querySelectorAll('.contour-group'));
    }

    const stageBtns = Array.from(document.querySelectorAll('#cover-stages button'));
    const sceneNodes = Array.from(cover.querySelectorAll('.scene-node'));
    const locator = document.getElementById('cover-locator');
    const sensorImg = document.getElementById('cover-sensor-img');
    const sensorState = document.getElementById('cover-sensor-state');
    const stageCode = document.getElementById('cover-stage-code');
    const valP = document.getElementById('cover-val-p');
    const valK = document.getElementById('cover-val-k');
    const valD = document.getElementById('cover-val-d');

    function setStage(idx) {
      const s = stages[idx];
      if (!s) return;
      cover.style.setProperty('--stage-color', s.color);
      stageBtns.forEach((b, i) => b.setAttribute('aria-pressed', String(i === idx)));
      sceneNodes.forEach((n, i) => n.classList.toggle('is-active', i === idx));
      contourGroups.forEach((g, i) => g.classList.toggle('is-active', i === idx));
      // Bring active contour group to top of SVG stacking order
      if (contourGroups[idx] && svgEl) svgEl.appendChild(contourGroups[idx]);

      locator.style.setProperty('--x', s.x + '%');
      locator.style.setProperty('--y', s.y + '%');
      sensorImg.src = `assets/cover/touch-${idx}.webp`;
      sensorImg.alt = `Optical tactile observation during ${s.name.toLowerCase()}`;
      sensorState.textContent = s.caption;
      if (stageCode) stageCode.textContent = `STAGE ${s.letter.toUpperCase()}`;
      if (valP) valP.textContent = s.p;
      if (valK) valK.textContent = s.k;
      if (valD) valD.textContent = s.d;
    }

    stageBtns.forEach((btn, i) => btn.addEventListener('click', () => setStage(i)));
    sceneNodes.forEach(node => node.addEventListener('click', () => setStage(Number(node.dataset.stageIdx))));

    stages.forEach((_, i) => { const im = new Image(); im.src = `assets/cover/touch-${i}.webp`; });
    setStage(1);
  }

  /* ------------------------------------------------------------------------
     2. Scroll Progress Rail, Animated Spine, Section Nodes & Count-Up
     ------------------------------------------------------------------------ */
  function initScrollDynamics() {
    const rail = document.getElementById('scroll-rail-fill');
    const spine = document.getElementById('article-spine');
    const spineLine = document.getElementById('spine-progress-line');
    const sections = Array.from(document.querySelectorAll('.section-block'));
    const navLinks = Array.from(document.querySelectorAll('.topbar-center .nav-chip[data-nav]'));

    function updateScroll() {
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docH > 0 ? Math.max(0, Math.min(100, (window.scrollY / docH) * 100)) : 0;
      if (rail) rail.style.width = pct.toFixed(1) + '%';

      if (spine && spineLine) {
        const rect = spine.getBoundingClientRect();
        const triggerY = window.innerHeight * 0.42;
        const filled = Math.max(0, Math.min(rect.height, triggerY - rect.top));
        spineLine.style.height = (rect.height > 0 ? (filled / rect.height) * 100 : 0).toFixed(2) + '%';
      }

      let activeIdx = 0;
      const mid = window.innerHeight * 0.36;
      sections.forEach((sec, i) => {
        const r = sec.getBoundingClientRect();
        if (r.top <= mid) activeIdx = i;
        sec.classList.toggle('is-inview', r.top <= window.innerHeight * 0.72 && r.bottom >= 80);
      });

      const activeId = sections[activeIdx] ? sections[activeIdx].id : 'overview';
      navLinks.forEach(l => l.classList.toggle('is-active', l.dataset.nav === activeId));
    }

    let ticking = false;
    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(() => { updateScroll(); ticking = false; });
        ticking = true;
      }
    }, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    updateScroll();

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(entries => {
        entries.forEach(e => {
          if (e.isIntersecting) {
            e.target.classList.add('is-visible');
            io.unobserve(e.target);
          }
        });
      }, { rootMargin: '0px 0px -6% 0px', threshold: 0.04 });
      document.querySelectorAll('.reveal').forEach(el => io.observe(el));
    } else {
      document.querySelectorAll('.reveal').forEach(el => el.classList.add('is-visible'));
    }

    const strip = document.getElementById('spec-strip');
    if (strip && 'IntersectionObserver' in window) {
      const cio = new IntersectionObserver(entries => {
        if (!entries[0].isIntersecting) return;
        cio.disconnect();
        strip.querySelectorAll('[data-count-to]').forEach(el => {
          const target = parseFloat(el.dataset.countTo);
          const dec = parseInt(el.dataset.decimals || '2', 10);
          const suffix = el.dataset.suffix || '';
          const start = performance.now();
          const dur = 800;
          function step(now) {
            const t = Math.min(1, (now - start) / dur);
            const eased = 1 - Math.pow(1 - t, 3);
            el.textContent = (target * eased).toFixed(dec) + suffix;
            if (t < 1) requestAnimationFrame(step);
          }
          requestAnimationFrame(step);
        });
      }, { threshold: 0.35 });
      cio.observe(strip);
    }
  }

  /* ------------------------------------------------------------------------
     3. TBE Modality-Subset Routing Simulator
     ------------------------------------------------------------------------ */
  function initBridgeSimulator() {
    const container = document.getElementById('bridge-sim');
    if (!container) return;

    const switches = Array.from(container.querySelectorAll('.mod-switch'));
    const presets = Array.from(container.querySelectorAll('[data-bridge-preset]'));
    const stage = document.getElementById('bridge-svg-stage');
    const badge = document.getElementById('bridge-regime-badge');
    const desc = document.getElementById('bridge-regime-desc');

    const state = { V: true, T: true, G: true };

    function render() {
      switches.forEach(btn => {
        const on = state[btn.dataset.mod];
        btn.classList.toggle('is-on', on);
        btn.querySelector('.mod-pill').textContent = on ? 'ON' : 'OFF';
      });

      const activeMods = ['V', 'T', 'G'].filter(m => state[m]);
      const anyOn = activeMods.length > 0;

      if (state.V && state.T && state.G) {
        badge.textContent = 'FULL VTG';
        badge.style.background = C.tm;
        desc.textContent = 'All streams fused — 3.0–3.8× stronger low-motion grasp progress gain and 0–1 frame contact localization.';
      } else if (state.V && !state.T && !state.G) {
        badge.textContent = 'RGB-ONLY';
        badge.style.background = C.tm;
        desc.textContent = 'TBE visual pathway operates with zero tactile hardware — achieves 0.95 OOD VOC-last and 90.77% matching Top-1.';
      } else if (state.V && !state.T && state.G) {
        badge.textContent = 'V + G (NO TOUCH)';
        badge.style.background = C.notouch;
        desc.textContent = 'Gripper telemetry retains 4/4 exact event localization, while low-motion grasp gain drops 3.0–3.8× without touch.';
      } else if (!state.V && state.T && !state.G) {
        badge.textContent = 'TACTILE PROBE';
        badge.style.background = C.playhead;
        desc.textContent = 'Frozen optical tactile branch leads all five perception benchmarks and closed-loop UniVTAC control (61.76%).';
      } else if (!state.V && (state.T || state.G)) {
        badge.textContent = 'w/o V ABLATION';
        badge.style.background = C.rm;
        desc.textContent = 'Disabling TBE’s visual branch shrinks directional instruction separation by 8.8× despite identical backbone RGB.';
      } else if (state.V && state.T && !state.G) {
        badge.textContent = 'V + T';
        badge.style.background = C.rv;
        desc.textContent = 'Visuo-tactile fusion operates cleanly without gripper telemetry (matching 25% gripper-dropout pretraining).';
      } else {
        badge.textContent = 'TBE BYPASSED';
        badge.style.background = C.rm;
        desc.textContent = 'Without TBE interaction tokens, directional instruction grounding and fine contact sensitivity degrade sharply.';
      }

      // Exact pipeline diagram palette from framework.webp / framework.tex
      const P = {
        vFill: '#d0e2c8', vStroke: '#5e8458', vTok: '#85a97e', vInk: '#263c23',
        tFill: '#9fcdda', tStroke: '#3e7c91', tTok: '#629eb2', tInk: '#1b414f',
        gFill: '#f4efdf', gStroke: '#9a8e62', gTok: '#bfb58e', gInk: '#494126',
        mFill: '#f1dfde', mStroke: '#b99395',
        pFill: '#a9656b', pStroke: '#87484e', pInk: '#ffffff',
        kFill: '#c68e92', kStroke: '#9e6468', kInk: '#ffffff',
        dFill: '#e1b8bb', dStroke: '#b58488', dInk: '#361c1e'
      };

      const W = 780, H = 192;
      const lineStyle = (on, col) => on
        ? `stroke="${col}" stroke-width="2.6" class="pulse-flow"`
        : `stroke="${C.grid}" stroke-width="1.3" stroke-dasharray="3 4"`;
      const modBox = (on, fill, stroke) => on
        ? `fill="${fill}" stroke="${stroke}" stroke-width="1.8"`
        : `fill="transparent" stroke="${C.grid}" stroke-width="1.2" stroke-dasharray="3 3"`;

      // Interactive colored TBE token squares inside Frozen TBE box
      const tokSquares = [
        { on: state.V, fill: P.vTok }, { on: state.V, fill: P.vTok },
        { on: state.T, fill: P.tTok }, { on: state.T, fill: P.tTok },
        { on: state.G, fill: P.gTok }, { on: state.G, fill: P.gTok }
      ].map((tk, i) => {
        const x = 250 + i * 19;
        return `<rect x="${x}" y="114" width="14" height="14" rx="2" fill="${tk.on ? tk.fill : 'transparent'}" stroke="${tk.on ? 'rgba(23,22,20,0.22)' : C.grid}" stroke-width="1"/>`;
      }).join('');

      stage.innerHTML = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
        <rect x="14" y="14" width="138" height="42" rx="3" ${modBox(state.V, P.vFill, P.vStroke)} />
        <text x="83" y="33" text-anchor="middle" font-family="var(--font-sans)" font-size="13.5" font-weight="700" fill="${state.V ? P.vInk : C.ap}">Visual (V)</text>
        <text x="83" y="48" text-anchor="middle" font-family="var(--font-mono)" font-size="9.5" fill="${state.V ? P.vStroke : C.ap}">ViT-B/16</text>

        <rect x="14" y="75" width="138" height="42" rx="3" ${modBox(state.T, P.tFill, P.tStroke)} />
        <text x="83" y="94" text-anchor="middle" font-family="var(--font-sans)" font-size="13.5" font-weight="700" fill="${state.T ? P.tInk : C.ap}">Optical Touch (T)</text>
        <text x="83" y="109" text-anchor="middle" font-family="var(--font-mono)" font-size="9.5" fill="${state.T ? P.tStroke : C.ap}">4f Ref-Diff</text>

        <rect x="14" y="136" width="138" height="42" rx="3" ${modBox(state.G, P.gFill, P.gStroke)} />
        <text x="83" y="155" text-anchor="middle" font-family="var(--font-sans)" font-size="13.5" font-weight="700" fill="${state.G ? P.gInk : C.ap}">Gripper (G)</text>
        <text x="83" y="170" text-anchor="middle" font-family="var(--font-mono)" font-size="9.5" fill="${state.G ? P.gStroke : C.ap}">Signal Adapter</text>

        <path d="M 152 35 C 195 35, 195 96, 232 96" fill="none" ${lineStyle(state.V, P.vStroke)} />
        <path d="M 152 96 L 232 96" fill="none" ${lineStyle(state.T, P.tStroke)} />
        <path d="M 152 157 C 195 157, 195 96, 232 96" fill="none" ${lineStyle(state.G, P.gStroke)} />

        <rect x="232" y="50" width="148" height="92" rx="3" fill="${anyOn ? P.mFill : 'transparent'}" stroke="${anyOn ? P.mStroke : C.grid}" stroke-width="${anyOn ? 1.8 : 1.2}" ${anyOn ? '' : 'stroke-dasharray="3 3"'} />
        <text x="306" y="77" text-anchor="middle" font-family="var(--font-sans)" font-size="14.5" font-weight="700" fill="${anyOn ? C.ink : C.ap}">Frozen TBE</text>
        <text x="306" y="96" text-anchor="middle" font-family="var(--font-mono)" font-size="9.5" fill="${C.ap}">Interaction Tokens</text>
        ${tokSquares}

        <path d="M 380 96 L 434 96" fill="none" ${lineStyle(anyOn, P.pFill)} />

        <rect x="434" y="42" width="154" height="108" rx="3" fill="${P.mFill}" stroke="${P.mStroke}" stroke-width="1.8" />
        <text x="511" y="75" text-anchor="middle" font-family="var(--font-sans)" font-size="15.5" font-weight="700" fill="${C.ink}">MLLM</text>
        <text x="511" y="95" text-anchor="middle" font-family="var(--font-mono)" font-size="9.5" fill="${C.ink}">Causal Backbone</text>
        <text x="511" y="113" text-anchor="middle" font-family="var(--font-mono)" font-size="9.5" fill="${C.ap}">+ Instruction ℓ</text>
        <text x="511" y="129" text-anchor="middle" font-family="var(--font-mono)" font-size="9.5" fill="${C.ap}">+ 8f RGB History</text>

        <path d="M 588 74 L 642 35" fill="none" stroke="${P.pFill}" stroke-width="2.4" class="pulse-flow" />
        <path d="M 588 96 L 642 96" fill="none" stroke="${P.kFill}" stroke-width="2.4" class="pulse-flow" />
        <path d="M 588 118 L 642 157" fill="none" stroke="${P.dStroke}" stroke-width="2.4" class="pulse-flow" />

        <rect x="642" y="14" width="124" height="42" rx="3" fill="${P.pFill}" stroke="${P.pStroke}" stroke-width="1.6" />
        <text x="704" y="33" text-anchor="middle" font-family="var(--font-mono)" font-size="11.5" font-weight="700" fill="${P.pInk}">&lt;P&gt; Progress</text>
        <text x="704" y="47" text-anchor="middle" font-family="var(--font-mono)" font-size="9.5" fill="rgba(255,255,255,0.85)">p_t ∈ [0, 1]</text>

        <rect x="642" y="75" width="124" height="42" rx="3" fill="${P.kFill}" stroke="${P.kStroke}" stroke-width="1.6" />
        <text x="704" y="94" text-anchor="middle" font-family="var(--font-mono)" font-size="11.5" font-weight="700" fill="${P.kInk}">&lt;K&gt; Keyframe</text>
        <text x="704" y="108" text-anchor="middle" font-family="var(--font-mono)" font-size="9.5" fill="rgba(255,255,255,0.9)">k_t ∈ [0, 1]</text>

        <rect x="642" y="136" width="124" height="42" rx="3" fill="${P.dFill}" stroke="${P.dStroke}" stroke-width="1.6" />
        <text x="704" y="155" text-anchor="middle" font-family="var(--font-mono)" font-size="11.5" font-weight="700" fill="${P.dInk}">&lt;D&gt; Countdown</text>
        <text x="704" y="169" text-anchor="middle" font-family="var(--font-mono)" font-size="9.5" fill="${P.dInk}">d_t ≥ 0 (sec)</text>
      </svg>`;
    }

    switches.forEach(btn => btn.addEventListener('click', () => { state[btn.dataset.mod] = !state[btn.dataset.mod]; render(); }));
    presets.forEach(btn => btn.addEventListener('click', () => {
      const k = btn.dataset.bridgePreset;
      if (k === 'vtg') { state.V = true; state.T = true; state.G = true; }
      else if (k === 'v') { state.V = true; state.T = false; state.G = false; }
      else if (k === 'vg') { state.V = true; state.T = false; state.G = true; }
      render();
    }));

    render();
  }

  /* ------------------------------------------------------------------------
     5. Video Chapter Strip, Figure Plates, Lightbox & BibTeX
     ------------------------------------------------------------------------ */
  function initMainVideo() {
    const video = document.getElementById('main-video');
    const bar = document.getElementById('video-chapters');
    if (!video || !bar) return;

    const btns = Array.from(bar.querySelectorAll('.chapter-btn'));
    const times = btns.map(b => Number(b.dataset.seek) || 0);

    btns.forEach(btn => {
      btn.addEventListener('click', () => {
        const t = Number(btn.dataset.seek) || 0;
        const seekNow = () => {
          video.currentTime = t;
          video.play().catch(() => {});
          updateActive(t);
        };
        if (video.readyState >= 1) seekNow();
        else { video.addEventListener('loadedmetadata', seekNow, { once: true }); video.load(); }
      });
    });

    function updateActive(current) {
      let idx = 0;
      for (let i = 0; i < times.length; i++) if (current >= times[i] - 0.3) idx = i;
      btns.forEach((b, i) => b.classList.toggle('is-active', i === idx));
    }
    video.addEventListener('timeupdate', () => updateActive(video.currentTime));
  }

  function initFigurePlates() {
    document.querySelectorAll('[data-plate-group]').forEach(group => {
      const tabs = group.querySelectorAll('[data-plate-target]');
      const panels = group.querySelectorAll('[data-plate-panel]');
      tabs.forEach(tab => {
        tab.addEventListener('click', () => {
          const target = tab.dataset.plateTarget;
          tabs.forEach(t => t.classList.toggle('is-active', t === tab));
          panels.forEach(p => { p.style.display = p.dataset.platePanel === target ? '' : 'none'; });
        });
      });
    });
  }

  function initLightbox() {
    const lb = document.getElementById('lightbox');
    const lbImg = document.getElementById('lightbox-img');
    const lbTitle = document.getElementById('lightbox-title');
    const lbClose = document.getElementById('lightbox-close');
    if (!lb) return;

    function openLightbox(src, title) {
      lbImg.src = src; lbImg.alt = title || 'Preview';
      lbTitle.textContent = title || 'Preview';
      lb.classList.add('is-open');
    }
    function closeLightbox() { lb.classList.remove('is-open'); }

    document.addEventListener('click', e => {
      const img = e.target.closest('img[data-lightbox]');
      if (img) { openLightbox(img.src, img.dataset.lightbox); return; }
      const card = e.target.closest('[data-lightbox-img]');
      if (card) { openLightbox(card.dataset.lightboxImg, card.dataset.lightboxTitle); return; }
      if (e.target === lb) closeLightbox();
    });
    lbClose.addEventListener('click', closeLightbox);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && lb.classList.contains('is-open')) closeLightbox(); });
    window.openTouchMeterLightbox = openLightbox;
  }

  function initBibTeX() {
    const btn = document.getElementById('btn-copy-bib');
    const pre = document.getElementById('bibtex-code');
    if (!btn || !pre) return;
    btn.addEventListener('click', () => {
      const text = pre.textContent.trim();
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done).catch(fallback);
      else fallback();
      function fallback() {
        const ta = document.createElement('textarea');
        ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta);
        done();
      }
      function done() {
        const orig = btn.textContent;
        btn.textContent = 'Copied ✓'; btn.classList.add('is-active');
        setTimeout(() => { btn.textContent = orig; btn.classList.remove('is-active'); }, 1800);
      }
    });
  }

  /* ------------------------------------------------------------------------
     8. 7-Category Interactive Qualitative Case Explorer (No "23" count)
     ------------------------------------------------------------------------ */
  function initCaseExplorer() {
    const data = window.TOUCHMETER_CASES;
    if (!Array.isArray(data) || !data.length) return;

    const flat = [];
    data.forEach((cat, ci) => cat.cases.forEach((c, idx) => flat.push({ catIndex: ci, caseIndex: idx, cat, c })));

    const elExplorer = document.getElementById('case-explorer');
    const elCatTabs = document.getElementById('cat-tabs');
    const elCasePills = document.getElementById('case-pills');

    const elBadge = document.getElementById('case-badge');
    const elGroup = document.getElementById('case-group');
    const elTitle = document.getElementById('case-title');
    const elInstr = document.getElementById('case-instruction');

    const elVideo = document.getElementById('case-video');
    const elReadout = document.getElementById('case-live-readout');

    const elLegend = document.getElementById('viz-legend');
    const elSvgWrap = document.getElementById('viz-svg-wrap');
    const elTooltip = document.getElementById('chart-tooltip');

    const elPrev = document.getElementById('btn-prev-case');
    const elNext = document.getElementById('btn-next-case');
    const elCounter = document.getElementById('case-counter');

    let activeCat = 0, activeCase = 0;
    let rafId = null, chartState = null;

    data.forEach((cat, ci) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'cat-tab'; b.setAttribute('role', 'tab');
      b.innerHTML = `<span class="cat-num">${cat.num}</span><span>${cat.short}</span>`;
      b.addEventListener('click', () => selectCase(ci, 0));
      elCatTabs.appendChild(b);
    });

    function getFlatIndex() { return flat.findIndex(x => x.catIndex === activeCat && x.caseIndex === activeCase); }
    function stepCase(delta) {
      const idx = (getFlatIndex() + delta + flat.length) % flat.length;
      selectCase(flat[idx].catIndex, flat[idx].caseIndex);
    }

    elPrev.addEventListener('click', () => stepCase(-1));
    elNext.addEventListener('click', () => stepCase(1));
    if (elExplorer) {
      elExplorer.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight') { e.preventDefault(); stepCase(1); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); stepCase(-1); }
      });
    }

    function renderPills() {
      const cat = data[activeCat];
      elCasePills.innerHTML = '';
      cat.cases.forEach((c, idx) => {
        const p = document.createElement('button');
        p.type = 'button';
        p.className = 'case-pill' + (idx === activeCase ? ' is-active' : '');
        const grp = c.group ? ` · ${c.group.split(' ')[0]}` : '';
        p.innerHTML = `<span class="pill-id">${c.marker}${grp}</span><span>${c.title}</span>`;
        p.addEventListener('click', () => selectCase(activeCat, idx));
        elCasePills.appendChild(p);
      });
    }

    function selectCase(ci, idx) {
      activeCat = ci; activeCase = idx;
      if (elTooltip) elTooltip.classList.remove('is-visible');

      Array.from(elCatTabs.children).forEach((b, i) => {
        b.classList.toggle('is-active', i === ci);
        b.setAttribute('aria-selected', String(i === ci));
      });

      const cat = data[ci], c = cat.cases[idx];
      renderPills();

      elBadge.textContent = `CASE ${c.marker}`;
      elGroup.style.display = c.group ? '' : 'none';
      if (c.group) elGroup.textContent = c.group.toUpperCase();

      elTitle.textContent = c.title;
      elInstr.textContent = `“${c.instruction}”`;

      elVideo.pause();
      elVideo.src = c.files.video;
      elVideo.load();

      elCounter.textContent = `Case ${c.marker} · ${cat.short}`;

      renderCaseChart(c);
      updateSyncUI(c, 0);
    }

    function renderCaseChart(c) {
      chartState = null;
      const type = c.chart_type;
      if (type === 'progress_dual' || type === 'tactile_dual') renderDualTimeSeries(c);
      else if (type === 'countdown') renderCountdownChart(c);
      else if (type === 'pair_bars') renderPairBarsChart(c);
      else if (type === 'keyframe_timing') renderKeyframeChart(c);
      else if (type === 'v_ablation') renderVAblationChart(c);
    }

    function renderDualTimeSeries(c) {
      const series = c.series || [];
      const hasNoTouch = c.chart_type === 'tactile_dual';
      const legendItems = [
        `<span class="legend-item"><span class="legend-line" style="background:${C.tm}"></span>${hasNoTouch ? 'TouchMeter · Full VTG (L)' : 'TouchMeter P (L)'}</span>`
      ];
      if (hasNoTouch) legendItems.push(`<span class="legend-item"><span class="legend-line" style="background:${C.notouch}"></span>Remove T (L)</span>`);
      legendItems.push(
        `<span class="legend-item"><span class="legend-line" style="background:${C.rm}"></span>Robometer P (L)</span>`,
        `<span class="legend-item"><span class="legend-line legend-line--dashed"></span>RynnValue Rem. s (R, ↓ better)</span>`
      );
      if (c.window) {
        const wCol = c.window_kind === 'fault' ? C.winFault : C.winObs;
        legendItems.push(`<span class="legend-item"><span class="dot" style="background:${wCol};border:1px solid ${C.grid};"></span>${c.window_kind === 'fault' ? 'Fault window' : 'Observation window'}</span>`);
      }
      elLegend.innerHTML = legendItems.join('');

      const W = 780, H = 248, pad = { l: 46, r: 50, t: 16, b: 32 };
      const pw = W - pad.l - pad.r, ph = H - pad.t - pad.b;
      const fMin = typeof c.clip_start_frame === 'number' ? c.clip_start_frame : series[0].f;
      const fMax = typeof c.clip_end_frame === 'number' ? c.clip_end_frame : series[series.length - 1].f;
      const rvVals = series.map(d => d.rv).filter(v => v !== null);
      const rvMax = Math.max(1.0, Math.ceil((Math.max(...rvVals, 1) * 1.12) * 2) / 2);

      const xOf = f => pad.l + ((f - fMin) / Math.max(1, fMax - fMin)) * pw;
      const yL = v => pad.t + (1 - Math.max(0, Math.min(1, v))) * ph;
      const yR = v => pad.t + (1 - Math.max(0, Math.min(rvMax, v)) / rvMax) * ph;

      let svg = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">`;
      if (c.window) {
        const x1 = xOf(c.window[0]), x2 = xOf(c.window[1]);
        svg += `<rect x="${x1.toFixed(1)}" y="${pad.t}" width="${Math.max(4, x2 - x1).toFixed(1)}" height="${ph}" fill="${c.window_kind === 'fault' ? C.winFault : C.winObs}" />`;
      }
      for (let i = 0; i <= 4; i++) {
        const frac = i / 4, y = pad.t + (1 - frac) * ph;
        svg += `<line x1="${pad.l}" y1="${y.toFixed(1)}" x2="${W - pad.r}" y2="${y.toFixed(1)}" stroke="${C.grid}"/>`;
        svg += `<text x="${pad.l - 7}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-family="var(--font-mono)" font-size="10.5" fill="${C.ink}">${frac.toFixed(2)}</text>`;
        svg += `<text x="${W - pad.r + 7}" y="${(y + 4).toFixed(1)}" text-anchor="start" font-family="var(--font-mono)" font-size="10.5" fill="${C.rv}">${(frac * rvMax).toFixed(1)}s</text>`;
      }
      for (let i = 0; i <= 6; i++) {
        const fTick = Math.round(fMin + (i / 6) * (fMax - fMin)), x = xOf(fTick);
        svg += `<line x1="${x.toFixed(1)}" y1="${pad.t + ph}" x2="${x.toFixed(1)}" y2="${pad.t + ph + 4}" stroke="${C.axis}"/>`;
        svg += `<text x="${x.toFixed(1)}" y="${H - 10}" text-anchor="middle" font-family="var(--font-mono)" font-size="10.5" fill="${C.ink}">f${fTick}</text>`;
      }
      svg += `<rect x="${pad.l}" y="${pad.t}" width="${pw}" height="${ph}" fill="none" stroke="${C.axis}"/>`;
      svg += polylinePath(series, d => xOf(d.f), d => d.rv !== null ? yR(d.rv) : null, C.rv, 2.0, '5,4');
      svg += polylinePath(series, d => xOf(d.f), d => d.rm !== null ? yL(d.rm) : null, C.rm, 2.0, '');
      if (hasNoTouch) svg += polylinePath(series, d => xOf(d.f), d => d.notouch !== null ? yL(d.notouch) : null, C.notouch, 2.1, '3,2');
      svg += polylinePath(series, d => xOf(d.f), d => d.tm !== null ? yL(d.tm) : null, C.tm, 2.8, '');
      if (series.length <= 25) {
        series.forEach(d => { if (d.tm !== null) svg += `<circle cx="${xOf(d.f).toFixed(1)}" cy="${yL(d.tm).toFixed(1)}" r="3.2" fill="${C.tm}" stroke="#fff" stroke-width="1"/>`; });
      }
      svg += `<line id="svg-hoverline" x1="${pad.l}" y1="${pad.t}" x2="${pad.l}" y2="${pad.t + ph}" stroke="${C.axis}" stroke-dasharray="3 3" stroke-width="1" opacity="0" />`;
      svg += `<line id="svg-playhead" x1="${pad.l}" y1="${pad.t}" x2="${pad.l}" y2="${pad.t + ph}" stroke="${C.playhead}" stroke-width="2.2" />`;
      svg += `<circle id="svg-dot-tm" cx="${pad.l}" cy="${pad.t}" r="5" fill="${C.tm}" stroke="#fff" stroke-width="1.5" />`;
      svg += `<circle id="svg-dot-rm" cx="${pad.l}" cy="${pad.t}" r="4.2" fill="${C.rm}" stroke="#fff" stroke-width="1.3" />`;
      svg += `<circle id="svg-dot-rv" cx="${pad.l}" cy="${pad.t}" r="4.2" fill="${C.rv}" stroke="#fff" stroke-width="1.3" />`;
      if (hasNoTouch) svg += `<circle id="svg-dot-nt" cx="${pad.l}" cy="${pad.t}" r="4.2" fill="${C.notouch}" stroke="#fff" stroke-width="1.3" />`;
      svg += `</svg>`;

      elSvgWrap.innerHTML = svg;
      const svgEl = elSvgWrap.querySelector('svg');
      chartState = {
        type: c.chart_type, W, pad, pw, fMin, fMax, xOf, yL, yR, series,
        fps: c.video_meta.fps || 6,
        playhead: svgEl.querySelector('#svg-playhead'),
        hoverline: svgEl.querySelector('#svg-hoverline'),
        dotTm: svgEl.querySelector('#svg-dot-tm'),
        dotRm: svgEl.querySelector('#svg-dot-rm'),
        dotRv: svgEl.querySelector('#svg-dot-rv'),
        dotNt: svgEl.querySelector('#svg-dot-nt')
      };
      attachScrubber(svgEl, c, chartState);
    }

    function renderCountdownChart(c) {
      const series = c.series || [];
      elLegend.innerHTML = [
        `<span class="legend-item"><span class="dot" style="background:${C.tm};border-radius:50%;"></span>TouchMeter D Pred. (s)</span>`,
        `<span class="legend-item"><span class="legend-line" style="background:${C.gt}"></span>Native Event Target (s)</span>`,
        `<span class="legend-item"><span class="legend-line" style="background:${C.ap}"></span>Recorded Gripper Aperture</span>`
      ].join('');

      const W = 780, H = 304, pad = { l: 48, r: 22, t: 14, b: 28 };
      const pw = W - pad.l - pad.r, topH = 164, gapH = 30, botH = 68;
      const topY0 = pad.t, botY0 = topY0 + topH + gapH;
      const fMin = typeof c.clip_start_frame === 'number' ? c.clip_start_frame : series[0].f;
      const fMax = typeof c.clip_end_frame === 'number' ? c.clip_end_frame : series[series.length - 1].f;
      const dVals = series.flatMap(d => [d.tm, d.gt]).filter(v => v !== null);
      const dMax = Math.max(5, Math.ceil(Math.max(...dVals, 5) / 2) * 2);

      const xOf = f => pad.l + ((f - fMin) / Math.max(1, fMax - fMin)) * pw;
      const yD = v => topY0 + (1 - Math.max(0, Math.min(dMax, v)) / dMax) * topH;
      const yAp = v => botY0 + (1 - Math.max(0, Math.min(1, v))) * botH;

      let svg = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">`;
      if (c.window) {
        const x1 = xOf(c.window[0]), x2 = xOf(c.window[1]);
        svg += `<rect x="${x1.toFixed(1)}" y="${topY0}" width="${Math.max(4, x2 - x1).toFixed(1)}" height="${topH}" fill="${C.winObs}" />`;
        svg += `<rect x="${x1.toFixed(1)}" y="${botY0}" width="${Math.max(4, x2 - x1).toFixed(1)}" height="${botH}" fill="${C.winObs}" />`;
      }
      for (let i = 0; i <= 4; i++) {
        const v = (i / 4) * dMax, y = yD(v);
        svg += `<line x1="${pad.l}" y1="${y.toFixed(1)}" x2="${W - pad.r}" y2="${y.toFixed(1)}" stroke="${C.grid}"/>`;
        svg += `<text x="${pad.l - 7}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" font-family="var(--font-mono)" font-size="10">${v.toFixed(0)}s</text>`;
      }
      svg += `<rect x="${pad.l}" y="${topY0}" width="${pw}" height="${topH}" fill="none" stroke="${C.axis}"/>`;
      svg += polylinePath(series, d => xOf(d.f), d => d.gt !== null ? yD(d.gt) : null, C.gt, 1.8, '');
      series.forEach(d => { if (d.tm !== null) svg += `<circle cx="${xOf(d.f).toFixed(1)}" cy="${yD(d.tm).toFixed(1)}" r="3.6" fill="${C.tm}" stroke="#fff" stroke-width="1"/>`; });

      svg += `<text x="${pad.l}" y="${(botY0 - 8).toFixed(1)}" font-family="var(--font-mono)" font-size="10" font-weight="700" fill="${C.ap}">GRIPPER APERTURE (OPEN = 1.0, CLOSED = 0.0)</text>`;
      svg += `<line x1="${pad.l}" y1="${yAp(0.5).toFixed(1)}" x2="${W - pad.r}" y2="${yAp(0.5).toFixed(1)}" stroke="${C.grid}"/>`;
      svg += `<text x="${pad.l - 7}" y="${(botY0 + 9).toFixed(1)}" text-anchor="end" font-family="var(--font-mono)" font-size="9.5">1.0</text>`;
      svg += `<text x="${pad.l - 7}" y="${(botY0 + botH).toFixed(1)}" text-anchor="end" font-family="var(--font-mono)" font-size="9.5">0.0</text>`;
      svg += `<rect x="${pad.l}" y="${botY0}" width="${pw}" height="${botH}" fill="none" stroke="${C.axis}"/>`;
      svg += polylinePath(series, d => xOf(d.f), d => d.ap !== null ? yAp(d.ap) : null, C.ap, 1.8, '');
      for (let i = 0; i <= 6; i++) {
        const fTick = Math.round(fMin + (i / 6) * (fMax - fMin));
        svg += `<text x="${xOf(fTick).toFixed(1)}" y="${H - 8}" text-anchor="middle" font-family="var(--font-mono)" font-size="10">f${fTick}</text>`;
      }
      svg += `<line id="svg-hoverline" x1="${pad.l}" y1="${topY0}" x2="${pad.l}" y2="${botY0 + botH}" stroke="${C.axis}" stroke-dasharray="3 3" stroke-width="1" opacity="0" />`;
      svg += `<line id="svg-playhead" x1="${pad.l}" y1="${topY0}" x2="${pad.l}" y2="${botY0 + botH}" stroke="${C.playhead}" stroke-width="2.2" />`;
      svg += `</svg>`;

      elSvgWrap.innerHTML = svg;
      const svgEl = elSvgWrap.querySelector('svg');
      chartState = {
        type: 'countdown', W, pad, pw, fMin, fMax, xOf, series,
        fps: c.video_meta.fps || 30,
        playhead: svgEl.querySelector('#svg-playhead'),
        hoverline: svgEl.querySelector('#svg-hoverline')
      };
      attachScrubber(svgEl, c, chartState);
    }

    function renderPairBarsChart(c) {
      const bars = c.bars || [];
      if (bars.length < 2) return;
      const pref = bars[0], fail = bars[1];
      const deltaTM = pref.tm - fail.tm, deltaRM = pref.rm - fail.rm;

      elLegend.innerHTML = [
        `<span class="legend-item"><span class="dot" style="background:${C.tm}"></span>TouchMeter P</span>`,
        `<span class="legend-item"><span class="dot" style="background:${C.rm}"></span>Robometer P</span>`,
        `<span class="legend-item"><span class="dot" style="background:${C.rv};transform:rotate(45deg);"></span>RynnValue Rem. (s, ↓ better)</span>`
      ].join('');

      const W = 780, H = 225, pad = { l: 50, r: 58, t: 28, b: 36 };
      const pw = W - pad.l - pad.r, ph = H - pad.t - pad.b;
      const rvMax = Math.max(1.5, Math.ceil(Math.max(pref.rv, fail.rv) * 1.2));
      const yL = v => pad.t + (1 - v) * ph;
      const yR = v => pad.t + (1 - v / rvMax) * ph;

      let svg = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">`;
      for (let i = 0; i <= 4; i++) {
        const frac = i / 4, y = pad.t + (1 - frac) * ph;
        svg += `<line x1="${pad.l}" y1="${y.toFixed(1)}" x2="${W - pad.r}" y2="${y.toFixed(1)}" stroke="${C.grid}"/>`;
        svg += `<text x="${pad.l - 7}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" font-family="var(--font-mono)" font-size="10.5">${frac.toFixed(2)}</text>`;
        svg += `<text x="${W - pad.r + 7}" y="${(y + 3.5).toFixed(1)}" text-anchor="start" font-family="var(--font-mono)" font-size="10.5" fill="${C.rv}">${(frac * rvMax).toFixed(1)}s</text>`;
      }
      svg += `<rect x="${pad.l}" y="${pad.t}" width="${pw}" height="${ph}" fill="none" stroke="${C.axis}"/>`;

      const groups = [
        { cx: pad.l + pw * 0.26, item: pref, tag: `${pref.label} (Left · f${pref.f})` },
        { cx: pad.l + pw * 0.74, item: fail, tag: `${fail.label} (Right · f${fail.f})` }
      ];
      groups.forEach(g => {
        const bw = 44, xTM = g.cx - 82, xRM = g.cx - 26, xRV = g.cx + 52;
        const hTM = ph - (yL(g.item.tm) - pad.t), hRM = ph - (yL(g.item.rm) - pad.t);
        svg += `<rect x="${xTM}" y="${yL(g.item.tm).toFixed(1)}" width="${bw}" height="${Math.max(2, hTM).toFixed(1)}" fill="${C.tm}" />`;
        svg += `<text x="${xTM + bw/2}" y="${(yL(g.item.tm) - 6).toFixed(1)}" text-anchor="middle" font-family="var(--font-mono)" font-size="11" font-weight="700" fill="${C.tm}">${g.item.tm.toFixed(3)}</text>`;
        svg += `<rect x="${xRM}" y="${yL(g.item.rm).toFixed(1)}" width="${bw}" height="${Math.max(2, hRM).toFixed(1)}" fill="${C.rm}" fill-opacity="0.82" />`;
        svg += `<text x="${xRM + bw/2}" y="${(yL(g.item.rm) - 6).toFixed(1)}" text-anchor="middle" font-family="var(--font-mono)" font-size="11" fill="${C.rm}">${g.item.rm.toFixed(3)}</text>`;
        const ry = yR(g.item.rv);
        svg += `<line x1="${xRV}" y1="${pad.t + ph}" x2="${xRV}" y2="${ry.toFixed(1)}" stroke="${C.rv}" stroke-width="1.6" stroke-dasharray="3,3" opacity="0.65" />`;
        svg += `<polygon points="${xRV},${ry-7} ${xRV+7},${ry} ${xRV},${ry+7} ${xRV-7},${ry}" fill="${C.rv}" stroke="#fff" stroke-width="1.5"/>`;
        svg += `<text x="${xRV}" y="${(ry - 11).toFixed(1)}" text-anchor="middle" font-family="var(--font-mono)" font-size="11" font-weight="700" fill="${C.rv}">${g.item.rv.toFixed(2)}s</text>`;
        svg += `<text x="${g.cx - 8}" y="${H - 12}" text-anchor="middle" font-family="var(--font-sans)" font-size="13.5" font-weight="700" fill="${C.ink}">${esc(g.tag)}</text>`;
      });

      const tmSign = deltaTM >= 0 ? '+' : '', rmSign = deltaRM >= 0 ? '+' : '';
      svg += `<text x="${pad.l + 4}" y="17" font-family="var(--font-mono)" font-size="11" font-weight="700" fill="${C.tm}">TouchMeter ΔP = ${tmSign}${deltaTM.toFixed(3)} ✓</text>`;
      svg += `<text x="${W - pad.r - 4}" y="17" text-anchor="end" font-family="var(--font-mono)" font-size="11" fill="${C.rm}">Robometer ΔP = ${rmSign}${deltaRM.toFixed(3)} ×</text>`;
      svg += `</svg>`;

      elSvgWrap.innerHTML = svg;
      elSvgWrap.style.cursor = 'default';
      chartState = { type: 'pair_bars', fps: c.video_meta.fps || 6 };
    }

    function renderKeyframeChart(c) {
      const diff = Math.abs(c.pred_frame - c.ref_frame);
      elLegend.innerHTML = [
        `<span class="legend-item"><span class="dot" style="background:${C.tm};transform:rotate(45deg);"></span>TouchMeter K (f${c.pred_frame})</span>`,
        `<span class="legend-item"><span class="dot" style="background:${C.notouch};border-radius:50%;"></span>Tactile Peak (f${c.ref_frame})</span>`,
        `<span class="legend-item">Offset: <strong>${diff} frame${diff === 1 ? '' : 's'}</strong></span>`
      ].join('');

      const W = 780, H = 160, pad = { l: 48, r: 30, t: 28, b: 36 };
      const pw = W - pad.l - pad.r;
      const center = Math.round((c.pred_frame + c.ref_frame) / 2);
      const fMin = center - 16, fMax = center + 16;
      const xOf = f => pad.l + ((f - fMin) / (fMax - fMin)) * pw;
      const yAxis = 86;

      let svg = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">`;
      svg += `<rect x="${pad.l}" y="38" width="${pw}" height="74" fill="rgba(28,88,217,0.04)" stroke="${C.grid}" />`;
      svg += `<line x1="${pad.l}" y1="${yAxis}" x2="${W - pad.r}" y2="${yAxis}" stroke="${C.axis}" stroke-width="1.5"/>`;
      for (let f = fMin; f <= fMax; f++) {
        const x = xOf(f), major = (f - fMin) % 4 === 0;
        svg += `<line x1="${x.toFixed(1)}" y1="${yAxis - (major ? 7 : 4)}" x2="${x.toFixed(1)}" y2="${yAxis + (major ? 7 : 4)}" stroke="${major ? C.ink : C.grid}"/>`;
        if (major) svg += `<text x="${x.toFixed(1)}" y="${H - 12}" text-anchor="middle" font-family="var(--font-mono)" font-size="10.5">f${f}</text>`;
      }
      const xr = xOf(c.ref_frame), xp = xOf(c.pred_frame);
      svg += `<line x1="${xr.toFixed(1)}" y1="44" x2="${xr.toFixed(1)}" y2="${yAxis}" stroke="${C.notouch}" stroke-dasharray="3,3" stroke-width="1.5"/>`;
      svg += `<circle cx="${xr.toFixed(1)}" cy="${yAxis}" r="8" fill="${C.notouch}" stroke="#fff" stroke-width="2"/>`;
      svg += `<text x="${(xr + 10).toFixed(1)}" y="54" text-anchor="start" font-family="var(--font-mono)" font-size="11" font-weight="700" fill="${C.notouch}">Tactile Peak f${c.ref_frame}</text>`;

      svg += `<line x1="${xp.toFixed(1)}" y1="22" x2="${xp.toFixed(1)}" y2="${yAxis}" stroke="${C.tm}" stroke-width="1.8"/>`;
      svg += `<polygon points="${xp},${yAxis-9} ${xp+9},${yAxis} ${xp},${yAxis+9} ${xp-9},${yAxis}" fill="${C.tm}" stroke="#fff" stroke-width="2"/>`;
      svg += `<text x="${(xp - 8).toFixed(1)}" y="24" text-anchor="end" font-family="var(--font-mono)" font-size="11" font-weight="700" fill="${C.tm}">TouchMeter K f${c.pred_frame}</text>`;

      svg += `<line id="svg-hoverline" x1="${pad.l}" y1="38" x2="${pad.l}" y2="112" stroke="${C.axis}" stroke-dasharray="3 3" stroke-width="1" opacity="0" />`;
      svg += `<line id="svg-playhead" x1="${pad.l}" y1="38" x2="${pad.l}" y2="112" stroke="${C.playhead}" stroke-width="2.2" opacity="0" />`;
      svg += `</svg>`;

      elSvgWrap.innerHTML = svg;
      const svgEl = elSvgWrap.querySelector('svg');
      chartState = {
        type: 'keyframe_timing', W, pad, pw, fMin, fMax, xOf,
        fps: c.video_meta.fps || 30,
        playhead: svgEl.querySelector('#svg-playhead'),
        hoverline: svgEl.querySelector('#svg-hoverline')
      };
      attachScrubber(svgEl, c, chartState);
    }

    function renderVAblationChart(c) {
      const bars = c.bars || [];
      elLegend.innerHTML = [
        `<span class="legend-item"><span class="dot" style="background:${C.tm}"></span>TouchMeter · V On</span>`,
        `<span class="legend-item"><span class="dot" style="background:${C.notouch}"></span>Remove V</span>`
      ].join('');

      const W = 780, H = 220, pad = { l: 48, r: 24, t: 26, b: 44 };
      const pw = W - pad.l - pad.r, ph = H - pad.t - pad.b;
      const yL = v => pad.t + (1 - v) * ph;

      let svg = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">`;
      for (let i = 0; i <= 4; i++) {
        const frac = i / 4, y = pad.t + (1 - frac) * ph;
        svg += `<line x1="${pad.l}" y1="${y.toFixed(1)}" x2="${W - pad.r}" y2="${y.toFixed(1)}" stroke="${C.grid}"/>`;
        svg += `<text x="${pad.l - 7}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" font-family="var(--font-mono)" font-size="10.5">${frac.toFixed(2)}</text>`;
      }
      svg += `<rect x="${pad.l}" y="${pad.t}" width="${pw}" height="${ph}" fill="none" stroke="${C.axis}"/>`;

      const step = pw / bars.length;
      bars.forEach((b, i) => {
        const cx = pad.l + step * (i + 0.5), bw = 42;
        const hOn = ph - (yL(b.von) - pad.t), hOff = ph - (yL(b.voff) - pad.t);
        svg += `<rect x="${cx - bw - 4}" y="${yL(b.von).toFixed(1)}" width="${bw}" height="${Math.max(2, hOn).toFixed(1)}" fill="${C.tm}" />`;
        svg += `<text x="${cx - bw/2 - 4}" y="${(yL(b.von) - 5).toFixed(1)}" text-anchor="middle" font-family="var(--font-mono)" font-size="10.5" font-weight="700" fill="${C.tm}">${b.von.toFixed(3)}</text>`;
        svg += `<rect x="${cx + 4}" y="${yL(b.voff).toFixed(1)}" width="${bw}" height="${Math.max(2, hOff).toFixed(1)}" fill="${C.notouch}" fill-opacity="0.82" />`;
        svg += `<text x="${cx + bw/2 + 4}" y="${(yL(b.voff) - 5).toFixed(1)}" text-anchor="middle" font-family="var(--font-mono)" font-size="10.5" fill="${C.notouch}">${b.voff.toFixed(3)}</text>`;
        svg += `<text x="${cx}" y="${H - 22}" text-anchor="middle" font-family="var(--font-sans)" font-size="13" font-weight="700">${esc(b.dir)}</text>`;
        svg += `<text x="${cx}" y="${H - 7}" text-anchor="middle" font-family="var(--font-mono)" font-size="10">${esc(b.cond)}</text>`;
      });

      svg += `<text x="${pad.l + 4}" y="16" font-family="var(--font-mono)" font-size="11" font-weight="700" fill="${C.tm}">V On ΔP: +0.903 · +0.840</text>`;
      svg += `<text x="${W - pad.r - 4}" y="16" text-anchor="end" font-family="var(--font-mono)" font-size="11" fill="${C.notouch}">Remove V ΔP: +0.110 · +0.089 (8.8× drop)</text>`;
      svg += `</svg>`;

      elSvgWrap.innerHTML = svg;
      elSvgWrap.style.cursor = 'default';
      chartState = { type: 'v_ablation', fps: c.video_meta.fps || 6 };
    }

    function attachScrubber(svgEl, c, st) {
      elSvgWrap.style.cursor = 'crosshair';
      let dragging = false;

      function frameFromEvent(evt) {
        const rect = svgEl.getBoundingClientRect();
        const relX = ((evt.clientX - rect.left) / rect.width) * st.W;
        const frac = Math.max(0, Math.min(1, (relX - st.pad.l) / st.pw));
        return { frame: st.fMin + frac * (st.fMax - st.fMin), rect, pxX: evt.clientX - rect.left };
      }

      function seekFromEvent(evt) {
        const { frame } = frameFromEvent(evt);
        const clipStart = c.clip_start_frame || 0;
        const targetTime = Math.max(0, Math.min(elVideo.duration || c.video_meta.duration, (frame - clipStart) / st.fps));
        elVideo.currentTime = targetTime;
        updateSyncUI(c, targetTime);
      }

      function updateHover(evt) {
        const { frame, rect, pxX } = frameFromEvent(evt);
        const fRound = Math.round(frame);
        if (st.hoverline) {
          const x = st.xOf(Math.max(st.fMin, Math.min(st.fMax, fRound)));
          st.hoverline.setAttribute('x1', x.toFixed(1));
          st.hoverline.setAttribute('x2', x.toFixed(1));
          st.hoverline.setAttribute('opacity', '0.75');
        }
        if (elTooltip && st.series) {
          const pt = nearestByFrame(st.series, fRound);
          if (pt) {
            let lines = [`<strong>f${pt.f}</strong>`];
            if (st.type === 'progress_dual' || st.type === 'tactile_dual') {
              lines.push(`TouchMeter: ${pt.tm !== null ? pt.tm.toFixed(3) : '—'}`);
              if (st.type === 'tactile_dual') lines.push(`Remove T:   ${pt.notouch !== null ? pt.notouch.toFixed(3) : '—'}`);
              lines.push(`Robometer:  ${pt.rm !== null ? pt.rm.toFixed(3) : '—'}`);
              lines.push(`RynnValue:  ${pt.rv !== null ? pt.rv.toFixed(2) + 's' : '—'}`);
            } else if (st.type === 'countdown') {
              const ptTm = nearestByFrame(st.series.filter(d => d.tm !== null), fRound);
              lines.push(`GT Target:  ${pt.gt !== null ? pt.gt.toFixed(2) + 's' : '—'}`);
              if (ptTm) lines.push(`Nearest D:  ${ptTm.tm.toFixed(2)}s (f${ptTm.f})`);
              lines.push(`Aperture:   ${pt.ap !== null ? pt.ap.toFixed(2) : '—'}`);
            }
            elTooltip.innerHTML = lines.join('<br/>');
            elTooltip.classList.add('is-visible');
            elTooltip.style.left = Math.max(12, Math.min(rect.width - 175, pxX + 14)) + 'px';
          }
        }
      }

      svgEl.addEventListener('pointerdown', e => { dragging = true; svgEl.setPointerCapture(e.pointerId); seekFromEvent(e); updateHover(e); });
      svgEl.addEventListener('pointermove', e => { updateHover(e); if (dragging) seekFromEvent(e); });
      svgEl.addEventListener('pointerleave', () => {
        if (st.hoverline) st.hoverline.setAttribute('opacity', '0');
        if (elTooltip) elTooltip.classList.remove('is-visible');
      });
      svgEl.addEventListener('pointerup', () => { dragging = false; });
      svgEl.addEventListener('pointercancel', () => { dragging = false; });
    }

    function updateSyncUI(c, timeSec) {
      const fps = c.video_meta.fps || 30;
      const curFrame = (c.clip_start_frame || 0) + Math.round(timeSec * fps);
      if (!chartState) return;
      const st = chartState;

      if (st.type === 'progress_dual' || st.type === 'tactile_dual') {
        const x = st.xOf(Math.max(st.fMin, Math.min(st.fMax, curFrame)));
        st.playhead.setAttribute('x1', x.toFixed(1)); st.playhead.setAttribute('x2', x.toFixed(1));
        const pt = nearestByFrame(st.series, curFrame);
        if (pt) {
          if (st.dotTm && pt.tm !== null) { st.dotTm.setAttribute('cx', st.xOf(pt.f)); st.dotTm.setAttribute('cy', st.yL(pt.tm)); }
          if (st.dotRm && pt.rm !== null) { st.dotRm.setAttribute('cx', st.xOf(pt.f)); st.dotRm.setAttribute('cy', st.yL(pt.rm)); }
          if (st.dotRv && pt.rv !== null) { st.dotRv.setAttribute('cx', st.xOf(pt.f)); st.dotRv.setAttribute('cy', st.yR(pt.rv)); }
          if (st.dotNt && pt.notouch !== null) { st.dotNt.setAttribute('cx', st.xOf(pt.f)); st.dotNt.setAttribute('cy', st.yL(pt.notouch)); }
          const chips = [
            `<span class="readout-chip">f${curFrame}</span>`,
            `<span class="readout-chip"><span class="dot" style="background:${C.tm}"></span>TouchMeter ${pt.tm !== null ? pt.tm.toFixed(3) : '—'}</span>`
          ];
          if (st.type === 'tactile_dual') chips.push(`<span class="readout-chip"><span class="dot" style="background:${C.notouch}"></span>Remove T ${pt.notouch !== null ? pt.notouch.toFixed(3) : '—'}</span>`);
          chips.push(
            `<span class="readout-chip"><span class="dot" style="background:${C.rm}"></span>Robometer ${pt.rm !== null ? pt.rm.toFixed(3) : '—'}</span>`,
            `<span class="readout-chip"><span class="dot" style="background:${C.rv}"></span>RynnValue ${pt.rv !== null ? pt.rv.toFixed(2) + 's' : '—'}</span>`
          );
          elReadout.innerHTML = chips.join('');
        }
      } else if (st.type === 'countdown') {
        const x = st.xOf(Math.max(st.fMin, Math.min(st.fMax, curFrame)));
        st.playhead.setAttribute('x1', x.toFixed(1)); st.playhead.setAttribute('x2', x.toFixed(1));
        const pt = nearestByFrame(st.series, curFrame);
        const ptTm = nearestByFrame(st.series.filter(d => d.tm !== null), curFrame);
        elReadout.innerHTML = [
          `<span class="readout-chip">f${curFrame}</span>`,
          `<span class="readout-chip"><span class="dot" style="background:${C.tm}"></span>TouchMeter D ${ptTm ? ptTm.tm.toFixed(2) + 's' : '—'}</span>`,
          `<span class="readout-chip"><span class="dot" style="background:${C.gt}"></span>Native Target ${pt && pt.gt !== null ? pt.gt.toFixed(2) + 's' : '—'}</span>`
        ].join('');
      } else if (st.type === 'keyframe_timing') {
        const inWin = curFrame >= st.fMin && curFrame <= st.fMax;
        st.playhead.setAttribute('opacity', inWin ? '1' : '0');
        if (inWin) {
          const x = st.xOf(curFrame);
          st.playhead.setAttribute('x1', x.toFixed(1)); st.playhead.setAttribute('x2', x.toFixed(1));
        }
        elReadout.innerHTML = `<span class="readout-chip">f${curFrame}</span><span class="readout-chip"><span class="dot" style="background:${C.tm}"></span>TouchMeter K f${c.pred_frame}</span><span class="readout-chip"><span class="dot" style="background:${C.notouch}"></span>Tactile Peak f${c.ref_frame}</span>`;
      } else {
        elReadout.innerHTML = `<span class="readout-chip">f${curFrame}</span>`;
      }
    }

    function tick() {
      const c = data[activeCat].cases[activeCase];
      if (elVideo && !elVideo.paused && !elVideo.ended) {
        updateSyncUI(c, elVideo.currentTime);
        rafId = requestAnimationFrame(tick);
      } else rafId = null;
    }

    elVideo.addEventListener('play', () => { if (!rafId) rafId = requestAnimationFrame(tick); });
    elVideo.addEventListener('pause', () => { if (rafId) { cancelAnimationFrame(rafId); rafId = null; } updateSyncUI(data[activeCat].cases[activeCase], elVideo.currentTime); });
    elVideo.addEventListener('seeked', () => updateSyncUI(data[activeCat].cases[activeCase], elVideo.currentTime));
    elVideo.addEventListener('timeupdate', () => { if (elVideo.paused) updateSyncUI(data[activeCat].cases[activeCase], elVideo.currentTime); });

    selectCase(0, 0);
  }

  function polylinePath(arr, xFn, yFn, stroke, width, dash) {
    let segs = [], cur = [];
    for (let i = 0; i < arr.length; i++) {
      const y = yFn(arr[i]);
      if (y === null || Number.isNaN(y)) { if (cur.length > 1) segs.push(cur); cur = []; }
      else cur.push(`${xFn(arr[i]).toFixed(1)},${y.toFixed(1)}`);
    }
    if (cur.length > 1) segs.push(cur);
    const dashAttr = dash ? ` stroke-dasharray="${dash}"` : '';
    return segs.map(pts => `<polyline fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"${dashAttr} points="${pts.join(' ')}"/>`).join('');
  }

  function nearestByFrame(arr, frame) {
    if (!arr || !arr.length) return null;
    let best = arr[0], bestD = Math.abs(arr[0].f - frame);
    for (let i = 1; i < arr.length; i++) {
      const d = Math.abs(arr[i].f - frame);
      if (d < bestD) { best = arr[i]; bestD = d; }
    }
    return best;
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  document.addEventListener('DOMContentLoaded', () => {
    initInteractiveCover();
    initScrollDynamics();
    initBridgeSimulator();
    initMainVideo();
    initFigurePlates();
    initLightbox();
    initBibTeX();
    initCaseExplorer();
  });
})();
