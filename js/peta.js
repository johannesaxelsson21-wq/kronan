// Peta på världen (Johannes 2026-11-29: "trycka på saker i kartvärlden och få en reaktion ... världen ska kännas levande").
// Ett tryck på kartan som inte flyttade kameran ger en liten reaktion där man tryckte, ovanpå det som trycket annars gör (staden
// öppnas, budet går fortare, kungens sida kommer fram). Ingenting här tar trycket ifrån spelet, och inget händer i filmerna eller i slagen.
//  - en gubbe vänder sig mot en och vinkar, bugar eller hoppar till (gubbar.js ritar det, V.Folk.peta nedan)
//  - en flagga fladdrar mer en stund (bygge.js och efterbild.js, petaK)
//  - i vattnet plaskar det: några stänk och två ringar som vidgas sig; på isen ett par isflisor
//  - träden kring trycket svajar till, de närmaste först och mest (world.js, PETA_TRAD). I snö yr det ur kronan, på hösten faller några löv.
//  - saker studsar till: huggkubben och vedtraven, städet och ässjan (folkliv.js)
(function () {
  'use strict';
  const V = window.VASA; if (!V || !V.Scene || !V.World || !V.Folk || !V.Geo || !V.U || !V.World.PETA_N) return;
  const Geo = V.Geo, World = V.World, U = V.U, F = V.Folk, Scene = V.Scene;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, f) => a + (b - a) * f, ease = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const runt = a => Math.atan2(Math.sin(a), Math.cos(a)), slump = (a, b) => a + Math.random() * (b - a);
  // Var på skärmen en punkt syns, eller null om den ligger bakom kameran eller långt utanför bilden (Scene.screenPoint ger då orimliga tal)
  const vS = new THREE.Vector3();
  function skarm(x, y, z) {
    const c = Scene.camera; vS.set(x, y, z).applyMatrix4(c.matrixWorldInverse); if (vS.z > -c.near) return null;
    vS.applyMatrix4(c.projectionMatrix); if (Math.abs(vS.x) > 1.3 || Math.abs(vS.y) > 1.3) return null;
    const r = Scene.renderer.domElement.getBoundingClientRect(); return { x: r.left + (vS.x + 1) / 2 * r.width, y: r.top + (1 - vS.y) / 2 * r.height };
  }

  // ---- när får ett tryck en reaktion ----
  function far() {
    const I = V.Intro, G = V.Game;
    if (V.tyst || (I && (I.aktiv || I.ifilm || I.tar)) || Scene.cam.locked) return false;
    if (G && G.s && G.skede && G.skede() === 'strid') return false;          // i slagen är ett tryck ett hugg mot fienden
    return true;
  }

  // ---- trycken som träden och flaggorna läser (uPeta: x, z, när, radie) ----
  function stot(x, z, r) {
    const L = U.uPeta.value; let q = L[0];
    for (const p of L) if (p.w <= 0 || p.z < q.z) { q = p; if (p.w <= 0) break; }
    q.set(x, z, U.uTime.value, r);
  }

  // ---- gubbarna ----
  // Vilka händer är upptagna? Redskapen i folkliv.js sitter i höger hand (hammaren, kaggen) eller vänster (säcken), ämbaren, kärran och lien i båda.
  // Bonden bär sin yxa och bergsmannen sin hacka i höger hand (gubbar.js, del 12): de vinkar med den vänstra.
  const BADA = { ambar: 1, karra: 1, karraS: 1, lie: 1 }, VANSTER = { sack: 1 }, BAR_H = { bonde: 1, bergsman: 1 };
  const hogerFull = u => !!(u.redskap && !VANSTER[u.redskap]) || !!u._verk || !!u.pike || !!BAR_H[u.typ];
  const vansterFull = u => !!(u.redskap && (BADA[u.redskap] || VANSTER[u.redskap]));
  function gubbeVid(sx, sy) {
    let bast = null, bd = 1e9; const R = Scene.renderer.domElement.getBoundingClientRect();
    for (const u of F.units) {
      if (!u.vis || u.fall > 0.3) continue;
      const p = u._fot && u._fot.syns ? u._fot : null, x = p ? p.rx : u.x, z = p ? p.rz : u.z, y0 = Geo.groundAt(x, z) + (u.y || 0);
      const a = skarm(x, y0, z); if (!a || Math.abs(a.x - sx) > 200 || Math.abs(a.y - sy) > 300) continue;          // bara de som står nära trycket
      const b = skarm(x, y0 + 0.62 * 1.4 * (u.sc || 1), z), h = b ? Math.abs(a.y - b.y) : 0; if (h < 6 || h > R.height * 0.6) continue;          // för långt bort för att träffa en viss gubbe
      const topp = Math.min(a.y, b.y) - Math.max(4, h * 0.12), fot = Math.max(a.y, b.y) + Math.max(5, h * 0.12), bredd = Math.max(9, h * 0.42);
      if (sy < topp || sy > fot || Math.abs(sx - a.x) > bredd) continue;
      const d = Math.hypot(sx - a.x, sy - (a.y + b.y) / 2) / h;
      if (d < bd) { bd = d; bast = u; }
    }
    return bast;
  }
  function gubbe(u) {
    const t = U.uTime.value, f = u.peta, hF = hogerFull(u), vF = vansterFull(u), fri = !hF || !vF;
    let typ = u.sitter ? (fri ? 'vinka' : 'nicka') : fri && Math.random() < 0.6 ? 'vinka' : 'buga';
    const sist = u._petaT !== undefined && t - u._petaT < 8 ? u._petaTyp : null;          // ett tryck till på samma gubbe: något annat än förra gången
    if (sist) typ = sist === 'vinka' ? (u.sitter ? 'nicka' : 'buga') : fri ? 'vinka' : 'nicka';
    u._petaT = t; u._petaTyp = typ;
    const hopp = !u.redskap && !u.sitter && !u.skidar && !(f && t - f.t0 < f.dur) && Math.random() < 0.4;
    u.peta = { t0: t, typ, hand: !hF ? 1 : -1, hopp, dur: typ === 'vinka' ? 2.0 : typ === 'buga' ? 1.6 : 1.3 };
    const L = V.Ljud; if (L && L.spela) { if (hopp) L.spela('oj'); else if (L.sus && L.ac) L.sus(L.ac.currentTime, 0.18, 700, 380, 0.05, 0.9); }
  }
  // Hållningen ovanpå det gubben gör: körs i gubbar.js (slut) innan armarna och huvudet skickas till färgprogrammet.
  // Han vänder sig mot kameran (står han still med hela kroppen, annars med huvudet) och vinkar med den hand som är fri,
  // bugar, eller nickar och tittar upp. Allt glider in och ut, så att det han höll på med fortsätter som förut efteråt.
  F.peta = function (u, P) {
    const r = u.peta, a = U.uTime.value - r.t0; if (a < 0 || a > r.dur) { u.peta = null; return; }
    const w = ease(a / 0.28) * ease((r.dur - a) / 0.45), cam = Scene.camera.position;
    const mot = runt(Math.atan2(cam.x - u.x, cam.z - u.z) - u.ang), star = !u.gar && u.amp < 0.3 && !u.sitter && !u.skidar;
    const k0 = P.bK || 0, y0 = P.yaw * k0, l0 = P.lean * k0, h0 = P.huvud * k0;
    const yT = star ? clamp(mot, -2.0, 2.0) * 0.9 : y0, hT = clamp(runt(mot - yT), -1.0, 1.0);
    let lT = l0;
    if (r.typ === 'buga') lT = 0.42 * Math.sin(Math.PI * clamp((a - 0.2) / (r.dur - 0.65), 0, 1));          // ner och upp igen
    else if (r.typ === 'nicka') lT = -0.1 + 0.12 * Math.max(0, Math.sin((a - 0.3) * 9)) * (a > 0.3 && a < 1.0 ? 1 : 0);          // tittar upp och nickar
    P.bK = 1; P.yaw = lerp(y0, yT, w); P.lean = lerp(l0, lT, w); P.huvud = lerp(h0, hT, w);
    if (r.typ === 'vinka') {          // handen ut åt sidan i höjd med huvudet och fram och tillbaka (rakt upp skyms den av det stora huvudet när kameran ser uppifrån)
      const A = r.hand > 0 ? P.R : P.L, b0 = (r.hand > 0 ? P.bR : P.bL) || 0, lyft = -2.2 + 0.45 * Math.sin((a - 0.25) * 10.5), vr = 1.5 * r.hand;
      if (b0 <= 0.001) { A[0] = lyft; A[1] = vr; A[2] = 0.96; } else { A[0] = lerp(A[0], lyft, w); A[1] = lerp(A[1], vr, w); A[2] = lerp(A[2], 0.96, w); }
      const nb = b0 + (1 - b0) * w; if (r.hand > 0) P.bR = nb; else P.bL = nb;
    }
    if (r.hopp && a < 0.34) P.hopp = 0.075 * Math.sin(Math.PI * a / 0.34);          // hoppar till
  };

  // ---- flaggorna: alla som byggs (bygge.js) samlas här, så att ett tryck kan hitta den det träffade ----
  const flaggor = new Set();
  if (V.Bygge && V.Bygge.flagga) { const fl0 = V.Bygge.flagga; V.Bygge.flagga = function () { const m = fl0.apply(this, arguments); flaggor.add(m); return m; }; }
  const vD = new THREE.Vector3(), vO = new THREE.Vector3();
  function synlig(m) { let o = m; for (; o; o = o.parent) { if (!o.visible) return false; if (o === Scene.scene) return true; } return false; }
  function flaggaVid(sx, sy) {
    let bast = null, bd = 1e9;
    for (const m of flaggor) {
      if (!synlig(m)) { if (!m.parent) flaggor.delete(m); continue; }
      m.updateWorldMatrix(true, false); vD.set(0.28, 0.81, 0).applyMatrix4(m.matrixWorld); vO.set(0.28, 0.98, 0).applyMatrix4(m.matrixWorld);          // dukens mitt och överkant
      const a = skarm(vD.x, vD.y, vD.z), b = a && skarm(vO.x, vO.y, vO.z); if (!b) continue; const h = Math.max(3, Math.hypot(a.x - b.x, a.y - b.y));
      const d = Math.hypot(sx - a.x, sy - a.y); if (d < Math.max(12, h * 1.8) && d < bd) { bd = d; bast = { m, pa: d < Math.max(9, h * 1.3) }; }          // pa: rakt på duken
    }
    return bast;
  }
  function flagga(m) {
    m.updateWorldMatrix(true, false); stot(m.matrixWorld.elements[12], m.matrixWorld.elements[14], 0.6);
    const L = V.Ljud; if (L && L.sus && L.ac) { const t = L.ac.currentTime; L.sus(t, 0.32, 900, 1700, 0.045, 0.8); L.sus(t + 0.22, 0.3, 1100, 1800, 0.035, 0.8); }
  }

  // ---- vattnet ----
  const vatten = (x, z) => Geo.heightAt(x, z) < -0.03 && Geo.sdAt(x, z) < 0.4;
  const ringar = []; let ringGeo = null;
  function ring(x, z, y, max, ford) {
    if (!ringGeo) ringGeo = new THREE.RingGeometry(0.86, 1, 40).rotateX(-Math.PI / 2);
    let r = ringar.find(q => q.t >= q.dur);
    if (!r) { if (ringar.length >= 8) return; const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0xeef7ff, transparent: true, opacity: 0, depthWrite: false })); m.layers.set(1); m.renderOrder = 4; m.frustumCulled = false; Scene.scene.add(m); r = { m }; ringar.push(r); }          // lager 1: inte med i djupbilden, så ingen kant runt ringen
    Object.assign(r, { t: -ford, dur: 1.35, max }); r.m.position.set(x, y, z); r.m.scale.setScalar(0.01); r.m.visible = false;
  }
  // ett knack på isen: isflisor, ett hårt knack och isens sjungande klang (Johannes 2026-11-30: "det ska låta som man slår på isen när man
  // trycker på isen, så det är skillnad på is, snö, vatten, mark")
  // Hamrar man på samma ställe på isen spricker den (Johannes 2026-11-30: "Om man trycker nog mycket så kanske isen spricker? ... spelare kommer
  // ju vilja testa gränserna"): efter fem tryck på ungefär samma ställe går sprickor ut från det med ett brak, efter tio går isen sönder och
  // vattnet syns i en vak med isflak runt. Efter en stund fryser det igen (sprickorna och vaken tonas bort).
  const vakar = [];
  function isYta(x, z) { return Math.max(0.02, Geo.groundAt(x, z)) + 0.012; }
  // Sprickorna (Johannes 2026-11-30: "den spruckna isen vill jag ha snyggare"): varje spricka smalnar av ut mot spetsen och slingrar sig,
  // med grenar, och har en ljus kant av krossad is runt en mörk springa. Vaken är oregelbunden, mörk i mitten och ljusare mot kanten, med en
  // vit trasig iskant och flata isflak med kanter.
  function nat(pos, col, idx, opac, y) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: opac, depthWrite: false, side: THREE.DoubleSide })); m.renderOrder = 3; m.userData.hinderEj = true; m.userData.op = opac; m.position.y = y || 0; return m;
  }
  function sprickor(x, z, n, langd, seed, r0) {
    let r = seed; const sl = () => { r = (r * 9301 + 49297) % 233280; return r / 233280; };
    const lager = [{ pos: [], col: [], idx: [], c: [0.9, 0.95, 1.0], k: 2.6 }, { pos: [], col: [], idx: [], c: [0.16, 0.27, 0.36], k: 1 }];          // ljus kant, mörk springa
    const linje = (pts, w0) => { for (const L of lager) for (let k = 0; k + 1 < pts.length; k++) { const a = pts[k], b = pts[k + 1], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, wa = w0 * L.k * (1 - k / pts.length * 0.85), wb = w0 * L.k * (1 - (k + 1) / pts.length * 0.85), ux = -dz / l, uz = dx / l, i = L.pos.length / 3;
      L.pos.push(a[0] - ux * wa, 0, a[1] - uz * wa, a[0] + ux * wa, 0, a[1] + uz * wa, b[0] + ux * wb, 0, b[1] + uz * wb, b[0] - ux * wb, 0, b[1] - uz * wb); for (let q = 0; q < 4; q++) L.col.push(...L.c); L.idx.push(i, i + 1, i + 2, i, i + 2, i + 3); } };
    for (let k = 0; k < n; k++) {
      let a = k / n * 6.283 + sl() * 0.7, px = Math.cos(a) * (r0 || 0), pz = Math.sin(a) * (r0 || 0); const pts = [[px, pz]], steg = 6 + Math.floor(sl() * 4), lk = langd * (0.65 + sl() * 0.5);
      for (let s = 0; s < steg; s++) { a += (sl() - 0.5) * 0.7; const l = lk / steg; px += Math.cos(a) * l; pz += Math.sin(a) * l; pts.push([px, pz]);
        if ((s === 2 || s === 4) && sl() < 0.55) { let b = a + (sl() < 0.5 ? 0.8 : -0.8), qx = px, qz = pz; const gren = [[qx, qz]]; for (let g = 0; g < 3; g++) { b += (sl() - 0.5) * 0.6; qx += Math.cos(b) * l * 0.8; qz += Math.sin(b) * l * 0.8; gren.push([qx, qz]); } linje(gren, 0.006); } }
      linje(pts, 0.011);
    }
    const y = isYta(x, z), ut = lager.map((L, i) => { const m = nat(L.pos, L.col, L.idx, i ? 0.9 : 0.5, y + (i ? 0.001 : 0)); m.position.x = x; m.position.z = z; return m; });
    ut.forEach(m => Scene.scene.add(m)); return ut;
  }
  // En spricka från (x0, z0) till (x1, z1): slingrar sig mellan dem, med samma ljusa kant och mörka springa.
  function sprickLinje(x0, z0, x1, z1, seed) {
    let r = seed; const sl = () => { r = (r * 9301 + 49297) % 233280; return r / 233280; };
    const dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz) || 1, ux = -dz / L, uz = dx / L, n = Math.max(3, Math.round(L / 0.12)), pts = [];
    for (let k = 0; k <= n; k++) { const f = k / n, j = (k === 0 || k === n) ? 0 : (sl() - 0.5) * 0.09; pts.push([dx * f + ux * j, dz * f + uz * j]); }
    const lager = [{ pos: [], col: [], idx: [], c: [0.9, 0.95, 1.0], k: 2.6 }, { pos: [], col: [], idx: [], c: [0.16, 0.27, 0.36], k: 1 }], w0 = 0.009;
    for (const Lg of lager) for (let k = 0; k + 1 < pts.length; k++) { const a = pts[k], b = pts[k + 1], ex = b[0] - a[0], ez = b[1] - a[1], l = Math.hypot(ex, ez) || 1, w = w0 * Lg.k * (0.6 + 0.4 * Math.sin(Math.PI * k / pts.length)), vx = -ez / l * w, vz = ex / l * w, i = Lg.pos.length / 3;
      Lg.pos.push(a[0] - vx, 0, a[1] - vz, a[0] + vx, 0, a[1] + vz, b[0] + vx, 0, b[1] + vz, b[0] - vx, 0, b[1] - vz); for (let q = 0; q < 4; q++) Lg.col.push(...Lg.c); Lg.idx.push(i, i + 1, i + 2, i, i + 2, i + 3); }
    const y = Math.max(isYta(x0, z0), isYta(x1, z1)), ut = lager.map((Lg, i) => { const m = nat(Lg.pos, Lg.col, Lg.idx, i ? 0.9 : 0.5, y + (i ? 0.001 : 0)); m.position.x = x0; m.position.z = z0; m.userData.linje = 1; return m; });
    ut.forEach(m => Scene.scene.add(m)); return ut;
  }
  function vak(x, z) {
    const N = 16, rr = [], y = isYta(x, z); for (let k = 0; k < N; k++) rr.push(0.27 + Math.random() * 0.09);
    const pos = [0, 0, 0], col = [0.05, 0.17, 0.25], idx = [];
    for (let k = 0; k < N; k++) { const a = k / N * 6.283; pos.push(Math.cos(a) * rr[k], 0, Math.sin(a) * rr[k]); col.push(0.13, 0.33, 0.44); }          // vattnet: mörkt i mitten, ljusare mot kanten
    for (let k = 0; k < N; k++) idx.push(0, 1 + k, 1 + (k + 1) % N);
    const kant = { pos: [], col: [], idx: [] };
    for (let k = 0; k < N; k++) { const a0 = k / N * 6.283, a1 = (k + 1) / N * 6.283, r0 = rr[k], r1 = rr[(k + 1) % N], u0 = r0 + 0.03 + Math.random() * 0.05, u1 = r1 + 0.03 + Math.random() * 0.05, i = kant.pos.length / 3;
      kant.pos.push(Math.cos(a0) * r0, 0, Math.sin(a0) * r0, Math.cos(a1) * r1, 0, Math.sin(a1) * r1, Math.cos(a1) * u1, 0, Math.sin(a1) * u1, Math.cos(a0) * u0, 0, Math.sin(a0) * u0); kant.col.push(0.86, 0.93, 0.98, 0.86, 0.93, 0.98, 0.95, 0.98, 1, 0.95, 0.98, 1); kant.idx.push(i, i + 1, i + 2, i, i + 2, i + 3); }          // den trasiga iskanten
    const ut = [nat(pos, col, idx, 1, y - 0.004), nat(kant.pos, kant.col, kant.idx, 0.95, y + 0.002)];
    ut.forEach(m => { m.position.x = x; m.position.z = z; });
    const mb = new V.MB(); mb.snow = 0;          // isflaken: flata, oregelbundna, med blå kanter, några ute i vattnet
    for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283 + Math.random() * 0.5, d = k % 3 === 0 ? 0.16 : 0.32 + Math.random() * 0.12, cx = Math.cos(a) * d, cz = Math.sin(a) * d, s = 0.05 + Math.random() * 0.05, h = 0.022, p = [];
      for (let q = 0; q < 5; q++) { const b = q / 5 * 6.283 + Math.random() * 0.5, l = s * (0.7 + Math.random() * 0.5); p.push([cx + Math.cos(b) * l, cz + Math.sin(b) * l]); }
      for (let q = 1; q + 1 < p.length; q++) mb.tri([p[0][0], h, p[0][1]], [p[q + 1][0], h, p[q + 1][1]], [p[q][0], h, p[q][1]], '#eef5fb', 0);
      for (let q = 0; q < p.length; q++) { const A = p[q], B = p[(q + 1) % p.length]; mb.quad([A[0], 0, A[1]], [B[0], 0, B[1]], [B[0], h, B[1]], [A[0], h, A[1]], '#8fb3cc', '#c4d9e8', 0); } }
    const fl = new THREE.Mesh(mb.geometry(), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 1, side: THREE.DoubleSide })); fl.position.set(x, y - 0.01, z); fl.renderOrder = 4; fl.userData.hinderEj = true; fl.userData.op = 1; ut.push(fl);
    ut.forEach(m => Scene.scene.add(m)); return ut;
  }
  function isHamring(x, z) {
    // Johannes 2026-11-30: "när man har spräckt isen och klickar brevid så knyts de ihop så man kan spräcka mycket is? sen lagas den ju efter ett tag".
    // Ett tryck bredvid spräckt is (inom 1,8) spräcker isen där direkt och drar en spricka till den närmaste sprickan. Hela det spruckna fältet
    // lagas (fryser igen) 25 sekunder efter det senaste trycket i det; vakarna efter 30.
    const nu = performance.now() / 1000, L = V.Ljud, Fx = V.Fx, t0 = L && L.ac ? L.ac.currentTime : 0;
    let v = vakar.find(o => Math.hypot(o.x - x, o.z - z) < (o.slut ? 0.45 : 0.7) && (o.slut || nu - o.t < 2.5));
    const sprucken = vakar.filter(o => o.slut && Math.hypot(o.x - x, o.z - z) < 1.8);
    if (!v && sprucken.length) {
      const n0 = sprucken.reduce((a, b) => Math.hypot(a.x - x, a.z - z) < Math.hypot(b.x - x, b.z - z) ? a : b), s = Math.floor(nu * 1013) % 1000 + 7;
      v = { x, z, n: 5, t: nu, slut: nu + 25, m: [...sprickor(x, z, 4, 0.42, s), ...sprickLinje(n0.x, n0.z, x, z, s + 11)] }; vakar.push(v);
      if (L && L.ac && L.ton) { L.sus(t0, 0.14, 2400, 800, 0.08, 0.8); L.ton(110, t0, 0.25, 'sine', 0.07, 60); L.ton(3100, t0 + 0.02, 0.45, 'sine', 0.025, 600); }
      faltet(v, nu); while (vakar.filter(o => o.slut).length > 40) { const g = vakar.find(o => o.slut); g.slut = nu; }          // högst 40 spruckna ställen: det äldsta fryser först
      return;
    }
    if (!v) { v = { x, z, n: 0, t: nu, m: [] }; vakar.push(v); }
    v.n++; v.t = nu; if (v.slut) faltet(v, nu);
    if (v.n === 5) { v.m.push(...sprickor(v.x, v.z, 5, 0.55, Math.floor(nu * 1000) % 1000 + 1)); v.slut = nu + 25; if (L && L.ac && L.ton) { L.sus(t0, 0.18, 2600, 700, 0.09, 0.8); L.ton(95, t0, 0.35, 'sine', 0.09, 55); L.ton(3400, t0 + 0.02, 0.6, 'sine', 0.03, 520); } }          // det knakar till
    else if (v.n === 10) { const linjer = v.m.filter(m => m.userData.linje); v.m.forEach(m => { if (m.userData.linje) return; Scene.scene.remove(m); m.geometry.dispose(); m.material.dispose(); }); v.m = [...linjer, ...vak(v.x, v.z), ...sprickor(v.x, v.z, 9, 1.0, Math.floor(nu * 997) % 1000 + 3, 0.34)];          // vaken, och sprickorna ut från dess kant v.slut = nu + 30; v.kvar = 1;          // isen brister
      if (Fx) for (let k = 0; k < 16; k++) { const a = Math.random() * 6.283, s = slump(0.3, 0.8); Fx.spawn({ x: v.x, y: isYta(v.x, v.z), z: v.z, vx: Math.cos(a) * s, vy: slump(1.0, 1.8), vz: Math.sin(a) * s, g: 7, size: slump(0.04, 0.07), r: 0.84, gr: 0.93, b: 1, a: 0.95, max: 0.7 }); }
      if (L && L.ac && L.ton) { L.sus(t0, 0.35, 1800, 300, 0.12, 0.7); L.ton(70, t0, 0.6, 'sine', 0.12, 40); L.sus(t0 + 0.25, 0.3, 1500, 380, 0.07, 1.0); } }
    else if (v.n > 10 && Fx) for (let k = 0; k < 8; k++) { const a = Math.random() * 6.283, s = slump(0.2, 0.6); Fx.spawn({ x: v.x, y: isYta(v.x, v.z), z: v.z, vx: Math.cos(a) * s, vy: slump(0.9, 1.6), vz: Math.sin(a) * s, g: 7, size: 0.05, r: 0.84, gr: 0.93, b: 1, a: 0.95, max: 0.6 }); }          // det plaskar i vaken
  }
  // allt som hänger ihop med v (sprickor inom 1,8 från varandra) lagas först 25 sekunder efter det här trycket
  function faltet(v, nu) {
    const med = [v], kö = [v]; while (kö.length) { const a = kö.pop(); for (const o of vakar) if (o.slut && med.indexOf(o) < 0 && Math.hypot(o.x - a.x, o.z - a.z) < 1.8) { med.push(o); kö.push(o); } }
    med.forEach(o => { o.slut = Math.max(o.slut || 0, nu + (o.kvar ? 30 : 25)); });
  }
  function vakSteg() {
    const nu = performance.now() / 1000;
    for (let i = vakar.length - 1; i >= 0; i--) { const v = vakar[i]; if (!v.slut) { if (nu - v.t > 3) vakar.splice(i, 1); continue; }
      const kvar = v.slut - nu, op = clamp(kvar / 5, 0, 1); v.m.forEach(m => { m.material.opacity = op * (m.userData.op || 1); });
      if (kvar <= 0) { v.m.forEach(m => { Scene.scene.remove(m); m.geometry.dispose(); m.material.dispose(); }); vakar.splice(i, 1); } }          // isen fryser igen
  }
  // Brasan (Johannes 2026-11-30: "brasan ska ha ett eget klick också, att de sprakar och flammar till"): ett tryck på en lägereld får den att
  // flamma upp med en kvast gnistor och lite rök, och det sprakar en stund. Eldarna står i Bygge.smoke (slag 'eld').
  // Snöbollen (Johannes 2026-11-30: "I snön kanske man kan trycka å göra en stor snöboll som man kan butta runt?"): trycker man fyra gånger på
  // samma ställe i snön blir det en snöboll, och fler tryck där gör den större. Ett tryck på bollen buttar iväg den bort från en: den rullar,
  // blir lite större i snön och stannar mot hus, träd och vatten. Den smälter när snön går bort. Högst fyra bollar.
  const bollar = [], snoTryck = [];
  let bollGeo = null;
  function snoSamla(x, z) {
    const nu = performance.now() / 1000;
    const b = bollar.find(o => Math.hypot(o.x - x, o.z - z) < o.r + 0.35); if (b) { b.r = Math.min(0.42, b.r + 0.03); return; }          // trycker man bredvid en boll växer den
    let s = snoTryck.find(o => Math.hypot(o.x - x, o.z - z) < 0.6 && nu - o.t < 3); if (!s) { s = { x, z, n: 0 }; snoTryck.push(s); if (snoTryck.length > 8) snoTryck.shift(); }
    s.n++; s.t = nu; if (s.n < 4) return; snoTryck.splice(snoTryck.indexOf(s), 1);
    if (bollar.length >= 4) { const g = bollar.shift(); Scene.scene.remove(g.m); sparBort(g); }
    if (!bollGeo) { const mb = new V.MB(); mb.snow = 0; mb.blob(0, 0, 0, 1, 1, 1, '#f4f7fc', { low: '#c9d4e6', snow: 0 }); bollGeo = mb.geometry(); }
    const m = new THREE.Mesh(bollGeo, V.Bygge.material()); m.castShadow = true; m.userData.hinderEj = true; Scene.scene.add(m);
    bollar.push({ x: s.x, z: s.z, r: 0.2, vx: 0, vz: 0, m, smalt: 0 }); const L = V.Ljud; if (L && L.ac && L.sus) L.sus(L.ac.currentTime, 0.25, 700, 350, 0.08, 0.9);
  }
  function bollVid(sx, sy) {
    let bast = null, bd = 1e9;
    for (const b of bollar) { const y = Geo.groundAt(b.x, b.z) + b.r, p = skarm(b.x, y, b.z), q = skarm(b.x, y + b.r, b.z); if (!p || !q) continue; const rp = Math.max(18, Math.hypot(q.x - p.x, q.y - p.y) * 1.3), d = Math.hypot(p.x - sx, p.y - sy); if (d < rp && d < bd) { bd = d; bast = b; } }
    return bast;
  }
  function butta(b, sx, sy) {
    // bort från en, och åt sidan om man trycker på bollens kant: trycker man till vänster om mitten rullar den åt höger
    const c = Scene.camera.position, y = Geo.groundAt(b.x, b.z) + b.r, p = skarm(b.x, y, b.z), q = skarm(b.x, y + b.r, b.z);
    let fx = b.x - c.x, fz = b.z - c.z; const fl = Math.hypot(fx, fz) || 1; fx /= fl; fz /= fl;
    const rp = p && q ? Math.max(12, Math.hypot(q.x - p.x, q.y - p.y)) : 20, sid = p ? clamp((p.x - sx) / rp, -1, 1) * 0.8 : 0;
    let dx = fx - fz * sid, dz = fz + fx * sid; const L = Math.hypot(dx, dz) || 1, v = 2.4 / Math.pow(b.r / 0.2, 0.35); b.vx += dx / L * v; b.vz += dz / L * v;
    const Lj = V.Ljud; if (Lj && Lj.ac && Lj.sus) Lj.sus(Lj.ac.currentTime, 0.12, 900, 400, 0.07, 1.0);
  }
  // Spåret efter bollen (Johannes 2026-11-30: "den ska göra spår i snön och samla snö så den blir större"): en nedtryckt remsa i snön, lika bred
  // som bollen där den rullade. Spåret ligger kvar tills snön går bort (eller bollen försvinner).
  const SPAR_N = 400;
  function sparNytt() {
    const g = new THREE.BufferGeometry(), pos = new Float32Array(SPAR_N * 4 * 3), idx = [];
    for (let k = 0; k < SPAR_N; k++) { const i = k * 4; idx.push(i, i + 1, i + 2, i, i + 2, i + 3); }
    const nrm = new Float32Array(SPAR_N * 4 * 3); for (let j = 1; j < nrm.length; j += 3) nrm[j] = 1;          // uppåt, för ljuset
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3)); g.setIndex(idx); g.setDrawRange(0, 0);
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: 0xa9b6d0, transparent: true, opacity: 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    m.frustumCulled = false; m.renderOrder = 2; m.userData.hinderEj = true; Scene.scene.add(m); return { m, n: 0, sist: null };
  }
  function sparLagg(b) {
    const s = b.spar || (b.spar = sparNytt()), p = [b.x, b.z]; if (!s.sist) { s.sist = p; return; }
    const dx = p[0] - s.sist[0], dz = p[1] - s.sist[1], L = Math.hypot(dx, dz); if (L < 0.06) return;
    const w = b.r * 0.75, ux = -dz / L * w, uz = dx / L * w, a = s.sist, pos = s.m.geometry.attributes.position, k = s.n % SPAR_N, y = (x, z) => Geo.groundAt(x, z) + 0.008;
    const q = [[a[0] - ux, a[1] - uz], [a[0] + ux, a[1] + uz], [p[0] + ux, p[1] + uz], [p[0] - ux, p[1] - uz]];
    q.forEach((c, i) => pos.setXYZ(k * 4 + i, c[0], y(c[0], c[1]), c[1])); pos.needsUpdate = true;
    s.n++; s.m.geometry.setDrawRange(0, Math.min(s.n, SPAR_N) * 6); s.sist = p;
  }
  function sparBort(b) { if (b.spar) { Scene.scene.remove(b.spar.m); b.spar.m.geometry.dispose(); b.spar.m.material.dispose(); b.spar = null; } }
  const vB = new THREE.Vector3();
  function bollSteg(dt) {
    const H = V.Hinder, vinter = World.snowAt ? 1 : 0;
    for (let i = bollar.length - 1; i >= 0; i--) {
      const b = bollar[i], sno = World.snowAt ? World.snowAt(b.x, b.z) : 0, fart = Math.hypot(b.vx, b.vz);
      if (fart > 0.01) {
        let nx = b.x + b.vx * dt, nz = b.z + b.vz * dt;
        const stopp = (H && H.avst && H.avst(nx, nz) < b.r * 0.8) || (World.traden && World.traden(nx, nz, b.r + 0.12).length > 0) || (Geo.sdAt(nx, nz) < 0.05 && !(World.iceAt && World.iceAt(nx, nz)));
        if (stopp) { b.vx *= -0.3; b.vz *= -0.3; nx = b.x; nz = b.z; const Lj = V.Ljud; if (Lj && Lj.ac && Lj.ton && fart > 0.4) Lj.ton(140, Lj.ac.currentTime, 0.12, 'sine', 0.06, 90); }          // stöter i något och studsar tillbaka lite
        const d = Math.hypot(nx - b.x, nz - b.z); if (d > 0) { vB.set(b.vz, 0, -b.vx).normalize(); b.m.rotateOnWorldAxis(vB, d / b.r); }          // den rullar
        b.x = nx; b.z = nz; if (sno > 0.35) { b.r = Math.min(0.65, b.r + d * 0.05); sparLagg(b); }          // och tar upp snö och lämnar ett spår
        const f = Math.exp(-dt * 1.6); b.vx *= f; b.vz *= f;
      }
      if (sno < 0.2) b.smalt += dt; else b.smalt = 0;
      const k = Math.max(0, 1 - b.smalt / 6); if (b.spar) b.spar.m.material.opacity = 0.85 * k; if (k <= 0) { Scene.scene.remove(b.m); sparBort(b); bollar.splice(i, 1); continue; }          // smälter när snön går bort, och spåret med den
      b.m.scale.setScalar(b.r * k); b.m.position.set(b.x, Geo.groundAt(b.x, b.z) + b.r * k * 0.88, b.z);
    }
  }
  function brasaVid(sx, sy) {
    const B = V.Bygge; if (!B || !B.smoke) return null; let bast = null, bd = 1e9;
    for (const s of B.smoke) { if (s.slag !== 'eld') continue; const p = skarm(s.x, s.y - 0.05, s.z); if (!p) continue; const d = Math.hypot(p.x - sx, p.y - sy); if (d < 30 && d < bd) { bd = d; bast = s; } }
    return bast;
  }
  // Mer eld (Johannes 2026-11-30: "lite mer eld på brasan så de blir lite roligare att trycka på den"): flammorna slår upp högt med en ljus
  // kärna, gnistorna sprutar, och trycker man flera gånger i rad tar elden sig mer och mer (upp till dubbelt så mycket).
  function brasa(s) {
    const Fx = V.Fx, L = V.Ljud, nu = performance.now() / 1000;
    s.glod = Math.min(2, Math.max(0, (s.glod || 0) - (nu - (s.glodT || nu)) * 0.6) + 0.35); s.glodT = nu; const k = 0.8 + s.glod * 0.6;          // hur mycket elden har tagit sig
    if (Fx) {
      for (let q = 0; q < 2; q++) Fx.spawn({ x: s.x, y: s.y - 0.16, z: s.z, vy: 0.35, drag: 2, size: 0.16 * k, grow: -0.1, r: 1, gr: 0.92, b: 0.6, a: 0.9, max: 0.25 });          // den ljusa kärnan
      for (let q = 0; q < Math.round(14 * k); q++) Fx.spawn({ x: s.x + slump(-0.05, 0.05), y: s.y - 0.17, z: s.z + slump(-0.05, 0.05), vx: slump(-0.08, 0.08), vy: slump(0.7, 1.3) * Math.sqrt(k), vz: slump(-0.08, 0.08), drag: 2.0, size: slump(0.08, 0.15) * Math.sqrt(k), grow: -0.08, r: 1, gr: slump(0.4, 0.78), b: 0.08, a: 0.95, max: slump(0.4, 0.75) });          // eldtungorna
      for (let q = 0; q < Math.round(32 * k); q++) { const a = Math.random() * 6.283, v = slump(0.15, 0.7); Fx.spawn({ x: s.x, y: s.y - 0.05, z: s.z, vx: Math.cos(a) * v, vy: slump(1.0, 2.3) * Math.sqrt(k), vz: Math.sin(a) * v, g: 1.4, drag: 1.0, size: slump(0.035, 0.06), r: 1, gr: slump(0.55, 0.85), b: 0.2, a: 1, max: slump(0.8, 1.7) }); }          // gnistorna
      for (let q = 0; q < 3; q++) Fx.rok && Fx.rok(s.x, s.y + 0.15, s.z, false);
    }
    if (L && L.ac && L.sus && L.ton) { const t0 = L.ac.currentTime; L.sus(t0, 0.5, 350, 1400, 0.05 + 0.03 * k, 0.8);          // fräset när elden tar sig
      for (let q = 0; q < Math.round(9 * k); q++) { const d = Math.random() * 1.0; L.sus(t0 + d, 0.025 + Math.random() * 0.03, 2600 + Math.random() * 1800, 1500, 0.05 + Math.random() * 0.05, 1.4); } }          // det sprakar
  }
  function isKnack(x, z) {
    const Fx = V.Fx, L = V.Ljud; isHamring(x, z);
    if (Fx) for (let k = 0; k < 6; k++) { const a = Math.random() * 6.283, s = slump(0.2, 0.5); Fx.spawn({ x, y: Math.max(0.05, Geo.groundAt(x, z) + 0.03), z, vx: Math.cos(a) * s, vy: slump(0.5, 0.9), vz: Math.sin(a) * s, g: 5, size: 0.04, r: 0.72, gr: 0.86, b: 1, a: 1, max: 0.45 }); }
    if (L && L.ton && L.ac) { const t = L.ac.currentTime; L.ton(760, t, 0.07, 'triangle', 0.09, 330); L.sus(t, 0.04, 3200, 1800, 0.05, 1.2); L.ton(2900, t + 0.01, 0.45, 'sine', 0.035, 650); L.ton(1900, t + 0.04, 0.3, 'sine', 0.02, 500); }
  }
  function plask(x, z) {
    const Fx = V.Fx, L = V.Ljud, is = World.iceAt && World.iceAt(x, z);
    if (is) { isKnack(x, z); return; }          // isen
    if (Fx) {
      for (let k = 0; k < 11; k++) { const a = Math.random() * 6.283, s = slump(0.25, 0.75); Fx.spawn({ x: x + Math.cos(a) * 0.04, y: 0.04, z: z + Math.sin(a) * 0.04, vx: Math.cos(a) * s, vy: slump(1.3, 2.1), vz: Math.sin(a) * s, g: 7, size: slump(0.045, 0.065), r: 0.84, gr: 0.93, b: 1, a: 0.95, max: slump(0.45, 0.6) }); }
      Fx.spawn({ x, y: 0.06, z, size: 0.22, grow: 0.7, r: 0.95, gr: 0.98, b: 1, a: 0.35, max: 0.35 });
    }
    ring(x, z, 0.012, 0.75, 0); ring(x, z, 0.014, 0.45, 0.25);
    if (L && L.sus && L.ac) { const t = L.ac.currentTime; L.sus(t, 0.3, 1500, 380, 0.08, 1.0); L.ton(360, t + 0.01, 0.11, 'sine', 0.05, 820); }
  }

  // ---- träden ----
  // Vilket träd trycket träffade: kronan och stammen som de syns på skärmen (marken under fingret ligger ofta en bit bakom trädet).
  // Står flera i vägen tar det som står närmast kameran trycket.
  const vT = new THREE.Vector3();
  function tradVid(sx, sy, g) {
    if (!g || !World.traden) return null; const cam = Scene.camera.position; let bast = null, bd = 1e9;
    for (const t of World.traden(g.x, g.z, 3.2)) {
      const a = skarm(t.x, t.y, t.z), b = a && skarm(t.x, t.y + t.sk * 1.3, t.z), h = b ? Math.abs(a.y - b.y) : 0; if (h < 8) continue;
      const mx = (a.x + b.x) / 2, my = a.y - h * 0.62, rx = Math.max(7, h * 0.32), ry = h * 0.5;
      const e = ((sx - mx) / rx) ** 2 + ((sy - my) / ry) ** 2; if (e > 1) continue;
      const d = e < 0.6 ? cam.distanceTo(vT.set(t.x, t.y + t.sk * 0.6, t.z)) : 1000 + e; if (d < bd) { bd = d; bast = t; }          // mitt på ett träd: det främsta; i kanten: det man var närmast
    }
    return bast;
  }
  // Trädet gungar som en fjäder (world.js, PETA_TRAD: trycket står precis på stammen), grannarna svajar lite,
  // och det yr ut några löv eller barr ur kronan, eller snö på vintern, med ett prassel.
  // Ett tryck i snön (Johannes 2026-11-30: "När man trycker i snön så ska de vara tydligare än vad det är nu att snön yr omkring, nu är de bara
  // några små bollar som kommer upp", och sedan "för mycket nu, ett mellanting av alternativen, med fördel åt den första"): ett moln av snödamm som pyser upp och driver undan, och flingor som kastas upp och dalar ner igen.
  function snoYr(x, z, y, stor) {
    const Fx = V.Fx; if (!Fx) return; const k0 = stor || 1, vx0 = 0.3, vz0 = 0.1;          // en svag vind tar molnet åt sidan
    for (let k = 0; k < Math.round(7 * k0); k++) { const a = Math.random() * 6.283, s = slump(0.3, 0.8); Fx.spawn({ x: x + Math.cos(a) * 0.08, y: y + 0.05, z: z + Math.sin(a) * 0.08, vx: Math.cos(a) * s + vx0, vy: slump(0.25, 0.65), vz: Math.sin(a) * s + vz0, g: 0.04, drag: 2.0, size: slump(0.16, 0.26) * k0, grow: 0.45, r: 0.78, gr: 0.84, b: 0.95, a: 0.45, max: slump(0.9, 1.4) }); }          // snödammet: blågrått som snö i skugga, annars syns det inte mot snön
    for (let k = 0; k < Math.round(22 * k0); k++) { const a = Math.random() * 6.283, s = slump(0.25, 0.85); Fx.spawn({ x, y: y + 0.04, z, vx: Math.cos(a) * s + vx0 * 0.6, vy: slump(0.7, 1.4), vz: Math.sin(a) * s + vz0 * 0.6, g: 1.5, drag: 1.3, size: slump(0.05, 0.08), r: k % 3 ? 1 : 0.86, gr: k % 3 ? 1 : 0.9, b: 1, a: 1, max: slump(1.3, 2.1), golv: 1 }); }          // flingorna, några i skugga
  }
  function trad(t) {
    stot(t.x, t.z, 1.3);
    const Fx = V.Fx, L = V.Ljud, lov = t.sort === 'bjork' || t.sort === 'ek', topp = t.y + t.sk * 0.95;
    if (Fx) {
      const sno = World.snowAt ? World.snowAt(t.x, t.z) : 0, host = U.uAutumn.value, kal = U.uBare.value;
      const ut = (n, c, sz, extra) => { for (let k = 0; k < n; k++) { const a = Math.random() * 6.283, s = slump(0.35, 0.8), f = typeof c === 'function' ? c(k) : c; Fx.spawn(Object.assign({ x: t.x + Math.cos(a) * 0.12, y: topp + slump(-0.15, 0.1), z: t.z + Math.sin(a) * 0.12, vx: Math.cos(a) * s, vy: slump(0.35, 0.75), vz: Math.sin(a) * s, g: 0.9, drag: 1.7, size: sz, r: f[0], gr: f[1], b: f[2], a: 1, max: slump(1.3, 1.9), golv: 1 }, extra)); } };
      if (sno > 0.35 && (!lov || kal > 0.5)) { ut(22, [0.95, 0.97, 1], slump(0.06, 0.09), { a: 0.9 }); snoYr(t.x, t.z, topp - 0.1, 0.5); }          // snön yr ur kronan, med ett moln av snödamm
      else if (lov && kal < 0.6) ut(host > 0.3 ? 9 : 8, k => host > 0.3 ? [[0.86, 0.6, 0.12], [0.78, 0.32, 0.08], [0.9, 0.74, 0.2]][k % 3] : [[0.46, 0.7, 0.24], [0.58, 0.78, 0.3]][k % 2], 0.085);          // löv: gula och röda på hösten, gröna annars
      else if (!lov) ut(8, k => [[0.34, 0.6, 0.32], [0.46, 0.68, 0.34]][k % 2], 0.07);          // barr och små kvistar
    }
    if (L && L.sus && L.ac) { const a = L.ac.currentTime; L.sus(a, 0.5, 3200, 1500, 0.06, 0.7); L.sus(a + 0.12, 0.4, 2600, 1300, 0.035, 0.7); }          // prassel i grenarna
  }

  // ---- saker som studsar till: huggkubben och vedtraven, städet och ässjan (folkliv.js ställer dem i världen och flyttar dem inte) ----
  const studs = [], rc = new THREE.Raycaster(), vN = new THREE.Vector2();
  function saker() {
    const ut = [], O = V.Folkliv && V.Folkliv.orter; if (!O) return ut;
    for (const id in O) { const o = O[id]; for (const v of o.ved || []) if (v.g) ut.push(...v.g.children); if (o.smedja && o.smedja.g) ut.push(...o.smedja.g.children); }
    return ut.filter(m => m.isMesh && synlig(m));
  }
  function sakVid(sx, sy) {
    const L = saker(); if (!L.length) return null; const r = Scene.renderer.domElement.getBoundingClientRect();
    vN.set((sx - r.left) / r.width * 2 - 1, -((sy - r.top) / r.height) * 2 + 1); rc.setFromCamera(vN, Scene.camera);
    const t = rc.intersectObjects(L, false)[0]; return t ? { m: t.object, d: t.distance } : null;
  }
  function studsa(m) {
    let s = studs.find(q => q.m === m); if (!s) { s = { m, s0: m.scale.clone(), y0: m.position.y }; studs.push(s); }
    s.t = 0; const L = V.Ljud;
    if (L && L.ton && L.ac) { const t = L.ac.currentTime; L.ton(170, t, 0.09, 'triangle', 0.09, 110); L.sus(t, 0.06, 1400, 600, 0.04, 1.0); }          // ett dovt tock i trä
  }
  // Studsen: först lite ihoptryckt, sedan ett litet hopp och en gungning som klingar av (en halv sekund)
  function studsSteg(dt) {
    for (let i = studs.length - 1; i >= 0; i--) {
      const s = studs[i]; s.t += dt; const a = s.t, m = s.m;
      if (a > 0.7 || !m.parent) { m.scale.copy(s.s0); m.position.y = s.y0; studs.splice(i, 1); continue; }
      const k = Math.sin(a * 22) * Math.exp(-a * 7), hopp = a < 0.3 ? 0.06 * Math.sin(Math.PI * a / 0.3) : 0;
      m.scale.set(s.s0.x * (1 - 0.12 * k), s.s0.y * (1 + 0.2 * k), s.s0.z * (1 - 0.12 * k)); m.position.y = s.y0 + hopp;
    }
  }

  // ---- ett tryck ----
  const P = V.Peta = {
    tryck(sx, sy) {
      if (!far()) return null;
      if (V.Klockor && V.Klockor.tryck && V.Klockor.tryck(sx, sy)) return 'klocka';          // kyrkklockorna ringer (modelltråden, js/klockor.js): de går först
      const u = gubbeVid(sx, sy), f = flaggaVid(sx, sy), s = sakVid(sx, sy);          // duken går före folket som står framför stången
      if (f && f.pa) { flagga(f.m); return 'flagga'; }
      if (s && (!u || s.d < Scene.camera.position.distanceTo(vD.set(u.x, Geo.groundAt(u.x, u.z) + 0.4, u.z)) - 0.15)) { studsa(s.m); return 'sak'; }          // det som står närmast kameran
      { const sb = bollVid(sx, sy); if (sb) { butta(sb, sx, sy); return 'snoboll'; } }          // snöbollen
      if (u) { gubbe(u); return 'gubbe'; }
      { const b = brasaVid(sx, sy); if (b) { brasa(b); return 'brasa'; } }          // lägerelden
      const g = Scene.groundPoint(sx, sy); if (!g) return null;
      const t = tradVid(sx, sy, g); if (t) { trad(t); return 'trad'; }
      if (f) { flagga(f.m); return 'flagga'; }          // nära en flagga, och inget annat träffades
      if (vatten(g.x, g.z)) { plask(g.x, g.z); return 'vatten'; }
      stot(g.x, g.z, 1.3); const L = V.Ljud, ljud = L && L.ac && L.ton && L.sus, t0 = ljud ? L.ac.currentTime : 0;
      if ((World.iceAt && World.iceAt(g.x, g.z)) || (U.uIce.value > 0.55 && Geo.riverAt && Geo.riverAt(g.x, g.z) < 0.05)) { isKnack(g.x, g.z); return 'is'; }          // isen på en sjö, en älv eller Åsunden, också med snö på
      if (World.snowAt && World.snowAt(g.x, g.z) > 0.35) { snoYr(g.x, g.z, Geo.groundAt(g.x, g.z)); snoSamla(g.x, g.z); if (ljud) { L.sus(t0, 0.13, 1100, 520, 0.07, 0.9); L.sus(t0 + 0.09, 0.1, 900, 450, 0.045, 0.9); } }          // snön knarrar
      else if (ljud) { L.ton(118, t0, 0.1, 'sine', 0.1, 68); L.sus(t0, 0.06, 650, 280, 0.035, 1.0); }          // ett dovt dunk i marken
      return 'mark';          // bredvid träden: de närmaste svajar lite; i snön yr det
    },
    // ett och samma tryck körs bara en gång, vem som än frågar först (main.js frågar för att folket ska gå före staden, Johannes 2026-11-30)
    tryckE(e) { if (P._e !== e) { P._e = e; P._r = null; try { P._r = P.tryck(e.clientX, e.clientY); } catch (err) { console.warn('peta', err); } } return P._r; },
    traffNagon(e) { return /^(gubbe|hjalte|flagga|klocka|sak|brasa)$/.test(P.tryckE(e) || ''); },
    _ringar: ringar, _flaggor: flaggor, _isKnack: (x, z) => isKnack(x, z), _bollar: bollar
  };
  // ringarna på vattnet vidgas och bleknar, och gamla tryck stängs av (efter fem sekunder rör de ingenting)
  if (V.Fx && V.Fx.update) {
    const fx0 = V.Fx.update;
    V.Fx.update = function (dt) {
      const r0 = fx0.apply(this, arguments);
      try {
        for (const r of ringar) { if (r.t >= r.dur) continue; r.t += dt; const f = clamp(r.t / r.dur, 0, 1); r.m.visible = r.t > 0 && r.t < r.dur; if (!r.m.visible) continue; r.m.scale.setScalar(0.06 + r.max * (1 - Math.pow(1 - f, 2.2))); r.m.material.opacity = 0.55 * Math.pow(1 - f, 1.4); }
        for (const q of U.uPeta.value) if (q.w > 0 && U.uTime.value - q.z > 5) q.w = 0;
        studsSteg(dt); vakSteg(); bollSteg(dt);
      } catch (e) { console.warn('peta', e); }
      return r0;
    };
  }
  // Trycket räknas som i scene.js: fingret eller musen har inte flyttats mer än 6 bildpunkter, och bara ett finger är nere.
  // Den här lyssnaren tar aldrig trycket ifrån spelet (ingen preventDefault, ingen stopPropagation).
  const cv = document.getElementById('view');
  if (cv) {
    let ned = null;
    cv.addEventListener('pointerdown', e => { ned = e.isPrimary ? { x: e.clientX, y: e.clientY } : null; });
    cv.addEventListener('pointermove', e => { if (ned && e.isPrimary && Math.hypot(e.clientX - ned.x, e.clientY - ned.y) > 6) ned = null; });
    cv.addEventListener('pointercancel', () => { ned = null; });
    cv.addEventListener('pointerup', e => { const d = ned; ned = null; if (!d || !e.isPrimary || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6) return; P.tryckE(e); });
  }
})();
