/* ───────────────────────────────────────────────────────────
   STERILVISION · Vorschau Sprachversion (Mockup)
   Im Mockup kommt die Sprache aus ?lang=xx. Im Livebetrieb hat jede
   Sprache eigene, statische Seiten (/en/, /fr/, …), kein JavaScript nötig.
   ─────────────────────────────────────────────────────────── */
(() => {
  const LANGS = window.SV_LANGS;
  const byCode = Object.fromEntries(LANGS.map(l => [l.code, l]));
  const param = new URLSearchParams(location.search).get('lang');
  const code = byCode[param] ? param : window.svDetectLang();
  const L = byCode[code];
  const s = L.site;

  document.documentElement.lang = code;
  document.documentElement.dir = L.dir;
  document.title = `${s.h1.join(' ')} | SterilVision`;

  const get = path => path.split('.').reduce((o, k) => (o == null ? o : o[k]), s);
  document.querySelectorAll('[data-s]').forEach(el => {
    const v = get(el.dataset.s);
    if (v == null) return;
    // HTML nur aus der eigenen Sprachdatei (enthält <strong>), nie aus der URL
    if ('html' in el.dataset) el.innerHTML = v; else el.textContent = v;
  });
  document.querySelectorAll('[data-nav]').forEach(el => { el.textContent = s.nav[+el.dataset.nav]; });
  document.querySelectorAll('[data-motion]').forEach(el => { el.textContent = L.launcher.motion.pause; });

  /* Umschalter */
  const btn = document.getElementById('lang-btn');
  btn.querySelector('.lang-btn-code').textContent = code.toUpperCase();
  btn.setAttribute('aria-label', `${s.language}: ${L.name}`);
  document.getElementById('lang-pop-title').textContent = s.language;
  document.querySelector('.lang-pop-all').textContent = s.allLanguages;

  const tick = '<svg class="tick" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3L13 4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const ul = document.querySelector('.lang-pop-list');
  ul.innerHTML = LANGS.map(l => `
    <li><a href="${l.code === 'de' ? '../de/' : `vorschau.html?lang=${l.code}`}" hreflang="${l.code}" lang="${l.code}"${l.code === code ? ' aria-current="true"' : ''}>
      <span class="code" aria-hidden="true">${l.code.toUpperCase()}</span>
      <span>${l.name}</span>${tick}
    </a></li>`).join('');

  // Wer die Wahl gemerkt hat, behält beim Umschalten die neue Sprache
  ul.addEventListener('click', e => {
    const a = e.target.closest('a[hreflang]');
    if (a && window.svStore.get()) window.svStore.set(a.hreflang);
  });
})();
