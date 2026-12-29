(() => {
  const root = document.querySelector('.post-content');
  if (!root) return;
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Mount copy buttons into static .code-block wrappers (position: absolute -> zero layout shift,
  // and keeps "copy" text out of Hugo .Summary and RSS feeds).
  const copyMarkup =
    '<svg class="cc-icon cc-copy" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>' +
    '<svg class="cc-icon cc-check" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>' +
    '<span class="cc-label" aria-live="polite">copy</span>';

  root.querySelectorAll('.code-block').forEach((block) => {
    if (block.querySelector('.code-copy')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'code-copy';
    btn.setAttribute('aria-label', 'Copy code');
    btn.innerHTML = copyMarkup;
    block.appendChild(btn);
  });

  function swapText(el, next) {
    if (el.textContent === next) return;
    if (reduced() || !el.animate) { el.textContent = next; return; }
    el.getAnimations().forEach((a) => a.cancel());
    const out = el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 80, easing: 'ease-out' });
    out.onfinish = () => {
      el.textContent = next;
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' });
    };
  }

  root.addEventListener('click', async (ev) => {
    const copyBtn = ev.target.closest('.code-copy');
    if (copyBtn) {
      const pres = copyBtn.closest('.code-block')?.querySelectorAll('pre');
      const pre = pres?.length ? pres[pres.length - 1] : null;
      if (!pre) return;
      const label = copyBtn.querySelector('.cc-label');
      let next = 'copied';
      try {
        await navigator.clipboard.writeText(pre.textContent);
      } catch {
        const range = document.createRange();
        range.selectNodeContents(pre);
        const sel = getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        next = 'selected';
      }
      copyBtn.setAttribute('data-copied', '');
      if (label) swapText(label, next);
      clearTimeout(copyBtn._t);
      copyBtn._t = setTimeout(() => {
        copyBtn.removeAttribute('data-copied');
        if (label) swapText(label, 'copy');
      }, 1500);
      return;
    }

    const anchor = ev.target.closest('.heading-anchor');
    if (anchor && navigator.clipboard) {
      const url = new URL(anchor.getAttribute('href'), location.href).href;
      try {
        await navigator.clipboard.writeText(url);
        anchor.setAttribute('data-copied', '');
        clearTimeout(anchor._t);
        anchor._t = setTimeout(() => anchor.removeAttribute('data-copied'), 1200);
      } catch {}
    }
  });
})();
