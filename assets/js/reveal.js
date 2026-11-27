/* ── Reveals (IntersectionObserver, CSS-Übergänge) ──────────
   Eigene kleine Datei, ohne defer am Ende von <body> eingebunden:
   Inhalte im ersten Bildschirm erscheinen, sobald das HTML da ist,
   und warten nicht auf GSAP, Lenis und script.js.               */
(() => {
  const els = [...document.querySelectorAll('[data-reveal]')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!('IntersectionObserver' in window) || reduce) { els.forEach((el) => el.classList.add('in')); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  els.forEach((el) => io.observe(el));
  // Per Tab fokussierte Links nicht unsichtbar lassen
  document.addEventListener('focusin', (e) => { const r = e.target.closest('[data-reveal]:not(.in)'); if (r) r.classList.add('in'); });
})();
