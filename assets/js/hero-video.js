/* ───────────────────────────────────────────────────────────
   STERILVISION · Hero-Video
   Das Standbild (<img>) steht sofort. Das Video lädt erst nach dem
   Laden der Seite und blendet sich ein, sobald es läuft. Auf schmalen
   Schirmen die kleine Datei (data-src-sm).
   Ohne Video bei reduzierter Bewegung oder Datensparmodus.
   Pausiert außerhalb des Heros, in verdeckten Tabs und über den
   Knopf (WCAG 2.2.2).
   ─────────────────────────────────────────────────────────── */
(() => {
  const hero = document.getElementById('hero');
  const video = hero && hero.querySelector('video[data-src]');
  const btn = document.getElementById('hero-motion');
  if (!video) return;

  const reduceMQ = matchMedia('(prefers-reduced-motion: reduce)');
  const conn = navigator.connection;
  const allowed = () => !reduceMQ.matches && !(conn && conn.saveData);

  let inView = true, userPaused = false, started = false;
  const apply = () => {
    if (!started) return;
    if (userPaused || !inView || document.hidden || !allowed()) video.pause();
    else video.play().catch(() => {});
  };

  video.addEventListener('playing', () => {
    hero.classList.add('video-on');
    if (btn) btn.hidden = false;
  });
  // Bild statt Video, falls die Datei nicht lädt
  video.addEventListener('error', () => { hero.classList.remove('video-on'); if (btn) btn.hidden = true; });

  if (btn) btn.addEventListener('click', () => {
    userPaused = !userPaused;
    btn.setAttribute('aria-pressed', String(userPaused));
    apply();
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => { inView = e.isIntersecting; apply(); }).observe(hero);
  }
  document.addEventListener('visibilitychange', apply);

  const start = () => {
    if (started || !allowed()) return;
    started = true;
    const small = video.dataset.srcSm && matchMedia('(max-width: 860px)').matches;
    video.src = small ? video.dataset.srcSm : video.dataset.src;
    video.preload = 'auto';
    apply();
  };
  // Reduzierte Bewegung zur Laufzeit eingeschaltet: anhalten und Standbild zeigen
  reduceMQ.addEventListener('change', () => {
    if (reduceMQ.matches) {
      video.pause();
      hero.classList.remove('video-on');
      if (btn) btn.hidden = true;
    } else if (started) {
      apply();
    } else {
      start();
    }
  });

  const later = () => {
    if ('requestIdleCallback' in window) requestIdleCallback(start, { timeout: 800 });
    else setTimeout(start, 200);
  };
  const go = () => (document.readyState === 'complete' ? later() : addEventListener('load', later, { once: true }));
  /* Vorab gerenderte Seite (Speculation Rules): erst laden, wenn sie gezeigt wird */
  if (document.prerendering) document.addEventListener('prerenderingchange', go, { once: true });
  else go();
})();
