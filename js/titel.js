// Början på ett helt nytt spel: titelskärmen Kronan med kampanjsidan (js/kampanj.js), och när man väljer Sturarna en kort berättelse om vad som
// har hänt före 1512. Berättelsen slutar hos Sten Sture i Stockholm, och där börjar spelet (2026-11-29; förut kom titelskärmen efter berättelsen).
// Johannes 2026-11-28: "kan du göra den som en intro för vad som hänt istället, så man får en liten början så man förstår lite mer
// än det som förklaras när spelet startar?" (i stället för trailern). Tidigare: "Kronan kan vara huvudnamnet, och Sveriges regenter undernamnet."
// Fyra lugna scener i spelets egen värld, var och en i sitt år och i presens: unionen, Engelbrekt, Brunkeberg och läget vintern 1512.
// Inget om det som händer i spelet (Sten Sture säger själv "Min far är död" när spelet börjar). Ett tryck visar nästa rad, och berättelsen
// går att hoppa över (knappen eller Esc). Raderna bygger på (källorna syns inte i spelet):
//  Kalmar 1397: Erik av Pommern kröns på trefaldighetssöndagen 17 juni 1397 i Kalmar till kung i de tre rikena; unionen är drottning
//    Margaretas verk (SBL 15392 Erik av Pommern; en.wikipedia Kalmar Union och Eric of Pomerania). Margareta regent i Danmark och Norge 1387 och i
//    förbindelse med stormännen i Sverige som reste sig mot kung Albrekt; Erik hennes äldre systers dotterson, hon hans "fostermor" (SBL 15392).
//  Den röda tråden (Johannes 2026-11-29: "det ska inte vara lösa namn som inte förklaras"): Kung Erik 1434 är samme Erik; Svante Nilsson utsågs till
//    riksföreståndare efter Sten Sture den äldres död 1503 (SBL 34641); sonen kallas Sture från 1512, före mars, tidigare Svantesson (SBL 34642).
//  Dalarna 1434: från andra hälften av 1420-talet har kung Erik gett nästan alla svenska län åt tyskar eller danskar (SBL 15392). Engelbrekt,
//    bergsman i Norberg, leder dalahären vid upproren hösten 1432, våren 1433 och juni 1434; menigheterna är skattetyngda (SBL 16127). Rättat
//    2026-11-29: förut stod "danska fogdar", men fogdarna var i regel utländska, tyskar och danskar (SBL). Unionens huvudstad är i praktiken
//    Köpenhamn (en.wikipedia Kalmar Union).
//  Brunkeberg 1471 (stämt 2026-11-29 mot SBL, Olaus Petri och Den Store Danske, se docs/historia.md): Sten Sture den äldre kallar sig
//    "rikets föreståndare" från juni 1470 och bekräftas som riksföreståndare i Arboga i maj 1471 (SBL 34628). Kung Kristian I kommer med sin
//    krigsflotta för att bli tagen tillbaka som Sveriges kung (SBL 34628: "Kristians återtagande"; Den Store Danske, Christian 1.: "tilbageerobre
//    Sverige"). Han befäster Brunkebergsåsen på Norrmalm, strax norr om staden, och har med sig många bönder (Olaus Petri; SBL: "svenska herrar
//    och uppländska bönder på kung Kristians sida"). 10 oktober anfaller Sten med huvudstyrkan västerifrån, Nils Stures dalkarlar faller dem i
//    ryggen och Knut Posse kommer från staden (SBL 34628 och 34640, Olaus Petri). Kristian flyr till sina skepp, och hans folk flyr mot bron
//    mellan Käpplingen och malmen, som brister (Olaus Petri; sv. och en. Wikipedia: skeppen låg vid Käpplingen, i dag Blasieholmen, sydost om
//    åsen). Scenen visar Stens anfall och flykten mot skeppen; bron och Nils Stures anfall visas inte.
//  Stockholm 1512: Svante Nilsson är riksföreståndare från 28 januari 1504 och dör sannolikt 31 december 1511 på Västerås slott (SBL 34641);
//    kriget med kung Hans av Danmark, som var Sveriges kung 1497–1501, slutar först med freden i Malmö 23 april 1512 (sv.wikipedia Hans (kung);
//    SBL 34641 och 34642). Sten är född 1492 eller 1493 (SBL 34642), alltså "inte ens tjugo år" som i data.js.
(function () {
  'use strict';
  const V = window.VASA, Scene = V.Scene, Geo = V.Geo, R = V.Rike, B = V.Bygge, Folk = V.Folk, Fx = V.Fx, U = V.U, World = V.World, lin = V.hexToLin;
  const RAD = Math.PI / 180, mix = (a, b, f) => a + (b - a) * f, mjuk = t => t * t * (3 - 2 * t), q = new URLSearchParams(location.search);
  // Visas en gång när ett nytt spel börjar (se T._not). Därefter berättar spelet allt i presens, också sägnerna (Johannes 2026-11-29: "Vi får ha en
  // disclaimer att allt är baserat på det vi vet och vi inte kan veta till 100%").
  // Samma dag: "denna gillar jag inte, ingen bra disclaimer. Första raden räcker tycker jag". Bara den första raden står kvar.
  const NOT = ['Spelet bygger på det vi vet om Sveriges historia.'];
  let E = null, sasong0 = 0.025, kam = null, fas = 'av', tid = 0, klarFn = null, nr = -1, scen = null, sfas = 'kort', kortT = 0, kT = 0, rad = 0, radT = 0, temp = [], tempM = [], hj = {}, spar = null, menyT = 0, svep = null, ut = 0;

  // ---- kameran: vridning och lutning, som en filmkamera ------------------------------------------------
  // kam = { x, z (det kameran tittar på), d (avstånd), p (lutning i grader), y (vridning i grader: 0 = från söder), h (höjd över marken) }
  const upd0 = Scene.update;
  Scene.update = function (dt) {
    if (kam) { const C = Scene.cam; C.x = C.tx = kam.x; C.z = C.tz = kam.z; C.d = C.td = kam.d; C.fly = null; C.fri = true; }
    upd0.call(Scene, dt);
    if (!kam) return;
    const c = Scene.camera, k = Scene.cam.k || 1, d = kam.d * k, gy = Geo.groundAt(kam.x, kam.z) + (kam.h || 0), p = kam.p * RAD, y = kam.y * RAD;
    c.position.set(kam.x + d * Math.cos(p) * Math.sin(y), gy + d * Math.sin(p), kam.z + d * Math.cos(p) * Math.cos(y));
    c.lookAt(kam.x, gy, kam.z); c.near = Math.max(0.05, d * 0.05); c.far = fas === 'svep' ? d * 12 + 700 : d * 5 + 40; c.updateProjectionMatrix();          // bara det nära ritas (hela skogen bort till horisonten fick det att hacka)
    if (fas !== 'av') { if (V.Gustav.g) V.Gustav.g.visible = false; if (V.Bud.g) V.Bud.g.visible = false; }          // kartans hjälte och bud hör inte hemma i berättelsen
  };
  // Gläntorna i berättelsen: scenens egna kapslar går först (World.fri tar bara FRI_N stycken)
  const fri0 = World.fri;
  World.fri = function (lista) { const k = fas === 'film' && T._kaps; return fri0.call(this, k ? k.concat(lista).slice(0, World.FRI_N) : lista); };
  // Före 1512 vet spelet inte säkert vem som höll orterna, så där syns inga flaggor (Johannes: hellre ingen flagga än en gissning)
  const flagga0 = B.flagga; let dolda = [];
  if (flagga0) B.flagga = function () { const m = flagga0.apply(this, arguments); if (m) m.userData.flagga = 1; return m; };
  function flaggor(syns) {
    if (syns) { dolda.forEach(o => { o.visible = true; }); dolda = []; return; }
    Scene.scene.traverse(o => { if (o.userData && o.userData.flagga && o.visible) { o.visible = false; dolda.push(o); } });
  }

  // ---- ljuset och himlen ---------------------------------------------------------------------------------
  let himmel0 = null, parch0 = null, himmelTex = null;
  function ljus(sasong, el, varm) {
    Scene.setSeason(sasong); const se = World.season;
    if (el !== undefined) { se.sunEl = Math.min(se.sunEl, el); const e = se.sunEl * RAD, az = -0.72; U.uSunDir.value.set(Math.sin(az) * Math.cos(e), Math.sin(e), Math.cos(az) * Math.cos(e)).normalize(); }
    if (varm) { se.sunCol = se.sunCol.clone().lerp(lin('#ffb27a'), varm); U.uSunCol.value.set(se.sunCol.r, se.sunCol.g, se.sunCol.b); }
    Scene.applySeason();
  }
  function himmel(on) {
    const sc = Scene.scene;
    if (on) {
      if (!himmel0) { himmel0 = sc.background; parch0 = U.uParch.value.clone(); }
      if (!himmelTex) { const cv = document.createElement('canvas'); cv.width = 4; cv.height = 256; const g = cv.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256);
        gr.addColorStop(0, '#56628e'); gr.addColorStop(0.3, '#9a98b4'); gr.addColorStop(0.55, '#e7c6a6'); gr.addColorStop(1, '#efd6b8'); g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
        himmelTex = new THREE.CanvasTexture(cv); himmelTex.encoding = THREE.sRGBEncoding; }
      sc.background = himmelTex; const h = lin('#ead0b0'); U.uParch.value.set(h.r, h.g, h.b);          // kartans kant tonar in i diset vid horisonten
    } else if (himmel0) { sc.background = himmel0; U.uParch.value.copy(parch0); himmel0 = null; }
  }

  // ---- sådant som byggs för en scen och rivs efteråt ----------------------------------------------------
  const folk = (x, z, slag, o) => { const u = Folk.add(x, z, slag, o); temp.push(u); return u; };
  function hjalte(sort, titel) { let h = hj[sort]; if (!h) { h = hj[sort] = Object.create(V.Gustav); h.init(Scene.scene, sort); h.utanRing = true; } h.klad(titel || 'Riddare'); h.g.visible = true; h.spar = []; return h; }
  function rensa() {
    temp.forEach(u => Folk.remove(u)); temp = []; tempM.forEach(m => Scene.scene.remove(m)); tempM = [];
    for (const k in hj) { hj[k].g.visible = false; hj[k].spar = []; hj[k].drawSpar(0); }
    flaggor(true); V.Varld.friExtra = null; T._fri = null; T._kaps = null;
  }
  // En ledig plats på öppen mark nära (x, z): inte i vatten och inte i ett hus
  function torr(x, z, t) { for (let r = 0; r < 4; r += 0.2) for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r; if (Geo.sdAt(px, pz) > 0.4 && !(t && V.Filmstad.iHus(t, px, pz, 0.12))) return [px, pz]; } return [x, z]; }
  const grader = a => a / RAD, vant = (x, z, mx, mz) => Math.atan2(mx - x, mz - z);

  // ---- scenerna ------------------------------------------------------------------------------------------
  // Varje scen bygger det som syns och ger kam(f) (kameran, f = 0..1 genom scenen) och steg(dt, f) (det som rör sig).
  // Kameran står ungefär en och en halv gång längre ut än förut (Johannes 2026-11-28: "Alla cutscenes nu var väldigt inzoomade").
  // rader visas en i taget; var och en står kvar tills man trycker, eller så länge det tar att läsa den.
  const SCENER = [
    { ort: 'Kalmar', tid: 'juni 1397', sasong: 0.47, el: 24, varm: 0.3, utanFlagg: true,
      rader: ['Drottning Margareta styr Danmark och Norge. Med de svenska herrarnas stöd har hon också fått makten i Sverige.', 'Nu för hon samman de tre rikena. I Kalmar kröns hennes fosterson Erik av Pommern till kung över Danmark, Norge och Sverige.'],
      bygg() {
        // folket i Kalmar samlas utanför kyrkan, där kröningen är
        const p = R.P.kalmar, K = B.K, st = V.Varld.tomt.kalmar, S = V.Filmstad.stad('kalmar'), T0 = st && st.plan ? st.plan().torg : { x: 0, z: 0.2 }, cx = p.x + T0.x * K, cz = p.z + T0.z * K;
        const mal = S && S.dom ? S.dom : (S && S.t && S.t.b && S.t.b.kyrka ? [p.x - 0.6 * K, p.z - 1.8 * K] : [cx, cz - 1.2]);
        const slag = ['borgare', 'kvinna', 'bonde', 'borgare', 'kvinna'];
        // bara platser där ingen står bakom ett hus sett från kameran (husfigur-tråden 2026-11-28: en del stod bakom husen och syntes inte)
        const syns = (x, z) => [168, 153, 138].every(y => { for (let d = 0.2; d <= 2.6; d += 0.2) if (st && V.Filmstad.iHus(st, x + Math.sin(y * RAD) * d, z + Math.cos(y * RAD) * d, 0.06)) return false; return true; });
        const fritt = (x, z) => Geo.sdAt(x, z) > 0.4 && !(st && V.Filmstad.iHus(st, x, z, 0.16)) && syns(x, z);
        // en öppen plats där tio får stå samlade, gärna en bit framför kyrkan och nära torget
        const spir = (k, r0, dr) => { const a = k * 2.39996, r = r0 + Math.sqrt(k) * dr; return [Math.cos(a) * r, Math.sin(a) * r]; };
        let bx = cx, bz = cz, bs = 1e9;
        for (let gx = -3.2; gx <= 3.2; gx += 0.4) for (let gz = -3.2; gz <= 3.2; gz += 0.4) {
          const x0 = cx + gx, z0 = cz + gz; if (!fritt(x0, z0)) continue;
          let n = 0; for (let k = 0; k < 24; k++) { const o = spir(k, 0.15, 0.17); if (fritt(x0 + o[0], z0 + o[1])) n++; }
          if (n < 20) continue;
          const sc = Math.abs(Math.hypot(x0 - mal[0], z0 - mal[1]) - 1.8) + 0.35 * Math.hypot(gx, gz);
          if (sc < bs) { bs = sc; bx = x0; bz = z0; }
        }
        const ss = [];
        for (let k = 0; k < 200 && ss.length < 10; k++) { const o = spir(k, 0, 0.16), x = bx + o[0], z = bz + o[1]; if (fritt(x, z) && ss.every(q => Math.hypot(q[0] - x, q[1] - z) > 0.36)) ss.push([x, z]); }
        ss.forEach((q0, i) => folk(q0[0], q0[1], slag[i % 5], { ang: vant(q0[0], q0[1], mal[0], mal[1]) }));
        const gx = ss.length ? ss.reduce((a, q) => a + q[0], 0) / ss.length : cx, gz = ss.length ? ss.reduce((a, q) => a + q[1], 0) / ss.length : cz;
        return { kam(f) { return { x: mix(gx, mal[0], 0.2), z: mix(gz, mal[1], 0.2), d: mix(22, 17, mjuk(f)), p: mix(34, 28, f), y: mix(168, 138, f), h: 0.3 }; } };
      } },
    { ort: 'Dalarna', tid: 'sommaren 1434', sasong: 0.53, el: 22, varm: 0.3, utanFlagg: true, glanta: 1,
      rader: ['Kung Erik styr unionen från Danmark. Nästan alla län i Sverige har han gett åt tyskar och danskar.', 'Skatterna är tunga. I Dalarna och Bergslagen reser sig folket, med Engelbrekt Engelbrektsson i spetsen.'],
      bygg() {
        // folket tågar längs vägen från Kopparberget
        const l = R.path('kopparberget', 'hedemora'), L0 = R.length(l), n = 10, tag = [];
        for (let i = 0; i < n; i++) tag.push(folk(0, 0, i % 4 === 3 ? 'borgare' : 'bonde', { pike: i % 3 !== 2, gar: true }));          // ingen bild av Engelbrekt själv: han finns bara i raden
        let d = L0 * 0.32, ky = null;
        // riktningen längs vägen, utjämnad över krökarna: gubbarna svänger mjukt och kameran vrider sig långsamt efter (Johannes 2026-11-28: bilden hoppade i krökarna)
        const rikt = s => { const a = R.along(l, Math.max(0, s - 1.2)), b = R.along(l, Math.min(L0, s + 1.2)); return Math.atan2(b.x - a.x, b.z - a.z); };
        const kvinkel = dt => { const m = rikt(Math.max(0, d - 1.6)); if (ky === null) ky = m; else { let e = m - ky; while (e > Math.PI) e -= 2 * Math.PI; while (e < -Math.PI) e += 2 * Math.PI; ky += e * Math.min(1, dt * 0.8); } return ky; };
        const satt = () => { tag.forEach((u, i) => { const s0 = Math.max(0, d - 0.55 - Math.floor(i / 2) * 0.55), b = R.along(l, s0), r = rikt(s0), s = (i % 2 ? 1 : -1) * 0.22; u.x = b.x + Math.cos(r) * s; u.z = b.z - Math.sin(r) * s; u.ang = r; }); };
        return { steg(dt) { d = Math.min(L0, d + dt * 0.38); satt(); kvinkel(dt); const a = R.along(l, d), b = R.along(l, Math.max(0, d - 5)); T._fri = [[a.x, a.z, b.x, b.z, -2.4]]; },
          kam(f) { const a = R.along(l, Math.max(0, d - 1.6)); if (ky === null) kvinkel(0); return { x: a.x, z: a.z, d: mix(15, 13, f), p: mix(30, 26, f), y: grader(ky) + mix(-62, -78, f), h: 0.3 }; } };
      } },
    { ort: 'Brunkeberg', tid: 'oktober 1471', sasong: 0.76, el: 14, varm: 0.45, utanFlagg: true, glanta: 1,
      rader: ['Sverige har ingen egen kung. Riket styrs av en riksföreståndare, Sten Sture den äldre. Danmarks kung Kristian I kommer med sin flotta och en här för att bli Sveriges kung igen.', 'Vid Brunkeberg, strax norr om Stockholm, vinner Sten Sture.'],
      bygg() {
        // Kristians här står på åsen, Sten Stures här kommer västerifrån. Linjerna möts och slåss man mot man; några faller (bakåt, mot sin
        // egen sida, så att ingen sedan står i en kropp), och när raden säger att Sten Sture vinner flyr Kristians folk mot skeppen i viken
        // sydost om åsen (Käpplingen), medan svenskarna står kvar. I Kristians främsta led står också bönder (Olaus Petri, SBL). Få och tydliga
        // figurer, ingen går igenom någon (Johannes 2026-11-28: "här springer de igenom varandra utan att slåss, de ska slåss"). Ingen krutrök:
        // på avstånd blev den en vit klump. Platsen ligger nordost om staden, där viken är nära (2026-11-29: förut syntes inget vatten och inga skepp).
        const p = R.P.stockholm, st = V.Varld.tomt.stockholm, mx = p.x + 9, mz = p.z - 8, N = 5, D = [], Sv = [], LED = 1.0, OST = Math.PI / 2;          // LED: plats mellan leden för en som faller bakåt
        const fri = (x, z) => !(st && V.Filmstad.iHus(st, x, z, 0.12)) && Geo.sdAt(x, z) > 0.4;
        // viken med Kristians skepp: närmaste djupa vatten sydost om åsen
        let vik = null; for (let deg = 20; deg <= 70; deg += 5) { const a = deg * RAD; for (let d = 0.5; d < 12; d += 0.25) { const x = mx + 1.4 + Math.cos(a) * d, z = mz + Math.sin(a) * d; if (Geo.sdAt(x, z) < -0.35) { if (!vik || d < vik.d) vik = { d, a, x, z }; break; } } }
        const flyX = vik ? Math.cos(vik.a) : 1, flyZ = vik ? Math.sin(vik.a) : 0, FLY = Math.atan2(flyX, flyZ);
        if (vik) [[1.3, 0], [2.3, 1.1]].forEach(([fram, sid], k) => { const s = V.skepp('danmark'); s.scale.setScalar(1.5); s.position.set(vik.x + flyX * fram - flyZ * sid, 0.02, vik.z + flyZ * fram + flyX * sid); s.rotation.y = FLY + (k ? 0.5 : -0.3); Scene.scene.add(s); tempM.push(s); });
        for (let r = 0; r < 2; r++) for (let i = 0; i < N; i++) {
          const z = mz + (i - (N - 1) / 2) * 0.6, a = torr(mx + 0.35 + r * LED, z, st), b = torr(mx - 2.6 - r * LED, z + 0.1, st);
          D.push(Object.assign(folk(a[0], a[1], r === 0 && i % 2 ? 'bonde' : 'dansk', { pike: r === 1, ang: -OST, gar: false }), { bx: a[0], bz: a[1], rad: r, kol: i, fal: -1 }));
          Sv.push(Object.assign(folk(b[0], b[1], r === 0 && i % 2 ? 'bonde' : 'knekt', { pike: r === 1, ang: OST, gar: false }), { bx: b[0], bz: b[1], rad: r, kol: i, fal: -1 }));
        }
        // vem i främsta ledet som faller och när (sekunder efter att linjerna har mötts)
        const FALL = [[D, 1, 1.3], [D, 3, 2.6], [Sv, 2, 3.3], [D, 0, 4.0], [D, 4, 5.1], [Sv, 0, 6.0]], fallen = FALL.map(() => 0);
        const fram = (L, k) => L.find(u => u.kol === k && u.rad === 0 && u.fal < 0);
        const MAL_S = 2.25;          // svenskarna går fram tills främsta leden står 0,7 från danskarnas
        let t = 0, offS = 0, tm = -1, gT = 0, bryt = -1;
        T._fri = [[mx - 4.5, mz, mx + 6.5, mz, -4.8]].concat(vik ? [[mx + 1, mz, vik.x, vik.z, -2.6]] : []);          // inga träd på fältet och på vägen ner mot viken
        return { steg(dt) {
            t += dt;
            const gang = t > 0.7 && tm < 0;
            if (gang) offS = Math.min(MAL_S, offS + dt * 0.6);
            if (tm < 0 && offS >= MAL_S) tm = 0;
            if (tm >= 0) tm += dt;
            if (bryt < 0 && tm > 2.4 && (rad >= 1 || tm > 9)) bryt = 0;          // raden "vinner Sten Sture" står uppe
            if (bryt >= 0) bryt += dt;
            if (tm >= 0 && bryt < 0) FALL.forEach(([L, k, nar], j) => { if (fallen[j] || tm < nar) return; fallen[j] = 1; const u = fram(L, k); if (u) u.fal = 0; });
            const steg1 = (u, sid) => {          // sid 1: danskarna (vända mot väster), -1: svenskarna (vända mot öster)
              const x0 = u.bx + (sid > 0 ? 0 : offS);
              if (u.fal >= 0) { u.fal = Math.min(1, u.fal + dt * 2.6); const e = mjuk(u.fal); u.lean = -1.5 * e; u.y = 0.05 * e; u.gar = false; return; }          // faller bakåt
              if (sid > 0 && bryt >= 0) {          // Kristians folk vänder och flyr mot skeppen i viken, de bakre först, runt dammar och hus (js/hinder.js)
                if (!u._vag) {
                  const tx = vik ? vik.x - flyX * 0.5 - flyZ * (u.kol - 2) * 0.4 - flyX * u.rad * 0.5 : x0 + 6, tz = vik ? vik.z - flyZ * 0.5 + flyX * (u.kol - 2) * 0.4 - flyZ * u.rad * 0.5 : u.bz;          // vid stranden, bredvid varandra
                  u._vag = (V.Hinder && V.Hinder.vag([x0, u.bz], [tx, tz], 0.15, true)) || [[x0, u.bz], [tx, tz]]; u._L = R.length(u._vag); u._fly = 0;
                }
                const b = bryt - (1 - u.rad) * 0.5 - u.kol * 0.15;
                if (b > 0 && u._fly < u._L) { u._fly = Math.min(u._L, u._fly + dt * 1.4); u.gar = true; u.lean = 0.18; }
                else { u.lean = 0; u.gar = false; }          // framme vid stranden: står still, vänd mot skeppen
                const a = R.along(u._vag, u._fly); u.x = a.x; u.z = a.z; u.ang = (u._fly > 0 ? a.ang : FLY) + Math.sin(u.fas) * 0.1; return;
              }
              let lunge = 0;
              if (tm >= 0 && bryt < 0 && u.rad === 0) {          // man mot man: stöt, tillbaka, stöt
                const pu = Math.max(0, Math.sin(t * 6.2 + u.fas)); lunge = 0.12 * pu * pu; u.lean = 0.42 * pu - 0.04; u.gar = true;
                u.ang = (sid > 0 ? -OST : OST) + Math.sin(t * 1.7 + u.fas) * 0.12;
              } else if (bryt >= 0) { u.lean = 0; u.gar = false; u.ang = OST; }          // svenskarna står kvar på fältet
              else { u.lean = tm >= 0 ? 0.06 * Math.sin(t * 3 + u.fas) : (sid < 0 && gang ? 0.12 : 0); u.gar = sid < 0 && gang; }
              u.x = x0 + (sid > 0 ? -lunge : lunge); u.z = u.bz;
            };
            D.forEach(u => steg1(u, 1)); Sv.forEach(u => steg1(u, -1));
            // gnistor där vapnen möts
            if (tm >= 0 && bryt < 0) { gT -= dt; if (gT <= 0) { gT = 0.25 + Math.random() * 0.4; const k = Math.floor(Math.random() * N), a = fram(D, k), b = fram(Sv, k); if (a && b) { const x = (a.x + b.x) / 2, z = (a.z + b.z) / 2; Fx.gnista(x, Geo.groundAt(x, z) + 0.42, z); Fx.gnista(x, Geo.groundAt(x, z) + 0.46, z); } } }
          },
          kam(f) {          // söderifrån: svenskarna till vänster, Kristians folk till höger; när de flyr glider kameran mot viken och skeppen
            const e = bryt > 0 && vik ? mjuk(Math.min(1, bryt / 3.2)) : 0, vx = vik ? mx + (vik.x - mx) * 0.6 : mx, vz = vik ? mz + (vik.z - mz) * 0.75 : mz;
            return { x: mix(mx + 0.2, vx, e), z: mix(mz, vz, e), d: mix(mix(15, 13.5, mjuk(f)), 17, e), p: mix(44, 40, f), y: mix(-7, 4, f), h: 0.4 }; } };
      } },
    { ort: 'Stockholm', tid: 'januari 1512', sasong: null, el: 12, varm: 0.45,
      rader: ['Efter Sten Sture den äldre har Svante Nilsson styrt riket som riksföreståndare. Nu är han död, och det är krig med Danmarks kung Hans, som en gång var Sveriges kung.', 'Svantes son Sten tar namnet Sture och vill styra efter sin far. Han är inte ens tjugo år.'],
      bygg() {
        // Sten i snön i Stockholm, där spelet börjar. Han står där spelets Sten står (varld.js _staPlats), så att spelet tar vid i samma bild (Johannes 2026-11-29)
        const st = V.Varld.tomt.stockholm, h0 = V.Varld.pos(V.DATA.VARLDAR[0].hem), sp = V.Varld._staPlats ? V.Varld._staPlats() : null, q0 = sp ? [sp.x, sp.z] : torr(h0.x, h0.z + 0.5, st), s = hjalte('sten', 'Riddare');
        const a0 = -20 * RAD;          // han ser mot kameran, med solen på sig
        return { hj: s, q: q0, steg(dt) { s.place(q0[0], q0[1], a0, 0, tid, dt, false, true); T._liv(dt); },
          kam(f) { const e = mjuk(f); return { x: q0[0], z: q0[1], d: mix(28, 12, e), p: mix(38, 30, e), y: mix(12, -20, f), h: mix(0, 0.55, e) }; } };
      } }
  ];
  const lasTid = t => Math.max(5, 2 + t.length * 0.055);          // så länge en rad står kvar utan tryck

  const musikPa = () => { const S = V.Game.s; return S.ljud !== false && S.musik !== false; };

  // ---- sidan -------------------------------------------------------------------------------------------
  const KRONA = '<svg viewBox="0 0 120 92" aria-hidden="true"><defs><linearGradient id="tk-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1b8"/><stop offset=".45" stop-color="#eec24a"/><stop offset="1" stop-color="#a5701c"/></linearGradient></defs>' +
    '<g stroke="#4a3008" stroke-width="2.6" stroke-linejoin="round" fill="url(#tk-g)">' +
    '<path d="M18 66 C 22 40, 40 26, 60 24 C 80 26, 98 40, 102 66 Z" fill="#7a1f2a"/>' +
    '<path d="M60 24 C 52 34, 50 52, 52 66 L 58 66 C 57 52, 58 36, 60 24 Z"/><path d="M60 24 C 68 34, 70 52, 68 66 L 62 66 C 63 52, 62 36, 60 24 Z"/>' +
    '<path d="M22 66 C 24 46, 40 30, 60 26 C 46 34, 34 48, 30 66 Z"/><path d="M98 66 C 96 46, 80 30, 60 26 C 74 34, 86 48, 90 66 Z"/>' +
    '<circle cx="60" cy="17" r="7" fill="#2f5aa8"/><path d="M57 2 h6 v5 h5 v5 h-5 v1 h-6 v-1 h-5 v-5 h5 Z"/>' +
    '<path d="M12 64 L 18 54 L 24 64 L 34 52 L 42 64 L 52 52 L 60 62 L 68 52 L 78 64 L 86 52 L 96 64 L 102 54 L 108 64 Z"/>' +
    '<rect x="10" y="64" width="100" height="16" rx="3"/></g>' +
    '<g stroke="#4a3008" stroke-width="1.6"><circle cx="30" cy="72" r="3.6" fill="#b3262a"/><circle cx="50" cy="72" r="3.6" fill="#2f5aa8"/><circle cx="70" cy="72" r="3.6" fill="#b3262a"/><circle cx="90" cy="72" r="3.6" fill="#2f5aa8"/></g></svg>';
  function sida() {
    if (E) return E; const r = document.createElement('div'); r.id = 'titel';
    r.innerHTML = '<div class="t-moln"></div><div class="t-vinj"></div><div class="t-svart"></div><div class="t-rand upp"></div><div class="t-rand ner"></div>' +
      '<div class="t-text"><div class="t-rad"></div></div><div class="t-kort"><div class="t-ort"></div><div class="t-streck"></div><div class="t-ar"></div></div>' +
      '<div class="t-logo"><div class="t-krona">' + KRONA + '</div><h1>Kronan</h1><div class="t-orn"><i></i><b>✦</b><i></i></div><div class="t-under">Sveriges regenter</div></div>' +
      '<button class="t-borja">Börja</button><button class="t-hoppa">Hoppa över ▸▸</button>' +
      '<div class="t-port"><div class="t-krona liten">' + KRONA + '</div><div class="t-tryck">Tryck för att börja</div></div>' +
      '<div class="t-not" style="position:absolute;inset:0;z-index:6;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;pointer-events:none;opacity:0;transition:opacity 1.2s ease-in-out">' +
      NOT.map(p => '<p style="max-width:660px;margin:0 28px;text-align:center;font:italic 23px/1.5 \'Palatino Linotype\',\'Book Antiqua\',Palatino,Georgia,serif;color:#efe2c4;text-shadow:0 2px 10px #000">' + p + '</p>').join('') + '</div>';
    document.body.appendChild(r);
    const $ = s => r.querySelector(s);
    E = { r, kort: $('.t-kort'), ort: $('.t-ort'), ar: $('.t-ar'), rad: $('.t-rad'), svart: $('.t-svart'), logo: $('.t-logo'), borja: $('.t-borja'), hoppa: $('.t-hoppa'), port: $('.t-port'), not: $('.t-not') };
    E.borja.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); T.borja(); });
    E.hoppa.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); T.hoppa(); });
    E.port.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); T._starta(); });
    r.addEventListener('pointerdown', ev => { if (fas === 'film') { ev.preventDefault(); T.vidare(); } });          // ett tryck var som helst: nästa rad
    return E;
  }
  const svart = (a, sek) => { E.svart.style.transition = 'opacity ' + sek + 's'; E.svart.style.opacity = a; };
  const visa = (e, on) => e.classList.toggle('syns', !!on);
  function tangent(ev) {
    if (fas === 'av') return;
    const k = ev.code; if (!(k === 'Space' || k === 'Enter' || k === 'Escape' || k === 'NumpadEnter')) return;
    ev.preventDefault(); ev.stopImmediatePropagation(); if (ev.repeat) return;
    if (fas === 'port') T._starta(); else if (fas === 'film15') { if (k === 'Escape' && V.Film1512) V.Film1512.hoppa(); } else if (fas === 'film') { if (k === 'Escape') T.hoppa(); else T.vidare(); } else if (fas === 'meny' && k !== 'Escape') { const f = document.activeElement && document.activeElement.closest ? document.activeElement.closest('.kp-fana') : null; if (f) f.click(); else T.valj(0); }          // på kampanjsidan: fanan man står på, annars Sturarna
  }

  // ---- berättelsens gång ---------------------------------------------------------------------------------
  // Varje scen börjar med orten och året på svart en stund (Johannes 2026-11-28: "nu blir man lite inslängd direkt. Det kan stå stad och år först,
  // och sen kommer filmen"). Scenen byggs medan det är svart, så att övergången inte hackar.
  const kortSek = i => i === 0 ? 3.6 : 2.6;
  function nastaScen() {
    rensa(); nr++; const s = SCENER[nr]; if (!s) { slutFilm(); return; }
    ljus(s.sasong === null ? sasong0 : s.sasong, s.el, s.varm); Fx.sno = s.sasong === null; scen = s.bygg(); sfas = 'kort'; kortT = 0; kT = 0; rad = 0; radT = 0; ut = 0;   // snöfall bara i vintern 1512
    if (s.utanFlagg) flaggor(false);
    kam = scen.kam(0); kapslar(s);
    svart(1, 0); visa(E.rad, false); E.ort.textContent = s.ort; E.ar.textContent = s.tid; visa(E.kort, true);
  }
  // kortet tonar bort och filmen tonar in
  function borjaBild() {
    const s = SCENER[nr]; if (!s || sfas !== 'kort') return; sfas = 'bild'; kT = 0; radT = 0; visa(E.kort, false);
    setTimeout(() => { if (SCENER[nr] === s && fas === 'film') svart(0, 1.4); }, 450);
    setTimeout(() => { if (SCENER[nr] === s && fas === 'film' && rad === 0) { E.rad.textContent = s.rader[0]; visa(E.rad, true); radT = 0; } }, 1500);
  }
  // nästa rad, eller ut ur scenen efter den sista
  function nastaRad() {
    const s = SCENER[nr]; if (!s || ut) return;
    if (rad < s.rader.length - 1) { rad++; radT = 0; visa(E.rad, false); const r0 = rad; setTimeout(() => { if (SCENER[nr] === s && fas === 'film' && rad === r0) { E.rad.textContent = s.rader[r0]; visa(E.rad, true); } }, 380); return; }
    ut = 1; visa(E.rad, false); if (nr === SCENER.length - 1) { iSpelet(false); return; }          // sista scenen, inne hos Sten Sture: där börjar spelet
    svart(1, 0.9); setTimeout(() => { if (SCENER[nr] === s && fas === 'film') nastaScen(); }, 1000);
  }
  // Berättelsen slutar inne hos Sten Sture, och spelet börjar där, utan titelskärmen emellan (Johannes 2026-11-29: "I introt så zoomar det ju in på
  // sten sture, och då ska man börja där och inte komma till startskärmen"). Kameran glider sista biten till spelets egen vinkel, ränderna går undan
  // och ljuset blir spelets. Berättelsens Sten står där spelets Sten står (varld.js _staPlats) och vänder sig mot kameran, så bytet syns inte.
  // Hoppar man över berättelsen börjar spelet på samma plats efter en kort svart bild. main.js zoomar ut när han har sagt sina meningar.
  const NARA = 15;
  function vidSten() { const sp = V.Varld._staPlats ? V.Varld._staPlats() : null, p = sp || V.Varld.pos(V.DATA.VARLDAR[0].hem); return { x: p.x, z: p.z, d: NARA, p: 40 + 24 * Geo.smooth(14, 320, NARA), y: 0, h: 0, ang: sp ? sp.ang || 0 : 0 }; }          // samma vinkel som spelets kamera (scene.js pitchAt)
  function iSpelet(svartFore) {
    const s = SCENER[nr], mal = vidSten(); let hj = scen && scen.hj ? scen.hj : null, q0 = scen && scen.q ? scen.q : null;
    fas = 'svep'; visa(E.hoppa, false); visa(E.kort, false); visa(E.rad, false); E.r.classList.remove('film'); Fx.sno = true; if (V.Musik) V.Musik.spar(V.Musik.grund());
    if (svartFore) { rensa(); kam = Object.assign({}, mal); hj = hjalte('sten', 'Riddare'); q0 = [mal.x, mal.z]; hj.ang = mal.ang; svart(0, 1.2); }
    svep = { fran: Object.assign({}, kam), mal, t: 0, dur: svartFore ? 1.3 : 2.8, s0: sasong0, el0: s ? s.el : 12, varm0: s ? s.varm : 0.45, hj, q: q0, nara: true };
  }
  // gläntor i skogen: kring dem som rör sig, och en bred gata från det kameran tittar på ända fram till kameran (krymp-kapslar, se world.js)
  function kapslar(s) {
    const fl = (T._fri || []).slice(0, 8).map(g => g.length === 5 ? g : [g[0], g[1], g[0], g[1], -g[2]]);
    if (s.glanta) { const dd = kam.d * (Scene.cam.k || 1) * Math.cos(kam.p * RAD), cx = kam.x + dd * Math.sin(kam.y * RAD), cz = kam.z + dd * Math.cos(kam.y * RAD), r = Math.max(2.4, kam.d * (Scene.cam.k || 1) * 0.42);
      fl.push([kam.x, kam.z, cx, cz, -r], [mix(kam.x, cx, 0.7), mix(kam.z, cz, 0.7), cx, cz, -r * 1.6]); }
    T._kaps = fl.length ? fl : null;
  }
  function slutFilm() { iSpelet(true); }
  // Introfilmen 1512 (js/film1512.js, Johannes 2026-12-03: "Den är så bra! Publicera den"): Västerås, Arboga och Stockholm i människoskala, på en egen duk
  // ovanpå spelet. Den ersätter berättelsen 1397–1512 (SCENER ovan, som bara finns kvar för proven). Spelets musik tystnar medan filmen har sin egen,
  // och när filmen är slut eller hoppad över börjar spelet hos Sten Sture efter en kort svart bild, som när man hoppade över berättelsen.
  function filmen() {
    if (!V.Film1512) { visa(E.hoppa, true); nastaScen(); return; }
    fas = 'film15'; visa(E.hoppa, false); const musik = musikPa(); if (V.Musik) V.Musik.satt(false);
    V.Film1512.kor(() => { if (V.Musik) V.Musik.satt(musikPa()); iSpelet(true); }, { musik: musik ? 'audio/music/isen.mp3' : null });
  }
  // Titelskärmen: Stockholm vintern 1512, där spelet börjar. Kameran glider sakta runt staden.
  function titelKam(t) { const p = R.P.stockholm; return { x: p.x + 0.6, z: p.z - 0.4, d: 40 - Math.min(6, t * 0.12), p: 22, y: 146 - t * 0.6, h: 0 }; }
  function menyn(snabbt) {
    rensa(); fas = 'meny'; menyT = 0; nr = SCENER.length; ljus(sasong0, 12, 0.45); Fx.sno = true; kam = titelKam(0);
    E.r.classList.remove('film'); E.r.classList.add('meny', 'kp-pa'); visa(E.kort, false); visa(E.rad, false); visa(E.hoppa, false);
    if (V.Musik) { V.Musik.satt(musikPa()); V.Musik.spar('titel'); }
    svart(0, snabbt ? 1.2 : 2.6); setTimeout(() => visa(E.logo, true), snabbt ? 200 : 700); setTimeout(() => { if (fas === 'meny') kampanj(true); }, snabbt ? 900 : 1900);
  }
  // Titelskärmen är kampanjsidan (js/kampanj.js): fanor per regent, där man väljer vem man spelar. Utan den finns knappen Börja kvar.
  function kampanj(on) { if (!V.Kampanj) { visa(E.borja, on); return; } if (on) V.Kampanj.visa(E.r, v => T.valj(v)); else V.Kampanj.dolj(); }

  const T = V.Titel = {
    aktiv() { return fas !== 'av'; },
    // klar() körs när spelaren har tryckt på Börja och kameran har landat där spelet börjar
    kor(klar) {
      klarFn = klar; sida(); fas = 'port'; tid = 0; nr = -1; sasong0 = World.season.t;          // årstiden där spelet börjar (main.js har redan ställt in den)
      const UI = V.UI; UI.visa(false); Scene.cam.locked = true; V.Varld.scenDolj(true); himmel(true); spar = { fri: Scene.cam.fri };
      window.addEventListener('keydown', tangent, true);
      if (q.has('titelmeny')) { svart(1, 0); E.port.style.display = 'none'; V.Ljud.vakna(); menyn(true); return; }          // ?titelmeny: direkt till titelskärmen (för prov)
      // webbläsaren släpper inte fram ljud förrän man har tryckt någonstans: då kommer en lugn fråga först (inte i en app där ljudet redan får spelas)
      if (ljudFritt()) T._starta(); else { E.port.classList.add('syns'); }
    },
    // efter "Tryck för att börja": kampanjsidan. Berättelsen 1397–1512 börjar när man väljer Sturarna (T.valj).
    _starta() {
      if (fas !== 'port') return; fas = 'paus'; E.port.classList.remove('syns'); E.port.style.display = 'none';
      if (V.Musik) { V.Musik.satt(musikPa()); V.Musik.spar('titel'); } V.Ljud.vakna();
      svart(1, 0); menyn(false);
    },
    // Ett val på kampanjsidan. Sturarna: berättelsen före 1512 och sedan spelet. En annan regent: den världen från början med sin egen film
    // (samma som Spela i Regentlängden, main.js onTestVarld).
    valj(v) {
      if (fas !== 'meny') return; V.Ljud.vakna(); fas = 'paus'; kampanj(false); visa(E.logo, false);
      if (v) { svart(1, 0.8); setTimeout(() => { if (V.UI.onTestVarld) V.UI.onTestVarld(v); }, 850); return; }
      svart(1, 1.1); setTimeout(() => { E.r.classList.remove('meny', 'kp-pa'); E.r.classList.add('film'); fas = 'film'; tid = 0; nr = -1; T._not(); }, 1200);
    },
    // Texten om vad spelet bygger på visas en gång, på svart innan den första scenen (Johannes 2026-11-29: "Disclaimarn ska vara i början av spelet så det
    // inte behövs vara med hela tiden under spelet"). Ett tryck eller Esc tar bort den efter en stund; Hoppa över syns först när den är borta.
    _not() {
      const t0 = Date.now(); let klart = false, tm = 0;
      const ut = () => { if (klart || Date.now() - t0 < 2500) return; klart = true; clearTimeout(tm); T._notUt = null; E.not.style.opacity = 0; setTimeout(() => { if (fas === 'film') filmen(); }, 1300); };
      T._notUt = ut; setTimeout(() => { if (fas === 'film' && !klart) E.not.style.opacity = 1; }, 700); tm = setTimeout(ut, 5500);
    },
    _notUt: null,
    vidare() { if (T._notUt) return T._notUt(); if (fas !== 'film' || !scen) return; if (sfas === 'kort') { if (kortT > 0.6) borjaBild(); } else if (E.rad.classList.contains('syns')) nastaRad(); },          // bara när raden syns: ingen rad hoppas över
    hoppa() {
      if (T._notUt) return T._notUt();
      if (fas !== 'film') return; fas = 'paus'; svart(1, 0.3); visa(E.kort, false); visa(E.rad, false); visa(E.hoppa, false);
      setTimeout(() => iSpelet(true), 350);          // rakt in i spelet, hos Sten Sture
    },
    // Direkt till spelet utan berättelsen, kameran högt över staden (för proven i tools/prov.js)
    borja() {
      if (fas !== 'meny') return; fas = 'svep'; visa(E.logo, false); visa(E.borja, false); kampanj(false); E.r.classList.remove('meny', 'kp-pa'); V.Ljud.vakna();
      if (V.Musik) V.Musik.spar(V.Musik.grund());
      // kameran sveper ner till där spelet börjar, och ljuset blir spelets eget
      const p = V.Varld.pos(V.DATA.VARLDAR[0].hem), d1 = 34, mal = { x: p.x, z: p.z + 1.5, d: d1, p: 40 + 24 * Geo.smooth(14, 320, d1), y: 0, h: 0 };
      svep = { fran: Object.assign({}, kam), mal, t: 0, dur: 2.6, s0: sasong0 };
    },
    update(dt) {
      if (fas === 'av') return; tid += dt;
      if (fas === 'film' && scen) {
        const s = SCENER[nr];
        if (sfas === 'kort') { kortT += dt; kam = scen.kam(0); if (T._over) kam = Object.assign(kam, T._over); kapslar(s); if (kortT >= kortSek(nr)) borjaBild(); }
        else {
          const tot = s.rader.reduce((a, r) => a + lasTid(r), 1.5); kT += dt; radT += dt; const f = Math.min(1, kT / tot);
          if (scen.steg) scen.steg(dt, f); kam = scen.kam(f); if (T._over) kam = Object.assign(kam, T._over); kapslar(s);
          if (!ut && kT > 1.5 && radT > lasTid(s.rader[rad])) nastaRad();          // raden har stått länge nog
        }
      }
      if (fas === 'meny') { menyT += dt; kam = titelKam(menyT); T._liv(dt); }
      if (fas === 'svep' && svep) {
        svep.t += dt; const e = mjuk(Math.min(1, svep.t / svep.dur)), a = svep.fran, b = svep.mal; let dy = b.y - a.y; while (dy > 180) dy -= 360; while (dy < -180) dy += 360;
        kam = { x: mix(a.x, b.x, e), z: mix(a.z, b.z, e), d: Math.exp(mix(Math.log(a.d), Math.log(b.d), e)), p: mix(a.p, b.p, e), y: a.y + dy * e, h: mix(a.h || 0, 0, e) };
        ljus(svep.s0, mix(svep.el0 === undefined ? 12 : svep.el0, 90, e), (svep.varm0 === undefined ? 0.45 : svep.varm0) * (1 - e)); T._liv(dt);
        if (svep.hj) svep.hj.place(svep.q[0], svep.q[1], svep.mal.ang || 0, 0, tid, dt, false, true);          // Sten står kvar och vänder sig mot kameran
        if (svep.t >= svep.dur) T._klar();
      }
    },
    // livet i staden: folk som går och rök ur skorstenarna
    _liv(dt) {
      if (V.Varld._folk) { try { V.Varld._folk(dt, tid); } catch (e) { /* bara utsmyckning */ } }
      T._rokT = (T._rokT || 0) + dt; if (T._rokT > 0.25) { T._rokT = 0; const c = Scene.cam; for (const s of B.smoke) { if (Math.abs(s.x - c.x) > c.d * 1.2 + 10 || Math.abs(s.z - c.z) > c.d + 10 || s.slag === 'eld' || Math.random() < 0.4) continue; Fx.rok(s.x, s.y, s.z, false); } }
    },
    // klar(nara): nara = spelet börjar inne hos Sten Sture (efter berättelsen), annars högt över staden
    _klar() {
      const nara = !!(svep && svep.nara);
      fas = 'av'; svep = null; kam = null;
      if (nara && V.Gustav && V.Gustav.g) { const m = vidSten(); V.Gustav.ang = m.ang; V.Gustav.place(m.x, m.z, m.ang, 0, tid, 0, false, true); }          // spelets Sten står där berättelsens stod, redan i första bilden
      rensa(); himmel(false); Scene.cam.fri = spar ? spar.fri : false; V.Varld.scenDolj(false);
      window.removeEventListener('keydown', tangent, true); if (E) { E.r.remove(); E = null; }
      const k = klarFn; klarFn = null; if (k) k(nara);
    },
    // för prov och skärmbilder: V.Titel.prov(2, 3) visar scen 2 efter 3 sekunder
    prov(i, sek) { sida(); fas = 'film'; E.port.style.display = 'none'; E.r.classList.add('film'); V.UI.visa(false); himmel(true); nr = i - 1; nastaScen(); borjaBild(); svart(0, 0); for (let s = 0; s < sek; s += 0.05) T.update(0.05); }
  };
  function ljudFritt() {
    const a = V.Ljud && V.Ljud.ac; if (a) return a.state === 'running';
    try { const C = window.AudioContext || window.webkitAudioContext; if (!C) return true; const x = new C(), ok = x.state === 'running'; x.close(); return ok; } catch (e) { return true; }
  }
  // spelets ruta för bild körs varje bildruta medan titeln visas (main.js anropar Intro.update när spelet inte är igång)
  if (V.Intro) { const u0 = V.Intro.update; V.Intro.update = function (dt, t) { T.update(dt); return u0.call(V.Intro, dt, t); }; }
})();
