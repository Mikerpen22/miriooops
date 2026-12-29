(() => {
  const refs = [...document.querySelectorAll('.post-content a.footnote-ref')];
  if (!refs.length) return;

  const pop = document.createElement('div');
  pop.className = 'fn-popover';
  pop.setAttribute('role', 'region');
  pop.setAttribute('aria-label', 'Footnote preview');
  pop.hidden = true;
  document.body.appendChild(pop);

  const header = document.querySelector('.site-header');
  let current = null, openTimer = null, closeTimer = null;

  function position(ref) {
    const r = ref.getBoundingClientRect();
    const headerBottom = header ? header.getBoundingClientRect().bottom : 0;
    const pw = Math.min(340, innerWidth - 24);
    pop.style.width = pw + 'px';
    const ph = pop.offsetHeight;
    const bottomClear = innerWidth <= 680 ? 78 : 16;
    const canAbove = r.top - headerBottom > ph + 16;
    const canBelow = innerHeight - r.bottom - bottomClear > ph + 16;
    const above = canAbove || !canBelow;
    const top = above ? r.top + scrollY - ph - 10 : r.bottom + scrollY + 10;
    const left = Math.max(12, Math.min(innerWidth - pw - 12, r.left + r.width / 2 - pw / 2));
    const ox = Math.max(16, Math.min(pw - 16, r.left + r.width / 2 - left));
    pop.style.top = top + 'px';
    pop.style.left = left + 'px';
    pop.style.transformOrigin = `${ox}px ${above ? '100%' : '0%'}`;
  }

  function show(ref) {
    clearTimeout(closeTimer);
    if (current === ref && !pop.hidden) return;
    const id = decodeURIComponent(ref.getAttribute('href').slice(1));
    const li = document.getElementById(id);
    if (!li) return;

    const clone = li.cloneNode(true);
    clone.querySelectorAll('.footnote-backref').forEach((n) => n.remove());
    clone.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
    pop.innerHTML = '';
    const body = document.createElement('div');
    body.className = 'fn-popover-body';
    body.innerHTML = clone.innerHTML.trim();
    const jump = document.createElement('a');
    jump.className = 'fn-popover-jump';
    jump.href = ref.getAttribute('href');
    jump.textContent = 'Jump to note ↓';
    jump.addEventListener('click', hideImmediate);
    pop.append(body, jump);

    pop.hidden = false;
    pop.removeAttribute('data-open');
    position(ref);
    current = ref;
    requestAnimationFrame(() => pop.setAttribute('data-open', ''));
  }

  function hideSoon() {
    clearTimeout(openTimer);
    closeTimer = setTimeout(() => {
      if (pop.contains(document.activeElement) || current === document.activeElement) return;
      pop.removeAttribute('data-open');
      current = null;
      setTimeout(() => { if (!current) pop.hidden = true; }, 160);
    }, 120);
  }

  function hideImmediate() {
    clearTimeout(openTimer);
    clearTimeout(closeTimer);
    pop.removeAttribute('data-open');
    pop.hidden = true;
    current = null;
  }

  for (const ref of refs) {
    ref.addEventListener('pointerenter', (ev) => {
      if (ev.pointerType !== 'mouse') return;
      clearTimeout(closeTimer);
      if (!pop.hidden) { show(ref); return; }
      openTimer = setTimeout(() => show(ref), 150);
    });
    ref.addEventListener('pointerleave', (ev) => {
      if (ev.pointerType === 'mouse') hideSoon();
    });
    ref.addEventListener('focus', () => show(ref));
    ref.addEventListener('blur', hideSoon);
    ref.addEventListener('keydown', (ev) => {
      if (ev.key === 'Tab' && !ev.shiftKey && !pop.hidden) {
        const firstFocusable = pop.querySelector('a, button');
        if (firstFocusable) { ev.preventDefault(); firstFocusable.focus(); }
      }
    });
    ref.addEventListener('click', (ev) => {
      if (matchMedia('(hover: hover) and (pointer: fine)').matches) return;
      ev.preventDefault();
      if (current === ref && !pop.hidden) hideImmediate();
      else show(ref);
    });
  }

  pop.addEventListener('pointerenter', () => clearTimeout(closeTimer));
  pop.addEventListener('pointerleave', hideSoon);
  pop.addEventListener('focusout', hideSoon);
  document.addEventListener('click', (ev) => {
    if (!pop.hidden && !pop.contains(ev.target) && !ev.target.closest('a.footnote-ref')) hideImmediate();
  });
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && !pop.hidden) {
      const back = current;
      hideImmediate();
      back?.focus();
    }
  });
  addEventListener('resize', () => { if (!pop.hidden && current) position(current); }, { passive: true });
})();
