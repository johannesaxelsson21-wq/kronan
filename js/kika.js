// Ett tryck på ett understruket namn i en ruta (Läs mer) tar kameran dit, men rutan stannar öppen (Johannes 2026-11-28:
// "när man trycker på namnen här så ska man komma dit på kartan, men rutan ska inte försvinna").
// Sedan 2026-11-29 (Johannes: "Ja stanna i mitten"): rutan står kvar i mitten i samma storlek och mörkar inte kartan,
// och kameran ställer sig så att platsen syns ovanför rutan (eller under, om det inte finns plats ovanför). Den stängs som vanligt med Stäng.
// Landskap, länder och sjöar (Johannes 2026-11-29: "När man trycker på dalarna här så kommer man till namnskylten dalarna och skogen
// så man ser inte spelplanen"): kameran går så högt att hela området syns. Dalarna visas kring Siljan och Kopparberget, där orterna ligger.
(function () {
  'use strict';
  const V = window.VASA, L = V.Levande, UI = V.UI; if (!L || !UI || !L.gaTill) return;
  const s = document.createElement('style');
  s.textContent = '#ruta.kika{background:transparent;pointer-events:none!important;transition:background .3s}' +
    '#ruta.kika .ruta-in{pointer-events:auto;box-shadow:0 8px 26px rgba(0,0,0,.45)}';
  document.head.appendChild(s);
  // kameraavstånd för områden (kartans enheter: bredden som syns är ungefär 0,9 × avståndet), och mitt för de områden där skylten står avsides
  const OMR = {
    danmark: { d: 150 }, norge: { d: 170 }, finland: { d: 190 }, polen: { d: 170 }, ryssland: { d: 190 }, estland: { d: 110 }, livland: { d: 120 },
    karelen: { d: 120 }, tyskland: { d: 170 }, halland: { d: 70 }, dalarna: { d: 52, c: [15.05, 60.8] }, gastrikland: { d: 60 }, uppland: { d: 75 },
    sodermanland: { d: 70 }, vastmanland: { d: 65 }, ostergotland: { d: 80 }, vastergotland: { d: 90 }, gotland: { d: 75 }, skane: { d: 75 },
    blekinge: { d: 60 }, narke: { d: 55 }, varmland: { d: 95 }, siljan: { d: 36 }, malaren: { d: 75 }, vattern: { d: 85 }, vasterhavet: { d: 120 },
    ladoga: { d: 130 }, tiveden: { d: 40 }
  };
  const ruta = () => document.getElementById('ruta');
  const ga0 = L.gaTill;
  // vart kameran är på väg (en flygning eller ett mål den glider mot)
  const mal = () => { const c = V.Scene.cam; return c.fly ? { x: c.fly.x1, z: c.fly.z1, d: c.fly.d1 } : { x: c.tx, z: c.tz, d: c.td || c.d }; };
  const flytta = (x, z, d) => { const c = V.Scene.cam; if (c.fly) { c.fly.x1 = x; c.fly.z1 = z; if (d) c.fly.d1 = d; } else { c.tx = x; c.tz = z; if (d) c.td = d; } };
  function omrade(m) {
    const o = m && m.plats && OMR[m.plats]; if (!o) return null;
    const t = mal(); let x = t.x, z = t.z; if (o.c) { const w = V.Geo.toWorld(o.c[0], o.c[1]); x = w[0]; z = w[1]; }
    if (!V.Scene.cam.fly) V.Scene.flyTo(x, z, o.d, 1.2); else flytta(x, z, o.d);
    const W = V.Varld; if (W) W._foljer = { t: performance.now(), pos: () => ({ x, z: z - (V.Scene.lyft ? 0 : 1), d: o.d }) };
    return true;
  }
  // Var på marken hamnar en punkt som syns på skärmhöjden y, sett från kameramålet? Mäts med kameran som den står nu och skalas med avståndet.
  function forskjut(r) {
    const S = V.Scene, c = S.cam, H = innerHeight, W2 = innerWidth / 2, ra = r.querySelector('.ruta-in'); if (!ra) return null;
    const b = ra.getBoundingClientRect(), ovan = b.top, under = H - b.bottom - 150;          // längst ner ligger stegkortet och orterna
    const y = ovan >= 110 || ovan >= under ? Math.max(70, ovan * 0.55) : b.bottom + under * 0.5;
    const mitt = S.groundPoint(W2, H / 2), dar = S.groundPoint(W2, y); if (!mitt || !dar || !c.d) return null;
    return { x: mitt.x - dar.x, z: mitt.z - dar.z, d0: c.d };
  }
  L.gaTill = function (m) {
    const r = ruta(), oppen = r && r.style.display !== 'none';
    if (!oppen) { ga0.call(L, m); omrade(m); return; }
    const f = forskjut(r);
    const st0 = UI.stang, paus = UI._paus; UI.stang = function () {};          // gaTill stänger rutan: inte nu
    try { ga0.call(L, m); omrade(m); } finally { UI.stang = st0; UI._paus = paus; }
    r.classList.add('kika');
    if (!f) return;
    const t = mal(), k = (t.d || f.d0) / f.d0, dx = f.x * k, dz = f.z * k;
    flytta(t.x + dx, t.z + dz);
    const W = V.Varld, fo = W && W._foljer; if (fo && fo.pos) { const p0 = fo.pos; fo.pos = () => { const p = p0(); return p ? Object.assign({}, p, { x: p.x + dx, z: p.z + dz }) : p; }; }
  };
  const stang0 = UI.stang; UI.stang = function () { const r = ruta(); if (r) r.classList.remove('kika'); return stang0.apply(UI, arguments); };
  const ruta0 = UI.ruta; UI.ruta = function () { const r = ruta(); if (r) r.classList.remove('kika'); return ruta0.apply(UI, arguments); };
})();
