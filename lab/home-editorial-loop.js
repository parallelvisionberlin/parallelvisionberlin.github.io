/* PV LAB: full-bleed editorial film, independent from the homepage hero. */
(() => {
  const section = document.getElementById('featured-editorial');
  const video = document.getElementById('pv-editorial-loop');
  if (!section || !video || !video.dataset.src) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const saveData = Boolean(navigator.connection && navigator.connection.saveData);
  let nearViewport = false;
  let loaded = false;
  let retryTimer = null;
  let attempts = 0;
  let pending = false;
  let generation = 0;

  const stop = () => {
    generation++;
    pending = false;
    clearTimeout(retryTimer);
    retryTimer = null;
    video.pause();
    video.classList.remove('is-playing');
  };
  const shouldPlay = () =>
    nearViewport && !document.hidden && !reducedMotion.matches && !saveData;

  const retry = (reload = false) => {
    if (!shouldPlay() || retryTimer !== null || attempts >= 4) return;
    const delay = Math.min(8000, 500 * 2 ** attempts++);
    retryTimer = setTimeout(() => {
      retryTimer = null;
      if (!shouldPlay()) return;
      if (reload) loaded = false;
      update();
    }, delay);
  };

  const update = () => {
    if (!shouldPlay()) { stop(); return; }
    if (pending || retryTimer !== null) return;
    if (!loaded) {
      video.src = video.dataset.src;
      loaded = true;
      video.load();
    }
    if (!video.paused && !video.error) return;
    pending = true;
    const ticket = ++generation;
    Promise.resolve().then(() => video.play()).then(() => {
      if (ticket !== generation) return;
      pending = false;
      if (!shouldPlay()) { stop(); return; }
      if (!video.paused) {
        attempts = 0;
        video.classList.add('is-playing');
      }
    }).catch(() => {
      if (ticket !== generation) return;
      pending = false;
      video.classList.remove('is-playing');
      retry(Boolean(video.error));
    });
  };

  video.muted = true;
  video.defaultMuted = true;
  video.loop = true;
  video.playsInline = true;
  video.addEventListener('playing', () => {
    if (shouldPlay()) { attempts = 0; video.classList.add('is-playing'); }
  });
  video.addEventListener('error', () => {
    stop();
    loaded = false;
    retry(true);
  });

  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && !nearViewport) attempts = 0;
    nearViewport = entry.isIntersecting;
    update();
  }, { rootMargin: '180px 0px', threshold: 0 });
  observer.observe(section);

  document.addEventListener('visibilitychange', () => { if (!document.hidden) attempts = 0; update(); });
  window.addEventListener('online', () => { attempts = 0; update(); });
  section.addEventListener('pointerdown', () => { if (shouldPlay() && video.paused) { clearTimeout(retryTimer); retryTimer = null; attempts = 0; update(); } });
  if (typeof reducedMotion.addEventListener === 'function') {
    reducedMotion.addEventListener('change', update);
  } else if (typeof reducedMotion.addListener === 'function') {
    reducedMotion.addListener(update);
  }
})();
