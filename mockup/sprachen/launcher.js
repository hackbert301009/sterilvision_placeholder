/* ───────────────────────────────────────────────────────────
   STERILVISION · Sprachauswahl (Mockup)
   Ohne JavaScript funktionieren alle Links, das Standbild steht.
   Das Skript ergänzt: Oberfläche in der Sprache der Zeile unter der
   Maus, Browsersprache markieren, Film auf der Bühne nach dem Laden
   (kleine Datei auf schmalen Schirmen), Film anhalten, Tasten 1 bis 5
   und Pfeile in der Liste, Merken, Übergang vor dem Seitenwechsel.
   ─────────────────────────────────────────────────────────── */
(() => {
  const LANGS = window.SV_LANGS;
  const byCode = Object.fromEntries(LANGS.map(l => [l.code, l]));
  const root = document.documentElement;
  const reduceMQ = matchMedia('(prefers-reduced-motion: reduce)');
  let reduce = reduceMQ.matches;
  const touch = matchMedia('(hover: none)').matches;
  const list = document.querySelector('.langs');
  const links = [...list.querySelectorAll('.lang')];
  const remember = document.getElementById('remember');
  const page = document.querySelector('.page');
  const stageEl = document.getElementById('stage');
  const motionBtn = document.getElementById('motion');
  const motionLabel = document.getElementById('motion-label');
  const detected = window.svDetectLang();
  const video = stageEl.querySelector('video');
  const conn = navigator.connection;
  // Film nur mit Bewegung und ohne Datensparmodus
  const canVideo = () => !reduce && !(conn && conn.saveData) && !!video;

  let chrome = null;     // Sprache der Oberfläche
  let pointed = null;    // Zeile unter der Maus: ganze Oberfläche wechselt
  let picked = null;     // gewählte Sprache
  let paused = false;    // Film angehalten (WCAG 2.2.2)

  const get = (o, path) => path.split('.').reduce((v, k) => (v == null ? v : v[k]), o);

  /* Browsersprache: Zeile kräftiger, für Screenreader ein Wort */
  const rec = links.find(a => a.dataset.lang === detected);
  if (rec) {
    rec.classList.add('is-rec');
    const s = document.createElement('span');
    s.className = 'vh';
    s.textContent = ` (${byCode[detected].launcher.rec})`;
    rec.querySelector('.lang-name').after(s);
  }

  /* Platzhalter: jeder Text mit data-ghost liegt in allen Sprachen
     unsichtbar im selben Rasterfeld, die Höhe bleibt beim Wechsel fest.
     Auf Touch-Geräten wechselt die Sprache nicht: kein Platz verschenken. */
  if (!touch) document.querySelectorAll('[data-ghost]').forEach(el => {
    const wrap = document.createElement(el.tagName === 'SPAN' ? 'span' : 'div');
    wrap.className = 'gs';
    el.before(wrap);
    wrap.append(el);
    LANGS.forEach(l => {
      const g = el.tagName === 'SPAN' ? el.cloneNode(true) : document.createElement('div');
      if (el.tagName !== 'SPAN') { g.className = el.className; g.innerHTML = el.innerHTML; if (el.dataset.t) g.dataset.t = el.dataset.t; }
      g.removeAttribute('id');
      g.removeAttribute('data-ghost');
      g.classList.add('ghost');
      g.setAttribute('aria-hidden', 'true');
      g.lang = l.code;
      [g, ...g.querySelectorAll('[data-t]')].forEach(n => {
        if (!n.dataset.t) return;
        const v = get(l.launcher, n.dataset.t);
        if (typeof v === 'string') n.textContent = v;
        n.removeAttribute('data-t');
      });
      wrap.append(g);
    });
  });

  /* Rechtliches: einmal in der Browsersprache, wechselt beim Zeigen nicht */
  document.querySelectorAll('[data-tf]').forEach(el => {
    const v = get(byCode[detected].launcher, el.dataset.tf);
    if (typeof v === 'string') { el.textContent = v; el.lang = detected; }
  });

  /* ── Oberfläche ───────────────────────────────────────────── */
  function render() {
    const code = pointed || (touch ? null : picked) || detected;
    const t = byCode[code].launcher;
    if (code !== chrome) {
      chrome = code;
      root.lang = code;
      root.dir = byCode[code].dir;
      document.querySelectorAll('[data-t]').forEach(el => {
        const v = get(t, el.dataset.t);
        if (typeof v === 'string') el.textContent = v;
      });
      document.querySelectorAll('[data-ta]').forEach(el => {
        const v = get(t, el.dataset.ta);
        if (typeof v === 'string') el.alt = v;
      });
      document.title = `SterilVision | ${t.choose}`;
    }
    // fester Name, Zustand nur über aria-pressed
    motionLabel.textContent = t.motion.pause;
    motionBtn.title = t.motion.pause;
    motionBtn.setAttribute('aria-pressed', String(paused));
    // Nur wenn der Film läuft oder lief, gibt es etwas anzuhalten
    motionBtn.hidden = !canVideo() || !stageEl.classList.contains('is-live');
  }

  /* Maus: ganze Oberfläche in der Sprache der Zeile. Tastatur und
     Screenreader: Oberfläche bleibt in einer Sprache. */
  let backTimer = 0;
  links.forEach(a => {
    a.addEventListener('pointerenter', e => {
      if (e.pointerType === 'touch' || picked) return;
      clearTimeout(backTimer); pointed = a.dataset.lang; render();
    });
  });
  list.addEventListener('pointerleave', () => {
    clearTimeout(backTimer);
    backTimer = setTimeout(() => { pointed = null; render(); }, 450);
  });

  render();

  /* ── Wählen: kurzer Übergang, dann Seitenwechsel ──────────── */
  const delay = ms => new Promise(r => setTimeout(r, ms));
  let resetTimer = 0, leftPage = false;
  async function open(a) {
    const t0 = performance.now();
    const since = ms => delay(Math.max(0, ms - (performance.now() - t0)));
    picked = a.dataset.lang;
    if (remember.checked) window.svStore.set(picked); else window.svStore.clear();
    a.classList.add('is-picked');
    pointed = null;
    render();
    page.classList.add('is-leaving');
    await since(reduce ? 0 : 420);
    leftPage = false;
    location.href = a.href;
    // Falls der Seitenwechsel ausbleibt (blockiert, abgebrochen): wieder bedienbar machen.
    clearTimeout(resetTimer);
    resetTimer = setTimeout(() => {
      if (!leftPage && document.visibilityState === 'visible') reset();
    }, 3000);
  }
  addEventListener('pagehide', () => { leftPage = true; clearTimeout(resetTimer); });
  function reset() {
    clearTimeout(resetTimer);
    picked = null; pointed = null;
    links.forEach(l => l.classList.remove('is-picked'));
    page.classList.remove('is-leaving');
    playVideo();
    render();
  }
  links.forEach(a => a.addEventListener('click', e => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (!picked) open(a);
  }));

  /* ── Tastatur: nur solange der Fokus in der Liste ist (WCAG 2.1.4) ── */
  list.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.repeat || picked) return;
    const i = links.indexOf(document.activeElement);
    if (i < 0) return;
    // Ziffern über die Taste, nicht das Zeichen: AZERTY tippt 1 bis 5 mit Umschalt
    const dm = /^(?:Digit|Numpad)([1-5])$/.exec(e.code || '') || (/^[1-5]$/.test(e.key) ? [0, e.key] : null);
    if (dm) {
      const a = links.find(l => l.dataset.key === dm[1]);
      if (a) { e.preventDefault(); a.focus(); open(a); }
      return;
    }
    if (e.shiftKey) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const step = e.key === 'ArrowDown' ? 1 : -1;
      links[(i + step + links.length) % links.length].focus();
    } else if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      links[e.key === 'Home' ? 0 : links.length - 1].focus();
    }
  });

  /* ── Merken: nur auf Wunsch, nur lokal, kein Cookie ──────── */
  if (window.svStore.get()) remember.checked = true;
  remember.addEventListener('change', () => { if (!remember.checked) window.svStore.clear(); });

  /* ── Film: lädt erst nach dem Laden der Seite (preload none), auf
     schmalen Schirmen die kleine Datei. Läuft stumm, steht bei
     angehaltener Bewegung, verdecktem Tab, außerhalb des Bildes und
     nach der Wahl. Mit reduzierter Bewegung bleibt das Standbild. ── */
  let inView = true, started = false;
  function playVideo() {
    if (!video) return;
    const go = started && canVideo() && inView && !paused && !document.hidden && !picked;
    if (go) { if (video.paused) video.play().catch(() => {}); }
    else if (!video.paused) video.pause();
  }
  function startVideo() {
    if (started || !canVideo()) return;
    started = true;
    const small = matchMedia('(max-width: 900px)').matches && video.dataset.srcSm;
    video.muted = true;
    video.src = small ? video.dataset.srcSm : video.dataset.src;
    video.preload = 'auto';
    playVideo();
  }
  if (video) {
    video.addEventListener('playing', () => { stageEl.classList.add('is-live'); render(); }, { once: true });
    // Standbild statt Film, falls die Datei nicht lädt
    video.addEventListener('error', () => { stageEl.classList.remove('is-live'); started = false; render(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => { inView = e.isIntersecting; playVideo(); }, { threshold: 0.2 }).observe(stageEl);
    }
  }
  motionBtn.addEventListener('click', () => { paused = !paused; playVideo(); render(); });
  document.addEventListener('visibilitychange', playVideo);
  // Reduzierte Bewegung kann sich zur Laufzeit ändern: Film anhalten und ausblenden
  reduceMQ.addEventListener('change', e => {
    reduce = e.matches;
    if (reduce) { if (video) video.pause(); stageEl.classList.remove('is-live'); }
    else startVideo();
    playVideo(); render();
  });

  const later = () => (window.requestIdleCallback ? requestIdleCallback(startVideo, { timeout: 800 }) : setTimeout(startVideo, 200));
  const go = () => (document.readyState === 'complete' ? later() : addEventListener('load', later, { once: true }));
  // Vorab gerendert (Speculation Rules): erst laden, wenn die Seite gezeigt wird
  if (document.prerendering) document.addEventListener('prerenderingchange', go, { once: true });
  else go();

  /* ── Zurück aus dem Verlauf (bfcache): alles wieder auf Anfang ── */
  addEventListener('pageshow', e => {
    if (!e.persisted) return;
    remember.checked = !!window.svStore.get();
    reset();
  });
})();
