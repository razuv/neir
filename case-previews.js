(() => {
  const selector = '.case-preview[data-preview-video]';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const previewDuration = 3000;
  let active;
  let timer;

  function stopPreview() {
    clearTimeout(timer);
    if (!active) return;
    const {video} = active;
    active = undefined;
    video.pause();
    video.removeAttribute('src');
    video.load();
    video.remove();
  }

  document.addEventListener('pointerover', event => {
    const card = event.target.closest(selector);
    if (!card || card.contains(event.relatedTarget) || event.pointerType === 'touch' || reducedMotion.matches) return;
    stopPreview();

    const video = document.createElement('video');
    video.className = 'case-hover-video';
    video.muted = true;
    video.playsInline = true;
    video.setAttribute('aria-hidden', 'true');
    active = {card, video};

    video.addEventListener('playing', () => {
      if (active?.video !== video) return;
      video.classList.add('is-playing');
      timer = setTimeout(stopPreview, previewDuration);
    }, {once: true});
    video.addEventListener('ended', () => {
      if (active?.video === video) stopPreview();
    }, {once: true});
    card.append(video);
    video.src = card.dataset.previewVideo;
    video.play().catch(() => {
      if (active?.video === video) stopPreview();
    });
  });

  document.addEventListener('pointerout', event => {
    if (active?.card.contains(event.target) && !active.card.contains(event.relatedTarget)) stopPreview();
  });
  document.addEventListener('click', event => {
    if (active?.card.contains(event.target)) stopPreview();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopPreview();
  });
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) stopPreview();
  });
})();
