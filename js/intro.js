// Introt: Stockholms blodbad, flykten från Räfsnäs till Dalarna och skidfärden mot Norge.
// En kort film (Hoppa över finns i hörnet). Spelaren får trycka, men kan inte stoppa det som sker.
// Varje rad bygger på docs/historia.md.
(function () {
  'use strict';
  const V = window.VASA, Geo = V.Geo, R = V.Rike, Scene = V.Scene, Fx = V.Fx, Folk = V.Folk, B = V.Bygge;
  let UI, L, waits = [], hooks = [], temp = [], tempM = [], regn = false, aka = null, tid = 0;
  const vanta = s => new Promise(r => waits.push({ t: s, r }));
  // Filmernas kamera står längre ut (Johannes 2026-11-28: "Alla cutscenes nu var väldigt inzoomade"): avståndet blir en och en halv gång så långt, högst spelets vanliga utsikt (30).
  const filmD = d => Math.max(d, Math.min(30, d * 1.5));
  // Testversionen av Gustavs resa från Räfsnäs (Johannes 2026-11-29: "jag måste ju se det först och testspela det"): alla sex förslagen på en gång, bara med
  // ?prov=resa. Den vanliga sidan och ?granskning är som förut tills han har valt. Sägnerna efter docs/historia.md (flykten) och, för hölasset, "History of
  // Sweden" på runeberg.org (hisweden, s. 110–111) och sv. Wikipedia, Isala: Sven Elfsson döljer honom i ett lass, knektarna sticker i det med spjut och
  // sårar honom i benet, blodet droppar i snön och Sven skär sin häst i foten och pekar på den när de frågar.
  const PROV = /[?&]prov=resa(&|$)/.test(location.search), PRF = {};
  function provFig(id, sort) { if (!PRF[id]) PRF[id] = figur(sort); PRF[id].g.visible = true; return PRF[id]; }
  function provDolj() { for (const id in PRF) PRF[id].g.visible = false; }
  function utanRyttare(h, x, z, ang, fart, dt) { h.place(x, z, ang, fart, tid, dt, false, false); const d = h.g.userData; if (d.kropp) d.kropp.visible = false; if (d.ring) d.ring.visible = false; }
  const musikIgen = () => { if (V.Musik) V.Musik.satt(V.Game.s.ljud !== false && V.Game.s.musik !== false); };
  const text = (t, sagen) => UI.film.text(t, sagen), plats = t => UI.film.plats(t);
  function gubbar(n, cx, cz, slag, rad) { const list = []; for (let k = 0; k < n; k++) { const a = Math.random() * 6.283, d = 0.5 + Math.random() * (rad || 2); const u = Folk.add(cx + Math.cos(a) * d, cz + Math.sin(a) * d * 0.8, slag); list.push(u); temp.push(u); } return list; }
  let skyltar = [], stader = [], dolda = [];          // dolda: världens figurer som inte ska synas i en scen (danskarna i Uppsala under isen 1520), tillbaka i rensa()          // stader: städer byggda för en scen (filmstad.js), rivs i rensa()
  function rensa() { dolda.forEach(u => { u.vis = true; }); dolda = []; stader.forEach(s => s.bort()); stader = []; temp.forEach(u => Folk.remove(u)); temp = []; tempM.forEach(m => Scene.scene.remove(m)); tempM = []; skyltar.forEach(s => s.e.remove()); skyltar = []; }
  // En namnskylt över någon i en scen, så att man ser vem det är. var_() ger platsen ({ x, z }) varje bildruta, h är höjden över marken.
  function skylt(t, var_, h) {
    const e = document.createElement('div'), film = document.getElementById('film'); e.className = 'filmnamn'; e.textContent = t; e.style.display = 'none'; film.insertBefore(e, document.getElementById('film-svart'));
    const s = { e, var_, h: h || 1.6, bort() { e.remove(); skyltar = skyltar.filter(q => q !== s); } }; skyltar.push(s); return s;
  }

  // Släden som Sten Sture kördes hem i, februari 1520
  function slade() {
    const mb = new V.MB(); mb.snow = 0;
    for (const s of [-1, 1]) { mb.box(s * 0.17, 0, 0, 0.035, 0.04, 1.05, '#5d4a38'); mb.push().move(s * 0.17, 0.02, 0.55).rotX(-0.6); mb.box(0, 0, 0, 0.035, 0.04, 0.2, '#5d4a38'); mb.pop(); mb.box(s * 0.15, 0.3, 0.72, 0.022, 0.022, 0.66, '#5d4a38'); }      // medar och skaklar
    mb.box(0, 0.09, -0.03, 0.44, 0.05, 0.9, '#8a6a44', { low: '#6b5030' }); mb.box(0, 0.14, -0.46, 0.44, 0.24, 0.05, '#8a6a44', { low: '#6b5030' });                    // flak och ryggstöd
    mb.box(0, 0.14, 0.03, 0.36, 0.12, 0.7, '#2f4f8a', { low: '#223c6c' });                                                                                       // den sårade under sin blå mantel
    mb.blob(0, 0.31, -0.3, 0.085, 0.085, 0.085, '#e2b48e', { snow: 0 }); mb.blob(0, 0.34, -0.34, 0.09, 0.07, 0.075, '#6a4a2a', { snow: 0 });
    return B.mesh(mb);
  }
  // Spelaren trycker, och den som scenen handlar om rör sig. Löfte som blir klart när den är framme.
  // o.satt(a, v, t, dt) flyttar något annat än hjälten (ett skepp, en släde, en man till fots). o.kd = kamerans avstånd.
  function akFard(pts, d0, d1, fartX, knapp, rad, o) {
    return new Promise(res => {
      o = o || {}; aka = { pts, d: d0, d0, d1, v: 0, fartX: fartX || 1, res, stilla: 0, rad: rad || 'Tryck för att åka', satt: o.satt, kd: o.kd || 19, sikt: o.sikt || null, ljud: o.ljud, ork: 1, rader: o.rader || null, radNr: 0, radT: 0 };
      UI.film.text(aka.rad); UI.film.knapp(knapp || 'Åk', () => I.tar && I.tar());
      I.tar = () => { if (!aka) return; aka.v = Math.min(3.4, aka.v + 0.8); aka.stilla = 0; L.spela(aka.ljud || (V.Gustav.sno === false ? 'hov' : 'skida')); };
    });
  }
  const MELLAN = 100;          // så många sekunders spelande måste det gå mellan två scener (120 fram till 2026-11-26, sänkt när produktionen höjdes och stegen kom tätare)
  let autoT = 0, GE = null;
  // Gustav Eriksson som han ser ut i sin egen värld, till fots. I förspelet är hjälten Sten Sture, så scenerna om Gustav har en egen figur.
  // Erik XIV i sina scener: först i hertigens dräkt, sedan krönt
  let EE = null;
  function erikE(kung) { if (!EE) { EE = Object.create(V.Gustav); EE.init(Scene.scene, 'erik'); } EE.klad(kung ? 'Kung' : 'Hertig'); EE.g.visible = true; EE.utanRing = false; return EE; }
  // Johan III i sina scener, krönt
  let JE = null;
  function johanE() { if (!JE) { JE = Object.create(V.Gustav); JE.init(Scene.scene, 'johan'); } JE.klad('Kung'); JE.g.visible = true; JE.utanRing = false; return JE; }
  // Hertig Karl i scenerna (samma dräkt som på kartan)
  let KE = null;
  function karlE(kung) { if (!KE) { KE = Object.create(V.Gustav); KE.init(Scene.scene, 'karl'); } KE.klad(kung ? 'Kung' : 'Hertig'); KE.g.visible = true; KE.utanRing = false; return KE; }
  // Sigismund i sina scener, krönt
  let SE = null;
  function sigE() { if (!SE) { SE = Object.create(V.Gustav); SE.init(Scene.scene, 'sigismund'); } SE.klad('Kung'); SE.g.visible = true; SE.utanRing = false; return SE; }
  // En öppen plats mitt i en ort (torget, eller den största fria ytan nära mitten), för scener i orter som inte har en egen stadsplan.
  // T.S är ortens rutnät från gator.js (allt som är ritat där), så att ingen ställs i ett hus.
  function torgVid(id) {
    const p = R.P[id], t = V.Varld.tomt && V.Varld.tomt[id], S = V.Gator && V.Gator.ort(id);
    let x = p.x, z = p.z; if (t && t._plan) { x = p.x + t._plan.torg.x * B.K; z = p.z + t._plan.torg.z * B.K; }
    if (S) { const { n, x0, z0, dist } = S.g, C = V.Filmstad.sok.C; let bv = -1e9; for (let j = 0; j < n; j += 2) for (let i = 0; i < n; i += 2) { const qx = x0 + (i + 0.5) * C, qz = z0 + (j + 0.5) * C, d = Math.hypot(qx - x, qz - z); if (d > 3.5) continue; const v = Math.min(dist[j * n + i], 14) - d * 2.2; if (v > bv) { bv = v; p._t = [qx, qz]; } } if (p._t) { x = p._t[0]; z = p._t[1]; } }
    return { x, z, S };
  }
  // Kartans hjälte och bud hör inte hemma i scenen (de står ofta just där scenen spelas). Ger en funktion som tar tillbaka dem.
  function utanHjalte() { const H = V.Gustav, Bu = V.Bud, h = H.g && H.g.visible, b = Bu.g && Bu.g.visible, d = () => { if (H.g) H.g.visible = false; if (Bu.g) Bu.g.visible = false; }; d(); hooks.push(d); return () => { hooks = hooks.filter(q => q !== d); if (H.g) H.g.visible = h; if (Bu.g) Bu.g.visible = b; }; }
  function fritt(T, x, z) { return !T.S || V.Filmstad.sok.ledig(T.S, x, z); }
  function gustavE() { if (!GE) { GE = Object.create(V.Gustav); GE.init(Scene.scene, 'gustav'); } GE.g.visible = true; GE.utanRing = false; return GE; }
  // ---- Gustavs sista tid, 1560 (Johannes 2026-11-28: "jag vill ha ett epic avslut ... man fick inte se hans sista Tal i Stockholm") ----
  // Rikssalen och kungens kammare är en liten teaterscen vid slottet: golv, bakvägg och korta sidoväggar men inget tak, så att man ser in
  // och ingen står i ett hus. Salen ställs där det är fritt nära slottet, helst söder om det så att slottet står bakom. Varje rad bygger på
  // docs/historia.md (Gustavs sista tid 1560). Salen räknas inte av gångbarheten (hinderEj): figurerna ställs ut för hand.
  let GG = null, MG = null, KB = null;
  let HA = null;          // hästar utan ryttare i begravningståget 1560 (budets modell, ryttaren dold)
  function hastar(n) { if (!HA) HA = []; while (HA.length < n) { const h = Object.create(V.Gustav); h.init(Scene.scene, 'bud'); h.utanRing = true; HA.push(h); } HA.forEach((h, i) => { h.g.visible = i < n; }); return HA.slice(0, n); }
  function utanRyttare(h, x, z, ang, fart, dt) { h.place(x, z, ang, fart, tid, dt, false, false); const d = h.g.userData; d.kropp.visible = false; if (d.ring) d.ring.visible = false; }
  function gamleE(kung) { if (!GG) { GG = Object.create(V.Gustav); GG.init(Scene.scene, 'gamle'); } GG.klad(kung ? 'Kung' : 'Hövitsman'); GG.g.visible = true; GG.utanRing = true; GG.g.rotation.order = 'XYZ'; GG.g.rotation.x = 0; return GG; }
  function hertigE(e, sort) { if (!e) { e = Object.create(V.Gustav); e.init(Scene.scene, sort); } e.klad('Hertig'); e.g.visible = true; e.utanRing = true; return e; }
  // En fri plats för salen (W bred, Dj djup) nära slottet i orten id. Annars torget.
  function salPlats(id, W, Dj, o) {          // o.ref: leta kring en annan punkt än slottet; o.sikt: så långt söderut, mot kameran, som ska vara nästan fritt
    const p = R.P[id], st = V.Varld.tomt && V.Varld.tomt[id], K = B.K, H = V.Hinder;
    const bx = st && st.borgPos ? p.x + st.borgPos[0] * K : p.x, bz = st && st.borgPos ? p.z + st.borgPos[1] * K : p.z; const rx = o && o.ref ? o.ref[0] : bx, rz = o && o.ref ? o.ref[1] : bz, sk = (o && o.sikt) || 0;
    if (H && H.fri) {
      // ett rutnät över området (fritt eller inte), och en summatabell så att varje rektangel prövas med fyra uppslag
      const C = 0.17, R0 = 10, n = Math.ceil(2 * R0 / C) + 1, x0 = rx - R0, zz0 = rz - R0, S = new Int32Array((n + 1) * (n + 1));
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = x0 + i * C, z = zz0 + j * C, upp = H.fri(x, z, 0.08) && !H.vatten(x, z) && Geo.sdAt(x, z) > 0.3 ? 0 : 1; S[(j + 1) * (n + 1) + i + 1] = upp + S[j * (n + 1) + i + 1] + S[(j + 1) * (n + 1) + i] - S[j * (n + 1) + i]; }
      const upptaget = (xa, za, xb, zb) => { const i0 = Math.max(0, Math.floor((xa - x0) / C)), j0 = Math.max(0, Math.floor((za - zz0) / C)), i1 = Math.min(n - 1, Math.ceil((xb - x0) / C)), j1 = Math.min(n - 1, Math.ceil((zb - zz0) / C)); return S[(j1 + 1) * (n + 1) + i1 + 1] - S[j0 * (n + 1) + i1 + 1] - S[(j1 + 1) * (n + 1) + i0] + S[j0 * (n + 1) + i0]; };
      const utanfor = (cx, cz) => { const nx = Math.max(cx - W / 2, Math.min(cx + W / 2, bx)), nz = Math.max(cz - Dj / 2, Math.min(cz + Dj / 2, bz)); return !st || !st.borgPos || Math.hypot(nx - bx, nz - bz) > 2.6; };          // inte inne på borggården
      const synlig = (cx, cz) => !sk || upptaget(cx - W / 2, cz + Dj / 2, cx + W / 2, cz + Dj / 2 + sk) <= Math.ceil(W / C) * Math.ceil(sk / C) * 0.1;          // söderut mot kameran står nästan inga hus
      let bast = null, bv = 1e9;
      for (let cz = rz - 8; cz <= rz + 8; cz += 0.2) for (let cx = rx - 8; cx <= rx + 8; cx += 0.2) { const v = Math.hypot(cx - rx, cz - rz) + (cz < rz ? 6 : 0); if (v < bv && utanfor(cx, cz) && !upptaget(cx - W / 2, cz - Dj / 2, cx + W / 2, cz + Dj / 2) && synlig(cx, cz)) { bv = v; bast = { x: cx, z: cz }; } }
      if (bast) return { x: bast.x, z: bast.z, W, D: Dj };
    }
    return null;
  }
  // Kameran går först till slottet bakom svart, så att stadens hus där är ritade och gångbarheten ser dem, sedan letas platsen upp.
  // Storlekarna prövas i tur och ordning, den största först. Finns ingen plats blir det torget med den minsta.
  async function salVid(id, storlekar) {
    const p = R.P[id], st = V.Varld.tomt && V.Varld.tomt[id], K = B.K, bx = st && st.borgPos ? p.x + st.borgPos[0] * K : p.x, bz = st && st.borgPos ? p.z + st.borgPos[1] * K : p.z;
    UI.film.svart(1, 0); Scene.jump(bx, bz + 3.5, filmD(11)); await vanta(0.6); try { if (V.Hinder && V.Hinder.prov) { V.Hinder.nollstall(); V.Hinder.prov({ sikt: false }); } } catch (e) { /* utan gångbarhet blir det torget */ }          // börja om och samla in allt som är ritat runt slottet just nu, så att inga gamla rutor säger fritt där ett hus står
    for (const [W, Dj] of storlekar) { const q = salPlats(id, W, Dj); if (q) return q; }
    const [W, Dj] = storlekar[storlekar.length - 1], T = torgVid(id); return { x: T.x, z: T.z, W, D: Dj };
  }
  // Salen: golv, bakvägg med två fönster, korta sidoväggar. tron = podiet, tronen och tygstycket med tronhimmel; annars sängen (se sang()).
  // Svar: golvets höjd, så att figurerna står på golvet.
  function salBygg(q, tron) {
    const W = q.W, Dj = q.D, z0 = -Dj / 2, STEN = '#ddd5c5', STEN2 = '#b3a994', TRA = '#8a6a44', TRA2 = '#5f4a32', ROD = '#8a1f24', ROD2 = '#641519', GULD = '#e8c040';
    let g0 = 1e9, g1 = -1e9; for (let z = q.z - Dj / 2; z <= q.z + Dj / 2 + 1e-6; z += 0.25) for (let x = q.x - W / 2; x <= q.x + W / 2 + 1e-6; x += 0.25) { const h = Geo.groundAt(x, z); g0 = Math.min(g0, h); g1 = Math.max(g1, h); }
    const yG = g1 + 0.03, mb = new V.MB(); mb.snow = 0;
    mb.box(0, g0 - 0.06 - yG, 0, W + 0.3, yG - g0 + 0.06, Dj + 0.06, TRA, { low: TRA2 });                                       // golvet, ovanpå marken
    for (let k = -3; k <= 3; k++) mb.box(k * W / 7, -0.004, 0, 0.012, 0.006, Dj, TRA2);                                       // golvplankorna
    if (tron) mb.box(0, 0, 0.12, W * 0.4, 0.008, Dj - 0.45, ROD, { low: ROD2 });                                              // mattan mitt i salen
    mb.box(0, g0 - 0.06 - yG, z0 - 0.06, W + 0.5, 1.6 + yG - g0, 0.14, STEN, { low: STEN2, top: '#c9c0ae' });                // bakväggen
    for (const s of [-1, 1]) mb.box(s * (W / 2 + 0.16), g0 - 0.06 - yG, z0 + Dj * 0.17, 0.14, 1.25 + yG - g0, Dj * 0.34 + 0.14, STEN, { low: STEN2 });      // korta sidoväggar, så att man ser in i salen
    for (const s of [-1, 1]) { mb.box(s * W * 0.33, 0.62, z0 + 0.012, 0.36, 0.56, 0.02, '#4a3a2a'); mb.box(s * W * 0.33, 0.65, z0 + 0.02, 0.28, 0.48, 0.02, '#a9c0d6'); mb.box(s * W * 0.33, 0.65, z0 + 0.03, 0.02, 0.48, 0.02, '#4a3a2a'); }      // två fönster
    if (tron) {
      mb.box(0, 0, z0 + 0.36, 1.1, 0.07, 0.66, ROD, { low: ROD2 });                                                            // podiet
      mb.box(0, 0.12, z0 + 0.02, 0.86, 1.18, 0.02, ROD, { low: ROD2 });                                                        // tygstycket bakom tronen
      mb.box(0, 1.3, z0 + 0.2, 0.98, 0.07, 0.4, ROD, { low: ROD2 }); for (let k = -4; k <= 4; k++) mb.box(k * 0.11, 1.24, z0 + 0.4, 0.05, 0.06, 0.02, GULD);      // tronhimlen med guldfransar
    }
    const m = B.mesh(mb); m.position.set(q.x, yG, q.z); m.userData.hinderEj = true; Scene.scene.add(m); tempM.push(m);
    if (tron) { const t = new V.MB(); t.snow = 0; t.box(0, 0, 0, 0.5, 0.42, 0.42, '#6b4a2c', { low: '#4f3620' }); t.box(0, 0.42, 0.01, 0.46, 0.05, 0.4, ROD); t.box(0, 0.42, -0.19, 0.5, 0.62, 0.06, '#6b4a2c', { low: '#4f3620' }); t.box(0, 0.5, -0.155, 0.38, 0.46, 0.02, ROD); for (const s of [-1, 1]) t.cyl(s * 0.22, 1.04, -0.19, 0.045, 0.045, 0.06, 8, GULD);          // tronen
      const tm = B.mesh(t); tm.position.set(q.x, yG + 0.07, q.z + z0 + 0.36); tm.userData.hinderEj = true; Scene.scene.add(tm); tempM.push(tm); }
    return yG;
  }
  // Kungens säng i kammaren: längs bakväggen, huvudet åt väster (vänster i bild). Svar: sängens nät.
  function sang(x, z, y) {
    const mb = new V.MB(), TRA = '#5f4630', TRA2 = '#45321f'; mb.snow = 0;
    mb.box(0, 0, 0, 1.95, 0.34, 0.86, TRA, { low: TRA2 }); mb.box(0.02, 0.34, 0, 1.86, 0.08, 0.8, '#efe9dc');                 // sängen och lakanet
    mb.blob(0.44, 0.5, 0, 0.62, 0.26, 0.44, '#8a1f24', { low: '#641519', top: '#a3313a', snow: 0 }); mb.blob(-0.14, 0.5, 0, 0.09, 0.22, 0.43, '#f2eee2', { snow: 0 });      // täcket över benen, med lakanet vikt över kanten
    mb.box(-0.8, 0.4, 0, 0.26, 0.1, 0.6, '#f6f2e8');                                                                           // kudden
    mb.box(-0.99, 0, 0, 0.08, 1.15, 0.9, TRA, { low: TRA2 }); mb.box(0.99, 0, 0, 0.08, 0.6, 0.9, TRA, { low: TRA2 });          // gavlarna
    for (const s of [-1, 1]) { mb.cyl(-0.99, 1.15, s * 0.42, 0.045, 0.045, 0.08, 6, '#e8c040'); }
    const m = B.mesh(mb); m.position.set(x, y, z); m.userData.hinderEj = true; Scene.scene.add(m); tempM.push(m); return m;
  }
  // Ett ljus på en stake (kammaren på natten)
  function ljus(x, z, y) { const mb = new V.MB(); mb.snow = 0; mb.cyl(0, 0, 0, 0.07, 0.05, 0.36, 6, '#6b4a2c'); mb.cyl(0, 0.36, 0, 0.08, 0.08, 0.02, 8, '#d9b030'); mb.cyl(0, 0.38, 0, 0.025, 0.025, 0.14, 6, '#f6f2e8'); mb.blob(0, 0.56, 0, 0.025, 0.045, 0.025, '#ffd27a', { snow: 0 }); const m = B.mesh(mb); m.position.set(x, y, z); m.userData.hinderEj = true; Scene.scene.add(m); tempM.push(m); return m; }
  // Kungen sitter på tronen: låren fram, kroppen ner på sitsen (efter place, varje bildruta)
  function sitt(e) { const d = e.g.userData; d.kropp.position.y = -0.14; d.benV.rotation.x = d.benH.rotation.x = -1.2; d.armV.rotation.set(-0.7, 0, 0.12); d.armH.rotation.set(-0.7, 0, -0.12); }
  // Armarna utsträckta framåt och uppåt (välsignelsen)
  function armarUpp(e, f) { const d = e.g.userData; d.armV.rotation.set(-2.1 * f, 0, 0.35 * f + 0.1); d.armH.rotation.set(-2.1 * f, 0, -0.35 * f - 0.1); }
  // Huvudet sjunker (gråt), eller böjer sig fram (bugar, knäfaller)
  function huvud(e, a) { e.g.userData.huvud.rotation.x = a; }
  function bugar(e, a) { const d = e.g.userData; d.kropp.rotation.x = a; d.kropp.position.y = -Math.max(0, a - 0.3) * 0.25; }
  // Kungen ligger i sängen: på rygg, huvudet mot kudden (väster), y = madrassens höjd
  function ligg(e, x, z, y, dt) { e.place(x, z, Math.PI / 2, 0, tid, dt, false, true); e.g.rotation.order = 'YXZ'; e.g.rotation.y = Math.PI / 2; e.g.rotation.x = -Math.PI / 2; e.g.position.set(x, y + 0.16, z); const d = e.g.userData; d.armV.rotation.set(0, 0, 0.08); d.armH.rotation.set(0, 0, -0.08); }
  // En gubbe går till en plats på golvet (folkets figurer). Löfte som blir klart när den är framme.
  function ga(u, x, z, sek, ang) { return new Promise(res => { const x0 = u.x, z0 = u.z; let t = 0; u.gar = true; u.ang = Math.atan2(x - x0, z - z0); const h = dt => { t += dt; const f = Math.min(1, t / sek); u.x = x0 + (x - x0) * f; u.z = z0 + (z - z0) * f; if (f >= 1) { u.gar = false; if (ang !== undefined) u.ang = ang; hooks = hooks.filter(q => q !== h); res(); } }; hooks.push(h); }); }
  // Skriver texten bokstav för bokstav i filmens rad, på ett pergament. Löfte som blir klart när den är skriven.
  function skriv(t, sek) {
    return new Promise(res => {
      UI.film.text('<span style="display:inline-block;min-width:12em;padding:.5em 1.1em;background:#f1e4c4;color:#3a2a1a;border:1px solid #b08a4a;border-radius:3px;font-style:italic;text-shadow:none;box-shadow:0 2px 10px rgba(0,0,0,.35)">&nbsp;</span>');
      const sp = document.querySelector('#film-text span'); let n = 0, acc = 0; const per = sek / t.length;
      const h = dt => { acc += dt; while (acc > per && n < t.length) { acc -= per; n++; } if (sp) sp.textContent = t.slice(0, n) || ' '; if (n >= t.length) { hooks = hooks.filter(q => q !== h); res(); } }; hooks.push(h);
    });
  }
  // Spelaren trycker n gånger på knappen (eller väntar ut tiden). vid(k) körs för varje tryck. Löfte som blir klart när det är gjort.
  function tryckN(knapp, n, vid, sek) {
    return new Promise(res => {
      let k = 0, klar = false; const slut = () => { if (klar) return; klar = true; UI.film.knapp(null); I.tar = null; res(k); };
      const b = UI.film.knapp(knapp, () => I.tar && I.tar()), pips = n > 1 && b ? document.createElement('span') : null;          // prickar under knappen: hur många tryck som är kvar
      if (pips) { pips.className = 'knapp-pips'; pips.innerHTML = '<i></i>'.repeat(n); b.appendChild(pips); }
      I.tar = () => { if (klar) return; k++; vid(k); if (pips && pips.children[k - 1]) pips.children[k - 1].classList.add('full'); if (k >= n) slut(); }; vanta(sek || 20).then(slut);
    });
  }
  // Hoppa över: en diskret knapp i hörnet medan en film går (Johannes 2026-11-28). Filmen spolas fram bakom svart, så att spelet
  // hamnar i samma läge som om den hade spelats klart.
  let hoppEl = null;
  function hoppKnapp() {
    const syns = (I.aktiv || I.ifilm) && !I.hoppar;
    if (!hoppEl) { if (!syns) return; const film = document.getElementById('film'); if (!film) return; hoppEl = document.createElement('button'); hoppEl.className = 'hoppa'; hoppEl.textContent = 'Hoppa över ▸▸';
      hoppEl.style.cssText = 'position:absolute;right:18px;top:calc(env(safe-area-inset-top,0px) + 14px);z-index:60;padding:6px 14px;font:14px Georgia,serif;color:#f6ecd6;background:rgba(30,20,12,.55);border:1px solid rgba(232,192,64,.55);border-radius:16px;cursor:pointer;pointer-events:auto;opacity:.75';
      hoppEl.addEventListener('pointerdown', ev => { ev.stopPropagation(); ev.preventDefault(); I.hoppa(); }); film.appendChild(hoppEl); }
    const d = syns ? '' : 'none'; if (hoppEl.style.display !== d) hoppEl.style.display = d;
  }
  // ---- Stockholms blodbad, november 1520 (Johannes 2026-11-28: "Ja, ta tillbaka blodbadsfilmen") ----------------------------
  // Kort och stilla: kröningen, portarna som stängs, torget och bålet. Varje rad står i docs/historia.md (Stockholms blodbad).
  // Ingen ordning eller räkning hittas på: bara att biskoparna dog först, att Gustavs far var bland adelsmännen och att bödeln räknade 82.
  // Spelaren kan trycka, men det som sker går inte att stoppa: ett tryck ger bara ett dovt slag.
  let KR = null, TR = null;
  function figur(sort) { const e = Object.create(V.Gustav); e.init(Scene.scene, sort); e.utanRing = true; return e; }
  // Blodbadet utan bilder: samma rader och samma räkning på svart. Används bara om blodbad() går sönder (se I.film). Raderna ska vara desamma som i blodbad().
  async function blodbadText() {
    hooks = []; waits = []; rensa(); I.tar = null; UI.film.svart(1, 0.4); text(''); plats(''); await vanta(0.8);
    const R2 = [['Stockholm, 4 november 1520', 'Kristian II, 39 år, kröns till Sveriges kung i Storkyrkan. Ärkebiskop Gustav Trolle kröner honom.'], [null, 'Kungen har lovat nåd för allt som har skett mot honom. Festen på slottet pågår i tre dagar.'],
      ['Slottet, 7 november', 'Mitt på dagen stängs slottets portar.'], [null, 'Gustav Trolle anklagar arton namngivna personer och Stockholms borgmästare och råd för kätteri.'],
      [null, 'Kungens löfte om nåd gäller inte kättare. Nästa dag förklarar fjorton kyrkomän och rättslärda att det är kätteri.'], ['Stortorget, 8 november', 'Avrättningarna börjar mitt på dagen. De pågår i två dagar.'], [null, 'Bödeln räknar de döda.']];
    for (const [p, r] of R2) { if (I.hoppar) return; if (p) plats(p); text(r); await vanta(7.5); }
    for (let n = 1; n <= 82 && !I.hoppar; n++) { UI.film.tal(n); if (n <= 12 || n % 4 === 0) L.spela('klocka'); await vanta(n <= 2 ? 3.2 : n <= 12 ? 1.0 : n <= 40 ? 0.5 : 0.32); }
    text(''); await vanta(6.5); UI.film.tal(null); if (I.hoppar) return;
    plats('Södermalm, 10 november'); text('Kropparna bränns på Södermalm. Också Sten Stures kropp grävs upp och kastas på bålet.'); await vanta(8.5); text(''); plats(''); await vanta(1.5);
  }
  async function blodbad() {
    const p = R.P.stockholm, K = B.K, st = V.Varld.tomt && V.Varld.tomt.stockholm, T = st && st.plan ? st.plan().torg : { x: 0, z: 0.2 }, tx = p.x + T.x * K, tz = p.z + T.z * K;
    const fri = (x, z) => (!V.Hinder || V.Hinder.bra(x, z, 0.15)) && Geo.sdAt(x, z) > 0.3 && Geo.riverAt(x, z) > 0.4, stall = (x, z, slag, o) => { const q = ledig(x, z); if (!q) return null; const u = Folk.add(q.x, q.z, slag, o); temp.push(u); return u; };
    // står ett hus på platsen tar gubben närmaste lediga plats intill (högst 0,6 bort), inte på någon annan: i den mindre staden (2026-12-02) står husen tätt kring torget
    const ledig = (x, z) => { for (let r = 0; r < 0.62; r += 0.12) for (let k = 0, n = r ? 8 : 1; k < n; k++) { const a = k / n * Math.PI * 2 + r, qx = x + Math.cos(a) * r, qz = z + Math.sin(a) * r; if (fri(qx, qz) && temp.every(u => Math.hypot(u.x - qx, u.z - qz) > 0.26) && !(KR && KR.g.visible && (Math.hypot(kung.x - qx, kung.z - qz) < 0.3 || Math.hypot(ark.x - qx, ark.z - qz) < 0.3))) return { x: qx, z: qz }; } return null; };
    if (!KR) KR = figur('kristian'); if (!TR) TR = figur('trolle');
    const nara = (x, z) => { for (let r = 0; r < 2; r += 0.1) for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, qx = x + Math.cos(a) * r, qz = z + Math.sin(a) * r; if (fri(qx, qz)) return { x: qx, z: qz }; } return { x, z }; }, kung = nara(tx - 0.15, tz - 0.55), ark = nara(kung.x + 1.0, kung.z - 0.05), sta = (e, q, ang) => hooks.push(dt => e.place(q.x, q.z, ang, 0, tid, dt, false, true));
    const ta = () => { KR.g.visible = false; TR.g.visible = false; };
    try {
      // ---- Storkyrkan och torget, 4 november ----
      UI.film.svart(1, 0); Scene.setSeason(0.84); regn = false; Fx.sno = false;
      KR.g.visible = true; TR.g.visible = true; sta(KR, kung, 0); sta(TR, ark, -0.3); skylt('Kristian II', () => kung, 1.85); skylt('Gustav Trolle', () => ark, 1.6);
      for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) stall(tx + (i - 2.5) * 0.36, tz + 0.35 + r * 0.38, r ? 'borgare' : 'borgare', r === 0 ? { col: '#2f4f8a', ang: Math.PI } : { ang: Math.PI });
      for (const s of [-1, 1]) for (let j = 0; j < 2; j++) stall(tx + s * (1.25 + j * 0.3), tz - 0.35, 'dansk', { pike: true, ang: Math.PI });
      Scene.cam.lut = 56; Scene.jump(tx, tz + 1.3, filmD(15)); plats('Stockholm, 4 november 1520');
      UI.film.svart(0, 1.6); await vanta(1.8);
      text('Kristian II, 39 år, kröns till Sveriges kung i Storkyrkan. Ärkebiskop Gustav Trolle kröner honom.'); [0, 1, 2, 3, 4, 5].forEach(k => setTimeout(() => L.klockton && L.klockton(k % 2 ? 294 : 392, undefined, 0.14), k * 700));
      await vanta(8); text('Kungen har lovat nåd för allt som har skett mot honom. Festen på slottet pågår i tre dagar.'); await vanta(8);
      // ---- slottet, 7 november ----
      UI.film.svart(1, 0.8); await vanta(0.9); hooks = []; rensa(); ta();
      // framför slottet, söder om porten. Husen står tätt i den mindre staden (2026-12-02), så gästerna och vakterna ställs där flest av dem får plats:
      // rakt söder om slottet som förut, eller lite åt sidan
      const bp = st && st.borgPos || [2.6, -2.2], plats8 = (x, z) => { let n = 0; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; n += (fri(x - 0.6 + (i % 4) * 0.36, z + 0.45 + Math.floor(i / 4) * 0.38) ? 2 : 0) + (fri(x - 0.06 + Math.cos(a) * 2.6, z + 0.64 + Math.sin(a) * 1.9) ? 1 : 0); } return n; };
      let kx = p.x + bp[0] * K, kz = p.z + (bp[1] + 2.5) * K, bast = plats8(kx, kz);
      for (const [dx, dz] of [[-1, 2.5], [1, 2.5], [0, 3.2], [-1.6, 2.2], [1.6, 2.2], [-1, 3.2], [1, 3.2], [0, 2.0]]) { const x = p.x + (bp[0] + dx) * K, z = p.z + (bp[1] + dz) * K, n = plats8(x, z); if (n > bast) { bast = n; kx = x; kz = z; } }
      const gaster = []; for (let i = 0; i < 8; i++) { const u = stall(kx - 0.6 + (i % 4) * 0.36, kz + 0.45 + Math.floor(i / 4) * 0.38, 'borgare', i < 4 ? { col: '#2f4f8a', ang: 0.2 } : { ang: 0.2 }); if (u) gaster.push(u); }
      const vakt = []; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, u = stall(kx - 0.06 + Math.cos(a) * 2.6, kz + 0.64 + Math.sin(a) * 1.9, 'dansk', { pike: true, ang: Math.atan2(-Math.cos(a), -Math.sin(a)) }); if (u) vakt.push({ u, a }); }
      hooks.push(dt => vakt.forEach(v => { const r = Math.max(1.2, Math.hypot(v.u.x - kx + 0.06, (v.u.z - kz - 0.64) / 0.73) - dt * 0.35); const nx = kx - 0.06 + Math.cos(v.a) * r, nz = kz + 0.64 + Math.sin(v.a) * r * 0.73; if (fri(nx, nz)) { v.u.x = nx; v.u.z = nz; } }));          // vakterna sluter sig runt gästerna
      Scene.cam.lut = 50; Scene.jump(kx - 0.1, kz + 0.9, filmD(16)); plats('Slottet, 7 november');
      UI.film.svart(0, 1.4); await vanta(1.6);
      text('Mitt på dagen stängs slottets portar.'); await vanta(1.2); L.spela('port'); Scene.shake(0.4); UI.film.svart(0.3, 1.5); await vanta(4.5);
      text('Gustav Trolle anklagar arton namngivna personer och Stockholms borgmästare och råd för kätteri.'); await vanta(7.5);
      text('Kungens löfte om nåd gäller inte kättare. Nästa dag förklarar fjorton kyrkomän och rättslärda att det är kätteri.'); await vanta(8);
      // ---- Stortorget, 8 november ----
      UI.film.svart(1, 0.8); await vanta(0.9); hooks = []; rensa();
      const rad = []; for (let i = 0; i < 8; i++) { const u = stall(tx + (i - 3.5) * 0.42, tz - 0.25, 'borgare', i < 2 ? { col: '#6a2a7a', col2: '#f2eee2', ang: Math.PI, lean: 0.3 } : i < 5 ? { col: '#2f4f8a', ang: Math.PI, lean: 0.3 } : { ang: Math.PI, lean: 0.3 }); if (u) rad.push(u); }
      const b0 = rad[0], b1 = rad[1] || rad[0], far = rad[4], tagg = [];          // namnen: biskoparna under ett namn (de står tätt), och Gustavs far
      if (b0) tagg[0] = skylt('Biskoparna Mattias och Vincent', () => ({ x: (b0.x + b1.x) / 2, z: b0.z }), 1.2);          // Erik Johansson och de andra står i namnrullen (2026-11-29)
      for (let i = 0; i < 10; i++) { const a = Math.PI * (1.12 + i / 9 * 0.76); stall(tx + Math.cos(a) * 1.9, tz - 0.25 + Math.sin(a) * 1.25, 'dansk', { pike: true, ang: Math.atan2(-Math.cos(a), -Math.sin(a)) }); }
      for (let i = 0; i < 12; i++) stall(tx + (i % 6 - 2.5) * 0.4, tz + 1.55 + Math.floor(i / 6) * 0.4, i % 3 ? 'borgare' : 'bonde', { ang: Math.PI });
      Scene.cam.lut = 56; Scene.jump(tx, tz + 1.4, filmD(15)); plats('Stortorget, 8 november');
      UI.film.svart(0.25, 1.6); await vanta(1.8);
      I.tar = () => L.spela('trumma');
      // Räkningen och namnen (Johannes 2026-11-29: "siffran ska gå upp och namnen ska rullas som förut", "skrev namnen på de som dog som man vet dog"):
      // bödeln räknar till 82 (SBL Kristian II: "inalles 82 personer"), och under talet rullar namnen grupp för grupp, biskoparna först. Bara namn som SBL
      // själv säger blev avrättade i blodbadet står med (kontrollerat 2026-11-29): biskoparna och "fem eller sex världsliga riksråd", "tre borgmästare o fjorton
      // rådmän" (SBL Kristian II), Erik Johansson och Joakim Brahe (SBL Gustav I och Brahe), Erik Abrahamsson (SBL Leijonhufvud), Måns Gren (SBL, efter
      // Olaus Petri), Erik Ryning (SBL Ryning), Erik och Eskil Nilsson (SBL Gyllenstierna och Roos), Erik Kuse (SBL) och rådmannen Anders Karlsson (SBL Ekeblad).
      // Inte med: Bengt Gylta (bara hos Huitfeldt, inte i Olaus Petris lista, SBL Gylta), Kristiern Bengtsson ("torde", SBL Oxenstierna), och de borgmästare,
      // rådmän och borgare vars namn bara finns i listan på sv. Wikipedia. Borgarna "rycktes från sitt arbete" (Grimberg efter Olaus Petri); tjänarna dog
      // nästa dag (sv. Wikipedia efter Ericson Wolke). Namnen rullar förbi flera åt gången, så inget namn knyts till ett bestämt tal.
      const GRUPP = [
        ['Biskoparna', ['Mattias, biskop i Strängnäs', 'Vincent, biskop i Skara']],
        ['Rikets råd', ['Erik Johansson, Gustav Erikssons far', 'Joakim Brahe, hans svåger', 'Erik Abrahamsson', 'Måns Gren', 'Erik Ryning']],
        ['Riddarna', ['Erik och Eskil Nilsson, Kristina Gyllenstiernas bröder']],
        ['Slottsfogden', ['Erik Kuse']],
        ['Stockholms borgmästare', ['alla tre']],
        ['Rådmännen', ['Anders Karlsson', 'och tretton till']],
        ['Stadens borgare', ['många, hämtade från sitt arbete']],
        ['Nästa dag', ['herrarnas tjänare']]
      ];
      const RULL = 44;          // sekunder: lika länge som bödeln räknar
      let lista = document.getElementById('film-namn');
      if (!lista) { lista = document.createElement('div'); lista.id = 'film-namn'; document.getElementById('film').appendChild(lista); }
      lista.style.cssText = 'position:absolute;left:15%;right:15%;top:calc(30vh + 140px);height:34vh;overflow:hidden;z-index:2;pointer-events:none;opacity:0;transition:opacity 1s;-webkit-mask-image:linear-gradient(transparent,#000 18%,#000 82%,transparent);mask-image:linear-gradient(transparent,#000 18%,#000 82%,transparent)';
      lista.innerHTML = '<div class="rulle" style="text-align:center;color:#efe2c4;font:19px/1.5 Georgia,\'Times New Roman\',serif;text-shadow:0 2px 12px #000,0 0 3px #000;will-change:transform">' +
        GRUPP.map(([r, n]) => '<div style="font-size:13px;letter-spacing:.22em;text-transform:uppercase;color:#e8c76a;margin:18px 0 4px">' + r + '</div>' + n.map(x => '<div>' + x + '</div>').join('')).join('') + '</div>';
      const rulle = lista.firstChild;
      const fall = u => { if (!u) return; UI.film.svart(0.5, 0.25); setTimeout(() => UI.film.svart(0.25, 1.2), 300); u.vis = false; if (u === b1 && tagg[0]) tagg[0].bort(); };
      text('Avrättningarna börjar mitt på dagen. De pågår i två dagar.'); await vanta(7);
      text('Bödeln räknar de döda.');
      if (!I.hoppar) { const h = lista.clientHeight; rulle.style.transform = 'translateY(' + Math.round(h * 0.55) + 'px)'; void rulle.offsetHeight; lista.style.opacity = 1; rulle.style.transition = 'transform ' + (RULL / (I.fart || 1)) + 's linear'; rulle.style.transform = 'translateY(' + -Math.round(rulle.scrollHeight - h * 0.35) + 'px)'; }
      const raknar = (async () => { for (let n = 1; n <= 82; n++) { if (I.hoppar) lista.style.opacity = 0; UI.film.tal(n); if (n <= 12 || n % 4 === 0) L.spela('klocka'); await vanta(n <= 2 ? 3.2 : n <= 12 ? 1.0 : n <= 40 ? 0.5 : 0.32); } })();
      await vanta(0.3); fall(rad[0]); await vanta(3.2); fall(rad[1]);          // biskoparna dog först
      for (let i = 2; i < rad.length; i++) { await vanta(2.6); fall(rad[i]); }
      await raknar; lista.style.opacity = 0;
      text(''); await vanta(6.5); UI.film.tal(null);          // talet står ensamt kvar: 82 syns bara i räkningen, aldrig i en text (Johannes 2026-11-29)
      I.tar = null;
      // ---- Södermalm, 10 november ----
      UI.film.svart(1, 0.8); await vanta(0.9); hooks = []; rensa();
      const so = Geo.place(18.079, 59.3157), RR = (st && st.R || 8) * 1.3 + 0.5; let bx = so.x, bz = so.z;          // Södermalm, där Katarina kyrkogård ligger i dag: på land och strax utanför staden och förstäderna (st.R är i världsenheter; förut * K, 29 km bort)
      for (let k = 0; k < 80 && (Geo.sdAt(bx, bz) < 0.6 || Math.hypot(bx - p.x, bz - p.z) < RR); k++) bz += 0.3;
      for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + 0.4; stall(bx + Math.cos(a) * 1.3, bz + Math.sin(a) * 0.9, 'dansk', { pike: true, ang: Math.atan2(-Math.cos(a), -Math.sin(a)) }); }
      hooks.push(dt => { if (Math.random() < dt * 26) Fx.spawn({ x: bx + (Math.random() - 0.5) * 0.8, y: Geo.groundAt(bx, bz) + 0.2, z: bz + (Math.random() - 0.5) * 0.6, vx: 0.4 + Math.random() * 0.3, vy: 1.0 + Math.random() * 0.6, vz: 0.1, size: 0.22, grow: 0.5, r: 0.12, gr: 0.11, b: 0.1, a: 0.5, max: 4 }); if (Math.random() < dt * 14) Fx.gnista(bx, Geo.groundAt(bx, bz) + 0.15, bz); });
      Scene.cam.lut = 0; Scene.jump(bx, bz + 1.2, filmD(16)); plats('Södermalm, 10 november');
      UI.film.svart(0.2, 1.6); await vanta(1.8);
      text('Kropparna bränns på Södermalm. Också Sten Stures kropp grävs upp och kastas på bålet.'); await vanta(8.5);
      UI.film.svart(1, 1.6); text(''); plats(''); await vanta(2);
    } finally { hooks = []; rensa(); ta(); I.tar = null; Scene.cam.lut = 0; if (UI.film.tal) UI.film.tal(null); { const n = document.getElementById('film-namn'); if (n) n.remove(); } }
  }
  const I = V.Intro = {
    ifilm: false, hoppar: false,
    hoppa() {
      if (I.hoppar || !(I.aktiv || I.ifilm)) return; I.hoppar = true; const f = UI.film; f.svart(1, 0.3); f.text(''); f.plats(''); f.knapp(null); hoppKnapp();
      I._hf = { svart: f.svart, text: f.text, plats: f.plats, knapp: f.knapp, tal: f.tal }; f.svart = () => {}; f.text = () => {}; f.plats = () => {}; f.knapp = () => {}; if (f.tal) f.tal = () => {};          // allt som syns står still bakom det svarta
    },
    // En film i människoskala (js/film1512.js) på en egen duk ovanpå kartan, mitt i en scen. Spelets musik tystnar medan filmen har sin egen
    // (ingen alls för den som stängt av musiken), Escape hoppar över, och scenen går vidare när duken är borta.
    _storFilm(film) {
      return new Promise(r => {
        const S = V.Game.s, musik = S.ljud !== false && S.musik !== false, esc = e => { if (e.key === 'Escape') V.Film1512.hoppa(); };
        if (V.Musik) V.Musik.satt(false); addEventListener('keydown', esc, true);
        V.Film1512.kor(() => { removeEventListener('keydown', esc, true); if (V.Musik) V.Musik.satt(musik); r(); }, { film, musik: musik ? 'audio/music/' + film + '.mp3' : null });
      });
    },
    _slapp() { if (!I._hf) return; Object.assign(UI.film, I._hf); I._hf = null; UI.film.tal && UI.film.tal(null); },
    tar: null, fart: +new URLSearchParams(location.search).get('introfart') || 1,          // ?introfart=4 spolar filmen (för prov)
    // Ett helt nytt spel börjar med trailern och titelskärmen Kronan (js/titel.js). Sedan börjar förspelet direkt.
    titel(klar) { UI = V.UI; L = V.Ljud; V.Titel.kor(klar); },
    // Gustavs värld börjar med blodbadet i Stockholm, sedan flykten från Räfsnäs.
    kor(klar) {
      UI = V.UI; L = V.Ljud; Scene.cam.locked = true; UI.visa(false); UI.film.svart(1, 0);
      const sth = R.P.stockholm; Scene.setSeason(0.835); Scene.jump(sth.x - 8, sth.z + 9, 120); Fx.sno = false;
      UI.film.text('<span class="under">Stockholm, november 1520</span>'); document.getElementById('film-text').classList.add('mitt');
      UI.film.knapp('Fortsätt', () => { UI.film.knapp(null); document.getElementById('film-text').classList.remove('mitt'); text(''); I.film(klar).catch(e => { console.error(e); if (I._filmIgen) { I.slut(klar); return; } I._filmIgen = true; I._slapp(); I.hoppar = false; hooks = []; waits = []; rensa(); aka = null; I.tar = null; I.film(klar).catch(e2 => { console.error(e2); I.slut(klar); }); }); });          // ett fel i filmen: den börjar om, en gång
    },
    async film(klar) {
      I.ifilm = true;
      const K = B.K;
      // Johannes 2026-11-28 (04:31) tog bort blodbadet, och samma kväll ville han ha det tillbaka som en kort film (blodbad() ovan).
      UI.film.pa(true); if (V.Musik) V.Musik.spar('blodbadet');
      // Går något fel i blodbadets bilder (en enhet som inte orkar, en stad som saknas) berättas det ändå, på svart, och flykten kommer efteråt.
      // Förut började hela filmen om, och vid ett andra fel blev det ingen film alls (2026-11-29).
      try { await blodbad(); } catch (e) { console.error('Kronan, blodbadet', e); if (!I.hoppar) await blodbadText(); }
      if (I.hoppar) { I.hoppar = false; I._slapp(); text(''); plats(''); }          // Hoppa över gällde blodbadet: flykten från Räfsnäs kommer ändå
      // ---- Räfsnäs ----
      hooks = []; rensa(); regn = false; const raf = R.P.rafsnas; Scene.setSeason(0.87); Scene.jump(raf.x, raf.z + 1.5, filmD(20));
      V.Gustav.place(raf.x, raf.z, 2.2, 0, 0, 1, false); V.Gustav.g.visible = true; Scene.flyTo(raf.x, raf.z + 1, filmD(16), 14);
      // Filmen fortsätter där förspelet slutade: han kom hem över havet i maj. Den berättar inte om gisslan och Lübeck en gång till.
      if (PROV) {          // förslag 1: budet kommer i bild, och han står stilla en stund innan han flyr
        const vg = R.path('rafsnas', 'strangnas').slice().reverse(), Lv = R.length(vg), bud = provFig('bud', 'bud'); let bd = Math.max(0, Lv - 10);
        hooks.push(dt => { bd = Math.min(Lv - 1.2, bd + dt * 1.5); const a = R.along(vg, bd); bud.place(a.x, a.z, a.ang, bd < Lv - 1.25 ? 1 : 0, tid, dt, false); });
        UI.film.svart(0.2, 2.5); plats('Räfsnäs vid Mälaren, november 1520'); await vanta(2.2); text('Sedan i maj är Gustav Eriksson hemma i Sverige. Nu är han på sin fars gård Räfsnäs.');
        await vanta(5); text(''); L.spela('hov'); setTimeout(() => L.spela('hov'), 400); await vanta(5);          // man ser ryttaren komma: ingen text
        text('Hans far är halshuggen på Stortorget. Kungens män letar efter honom.'); L.spela('nej'); Scene.flyTo(raf.x, raf.z + 0.7, filmD(10), 5); await vanta(7);
        text(''); L.vindstyrka(0.12); await vanta(2.5); L.vindstyrka(0.05);
      } else {
        UI.film.svart(0.2, 2.5); plats('Räfsnäs vid Mälaren, november 1520'); await vanta(2.2); text('Gustav Eriksson kom hem över havet i maj. Nu är han på sin fars gård Räfsnäs.');
        await vanta(7); text('Hit når budet från Stockholm. Hans far är en av de döda, och kungens män letar efter honom.');
        await vanta(7.5);
      }
      // Flykten är det första spelaren gör själv i Gustavs värld: till häst från Räfsnäs, sedan på skidor genom Dalarna till Sälen.
      // Två stopp på vägen där något händer (Rankhyttan och Isala), talet i Mora, och skidlöparna vid Sälen (Johannes 2026-11-26).
      // Det som hände på vägen är till stor del sägen (docs/historia.md). Johannes 2026-11-29 ville ha den här versionen tillbaka ("Jag vill ha den som förut"),
      // och allt i presens utan "Det berättas att": spelet säger en gång i början (js/titel.js) att ingen kan veta allt säkert.
      // Räfsnäs står sedan 2026-12-02 där gården låg, ungefär en och en halv mil från Strängnäs: ritten fortsätter förbi Strängnäs mot Västerås, så att den är lika lång som förut
      // och raden vid 5 hinner komma (rapporten om kartans geografi, paket 2).
      const p0 = R.path('rafsnas', 'vasteras'), len0 = R.length(p0);
      await akFard(p0, 0.2, Math.min(len0 - 1, 9), 1.3, 'Fly', 'Tryck för att fly', { rader: [[5, null, 'Han flyr norrut, till Dalarna.']] });
      UI.film.knapp(null); I.tar = null; UI.film.svart(1, 1.0); await vanta(1.2); text(''); plats('');
      Scene.setSeason(0.965); Fx.sno = true; if (V.Musik) V.Musik.spar('vinter'); L.vindstyrka(0.11);
      const mora = R.P.mora, ratt = R.P.rattvik, fz = mora.z + 0.5 * K, rank = Geo.place(15.7197, 60.4761), isala = Geo.place(15.87, 60.71), Wv = V.Varld;
      const nara = (q, c, r) => Math.hypot(q[0] - c.x, q[1] - c.z) < r, gard = p => { const mb = new V.MB(); B.stuga(mb, 0.95, 0.62, 0.34, 'torv', { skorsten: 1, ljus: 1 }); mb.push().move(1.35, 0, 0.5).rotY(0.6); B.stuga(mb, 1.15, 0.7, 0.4, 'span', {}); mb.pop(); const m = B.mesh(mb), x = p.x + 1.1, z = p.z - 1.0; m.position.set(x, Geo.groundAt(x, z), z); m.scale.setScalar(K); Scene.scene.add(m); tempM.push(m); };
      gard(rank); gard(isala); const salen = R.P.salen; gard(salen); gard({ x: salen.x - 2.6, z: salen.z + 1.4 });          // byn Sälen
      const start = [rank.x + 5, rank.z + 22], talplats = [mora.x - 0.4, mora.z + 3.4];
      const ben1 = Wv._runt([start, [rank.x, rank.z + 0.9]], null, null, true), ben2 = Wv._runt([[rank.x, rank.z + 0.9], [isala.x, isala.z + 0.9]], null, null, true);
      const ben3 = Wv._runt([[isala.x, isala.z + 0.9], [ratt.x + 0.3, ratt.z + 3.0]].concat(R.path('rattvik', 'mora').filter(q => !nara(q, mora, 3.6) && !nara(q, ratt, 3.2)), [talplats]), null, null, true);
      const ben4 = Wv._runt([talplats].concat(R.path('mora', 'salen').filter(q => !nara(q, mora, 3.6))), null, null, true), L4 = R.length(ben4);
      const stanna = (ben) => { const a = R.along(ben, R.length(ben)); hooks.push(dt => V.Gustav.place(a.x, a.z, a.ang, 0, tid, dt, false)); return a; };
      const a0 = R.along(ben1, 0); V.Gustav.place(a0.x, a0.z, a0.ang, 0, 0, 1, false); Scene.jump(a0.x, a0.z + 1.5, filmD(19)); UI.film.svart(0, 1.6);
      // första benet: till Rankhyttan, där han tar tjänst som dräng
      await akFard(ben1, 0, R.length(ben1), 1.05, 'Åk', 'Tryck för att åka', { rader: [[0.3, 'Dalarna, november 1520', 'På vägen måste han gömma sig och byta kläder.']] });
      UI.film.knapp(null); I.tar = null; let st = stanna(ben1); plats('Rankhyttan'); text('Han tar tjänst som dräng på en gård och tröskar säd.', 1);
      await tryckN('Tröska', 4, () => { L.spela('trumma'); Fx.damm(rank.x + 1.1, Geo.groundAt(rank.x + 1.1, rank.z) + 0.1, rank.z - 0.2, 4); }, 12);
      if (PROV) {          // förslag 2: kragen under bondtröjan
        Scene.flyTo(st.x, st.z + 0.6, filmD(9), 3); text('En piga ser en fin krage under hans bondtröja. Så klär sig ingen dräng.', 1); L.spela('oh'); await vanta(6.5);
        text('Bergsmannen vågar inte ha honom kvar. Han måste vidare.', 1); await vanta(5); hooks = [];
      } else { text('Någon känner igen honom. Han måste vidare.', 1); await vanta(4.5); hooks = []; }
      // andra benet: till Isala, där en bonde gömmer honom när kungens män kommer
      await akFard(ben2, 0, R.length(ben2), 1.05 * Geo.F, 'Åk', 'Tryck för att åka');          // * Geo.F: på en större karta tar resan lika lång tid som på den vanliga
      if (PROV) {          // förslag 3: hölasset
        UI.film.knapp(null); I.tar = null; st = stanna(ben2); plats('Isala'); Scene.flyTo(isala.x + 0.4, isala.z + 2.6, filmD(8), 2.5);          // nära släden
        const ang = 1.571, sx = isala.x + 0.4, sz = isala.z + 1.9, fx = Math.sin(ang), fz2 = Math.cos(ang), mb = new V.MB();
        mb.box(0, 0.06, 0, 0.36, 0.05, 0.8, '#6a4a2a'); mb.box(-0.15, 0.02, 0, 0.035, 0.04, 0.9, '#4a3420'); mb.box(0.15, 0.02, 0, 0.035, 0.04, 0.9, '#4a3420'); mb.blob(0, 0.2, -0.02, 0.21, 0.15, 0.38, '#c9b46a');
        const las = B.mesh(mb); las.position.set(sx, Geo.groundAt(sx, sz), sz); las.rotation.y = ang; las.scale.setScalar(K); Scene.scene.add(las); tempM.push(las);
        const hast = provFig('hast', 'bud'), hx = sx + fx * 0.95, hz = sz + fz2 * 0.95, sven = Folk.add(sx - fz2 * 0.55, sz + fx * 0.55, 'bonde', { ang: ang, col: '#6a5a44' }); temp.push(sven);
        let lx = 0; const lassH = dt => { const x = lx; las.position.set(sx + fx * x, Geo.groundAt(sx + fx * x, sz + fz2 * x), sz + fz2 * x); utanRyttare(hast, hx + fx * x, hz + fz2 * x, ang, 0, dt); sven.x = sx - fz2 * 0.55 + fx * x; sven.z = sz + fx * 0.55 + fz2 * x; };
        hooks.push(lassH); skylt('Sven Elfsson', () => sven, 1.05);
        text('Kungens män letar efter honom. Bonden Sven Elfsson gömmer honom i ett hölass på sin släde.', 1);
        await tryckN('Göm dig', 1, () => { L.spela('port'); }, 10); hooks = [lassH]; V.Gustav.g.visible = false;
        const knekt = [0, 1, 2].map(k => { const u = Folk.add(sx - 5 - k * 0.5, sz + 0.5 - k * 0.45, 'dansk', { pike: true, gar: true, ang }); temp.push(u); return { u, mx: sx - 0.75 - (k % 2) * 0.25, mz: sz - 0.55 + k * 0.5 }; });
        let stick = 0; const knektH = dt => { stick = Math.max(0, stick - dt * 3); knekt.forEach((q, k) => { const dx = q.mx - q.u.x, dz = q.mz - q.u.z, d = Math.hypot(dx, dz); if (d > 0.05) { const s = Math.min(d, dt * 1.6); q.u.x += dx / d * s; q.u.z += dz / d * s; q.u.gar = true; } else { q.u.gar = false; q.u.ang = Math.atan2(sx - q.u.x, sz - q.u.z); } q.u.lean = (k === 1 ? stick : stick * 0.6) * 0.5; }); };
        hooks.push(knektH); text(''); await vanta(4);
        text('');
        await tryckN('Håll dig stilla', 3, n => { stick = 1; L.spela('svard'); if (n === 3) L.spela('aj'); }, 12);
        const blod = new V.MB(); for (let k = 0; k < 6; k++) blod.blob(-0.05 + (k % 3) * 0.06, 0.005, 0.25 + k * 0.07, 0.025, 0.004, 0.025, '#8a1010'); const bm = B.mesh(blod); bm.position.copy(las.position); bm.rotation.y = ang; bm.scale.setScalar(K); Scene.scene.add(bm); tempM.push(bm);
        text('Ett spjut träffar honom i benet. Han ger inte ett ljud ifrån sig.', 1); await vanta(5);
        text(''); hooks.push(dt => { if (lx < 2.2) lx += dt * 0.5; }); Scene.flyTo(las.position.x + 0.6, las.position.z + 1.6, filmD(7), 3); await vanta(5);          // släden kör vidare och blodet syns i snön
        text('Sven skär sin häst i foten. När knektarna frågar om blodet pekar han på hästen.', 1); L.spela('oh'); await vanta(6);
        text(''); hooks.push(dt => knekt.forEach(q => { q.u.gar = true; q.u.ang = -ang; q.u.x -= dt * 1.2; })); await vanta(3.5);
        hooks = []; knekt.forEach(q => Folk.remove(q.u)); Folk.remove(sven); temp = temp.filter(u => u !== sven && !knekt.some(q => q.u === u)); provDolj(); text('');
      } else {
      UI.film.knapp(null); I.tar = null; st = stanna(ben2); plats('Isala'); text('Kungens män kommer. En bonde gömmer honom i sin lada.', 1);
      await tryckN('Göm dig', 1, () => { L.spela('port'); }, 10); hooks = []; V.Gustav.g.visible = false;
      { const ryttare = [0, 1, 2].map(k => { const u = Folk.add(st.x - 4.5 - k * 0.6, st.z + 1.6 + (k % 2) * 0.3, 'dansk', { pike: true, gar: true, ang: 1.571 }); temp.push(u); return u; });
        hooks.push(dt => ryttare.forEach(u => { u.x += dt * 1.5; })); text(''); await vanta(5.5); text('De går förbi.', 1); await vanta(2.5); hooks = []; ryttare.forEach(u => Folk.remove(u)); temp = temp.filter(u => ryttare.indexOf(u) < 0); }
      }
      V.Gustav.g.visible = true;
      // tredje benet: till Mora, där han talar till männen
      const hopen = []; for (let k = 0; k < 18; k++) { const a = 0.5 + k / 18 * 2.2, d = 1.0 + (k % 3) * 0.42, u = Folk.add(mora.x + Math.cos(a) * d * 1.3, fz + 0.5 + Math.sin(a) * d * 0.6, 'bonde', { ang: 0 }); hopen.push(u); temp.push(u); }
      await akFard(ben3, 0, R.length(ben3), 1.05 * Geo.F, 'Åk', 'Tryck för att åka', { rader: [[R.length(ben3) - 12, 'Mora, julen 1520', '']] });
      UI.film.knapp(null); I.tar = null; hooks.push(dt => V.Gustav.place(talplats[0], talplats[1], Math.PI, 0, tid, dt, false)); plats('Mora, julen 1520'); text('Han talar till männen i Mora.');
      await tryckN('Tala', 5, n => { L.spela('sorl'); hopen.forEach((u, i) => { if (i % 3 === n % 3) { u.y = 0.08; setTimeout(() => { u.y = 0; }, 160); } }); }, 16);
      if (PROV) {          // förslag 4: männen går en i taget, tills han står ensam i snön
        L.spela('nej'); text('Männen tvekar. De vill inte ha ett uppror till.'); const t0 = tid;
        hooks.push(dt => hopen.forEach((u, i) => { if (tid - t0 < 1.5 + i * 0.4) return; u.gar = true; u.ang = 2.2 + i * 0.12; u.x += Math.sin(u.ang) * 0.55 * dt; u.z += Math.cos(u.ang) * 0.55 * dt; }));
        await vanta(5); text(''); await vanta(5);
        hooks = [dt => V.Gustav.place(talplats[0], talplats[1], Math.PI, 0, tid, dt, false)]; hopen.forEach(u => Folk.remove(u)); temp = temp.filter(u => hopen.indexOf(u) < 0);
        L.vindstyrka(0.22); Scene.flyTo(talplats[0], talplats[1] + 0.7, filmD(11), 4); await vanta(6); hooks = [];          // ensam i snön, bara vinden
      } else {
        L.spela('nej'); text('Männen tvekar. De vill inte ha ett uppror till.');
        hooks.push(dt => hopen.forEach((u, i) => { u.gar = true; u.ang = 2.2 + i * 0.12; u.x += Math.sin(u.ang) * 0.6 * dt; u.z += Math.cos(u.ang) * 0.6 * dt; }));
        await vanta(5.5); hooks = []; hopen.forEach(u => Folk.remove(u)); temp = temp.filter(u => hopen.indexOf(u) < 0);
      }
      // sista benet: västerut mot Norge. Vid Sälen hinner två skidlöpare från Mora upp honom.
      const jag = [0, 1].map(k => { const u = Folk.add(talplats[0], talplats[1] - 400, 'bonde', { gar: true, skidar: true, lean: 0.25, col: k ? '#7a6a55' : '#6a5f52' }); temp.push(u); return { u, d: -1 }; });
      if (PROV) {          // förslag 5: ensam och tyst, bara vinden. Långt bakom honom två prickar som kommer närmare, och då kommer musiken tillbaka
        const D0 = L4 * 0.4, D1 = L4 - 1.5; let syns = false; if (V.Musik) V.Musik.satt(false); L.vindstyrka(0.24);
        hooks.push(dt => { if (!aka || aka.d < D0) return; if (!syns) { syns = true; musikIgen(); if (V.Musik) V.Musik.spar('isen'); L.vindstyrka(0.11); }
          { const ja = jag[0].u; aka.sikt = [ja.x, ja.z]; aka.kd = 19 + Math.min(9, Math.hypot(ja.x - V.Gustav.x, ja.z - V.Gustav.z) * 0.55); }          // kameran håller både honom och de två bakom honom i bild
          const bak = 1.6 + 15 * Math.max(0, 1 - (aka.d - D0) / (D1 - D0)); jag.forEach((j, k) => { j.d = Math.max(0, aka.d - bak - k * 1.1); const a = R.along(ben4, j.d); j.u.x = a.x + k * 0.3; j.u.z = a.z; j.u.ang = a.ang; }); });
        skylt('Sälen', () => ({ x: salen.x + 0.6, z: salen.z - 0.6 }), 1.5);
        await akFard(ben4, 0, D1, 1.05 * Geo.F, 'Åk', 'Tryck för att åka', { rader: [[0.5, '', 'Han ger upp och åker västerut, mot Norge.'], [D0 + 1, '', ''], [L4 - 12, 'Sälen', '']] });          // skidlöparna syns, de förklaras inte
        musikIgen();
      } else {
      hooks.push(dt => { if (!aka || aka.d < L4 - 17) return; jag.forEach((j, k) => { if (j.d < 0) j.d = aka.d - 11 - k * 1.2; j.d = Math.min(L4 - 2.4 - k * 0.7, j.d + 4.4 * dt); const a = R.along(ben4, j.d); j.u.x = a.x + k * 0.3; j.u.z = a.z; j.u.ang = a.ang; }); });
      skylt('Sälen', () => ({ x: salen.x + 0.6, z: salen.z - 0.6 }), 1.5);          // byn syns med namn redan när han åker dit
      await akFard(ben4, 0, L4 - 1.5, 1.05 * Geo.F, 'Åk', 'Tryck för att åka', { rader: [[0.5, '', 'Han ger upp och åker västerut, mot Norge.'], [L4 - 12, 'Sälen', 'Bakom honom kommer två skidlöpare från Mora.']] });
      }
      UI.film.knapp(null); I.tar = null;
      await new Promise(res => hooks.push(dt => { let klara = 0; jag.forEach((j, k) => { const mal = L4 - 2.4 - k * 0.7; if (j.d < 0) j.d = L4 - 12 - k * 1.2; j.d = Math.min(mal, j.d + 6 * dt); const a = R.along(ben4, j.d); j.u.x = a.x + k * 0.3; j.u.z = a.z; j.u.ang = a.ang; if (j.d >= mal) { klara++; j.u.gar = false; j.u.lean = 0; } }); if (klara === 2) { hooks = []; res(); } }));
      { const ga = R.along(ben4, L4 - 1.5); hooks.push(dt => V.Gustav.place(ga.x, ga.z, ga.ang + Math.PI, 0, tid, dt, false)); Scene.flyTo(ga.x, ga.z + 1, filmD(15), 2); }          // han vänder sig om mot dem
      skylt('Lars från Kättilbo', () => jag[0].u, 1.2); skylt('Engelbrekt från Morkarlby', () => jag[1].u, 1.75);          // namnen på olika höjd så att de inte ligger på varandra
      plats('Sälen, nyåret 1521'); text('I Sälen hinner två skidlöpare från Mora upp honom, Lars och Engelbrekt.', 1); L.spela('klart'); await vanta(6.5);
      text('Budet om blodbadet har nått Dalarna. Mora har ändrat sig.'); await vanta(6.5);
      // färden tillbaka mot Mora: man åker själv, skidlöparna efter
      hooks = []; const tillbaka = ben4.slice().reverse(), LT = R.length(tillbaka);
      hooks.push(() => { if (!aka) return; jag.forEach((j, k) => { const a = R.along(tillbaka, Math.max(0, aka.d - 0.9 - k * 0.8)); j.u.x = a.x + k * 0.3; j.u.z = a.z; j.u.ang = a.ang; j.u.gar = aka.v > 0.05; j.u.lean = aka.v > 0.05 ? 0.25 : 0; }); });
      await akFard(tillbaka, 1.5, Math.min(LT - 4, 18), 1.05, 'Åk hem', 'Tryck för att åka tillbaka till Mora', { rader: [[3, '', 'Tillsammans åker de tillbaka till Mora.'], [11, '', 'Det är en lång väg genom skogen. Men nu har Mora sin hövitsman.']] });
      UI.film.knapp(null); I.tar = null; await vanta(2);
      UI.film.svart(1, 1.5); text(''); plats(''); await vanta(1.8);
      // ---- Mora, januari 1521 ----
      rensa(); Scene.setSeason(0.04); Scene.jump(mora.x, fz + 1.5, filmD(24)); V.Gustav.place(mora.x, fz - 1.3, 0, 0, 0, 1, false);
      const jubel = []; for (let k = 0; k < 24; k++) { const a = 0.3 + k / 24 * 2.6, d = 1.5 + (k % 4) * 0.45, u = Folk.add(mora.x + Math.cos(a) * d * 1.3, fz + 0.4 + Math.sin(a) * d * 0.7, 'bonde', { ang: Math.PI, pike: k % 3 === 0 }); jubel.push(u); temp.push(u); }
      hooks.push(() => jubel.forEach((u, i) => { u.y = Math.abs(Math.sin(tid * 7 + i)) * 0.09; }));
      UI.film.svart(0, 2); plats('Mora, januari 1521'); Scene.flyTo(mora.x, fz + 1, filmD(17), 6); await vanta(1.5);
      if (PROV) {          // förslag 6: männen höjer vapnen och ropar när han väljs
        provDolj(); musikIgen(); if (V.Musik) V.Musik.spar('vinter');
        for (let k = 0; k < 16; k++) { const a = 0.15 + k / 16 * 2.85, d = 3.4 + (k % 3) * 0.4, u = Folk.add(mora.x + Math.cos(a) * d * 1.3, fz + 0.4 + Math.sin(a) * d * 0.7, 'bonde', { ang: Math.PI, pike: k % 2 === 0 }); jubel.push(u); temp.push(u); }
        jubel.forEach((u, i) => { if (i % 3) u.pike = true; });
        text('Dalkarlarna väljer honom till sin hövitsman.'); L.spela('klart'); Fx.guld(mora.x, mora.y + 0.4, fz, 80, 2.5); await vanta(4.5);
        let n = 0; hooks.push(dt => { jubel.forEach((u, i) => { u.y = Math.abs(Math.sin(tid * 9 + i * 0.7)) * 0.17; }); if ((n += dt) > 0.6) { n = 0; L.spela('sorl'); } });
        L.spela('horn'); text(''); await vanta(6.5); plats('');          // vapnen i luften och ropen: ingen text
      } else {
      text('Dalkarlarna väljer honom till sin ledare.'); L.spela('klart'); Fx.guld(mora.x, mora.y + 0.4, fz, 80, 2.5);
      await vanta(6.5); text(''); plats('');
      }
      I.slut(klar);
    },
    // ---- små scener mitt i spelet -----------------------------------------------------------------
    // Spelet står still medan scenen går. Varje rad bygger på docs/historia.md.
    aktiv: false, scenFart: 1, spelade: 0,
    scener: {
      // Hösten 1518. Kristian kräver sex svenskar som säkerhet för en förhandling. När de är ombord seglar han hem med dem.
      async gisslan() {
        const sth = R.P.stockholm, hav = sth.hav || sth, bort = R.seaPath('stockholm', 'kalmar'); let sx = hav.x, sz = hav.z, d = 0;
        for (let k = 0; k < 60 && Geo.sdAt(sx - 0.3, sz) < -0.45; k++) sx -= 0.3;          // stranden nedanför staden
        Scene.setSeason(0.7);
        const skepp = [0, 1, 2].map(() => { const s = V.skepp('danmark'); s.scale.setScalar(2.1); Scene.scene.add(s); tempM.push(s); return s; });
        const lagg = () => skepp.forEach((s, i) => { const a = R.along(bort, 8.5 + d + i * 2.4); s.position.set(a.x + Math.cos(a.ang) * ((i % 2) - 0.5) * 1.4, 0.02 + Math.sin(tid * 1.4 + i) * 0.03, a.z - Math.sin(a.ang) * ((i % 2) - 0.5) * 1.4); s.rotation.y = a.ang; });
        lagg(); const forst = skepp[0].position, pts = [[sx, sz], [forst.x, forst.z]];
        const bat = V.skepp('sverige'); bat.scale.setScalar(0.95); bat.position.set(sx, 0.02, sz); bat.rotation.y = Math.atan2(forst.x - sx, forst.z - sz); Scene.scene.add(bat); tempM.push(bat);
        const sex = []; for (let i = 0; i < 5; i++) { const u = Folk.add(sx - 1.0 - (i % 3) * 0.32, sz - 0.25 + Math.floor(i / 3) * 0.38, 'borgare', { ang: 1.6 }); sex.push(u); temp.push(u); }
        const ge = gustavE(), star = dt => ge.place(sx - 1.72, sz + 0.2, 1.6, 0, tid, dt, false, true); ge.ang = 1.6; ge.utanRing = true; hooks.push(star); /* inget namn över honom här: att han är en av de sex får man veta i texten (Johannes 2026-11-27) */          // den sjätte är Gustav Eriksson, 22 år
        Scene.jump((sx + forst.x) / 2, sz + 2.4, filmD(30)); plats('Stockholm, hösten 1518'); hooks.push(lagg);
        await vanta(2); text('Kristian har förlorat slaget och vill förhandla. Hans bud kräver sex svenska herrar ombord på skeppen, som säkerhet.'); await vanta(8.5);
        sex.forEach(u => Folk.remove(u)); temp = temp.filter(u => sex.indexOf(u) < 0); hooks = hooks.filter(h => h !== star); ge.g.visible = false;
        await akFard(pts, 0, R.length(pts) - 0.9, 0.7, 'Skicka', 'Tryck för att skicka ut dem', { kd: innerWidth < innerHeight ? 31 : 27, sikt: [forst.x, forst.z], ljud: 'vag', satt: a => { bat.position.set(a.x, 0.02 + Math.sin(tid * 2) * 0.02, a.z); bat.rotation.y = a.ang; } });
        UI.film.knapp(null); I.tar = null; Scene.scene.remove(bat); L.spela('nej'); text('När de sex är ombord hissar Kristian segel.');
        hooks.push(dt => { d = Math.min(26, d + dt * 1.5); const c = Scene.cam, f = Math.min(1, dt * 1.2); c.tx += (forst.x - c.tx) * f; c.tz += (forst.z + 2 - c.tz) * f; c.td = 36; });
        await vanta(6); text('Det blir inget möte. De sex förs till Danmark som fångar. En av dem är Gustav Eriksson, 22 år.'); await vanta(8.5);
      },
      // Midsommar 1523. Stockholm har gett upp efter två års belägring, och den nyvalde kungen rider in längs landsvägen söderifrån till torget.
      async intag() {
        const p = R.P.stockholm, K = B.K, st = V.Varld.tomt.stockholm, T = st && st.plan ? st.plan().torg : { x: 0, z: 0.2 }; Scene.setSeason(0.47);
        let vag = null, bz = -1e9; for (const l of V.Rike.vagarVid('stockholm')) { const q = l.find(q => Math.hypot(q[0] - p.x, q[1] - p.z) > 9) || l[l.length - 1]; if (q[1] > bz) { bz = q[1]; vag = l; } }
        const ut = (vag || [[p.x, p.z], [p.x, p.z + 10]]).filter(q => Math.hypot(q[0] - p.x, q[1] - p.z) < 11).reverse(), mal = [p.x + T.x * K, p.z + T.z * K], pts = ut.concat([mal]);
        const L0 = V.Rike.length(pts), folk = [];
        for (let s = L0 * 0.45; s < L0 - 0.8; s += 0.55) { const a = V.Rike.along(pts, s); for (const sd of [-1, 1]) { const x = a.x + Math.cos(a.ang) * 0.36 * sd, z = a.z - Math.sin(a.ang) * 0.36 * sd; if (Geo.sdAt(x, z) > 0.4 && !V.Filmstad.iHus(st, x, z)) {          /* längs gatan, framför husen och aldrig inne i ett */ const u = Folk.add(x, z, folk.length % 4 === 3 ? 'kvinna' : 'borgare', { ang: a.ang + sd * 1.571 }); folk.push(u); temp.push(u); } } }
        const ge = gustavE(), g = { x: pts[0][0], z: pts[0][1], ang: 0, v: 0 }; hooks.push(dt => ge.place(g.x, g.z, g.ang, g.v, tid, dt, false, false));          // till häst skylt('Gustav', () => g, 1.8);
        Scene.jump(pts[0][0], pts[0][1] + 2, filmD(24)); plats('Stockholm, midsommar 1523');
        await vanta(2); text('Stockholm har gett upp efter två års belägring. Portarna står öppna.'); await vanta(7);
        await akFard(pts, 0, L0 - 0.3, 0.7, 'Rid in', 'Tryck för att rida in i staden', { kd: 20, ljud: 'hov', satt: (a, v) => { g.x = a.x; g.z = a.z; g.ang = a.ang; g.v = v; } });
        UI.film.knapp(null); I.tar = null; folk.forEach((u, i) => setTimeout(() => { u.y = 0.1; setTimeout(() => { u.y = 0; }, 180); }, i * 40)); L.spela('klart');
        text('Gustav rider in i staden som kung.'); await vanta(6.5);
        text('Det är midsommarafton.'); await vanta(6);
      },
      // Juni 1527. Riksdagen i Västerås, i dominikanklostrets sal. Man kallar själv in stånden, ett i taget. Sedan kommer valet.
      async riksdag() {
        const p = R.P.vasteras, K = B.K, st = V.Varld.tomt.vasteras, T = st && st.plan ? st.plan().torg : { x: 0, z: 0.2 }, cx = p.x + T.x * K, cz = p.z + T.z * K; Scene.setSeason(0.45);
        const ge = gustavE(), g = { x: cx, z: cz - 0.9 }; hooks.push(dt => ge.place(g.x, g.z, 0, 0, tid, dt, false, true)); skylt('Kungen', () => g, 1.8);
        const stand = [['Rådet', 'borgare', '#5a2f2f'], ['Adeln', 'borgare', '#2f4f8a'], ['Borgarna', 'borgare', null], ['Bergsmännen', 'bergsman', null], ['Bönderna', 'bonde', null]], skyltar0 = [];
        const kallaIn = k => { const s = stand[k]; if (!s) return; const rz = cz + 0.1 + k * 0.42; for (let i = 0; i < 5; i++) { const x = cx + (i - 2) * 0.38; if (V.Hinder && !V.Hinder.bra(x, rz, 0.15)) continue;          /* inte i eller bakom torgets hus (js/hinder.js) */ const u = Folk.add(x, rz, s[1], s[2] ? { col: s[2], ang: Math.PI } : { ang: Math.PI }); temp.push(u); u.y = 0.1; setTimeout(() => { u.y = 0; }, 160); } skyltar0.push(skylt(s[0], () => ({ x: cx + 1.25, z: rz }), 0.9)); Fx.damm(cx, Geo.groundAt(cx, rz), rz, 4); };
        Scene.cam.lut = 60; Scene.jump(cx, cz + 1.4, filmD(15)); plats('Västerås, juni 1527');
        await vanta(2); text('Kungen har kallat riksdagen till Västerås. Den samlas i dominikanklostrets sal.'); await vanta(7);
        text('Tryck för att kalla in stånden');
        const n = await tryckN('Kalla in', 5, k => { kallaIn(k - 1); L.spela('trumma'); if (k === 2) text(''); }, 20);
        for (let k = n; k < 5; k++) kallaIn(k);
        text('Rådet, 129 adelsmän, borgare, 14 bergsmän och över hundra bönder.'); await vanta(7);
        text('Kronan har stora skulder, och kyrkan äger omkring en femtedel av jorden. Kungen vill att kyrkans rikedomar ska gå till kronan.'); await vanta(8);
        skyltar0.forEach(s => s.bort());
      },
      // 25 juni 1560. Kungen tar farväl av ständerna i rikssalen på Stockholms slott (Johannes 2026-11-28: "man fick inte se hans sista Tal").
      // Han sitter på tronen med sönerna Erik, Johan och Magnus vid sin vänstra sida och Karl, nio år, vid sitt knä. Man kallar in ständerna,
      // låter honom tala, låter ständerna gilla testamentet och låter honom välsigna dem. Talets ord är de som finns bevarade (Hildebrand 1920,
      // Grimberg), på nutida svenska. Raden om att "Sveriges barn ska vilja riva mig upp ur mullen" är inte hans och finns inte med (docs/historia.md).
      async farval() {
        Scene.setSeason(0.47); const q = await salVid('stockholm', [[4.6, 3.0], [4.0, 2.6], [3.4, 2.2]]), W = q.W, Dj = q.D, z0 = q.z - Dj / 2, fx = W / 4.6, fz = Dj / 3.0;          // fx, fz: en mindre sal om det inte finns plats för den stora
        const undan = Folk.units.filter(u => u.vis && Math.hypot(u.x - q.x, u.z - q.z) < W * 0.5 + 1.2); undan.forEach(u => { u.vis = false; }); hooks.push(() => undan.forEach(u => { u.vis = false; }));          // stadens eget folk kliver undan medan scenen går
        const yG = salBygg(q, true), golv = u => { u.y = yG - Geo.groundAt(u.x, u.z); };
        const stall = (x, z, slag, o) => { const u = Folk.add(x, z, slag, o); golv(u); temp.push(u); return u; };
        // kungen på tronen och sönerna vid hans vänstra sida (till höger i bild), var och en efter ålder
        const kung = gamleE(true), kg = { x: q.x, z: z0 + 0.4 }, ka = { sitter: true, armar: 0, huvud: 0 };
        hooks.push(dt => { kung.place(kg.x, kg.z, 0, 0, tid, dt, false, true); kung.g.position.y = yG + (ka.sitter ? 0.07 : 0); if (ka.sitter) sitt(kung); if (ka.armar) armarUpp(kung, ka.armar); huvud(kung, ka.huvud); });
        const sonPlats = [[0.85 * fx, 0.5 * fz + 0.1], [1.42 * fx, 0.78 * fz + 0.1], [1.98 * fx, 1.06 * fz + 0.1]], soner = [erikE(false), (JE = hertigE(JE, 'johan')), (MG = hertigE(MG, 'magnus'))], sonNamn = ['Erik', 'Johan', 'Magnus'];
        soner.forEach((e, i) => { e.utanRing = true; const sx = q.x + sonPlats[i][0], sz = z0 + sonPlats[i][1]; hooks.push(dt => { e.place(sx, sz, -0.25, 0, tid, dt, false, true); e.g.position.y = yG; }); });
        if (!KB) { KB = hertigE(null, 'karl'); KB.g.scale.multiplyScalar(0.72); } KB.g.visible = true;          // Karl är nio år
        const kbP = [q.x + 0.46, z0 + 0.66]; hooks.push(dt => { KB.place(kbP[0], kbP[1], -0.4, 0, tid, dt, false, true); KB.g.position.y = yG; });
        const kungSk = skylt('Kung Gustav', () => kg, 1.85);
        // ständerna: fyra block framför tronen, som kommer in ett i taget när man kallar in dem
        const stand = [['Adeln', 'borgare', { col: '#2f4f8a' }], ['Prästerna', 'borgare', { col: '#1e1c22', col2: '#f2eee2' }], ['Borgarna', 'borgare', {}], ['Bönderna', 'bonde', {}]], block = [], standSk = [];
        const kallaIn = k => { const s = stand[k]; if (!s || block[k]) return; const b = []; for (let i = 0; i < 6; i++) { const col = i % 2, rad = Math.floor(i / 2), x = q.x + [-1.55, -0.62, 0.62, 1.55][k] * fx + (col - 0.5) * 0.36, z = z0 + (1.78 + rad * 0.34) * fz + 0.05; const u = stall(x + (col ? 0.25 : -0.25), q.z + Dj / 2 + 0.9 + rad * 0.3, s[1], Object.assign({ ang: Math.PI }, s[2])); b.push(u); ga(u, x, z, 1.1 + rad * 0.15, Math.PI); } block[k] = b; standSk.push(skylt(s[0], () => ({ x: q.x + [-1.55, -0.62, 0.62, 1.55][k] * fx, z: z0 + 2.12 * fz, gy: yG }), 1.15)); };
        const hopp = (lista, i0) => lista.forEach((u, i) => setTimeout(() => { u.y += 0.09; setTimeout(() => golv(u), 180); }, (i0 || 0) + i * 45));
        Scene.cam.lut = 56; Scene.jump(q.x, q.z + 0.35, filmD(8 + W)); UI.film.svart(0, 1.2); plats('Rikssalen på Stockholms slott, 25 juni 1560');
        await vanta(2); text('Kungen är gammal och sjuk. Han har kallat ständerna till slottet, för mycket ska ordnas medan han lever.'); await vanta(7.5);
        text('Tryck för att kalla in ständerna');
        const n1 = await tryckN('Kalla in', 4, k => { kallaIn(k - 1); L.spela('trumma'); if (k === 2) text(''); }, 20);
        for (let k = n1; k < 4; k++) kallaIn(k);
        await vanta(1.5); text('Från varje härad har två präster och två bönder kommit, och fyra borgare från varje stad. Adeln är här, och biskoparna.'); await vanta(7.5);
        standSk.forEach(s => s.bort());
        const sonSk = soner.map((e, i) => skylt(sonNamn[i], () => ({ x: q.x + sonPlats[i][0], z: z0 + sonPlats[i][1], gy: yG }), 1.75 + (i % 2) * 0.22)); sonSk.push(skylt('Karl', () => ({ x: kbP[0], z: kbP[1], gy: yG }), 1.25));
        text('Kungen sitter på tronen. Vid hans vänstra sida står sönerna Erik, Johan och Magnus, och vid hans knä står Karl, nio år.'); await vanta(8);
        sonSk.forEach(s => s.bort());
        // talet: ett tryck för varje del, och varje del får stå kvar så att man hinner läsa den
        const tal = ['”Kära goda svenska män. Ni ser att jag nu är i ett kungligt palats. För fyrtio år sedan gömde jag mig i skogen, klädd i vadmal, och drack vatten.”',
          '”Det var inte jag som gjorde det. Gud gav herdepojken David seger mot den väldige Goliat. Så har Gud hjälpt mig, och inte för min skull, utan för er skull.”',
          '”Har något gott blivit gjort, så har Gud gjort det. Tacka honom för det. Har jag gjort fel, så förlåt mig, för Guds skull. Det var inte av ondska, utan av mänsklig svaghet.”',
          '”Jag behöver inga stjärnor för att veta det. Jag känner i min egen kropp att min tid snart är slut.”'];
        Scene.flyTo(q.x + 0.4 * fx, z0 + 1.0 * fz, filmD(5 + W * 0.8), 2.5);
        for (let k = 0; k < tal.length; k++) {
          text(k ? '' : 'Tryck för att låta kungen tala');
          await tryckN('Tala', 1, () => { }, 14);
          ka.armar = 0.35; setTimeout(() => { ka.armar = 0; }, 1400); L.spela('sorl'); text(tal[k]); await vanta(k === 2 ? 9.5 : 8.5);
          if (k === 1) { ka.huvud = 0.35; text('Rösten bryts av tårar.'); await vanta(4); ka.huvud = 0; }
        }
        // testamentet läses upp och ständerna gillar det
        Scene.flyTo(q.x, q.z + 0.35, filmD(8 + W), 2.5);
        const skrivare = stall(q.x - 0.85 * fx, z0 + 0.7 * fz, 'borgare', { col: '#3a3440', col2: '#f2eee2', ang: 0.4 }); const skSk = skylt('Kungens skrivare', () => skrivare, 1.15);
        text('Kungens testamente läses upp. Erik ska få kronan. Johan, Magnus och Karl får egna hertigdömen.'); await vanta(8); skSk.bort();
        text('I testamentet förmanar kungen sönerna att älska varandra som kära bröder och hålla ihop.'); await vanta(7.5);
        text('Tryck för att låta ständerna gilla testamentet');
        const n2 = await tryckN('Gilla', 4, k => { hopp(block[k - 1] || []); L.spela('sorl'); if (k === 2) text(''); }, 18);
        for (let k = n2; k < 4; k++) hopp(block[k] || [], (k - n2) * 300);
        text('Ständerna gillar testamentet.'); await vanta(5);
        // välsignelsen: kungen reser sig och sträcker ut händerna, och alla bugar
        text('Tryck för att låta kungen välsigna dem');
        await tryckN('Välsigna', 1, () => { }, 14);
        ka.sitter = false; L.spela('klocka'); Fx.guld(kg.x, yG + 1.6, kg.z, 26, 0.5);
        { let t = 0; const alla = [].concat(...block); hooks.push(dt => { t += dt; ka.armar = Math.min(1, t / 1.2); const b = Math.min(0.38, Math.max(0, t - 0.8) * 0.4); alla.forEach(u => { u.lean = b; }); soner.forEach(e => bugar(e, b * 0.6)); bugar(KB, b * 0.6); }); }
        text('Kungen reser sig och sträcker ut händerna över dem. Han befaller dem i Guds händer.'); await vanta(8);
        text('Alla i salen är djupt rörda.'); await vanta(6.5);
        kungSk.bort(); undan.forEach(u => { u.vis = true; });
      },
      // Hösten 1560. Kungens sista tid och död på Stockholms slott, efter hans själasörjare mäster Hans (Hildebrand 1920, Grimberg).
      // Kammaren är samma lilla teaterscen som rikssalen. Man låter svaret om hans minne höras (kameran flyger då ut över riket man har byggt)
      // och låter honom skriva sina sista ord. Döden själv sker utan att man trycker. Spelas efter rutan om farvälet (main.js slutFilm).
      async dod() {
        Scene.setSeason(0.62); const q = await salVid('stockholm', [[3.6, 2.4], [3.4, 2.2]]), z0 = q.z - q.D / 2;
        const undan = Folk.units.filter(u => u.vis && Math.hypot(u.x - q.x, u.z - q.z) < q.W * 0.5 + 1.2); undan.forEach(u => { u.vis = false; }); hooks.push(() => undan.forEach(u => { u.vis = false; }));
        const yG = salBygg(q, false), golv = u => { u.y = yG - Geo.groundAt(u.x, u.z); };
        const stall = (x, z, slag, o) => { const u = Folk.add(x, z, slag, o); golv(u); temp.push(u); return u; };
        const bx = q.x - 0.35, bz = z0 + 0.52; sang(bx, bz, yG); ljus(bx - 1.2, z0 + 0.3, yG); ljus(bx + 1.15, z0 + 0.3, yG);          // folket står en bit framför sängen, så att man ser kungen
        const kung = gamleE(false); hooks.push(dt => ligg(kung, bx + 0.78, bz, yG + 0.42, dt));
        const drott = stall(bx - 0.72, bz + 0.98, 'kvinna', { col: '#3a2a3a', col2: '#f2eee2', sc: 1.25, ang: Math.PI * 0.95 });
        const hans = stall(bx - 0.1, bz + 1.02, 'borgare', { col: '#1e1c22', col2: '#f2eee2', ang: Math.PI });
        const sten = stall(bx + 0.55, bz + 1.08, 'borgare', { col: '#2f4f8a', ang: Math.PI * 1.1 });
        JE = hertigE(JE, 'johan'); MG = hertigE(MG, 'magnus'); const son = [[JE, bx + 1.32, z0 + 0.85], [MG, bx + 1.72, z0 + 1.15]], sb = { b: 0 };
        son.forEach(([e, x, z]) => hooks.push(dt => { e.place(x, z, -1.2, 0, tid, dt, false, true); e.g.position.y = yG; bugar(e, sb.b); }));
        const knafall = f => [drott, hans, sten].forEach(u => { u.lean = 0.5 * f; u.y = yG - Geo.groundAt(u.x, u.z) - 0.06 * f; });
        const sk = [skylt('Drottning Katarina', () => drott, 1.3), skylt('Johan', () => ({ x: son[0][1], z: son[0][2], gy: yG }), 1.75), skylt('Magnus', () => ({ x: son[1][1], z: son[1][2], gy: yG }), 1.95)];
        const kv = { x: q.x, z: q.z + 0.3 }; Scene.cam.lut = 62; Scene.jump(kv.x, kv.z, filmD(8)); UI.film.svart(0.28, 1.5); plats('Stockholms slott, augusti 1560');
        await vanta(2); text('Den 14 augusti reser Erik mot England. Kungen är redan för sjuk för att följa honom.'); await vanta(7.5);
        text('Drottning Katarina vakar vid hans säng, natt och dag.'); await vanta(6.5); sk.forEach(s => s.bort());
        text('Kungen hoppas att minnet av honom inte ska begravas med hans kropp.'); await vanta(6.5);
        // svaret han får: hans minne lever i landet. Kameran lyfter och flyger ut över riket man har byggt.
        text('Tryck för att höra svaret');
        await tryckN('Lyssna', 1, () => { }, 14);
        text('”Ers nåds minne lever i skogarna och på slätterna, i bergen och dalarna, i älvarna och sjöarna, som ingen förut visste att bruka rätt.”');
        UI.film.svart(0, 2); plats(''); Scene.cam.lut = 0; const S = V.Game.s, vag = ['uppsala', 'sala', 'kopparberget', 'mora'].filter(id => R.P[id] && S.bas[id]);
        Scene.flyTo(q.x, q.z + 4, 60, 3.5); await vanta(3.5);
        for (const id of vag) { const w = R.P[id]; Scene.flyTo(w.x, w.z + 3, 75, 3.4); await vanta(3.4); }
        await vanta(1.5); UI.film.svart(1, 1.2); await vanta(1.4); text('');
        Scene.cam.lut = 62; Scene.jump(kv.x, kv.z, filmD(8)); UI.film.svart(0.28, 1.2); plats('Stockholms slott, hösten 1560'); await vanta(1.4);
        // de sista orden han skriver
        text('Hans högra arm börjar förlamas. Johan vill tala med honom om tron, och kungen ber med händerna om penna och bläck.'); await vanta(7.5);
        text('Tryck för att låta honom skriva');
        await tryckN('Skriv', 1, () => { }, 14);
        await skriv('Ena gångo bekänt och därvid blivit eller hundrade gånger talat …', 5.5); await vanta(3);
        text('Handen orkar inte skriva klart. Han har bekänt sin tro en gång, och vid den står han.'); await vanta(7);
        text('När orden läses upp gråter hans barn.'); sb.b = 0.18; await vanta(5.5); sb.b = 0;
        text('Han förlåter alla som har stått honom emot, och ber alla förlåta honom.'); await vanta(7);
        // den 29 september
        UI.film.svart(1, 1.5); text(''); await vanta(1.8); plats('Stockholms slott, 29 september 1560'); UI.film.svart(0.18, 1.8); await vanta(1.5);
        text('Tidigt på morgonen ligger kungen som i en djup sömn.'); await vanta(6);
        const stenSk = skylt('Sten Eriksson', () => sten, 1.2);
        text('”Han hör oss inte längre”, säger hans svåger Sten Eriksson.'); await vanta(6.5); stenSk.bort();
        const hansSk = skylt('Mäster Hans', () => hans, 1.2); hans.lean = 0.45;
        text('Kyrkoherden mäster Hans böjer sig ned: ”Tror ni på Jesus Kristus och hör min röst, så ge oss ett tecken.”'); await vanta(8); hansSk.bort();
        L.spela('klocka'); text('Kungen svarar med hög röst: ”Ja.”'); { let t = 0; hooks.push(dt => { t += dt; const f = Math.min(1, t / 1.5); knafall(f); sb.b = 0.22 * f; }); } await vanta(6.5);
        text('Klockan åtta på morgonen dör han, tyst och stilla.'); await vanta(4); UI.film.svart(1, 5); await vanta(5.5);
        const ft = document.getElementById('film-text'); plats(''); text('<b>Gustav</b><br><span class="under">Sveriges kung 1523–1560</span>'); if (ft) ft.classList.add('mitt'); await vanta(7);
        text(''); await vanta(1); if (ft) ft.classList.remove('mitt'); undan.forEach(u => { u.vis = true; });
      },
      // ---- nyckelhändelser i Gustavs värld (Johannes 2026-11-28: "minnesvärda moment vid nyckelhändelser i historien") ----------------
      // 6 juni 1523. Rikets män väljer Gustav till kung i Strängnäs. Man låter dem själv rösta, ett stånd i taget.
      async val() {
        const tillbaka = utanHjalte();
        const T = torgVid('strangnas'), cx = T.x, cz = T.z; Scene.setSeason(0.43);
        const ge = gustavE(), g = { x: cx, z: cz - 0.8 }; ge.klad && ge.klad('Hövitsman'); hooks.push(dt => ge.place(g.x, g.z, 0, 0, tid, dt, false, true)); skylt('Gustav Eriksson', () => g, 1.8);
        const stand = [['borgare', '#2f4f8a'], ['borgare', null], ['bergsman', null], ['bonde', null], ['bonde', null]], rader = [];
        stand.forEach((s, r) => { const rad = []; for (let i = 0; i < 6; i++) { const x = cx + (i - 2.5) * 0.36, z = cz + 0.35 + r * 0.38; if (!fritt(T, x, z)) continue; const u = Folk.add(x, z, s[0], s[1] ? { col: s[1], ang: Math.PI } : { ang: Math.PI }); rad.push(u); temp.push(u); } rader.push(rad); });
        const lb = []; for (let i = 0; i < 2; i++) { const x = cx + 1.5, z = cz - 0.6 + i * 0.35; if (fritt(T, x, z)) { const u = Folk.add(x, z, 'borgare', { col: i ? '#f2ede2' : '#b8312a', ang: -1.2 }); lb.push(u); temp.push(u); } }
        if (lb.length) skylt('Lübecks sändebud', () => lb[0], 1.35);
        Scene.cam.lut = 58; Scene.jump(cx, cz + 1.3, filmD(14)); plats('Strängnäs, juni 1523');
        await vanta(2); text('Kristian är avsatt i Danmark och har flytt. Rikets män har samlats i Strängnäs för att välja en kung.'); await vanta(7);
        text('Tryck för att låta rikets män rösta');
        const hylla = k => { const rad = rader[(k - 1) % rader.length] || []; rad.forEach((u, i) => setTimeout(() => { u.y = 0.1; setTimeout(() => { u.y = 0; }, 170); }, i * 50)); L.spela('sorl'); if (k === 2) text(''); };
        const n = await tryckN('Rösta', rader.length, hylla, 20); for (let k = n + 1; k <= rader.length; k++) hylla(k);
        await vanta(1); ge.klad && ge.klad('Kung'); Fx.guld(g.x, Geo.groundAt(g.x, g.z) + 0.7, g.z, 50, 0.5); L.spela('klart'); L.klockton && [0, 1, 2, 3].forEach(k => setTimeout(() => L.klockton(k % 2 ? 294 : 392, undefined, 0.14), k * 650));
        text('Den 6 juni 1523 väljs Gustav Eriksson, 27 år, till Sveriges kung.'); await vanta(7); tillbaka();
      },
      // 1526. Nya testamentet trycks på svenska i Stockholm. Man drar själv pressen, ark för ark.
      async nt() {
        const tillbaka = utanHjalte();
        const T = torgVid('stockholm'), cx = T.x, cz = T.z; Scene.setSeason(0.6);
        const mb = new V.MB(); mb.snow = 0;
        for (const s of [-1, 1]) { mb.box(s * 0.3, 0, 0, 0.07, 0.95, 0.07, '#5d4a38'); mb.box(s * 0.3, 0, 0.4, 0.07, 0.4, 0.07, '#5d4a38'); }
        mb.box(0, 0.88, 0, 0.67, 0.09, 0.14, '#6b5743'); mb.box(0, 0.38, 0.2, 0.62, 0.05, 0.62, '#8a6a44'); mb.box(0, 0.6, 0, 0.08, 0.28, 0.08, '#7b6650'); mb.box(0.12, 0.66, 0, 0.36, 0.03, 0.03, '#3a2e24');          // pressen: ram, bord, skruv och spaken
        const press = B.mesh(mb); press.position.set(cx, Geo.groundAt(cx, cz), cz - 0.4); press.scale.setScalar(B.K * 0.8); Scene.scene.add(press); tempM.push(press);
        const hog = new V.MB(); hog.snow = 0; hog.box(0, 0, 0, 0.3, 0.012, 0.42, '#f2ecd8', { low: '#d8d0b8' }); const ark = [];
        const tr = []; for (let i = 0; i < 2; i++) { const u = Folk.add(cx - 0.5 + i * 1.0, cz - 0.1, 'borgare', { ang: i ? -1.2 : 1.2 }); tr.push(u); temp.push(u); }
        Scene.cam.lut = 64; Scene.jump(cx, cz + 0.3, filmD(8)); plats('Stockholm, 1526');
        await vanta(2); text('Nya testamentet är översatt till svenska, troligen av Laurentius Andreae och Olaus Petri.'); await vanta(7);
        text('Tryck för att dra pressen');
        const dra = k => { const m = B.mesh(hog), x = cx + 0.55 * B.K * 0.8, z = cz - 0.4 + 0.1; m.position.set(x, Geo.groundAt(x, z) + 0.02 + k * 0.018, z); m.rotation.y = (k % 3 - 1) * 0.08; m.scale.setScalar(B.K * 0.8); Scene.scene.add(m); tempM.push(m); ark.push(m); press.position.y = Geo.groundAt(cx, cz - 0.4) - 0.03; setTimeout(() => { press.position.y = Geo.groundAt(cx, cz - 0.4); }, 160); tr.forEach(u => { u.y = 0.06; setTimeout(() => { u.y = 0; }, 160); }); L.spela('trumma'); if (k === 2) text(''); };
        const n = await tryckN('Tryck', 6, dra, 20); for (let k = n + 1; k <= 6; k++) dra(k);
        L.spela('klart'); Fx.guld(cx + 0.45, Geo.groundAt(cx, cz) + 0.3, cz - 0.3, 30, 0.3);
        text('Nu kan den som kan läsa läsa Guds ord på svenska, och präster kan läsa det högt för alla.'); await vanta(7); tillbaka();
      },
      // 1531. Varje sockenkyrka ska lämna en klocka till skulden i Lübeck. Man tar själv ned klockan i Leksand, och dalkarlarna kommer.
      async klockor() {
        const tillbaka = utanHjalte();
        const T = torgVid('leksand'), cx = T.x, cz = T.z; Scene.setSeason(0.62);
        const mb = new V.MB(); mb.snow = 0; for (const sx of [-0.25, 0.25]) for (const sz of [-0.25, 0.25]) mb.push().move(sx, 0, sz).rotZ(-sx * 0.25).rotX(sz * 0.25), mb.box(0, 0, 0, 0.06, 1.1, 0.06, '#5d4a38'), mb.pop();
        mb.box(0, 1.05, 0, 0.5, 0.06, 0.5, '#4a3a2c'); mb.hip(0, 1.11, 0, 0.62, 0.4, 0.62, '#4a3e34', 0.06); const stapel = B.mesh(mb);
        const sx0 = cx - 0.6, sz0 = cz - 0.7; stapel.position.set(sx0, Geo.groundAt(sx0, sz0), sz0); stapel.scale.setScalar(B.K * 0.8); Scene.scene.add(stapel); tempM.push(stapel);
        const kb = new V.MB(); kb.snow = 0; kb.cone(0, 0, 0, 0.13, 0.2, 10, '#8a6a2c', { low: '#5a4418', snowLow: 0, snowTip: 0 }); kb.cyl(0, -0.02, 0, 0.14, 0.14, 0.03, 10, '#9a7a34'); const klocka = B.mesh(kb), k0 = Geo.groundAt(sx0, sz0) + 0.82 * B.K * 0.8;
        klocka.position.set(sx0, k0, sz0); klocka.scale.setScalar(B.K * 0.8); Scene.scene.add(klocka); tempM.push(klocka);
        const fogde = []; for (let i = 0; i < 3; i++) { const u = Folk.add(sx0 + 0.4 + i * 0.3, sz0 + 0.5, 'knekt', { pike: i !== 1, ang: -0.6 }); fogde.push(u); temp.push(u); } skylt('Kungens män', () => fogde[1], 1.3);
        let sving = 0; hooks.push(dt => { sving += dt; klocka.rotation.z = Math.sin(sving * 2.2) * 0.06; });
        Scene.cam.lut = 62; Scene.jump(sx0 + 0.6, sz0 + 0.5, filmD(8.5)); plats('Leksand, 1531');
        await vanta(2); text('Skulden till Lübeck är inte betald. Kungen kräver en klocka från varje kyrka.'); await vanta(7);
        text('Tryck för att ta ned klockan');
        const ned = k => { klocka.position.y = k0 - k * 0.22; L.spela('klocka'); fogde.forEach(u => { u.y = 0.05; setTimeout(() => { u.y = 0; }, 150); }); if (k === 2) text(''); };
        const n = await tryckN('Ta ned', 3, ned, 18); for (let k = n + 1; k <= 3; k++) ned(k);
        const dal = []; for (let i = 0; i < 9; i++) { const u = Folk.add(cx + 3 + (i % 3) * 0.35, cz + 1.2 + Math.floor(i / 3) * 0.35, 'bonde', { gar: true, pike: i % 3 === 0, ang: -1.6 }); dal.push(u); temp.push(u); }
        hooks.push(dt => dal.forEach((u, i) => { const mx = cx + 0.6 + (i % 3) * 0.32; if (u.x > mx) u.x -= dt * 0.6; else u.gar = false; }));
        await vanta(2.5); L.spela('nej'); text('Dalkarlarna kommer. Klockan får inte tas, säger de. Kyrkan är deras.'); await vanta(7);
        text('I Dalarna vägrar de lämna klockorna.'); await vanta(6); tillbaka();
      },
      // 13 januari 1544. Riksdagen i Västerås gör Sverige till ett arvrike. Man låter stånden själva sätta sina sigill.
      async arvrike() {
        const tillbaka = utanHjalte();
        const T = torgVid('vasteras'), cx = T.x, cz = T.z; Scene.setSeason(0.05);
        const ge = gustavE(), g = { x: cx - 0.3, z: cz - 0.8 }; ge.klad && ge.klad('Kung'); hooks.push(dt => ge.place(g.x, g.z, 0, 0, tid, dt, false, true)); skylt('Kung Gustav', () => g, 1.8);
        const ek = erikE(false), e = { x: cx + 0.35, z: cz - 0.75 }; if (!ek._sk0) ek._sk0 = ek.g.scale.x; ek.g.scale.setScalar(ek._sk0 * 0.82);          // pojken hooks.push(dt => ek.place(e.x, e.z, 0, 0, tid, dt, false, true)); skylt('Erik, 10 år', () => e, 1.5);
        const mb = new V.MB(); mb.snow = 0; mb.box(0, 0, 0, 1.0, 0.24, 0.42, '#6b4a2c', { low: '#4f3620' }); mb.box(0, 0.24, 0, 1.06, 0.03, 0.48, '#7a1f2a'); mb.box(0, 0.27, 0, 0.32, 0.005, 0.22, '#f2ecd8'); const bord = B.mesh(mb); bord.position.set(cx, Geo.groundAt(cx, cz), cz - 0.15); bord.scale.setScalar(B.K * 0.85); Scene.scene.add(bord); tempM.push(bord);
        const stand = [['Rådet', 'borgare', '#5a2f2f'], ['Adeln', 'borgare', '#2f4f8a'], ['Prästerna', 'borgare', '#2a2a2a'], ['Borgarna', 'borgare', null], ['Bönderna', 'bonde', null]], sig = [];
        const folk = []; stand.forEach((s, r) => { for (let i = 0; i < 4; i++) { const x = cx + (i - 1.5) * 0.36 + (r % 2) * 0.1, z = cz + 0.45 + r * 0.36; if (!fritt(T, x, z)) continue; const u = Folk.add(x, z, s[1], s[2] ? { col: s[2], ang: Math.PI } : { ang: Math.PI }); temp.push(u); (folk[r] || (folk[r] = [])).push(u); } });
        Scene.cam.lut = 70; Scene.jump(cx, cz + 0.8, filmD(11)); plats('Västerås, januari 1544');
        await vanta(2); text('Kungen har kallat riksdagen till Västerås. Kronan ska inte längre väljas. Den ska gå i arv.'); await vanta(7);
        text('Tryck för att låta stånden sätta sina sigill');
        const satt = k => { const s = stand[k - 1]; if (!s) return; const m = new V.MB(); m.snow = 0; m.cyl(0, 0, 0, 0.035, 0.035, 0.015, 8, '#b3262a'); const x = cx - 0.36 + (k - 1) * 0.18, z = cz - 0.15 + 0.05; const me = B.mesh(m); me.position.set(x, Geo.groundAt(cx, cz) + 0.25 * B.K * 0.85 + 0.01, z); me.scale.setScalar(B.K); Scene.scene.add(me); tempM.push(me); sig.push(me); (folk[k - 1] || []).forEach(u => { u.y = 0.08; setTimeout(() => { u.y = 0; }, 170); }); L.spela('trumma'); if (k === 2) text(''); };
        const n = await tryckN('Sigill', stand.length, satt, 22); for (let k = n + 1; k <= stand.length; k++) satt(k);
        L.spela('klart'); Fx.guld(e.x, Geo.groundAt(e.x, e.z) + 0.6, e.z, 40, 0.4);
        text('Den 13 januari 1544 blir Sverige ett arvrike. Kronan ska gå till kungens äldste son, Erik.'); await vanta(7.5);
        ek.g.scale.setScalar(ek._sk0); tillbaka();
      },
      // 1550. Helsingfors grundas vid Vanda ås mynning. Borgare från fyra städer måste flytta dit. Man bygger själv de första husen.
      async helsingfors() {
        const tillbaka = utanHjalte();
        const p = R.P.helsingfors, hav = p.hav || { x: p.x + 2, z: p.z + 2 }; Scene.setSeason(0.5);
        let cx = p.x, cz = p.z; for (let k = 0; k < 20 && Geo.sdAt(cx, cz) < 0.9; k++) { cx += (p.x - hav.x) * 0.06; cz += (p.z - hav.z) * 0.06; }
        const skepp = []; for (let i = 0; i < 3; i++) { const s = V.skepp('sverige'); s.scale.setScalar(1.4); s.position.set(hav.x + (i - 1) * 1.3, 0.02, hav.z + (i % 2) * 0.8); s.rotation.y = Math.atan2(cx - hav.x, cz - hav.z); Scene.scene.add(s); tempM.push(s); skepp.push(s); }
        const platser = []; for (let i = 0; i < 6; i++) platser.push([cx + (i % 3 - 1) * 0.95, cz + (Math.floor(i / 3) - 0.5) * 0.85]);
        const stader = ['Borgå', 'Ekenäs', 'Raumo', 'Ulvsby'], folk = [];
        Scene.cam.lut = 55; Scene.jump(cx, cz + 1.0, filmD(13)); plats('Vanda å, 1550');
        await vanta(2); text('Handeln med Ryssland går genom Reval. Kungen vill ha en egen stad på den här sidan viken.'); await vanta(7);
        text('Borgare från Borgå, Ekenäs, Raumo och Ulvsby måste flytta hit.'); await vanta(6);
        text('Tryck för att bygga');
        const bygg = k => { const q = platser[k - 1]; if (!q) return; const m = new V.MB(); B.stuga(m, 0.9 + (k % 3) * 0.12, 0.6, 0.34, k % 2 ? 'span' : 'torv', { skorsten: 1, ljus: 1 }); const me = B.mesh(m); me.position.set(q[0], Geo.groundAt(q[0], q[1]), q[1]); me.rotation.y = Math.atan2(hav.x - q[0], hav.z - q[1]); me.scale.setScalar(B.K * 0.75); Scene.scene.add(me); tempM.push(me); Fx.damm(q[0], Geo.groundAt(q[0], q[1]), q[1], 8);
          const u = Folk.add(q[0] + 0.3, q[1] + 0.45, k % 2 ? 'borgare' : 'kvinna', { ang: 0 }); folk.push(u); temp.push(u); if (k <= 4) { const s = skylt('Från ' + stader[k - 1], () => u, 1.2); setTimeout(() => s.bort(), 3500); } L.spela('hammare'); if (k === 2) text(''); };
        const n = await tryckN('Bygg', 6, bygg, 22); for (let k = n + 1; k <= 6; k++) bygg(k);
        L.spela('klart'); text('Staden heter Helsingfors. Den ska ta handeln från Reval.'); await vanta(7); tillbaka();
      },
      // ---- nyckelhändelser i Eriks, Johans, Sigismunds och Karls världar --------------------------------------------------------
      // 14 april 1561. Arboga artiklar: hertigarna Johan och Karl måste lyda kungen. Man läser själv upp artiklarna, en i taget.
      async arboga() {
        const tillbaka = utanHjalte(), T = torgVid('arboga'), cx = T.x, cz = T.z; Scene.setSeason(0.3);
        const ek = erikE(true), e = { x: cx, z: cz - 0.9 }; hooks.push(dt => ek.place(e.x, e.z, 0, 0, tid, dt, false, true)); skylt('Kung Erik', () => e, 1.8);
        const jo = johanE(); jo.klad('Hertig'); const j = { x: cx - 0.55, z: cz + 0.3 }; hooks.push(dt => jo.place(j.x, j.z, Math.PI, 0, tid, dt, false, true)); skylt('Hertig Johan', () => j, 1.7);
        const ka = karlE(false), k = { x: cx + 0.55, z: cz + 0.3 }; hooks.push(dt => ka.place(k.x, k.z, Math.PI, 0, tid, dt, false, true)); skylt('Hertig Karl', () => k, 1.7);
        const folk = []; for (let i = 0; i < 10; i++) { const x = cx + (i % 5 - 2) * 0.36, z = cz + 0.9 + Math.floor(i / 5) * 0.36; if (fritt(T, x, z)) { const u = Folk.add(x, z, i % 2 ? 'borgare' : 'bonde', { ang: Math.PI }); folk.push(u); temp.push(u); } }
        Scene.cam.lut = 60; Scene.jump(cx, cz + 0.9, filmD(12)); plats('Arboga, april 1561');
        await vanta(2); text('Erik litar inte på sina bröder. Vid riksdagen i Arboga ska hertigarna lova att lyda kungen.'); await vanta(7);
        const art = ['Hertigarnas folk ska svära kungen trohet.', 'Deras soldater står under kungens befäl i krig.', 'De får inte sluta förbund utan kungens lov.', 'Den högsta domstolen är kungens.'];
        text('Tryck för att läsa upp artiklarna');
        const las = n => { text(art[n - 1]); L.spela('trumma'); folk.forEach((u, i) => { if (i % 4 === n % 4) { u.y = 0.07; setTimeout(() => { u.y = 0; }, 160); } }); };
        const n = await tryckN('Läs upp', 4, las, 26); for (let q = n + 1; q <= 4; q++) { las(q); await vanta(3); }
        await vanta(3.5); L.spela('nej'); text('Johan skriver under, men motvilligt.'); await vanta(6.5); tillbaka();
      },
      // 1561–1563. Skeppet Mars byggs vid Björkenäs norr om Kalmar. Man bygger själv skrovet, och sedan går hon av stapeln.
      async mars() {
        const tillbaka = utanHjalte(), p = R.P.kalmar, h = p.hav || { x: p.x + 2, z: p.z }, dx = h.x - p.x, dz = h.z - p.z, dl = Math.hypot(dx, dz) || 1, ux = dx / dl, uz = dz / dl; Scene.setSeason(0.55);
        const nx0 = -uz, nz0 = ux, sgn = nz0 < 0 ? 1 : -1;          // en bit norr om staden (Björkenäs), på land vid stranden
        let sx = p.x + nx0 * 3.2 * sgn, sz = p.z + nz0 * 3.2 * sgn; for (let q = 0; q < 30 && Geo.sdAt(sx, sz) < 1.2; q++) { sx -= ux * 0.25; sz -= uz * 0.25; }
        let lx = ux, lz = uz, bast = 1e9; for (let a = 0; a < 16; a++) { const vx = Math.cos(a / 16 * 6.283), vz = Math.sin(a / 16 * 6.283); let d = 0; while (d < 5 && Geo.sdAt(sx + vx * d, sz + vz * d) > 0) d += 0.2; if (d < bast) { bast = d; lx = vx; lz = vz; } }          // sjösättningen går mot närmaste vatten
        const vrid = Math.atan2(lx, lz), steg = [];
        const lagg = st => { const mb = new V.MB(); mb.snow = 0; mb.box(0, 0.06, 0, 0.5, 0.06, 1.6, '#6b5743'); for (let k = -0.7; k <= 0.7; k += 0.35) mb.box(0, 0, k, 0.06, 0.2 + Math.min(st, 3) * 0.08, 0.06, '#b9935f');
          if (st >= 1) mb.box(0, 0.12, 0, 0.18, 0.08, 1.5, '#5a4838'); if (st >= 2) for (let k = -0.6; k <= 0.6; k += 0.2) mb.box(0, 0.16, k, 0.5, 0.03, 0.05, '#7b6650');
          if (st >= 3) { mb.box(0, 0.16, 0, 0.46, 0.22, 1.45, '#6b4a2c', { low: '#4f3620' }); } if (st >= 4) { mb.box(0, 0.38, -0.55, 0.42, 0.2, 0.35, '#7a5a3a'); mb.box(0, 0.38, 0.6, 0.38, 0.14, 0.25, '#7a5a3a'); }
          const m = B.mesh(mb); m.position.set(sx, Geo.groundAt(sx, sz), sz); m.rotation.y = vrid; m.scale.setScalar(B.K * 1.1); Scene.scene.add(m); tempM.push(m); steg.forEach(q => { Scene.scene.remove(q); }); steg.push(m); return m; };
        lagg(0);
        const folk = []; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283, x = sx + Math.cos(a) * 1.1, z = sz + Math.sin(a) * 1.1; if (Geo.sdAt(x, z) > 0.4) { const u = Folk.add(x, z, i % 2 ? 'bonde' : 'knekt', { ang: Math.atan2(sx - x, sz - z) }); folk.push(u); temp.push(u); } }
        Scene.cam.lut = 55; Scene.jump(sx, sz + 1.2, filmD(11)); plats('Björkenäs, 1561');
        await vanta(2); text('Erik vill ha ett krigsskepp större än något som har funnits. Vid Björkenäs norr om Kalmar sträcks kölen.'); await vanta(7);
        text('Tryck för att bygga');
        const bygg = q => { lagg(q); L.spela('hammare'); Fx.damm(sx, Geo.groundAt(sx, sz) + 0.1, sz, 8); folk.forEach(u => { u.y = 0.06; setTimeout(() => { u.y = 0; }, 140); }); if (q === 2) text(''); };
        const n = await tryckN('Bygg', 4, bygg, 22); for (let q = n + 1; q <= 4; q++) bygg(q);
        text('1563 går hon av stapeln.'); steg.forEach(q => Scene.scene.remove(q));
        const s = V.skepp('sverige', true); s.scale.setScalar(2.6); s.rotation.y = vrid; Scene.scene.add(s); tempM.push(s); let d = 0;
        const ut = bast + 1.4; hooks.push(dt => { d = Math.min(ut, d + dt * 0.7); s.position.set(sx + lx * d, Math.max(0.02, Geo.groundAt(sx + lx * d, sz + lz * d)), sz + lz * d); });
        Scene.flyTo(sx + lx * ut * 0.6, sz + lz * ut * 0.6 + 1.2, filmD(13), 3); L.spela('klart'); await vanta(4);
        text('Skeppet heter Mars, men folk kallar henne Makalös.'); await vanta(7); tillbaka();
      },
      // 10 juli 1569. Johan och Katarina kröns samma dag i Uppsala domkyrka. Man bär själv fram de två kronorna.
      async johankroning() {
        const tillbaka = utanHjalte(), T = torgVid('uppsala'), cx = T.x, cz = T.z; Scene.setSeason(0.52);
        const jo = johanE(); jo.klad('Hertig'); const j = { x: cx - 0.3, z: cz - 0.7 }; hooks.push(dt => jo.place(j.x, j.z, 0, 0, tid, dt, false, true)); skylt('Johan', () => j, 1.7);
        const kat = Folk.add(cx + 0.3, cz - 0.7, 'kvinna', { col: '#8a2a3a', col2: '#f2eee2', sc: 1.35, ang: 0 }); temp.push(kat); skylt('Katarina', () => kat, 1.4);
        for (let i = 0; i < 12; i++) { const x = cx + (i % 6 - 2.5) * 0.36, z = cz + 0.4 + Math.floor(i / 6) * 0.38; if (fritt(T, x, z)) temp.push(Folk.add(x, z, i < 6 ? 'borgare' : 'bonde', i < 6 ? { col: '#2f4f8a', ang: Math.PI } : { ang: Math.PI })); }
        const krona = (x, z) => { const mb = new V.MB(); mb.snow = 0; mb.cyl(0, 0, 0, 0.07, 0.075, 0.045, 10, '#e8c040', { low: '#a8801e' }); for (let k = 0; k < 6; k++) { const v = k / 6 * 6.283; mb.cone(Math.cos(v) * 0.068, 0.045, Math.sin(v) * 0.068, 0.014, 0.035, 4, '#e8c040'); } const m = B.mesh(mb); m.scale.setScalar(B.K * 1.4); Scene.scene.add(m); tempM.push(m); return m; };
        Scene.cam.lut = 64; Scene.jump(cx, cz + 0.6, filmD(11)); plats('Uppsala, 10 juli 1569');
        await vanta(2); text('Erik är avsatt och sitter fången. Johan ska krönas i Uppsala domkyrka, och drottning Katarina med honom.'); await vanta(7.5);
        text('Tryck för att bära fram kronorna');
        const bar = q => { if (q === 1) { jo.klad('Kung'); Fx.guld(j.x, Geo.groundAt(j.x, j.z) + 0.75, j.z, 30, 0.3); } else { const m = krona(); m.position.set(kat.x, Geo.groundAt(kat.x, kat.z) + 0.58, kat.z); Fx.guld(kat.x, Geo.groundAt(kat.x, kat.z) + 0.7, kat.z, 30, 0.3); } L.spela('klocka'); };
        const n = await tryckN('Bär fram', 2, bar, 18); for (let q = n + 1; q <= 2; q++) bar(q);
        L.spela('klart'); text('Johan III och Katarina Jagellonica är krönta samma dag.'); await vanta(7); tillbaka();
      },
      // 18 maj 1595. Freden i Teusina vid gränsen mot Ryssland. Man skriver själv under, för kungen.
      async teusina() {
        const tillbaka = utanHjalte(), T = torgVid('teusina'), cx = T.x, cz = T.z; Scene.setSeason(0.38);
        const mb = new V.MB(); B.talt(mb); mb.push().move(0.9, 0, 0); B.talt(mb); mb.pop(); mb.box(0.45, 0, 0.55, 0.6, 0.22, 0.3, '#6b4a2c', { low: '#4f3620' }); mb.box(0.45, 0.22, 0.55, 0.64, 0.02, 0.34, '#2f4f8a'); const lag = B.mesh(mb); lag.position.set(cx - 0.6, Geo.groundAt(cx, cz), cz - 0.6); lag.scale.setScalar(B.K); Scene.scene.add(lag); tempM.push(lag);
        const bx = cx, bz = cz + 0.15, sv = [], ry = [];
        for (let i = 0; i < 6 && sv.length < 4; i++) { const x = bx - 1.2 - (i % 2) * 0.35, z = bz + Math.floor(i / 2) * 0.35 - 0.35; if (!fritt(T, x, z)) continue; const u = Folk.add(x, z, 'borgare', { col: '#2f4f8a', ang: 1.571 }); sv.push(u); temp.push(u); }
        for (let i = 0; i < 6 && ry.length < 4; i++) { const x = bx + 1.2 + (i % 2) * 0.35, z = bz + Math.floor(i / 2) * 0.35 - 0.35; if (!fritt(T, x, z)) continue; const u = Folk.add(x, z, 'rysk', { ang: -1.571 }); ry.push(u); temp.push(u); }
        if (!sv.length) sv.push(Folk.add(bx - 0.6, bz + 0.4, 'borgare', { col: '#2f4f8a' })); if (!ry.length) ry.push(Folk.add(bx + 0.6, bz + 0.4, 'rysk'));
        skylt('Sten Banér', () => sv[0], 1.35); skylt('Tsarens sändebud', () => ry[0], 1.7);
        Scene.cam.lut = 60; Scene.jump(bx, bz + 0.8, filmD(12)); plats('Teusina, maj 1595');
        await vanta(2); text('Kriget mot Ryssland har pågått i tjugofem år. I byn Teusina vid gränsen möts sändebuden.'); await vanta(7);
        const pkt = ['Estland blir svenskt.', 'Kexholm går tillbaka till Ryssland.'];
        text('Tryck för att skriva under');
        const skriv = q => { text(pkt[q - 1]); const u = q === 1 ? sv[0] : ry[0]; u.x = bx + (q === 1 ? -0.25 : 0.25); u.z = bz + 0.4; L.spela('trumma'); Fx.guld(u.x, Geo.groundAt(u.x, u.z) + 0.4, u.z, 14, 0.2); };
        const n = await tryckN('Skriv under', 2, skriv, 20); for (let q = n + 1; q <= 2; q++) { skriv(q); await vanta(3); }
        await vanta(3.5); L.spela('klart'); text('Den 18 maj 1595 är det fred i Teusina.'); await vanta(6.5); tillbaka();
      },
      // 1604. Riksdagen i Norrköping: hertig Johan avsäger sig tronen, och Karl blir kung. Man låter stånden hylla honom.
      async norrkoping() {
        const tillbaka = utanHjalte(), T = torgVid('norrkoping'), cx = T.x, cz = T.z; Scene.setSeason(0.2);
        const ka = karlE(false), k = { x: cx, z: cz - 0.8 }; hooks.push(dt => ka.place(k.x, k.z, 0, 0, tid, dt, false, true)); skylt('Karl', () => k, 1.8);
        const hj = Folk.add(cx + 0.75, cz - 0.55, 'borgare', { col: '#5a2f2f', ang: -0.8 }); temp.push(hj); const hs = skylt('Hertig Johan, 15 år', () => hj, 1.35);
        const rader = []; for (let r = 0; r < 4; r++) { const rad = []; for (let i = 0; i < 6; i++) { const x = cx + (i - 2.5) * 0.36, z = cz + 0.35 + r * 0.38; if (!fritt(T, x, z)) continue; const u = Folk.add(x, z, r === 3 ? 'bonde' : r === 2 ? 'bergsman' : 'borgare', r === 0 ? { col: '#2f4f8a', ang: Math.PI } : { ang: Math.PI }); rad.push(u); temp.push(u); } rader.push(rad); }
        Scene.cam.lut = 58; Scene.jump(cx, cz + 1.0, filmD(12)); plats('Norrköping, 1604');
        await vanta(2); text('Sigismund är avsatt. Hans halvbror hertig Johan avsäger sig sin rätt till tronen.'); await vanta(7);
        text('Tryck för att låta stånden hylla Karl');
        const hyll = q => { (rader[q - 1] || []).forEach((u, i) => setTimeout(() => { u.y = 0.1; setTimeout(() => { u.y = 0; }, 170); }, i * 50)); L.spela('sorl'); if (q === 2) text(''); };
        const n = await tryckN('Hylla', 4, hyll, 20); for (let q = n + 1; q <= 4; q++) hyll(q);
        karlE(true); Fx.guld(k.x, Geo.groundAt(k.x, k.z) + 0.7, k.z, 40, 0.4); L.spela('klart'); hs.bort();
        text('Karl blir Sveriges kung. Kronan ska sedan gå till hans söner.'); await vanta(7); tillbaka();
      },
      // 1571. Riksdagen har beslutat en tiondel av allt silver, all koppar och all boskap till Älvsborgs lösen. Man tar själv emot silvret.
      async silverskatt() {
        const p = R.P.stockholm, K = B.K, st = V.Varld.tomt.stockholm, T = st && st.plan ? st.plan().torg : { x: 0, z: 0.2 }, cx = p.x + T.x * K, cz = p.z + T.z * K; Scene.setSeason(0.5);
        const mb = new V.MB(); mb.snow = 0; mb.box(0, 0, 0, 0.5, 0.28, 0.34, '#6b4a2c', { low: '#4f3620' }); mb.box(0, 0.28, 0, 0.52, 0.06, 0.36, '#8a6a44'); const kista = B.mesh(mb); kista.position.set(cx, Geo.groundAt(cx, cz), cz - 0.3); kista.scale.setScalar(K); Scene.scene.add(kista); tempM.push(kista);
        const hog = new V.MB(); hog.snow = 0; hog.cone(0, 0, 0, 0.2, 0.18, 6, '#d8dde2', { snowLow: 0, snowTip: 0 }); const silver = B.mesh(hog); silver.position.set(cx, Geo.groundAt(cx, cz) + 0.48, cz - 0.3); silver.scale.setScalar(0.01); Scene.scene.add(silver); tempM.push(silver);
        const ek = johanE(), g = { x: cx - 0.9, z: cz - 0.5 }; hooks.push(dt => ek.place(g.x, g.z, 0.6, 0, tid, dt, false, true)); skylt('Kung Johan', () => g, 1.8);
        const kon = []; for (let i = 0; i < 6; i++) { const u = Folk.add(cx + 0.2 + i * 0.4, cz + 1.4 + (i % 2) * 0.2, 'bonde', { ang: Math.PI }); kon.push(u); temp.push(u); }
        Scene.cam.lut = 60; Scene.jump(cx, cz + 1.2, filmD(13)); plats('Stockholm, 1571');
        await vanta(2); text('Älvsborg ska lösas ut. I varje socken skrivs det upp vad gårdarna äger, och på det tas en skatt.'); await vanta(6);
        text('Tryck för att ta emot silvret');
        let fyllt = 0; const n = await tryckN('Ta emot', 6, k => { const u = kon[k - 1]; if (u) { u.x = cx + 0.2; u.z = cz - 0.05; u.y = 0.08; setTimeout(() => { u.y = 0; }, 180); } fyllt = k / 6; silver.scale.setScalar(K * (0.3 + fyllt * 0.9)); Fx.guld(cx, Geo.groundAt(cx, cz) + 0.5, cz - 0.3, 14, 0.4); L.spela('kop'); if (k === 2) text(''); }, 20);
        if (n < 6) silver.scale.setScalar(K * 1.2);
        text('Silver, koppar och boskap kommer in från hela riket.'); await vanta(6);
      },
      // September 1587. Sigismund seglar från Kalmar för att bli kung i Polen.
      async avsked() {
        const p = R.P.kalmar, K = B.K, hav = p.hav || { x: p.x + 3, z: p.z }, ut = R.seaPath('kalmar', 'bornholm'), L0 = Math.min(R.length(ut), 16); Scene.setSeason(0.7);
        const skepp = V.skepp('sverige', true); skepp.scale.setScalar(2.1); const a0 = R.along(ut, 0.5); skepp.position.set(a0.x, 0.02, a0.z); skepp.rotation.y = a0.ang; Scene.scene.add(skepp); tempM.push(skepp);
        const ek = johanE(), g = { x: p.x + 0.9, z: p.z + 0.6 }; hooks.push(dt => ek.place(g.x, g.z, Math.atan2(hav.x - g.x, hav.z - g.z), 0, tid, dt, false, true)); skylt('Kung Johan', () => g, 1.8);
        const sig = { x: a0.x, z: a0.z }; skylt('Sigismund', () => ({ x: skepp.position.x, z: skepp.position.z }), 1.6);
        Scene.jump((g.x + a0.x) / 2, (g.z + a0.z) / 2 + 2, filmD(22)); plats('Kalmar, september 1587');
        await vanta(2); text('Sigismund är 21 år. Han ska bli kung i Polen.'); await vanta(6);
        text('Sverige och Polen ska inte blandas samman, står det i stadgarna.'); await vanta(6);
        await akFard(ut, 0.5, L0, 0.7, 'Segla', 'Tryck för att segla', { kd: 26, ljud: 'vag', sikt: [g.x, g.z], satt: (a) => { skepp.position.set(a.x, 0.02 + Math.sin(tid * 1.4) * 0.03, a.z); skepp.rotation.y = a.ang; } });
        UI.film.knapp(null); I.tar = null; text('Sigismund seglar mot Polen.'); await vanta(5);
      },
      // September 1589. Johan möter sin son i Reval och vill få honom hem. Råden sätter stopp.
      async revalmote() {
        const p = R.P.reval, K = B.K, st = V.Varld.tomt.reval, T = st && st.plan ? st.plan().torg : { x: 0, z: 0.2 }, cx = p.x + T.x * K, cz = p.z + T.z * K; Scene.setSeason(0.7);
        const ek = johanE(), g = { x: cx - 0.35, z: cz - 0.3 }; hooks.push(dt => ek.place(g.x, g.z, 1.4, 0, tid, dt, false, true)); skylt('Kung Johan', () => g, 1.8);
        const sig = Folk.add(cx + 0.4, cz - 0.3, 'borgare', { col: '#6a1f2a', sc: 1.3, ang: -1.4 }); temp.push(sig); skylt('Sigismund', () => sig, 1.6);
        const rad = []; for (let i = 0; i < 8; i++) { const u = Folk.add(cx + (i - 3.5) * 0.36, cz + 0.6 + (i % 2) * 0.25, 'borgare', { ang: Math.PI }); rad.push(u); temp.push(u); }
        Scene.cam.lut = 60; Scene.jump(cx, cz + 1.1, filmD(13)); plats('Reval, september 1589');
        await vanta(2); text('Johan har inte sett sin son på två år. Han vill att Sigismund ska komma hem till Sverige.'); await vanta(7);
        text('Tryck för att övertala honom');
        await tryckN('Övertala', 3, k => { L.spela('sorl'); sig.y = 0.06; setTimeout(() => { sig.y = 0; }, 160); if (k === 1) text(''); }, 15);
        L.spela('nej'); text('Råden i båda länderna sätter stopp. Sigismund stannar i Polen.'); await vanta(6.5);
      },
      // 1604. De första nio stugorna i den nya staden på Hisingen, mitt emot Älvsborg.
      async goteborg() {
        const p0 = R.P.goteborg, K = B.K; Scene.setSeason(0.35); let p = null;
        for (let k = 0; k < 24 && !p; k++) { const an = k * 0.785, r = 3 + (k >> 3) * 0.8, x = p0.x + Math.cos(an) * r, z = p0.z + Math.sin(an) * r; if (Geo.sdAt(x, z) > 1.6) p = { x, z }; }          // en tom plats på land en bit från staden
        p = p || p0;
        const platser = []; for (let i = 0; i < 9; i++) platser.push({ x: p.x + (i % 3 - 1) * 1.0, z: p.z + (Math.floor(i / 3) - 1) * 0.9, a: 0 });          // tre rader med tre stugor
        while (platser.length < 9) platser.push({ x: p.x + (platser.length - 4) * 0.5, z: p.z + 1.6, a: 0 });
        for (let i = 0; i < 6; i++) temp.push(Folk.add(p.x - 1 + i * 0.4, p.z + 2.1 + (i % 2) * 0.2, 'borgare'));
        Scene.cam.lut = 58; Scene.jump(p.x, p.z + 1.4, filmD(15)); plats('Hisingen, 1604');
        await vanta(2); text('Holländska köpmän ska bo i den nya staden vid Göta älv, mitt emot Älvsborg.'); await vanta(6.5);
        text('Tryck för att bygga');
        const n = await tryckN('Bygg', 9, k => { const q = platser[k - 1], mb = new V.MB(); B.stuga(mb, 0.9 + (k % 3) * 0.1, 0.6, 0.34, k % 2 ? 'span' : 'torv', { skorsten: k % 3 === 0 ? 1 : 0 }); const m = B.mesh(mb); m.position.set(q.x, Geo.groundAt(q.x, q.z), q.z); m.rotation.y = -q.a; m.scale.setScalar(K * 0.45); Scene.scene.add(m); tempM.push(m); Fx.damm(q.x, Geo.groundAt(q.x, q.z), q.z, 12); L.spela('hammare'); if (k === 1) text(''); }, 25);
        L.spela('klart'); text('Nio stugor står på Hisingen. Staden ska heta Göteborg.'); await vanta(6);
      },
      // Mars 1607. Karl IX kröns i Uppsala domkyrka, tre år efter att han blev kung.
      async karlkroning() {
        const p = R.P.uppsala, K = B.K, st = V.Varld.tomt.uppsala, T = st && st.plan ? st.plan().torg : { x: 0, z: 0.2 }, cx = p.x + T.x * K, cz = p.z + T.z * K; Scene.setSeason(0.2);
        const ka = karlE(false), g = { x: cx, z: cz - 0.4 }; hooks.push(dt => ka.place(g.x, g.z, 0, 0, tid, dt, false, true)); skylt('Karl', () => g, 1.8);
        for (let i = 0; i < 10; i++) temp.push(Folk.add(cx + (i - 4.5) * 0.34, cz + 0.7 + (i % 2) * 0.25, i % 3 ? 'borgare' : 'bonde', { ang: Math.PI }));
        Scene.cam.lut = 60; Scene.jump(cx, cz + 1.1, filmD(13)); plats('Uppsala, mars 1607');
        await vanta(2); text('Karl har kallat sig kung i flera år. Nu ska han krönas i Uppsala domkyrka.'); await vanta(6.5);
        text('Tryck för att bära fram kronan');
        await tryckN('Bär fram', 3, k => { L.spela('sorl'); if (k === 1) text(''); }, 15);
        karlE(true); Fx.guld(g.x, Geo.groundAt(g.x, g.z) + 0.6, g.z, 30, 0.5); L.spela('klocka'); text('Karl IX är krönt. Klockorna ringer i Uppsala.'); await vanta(6);
      },
      // 1611. Karl hos bergsfolket i Bergslagen, där Filipstad grundas.
      async bergsfolket() {
        const p = R.P.filipstad, K = B.K, cx = p.x - 0.6, cz = p.z + 1.6; Scene.setSeason(0.3);
        const mb = new V.MB(); B.stuga(mb, 1.1, 0.7, 0.38, 'torv', { skorsten: 1, ljus: 1 }); const hus = B.mesh(mb); hus.position.set(cx, Geo.groundAt(cx, cz), cz - 0.5); hus.scale.setScalar(K); Scene.scene.add(hus); tempM.push(hus);
        const ka = karlE(true), g = { x: cx - 0.7, z: cz + 0.3 }; hooks.push(dt => ka.place(g.x, g.z, 1.2, 0, tid, dt, false, true)); skylt('Kung Karl', () => g, 1.8);
        const folk = []; for (let i = 0; i < 4; i++) { const u = Folk.add(cx + 0.1 + i * 0.3, cz - 0.1, i === 3 ? 'kvinna' : 'bonde', { ang: Math.PI * 1.3, vis: false }); folk.push(u); temp.push(u); }
        Scene.cam.lut = 58; Scene.jump(cx, cz + 1.1, filmD(12)); plats('Bergslagen, 1611');
        await vanta(2); text('Karl tycker om bergsfolket, och de tycker om honom.'); await vanta(6);
        text('Tryck för att hälsa på');
        await tryckN('Hälsa på', 4, k => { const u = folk[k - 1]; if (u) { u.vis = true; u.z = cz + 0.2; } L.spela('sorl'); if (k === 1) text(''); }, 16);
        folk.forEach(u => { u.vis = true; });
        text('Han äter av deras mat och sover i deras sängar, och talar med dem som deras like.'); await vanta(7);
        L.spela('klart'); text('Den nya staden här får heta Filipstad, efter prins Karl Filip.'); await vanta(6);
      },
      // 30 september 1593. Sigismund kommer till Stockholm med drottning Anna.
      async ankomst() {
        const p = R.P.stockholm, K = B.K, st = V.Varld.tomt.stockholm, T = st && st.plan ? st.plan().torg : { x: 0, z: 0.2 }, cx = p.x + T.x * K, cz = p.z + T.z * K; Scene.setSeason(0.72);
        const in_ = R.seaPath('danzig', 'stockholm'), L0 = R.length(in_), d0 = Math.max(0, L0 - 15), d1 = Math.max(d0 + 2, L0 - 1.2);
        const skepp = V.skepp('sverige', true); skepp.scale.setScalar(2.1); const a0 = R.along(in_, d0); skepp.position.set(a0.x, 0.02, a0.z); skepp.rotation.y = a0.ang; Scene.scene.add(skepp); tempM.push(skepp);
        skylt('Sigismund och Anna', () => ({ x: skepp.position.x, z: skepp.position.z }), 1.7);
        for (let i = 0; i < 7; i++) temp.push(Folk.add(cx + (i - 3) * 0.34, cz + 0.9 + (i % 2) * 0.22, 'borgare'));
        Scene.jump(a0.x, a0.z + 2, filmD(22)); plats('Stockholm, 30 september 1593');
        await vanta(2); text('Sigismund är 27 år och kung av Polen. Nu kommer han för att ta Sveriges krona.'); await vanta(6);
        text('Med honom reser drottning Anna och påvens sändebud Germanico Malaspina.'); await vanta(6);
        await akFard(in_, d0, d1, 0.7, 'Segla', 'Tryck för att segla in till Stockholm', { kd: 24, ljud: 'vag', sikt: [cx, cz], satt: (a) => { skepp.position.set(a.x, 0.02 + Math.sin(tid * 1.4) * 0.03, a.z); skepp.rotation.y = a.ang; } });
        UI.film.knapp(null); I.tar = null; L.spela('klocka'); text('Kungen är framme i sitt arvrike.'); await vanta(5);
      },
      // Februari 1594. Sigismund lovar att hålla fast vid Uppsala mötes beslut, och kröns i Uppsala domkyrka.
      async forsakran() {
        const p = R.P.uppsala, K = B.K, st = V.Varld.tomt.uppsala, T = st && st.plan ? st.plan().torg : { x: 0, z: 0.2 }, cx = p.x + T.x * K, cz = p.z + T.z * K; Scene.setSeason(0.12);
        const mb = new V.MB(); mb.snow = 0; mb.box(0, 0, 0, 0.7, 0.32, 0.36, '#6b4a2c', { low: '#4f3620' }); mb.box(0, 0.32, 0, 0.74, 0.04, 0.4, '#8a6a44'); mb.box(0, 0.36, 0, 0.26, 0.012, 0.18, '#f4ead0');
        const bord = B.mesh(mb); bord.position.set(cx, Geo.groundAt(cx, cz), cz - 0.2); bord.scale.setScalar(K); Scene.scene.add(bord); tempM.push(bord);
        const ek = sigE(), g = { x: cx - 0.1, z: cz - 0.75 }; hooks.push(dt => ek.place(g.x, g.z, 0, 0, tid, dt, false, true)); skylt('Kung Sigismund', () => g, 1.8);
        const ka = karlE(), kg = { x: cx + 0.75, z: cz + 0.25 }; hooks.push(dt => ka.place(kg.x, kg.z, -2.4, 0, tid, dt, false, true)); skylt('Hertig Karl', () => kg, 1.8);
        for (let i = 0; i < 8; i++) temp.push(Folk.add(cx + (i - 3.5) * 0.36, cz + 0.85 + (i % 2) * 0.25, 'borgare', { ang: Math.PI }));
        Scene.cam.lut = 60; Scene.jump(cx, cz + 1.1, filmD(13)); plats('Uppsala, februari 1594');
        await vanta(2); text('Ständerna kröner inte Sigismund förrän han lovar att hålla fast vid Uppsala mötes beslut.'); await vanta(7);
        text('Tryck för att skriva under');
        await tryckN('Skriv under', 3, k => { L.spela('sorl'); if (k === 1) text(''); }, 15);
        L.spela('klocka'); text('Den 19 februari kröns Sigismund och Anna i Uppsala domkyrka.'); await vanta(6);
        text('I hemlighet har kungen skrivit en protest till påven.'); await vanta(6);
      },
      // Slutet av september 1598. Efter Stångebro skriver kungen under i Linköping, och sedan äter han middag med hertig Karl på slottet.
      async linkoping() {
        const p = R.P.linkoping, K = B.K, cx = p.x + 0.3, cz = p.z + 2.5; Scene.setSeason(0.74);
        const mb = new V.MB(); mb.snow = 0; mb.box(0, 0, 0, 1.1, 0.3, 0.42, '#6b4a2c', { low: '#4f3620' }); mb.box(0, 0.3, 0, 1.16, 0.04, 0.48, '#f2eee2');
        const bord = B.mesh(mb); bord.position.set(cx, Geo.groundAt(cx, cz), cz); bord.scale.setScalar(K); Scene.scene.add(bord); tempM.push(bord);
        const ek = sigE(), g = { x: cx - 0.85, z: cz }; hooks.push(dt => ek.place(g.x, g.z, Math.PI / 2, 0, tid, dt, false, true)); skylt('Kung Sigismund', () => g, 1.8);
        const ka = karlE(), kg = { x: cx + 0.85, z: cz }; hooks.push(dt => ka.place(kg.x, kg.z, -Math.PI / 2, 0, tid, dt, false, true)); skylt('Hertig Karl', () => kg, 1.8);
        for (let i = 0; i < 4; i++) temp.push(Folk.add(cx + (i - 1.5) * 0.4, cz + (i % 2 ? 0.55 : -0.55), 'borgare', { ang: i % 2 ? Math.PI : 0 }));
        Scene.cam.lut = 58; Scene.jump(cx, cz + 1.2, filmD(13)); plats('Linköping, september 1598');
        await vanta(2); text('Kungen har förlorat vid Stångebro. Hertig Karl ställer sina villkor.'); await vanta(6.5);
        text('Tryck för att skriva under');
        await tryckN('Skriv under', 3, k => { L.spela('sorl'); if (k === 1) text(''); }, 15);
        text('Hären ska skickas hem, och kungen ska regera efter lag och ed.'); await vanta(6);
        L.spela('klart'); text('Sedan äter kungen och hertigen middag på Linköpings slott.'); await vanta(6.5);
      },
      // 29 juni 1561. Erik går från Uppsala slott till domkyrkan på en röd matta, och man bär själv fram de nya regalierna.
      async kroning() {
        const p = R.P.uppsala, K = B.K, S = V.Filmstad.stad('uppsala'); Scene.setSeason(0.47); if (S) stader.push(S);
        // från slottets port till domkyrkans västport, längs gatorna och runt husen (Johannes 2026-11-28: han gick genom byggnaderna)
        const bo = S && S.borg ? S.borg : [p.x + 2.4 * K, p.z - 1.5 * K], dm = S && S.dom ? S.dom : [p.x - 0.9 * K, p.z - 1.9 * K], ds = S ? S.domSkala : 0.72;
        const a0 = [bo[0], bo[1] + 1.0 * K], b0 = [dm[0] + 0.3 * ds * K, dm[1] + 1.1 * ds * K + 0.75];          // framför kyrkans långsida, så att kyrkan står bakom honom när regalierna bärs fram
        const a = S ? S.narmast(a0[0], a0[1]) : a0, b = S ? S.narmast(b0[0], b0[1]) : b0, vag = S ? S.vag(a, b) : [a, b], L0 = R.length(vag);
        // den röda mattan längs vägen, bit för bit
        { const mb = new V.MB(); mb.snow = 0; for (let i = 1; i < vag.length; i++) { const q = vag[i - 1], r = vag[i], l = Math.hypot(r[0] - q[0], r[1] - q[1]); if (l < 1e-3) continue; mb.push().move((q[0] + r[0]) / 2, Geo.groundAt((q[0] + r[0]) / 2, (q[1] + r[1]) / 2) + 0.015, (q[1] + r[1]) / 2).rotY(Math.atan2(r[0] - q[0], r[1] - q[1])); mb.box(0, 0, 0, 0.34, 0.02, l + 0.06, '#b3262a', { low: '#8a1f24' }); mb.pop(); } const m = B.mesh(mb); Scene.scene.add(m); tempM.push(m); }
        // vakterna med sköldarna på båda sidor om mattan, bara där det är fri gata
        for (let d = 0.9; d < L0 - 1.6; d += 1.05) { const q = R.along(vag, d); for (const s of [-1, 1]) { const x = q.x + Math.cos(q.ang) * 0.42 * s, z = q.z - Math.sin(q.ang) * 0.42 * s; if ((!S || S.ledig(x, z)) && (!V.Hinder || V.Hinder.syns(x, z, 42))) temp.push(Folk.add(x, z, 'knekt', { pike: true, ang: q.ang - s * 1.571 })); } }          // bara där de syns, inte bakom husen (js/hinder.js)
        const ek = erikE(false), g = { x: a[0], z: a[1], ang: R.along(vag, 0).ang, v: 0 }; hooks.push(dt => ek.place(g.x, g.z, g.ang, g.v, tid, dt, false, true)); skylt('Erik', () => g, 1.8);
        Scene.jump(a[0], a[1] + 1.5, filmD(17)); plats('Uppsala, 29 juni 1561');
        await vanta(2); text('Erik går från slottet till domkyrkan på en röd matta, under en himmel av röd sammet.'); await vanta(6);
        await akFard(vag, 0, L0 - 0.1, 0.6, 'Gå', 'Tryck för att gå till kyrkan', { kd: 16, ljud: 'steg', satt: (q, v) => { g.x = q.x; g.z = q.z; g.ang = q.ang; g.v = v; } });
        UI.film.knapp(null); I.tar = null; g.v = 0;
        text('Vakterna bär sköldar med hans valspråk: Gud ger åt vem han vill.'); await vanta(6);
        // regalierna: fyra kuddar på en bänk framför kungen, och på varje kudde läggs en sak fram när man trycker
        let rikt = 0; for (const r of [0, 0.6, -0.6, 1.2, -1.2, 1.571, -1.571]) { const q = [g.x + Math.sin(r) * 0.6, g.z + Math.cos(r) * 0.6]; if (!S || (S.ledig(q[0], q[1]) && S.ledig(q[0] + Math.cos(r) * 0.4, q[1] - Math.sin(r) * 0.4) && S.ledig(q[0] - Math.cos(r) * 0.4, q[1] + Math.sin(r) * 0.4))) { rikt = r; break; } }
        g.ang = rikt;          // kungen vänder sig mot kameran, och bänken med regalierna står framför honom, där gatan är fri
        const fx = Math.sin(g.ang), fz = Math.cos(g.ang), sx = Math.cos(g.ang), sz = -Math.sin(g.ang), bankX = g.x + fx * 0.6, bankZ = g.z + fz * 0.6;
        { const mb = new V.MB(); mb.snow = 0; mb.box(0, 0, 0, 0.9, 0.14, 0.2, '#6b4a2c', { low: '#4f3620' }); for (let i = 0; i < 4; i++) mb.box(-0.33 + i * 0.22, 0.14, 0, 0.18, 0.035, 0.15, '#7a1f2a', { low: '#5a1620' }); const m = B.mesh(mb); m.position.set(bankX, Geo.groundAt(bankX, bankZ), bankZ); m.rotation.y = g.ang; m.scale.setScalar(K * 0.75); Scene.scene.add(m); tempM.push(m); }
        const GULD = '#e8c040', GULDL = '#a8801e', BLA = '#2f5aa8', regal = [
          mb => { mb.cyl(0, 0, 0, 0.065, 0.07, 0.04, 10, GULD, { low: GULDL }); for (let k = 0; k < 8; k++) { const v = k / 8 * 6.283; mb.cone(Math.cos(v) * 0.065, 0.04, Math.sin(v) * 0.065, 0.014, 0.03, 4, GULD); } for (const r of [0, 1.571]) { mb.push().rotY(r); for (let k = 0; k <= 6; k++) { const v = k / 6 * 3.1416; mb.box(Math.cos(v) * 0.06, 0.04 + Math.sin(v) * 0.06, 0, 0.012, 0.012, 0.012, GULD); } mb.pop(); } mb.blob(0, 0.035, 0, 0.055, 0.03, 0.055, '#8a1f2a', { snow: 0 }); mb.blob(0, 0.112, 0, 0.016, 0.016, 0.016, BLA, { snow: 0 }); mb.box(0, 0.125, 0, 0.006, 0.03, 0.006, GULD); },          // kronan: sluten, med byglar över
          mb => { mb.push().rotZ(1.571); mb.cyl(0, -0.11, 0, 0.008, 0.008, 0.22, 6, GULD, { low: GULDL }); mb.blob(0, 0.115, 0, 0.018, 0.018, 0.018, GULD, { snow: 0 }); mb.pop(); },          // spiran
          mb => { mb.blob(0, 0.035, 0, 0.035, 0.035, 0.035, GULD, { low: GULDL, snow: 0 }); mb.box(0, 0.07, 0, 0.008, 0.035, 0.008, GULD); mb.box(0, 0.085, 0, 0.026, 0.008, 0.008, GULD); },          // äpplet med korset
          mb => { mb.box(0, 0.006, 0, 0.13, 0.012, 0.012, GULD, { low: GULDL }); mb.cyl(-0.075, 0, 0, 0.022, 0.022, 0.012, 8, GULD); mb.box(0.055, 0.006, 0.014, 0.02, 0.012, 0.03, GULD); }          // nyckeln
        ], namn = ['Kronan', 'Spiran', 'Äpplet', 'Nyckeln'];
        const namnSk = [], visa = k => { const mb = new V.MB(); mb.snow = 0; regal[k](mb); const m = B.mesh(mb), x = bankX + sx * (-0.33 + k * 0.22) * K * 0.75, z = bankZ + sz * (-0.33 + k * 0.22) * K * 0.75, y = Geo.groundAt(bankX, bankZ) + 0.18 * K * 0.75; m.position.set(x, y, z); m.rotation.y = g.ang; m.scale.setScalar(K * 1.6); Scene.scene.add(m); tempM.push(m); Fx.guld(x, y + 0.1, z, 18, 0.15); namnSk.push(skylt(namn[k], () => ({ x, z }), 0.45 + (k % 2) * 0.22)); return m; };
        Scene.cam.lut = 52; Scene.flyTo(bankX, bankZ + 0.3, filmD(7.5), 2.5); await vanta(2.5);
        const delar = ['Kronan. En sluten krona har ingen kung i Norden haft förut.', 'Spiran.', 'Äpplet.', 'Nyckeln. Den finns inte i något annat land.'], visade = [];
        text('Tryck för att bära fram regalierna');
        const n = await tryckN('Bär fram', 4, k => { text(delar[k - 1]); L.spela('klocka'); visade.push(visa(k - 1)); }, 26);
        for (let k = n; k < 4; k++) { text(delar[k]); visade.push(visa(k)); await vanta(3); }
        await vanta(3.5); erikE(true); Scene.flyTo(g.x, g.z + 0.6, filmD(10), 2); visade[0].visible = false; namnSk.forEach(q => q.bort()); Fx.guld(g.x, Geo.groundAt(g.x, g.z) + 0.8, g.z, 30, 0.4); L.spela('klart');
        text('Ärkebiskop Laurentius Petri predikar, och Erik svär sin ed på Bibeln.'); await vanta(7);
      },
      // 17–21 december 1560. Erik för sin far och dennes två första drottningar till graven i Uppsala domkyrka (SBL Erik XIV, 15412). Liktåget och
      // jordfästningen efter Hildebrand, Sveriges historia IV s. 445–447, och sv. Wikipedia, Gustav Vasa. Lugnt och värdigt: man trycker bara för att gå med
      // i tåget, resten sker av sig självt (Johannes 2026-11-29). Antalet knektar skiljer sig mellan källorna och sägs inte. Svante Sture och svärdet finns
      // bara hos Hildebrand och är inte med.
      async begravning() {
        const K = B.K, P0 = R.path('stockholm', 'uppsala'), LP = R.length(P0), sth = R.P.stockholm; Scene.setSeason(0.97);
        let ut = 0; for (let s = 0; s < LP; s += 0.25) { const q = R.along(P0, s); if (Math.hypot(q.x - sth.x, q.z - sth.z) > 5.5) { ut = s; break; } }          // utanför staden
        const d0 = Math.min(LP - 2, ut + 3.5), d1 = Math.min(LP - 1, d0 + 13);
        // likbåren: svart kläde och tre kistor, kungens i mitten
        const bar = () => { const mb = new V.MB(); mb.snow = 0; const ej = { snowTop: 0 }; mb.box(0, 0, 0, 0.9, 0.3, 1.4, '#1c1a1e', { low: '#121014', snowTop: 0 }); mb.box(0, 0.3, 0, 0.96, 0.04, 1.46, '#2a2630', ej);
          for (const [x, s] of [[-0.29, 0.86], [0, 1], [0.29, 0.86]]) { mb.box(x, 0.34, 0, 0.24 * s, 0.17 * s, 1.0 * s, '#3a2a1e', { low: '#2a1e14', snowTop: 0 }); mb.box(x, 0.34 + 0.17 * s, 0, 0.26 * s, 0.02, 1.02 * s, '#d9b030', ej); }
          mb.box(0, 0.53, 0.05, 0.03, 0.012, 0.34, '#e8c040', ej); mb.box(0, 0.53, 0.12, 0.16, 0.012, 0.03, '#e8c040', ej);          // korset på kungens kista
          const m = B.mesh(mb); m.userData.hinderEj = true; Scene.scene.add(m); tempM.push(m); return m; };
        const mb0 = bar(), fl = B.flagga('sverige'); fl.scale.setScalar(0.9); fl.userData.hinderEj = true; Scene.scene.add(fl); tempM.push(fl);
        // tåget, från de främsta till de sista: rel = hur långt före (+) eller efter (-) likbåren, sid = åt sidan
        const folk = [], stall = (rel, sid, slag, o) => { const u = Folk.add(sth.x, sth.z, slag, Object.assign({ ang: 0 }, o)); temp.push(u); folk.push({ u, rel, sid }); return u; };
        for (const [rel, sid] of [[4.6, -0.24], [4.6, 0.24], [4.2, -0.24], [4.2, 0.24]]) stall(rel, sid, 'knekt', { pike: true });
        const baner = stall(3.5, 0, 'borgare', { col: '#2f4f8a' }); stall(3.5, -0.34, 'borgare', { col: '#1e1c22' }); stall(3.5, 0.34, 'borgare', { col: '#1e1c22' });
        const ledare = stall(2.55, -0.3, 'borgare', { col: '#2f4f8a' });
        for (const [rel, sid] of [[-2.75, -0.24], [-2.75, 0.24], [-3.15, -0.24], [-3.15, 0.24]]) stall(rel, sid, 'borgare', { col: '#2f4f8a' });
        const [kh, h1, h2] = hastar(3), ek = erikE(false), jo = (JE = hertigE(JE, 'johan')), ma = (MG = hertigE(MG, 'magnus'));
        if (!KB) { KB = hertigE(null, 'karl'); KB.g.scale.multiplyScalar(0.72); } KB.g.visible = true; [ek, jo, ma, KB].forEach(e => { e.utanRing = true; });
        const pos = (d, rel, sid) => { const q = R.along(P0, Math.max(0, Math.min(LP, d + rel))); return { x: q.x + Math.cos(q.ang) * sid, z: q.z - Math.sin(q.ang) * sid, ang: q.ang }; };
        const lagg = (d, v, dt) => {
          folk.forEach(f => { const q = pos(d, f.rel, f.sid); f.u.x = q.x; f.u.z = q.z; f.u.ang = q.ang; f.u.gar = v > 0.05; });
          { const q = pos(d, 3.5, 0); fl.position.set(q.x + Math.cos(q.ang) * 0.12, Geo.groundAt(q.x, q.z) + 0.1, q.z - Math.sin(q.ang) * 0.12); fl.rotation.y = q.ang; }          // rikets baner
          { const q = pos(d, 2.55, 0.12); utanRyttare(kh, q.x, q.z, q.ang, v * 0.4, dt); }          // kungens häst, ledd
          { const q = pos(d, 1.05, -0.2); utanRyttare(h1, q.x, q.z, q.ang, v * 0.4, dt); } { const q = pos(d, 1.05, 0.2); utanRyttare(h2, q.x, q.z, q.ang, v * 0.4, dt); }
          { const q = pos(d, 0, 0); mb0.position.set(q.x, Geo.groundAt(q.x, q.z), q.z); mb0.rotation.y = q.ang; }
          for (const [e, rel, sid] of [[ek, -1.0, 0], [jo, -1.55, -0.3], [ma, -1.55, 0.3], [KB, -2.05, 0]]) { const q = pos(d, rel, sid); e.place(q.x, q.z, q.ang, v, tid, dt, false, true); }
        };
        let dNu = d0; hooks.push(dt => { if (!aka) lagg(dNu, 0, dt); });
        const s0 = pos(d0, 0, 0); Scene.cam.lut = 0; Scene.jump(s0.x, s0.z + 1.5, filmD(15)); plats('Stockholm, 17 december 1560');
        const sk = [skylt('Erik', () => pos(dNu, -1.0, 0), 1.8), skylt('Kungens häst', () => pos(dNu, 2.55, 0.12), 1.3)];
        await vanta(2); text('Erik har kommit hem till Stockholm. Nu ska hans far föras till Uppsala domkyrka och begravas där, med sina två första drottningar.'); await vanta(8);
        text('Främst går knektarna. Sedan bärs rikets baner och landskapens vapen, och kungens häst leds utan ryttare.'); await vanta(7); sk[1].bort();
        await akFard(P0, d0, d1, 0.45, 'Gå', 'Tryck för att gå med i tåget', { kd: 15, ljud: 'steg', satt: (a, v, t, dt) => { dNu = aka.d; lagg(aka.d, v, dt); }, rader: [[d0 + 2.5, null, 'Erik och hans bröder går efter kistorna.'], [d0 + 8, null, 'Vägen till Uppsala tar flera dagar.']] });
        UI.film.knapp(null); I.tar = null; sk[0].bort(); await vanta(1.5);
        // ---- Uppsala domkyrka, 21 december ----
        UI.film.svart(1, 1.2); text(''); await vanta(1.4); hooks = []; rensa(); hastar(0); [ek, jo, ma, KB].forEach(e => { e.g.visible = false; });
        const p = R.P.uppsala, S = V.Filmstad.stad('uppsala'); if (S) stader.push(S);
        const dm = S && S.dom ? S.dom : [p.x - 0.9 * K, p.z - 1.9 * K]; Scene.jump(dm[0], dm[1] + 3, filmD(12)); await vanta(0.6);
        try { if (V.Hinder && V.Hinder.prov) { V.Hinder.nollstall(); V.Hinder.prov({ sikt: false }); } } catch (e) { /* utan gångbarhet: vid kyrkan */ }
        const q = salPlats('uppsala', 2.4, 2.6, { ref: dm, sikt: 2.5 }) || salPlats('uppsala', 2.4, 2.6, { ref: dm, sikt: 1.2 }) || salPlats('uppsala', 2.4, 2.6, { ref: dm }) || { x: dm[0], z: dm[1] + 2.6 };          // nära kyrkan, och inget hus mellan gruppen och kameran
        const z0 = q.z - 1.3, bx = q.x, bz = z0 + 0.8, mot = Math.atan2(dm[0] - bx, dm[1] - bz);          // norra kanten mot kyrkan; mot = riktningen till kyrkan
        const mb1 = bar(); mb1.position.set(bx, Geo.groundAt(bx, bz), bz); mb1.rotation.y = mot;
        const stalla = (x, z, slag, o) => { const u = Folk.add(x, z, slag, o); temp.push(u); return u; };
        const peder = stalla(bx - 0.4, z0 + 0.15, 'borgare', { col: '#1e1c22', col2: '#f2eee2', ang: 0 }), arke = stalla(bx + 0.4, z0 + 0.15, 'borgare', { col: '#2a2630', col2: '#d9b030', ang: 0 });
        const sonP = [[ek, bx, bz + 1.15], [jo, bx - 0.6, bz + 1.4], [ma, bx + 0.6, bz + 1.4], [KB, bx, bz + 1.65]];
        hooks.push(dt => sonP.forEach(([e, x, z]) => { e.g.visible = true; e.place(x, z, Math.PI, 0, tid, dt, false, true); }));
        for (let i = 0; i < 8; i++) stalla(bx + (i % 4 - 1.5) * 0.4, bz + 2.1 + Math.floor(i / 4) * 0.35, 'borgare', { col: i % 3 ? '#2f4f8a' : '#3a3440', ang: Math.PI });
        const av = Math.hypot(dm[0] - bx, dm[1] - bz); Scene.cam.lut = 54; Scene.jump((bx + dm[0]) / 2, (bz + dm[1]) / 2 + 1.0, filmD(Math.min(16, 10 + av * 0.6)));          /* både gruppen och kyrkan i bild */ UI.film.svart(0, 1.5); plats('Uppsala domkyrka, 21 december 1560'); await vanta(2);
        text('Tåget är framme i Uppsala.'); await vanta(5);
        let ps = skylt('Peder Svart', () => peder, 1.2); text('Biskop Peder Svart i Västerås, som en gång var kungens predikant, håller likpredikan.'); await vanta(8); ps.bort();
        ps = skylt('Ärkebiskop Laurentius Petri', () => arke, 1.2); text('Ärkebiskop Laurentius Petri jordfäster kungen.'); await vanta(7); ps.bort();
        { let t = 0; hooks.push(dt => { t += dt; const f = Math.min(1, t / 4) * 1.1, x = bx + Math.sin(mot) * f, z = bz + Math.cos(mot) * f; mb1.position.set(x, Geo.groundAt(x, z), z); }); }          // kistorna bärs mot kyrkan
        UI.film.svart(0.55, 4); text('Kung Gustav vilar i Uppsala domkyrka, med sina två första drottningar.'); await vanta(7);
        text('Erik är kung, men han är ännu inte krönt.'); await vanta(6);
      },

      // 24 maj 1567, Uppsala slott. Allvarligt och lugnt: inget blod, bara det som hände. Ingen knapp att trycka på.
      async sturemord() {
        const p = R.P.uppsala, K = B.K, bx = p.x + 2.4 * K, bz = p.z - 1.5 * K; Scene.setSeason(0.4);
        Scene.jump(bx, bz + 2.2, filmD(20)); plats('Uppsala slott, 24 maj 1567');
        await vanta(2); text('Sturarna sitter fångna på slottet. Kungen besöker Svante Sture och ber honom om förlåtelse.'); await vanta(8);
        text('Sedan förlorar kungen all besinning.'); await vanta(6);
        UI.film.svart(0.65, 2); await vanta(2.5);
        text('Svante Sture och hans söner Nils och Erik dödas, och med dem Abraham Stenbock och Ivar Ivarsson.'); await vanta(8);
        text('Kungen flyr ut i landet. Ingen vet var han är.'); await vanta(7);
        UI.film.svart(0, 2); await vanta(1);
        text('Adeln i hela riket är skräckslagen.'); await vanta(7);
      },
      // 4 juli 1568. Kungen gifter sig med Karin Månsdotter inför alla. Man ringer själv i kyrkklockorna.
      async brollop() {
        const p = R.P.stockholm, K = B.K, st = V.Varld.tomt.stockholm, T = st && st.plan ? st.plan().torg : { x: 0, z: 0.2 }, cx = p.x + T.x * K, cz = p.z + T.z * K; Scene.setSeason(0.5);
        const ek = erikE(true), g = { x: cx - 0.25, z: cz - 0.55 }; hooks.push(dt => ek.place(g.x, g.z, 0, 0, tid, dt, false, true)); skylt('Kung Erik', () => g, 1.8);
        const karin = Folk.add(cx + 0.3, cz - 0.55, 'kvinna', { col: '#f2eee2', col2: '#8a1f24', sc: 1.3, ang: 0 }); temp.push(karin); skylt('Karin Månsdotter', () => karin, 1.6);
        const folk = []; for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) { const u = Folk.add(cx + (i - 3) * 0.36, cz + 0.3 + r * 0.4, (i + r) % 3 ? 'borgare' : 'kvinna', { ang: Math.PI }); folk.push(u); temp.push(u); }
        Scene.cam.lut = 60; Scene.jump(cx, cz + 1.3, filmD(14)); plats('Stockholm, 4 juli 1568');
        await vanta(2); text('Kungen gifter sig med Karin Månsdotter, en knekts dotter. De har redan två barn, Sigrid och Gustav.'); await vanta(8);
        text('Tryck för att ringa i kyrkklockorna');
        await tryckN('Ring', 4, k => { L.spela('klocka'); folk.forEach((u, i) => { if (i % 4 === k % 4) { u.y = 0.1; setTimeout(() => { u.y = 0; }, 200); } }); if (k === 2) text(''); }, 18);
        text('Dagen efter kröns Karin till drottning.'); await vanta(6);
      },
      // 1516. Ärkebiskopen stängs in i sin borg Stäket. Man slår själv läger runt borgen, tält för tält, tills ringen är sluten.
      async staket() {
        const K = B.K, p = R.P.staket, ring = []; Scene.setSeason(0.75);
        for (let i = 0; i < 16; i++) { const a = 1.2 + i * 0.3927, x = p.x + Math.cos(a) * 3.3, z = p.z + Math.sin(a) * 2.7; if (Geo.sdAt(x, z) > 0.45) ring.push([x, z]); }          // bara på land: mot vattnet stänger sjön
        const per = Math.max(1, Math.ceil(ring.length / 6)); let satta = 0;
        const talt = () => { const q = ring[satta++]; if (!q) return; const mb = new V.MB(); B.talt(mb); const m = B.mesh(mb); m.position.set(q[0], Geo.groundAt(q[0], q[1]), q[1]); m.rotation.y = satta * 1.7; m.scale.setScalar(K); Scene.scene.add(m); tempM.push(m);
          let fx = q[0] + (p.x - q[0]) * 0.16, fz = q[1] + (p.z - q[1]) * 0.16; if (V.Hinder && !V.Hinder.bra(fx, fz, 0.15)) { const l = Math.hypot(q[0] - p.x, q[1] - p.z) || 1; fx = q[0] + (q[0] - p.x) / l * 0.55; fz = q[1] + (q[1] - p.z) / l * 0.55; }          // bakom borgen syns han inte: då står han utanför sitt tält (js/hinder.js)
          const u = Folk.add(fx, fz, satta % 2 ? 'knekt' : 'bonde', { pike: true, ang: Math.atan2(p.x - q[0], p.z - q[1]) }); temp.push(u); Fx.damm(q[0], Geo.groundAt(q[0], q[1]), q[1], 5); };
        Scene.jump(p.x, p.z + 1.6, filmD(25)); plats('Stäket vid Mälaren, 1516');
        await vanta(2); text('Ärkebiskop Gustav Trolle vägrar svära Sten Sture trohet. Sten Sture stänger in honom i hans borg.'); await vanta(7);
        text('Tryck för att slå läger runt borgen');
        await tryckN('Slå läger', 6, k => { for (let j = 0; j < per; j++) talt(); L.spela('hammare'); L.spela('trumma'); if (k === 2) text(''); }, 18);
        while (satta < ring.length) talt();
        text('Striden gäller också Stäkets län: ska det höra till kyrkan eller till riket?'); await vanta(7);          // bara det nya: att han är instängd och vägrar svära trohet har raden ovan sagt (Johannes 2026-12-01: inga upprepningar)
        text('Flera av rådets herrar tror inte på Sten Kristiernssons bekännelse.');          // SBL 34642: "En rad rådsherrar hade uttalat misstro till Sten Cristiernssons bekännelse" (raden om rykten från Danmark saknade källa) await vanta(6);
      },
      // November 1517. Riksmötet har avsatt ärkebiskopen, och alla sätter sitt sigill under brevet. Biskop Brask ska ha lagt en lapp under sitt.
      async sigill() {
        // Brasklappen i människoskala (js/film1512.js, Johannes 2026-12-03: "Den är klar"): salen i Stockholm, herrarnas sigill och Brasks lapp, på en egen duk
        // ovanpå kartan. Kartscenen nedan spelas bara om filmen saknas.
        if (V.Film1512) { await I._storFilm('sigill'); return; }
        // På en öppen plats nära torget (Johannes 2026-11-28: "de står i husen och det är otydligt"): bordet med brevet i mitten, Sten Sture bakom det,
        // herrarna i en båge framför. Var och en går fram till bordet när man trycker, sätter sitt röda sigill och går tillbaka.
        const K = B.K, T = torgVid('stockholm'), tx = T.x, tz = T.z, gy = Geo.groundAt(tx, tz); Scene.setSeason(0.87);
        const bord = new V.MB(); bord.snow = 0; bord.box(0, 0, 0, 0.95, 0.3, 0.46, '#6b4a2c', { low: '#4f3620' }); bord.box(0, 0.3, 0, 0.7, 0.012, 0.36, '#efe3c6');
        const bm = B.mesh(bord); bm.position.set(tx, gy, tz); bm.scale.setScalar(K); Scene.scene.add(bm); tempM.push(bm);
        const st = { x: tx, z: tz - 0.62 }; hooks.push(dt => V.Gustav.place(st.x, st.z, 0, 0, tid, dt, false, true)); skylt('Sten Sture', () => st, 1.7);          // bakom bordet, vänd mot oss
        // sju herrar i en båge framför bordet, Brask sist (i biskopens violett)
        const herrar = [], hem = [];
        for (let i = 0; i < 7; i++) {
          const sid = i < 4 ? -1 : 1, rad = i < 4 ? i : i - 4; let x = tx + sid * (0.95 + (rad % 2) * 0.05), z = tz - 0.15 + rad * 0.36;          // på båda sidor om bordet, så att bordet syns
          if (!fritt(T, x, z)) { const q = T.S ? V.Filmstad.sok.narmast(T.S, x, z) : [x, z]; x = q[0]; z = q[1]; }
          const o = { ang: Math.atan2(tx - x, tz - z) }; if (i === 6) Object.assign(o, { col: '#6a2a7a', col2: '#f2eee2', sc: 1.12 });
          const u = Folk.add(x, z, 'borgare', o); herrar.push(u); hem.push([x, z, o.ang]); temp.push(u);
        }
        const sigill = k => { const mb = new V.MB(); mb.snow = 0; mb.cyl(-0.27 + k * 0.09, 0.312, 0.08, 0.04, 0.04, 0.018, 10, '#b8312a', { cap: '#c8423a' }); const m = B.mesh(mb); m.position.copy(bm.position); m.scale.setScalar(K); Scene.scene.add(m); tempM.push(m); Fx.guld(tx + (-0.27 + k * 0.09) * K, gy + 0.45, tz + 0.1, 10, 0.12); return m; };
        // en herre går fram, sätter sigillet och går tillbaka
        const fram = (i, klar) => { const u = herrar[i], [hx, hz, ha] = hem[i], mx = tx + (-0.27 + i * 0.09) * K, mz = tz + 0.55; let t = 0;
          const h = dt => { t += dt; const f = t < 0.5 ? t / 0.5 : t < 0.9 ? 1 : Math.max(0, 1 - (t - 0.9) / 0.5); u.x = hx + (mx - hx) * f; u.z = hz + (mz - hz) * f; u.gar = t < 0.5 || (t > 0.9 && t < 1.4); u.ang = t < 0.9 ? Math.atan2(mx - hx, mz - hz) : Math.atan2(hx - mx, hz - mz); if (t >= 0.5 && !h.satt) { h.satt = 1; klar(); } if (t >= 1.4) { u.x = hx; u.z = hz; u.ang = ha; u.gar = false; hooks = hooks.filter(q => q !== h); } };
          hooks.push(h); };
        // stadens eget folk kliver undan medan scenen går
        const undan = Folk.units.filter(u => u.vis && herrar.indexOf(u) < 0 && Math.hypot(u.x - tx, u.z - tz) < 3.5); undan.forEach(u => { u.vis = false; }); hooks.push(() => undan.forEach(u => { u.vis = false; }));
        Scene.cam.lut = 52; Scene.jump(tx, tz + 0.15, filmD(12)); plats('Stockholm, november 1517');          // längre ut, så att hela mötet syns (Johannes 2026-11-28: "väldigt inzoomad")
        await vanta(2); text('Mötet har bestämt: ärkebiskopen avsätts och hans borg ska rivas. Nu sätter alla sitt sigill under brevet.'); await vanta(8);
        text('Tryck för att sätta sigillen');
        const n = await tryckN('Sigill', 6, k => { fram(k - 1, () => { sigill(k - 1); L.spela('trumma'); }); if (k === 2) text(''); }, 20);
        for (let k = n; k < 6; k++) sigill(k);
        await vanta(1.6);
        // Brask: lappen syns en kort stund innan sigillet läggs över den
        const brask = skylt('Biskop Brask', () => herrar[6], 1.25); Scene.flyTo(tx + 0.35, tz + 0.15, filmD(12), 1.6);
        let lapp = null; fram(6, () => { const mb = new V.MB(); mb.snow = 0; mb.box(0.27, 0.314, 0.08, 0.09, 0.004, 0.06, '#fffbe8'); lapp = B.mesh(mb); lapp.position.copy(bm.position); lapp.scale.setScalar(K); Scene.scene.add(lapp); tempM.push(lapp); setTimeout(() => { sigill(6); L.spela('trumma'); }, 900); });
        text('Biskop Brask gömmer en lapp under sitt sigill: "Härtill är jag nödd och tvungen."', 1); await vanta(8); brask.bort();
        Scene.flyTo(tx, tz + 0.15, filmD(12), 1.5);
        text('Den som har sitt sigill under brevet har varit med om att avsätta en ärkebiskop.'); await vanta(7);
        undan.forEach(u => { u.vis = true; });
      },
      // 1519: flykten från Kalø till Lübeck (dit kommer han i september). Lübeck är byggt som spelets egna städer (filmstad.js): torg, gator, mur och hamn,
      // och den som går följer gatorna runt husen (Johannes 2026-11-28: han gick genom husen).
      // Kalø är ingen stad: borgen "blev anlagt på en ø ude i Kalø Vig, som blev forbundet med fastlandet via en dæmning" (i dag en 800 m
      // lång landtunga), med "borgens centrale hovedtårn"; Rønde ligger 2 km bort (da. Wikipedia, Kalø Slotsruin, läst 2026-11-29).
      // Kartan har inte viken, så vattnet runt holmen målas dit medan scenen går, och flykten går över dämningen mot land i norr.
      // Tornets och murens form och material står inte: ett fyrkantigt grått torn i en ringmur och ett långt hus.
      async kalo() {
        const K = B.K, Fs = V.Filmstad, lb = R.P.lubeck; Scene.setSeason(0.71);
        // ---- Kalø: borgen på holmen i Kalø Vig, dämningen åt nordost till land ----
        // Ruinen ligger på holmen 56,2746 N 10,4668 Ö och dämningen (Kalø Slotsdæmning) går åt nordost till land vid 56,281 N 10,479 Ö
        // (OpenStreetMap, lästa 2026-11-29). Kusten följer OpenStreetMap här (geo.js KUST_RUTOR). Johannes 2026-11-29: "det ser inte ut som
        // danmark ... så man inte gör den där stora viken": förut målades en bred rund vik runt borgen på land. Nu ligger holmen längst in i den
        // riktiga viken, där ruinen ligger, och borgen är ritad mindre (holmen är liten). Kartans vik är bara ett par rutor bred där, så vattnet
        // runt holmen målas lite bredare än viken (ingen ring på land). Holmen och dämningen är egna nät ovanpå vattnet.
        const r0 = Geo.toWorld(10.4668, 56.2746), d0 = Geo.toWorld(10.479, 56.281), SK = 0.6, RH = 1.05;
        let k = null; for (let r = 0; r <= 4 && !k; r += 0.1) for (let a = 0; a < 6.283; a += 0.2) { const x = r0[0] + Math.cos(a) * r, z = r0[1] + Math.sin(a) * r; if (Geo.sdAt(x, z) < -0.12) { k = { x, z }; break; } }
        if (!k) k = { x: r0[0], z: r0[1] };
        const mark = Fs.sparaMark(k.x, k.z, 3.5), P = V.World.Paint, rund = []; for (let a = 0; a <= 6.3; a += 0.3) rund.push([k.x + Math.cos(a) * 0.8, k.z + Math.sin(a) * 0.8]);
        P.river(rund, 1.6); P.commit(); stader.push({ bort: () => Fs.aterMark(mark), update: () => {} });          // vattnet runt holmen, ihop med viken
        const da = Math.atan2(d0[1] - k.z, d0[0] - k.x), dx = Math.cos(da), dz = Math.sin(da);          // åt dämningen (nordost)
        let strand = null; for (let r = RH; r < 7; r += 0.1) if (Geo.sdAt(k.x + dx * r, k.z + dz * r) > 0.35) { strand = r; break; } if (!strand) strand = RH + 1.5;
        { const mb = new V.MB(); mb.snow = 0;
          mb.cyl(0, -0.6, 0, RH * 1.12, RH, 0.65, 18, '#9a8f74', { low: '#6c6553', cap: '#7f8a4c' });          // holmen: strand och gräs
          for (let r = RH - 0.15; r < strand + 0.4; r += 0.2) { const gt = Math.max(0.05, Geo.groundAt(k.x + dx * (r + 0.1), k.z + dz * (r + 0.1)) + 0.03); mb.push().rotY(-da); mb.box(r + 0.1, -0.6, 0, 0.21, 0.6 + gt, 0.3, '#8b7a5a', { low: '#5f5440', top: '#a39470' }); mb.pop(); }          // dämningen, strax över marken hela vägen (gubben går på den)
          const h = B.mesh(mb); h.position.set(k.x, 0, k.z); h.userData.hinderEj = true; Scene.scene.add(h); tempM.push(h); }          // mark, inget hinder (hinder.js)
        const gy = 0.05, port = [k.x + dx * 0.95 * SK * K * 1.05, k.z + dz * 0.95 * SK * K * 1.05], land = [k.x + dx * (strand + 0.4), k.z + dz * (strand + 0.4)];
        let ut = [land[0] + dx * 3, land[1] + dz * 3 - 3]; for (let s = 0; s < 10 && Geo.sdAt(ut[0], ut[1]) < 0.5; s++) { ut = [ut[0] + dx * 0.6, ut[1] - 0.6]; }
        const mb = new V.MB(), STEN = '#a39c90', STENL = '#6a655d';
        const mur = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0); mb.push().move((x0 + x1) / 2, 0, (z0 + z1) / 2).rotY(Math.atan2(-(z1 - z0), x1 - x0)); mb.box(0, 0, 0, L, 0.5, 0.16, STEN, { low: STENL }); mb.pop(); };
        const ring = []; for (let i = 0; i < 12; i++) { const a = (i + 0.5) / 12 * Math.PI * 2; ring.push([Math.cos(a) * 1.05, Math.sin(a) * 0.95]); }
        const gap = ((Math.round((da < 0 ? da + Math.PI * 2 : da) / (Math.PI * 2) * 12) - 1) % 12 + 12) % 12;          // porten i ringmuren åt dämningen
        ring.forEach((q, i) => { const r = ring[(i + 1) % 12]; if (i !== gap) mur(q[0], q[1], r[0], r[1]); });
        // tornet och huset står i den västra halvan, så att kameran (från söder) ser porten, vakterna och Gustav på den östra sidan
        mb.box(-0.55, 0, 0.15, 0.7, 2.4, 0.7, STEN, { low: STENL, noTop: true }); mb.hip(-0.55, 2.4, 0.15, 0.76, 0.45, 0.76, '#4a3e34', 0.04);          // huvudtornet
        mb.push().move(-0.55, 0, -0.45).rotY(Math.PI / 2); mb.box(0, 0, 0, 0.6, 0.65, 0.36, STEN, { low: STENL, noTop: true }); mb.gable(0, 0.65, 0, 0.6, 0.26, 0.36, '#4a3e34', { gable: STEN }); mb.pop();          // ett långt hus
        const borg = B.mesh(mb); borg.position.set(k.x, gy, k.z); borg.scale.setScalar(K * SK); Scene.scene.add(borg); tempM.push(borg);
        const fl = B.flagga('danmark'); fl.position.set(k.x + 0.35, gy, k.z + 0.45); fl.scale.setScalar(1.4); Scene.scene.add(fl); tempM.push(fl);
        const ge = gustavE(), g = { x: k.x + dx * 0.35 - dz * 0.15, z: k.z + dz * 0.35 + dx * 0.15, ang: Math.atan2(dx, dz), v: 0 }, visa = dt => ge.place(g.x, g.z, g.ang, g.v, tid, dt, false, true); ge.ang = g.ang; hooks.push(visa); skylt('Gustav Eriksson', () => g, 1.8);
        [[k.x + dx * 1.08 - dz * 0.26, k.z + dz * 1.08 + dx * 0.26], [k.x + dx * 1.08 + dz * 0.26, k.z + dz * 1.08 - dx * 0.26]].forEach(q => temp.push(Folk.add(q[0], q[1], 'dansk', { pike: true, ang: Math.atan2(dx, dz) })));          // vakterna vid porten ser ut över dämningen
        const flykt = [[g.x, g.z], port, [k.x + dx * RH, k.z + dz * RH], land, ut];
        Scene.jump(k.x + 2.2, k.z + 1.0, filmD(18)); plats('Kalø slott i Danmark, 1519');          // lite österut: kartan slutar strax väster om Jylland
        // SBL Gustav I (13315): efter nära ett års "internering" hos en frände på Kalø "avvek han under de danska förberedelserna för ett nytt härtåg mot Sverige"
        await vanta(2); text('Gustav Eriksson har suttit fången här i nästan ett år. Nu rustar Danmark för ett nytt krig mot Sverige.'); await vanta(7);
        await akFard(flykt, 0, R.length(flykt) - 0.2, 0.8, 'Rym', 'Tryck för att rymma', { kd: 17, ljud: 'steg', satt: (a, v) => { g.x = a.x; g.z = a.z; g.ang = a.ang; g.v = v; } });
        UI.film.knapp(null); I.tar = null; g.v = 0; text('Han tar sig till Lübeck, en fri och rik handelsstad i Tyskland.'); await vanta(5.5);
        UI.film.svart(1, 0.8); text(''); plats(''); await vanta(1.1); hooks = []; rensa();
        // ---- Lübeck: muren, porten i norr, torget med rådhuset och Marienkirche, hamnen ----
        let radP = null, kyrkP = null;
        const SL = Fs.bygg({ id: 'lubeck', x: lb.x, z: lb.z, hav: lb.hav, stor: 1, mur: 1, hamn: 1, steg: 9, utanStand: 1, port: -Math.PI / 2, vagar: [[[lb.x, lb.z], [lb.x, lb.z - 15]]],
          landmarken: (m, st) => {
            const T = st.T, lagg = (u, v, th, fn, w, d) => { const [x, z] = st.UV(u, v); m.push().move(x, st.t.y(x, z), z).rotY(th); fn(m); m.pop(); const W = st.world(x, z); st.hinder.push({ x: W[0], z: W[1], w: w * K, d: d * K, a: th }); const r = Math.max(w, d) / 2; for (let f = -1; f <= 1; f++) { const ax = Math.cos(th) * f * (w / 2 - Math.min(w, d) / 2), az = -Math.sin(th) * f * (w / 2 - Math.min(w, d) / 2); st.t.take(x + ax, z + az, Math.min(w, d) / 2 + 0.25); } return W; };
            kyrkP = lagg(-(T.TU + 1.35), 0, Math.atan2(T.vz, -T.vx), Fs.marienkirche, 3.6, 1.8);
            radP = lagg(0, -(T.TV + 0.8), Math.atan2(T.vx, T.vz), Fs.radhus, 1.75, 0.95);
          } }); stader.push(SL);
        const Tg = SL.torg(), vx = Tg.vx, vz = Tg.vz;
        { const h = lb.hav, dl = Math.hypot(h.x - lb.x, h.z - lb.z) || 1, ux = (h.x - lb.x) / dl, uz = (h.z - lb.z) / dl; for (let i = 0; i < 3; i++) { const s = V.skepp('lubeck'); s.scale.setScalar(2.1); const f = 2.2 + i * 1.6, sd = (i - 1) * 2.2; s.position.set(h.x + ux * f - uz * sd, 0.02, h.z + uz * f + ux * sd); s.rotation.y = Math.atan2(-uz, ux) + i * 0.3; Scene.scene.add(s); tempM.push(s); } }          // skepp på redden utanför hamnen
        // rådet står framför rådhuset, vänt mot torget
        const radV = -Tg.TV * 0.35, rad = []; for (let i = 0; i < 5; i++) { const [x, z] = SL.UV((i - 2) * 0.32, radV / K); const u = Folk.add(x, z, 'borgare', { ang: Math.atan2(vx, vz), col: i === 2 ? '#2a2a2a' : undefined }); rad.push(u); temp.push(u); }
        SL.undvik = [[(rad[2].x + SL.UV(0, radV / K + 1.0)[0]) / 2, (rad[2].z + SL.UV(0, radV / K + 1.0)[1]) / 2, 2.2]];          // folket går runt mötet, inte genom det
        SL.vandrare(10, ['borgare', 'kvinna', 'borgare', 'bonde'], [Tg.x, Tg.z, 7.5]);
        const fram = SL.UV(0, radV / K + 1.0), pt = SL.port, inv = SL.vag([pt.ute[0], pt.ute[1]], fram);
        g.x = pt.ute[0]; g.z = pt.ute[1]; g.ang = Math.PI; g.v = 0; ge.ang = g.ang; hooks.push(visa);
        Scene.jump(pt.x, pt.z + 1.6, filmD(19)); UI.film.svart(0, 1.2); plats('Lübeck, hösten 1519');
        await vanta(1.5);
        await akFard(inv, 0, R.length(inv) - 0.1, 0.9, 'Gå', 'Tryck för att gå in i staden', { kd: 17, ljud: 'steg', satt: (a, v) => { g.x = a.x; g.z = a.z; g.ang = a.ang; g.v = v; } });
        UI.film.knapp(null); I.tar = null; g.v = 0; g.ang = Math.atan2(-vx, -vz); const radSkylt = skylt('Lübecks råd', () => rad[2], 1.35);
        Scene.cam.lut = 58; Scene.flyTo((g.x + rad[2].x) / 2, (g.z + rad[2].z) / 2 + 0.4, filmD(15), 2.5);          // brantare, så att husen framför torget inte skymmer
        await vanta(2.5); text('Slottsherren från Kalø kommer efter och kräver att få honom tillbaka.');
        const jagare = Folk.add(pt.ute[0], pt.ute[1], 'dansk', { pike: true, gar: true }); temp.push(jagare); skylt('Slottsherren', () => jagare, 1.35);
        const jv = SL.vag(pt.ute, SL.UV(0.75, radV / K + 1.05)), jL = R.length(jv); let jd = 0;
        hooks.push(dt => { if (jd < jL) { jd = Math.min(jL, jd + dt * 1.1); const a = R.along(jv, jd); jagare.x = a.x; jagare.z = a.z; jagare.ang = a.ang; } else { jagare.gar = false; jagare.ang = Math.atan2(-vx, -vz); } });
        await new Promise(r => { const h = () => { if (jd >= jL) { hooks = hooks.filter(q => q !== hh); r(); } }, hh = dt => h(); hooks.push(hh); vanta(14).then(() => { jd = jL; r(); }); });
        await vanta(4.5); L.spela('klart'); rad.forEach((u, i) => setTimeout(() => { u.y = 0.08; setTimeout(() => { u.y = 0; }, 180); }, i * 90)); text('Lübecks råd svarar nej. Gustav får stanna i staden.'); await vanta(7);
        radSkylt.bort();
      },
      // Februari 1520. Sten Sture körs hem i släde över Mälarens is och dör på vägen.
      async isen() {
        // Färden över isen i människoskala (js/film1512.js): spelaren kör släden, och hans andedräkt blir svagare tills släden stannar på Björkfjärden.
        // Johannes 2026-12-03: "kör klart alla filmerna för sten sture". Kartscenen nedan spelas bara om filmen saknas.
        if (V.Film1512) { await I._storFilm('isen'); return; }
        const a0 = R.P.strangnas, a1 = R.P.stockholm, rak = [[a0.x, a0.z], [a1.x, a1.z]], l0 = R.length(rak), Bu = V.Bud, sk = Bu.g.scale.x; Scene.setSeason(0.09); V.Gustav.g.visible = false;
        Folk.units.forEach(u => { if (u.slag === 'dansk' && u.vis !== false) { u.vis = false; dolda.push(u); } });          // danskarna som väntar i Uppsala inför april syns inte i februari (Johannes 2026-11-30)
        // Han dör på Björkfjärden (SBL), halvvägs mot Stockholm: släden kommer aldrig fram (Johannes 2026-11-30). Varje punkt läggs ute på öppen is.
        const bj = Geo.place(17.55, 59.33), fb = Math.max(0.3, Math.min(0.7, ((bj.x - a0.x) * (a1.x - a0.x) + (bj.z - a0.z) * (a1.z - a0.z)) / (l0 * l0))), pts = [];
        for (let f = 0.05; f <= fb + 1e-6; f += 0.025) { const a = R.along(rak, l0 * f); let q = null; for (let d = 0; d <= 7 && !q; d += 0.3) for (const sg of d ? [-1, 1] : [1]) if (!q && Geo.sdAt(a.x, a.z + sg * d) < -1.3) q = [a.x, a.z + sg * d]; if (q) pts.push(q); }
        if (pts.length < 2) pts.push([a0.x, a0.z - 2], [bj.x, bj.z - 2]);
        for (let k = 0; k < 2; k++) for (let i = 1; i + 1 < pts.length; i++) { const x = (pts[i - 1][0] + pts[i][0] * 2 + pts[i + 1][0]) / 4, z = (pts[i - 1][1] + pts[i][1] * 2 + pts[i + 1][1]) / 4; if (Geo.sdAt(x, z) < -1.0) pts[i] = [x, z]; }          // mjuka svängar, kvar på isen
        const d1 = R.length(pts), d0 = 0, dIn = d1 * 0.2, dUt = d1 * 0.8;
        const sl = slade(); sl.scale.setScalar(sk); Scene.scene.add(sl); tempM.push(sl); skylt('Sten Sture', () => ({ x: sl.position.x, z: sl.position.z, gy: sl.position.y }), 0.95);
        const lagg = (a, v, t, dt) => {
          if (aka) { aka.ork = Math.max(0.3, 1 - (aka.d - d0) / (d1 - d0) * 0.85); aka.fartX = 0.8 * aka.ork; if (aka.ork <= 0.3) aka.d1 = aka.d; }          // hästen går tyngre och tyngre, och till sist står släden still
          Bu.place(a.x, a.z, a.ang, v * (aka ? aka.ork : 1), t, dt, false); Bu.g.userData.ring.visible = false;
          const bx = a.x - Math.sin(a.ang) * 1.15 * sk, bz = a.z - Math.cos(a.ang) * 1.15 * sk; sl.position.set(bx, Math.max(0.02, Geo.groundAt(bx, bz)) + 0.01, bz); sl.rotation.y = a.ang;
        };
        const s = R.along(pts, d0); Bu.ang = s.ang; lagg(s, 0, tid, 0.016); Scene.jump(s.x, s.z + 1.5, filmD(19)); plats('Mälarens is, februari 1520');
        let dS = d0; const sakta = (dt, fart) => { dS = Math.min(d1, dS + dt * fart); const a = R.along(pts, dS); lagg(a, dS < d1 ? 0.5 : 0, tid, dt); Scene.cam && (Scene.cam.tx = a.x, Scene.cam.tz = a.z + 1.5); };          // hästen går hela tiden, i skritt
        hooks.push(dt => { if (!aka) sakta(dt, dIn / 12); });
        await vanta(2); text('En kanonkula har träffat Sten Sture i benet. Hans här är slagen, och han körs hem mot Stockholm i släde.'); await vanta(10);
        hooks = []; await akFard(pts, dS, dUt, 0.4, 'Kör', 'Tryck för att köra', { kd: 15, ljud: 'hov', satt: lagg });
        UI.film.knapp(null); I.tar = null; dS = Bu.x !== undefined ? Math.max(dS, dUt) : dS; { const v0 = Math.max(0, d1 - dS) / 7; hooks.push(dt => sakta(dt, v0)); }
        await vanta(7); hooks = []; { const a = R.along(pts, dS); lagg(a, 0, tid, 0.016); Scene.flyTo(a.x - 4, a.z + 1.1, filmD(12), 2.5); }          // nära släden, med Stockholm utanför bild          // släden står still ute på fjärden
        L.spela('klocka'); text('Den 3 februari dör Sten Sture på isen, på Björkfjärden.'); await vanta(7);
        text('På Stockholms slott tar hans hustru Kristina Gyllenstierna befälet.'); await vanta(7);
      },
      // Sommaren 1520. Kristina Gyllenstierna håller Stockholm och står själv på vallen. Sedan kommer brevet om nåd.
      async vallen() {
        const sth = R.P.stockholm, K = B.K, kr = V.Varld._kristina, kx = kr ? kr.x : sth.x + 1.9 * K, kz = kr ? kr.z : sth.z - 0.5 * K, gy = Geo.groundAt(kx, kz); Scene.setSeason(0.55);
        const folk = [], stall = (x, z, slag, o) => { const u = Folk.add(x, z, slag, o); folk.push(u); temp.push(u); };
        for (let j = 0; j < 4; j++) for (const s of [-1, 1]) stall(kx + s * (0.6 + j * 0.56), kz + 0.04 + (j % 2) * 0.14, j % 2 ? 'borgare' : 'knekt', { pike: j % 2 === 0, ang: 0 });          // i rad framför slottsmuren, där hon står
        for (let i = 0; i < 4; i++) stall(kx - 3.1 - (i % 2) * 0.5, kz + 0.5 + Math.floor(i / 2) * 0.5, i % 2 ? 'knekt' : 'borgare', { pike: i === 1, ang: 1.3 });
        Scene.jump(kx - 0.4, kz + 2.0, filmD(19)); plats('Stockholms slott, september 1520'); skylt('Kristina', () => kr || { x: kx, z: kz }, 1.5);
        await vanta(2); text('Stockholm har hållit ut hela sommaren, men ingen hjälp har kommit.'); await vanta(7);
        if (!V.Game.s.aktivt || !V.Game.s.aktivt.val) {          // spelas scenen för sig själv (?scen=vallen) manar man som förut
        text('Tryck för att mana dem');
        await tryckN('Mana', 8, k => {
          L.spela('sorl'); folk.forEach((u, i) => { if (i % 3 === k % 3) { u.y = 0.1; setTimeout(() => { u.y = 0; }, 170); } }); if (kr) { kr.y = 0.12; setTimeout(() => { kr.y = 0; }, 200); }
          if (k % 2 === 0) { Fx.krut(kx + 1.6, gy + 1.3, kz - 1.2); L.spela('kanon'); Scene.shake(0.16); } if (k === 3) text('');
        }, 18);
        }
        L.spela('klocka'); text('Den 5 september lovar Kristian i ett brev att ingen ska straffas.'); await vanta(7);
      },
      // 31 maj 1520: Lübeck hjälper honom hem över havet, och han går i land vid Kalmar
      async kalmar() {
        const km = R.P.kalmar, alla = R.seaPath('lubeck', 'kalmar'), L0 = R.length(alla), d0 = Math.max(0, L0 - 26); Scene.setSeason(0.4);
        const s = V.skepp('lubeck'); s.scale.setScalar(2.1); Scene.scene.add(s); tempM.push(s);
        const satt = a => { s.position.set(a.x, 0.02 + Math.sin(tid * 1.4) * 0.03, a.z); s.rotation.y = a.ang; s.rotation.z = Math.sin(tid * 1.2) * 0.05; };
        const a0 = R.along(alla, d0); satt(a0); Scene.jump(a0.x, a0.z + 2, filmD(40)); plats('Kalmarsund, maj 1520'); hooks.push(() => { if (!aka) satt(R.along(alla, d0)); });
        await vanta(2); text('Lybska köpmän hjälper honom hem över havet.'); await vanta(7);
        hooks = []; await akFard(alla, d0, L0 - 0.8, 1.5, 'Segla', 'Tryck för att segla', { kd: 40, ljud: 'vag', satt });
        UI.film.knapp(null); I.tar = null; const slut = R.along(alla, L0 - 0.8); hooks.push(() => satt(slut));
        const h = km.hav || km; let gx = h.x, gz = h.z; for (let k = 0; k < 40 && Geo.sdAt(gx, gz) < 0.35; k++) { gx += (km.x - h.x) * 0.04; gz += (km.z - h.z) * 0.04; }
        const ge = gustavE(), g = { x: gx, z: gz, ang: Math.atan2(km.x - gx, km.z - gz) }; ge.ang = g.ang;
        hooks.push(dt => { g.x += Math.sin(g.ang) * dt * 0.4; g.z += Math.cos(g.ang) * dt * 0.4; ge.place(g.x, g.z, g.ang, 0.45, tid, dt, false, true); }); Scene.flyTo(gx, gz + 1.6, filmD(24), 3);
        plats('Kalmar, 31 maj 1520'); text('Han går i land vid Stensö udde, strax utanför Kalmar.'); await vanta(7);
        text('Han är hemma. Men Sten Sture är död, och Kristians armé står utanför Stockholm.'); await vanta(7.5);
      }
    },
    async scen(namn, klar, tvinga) {
      // Ingen scen för nära den förra: har det inte gått två minuters spelande hoppas den över (Johannes 2026-11-26: "man måste ha
      // spelat ett tag innan en ny film kan visas"). tvinga = spela ändå (?scen=namn, för prov och skärmbilder).
      const Sp = V.Game.s; if (!I.scener[namn] || I.aktiv || (!tvinga && Sp.scenT !== undefined && Sp.t - Sp.scenT < MELLAN)) { if (klar) klar(); return; }
      Sp.scenT = Sp.t; Sp.sistaScen = namn;
      UI = V.UI; L = V.Ljud; I.aktiv = true; I.spelade++; I.nu = namn; autoT = 0; I.scenFart = Math.min(6, +new URLSearchParams(location.search).get('snabb') || 1);
      if (V.Varld.popKlart) V.Varld.popKlart();
      if (V.Musik) V.Musik.spar(V.Musik.har(namn) ? namn : { staket: 'krig', gisslan: 'krig', vallen: 'krig', kalo: 'vinter', isen: 'vinter', kalmar: 'vinter', farval: 'titel', dod: 'isen', begravning: 'titel' }[namn]);          // Gustavs slut: titelns tema i rikssalen, klagan från Mälarens is vid dödsbädden (egna spår när det finns krediter)          // varje scen har sitt eget spår
      const c = Scene.cam, hem = c.fly ? { x: c.fly.x1, z: c.fly.z1, d: c.fly.d1 } : { x: c.tx, z: c.tz, d: c.td }; c.locked = true;          // dit kameran var på väg: inte ett läge mitt i en inzoomning
      c.fly = null; c.fri = true; UI.visa(false); UI.dolj(); UI.textBort(); UI.film.pa(true); L.spela('klocka');          // på egen rad: stod den efter kommentaren ovan kördes den aldrig, och panelerna syntes över scenen utan svarta kanter (2026-11-29)
      const Bu = V.Bud, budSyns = Bu.g.visible; if (namn !== 'isen') Bu.g.visible = false; const Hj = V.Gustav, hjSyns = Hj.g.visible; if (V.Game.s.varld >= 2) Hj.g.visible = false; V.Varld.scenDolj(true);          // budet hör inte hemma i scenen (på isen är det hästen som drar släden)
      let felet = null; try { await I.scener[namn](); } catch (e) { console.error(e); felet = e; }
      I._slapp(); UI.film.knapp(null); I.tar = null; text(''); plats(''); await new Promise(r => setTimeout(r, 950));          // sista raden tonar bort innan rutan kommer (i riktig tid, också i snabbspolning)
      try { Bu.g.visible = budSyns; if (V.Game.s.varld >= 2) V.Gustav.g.visible = hjSyns; V.Varld.scenDolj(false); c.lut = 0; hooks = []; waits = []; aka = null; I.tar = null; I.nu = null; UI.film.knapp(null); [GE, EE, JE, SE, KE, GG, MG, KB].forEach(e => { if (e) e.g.visible = false; }); if (HA) HA.forEach(h => { h.g.visible = false; }); if (GG) { GG.g.rotation.order = 'XYZ'; GG.g.rotation.x = 0; } { const ft = document.getElementById('film-text'); if (ft) ft.classList.remove('mitt'); } if (V.Musik) V.Musik.spar(V.Musik.grund()); rensa(); text(''); plats(''); UI.film.svart(0, 0.6); UI.film.pa(false); }
      catch (e) { console.error(e); hooks = []; waits = []; aka = null; I.tar = null; I.nu = null; }          // städningen får inte lämna spelet stående i filmen
      UI.film.pa(false); UI.visa(true); c.locked = false; c.fri = false; c.lut = 0; Scene.jump(hem.x, hem.z, Math.max(hem.d, 32)); I.aktiv = false; I.scenFart = 1; I.hoppar = false; hoppKnapp();          // kameran tillbaka där spelaren var, aldrig närmare än vanligt
      if (felet && I._omspelad !== namn) { I._omspelad = namn; setTimeout(() => I.scen(namn, klar, true), 400); return; }          // gick något fel i filmen spelas den om från början, en gång (Johannes 2026-11-28: man ska komma tillbaka till före filmen)
      I._omspelad = null; if (klar) klar();
    },
    slut(klar) { I.ifilm = false; I.hoppar = false; I._slapp(); hoppKnapp(); hooks = []; waits = []; rensa(); aka = null; I.tar = null; regn = false; UI.film.knapp(null); UI.film.tal(null); UI.film.text(''); UI.film.plats(''); UI.film.svart(0, 1); UI.film.pa(false); Fx.sno = true; V.Varld._ruttKlar = false; V.Varld._ruttKey = null; klar(); },
    update(dt, t) {
      skyltar.forEach(s => { const p = s.var_(), sp = p ? Scene.screenPoint(p.x, (p.gy !== undefined ? p.gy : Geo.groundAt(p.x, p.z)) + s.h, p.z) : null; if (!sp || sp.behind) { s.e.style.display = 'none'; return; } s.e.style.display = ''; const w = s.e.offsetWidth / 2 + 6, x = Math.max(w, Math.min(innerWidth - w, sp.x)); s.e.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(sp.y) + 'px) translate(-50%, -100%)'; });
      tid = t; const fart = I.hoppar ? 400 : I.aktiv ? (I.scenFart || 1) : (I.fart || 1); hoppKnapp();
      for (let k = waits.length - 1; k >= 0; k--) { waits[k].t -= dt * fart; if (waits[k].t <= 0) { const w = waits.splice(k, 1)[0]; w.r(); } }
      hooks.slice().forEach(h => h(I.aktiv || I.hoppar ? dt * fart : dt)); stader.forEach(s => s.update(I.aktiv || I.hoppar ? dt * fart : dt));
      if (regn) { const c = Scene.cam, n = Math.round(dt * 240); for (let k = 0; k < n; k++) Fx.spawn({ x: c.x + (Math.random() - 0.5) * c.d * 1.6, y: c.gy + 3 + Math.random() * 6, z: c.z + (Math.random() - 0.7) * c.d * 1.2, vx: 1.2, vy: -11, vz: 0.4, size: 0.03 + c.d * 0.0012, r: 0.7, gr: 0.76, b: 0.86, a: 0.5, max: 0.9, golv: 1, fade: 0 }); }
      if ((I.aktiv || I.ifilm) && fart > 1 && I.tar) { autoT += dt; if (autoT > 0.08) { autoT = 0; I.tar(); } }          // i snabbspolning (provet) trycker scenen själv
      if (aka) {
        aka.v = Math.max(0, aka.v - 0.75 * dt); if (aka.stilla < 3) aka.tt = (aka.tt || 0) + dt; if (aka.tt > 20) aka.v = Math.max(aka.v, 1.4);          // den som trycker lugnt kommer också fram: efter 20 sekunders tryckande glider det vidare av sig självt (2026-11-28, släden på isen tog flera minuter med ett tryck i sekunden)
        aka.d = Math.min(aka.d1, aka.d + aka.v * aka.fartX * dt * (I.aktiv || I.hoppar ? fart : 1)); aka.stilla += dt;
        const a = R.along(aka.pts, aka.d); if (aka.satt) aka.satt(a, aka.v / 3.4, t, dt); else V.Gustav.place(a.x, a.z, a.ang, aka.v / 3.4, t, dt, false);
        V.Varld.friExtra = [[a.x, a.z, 1.1]];
        { const sk = aka.sikt; Scene.cam.fly = null; Scene.cam.tx = sk ? (a.x + sk[0]) / 2 : a.x; Scene.cam.tz = (sk ? (a.z + sk[1]) / 2 : a.z) + 1.5; Scene.cam.td = filmD(aka.kd); }          /* sikt = kameran håller både den som far och målet i bild */
        if (aka.rader && aka.radNr < aka.rader.length && aka.d >= aka.rader[aka.radNr][0]) { const r = aka.rader[aka.radNr++]; if (r[1] !== null) UI.film.plats(r[1]); UI.film.text(r[2]); aka.radT = 7; aka.stilla = 0; }          // en rad om det man just åker förbi
        if (aka.radT > 0) { aka.radT -= dt; if (aka.radT <= 0) UI.film.text(''); }
        else if (aka.stilla > 5) { UI.film.text(aka.rad); aka.stilla = 0; } else if (aka.v > 1.5 && aka.d > aka.d0 + 2) UI.film.text('');
        if (aka.d >= aka.d1) { const r = aka.res; aka = null; r(); }
      } else if (V.Varld.friExtra) {
        V.Varld.friExtra = GE && GE.g.visible ? [[GE.x, GE.z, 1.0]] : null;
      }
    }
  };
})();
