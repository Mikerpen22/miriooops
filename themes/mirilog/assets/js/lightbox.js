(() => {
  const dlg = document.querySelector('.lightbox');
  const root = document.querySelector('.post-content');
  if (!dlg || !root) return;
  const figEl = dlg.querySelector('.lightbox-figure');
  const capEl = dlg.querySelector('.lightbox-cap');
  const closeBtn = dlg.querySelector('.lightbox-close');
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  let imgEl = null, sourceImg = null, closing = false;

  // Make zoomable images keyboard-reachable.
  root.querySelectorAll('img[data-zoom]').forEach((img) => {
    img.tabIndex = 0;
    img.setAttribute('role', 'button');
    img.setAttribute('aria-label', (img.alt ? img.alt + ' — ' : '') + 'zoom image');
  });

  function openLightbox(srcImg) {
    sourceImg = srcImg;
    closing = false;
    if (!imgEl) {
      imgEl = document.createElement('img');
      imgEl.className = 'lightbox-img';
      figEl.prepend(imgEl);
    }

    const from = srcImg.getBoundingClientRect();
    const curSrc = srcImg.currentSrc || srcImg.src;
    const zoomSrc = srcImg.dataset.zoom || curSrc;

    // Show the already-decoded image immediately with exact target aspect ratio so
    // the FLIP animation never aborts (0x0) or pops when the high-res image arrives.
    const ratio = (srcImg.naturalWidth && srcImg.naturalHeight)
      ? srcImg.naturalWidth / srcImg.naturalHeight
      : (from.width && from.height ? from.width / from.height : 16 / 9);
    const maxW = Math.min(innerWidth * 0.92, 1280);
    const maxH = innerHeight * 0.82;
    let targetW = maxW;
    let targetH = targetW / ratio;
    if (targetH > maxH) {
      targetH = maxH;
      targetW = targetH * ratio;
    }

    imgEl.src = curSrc;
    imgEl.alt = srcImg.alt || '';
    imgEl.style.width = Math.round(targetW) + 'px';
    imgEl.style.height = Math.round(targetH) + 'px';
    capEl.textContent = srcImg.alt || '';
    capEl.hidden = !srcImg.alt;

    dlg.showModal();

    if (zoomSrc && zoomSrc !== curSrc) {
      const hi = new Image();
      hi.src = zoomSrc;
      hi.decode?.().then(() => { if (dlg.open && sourceImg === srcImg) imgEl.src = zoomSrc; }).catch(() => {});
    }

    if (reduced()) return;
    const to = imgEl.getBoundingClientRect();
    if (!to.width || !from.width) return;
    const dx = from.left + from.width / 2 - (to.left + to.width / 2);
    const dy = from.top + from.height / 2 - (to.top + to.height / 2);
    const sx = from.width / to.width;
    const sy = from.height / to.height;
    imgEl.animate(
      [{ transform: `translate(${dx}px,${dy}px) scale(${sx},${sy})` }, { transform: 'none' }],
      { duration: 260, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' }
    );
  }

  function finishClose() {
    dlg.removeAttribute('data-closing');
    if (dlg.open) dlg.close();
    closing = false;
    sourceImg?.focus({ preventScroll: true });
  }

  function closeLightbox() {
    if (!dlg.open || closing) return;
    closing = true;
    if (reduced() || !sourceImg || !imgEl) { finishClose(); return; }
    const from = imgEl.getBoundingClientRect();
    const to = sourceImg.getBoundingClientRect();
    if (!from.width || !to.width) { finishClose(); return; }
    const dx = to.left + to.width / 2 - (from.left + from.width / 2);
    const dy = to.top + to.height / 2 - (from.top + from.height / 2);
    const sx = to.width / from.width;
    const sy = to.height / from.height;
    dlg.setAttribute('data-closing', '');
    const anim = imgEl.animate(
      [{ transform: 'none' }, { transform: `translate(${dx}px,${dy}px) scale(${sx},${sy})` }],
      { duration: 200, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'forwards' }
    );
    anim.finished.catch(() => {}).finally(() => {
      anim.cancel();
      finishClose();
    });
  }

  root.addEventListener('click', (ev) => {
    const img = ev.target.closest('img[data-zoom]');
    if (img) openLightbox(img);
  });
  root.addEventListener('keydown', (ev) => {
    if (ev.key !== 'Enter' && ev.key !== ' ') return;
    const img = ev.target.closest('img[data-zoom]');
    if (img) { ev.preventDefault(); openLightbox(img); }
  });
  closeBtn?.addEventListener('click', (ev) => { ev.stopPropagation(); closeLightbox(); });
  dlg.addEventListener('click', closeLightbox);
  dlg.addEventListener('cancel', (ev) => { ev.preventDefault(); closeLightbox(); });
})();
