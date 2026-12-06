// Den levande världen: baserna som växer, Gustavs färd, löparna, folket och uppdragen som syns på kartan.
// Lyssnar på spelets händelser och ritar dem. Reglerna själva ligger i game.js.
(function () {
  'use strict';
  const V = window.VASA, Geo = V.Geo, D = V.DATA, G = V.Game, R = V.Rike, B = V.Bygge, Folk = V.Folk, Fx = V.Fx, World = V.World, Scene = V.Scene;
  const tomt = {}, grp = {}, steg = {}, flagga = {}, pops = [], vandrare = {}, hop = [], dekor = {};
  // Åsunden (geo.js EGNA_ALVAR) är bredare än älvarna, så träden hålls borta längs hela sjön med gläntor (2026-11-29). Samma mittlinje och bredd som där.
  if (R && R.clearings) { const c0 = R.clearings; R.clearings = function () { const c = c0.apply(this, arguments); try { for (const [w, L] of [[0.65, [13.403,57.799, 13.388,57.775, 13.385,57.755]], [1.0, [13.385,57.755, 13.386,57.738, 13.387,57.722, 13.385,57.705]], [0.71, [13.385,57.705, 13.365,57.696, 13.345,57.690, 13.330,57.684]]]) for (let k = 0; k + 3 < L.length; k += 2) { const a = Geo.toWorld(L[k], L[k + 1]), b = Geo.toWorld(L[k + 2], L[k + 3]); for (let s = 0; s < 1; s += 0.2) c.push({ x: a[0] + (b[0] - a[0]) * s, z: a[1] + (b[1] - a[1]) * s, r: w * 0.85 }); } } catch (e) { /* kartan inte klar */ } return c; }; }
  let scene, route = [], gseg = 0, gd = 0, lopare = [], vis = null, sistaBas = 'mora', smokeAcc = 0, paintDirty = false, pre = null, skattVis = null;
  // de sista 'max' enheterna av en väg (skattetruppen går inte genom halva riket)
  function svans(pts, max) { let d = 0; for (let k = pts.length - 1; k > 0; k--) { d += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]); if (d >= max) return pts.slice(k - 1); } return pts; }
  const idx = id => { const i = D.UPPDRAG.findIndex(u => u.id === id); return i < 0 ? 1e9 : i; };          // uppdrag från en annan värld räknas som aldrig gjorda
  const stegAv = L => Math.min(MAXSTEG, Math.floor((L || 0) / 5));          // ett nytt kvarter var femte nivå (Johannes 2026-11-28: städerna ska synligt växa när man bygger ut dem)
  function kanonMesh() { const mb = new V.MB(); mb.box(0, 0.04, 0, 0.12, 0.07, 0.34, '#6b4a2e'); for (const w of [-1, 1]) mb.push().move(w * 0.085, 0.075, -0.04).rotZ(Math.PI / 2).cyl(0, -0.015, 0, 0.075, 0.075, 0.03, 8, '#4e3624').pop(); mb.push().move(0, 0.13, -0.08).rotX(Math.PI / 2 - 0.12).cyl(0, 0, 0, 0.038, 0.03, 0.44, 8, '#3b3d42').pop(); return B.mesh(mb); }          // en fältkanon på lavett, pipan framåt (+z)
  function lager(p, n) { const mb = new V.MB(); for (let k = 0; k < (n || 9); k++) { const a = k * 2.4, d = 0.5 + (k % 3) * 0.6; mb.push().move(Math.cos(a) * d, 0, Math.sin(a) * d * 0.8).rotY(a); B.talt(mb); mb.pop(); } B.eld(mb); const m = B.mesh(mb); m.position.set(p.x, Geo.groundAt(p.x, p.z), p.z); m.scale.setScalar(B.K); B.smoke.push({ x: p.x, y: Geo.groundAt(p.x, p.z) + 0.3, z: p.z, slag: 'eld', bas: 'stockholm' }); return m; }
  const finns = b => !(b.varld && b.varld.indexOf(G.s.varld) < 0) && (G.s.varld >= 2 || !(b.slag === 'slott' || b.ny || b.id === 'sala'));          // fanns platsen redan (1520, eller 1560 i Eriks värld)? En plats med varld finns bara i de världarna
  const JAMN = 0.6;          // förspelet: så stor del av toppfarten håller den som rider rundan, hela tiden
  const MAXSTEG = 16, SATE = ['kopparberget', 'hedemora', 'vasteras', 'uppsala', 'brunkeberg'];
  const TRAKT = 32;          // så långt från platsen där regenten är rider han runt mellan sina orter (Mora–Hedemora ryms, Mora–Gävle inte)

  const W = V.Varld = {
    tomt, P: R.P, vandrare,          // vandrare: folket i orterna, som folkliv.js ger sysslor
    init(sc) {
      R.kapaVandor = true;          // vägar utan blindtarmar i båda världarna
      scene = sc; W._kristina = null; W._kring = null; W._kvar = null; W._borta = false; W._plats = null; W._placerad = false; W._byggda = {}; W._foljer = null; W._foljVis = null; if (W._foljMig === undefined) W._foljMig = 1; Folk.init(sc); Fx.init(sc); V.Gustav.init(sc, (D.VARLDAR[G.s.varld] || D.VARLDAR[1]).hjalte === 'kristina' ? 'sten' : (D.VARLDAR[G.s.varld] || D.VARLDAR[1]).hjalte); V.Bud.init(sc, 'bud'); V.Bud.kanSkida = G.s.varld === 1;          // bud på skidor hör Dalarna och Gustavs tid till
      for (const b of D.BASER) {
        const p = R.P[b.id]; tomt[b.id] = new B.Tomt(b, p); steg[b.id] = [];
        const g = grp[b.id] = new THREE.Group(); g.position.set(p.x, p.y, p.z); g.scale.setScalar(B.K); sc.add(g);
      }
      for (const e of R.roads()) World.Paint.road(e, 0.13);
      W._forbiRitad = {}; if (!W.FORBIFART) G.s.forbi = []; for (const key of (G.s.forbi || [])) { const q = key.split(' ').map(r => r.split(',').map(Number)); if (q.length > 1) { World.Paint.road(q, 0.13); W._forbiRitad[key] = 1; } }          // förbifarterna runt städerna
      World.Paint.commit();
      V.Levande && V.Levande.init(sc);          // de andra personerna i historien (levande.js)
    },
    // Se till att världen stämmer med spelets läge (vid start, efter laddning och efter varje uppdrag).
    sync(tyst) {
      const S = G.s; if (!S.bas[sistaBas]) sistaBas = Object.keys(S.bas)[0];
      if (S.kartaF !== Geo.F) { S.kartaF = Geo.F; delete S.husPos3; }          // kartan blev 1,5 gånger större 2026-12-03 (Johannes): husen i ett äldre sparat spel får nya platser en gång, så att inget hamnar i vattnet där kusten nu är finare
      if (S.husPos3) for (const id in S.husPos3) { const h = D.BYGGNADER.find(q => q.id === id); if (h) W._husTa(h, S.husPos3[id]); } if (V.Gustav.klad) V.Gustav.klad(S.titel);          // stadens byggnader står kvar där de byggdes, och inga andra hus på deras platser
      for (const b of D.BASER) {
        // det som byggdes i förspelet står kvar, också i Kristians händer
        if (b.varld && b.varld.indexOf(S.varld) < 0) continue;          // platser som bara hör till en annan värld
        const L = S.bas[b.id] || 0, forr = stegAv(S.forspel && S.forspel[b.id]), want = L ? Math.max(stegAv(L), forr) : (finns(b) ? forr : -1);
        while (steg[b.id].length <= want) W.byggSteg(b.id, tyst || !L);
        // flagga: tre kronor där du styr, Dannebrogen på det Kristian håller
        let sort = null;
        if (L) sort = G.stoppad(b.id) === 'dagtingan' ? 'danmark' : 'sverige';
        else if (finns(b) && b.borg) {
          if (S.varld === 0) sort = b.id === 'uppsala' ? ((S.byten && S.byten.uppsala) || S.nasta > idx('sUppsala') ? 'danmark' : 'sverige') : 'sverige';          // Uppsala (Johannes 2026-11-30): svenskt tills Otto Krumpens här kommer dit i mars 1520 (W.ortByter), sedan danskt
          else if (S.varld === 1) {          // Gustavs värld: varje slott är danskt tills det steg där det faller (docs/historia.md); Uppsala och Nyköping utan belagt datum får ingen flagga
            const t = { vasteras: 'slotten', kalmar: 'kalmar', stockholm: 'intag', abo: 'finland', viborg: 'finland' }[b.id];
            sort = t ? (S.nasta <= idx(t) ? 'danmark' : 'sverige') : null;
          }
          else sort = (D.VARLDAR[S.varld].utanFlagga || []).indexOf(b.id) >= 0 ? null : 'sverige';          // Eriks värld: riket är svenskt, Reval ännu inte
        }
        if ((flagga[b.id] && flagga[b.id].sort) !== sort && steg[b.id].length && !(flagga[b.id] && flagga[b.id].byte)) {          // inte mitt i ett flaggbyte (W.flaggByt)
          if (flagga[b.id] && flagga[b.id].m) grp[b.id].remove(flagga[b.id].m);
          flagga[b.id] = { sort, m: null };
          if (sort) { const m = B.flagga(sort), f = tomt[b.id].flag; if (f) { m.position.set(f[0], f[1] - 0.3, f[2]); } else { const q = tomt[b.id].find(0.8, 2.2, 0.2) || [-1.2, 0.9]; m.position.set(q[0], tomt[b.id].y(q[0], q[1]), q[1]); m.scale.setScalar(1.25); } grp[b.id].add(m); flagga[b.id].m = m; }
        }
        if (S.borg[b.id] && !dekor['borg' + b.id]) { const q = tomt[b.id].find(1.6, 3.6, 2.0) || [2.8, -1.8]; W._borg(b.id, S.borg[b.id], q, tyst); dekor['borg' + b.id] = 1; }
      }
      // förspelet: ärkebiskopens borg Stäket, som står tills den rivs 1519 (beslutet 1517, teglet förs till Stockholm 1519: en. Wikipedia, Almarestäket's castle), belägringslägret, och till sist danskarna utanför Stockholm
      const f0 = S.varld === 0;
      W._dekor('staket', f0 && (S.nasta <= idx('sRiv') || (V.kalender ? V.kalender().ar : 1517) <= 1519), () => { const mb = new V.MB(); B.borg(mb, 'liten', 0); const m = B.mesh(mb), p = R.P.staket; m.position.set(p.x, p.y, p.z); m.scale.setScalar(B.K); return m; });
      W._dekor('staketLager', f0 && S.nasta > idx('sStaket') && S.nasta <= idx('sRiv'), () => { const q = R.P.staket, c = [[4.6, 2.4], [4.8, 0.4], [3.6, -3], [0, -5]].find(o => Geo.sdAt(q.x + o[0], q.z + o[1]) > 1.6) || [4.6, 2.4]; return lager({ x: q.x + c[0], z: q.z + c[1] }, 7); });
      if (f0 && S.bygg) for (const id in S.bygg) W._byggnad(id, true);
      if (S.hus) for (const id in S.hus) if (S.hus[id]) W._husNiva(id, true);          // och stadens hus          // byggnaderna man har köpt (se D.BYGGNADER)
      // Åsunden finns i kartan sedan 2026-11-29 (geo.js EGNA_SJOAR): en riktig sjö med is på vintern, och här målas inget längre
      W._dekor('danskLager', f0 && S.nasta > idx('sUppsala'), () => lager(R.P.brunkeberg, 12));
      W._flottaDekor('danskFlotta', f0 && S.nasta > idx('sUppsala'), 'stockholm', 4, 'danmark');
      // belägringen av Stockholm, flottor som ligger kvar
      W._dekor('lager', S.nasta > idx('brunkeberg') && S.nasta <= idx('intag'), () => lager(R.P.brunkeberg, 9));
      W._flottaDekor('blockad', S.nasta > idx('blockad') && S.nasta <= idx('intag'), 'stockholm', 3, 'lubeck');
      W._flottaDekor('lybska', S.nasta > idx('lubeck') && S.nasta <= idx('blockad'), 'soderkoping', 4, 'lubeck');
      W._dekor('salen', S.varld === 1, () => { const p = R.P.salen, mb = new V.MB(); B.stuga(mb, 0.95, 0.62, 0.34, 'torv', { skorsten: 1, ljus: 1 }); mb.push().move(1.4, 0, 0.6).rotY(0.5); B.stuga(mb, 1.1, 0.66, 0.38, 'span', {}); mb.pop(); mb.push().move(-1.3, 0, 0.9).rotY(-0.4); B.stuga(mb, 0.9, 0.6, 0.33, 'torv', { skorsten: 1 }); mb.pop(); const m = B.mesh(mb), x = p.x + 1.2, z = p.z - 1.1; m.position.set(x, Geo.groundAt(x, z), z); m.scale.setScalar(B.K); return m; });          // Sälen, där skidlöparna hann upp Gustav
      if (S.varld >= 2) W._orter();
      { const n = S.varld === 2 && G.skepp ? Math.min(6, G.skepp()) : 0; if (W._varvN !== n) { W._dekor('varvFlotta', false); W._varvN = n; } if (R.P.kalmar && R.P.kalmar.hav) W._dekor('varvFlotta', n > 0, () => W._flotta('kalmar', n, 'sverige')); }
      W._dekor('stapelSkepp', S.varld === 2 && G.varvMan() > 0, () => { const q = W.varvPlats(), sk = V.skepp('sverige'); sk.scale.setScalar(1.8); sk.position.set(q.x, Geo.groundAt(q.x, q.z) + 0.05, q.z); sk.rotation.y = q.ang; return sk; });          // skeppet på stapeln vid Björkenäs, tills det sjösätts          // Eriks skepp från Björkenäs ligger vid Kalmar
      W._flottaDekor('kravelen', S.nasta > idx('kravelen'), 'stockholm', 1, 'sverige', true);
      for (const b of D.BASER) if (S.bas[b.id] && !dekor['gard' + b.id]) { World.Paint.yard(R.P[b.id].x, R.P[b.id].z, tomt[b.id].R * 0.8); dekor['gard' + b.id] = 1; paintDirty = true; }
      for (const b of D.BASER) if (!S.bas[b.id] && finns(b) && !dekor['gard0' + b.id]) { World.Paint.yard(R.P[b.id].x, R.P[b.id].z, tomt[b.id].R * 0.55); dekor['gard0' + b.id] = 1; paintDirty = true; }
      W.rutt();
    },
    _borg(id, sort, q, tyst) {
      const mb = new V.MB(); B.borg(mb, sort, 3); const m = B.mesh(mb); m.position.set(q[0], tomt[id].y(q[0], q[1]), q[1]); grp[id].add(m); if (!tyst) W._pop(m, id);
    },
    // En köpt byggnad reses vid sin plats: huset, och två knektar på vakt utanför.
    byggPlats(id) { const b = D.BYGGNADER.find(q => q.id === id), p = b && R.P[b.plats || b.vid]; if (b && b.niva && p) return W._husMitt(b); return p ? (b.vid ? { x: p.x + b.x, z: p.z + b.z } : { x: p.x + b.x * B.K, z: p.z + b.z * B.K }) : null; },          // vid = står för sig själv utanför en plats (världens mått)
    _byggnad(id, tyst) {
      if (W._byggda[id]) return; const b = D.BYGGNADER.find(q => q.id === id); if (!b) return; if (b.niva) return W._husNiva(id, tyst); const t = b.plats && tomt[b.plats], w = W.byggPlats(id), K = B.K, mb = new V.MB(); let folk = [], m;
      const vakt = (q, slag, pik) => Folk.add(w.x + q[0] * K, w.z + q[1] * K, slag, { pike: pik, ang: 0 });
      if (id === 'knektar') {
        B.stuga(mb, 1.2, 0.62, 0.48, 'span', { skorsten: 1, ljus: 1 });
        mb.box(-0.72, 0, 0.18, 0.05, 0.62, 0.05, '#5a4630'); mb.box(-0.72, 0.5, 0.18, 0.3, 0.2, 0.02, '#b8312a');          // en stång med ett rött baner vid gaveln
        folk = [[-0.3, 0.62], [0.3, 0.62]].map(q => vakt(q, 'knekt', true));
      } else if (id === 'radstuga') {          // ett stenhus med brant tegeltak och en liten takryttare, vid torget
        B.stuga(mb, 0.9, 0.62, 0.66, 'tegel', { vagg: '#b9ad98', vaggLag: '#8f8473', gavel: '#b9ad98', brant: 0.85, ljus: 1 });
        mb.box(0, 1.05, 0, 0.13, 0.26, 0.13, '#8f8473'); mb.cone(0, 1.31, 0, 0.12, 0.26, 4, '#a04a30', { snowLow: 0, snowTip: 0 });
        folk = [vakt([0.15, 0.6], 'borgare', false)];
      } else if (id === 'ladugard') {          // kronans gård: en stor lada med halmtak, ett boningshus och en gärdsgård
        mb.push().move(0, 0, 0); B.stuga(mb, 1.6, 0.8, 0.5, 'halm', {}); mb.pop();
        mb.push().move(1.25, 0, 0.75).rotY(1.2); B.stuga(mb, 0.85, 0.58, 0.34, 'torv', { skorsten: 1, ljus: 1 }); mb.pop();
        for (let k = 0; k < 9; k++) { mb.box(-1.3 + k * 0.33, 0, 1.25, 0.04, 0.2, 0.04, '#6b5743'); if (k < 8) mb.box(-1.135 + k * 0.33, 0.13, 1.25, 0.33, 0.03, 0.02, '#7a6650'); }
        folk = [vakt([-0.5, 0.75], 'bonde', false), vakt([0.4, 0.95], 'by', false)];
        World.Paint.yard(w.x, w.z + 0.4, 2.0); World.Paint.field(w.x - 2.6, w.z + 1.2, 2.6, 1.8, 0.2); World.Paint.field(w.x - 2.2, w.z - 1.6, 2.2, 1.6, -0.15); paintDirty = true;
      } else if (id === 'torn') {          // tre torn utanför husen, åt de håll där det är land
        const p0 = R.P[b.plats], lagen = []; for (let k = 0; k < 12 && lagen.length < 3; k++) { const a = 2.0 + k * 0.52, x = Math.cos(a) * 6.0, z = Math.sin(a) * 6.0 * 0.9; if (Geo.sdAt(p0.x + x * K, p0.z + z * K) > 0.8 && !lagen.some(q => Math.hypot(q[0] - x, q[1] - z) < 2.6)) lagen.push([x, z]); }
        lagen.forEach(q => { mb.push().move(q[0], t.y(q[0], q[1]), q[1]); mb.cyl(0, 0, 0, 0.34, 0.38, 1.15, 8, '#9a948a', { low: '#6a655d' }); mb.cyl(0, 1.15, 0, 0.4, 0.4, 0.12, 8, '#8a8479', { cap: '#8a8479' }); mb.cone(0, 1.27, 0, 0.36, 0.5, 8, '#4a3e34', {}); mb.pop(); });
        W._tornLagen = lagen.map(q => ({ x: p0.x + q[0] * K, z: p0.z + q[1] * K }));
      }
      m = B.mesh(mb);
      if (b.vid) { m.position.set(w.x, Geo.groundAt(w.x, w.z), w.z); m.scale.setScalar(K); scene.add(m); }
      else if (id === 'torn') grp[b.plats].add(m);
      else { if (!t || !grp[b.plats]) return; const q = [b.x, b.z]; m.position.set(q[0], t.y(q[0], q[1]), q[1]); grp[b.plats].add(m); }
      W._byggda[id] = { m, folk }; if (!tyst) { if (b.vid) { m.scale.setScalar(0.01); pops.push({ m, t: 0, fran: 0.01, till: K }); } else W._pop(m, b.plats); Fx.damm(w.x, Geo.groundAt(w.x, w.z) + 0.1, w.z, 14); }
    },
    // Orterna som stegen handlar om står på kartan, också när de inte är baser: en liten by eller ett slott (skylten sätter levande.js).
    // En ort som bara nämns i en text står i VARLDAR[v].orter. Orter ute till sjöss får inget hus.
    _orter() {
      const S = G.s, L = D.UPPDRAG, Vd = D.VARLDAR[S.varld] || {}, syns = {}, BORG = { orbyhus: 1, borgholm: 1, drottningholm: 1, kexholm: 1, wesenberg: 1, wenden: 1, linkoping: 1, varberg: 1, alvsborg: 1, stegeborg: 1, kronoberg: 1 };
      for (const u of L) [u.plats, u.fran].forEach(id => { if (id) syns[id] = 1; });
      for (const id in (Vd.orter || {})) syns[id] = 1;
      for (const id in syns) {
        const p = R.P[id], b = G.BAS[id]; if (!p || (b && finns(b) && S.bas[id])) continue;          // en egen bas har redan sitt namn
        const hav = Geo.sdAt(p.x, p.z) < 0.3;
        if (!(b && finns(b)) && !hav) W._dekor('ort' + id, true, () => { const mb = new V.MB(); if (BORG[id]) B.borg(mb, 'liten', 0); else { B.stuga(mb, 0.95, 0.62, 0.34, 'torv', { skorsten: 1, ljus: 1 }); mb.push().move(1.3, 0, 0.6).rotY(0.5); B.stuga(mb, 1.0, 0.64, 0.36, 'span', {}); mb.pop(); } const m = B.mesh(mb); m.position.set(p.x, Geo.groundAt(p.x, p.z), p.z); m.scale.setScalar(B.K * (BORG[id] ? 0.8 : 1)); return m; });
      }
    },
    _dekor(key, on, make) { if (on && !dekor[key]) { dekor[key] = make(); scene.add(dekor[key]); } else if (!on && dekor[key]) { scene.remove(dekor[key]); dekor[key] = null; } },
    // Skeppsgården vid Björkenäs norr om Kalmar (där Mars byggdes): på stranden närmast platsen, vänd mot vattnet
    varvPlats() { if (W._varvP) return W._varvP; const k = R.P.kalmar, h = k.hav || { x: k.x + 4, z: k.z }, ux = (h.x - k.x), uz = (h.z - k.z), L = Math.hypot(ux, uz) || 1;          // stranden norr om staden (Björkenäs), vänd mot vattnet
      let x = h.x + 3, z = h.z - 6; for (let n = 0; n < 200 && Geo.sdAt(x, z) < -0.2; n++) x -= 0.15;          // ute i vattnet norr om hamnen, sedan västerut till stranden
      return (W._varvP = { x, z, ang: Math.atan2(ux, uz) + 1.57 }); },
    // Ett ledigt ställe för ett skepp (Johannes 2026-11-29: "det är kaos i hamnen här"): på vattnet, inte i en brygga, ett förtöjt skepp,
    // en mur eller ett hus (Hinder.avst), och inte i ett annat skepp (tagna). Letar utåt i ringar från (x, z), först åt havet (ux, uz).
    _skeppPlats(x, z, ux, uz, tagna, hind) {
      const H = V.Hinder, fritt = (a, b) => Geo.sdAt(a, b) < -0.8 && hind.every(h => Math.hypot(a - h.x, b - h.z) >= h.r + 0.9) && tagna.every(q => Math.hypot(a - q[0], b - q[1]) >= 1.8) && (!H || !H.avst || H.avst(a, b) > 0.8);
      if (fritt(x, z)) return [x, z];
      const a0 = Math.atan2(uz, ux);
      for (let r = 0.4; r < 16; r += 0.4) { const n = Math.max(8, Math.round(r * 5)); for (let i = 0; i <= n; i++) { const a = a0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 2 * Math.PI / n, qx = x + Math.cos(a) * r, qz = z + Math.sin(a) * r; if (fritt(qx, qz)) return [qx, qz]; } }
      return [x, z];
    },
    // Skepp som ligger för ankar vid en plats: var och en på ett eget ställe på vattnet (_skeppPlats), i rad längs stranden, fören åt havet
    _flotta(plats, n, sort, stor) {
      const g = new THREE.Group(), P = R.P[plats], p = P.hav, L = Math.hypot(p.x - P.x, p.z - P.z) || 1, ux = (p.x - P.x) / L, uz = (p.z - P.z) / L, hind = W._skeppHinder(true), tagna = [];
      g.userData.skepp = []; g.userData.hinderN = hind.length;
      for (let k = 0; k < n; k++) { const s = V.skepp(sort, stor); s.scale.setScalar(2.1); let x = p.x + (k - (n - 1) / 2) * 1.9 * -uz + ux * 0.8, z = p.z + (k - (n - 1) / 2) * 1.9 * ux + uz * 0.8, t = 0; while (Geo.sdAt(x, z) > -0.9 && t++ < 12) { x += ux * 0.5; z += uz * 0.5; }
        const q = W._skeppPlats(x, z, ux, uz, tagna, hind); tagna.push(q); s.position.set(q[0], 0.02, q[1]); s.rotation.y = Math.atan2(ux, uz) + (k % 2 ? 0.22 : -0.22); g.add(s); g.userData.skepp.push(s); }
      return g;
    },
    // en flotta för ankar ställs om när något har byggts i vattnet (en ny brygga), så att den inte ligger i den
    _flottaDekor(key, on, plats, n, sort, stor) { const d = dekor[key]; if (on && d && d.userData && d.userData.hinderN !== W._skeppHinder(true).length) W._dekor(key, false); W._dekor(key, on, () => W._flotta(plats, n, sort, stor)); },
    byggSteg(id, tyst) {
      const t = tomt[id], s = steg[id].length, mb = B.steg(t, s, World.Paint), m = B.mesh(mb); grp[id].add(m); steg[id].push(m); paintDirty = true;
      if (!tyst) W._pop(m, id);
    },
    _pop(m, id, liten) { const fran = liten === true ? 0.82 : liten ? liten : 0.01; m.scale.setScalar(fran); pops.push({ m, t: 0, fran }); const p = R.P[id]; if (!liten) { Fx.damm(p.x, p.y, p.z, 26); Fx.guld(p.x, p.y + 0.2, p.z, 40, tomt[id].R * 0.6); } },
    // Hus som håller på att växa fram ställs färdiga på en gång (innan en scen, där världen annars står still med halvstora hus)
    popKlart() { pops.forEach(p => p.m.scale.setScalar(p.till || 1)); pops.length = 0; },
    // Under en scen syns inte skattelagen och de extra buden: spelet står still då, och de skulle stå som statyer mitt i bilden
    scenDolj(on) { (skattVis || []).forEach(v => v.enh.forEach(e => { e.vis = !on; })); lopare.forEach(l => { l.u.vis = !on; }); if (W._vagM) W._vagM.visible = !on; },          // och den streckade vägen
    pos(id) { const p = R.P[id]; return p ? { x: p.x, y: p.y || 0, z: p.z } : null; },
    // Ortnamnen på kartan (förspelet): varje plats som syns, och borgen Stäket så länge den står. Namnet står strax nedanför husen.
    ortnamn() {
      if (vis && (vis.noll || vis.u.belagring || (vis.u.slag === 'flotta' && vis.u.order)) && G.skede() === 'strid') return W._slagNamn();          // i ett slag: vem som är vem, inte städernas namn
      const ut = [], lagg = (id, namn, x, z) => ut.push({ id, namn, x, z, y: Math.max(0.02, Geo.groundAt(x, z)) });
      for (const b of D.BASER) { if (!steg[b.id] || !steg[b.id].length) continue; const p = R.P[b.id], r = tomt[b.id] ? tomt[b.id].R * 0.34 : 1; lagg(b.id, b.namn, p.x, p.z + r); }
      if (dekor.staket) { const p = R.P.staket; lagg('staket', 'Stäket', p.x, p.z + 1.5); }
      if (dekor.salen) { const p = R.P.salen; lagg('salen', 'Sälen', p.x + 1.2, p.z + 0.6); }
      return ut;
    },
    // Vilken bas ligger under den här punkten på marken?
    // En byggnad utanför staden (Kungsladugården vid Vädla): vilken stads flik den hör till
    byggVid(g) { if (!g) return null; for (const id in W._byggda) { const b = D.BYGGNADER.find(q => q.id === id); if (!b || !b.vid) continue; const w = W.byggPlats(id); if (w && Math.hypot(w.x - g.x, w.z - g.z) < 2.2) return b.stad || null; } return null; },
    // Vilket av husen man byggt ligger under fingret? (Johannes 2026-11-28: "Man ska kunna trycka direkt på rådstugan för att uppgradera den, det gäller alla byggnader som hamnar osv")
    // En stråle från kameran: det första den träffar räknas, så står ett av stadens andra hus framför tar det trycket. Hamnens skepp hör till hamnen, skeppet på stapeln till varvet ('varv').
    husVid(sx, sy) {
      const agare = new Map(), mal = new Set();
      for (const id in W._byggda) {
        const o = W._byggda[id], b = D.BYGGNADER.find(q => q.id === id); if (!o || !o.m || !o.m.parent || !b) continue;
        agare.set(o.m, id); mal.add(b.vid || !grp[b.plats] ? o.m : grp[b.plats]);          // ett hus i en stad prövas ihop med stadens egna hus
      }
      if (dekor.stapelSkepp) { agare.set(dekor.stapelSkepp, 'varv'); mal.add(dekor.stapelSkepp); }
      if (!mal.size) return null;
      const r = Scene.renderer.domElement.getBoundingClientRect(), rc = W._rc || (W._rc = new THREE.Raycaster());
      rc.setFromCamera({ x: (sx - r.left) / r.width * 2 - 1, y: -((sy - r.top) / r.height) * 2 + 1 }, Scene.camera);
      const t = rc.intersectObjects([...mal], true)[0]; if (!t) return null;
      for (let o = t.object; o; o = o.parent) if (agare.has(o)) { const id = agare.get(o), f = D.BYGGNADER.find(q => q.efter === id && G.husFinns(q.id)); return f ? f.id : id; }          // rådstugan: ett tryck bygger ut dess nivåer
      return null;
    },
    husPos(id) { const f = D.BYGGNADER.find(q => q.id === id); if (f && f.efter && !(W._byggda[id] && W._byggda[id].delar.length)) return W.husPos(f.efter); const w = id === 'varv' ? (dekor.stapelSkepp ? W.varvPlats() : null) : W._byggda[id] ? W.byggPlats(id) : null; return w ? { x: w.x, y: w.vatten ? 0 : Geo.groundAt(w.x, w.z), z: w.z } : null; },
    foljHus(id) { const w = W.husPos(id); if (!V.tyst && w) W._foljer = { t: performance.now(), pos: () => w }; },          // kameran står vid huset tills man drar eller väljer något annat
    // Ett köp syns på huset: det ger till ett litet hopp och glimmar, som städerna gör
    husHopp(id) {
      let o = id === 'varv' ? { m: dekor.stapelSkepp } : W._byggda[id], w = W.husPos(id); if (o && o.delar) { const m = o.delar[o.delar.length - 1]; if (!m) return; o = { m }; w = m.getWorldPosition(new THREE.Vector3()); w = { x: w.x, y: Geo.groundAt(w.x, w.z), z: w.z }; } if (!o || !o.m || !w) return;
      const b = D.BYGGNADER.find(q => q.id === id), till = id === 'varv' ? 1.8 : b && b.vid ? B.K : 1;
      if (!pops.some(p => p.m === o.m)) pops.push({ m: o.m, t: 0, fran: till * 0.86, till });
      Fx.guld(w.x, w.y + 0.3, w.z, 22, 0.8);
    },
    // Stadens byggnader med nivåer (husniva.js): platserna räknas ut första gången och sparas, så står de kvar när spelet laddas.
    // Platserna på land tas i tomten, så att inga andra hus byggs där. Bitarna i vattnet (bryggor och skutor) tar ingen mark.
    _husTa(h, q) { const t = tomt[h.plats]; if (!t || (t._hus && t._hus[h.id])) return; (t._hus || (t._hus = {}))[h.id] = 1; const r = V.HusNiva.RAD[V.HusNiva.typ(h)] || 0.5; for (const p of q) if (!p[3]) { t.take(p[0], p[1], r); t.take(p[0], p[1] + r + 0.3, 0.28); t.take(p[0], p[1] + r + 0.85, 0.28); } else if (p[4] === 'b') t.take(p[0], p[1], 0.3); },          // och en fri gång söderut, så att inga hus som byggs senare skymmer biten för kameran (Johannes 2026-11-29)
    _husPlatser(h) {
      const S = G.s, P = S.husPos3 || (S.husPos3 = {});          // husPos3 (förut husPos2): platserna räknades om 2026-11-29 så att det man bygger syns från kameran
      if (P[h.id]) return P[h.id]; const t = tomt[h.plats]; if (!t) return [];
      const q = V.HusNiva.platser(h, t, { varvPlats: W.varvPlats }); P[h.id] = q; W._husTa(h, q); return q;
    },
    // var byggnaden står (världens mått): den bit som står närmast mitten av alla bitar, eller där den första biten kommer
    _husMitt(h) {
      const p = R.P[h.plats], o = W._byggda[h.id], q = W._husPlatser(h), n = Math.max(1, Math.min(q.length, o && o.delar ? o.delar.length : 0)); if (!p || !q.length) return p ? { x: p.x, z: p.z } : null;
      let x = 0, z = 0; for (let k = 0; k < n; k++) { x += q[k][0]; z += q[k][1]; } x /= n; z /= n; let b = q[0]; for (let k = 1; k < n; k++) if (Math.hypot(q[k][0] - x, q[k][1] - z) < Math.hypot(b[0] - x, b[1] - z)) b = q[k];
      return { x: p.x + b[0] * B.K, z: p.z + b[1] * B.K, vatten: !!b[3] };
    },
    // träden ger plats åt en ny bit (skogen ritas en gång, med gläntor bara kring städerna)
    _rojTrad(x, z, r) {
      const f = World.forest; if (!f) return; const m4 = new THREE.Matrix4(), v = new THREE.Vector3(), noll = new THREE.Vector3(0, 0, 0);
      for (const mesh of f.children) { if (!mesh.isInstancedMesh) continue; const bs = mesh.geometry.boundingSphere; if (bs && Math.hypot(bs.center.x - x, bs.center.z - z) > bs.radius + r) continue; let n = 0;
        for (let k = 0; k < mesh.count; k++) { mesh.getMatrixAt(k, m4); v.setFromMatrixPosition(m4); if ((v.x - x) * (v.x - x) + (v.z - z) * (v.z - z) < r * r) { m4.scale(noll); mesh.setMatrixAt(k, m4); n++; } }
        if (n) mesh.instanceMatrix.needsUpdate = true; }
    },
    // en bit för varje nivå, upp till det som får plats. Står alla bitar redan ger den nyaste till ett hopp.
    _husNiva(id, tyst) {
      const h = D.BYGGNADER.find(q => q.id === id); if (!h || !h.niva) return; const t = tomt[h.plats], g0 = grp[h.plats], L = G.hus(id); if (!t || !g0 || !L) return;
      let o = W._byggda[id]; if (!o) { const g = new THREE.Group(); g0.add(g); o = W._byggda[id] = { m: g, folk: [], delar: [] }; }
      const q = W._husPlatser(h), n = Math.min(L, q.length, V.HusNiva.max(h)), K = B.K, p = t.p; let ny = false;
      while (o.delar.length < n) {
        const k = o.delar.length, s = q[k], r = V.HusNiva.bit(h, k, s, t), m = B.mesh(r.mb), c = Math.cos(s[2]), si = Math.sin(s[2]);
        m.position.set(s[0], s[3] ? -p.y / K : t.y(s[0], s[1]), s[1]); m.rotation.y = s[2]; o.m.add(m); o.delar.push(m); ny = true;
        const varld = (dx, dz) => [p.x + (s[0] + dx * c + dz * si) * K, p.z + (s[1] - dx * si + dz * c) * K];
        if (!s[3]) { const w = varld(0, 0); W._rojTrad(w[0], w[1], (V.HusNiva.RAD[V.HusNiva.typ(h)] || 0.5) * K + 0.45); }          // inga träd i huset
        for (const e of r.rok) { const w = varld(e[0], e[2]); B.smoke.push({ x: w[0], y: p.y + (m.position.y + e[1]) * K, z: w[1], slag: 'rok', bas: h.plats }); }
        if (r.falt) { const w = varld(r.falt[0], r.falt[1]); if (Geo.sdAt(w[0], w[1]) > 0.6) { World.Paint.field(w[0], w[1], r.falt[2] * K, r.falt[3] * K, -s[2]); paintDirty = true; W._rojTrad(w[0], w[1], r.falt[2] * K * 0.6); } }          // och inga träd på åkern
        if (!tyst) { m.scale.setScalar(0.01); pops.push({ m, t: 0, fran: 0.01 }); const w = varld(0, 0); Fx.damm(w[0], Geo.groundAt(w[0], w[1]) + 0.1, w[1], 12); Fx.guld(w[0], Geo.groundAt(w[0], w[1]) + 0.3, w[1], 18, 0.7); }
      }
      if (!tyst && !ny) W.husHopp(id);
    },
    basVid(g) { if (!g) return null; let best = null, bd = 1e9; for (const b of D.BASER) { if (!steg[b.id].length) continue; const p = R.P[b.id], d = Math.hypot(p.x - g.x, p.z - g.z); if (d < tomt[b.id].R + 0.6 && d < bd) { bd = d; best = b.id; } } return best; },

    // ---- Gustavs rundtur ---------------------------------------------------------------------
    rutt() {
      // bara orterna i trakten där regenten var vid den här tiden (Johannes 2026-11-28: "han ska röra sig där han var i verkligheten under den tiden ... men inte rida runt över hela landet")
      const S = G.s, ank = W._ankare(), ap = R.P[ank], ids = Object.keys(S.bas).filter(id => S.bas[id] && R.P[id] && (!ap || id === ank || Math.hypot(R.P[id].x - ap.x, R.P[id].z - ap.z) < TRAKT)), tour = R.tour(ids), key = ank + ':' + tour.join(','); if (key === W._ruttKey) return; W._ruttKey = key;
      const fr = W._ruttKlar && W._placerad ? W._framTill() : null;          // vägen han är på just nu, i den gamla rundan
      route = [];
      if (tour.length === 1) { /* en enda plats och ingen runda: hjälten står vid sin plats (se _gustav) */ }
      else tour.forEach((id, i) => { const pts = W._runt(R.path(id, tour[(i + 1) % tour.length]), id, tour[(i + 1) % tour.length], true);          // förbi städerna på vägen, in i den han ska till
      route.push({ pts, len: R.length(pts), to: tour[(i + 1) % tour.length], from: id }); });
      // fortsätt därifrån han är: gå först till närmaste bas på den nya rundan
      const ry = W._ryttare(), gx = ry.x, gz = ry.z;
      if (W._ruttKlar && route.length && W._placerad) {          // _placerad: ryttaren har stått på rundan minst en gång (annars finns ingen plats att fortsätta ifrån)
        let best = 0, bd = 1e9; route.forEach((s, i) => { if (!s.to) return; const p = R.P[s.to], d = Math.hypot(p.x - gx, p.z - gz); if (d < bd) { bd = d; best = i; } });
        const p = R.P[route[best].to]; let pts = [[gx, gz], [p.x, p.z]]; if (W._fran && grafHar(W._fran) && grafHar(route[best].to) && W._fran !== route[best].to) pts = [[gx, gz]].concat(R.path(W._fran, route[best].to));
        pre = bd > 0.3 ? { pts, len: R.length(pts), to: route[best].to } : null; gseg = (best + 1) % route.length; gd = 0; W._fran = null;
      } else { gseg = 0; gd = 0; pre = null; }
      if (fr) { const vidare = route.findIndex(s => s.from === fr.id); if (vidare >= 0) { pre = { pts: fr.pts, len: R.length(fr.pts), to: fr.id }; gseg = vidare; gd = 0; } }
      W._ruttKlar = true;
      lopare.forEach((l, i) => { l.seg = Math.floor(i * route.length / Math.max(1, lopare.length)) % route.length; l.d = 0; });
    },
    // Var regenten är vid den här tiden: hans säte (sate), eller platsen för ett av de senaste stegen där han själv var med (med: 1 i data.js).
    _ankare() {
      const S = G.s; W.sate(); let id = W._sateId;
      for (let k = Math.max(0, S.nasta - 3); k < S.nasta && k < D.UPPDRAG.length; k++) { const u = D.UPPDRAG[k]; if (u.med && R.P[u.plats] && S.bas[u.plats]) id = u.plats; }
      return id;
    },
    // Där han står när det inte finns någon runda i trakten: vid sätet, eller vid platsen där han nyss var med
    _staPlats() {
      const q = W.sate(), ank = W._ankare(); if (ank === W._sateId || !R.P[ank]) return q;
      const p = R.P[ank], b = G.BAS[ank], K = B.K;
      return b && (b.slag === 'stad' || b.slag === 'slott') ? { x: p.x + 0.15, z: p.z + 0.2 * K + 0.25, ang: 0 } : { x: p.x + 0.75, z: p.z + 0.5 * K + 0.55, ang: -0.5 };
    },
    // Var spelarens egen figur är just nu (Kristina efter Sten Stures död)
    gustavVid() { const k = G.s.hjalte === 'kristina' && W._kristina; return k ? { x: k.x, z: k.z } : { x: V.Gustav.x, z: V.Gustav.z }; },
    // Var hjälten står när han inte själv är ute: där källorna har honom, i grova drag.
    // Sten Sture på Stockholms slott. Gustav i Mora, sedan med hären (Kopparberget, Hedemora, Västerås, Uppsala, lägret på Brunkeberg) och från midsommar 1523 i Stockholm.
    // Sedan 2026-11-26 rider han själv rundan (_gustav). Platsen här används för scenen med sigillen, för Kristina, och när det inte finns någon runda.
    sate() {
      const S = G.s; let id = S.varld >= 2 ? D.VARLDAR[S.varld].sate[S.titel === 'Kung' ? 1 : 0] : S.varld === 0 || S.bas.stockholm ? 'stockholm' : 'mora';          // Erik: Kalmar som hertig, Stockholm som kung
      if (id === 'mora' && S.varld === 1) for (let k = 0; k < S.nasta && k < D.UPPDRAG.length; k++) { const u = D.UPPDRAG[k]; if (SATE.indexOf(u.id) >= 0 && R.P[u.plats]) id = u.plats; }
      const p = R.P[id], K = B.K; W._sateId = id;
      const b = G.BAS[id];          // på torget i en stad, vid elden i en bygd
      return b && (b.slag === 'stad' || b.slag === 'slott') ? { x: p.x + 0.15, z: p.z + 0.2 * K + 0.25, ang: 0 } : b ? { x: p.x + 0.75, z: p.z + 0.5 * K + 0.55, ang: -0.5 } : { x: p.x + 0.7, z: p.z + 0.7, ang: 0 };
    },

    // ---- uppdrag ------------------------------------------------------------------------------
    // Räkna ut vägen och hur lång tid färden tar, och be spelet skicka iväg dem.
    // Varifrån en förflyttning går: stegets egen start, annars där hjälten står om han själv är med, annars den närmaste platsen som ger män.
    franId(u) {
      const S = G.s; if (!u) return null; if (u.fran) return u.fran;
      if (u.slag === 'rid') return W._kvar && W._kvar.plats && R.P[W._kvar.plats] ? W._kvar.plats : sistaBas && R.P[sistaBas] && G.s.bas[sistaBas] ? sistaBas : (W.sate(), W._sateId);          // där han senast var
      if (u.slag === 'tag' && u.med) { W.sate(); return W._sateId; }
      if (u.slag !== 'tag' && u.slag !== 'bud') return null;
      let fran = null, bd = 1e9; for (const id in S.bas) { if (!G.BAS[id] || G.BAS[id].ger !== 'man' || ['abo', 'viborg'].indexOf(id) >= 0) continue; const p = R.P[id], q = R.P[u.plats], d = Math.hypot(p.x - q.x, p.z - q.z); if (d < bd && d > 1) { bd = d; fran = id; } }
      return fran;
    },
    // Vägen som en förflyttning tar, från start till mål.
    vagFor(u) {
      const S = G.s; let pts = null, fran = u.fran, hem = null; const sjalv = u.slag === 'rid' || (u.slag === 'tag' && !!u.med);          // hjälten är själv med: då går tåget från platsen där han står
      if (u.slag === 'flotta') return { pts: W._sjoRunt(R.seaPath(fran, u.plats)), fran, hem, sjalv: false };          // runt skeppen vid bryggorna
      if (sjalv) fran = null; else if (!fran) fran = W.franId(u);
      if (sjalv) { W.sate(); hem = u.fran && R.P[u.fran] ? u.fran : W._sateId; const a = grafHar(hem) ? hem : sistaBas, full = R.path(a, R.P[u.plats] && grafHar(u.plats) ? u.plats : a); const mal = R.P[u.plats];          // med en egen start (Brännkyrka) samlas hären där
        if (u.slag === 'rid') {          // du rider dit själv, därifrån du är: vägen du är på fram till nästa plats, och vidare därifrån
          const fr = W._framTill(), stod = W._kvar && W._kvar.plats && R.P[W._kvar.plats] ? W._kvar.plats : null;
          if (fr && grafHar(fr.id) && grafHar(u.plats)) { pts = fr.pts.concat(R.path(fr.id, u.plats).slice(1)); hem = fr.id; }
          else if (stod && stod !== u.plats) pts = [[V.Gustav.x, V.Gustav.z]].concat(R.path(stod, u.plats));
          else pts = grafHar(u.plats) ? [[V.Gustav.x, V.Gustav.z]].concat(full) : [[V.Gustav.x, V.Gustav.z], [mal.x, mal.z]];
        }
        else { const ut = W._utanfor(hem, mal), c = R.P[hem], rr = Math.hypot(ut[0] - c.x, ut[1] - c.z) + 0.5; let rest = grafHar(u.plats) ? full.filter(q => Math.hypot(q[0] - c.x, q[1] - c.z) > rr) : [[mal.x, mal.z]];
          if (rest.length > 1) { let m = 0, bd = 1e9; rest.forEach((q, i) => { const d = Math.hypot(q[0] - ut[0], q[1] - ut[1]); if (d < bd) { bd = d; m = i; } }); rest = rest.slice(Math.min(m, rest.length - 2)); }          // ut på vägen där den är närmast, inte tvärs genom staden (Johannes 2026-11-29)
          pts = [ut].concat(rest); if (pts.length < 2) pts.push([mal.x, mal.z]); }          // armén samlas utanför staden, på den sida som vetter mot målet
      }
      else pts = grafHar(u.plats) && grafHar(fran) ? R.path(fran, u.plats) : [[R.P[fran].x, R.P[fran].z], [R.P[u.plats].x, R.P[u.plats].z]];
      pts = W._runt(pts, sjalv ? hem : fran, u.plats, u.slag === 'rid' || u.slag === 'bud', u.slag === 'tag');          // budet går in i staden, en här stannar utanför och samlas utanför
      return { pts, fran, hem, sjalv };
    },
    // Räkna ut vägen och hur lång tid färden tar, och be spelet skicka iväg dem.
    skicka() {
      const S = G.s, u = D.UPPDRAG[S.nasta]; if (!u || !G.kanSkicka() || (V.UI && V.UI._vantar && V.UI._vantar())) return false;          // fienden har inte kommit fram än (levande.js vantar, Johannes 2026-12-05)
      const man = S.res.man; let pts = null, dur = null, k0 = 0, fran = u.fran;
      if (u.slag === 'flotta') { pts = W.vagFor(u).pts; dur = Math.max(10, Math.min(24, R.length(pts) / (7 * Geo.F))) + (u.strid ? 8 : 0); if (u.strid && u.order) { const marsch = Math.max(10, Math.min(24, R.length(pts) / (7 * Geo.F))); dur = marsch + G.slagTid(u); k0 = marsch / dur; } }          // sjöslaget med order: först seglatsen, sedan slaget
      else if (u.slag === 'tag' || u.slag === 'bud' || u.slag === 'rid') {
        const r = W.vagFor(u); pts = r.pts; fran = r.fran;
        const sp = u.slag === 'bud' ? 4.5 : u.slag === 'rid' ? 5 : 3.4, lim = u.slag === 'bud' ? [5, 12] : [9, 26];
        dur = Math.max(lim[0], Math.min(lim[1], R.length(pts) / (sp * Geo.F))) + (u.strid ? 10 : 0);          // / Geo.F: på en större karta tar resan lika lång tid som på den vanliga
        if (u.strid && (S.varld === 0 || u.order)) { const marsch = Math.max(6, Math.min(26, R.length(pts) / (sp * Geo.F))), slag = u.order ? G.slagTid(u) : 12; dur = marsch + slag; k0 = marsch / dur; }
      }
      if (!G.skicka(dur ? dur * G.s.fartX : undefined, k0)) return false;
      W._startVis(u, pts, fran, man); W._vagKey = null;
      return true;
    },
    // Vägen dit nästa förflyttning går syns streckad på marken: medan steget väntar och medan de är på väg, tills de är framme (Johannes 2026-11-27).
    _vagSyn(dt) {
      const S = G.s, u = D.UPPDRAG[S.nasta], a = S.aktivt; let visa = !!u && !S.slut && ['bud', 'flotta', 'tag', 'rid'].indexOf(u.slag) >= 0 && !(a && a.val) && !(V.Intro && V.Intro.aktiv);
      if (visa && a) { const k0 = a.k0 || (u.strid ? G.KAMP : 1); if (a.t / a.dur >= k0 * 0.97 || !vis || !vis.pts) visa = false; }
      W._vagT = (W._vagT || 0) - dt;
      const key = visa ? u.id + (a ? ':ute' : ':hem') : null;
      if (key && key === W._vagKey && (a || W._vagT > 0)) return;
      W._vagT = 2;
      if (W._vagM) { scene.remove(W._vagM); W._vagM.geometry.dispose(); W._vagM = null; } W._vagKey = key; if (!key) return;
      let pts = null; try { pts = a ? vis.pts : W.vagFor(u).pts; } catch (e) { pts = null; } if (!pts || pts.length < 2) return;
      const L = R.length(pts), pos = [], idx = [], hav = u.slag === 'flotta', w = hav ? 0.18 : 0.12, yv = (x, z) => (hav ? Math.max(Geo.groundAt(x, z), 0) : Geo.groundAt(x, z)) + 0.07;
      for (let s = 0.6; s < L - 0.6; s += hav ? 0.9 : 0.62) {
        const p = R.along(pts, s), q = R.along(pts, Math.min(L, s + (hav ? 0.45 : 0.3))), dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz) || 1, nx = -dz / d * w / 2, nz = dx / d * w / 2, i = pos.length / 3;
        pos.push(p.x + nx, yv(p.x, p.z), p.z + nz, p.x - nx, yv(p.x, p.z), p.z - nz, q.x - nx, yv(q.x, q.z), q.z - nz, q.x + nx, yv(q.x, q.z), q.z + nz); idx.push(i, i + 1, i + 2, i, i + 2, i + 3);
      }
      if (!pos.length) return;
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
      if (!W._vagMat) W._vagMat = new THREE.MeshBasicMaterial({ color: 0xf0c75a, transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide });
      W._vagM = new THREE.Mesh(g, W._vagMat); W._vagM.renderOrder = 2; scene.add(W._vagM);
    },
    // Gläntorna i skogen kring dem som rör sig, så att ingen går genom ett träd. Varje glänta är en sträcka med en bredd (en kapsel): [x1, z1, x2, z2, r].
    // I förspelet kliver träden åt sidan (Johannes 2026-11-26: "fixa så att träden flyttar på sig för gubbarna också"), och kring ett tåg eller ett slag
    // ligger gläntan längs hela kolonnen och kring båda leden. Negativ radie: träden krymper bort som förut (sjön, ladugården, scenerna och Gustavs värld).
    fri() {
      const noll = true, max = noll ? World.FRI_N : 8, l = [], G0 = V.Gustav, Bu = V.Bud, kaps = q => { if (q && l.length < max) l.push(q); }, lagg = (x, z, r) => kaps([x, z, x, z, noll ? r : -r]), krymp = (x, z, r) => kaps([x, z, x, z, -r]);
      if (W._byggda && W._byggda.ladugard) { const q = W.byggPlats('ladugard'); krymp(q.x + 0.4, q.z + 0.4, 4.2); }          // och inga genom kungsladugården
      if (G0.g && G0.g.visible) lagg(G0.x, G0.z, 1.0); if (Bu.g && Bu.g.visible) lagg(Bu.x, Bu.z, 0.9);
      W._falt(kaps);
      if (vis && vis.noll) W._friTag(kaps);
      else {
        if (vis && vis.enh.length) { const e = vis.enh; lagg(e[0].x, e[0].z, 1.3); if (e.length > 6) { const m = e[e.length >> 1], s = e[e.length - 1]; lagg(m.x, m.z, 1.3); lagg(s.x, s.z, 1.3); } }
        if (vis && vis.fi.length) { const m = vis.fi[vis.fi.length >> 1]; lagg(m.x, m.z, 1.6); }
      }
      (skattVis || []).forEach(v => { if (v.enh[0]) lagg(v.enh[0].x, v.enh[0].z, 1.0); });
      (W.friExtra || []).forEach(q => krymp(q[0], q[1], q[2])); World.fri(l);
    },
    // Slagfältet är öppen mark: träden krymper bort på fältet där båda leden står, från fiendens bakersta led till de egnas, och lite runt omkring.
    // Johannes 2026-12-03 ("slagen ska göras om"): på den större kartan hamnade Brunnbäck och Stora Tuna inne i skogen, och Kisa och Virserum stod i skog redan förut.
    // Isen vid Åsunden har sin egen glänta (W._isBred), där röjs bara stranden där de egna står. Vid Kisa är skogen själva slaget (u.skog: "genom de djupa skogarna"). Gäller slagen på land med två led.
    _falt(kaps) {
      if (!vis || !vis.u || !vis.u.strid || vis.u.skog || vis.stopS === undefined || !vis.fi.length || !vis.pts) return;
      const e = R.along(vis.pts, vis.stopS), fx = Math.sin(e.ang), fz = Math.cos(e.ang), br = vis.bredd || 8, b = br * 0.32 / 2;
      const bak = Math.ceil(vis.enh.length / br) * 0.4 + 0.8, fram = vis.u.paIs ? 0.6 : 2.2 + Math.ceil(vis.fi.length / br) * 0.4 + 0.8, r = (b + 1.4) * 2;          // Åsunden: bara stranden där Sten Stures här står vid Bogesund (den stod förr inne i skogen); isen har sin egen glänta (W._isBred)          // helt fritt inom halva radien, sedan glesare ut mot kanten
      kaps([e.x - fx * bak, e.z - fz * bak, e.x + fx * fram, e.z + fz * fram, -r]);
    },
    // Gläntan kring ett tåg i förspelet: fyra kapslar längs kolonnen på vägen, och en kring båda leden i slaget, efter var gubbarna står.
    _friTag(kaps) {
      const a = G.s.aktivt; if (!a || !vis.pts) return; const u = vis.u, K0 = a.k0 || G.KAMP, f = Math.min(1, a.t / a.dur), strid = !!u.strid, kamp = strid && f > K0, gf = strid ? Math.min(1, f / K0) : f;
      const ut = kamp ? Geo.smooth(0, 0.22, (f - K0) / (1 - K0)) : 0;
      if (ut < 1) {
        const dist = Math.max(0, vis.len - (strid ? 0.9 : 1.8)) * gf, sist = vis.enh[vis.enh.length - 1], bak = (sist ? sist.rad * 0.4 : 0) + (vis.gustav ? 0.95 : 0), fram = dist + 0.4, slut = Math.max(0, dist - bak), r = vis.kol * 0.16 + 0.6;
        let p = R.along(vis.pts, fram); for (let k = 1; k <= 4; k++) { const q = R.along(vis.pts, fram + (slut - fram) * k / 4); kaps([p.x, p.z, q.x, q.z, r]); p = q; }
      }
      const lista = kamp ? vis.enh.concat(vis.fi) : vis.fi; if (lista.length) kaps(W._kapsel(lista, 0.75));
    },
    // En kapsel kring en skara: längs den längsta sidan av rutan de står i, sedd i slagfältets riktning
    _kapsel(lista, marg) {
      const e = R.along(vis.pts, vis.len), fx = Math.sin(e.ang), fz = Math.cos(e.ang); let f0 = 1e9, f1 = -1e9, s0 = 1e9, s1 = -1e9;
      for (const m of lista) { const dx = m.x - e.x, dz = m.z - e.z, pf = dx * fx + dz * fz, ps = dx * fz - dz * fx; if (pf < f0) f0 = pf; if (pf > f1) f1 = pf; if (ps < s0) s0 = ps; if (ps > s1) s1 = ps; }
      const cf = (f0 + f1) / 2, cs = (s0 + s1) / 2, hf = (f1 - f0) / 2, hs = (s1 - s0) / 2, pt = (pf, ps) => [e.x + fx * pf + fz * ps, e.z + fz * pf - fx * ps];
      const ab = hs >= hf ? [pt(cf, cs - hs), pt(cf, cs + hs)] : [pt(cf - hf, cs), pt(cf + hf, cs)];
      return [ab[0][0], ab[0][1], ab[1][0], ab[1][1], Math.min(hs, hf) + marg];
    },
    // Ingen går rakt genom en stad eller en borg. Johannes 2026-11-29: "så de håller sig på vägarna ... om de går förbi en stad tar de en väg,
    // om de ska in i staden så viker de av, men de ska ha olika path". Den som ska förbi en stad (spelets egna orter och de små städerna i
    // orter.js) följer vägen fram till stadens utkant, tar en förbifart runt husen och murarna och kommer ut på vägen igen på andra sidan.
    // Förbifarterna målas på kartan som vägar (och sparas, så de finns kvar). Den som ska in i staden (inIMalet: budet, den som rider) följer
    // vägen ända in, genom porten i muren. Den som ska stanna utanför (härar) slutar vid kanten som förut. utStart = vägen börjar vid kanten av
    // startplatsen (en här som samlas utanför), annars börjar den inne i staden och går ut längs gatan.
    _hinder() {
      const ut = [];
      for (const b of D.BASER) if (steg[b.id].length) { const t = tomt[b.id]; ut.push({ id: b.id, x: R.P[b.id].x, z: R.P[b.id].z, r: t.R * 0.5 + 0.5, ytter: t.R * (b.slag === 'stad' ? 1.3 : 1.12) + 0.3 }); }
      if (dekor.staket) ut.push({ id: 'staket', x: R.P.staket.x, z: R.P.staket.z, r: 2.4, ytter: 2.6 });
      try { if (V.Orter && V.Orter.ritade) for (const o of V.Orter.ritade()) if (!ut.some(h => Math.hypot(h.x - o.x, h.z - o.z) < h.r + o.r * 0.5)) ut.push({ id: o.id, x: o.x, z: o.z, r: o.r, ytter: o.r + 0.6, liten: 1 }); } catch (e) { /* kartan inte klar */ }
      return ut;
    },
    _runt(pts, startId, malId, inIMalet, utStart) {
      // går vägen genom ett hus inne i start- eller målstaden även efter lagningen (en gård eller gruva utan fri väg ut), börjar eller slutar den vid kanten i stället
      const p0 = W._runt1(pts, startId, malId, inIMalet, utStart), H = V.Hinder; if (!H || !H.avst || p0.length < 2) return p0;
      const genom = (p, fran, till) => { for (let k = Math.max(1, fran); k < Math.min(p.length, till); k++) { const a = p[k - 1], b = p[k], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.1); for (let j = 0; j <= n; j++) if (H.avst(a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n) < 0.08) return true; } return false; };
      const n = p0.length, borjan = !utStart && !!startId && genom(p0, 1, Math.min(n, 40)), slutet = inIMalet && !!malId && genom(p0, Math.max(1, n - 40), n);
      let p = borjan || slutet ? W._runt1(pts, startId, malId, inIMalet && !slutet, utStart || borjan) : p0;
      // finns det ändå ett hus på första eller sista biten (en borg mitt i en liten stad), så börjar man efter det och stannar framför det
      const prov = []; for (let k = 1; k < p.length; k++) { const a = p[k - 1], b = p[k], m = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.1)); for (let j = k === 1 ? 0 : 1; j <= m; j++) prov.push([a[0] + (b[0] - a[0]) * j / m, a[1] + (b[1] - a[1]) * j / m, k]); }
      const L = prov.length, i0 = Math.floor(L * 0.25), i1 = Math.floor(L * 0.75), fritt = q => H.avst(q[0], q[1]) >= 0.08;
      let sist = -1; for (let i = 0; i < i0; i++) if (!fritt(prov[i])) sist = i;
      let forst = L; for (let i = L - 1; i > i1; i--) if (!fritt(prov[i])) forst = i;
      if (sist >= 0 || forst < L) { const a = sist >= 0 ? sist + 1 : 0, e = forst < L ? forst - 1 : L - 1; if (e > a) { const q = prov[a], r = prov[e], mitt = p.slice(q[2], r[2]); p = [[q[0], q[1]]].concat(mitt, [[r[0], r[1]]]); } }
      return p;
    },
    _runt1(pts, startId, malId, inIMalet, utStart) {
      const H = W._hinder(), inne = (q, h, r) => Math.hypot(q[0] - h.x, q[1] - h.z) < (r || h.r), kant = (h, q) => { const d = Math.hypot(q[0] - h.x, q[1] - h.z) || 1; return [h.x + (q[0] - h.x) / d * h.r, h.z + (q[1] - h.z) / d * h.r]; };
      const naraId = id => { const P = id && R.P[id]; return P ? H.find(h => h.id === id || (h.liten && Math.hypot(h.x - P.x, h.z - P.z) < h.ytter)) : null; };
      const hs = naraId(startId), hm = naraId(malId);
      let p = pts.slice();
      if (hs && utStart && inne(p[0], hs)) { let k = 0; while (k < p.length - 1 && inne(p[k], hs)) k++; p = [kant(hs, p[k])].concat(p.slice(k)); }
      if (hm && !inIMalet && inne(p[p.length - 1], hm)) { let k = p.length - 1; while (k > 0 && inne(p[k], hm)) k--; p = p.slice(0, k + 1).concat([kant(hm, p[k])]); }
      // tätare punkter, så att förbifarten börjar och slutar där vägen når stadens utkant
      const tat = []; for (let k = 0; k < p.length; k++) { if (k) { const a = p[k - 1], b = p[k], n = Math.floor(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.3); for (let j = 1; j < n; j++) tat.push([a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]); } tat.push(p[k]); } p = tat;
      const blott = (x, z) => Geo.sdAt(x, z) < 0.3 || (Geo.freshAt && Geo.freshAt(x, z) > 0.5);
      // Förbi en stad går vägen genom staden längs gatan, som landsvägen gjorde på riktigt (in genom tullen, förbi torget och ut), och inte i en
      // cirkelbåge runt husen (Johannes 2026-12-02, tråden "Gör vägarna till riktiga vägar": "den här långa vägen runt Uppsala är lite konstig").
      // Gatorna genom spelets orter lägger js/gator.js (R.path), och husen i de små orterna går man runt med Hinder.laga nedan.
      for (const h of (W.FORBIFART ? H : [])) {
        if (h === hs || h === hm) continue;
        for (let k = 1; k < p.length - 1; k++) {
          if (!inne(p[k], h, h.ytter)) continue;
          let j = k; while (j < p.length - 1 && inne(p[j], h, h.ytter)) j++;
          if (j >= p.length - 1) break;          // vägen slutar i staden: den har ingen andra sida
          const A = p[k - 1], Bp = p[j], a0 = Math.atan2(A[1] - h.z, A[0] - h.x); let a1 = Math.atan2(Bp[1] - h.z, Bp[0] - h.x), d = a1 - a0;
          while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
          const rb = h.ytter + 0.15, bage = dd => { const n = Math.max(2, Math.ceil(Math.abs(dd) / 0.18)), q = []; for (let i = 1; i < n; i++) { const a = a0 + dd * i / n; q.push([h.x + Math.cos(a) * rb, h.z + Math.sin(a) * rb]); } return q; };
          const ett = bage(d), andra = bage(d > 0 ? d - 2 * Math.PI : d + 2 * Math.PI), vat = q => q.filter(r => blott(r[0], r[1])).length;
          const val = vat(ett) <= vat(andra) ? ett : andra; if (vat(val) > 0) { k = j; continue; }          // runt staden går det bara genom vatten: vägen går genom staden, längs gatan
          p = p.slice(0, k).concat(val, p.slice(j)); W._forbifart([A].concat(val, [Bp]));
          k += val.length;
        }
      }
      // inne i staden där man börjar eller slutar: där vägen går genom ett hus, en mur eller en borg tar man gatan runt (js/hinder.js)
      try { if (V.Hinder) { const n = p.length; if (V.Hinder.plats) { p[0] = V.Hinder.plats(p[0][0], p[0][1], 0.18) || p[0]; p[n - 1] = V.Hinder.plats(p[n - 1][0], p[n - 1][1], 0.18) || p[n - 1]; }          // start och mål på fri mark
        if (V.Hinder.laga) { p = V.Hinder.laga(p, 0.18, true) || p; p = V.Hinder.laga(p, 0.18, false) || p; } } } catch (e) { /* som den är */ }          // går det inte runt på land, så runt längs stranden
      return p;
    },
    // Skeppen vid bryggorna och skutorna för ankar är fasta (Johannes 2026-11-29: "båten man skickar ut åkte rakt genom de andra båtarna
    // som stod där, det ska den inte göra, den ska vara solid som husen och gubbarna"). Var de ligger: varje bit i vattnet av det man byggt
    // (husniva.js: bryggor med förtöjda skepp, skutor för ankar) och flottorna som ligger för ankar vid en plats (userData.skepp).
    _skeppHinder(baraByggda) {
      const ut = [], c = new THREE.Vector3(), sk = new THREE.Vector3();
      for (const id in W._byggda) { const o = W._byggda[id]; if (!o || !o.delar) continue;
        for (const m of o.delar) { const g = m && m.geometry; if (!g || !m.visible) continue; if (!g.boundingSphere) g.computeBoundingSphere(); m.updateWorldMatrix(true, false);
          c.copy(g.boundingSphere.center).applyMatrix4(m.matrixWorld); m.getWorldScale(sk); if (Geo.sdAt(c.x, c.z) < 0) ut.push({ x: c.x, z: c.z, r: g.boundingSphere.radius * sk.x }); } }
      if (!baraByggda) for (const k in dekor) { const g = dekor[k]; if (g && g.visible !== false && g.userData && g.userData.skepp) for (const s of g.userData.skepp) { s.getWorldPosition(c); ut.push({ x: c.x, z: c.z, r: 0.9 }); } }
      return ut;
    },
    // En flottas väg på vattnet runt dem: varje punkt som kommer för nära (skeppen seglar i två led, 0,75 åt var sida) flyttas ut till ett
    // fritt ställe på vattnet, så nära den gamla riktningen som möjligt. Ligger flottan själv mitt bland bryggorna börjar den utanför dem.
    _sjoRunt(pts) {
      if (!pts || pts.length < 2) return pts; let H = []; try { H = W._skeppHinder(); } catch (e) { return pts; } if (!H.length) return pts;
      const p = []; for (let k = 0; k < pts.length; k++) { if (k) { const a = pts[k - 1], b = pts[k], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.4); for (let j = 1; j < n; j++) p.push([a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]); } p.push([pts[k][0], pts[k][1]]); }
      const vatten = (x, z) => Geo.sdAt(x, z) < -0.35, fri = (x, z) => H.every(h => Math.hypot(x - h.x, z - h.z) >= h.r + 1.2);
      while (p.length > 2 && !fri(p[0][0], p[0][1])) p.shift(); while (p.length > 2 && !fri(p[p.length - 1][0], p[p.length - 1][1])) p.pop();          // hamnen mitt bland skeppen: flottan börjar och slutar strax utanför dem
      for (let varv = 0; varv < 3; varv++) {
        let flyttad = false;
        for (const q of p) {
          const h = H.find(o => Math.hypot(q[0] - o.x, q[1] - o.z) < o.r + 1.2); if (!h) continue;
          const a0 = Math.atan2(q[1] - h.z, q[0] - h.x); let bast = null;
          for (let s = 0; s <= 12 && !bast; s++) for (const sg of s ? [1, -1] : [1]) { const a = a0 + sg * s * 0.26; for (const rr of [h.r + 1.3, h.r + 1.8, h.r + 2.4]) { const x = h.x + Math.cos(a) * rr, z = h.z + Math.sin(a) * rr; if (vatten(x, z) && fri(x, z)) { bast = [x, z]; break; } } if (bast) break; }
          if (bast) { q[0] = bast[0]; q[1] = bast[1]; flyttad = true; }
        }
        if (!flyttad) break;
        for (let k = 1; k + 1 < p.length; k++) { const x = (p[k - 1][0] + p[k][0] * 2 + p[k + 1][0]) / 4, z = (p[k - 1][1] + p[k][1] * 2 + p[k + 1][1]) / 4; if (vatten(x, z)) { p[k][0] = x; p[k][1] = z; } }          // jämnare kurs
      }
      return p;
    },
    // förbifarten målas som en väg på kartan, och sparas så att den finns kvar när spelet laddas
    _forbifart(q) {
      const S = G.s, key = q.map(r => r[0].toFixed(1) + ',' + r[1].toFixed(1)).join(' '); W._forbiRitad = W._forbiRitad || {}; if (W._forbiRitad[key]) return;
      W._forbiRitad[key] = 1; World.Paint.road(q, 0.13); paintDirty = true;
      if (S) { const L = S.forbi || (S.forbi = []); if (L.indexOf(key) < 0) { L.push(key); if (L.length > 80) L.shift(); } }
    },
    // Går det ingen väg dit samlas tåget strax utanför platsen där hjälten står, på den sida som vetter mot målet (annars går det rakt genom husen)
    _utanfor(id, mal) { const p = R.P[id], dx = mal.x - p.x, dz = mal.z - p.z, L = Math.hypot(dx, dz) || 1, r = Math.max(1.5, Math.min((tomt[id] ? tomt[id].R * 0.8 : 2) + 0.6, L - 6)); return [p.x + dx / L * r, p.z + dz / L * r]; },
    // Hemresan efter ett steg där hjälten själv har seglat bort (u.hem): skeppen seglar samma väg tillbaka med honom ombord, sedan rider han vidare på rundan.
    _hemStart(pts, fran) { W._hemSlut(); const sk = []; for (let k = 0; k < 3; k++) { const s = V.skepp('sverige'); s.scale.setScalar(2.1); scene.add(s); sk.push(s); } const L = R.length(pts); W._hem = { pts, L, sk, fran, T: 0, dur: Math.max(10, Math.min(24, L / (7 * Geo.F))), start: performance.now() }; },
    _hemSlut() { const h = W._hem; if (!h) return; W._hem = null; h.sk.forEach(s => scene.remove(s)); const e = R.along(h.pts, h.L); V.Gustav.place(e.x, e.z, e.ang, 0, 0, 1, false, true); W._borta = true; W._plats = h.fran && R.P[h.fran] ? h.fran : null; },
    _hemSteg(dt, t) { const h = W._hem; h.T += dt; if (h.T >= h.dur) { W._hemSlut(); return; } const f = h.T / h.dur, dist = h.L * (f * f * (3 - 2 * f));          // skeppen lämnar Viborg direkt när steget är klart, också medan rutorna läses (Johannes 2026-12-03: "han ska segla hem direkt när han är klar där")
      h.sk.forEach((s, i) => { const a2 = R.along(h.pts, Math.max(0, dist - i * 2.3)); s.position.set(a2.x + Math.cos(a2.ang) * ((i % 2) - 0.5) * 1.5, 0.02 + Math.sin(t * 1.4 + i) * 0.03, a2.z - Math.sin(a2.ang) * ((i % 2) - 0.5) * 1.5); s.rotation.y = a2.ang; s.rotation.z = Math.sin(t * 1.2 + i * 2) * 0.05; });
      const s0 = h.sk[0].position; V.Gustav.place(s0.x, s0.z, 0, 0, t, dt, true); W._borta = true;
      const c = Scene.cam; if (!V.tyst && !c.fly && c.user <= h.start) { c.tx = s0.x; c.tz = s0.z + 1; c.td += (46 - c.td) * 0.03; } },
    _startVis(u, pts, fran, man) {
      W._hemSlut(); W._slutVis(); const p = R.P[u.plats];
      vis = { u, pts, len: pts ? R.length(pts) : 0, enh: [], fi: [], skepp: [], t0: V.U.uTime.value, start: performance.now() };
      if (u.slag === 'tag' && (G.s.varld === 0 || u.order || !u.strid)) W._tag0Start(u, pts);
      else if (u.slag === 'tag') {
        vis.gustav = !!u.med;
        const n = Math.max(8, Math.min(40, Math.round(4 + Math.log10(Math.max(10, u.kostar.man || 100)) * 8)));
        for (let k = 0; k < n; k++) { const kn = G.s.las.flotta && k % 3 === 0; vis.enh.push(Folk.add(pts[0][0], pts[0][1], kn ? 'knekt' : 'bonde', { pike: k % 2 === 0, rad: Math.floor(k / 4), kol: k % 4 - 1.5, gar: true })); }
        const f = B.flagga(G.s.titel === 'Kung' || G.s.varld === 0 ? 'sverige' : 'vasa'); f.scale.setScalar(0.8); scene.add(f); vis.fana = f;
        if (u.strid && u.strid !== 'kanoner') { const m = u.strid === 'stor' ? 16 : u.strid === 'nederlag' ? 18 : 9, slag = u.plats === 'viborg' ? 'rysk' : ['kisa', 'virserum'].indexOf(u.plats) >= 0 ? 'bonde' : 'dansk', e = R.along(pts, vis.len), bak = u.strid === 'pilar' ? 2.6 : 1.3;
          for (let k = 0; k < m; k++) vis.fi.push(Folk.add(e.x + Math.sin(e.ang) * (bak + Math.floor(k / 5) * 0.32) + Math.cos(e.ang) * (k % 5 - 2) * 0.3, e.z + Math.cos(e.ang) * (bak + Math.floor(k / 5) * 0.32) - Math.sin(e.ang) * (k % 5 - 2) * 0.3, slag, { pike: k % 2 === 0, ang: e.ang + Math.PI, bx: 0, bz: 0 })); vis.fi.forEach(f2 => { f2.bx = f2.x; f2.bz = f2.z; }); }
        if (u.strid === 'kanoner') { const e = R.along(pts, vis.len); for (let k = 0; k < 14; k++) vis.fi.push(Folk.add(e.x + Math.sin(e.ang) * (2 + Math.floor(k / 7) * 0.35) + Math.cos(e.ang) * (k % 7 - 3) * 0.32, e.z + Math.cos(e.ang) * (2 + Math.floor(k / 7) * 0.35) - Math.sin(e.ang) * (k % 7 - 3) * 0.32, 'bonde', { ang: e.ang + Math.PI })); }
      } else if (u.slag === 'bud') vis.enh.push(Folk.add(pts[0][0], pts[0][1], 'bonde', { gar: true, sc: 1.05 }));
      else if (u.slag === 'rid') { for (let k = 0; k < 4; k++) vis.enh.push(Folk.add(pts[0][0], pts[0][1], 'knekt', { pike: true, gar: true, rad: 1 + Math.floor(k / 2), kol: k % 2 - 0.5 })); vis.gustav = true; }
      else if (u.slag === 'flotta') { const n = u.id === 'lubeck' ? 5 : u.strid === 'sjo' ? 5 : 3, sort = u.fran === 'lubeck' ? 'lubeck' : 'sverige'; for (let k = 0; k < n; k++) { const s = V.skepp(sort, k === 0 && G.s.las.orlog); s.scale.setScalar(2.1); scene.add(s); vis.skepp.push(s); } vis.gustav = !!u.gustav;
        if (u.strid === 'sjo') { vis.fiende = []; const e = R.along(pts, vis.len); for (let k = 0; k < 4; k++) { const s = V.skepp('lubeck'); s.scale.setScalar(2.1); s.position.set(e.x + 3 + k * 2.4, 0.02, e.z - 2 + (k % 2) * 2.4); s.rotation.y = -1.6; scene.add(s); vis.fiende.push(s); } } }
      else if (u.slag === 'bygg') { const mb = new V.MB(); B.stallning(mb, 0, 0, 1.3, 1.1); const m = B.mesh(mb), bas = G.BAS[u.plats], off = bas && steg[u.plats].length ? tomt[u.plats].R * 0.5 : 0; m.position.set(p.x + off, p.y, p.z + off * 0.4); scene.add(m); vis.stallning = m; for (let k = 0; k < 5; k++) vis.enh.push(Folk.add(p.x + off + (Math.random() - 0.5) * 1.6, p.z + off * 0.4 + 0.5 + Math.random() * 0.8, 'bonde', { gar: true, arb: 1 })); }
      if (u.folje) W._foljeStart(u);
      if (u.belagring && u.order) { if (u.belagring === 2) W._bel2Start(p); else W._belStart(p); }
      if (!V.tyst) { if (pts) Scene.flyTo(pts[0][0], pts[0][1] + 1, u.slag === 'flotta' ? 46 : 32, 1.4); else Scene.flyTo(p.x, p.z + 1, u.folje ? 40 : 28, 1.4); }
    },
    // Valmötet i Stockholm 1512 (steg 2 i förspelet): Sten Stures följe kommer gående längs vägarna in mot staden och samlas utanför den. SBL Sten Sture d.y. (34642):
    // "S kom till mötet med ett stort uppbåd av anhängare." Varifrån de kom står inte, så man ser bara sista biten av vägarna in till staden (u.folje säger bara vilka vägar).
    _foljeStart(u) {
      const L = 6.5 * Geo.F, n = 12; vis.folje = [];
      u.folje.forEach((id, g) => {
        if (!R.P[id] || !grafHar(id) || !grafHar(u.plats)) return; const hel = W._runt(R.path(id, u.plats), id, u.plats, false, true); if (hel.length < 2) return;
        let k = hel.length - 1, s = 0; while (k > 0 && s < L) { s += Math.hypot(hel[k][0] - hel[k - 1][0], hel[k][1] - hel[k - 1][1]); k--; }          // bara sista biten in mot staden
        const pts = hel.slice(k), grupp = { pts, len: R.length(pts), enh: [] };
        for (let i = 0; i < n; i++) { const m = Folk.add(pts[0][0], pts[0][1], i % 4 === 3 ? 'knekt' : 'bonde', { pike: i % 3 === 0, gar: true }); grupp.enh.push(m); vis.enh.push(m); }
        if (g < 2) { const f = B.flagga('sverige'); f.scale.setScalar(0.8); scene.add(f); if (g === 0) vis.fana = f; else vis.fana2 = f; grupp.fana = f; }
        vis.folje.push(grupp);
      });
    },
    _folje(f) {
      const k = Math.min(1, f / 0.7), e = k * k * (3 - 2 * k);
      vis.folje.forEach(g => { const bredd = 3, rader = Math.ceil(g.enh.length / bredd), d = Math.max(0, g.len - 2.2 - rader * 0.36) * e;          // de stannar en bit framför porten, inte i den
        g.enh.forEach((m, i) => { const r = Math.floor(i / bredd), a = R.along(g.pts, d + (rader - 1 - r) * 0.36), kol = (i % bredd - (bredd - 1) / 2) * 0.3; m.x = a.x + Math.cos(a.ang) * kol; m.z = a.z - Math.sin(a.ang) * kol; m.ang = a.ang; m.gar = k < 1; m.skidar = false; });
        if (g.fana) { const m0 = g.enh[0]; g.fana.position.set(m0.x, Geo.groundAt(m0.x, m0.z) + 0.1, m0.z); } });
    },
    _slutVis() {
      if (!vis) return; V.Gustav.slass = 0; V.Gustav.stupad = false; W._foljVis = null;
      if (vis.isMark && V.Filmstad) { V.Filmstad.aterMark(vis.isMark); paintDirty = true; } if (vis.isFri && W.friExtra) W.friExtra = W.friExtra.filter(q => vis.isFri.indexOf(q) < 0);          // isen tillbaka som sjön är
      V.slagZon = null; Scene.cam.maxD = 560 * Geo.F; (vis.flSkepp || []).forEach(s => scene.remove(s)); if (vis.flIn) { vis.flIn.skepp.forEach(s => scene.remove(s)); vis.flIn.folk.forEach(m => Folk.remove(m)); } vis.enh.forEach(e => Folk.remove(e)); vis.fi.forEach(e => Folk.remove(e)); vis.skepp.forEach(s => scene.remove(s)); (vis.fiende || []).forEach(s => scene.remove(s)); (vis.lagerM || []).forEach(m => scene.remove(m));
      if (vis.fana) scene.remove(vis.fana); if (vis.fana2) scene.remove(vis.fana2); if (vis.stallning) scene.remove(vis.stallning); vis = null;
    },
    vis() { return vis; },
    // Driv in skatt: en liten trupp går från en bygd till närmaste stad eller gruva. Reglerna ligger i game.js.
    _skattUt(nr) {
      const S = G.s; let best = null, bd = 1e9;
      for (const a in S.bas) { if (G.BAS[a].ger !== 'man' || !grafHar(a)) continue; for (const b in S.bas) { if (G.BAS[b].ger !== 'mark' || !grafHar(b)) continue; const p = R.P[a], q = R.P[b], d = Math.hypot(p.x - q.x, p.z - q.z); if (d < bd) { bd = d; best = [a, b]; } } }
      if (!best) { const m = Object.keys(S.bas).filter(id => G.BAS[id].ger === 'mark' && grafHar(id)); if (m.length < 2) return; best = [m[1], m[0]]; }
      const pts = svans(W._runt(R.path(best[0], best[1]), best[0], best[1], false, true), 24), v = { pts, len: R.length(pts), enh: [], till: best[1], nr }; W.skattTill = best[1]; if (!skattVis) skattVis = []; skattVis.push(v);
      for (let k = 0; k < 6; k++) v.enh.push(Folk.add(pts[0][0], pts[0][1], S.las.flotta ? 'knekt' : 'bonde', { pike: k % 2 === 0, gar: true }));
    },
    _skattSlut(nr) { if (!skattVis) return null; let ut = null; skattVis = skattVis.filter(v => { if (nr === undefined || v.nr === nr) { v.enh.forEach(e => Folk.remove(e)); ut = v; return false; } return true; }); return ut; },
    _skatt() {
      if (!skattVis || !skattVis.length) return; const lag = G.s.skattLag || [];
      for (const v of skattVis.slice()) { const s = lag.find(l => l.nr === v.nr); if (!s) { W._skattSlut(v.nr); continue; } W._skattLag(v, s); }
    },
    _skattLag(skattVis, s) {
      const dist = skattVis.len * Math.min(1, s.t / s.dur);
      skattVis.enh.forEach((e, i) => { const a = R.along(skattVis.pts, Math.max(0, dist - Math.floor(i / 2) * 0.36)), kol = ((i % 2) - 0.5) * 0.3 + 0.24; e.x = a.x + Math.cos(a.ang) * kol; e.z = a.z - Math.sin(a.ang) * kol; e.ang = a.ang; e.gar = true; e.skidar = false; });
    },
    // Spelaren trycker medan striden pågår: en salva pilar, kanonerna eller en stöt framåt. Striden blir inte kortare av det.
    _drag(skede) {
      if (!vis || skede !== 'strid') return; const u = vis.u, Lj = V.Ljud, slump = l => l[Math.floor(Math.random() * l.length)], gy = e => Geo.groundAt(e.x, e.z);
      {
        if (u.slag === 'flotta') { for (let k = 0; k < 2; k++) { const s = slump(vis.skepp).position; Fx.krut(s.x, 0.4, s.z); } Lj && Lj.spela('kanon'); Scene.shake(0.2); return; }
        if (!vis.enh.length) return;
        if (u.strid === 'kanoner') { for (let k = 0; k < 2; k++) { const e = slump(vis.enh); Fx.krut(e.x, gy(e) + 0.25, e.z); } Lj && Lj.spela('kanon'); Scene.shake(0.3); return; }
        if (vis.fi.length) { const n = u.strid === 'pilar' ? 10 : 5; for (let k = 0; k < n; k++) { const e = slump(vis.enh), m = slump(vis.fi); Fx.pil(e.x, gy(e) + 0.35, e.z, m.x + (Math.random() - 0.5) * 0.3, 0.2, m.z + (Math.random() - 0.5) * 0.3); } }
        if (u.strid === 'pilar') Lj && Lj.spela('pil'); else { vis.stot = 1; Scene.shake(0.12); Lj && Lj.spela('svard'); const e = slump(vis.enh); Fx.damm(e.x, gy(e), e.z, 3); }
      }
    },
    // Det man trycker på i världen följer kameran, tills man själv flyttar kartan (Johannes 2026-11-26: "man följer det man klickar på"):
    // hjälten, tåget och fienden, flottan, budet och skattelagen. Städerna är kvar som förut: ett tryck på en stad bygger ut den.
    // Träffar trycket kungen själv? Då går han före staden han står i (kungens sida, Johannes 2026-11-28: "när jag trycker på gustav så får jag inte upp någon karaktärsskärm")
    _fi() { return vis ? vis.fi : null; },          // fienden i slaget (hjaltepeta.js: kronans fiender reagerar inte som vänner)
    hjalteVid(sx, sy) { const Gu = V.Gustav; if (!Gu.g || !Gu.g.visible || (vis && vis.gustav)) return false; const p = Scene.screenPoint(Gu.x, Geo.groundAt(Gu.x, Gu.z) + 0.7, Gu.z); return !p.behind && Math.hypot(p.x - sx, p.y - sy) < (Scene.mobil ? 40 : 30); },
    valjVid(sx, sy, iStad) {          // iStad: trycket är på en stad, då måste man träffa nästan precis för att följa i stället för att bygga
      const Gu = V.Gustav, Bu = V.Bud; let best = null, bd = iStad ? (Scene.mobil ? 24 : 18) : Scene.mobil ? 46 : 34;
      const prova = (x, z, h, mal) => { const p = Scene.screenPoint(x, Geo.groundAt(x, z) + h, z); if (p.behind) return; const d = Math.hypot(p.x - sx, p.y - sy); if (d < bd) { bd = d; best = mal; } };
      if (vis) { const mal = W._malUppdrag(); vis.skepp.forEach(s => prova(s.position.x, s.position.z, 0.6, mal));
        const st = l => Math.max(1, Math.floor(l.length / 40)); for (let k = 0; k < vis.enh.length; k += st(vis.enh)) { const e = vis.enh[k]; if (e.vis !== false) prova(e.x, e.z, 0.4, mal); } for (let k = 0; k < vis.fi.length; k += st(vis.fi)) prova(vis.fi[k].x, vis.fi[k].z, 0.4, mal); }
      const hj = W._malHjalten(); if (Gu.g && Gu.g.visible) prova(Gu.x, Gu.z, 0.7, hj);
      if (Bu.g && Bu.g.visible) prova(Bu.x, Bu.z, 0.7, { pos: () => Bu.g.visible ? { x: Bu.x, z: Bu.z } : null });
      (skattVis || []).forEach(v => { const e = v.enh[0]; if (e) prova(e.x, e.z, 0.4, { pos: () => skattVis && skattVis.indexOf(v) >= 0 && v.enh[0] ? { x: v.enh[0].x, z: v.enh[0].z } : null }); });
      W.valdHjalte = best === hj;          // trycket var på kungen: då öppnas hans sida (main.js)
      if (!best) return false; W._foljer = Object.assign({ t: performance.now() }, best); return true;
    },
    _malUppdrag() { return { pos: () => vis && W._foljVis ? { x: W._foljVis.x, z: W._foljVis.z, d: G.skede() === 'strid' ? W._foljVis.d : 0 } : null }; },
    _malHjalten() { const Gu = V.Gustav; return { pos: () => { const k = G.s.hjalte === 'kristina' && W._kristina; if (k) return { x: k.x, z: k.z }; if (vis && vis.gustav && W._foljVis) return W._malUppdrag().pos(); return Gu.g.visible ? { x: Gu.x, z: Gu.z } : null; } }; },
    foljUppdraget() { if (vis && !V.tyst) W._foljer = Object.assign({ t: performance.now() }, W._malUppdrag()); },          // när striden börjar går kameran dit, och den följer tills man själv rör kartan eller trycker
    foljPlats(id) { if (!V.tyst && R.P[id]) W._foljer = { t: performance.now(), pos: () => ({ x: R.P[id].x, z: R.P[id].z }) }; },          // en vald stad: kameran står där tills man drar eller väljer något annat
    foljHjalten() { if (!V.tyst) W._foljer = Object.assign({ t: performance.now() }, W._malHjalten()); },          // knappen Hitta mig
    _foljNu() {
      const fo = W._foljer; if (!fo) return; const c = Scene.cam, p = c.user > fo.t || c.locked || V.tyst ? null : fo.pos();
      if (!p) { W._foljer = null; return; } if (c.fly) return;
      c.tx = p.x; c.tz = p.z + (Scene.lyft ? 0 : 1); if (p.d && !(c.zoomT > (vis ? vis.start : (fo.zoomFran || 0)))) c.td += (p.d - c.td) * 0.03;          // har spelaren själv zoomat under steget, får steget inte zooma igen (2026-11-28: man fick scrolla ut hela tiden)
    },
    // Kameran följer det som är ute på uppdrag, tills spelaren själv flyttar kartan.
    _folj(x, z, d) { const im = W._inledMal; if (im) { x = im.x; z = im.z; d = im.d; } W._foljVis = { x, z, d };          /* slagets inledning styr kameran (main.js slagInled) */ const c = Scene.cam; if (V.tyst || !vis || c.fly || c.user > vis.start) return; c.tx = x; c.tz = z + (Scene.lyft ? 0 : 1); c.td += (d - c.td) * 0.03; },

    // Händelser från spelet.
    handelse(typ, d) {
      if (typ === 'tryck') {
        if (W._kristina) W._kristina.hoppT = 0.45; const ry = W._ryttare(); if (ry.g && ry.g.visible) Fx.damm(ry.x, Geo.groundAt(ry.x, ry.z) + 0.05, ry.z, 2); if (d.skede && !(vis && vis.u.order)) W._drag(d.skede);          // i förspelets slag syns bara hugg som tar (handelse hugg)
        // belägringen: du manar försvaret, och vart tredje tryck skjuter slottet. Det ändrar inte hur länge belägringen varar.
        if (vis && vis.u.belagring && !vis.u.order && G.s.aktivt && !G.s.aktivt.val) { W._belTryck = (W._belTryck || 0) + 1; if (W._belTryck % 3 === 0) { const p = R.P[vis.u.plats], x = p.x + 1.2 + Math.random() * 1.4, z = p.z - 1.3; Fx.krut(x, Geo.groundAt(x, z) + 1.3, z); V.Ljud && V.Ljud.spela('kanon'); Scene.shake(0.12); } }
      }
      else if (typ === 'marknadKlar') { const p = R.P[d.bas]; Fx.guld(p.x, p.y + 0.3, p.z, 60, tomt[d.bas].R * 0.7); (vandrare[d.bas] || []).forEach(v => { v.hopp = 0.9; }); }
      else if (typ === 'handling') { for (const id in vandrare) vandrare[id].forEach(v => { v.hopp = 0.9; }); hop.forEach((u, i) => { u.y = 0.1; setTimeout(() => { u.y = 0; }, 180 + i * 12); }); if (V.Gustav.g.visible) Fx.guld(V.Gustav.x, Geo.groundAt(V.Gustav.x, V.Gustav.z) + 0.4, V.Gustav.z, 40, 1.4); }
      else if (typ === 'skattUt') W._skattUt(d.nr);
      else if (typ === 'skatt') { const v = W._skattSlut(d.nr); if (v) { const p = R.P[v.till]; Fx.guld(p.x, p.y + 0.3, p.z, 36, 1.3); } }
      else if (typ === 'niva') {
        const p = R.P[d.bas], s = stegAv(d.niva);
        if (d.dubbel) { Fx.guld(p.x, p.y + 0.3, p.z, 70, tomt[d.bas].R * 0.8); Scene.shake(0.25); }
        else { Fx.guld(p.x, p.y + 0.3, p.z, 7, 1.2); Fx.damm(p.x, p.y + 0.1, p.z, 3); const m = steg[d.bas][steg[d.bas].length - 1]; if (m && !pops.some(o => o.m === m)) W._pop(m, d.bas, 0.95); }          // varje köp syns: husen ger till ett litet hopp
        while (steg[d.bas].length <= s) W.byggSteg(d.bas, false);
      } else if (typ === 'samling') { const p = R.P[d.bas]; if (!d.lopare) Fx.guld(p.x, p.y + 0.2, p.z, 10, 1.0); (vandrare[d.bas] || []).forEach(v => { v.hopp = 0.5; }); }
      else if (typ === 'byggnad') W._byggnad(d.id, false);
      else if (typ === 'skepp') { W.sync(false); const q = W.varvPlats(); Fx.guld(q.x, 0.3, q.z, 40, 1.4); }
      else if (typ === 'stapel') { W.sync(false); const q = W.varvPlats(); Fx.damm(q.x, Geo.groundAt(q.x, q.z) + 0.1, q.z, 10); }
      else if (typ === 'hus') W._husNiva(d.id, false);          // stadens byggnader: varje nivå sätter ut en ny bit (husniva.js), eller ger till ett hopp när alla bitar står
      else if (typ === 'slagTryck' && vis) { const nu = performance.now(); if (nu - (W._klickT || 0) > 120 && nu > (W._slagT || 0)) { W._slagT = nu + (vis.noll || vis.u.slag === 'flotta' ? 60 : 280); W._slagTryck(d.o); } }          // förspelets slag: trycken syns i slaget
      else if (typ === 'hugg' && vis && vis.u.belagring) { if (d.traff) W._belBild(d.o && d.o.bild, true, 'hugg'); }          // belägringen: varje tryck i takt syns på vallen eller i tornen
      else if (typ === 'hugg' && vis && d.traff) { const q = W.malPunkt(); if (q) Fx.damm(q.x, Geo.groundAt(q.x, q.z), q.z, 5); vis.stot = 1; Scene.shake(0.08); V.Ljud && V.Ljud.spela('svard'); const e = vis.enh[Math.floor(Math.random() * Math.min(vis.enh.length, vis.bredd || 6))]; if (e) Fx.damm(e.x, Geo.groundAt(e.x, e.z), e.z, 3); }          // ett hugg i takt: leden trycker på
      else if (typ === 'orderSvar' && vis && vis.u.belagring) W._belBild(d.o.bild, d.bra, 'svar');
      else if (typ === 'orderSvar' && vis && vis.u.slag === 'flotta' && vis.u.order && d.o === vis.u.order[vis.u.order.length - 1]) vis.flyr = 1;          // sjöslaget: sista ordern, Lübecks skepp flyr
      else if (typ === 'orderSvar' && vis) { if (d.bra && !d.o.alltid) { vis.stot = 1; Scene.shake(0.18); } else if (d.o.alltid) vis.stot = -1.6; }          // rätt läge: en stöt framåt. Anfallet i gryningen vid Brännkyrka slås tillbaka
      else if (typ === 'kula' && vis) { const Gu = V.Gustav, kn = (vis.kanoner || []).slice().sort((p, q) => Math.hypot(p.x - Gu.x, p.z - Gu.z) - Math.hypot(q.x - Gu.x, q.z - Gu.z))[0], v0 = vis;          // man ser kulan flyga från danskarnas kanon och slå ner vid Sten Sture (Johannes 2026-11-30)
        if (kn) { vis.kulaNed = false; if (!V.tyst) { W._inledMal = { x: (kn.x + Gu.x) / 2, z: (kn.z + Gu.z) / 2 + 1.2, d: 15 }; setTimeout(() => { if (vis === v0) W._inledMal = null; }, 4500); } W._kula(kn.x, Geo.groundAt(kn.x, kn.z) + 0.2, kn.z, Gu.x, Gu.z, true, 0.26); kn.rek = 0.25; V.Ljud && V.Ljud.spela('kanon'); setTimeout(() => { if (vis !== v0) return; vis.kulaNed = true; Fx.krut(Gu.x, Geo.groundAt(Gu.x, Gu.z) + 0.4, Gu.z); Fx.damm(Gu.x, Geo.groundAt(Gu.x, Gu.z) + 0.1, Gu.z, 14); }, 1000); }
        else { Fx.krut(Gu.x, Geo.groundAt(Gu.x, Gu.z) + 0.4, Gu.z); Fx.damm(Gu.x, Geo.groundAt(Gu.x, Gu.z) + 0.1, Gu.z, 12); } }
      else if (typ === 'klart') {
        const u = d.u, p = R.P[u.plats]; if (vis && vis.u.strid === 'nederlag') { /* de stupade ligger kvar ett ögonblick */ }
        if (vis && vis.gustav && u.slag !== 'flotta') W._kvar = { x: V.Gustav.x, z: V.Gustav.z, ang: 0, t: 8, plats: u.plats };
        if (vis && vis.gustav && u.slag === 'flotta' && u.hem && vis.pts && vis.pts.length > 1) W._hemStart(vis.pts.slice().reverse(), u.fran);          // han seglar själv hem igen (Viborg 1512, Johannes 2026-11-30)          // du stannar en stund där du kom fram, sedan rider du tillbaka till rundan
        if (vis && vis.flSkepp && vis.flSkepp.length && V.Levande && V.Levande.franSlaget) try { V.Levande.franSlaget(u.plats, vis.flSkepp.map(s => ({ x: s.position.x, z: s.position.z, ang: s.rotation.y }))); } catch (e) { /* skeppen försvinner som förut */ }          // skeppen från slaget seglar vidare på kartan (Vädla 1517)
        W._slutVis(); W.sync(false);
        if (u.ger && u.ger.bas) u.ger.bas.forEach(id => { const q = R.P[id]; Fx.guld(q.x, q.y + 0.3, q.z, 90, tomt[id].R); steg[id].forEach(m => { if (!pops.some(o => o.m === m)) W._pop(m, id, true); }); });
        else if (p) Fx.guld(p.x, (p.y || 0) + 0.3, p.z, 40, 1.5);
        W._ruttKey = null; W.rutt();
      } else if (typ === 'konst' && d.dubbel) { const ry = W._ryttare(); Fx.guld(ry.x, Geo.groundAt(ry.x, ry.z) + 0.3, ry.z, 50, 1); }
    },

    // ---- varje bildruta -------------------------------------------------------------------------
    update(dt, t) {
      // (den streckade vägen till nästa förflyttning är borttagen. Johannes 2026-11-28: "Ta bort den streckade linjen, den förstörde bara")
      const S = G.s;
      for (let k = pops.length - 1; k >= 0; k--) { const p = pops[k]; p.t += dt / 0.65; const e = p.t >= 1 ? 1 : 1 + 2.2 * Math.pow(p.t - 1, 3) + 1.2 * Math.pow(p.t - 1, 2); p.m.scale.setScalar(Math.max(0.01, p.fran + ((p.till || 1) - p.fran) * e)); if (p.t >= 1) pops.splice(k, 1); }
      if (paintDirty && !pops.length) { World.Paint.commit(); paintDirty = false; }
      W._gustav(dt, t); V.Levande && V.Levande.update(dt, t); W._lopare(dt, t); W._folk(dt, t); W._uppdrag(dt, t); W._skatt(); W._foljNu();
      if (S.marknad && Math.random() < dt * 5) { const p = R.P[S.marknad.bas]; Fx.guld(p.x, p.y + 0.3, p.z, 2, tomt[S.marknad.bas].R * 0.6); }
      // rök ur skorstenar och hyttor, gnistor ur eldar
      smokeAcc += dt; if (smokeAcc > 0.22) { smokeAcc = 0; const c = Scene.cam; for (const s of B.smoke) { if (Math.abs(s.x - c.x) > c.d * 1.2 + 10 || Math.abs(s.z - c.z) > c.d + 10) continue; if (!S.bas[s.bas] && s.slag !== 'eld') { if (Math.random() < 0.5) continue; } if (s.slag === 'eld') Fx.gnista(s.x, s.y, s.z); else if (Math.random() < 0.7) Fx.rok(s.x, s.y, s.z, false); }
        for (const u in S.uppror) if (S.uppror[u]) for (const id of D.UPPROR[u].baser) if (S.bas[id]) { const p = R.P[id]; Fx.rok(p.x + (Math.random() - 0.5) * 2, p.y + 0.4, p.z + (Math.random() - 0.5) * 2, true); } }
      W._brander(dt); W._flaggor(dt); W._byteNu(); W._harjNu();
      for (const k in dekor) { const g = dekor[k]; if (g && g.userData && Array.isArray(g.userData.skepp)) g.userData.skepp.forEach((s, i) => { s.position.y = 0.02 + Math.sin(t * 1.3 + i) * 0.025; s.rotation.z = Math.sin(t * 1.1 + i * 2) * 0.04; }); }
    },
    // ---- flaggbytet (Johannes 2026-11-30: "att den svenska tas ner och den danska hissas, så man ser mer när städer byter ägare") ----
    // Den gamla duken hissas ner längs stången, och den nya hissas upp. anim = false: flaggan byts direkt (sparfil, tidshopp). Bara städerna i spelet (baserna).
    flaggByt(id, sort, anim, klar) {
      const f = flagga[id], gr = grp[id];
      if (!anim || !f || !f.m || !f.sort || !sort || !gr || f.byte) { W.sync(true); if (klar) klar(); return; }
      const gm = f.m, g = new THREE.Group(), mb = new V.MB(); mb.cyl(0, 0, 0, 0.022, 0.016, 1.0, 5, '#5a4838');
      const st = B.mesh(mb), duk = B.flagga(f.sort, true); st.castShadow = false;
      g.position.copy(gm.position); g.scale.copy(gm.scale); g.rotation.copy(gm.rotation); g.add(st); g.add(duk);
      gr.remove(gm); if (gm.geometry) gm.geometry.dispose(); gr.add(g);
      f.m = g; f.byte = { t: 0, duk, g, till: sort, klar }; f.sort = sort;
    },
    _flaggor(dt) {
      const NER = 2.4, PAUS = 0.9, UPP = 2.8, DJUP = 0.58, mjuk = x => x < 0.5 ? 2 * x * x : 1 - Math.pow(2 - 2 * x, 2) / 2;
      for (const id in flagga) {
        const f = flagga[id], b = f.byte; if (!b) continue; b.t += dt;
        const byt = () => { b.g.remove(b.duk); b.duk.geometry.dispose(); b.duk = B.flagga(b.till, true); b.duk.position.y = -DJUP; b.g.add(b.duk); b.bytt = true; if (V.Ljud) V.Ljud.spela('klocka'); };
        if (b.t < NER) b.duk.position.y = -DJUP * mjuk(b.t / NER);          // ner
        else if (b.t < NER + PAUS) { if (!b.bytt) byt(); }          // nere: den nya duken knyts fast
        else if (b.t < NER + PAUS + UPP) { if (!b.bytt) byt(); b.duk.position.y = -DJUP * (1 - mjuk((b.t - NER - PAUS) / UPP)); }          // upp
        else { const gr = b.g.parent, m = B.flagga(b.till); m.position.copy(b.g.position); m.scale.copy(b.g.scale); m.rotation.copy(b.g.rotation); if (gr) { gr.remove(b.g); gr.add(m); } b.g.traverse(o => o.geometry && o.geometry.dispose()); f.m = m; f.byte = null; if (b.klar) b.klar(); }
      }
    },
    // En ort byter ägare när en här kommer dit på kartan (levande.js, stopp med byter: [ort, flagga]). tyst = personen kom inte dit på kartan (sparfil, tidshopp): flaggan byts direkt.
    // Uppsala i mars 1520 (Johannes 2026-11-30, valet "Uppsala när danskarna kommer dit"): kameran flyger dit, flaggan byts, och sedan kommer rutan med Läs mer.
    BYTEN: {
      uppsala: { varld: 0, steg: 'sUppsala', plats: 'Uppsala', ar: 'Mars 1520', fd: 'uppsala1520',
        // sv. Wikipedia och SBL Kristian II: Stens här skingras efter Åsunden; riksrådet förhandlar med Otto Krumpen i Uppsala och hyllar Kristian den 6 mars mot löfte om amnesti
        efter: 'Den 6 mars 1520 svor rådsherrarna här Kristian trohet.', tills: 1520.27,          // till långfredagsslaget den 6 april (då tar ortfakta.js rad över)
        text: 'Med Sten Sture död finns ingen som håller ihop motståndet, och hans här har skingrats. I Uppsala möter rådsherrarna Otto Krumpen. Den 6 mars svär de Kristian trohet, och han lovar att alla ska få förlåtelse. Men Kristina håller Stockholm, och bönderna ger inte upp.' }
    },
    // Det som har hänt i en ort i förspelet, efter ett steg (Johannes 2026-11-30: ortsrutorna ska följa historien; introt först). efter = efter det steget, tills = till och med
    // det steget (sedan tar en senare rad eller ortfakta.js över). Texterna bygger på stegens krönika i data.js och deras källor (merKalla): SBL Sten Sture d.y. (34642),
    // SBL Svante Nilsson (34641) och sv. Wikipedia. Inga år där källorna inte är eniga (Svante Nilssons död).
    HANDELSER: [
      { plats: 'Västerås', varld: 0, efter: 'sVasteras', text: 'Riksföreståndaren Svante Nilsson, Sten Stures far, dog på Västerås slott.' },
      { plats: 'Stockholm', varld: 0, efter: 'sAllmoge', tills: 'sRiv', text: 'Vid midsommar 1512 samlades rådet här, och efter flera veckors kraftmätning blev Sten Sture riksföreståndare.' },
      { plats: 'Viborg', varld: 0, efter: 'sAbo', text: 'År 1512 tog slottshövitsmannen Tönne Eriksson Viborg, och han höll det åt Sten Sture.' },
      { plats: 'Nyköping', varld: 0, efter: 'sNykoping', text: 'I oktober 1516 tog Sten Stures män slottet med överraskning.' },
      { plats: 'Stockholm', varld: 0, efter: 'sRiv', tills: 'sBrannkyrka', text: 'I november 1517 bestämde riksmötet här att Gustav Trolle aldrig mer ska vara ärkebiskop, och att hans borg Stäket ska rivas.' },
      { plats: 'Stockholm', varld: 0, efter: 'sBrannkyrka', tills: 'sTegel', text: 'Sommaren 1518 låg Kristian II med sin här utanför staden. Han slogs vid Brännkyrka och seglade hem.' },
      { plats: 'Stockholm', varld: 0, efter: 'sTegel', tills: 'sAsunden', text: 'Teglet från ärkebiskopens rivna borg Stäket har förts hit.' },
      { plats: 'Brännkyrka', varld: 0, efter: 'sBrannkyrka', text: 'Sommaren 1518 slog Sten Stures här Kristian II här.' },
      // J.H. Barfod (Historisk Tidsskrift 1994) efter Danske Kancelli, brev 17/10 1517 (levande.js fMaria0)
      { plats: 'Reval', varld: 0, efter: 'sVadla', text: 'År 1517 sökte Kristian II:s stora skepp Maria hamn här. Det hade varit med vid Stockholm och slagits sönder i en svår storm.' },
      { plats: 'Åsunden', varld: 0, efter: 'sAsunden', text: 'I januari 1520 möttes Sten Stures här och danskarna på isen. Sten Sture sköts i benet, och hans här flydde.' }
    ],
    // Vad som händer i en ort just nu (nu) och vad som har hänt där (efter). Ortens ruta läser det (ortfakta.js, namnfakta.js), så att rutan och kartan alltid säger samma sak.
    ortHandelse(namn) {
      const S = G.s, ut = { nu: null, efter: [] }; if (!S) return ut;
      for (const id in W.BRANDER) { const b = W.BRANDER[id], o = b.orter.find(q => q[2] === namn); if (!o) continue; const x = o[3] || {}; if (W.brinner(id)) ut.nu = x.nu || b.nu; else if (b.skett && b.skett(S)) ut.efter.push(x.efter || b.efter); }
      for (const id in W.HARJ) { const e = W.HARJ[id]; if (!e.brand && e.plats === namn && S.varld === 0 && S.harj && S.harj[id]) ut.efter.push(e.efter); }          // härjningar utan brand (Borgholm)
      for (const h of W.HANDELSER) if (h.plats === namn && S.varld === h.varld && S.nasta > idx(h.efter) && (!h.tills || S.nasta <= idx(h.tills))) ut.efter.push(h.text);
      for (const id in W.BYTEN) { const e = W.BYTEN[id]; if (e.plats !== namn || S.varld !== e.varld || !(S.byten && S.byten[id]) || !e.efter) continue; const d = G.datum(); if (!e.tills || d.ar + (d.man - 1) / 12 < e.tills) ut.efter.push(e.efter); }
      return ut;
    },
    flaggaNu(id) { const f = flagga[id]; return f ? f.sort || null : null; },          // flaggan som står på en av spelets städer just nu
    ortByter(id, sort, tyst) {
      const S = G.s, e = W.BYTEN[id]; S.byten = S.byten || {}; if (S.byten[id] === sort) return; S.byten[id] = sort;
      const visas = !tyst && !V.tyst && e && S.varld === e.varld && S.nasta === idx(e.steg) && !S.aktivt && !S.slut;
      if (!visas) { W.flaggByt(id, sort, !tyst && !V.tyst); return; }
      W._byteKo = { id, sort, e, t: performance.now() };
    },
    // väntar tills ingen ruta, film eller strid är framme; sedan kameran, flaggan och rutan
    _byteNu() {
      const k = W._byteKo, UI = V.UI; if (!k || k.gar) return;
      if (V.Intro && (V.Intro.aktiv || V.Intro.ifilm)) return; if (G.skede() === 'strid' || (UI.berattarUppe && UI.berattarUppe()) || (UI.pausar && UI.pausar())) return;
      if (performance.now() - k.t > 120000 || G.s.aktivt) { W._byteKo = null; W.flaggByt(k.id, k.sort, true); return; }          // steget har redan börjat: bara flaggan
      k.gar = true; const f = flagga[k.id], P = R.P[k.id], fp = f && f.m ? f.m.getWorldPosition(new THREE.Vector3()) : { x: P.x, z: P.z };
      const framme = fn => { let t = 0; const kk = () => { if (Scene.cam.fly && ++t < 300) { setTimeout(kk, 100); return; } fn(); }; setTimeout(kk, 300); };          // när kameran har landat
      W._foljer = null; Scene.cam.user = performance.now(); W._foljPaus = Infinity; Scene.flyTo(fp.x, fp.z + 1.2, 15, 2.6);          // kameran släpper all följning (som vid bränderna)
      framme(() => setTimeout(() => W.flaggByt(k.id, k.sort, true, () => setTimeout(() => {
        W._byteKo = null; const sen = UI.efter;
        UI.berattar(k.e.plats, k.e.ar, k.e.text, [], k.e.fd && UI.fordjup ? () => UI.fordjup(k.e.fd) : null); UI._logga && UI._logga('<b>' + k.e.ar + '.</b> ' + k.e.text);
        UI.efter = () => { UI.efter = sen; W._foljPaus = 0; Scene.cam.user = performance.now(); if (sen) sen(); };          // sedan styr man fritt därifrån
      }, 900)), 700));
    },
    // Danskarnas härjningar som sker live (Johannes 2026-11-30: "allt ont danskarna gör mot sverige, att man ser var de är med skeppen live, vilka städer de plundrar och
    // bränner"). Den danska flottan i levande.js (fDansk0) har stopp med harj: id. När skeppen kommer fram på kartan flyger kameran dit, orten brinner en stund (W.tand) och
    // en ruta säger vad som händer. Sedan står orten brandskadad (BRANDER med S.harj) och ortens ruta säger vad som hände. Underlag: /mnt/project-files/historikerradet/danska-harjningar.md.
    HARJ: {
      // Västerviks kommun (Flyttningen och dansken anfaller): danskarna brände stad och borg (Stegeholm) 1517, borgare som sökt skydd i borgen brann inne eller drunknade;
      // de som överlevde flyttade staden längre in i viken. Dödstalet är omstritt (kommunen omkring 140, andra upp till 200), därför ingen siffra. SBL Sten Sture d.y. (34642):
      // "En dansk eskader härjade längs Östersjökusten" 1517. Månaden (maj) står bara i en. Wikipedia, därför bara året i rutan.
      vastervik1517: { lon: 16.64, lat: 57.76, plats: 'Västervik', ar: '1517', brand: 1, sek: 150,
        text: 'Danska skepp kommer till Västervik. Staden och borgen Stegeholm bränns. Borgare som har sökt skydd i borgen brinner inne eller drunknar. Hela sommaren härjar den danska flottan längs kusten, och Sten Sture har inga skepp att sätta emot.',
        efter: 'År 1517 brände danskarna staden och borgen Stegeholm. De som överlevde flyttade staden längre in i viken.' },
      // DBL Søren Norby: Norby tog Borgholms slott i augusti 1519; ett svenskt försök att ta tillbaka det misslyckades (en. Wikipedia). Ingen brand.
      borgholm1519: { lon: 16.65, lat: 56.88, plats: 'Borgholm', ar: 'Augusti 1519',
        text: 'Søren Norby, Kristians man på Gotland, seglar till Öland och tar Borgholms slott. Nu har danskarna ett fäste mitt framför Kalmar.',
        efter: 'I augusti 1519 tog Søren Norby slottet åt Kristian II.' },
      // Olaus Petri, En swensk cröneka (Klemming 1860, s. 311): danskarna "brandskattadhe Söderköping" 1517; en. Wikipedia, Dano-Swedish War (1512–1520), efter Sundberg 2002:
      // brandskatt på Söderköping under resan mot Stockholm. Brandskatt: staden betalar för att inte brännas. Ingen brand, och månaden står inte, därför bara året (Johannes 2026-12-01).
      soderkoping1517: { lon: 16.32, lat: 58.485, plats: 'Söderköping', ar: '1517',
        text: 'Danskarna kommer till Söderköping. Staden måste betala dem brandskatt, annars bränner de den.',
        efter: 'År 1517 måste staden betala brandskatt till danskarna, för att de inte skulle bränna den.' }
    },
    harjar(id, tyst) {
      const S = G.s, e = W.HARJ[id]; if (!e || S.varld !== 0) return; S.harj = S.harj || {}; if (S.harj[id]) return; S.harj[id] = 1;
      if (tyst || V.tyst || S.slut) return;
      if (e.brand) W.tand(e.lon, e.lat, e.sek || 120);
      W._harjKo = { id, e, t: performance.now() };
    },
    // som flaggbytet: väntar tills ingen ruta, film eller strid är framme; sedan kameran och rutan
    _harjNu() {
      const k = W._harjKo, UI = V.UI; if (!k || k.gar || W._byteKo) return;
      if (V.Intro && (V.Intro.aktiv || V.Intro.ifilm)) return; if (G.skede() === 'strid' || (UI.berattarUppe && UI.berattarUppe()) || (UI.pausar && UI.pausar())) return;
      if (performance.now() - k.t > 90000 || G.s.aktivt) { W._harjKo = null; return; }          // för sent: orten står ändå bränd på kartan
      k.gar = true; const w = Geo.toWorld(k.e.lon, k.e.lat);
      const framme = fn => { let t = 0; const kk = () => { if (Scene.cam.fly && ++t < 300) { setTimeout(kk, 100); return; } fn(); }; setTimeout(kk, 300); };
      W._foljer = null; Scene.cam.user = performance.now(); W._foljPaus = Infinity; Scene.flyTo(w[0], w[1] + 1.2, 15, 2.6);
      framme(() => setTimeout(() => {
        W._harjKo = null; const sen = UI.efter;
        UI.berattar(k.e.plats, k.e.ar, k.e.text, [], k.e.fd && UI.fordjup ? () => UI.fordjup(k.e.fd) : null); UI._logga && UI._logga('<b>' + k.e.ar + '.</b> ' + k.e.text);
        UI.efter = () => { UI.efter = sen; W._foljPaus = 0; Scene.cam.user = performance.now(); if (sen) sen(); };
      }, k.e.brand ? 2200 : 900));
    },
    // Bränder på kartan. Varje rad är en händelse: orterna som brinner [lon, lat, namn] och när de brinner (nar). Fler härjningar läggs till som nya rader, och
    // W.tand(lon, lat, sek) tänder en brand som slocknar av sig själv (för härjningar som ska ske live medan man spelar).
    // vg1520: Västergötland efter Åsunden (Johannes 2026-11-30: "brände danskarna de städerna? om de gjorde det så vill jag ha med det i spelet"). Källor i fordjup.js,
    // nyheter.sAsunden. Alla fyra brinner samtidigt, eftersom ordningen och dagarna inte är kända. Röken syns från slaget tills det blir vår (steget mot Uppsala).
    BRANDER: {
      // nu = raden överst i ortens ruta medan det brinner, efter = det som står i ortens historia sedan (Johannes 2026-11-30: "All text om orterna ska uppdateras med
      // vad som händer i dom hela tiden under historien"). Per ort: [lon, lat, namn, { nu, efter }]. Skövde: bara delar av staden (RAÄ), Bogesund: arkivet brann (fordjup.js).
      vg1520: { orter: [[13.42, 57.79, 'Bogesund', { efter: 'I början av 1520 brände Otto Krumpens danska här staden, och stadens arkiv brann upp.' }], [13.55, 58.17, 'Falköping'],
          [13.85, 58.39, 'Skövde', { del: 0.45, nu: 'Delar av staden brinner. Otto Krumpens danska här har satt eld på den.', efter: 'I början av 1520 brände Otto Krumpens danska här delar av staden.' }], [13.44, 58.39, 'Skara']],          // Bogesund som i data.js, de andra som i orter.js
        nu: 'Staden brinner. Otto Krumpens danska här har satt eld på den.', efter: 'I början av 1520 brände Otto Krumpens danska här staden.',
        nar: S => S.varld === 0 && S.nasta === idx('sUppsala') && W._fore(1520, 3.5), skett: S => S.varld === 0 && S.nasta > idx('sAsunden'),
        skadad: S => S.varld === 0 && S.nasta >= idx('sUppsala'), ryker: S => S.varld === 0 && S.nasta === idx('sUppsala') },          // skadorna står resten av förspelet; röken stiger tills bönderna har gått mot Uppsala          // bara förspelet än så länge (Johannes 2026-11-30: introt först)
      // Västervik efter de danska skeppen 1517 (HARJ ovan): brinner bara live (W.tand), står sedan brandskadad resten av förspelet.
      vastervik1517: { orter: [[16.64, 57.76, 'Västervik']], efter: 'År 1517 brände danskarna staden och borgen Stegeholm. De som överlevde flyttade staden längre in i viken.',
        nar: S => false, skett: S => S.varld === 0 && !!(S.harj && S.harj.vastervik1517), skadad: S => S.varld === 0 && !!(S.harj && S.harj.vastervik1517) },
    },
    _fore(ar, man) { const k = V.kalender && V.kalender(); return !k || k.ar < ar || (k.ar === ar && k.man < man); },          // före den månaden i spelets kalender
    _brP: {}, _tanda: [],
    _brandP(id) { return W._brP[id] || (W._brP[id] = W.BRANDER[id].orter.map(q => { const w = Geo.toWorld(q[0], q[1]); return { x: w[0], z: w[1], y: Geo.groundAt(w[0], w[1]), namn: q[2] }; })); },
    brinner(id) { const b = W.BRANDER[id]; return !!b && !G.s.slut && !!b.nar(G.s); },
    tand(lon, lat, sek) { const w = Geo.toWorld(lon, lat); W._tanda.push({ x: w[0], z: w[1], y: Geo.groundAt(w[0], w[1]), slut: performance.now() + (sek || 60) * 1000 }); },
    // Kamerans väg i en nyhet om bränder: först den första orten, sedan mitt emellan de andra.
    // Brandskadorna (Johannes 2026-11-30, valet "Ja, som förslaget"): när elden har slocknat står staden svartbränd, med rasade hus där bara skorstenen står kvar,
    // aska på marken och tunn rök. Ingen källa säger när städerna byggdes upp igen, så de står så resten av förspelet (skadad). del = bara den delen av husen (Skövde).
    // orter.js ritar husen (hus) och ritar om när brandNyckel ändras.
    brandSkada(lon, lat) { const S = G.s; for (const id in W.BRANDER) { const b = W.BRANDER[id]; if (!b.skadad || !b.skadad(S) || W.brinner(id)) continue; const o = b.orter.find(q => Math.abs(q[0] - lon) < 0.04 && Math.abs(q[1] - lat) < 0.04); if (o) return (o[3] && o[3].del) || 1; } return 0; },
    brandNyckel() { const S = G.s; let k = ''; for (const id in W.BRANDER) { const b = W.BRANDER[id]; k += W.brinner(id) ? 'b' : b.skadad && b.skadad(S) ? 's' : '-'; } return k; },
    brandVy(id) { if (!W.brinner(id)) return null; const P = W._brandP(id), n = P.length > 1 ? P.slice(1) : P; return [P[0], { x: n.reduce((a, p) => a + p.x, 0) / n.length, z: n.reduce((a, p) => a + p.z, 0) / n.length }]; },
    _brander(dt) {
      W._brAcc = (W._brAcc || 0) + dt; if (W._brAcc < 0.08) return; W._brAcc = 0; const c = Scene.cam, r = Math.random, nu = performance.now();
      if (W._tanda.length) W._tanda = W._tanda.filter(p => p.slut > nu);
      const P = W._tanda.slice(); for (const id in W.BRANDER) if (W.brinner(id)) P.push(...W._brandP(id));
      for (const id in W.BRANDER) { const b = W.BRANDER[id]; if (W.brinner(id) || !b.ryker || !b.ryker(G.s)) continue;          // efter branden: tunn grå rök ur ruinerna
        for (const p of W._brandP(id)) { if (Math.abs(p.x - c.x) > c.d * 1.4 + 12 || Math.abs(p.z - c.z) > c.d * 1.2 + 12 || r() > 0.35) continue; const a = r() * 6.283, d = 0.3 + r() * 1.3, x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d * 0.8, y = Geo.groundAt(x, z);
          Fx.spawn({ x, y: y + 0.3, z, vx: 0.08 + r() * 0.06, vy: 0.45 + r() * 0.25, vz: (r() - 0.5) * 0.05, size: 0.22, grow: 0.3, r: 0.42, gr: 0.4, b: 0.39, a: 0.3, max: 3 + r() }); } }
      for (const p of P) {
        if (Math.abs(p.x - c.x) > c.d * 1.4 + 12 || Math.abs(p.z - c.z) > c.d * 1.2 + 12) continue;
        for (let k = 0; k < 3; k++) {          // det brinner på flera ställen bland husen samtidigt
          const a = r() * 6.283, d = 0.2 + r() * 1.5, x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d * 0.8, y = Geo.groundAt(x, z);
          Fx.spawn({ x, y: y + 0.25, z, vx: (r() - 0.5) * 0.15, vy: 0.7 + r() * 0.6, vz: (r() - 0.5) * 0.15, size: 0.8 + r() * 0.6, grow: -1.1, r: 1, gr: 0.22 + r() * 0.35, b: 0.04, a: 1, max: 0.5 + r() * 0.35 });          // lågor, röda till gula
          if (k < 2) Fx.spawn({ x, y: y + 0.9, z, vx: 0.16 + r() * 0.1, vy: 1.2 + r() * 0.5, vz: (r() - 0.5) * 0.08, size: 0.3, grow: 0.42, r: 0.11, gr: 0.1, b: 0.1, a: 0.5, max: 3.8 + r() * 1.2 });          // svart rök som stiger högt och driver med vinden
          if (r() < 0.5) Fx.gnista(x, y + 0.4, z);
        }
      }
    },
    // Vem som rider rundan mellan platserna: du själv (Johannes 2026-11-26: "det var roligare när man åkte runt mellan städerna").
    // Som Kristina är du instängd i Stockholm, och då är det ett bud som rider ut med dina brev.
    _ryttare() { return G.s.hjalte !== 'kristina' ? V.Gustav : V.Bud; },          // hjälten rider själv, Kristina har ett bud
    // Vägen du är på just nu, från där du är fram till nästa plats på rundan (när du ska rida vidare till ett möte)
    _framTill() {
      const seg = pre || route[gseg]; if (!seg || !seg.to || W._kvar || W._borta || G.s.hjalte === 'kristina') return null;
      const pts = [[V.Gustav.x, V.Gustav.z]]; let d = 0;
      for (let q = 0; q + 1 < seg.pts.length; q++) { d += Math.hypot(seg.pts[q + 1][0] - seg.pts[q][0], seg.pts[q + 1][1] - seg.pts[q][1]); if (d > gd) pts.push(seg.pts[q + 1]); }
      if (pts.length < 2) pts.push(seg.pts[seg.pts.length - 1]);
      return { id: seg.to, pts };
    },
    // Rid tillbaka till rundan därifrån du står (efter ett fälttåg eller ett möte): längs vägen till närmaste plats på rundan.
    _tillRundan(x, z, plats) {
      if (!route.length) return;
      let best = -1, bd = 1e9; route.forEach((s, i) => { if (!s.to) return; const p = R.P[s.to], d = Math.hypot(p.x - x, p.z - z); if (d < bd) { bd = d; best = i; } });
      if (best < 0) { gseg = 0; gd = 0; pre = null; return; }
      const to = route[best].to, p = R.P[to]; let pts = [[x, z], [p.x, p.z]];
      gseg = (best + 1) % route.length; gd = 0; pre = null;
      // kom han sjövägen (Malmö 1524), står han utan känd plats långt bort, eller är vägen hem mycket lång: fortsätt rundan från närmaste plats
      if (Geo.sdAt(x, z) < 0.2 || (!(plats && R.P[plats]) && bd > 6)) return;
      if (plats && R.P[plats] && plats !== to) pts = [[x, z]].concat(R.path(plats, to));
      pts = W._runt(pts, null, to, true); const len = R.length(pts);
      if (bd > 0.3 && len < 45) pre = { pts, len, to };
    },
    _gustav(dt, t) {
      const S = G.s, Gu = V.Gustav, Bu = V.Bud, kristina = S.hjalte === 'kristina';
      if (kristina) {          // Sten Sture är död. Kristina Gyllenstierna står vid Stockholms slott.
        Gu.g.visible = false;
        if (!W._kristina) { const p = R.P.stockholm; W._kristina = Folk.add(p.x + 1.9 * B.K, p.z - 0.5 * B.K, 'kvinna', { col: '#2f4f8a', col2: '#f2eee2', sc: 1.4, ang: 0.3, vaj: 1 }); }
        const k = W._kristina; k.hoppT = Math.max(0, (k.hoppT || 0) - dt); k.y = Math.abs(Math.sin(k.hoppT * 14)) * 0.1 * Math.min(1, k.hoppT * 4);
        if (k.bx === undefined) k.bx = k.x; { const c = Math.cos(t * 0.2); k.x = k.bx + Math.sin(t * 0.2) * 1.1; k.gar = Math.abs(c) > 0.3; k.ang = k.gar ? (c > 0 ? 1.571 : -1.571) : 0.2; }          // hon går av och an framför slottet
        // ringen visar vem som är du, också när du är Kristina
        if (!W._kring) { const r0 = Gu.g.userData.ring; W._kring = r0.clone(); W._kring.material = r0.material.clone(); W._kring.scale.setScalar(Gu.g.scale.x); scene.add(W._kring); }
        W._kring.visible = true; W._kring.position.set(k.x, Geo.groundAt(k.x, k.z) + 0.05, k.z); W._kring.material.opacity = 0.7 + 0.2 * Math.sin(t * 3);
      } else {
        if (W._kring) W._kring.visible = false; Bu.g.visible = false;
        if (W._hem && !vis) { W._hemSteg(dt, t); return; }
        if (vis && vis.gustav) { W._borta = true; return; }          // du leder ett tåg eller rider till ett möte (se _uppdrag). Rundan väntar på dig.
        // Ett slag, ett tåg eller en händelse där du inte är med: du står still där du är och rider inte förbi eller in i den (Johannes 2026-11-28: "Fixa så regenterna
        // inte råkar rida runt när det är ett event så det ser ut som att de ska joina, och sen rider de vidare"). Står du för nära platsen backar du undan först.
        if (vis && !vis.gustav && vis.u && (vis.u.strid || vis.u.order || vis.u.belagring || vis.u.typ)) {
          if (!W._fryst) {
            const u = vis.u, p = u && R.P[u.plats]; let x = Gu.x, z = Gu.z;
            if (p) { const d = Math.hypot(x - p.x, z - p.z); if (d < 7) { const ux = d > 0.1 ? (x - p.x) / d : 1, uz = d > 0.1 ? (z - p.z) / d : 0; for (let r = 7; r < 14; r += 0.5) { const qx = p.x + ux * r, qz = p.z + uz * r; if (Geo.sdAt(qx, qz) > 0.6) { x = qx; z = qz; break; } } } }
            W._fryst = { x, z, ang: p ? Math.atan2(p.x - x, p.z - z) : Gu.ang || 0 };
          }
          Gu.place(W._fryst.x, W._fryst.z, W._fryst.ang, 0, t, dt, false, true); W._borta = true; W._plats = null; return;
        }
        W._fryst = null;
        if (W._kvar) {          // du stannar en stund där du kom fram
          if ((W._kvar.t -= dt) > 0) { Gu.place(W._kvar.x, W._kvar.z, W._kvar.ang, 0, t, dt, false, true); W._borta = true; return; }
          W._borta = true; W._plats = W._kvar.plats; W._kvar = null;
        }
        if (W._borta) { W._borta = false; W._tillRundan(Gu.x, Gu.z, W._plats); W._plats = null; }
      }
      const ry = kristina ? Bu : Gu;
      if (!route.length) { if (kristina) Bu.g.visible = false; else { const q = W._staPlats(); Gu.place(q.x, q.z, q.ang, 0, t, dt, false, true); W._placerad = true; W._stodStilla = true; } return; }          // han står still vid slottet, och kameran står still
      if (W._stodStilla && !kristina) { W._stodStilla = false; if (Scene.cam.user <= (W._foljMig || 0) || Scene.cam.user < 1) W._foljMig = performance.now(); }          // nu rider han iväg: först nu följer kameran honom (om man inte själv har flyttat kartan)
      // jämn takt: trycken gör ingen resa snabbare (Johannes 2026-11-26: "Det får inte snabba upp något typ av resande"). Förmågan Hästar gör den snabbare för gott.
      const v = G.hastighet() * JAMN * dt; let seg = pre || route[gseg]; gd += v;
      let guard = 0;
      while (gd >= seg.len && guard++ < 20) {
        gd -= seg.len; if (seg.to) { sistaBas = seg.to; G.besok(seg.to, false); }
        if (pre) pre = null; else gseg = (gseg + 1) % route.length; seg = route[gseg];
      }
      W._lagaVag(seg, gd);
      const a = R.along(seg.pts, gd), hi = []; (skattVis || []).forEach(q => q.enh.forEach(e => hi.push(e))); lopare.forEach(l => hi.push(l.u)); W._filR = W._fil(W._filR, a, dt, hi);
      ry.place(a.x + Math.cos(a.ang) * W._filR, a.z - Math.sin(a.ang) * W._filR, a.ang, 0.85, t, dt, false); W._placerad = true;          // vägens högra sida (W._fil)
      // kameran följer dig, tills du själv flyttar kartan. Knappen Hitta mig slår på det igen.
      if (!kristina) { const c = Scene.cam; if (!V.tyst && c.user <= (W._foljMig || 0) && !c.fly && !c.locked && !vis && performance.now() > (W._foljPaus || 0)) { if (W._foljD) { c.td = W._foljD; W._foljD = 0; } c.tx = a.x; c.tz = a.z + (Scene.lyft ? 0 : 1.2); } }
    },
    // Har orten vuxit sedan rundan räknades (nya hus, js/orter.js), kan vägen framför regenten gå rakt genom ett hus. Då läggs de närmaste
    // stegen av vägen om, runt huset längs gatan (js/hinder.js laga), så att han inte behöver leta sig runt det själv (Johannes 2026-12-01).
    // Biten bakom honom rörs inte, så att han står kvar på samma ställe på vägen. Prövas varannan sekund.
    _lagaVag(seg, d) {
      const H = V.Hinder; if (!H || !H.laga || !seg || !seg.pts || seg.pts.length < 2) return;
      const nu = performance.now(); if (seg._lagad && nu - seg._lagad < 2000) return; seg._lagad = nu;
      try {
        const p = seg.pts; let acc = 0, i = 1, l = 0;
        for (; i < p.length; i++) { l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (acc + l >= d) break; acc += l; }
        if (i >= p.length) return; const f = l > 1e-6 ? (d - acc) / l : 0, c = [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * f, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * f];
        let j = i, fram = Math.hypot(p[i][0] - c[0], p[i][1] - c[1]); while (j < p.length - 1 && fram < 8) { fram += Math.hypot(p[j + 1][0] - p[j][0], p[j + 1][1] - p[j][1]); j++; }
        const bit = [c].concat(p.slice(i, j + 1)); let genom = false;
        for (let k = 1; k < bit.length && !genom; k++) if (!H.rak(bit[k - 1][0], bit[k - 1][1], bit[k][0], bit[k][1], 0.1, false)) genom = true;
        if (!genom) return;
        const ny = H.laga(bit, 0.18, false); if (!ny || ny.length < 2) return;
        seg.pts = p.slice(0, i).concat(ny, p.slice(j + 1)); seg.len = R.length(seg.pts);
      } catch (e) { /* vägen som förut */ }
    },
    _lopare(dt, t) {
      const n = G.lopare(); while (lopare.length < n) lopare.push({ seg: lopare.length % Math.max(1, route.length), d: 0, u: Folk.add(0, 0, 'bonde', { gar: true, sc: 1.0, col: '#8a5a3a', vaj: 1, fortur: 1 }) });          // förtur genom städerna (hinder.js vaja)
      if (!route.length) return; const v = G.lopFart() * dt;
      for (const l of lopare) {
        l.seg %= route.length; let seg = route[l.seg]; l.d += v; let guard = 0;
        while (l.d >= seg.len && guard++ < 20) { l.d -= seg.len; if (seg.to) G.besok(seg.to, true); l.seg = (l.seg + 1) % route.length; seg = route[l.seg]; }
        const a = R.along(seg.pts, l.d), ry = W._ryttare(); l.fil = W._fil(l.fil, a, dt, ry.g && ry.g.visible ? [ry] : []); const lf = l.fil || 0; l.u.x = a.x + Math.cos(a.ang) * lf; l.u.z = a.z - Math.sin(a.ang) * lf; l.u.ang = a.ang; l.u.skidar = G.s.varld === 1 && (World.snowAt(a.x, a.z) > 0.45 || World.iceAt(a.x, a.z)); l.u.lean = 0.2;
      }
    },
    // Folket i baserna: några som går omkring, och uppbådet som samlas kring elden.
    _folk(dt, t) {
      const S = G.s;
      for (const b of D.BASER) {
        const L = S.bas[b.id] || 0, want = L ? Math.min(b.slag === 'stad' ? 26 : 16, 3 + Math.floor(L / 3)) + (b.slag === 'gruva' ? Math.min(8, G.arb(b.id)) : 0) : (steg[b.id].length ? 2 : 0), list = vandrare[b.id] || (vandrare[b.id] = []), p = R.P[b.id], tm = tomt[b.id];
        while (list.length < want) { const q = W._ledig(tm), u = Folk.add(p.x + q[0], p.z + q[1], b.slag === 'bygd' ? 'by' : b.slag === 'gruva' ? 'bergsman' : 'borgare', { vaj: 1 }); list.push({ u, tx: u.x, tz: u.z, vanta: Math.random() * 3, hopp: 0 }); }
        for (const v of list) {
          const u = v.u, dx = v.tx - u.x, dz = v.tz - u.z, d = Math.hypot(dx, dz);
          if (v.hopp > 0) { v.hopp -= dt; u.y = Math.abs(Math.sin(v.hopp * 12)) * 0.1; } else u.y = 0;
          if (d > 0.06) { u.gar = true; u.ang = Math.atan2(dx, dz); const st = Math.min(d, 0.5 * dt), nx = u.x + dx / d * st, nz = u.z + dz / d * st; if (W._iHus(tm, nx, nz) && !W._iHus(tm, u.x, u.z)) { v.tx = u.x; v.tz = u.z; } else { u.x = nx; u.z = nz; } }          // förspelet: aldrig in i ett hus
          else { u.gar = false; v.vanta -= dt; if (v.vanta <= 0) { const q = W._ledigVag(tm, u.x, u.z); if (q) { v.tx = p.x + q[0]; v.tz = p.z + q[1]; } v.vanta = 1 + Math.random() * 4; } }
        }
      }
      W._kroppar();
      // uppbådet: ju fullare hären är, desto fler står kring elden i bygderna
      const bygder = D.BASER.filter(b => b.slag === 'bygd' && S.bas[b.id]), tak = G.tak(), want = bygder.length ? Math.round(Math.min(1, S.res.man / tak) * Math.min(40, 10 + bygder.length * 8)) : 0;
      W._hopT = (W._hopT || 0) + dt;
      if (W._hopT > 0.12) { W._hopT = 0;
        if (hop.length < want) { const b = bygder[hop.length % bygder.length], p = R.P[b.id], fz = p.z + 0.5 * B.K, xz = W._hopPlats(p.x, fz), x = xz[0], z = xz[1]; hop.push(Folk.add(x, z, S.las.flotta && Math.random() < 0.25 ? 'knekt' : 'bonde', { ang: Math.atan2(p.x - x, fz - z), pike: Math.random() < 0.5, vaj: 1 })); }
        else if (hop.length > want) Folk.remove(hop.pop());
      }
    },
    // Ett tryck i förspelets slag: leden trycker på och det dammar vid fronten, eller (belägringen) tornen skjuter, försvararna jublar, brevet beseglas.
    _slagTryck(o) {
      if (vis.u.belagring) { W._belBild(o && o.bild, true, 'hugg'); return; }
      if (vis.u.slag === 'flotta') { const q = W.malPunkt(), fl = (vis.fiende || []).filter(f => f.visible !== false), s = vis.skepp[Math.floor(Math.random() * vis.skepp.length)];
        const f = W._tapMal && W._tapMal.position && fl.indexOf(W._tapMal) >= 0 ? W._tapMal : q && o && o.mal !== 'egen' && fl.length ? fl.reduce((b, f) => Math.hypot(f.position.x - q.x, f.position.z - q.z) < Math.hypot(b.position.x - q.x, b.position.z - q.z) ? f : b) : fl[Math.floor(Math.random() * fl.length)];
        if (s && f) { W._kula(s.position.x, 0.7, s.position.z, f.position.x + (Math.random() - 0.5) * 0.8, f.position.z + (Math.random() - 0.5) * 0.8, false);          // en bredsida mot skeppet vid ringen (slagen 2026-11-28): träffarna syns, det lutar och det ryker ur det
          if (o && o.mal !== 'egen') { const d = f.userData; d.traff = (d.traff || 0) + 1; setTimeout(() => { if (!f.parent) return; f.rotation.z = Math.min(0.2, d.traff * 0.012) * (d.sida || (d.sida = Math.random() < 0.5 ? 1 : -1)); if (d.traff % 4 === 0) Fx.rok(f.position.x, 0.9, f.position.z, true); }, 1000); } }
        V.Ljud && V.Ljud.spela('kanon'); return; }
      if (vis.noll && vis.fi.length) return W._fall(o);
      vis.stot = 1; Scene.shake(0.14); const fi = vis.fi.filter(e => e.br === 0 && e.fall < 0.5), e = fi[Math.floor(Math.random() * fi.length)] || vis.enh[0];
      if (e) Fx.damm(e.x, Geo.groundAt(e.x, e.z), e.z, 3); if (Math.random() < 0.5) V.Ljud && V.Ljud.spela('svard');
    },
    // Ett tryck i ett slag på land (Johannes 2026-11-28: "varje klick är att man dödar en motståndare", och varje händelse spelas som det den var):
    // i ett fältslag faller de fiender som står närmast ringen, i ett överfall tas de till fånga, i ett samtal ger de sig.
    // Där de egna ska räddas (Retirera, Rädda fanan i ett slag som förlorades) räddar trycket egna män, och de faller inte.
    // En belägring där man skjuter (u.typ 'storm'): trycket är ett kanonskott mot borgen. Utgången följer ändå historien (dragkampen i game.js).
    _fall(o) {
      if (vis.u.typ === 'overfall' && vis.of) return W._overfallTryck(o, W._tapMal);
      const u = vis.u, typ = u.typ, forlust = u.strid === 'nederlag' || !!u.forlust, tm = W._tapMal, q = (tm && tm.x !== undefined ? { x: tm.x, z: tm.z } : null) || W.malPunkt() || vis.fi[0], gy = (x, z) => Geo.groundAt(x, z), Lj = V.Ljud, ord = String((o && o.ord) || '').replace(/<br>/g, ' ');
      const nara = (l, n) => l.map(e => [e, (e.x - q.x) * (e.x - q.x) + (e.z - q.z) * (e.z - q.z)]).sort((a, b) => a[1] - b[1]).slice(0, n).map(p => p[0]);
      if (typ === 'storm' && /skjut|ladda|bombard/i.test(ord)) {          // kanonerna skjuter mot borgen från de bakre leden
        const p = R.P[u.plats], e = vis.enh[vis.enh.length - 1 - Math.floor(Math.random() * Math.min(vis.enh.length, vis.bredd || 6))] || vis.enh[0]; if (!p || !e) return;
        W._kula(e.x, gy(e.x, e.z) + 0.3, e.z, p.x + (Math.random() - 0.5) * 1.2, p.z + (Math.random() - 0.5) * 1.0, true); Lj && Lj.spela('kanon'); return; }
      if (tm && tm.x !== undefined && !typ && vis.fi.indexOf(tm) >= 0 && !tm.dod) return W._traff(tm, o, ord);          // trycket träffade en fiende: han tar skada, vilken order det än är
      if (o && o.mal === 'egen' && forlust) {          // de egna: trycket räddar dem som står närmast
        const eo = u.order.filter(q => q.mal === 'egen'), far = Math.ceil(vis.enh.length * 0.55 * (eo.indexOf(o) + 1) / Math.max(1, eo.length));          // högst drygt hälften kan räddas: slaget förlorades ändå
        if (vis.enh.filter(e => e.sparad).length >= far) { Fx.damm(q.x, gy(q.x, q.z), q.z, 2); return; }
        const l = nara(vis.enh.filter(e => !e.sparad && e.fall < 0.3), Math.max(1, Math.round(vis.enh.length / 60)));
        l.forEach((e, k) => { e.sparad = 1; e.y = 0.08; setTimeout(() => { e.y = 0; }, 170 + k * 30); }); if (l[0]) Fx.guld(l[0].x, gy(l[0].x, l[0].z) + 0.3, l[0].z, 4, 0.3); Lj && Lj.spela('steg'); return; }
      if (tm && tm.x !== undefined && !typ && vis.fi.indexOf(tm) >= 0 && !tm.dod) return W._traff(tm, o, ord);          // ett tryck på en fiende: några träffar, sedan faller just han
      const tak = typ === 'samtal' || typ === 'overfall' ? 1 : forlust ? 0.35 : 0.75, ute = vis.fi.filter(m => m.dod || m.bunden || m.gett).length;
      const ol = (u.order || []).filter(q => !q.vanta && !(typ === 'storm' && /skjut|ladda|bombard/i.test(q.ord || ''))), oi = Math.max(0, ol.indexOf(o)), far = Math.ceil(vis.fi.length * tak * (oi + 1) / Math.max(1, ol.length));          // fördelat över orderna, så att varje order har några kvar
      if (ute >= far) { Fx.damm(q.x, gy(q.x, q.z), q.z, 3); return; }          // resten står kvar tills slaget är avgjort
      const l = nara(vis.fi.filter(m => !m.dod && !m.bunden && !m.gett && m.fall < 0.3), Math.max(1, Math.round(vis.fi.length / 70)));
      const skott = !typ && (/skjut/i.test(ord) || (u.strid === 'pilar' && !vis.overAlv));          // pilar eller kulor: de som skjuter syns, och fienden faller när pilen når fram
      if (skott) { l.forEach(m => { m.dod = 1; m.fall = 0; m.vant = 1; const e = vis.enh[Math.floor(Math.random() * Math.min(vis.enh.length, (vis.bredd || 6) * 2))]; if (e) Fx.pil(e.x, gy(e.x, e.z) + 0.35, e.z, m.x, gy(m.x, m.z) + 0.25, m.z); setTimeout(() => { m.vant = 0; }, 750); }); Lj && Lj.spela('pil'); return; }
      l.forEach(m => { W._blink(m); if (typ === 'samtal') m.gett = 1; else if (typ === 'overfall') m.bunden = 1; else { m.dod = 1; Fx.damm(m.x, gy(m.x, m.z), m.z, 3); } });
      if (typ === 'samtal') { if (l[0]) Fx.guld(l[0].x, gy(l[0].x, l[0].z) + 0.35, l[0].z, 5, 0.3); return; }
      if (typ === 'overfall') { Lj && Lj.spela('steg'); return; }
      vis.stot = 1; Scene.shake(0.1); if (Math.random() < 0.6) Lj && Lj.spela('svard');
    },
    // En träff på den fiende man tryckte på (Johannes 2026-11-28: "3 klick på en gubbe gör att den dör, just den man klickar på", och det ska märkas):
    // han blinkar ljust och viker bakåt, det dammar och klingar. Vid tredje träffen faller han. Med pilar (Skjut, Brunnbäck) flyger en pil dit först.
    _traff(m, o, ord) {
      const u = vis.u, gy = (x, z) => Geo.groundAt(x, z), Lj = V.Ljud, skott = /skjut/i.test(ord) || (u.strid === 'pilar' && !vis.overAlv);
      const forl = u.strid === 'nederlag' || !!u.forlust, behov = forl ? 4 : 2, doda = vis.fi.filter(q => q.dod).length, tak = vis.fi.length * (forl ? 0.3 : 0.8);          // svårare slag: fienden tål fler tryck (Johannes 2026-12-01). Vann de, faller inte alla för dina tryck
      m.hp = (m.hp || 0) + 1; if (m.hp >= behov && doda >= tak) m.hp = behov - 1; const sista = m.hp >= behov; if (sista) { m.dod = 1; m.fall = 0; m.vant = 1; vis.tapK = (vis.tapK || 0) + 1; }
      const trf = () => { if (!vis || vis.fi.indexOf(m) < 0) return;
        W._blink(m); W._aj(m, sista); Fx.damm(m.x, gy(m.x, m.z) + 0.05, m.z, sista ? 6 : 3);          // ingen ropad text över honom (Johannes 2026-11-29)
        if (Lj) { Lj.spela(sista ? 'ajDo' : 'aj'); if (!skott && !sista) Lj.spela('svard'); if (sista) setTimeout(() => Lj.spela('fall'), 420); } };
      if (skott) { const e = vis.enh[Math.floor(Math.random() * Math.min(vis.enh.length, (vis.bredd || 6) * 2))]; if (e) Fx.pil(e.x, gy(e.x, e.z) + 0.35, e.z, m.x, gy(m.x, m.z) + 0.3, m.z); Lj && Lj.spela('pil'); setTimeout(trf, 750); }
      else { vis.stot = 0.6; trf(); }
    },
    // Gubben som blir träffad (Johannes 2026-11-28: "gubben reagera, böja och vrida sig som att man träffar han, och efter 3 tryck så ska han ramla ner och dö"):
    // han rycker till, vrider sig åt sidan, viker sig bakåt och växer ett ögonblick så att man ser vem som fick det. Vid sista träffen vacklar han först, sedan faller han.
    _aj(m, sista) { m.aj = sista ? 0.55 : 0.42; m.ajT = m.aj; m.ajR = Math.random() < 0.5 ? -1 : 1; if (m.sc0 === undefined) m.sc0 = m.sc; },
    _ajSteg(m, dt, kx, kz) {
      if (!(m.aj > 0)) { if (m.sc0 !== undefined && m.sc !== m.sc0) m.sc = m.sc0; return; }
      m.aj = Math.max(0, m.aj - dt); const p = 1 - m.aj / m.ajT, s = Math.sin(p * Math.PI), d = m.dod ? 1.6 : 1;
      m.ang += m.ajR * (0.9 + 0.5 * Math.sin(p * 18)) * s * d; m.lean = -0.55 * s; m.y = 0.09 * Math.sin(Math.min(1, p * 2) * Math.PI); m.x += (kx || 0) * 0.16 * s; m.z += (kz || 0) * 0.16 * s; m.sc = m.sc0 * (1 + 0.3 * s);
      if (!m.aj) { m.lean = 0; m.y = 0; m.sc = m.sc0; if (m.dod) m.vant = 0; }          // nu faller han
    },
    // Hur många som är kvar på var sida just nu, i de riktiga talen (stapeln högst upp). null utanför ett slag på land.
    slagAntal() {
      if (!vis || !vis.noll || !vis.antal || !vis.fi.length || vis.u.typ === 'samtal' || vis.u.typ === 'overfall') return null;          // i samtal och överfall är antalen inte kända
      const r = (n, d) => Math.max(0, Math.round(n / 10) * 10), eg = vis.enh.filter(e => e.fall < 0.3).length / Math.max(1, vis.enh.length), fi = vis.fi.filter(m => !m.dod && !m.bunden && !m.gett && m.fall < 0.3).length / vis.fi.length;
      return [r(vis.antal[0] * eg), r(vis.antal[1] * fi)];
    },
    // Stapelns läge i ett slag på land (0 = allt är fiendens, 1 = allt är ditt), av männen på fältet. null i samtal, överfall och där det inte finns gubbar: då gäller dragkampen a.lage.
    slagStapel() { return vis && vis.stapel !== undefined && vis.fi.length && vis.enh.length && vis.u.typ !== 'samtal' && vis.u.typ !== 'overfall' ? vis.stapel : null; },
    // Var i världen ringen står i förspelets slag (Johannes 2026-11-26: "så man klickar på slagfältet"). null = ingen ring just nu.
    malPunkt() {
      const a = G.s.aktivt, m = a && a.mom; if (!vis || !m || m.svar || m.typ === 'vanta') return null;
      const u = vis.u, o = u.order && u.order[m.i]; if (!o) return null; const O = G.ORDER, gy = (x, z) => Geo.groundAt(x, z), j = Math.round(m.tm / O.takt);
      const mitt = (l, f) => { let x = 0, z = 0, n = 0; for (const e of l) if (f(e)) { x += e.x; z += e.z; n++; } return n ? { x: x / n, z: z / n } : null; };
      if (u.belagring === 2) {          // Gustavs belägring: lägren vid utfallen, Lübecks skepp, Norbys flotta
        const l = o.bild === 'skepp' ? vis.skepp : o.bild === 'norby' ? (vis.fiende || []) : null, s = l && l.length ? l[(m.typ === 'hugg' ? j : 0) % l.length] : null;
        if (s) return { x: s.position.x, y: 0.6, z: s.position.z };
        const c = vis.lager && vis.lager.length ? vis.lager[(m.typ === 'hugg' ? j : 0) % vis.lager.length] : R.P.stockholm; return { x: c.x, y: gy(c.x, c.z) + 0.4, z: c.z };
      }
      if (u.belagring) {          // belägringen: lägret vid Brunkeberg, Kristina med breven, försvararna och tornen
        const p = R.P[u.plats] || R.P.stockholm;
        if (m.typ === 'hugg') { if (o.bild === 'kanon') { const t = W._belTorn(u), q = t[j % t.length]; return { x: q.x, y: gy(q.x, q.z) + 1.4, z: q.z }; } const e = vis.enh[(j * 3) % Math.max(1, vis.enh.length)]; return e ? { x: e.x, y: gy(e.x, e.z) + 0.5, z: e.z } : null; }
        if (o.bild === 'brev') { const k = W._kristina; return k ? { x: k.x, y: gy(k.x, k.z) + 0.6, z: k.z } : null; }
        const b = W._belLagerP(u) || p; return { x: b.x, y: gy(b.x, b.z) + 0.4, z: b.z };
      }
      if (u.slag === 'flotta') { const l = (o.mal === 'egen' ? vis.skepp : vis.fiende) || [], s = l.length ? l[(m.typ === 'hugg' ? j : 0) % l.length] : null; return s ? { x: s.position.x, y: 0.6, z: s.position.z } : null; }          // sjöslaget
      if (!vis.noll) return null;
      const egen = mitt(vis.enh, e => e.br === 0 && e.fall < 0.5) || mitt(vis.enh, e => e.fall < 0.5), fi = mitt(vis.fi, e => e.br === 0 && e.fall < 0.5 && !e.dod && !e.bunden && !e.gett) || mitt(vis.fi, e => e.fall < 0.5 && !e.dod && !e.bunden && !e.gett);          // när främsta ledet har fallit står ringen vid dem som är kvar
      if (m.typ === 'hugg') {          // huggen kommer på olika ställen längs fronten, där leden möts
        if (!egen || !fi) { const q = egen || fi; return q ? { x: q.x, y: gy(q.x, q.z) + 0.35, z: q.z } : null; }
        const mon = [0, 0.6, -0.5, 0.25, -0.75, 0.8, -0.2, 0.45, -0.6, 0.1], r = vis.ram || { sx: 1, sz: 0 }, k = mon[j % mon.length] * (vis.bredd || 6) * 0.32 / 2, x = (egen.x + fi.x) / 2 + r.sx * k, z = (egen.z + fi.z) / 2 + r.sz * k;
        return { x, y: gy(x, z) + 0.35, z };
      }
      let q = null; const mal = o.mal || 'fiende';
      if (mal === 'egen') q = egen;
      else if (mal === 'flank') { const r0 = vis.fi.filter(e => e.br === 0); if (r0.length) { const a0 = r0[0], a1 = r0[r0.length - 1]; q = a0.z > a1.z ? a0 : a1; } }          // den södra flanken (söder är nedåt på kartan)
      else if (mal === 'bak') { let mx = 0; vis.fi.forEach(e => { if ((e.br || 0) > mx && !e.dod && !e.bunden && !e.gett) mx = e.br; }); q = mitt(vis.fi, e => (e.br || 0) === mx && !e.dod && !e.bunden && !e.gett); }
      else q = fi;
      q = q || fi || egen; return q ? { x: q.x, y: gy(q.x, q.z) + 0.35, z: q.z } : null;
    },
    // Slagen 2026-11-28 (Johannes: "fighten vara att man trycker på fienden, spammar på deras arme"): i slag på land och till sjöss finns ingen ring.
    // Man trycker direkt på fienden (eller på de egna där de ska räddas). Svaret är det man träffade, eller null.
    slagTraff(cx, cy) {
      W._tapMal = null; const a = G.s.aktivt, m = a && a.mom; if (!vis || !a || a.lasa || !vis.u.order) return null;
      const u = vis.u, o = W._ordNu(); if (!o) return null; const R0 = Scene.mobil ? 70 : 55, gy = (x, z) => Geo.groundAt(x, z);
      let l;
      if (u.slag === 'flotta') l = ((o.mal === 'egen' ? vis.skepp : vis.fiende) || []).filter(q => q.visible !== false).map(q => ({ x: q.position.x, z: q.position.z, y: 0.5, obj: q }));
      else if (vis.noll) {
        const forlust = u.strid === 'nederlag' || !!u.forlust;
        if (o.mal === 'egen' && forlust) l = vis.enh.filter(e => e.fall < 0.3 && e.vis !== false).concat(vis.fi.filter(q => !q.dod && !q.gett && !q.bunden && q.fall < 0.3 && q.vis !== false));          // de egna kan räddas, men ett tryck på fienden skadar honom alltid (Johannes 2026-12-01)
        else if (u.typ === 'overfall' && vis.of) l = /skatt/i.test(o.ord || '') && vis.kista ? [{ x: vis.kista.position.x, z: vis.kista.position.z, kista: 1 }] : vis.fi.filter(q => !q.bunden && !q.mal && (o.mal === 'bak' ? q.gard : !q.gard));
        else l = vis.fi.filter(q => !q.dod && !q.gett && !q.bunden && q.fall < 0.3);
      } else return 'ring';
      // Bara den man trycker på (Johannes 2026-11-28: "just den man markerar ska ta skada"): gubben vars kropp ligger under trycket, med lite marginal för fingret
      let best = null, bd = 1e9;
      for (const q of l) { const y0 = q.obj ? q.y : gy(q.x, q.z) + 0.3,          /* gubbarnas egna y är bara hoppet */ p = Scene.screenPoint(q.x, y0, q.z); if (p.behind) continue; const h = Math.abs(Scene.screenPoint(q.x, y0 + (q.obj ? 0.8 : 0.35), q.z).y - p.y), d = Math.hypot(p.x - cx, p.y - cy); if (d < Math.max(Scene.mobil ? 26 : 16, h * (q.obj ? 2 : 1.3)) && d < bd) { bd = d; best = q; } }
      if (best) { W._tapMal = best.obj || best; return 'traff'; } return l.length ? 'miss' : 'traff';          // bredvid: ingen tar skada
    },
    // Den order som gäller just nu, också i pauserna mellan orderna (då den senaste), och före den första (då den första man trycker i)
    _ordNu() { const a = G.s.aktivt, m = a && a.mom, u = vis && vis.u; if (!u || !u.order) return null; if (m && u.order[m.i]) return u.order[m.i]; return u.order.find(o => !o.vanta) || u.order[0]; },
    // Ett tryck i slaget (main.js): det man träffar reagerar direkt, också mellan orderna. Svaret som slagTraff.
    slagKlick(cx, cy) {
      const tr = W.slagTraff(cx, cy); if (tr !== 'traff') return tr;
      const nu = performance.now(); if (W._tapMal && nu > (W._klickT || 0) + 70) { W._klickT = nu; W._slagT = nu + 60; W._slagTryck(W._ordNu()); }
      return tr;
    },
    malSkarm() { if (vis && (vis.noll || vis.u.slag === 'flotta')) return null; const q = W.malPunkt(); if (!q) return null; const p = Scene.screenPoint(q.x, q.y, q.z); return p.behind ? null : { x: p.x, y: p.y, r: Scene.mobil ? 48 : 40 }; },          // r = hur nära man måste trycka
    // En kanonkula som syns flyga i en båge och slår ner (förspelet): så ser man vem som skjuter på vem
    _kula(x0, y0, z0, x1, z1, rok, stor) {
      const y1 = Geo.groundAt(x1, z1) + 0.1, T = 1.0, g = 4; Fx.krut(x0, y0, z0);
      Fx.spawn({ x: x0, y: y0, z: z0, vx: (x1 - x0) / T, vz: (z1 - z0) / T, vy: (y1 - y0) / T + g * T / 2, g, size: stor || 0.16, r: 0.08, gr: 0.07, b: 0.06, a: 1, fade: 0, max: T });
      setTimeout(() => { Fx.krut(x1, y1, z1); Fx.damm(x1, y1, z1, 8); if (rok) for (let k = 0; k < 3; k++) Fx.rok(x1, y1 + 0.2, z1, true); Scene.shake(0.14); }, T * 1000);
    },
    // Namn över dem som slåss (förspelet), så att man ser vem som är vem
    // Mitten av de egna och av fienden i ett fältslag, för kameran i slagets inledning. null när det inte går.
    slagMitt() {
      if (!vis || !vis.noll || vis.of) return null; const mitt = l => { let x = 0, z = 0, n = 0; for (const e of l) if (e.vis !== false) { x += e.x; z += e.z; n++; } return n ? { x: x / n, z: z / n } : null; };
      const e = mitt(vis.enh), f = mitt(vis.fi); return e && f ? { e, f } : null;
    },
    // Hären håller ihop när den tågar (Johannes 2026-11-29: "den splittras och de går runt hus, det ser B ut"). Där ett hus står för nära vägen
    // går hela ledet ihop mot mitten, som en kolonn genom en gränd, i stället för att var och en går runt huset på egen hand.
    // Svaret är hur bred leden får vara här (1 = full bredd). Samma för alla i ledet, och det ändras mjukt.
    // En plats på vägen, d sträckan in. Före vägens början fortsätter den rakt bakåt, så att de sista leden inte står i en hög där vägen börjar.
    _langs(d) { if (d >= 0) return R.along(vis.pts, d); const b = R.along(vis.pts, 0); return { x: b.x + Math.sin(b.ang) * d, z: b.z + Math.cos(b.ang) * d, ang: b.ang }; },
    _kram(back, rad, dt, DK) {
      const H = V.Hinder, kv = vis.kram || (vis.kram = []), k = kv[rad] || (kv[rad] = { s: 1, n: -1 });
      if (k.n === vis.kramN) return k.s; k.n = vis.kramN; let mal = 1;
      if (H && H.fri) { const w = ((vis.marschK || 4) - 1) / 2 * DK, cx = Math.cos(back.ang), cz = -Math.sin(back.ang), ok = f => H.fri(back.x + cx * w * f, back.z + cz * w * f, 0.16) && H.fri(back.x - cx * w * f, back.z - cz * w * f, 0.16);
        mal = 0; for (const f of [1, 0.75, 0.5, 0.3, 0.15]) if (ok(f)) { mal = f; break; } }          // trångt mellan husen: på en rad, i stället för att trängas (Johannes 2026-12-03: "här fastnar alla stockholmare i en klump")
      k.s += (mal - k.s) * Math.min(1, (dt || 0.016) * (mal < k.s ? 10 : 2.5)); return k.s;
    },
    _slagNamn() {
      const ut = [], gy = (x, z) => Geo.groundAt(x, z), mitt = l => { let x = 0, z = 0, n = 0; for (const e of l) if (e.vis !== false && e.fall < 0.5) { x += e.x; z += e.z; n++; } return n ? { x: x / n, z: z / n } : null; };
      if (vis.of) { const a = G.s.aktivt, m = a && a.mom, o = m && vis.u.order[m.i], gy0 = (x, z) => Geo.groundAt(x, z);          // överfallet: bara ett namn, vid det man ska ta just nu
        if (o && !o.vanta && /skatt/i.test(o.ord || '') && vis.kista) return [{ id: 'slag-mal-kista', namn: 'Skattkistan', x: vis.kista.position.x, z: vis.kista.position.z, y: gy0(vis.kista.position.x, vis.kista.position.z) + 0.5 }];
        if (o && !o.vanta && o.mal === 'bak') return [{ id: 'slag-mal-gard', namn: vis.u.gardNamn || 'Gården', x: vis.of.gx, z: vis.of.gz, y: gy0(vis.of.gx, vis.of.gz) + 1.0 }];
        return [{ id: 'slag-mal-vakt', namn: vis.u.fiende || 'Vakterna', x: vis.of.x, z: vis.of.z, y: gy0(vis.of.x, vis.of.z) + 1.2 }]; }
      if (vis.u.belagring === 2) { (vis.lager || []).forEach((c, i) => ut.push({ id: 'slag-lager' + i, namn: 'Gustavs läger', x: c.x, z: c.z + 1.1, y: gy(c.x, c.z) + 0.2 })); const s = vis.skepp[0]; if (s) ut.push({ id: 'slag-skepp', namn: 'Lübecks skepp', x: s.position.x, z: s.position.z + 1.2, y: 0.4 }); const n = (vis.fiende || [])[0]; if (n && vis.norby > 0.05) ut.push({ id: 'slag-norby', namn: 'Søren Norby', x: n.position.x, z: n.position.z + 1.2, y: 0.4 }); return ut; }
      if (vis.u.belagring) { const ll = vis.lager && vis.lager.length ? vis.lager : [W._belLagerP(vis.u)]; ll.forEach((b, k) => { if (b) ut.push({ id: 'slag-lager' + (k || ''), namn: vis.u.fiende || 'Kristians läger', x: b.x, z: b.z + 0.9, y: gy(b.x, b.z) + 0.2 }); }); const f = mitt(vis.enh); if (f) ut.push({ id: 'slag-egen', namn: 'Försvararna', x: f.x, z: f.z + 0.4, y: gy(f.x, f.z) }); return ut; }
      if (vis.u.slag === 'flotta') { const s = vis.skepp[0], fl = mitt((vis.fiende || []).map(q => ({ x: q.position.x, z: q.position.z, fall: 0 }))); if (s) ut.push({ id: 'slag-egen', namn: vis.u.skepp || (vis.u.id === 'grevefejden' ? 'Stora Kravelen' : vis.u.egen || 'Flottan'), x: s.position.x, z: s.position.z + 1.2, y: 0.5 }); if (fl) ut.push({ id: 'slag-fiende', namn: vis.u.fiende || 'Fienden', x: fl.x, z: fl.z + 1.4, y: 0.5 }); return ut; }
      const e = mitt(vis.enh), f = mitt(vis.fi), il = W._inledMal && vis.u.inled, egen = il ? il.egen : vis.u.egen || (vis.u.id === 'sUppsala' ? 'Bönderna' : 'Sten Stures män');          // i inledningen: härarnas fulla namn
      if (e) ut.push({ id: 'slag-egen', namn: egen, x: e.x, z: e.z, y: gy(e.x, e.z) + 1.1 }); if (f) ut.push({ id: 'slag-fiende', namn: il ? il.fiende : vis.u.fiende || 'Danskarna', x: f.x, z: f.z, y: gy(f.x, f.z) + 1.1 });
      return ut;
    },
    // Gustav belägrar Stockholm 1522 (sv. Wikipedia, Belägringen av Stockholm). Lägren på land söder, väster och öster om staden, Lübecks skepp
    // utanför den och Søren Norbys flotta som kommer österifrån i november och drivs tillbaka.
    _bel2Start(p) {
      const st = tomt.stockholm, Rr = (st ? st.R : 8) + 2.5, land = (dx, dz) => { for (let d = Rr; d < Rr + 9; d += 0.7) { const x = p.x + dx * d, z = p.z + dz * d; if (Geo.sdAt(x, z) > 1.0) return { x, z }; } return null; };
      vis.lager = [[0, 1], [-1, 0.2], [1, 0.1], [-0.7, 0.7], [0.7, 0.7]].map(v => { const L = Math.hypot(v[0], v[1]); return land(v[0] / L, v[1] / L); }).filter(Boolean).slice(0, 3);
      vis.lagerM = vis.lager.map(c => { const m = lager(c, 6); scene.add(m); return m; });
      vis.lager.forEach(c => { for (let k = 0; k < 8; k++) { const a = k * 0.8, d = 1.4 + (k % 3) * 0.35; vis.enh.push(Folk.add(c.x + Math.cos(a) * d, c.z + Math.sin(a) * d * 0.8, k % 3 ? 'bonde' : 'knekt', { pike: k % 2 === 0, ang: Math.atan2(p.x - c.x, p.z - c.z) })); } });
      const h = p.hav || { x: p.x + 4, z: p.z }, dx = h.x - p.x, dz = h.z - p.z, L = Math.hypot(dx, dz) || 1, ux = dx / L, uz = dz / L;
      const vatten = (x, z) => Geo.sdAt(x, z) < -0.9, plats = (x, z) => { for (let k = 0; k < 14 && !vatten(x, z); k++) { x += ux * 0.6; z += uz * 0.6; } return [x, z]; };
      const hind = W._skeppHinder(), tagna = []; for (let k = 0; k < 4; k++) { const s = V.skepp('lubeck'); s.scale.setScalar(2.1); const q0 = plats(h.x + (k - 1.5) * 1.9 * -uz, h.z + (k - 1.5) * 1.9 * ux), qq = W._skeppPlats(q0[0], q0[1], ux, uz, tagna, hind); tagna.push(qq); s.position.set(qq[0], 0.02, qq[1]); s.rotation.y = Math.atan2(ux, uz); scene.add(s); vis.skepp.push(s); }
      vis.fiende = []; vis.norby = 0; vis.norbyBort = 0; vis.norbyFran = []; vis.norbyMal = [];
      for (let k = 0; k < 3; k++) { const s = V.skepp('danmark'); s.scale.setScalar(2.1); let fx = h.x + ux * 14 + (k - 1) * 1.8 * -uz, fz = h.z + uz * 14 + (k - 1) * 1.8 * ux; for (let t = 0; t < 10 && !vatten(fx, fz); t++) { fx -= ux * 1.2; fz -= uz * 1.2; }
        const m0 = [h.x + ux * 5.5 + (k - 1) * 1.9 * -uz, h.z + uz * 5.5 + (k - 1) * 1.9 * ux], mq = vatten(m0[0], m0[1]) ? W._skeppPlats(m0[0], m0[1], ux, uz, tagna, hind) : m0, mx = mq[0], mz = mq[1]; if (vatten(mx, mz)) tagna.push(mq); s.position.set(fx, 0.02, fz); s.rotation.y = Math.atan2(-ux, -uz); s.visible = false; scene.add(s); vis.fiende.push(s); vis.norbyFran.push([fx, fz]); vis.norbyMal.push(vatten(mx, mz) ? [mx, mz] : [fx, fz]); }
    },
    // Varje bild i Gustavs belägring
    _bel2(dt) {
      const a = G.s.aktivt, m = a && a.mom, u = vis.u, p = R.P.stockholm, i = m ? m.i : -1, ni = u.order.findIndex(q => q.bild === 'norby');
      W._folj(p.x + 1.5, p.z + 1.5, 44);          // kameran står över staden, lägren och skeppen
      // Norbys flotta seglar in när november kommer och vänder när den drivs tillbaka
      const mal = i >= ni - 1 && !vis.norbyBort ? 1 : 0; vis.norby += Math.sign(mal - vis.norby) * Math.min(Math.abs(mal - vis.norby), dt / 5);
      if (vis.norbyBort) vis.norby = Math.max(0, vis.norby - dt / 6);
      vis.fiende.forEach((s, k) => { const f = vis.norbyFran[k], t = vis.norbyMal[k], e = vis.norby; s.visible = e > 0.01; s.position.x = f[0] + (t[0] - f[0]) * e; s.position.z = f[1] + (t[1] - f[1]) * e; s.rotation.y = Math.atan2(t[0] - f[0], t[1] - f[1]) + (vis.norbyBort ? Math.PI : 0); });          // fören åt det håll skeppet seglar
      // lite liv: skottväxling mellan slottet och lägren medan belägringen pågår
      W._belT = (W._belT === undefined ? 2 : W._belT) - dt;
      if (W._belT <= 0 && vis.lager && vis.lager.length) { W._belT = 4 + Math.random() * 3; const c = vis.lager[Math.floor(Math.random() * vis.lager.length)], t = W._tornLagen && W._tornLagen.length ? W._tornLagen[0] : { x: p.x + 1.4, z: p.z - 1.3 }; W._kula(t.x, Geo.groundAt(t.x, t.z) + 1.5, t.z, c.x + (Math.random() - 0.5) * 1.4, c.z + (Math.random() - 0.5) * 1.4, false); }
    },
    _bel2Bild(bild, bra, nar) {
      const Lj = V.Ljud, p = R.P.stockholm, gy = (x, z) => Geo.groundAt(x, z);
      if (bild === 'utfall') { const c = vis.lager && vis.lager[0]; if (c) { Fx.damm(c.x, gy(c.x, c.z) + 0.05, c.z, nar === 'hugg' ? 4 : 10); vis.enh.forEach((e, k) => { if (k < 8 && (bra || k % 2)) { e.y = 0.1; setTimeout(() => { e.y = 0; }, 160 + k * 20); } }); } if (Lj) Lj.spela(nar === 'hugg' ? 'svard' : bra ? 'klart' : 'nej'); return; }
      if (bild === 'skepp') { const s = vis.skepp[Math.floor(Math.random() * vis.skepp.length)]; if (s) Fx.guld(s.position.x, 0.6, s.position.z, nar === 'hugg' ? 8 : 30, 1.0); if (Lj && nar !== 'hugg') Lj.spela(bra ? 'klart' : 'nej'); return; }
      if (bild === 'norby') {
        const fi = (vis.fiende || []).filter(s => s.visible), s = vis.skepp[Math.floor(Math.random() * vis.skepp.length)], m = fi[Math.floor(Math.random() * fi.length)];
        if (s && m) W._kula(s.position.x, 0.7, s.position.z, m.position.x + (Math.random() - 0.5) * 0.8, m.position.z + (Math.random() - 0.5) * 0.8, false);
        if (nar === 'svar') vis.norbyBort = 1;
        if (Lj) Lj.spela('kanon'); return;
      }
    },
    // Belägringen av Stockholm 1520 (förspelet): försvarare i rad framför slottet där Kristina står, och det ögonblicken visar.
    // Var belägrarnas läger står: Brunkeberg vid Stockholm, annars på land en bit utanför staden (Reval).
    _belLagerP(u) { if (u.plats === 'stockholm' && !(vis && vis._lagerP)) return R.P.brunkeberg; if (vis && vis._lagerP) return vis._lagerP; const p = R.P[u.plats], r = (tomt[u.plats] ? tomt[u.plats].R : 6) + 3; let best = null;
      for (let k = 0; k < 16 && !best; k++) { const a = 1.2 + k * 0.785, x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r; if (Geo.sdAt(x, z) > 1.2) best = { x, z }; } if (vis) vis._lagerP = best || { x: p.x, z: p.z + r }; return vis ? vis._lagerP : best; },
    _belTorn(u) { const p = R.P[u.plats]; return u.plats === 'stockholm' && W._tornLagen && W._tornLagen.length ? W._tornLagen : [{ x: p.x + 1.4, z: p.z - 1.3 }, { x: p.x - 1.2, z: p.z - 0.9 }]; },
    // Kristians läger utanför Stockholms murar 1520 (samma plats i belägringen och för hären och Kristian på kartan, levande.js 'stockholmLager')
    belLager() {
      if (W._belL) return W._belL; const p = R.P.stockholm; if (!p) return null; const st = tomt.stockholm, Rr = (st ? st.R : 8) + 2.5, land = (dx, dz) => { for (let d = Rr; d < Rr + 9; d += 0.7) { const x = p.x + dx * d, z = p.z + dz * d; if (Geo.sdAt(x, z) > 1.0) return { x, z }; } return null; };
      const c = [[1, -0.4], [-1, -0.2], [0, -1]].map(v => { const L = Math.hypot(v[0], v[1]); return land(v[0] / L, v[1] / L); }).filter(Boolean)[0] || null; if (c && st) W._belL = c; return c;
    },
    _belStart(p) {
      if (G.s.varld === 0 && vis.u.plats === 'stockholm') { const st = tomt.stockholm, Rr = (st ? st.R : 8) + 2.5, land = (dx, dz) => { for (let d = Rr; d < Rr + 9; d += 0.7) { const x = p.x + dx * d, z = p.z + dz * d; if (Geo.sdAt(x, z) > 1.0) return { x, z }; } return null; };          // 1520: lägret utanför murarna, där kameran ser det (källorna: härarna låg vid förorterna, en. Wikipedia, Siege of Stockholm 1520)
        vis.lager = [W.belLager() || [[1, -0.4], [-1, -0.2], [0, -1]].map(v => { const L = Math.hypot(v[0], v[1]); return land(v[0] / L, v[1] / L); }).filter(Boolean)[0]].filter(Boolean); vis.lagerM = vis.lager.map(c => { const m = lager(c, 8); scene.add(m); return m; }); if (vis.lager[0]) vis._lagerP = vis.lager[0];
        if (vis.u.mod && vis.lager[0]) { const c = vis.lager[0], kan = (x, z, mot) => { const m = kanonMesh(), a = Math.atan2(mot.x - x, mot.z - z); m.position.set(x, Geo.groundAt(x, z), z); m.rotation.y = a; m.scale.setScalar(3.2); scene.add(m); vis.lagerM.push(m); return { x: x + Math.sin(a) * 1.3, y: Geo.groundAt(x, z) + 0.45, z: z + Math.cos(a) * 1.3, m, a }; };          // kanonerna syns: stadens vid tornen, Kristians framför lägret
          { const dc = Math.hypot(c.x - p.x, c.z - p.z) || 1, vx = (c.x - p.x) / dc, vz = (c.z - p.z) / dc, Rs = (tomt.stockholm ? tomt.stockholm.R : 6) - 2.0; vis.belKan = [0, -1.5, 1.5].map(s => { let x = p.x + vx * Rs - vz * s, z = p.z + vz * Rs + vx * s; for (let k = 0; k < 6 && Geo.sdAt(x, z) < 0.3; k++) { x -= vx * 0.5; z -= vz * 0.5; } return kan(x, z, c); }); }          // stadens kanoner på muren mot lägret
          const d = Math.hypot(p.x - c.x, p.z - c.z) || 1, ux = (p.x - c.x) / d, uz = (p.z - c.z) / d; vis.lagKan = [-1, 1].map(s => kan(c.x + ux * 0.5 - uz * s * 1.1, c.z + uz * 0.5 + ux * s * 1.1, p)); } }
      if (G.s.varld >= 2) { const m = lager(W._belLagerP(vis.u), 10); scene.add(m); vis.lagerM = [m]; }          // hertigarnas läger 1568 (spelets bild: där Jöran Perssons kropp sattes upp)
      const K = B.K, kr = W._kristina, kx = kr ? (kr.bx !== undefined ? kr.bx : kr.x) : p.x + 1.9 * K, kz = kr ? kr.z : p.z - 0.5 * K;
      for (let j = 0; j < 4; j++) for (const s of [-1, 1]) vis.enh.push(Folk.add(kx + s * (0.6 + j * 0.56), kz + 0.5 + (j % 2) * 0.16, j % 2 ? 'borgare' : 'knekt', { pike: j % 2 === 0, ang: 0 }));
    },
    _belBild(bild, bra, nar) {
      if (vis && vis.u.belagring === 2) return W._bel2Bild(bild, bra, nar);
      const p = R.P[vis.u.plats] || R.P.stockholm, Lj = V.Ljud, kr = W._kristina, gy = (x, z) => Geo.groundAt(x, z), torn = vis && vis.belKan ? vis.belKan : W._tornLagen && W._tornLagen.length ? W._tornLagen : [{ x: p.x + 1.6, z: p.z - 1.2 }];
      if (bild === 'mana') { if (vis) vis.enh.forEach((u, i) => { if (bra || i % 2) { u.y = 0.1; setTimeout(() => { u.y = 0; }, 170 + i * 15); } }); if (kr) kr.hoppT = 0.45; if (Lj) Lj.spela(nar === 'hugg' ? 'sorl' : bra ? 'klart' : 'nej'); return; }
      if (bild === 'kanon') {
        const b = W._belLagerP(vis.u) || p, mot = () => [b.x + (Math.random() - 0.5) * 1.4, b.z + (Math.random() - 0.5) * 1.4];
        if (nar === 'hugg') { const q = torn[Math.floor(Math.random() * torn.length)], m = mot(); W._kula(q.x, q.y !== undefined ? q.y : gy(q.x, q.z) + 1.5, q.z, m[0], m[1], false); if (q.m) q.rek = 1; if (Lj) Lj.spela('kanon'); return; }          // ett tryck: ett torn skjuter mot lägret, och man ser kulan flyga
        if (bra) torn.forEach((q, i) => setTimeout(() => { const m = mot(); W._kula(q.x, q.y !== undefined ? q.y : gy(q.x, q.z) + 1.5, q.z, m[0], m[1], false); }, i * 220));          // tornen skjuter mot lägret
        else { const x = p.x + (Math.random() - 0.5) * 2.4, z = p.z + 0.6 + Math.random() * 1.2; W._kula(b.x, gy(b.x, b.z) + 0.4, b.z, x, z, true); }          // en kula från lägret slår ner bland husen
        if (Lj) Lj.spela('kanon'); return;
      }
      if (bild === 'brev' && bra) { const x = kr ? kr.x : p.x, z = kr ? kr.z : p.z; Fx.guld(x, gy(x, z) + 0.4, z, 40, 1.2); if (Lj) Lj.spela('klart'); }
    },
    // Isen på Åsunden (förspelet): sjön finns inte i kartans vatten, så den målas i marken (sync) och får här en egen yta med blå is och snödrivor,
    // lagd efter marken, så att den syns mot snön. Den tonas in när det är is på sjöarna (update).
    // Fasta kroppar (förspelet, Johannes 2026-11-26: "alla modeller ska ha en fast kropp, en hitbox").
    // Vägens högra sida: fil = hur långt till höger om vägens mitt. Ligger någon framför i samma riktning går man ut till vänster och kör om.
    _fil(fil, a, dt, hinder) {
      let mal = 0.16; for (const id in G.s.bas) { const q = R.P[id]; if (q && Math.hypot(q.x - a.x, q.z - a.z) < 2.6) { mal = 0; break; } }          // inne i en stad: mitt på vägen
      const fx = Math.sin(a.ang), fz = Math.cos(a.ang), sx = Math.cos(a.ang), sz = -Math.sin(a.ang), x0 = a.x + sx * 0.16, z0 = a.z + sz * 0.16;
      if (mal) for (const u of hinder) { if (!u || u.vis === false) continue; const dx = u.x - x0, dz = u.z - z0, fram = dx * fx + dz * fz, sid = dx * sx + dz * sz; if (fram > -0.3 && fram < 0.9 && Math.abs(sid) < 0.3 && Math.cos((u.ang || 0) - a.ang) > 0.3) { mal = -0.24; break; } }
      const f0 = fil === undefined ? 0.16 : fil; return f0 + (mal - f0) * Math.min(1, dt * 3);
    },
    // Står punkten i ett hus eller i vattnet (i en plats med hus)?
    _iHus(tm, x, z) { const K = B.K, lx = (x - tm.p.x) / K, lz = (z - tm.p.z) / K; return Geo.sdAt(x, z) <= 0.4 || (V.Hinder ? !V.Hinder.fri(x, z, 0.14) : tm.occ.some(o => Math.hypot(o[0] - lx, o[1] - lz) < o[2] * 0.75)); },          // husen som de faktiskt är ritade (js/hinder.js)
    // En ledig fläck att gå till, dit vägen inte går genom något hus
    _ledigVag(tm, x0, z0) {
      const inne = W._iHus(tm, x0, z0);          // står man redan i ett hus (staden har vuxit runt en) får man gå ut åt vilket håll som helst
      for (let k = 0; k < 12; k++) { const q = W._ledig(tm), x = tm.p.x + q[0], z = tm.p.z + q[1], n = Math.max(2, Math.ceil(Math.hypot(x - x0, z - z0) / 0.25)); let ok = true; if (!inne) for (let s = 1; s < n; s++) if (W._iHus(tm, x0 + (x - x0) * s / n, z0 + (z - z0) * s / n)) { ok = false; break; } if (ok) return q; }
      return null;
    },
    // Folket i städerna kliver åt sidan för varandra och för dem som går på vägen (ryttaren, skattelagen, löparna, hären), men aldrig in i ett hus
    _kroppar() {
      const hard = [], Gu = V.Gustav, Bu = V.Bud;
      if (Gu.g && Gu.g.visible) hard.push([Gu.x, Gu.z, 0.3]); if (Bu.g && Bu.g.visible) hard.push([Bu.x, Bu.z, 0.3]); if (W._kristina) hard.push([W._kristina.x, W._kristina.z, 0.14]);
      (skattVis || []).forEach(q => q.enh.forEach(e => hard.push([e.x, e.z, 0.12]))); lopare.forEach(l => hard.push([l.u.x, l.u.z, 0.12])); hop.forEach(h => hard.push([h.x, h.z, 0.12]));
      if (vis) { vis.enh.forEach(e => { if (e.vis !== false) hard.push([e.x, e.z, 0.12]); }); vis.fi.forEach(e => hard.push([e.x, e.z, 0.12])); }
      for (const id in vandrare) {
        const tm = tomt[id], l = vandrare[id]; if (!tm || !l.length) continue; const nara = hard.filter(h => Math.abs(h[0] - tm.p.x) < tm.R + 1 && Math.abs(h[1] - tm.p.z) < tm.R + 1);
        for (let i = 0; i < l.length; i++) {
          const u = l[i].u; let px = 0, pz = 0;
          for (const h of nara) { const dx = u.x - h[0], dz = u.z - h[1], d = Math.hypot(dx, dz), m = 0.11 + h[2]; if (d < m && d > 1e-4) { px += dx / d * (m - d); pz += dz / d * (m - d); } }
          for (let j = 0; j < l.length; j++) { if (j === i) continue; const o = l[j].u, dx = u.x - o.x, dz = u.z - o.z, d = Math.hypot(dx, dz); if (d < 0.22 && d > 1e-4) { px += dx / d * (0.22 - d) * 0.5; pz += dz / d * (0.22 - d) * 0.5; } }
          if (px || pz) { if (!W._iHus(tm, u.x + px, u.z + pz)) { u.x += px; u.z += pz; } else if (!W._iHus(tm, u.x + pz, u.z - px)) { u.x += pz; u.z -= px; } }
        }
      }
    },
    // För provet: hur många i städerna står i varandra, i ett hus, eller i den som rider förbi
    _provKroppar() {
      const ut = { folk: 0, par: 0, iHus: 0, vidRyttaren: 0, pavagen: 0 }, ry = W._ryttare();
      if (ry.g && ry.g.visible) { (skattVis || []).forEach(q => q.enh.forEach(e => { if (Math.hypot(e.x - ry.x, e.z - ry.z) < 0.15) ut.pavagen++; })); lopare.forEach(l => { if (Math.hypot(l.u.x - ry.x, l.u.z - ry.z) < 0.15) ut.pavagen++; }); }          // ryttaren i någon som går på vägen
      for (const id in vandrare) { const tm = tomt[id], l = vandrare[id]; if (!tm) continue; ut.folk += l.length;
        l.forEach((v, i) => { const u = v.u; if (W._iHus(tm, u.x, u.z)) ut.iHus++; if (ry.g && ry.g.visible && Math.hypot(u.x - ry.x, u.z - ry.z) < 0.25) ut.vidRyttaren++; for (let j = i + 1; j < l.length; j++) if (Math.hypot(u.x - l[j].u.x, u.z - l[j].u.z) < 0.15) ut.par++; }); }
      return ut;
    },
    // En plats kring elden där ingen annan redan står (förspelet; i Gustavs värld som förut)
    _hopPlats(cx, cz) {
      let x = cx, z = cz;
      for (let k = 0; k < 8; k++) { const a = Math.random() * 6.283, d = 0.6 + Math.random() * 1.5; x = cx + Math.cos(a) * d; z = cz + Math.sin(a) * d * 0.8; if (!hop.some(h => Math.hypot(h.x - x, h.z - z) < 0.24) && !(V.Hinder && k < 7 && !V.Hinder.bra(x, z, 0.16))) break; }          // inte i ett hus (js/hinder.js)
      return [x, z];
    },
    _ledig(tm) { const K = B.K, Hi = V.Hinder; for (let k = 0; k < 12; k++) { const a = Math.random() * 6.283, d = Math.random() * tm.R / K * 0.75, x = Math.cos(a) * d, z = Math.sin(a) * d * 0.85 + 0.3; if (Geo.sdAt(tm.p.x + x * K, tm.p.z + z * K) > 0.4) { let ok = true; if (Hi) ok = k < 9 ? Hi.bra(tm.p.x + x * K, tm.p.z + z * K, 0.16) : Hi.fri(tm.p.x + x * K, tm.p.z + z * K, 0.16); else for (const o of tm.occ) if (Math.hypot(o[0] - x, o[1] - z) < o[2] * 0.75) { ok = false; break; } if (ok) return [x * K, z * K]; } } if (Hi) { const q = Hi.plats(tm.p.x, tm.p.z + 0.6 * K, 0.16); return [q[0] - tm.p.x, q[1] - tm.p.z]; } return [0, 0.6 * K]; },          // på gatan där man syns, aldrig i ett hus (js/hinder.js)
    // ---- förspelets fälttåg och slag (Johannes 2026-11-26) ----
    // Så många som de var (D.STURE folk: en figur för ungefär fyrtio man där antalet är känt). På vägen går de i kolonn, led för led.
    // I slaget ställer de upp i bredd mot fienden, och leden möts utan att gå in i varandra. Du rider mitt i främsta leden och hugger själv.
    _tag0Start(u, pts) {
      const S = G.s, tak = Scene.mobil ? 180 : 260, n = Math.min(tak, (u.folk && u.folk[0]) || 24), m = u.strid ? Math.min(tak, (u.folk && u.folk[1]) || n) : 0;
      vis.gustav = !!u.med; vis.noll = true; vis.kol = n > 60 ? 6 : 4; vis.bredd = Math.max(6, Math.min(u.paIs ? 14 : 26, Math.ceil(Math.sqrt(Math.max(n, m) * 2.3))));          // på Åsunden: smalare led, så att slaget står vid sjön
      const platser = []; for (let r = 0; platser.length < n; r++) for (let c = 0; c < vis.bredd && platser.length < n; c++) { const bk = c - (vis.bredd - 1) / 2; if (vis.gustav && r < 3 && Math.abs(bk) < 1.3) continue; platser.push([r, bk]); }          // en lucka mitt i de främsta leden, där du rider
      for (let k = 0; k < n; k++) { const e = Folk.add(pts[0][0], pts[0][1], u.egnaSlag || (S.sold > 0 && k % 5 === 0 ? 'knekt' : 'bonde'), { pike: k % 2 === 0, rad: Math.floor(k / vis.kol), kol: k % vis.kol - (vis.kol - 1) / 2, gar: true }); e.br = platser[k][0]; e.bk = platser[k][1]; vis.enh.push(e); }
      const f = B.flagga(S.titel === 'Kung' || S.varld === 0 ? 'sverige' : 'vasa'); f.scale.setScalar(0.8); scene.add(f); vis.fana = f;
      vis.stopS = W._slagPlats(u, pts, n, m);          // slagfältet ligger där inga hus står (Johannes 2026-11-28: "Fighten sker i husen")
      W._isBred(u);          // Åsunden: isen syns bredare där danskarna kommer
      if (m) { const e = R.along(vis.pts, vis.stopS), fx = Math.sin(e.ang), fz = Math.cos(e.ang), sx = Math.cos(e.ang), sz = -Math.sin(e.ang), g0 = 2.2 + (u.strid === 'pilar' ? 0.6 : 0);          // mitt emot där de egna stannar och åt samma håll, så att leden står rakt mot varandra (2026-11-28: förut kunde de hamna snett i varandra där vägen svänger). Vid Brunnbäck står de på andra stranden
        for (let k = 0; k < m; k++) { const r = Math.floor(k / vis.bredd), c = k % vis.bredd - (vis.bredd - 1) / 2, x = e.x + fx * (g0 + r * 0.4) + sx * c * 0.32, z = e.z + fz * (g0 + r * 0.4) + sz * c * 0.32, q = Folk.add(x, z, u.fiendeSlag || 'dansk', { pike: k % 2 === 0, ang: e.ang + Math.PI }); q.bx = x; q.bz = z; q.br = r; vis.fi.push(q); } }
      // Slagen 2026-11-28 (Johannes: "varje klick är att man dödar en motståndare"): de riktiga antalen, en figur för ungefär fyrtio man där inget annat står (u.antal)
      vis.antal = u.antal || null;          // siffror i stapeln bara där stegets källa ger antalen (u.antal). Annars bara stapelns längd: att räkna figurerna gånger fyrtio vore en gissning (NEVER GUESS, 2026-11-29)
      if (m && !u.typ && /dansk|rantzau/i.test(u.fiende || 'Danskarna')) { const ff = B.flagga('danmark'); ff.scale.setScalar(0.8); scene.add(ff); vis.fana2 = ff; }          // fiendens fana, som faller när slaget är vunnet
      if (m && u.verk) { const e = R.along(vis.pts, vis.stopS); W._verkStart(e, 1.2); }
      if (u.typ === 'overfall' && m) W._overfallStart(u, pts);
      if (m && u.tillSkepp) W._skeppStart();
      if (m && u.landFran && vis.flSkepp) W._landStart(u);
      if (m && u.flottaIn) W._flottaStart(u);
      if (m && u.flottaIn === 2 && vis.isVag) W._uppStart();
      if (m && u.order && u.order.some(o => /kanon/i.test(o.rad || '')) && !u.belagring) W._kanonStart();          // står det kanoner i raderna, så står det kanoner på fältet
    },
    // Fiendens skepp vid stranden bakom deras led (Johannes 2026-11-29: "hit sprang danskarna, till sina skepp, men jag såg inga skepp?"). Närmaste vatten bakom dem.
    _skeppStart() {
      const e = R.along(vis.pts, vis.stopS), L = vis.fi.length || 1; let cx = 0, cz = 0; vis.fi.forEach(m => { cx += m.bx; cz += m.bz; }); cx /= L; cz /= L;
      const a0 = Math.atan2(cx - e.x, cz - e.z), vatten = (x, z) => Geo.sdAt(x, z) < -0.9; let bast = null;
      for (let r = 2; r <= 16 && !bast; r += 0.5) for (let k = 0; k <= 12 && !bast; k++) { const a = a0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.17, x = cx + Math.sin(a) * r, z = cz + Math.cos(a) * r; if (vatten(x, z) && vatten(x + Math.sin(a) * 1.5, z + Math.cos(a) * 1.5)) bast = { a, r }; }
      if (!bast) return; const ux = Math.sin(bast.a), uz = Math.cos(bast.a), px = -uz, pz = ux;
      vis.hamn = { x: cx + ux * (bast.r - 0.6), z: cz + uz * (bast.r - 0.6), ux, uz }; vis.flSkepp = [];
      // Fyra skepp, nummer 1 är Kristians stora skepp Maria. Efter slaget seglar de vidare på kartan (levande.js franSlaget): två hem till Köpenhamn, Maria mot Reval
      // och Søren Norby till Visby (Johannes 2026-12-01; källor i levande.js vid hDansk0, fDansk0 och fMaria0).
      // Har flottan redan lagt till på kartan medan man samlade (levande.js, fore/ankrar, Johannes 2026-12-02), ligger skeppen kvar precis där, i kölvattnet på varandra som de kom.
      // Efter slaget seglar de då ut samma väg som de kom in (userData.vag).
      const lv = V.Levande && V.Levande.ankrade && V.Levande.ankrade(vis.u.plats), la = lv && lv.framme && lv.skepp.length >= 4 ? lv : null;
      for (let k = 0; k < 4; k++) { const s = V.skepp('danmark', k === 1), q = la && la.skepp[k]; s.scale.setScalar(q ? 1.8 : 2.1); const x = q ? q.x : cx + ux * (bast.r + 1.3 + (k % 2) * 0.9) + px * (k - 1.5) * 1.8, z = q ? q.z : cz + uz * (bast.r + 1.3 + (k % 2) * 0.9) + pz * (k - 1.5) * 1.8; s.position.set(x, 0.02, z); s.rotation.y = q ? q.a : bast.a + 1.5708; s.userData.p0 = [x, z]; s.userData.rot0 = s.rotation.y; if (q && la.vag && q.s !== undefined) { s.userData.vag = la.vag; s.userData.s = q.s; } scene.add(s); vis.flSkepp.push(s); }
    },
    // Vädla 1517 (Johannes 2026-12-01: "alla fiender kommer med båt, ingen står i land i förväg", och 2026-12-02: "skeppen ska inte komma vid slaget, utan segla sakta
    // medan man väntar innan man tryckt Möt"). Flottan seglar in från Söderköping och lägger till på kartan medan man samlar (levande.js hDansk0, fore/ankrar). Det är
    // stegets egen ordning: "De går i land strax intill Stockholm. Sten Sture går ut från staden med sina män för att möta dem" (sv. Wikipedia, Slaget vid Vädla;
    // en. Wikipedia, Dano-Swedish War (1512–1520) efter Sundberg 2002: framme 3 augusti, landstigningen vid Gärdet). Är flottan framme när slaget börjar ligger skeppen
    // kvar där de lade till, och hären tågar ut från lägret i land till sina platser, som vid Brännkyrka (W._uppStart). Bara om man trycker innan flottan har hunnit fram
    // seglar den sista biten in här, därifrån den var på kartan (u.landFran om den inte syntes). Var skeppen lade till och hur landstigningen gick till står ingenstans:
    // det är spelets bild. Klockan står still medan det pågår (a.lasa), och ett tryck hoppar fram till när alla står i led (W.landKlar).
    _landStart(u) {
      const a = G.s.aktivt; if (!vis.hamn || !vis.flSkepp.length || !a || a.t > 0.05 || V.tyst) return;
      const lv = V.Levande && V.Levande.ankrade ? V.Levande.ankrade(u.plats) : null;
      if (lv && lv.framme) { vis.isVag = [[lv.lager.x, lv.lager.z]]; W._uppStart(); return; }
      const fr = R.P[u.landFran], sk = vis.flSkepp, n = sk.length; let cx = 0, cz = 0; sk.forEach(s => { cx += s.userData.p0[0] / n; cz += s.userData.p0[1] / n; });
      const pv = lv && lv.pos && Geo.sdAt(lv.pos.x, lv.pos.z) < -0.15, hav = pv ? lv.pos : fr && (fr.hav || fr), vag = hav ? W._sjoIn(hav.x, hav.z, cx, cz) : null, L = vag ? R.length(vag) : 0, ls = pv ? Math.min(L, 45) : 10 * Geo.F;          // pv: från där flottan var på kartan, hela vägen in om den inte är för lång if (!vag || L < ls * 0.5) return;
      const svans = s0 => { const b0 = R.along(vag, s0), ut = [[b0.x, b0.z]]; let acc = 0; for (let i = 1; i < vag.length; i++) { acc += Math.hypot(vag[i][0] - vag[i - 1][0], vag[i][1] - vag[i - 1][1]); if (acc > s0 && Math.hypot(vag[i][0] - cx, vag[i][1] - cz) > 3) ut.push(vag[i]); } return ut; };          // de sista milen in genom farleden, utan punkterna närmast ankarplatsen
      const F0 = svans(Math.max(0, L - ls)).pop(), ordning = sk.map((s, k) => k).sort((p, q) => Math.hypot(sk[q].userData.p0[0] - F0[0], sk[q].userData.p0[1] - F0[1]) - Math.hypot(sk[p].userData.p0[0] - F0[0], sk[p].userData.p0[1] - F0[1]));          // det skepp som ska längst in seglar först, så att inget måste förbi ett som redan ligger för ankar
      const land = vis.land = { T: 0, skepp: [], stig: [] };
      sk.forEach((s, k) => { const r = ordning.indexOf(k), p = svans(Math.max(0, L - ls - r * 2.8)).concat([s.userData.p0]); land.skepp.push({ s, p, L: R.length(p), ank: s.rotation.y, d: 0, t0: 0, r, kom: -1 }); });          // i kölvattnet på varandra, 2,8 enheter emellan
      sk.forEach((s, k) => { const h = vis.hamn, px = -h.uz, pz = h.ux; let x = h.x + px * (k - (n - 1) / 2) * 1.8, z = h.z + pz * (k - (n - 1) / 2) * 1.8;          // där männen från skepp k kliver i land: stranden mitt för skeppet
        for (let d = 0; d < 6 && Geo.sdAt(x, z) < 0.3; d += 0.3) { x -= h.ux * 0.3; z -= h.uz * 0.3; } land.stig.push({ x, z }); });
      vis.fi.forEach((m, i) => { m.ang0 = m.ang; m.vis = false; const k = i % n, j = Math.floor(i / n); m.land = { k, j, sx: land.stig[k].x + (j % 3 - 1) * 0.22, sz: land.stig[k].z }; });
      a.lasa = 1; W._landGa(0, 0);
    },
    // Sjövägen mellan två platser som ligger på land eller i trånga farleder (levande.js, när Rike.seaXY går över land): ut till närmaste salta vatten vid båda
    // ändarna och genom vattnet emellan (W._sjoIn). null om det inte finns någon väg.
    sjoVag(x0, z0, x1, z1) {
      const salt = (x, z) => Geo.sdAt(x, z) < -0.5 && Geo.freshAt(x, z) < 0.5;
      const nara = (x, z) => { const ut = []; if (salt(x, z)) ut.push([x, z]); for (let r = 0.5; r <= 16 && ut.length < 4; r += 0.5) for (let k = 0; k < 32 && ut.length < 4; k++) { const a = k / 32 * 6.2832, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r; if (salt(px, pz) && !ut.some(q => Math.hypot(q[0] - px, q[1] - pz) < 2)) ut.push([px, pz]); } return ut; };          // de fyra närmaste ställena med salt vatten: det närmaste kan vara en vik som inte når ut (Slätbaken vid Söderköping på kartans rutnät)
      const A = nara(x0, z0), B = nara(x1, z1);
      for (const a of A) for (const b of B) { const mid = W._sjoIn(a[0], a[1], b[0], b[1]); if (mid) return [[x0, z0]].concat(mid, [[x1, z1]]); }
      return null;
    },
    // En rak bit väg på land som går genom en stad (Kristian 1520 från hamnen öster om Stockholm till lägret på andra sidan, levande.js): runt muren i stället,
    // åt det håll där mest är land. null om biten inte går genom någon stad.
    runtStad(A, B) {
      for (const id in tomt) { const t = tomt[id], st = R.P[id]; if (!t || !st || !t.R) continue; const Rm = t.R + 1.2, dx = B[0] - A[0], dz = B[1] - A[1], L2 = dx * dx + dz * dz || 1, q = Math.max(0, Math.min(1, ((st.x - A[0]) * dx + (st.z - A[1]) * dz) / L2));
        if (Math.hypot(st.x - A[0] - dx * q, st.z - A[1] - dz * q) >= Rm || Math.hypot(A[0] - st.x, A[1] - st.z) < t.R * 0.6 || Math.hypot(B[0] - st.x, B[1] - st.z) < t.R * 0.6) continue;          // vägen ut ur den egna staden (Söderköping till sin hamn) får gå rakt
        const ac = Math.atan2(A[0] - st.x, A[1] - st.z), as = Math.atan2(B[0] - st.x, B[1] - st.z), rc = Math.hypot(A[0] - st.x, A[1] - st.z), rs = Math.hypot(B[0] - st.x, B[1] - st.z), da = Math.atan2(Math.sin(as - ac), Math.cos(as - ac));
        const bage = dd => { const ut = [A], n = Math.max(4, Math.ceil(Math.abs(dd) * Rm / 0.5)); for (let k = 1; k < n; k++) { const f = k / n, a = ac + dd * f, r = Math.max(Rm, rc + (rs - rc) * f); ut.push([st.x + Math.sin(a) * r, st.z + Math.cos(a) * r]); } ut.push(B); return ut; };
        const v1 = bage(da), v2 = bage(da > 0 ? da - 2 * Math.PI : da + 2 * Math.PI), vatten = v => v.filter(p => Geo.sdAt(p[0], p[1]) < 0.2).length / v.length;
        return vatten(v2) < vatten(v1) ? v2 : v1; }
      return null;
    },
    // Där Kristians fyra skepp ankrar vid lägret på Södermalm 1518: i slaget vid Brännkyrka (W._flottaStart) och på kartan medan man samlar (levande.js ankrar).
    sodermalmAnkar() {
      const so = W.sodermalm(); if (!so) return null; const b = so.best, px = -b.uz, pz = b.ux, a = Math.atan2(-b.ux, -b.uz) + Math.PI / 2, ut = [];
      for (let k = 0; k < 4; k++) ut.push({ x: so.w.x + b.ux * (0.6 + (k % 2) * 1.4) + px * (k - 1.5) * 1.9, z: so.w.z + b.uz * (0.6 + (k % 2) * 1.4) + pz * (k - 1.5) * 1.9, a });
      return ut;
    },
    // Sjövägen in till en ankarplats i ett smalt sund (Vädla vid Stockholm): Rike.seaXY går bara genom smala sund nära en hamn, och drog annars en rak linje över land
    // och staden. Här får skeppen gå genom allt salt vatten, också där det är smalt, men helst där det är djupt. Bara inom en ruta runt de två punkterna. null: ingen väg.
    _sjoIn(x0, z0, x1, z1) {
      const G = Geo.G, NX = Geo.NX, NZ = Geo.NZ, C = Geo.CELL, toI = x => Math.max(0, Math.min(NX - 1, Math.round((x + Geo.W / 2) / C))), toJ = z => Math.max(0, Math.min(NZ - 1, Math.round((z + Geo.H / 2) / C)));
      const si = toI(x0), sj = toJ(z0), ti = toI(x1), tj = toJ(z1), M = 45, i0 = Math.max(0, Math.min(si, ti) - M), i1 = Math.min(NX - 1, Math.max(si, ti) + M), j0 = Math.max(0, Math.min(sj, tj) - M), j1 = Math.min(NZ - 1, Math.max(sj, tj) + M), bw = i1 - i0 + 1, N = bw * (j1 - j0 + 1);
      const g = new Float32Array(N).fill(1e9), fr = new Int32Array(N).fill(-1), st = new Uint8Array(N), hp = [], hk = [], gk = (i, j) => (j - j0) * bw + (i - i0);
      const push = (f, k) => { let i = hp.length; hp.push(f); hk.push(k); while (i > 0) { const q = (i - 1) >> 1; if (hp[q] <= f) break; hp[i] = hp[q]; hk[i] = hk[q]; i = q; } hp[i] = f; hk[i] = k; };
      const pop = () => { const top = hk[0], f = hp.pop(), k = hk.pop(), n = hp.length; if (n) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && hp[c + 1] < hp[c]) c++; if (hp[c] >= f) break; hp[i] = hp[c]; hk[i] = hk[c]; i = c; } hp[i] = f; hk[i] = k; } return top; };
      const ok = (i, j) => { const k = j * NX + i; return G.sd[k] < -0.15 && G.fresh[k] < 0.5; }, cost = (i, j) => 1 + Math.max(0, 2.5 + G.sd[j * NX + i]) * 1.2;
      const a = gk(si, sj), b = gk(ti, tj); g[a] = 0; push(Math.hypot(si - ti, sj - tj), a); let hit = false;
      while (hp.length) { const k = pop(); if (st[k]) continue; st[k] = 1; if (k === b) { hit = true; break; } const i = k % bw + i0, j = Math.floor(k / bw) + j0;
        for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const ni = i + di, nj = j + dj; if ((!di && !dj) || ni < i0 || nj < j0 || ni > i1 || nj > j1) continue; const nk = gk(ni, nj); if (st[nk] || (!ok(ni, nj) && nk !== b)) continue;
          const ng = g[k] + (di && dj ? 1.414 : 1) * cost(ni, nj); if (ng < g[nk]) { g[nk] = ng; fr[nk] = k; push(ng + Math.hypot(ni - ti, nj - tj), nk); } } }
      if (!hit) return null; const pts = []; for (let k = b; k >= 0; k = fr[k]) { pts.push([-Geo.W / 2 + (k % bw + i0) * C, -Geo.H / 2 + (Math.floor(k / bw) + j0) * C]); if (k === a) break; } pts.reverse();
      if (pts.length < 3) return null; pts[0] = [x0, z0]; pts[pts.length - 1] = [x1, z1];
      const gles = [pts[0]]; for (let q = 3; q < pts.length - 2; q += 3) gles.push(pts[q]); gles.push(pts[pts.length - 1]); return Geo.smoothLine(gles, 0.45, 0);          // glesa ut och runda av, som Rike
    },
    // Brännkyrka 1518 (Johannes 2026-12-03): danskarna står inte på fältet från början. Hären tågar ut från lägret på Södermalm, där flottan ligger för ankar sedan
    // den kom på kartan (levande.js hDansk0), runt staden och ställer upp bakom sina försvarsverk vid Brännkyrka. Sedan kommer Sten Sture söderifrån längs landsvägen,
    // som i stegets text. Hur de tågade dit står inte i källorna: vägen runt muren är spelets. Samma klocka och samma tryck som landstigningen vid Vädla.
    _uppStart() {
      const a = G.s.aktivt; if (!vis.isVag || !vis.fi.length || !a || a.t > 0.05 || V.tyst) return;
      vis.land = { T: 0, upp: true }; vis.fi.forEach(m => { m.ang0 = m.ang; m.vis = false; }); a.lasa = 1; W._landGa(0, 0);
    },
    landKlar() { const l = vis && vis.land; if (!l || l.klar) return false; l.T = 99; if (l.upp) vis.isT = Math.max(vis.isT || 0, 60); return true; },          // ett tryck: alla står i led, och Sten Sture går ut
          // ett tryck: alla står i led, och Sten Sture går ut
    _landGa(dt, t) {
      const l = vis.land; if (!l || l.klar) return; l.T += dt; const T = l.T, a = G.s.aktivt, V0 = 3.6, DD = 3.5;
      if (l.upp) {          // hären tågar från lägret: samma ström som över isen vid Åsunden (W._overIsen), vis.isT går medan klockan står still
        let klar = true, hx = 0, hz = 0, nh = 0; vis.fi.forEach((m, i) => { m.x = m.bx; m.z = m.bz; W._overIsen(m, i, false); if (m.vis && m.x === m.bx && m.z === m.bz) { m.gar = false; m.ang = m.ang0; } else { klar = false; if (m.vis) { hx += m.x; hz += m.z; nh++; } } });
        if (vis.fana2) { const m0 = vis.fi[0]; vis.fana2.visible = !!(m0 && m0.vis); }
        const c = vis.isVag[0]; let fx = 0, fz = 0; vis.fi.forEach(m => { fx += m.bx / vis.fi.length; fz += m.bz / vis.fi.length; });
        if (!V.tyst) W._inledMal = nh ? { x: hx / nh, z: hz / nh + 0.6, d: 26 } : klar ? { x: fx, z: fz + 0.6, d: 24 } : { x: c[0], z: c[1] + 0.6, d: 26 };
        if (klar && l.slutT === undefined) l.slutT = T;
        if ((klar && T > l.slutT + 0.8) || T > 40) { l.klar = true; vis.isT = Math.max(vis.isT || 0, 60); vis.fi.forEach(m => { m.vis = true; m.x = m.bx; m.z = m.bz; m.gar = false; m.ang = m.ang0; }); if (vis.fana2) vis.fana2.visible = true; W._inledMal = null; if (a) a.lasa = 0; }
        return;
      }          // full fart som flottorna på kartan, och de saktar in de sista 3,5 enheterna
      let mx = 0, mz = 0, alla = true;
      l.skepp.forEach((o, k) => {          // skeppen seglar i kölvattnet på varandra och håller avstånd: ett skepp väntar hellre än går in i ett annat (Johannes 2026-11-29: allt solitt)
        if (T >= o.t0 && o.d < o.L) { const v = Math.max(0.3, V0 * Math.min(1, Math.sqrt(Math.max(0, o.L - o.d) / DD))), nd = Math.min(o.L, o.d + v * dt), e = R.along(o.p, nd);
          const narmar = l.skepp.some(q => q !== o && q.r < o.r && Math.hypot(q.s.position.x - e.x, q.s.position.z - e.z) < 1.6 && Math.hypot(q.s.position.x - e.x, q.s.position.z - e.z) < Math.hypot(q.s.position.x - o.s.position.x, q.s.position.z - o.s.position.z));
          if (!narmar || dt === 0) o.d = nd; }
        if (o.d >= o.L - 0.35 && o.kom < 0) o.kom = T; if (o.kom < 0) alla = false;
        const e = R.along(o.p, o.d), v = Math.max(0, Math.min(1, 1 - (o.L - o.d) / 2.5));          // de sista 2,5 enheterna vänder skeppet sidan mot stranden, som det ligger för ankar
        o.s.visible = T >= o.t0; o.s.position.set(e.x, 0.02 + Math.sin(t * 1.3 + k) * 0.03, e.z); o.s.rotation.y = e.ang + Math.atan2(Math.sin(o.ank - e.ang), Math.cos(o.ank - e.ang)) * v * v * (3 - 2 * v); o.s.rotation.z = Math.sin(t * 1.1 + k * 2) * 0.04;
        if (T >= o.t0) { mx += e.x; mz += e.z; } });
      const ns = l.skepp.filter(o => T >= o.t0).length || 1; mx /= ns; mz /= ns; if (alla && l.allaT === undefined) l.allaT = T;
      let klar = alla;
      vis.fi.forEach(m => { const g = m.land, o = g && l.skepp[g.k]; if (!g) return; if (o.kom < 0) { m.vis = false; klar = false; return; }          // männen kliver i land när deras skepp ligger stilla
        const t0 = o.kom - 0.2 + g.j * 0.15, L = Math.hypot(m.bx - g.sx, m.bz - g.sz), q = Math.max(0, Math.min(1, (T - t0) * 1.8 / Math.max(0.5, L)));
        m.vis = T >= t0; m.x = g.sx + (m.bx - g.sx) * q; m.z = g.sz + (m.bz - g.sz) * q; m.gar = m.vis && q < 1; m.ang = q < 1 ? Math.atan2(m.bx - g.sx, m.bz - g.sz) : m.ang0; if (q < 1) klar = false; });
      if (vis.fana2) { const m0 = vis.fi[0]; vis.fana2.visible = !!(m0 && m0.vis); }
      let fx = 0, fz = 0; vis.fi.forEach(m => { fx += m.bx / vis.fi.length; fz += m.bz / vis.fi.length; });
      const fram = l.allaT === undefined || T < l.allaT + 0.4;          // kameran följer flottan in, och sedan landstigningen
      if (!V.tyst) W._inledMal = fram ? { x: mx, z: mz + 0.6, d: 30 - 4 * Math.min(1, T / 6) } : { x: (fx + vis.hamn.x) / 2, z: (fz + vis.hamn.z) / 2 + 0.6, d: 23 };
      if (klar || T > 30) { l.klar = true; vis.fi.forEach(m => { m.vis = true; m.x = m.bx; m.z = m.bz; m.gar = false; m.ang = m.ang0; m.land = null; }); l.skepp.forEach(o => { o.s.visible = true; o.s.position.set(o.s.userData.p0[0], 0.02, o.s.userData.p0[1]); o.s.rotation.y = o.ank; });
        if (vis.fana2) vis.fana2.visible = true; W._inledMal = null; if (a) a.lasa = 0; }
    },
    // Efter slaget: de som lever går ner till stranden och ombord, sedan seglar skeppen ut.
    // Fiendens flotta kommer in och lägger till vid Södermalm, männen går i land till lägret. Visas en gång före slagets titelkort (main.js slagInled).
    // Åsunden 1520: danska hären väntar på land söder om sjön innan den går över isen (levande.js 'asundenS', vis.isVag i _slagPlats)
    asundenSyd() {
      if (W._asy) return W._asy; const M = Geo.place(13.385, 57.755), S2 = Geo.place(13.386, 57.722), l = Math.hypot(S2.x - M.x, S2.z - M.z) || 1, ux = (S2.x - M.x) / l, uz = (S2.z - M.z) / l;
      for (let d = 0; d < 20; d += 0.3) { const x = S2.x + ux * d, z = S2.z + uz * d; if (Geo.sdAt(x, z) > 0.9) return (W._asy = { x: x + ux * 0.8, z: z + uz * 0.8 }); }
      return (W._asy = { x: S2.x, z: S2.z });
    },
    // Södermalm: lägret (c, första fasta mark söder om staden mot Brännkyrka) och där skeppen ankrar (w, öppet vatten utåt). Används också av danska hären på kartan (levande.js).
    sodermalm() {
      if (W._sod) return W._sod; const st = R.P.stockholm, bk = R.P.brannkyrka; if (!st || !bk) return null; const L = Math.hypot(bk.x - st.x, bk.z - st.z) || 1, dx = (bk.x - st.x) / L, dz = (bk.z - st.z) / L, R0 = (tomt.stockholm ? tomt.stockholm.R : 8) + 1.5;
      const ank = (c, rMax) => {          // där skeppen ankrar nära lägret c: öppet vatten utåt, annars där sunden är så breda att alla fyra får plats
        const vatten = (x, z) => Geo.sdAt(x, z) < -0.9; let best = null;
        for (let r = 1.5; r <= Math.min(9, rMax) && !best; r += 0.5) for (let k = 0; k < 24 && !best; k++) { const a = k / 24 * 6.2832, ux = Math.sin(a), uz = Math.cos(a), wx = c.x + ux * r, wz = c.z + uz * r; if (!vatten(wx, wz)) continue; let fri = true; for (let q = 0.5; q <= 14 && fri; q += 0.7) fri = vatten(wx + ux * q, wz + uz * q); if (fri) best = { wx, wz, ux, uz, r }; }
        if (!best) {          // inget öppet hav nära (Stockholm vid Saltsjön sedan 2026-12-02): skeppen ankrar där sunden är så breda att alla fyra får plats på vattnet
          const salt = (x, z) => Geo.sdAt(x, z) < -0.1 && Geo.freshAt(x, z) < 0.3, plats = (wx, wz, ux, uz) => { for (let k = 0; k < 4; k++) if (!salt(wx + ux * (0.6 + (k % 2) * 1.4) - uz * (k - 1.5) * 1.9, wz + uz * (0.6 + (k % 2) * 1.4) + ux * (k - 1.5) * 1.9)) return false; return true; };
          for (let r = 1.5; r <= rMax && !best; r += 0.5) for (let k = 0; k < 24 && !best; k++) { const a = k / 24 * 6.2832, ux = Math.sin(a), uz = Math.cos(a), wx = c.x + ux * r, wz = c.z + uz * r; if (salt(wx, wz) && plats(wx, wz, ux, uz)) best = { wx, wz, ux, uz, r }; }
        }
        return best;
      };
      let c = null; for (let d = R0; d < R0 + 10 && !c; d += 0.6) { const x = st.x + dx * d, z = st.z + dz * d; if (Geo.sdAt(x, z) > 1.0) c = { x, z }; }
      let best = c && ank(c, 12);
      if (!best) {          // stora kartan (2026-12-03): staden ritas så stor att Södermalm ligger innanför muren och Brännkyrka vid muren. Lägret står då utanför muren på stadens södra sida, så nära Brännkyrka som går, där skeppen får plats i Saltsjön
        const a0 = Math.atan2(dx, dz), kand = [];
        for (let o = -1.6; o <= 1.6; o += 0.1) for (let d = R0; d <= R0 + 3; d += 0.5) { const x = st.x + Math.sin(a0 + o) * d, z = st.z + Math.cos(a0 + o) * d; if (Geo.sdAt(x, z) > 1.0) kand.push({ x, z, v: Math.hypot(x - bk.x, z - bk.z) }); }
        kand.sort((p, q) => p.v - q.v); for (const k of kand) { const b = ank(k, 7); if (b) { c = { x: k.x, z: k.z }; best = b; break; } }
      }
      if (!best) return null; return (W._sod = { c, best, w: { x: best.wx, z: best.wz } });
    },
    _flottaStart(u) {
      const so = W.sodermalm(); if (!so) return; const c = so.c, best = so.best; const f = vis.flIn = { c, w: { x: best.wx, z: best.wz }, ux: best.ux, uz: best.uz, strand: { x: c.x + best.ux * (best.r - 0.7), z: c.z + best.uz * (best.r - 0.7) }, t: -1, skepp: [], folk: [] };
      const ank = W.sodermalmAnkar(); for (let k = 0; k < 4; k++) { const s = V.skepp('danmark'); s.scale.setScalar(2.1); s.userData.ank = [ank[k].x, ank[k].z]; s.visible = false; scene.add(s); f.skepp.push(s); }          // samma platser som på kartan
      f.lager = lager(c, 8); f.lager.visible = false; scene.add(f.lager); vis.lagerM = (vis.lagerM || []).concat([f.lager]);
      if (u && u.flottaIn === 2) {          // flottan har redan kommit på kartan medan man samlade till steget (levande.js, Johannes 2026-12-01: "alla kommer med båten"): skeppen ligger för ankar vid lägret, och hären tågar från lägret ut till slagfältet under inledningen
        f.t = 11; f.skepp.forEach(s => { const a = s.userData.ank; s.visible = true; s.position.set(a[0], 0.02, a[1]); s.rotation.y = Math.atan2(-f.ux, -f.uz) + Math.PI / 2; }); f.lager.visible = true;
        const e = R.along(vis.pts, vis.stopS), sl = { x: e.x + Math.sin(e.ang) * 2.6, z: e.z + Math.cos(e.ang) * 2.6 }; vis.isVag = [[c.x, c.z], [c.x + (sl.x - c.x) * 0.4, c.z + (sl.z - c.z) * 0.4], [c.x + (sl.x - c.x) * 0.8, c.z + (sl.z - c.z) * 0.8]];
        const st = R.P.stockholm, Rm = (tomt.stockholm ? tomt.stockholm.R : 8) + 1.2, ac = Math.atan2(c.x - st.x, c.z - st.z), as = Math.atan2(sl.x - st.x, sl.z - st.z), rc = Math.hypot(c.x - st.x, c.z - st.z), rs = Math.hypot(sl.x - st.x, sl.z - st.z), da = Math.atan2(Math.sin(as - ac), Math.cos(as - ac));
        if (Math.min(rc, rs) * Math.cos(Math.abs(da) / 2) < Rm) { vis.isVag = []; for (let k = 0; k <= 5; k++) { const q = k / 6, a = ac + da * q, r = Math.max(Rm, rc + (rs - rc) * q); vis.isVag.push([st.x + Math.sin(a) * r, st.z + Math.cos(a) * r]); } }          // stora kartan: lägret ligger på andra sidan staden, så hären tågar runt muren och inte genom husen
      }
    },
    // Brännkyrka 1518 (u.verk): danskarna står bakom en befäst linje, med stenar till vänster och häckar till höger (sv. Wikipedia, Världens historia efter Werman).
    // Ett gärdes- och flätverk tvärs över fältet framför deras främsta led. Det vacklar när svenskarna hugger på det och ligger nere när leden har brustit (W._verkGa).
    _verkStart(e, g) {
      const fx = Math.sin(e.ang), fz = Math.cos(e.ang), sx = Math.cos(e.ang), sz = -Math.sin(e.ang), b = (vis.bredd || 8) * 0.32 / 2 + 0.3; vis.verk = [];
      for (let c = -b; c <= b + 0.01; c += 0.62) { const mb = new V.MB();
        for (const w of [-0.28, 0.28]) mb.box(w, 0, 0, 0.05, 0.42, 0.05, '#5a4630');
        for (const h of [0.1, 0.22, 0.34]) mb.box(0, h, 0, 0.62, 0.05, 0.04, '#7a5a38');
        mb.box(0.12, 0.02, 0.0, 0.05, 0.36, 0.035, '#6b4e30');
        const m = B.mesh(mb), x = e.x + fx * g + sx * c, z = e.z + fz * g + sz * c; m.position.set(x, Geo.groundAt(x, z), z); m.rotation.y = e.ang + Math.PI / 2; m.scale.setScalar(1.15); m.userData.y0 = m.position.y; m.userData.d = Math.random(); scene.add(m); vis.verk.push(m); }
      const st = new V.MB(); for (let k = 0; k < 7; k++) { const c = -b - 0.3 - (k % 3) * 0.22, d = (k * 0.37) % 0.5 - 0.2, r = 0.09 + (k % 3) * 0.04; st.box(sx * c + fx * d, 0, sz * c + fz * d, r * 1.6, r, r * 1.3, k % 2 ? '#8a8780' : '#76736c'); }
      const sm = B.mesh(st); sm.position.set(e.x + fx * g, Geo.groundAt(e.x, e.z), e.z + fz * g); scene.add(sm); vis.lagerM = (vis.lagerM || []).concat(vis.verk, [sm]);
    },
    _verkGa(a) { if (!vis.verk) return; const i = vis.verkI = Math.max(vis.verkI === undefined ? -1 : vis.verkI, a.mom ? a.mom.i : -1);
      vis.verk.forEach((m, k) => { const mal = i >= 2 ? 1.45 : i === 1 ? 0.12 + 0.18 * m.userData.d : 0; m.userData.l = (m.userData.l || 0) + (mal - (m.userData.l || 0)) * 0.08; m.rotation.x = m.userData.l * (k % 2 ? 1 : -1); m.rotation.z = (i === 1 ? Math.sin(performance.now() / 160 + k) * 0.04 : 0); }); },
    // Fältkanoner på fiendens flanker, riktade mot de egna. De skjuter medan en order om kanonerna gäller (W._kanonSkott).
    _kanonStart() {
      const e = R.along(vis.pts, vis.stopS), fx = Math.sin(e.ang), fz = Math.cos(e.ang), sx = Math.cos(e.ang), sz = -Math.sin(e.ang), b = (vis.bredd || 8) * 0.32 / 2 + 0.55; vis.kanoner = [];
      for (const sd of [-1, 1]) { const mb = new V.MB(); mb.box(0, 0.04, 0, 0.12, 0.07, 0.34, '#6b4a2e');
        for (const w of [-1, 1]) mb.push().move(w * 0.085, 0.075, -0.04).rotZ(Math.PI / 2).cyl(0, -0.015, 0, 0.075, 0.075, 0.03, 8, '#4e3624').pop();
        mb.push().move(0, 0.13, -0.08).rotX(Math.PI / 2 - 0.12).cyl(0, 0, 0, 0.038, 0.03, 0.44, 8, '#3b3d42').pop();
        const m = B.mesh(mb), x = e.x + fx * 2.3 + sx * sd * b, z = e.z + fz * 2.3 + sz * sd * b; m.position.set(x, Geo.groundAt(x, z), z); m.rotation.y = e.ang + Math.PI; m.scale.setScalar(1.8); scene.add(m); vis.lagerM = (vis.lagerM || []).concat([m]);
        vis.kanoner.push({ x: x - fx * 0.7, z: z - fz * 0.7, m }); }
    },
    // Åsunden: danskarna kommer i en ström över isen och går till sina platser i ledet. Klockan går från att inledningen börjar.
    _overIsen(m, i, klar) {
      if (klar && (vis.isT || 0) > 0.5) vis.isT = Math.max(vis.isT, 60);          // slaget har börjat: alla står på sina platser
      const T = vis.isT || 0, n = vis.fi.length || 1, start = (i / n) * 4, s = (T - start) * 2, v = vis.isVag, mal = [m.x, m.z], led = v.concat([mal]);
      if (s <= 0) { m.vis = false; return; } m.vis = true; let kvar = s;
      for (let k = 0; k + 1 < led.length; k++) { const a = led[k], b = led[k + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (kvar < L) { const q = kvar / L, sid = ((i % 3) - 1) * 0.22; const ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L; m.x = a[0] + (b[0] - a[0]) * q + uz * sid; m.z = a[1] + (b[1] - a[1]) * q - ux * sid; m.ang = Math.atan2(ux, uz); m.gar = true; m.strid = false; return; } kvar -= L; }
      if (vis.isKlar === undefined && i === n - 1) vis.isKlar = 1;
    },
    _kanonSkott(dt, a, u) {
      const o = a.mom && u.order[a.mom.i]; if (!vis.kanoner || a.lasa || !o || !/kanon/i.test(o.rad || '')) return; vis.kT = (vis.kT === undefined ? 0.3 : vis.kT) - dt; if (vis.kT > 0) return; vis.kT = 1.1 + Math.random() * 0.6;
      const k = vis.kanoner[(vis.kN = (vis.kN || 0) + 1) % vis.kanoner.length], fr = vis.enh.filter(q => q.fall < 0.3 && q.br < 4), t = fr[Math.floor(Math.random() * fr.length)]; if (!t) return;
      W._kula(k.x, Geo.groundAt(k.x, k.z) + 0.2, k.z, t.x, t.z, true); V.Ljud && V.Ljud.spela('kanon'); k.m.position.y -= 0.0; k.rek = 0.25;
    },
    flottaVisa(klar) { const f = vis && vis.flIn; if (!f || f.t >= 0) return false; f.t = 0; f.klar = klar; f.skepp.forEach(s => { s.visible = true; }); return true; },
    flottaKlar() { const f = vis && vis.flIn; if (f && f.t >= 0 && f.t < 11) f.t = 11; },
    _flottaGa(dt, t) {
      const f = vis.flIn; if (!f || f.t < 0) return; if (f.t < 11) f.t = Math.min(11, f.t + dt); const T = f.t, ez = x => x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
      const k = ez(Math.min(1, T / 6)), ut = 16 * (1 - k); f.skepp.forEach((s, i) => { const a = s.userData.ank; s.position.set(a[0] + f.ux * (ut + i * 0.8 * (1 - k)), 0.02 + Math.sin(t * 1.3 + i) * 0.03, a[1] + f.uz * (ut + i * 0.8 * (1 - k))); s.rotation.y = Math.atan2(-f.ux, -f.uz) + (Math.PI / 2) * Math.max(0, (k - 0.85) / 0.15); s.rotation.z = Math.sin(t * 1.1 + i * 2) * 0.04; });          // de seglar in och vänder bredsidan mot land
      if (T > 5.5 && !f.folk.length) for (let i = 0; i < 14; i++) { const m = Folk.add(f.strand.x, f.strand.z, 'dansk', { pike: i % 2 === 0 }); m.iSlag = 1; f.folk.push(m); }
      f.folk.forEach((m, i) => { const q = Math.max(0, Math.min(1, (T - 5.6 - i * 0.22) / 3.2)), a = i * 2.4, d = 0.8 + (i % 3) * 0.5, tx = f.c.x + Math.cos(a) * d, tz = f.c.z + Math.sin(a) * d * 0.8; m.x = f.strand.x + (tx - f.strand.x) * q; m.z = f.strand.z + (tz - f.strand.z) * q; m.vis = T > 5.6 + i * 0.22; m.gar = q > 0 && q < 1; m.ang = q < 1 ? Math.atan2(tx - f.strand.x, tz - f.strand.z) : Math.atan2(R.P.stockholm.x - m.x, R.P.stockholm.z - m.z); });
      if (T > 7) f.lager.visible = true;
      if (T < 11) { const sk = f.skepp[1], q = Math.max(0, Math.min(1, (T - 5) / 2.5)), x = sk.position.x + (f.c.x - sk.position.x) * q, z = sk.position.z + (f.c.z - sk.position.z) * q; W._inledMal = { x, z: z + 0.6, d: 30 - 6 * q }; }
      else if (f.klar) { const kl = f.klar; f.klar = null; f.skepp.forEach(s => { const a = s.userData.ank; s.position.set(a[0], 0.02, a[1]); }); f.folk.forEach(m => { m.vis = true; m.gar = false; }); f.lager.visible = true; W._inledMal = null; kl(); }
    },
    _tillSkepp(m, i, flyT) {
      const h = vis.hamn, k = Math.max(0, Math.min(1, (flyT - 0.4 - (i % 9) * 0.3) / 5.5)); if (m.sx === undefined) { m.sx = m.x; m.sz = m.z; }
      const tx = h.x + (i % 5 - 2) * 0.25 * -h.uz, tz = h.z + (i % 5 - 2) * 0.25 * h.ux; m.x = m.sx + (tx - m.sx) * k; m.z = m.sz + (tz - m.sz) * k; m.ang = Math.atan2(tx - m.sx, tz - m.sz); m.gar = k > 0 && k < 1; m.strid = false; m.vis = k < 1;
    },
    _skeppGa(flyT, t) {
      const h = vis.hamn, ut = Math.max(0, flyT - 7.5); vis.flSkepp.forEach((s, k) => { const u = s.userData, p = u.p0, d = ut * ut * 0.12 + ut * 0.5, w = Math.min(1, ut * 0.6); let x, z, mal;
        if (u.vag) { const b = R.along(u.vag, Math.max(0, u.s - d)); x = b.x; z = b.z; mal = b.ang + Math.PI; } else { x = p[0] + h.ux * d; z = p[1] + h.uz * d; mal = Math.atan2(h.ux, h.uz); }          // vag: tillbaka ut genom farleden de kom in genom
        const r0 = u.rot0 === undefined ? mal + Math.PI / 2 : u.rot0; s.position.set(x, 0.02 + Math.sin(t * 1.3 + k) * 0.03, z); s.rotation.y = mal + Math.atan2(Math.sin(r0 - mal), Math.cos(r0 - mal)) * (1 - w); s.rotation.z = Math.sin(t * 1.1 + k * 2) * 0.04; });
    },
    // Var husen står runt en plats: ett rutnät (0,25 i rutan) av allt i scenen som reser sig över marken (hus, kyrkor, borgar, murar), utom figurerna själva.
    _upptaget(cx, cz, R0) {
      const C = 0.25, ut = new Set(), b = new THREE.Box3(), v = new THREE.Vector3(), skip = new Set(), sc = Scene.scene || scene; sc.updateMatrixWorld(true);
      [V.Gustav && V.Gustav.g, V.Bud && V.Bud.g, vis && vis.fana, vis && vis.fana2].forEach(g => g && g.traverse && g.traverse(o => skip.add(o)));
      sc.traverse(o => {
        if (!o.isMesh || o.isInstancedMesh || skip.has(o) || !o.visible || !o.geometry || !o.geometry.attributes.position) return;
        b.setFromObject(o); if (b.isEmpty()) return; const r = Math.hypot(b.max.x - b.min.x, b.max.z - b.min.z) / 2, mx = (b.min.x + b.max.x) / 2, mz = (b.min.z + b.max.z) / 2;
        if (r > 9 || r < 0.12 || b.max.y - b.min.y < 0.3 || Math.hypot(mx - cx, mz - cz) > R0 + r) return;
        const pos = o.geometry.attributes.position, idx = o.geometry.index, N = idx ? idx.count : pos.count, P = [];
        for (let k = 0; k < N; k += 3) {          // varje triangel som står över marken fyller rutorna under sig
          let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, hog = false;
          for (let j = 0; j < 3; j++) { const i = idx ? idx.getX(k + j) : k + j; v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld); if (v.x < x0) x0 = v.x; if (v.x > x1) x1 = v.x; if (v.z < z0) z0 = v.z; if (v.z > z1) z1 = v.z; const gy = Geo.groundAt(v.x, v.z); if (v.y > gy + 0.2 && v.y < gy + 8) hog = true; }
          if (!hog || x1 - x0 > 4 || z1 - z0 > 4 || Math.hypot((x0 + x1) / 2 - cx, (z0 + z1) / 2 - cz) > R0) continue;
          for (let gx = Math.floor(x0 / C); gx <= Math.floor(x1 / C); gx++) for (let gz = Math.floor(z0 / C); gz <= Math.floor(z1 / C); gz++) ut.add(gx + ',' + gz);
        }
      });
      ut.C = C; return ut;
    },
    _ledigt(U, x, z, marg) { const C = U.C, g = Math.ceil((marg || 0) / C); const gx = Math.floor(x / C), gz = Math.floor(z / C); for (let a = -g; a <= g; a++) for (let c = -g; c <= g; c++) if (U.has((gx + a) + ',' + (gz + c))) return false; return true; },
    // Var längs vägen slaget ska stå: så nära målet som möjligt där varken de egna leden, gapet eller fiendens led står i ett hus. Svaret är sträckan längs vägen där de egnas främsta led stannar.
    // Isen på Åsunden under slaget 1520 (Johannes 2026-11-30: "Gör blå is med lite snödrev"): sjön är 2,4 km bred, men leden är ritade mycket
    // större, så isen målas bredare längs vägen danskarna kommer över isen (vis.isVag) och tas bort efter slaget. Träden där sjunker undan.
    _isBred(u) {
      if (!u.paIs || !vis || !vis.isVag) return; const v = vis.isVag.slice(1), Fs = V.Filmstad, P = World.Paint; if (!Fs || !P) return;          // första punkten är lägret på land
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; v.forEach(q => { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); z0 = Math.min(z0, q[1]); z1 = Math.max(z1, q[1]); });
      vis.isMark = Fs.sparaMark((x0 + x1) / 2, (z0 + z1) / 2, Math.max(x1 - x0, z1 - z0) / 2 + 3); P.river(v, 2.6); P.commit(); paintDirty = true;
      vis.isFri = v.map(q => [q[0], q[1], 1.9]); W.friExtra = (W.friExtra || []).concat(vis.isFri);
    },
    _slagPlats(u, pts, n, m) {
      W._U = null; const len = R.length(pts), s0 = Math.max(0, len - 0.9); if (!u.strid || u.slag === 'flotta') return s0;
      const end = R.along(pts, len), U = W._upptaget(end.x, end.z, 28); if (!U.size && !u.tillSkepp && !u.paIs) return s0; W._U = U; if (u.typ === 'overfall') return s0;          // överfallet har sin egen uppställning (_overfallStart)
      const bredd = vis.bredd || 8, wid = bredd * 0.32 / 2 + 0.3, bak = Math.ceil(n / bredd) * 0.4 + (vis.gustav ? 1.2 : 0.3), fram = m ? 2.2 + (u.strid === 'pilar' ? 0.6 : 0) + Math.ceil(m / bredd) * 0.4 + 0.3 : 0.6;
      const fritt = (x, z, ang) => { const fx = Math.sin(ang), fz = Math.cos(ang), sx = Math.cos(ang), sz = -Math.sin(ang); for (let f = -bak; f <= fram; f += 0.25) for (let l = -wid; l <= wid; l += 0.25) { const qx = x + fx * f + sx * l, qz = z + fz * f + sz * l; if (!W._ledigt(U, qx, qz, 0) || Geo.sdAt(qx, qz) <= 0.25) return false; } return true; };
      let bast = null;
      if (u.paIs) {          // Åsunden 1520: Stens här på norra stranden vid Bogesund med fronten mot sjön, danskarna kommer över isen söderifrån (Johannes 2026-11-30)
        const N = Geo.place(13.403, 57.799), M = Geo.place(13.385, 57.755), S2 = Geo.place(13.386, 57.722), sy = W.asundenSyd(), dl = Math.hypot(M.x - N.x, M.z - N.z) || 1, dx = (M.x - N.x) / dl, dz = (M.z - N.z) / dl;
        bast = { x: N.x - dx * 0.6, z: N.z - dz * 0.6, ang: Math.atan2(dx, dz) }; vis.isVag = [[sy.x, sy.z], [S2.x, S2.z], [M.x, M.z], [N.x + dx * 1.2, N.z + dz * 1.2]];          // från lägret på södra stranden, där hären väntade på kartan (levande.js 'asundenS')
      }
      if (u.tillSkepp) {          // fienden har gått i land från sina skepp: de står med stranden i ryggen och hären kommer inifrån land (Vädla 1517, Johannes 2026-11-30)
        const hav = (x, z) => Geo.sdAt(x, z) < -0.15 && Geo.freshAt(x, z) < 0.3;          // också ett smalt sund (Vädla vid Stockholm sedan 2026-12-02; förut bara öppet hav, sd < -0,9)
        for (let r = 0; r <= 14 && !bast; r += 0.5) for (let k = 0; k < (r ? 16 : 1) && !bast; k++) { const x = end.x + Math.sin(k * Math.PI / 8) * r, z = end.z + Math.cos(k * Math.PI / 8) * r;
          for (let j = 0; j < 24 && !bast; j++) { const ang = j * Math.PI / 12, fx = Math.sin(ang), fz = Math.cos(ang); let v = false; for (let d = fram + 0.8; d <= fram + 4 && !v; d += 0.4) v = hav(x + fx * d, z + fz * d); if (v && fritt(x, z, ang)) bast = { x, z, ang }; } }
      }
      if (!bast) { const e = R.along(pts, s0); if (fritt(e.x, e.z, e.ang)) return s0; }
      if (u.paIs && bast) { let kk = 0, bd = 1e9; pts.forEach((q, k) => { const d = Math.hypot(q[0] - bast.x, q[1] - bast.z); if (d < bd) { bd = d; kk = k; } }); const ny = pts.slice(0, Math.max(1, kk)).concat([[bast.x - Math.sin(bast.ang) * 0.8, bast.z - Math.cos(bast.ang) * 0.8], [bast.x, bast.z]]); vis.pts = ny; vis.len = R.length(ny); return vis.len; }          // vägen fram är fri: slaget står där det alltid stod
      // Annars ett fritt fält nära platsen, på den sida hären kommer ifrån, med fronten mot staden. Hären går dit sista biten.
      const inn = R.along(pts, Math.max(0, len - 3)), ax = inn.x - end.x, az = inn.z - end.z, a0 = Math.atan2(ax, az);
      for (let r = 1.5; r <= 20 && !bast; r += 0.5) for (let k = 0; k <= 12 && !bast; k++) for (const sg of k ? [1, -1] : [1]) {
        const a = a0 + sg * k * Math.PI / 12, x = end.x + Math.sin(a) * r, z = end.z + Math.cos(a) * r, ang = Math.atan2(end.x - x, end.z - z);
        if (fritt(x, z, ang)) { bast = { x, z, ang }; break; } }
      if (!bast) return s0;
      let kk = 0, bd = 1e9; pts.forEach((q, k) => { const d = Math.hypot(q[0] - bast.x, q[1] - bast.z); if (d < bd && W._ledigt(U, q[0], q[1], 0.3) && Math.hypot(q[0] - end.x, q[1] - end.z) > 1.2) { bd = d; kk = k; } });          // vägen lämnas innan den går in bland husen
      const ny = pts.slice(0, Math.max(1, kk + 1)).concat([[bast.x - Math.sin(bast.ang) * 0.8, bast.z - Math.cos(bast.ang) * 0.8], [bast.x, bast.z]]);
      vis.pts = ny; vis.len = R.length(ny); return vis.len;
    },
    // Vad leden gör under varje order (Johannes 2026-11-28: "gubbarna ska göra det som står på skärmen ... som en liten teater").
    // Ordet i ordern säger det: stå, anfalla, hålla emot, skjuta, driva på flykt, gå runt flanken, retirera, storma, bränna. Leden glider dit i lugn takt.
    // A = hur långt de egna har gått fram (1 = armlängd från fienden), B = hur långt fienden har gått fram, flyE/flyO = fienden/de egna går undan, sida = flanken.
    _verb(o) {
      const s = String((o && o.ord) || '').replace(/<br>/g, ' ').toLowerCase();
      if (!o || o.vanta || s === 'vänta') return 'vanta';
      if (/skjut|ladda/.test(s)) return 'skjut'; if (/bränn/.test(s)) return 'brann'; if (/retirera|rädda fanan/.test(s)) return 'retirera'; if (/samla/.test(s)) return 'samla';
      if (/håll/.test(s)) return o.mal === 'flank' ? 'hallflank' : 'hall'; if (/driv|följ efter|ta vagnarna/.test(s)) return 'driv'; if (/storma/.test(s)) return 'storm';
      if (/rikta/.test(s)) return 'rikta'; if (/låt dem gå/.test(s)) return 'ga'; if (/skona/.test(s)) return 'sta';
      if (/anfall|hugg|tåga|rid in|fotfolket/.test(s)) return o.mal === 'flank' ? 'flank' : 'fram';
      return 'sta';
    },
    _pose(dt, a, u, K0) {
      const P = G._plan(u), tb = a.t - a.dur * K0; let i = -1; for (let k = 0; k < P.mom.length; k++) if (tb >= P.mom[k].start) i = k;
      const samtal = u.typ === 'samtal', pil = u.strid === 'pilar';
      let v = i < 0 ? 'vanta' : W._verb(u.order[i]); if (v === 'vanta' || v === 'sta') { let k = i - 1; while (k >= 0 && ['vanta', 'sta'].indexOf(W._verb(u.order[k])) >= 0) k--; v = k >= 0 ? W._verb(u.order[k]) + '-sta' : 'vanta'; }          // en väntan efter en rörelse: de står kvar där de är
      const bas = v.replace('-sta', ''), stilla = v !== bas;
      const T = { vanta: [samtal ? -0.3 : -0.2, 0], fram: [1, 0.85], flank: [1, 0.85, 0, 0, 1], hall: [0.1, 1.7], hallflank: [0.1, 1.7, 0, 0, 0.6], skjut: [-0.2, 0.2], brann: [-0.3, 0], driv: [1.6, 0.85, 1], retirera: [0.2, 1.3, 0, 1], samla: [-0.1, 0.5], storm: [1.1, 0.7], rikta: [0.4, 0], ga: [-0.2, 0, 1], sta: [-0.2, 0] }[bas] || [-0.2, 0];
      if (samtal && bas !== 'ga') { T[0] = Math.min(T[0], 0.4); T[1] = 0; }          // i ett samtal går ingen in i den andra
      if (pil && !vis.overAlv && ['vanta', 'skjut'].indexOf(bas) >= 0) T[0] = -0.7;          // Brunnbäck: var sin strand tills de går över
      if (['fram', 'flank', 'driv', 'hall'].indexOf(bas) >= 0) vis.overAlv = true;
      const p = vis.ps || (vis.ps = { A: T[0], B: T[1], flyE: 0, flyO: 0, sida: 0 }), k = 1 - Math.exp(-dt * 1.3), fore = { A: p.A, B: p.B };
      p.A += (T[0] - p.A) * k; p.B += (T[1] - p.B) * k; p.flyE += ((T[2] || 0) - p.flyE) * k * (bas === 'ga' ? 0.4 : 1); p.flyO += ((T[3] || 0) - p.flyO) * k; p.sida += ((T[4] || 0) - p.sida) * k;
      p.verb = stilla ? '' : bas; p.narkamp = p.A + p.B > 1.5 && !samtal; p.rorlig = Math.abs(p.A - fore.A) + Math.abs(p.B - fore.B) > dt * 0.05 || p.flyE > 0.05 || p.flyO > 0.05;
      return p;
    },
    // Överfallet (Johannes 2026-11-28: "mycket förvirrande ... jag fatta inte vad som hände"). Fogdens män står utspridda i staden som vakter,
    // och de sista står samlade vid gården (u.gardNamn, fogden eller hövitsmannen). Dalkarlarna stannar utanför. Man trycker på en vakt:
    // två dalkarlar springer dit, och när de är framme sätter sig vakten ner, tagen. Sedan gården, och vid Kopparberget skattkistan.
    _overfallStart(u, pts) {
      const e0 = R.along(pts, vis.len), fx = Math.sin(e0.ang), fz = Math.cos(e0.ang), sx = Math.cos(e0.ang), sz = -Math.sin(e0.ang), n = vis.fi.length, ng = Math.max(2, Math.round(n / 4));
      const e = { x: e0.x - fx * 1.7, z: e0.z - fz * 1.7, ang: e0.ang };          // i utkanten av staden, inte mitt i gruvan eller husen
      const gx = e.x + sx * 1.5 + fx * 0.3, gz = e.z + sz * 1.5 + fz * 0.3; vis.of = { x: e.x, z: e.z, gx, gz, ex: e0.x, ez: e0.z };
      vis.fi.forEach((m, k) => {
        if (k >= n - ng) { const j = k - (n - ng), a = j / ng * 6.283; m.bx = gx + Math.cos(a) * 0.22; m.bz = gz + Math.sin(a) * 0.22; m.gard = 1; }          // gården: tätt ihop
        else { const t = (k + 0.5) / (n - ng), a = -1.25 + t * 1.9 + (k % 2 ? 0.1 : -0.1), r = 0.8 + (k % 3) * 0.3; m.bx = e.x + (fx * Math.cos(a) + sx * Math.sin(a)) * r; m.bz = e.z + (fz * Math.cos(a) + sz * Math.sin(a)) * r; }          // vakterna: utspridda runt staden, inte på den sida dalkarlarna kommer från
        if (W._U && !W._ledigt(W._U, m.bx, m.bz, 0.15)) { let ok = false; for (let r = 0.25; r < 2.5 && !ok; r += 0.25) for (let a = 0; a < 6.28 && !ok; a += 0.5) { const x = m.bx + Math.cos(a) * r, z = m.bz + Math.sin(a) * r; if (W._ledigt(W._U, x, z, 0.15)) { m.bx = x; m.bz = z; ok = true; } } }          // ingen vakt står i ett hus
        m.x = m.bx; m.z = m.bz; m.ang = Math.atan2(m.bx - e.x, m.bz - e.z) + Math.PI + (k % 3 - 1) * 0.6; m.ang0 = m.ang; m.pike = false;
      });
      if ((u.order || []).some(o => /skatt/i.test(o.ord || ''))) {          // skattkistan i gården
        const g = new THREE.Group(), tra = new THREE.MeshLambertMaterial({ color: 0x6b4423 }), jarn = new THREE.MeshLambertMaterial({ color: 0x3a3a3a }), guld = new THREE.MeshLambertMaterial({ color: 0xe8c040, emissive: 0x403000 });
        const b = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.16, 0.2), tra); b.position.y = 0.08; const l = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.05, 0.21), jarn); l.position.y = 0.18; const m = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.04, 0.14), guld); m.position.y = 0.21;
        g.add(b, l, m); const kx = gx + fx * 0.5, kz = gz + fz * 0.5; g.position.set(kx, Geo.groundAt(kx, kz), kz); g.rotation.y = e.ang; g.scale.setScalar(1.3); scene.add(g); vis.kista = g; vis.kistaN = 0; vis.lagerM = (vis.lagerM || []).concat([g]);
      }
    },
    // Ett tryck i överfallet: två lediga dalkarlar springer till vakten man tryckte på (eller till gården, eller kistan)
    _overfallTryck(o, mal) {
      const ord = String((o && o.ord) || ''), kista = /skatt/i.test(ord) && vis.kista, lediga = vis.enh.filter(e => !e.jakt && !e.vakt && !e.hem && e.vis !== false);
      if (kista) { const k = vis.kista.position, e = lediga.sort((a, b) => Math.hypot(a.x - k.x, a.z - k.z) - Math.hypot(b.x - k.x, b.z - k.z))[0]; if (e) { e.jakt = { kista: 1 }; e.jx = e.x; e.jz = e.z; } V.Ljud && V.Ljud.spela('steg'); return; }
      const kand = vis.fi.filter(q => !q.bunden && !q.mal && (o && o.mal === 'bak' ? q.gard : !q.gard)), m = mal && !mal.bunden && !mal.mal ? mal : kand.sort((a, b) => Math.hypot(a.x - vis.of.x, a.z - vis.of.z) - Math.hypot(b.x - vis.of.x, b.z - vis.of.z))[0]; if (!m) return;          // utan träff (knappen, provet): den närmaste som är kvar
      m.mal = 1; m.ang = Math.atan2(vis.of.x - m.x, vis.of.z - m.z) + Math.PI; W._blink(m); W._aj(m, false); V.Ljud && V.Ljud.spela('oj');          // han ser dem komma och rycker till Fx.damm(m.x, Geo.groundAt(m.x, m.z) + 0.05, m.z, 2);          // den man tryckte på blinkar till
      lediga.sort((a, b) => Math.hypot(a.x - m.x, a.z - m.z) - Math.hypot(b.x - m.x, b.z - m.z)).slice(0, 2).forEach((e, k) => { e.jakt = { m, k }; e.jx = e.x; e.jz = e.z; });
      V.Ljud && V.Ljud.spela('steg');
    },
    _blink(m) { if (m._c) return; m._c = [m.col, m.col2]; m.col = '#ffffff'; m.col2 = '#ffe9a8'; setTimeout(() => { if (m._c) { m.col = m._c[0]; m.col2 = m._c[1]; m._c = null; } }, 220); },
    // Överfallets rader i bild: vid "Ta vakterna" går dalkarlarna in bland husen, vid "Rid in" de främsta och vid "Fotfolket in" resten,
    // och vid en order mot gården (mal 'bak') går en grupp dit. Var och en får en egen plats där inget hus står.
    _ofFas(a, u, K0) {
      const P = G._plan(u), tb = a.t - a.dur * K0; let i = -1; for (let k = 0; k < P.mom.length; k++) if (tb >= P.mom[k].start) i = k;
      if (vis.ofFas === i) return; vis.ofFas = i; const n = vis.enh.length, o = vis.of, omr = [];
      for (let k = 0; k <= i; k++) { const q = u.order[k], s = String(q.ord || '').toLowerCase(); if (q.vanta) continue;
        if (/rid in/.test(s)) { omr[0] = Math.max(omr[0] || 0, 0.35); omr.inne = 1; } else if (/fotfolket/.test(s)) { omr[0] = 0.85; omr.inne = 1; } else omr[0] = Math.max(omr[0] || 0, 0.6);          // "in i staden": till stadens mitt
        if (q.mal === 'bak') omr[1] = 0.25; }
      const plats = (cx, cz, R0, k, cnt) => { const a0 = k * 2.399, r = R0 * Math.sqrt((k + 0.5) / cnt); let x = cx + Math.cos(a0) * r, z = cz + Math.sin(a0) * r;
        if (W._U && !W._ledigt(W._U, x, z, 0.1)) for (let rr = 0.2; rr < 2; rr += 0.2) { const b = a0 + rr * 3, nx = x + Math.cos(b) * rr, nz = z + Math.sin(b) * rr; if (W._ledigt(W._U, nx, nz, 0.1)) { x = nx; z = nz; break; } } return { x, z }; };
      const n0 = Math.round((omr[0] || 0) * n), n1 = Math.round((omr[1] || 0) * n); let k0 = 0;
      vis.enh.forEach((e, k) => { if (k < n1) e.inneP = plats(o.gx, o.gz, 0.55, k, n1); else if (k < n1 + n0) { e.inneP = omr.inne ? plats(o.ex, o.ez, 1.2, k0++, n0) : plats(o.x, o.z, 1.0, k0++, n0); } });
    },
    _overfall(dt, t, a, u) {
      const Gu = V.Gustav, f = Math.min(1, a.t / a.dur), K0 = a.k0 || G.KAMP, gf = Math.min(1, f / K0), kamp = f > K0, P = G._plan(u), pt = a.t - a.dur * K0, slut = kamp ? Math.max(0, Math.min(1, (pt - P.slut + 2) / 4)) : 0;
      const DR = 0.4, DK = 0.32, dist = Math.max(0, vis.len - 4.4) * gf, lead = R.along(vis.pts, dist), fx = Math.sin(lead.ang), fz = Math.cos(lead.ang), o = vis.of, gy = (x, z) => Geo.groundAt(x, z);
      vis.ram = { sx: Math.cos(lead.ang), sz: -Math.sin(lead.ang) };
      if (kamp) { W._folj((lead.x + o.x) / 2, (lead.z + o.z) / 2 + 0.4, 19); if (!vis.iSlag) { vis.iSlag = true; W.foljUppdraget(); } } else W._folj(lead.x, lead.z, 30);          // kameran ser både dalkarlarna och staden
      const bak0 = vis.gustav ? 0.95 : 0;
      if (vis.gustav) { Gu.slass = 0; Gu.stupad = false; Gu.place(lead.x - fx * 0.2 - Math.cos(lead.ang) * 1.0, lead.z - fz * 0.2 + Math.sin(lead.ang) * 1.0, lead.ang, gf < 1 ? 0.9 : 0, t, dt, false, false); }
      const flytta = (e, tx, tz, v) => { const dx = tx - e.jx, dz = tz - e.jz, d = Math.hypot(dx, dz), s = Math.min(d, v * dt); if (d > 1e-4) { e.jx += dx / d * s; e.jz += dz / d * s; e.ang = Math.atan2(dx, dz); } return d; };
      if (kamp) W._ofFas(a, u, K0);
      vis.kramN = (vis.kramN || 0) + 1; const MK = vis.marschK = Math.min(vis.kol || 4, 4);          // på vägen går hären fyra i bredd, led efter led (Johannes 2026-11-29: "de ska hålla sig på vägen"). I slaget ställer de upp sig på bredden
      vis.enh.forEach((e, i) => {
        const mr = Math.floor(i / MK), mk = i % MK - (MK - 1) / 2, d0 = dist - mr * DR - bak0, back = W._langs(d0), kk = mk * DK * W._kram(back, mr, dt, DK); let x = back.x + Math.cos(back.ang) * kk, z = back.z - Math.sin(back.ang) * kk; e.ang = back.ang; e.gar = gf < 1; e.strid = false;
        e.vis = d0 > -0.25 || kamp;
        if (e.inneP) { if (e.ix === undefined) { e.ix = x; e.iz = z; } const dx = e.inneP.x - e.ix, dz = e.inneP.z - e.iz, d = Math.hypot(dx, dz);          // de går in i staden när raden säger det, framåtböjda (de ska överraska)
          if (d > 0.04) { const st = Math.min(d, 1.3 * dt); e.ix += dx / d * st; e.iz += dz / d * st; e.ang = Math.atan2(dx, dz); e.gar = true; e.lean = 0.3; } else { e.lean = 0; e.ang = Math.atan2(o.x - e.ix, o.z - e.iz); }
          x = e.ix; z = e.iz; }
        if (e.jakt) { const j = e.jakt; let tx, tz; if (j.kista) { tx = vis.kista.position.x; tz = vis.kista.position.z; } else { const ux = x - j.m.x, uz = z - j.m.z, ud = Math.hypot(ux, uz) || 1; tx = j.m.x + ux / ud * 0.2 + (j.k ? 0.12 : -0.12) * uz / ud; tz = j.m.z + uz / ud * 0.2 - (j.k ? 0.12 : -0.12) * ux / ud; }
          e.gar = true; e.lean = j.kista ? 0 : 0.35; if (flytta(e, tx, tz, j.kista ? 2.0 : 1.5) < 0.05) { e.lean = 0;          // de smyger fram, framåtböjda
            if (j.kista) { vis.kistaN++; const k = vis.kista; Fx.guld(k.position.x, gy(k.position.x, k.position.z) + 0.3, k.position.z, 12, 0.3); V.Ljud && V.Ljud.spela('kop'); k.scale.setScalar(Math.max(0.35, 1.3 - vis.kistaN * 0.08)); e.jakt = null; e.hem = 1; e.bar = 1; }          // han bär skatt tillbaka
            else { if (!j.m.bunden) { j.m.bunden = 1; W._blink(j.m); W._aj(j.m, false); V.Ljud && (V.Ljud.spela('aj'), V.Ljud.spela('svard')); Fx.damm(j.m.x, gy(j.m.x, j.m.z) + 0.05, j.m.z, 4); const bk = Math.ceil(vis.enh.length / (vis.bredd || 6)) * 0.4 + 0.9 + (vis.fangar = (vis.fangar || 0) + 1) % 3 * 0.3, sd = ((vis.fangar % 7) - 3) * 0.28; j.m.fange = { x: lead.x - fx * bk + Math.cos(lead.ang) * sd, z: lead.z - fz * bk - Math.sin(lead.ang) * sd }; j.m.px = j.m.x; j.m.pz = j.m.z; }          // tagen: han förs bort bakom dalkarlarna
              e.jakt = null; e.hem = 1; } }
          x = e.jx; z = e.jz; }
        else if (e.hem) { e.gar = true; if (e.inneP) { x = e.inneP.x; z = e.inneP.z; e.ix = x; e.iz = z; } if (flytta(e, x, z, 2.0) < 0.06) { e.hem = 0; if (e.bar) { Fx.guld(x, gy(x, z) + 0.35, z, 6, 0.2); e.bar = 0; } } else { x = e.jx; z = e.jz; } }
        else if (e.vakt) { x = e.vakt.x; z = e.vakt.z; e.ang = e.vakt.ang; }
        e.x = x; e.z = z;
      });
      if (vis.fana) { const e0 = vis.enh[0]; vis.fana.position.set(e0.x, gy(e0.x, e0.z) + 0.1, e0.z); }
      vis.fi.forEach((m, i) => {
        if (m.bunden) { m.strid = false; const f = m.fange; if (f && !m.framme) { const dx = f.x - m.px, dz = f.z - m.pz, d = Math.hypot(dx, dz), st = Math.min(d, 1.2 * dt); if (d < 0.05) m.framme = 1; else { m.px += dx / d * st; m.pz += dz / d * st; m.ang = Math.atan2(dx, dz); } m.x = m.px; m.z = m.pz; m.gar = true; m.lean = 0.15; W._ajSteg(m, dt, 0, 0); return; }
          if (f) { m.x = m.px; m.z = m.pz; } else { m.x = m.bx; m.z = m.bz; } m.gar = false; if (m.aj > 0) W._ajSteg(m, dt, 0, 0); else m.lean = Math.min(0.75, m.lean + dt * 3); return; }          // tagen: han går bort bakom dalkarlarna och sätter sig där
        if (slut > 0) { const ux = m.bx - o.x, uz = m.bz - o.z, ud = Math.hypot(ux, uz) || 1, s = slut * 3; m.x = m.bx + ux / ud * s; m.z = m.bz + uz / ud * s; m.ang = Math.atan2(ux, uz); m.gar = true; return; }          // de som inte togs flyr
        m.x = m.bx; m.z = m.bz; m.gar = false; m.strid = false; if (!m.mal) m.ang = m.ang0 + Math.sin(t * 0.4 + m.fas) * 0.5; else m.ang = Math.atan2(vis.of.x - m.x, vis.of.z - m.z) + Math.PI; W._ajSteg(m, dt, 0, 0);          // vakterna står och ser sig omkring
      });
    },
    _lugn(dt, a) { const m = a && a.lasa ? 1 : 0; vis.lugn = vis.lugn === undefined ? m : vis.lugn + (m - vis.lugn) * Math.min(1, dt * 1.5); return vis.lugn < 0.01 ? 0 : vis.lugn; },          // 1 medan inledningen före slaget läses: härarna står stilla
    // Närstriden: medan leden är inne i varandra faller män i främsta ledet, på båda sidor. Hur det väger följer stapeln (a.lage), så ett slag som går dåligt kostar fler egna.
    _narstrid(dt, a, u, ps, fred, flykt, vinst, forlust) {
      if (fred || a.lasa || !ps.narkamp || flykt > 0.05 || vinst > 0.2) return;
      vis.dodT = (vis.dodT === undefined ? 1.2 : vis.dodT) - dt; if (vis.dodT > 0) return; vis.dodT = 0.3 + Math.random() * 0.45;          // fler faller (Johannes 2026-12-02: "ofta dör ju över hälften men visuellt ser man inte det")
      const gy = (x, z) => Geo.groundAt(x, z), Lj = V.Ljud, lage = a.lage === undefined ? 0.5 : a.lage;
      const eg = vis.enh.filter(e => e.br < 2 && e.fall < 0.3 && !e.stupar && !e.sparad && e.vis !== false), fi = vis.fi.filter(m => m.br < 2 && !m.dod && !m.bunden && !m.gett && m.fall < 0.3);
      const egDoda = vis.enh.filter(e => e.stupar).length, fiDoda = vis.fi.filter(m => m.dod).length;
      const egenOk = eg.length > 2 && egDoda < vis.enh.length * (forlust ? 0.62 : 0.3), fiOk = fi.length > 2 && fiDoda < vis.fi.length * (forlust ? 0.25 : 0.62);          // den som förlorar tappar mer än hälften, den som vinner också många (gestaltning: källorna ger inga andelar)          // det ska finnas kvar att trycka på
      const egen = egenOk && (!fiOk || (forlust ? egDoda / Math.max(1, vis.enh.length) < fiDoda / vis.fi.length * 1.4 + 0.04 || Math.random() < 0.6 : egDoda / Math.max(1, vis.enh.length) < fiDoda / vis.fi.length * 0.6 && Math.random() < 0.6 * Math.max(0.25, 1 - (vis.tapK || 0) / Math.max(1, vis.fi.length * 0.35))));          // varje dansk du fäller är en som inte hugger ner någon av dina          // i ett slag som förlorades faller de egna alltid fortare än fienden, hur mycket man än trycker, och i ett som vanns tvärtom (Johannes 2026-12-01: stapeln ska inte visa vinst som sen vänder)
      if (egen) { const e = eg[Math.floor(Math.random() * eg.length)]; e.stupar = 1; W._blink(e); Fx.damm(e.x, gy(e.x, e.z) + 0.05, e.z, 5); }
      else if (fiOk) { const m = fi[Math.floor(Math.random() * fi.length)]; m.dod = 1; m.fall = 0; m.vant = 1; W._blink(m); W._aj(m, true); Fx.damm(m.x, gy(m.x, m.z) + 0.05, m.z, 5); }
      else return;
      if (Lj) { Lj.spela('svard'); setTimeout(() => Lj.spela('fall'), 380); }
    },
    _tag0(dt, t, a, u) {
      if (u.typ === 'overfall' && vis.of) return W._overfall(dt, t, a, u);
      const lu = W._lugn(dt, a); if (vis.flIn) W._flottaGa(dt, t); if (vis.land && !vis.land.klar) W._landGa(dt, t); if (vis.isVag && (a.lasa || a.t > a.dur * (a.k0 || G.KAMP))) vis.isT = (vis.isT || 0) + dt;
      const Gu = V.Gustav, f = Math.min(1, a.t / a.dur), strid = !!u.strid, K0 = a.k0 || G.KAMP, gf = strid ? Math.min(1, f / K0) : f, kamp = strid && f > K0, kf = strid ? Math.max(0, (f - K0) / (1 - K0)) : 0, forlust = u.strid === 'nederlag';
      // utan slag stannar täten en femtedel av vägen före målet, högst 1,8: på korta vägar (Stockholm–Stäket 3,6) gick den förut bara halva vägen och de bakre leden syntes knappt (2026-11-29)
      const DR = 0.4, DK = 0.32, stopp = strid ? 0.9 : Math.min(1.8, vis.len * 0.2), dist = (vis.stopS !== undefined && strid ? vis.stopS : Math.max(0, vis.len - stopp)) * gf, lead = R.along(vis.pts, dist), fx = Math.sin(lead.ang), fz = Math.cos(lead.ang), sx = Math.cos(lead.ang), sz = -Math.sin(lead.ang);
      vis.ram = { sx, sz };          // åt vilket håll leden står (för ringen på slagfältet)
      // leden går varandra till mötes tills det är en knapp armlängd emellan (2,2 mellan dem från början, 1,85 går de)
      const typ = u.typ, fred = typ === 'samtal' || typ === 'overfall';
      const ps = kamp && u.order ? W._pose(dt, a, u, K0) : { A: 1, B: 0.85, flyE: 0, flyO: 0, sida: 0, verb: '' };          // vad leden gör just nu, efter orderns rad (Johannes 2026-11-28: "gubbarna ska göra det som står")
      if (kamp) vis.utL = Math.min(1, (vis.utL || 0) + dt / (a.lasa ? 3.5 : 1.5));          // under inledningen ställer hären upp sig i stridsordning, och är den inte klar när slaget börjar gör den det genast (annars ser hären ut som en lång kolonn, dubbelt så stor som fienden)
      const in0 = Math.min(1, kf / 0.3), A = in0 * ps.A + (vis.stot > 0 ? 0.12 : 0.35) * (vis.stot || 0), Bf = in0 * ps.B, ut = kamp ? Math.max(Geo.smooth(0, 0.22, kf), Geo.smooth(0, 1, vis.utL || 0)) : 0, P = u.order ? G._plan(u) : null, pt = a.t - a.dur * K0, flykt = forlust ? (P ? (a.kula ? Math.min(1, (vis.kulaT = (vis.kulaT || 0) + dt) / 7) : Math.max(0, Math.min(1, (pt - P.slut) / 5))) : Math.max(0, (kf - 0.45) / 0.55)) : 0, vinst = !forlust ? (P ? Math.max(0, Math.min(1, (pt - P.slut + 3) / 5)) : Math.max(0, (kf - 0.6) / 0.4)) : 0;
      { const ae = vis.enh.length ? vis.enh.filter(e => e.fall < 0.3 && !e.stupar).length / vis.enh.length : 1, af = vis.fi.length ? vis.fi.filter(m => !m.dod && !m.bunden && !m.gett && m.fall < 0.3).length / vis.fi.length : 1, le = 1 - ae * (1 - 0.9 * flykt), lf = 1 - af * (1 - 0.9 * vinst), mal = (lf + 0.04) / (lf + le + 0.08);
        if (u.order && !u.belagring && vis.enh.length) a.kvar = ae; vis.stapel = vis.stapel === undefined ? mal : vis.stapel + (mal - vis.stapel) * Math.min(1, dt * 2.5); }          // stapeln: vilken sida som har förlorat störst del av sina män, samma män som man ser falla (och den sida som flyr har förlorat fältet) (Johannes 2026-12-01: "äkta feedback", ingen 95 % som sen vänder)
      const flyT = vis.hamn && P ? pt - P.slut + 3 : -1;          // sekunder sedan fienden började vika (Vädla: mot skeppen)
      if (kamp) { vis.kampT = (vis.kampT || 0) + dt; const st = vis.bredd > 14, d = (vinst > 0.3 || flykt > 0.3) ? (st ? 32 : 26) : vis.kampT < 4 ? (st ? 20 : 18) : (st ? 22 : 20);          // nära när leden möts, högt över fältet när det är avgjort (förut 11 och 14: för inzoomat, Johannes 2026-11-28)
        W._folj(lead.x + fx * 1.1, lead.z + fz * 1.1 + 0.4, d); if (!vis.iSlag) { vis.iSlag = true; W.foljUppdraget(); } } else W._folj(lead.x, lead.z, 30);
      if (vis.hamn && kamp && flyT > 1) { const sk = vis.flSkepp[1] || vis.flSkepp[0], k = Math.max(0, Math.min(1, (flyT - 6) / 3)), hx = (lead.x + vis.hamn.x) / 2, hz = (lead.z + vis.hamn.z) / 2; W._folj(hx + (sk.position.x - hx) * k, hz + (sk.position.z - hz) * k + 0.4, 30); }          // kameran följer dem ner till skeppen och ut
      if (vis.flSkepp && !(vis.land && !vis.land.klar)) W._skeppGa(flyT, t); if (vis.verk) W._verkGa(a);
      if (vis.gustav) { const hf = kamp ? A - 0.55 - (a.kula ? 3.2 * Math.max(0, flykt - 0.15) : flykt * 2) : 0; Gu.slass = kamp && !fred && ps.narkamp && !flykt && !a.kula ? 1 : 0; const trf = !!a.kula && vis.kulaNed !== false; Gu.stupad = trf; Gu.place(lead.x + fx * hf, lead.z + fz * hf, lead.ang, gf < 1 ? (strid ? 0.9 : 0.35) : 0, t, dt, false, trf); }          // utan slag rider han i skritt framför männen (Johannes 2026-11-29: "gör så att han går lugnt dit, och har med sig mannar")
      if (u.rader && kamp) { const nr = Math.min(u.rader.length - 1, Math.floor(kf * u.rader.length)); if (vis.radNr !== nr) { vis.radNr = nr; if (!V.tyst) V.UI.text(u.rader[nr], 4.5); } }          // ett slag där du inte är med: raderna säger vad som händer
      const bak0 = vis.gustav ? 0.95 : 0;
      vis.kramN = (vis.kramN || 0) + 1; const MK = vis.marschK = Math.min(vis.kol || 4, 4);          // på vägen går hären fyra i bredd, led efter led (Johannes 2026-11-29: "de ska hålla sig på vägen"). I slaget ställer de upp sig på bredden
      vis.enh.forEach((e, i) => {
        const mr = Math.floor(i / MK), mk = i % MK - (MK - 1) / 2, d0 = dist - mr * DR - bak0, back = W._langs(d0), kk = mk * DK * W._kram(back, mr, dt, DK); let x = back.x + Math.cos(back.ang) * kk, z = back.z - Math.sin(back.ang) * kk, ang = back.ang;
        e.vis = d0 > -0.25 || kamp;          // de kommer fram led för led, inte i en hög
        if (!strid && vis.len < 2.5) { x = lead.x - fx * (bak0 + 0.2 + e.br * DR) + sx * e.bk * DK; z = lead.z - fz * (bak0 + 0.2 + e.br * DR) + sz * e.bk * DK; ang = lead.ang; e.vis = true; }          // kort väg (Stockholm–Stäket): männen går i led bakom honom hela vägen, annars syns de knappt (Johannes 2026-11-29: "har med sig mannar")
        if (kamp) {
          const fg = e.bk > (vis.bredd - 1) / 2 - vis.bredd / 3 ? ps.sida : 0, j = Math.sin(t * 11 + e.fas) * (e.br < 2 ? 0.05 : 0.015) * (1 - lu), fl = flykt * (2.5 + (i % 5) * 0.5 + (e.sparad ? 1.5 : 0)) + ps.flyO * (2.2 + (i % 5) * 0.3), fram = A + j - e.br * DR - fl + fg * 1.1, bx = lead.x + fx * fram + sx * (e.bk * DK + fg * 1.0), bz = lead.z + fz * fram + sz * (e.bk * DK + fg * 1.0);          // flanken: högra tredjedelen svänger runt fiendens sida
          x += (bx - x) * ut; z += (bz - z) * ut; ang = (flykt > 0.05 || ps.flyO > 0.3) && e.fall < 0.3 ? lead.ang + Math.PI : lead.ang;
          if (e.typ === 'bage' && !e.pike && e.br < 3) e.vapen = 'svard';          // i de främsta leden slåss bågskyttarna med svärd, rakt fram
          if (e.stupar) e.fall = Math.min(1, e.fall + dt * 2.5);          // fälld i närstriden
          if (forlust && !e.sparad && i % 3 === 0 && kf > 0.3 + (i % 9) * 0.05) e.fall = Math.min(1, e.fall + dt * 3);          // de som räddas (tryck på ringen vid de egna) faller inte
          if (e.fall > 0.3) { if (e.lx === undefined) { e.lx = e.x; e.lz = e.z; } x = e.lx; z = e.lz; }          // den som har fallit blir liggande där han föll
        }
        e.x = x; e.z = z; e.ang = ang; e.gar = e.fall < 0.3 && (gf < 1 || (kamp && (ut < 1 || flykt > 0 || ps.rorlig))); e.strid = kamp && !fred && ut > 0.8 && e.br < 3 && e.fall < 0.3 && !flykt && ps.narkamp;
        if (lu) { e.gar = e.gar && (lu < 0.5 || (ut > 0.01 && ut < 0.99)); e.strid = false; e.ang += Math.sin(t * 0.5 + e.fas) * 0.12 * lu; }          // i inledningen: still, ser sig lite omkring
      });
      if (strid && gf > 0.6) { const r = (vis.bredd || 8) * 0.32 * 0.5 + 3.2; V.slagZon = { x: lead.x + fx * 1.1, z: lead.z + fz * 1.1, r2: r * r }; vis.enh.forEach(e => { e.iSlag = 1; }); vis.fi.forEach(m => { m.iSlag = 1; }); } else V.slagZon = null;          // slagfältet: här syns bara de som slåss
      if (vis.fana) { const e0 = vis.enh[0]; vis.fana.position.set(e0.x, Geo.groundAt(e0.x, e0.z) + 0.1, e0.z); }
      if (vis.isVag && !vis.land && !kamp) { vis.fi.forEach(m => { m.vis = false; }); if (vis.fana2) vis.fana2.visible = false; } else if (vis.isVag && !vis.land && vis.fana2) vis.fana2.visible = vis.fi.some(m => m.vis);          // de som ska komma över isen (Åsunden) eller ut från lägret står inte på fältet medan de egna tågar dit: förr stod de där och försvann när inledningen började
      if (vis.fana2) { const m0 = vis.fi.find(q => !q.dod) || vis.fi[0]; if (!(vinst > 0.05)) vis.fana2.position.set(m0.x, Geo.groundAt(m0.x, m0.z) + 0.1, m0.z); vis.fana2.rotation.z = -Math.min(1.45, vinst * 2.5); }          // fiendens fana faller när slaget är vunnet
      if (!kamp) return;
      W._narstrid(dt, a, u, ps, fred, flykt, vinst, forlust); W._kanonSkott(dt, a, u);
      if (!fred && a.mom && !a.mom.svar && a.mom.typ !== 'vanta') { vis.trT = (vis.trT || 0) - dt; if (vis.trT <= 0) { vis.trT = 1.5; V.Ljud && V.Ljud.spela('trumma'); } }          // en lugn trumma medan en order pågår
      if (ps.verb === 'skjut' || ps.verb === 'brann') { vis.skT = (vis.skT || 0) - dt; if (vis.skT <= 0) {          // de skjuter så länge ordern gäller, och det brinner där det ska brinna
          const gy = (x, z) => Geo.groundAt(x, z), e = vis.enh[Math.floor(Math.random() * Math.min(vis.enh.length, vis.bredd * 2))], m = vis.fi.filter(q => !q.dod && q.fall < 0.3)[Math.floor(Math.random() * Math.min(vis.fi.length, vis.bredd * 2))];
          if (ps.verb === 'brann') { vis.skT = 0.35; const fr = vis.fi[0], x = (lead.x + fx * A + (fr ? fr.x : lead.x)) / 2, z = (lead.z + fz * A + (fr ? fr.z : lead.z)) / 2; Fx.rok(x + (Math.random() - 0.5) * 0.6, gy(x, z) + 0.2, z + (Math.random() - 0.5) * 0.6, true); Fx.gnista(x, gy(x, z) + 0.15, z); }
          else if (u.typ === 'storm') { vis.skT = 1.1; const p = R.P[u.plats], b = vis.enh[vis.enh.length - 1]; if (p && b) { W._kula(b.x, gy(b.x, b.z) + 0.3, b.z, p.x + (Math.random() - 0.5) * 1.2, p.z + (Math.random() - 0.5), true); V.Ljud && V.Ljud.spela('kanon'); } }
          else { vis.skT = 0.22; if (e && m) Fx.pil(e.x, gy(e.x, e.z) + 0.35, e.z, m.x + (Math.random() - 0.5) * 0.3, gy(m.x, m.z) + 0.2, m.z); if (Math.random() < 0.2) V.Ljud && V.Ljud.spela('pil'); } } }
      W._kampT = (W._kampT || 0) + dt;
      if (ps.narkamp && W._kampT > 0.09) { W._kampT = 0; const e = vis.enh[Math.floor(Math.random() * Math.min(vis.enh.length, vis.bredd * 2))], m = vis.fi[Math.floor(Math.random() * Math.min(vis.fi.length, vis.bredd * 2))]; if (e && m && e.fall < 0.3 && m.fall < 0.3) { if (Math.random() < 0.3) Fx.pil(e.x, Geo.groundAt(e.x, e.z) + 0.35, e.z, m.x, 0.2, m.z); Fx.damm((e.x + m.x) / 2, Geo.groundAt(e.x, e.z), (e.z + m.z) / 2, 1); } }
      vis.fi.forEach((m, i) => {
        if (m.dod || m.bunden) { if (m.lx === undefined) { m.lx = m.x; m.lz = m.z; } m.x = m.lx; m.z = m.lz; m.gar = false; m.strid = false;          // fälld av ett tryck: han faller och blir liggande. Tagen i ett överfall: han sitter kvar där han togs
          if (m.dod) { W._ajSteg(m, dt, fx, fz); if (!m.vant) m.fall = Math.min(1, m.fall + dt * 3.5); } else m.lean = Math.min(0.75, m.lean + dt * 3); return; }
        const j = Math.sin(t * 11 + m.fas) * (m.br < 2 ? 0.05 : 0.015) * (1 - lu), fram = Bf + j + flykt * 1.6 - vinst * (2.2 + (i % 5) * 0.5) - ps.flyE * (2.2 + (i % 5) * 0.5);          // vinner de trycker de på när dina flyr, förlorar de drar de sig undan
        m.x = m.bx - fx * fram; m.z = m.bz - fz * fram; m.gar = m.fall < 0.3 && (ps.rorlig || vinst > 0.05 || flykt > 0); m.strid = !fred && m.br < 3 && m.fall < 0.3 && !vinst && ps.narkamp; m.ang = (vinst > 0.05 || ps.flyE > 0.3) && m.fall < 0.3 ? lead.ang : lead.ang + Math.PI;
        if (lu) { m.gar = m.gar && lu < 0.5; m.strid = false; m.ang += Math.sin(t * 0.5 + m.fas) * 0.12 * lu; }
        if (vis.hamn && kamp && flyT > 0 && !(m.fall > 0.3)) W._tillSkepp(m, i, flyT);
        if (vis.isVag) W._overIsen(m, i, kamp && !a.lasa);
        W._ajSteg(m, dt, fx, fz);
        if (m.gett) m.lean += ((vinst > 0.05 ? 0 : 0.3) - m.lean) * Math.min(1, dt * 3);          // i ett samtal: de som har gett sig sänker vapnen, och går när det är avgjort
        if (!forlust && !fred && (u.order ? i % 8 === 0 && vinst > 0.2 : i % 3 === 0 && kf > 0.3 + (i % 9) * 0.05)) m.fall = Math.min(1, m.fall + dt * 3);          // med order fäller trycken dem, bara några faller av sig själva
      });
    },
    slagNu() { return !!(vis && (vis.u.strid || vis.u.belagring)); },          // pågår ett slag eller en belägring (Hitta mig tar då tillbaka kameran dit)
    _uppdrag(dt, t) {
      const S = G.s; if (!vis) return; const a = S.aktivt; if (!a) return;
      const u = vis.u, f = Math.min(1, a.t / a.dur), p = R.P[u.plats], strid = !!u.strid, K0 = G.KAMP, gf = strid ? Math.min(1, f / K0) : f, kamp = strid && f > K0, kf = strid ? Math.max(0, (f - K0) / (1 - K0)) : 0;
      if (vis.stot > 0) vis.stot = Math.max(0, vis.stot - dt * 2.5); else if (vis.stot < 0) vis.stot = Math.min(0, vis.stot + dt * 0.8);
      if (vis.noll) return W._tag0(dt, t, a, u);
      if (vis.folje) return W._folje(f);
      const lu = W._lugn(dt, a);          // förspelets fälttåg och slag har sin egen ordning
      if (u.belagring === 2 && !a.val) W._bel2(dt);          // Gustav belägrar Stockholm 1522
      else if (u.belagring && !a.val) {          // Stockholm sommaren 1520: lägret på Brunkeberg och slottet skjuter på varandra medan månaderna går
        if (u.order) W._folj(p.x + 0.9, p.z - 0.2, 26);          // kameran står vid slottet medan staden försvaras
        if (u.nytt && V.kalender && !V.tyst) { const m = V.kalender().man; vis.nytt = vis.nytt || {}; u.nytt.forEach((q, i) => { if (!vis.nytt[i] && m >= q[0]) { vis.nytt[i] = 1; V.UI.text(q[1], 7); } }); }          // nyheter medan staden är instängd
        W._belT = (W._belT === undefined ? 1.5 : W._belT) - dt;
        if (W._belT <= 0 && u.order) { W._belN = (W._belN || 0) + 1; W._belT = 3.2 + Math.random() * 2.4; const b = W._belLagerP(u), ute = W._belN % 2 === 1;          // förspelet: man ser kulorna flyga, från lägret in i staden och från tornen till lägret
          if (b) { if (ute) { const x = p.x + (Math.random() - 0.5) * 2.2, z = p.z + 0.4 + Math.random() * 1.2, lk = vis.lagKan && vis.lagKan[W._belN % vis.lagKan.length]; if (lk) W._kula(lk.x, lk.y, lk.z, x, z, true); else W._kula(b.x, Geo.groundAt(b.x, b.z) + 0.4, b.z, x, z, true); } else { const t = W._tornLagen && W._tornLagen.length ? W._tornLagen[W._belN % W._tornLagen.length] : { x: p.x + 1.4, z: p.z - 1.3 }; W._kula(t.x, Geo.groundAt(t.x, t.z) + 1.5, t.z, b.x + (Math.random() - 0.5) * 1.2, b.z + (Math.random() - 0.5) * 1.2, false); } } }
        else if (W._belT <= 0) { W._belN = (W._belN || 0) + 1; W._belT = 1.8 + Math.random() * 2.4; const ute = W._belN % 2 === 1, q = ute ? R.P.brunkeberg : p, x = q.x + (Math.random() - 0.5) * 1.6, z = q.z + (ute ? 0.5 : -0.9); Fx.krut(x, Geo.groundAt(x, z) + (ute ? 0.3 : 1.2), z); if (!ute && V.Ljud) V.Ljud.spela('kanon'); if (!ute && W._tornLagen && W._tornLagen.length) { const q = W._tornLagen[W._belN % W._tornLagen.length]; Fx.krut(q.x, Geo.groundAt(q.x, q.z) + 1.7, q.z); } }
      }
      if (vis.pts && (u.slag === 'tag' || u.slag === 'bud' || u.slag === 'rid')) {
        const stopp = strid ? (u.strid === 'pilar' ? 2.2 : u.strid === 'kanoner' ? 1.6 : 0.9) : u.slag === 'tag' ? 1.8 : 0, dist = Math.max(0, vis.len - stopp) * gf;
        const lead = R.along(vis.pts, dist);
        if (kamp && vis.fi.length) { const m0 = vis.fi[0], m1 = vis.fi[vis.fi.length - 1], v = (m, k) => m['b' + k] !== undefined ? m['b' + k] : m[k]; W._folj((lead.x * 2 + v(m0, 'x') + v(m1, 'x')) / 4, (lead.z * 2 + v(m0, 'z') + v(m1, 'z')) / 4 + 0.6, 21); }          // i striden ska båda sidor synas
        else W._folj(lead.x, lead.z, u.slag === 'rid' ? 24 : 30);
        if (vis.gustav) V.Gustav.place(lead.x, lead.z, lead.ang, gf < 1 ? 0.9 : 0, t, dt, false);
        vis.enh.forEach((e, i) => {
          const rad = e.rad || 0, back = R.along(vis.pts, Math.max(0, dist - rad * 0.36 - (vis.gustav ? 0.5 : 0))), kol = (e.kol || 0) * 0.3;
          e.x = back.x + Math.cos(back.ang) * kol; e.z = back.z - Math.sin(back.ang) * kol; e.ang = back.ang + Math.sin(t * 0.5 + e.fas) * 0.12 * lu; e.gar = (gf < 1 || kamp) && lu < 0.5; e.strid = kamp && e.fall < 0.3 && !lu; e.skidar = u.slag === 'bud' && S.varld === 1 && (World.snowAt(e.x, e.z) > 0.45 || World.iceAt(e.x, e.z));
          if (kamp && u.strid !== 'pilar' && u.strid !== 'kanoner') { const j = Math.sin(t * 11 + e.fas) * 0.12 * (1 - lu); const fram = 0.5 * kf + j + 0.3 * (vis.stot || 0); e.x += Math.sin(back.ang) * fram; e.z += Math.cos(back.ang) * fram; if (u.strid === 'nederlag' && kf > 0.35 + (i % 7) * 0.08) { e.fall = Math.min(1, e.fall + dt * 3); e.gar = false; } }
        });
        if (vis.fana) { const e0 = vis.enh[0]; vis.fana.position.set(e0.x, Geo.groundAt(e0.x, e0.z) + 0.1, e0.z); }
        if (kamp) {
          W._kampT = (W._kampT || 0) + dt;
          if (W._kampT > 0.09) { W._kampT = 0; const e = vis.enh[Math.floor(Math.random() * vis.enh.length)], m = vis.fi.length ? vis.fi[Math.floor(Math.random() * vis.fi.length)] : null;
            if (u.strid === 'kanoner') { if (Math.random() < 0.12) { Fx.krut(e.x, Geo.groundAt(e.x, e.z) + 0.25, e.z); Scene.shake(0.2); V.Ljud && V.Ljud.spela('kanon'); } }
            else if (m) { if (u.strid === 'pilar' || Math.random() < 0.5) { Fx.pil(e.x, Geo.groundAt(e.x, e.z) + 0.35, e.z, m.x, 0.2, m.z); if (u.strid !== 'pilar' && u.strid !== 'nederlag') { /* bara vi skjuter */ } } if (u.strid !== 'pilar') Fx.damm((e.x + m.x) / 2, Geo.groundAt(e.x, e.z), (e.z + m.z) / 2, 1); } }
          vis.fi.forEach((m, i) => { m.strid = u.strid !== 'kanoner' && m.fall < 0.3 && !lu;
            if (u.strid === 'pilar') { m.gar = lu < 0.5; const fly = Math.max(0, kf - 0.25 - (i % 5) * 0.05) * 3.2; m.x = m.bx + Math.sin(lead.ang) * fly; m.z = m.bz + Math.cos(lead.ang) * fly; m.ang = lead.ang + (fly > 0 ? 0 : Math.PI); if (kf > 0.4 && i % 4 === 0) m.fall = Math.min(1, m.fall + dt * 2); }
            else if (u.strid === 'kanoner') { if (kf > 0.55) m.lean = Math.min(0.9, m.lean + dt * 1.5); }
            else if (u.strid === 'nederlag') { m.gar = lu < 0.5; const j = Math.sin(t * 11 + m.fas) * 0.1 * (1 - lu); m.x = m.bx - Math.sin(lead.ang) * (0.4 * kf + j); m.z = m.bz - Math.cos(lead.ang) * (0.4 * kf + j); }
            else { m.gar = lu < 0.5; const j = Math.sin(t * 11 + m.fas) * 0.1 * (1 - lu); m.x = m.bx - Math.sin(lead.ang) * (0.3 * kf + j); m.z = m.bz - Math.cos(lead.ang) * (0.3 * kf + j); if (kf > 0.3 + (i % 6) * 0.1) { m.fall = Math.min(1, m.fall + dt * 3); m.gar = false; } }
          });
        }
      } else if (u.slag === 'flotta') {
        const dist = vis.len * gf; { const l0 = R.along(vis.pts, dist); W._folj(l0.x, l0.z, 46); }
        vis.skepp.forEach((s, i) => { const a2 = R.along(vis.pts, Math.max(0, dist - i * 2.3)); s.position.set(a2.x + Math.cos(a2.ang) * ((i % 2) - 0.5) * 1.5, 0.02 + Math.sin(t * 1.4 + i) * 0.03, a2.z - Math.sin(a2.ang) * ((i % 2) - 0.5) * 1.5); s.rotation.y = a2.ang; s.rotation.z = Math.sin(t * 1.2 + i * 2) * 0.05; });
        if (vis.gustav) { const s0 = vis.skepp[0].position; V.Gustav.place(s0.x, s0.z, 0, 0, t, dt, true); }
        if (kamp && vis.fiende && u.order) { if (vis.flyr) vis.fiende.forEach((s, i) => { s.position.x += dt * (1.2 + i * 0.2); s.position.z -= dt * 0.4; s.rotation.y = 1.4; }); }          // Lübecks skepp flyr österut
        else if (kamp && vis.fiende) { W._kampT = (W._kampT || 0) + dt; if (W._kampT > 0.25) { W._kampT = 0; const s = vis.skepp[Math.floor(Math.random() * vis.skepp.length)].position; Fx.krut(s.x, 0.4, s.z); V.Ljud && V.Ljud.spela('kanon'); } vis.fiende.forEach((s, i) => { if (kf > 0.4 + i * 0.12) { s.position.y -= dt * 0.25; s.rotation.z += dt * 0.3; } }); }
      } else if (u.slag === 'bygg') {
        vis.enh.forEach(e => { e.gar = true; e.ang += dt * (0.5 + e.fas); }); if (Math.random() < dt * 5) Fx.damm(vis.stallning.position.x + (Math.random() - 0.5), p.y + 0.1, vis.stallning.position.z + (Math.random() - 0.5), 1);
        vis.stallning.scale.set(1, 0.3 + 0.7 * f, 1);
      }
    }
  };
  function grafHar(id) { return R.VAGAR.some(e => e[0] === id || e[1] === id) && id !== 'lubeck'; }
})();
