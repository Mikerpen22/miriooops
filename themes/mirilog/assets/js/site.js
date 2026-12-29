import { initNavIsland } from './nav-island.js';

(() => {
  // iOS Safari applies :active only when something listens for touches.
  document.addEventListener('touchstart', () => {}, { passive: true });

  const root = document.documentElement;
  const header = document.querySelector('.site-header');
  const toggle = document.querySelector('.theme-toggle');
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  let activeVt = null;
  function flipTheme(originBtn) {
    const dark = root.dataset.theme !== 'dark';
    const apply = () => {
      setTheme(dark ? 'dark' : 'light');
      try { localStorage.setItem('theme', root.dataset.theme); } catch {}
      // iOS Safari colors its status bar from this header, but never re-samples
      // while backdrop-filter is active. Two frames clear it cleanly.
      header.style.backdropFilter = 'none';
      requestAnimationFrame(() => requestAnimationFrame(() => { header.style.backdropFilter = ''; }));
    };

    if (!document.startViewTransition || reduced()) { apply(); return; }
    if (activeVt) { try { activeVt.skipTransition(); } catch {} }

    const rect = (originBtn || toggle).getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

    root.classList.add('theme-switching');
    const vt = activeVt = document.startViewTransition(apply);
    vt.ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 260, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', pseudoElement: '::view-transition-new(root)' }
      );
    }).catch(() => {});
    vt.finished.finally(() => {
      if (activeVt === vt) {
        root.classList.remove('theme-switching');
        activeVt = null;
      }
    });
  }

  toggle.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
  toggle.onclick = () => flipTheme(toggle);

  const barTitle = header.querySelector('.bar-title');
  const siteName = header.querySelector('.site-name');
  const postTitle = barTitle ? document.querySelector('.post-title') : null;
  if (barTitle && siteName) {
    barTitle.onclick = () => {
      siteName.inert = false;
      siteName.focus({ preventScroll: true });
      scrollTo({ top: 0 });
    };
  }

  let dockObserver;
  new ResizeObserver(([entry]) => {
    const height = entry.target.offsetHeight;
    root.style.scrollPaddingTop = 'calc(' + height + 'px + var(--space-3))';
    if (postTitle && barTitle && siteName) {
      dockObserver?.disconnect();
      dockObserver = new IntersectionObserver((entries) => {
        barTitle.inert = entries.at(-1).isIntersecting;
        siteName.inert = !barTitle.inert;
        header.toggleAttribute('data-docked', siteName.inert);
      }, { rootMargin: '-' + height + 'px 0px 0px 0px' });
      dockObserver.observe(postTitle);
    }
  }).observe(header.querySelector('.bar'));

  // Hover-intent prefetch fallback for browsers that support <link rel="prefetch">
  // but not Speculation Rules (Firefox). Skipped on Safari where rel=prefetch is a no-op.
  const linkProbe = document.createElement('link');
  if (!HTMLScriptElement.supports?.('speculationrules') && linkProbe.relList?.supports?.('prefetch')) {
    const seen = new Set();
    let timer = null;
    const warm = (a) => {
      const url = a.origin + a.pathname + a.search;
      if (seen.has(url)) return;
      seen.add(url);
      const l = document.createElement('link');
      l.rel = 'prefetch';
      l.href = url;
      document.head.appendChild(l);
    };
    const isInternal = (a) => a && !a.target && !a.hasAttribute('download') && a.origin === location.origin && a.pathname !== location.pathname && !/\.(xml|txt|json|pdf)$/i.test(a.pathname);
    document.addEventListener('pointerenter', (ev) => {
      const a = ev.target.closest?.('a[href]');
      if (!isInternal(a)) return;
      clearTimeout(timer);
      timer = setTimeout(() => warm(a), 120);
    }, true);
    document.addEventListener('pointerleave', (ev) => {
      if (ev.target.closest?.('a[href]')) clearTimeout(timer);
    }, true);
    document.addEventListener('pointerdown', (ev) => {
      const a = ev.target.closest?.('a[href]');
      if (isInternal(a)) warm(a);
    }, { passive: true, capture: true });
  }

  // Shared Search Index + Scoring (used by both ⌘K instant modal & inline Glass Search Morph)
  const dlg = document.querySelector('.cmd-dialog');
  const input = dlg.querySelector('.cmd-input');
  const list = dlg.querySelector('.cmd-results');
  const empty = dlg.querySelector('.cmd-empty');
  const indexUrl = dlg.dataset.index || '/index.json';
  let indexData = null, fetchPromise = null, activeIdx = 0, flatItems = [], downOnBackdrop = false;

  function loadIndex() {
    if (indexData) return Promise.resolve(indexData);
    if (!fetchPromise) {
      fetchPromise = fetch(indexUrl)
        .then((r) => {
          if (!r.ok) throw new Error(String(r.status));
          return r.json();
        })
        .then((d) => (indexData = Array.isArray(d) ? d : []))
        .catch(() => {
          fetchPromise = null;
          return null;
        });
    }
    return fetchPromise;
  }

  function score(item, tokens) {
    if (!tokens.length) return item.k === 'post' ? 3 : item.k === 'project' ? 2 : 1;
    const t = item.t.toLowerCase();
    const d = (item.d || '').toLowerCase();
    const g = (item.g || []).join(' ').toLowerCase();
    const hay = t + ' ' + g + ' ' + d;
    if (!tokens.every((tok) => hay.includes(tok))) return 0;
    const joined = tokens.join(' ');
    if (t.startsWith(joined)) return 100;
    if (t.includes(joined)) return 75;
    if (tokens.every((tok) => t.includes(tok))) return 65;
    if (tokens.some((tok) => g.includes(tok))) return 50;
    return 30;
  }

  function queryEntries(qRaw) {
    const q = qRaw.trim().toLowerCase();
    const tokens = q ? q.split(/\s+/) : [];
    const entries = [];
    const data = indexData || [];

    for (const item of data) {
      const s = score(item, tokens);
      if (s > 0) entries.push({ ...item, _s: s });
      if (tokens.length && item.s) {
        for (const h of item.s) {
          const ht = h.t.toLowerCase();
          if (tokens.every((tok) => ht.includes(tok))) {
            entries.push({ k: 'section', t: h.t, u: item.u + h.h, m: item.t, _s: 45 });
          }
        }
      }
    }

    const actions = [
      { k: 'action', t: root.dataset.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode', m: 'theme', run: () => flipTheme(toggle) },
      { k: 'action', t: 'Copy current page link', m: 'clipboard', keepOpen: true, run: async (el, closeFn) => {
        const meta = el?.querySelector('.cmd-meta, .island-panel-meta');
        try {
          await navigator.clipboard.writeText(location.href);
          if (meta) meta.textContent = 'copied';
          setTimeout(() => (closeFn ? closeFn() : dlg.close()), 350);
        } catch {
          if (meta) meta.textContent = 'failed';
        }
      } },
    ];
    for (const a of actions) {
      const hay = (a.t + ' ' + a.m).toLowerCase();
      if (!tokens.length || tokens.every((tok) => hay.includes(tok))) entries.push({ ...a, _s: tokens.length ? 40 : 0.5 });
    }

    entries.sort((a, b) => b._s - a._s);
    return { items: entries.slice(0, q ? 12 : 8), loading: indexData === null && fetchPromise !== null };
  }

  function render(qRaw) {
    const { items, loading } = queryEntries(qRaw);
    flatItems = items;
    activeIdx = 0;

    list.innerHTML = '';
    empty.hidden = loading || flatItems.length > 0;
    flatItems.forEach((item, i) => {
      const li = document.createElement('li');
      li.className = 'cmd-item';
      li.role = 'option';
      li.id = 'cmd-opt-' + i;
      li.setAttribute('aria-selected', String(i === 0));
      const titleEl = document.createElement('span');
      titleEl.className = 'cmd-title';
      titleEl.textContent = item.t;
      const metaEl = document.createElement('span');
      metaEl.className = 'cmd-meta';
      metaEl.textContent = item.m || item.k;
      li.append(titleEl, metaEl);
      li.addEventListener('pointermove', () => setActive(i));
      li.addEventListener('click', () => choose(i));
      list.appendChild(li);
    });
    input.setAttribute('aria-expanded', String(dlg.open && flatItems.length > 0));
    if (flatItems.length) input.setAttribute('aria-activedescendant', 'cmd-opt-0');
    else input.removeAttribute('aria-activedescendant');
  }

  function setActive(i) {
    if (!flatItems.length) return;
    const next = (i + flatItems.length) % flatItems.length;
    if (next === activeIdx) return;
    list.children[activeIdx]?.setAttribute('aria-selected', 'false');
    activeIdx = next;
    const el = list.children[activeIdx];
    if (!el) return;
    el.setAttribute('aria-selected', 'true');
    input.setAttribute('aria-activedescendant', el.id);
    el.scrollIntoView({ block: 'nearest' });
  }

  function choose(i) {
    const item = flatItems[i];
    if (!item) return;
    if (item.run) {
      if (!item.keepOpen) dlg.close();
      item.run(list.children[i]);
      return;
    }
    dlg.close();
    if (item.e) window.open(item.u, '_blank', 'noopener,noreferrer');
    else location.href = item.u;
  }

  let islandApi = null;
  async function openCmd(instant) {
    islandApi?.closeOverlays();
    if (dlg.open) { dlg.close(); return; }
    dlg.toggleAttribute('data-instant', Boolean(instant));
    input.value = '';
    dlg.showModal();
    input.focus();
    if (indexData) { render(''); }
    else {
      const p = loadIndex();
      render('');
      await p;
      if (dlg.open) render(input.value);
    }
  }

  input.addEventListener('input', () => render(input.value));
  input.addEventListener('keydown', (ev) => {
    if (ev.isComposing || ev.keyCode === 229) return;
    if (ev.key === 'ArrowDown') { ev.preventDefault(); setActive(activeIdx + 1); }
    else if (ev.key === 'ArrowUp') { ev.preventDefault(); setActive(activeIdx - 1); }
    else if (ev.key === 'Enter') { ev.preventDefault(); choose(activeIdx); }
  });
  dlg.querySelector('.cmd-esc')?.addEventListener('click', () => dlg.close());
  dlg.addEventListener('close', () => input.setAttribute('aria-expanded', 'false'));
  dlg.addEventListener('pointerdown', (ev) => { downOnBackdrop = ev.target === dlg; });
  dlg.addEventListener('click', (ev) => { if (downOnBackdrop && ev.target === dlg) dlg.close(); downOnBackdrop = false; });
  document.addEventListener('keydown', (ev) => {
    if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === 'k') {
      ev.preventDefault();
      openCmd(true);
    } else if (ev.key === '/' && !dlg.open && !ev.metaKey && !ev.ctrlKey && !ev.altKey) {
      const tag = document.activeElement?.tagName;
      if (tag !== 'INPUT' && tag !== 'TEXTAREA' && !document.activeElement?.isContentEditable) {
        ev.preventDefault();
        openCmd(true);
      }
    }
  });

  // Boot the Living Liquid Glass bar (elastic lens, Reading Island, inline search morph)
  islandApi = initNavIsland({ loadIndex, queryEntries, flipTheme, toggleBtn: toggle, reduced });
})();
