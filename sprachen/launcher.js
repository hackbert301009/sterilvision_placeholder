/* ───────────────────────────────────────────────────────────
   STERILVISION · Sprachauswahl (Mockup)
   Ohne JavaScript funktionieren alle Links, das erste Standbild steht.
   Das Skript ergänzt: Oberfläche in der Sprache der Zeile unter der
   Maus, Browsersprache markieren, Szenen auf der Bühne (Film oder
   Bild, Kapitel zum Springen, Anhalten), Tasten 1 bis 5 und Pfeile
   in der Liste, Merken, Übergang vor dem Seitenwechsel.
   ─────────────────────────────────────────────────────────── */
(() => {
  const LANGS = window.SV_LANGS;
  const byCode = Object.fromEntries(LANGS.map(l => [l.code, l]));
  const root = document.documentElement;
  const reduceMQ = matchMedia('(prefers-reduced-motion: reduce)');
  let reduce = reduceMQ.matches;
  const touch = matchMedia('(hover: none)').matches;
  const small = matchMedia('(max-width: 900px)').matches;
  const conn = navigator.connection;
  const saveData = !!(conn && conn.saveData);

  const list = document.querySelector('.langs');
  const links = [...list.querySelectorAll('.lang')];
  const remember = document.getElementById('remember');
  const page = document.querySelector('.page');
  const stageEl = document.getElementById('stage');
  const scenes = [...stageEl.querySelectorAll('.scene')];
  const chapters = [...document.querySelectorAll('.chapter')];
  const bars = chapters.map(c => c.querySelector('.ch-bar > span'));
  const capEl = document.getElementById('cap');
  const capTitle = document.getElementById('cap-title');
  const capSub = document.getElementById('cap-sub');
  const capCredit = document.getElementById('cap-credit');
  const motionBtn = document.getElementById('motion');
  const motionLabel = document.getElementById('motion-label');
  const detected = window.svDetectLang();

  let chrome = null;     // Sprache der Oberfläche
  let pointed = null;    // Zeile unter der Maus: ganze Oberfläche wechselt
  let picked = null;     // gewählte Sprache
  let paused = false;    // Szenen angehalten (WCAG 2.2.2)
  let idx = 0;           // aktuelle Szene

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
     unsichtbar im selben Rasterfeld, die Größe bleibt beim Wechsel fest.
     Auf Touch-Geräten wechselt die Sprache nicht: kein Platz verschenken. */
  if (!touch) document.querySelectorAll('[data-ghost]').forEach(el => {
    const inline = el.tagName === 'SPAN';
    const wrap = document.createElement(inline ? 'span' : 'div');
    wrap.className = 'gs';
    if (inline) wrap.classList.add(...el.classList);
    el.before(wrap);
    wrap.append(el);
    LANGS.forEach(l => {
      const g = inline ? el.cloneNode(true) : document.createElement('div');
      if (!inline) { g.className = el.className; g.innerHTML = el.innerHTML; if (el.dataset.t) g.dataset.t = el.dataset.t; }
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
  function caption(animate) {
    const t = byCode[chrome].launcher;
    const [title, sub] = t.scenes[idx];
    capTitle.textContent = title;
    capSub.textContent = sub;
    capCredit.textContent = scenes[idx].dataset.credit || '';
    capEl.lang = chrome;
    if (animate && !reduce && capEl.animate) {
      capEl.animate(
        [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }],
        { duration: 650, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }
      );
    }
  }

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
      document.title = `SterilVision · ${t.h1.join(" ")}`;
      caption(false);
    }
    // fester Name, Zustand nur über aria-pressed
    motionLabel.textContent = t.motion.scenes;
    motionBtn.title = t.motion.scenes;
    motionBtn.setAttribute('aria-pressed', String(paused));
    stageEl.classList.toggle('is-paused', paused || !!picked);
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

  /* ── Szenen ───────────────────────────────────────────────── */
  /* Film nur mit Bewegung und ohne Datensparmodus. Bilder ab Szene 2
     kommen erst kurz vor ihrem Auftritt. Mit reduzierter Bewegung:
     keine Filme, kein automatischer Wechsel, Kapitel bleiben bedienbar. */
  const canVideo = () => !reduce && !saveData;
  const auto = () => !reduce;
  const durOf = s => +s.dataset.dur || 7000;
  scenes.forEach(s => s.style.setProperty('--dur', durOf(s) + 'ms'));

  let inView = true, booted = false;
  const running = () => booted && auto() && !paused && !picked && inView && !document.hidden;

  function prepare(s) {
    const img = s.querySelector('img[data-src]');
    if (img) {
      if (img.dataset.srcset) img.srcset = img.dataset.srcset;
      img.src = img.dataset.src;
      img.removeAttribute('data-src'); img.removeAttribute('data-srcset');
    }
    const v = s.querySelector('video');
    if (v && !v.src && canVideo()) {
      v.muted = true;
      v.src = small && v.dataset.srcSm ? v.dataset.srcSm : v.dataset.src;
      v.preload = 'auto';
      v.addEventListener('playing', () => s.classList.add('is-live'));
      // Standbild statt Film, falls die Datei nicht lädt
      v.addEventListener('error', () => s.classList.remove('is-live'));
    }
  }

  function syncVideos() {
    scenes.forEach((s, i) => {
      const v = s.querySelector('video');
      if (!v || !v.src) return;
      if (i === idx && canVideo() && booted && !paused && !picked && inView && !document.hidden) {
        if (v.paused) v.play().catch(() => {});
      } else if (!v.paused) v.pause();
    });
  }

  let elapsed = 0, last = 0, raf = 0;
  function frame(now) {
    raf = 0;
    if (!running()) { last = 0; return; }
    if (last) elapsed += Math.min(now - last, 100);
    last = now;
    const d = durOf(scenes[idx]);
    bars[idx].style.transform = `scaleX(${Math.min(1, elapsed / d)})`;
    // Nächste Szene rechtzeitig laden
    if (elapsed > d * 0.4) prepare(scenes[(idx + 1) % scenes.length]);
    if (elapsed >= d) { show((idx + 1) % scenes.length, true); }
    loop();
  }
  function loop() { if (!raf && running()) raf = requestAnimationFrame(frame); else if (!running()) last = 0; }

  function show(i, animate, force) {
    if (i === idx && !force) return;
    const prev = scenes[idx];
    scenes.forEach(s => s.classList.remove('is-prev'));
    if (prev !== scenes[i]) {
      prev.classList.remove('is-active');
      prev.classList.add('is-prev');
      // Nach der Überblendung: Film der alten Szene zurück auf Anfang
      const pv = prev.querySelector('video');
      setTimeout(() => {
        if (!prev.classList.contains('is-active')) {
          prev.classList.remove('is-prev');
          if (pv && pv.src) { pv.pause(); try { pv.currentTime = 0; } catch (e) {} }
        }
      }, 1200);
    }
    idx = i;
    prepare(scenes[i]);
    scenes[i].classList.add('is-active');
    chapters.forEach((c, k) => {
      if (k === i) c.setAttribute('aria-current', 'true'); else c.removeAttribute('aria-current');
      c.classList.toggle('is-done', k < i);
      bars[k].style.transform = k === i && !auto() ? 'scaleX(1)' : k < i ? '' : 'scaleX(0)';
    });
    elapsed = 0; last = 0;
    caption(animate);
    syncVideos();
    loop();
  }

  chapters.forEach((c, i) => c.addEventListener('click', () => {
    if (picked) return;
    if (i === idx) { elapsed = 0; last = 0; bars[i].style.transform = 'scaleX(0)'; loop(); return; }
    show(i, true);
  }));
  motionBtn.addEventListener('click', () => { paused = !paused; render(); syncVideos(); loop(); });

  function refresh() { render(); syncVideos(); loop(); }
  document.addEventListener('visibilitychange', refresh);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => { inView = e.isIntersecting; refresh(); }, { threshold: 0.25 }).observe(stageEl);
  }
  // Reduzierte Bewegung kann sich zur Laufzeit ändern
  reduceMQ.addEventListener('change', e => {
    reduce = e.matches;
    if (reduce) scenes.forEach(s => { const v = s.querySelector('video'); if (v) v.pause(); s.classList.remove('is-live'); });
    else prepare(scenes[idx]);
    show(idx, false, true);
    refresh();
  });

  render();

  /* Filme und Wechsel erst nach dem Laden der Seite */
  function boot() {
    if (booted) return;
    booted = true;
    show(idx, false, true);
    refresh();
  }
  const later = () => (window.requestIdleCallback ? requestIdleCallback(boot, { timeout: 900 }) : setTimeout(boot, 200));
  const go = () => (document.readyState === 'complete' ? later() : addEventListener('load', later, { once: true }));
  // Vorab gerendert (Speculation Rules): erst starten, wenn die Seite gezeigt wird
  if (document.prerendering) document.addEventListener('prerenderingchange', go, { once: true });
  else go();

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
    render(); syncVideos();
    page.classList.add('is-leaving');
    await since(reduce ? 0 : 460);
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
    refresh();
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

  /* ── Zurück aus dem Verlauf (bfcache): alles wieder auf Anfang ── */
  addEventListener('pageshow', e => {
    if (!e.persisted) return;
    remember.checked = !!window.svStore.get();
    reset();
  });
})();
