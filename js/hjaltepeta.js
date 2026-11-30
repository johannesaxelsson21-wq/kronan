// Regenterna och huvudpersonerna reagerar när man trycker på dem (Johannes 2026-11-30: "egna special emotes ... som är signatur för dom om det finns något belägg").
// Varje person har två eller tre egna reaktioner som turas om. Där det finns belägg står källan vid reaktionen; där det saknas är reaktionen vår egen.
// Underlag: SBL (Gustav I, Erik XIV, Johan III, Kristian II), Per Brahe d.ä. via Sparr och Grimberg, Geijer (Karl IX), sv./en. Wikipedia.
//  - på kartan: din regent och personerna på den levande kartan (levande.js). Ett tryck på din regent öppnar också hans sida, och där gör han samma sak.
//  - Kristina Gyllenstierna och Karin Månsdotter är folkets gubbar (folk.js) och får egna rörelser i V.Folk.peta.
// Ingenting här tar trycket ifrån spelet, och inget händer i filmerna eller i slagen (samma regler som peta.js).
(function () {
  'use strict';
  const V = window.VASA; if (!V || !V.Gustav || !V.Peta || !V.Scene || !V.MB || !V.U) return;
  const Scene = V.Scene, Geo = V.Geo, U = V.U, MB = V.MB, F = V.Folk;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, f) => a + (b - a) * f, ease = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const runt = a => Math.atan2(Math.sin(a), Math.cos(a)), sin = Math.sin, PI = Math.PI;
  const lerpA = (a, b, f) => a + runt(b - a) * f;

  // ---- saker de håller i: byggs första gången de behövs, i spelets stil (samma byggsats och material som gubbarna) ----
  function del(fn) { const b = new MB(); b.snow = 0; fn(b); const m = new THREE.Mesh(b.geometry(), V.Bygge.material(true)); m.castShadow = true; m.visible = false; return m; }
  const SAK = {
    // lutan: päronformad kropp, ljudhål, hals och det bakåtböjda huvudet med skruvarna
    luta: () => del(b => {
      b.blob(0, 0, 0, 0.1, 0.13, 0.05, '#b8803e', { snow: 0 }); b.box(0, 0.01, 0.042, 0.04, 0.04, 0.01, '#3a2414');
      b.box(0, 0.2, 0.02, 0.04, 0.2, 0.024, '#6a4424'); b.push().move(0, 0.31, 0.0).rotX(-1.0); b.box(0, 0.04, 0, 0.044, 0.09, 0.02, '#4a2e18'); b.pop();
      for (const y of [-0.08, -0.05]) b.box(0, y, 0.046, 0.06, 0.008, 0.008, '#3a2414');
    }),
    bok: () => del(b => { b.box(0, 0, 0, 0.12, 0.012, 0.09, '#f2ece0'); b.box(0, -0.01, 0, 0.13, 0.012, 0.1, '#6a3a24'); b.box(0.01, 0.008, 0.005, 0.06, 0.002, 0.04, '#5a4a3a'); }),
    penna: () => del(b => { b.box(0, -0.06, 0, 0.012, 0.11, 0.012, '#efe9dc'); b.box(0, -0.12, 0, 0.008, 0.02, 0.008, '#2a1f18'); }),
    ritning: () => del(b => { b.box(0, 0, 0, 0.26, 0.17, 0.008, '#efe6cf'); b.box(0, 0, 0.006, 0.16, 0.09, 0.002, '#7a5a3a'); b.box(0, 0, 0.007, 0.13, 0.065, 0.002, '#efe6cf'); b.box(0, 0.05, 0.008, 0.012, 0.03, 0.002, '#7a5a3a'); b.cyl(-0.13, -0.085, 0, 0.012, 0.012, 0.17, 6, '#d9cdb0'); b.cyl(0.13, -0.085, 0, 0.012, 0.012, 0.17, 6, '#d9cdb0'); }),
    brev: () => del(b => { b.box(0, 0, 0, 0.13, 0.17, 0.006, '#efe6cf'); for (let k = 0; k < 4; k++) b.box(0, 0.05 - k * 0.03, 0.004, 0.09, 0.006, 0.002, '#6a5a4a'); b.blob(0, -0.07, 0.006, 0.018, 0.018, 0.006, '#b8312a', { snow: 0 }); }),
    // stjärnorna över Erik: små korsformade stjärnor i en båge, var och en en egen del som tindrar
    stjarnor: () => { const g = new THREE.Group(); g.visible = false; [[0.02, 1.0], [0.12, 1.14], [0.3, 1.2], [0.46, 1.1], [0.52, 0.94], [0.24, 1.04]].forEach(([x, y], i) => { const m = del(b => { b.box(0, 0, 0, 0.075, 0.02, 0.02, '#f6dc7a'); b.box(0, 0, 0, 0.02, 0.075, 0.02, '#f6dc7a'); b.box(0, 0, 0, 0.03, 0.03, 0.025, '#fff4c0'); }); m.visible = true; m.position.set(x, y, 0.05 * (i % 2)); g.add(m); }); return g; },
    mynt: () => del(b => { b.push().rotX(PI / 2); b.cyl(0, -0.006, 0, 0.032, 0.032, 0.012, 10, '#e8c040', { cap: '#f2d060', capSnow: 0 }); b.pop(); })
  };
  // var saken sitter: på kroppen (lutan, ritningen, brevet) eller i en hand (boken, pennan, myntet); läget i delens egna mått
  const FAST = {
    luta: { i: 'kropp', p: [0.03, 0.46, 0.14], r: [0.25, 0.25, 0.9] },
    bok: { i: 'armV', p: [0.035, -0.31, 0.05], r: [0.35, 0, 0] },
    penna: { i: 'armH', p: [0.035, -0.29, 0.05], r: [0.6, 0, 0.3] },
    ritning: { i: 'kropp', p: [0, 0.5, 0.25], r: [-0.25, 0, 0] },
    brev: { i: 'kropp', p: [0, 0.56, 0.22], r: [-0.3, 0, 0] },
    mynt: { i: 'kropp', p: [0.12, 0.6, 0.2], r: [0, 0, 0] },
    stjarnor: { i: 'g', p: [0, 0, 0], r: [0, 0, 0] }
  };
  function sak(g, namn) {
    const d = g.userData, S = d._sak || (d._sak = {}); if (S[namn]) return S[namn];
    const m = SAK[namn](), f = FAST[namn]; m.position.set(f.p[0], f.p[1], f.p[2]); m.rotation.set(f.r[0], f.r[1], f.r[2]); m._p0 = m.position.clone(); m._r0 = m.rotation.clone();
    (f.i === 'g' ? g : d[f.i] || g).add(m); if (g._ruta || g._alla) m.traverse(o => o.layers && o.layers.enableAll()); return (S[namn] = m);
  }

  // ---- ljuden ----
  const Lj = () => { const L = V.Ljud; return L && L.ac && L.ton ? L : null; };
  const nu = () => Lj().ac.currentTime;
  const LJUD = {
    luta() { const L = Lj(); if (!L) return; const t = nu(); [[392, 0], [494, 0.28], [587, 0.56], [494, 0.84], [440, 1.12], [392, 1.4], [330, 1.75]].forEach(([f, d]) => { L.ton(f, t + 0.35 + d, 0.7, 'triangle', 0.05); L.ton(f * 2, t + 0.35 + d, 0.25, 'sine', 0.015); }); },
    tala() { const L = Lj(); if (!L || !L.sus) return; const t = nu(); for (let k = 0; k < 5; k++) L.sus(t + 0.25 + k * 0.24, 0.18, 520 + (k % 3) * 120, 380, 0.035, 2.4); },
    vrede() { const L = Lj(); if (!L) return; const t = nu(); L.ton(110, t + 0.1, 0.18, 'triangle', 0.14, 70); L.ton(110, t + 0.55, 0.18, 'triangle', 0.14, 70); if (L.sus) { L.sus(t + 0.15, 0.3, 700, 300, 0.06, 2); L.sus(t + 0.6, 0.3, 760, 320, 0.06, 2); } },
    kisa() { const L = Lj(); if (!L || !L.sus) return; L.sus(nu() + 0.3, 0.6, 500, 300, 0.03, 1.5); },
    stjarnor() { const L = Lj(); if (!L) return; const t = nu(); [1568, 1976, 2349, 2637, 3136].forEach((f, i) => L.ton(f, t + 0.45 + i * 0.12, 0.5, 'sine', 0.025)); },
    rita() { const L = Lj(); if (!L || !L.sus) return; const t = nu(); for (let k = 0; k < 6; k++) L.sus(t + 0.4 + k * 0.2, 0.12, 4200, 3000, 0.02, 3); },
    buga() { const L = Lj(); if (!L || !L.sus) return; L.sus(nu() + 0.2, 0.5, 900, 1500, 0.04, 0.8); },
    misstanke() { const L = Lj(); if (!L) return; const t = nu(); L.ton(196, t + 0.2, 0.5, 'sine', 0.04, 185); L.ton(185, t + 0.9, 0.5, 'sine', 0.04, 175); },
    ritning() { const L = Lj(); if (!L || !L.sus) return; const t = nu(); L.sus(t + 0.1, 0.35, 2500, 1200, 0.05, 0.9); },
    nave() { LJUD.vrede(); },
    svard() { const L = Lj(); if (!L) return; const t = nu(); if (L.sus) L.sus(t + 0.2, 0.25, 5000, 2500, 0.05, 4); L.ton(1760, t + 0.4, 0.5, 'triangle', 0.025); L.ton(2637, t + 0.4, 0.35, 'sine', 0.012); },
    armkors() { const L = Lj(); if (!L || !L.sus) return; L.sus(nu() + 0.2, 0.5, 400, 250, 0.04, 1.2); },
    valsigna() { const L = Lj(); if (!L) return; const t = nu(); L.ton(294, t + 0.3, 1.4, 'sine', 0.035); L.ton(440, t + 0.3, 1.4, 'sine', 0.02); },
    mynt() { const L = Lj(); if (!L) return; const t = nu(); L.ton(2800, t + 0.25, 0.25, 'sine', 0.04); L.ton(3700, t + 0.27, 0.2, 'sine', 0.02); L.ton(2400, t + 1.1, 0.12, 'triangle', 0.04); L.ton(3200, t + 1.15, 0.2, 'sine', 0.02); },
    spana() { const L = Lj(); if (!L || !L.sus) return; L.sus(nu() + 0.2, 1.2, 600, 900, 0.03, 0.6); },
    bon() { const L = Lj(); if (!L) return; const t = nu(); L.ton(262, t + 0.3, 1.6, 'sine', 0.03); L.ton(330, t + 0.3, 1.6, 'sine', 0.02); L.ton(392, t + 0.3, 1.6, 'sine', 0.015); },
    blyg() { const L = Lj(); if (!L) return; L.ton(440, nu() + 0.2, 0.25, 'sine', 0.03, 330); },
    gaspa() { const L = Lj(); if (!L) return; const t = nu(); L.ton(240, t + 0.3, 1.3, 'triangle', 0.035, 150); if (L.sus) L.sus(t + 0.3, 1.3, 900, 400, 0.03, 1); },
    honnor() { const L = Lj(); if (!L) return; L.spela ? L.spela('oj') : 0; },
    framat() { const L = Lj(); if (!L) return; const t = nu(); L.ton(392, t + 0.3, 0.2, 'square', 0.025); L.ton(523, t + 0.5, 0.35, 'square', 0.025); },
    brev() { const L = Lj(); if (!L || !L.sus) return; const t = nu(); L.sus(t + 0.5, 0.3, 2400, 1100, 0.05, 0.9); }
  };

  // ---- reaktionerna: hållningen vid tiden a (sekunder), som mål för armarna, kroppen och huvudet ----
  // V, H = vänster och höger arm [x, y, z] (x negativ = armen fram och upp; z: vänster arm positiv = in mot kroppen, höger arm negativ = in)
  // kx = kroppen framåt, hx = huvudet nedåt, hy = huvudet åt sidan, ans = ansiktet (gubbar.js ansikte), sak = det han håller i, svard = svärdet i handen
  const R = {
    // Per Brahe d.ä.: lutan var för kungen "then liuffligaste", och han övade på den varje kväll när han var ensam (Sparr; Grimberg s. 123)
    luta: { dur: 3.6, sak: 'luta', fn: a => ({ V: [-1.25, 0, 0.75], H: [-0.62 + 0.09 * sin(a * 13), 0, -0.62], hx: 0.22, hy: 0.12 * sin(a * 1.6), kx: 0.04, ans: 'glad', ansF: 0.6 }) },
    // SBL: "folklig vältalighet" (och talet i Mora)
    tala: { dur: 2.8, fn: a => ({ H: [-1.45 - 0.45 * Math.max(0, sin(a * 5.2)), 0, -0.25 + 0.25 * sin(a * 2.6)], V: [-0.3 - 0.25 * Math.max(0, sin(a * 2.6 + 1)), 0, 0.15], hx: -0.12 + 0.08 * sin(a * 5.2), kx: 0.06, ans: 'glad', ansF: 0.5, mun: 1 }) },
    // SBL: "våldsamma vredesutbrott". Kommer när man trycker på honom för många gånger.
    vrede: { dur: 2.2, fn: a => ({ H: [-2.5 + 0.35 * sin(a * 17), 0, -0.15], V: [0.15, 0, -0.25], kx: 0.12, hx: -0.05 + 0.06 * sin(a * 17), ans: 'skrik', ansF: 0.8, stamp: a < 1.0 ? Math.abs(sin(a * PI * 2.2)) : 0 }) },
    // SBL: på äldre dar började synen avta. Han kisar och skuggar ögonen med handen.
    kisa: { dur: 2.6, fn: a => ({ H: [-2.4, 0, -0.5], kx: 0.16, hx: -0.18, hy: 0.25 * sin(a * 1.4), ans: 'arg', ansF: 0.55 }) },
    // SBL: astrologin fanns i Eriks undervisning, och han ställde själv horoskop (Karins, Nils Stures)
    stjarnor: { dur: 3.0, stjarnor: 1, fn: a => ({ H: [-2.95, 0, -0.05], V: [-0.2, 0, 0.1], hx: -0.55, kx: -0.08, ans: 'glad', ansF: 0.8 }) },
    // SBL: Erik lärde sig teckna; han tecknade Karin Månsdotter (en. Wikipedia)
    rita: { dur: 3.2, sak: ['bok', 'penna'], fn: a => ({ V: [-1.05, 0, 0.55], H: [-0.95 + 0.06 * sin(a * 11), 0, -0.42 + 0.05 * sin(a * 7)], hx: 0.42, kx: 0.08, ans: 'lugn' }) },
    // SBL: en fransk humanist beskrev Johans "eleganta åtbörder"
    elegant: { dur: 2.6, fn: a => { const s = ease((a - 0.2) / 0.6), u = ease((a - 1.5) / 0.6); return { H: [lerp(-0.3, -1.35, s) * (1 - u) + -0.7 * u, 0, lerp(-0.1, -1.1, s) * (1 - u) + 0.35 * u], V: [0.55, 0, 0.2], kx: 0.38 * sin(PI * clamp((a - 0.5) / 1.6, 0, 1)), ans: 'glad', ansF: 0.5 }; } },
    // en. Wikipedia: arkitekturen var Johans stora intresse, han ritade själv ("Building is our highest desire")
    ritning: { dur: 3.4, sak: 'ritning', fn: a => { const p = ease((a - 1.4) / 0.4); return { V: [-1.15, 0, 0.55], H: [lerp(-1.15, -1.3, p), 0, lerp(-0.55, -0.25, p) + 0.08 * p * sin(a * 6)], hx: 0.36, hy: 0.1 * sin(a * 1.8), kx: 0.06, ans: 'glad', ansF: 0.4 }; } },
    // SBL: Kristian II hade "stor personlig charm": en svepande bugning med handen
    charm: { dur: 2.4, fn: a => { const s = ease((a - 0.15) / 0.5); return { H: [lerp(-0.3, -1.6, s), 0, lerp(-0.1, 0.9, s)], V: [0.4, 0, 0.25], kx: 0.42 * sin(PI * clamp((a - 0.4) / 1.5, 0, 1)), ans: 'glad', ansF: 0.9 }; } },
    // SBL: "djup misstänksamhet": han tittar sig om åt båda hållen
    misstanke: { dur: 2.8, fn: a => ({ V: [-1.15, 0, 0.85], H: [-1.15, 0, -0.85], hy: 0.75 * sin(a * 2.3), kx: -0.05, hx: 0.08, ans: 'arg', ansF: 0.7 }) },
    // Geijer: Karl IX skällde ut ständerna 1609 "with so great vehemence" att han fick ett slaganfall
    nave: { dur: 2.2, fn: a => ({ H: [-1.55 + 0.3 * sin(a * 15), 0, -0.2], V: [0.1, 0, -0.2], kx: 0.14, hx: -0.08, ans: 'skrik', ansF: 0.7, stamp: a < 0.8 ? Math.abs(sin(a * PI * 2.4)) : 0 }) },
    // Geijer: Karl IX utmanade Kristian IV till envig 1611
    utmana: { dur: 2.6, svard: 1, fn: a => { const s = ease((a - 0.2) / 0.4); return { H: [lerp(-0.3, -1.55, s), 0, -0.05], V: [0.35, 0, -0.35], kx: 0.1 * s, ans: 'arg', ansF: 1 }; } },
    // Olaus Petri om Gustav Trolle: "en styv och envis man" (en. Wikipedia: "stiff and obstinate")
    armkors: { dur: 2.4, fn: a => ({ V: [-1.2, 0, 0.95], H: [-1.25, 0, -0.95], hy: 0.32 * sin(a * 7) * (a > 0.4 && a < 1.9 ? 1 : 0), kx: -0.07, hx: -0.1, ans: 'arg', ansF: 0.6 }) },
    // ärkebiskopen välsignar: handen upp och ner, och sedan åt sidan, ett kors i luften
    valsigna: { dur: 3.0, fn: a => { const n = clamp((a - 0.4) / 0.8, 0, 1), s = clamp((a - 1.3) / 0.8, 0, 1); return { H: [-2.6 + 1.2 * ease(n), 0, -0.15 - 0.35 * sin(PI * s)], V: [-0.15, 0, 0.1], hx: 0.12, ans: 'lugn' }; } },
    // en. Wikipedia: Norby präglade egna mynt ("Severin Norbi"): han singlar ett och fångar det
    mynt: { dur: 2.4, sak: 'mynt', mynt: 1, fn: a => { const k = a > 0.35 && a < 0.55 ? 1 : 0; return { H: [-1.25 - 0.4 * k, 0, -0.35], V: [0.1, 0, 0.1], hx: -0.3 * sin(PI * clamp((a - 0.4) / 1.0, 0, 1)), ans: 'glad', ansF: 0.8 }; } },
    // kaparen spanar ut över havet med handen över ögonen
    spana: { dur: 3.0, fn: a => ({ H: [-2.4, 0, -0.5], V: [0.15, 0, 0], hy: 0.55 * sin(a * 1.5), kx: 0.08, hx: -0.15, ans: 'lugn' }) },
    // en. Wikipedia: Sigismund var from katolik: han knäpper händerna och böjer huvudet
    bon: { dur: 3.0, fn: a => ({ V: [-1.2, 0, 0.82], H: [-1.2, 0, -0.82], hx: 0.42, kx: 0.1, ans: 'lugn' }) },
    // en. Wikipedia: "timid and an introvert": han tittar ner och vänder sig lite undan
    blyg: { dur: 2.4, fn: a => ({ H: [-2.2, 0, -0.35], V: [0.05, 0, 0.12], hx: 0.35, hy: -0.45, ky: -0.35, ans: 'sorg', ansF: 0.45 }) },
    // en. Wikipedia: de finska soldaterna kallade honom "Laiska-Jaakko", lata Jakob
    gaspa: { dur: 2.8, fn: a => { const s = sin(PI * clamp((a - 0.2) / 2.2, 0, 1)); return { V: [-2.9 * s, 0, -0.4 * s], H: [-2.9 * s, 0, 0.4 * s], hx: -0.35 * s, kx: -0.08 * s, ans: 'skrik', ansF: 0.9 * s }; } },
    // egna (inga belägg): Sten Sture hälsar med svärdet
    svard: { dur: 2.6, svard: 1, fn: a => { const s = ease((a - 0.15) / 0.4), u = ease((a - 1.2) / 0.5); return { H: [lerp(-0.3, -2.3, s) * (1 - u) + -1.05 * u, 0, lerp(-0.1, -0.55, s) * (1 - u) + -0.2 * u], V: [0.1, 0, 0.1], kx: -0.04, hx: 0.05, ans: 'lugn' }; } },
    // egen: Gustav Adolf gör honnör och hoppar till
    honnor: { dur: 1.8, hopp: 1, fn: a => ({ H: [-2.45, 0, -0.7], V: [0.05, 0, 0.1], kx: -0.05, hx: -0.1, ans: 'glad', ansF: 1 }) },
    // egen: Rantzau pekar framåt som fältherre
    framat: { dur: 2.4, fn: a => ({ H: [-1.6, 0, -0.08], V: [0.2, 0, 0.1], kx: 0.12, hx: -0.12, ans: 'arg', ansF: 0.4 }) },
    // egen: Slagheck bugar stelt
    stel: { dur: 1.8, fn: a => ({ H: [0.08, 0, -0.08], V: [0.08, 0, 0.08], kx: 0.28 * sin(PI * clamp((a - 0.3) / 1.0, 0, 1)), ans: 'lugn' }) },
    // egen: Slagheck läser ett brev
    brev: { dur: 3.0, sak: 'brev', fn: a => ({ V: [-1.25, 0, 0.5], H: [-1.25, 0, -0.5], hx: 0.3, hy: 0.15 * sin(a * 2.5), kx: 0.04, ans: 'lugn' }) }
  };
  // vem gör vad. gustav rang 2 efter 1555: också den gamle kungen som kisar. Gustav som riksföreståndare och kung blir arg om man trycker för ofta.
  const VEM = {
    sten: ['svard', 'tala'], gustav: ['luta', 'tala'], gamle: ['kisa', 'luta'], erik: ['stjarnor', 'rita'], johan: ['elegant', 'ritning'],
    kristian: ['charm', 'misstanke'], karl: ['nave', 'utmana'], trolle: ['armkors', 'valsigna'], norby: ['mynt', 'spana'], sigismund: ['bon', 'blyg'],
    delagardie: ['gaspa', 'framat'], gustavadolf: ['honnor', 'svard'], rantzau: ['framat', 'svard'], slagheck: ['stel', 'brev'], bud: ['brev', 'honnor'], fleming: ['armkors', 'framat'], magnus: ['luta', 'elegant']
  };
  function lista(sort, rang) {
    if (sort === 'gustav' && rang >= 2) { const G = V.Game, ar = G && G.datum ? G.datum().ar : 0; if (ar >= 1555) return VEM.gamle; }
    return VEM[sort] || ['tala', 'elegant'];
  }
  const tryckT = {};          // per person: när man tryckte, för vreden
  function valj(sort, rang) {
    const L = lista(sort, rang), k = tryckT[sort] || (tryckT[sort] = { n: 0, i: -1, t: [] }), t = performance.now() / 1000;
    k.t = k.t.filter(q => t - q < 7); k.t.push(t);
    if (sort === 'gustav' && k.t.length >= 4) { k.t = []; return 'vrede'; }          // fjärde trycket inom sju sekunder
    k.i = (k.i + 1) % L.length; return L[k.i];
  }

  // ---- hållningen ovanpå den som place() eller sidans ruta redan har satt ----
  const tmp = [0, 0, 0];
  function armMot(arm, mal, w) { if (!mal) return; arm.rotation.x = lerp(arm.rotation.x, mal[0], w); arm.rotation.y = lerp(arm.rotation.y, mal[1], w); arm.rotation.z = lerp(arm.rotation.z, mal[2], w); }
  // rk = { id, t0 }; t = tid i sekunder; fot: han står på marken (inte till häst); cam: kamerans läge för att vända sig mot den (eller null)
  function stall(g, rk, t, fot, cam, ang) {
    const d = g.userData, r = R[rk.id], a = t - rk.t0; if (!r) return false;
    const sakNamn = r.sak ? [].concat(r.sak) : [];
    if (a < 0) return true;          // sidan: han börjar en halv sekund efter att den öppnats
    if (a > r.dur) { stad(g); return false; }
    const w = ease(a / 0.3) * ease((r.dur - a) / 0.45), P = r.fn(a);
    if (cam && fot) { const mot = Math.atan2(cam.x - g.position.x, cam.z - g.position.z); g.rotation.y = lerpA(ang, mot + (P.ky || 0), w); }
    armMot(d.armV, P.V, w); armMot(d.armH, P.H, w);
    d.kropp.rotation.x = lerp(d.kropp.rotation.x, (fot ? 0 : d.kropp.rotation.x) + (P.kx || 0), w);
    d.huvud.rotation.x = lerp(d.huvud.rotation.x, P.hx || 0, w); d.huvud.rotation.y = lerp(d.huvud.rotation.y, P.hy || 0, w);
    if (fot && P.stamp) d.kropp.position.y += 0.025 * P.stamp * w;
    if (fot && r.hopp && a > 0.25 && a < 0.6) d.kropp.position.y += 0.09 * sin(PI * (a - 0.25) / 0.35);
    if (d.ansikte && P.ans) d.ansikte(P.ans, (P.ansF === undefined ? 1 : P.ansF) * w);
    if (P.mun && d.mun) { const m = 1 + 0.9 * Math.max(0, sin(a * 11)) * w; d.mun[0].scale.y *= m; d.mun[1].scale.y *= m; }
    if (d.svH) d.svH.visible = d.svH.visible || (!!r.svard && w > 0.3);
    for (const n of sakNamn) { const m = sak(g, n); m.visible = w > 0.05; m.scale.setScalar(Math.max(0.001, ease(w * 1.6))); }
    if (r.mynt) { const m = sak(g, 'mynt'), b = clamp((a - 0.4) / 0.75, 0, 1), y = b > 0 && b < 1 ? 0.32 * 4 * b * (1 - b) : 0; m.position.set(m._p0.x, m._p0.y + y, m._p0.z); m.rotation.x = b * 14; }
    if (r.stjarnor) { const m = sak(g, 'stjarnor'); m.visible = w > 0.05; m.children.forEach((c, i) => { const f = clamp((a - 0.45 - i * 0.12) / 0.25, 0, 1) * w; c.scale.setScalar(Math.max(0.001, f * (0.75 + 0.35 * sin(a * 7 + i * 1.9)))); c.rotation.z = 0.3 * sin(a * 2 + i); }); }
    if (r.stjarnor && !rk.st && a > 0.5) { rk.st = 1; glitter(g); }
    rk.w = w; return true;
  }
  function stad(g) { const d = g.userData; if (d._sak) for (const n in d._sak) d._sak[n].visible = false; if (d.ansikte) d.ansikte('lugn', 0); }
  // stjärnorna: guldglitter ovanför den uppsträckta handen
  function glitter(g) {
    const Fx = V.Fx; if (!Fx || !Fx.spawn || g._ruta) return;
    g.updateWorldMatrix(true, true); const v = new THREE.Vector3(0.035, -0.3, 0).applyMatrix4(g.userData.armH.matrixWorld), s = g.scale.y;
    for (let k = 0; k < 14; k++) { const a = Math.random() * 6.283, sp = 0.15 + Math.random() * 0.35; Fx.spawn({ x: v.x + Math.cos(a) * 0.05, y: v.y + 0.25 * s + Math.random() * 0.3 * s, z: v.z + Math.sin(a) * 0.05, vx: Math.cos(a) * sp, vy: 0.2 + Math.random() * 0.4, vz: Math.sin(a) * sp, g: 0.2, drag: 1.5, size: 0.05 + Math.random() * 0.04, r: 1, gr: 0.88, b: 0.45, a: 1, max: 1.2 + Math.random() * 0.8 }); }
  }

  // ---- på kartan: V.Gustav och personerna (Object.create(V.Gustav)) ----
  const place0 = V.Gustav.place;
  V.Gustav.place = function (x, z, ang, fart, t, dt, tillSjoss, tillFots) {
    const r = place0.apply(this, arguments);
    try {
      if (this._rk && this.g) {
        const fot = !!tillFots && !this.slass && !this.stupad, d = this.g.userData, star = fot && !(fart > 0.04);
        if (d.hast.visible && !fot) { /* till häst: armar och huvud, inte kroppen */ }
        if (!stall(this.g, this._rk, U.uTime.value, star, Scene.camera.position, this.ang)) this._rk = null;
      }
    } catch (e) { console.warn('hjaltepeta', e); this._rk = null; }
    return r;
  };
  function figurer() {
    const ut = [], Gu = V.Gustav, Lv = V.Levande;
    if (Gu.g && Gu.g.visible) ut.push(Gu);
    if (V.Bud && V.Bud.g && V.Bud.g.visible) ut.push(V.Bud);          // budet: visar brevet och gör honnör
    if (Lv && Lv.figs) for (const f of Lv.figs) if (f.h && f.syns && f.h.g && f.h.g.visible) { f.h._fig = f; ut.push(f.h); }
    return ut;
  }
  const vS = new THREE.Vector3();
  function skarm(x, y, z) {
    const c = Scene.camera; vS.set(x, y, z).applyMatrix4(c.matrixWorldInverse); if (vS.z > -c.near) return null;
    vS.applyMatrix4(c.projectionMatrix); if (Math.abs(vS.x) > 1.3 || Math.abs(vS.y) > 1.3) return null;
    const r = Scene.renderer.domElement.getBoundingClientRect(); return { x: r.left + (vS.x + 1) / 2 * r.width, y: r.top + (1 - vS.y) / 2 * r.height };
  }
  // träffar trycket figuren som den syns på skärmen (från fötterna till hatten, eller till häst från hovarna)
  function traff(x, z, hojd, sx, sy) {
    const y0 = Geo.groundAt(x, z), a = skarm(x, y0, z), b = a && skarm(x, y0 + hojd, z); if (!b) return null;
    const h = Math.abs(a.y - b.y); if (h < 5) return null;
    const topp = Math.min(a.y, b.y) - Math.max(5, h * 0.12), fot = Math.max(a.y, b.y) + Math.max(5, h * 0.1), bredd = Math.max(10, h * 0.45);
    if (sy < topp || sy > fot || Math.abs(sx - a.x) > bredd) return null;
    return Math.hypot(sx - a.x, sy - (a.y + b.y) / 2) / h;
  }
  function figurVid(sx, sy) {
    let bast = null, bd = 1e9;
    for (const h of figurer()) { const g = h.g, d = traff(g.position.x, g.position.z, (g.userData.hast.visible ? 1.35 : 0.95) * g.scale.y, sx, sy); if (d !== null && d < bd) { bd = d; bast = h; } }
    return bast;
  }
  // Kristina och Karin på den levande kartan, och Kristina när hon själv är den man spelar (varld.js _kristina, förspelet efter Åsunden)
  function kvinnaVid(sx, sy) {
    const Lv = V.Levande, ut = [], K = V.Varld && V.Varld._kristina; let bast = null, bd = 1e9;
    if (K && K.vis) ut.push({ u: K, d: { id: 'kristina' } });
    if (Lv && Lv.figs) for (const f of Lv.figs) if (f.u && f.u.vis && f.syns) ut.push(f);
    for (const f of ut) { const u = f.u, d = traff(u.x, u.z, 0.62 * 1.4 * (u.sc || 1), sx, sy); if (d !== null && d < bd) { bd = d; bast = f; } }
    return bast;
  }
  function reagera(h) {
    h._rkT = performance.now(); const id = valj(h.sort, h.rang || 0), r = R[id];
    h._rk = { id, t0: U.uTime.value }; sistaId[h.sort] = { id, t: performance.now() };
    const f = h._fig; if (f && f.vandra) f.vandra.vila = Math.max(f.vandra.vila || 0, r.dur + 0.3);          // personen stannar medan hon gör det
    if (LJUD[id]) try { LJUD[id](); } catch (e) { /* inget ljud */ }
    return id;
  }
  // Kristina Gyllenstierna ledde försvaret av Stockholm 1520: hon pekar ut över muren. Karin Månsdotter: en lugn nigning (egen; "lugn, ödmjuk", en. Wikipedia).
  const KVINNA = { kristina: ['peka', 'niga'], karin: ['niga', 'vinka'] };
  function kvinna(f) {
    const L = KVINNA[f.d.id] || ['niga'], k = tryckT[f.d.id] || (tryckT[f.d.id] = { i: -1, t: [] }); k.i = (k.i + 1) % L.length;
    const typ = L[k.i], t = U.uTime.value; f.u.peta = { t0: t, typ, hand: 1, hopp: false, dur: typ === 'peka' ? 2.6 : typ === 'niga' ? 1.8 : 2.0, egen: 1 };
    if (f.vandra) f.vandra.vila = Math.max(f.vandra.vila || 0, 2.8);
    const Lj0 = Lj(); if (Lj0) { const t1 = nu(); if (typ === 'peka') { Lj0.ton(523, t1 + 0.3, 0.25, 'triangle', 0.03); Lj0.ton(659, t1 + 0.5, 0.35, 'triangle', 0.03); } else if (Lj0.sus) Lj0.sus(t1 + 0.2, 0.5, 900, 1400, 0.035, 0.8); }
  }
  if (F && F.peta) {
    const fp0 = F.peta;
    F.peta = function (u, P) {
      const r = u.peta; if (!r || !r.egen || r.typ === 'vinka') return fp0.call(this, u, P);
      const a = U.uTime.value - r.t0; if (a < 0 || a > r.dur) { u.peta = null; return; }
      const w = ease(a / 0.3) * ease((r.dur - a) / 0.45), cam = Scene.camera.position;
      const mot = runt(Math.atan2(cam.x - u.x, cam.z - u.z) - u.ang), star = !u.gar && u.amp < 0.3;
      const k0 = P.bK || 0, y0 = P.yaw * k0, l0 = P.lean * k0, h0 = P.huvud * k0;
      let yT = star ? clamp(mot, -2.0, 2.0) * 0.9 : y0, lT = l0, hT = clamp(runt(mot - yT), -1.0, 1.0);
      if (r.typ === 'niga') { lT = 0.16 * sin(PI * clamp((a - 0.25) / 1.1, 0, 1)); P.hopp = -0.05 * sin(PI * clamp((a - 0.25) / 1.1, 0, 1)) * w; }
      if (r.typ === 'peka') { yT = star ? clamp(mot, -2.0, 2.0) * 0.45 : y0; hT = clamp(runt(mot - yT), -1.0, 1.0) * 0.4; lT = 0.06;
        const b0 = P.bR || 0; P.R[0] = lerp(b0 > 0.001 ? P.R[0] : -1.6, -1.6, w); P.R[1] = lerp(b0 > 0.001 ? P.R[1] : 0.25, 0.25, w); P.R[2] = lerp(b0 > 0.001 ? P.R[2] : 1.0, 1.0, w); P.bR = b0 + (1 - b0) * w; }
      if (r.fiende) {          // kronans fiender (Johannes 2026-11-30: "inte så fredligt inställda")
        const arm = (A, x, y, z, bk) => { const b0 = P[bk] || 0; A[0] = lerp(b0 > 0.001 ? A[0] : x, x, w); A[1] = lerp(b0 > 0.001 ? A[1] : y, y, w); A[2] = lerp(b0 > 0.001 ? A[2] : z, z, w); P[bk] = b0 + (1 - b0) * w; };
        if (r.typ === 'hota') { arm(P.R, -2.45 + 0.4 * sin(a * 15), 0.85, 0.97, 'bR'); lT = 0.1; P.stance = Math.max(P.stance || 0, w); }          // vapnet upp mot en, och det skakar
        else if (r.typ === 'forsvar') { arm(P.R, -1.35, 0.12, 1.0, 'bR'); arm(P.L, -1.15, -0.12, 0.95, 'bL'); lT = 0.16; P.stance = Math.max(P.stance || 0, w); }          // sänker piken, foten bakåt
        else if (r.typ === 'nave') { arm(P.R, -1.95 + 0.45 * sin(a * 16), 0.9, 0.85, 'bR'); arm(P.L, -0.5, -0.5, 0.9, 'bL'); lT = 0.08; if (a < 1.1) P.hopp = 0.03 * Math.abs(sin(a * PI * 2.6)) * w; }          // knuten näve och stampar
        else if (r.typ === 'hana') { const v = clamp((a - 1.0) / 0.5, 0, 1); arm(P.L, -1.3 + 0.35 * sin(a * 12) * (1 - v), -0.6, 0.92, 'bL'); if (star) yT = lerp(clamp(mot, -2.0, 2.0) * 0.9, runt(mot + PI) * 0.75, ease(v)); hT = clamp(runt(mot - yT), -1.0, 1.0) * (1 - v) - 0.3 * v; lT = -0.06; }          // viftar bort en och vänder ryggen till
      }
      P.bK = 1; P.yaw = lerp(y0, yT, w); P.lean = lerp(l0, lT, w); P.huvud = lerp(h0, hT, w);
    };
  }
  // ---- kronans fiender: danskar och ryssar, fiendens härar på den levande kartan och fienden i slagen (varld.js W._fi) ----
  const FIENDE_HAR = /^h(Dansk|Rysk|Dacke|Klubbor|Polsk3|Polsk5|Karl)$/;          // hKarl: hertig Karls här är fiende i Sigismunds värld (den enda där den finns)
  function fiende(u) {
    if (u.typ === 'dansk' || u.typ === 'rysk') return true;
    const Lv = V.Levande; if (Lv && Lv.figs) for (const f of Lv.figs) if (f.us && FIENDE_HAR.test(f.d.id) && f.us.indexOf(u) >= 0) return true;
    const fi = V.Varld && V.Varld._fi ? V.Varld._fi() : null; return !!(fi && fi.indexOf(u) >= 0);
  }
  const FTYP = ['hota', 'forsvar', 'nave', 'hana'];
  let fiI = -1;
  function fientlig(u) {
    fiI = (fiI + 1) % FTYP.length; const typ = FTYP[fiI], t = U.uTime.value;
    u.peta = { t0: t, typ, hand: 1, hopp: false, dur: typ === 'hana' ? 2.6 : typ === 'forsvar' ? 2.2 : 2.0, egen: 1, fiende: 1 };
    const L = Lj(); if (!L) return; const t1 = nu();
    if (typ === 'hota') { L.ton(150, t1 + 0.05, 0.25, 'sawtooth', 0.03, 110); if (L.sus) L.sus(t1 + 0.25, 0.2, 4200, 2600, 0.04, 5); L.ton(1900, t1 + 0.3, 0.3, 'triangle', 0.02); }
    else if (typ === 'forsvar') { if (L.sus) L.sus(t1 + 0.1, 0.35, 3000, 1500, 0.05, 3); L.ton(120, t1 + 0.15, 0.15, 'triangle', 0.08, 80); }
    else if (typ === 'nave') { for (let k = 0; k < 3; k++) L.ton(95, t1 + 0.1 + k * 0.38, 0.12, 'triangle', 0.12, 60); L.ton(140, t1 + 0.05, 0.3, 'sawtooth', 0.025, 100); }
    else { L.ton(330, t1 + 0.1, 0.16, 'square', 0.02, 300); L.ton(262, t1 + 0.32, 0.22, 'square', 0.02, 240); }
  }

  // ---- trycket: före allt annat i peta.js ----
  function far() {
    const I = V.Intro, G = V.Game;
    if (V.tyst || (I && (I.aktiv || I.ifilm || I.tar)) || Scene.cam.locked) return false;
    if (G && G.s && G.skede && G.skede() === 'strid') return false;
    return true;
  }
  const sistaId = {};
  const Pt = V.Peta, tryck0 = Pt.tryck;
  Pt.tryck = function (sx, sy) {
    try {
      if (far()) {
        const h = figurVid(sx, sy); if (h) { if (!(h._rkT && performance.now() - h._rkT < 300)) reagera(h); return 'hjalte'; }          // main.js kan redan ha tagit trycket (klick nedan)
        const f = kvinnaVid(sx, sy); if (f) { kvinna(f); return 'hjalte'; }
      }
    } catch (e) { console.warn('hjaltepeta', e); }
    const r = tryck0.call(this, sx, sy);
    if (r === 'gubbe') try { const t = U.uTime.value; for (const u of F.units) if (u.peta && u.peta.t0 === t && !u.peta.egen && fiende(u)) { fientlig(u); break; } } catch (e) { console.warn('hjaltepeta', e); }          // peta.js valde en gubbe: är det en fiende gör han något annat än att vinka
    return r;
  };

  // ---- regentens sida (ui.js _kungFig): samma gubbe i en egen ruta gör samma sak, och ett tryck på honom där ger nästa ----
  V.HjaltePeta = {
    R, VEM, reagera, figurVid,
    klick(h) { if (h && h.g && !(h._rkT && performance.now() - h._rkT < 300)) reagera(h); },          // main.js: ett tryck på kungen (dubbeltryck öppnar hans sida) _stall: stall,
    ruta(g, sort, rang) {
      g._ruta = 1; const s = sistaId[sort], t00 = performance.now();
      let rk = s && t00 - s.t < 1500 ? { id: s.id, t0: t00 / 1000 + 0.35 } : null;          // trycket på kartan öppnade sidan: han gör samma sak här
      if (!rk) { const id = valj(sort, rang); rk = { id, t0: t00 / 1000 + 0.5 }; setTimeout(() => { if (LJUD[id]) try { LJUD[id](); } catch (e) { /* inget */ } }, 500); }
      return {
        steg() { if (!rk) return; const d = g.userData; if (d.svH) d.svH.visible = false; if (!stall(g, rk, performance.now() / 1000, true, null, g.rotation.y)) rk = null; },
        get rk() { return rk; },
        nasta() { const id = valj(sort, rang); rk = { id, t0: performance.now() / 1000 }; if (LJUD[id]) try { LJUD[id](); } catch (e) { /* inget */ } }
      };
    }
  };
})();
