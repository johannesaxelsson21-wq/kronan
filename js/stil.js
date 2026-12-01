// Gränssnittsstilar (Johannes 2026-12-01): den bruna är originalet, nya stilar läggs ovanpå. Börja med den blå.
// Knappen "Stil" bredvid Test växlar mellan dem direkt i spelet (bara i testläget, inte i länken till granskarna).
// Valet sparas i localStorage 'kronan-stil' och läses redan i index.html, så sidan laddar med rätt stil. Färgerna finns i stilar.css.
(function (root) {
  const V = root.VASA = root.VASA || {};
  if (typeof document === 'undefined' || !V.UI) return;
  const UI = V.UI, $ = id => document.getElementById(id);
  const STILAR = [{ id: '', namn: 'Original' }, { id: 'bla', namn: 'Blå' }];   // nya stilar läggs till här och i stilar.css
  const las = () => { try { return localStorage.getItem('kronan-stil') || ''; } catch (e) { return ''; } };
  const nu = () => { const n = las(); return STILAR.some(s => s.id === n) ? n : ''; };
  function satt(id) {
    const h = document.documentElement;
    STILAR.forEach(s => { if (s.id) h.classList.remove('stil-' + s.id); });
    if (id) h.classList.add('stil-' + id);
    try { localStorage.setItem('kronan-stil', id || 'brun'); } catch (e) {}
  }
  V.Stil = { STILAR, satt, nu };
  const init0 = UI.init;
  UI.init = function () {
    init0.apply(this, arguments);
    if (!V.TESTLAGE || /[?&]granskning(&|=|$)/.test(location.search) || $('m-stil') || !$('meny')) return;
    const b = document.createElement('button'); b.id = 'm-stil'; b.setAttribute('aria-label', 'Byt gränssnittsstil');
    const visa = () => { b.textContent = 'Stil: ' + STILAR.find(s => s.id === nu()).namn; };
    visa();
    b.addEventListener('click', () => { const i = STILAR.findIndex(s => s.id === nu()); satt(STILAR[(i + 1) % STILAR.length].id); visa(); });
    const t = $('m-test'); $('meny').insertBefore(b, t ? t.nextSibling : $('meny').firstChild);
  };
})(typeof window !== 'undefined' ? window : globalThis);
