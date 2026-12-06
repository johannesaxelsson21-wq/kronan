// Starten i förspelet: Sten Sture säger några meningar, en i taget, i pratbubblor ovanför sig på kartan (Johannes 2026-11-28:
// "det kom upp en mening i taget vid han som pratbubblor", inte en ruta). Spelet står still tills sista bubblan är borta.
// Sedan tar pekbubblorna i konsolen vid. Rutan med medaljongerna finns kvar bakom frågetecknet.
(function () {
  'use strict';
  const V = window.VASA, Scene = V.Scene, Geo = V.Geo;
  const RADER = {
    // repliker i rollen, inget om knappar (Johannes 2026-11-28: förklaringar bryter inlevelsen, det gör guldrutorna). Han ville ändå ha fler än en:
    // "Jag fick bara bubbla över sten sture? Ska de inte vara flera?" Raderna bygger på stegets text i data.js (sVasteras, sv. Wikipedia Sten Sture den yngre).
    // Johannes 2026-12-05: bubblorna ska följa på filmen, där rådet i Arboga redan har valt Erik Trolle. SBL Sten Sture d.y. (34642): rådet "valde efter dennes död raskt
    // Erik Trolle"; S "tvingat rådet att annullera valet", eftersom "slottsloven på alla slott i riket utom ett var ställd på S" (Svantes verk); han tog in försäkringar om trohet
    // från slottshövitsmännen. Sten börjar alltså med att utmana ett val som redan är gjort, och slotten är det som tvingar rådet.
    // 2026-12-06 (Johannes: "Rätta så att allt blir korrekt ordning"): budet går till rådet i Arboga, för SBL: "S begärde lejd för att komma till mötet, en utmanande
    // handling som visar att han var inställd på strid." Trohetslöftena från hövitsmännen kom först senare, när rådet hade tagit slottsloven ifrån honom (steg 2).
    0: ['Min far är död. Han styrde riket, för Sverige har ingen kung.', 'Nu har rådet valt en annan, Erik Trolle. Det valet ska de få ta tillbaka!', 'Den som har slotten har makten. Jag skickar bud till rådet i Arboga.', 'Budet ska ha lön för resan. Det kostar mark.'],
    // Efter introfilmen (js/film1512.js) vet man redan att fadern är död och att rådet har valt en annan, och målet står i rutan efteråt:
    // bara det som är nytt (Johannes 2026-12-01: samma besked får inte komma flera gånger i rad). Hoppar man över filmen gäller raderna ovan.
    film0: ['Erik Trolle! Det valet ska rådet få ta tillbaka.', 'Den som har slotten har makten. Jag skickar bud till rådet i Arboga.', 'Budet ska ha lön för resan. Det kostar mark.']
  };
  let stil = false;
  function css() {
    if (stil) return; stil = true; const s = document.createElement('style');
    s.textContent = '.prat{position:fixed;left:0;top:0;z-index:40;max-width:min(330px,78vw);padding:12px 16px 10px;background:#f6ecd6;color:#3a2c1c;border:2px solid #8a6a3a;border-radius:16px;' +
      'box-shadow:0 6px 18px rgba(0,0,0,.35);font:17px/1.4 Georgia,"Times New Roman",serif;cursor:pointer;opacity:0;transition:opacity .45s;user-select:none;-webkit-tap-highlight-color:transparent}' +
      '.prat-glod{box-shadow:0 0 0 3px #f2cf5a,0 0 26px 8px rgba(242,207,90,.8)!important;border-radius:50%}.prat.in{opacity:1}.prat:after{content:"";position:absolute;left:var(--pil,50%);bottom:-12px;margin-left:-10px;border:10px solid transparent;border-top-color:#8a6a3a;border-bottom:0}' +
      '.prat:before{content:"";position:absolute;left:var(--pil,50%);bottom:-9px;margin-left:-8px;border:8px solid transparent;border-top-color:#f6ecd6;border-bottom:0;z-index:1}' +
      '.prat .prat-vem{display:block;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#8a6a3a;margin-bottom:3px}.prat .prat-vid{display:block;text-align:right;font-size:12px;color:#8a6a3a;margin-top:4px}';
    document.head.appendChild(s);
  }
  const P = V.Startprat = {
    aktiv: false,
    har(varld) { return !!RADER[varld]; },
    // klar() körs när sista bubblan är borta
    kor(varld, klar) {
      const rader = varld === 0 && V.Film1512 && V.Film1512.sett ? RADER.film0 : RADER[varld], UI = V.UI; if (!rader) { UI.forklara(varld); return; }
      css(); P.aktiv = true; { const r = document.getElementById('ruta'); if (r) r.style.display = 'none'; }          // pekbubblorna i konsolen väntar på att rutan är stängd if (V.Musik) V.Musik.spar('titel');
      const e = document.createElement('div'); e.className = 'prat'; document.body.appendChild(e);
      let i = -1, raf = 0;
      const hjalte = () => V.Gustav && V.Gustav.g ? V.Gustav : null;
      const lagg = () => {
        const h = hjalte(); if (h) { const sp = Scene.screenPoint(h.x, Geo.groundAt(h.x, h.z) + 1.7, h.z); if (sp && !sp.behind) {
          const w = e.offsetWidth, x = Math.max(8, Math.min(innerWidth - w - 8, sp.x - w / 2)), y = Math.max(8, sp.y - e.offsetHeight - 14);
          e.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)'; e.style.setProperty('--pil', Math.max(18, Math.min(w - 18, sp.x - x)) + 'px'); } }
        raf = requestAnimationFrame(lagg);
      };
      const nasta = () => {
        document.querySelectorAll('.prat-glod').forEach(x => x.classList.remove('prat-glod'));
        i++; if (i >= rader.length) { cancelAnimationFrame(raf); e.classList.remove('in'); setTimeout(() => e.remove(), 450); P.aktiv = false; if (V.Musik) V.Musik.spar(V.Musik.grund()); if (klar) klar(); return; }
        e.classList.remove('in'); setTimeout(() => { if (i >= rader.length) return; const r = rader[i], t = r.t || r;          /* ett tryck samtidigt som bubblan går bort av sig själv: pratet är redan slut */ e.innerHTML = '<span class="prat-vem">Sten Sture</span>' + t + (r.pek ? '' : '<span class="prat-vid">' + (i < rader.length - 1 ? 'Tryck ▸' : 'Börja ▸') + '</span>'); if (r.pek) { const m = document.querySelector(r.pek); if (m) m.classList.add('prat-glod'); } void e.offsetWidth; e.classList.add('in'); if (V.Ljud) V.Ljud.spela && V.Ljud.spela('klocka'); }, i ? 260 : 0);
      };
      e.addEventListener('click', ev => { ev.stopPropagation(); nasta(); });
      // sista bubblan pekar på knappen: ett tryck på knappen avslutar pratet, och trycket räknas som vanligt (visa hellre än förklara)
      window.addEventListener('pointerdown', function pk(ev) { if (!P.aktiv) { window.removeEventListener('pointerdown', pk, true); return; } const r = rader[i]; if (r && r.pek && ev.target.closest && ev.target.closest(r.pek)) { i = rader.length - 1; nasta(); window.removeEventListener('pointerdown', pk, true); } }, true);
      window.addEventListener('keydown', function k(ev) { if (!P.aktiv) { window.removeEventListener('keydown', k); return; } if (ev.code === 'Space' || ev.code === 'Enter') { ev.preventDefault(); ev.stopImmediatePropagation(); nasta(); } }, true);
      setTimeout(() => { lagg(); nasta(); }, 1600);
      setTimeout(() => { if (P.aktiv && i === rader.length - 1) nasta(); }, 1600 + 6500 * rader.length);          // går bort av sig själv om man inte trycker          // kameran hinner fram till honom först
    }
  };
  // spelet står still, och inga pekbubblor i konsolen, medan han pratar
  const UI = V.UI;
  if (UI) {
    const paus0 = UI.pausar; UI.pausar = function () { return P.aktiv || paus0.call(UI); };
    const tips0 = UI._tips; if (tips0) UI._tips = function () { const t = document.getElementById('tips'); if (t) t.style.visibility = P.aktiv ? 'hidden' : ''; return tips0.call(UI); };
  }
})();
