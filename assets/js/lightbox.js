/* ───────────────────────────────────────────────────────────
   Bilder im Vollbild (Lightbox mit <dialog>, ohne Bibliothek)
   Markup: <figure data-zoom> <a href="gross.webp"><img></a> <figcaption> </figure>
   Ohne JS öffnet der Link einfach das große Bild.
   Pfeiltasten blättern innerhalb derselben [data-gallery].
   ─────────────────────────────────────────────────────────── */
(() => {
  const figs = [...document.querySelectorAll('figure[data-zoom]')];
  if (!figs.length || typeof HTMLDialogElement !== 'function') return;

  const LB = {
    de: { dialog: 'Bild im Vollbild', close: 'Schließen', prev: 'Vorheriges Bild', next: 'Nächstes Bild', count: (i, n) => `Bild ${i} von ${n}`, open: 'Bild im Vollbild ansehen', full: 'Vollbild' },
    en: { dialog: 'Full-screen image', close: 'Close', prev: 'Previous image', next: 'Next image', count: (i, n) => `Image ${i} of ${n}`, open: 'View image full screen', full: 'Full screen' },
    fr: { dialog: 'Image en plein écran', close: 'Fermer', prev: 'Image précédente', next: 'Image suivante', count: (i, n) => `Image ${i} sur ${n}`, open: 'Voir l’image en plein écran', full: 'Plein écran' },
    es: { dialog: 'Imagen a pantalla completa', close: 'Cerrar', prev: 'Imagen anterior', next: 'Imagen siguiente', count: (i, n) => `Imagen ${i} de ${n}`, open: 'Ver imagen a pantalla completa', full: 'Pantalla completa' },
    da: { dialog: 'Billede i fuld skærm', close: 'Luk', prev: 'Forrige billede', next: 'Næste billede', count: (i, n) => `Billede ${i} af ${n}`, open: 'Vis billede i fuld skærm', full: 'Fuld skærm' },
  };
  const L = LB[(document.documentElement.lang || 'de').slice(0, 2)] || LB.de;

  const dlg = document.createElement('dialog');
  dlg.className = 'lightbox';
  dlg.setAttribute('aria-label', L.dialog);
  dlg.innerHTML =
    '<figure class="lb-figure"><img alt="" /><figcaption></figcaption></figure>' +
    '<p class="lb-count" aria-live="polite"></p>' +
    '<button class="lb-btn lb-close" type="button" aria-label="' + L.close + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button>' +
    '<button class="lb-btn lb-prev" type="button" aria-label="' + L.prev + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m15 5-7 7 7 7"/></svg></button>' +
    '<button class="lb-btn lb-next" type="button" aria-label="' + L.next + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7"/></svg></button>';
  document.body.append(dlg);

  const img = dlg.querySelector('img');
  const cap = dlg.querySelector('figcaption');
  const cnt = dlg.querySelector('.lb-count');
  const prev = dlg.querySelector('.lb-prev');
  const next = dlg.querySelector('.lb-next');
  let set = [], i = 0, opener = null;

  const bigSrc = (f) => {
    const a = f.querySelector('a[href]');
    return a ? a.href : f.querySelector('img').currentSrc;
  };

  function show(n) {
    i = (n + set.length) % set.length;
    const f = set[i];
    img.src = bigSrc(f);
    img.alt = f.querySelector('img').alt;
    const fc = f.querySelector('figcaption');
    cap.replaceChildren(...(fc ? fc.cloneNode(true).childNodes : []));
    const multi = set.length > 1;
    prev.hidden = next.hidden = !multi;
    cnt.textContent = multi ? L.count(i + 1, set.length) : '';
    if (multi) new Image().src = bigSrc(set[(i + 1) % set.length]);
  }

  function open(f, from) {
    const g = f.closest('[data-gallery]');
    set = g ? [...g.querySelectorAll('figure[data-zoom]')] : [f];
    opener = from;
    show(set.indexOf(f));
    dlg.showModal();
    dlg.querySelector('.lb-close').focus();
  }

  figs.forEach((f) => {
    const link = f.querySelector('a[href]');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'zoom-btn';
    btn.setAttribute('aria-label', L.open);
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg><span>' + L.full + '</span>';
    (f.querySelector('.photo-frame') || f).append(btn);
    btn.addEventListener('click', () => open(f, btn));
    if (link) {
      link.setAttribute('tabindex', '-1');
      link.addEventListener('click', (e) => { e.preventDefault(); open(f, btn); });
    }
  });

  dlg.querySelector('.lb-close').addEventListener('click', () => dlg.close());
  prev.addEventListener('click', () => show(i - 1));
  next.addEventListener('click', () => show(i + 1));
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('keydown', (e) => {
    if (set.length < 2) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(i - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); show(i + 1); }
  });
  dlg.addEventListener('close', () => {
    img.removeAttribute('src');
    if (opener) opener.focus();
  });
})();
