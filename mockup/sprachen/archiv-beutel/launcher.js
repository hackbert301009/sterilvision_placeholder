/* ───────────────────────────────────────────────────────────
   STERILVISION · Sprachauswahl (Mockup)
   Ohne JavaScript funktionieren alle Links. Das Skript ergänzt:
   Browsersprache markieren, ganze Oberfläche in der Sprache der
   gezeigten Zeile, Etikett aktualisieren, Öffnen-Animation vor dem
   Seitenwechsel, Tasten 1 bis 5 und Pfeile, Merken, Video.
   ─────────────────────────────────────────────────────────── */
(() => {
  const LANGS = window.SV_LANGS;
  const byCode = Object.fromEntries(LANGS.map(l => [l.code, l]));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const list = document.querySelector('.langs');
  const links = [...list.querySelectorAll('.lang')];
  const remember = document.getElementById('remember');
  const pouch = document.getElementById('pouch');
  const fieldLang = document.getElementById('field-lang');
  const fieldRelease = document.getElementById('field-release');
  const video = document.getElementById('pouch-video');
  const toggle = document.getElementById('pouch-toggle');
  const detected = window.svDetectLang();

  let chrome = null;     // Sprache der Oberfläche
  let pointed = null;    // Zeile unter der Maus: ganze Oberfläche wechselt
  let focused = null;    // Zeile mit Tastaturfokus: nur das Etikett wechselt
  let picked = null;     // gewählte Sprache
  let videoPaused = false;

  pouch.querySelectorAll('.indicator-strip i').forEach((el, i) => el.style.setProperty('--n', i));

  /* Browsersprache: nur ein Wort in der Zeile, Reihenfolge bleibt fest */
  const rec = links.find(a => a.dataset.lang === detected);
  if (rec) rec.querySelector('.lang-rec').hidden = false;

  /* Platzhalter: jede Sprache einmal unsichtbar im selben Rasterfeld */
  const stack = document.getElementById('say-stack');
  LANGS.forEach(l => {
    const g = document.createElement('div');
    g.className = 'say ghost';
    g.setAttribute('aria-hidden', 'true');
    g.lang = l.code;
    const h = document.createElement('span');
    h.className = 'ghost-h1';
    l.launcher.h1.forEach((row, i) => {
      const r = document.createElement('span');
      r.className = i ? 'h1-row h1-soft' : 'h1-row';
      r.textContent = row;
      h.append(r, ' ');
    });
    const p = document.createElement('p');
    p.className = 'sub';
    p.textContent = l.launcher.sub;
    g.append(h, p);
    stack.append(g);
  });

  /* ── Oberfläche komplett in einer Sprache ─────────────────── */
  const get = (o, path) => path.split('.').reduce((v, k) => (v == null ? v : v[k]), o);
  function render() {
    const code = pointed || picked || detected;
    const t = byCode[code].launcher;
    if (code !== chrome) {
      chrome = code;
      document.documentElement.lang = code;
      document.documentElement.dir = byCode[code].dir;
      document.querySelectorAll('[data-t]').forEach(el => {
        const v = get(t, el.dataset.t);
        if (typeof v === 'string') el.textContent = v;
      });
      document.title = `SterilVision | ${t.choose}`;
    }
    const chosen = picked || pointed || focused;
    fieldLang.textContent = chosen ? byCode[chosen].name : t.languageNone;
    fieldLang.lang = chosen || code;
    fieldRelease.textContent = picked ? t.released : t.pending;
    toggle.textContent = videoPaused ? t.play : t.pause;
  }

  /* Maus: ganze Oberfläche in der Sprache der Zeile. Tastatur und
     Screenreader: Oberfläche bleibt in einer Sprache, nur das Etikett
     zeigt die fokussierte Sprache (die Zeile selbst trägt lang=…). */
  let backTimer = 0;
  links.forEach(a => {
    a.addEventListener('pointerenter', e => {
      if (e.pointerType === 'touch') return;
      clearTimeout(backTimer); pointed = a.dataset.lang; render();
    });
    a.addEventListener('focus', () => { focused = a.dataset.lang; render(); });
    a.addEventListener('blur', () => { focused = null; render(); });
  });
  list.addEventListener('pointerleave', () => {
    clearTimeout(backTimer);
    backTimer = setTimeout(() => { pointed = null; render(); }, 450);
  });

  render();

  /* ── Öffnen: Indikator schlägt um, dann Seitenwechsel ─────── */
  function open(a) {
    picked = a.dataset.lang;
    if (remember.checked) window.svStore.set(picked); else window.svStore.clear();
    a.classList.add('is-picked');

    // Auf schmalen Bildschirmen liegt der Beutel unter der Liste: erst ins Bild holen
    const r = pouch.getBoundingClientRect();
    const visible = r.top >= 0 && r.top < innerHeight * 0.6;
    const lead = reduce.matches || visible ? 0 : 450;
    if (lead) pouch.scrollIntoView({ behavior: 'smooth', block: 'center' });

    setTimeout(() => { pouch.classList.add('is-open'); render(); }, lead);
    const wait = reduce.matches ? 0 : lead + 720;
    setTimeout(() => { location.href = a.href; }, wait);
    // Falls der Seitenwechsel ausbleibt (blockiert, abgebrochen): wieder bedienbar machen
    setTimeout(reset, wait + 3000);
  }
  function reset() {
    picked = null; pointed = null;
    links.forEach(l => l.classList.remove('is-picked'));
    pouch.classList.remove('is-open');
    render();
  }
  links.forEach(a => a.addEventListener('click', e => {
    if (picked || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    open(a);
  }));

  /* ── Tastatur: nur solange der Fokus in der Liste ist (WCAG 2.1.4) ── */
  list.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.repeat || picked) return;
    const i = links.indexOf(document.activeElement);
    if (i < 0) return;
    if (/^[1-5]$/.test(e.key)) {
      const a = links.find(l => l.dataset.key === e.key);
      if (a) { e.preventDefault(); a.focus(); open(a); }
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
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

  /* ── Video im Sichtfenster ────────────────────────────────── */
  const saveData = navigator.connection && navigator.connection.saveData;
  function setVideo(paused) {
    videoPaused = paused;
    if (paused) video.pause();
    else video.play().catch(() => { videoPaused = true; render(); });
    render();
  }
  toggle.addEventListener('click', () => setVideo(!videoPaused));

  if (reduce.matches || saveData) {
    setVideo(true);
  } else {
    // erst nach dem ersten Bild laden, damit Text und Poster sofort stehen
    const start = () => setVideo(false);
    if (document.readyState === 'complete') start(); else addEventListener('load', start, { once: true });
  }
  document.addEventListener('visibilitychange', () => {
    if (videoPaused) return;
    if (document.hidden) video.pause(); else video.play().catch(() => {});
  });

  /* ── Zurück aus dem Verlauf (bfcache): Beutel wieder zu ───── */
  addEventListener('pageshow', e => {
    if (!e.persisted) return;
    remember.checked = !!window.svStore.get();
    reset();
  });
})();
