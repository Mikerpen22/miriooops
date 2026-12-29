(() => {
  const mobileToc = document.querySelector('.toc-mobile');
  mobileToc?.addEventListener('click', (ev) => {
    if (ev.target.closest('a')) mobileToc.open = false;
  });

  const toc = document.querySelector('.toc');
  const indicator = toc?.querySelector('.toc-indicator');
  if (!toc || !indicator) return;
  const links = [...toc.querySelectorAll('a')];
  let sections = [], active = null, maxScroll = 0, tocHeight = 0, threshold = 0, raf = 0, resizeRaf = 0;

  function applyScroll() {
    raf = 0;
    const y = scrollY;
    const current = y >= maxScroll - 2 ? sections.at(-1) : sections.findLast((s) => s.top <= y + threshold);
    if (active === current) return;
    active?.link.removeAttribute('aria-current');
    indicator.style.transitionProperty = active ? '' : 'opacity';
    active = current;
    if (!current) {
      indicator.style.opacity = '0';
      return;
    }
    current.link.setAttribute('aria-current', 'true');
    indicator.style.opacity = '1';
    indicator.style.transform = `translateY(${current.linkTop}px) scaleY(${current.linkH})`;
    const topEdge = toc.scrollTop;
    if (current.linkTop < topEdge + 24 || current.linkTop + current.linkH > topEdge + tocHeight - 24) {
      toc.scrollTop = Math.max(0, current.linkTop - tocHeight / 2);
    }
  }

  function onScroll() {
    if (!raf) raf = requestAnimationFrame(applyScroll);
  }

  // Precompute heading & TOC geometry on reflow so scrolling does zero layout reads.
  function measure() {
    resizeRaf = 0;
    active?.link.removeAttribute('aria-current');
    active = null;
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    if (!toc.offsetWidth) {
      indicator.style.opacity = '0';
      removeEventListener('scroll', onScroll);
      return;
    }
    const baseY = scrollY;
    maxScroll = Math.max(0, document.documentElement.scrollHeight - innerHeight);
    tocHeight = toc.clientHeight;
    threshold = innerHeight / 4;
    sections = links.map((link) => {
      const heading = document.getElementById(decodeURIComponent(link.hash.slice(1)));
      return {
        link,
        top: heading ? heading.getBoundingClientRect().top + baseY : 0,
        linkTop: link.offsetTop,
        linkH: link.offsetHeight,
      };
    });
    applyScroll();
    addEventListener('scroll', onScroll, { passive: true });
  }

  const scheduleMeasure = () => {
    if (!resizeRaf) resizeRaf = requestAnimationFrame(measure);
  };

  const observer = new ResizeObserver(scheduleMeasure);
  observer.observe(toc);
  observer.observe(document.querySelector('.post'));
  addEventListener('resize', scheduleMeasure, { passive: true });
})();
