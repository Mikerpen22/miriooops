(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const videos = [...document.querySelectorAll('.media-video')];
  if (!videos.length) return;

  function syncBtn(fig, playing) {
    const btn = fig.querySelector('.video-toggle');
    if (!btn) return;
    fig.toggleAttribute('data-paused', !playing);
    btn.setAttribute('aria-label', playing ? 'Pause video' : 'Play video');
  }

  function toggleVideo(fig) {
    const video = fig.querySelector('video');
    if (!video) return;
    if (video.paused) {
      delete video.dataset.userPaused;
      video.play().then(() => syncBtn(fig, true)).catch(() => {});
    } else {
      video.dataset.userPaused = '1';
      video.pause();
      syncBtn(fig, false);
    }
  }

  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const fig = e.target;
      const video = fig.querySelector('video');
      if (!video) continue;
      if (e.isIntersecting) {
        if (!reduced && !video.dataset.userPaused) {
          video.play().then(() => syncBtn(fig, true)).catch(() => syncBtn(fig, false));
        }
      } else if (!video.paused) {
        video.pause();
        syncBtn(fig, false);
      }
    }
  }, { threshold: 0.25 });

  for (const fig of videos) {
    const video = fig.querySelector('video');
    const btn = fig.querySelector('.video-toggle');
    if (reduced && video) {
      video.controls = true;
      if (btn) btn.hidden = true;
      continue;
    }
    syncBtn(fig, false);
    btn?.addEventListener('click', (ev) => { ev.stopPropagation(); toggleVideo(fig); });
    video?.addEventListener('click', () => toggleVideo(fig));
    io.observe(fig);
  }
})();
