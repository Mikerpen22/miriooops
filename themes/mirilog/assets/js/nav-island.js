// Living Liquid Glass Navigation Bar:
// - Elastic 1:1 drag-scrubbable refractive lens with spring physics, velocity
//   squash/stretch, Apple rubberband() edges, and momentum flick projection.
// - Context-aware Reading Island on posts (Browse -> Reading ring + chapter ->
//   blooming Glass TOC on tap / 60fps horizontal timeline scrub -> Finisher).
// - Inline Liquid Glass Search Morph on clicking the split circular orb.

const CIRC = 2 * Math.PI * 8.5;

function rubberband(over, dim, c = 0.55) {
  return (over * dim * c) / (dim + c * Math.abs(over));
}

function project(v, decel = 0.990) {
  return (v / 1000) * decel / (1 - decel);
}

function stepAxis(val, vel, target, k, d, dt) {
  const f = (target - val) * k - vel * d;
  const nv = vel + f * dt;
  return [val + nv * dt, nv];
}

export function initNavIsland({ loadIndex, queryEntries, flipTheme, toggleBtn, reduced }) {
  const dock = document.querySelector('.nav-dock');
  const capsule = dock?.querySelector('.nav-capsule');
  const lens = capsule?.querySelector('.nav-lens');
  const nav = capsule?.querySelector('.site-nav');
  const orb = dock?.querySelector('.cmd-trigger');
  const panel = dock?.querySelector('.island-panel');
  if (!dock || !capsule || !lens || !nav || !orb || !panel) return;

  const links = [...nav.querySelectorAll('a')];
  const readingBtn = capsule.querySelector('.island-reading');
  const ringFill = capsule.querySelector('.island-ring-fill');
  const chapterEl = capsule.querySelector('.island-chapter');
  const pctEl = capsule.querySelector('.island-pct');
  const finisherEl = capsule.querySelector('.island-finisher');
  const searchBox = capsule.querySelector('.island-search');
  const searchInput = capsule.querySelector('.island-search-input');
  const searchEsc = capsule.querySelector('.island-esc');
  const isPost = capsule.dataset.post === 'true';

  const currentIdx = Math.max(0, links.findIndex((a) => a.hasAttribute('aria-current')));
  let previewIdx = currentIdx;
  let mode = 'tabs'; // 'tabs' | 'reading' | 'finisher' | 'search'
  let tocOpen = false;
  let scrollPct = 0;
  let lastY = scrollY;
  let downAccum = 0;
  let upAccum = 0;
  let scrollRaf = 0;
  let widthTimer = 0;
  let navTimer = 0;

  // Collect article headings for Reading Island + Glass TOC
  const postHeadings = isPost
    ? [...document.querySelectorAll('.post-content h2[id], .post-content h3[id]')].map((el) => ({
        id: el.id,
        depth: el.tagName === 'H3' ? 3 : 2,
        text: (el.textContent || '').replace(/#$/, '').trim(),
        el,
      }))
    : [];
  const defaultTitle = chapterEl?.textContent || '';
  let activeHeadingId = '';
  if (readingBtn && !postHeadings.length) readingBtn.dataset.noToc = 'true';

  // Wire pointer specular caustic sheen (desktop fine pointer)
  const wireSheen = (el) => {
    el.addEventListener('pointermove', (ev) => {
      if (ev.pointerType !== 'mouse') return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', (ev.clientX - r.left) + 'px');
      el.style.setProperty('--my', (ev.clientY - r.top) + 'px');
    });
  };
  wireSheen(capsule);
  wireSheen(orb);

  // ── Elastic Spring Lens Engine ─────────────────────────────────
  const sp = {
    x: 0, vx: 0, tx: 0,
    w: 60, vw: 0, tw: 60,
    sx: 1, vsx: 0, tsx: 1,
    sy: 1, vsy: 0, tsy: 1,
    dragging: false,
    moved: false,
    startX: 0,
    startY: 0,
    grabOffset: 0,
    history: [],
    raf: 0,
    lastT: 0,
    bounce: false,
    suppressClick: false,
    warmed: new Set(),
  };

  function getTabRects() {
    const cr = capsule.getBoundingClientRect();
    return links.map((a) => {
      const r = a.getBoundingClientRect();
      return { left: r.left - cr.left, width: r.width, center: r.left - cr.left + r.width / 2 };
    });
  }

  function warmUrl(a) {
    if (!a || sp.warmed.has(a.href)) return;
    sp.warmed.add(a.href);
    const l = document.createElement('link');
    l.rel = 'prefetch';
    l.href = a.href;
    document.head.appendChild(l);
  }

  function applyLens() {
    lens.style.width = sp.w.toFixed(2) + 'px';
    lens.style.transform = `translate3d(${sp.x.toFixed(2)}px, 0, 0) scale(${sp.sx.toFixed(4)}, ${sp.sy.toFixed(4)})`;
  }

  function setPreview(idx) {
    if (previewIdx === idx) return;
    previewIdx = idx;
    links.forEach((a, i) => {
      if (i === idx) a.dataset.preview = 'true';
      else delete a.dataset.preview;
    });
    warmUrl(links[idx]);
  }

  function clearPreview() {
    links.forEach((a) => delete a.dataset.preview);
    previewIdx = currentIdx;
  }

  function kickSpring() {
    if (sp.raf) return;
    sp.lastT = performance.now();
    sp.raf = requestAnimationFrame(tickSpring);
  }

  function tickSpring(now) {
    const dt = Math.min(0.032, (now - sp.lastT) / 1000 || 0.016);
    sp.lastT = now;

    const k = sp.dragging ? 520 : 380;
    const d = sp.dragging ? 34 : (sp.bounce ? 29 : 39);

    if (!sp.dragging) [sp.x, sp.vx] = stepAxis(sp.x, sp.vx, sp.tx, k, d, dt);
    [sp.w, sp.vw] = stepAxis(sp.w, sp.vw, sp.tw, 420, 40, dt);
    [sp.sx, sp.vsx] = stepAxis(sp.sx, sp.vsx, sp.tsx, 480, 32, dt);
    [sp.sy, sp.vsy] = stepAxis(sp.sy, sp.vsy, sp.tsy, 480, 32, dt);

    applyLens();

    const settled =
      !sp.dragging &&
      Math.abs(sp.x - sp.tx) < 0.18 && Math.abs(sp.vx) < 0.6 &&
      Math.abs(sp.w - sp.tw) < 0.18 && Math.abs(sp.vw) < 0.6 &&
      Math.abs(sp.sx - sp.tsx) < 0.002 && Math.abs(sp.sy - sp.tsy) < 0.002;

    if (settled) {
      sp.x = sp.tx; sp.vx = 0; sp.w = sp.tw; sp.vw = 0; sp.sx = 1; sp.sy = 1;
      applyLens();
      sp.raf = 0;
      if (previewIdx === currentIdx) {
        delete capsule.dataset.springLens;
        clearPreview();
      }
    } else {
      sp.raf = requestAnimationFrame(tickSpring);
    }
  }

  // Drag-scrubbing across tabs OR horizontal timeline scrubbing on Reading Island.
  // Delay setPointerCapture until horizontal drag hysteresis passes so plain
  // clicks on <a> links and buttons keep their native target with 0ms latency.
  let scrubMode = false;
  let scrubMoved = false;
  let scrubPointerId = -1;
  let scrubStartX = 0;
  let scrubStartY = 0;
  let scrubStartScroll = 0;

  capsule.addEventListener('dragstart', (ev) => ev.preventDefault());

  capsule.addEventListener('pointerdown', (ev) => {
    if (ev.button > 0 || mode === 'search' || mode === 'finisher') return;
    clearTimeout(navTimer);

    if (mode === 'reading') {
      scrubMode = true;
      scrubMoved = false;
      scrubPointerId = ev.pointerId;
      scrubStartX = ev.clientX;
      scrubStartY = ev.clientY;
      scrubStartScroll = scrollY;
      return;
    }

    if (mode !== 'tabs' || reduced()) return;
    const rects = getTabRects();
    const cr = capsule.getBoundingClientRect();
    const localX = ev.clientX - cr.left;
    const rCur = rects[currentIdx];
    if (!rCur || !rCur.width) return;

    sp.dragging = true;
    sp.moved = false;
    sp.pointerId = ev.pointerId;
    sp.startX = ev.clientX;
    sp.startY = ev.clientY;
    sp.history = [{ x: ev.clientX, t: performance.now() }];

    // Seed lens at the exact current active tab so handoff from .nav-pill has 0 jump.
    if (capsule.dataset.springLens !== 'true') {
      sp.x = rCur.left; sp.vx = 0;
      sp.w = rCur.width; sp.vw = 0;
      sp.sx = 1; sp.sy = 1;
      applyLens();
    }

    let hit = currentIdx;
    rects.forEach((r, i) => { if (localX >= r.left && localX <= r.left + r.width) hit = i; });
    sp.grabOffset = localX - rects[hit].center;
    sp.tw = rects[hit].width;
    sp.tx = rects[hit].left;
    sp.tsx = 1.04;
    sp.tsy = 0.96;
  });

  function handlePointerMove(ev) {
    if (scrubMode) {
      const dx = ev.clientX - scrubStartX;
      const dy = ev.clientY - scrubStartY;
      if (!scrubMoved && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
        scrubMoved = true;
        capsule.dataset.scrubbing = 'true';
        try { capsule.setPointerCapture(scrubPointerId); } catch {}
        if (tocOpen) setMode('reading', { openToc: false });
      }
      if (!scrubMoved) return;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      const gain = Math.max(3, maxScroll / Math.max(160, capsule.offsetWidth * 1.4));
      scrollTo({ top: Math.max(0, Math.min(maxScroll, scrubStartScroll + dx * gain)), behavior: 'instant' });
      updateReadingProgress();
      return;
    }

    if (!sp.dragging) return;
    const dx = ev.clientX - sp.startX;
    const dy = ev.clientY - sp.startY;
    if (!sp.moved && Math.abs(dx) > 6 && Math.abs(dx) >= Math.abs(dy) * 0.8) {
      sp.moved = true;
      capsule.dataset.springLens = 'true';
      capsule.dataset.dragging = 'true';
      try { capsule.setPointerCapture(sp.pointerId); } catch {}
    }
    if (!sp.moved) return;

    const rects = getTabRects();
    const cr = capsule.getBoundingClientRect();
    const minX = rects[0].left;
    const maxX = rects[rects.length - 1].left;
    const rawCenter = ev.clientX - cr.left - sp.grabOffset;

    let nearest = 0, bestD = Infinity;
    rects.forEach((r, i) => {
      const dist = Math.abs(rawCenter - r.center);
      if (dist < bestD) { bestD = dist; nearest = i; }
    });
    setPreview(nearest);

    const w = rects[nearest].width;
    let targetLeft = rawCenter - w / 2;
    if (targetLeft < minX) targetLeft = minX + rubberband(targetLeft - minX, 72);
    else if (targetLeft > maxX) targetLeft = maxX + rubberband(targetLeft - maxX, 72);

    const now = performance.now();
    sp.history.push({ x: ev.clientX, t: now });
    while (sp.history.length > 2 && now - sp.history[0].t > 90) sp.history.shift();
    let v = 0;
    if (sp.history.length >= 2) {
      const a = sp.history[0], b = sp.history[sp.history.length - 1];
      v = ((b.x - a.x) / Math.max(8, b.t - a.t)) * 1000;
    }

    const stretch = 1 + Math.min(0.16, Math.abs(v) * 0.00014);
    sp.x = targetLeft;
    sp.tw = w;
    sp.tsx = stretch;
    sp.tsy = 1 / Math.sqrt(stretch);
    applyLens();
    kickSpring();
  }

  function finishPointer(ev) {
    const cancelled = ev?.type === 'pointercancel';
    if (scrubMode) {
      scrubMode = false;
      delete capsule.dataset.scrubbing;
      if (scrubMoved) {
        sp.suppressClick = true;
        setTimeout(() => { sp.suppressClick = false; }, 60);
      }
      return;
    }

    if (!sp.dragging) return;
    sp.dragging = false;
    delete capsule.dataset.dragging;

    if (!sp.moved) {
      // Plain click: let native <a> navigation fire immediately (0 ms delay).
      return;
    }

    sp.suppressClick = true;
    setTimeout(() => { sp.suppressClick = false; }, 80);

    const rects = getTabRects();
    if (cancelled) {
      setPreview(currentIdx);
      sp.tx = rects[currentIdx].left;
      sp.tw = rects[currentIdx].width;
      sp.tsx = 1;
      sp.tsy = 1;
      sp.vx = 0;
      sp.bounce = false;
      kickSpring();
      return;
    }

    const now = performance.now();
    let v = 0;
    const recent = sp.history.filter((s) => now - s.t <= 90);
    if (recent.length >= 2 && now - recent[recent.length - 1].t <= 55) {
      const a = recent[0], b = recent[recent.length - 1];
      v = ((b.x - a.x) / Math.max(8, b.t - a.t)) * 1000;
    }

    const curCenter = sp.x + sp.w / 2;
    const projected = curCenter + project(v, 0.990);
    let targetIdx = 0, bestD = Infinity;
    rects.forEach((r, i) => {
      const d = Math.abs(projected - r.center);
      if (d < bestD) { bestD = d; targetIdx = i; }
    });

    const isFlick = Math.abs(v) > 220;
    setPreview(targetIdx);
    sp.tx = rects[targetIdx].left;
    sp.tw = rects[targetIdx].width;
    sp.tsx = 1;
    sp.tsy = 1;
    sp.vx = isFlick ? v * 0.65 : 0;
    sp.bounce = isFlick;
    kickSpring();

    const destLink = links[targetIdx];
    if (destLink && destLink.pathname !== location.pathname) {
      navTimer = setTimeout(() => { location.href = destLink.href; }, 165);
    }
  }

  addEventListener('pointermove', handlePointerMove, { passive: true });
  addEventListener('pointerup', finishPointer);
  addEventListener('pointercancel', finishPointer);

  // Prevent browser ghost click right after a drag-scrub release
  capsule.addEventListener('click', (ev) => {
    if (sp.suppressClick) {
      ev.preventDefault();
      ev.stopPropagation();
    }
  }, true);

  // ── Mode Morphing (tabs | reading | finisher | search) ─────────
  function setPanelOpen(open) {
    panel.dataset.open = String(open);
    panel.inert = !open;
  }

  function setMode(next, { openToc = false } = {}) {
    const prev = mode;
    mode = next;
    tocOpen = next === 'reading' && openToc;

    const prevW = capsule.getBoundingClientRect().width;
    capsule.dataset.mode = next;
    nav.inert = next !== 'tabs';
    if (readingBtn) {
      readingBtn.inert = next !== 'reading';
      readingBtn.setAttribute('aria-expanded', String(tocOpen));
    }
    if (finisherEl) finisherEl.inert = next !== 'finisher';
    if (searchBox) searchBox.inert = next !== 'search';

    const isSearch = next === 'search';
    orb.dataset.searchOpen = String(isSearch);
    orb.setAttribute('aria-expanded', String(isSearch));
    orb.setAttribute('aria-label', isSearch ? 'Close search' : 'Search (⌘K)');
    document.documentElement.dataset.islandProgress = String(next === 'reading' || next === 'finisher');

    // Measure natural target width and smoothly morph capsule width
    clearTimeout(widthTimer);
    capsule.style.transition = 'none';
    capsule.style.width = isSearch ? (innerWidth <= 680 ? 'min(268px, calc(100vw - 76px))' : '332px') : 'auto';
    const targetW = capsule.getBoundingClientRect().width;

    if (!reduced() && prev !== next && prevW > 0 && Math.abs(prevW - targetW) > 1) {
      capsule.style.width = prevW + 'px';
      capsule.offsetWidth;
      capsule.style.transition = '';
      capsule.style.width = targetW + 'px';
      if (!isSearch) {
        widthTimer = setTimeout(() => { capsule.style.width = ''; }, 340);
      }
    } else {
      capsule.style.transition = '';
      capsule.style.width = isSearch ? targetW + 'px' : '';
    }

    if (isSearch) {
      openInlineSearchPanel();
    } else if (tocOpen) {
      renderTocPanel();
      setPanelOpen(true);
    } else {
      setPanelOpen(false);
    }
  }

  // ── Reading Island Progress + Glass TOC ────────────────────────
  function renderTocPanel() {
    panel.innerHTML = '';
    panel.setAttribute('role', 'region');
    panel.setAttribute('aria-label', 'On this page');

    for (const h of postHeadings) {
      const a = document.createElement('a');
      a.className = 'island-panel-item';
      a.href = '#' + h.id;
      a.dataset.depth = String(h.depth);
      if (h.id === activeHeadingId) a.setAttribute('aria-current', 'true');
      const t = document.createElement('span');
      t.className = 'island-panel-title';
      t.textContent = h.text;
      a.append(t);
      a.addEventListener('click', () => {
        setMode('reading', { openToc: false });
      });
      panel.append(a);
    }

    if (postHeadings.length) {
      const sep = document.createElement('div');
      sep.className = 'island-panel-sep';
      panel.append(sep);
    }

    const restoreBtn = document.createElement('button');
    restoreBtn.type = 'button';
    restoreBtn.className = 'island-panel-item';
    restoreBtn.innerHTML = '<span class="island-panel-title">Show navigation tabs</span>';
    restoreBtn.addEventListener('click', () => {
      upAccum = 0; downAccum = 0;
      setMode('tabs');
    });
    panel.append(restoreBtn);

    const topBtn = document.createElement('button');
    topBtn.type = 'button';
    topBtn.className = 'island-panel-item';
    topBtn.innerHTML = '<span class="island-panel-title">Back to top</span><span class="island-panel-meta">&uarr;</span>';
    topBtn.addEventListener('click', () => {
      setMode('tabs');
      scrollTo({ top: 0, behavior: reduced() ? 'instant' : 'smooth' });
    });
    panel.append(topBtn);
  }

  readingBtn?.addEventListener('click', () => {
    if (sp.suppressClick) return;
    if (postHeadings.length) {
      setMode('reading', { openToc: !tocOpen });
    } else {
      setMode('tabs');
    }
  });

  capsule.querySelector('.island-top-btn')?.addEventListener('click', () => {
    setMode('tabs');
    scrollTo({ top: 0, behavior: reduced() ? 'instant' : 'smooth' });
  });

  function updateReadingProgress() {
    if (!isPost || !readingBtn) return;
    const y = scrollY;
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - innerHeight);
    if (maxScroll < 260) return;

    scrollPct = Math.max(0, Math.min(1, y / maxScroll));
    const delta = y - lastY;
    lastY = y;
    if (delta > 0) { downAccum += delta; upAccum = 0; }
    else if (delta < 0) { upAccum += -delta; downAccum = 0; }

    if (ringFill) ringFill.style.strokeDashoffset = (CIRC * (1 - scrollPct)).toFixed(2);
    if (pctEl) pctEl.textContent = Math.round(scrollPct * 100) + '%';

    // Track active section heading
    const threshold = innerHeight * 0.28;
    let cur = null;
    for (const h of postHeadings) {
      if (h.el.getBoundingClientRect().top <= threshold) cur = h;
    }
    const nextId = cur?.id || '';
    if (nextId !== activeHeadingId) {
      activeHeadingId = nextId;
      if (chapterEl) chapterEl.textContent = cur ? cur.text : defaultTitle;
      if (tocOpen) renderTocPanel();
    }

    if (mode === 'search' || capsule.dataset.scrubbing === 'true') return;

    if (y < 140) {
      if (mode !== 'tabs') setMode('tabs');
    } else if (upAccum > 68 && mode !== 'tabs' && !tocOpen) {
      setMode('tabs');
    } else if (scrollPct >= 0.94 && finisherEl && downAccum > 12) {
      if (mode !== 'finisher') setMode('finisher');
    } else if (downAccum > 56 && mode === 'tabs') {
      setMode('reading');
    }
  }

  if (isPost) {
    addEventListener('scroll', () => {
      if (!scrollRaf) {
        scrollRaf = requestAnimationFrame(() => {
          scrollRaf = 0;
          updateReadingProgress();
        });
      }
    }, { passive: true });
    updateReadingProgress();
  }

  // ── Inline Liquid Glass Search Morph ───────────────────────────
  let searchItems = [];
  let searchIdx = 0;

  function renderInlineSearch(q) {
    const { items, loading } = queryEntries(q);
    searchItems = items;
    searchIdx = 0;

    panel.innerHTML = '';
    panel.setAttribute('role', 'listbox');
    panel.setAttribute('aria-label', 'Search results');

    if (!items.length && !loading) {
      const empty = document.createElement('div');
      empty.className = 'island-panel-empty';
      empty.textContent = 'No matching results.';
      panel.append(empty);
      searchInput?.setAttribute('aria-expanded', 'false');
      return;
    }

    items.forEach((item, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'island-panel-item';
      btn.role = 'option';
      btn.id = 'island-opt-' + i;
      btn.setAttribute('aria-selected', String(i === 0));
      const t = document.createElement('span');
      t.className = 'island-panel-title';
      t.textContent = item.t;
      const m = document.createElement('span');
      m.className = 'island-panel-meta';
      m.textContent = item.m || item.k;
      btn.append(t, m);
      btn.addEventListener('pointermove', () => setSearchActive(i));
      btn.addEventListener('click', () => runSearchChoice(i));
      panel.append(btn);
    });
    searchInput?.setAttribute('aria-expanded', String(items.length > 0));
    if (items.length) searchInput?.setAttribute('aria-activedescendant', 'island-opt-0');
    else searchInput?.removeAttribute('aria-activedescendant');
  }

  function setSearchActive(i) {
    if (!searchItems.length) return;
    const next = (i + searchItems.length) % searchItems.length;
    if (next === searchIdx) return;
    panel.children[searchIdx]?.setAttribute('aria-selected', 'false');
    searchIdx = next;
    const el = panel.children[searchIdx];
    if (!el) return;
    el.setAttribute('aria-selected', 'true');
    searchInput?.setAttribute('aria-activedescendant', el.id);
    el.scrollIntoView({ block: 'nearest' });
  }

  function runSearchChoice(i) {
    const item = searchItems[i];
    if (!item) return;
    if (item.run) {
      if (!item.keepOpen) closeInlineSearch();
      item.run(panel.children[i], closeInlineSearch);
      return;
    }
    closeInlineSearch();
    if (item.e) window.open(item.u, '_blank', 'noopener,noreferrer');
    else location.href = item.u;
  }

  async function openInlineSearchPanel() {
    if (searchInput) searchInput.value = '';
    setPanelOpen(true);
    renderInlineSearch('');
    setTimeout(() => searchInput?.focus({ preventScroll: true }), 40);
    const data = await loadIndex();
    if (data && mode === 'search') renderInlineSearch(searchInput?.value || '');
  }

  function closeInlineSearch() {
    if (mode !== 'search') return;
    if (searchInput) searchInput.value = '';
    if (isPost && scrollPct >= 0.94 && finisherEl) setMode('finisher');
    else if (isPost && scrollY >= 140) setMode('reading');
    else setMode('tabs');
  }

  orb.addEventListener('pointerenter', loadIndex, { once: true });
  orb.addEventListener('focus', loadIndex, { once: true });
  orb.addEventListener('click', () => {
    if (mode === 'search') closeInlineSearch();
    else setMode('search');
  });

  searchInput?.addEventListener('input', () => renderInlineSearch(searchInput.value));
  searchInput?.addEventListener('keydown', (ev) => {
    if (ev.isComposing || ev.keyCode === 229) return;
    if (ev.key === 'ArrowDown') { ev.preventDefault(); setSearchActive(searchIdx + 1); }
    else if (ev.key === 'ArrowUp') { ev.preventDefault(); setSearchActive(searchIdx - 1); }
    else if (ev.key === 'Enter') { ev.preventDefault(); runSearchChoice(searchIdx); }
    else if (ev.key === 'Escape') { ev.preventDefault(); closeInlineSearch(); orb.focus(); }
  });
  searchEsc?.addEventListener('click', () => { closeInlineSearch(); orb.focus(); });

  // Close blooming panel on Escape or outside pointerdown
  document.addEventListener('keydown', (ev) => {
    if (ev.key !== 'Escape') return;
    if (mode === 'search') { closeInlineSearch(); orb.focus(); }
    else if (tocOpen) { setMode('reading', { openToc: false }); readingBtn?.focus(); }
  });

  document.addEventListener('pointerdown', (ev) => {
    if (dock.contains(ev.target)) return;
    if (mode === 'search') closeInlineSearch();
    else if (tocOpen) setMode('reading', { openToc: false });
  });

  return {
    closeOverlays() {
      if (mode === 'search') closeInlineSearch();
      else if (tocOpen) setMode('reading', { openToc: false });
    },
  };
}
