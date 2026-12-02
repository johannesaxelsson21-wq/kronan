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
  // ---- isen ----
  // Ett knack på isen: isflisor, ett hårt knack och isens sjungande klang (Johannes 2026-11-30: "det ska låta som man slår på isen när man
  // trycker på isen, så det är skillnad på is, snö, vatten, mark").
  // Isen går sönder där man trycker (Johannes 2026-12-02: "när man trycker spricker det och går sönder, och man kan öppna upp isen med att trycka
  // mer bredvid för där man trycker tar man bort isen ... så man kan göra stora sammanhängande hål och inte små modeller överallt"). Inga modeller:
  // här räknas hur sönderslagen isen är i rutor om World.IS.STOR kartenheter, och färgprogrammen för vattnet och älvarna (world.js, ISEN_GLSL)
  // tar bort isen där den är krossad, så att vattnet under syns. Hålets kant följer flakens kanter.
  //  - tryck 1: knack, och sprickor strålar ut; tryck 2 på samma ställe: fler och längre sprickor, det knakar; tryck 3: isen brister och vattnet syns
  //  - alltid tre tryck (Johannes 2026-12-02: "man ska alltid behöva trycka 3 ggr för att isen ska spricka"), också vid kanten av ett hål: där
  //    bryts ett nytt stycke loss vid tredje trycket, så hålet växer dit man trycker. Ett tryck i öppet vatten plaskar bara
  //  - 40 sekunder efter senaste trycket i ett hål (och hål som hänger ihop med det) fryser det från kanten och inåt: först mörk nyis, som vitnar
  //  - i slag och filmer, och när isen går upp på våren, är isen hel igen på en gång; kommer någon gående fryser hålet ihop framför dem
  function isYta(x, z) { return Math.max(0.02, Geo.groundAt(x, z)) + 0.012; }
  const Is = (() => {
    const K = World.IS, tex = U.uIsTex && U.uIsTex.value; if (!K || !tex || !U.uIsRuta) return null;
    const S = K.STOR, N = K.N, AW = N * 4, data = tex.image.data, rutor = [], kallor = [];          // rutorna med skada, och var sprickorna strålar ut ifrån
    const STANG = 0.55, VILA = 40, FRONT = 1.0, LAK = 0.03, NYIS = 14;          // under STANG är isen hel; VILA s innan den fryser; hur fort kanten fryser inåt, sprickorna läker och nyisen vitnar (per sekund)
    for (let i = 0; i < K.RUTOR; i++) rutor.push({ i, gx: 0, gz: 0, pa: false, D: new Float32Array(N * N), Y: new Float32Array(N * N), D2: new Float32Array(N * N), t: 0, skriv: false });
    let smutsig = false, acc = 0;
    const nu = () => performance.now() / 1000;
    function hitta(gx, gz) { for (const r of rutor) if (r.pa && r.gx === gx && r.gz === gz) return r; return null; }
    function tom(r) { r.pa = false; r.D.fill(0); r.Y.fill(0); r.skriv = true; smutsig = true; }
    function ny(gx, gz) {
      let r = rutor.find(q => !q.pa); if (!r) { r = rutor.reduce((a, b) => a.t < b.t ? a : b); tom(r); }          // alla upptagna: den som legat orörd längst fryser
      r.pa = true; r.gx = gx; r.gz = gz; r.t = nu(); return r;
    }
    function las(x, z) { const gx = Math.floor(x / S), gz = Math.floor(z / S), r = hitta(gx, gz); if (!r) return 0; return r.D[clamp(Math.floor((z / S - gz) * N), 0, N - 1) * N + clamp(Math.floor((x / S - gx) * N), 0, N - 1)]; }
    // Penseln: full styrka inom plat * R, sedan mjukt ner till noll vid R. Utan max läggs v till; med max höjs skadan till minst v (sprickorna runt om).
    function pensel(x, z, R, plat, v, max, t) {
      for (let gx = Math.floor((x - R) / S); gx <= Math.floor((x + R) / S); gx++) for (let gz = Math.floor((z - R) / S); gz <= Math.floor((z + R) / S); gz++) {
        const r = hitta(gx, gz) || ny(gx, gz); r.t = t; r.skriv = true;
        const i0 = clamp(Math.floor(((x - R) / S - gx) * N), 0, N - 1), i1 = clamp(Math.ceil(((x + R) / S - gx) * N), 0, N - 1), j0 = clamp(Math.floor(((z - R) / S - gz) * N), 0, N - 1), j1 = clamp(Math.ceil(((z + R) / S - gz) * N), 0, N - 1);
        for (let j = j0; j <= j1; j++) { const wz = (gz + (j + 0.5) / N) * S; for (let i = i0; i <= i1; i++) {
          const wx = (gx + (i + 0.5) / N) * S, d = Math.hypot(wx - x, wz - z); if (d >= R) continue;
          const f = 1 - ease((d - plat * R) / (R - plat * R)), k = j * N + i; r.D[k] = max ? Math.max(r.D[k], v * f) : Math.min(1, r.D[k] + v * f); if (r.D[k] >= 0.7) r.Y[k] = 1; } }
      }
      smutsig = true;
    }
    // ett hål som går över flera rutor fryser som ett: rutor med skada bredvid en som man just tryckt i får samma tid
    function binda(t) {
      const ko = rutor.filter(r => r.pa && r.t === t);
      while (ko.length) { const a = ko.pop(); for (const r of rutor) if (r.pa && r.t !== t && Math.abs(r.gx - a.gx) <= 1 && Math.abs(r.gz - a.gz) <= 1) { r.t = t; ko.push(r); } }
    }
    // var man har tryckt och hur många gånger på ungefär samma ställe; vid tredje trycket går isen sönder där och räkningen börjar om
    const slag = [];
    function slagVid(x, z, t) {
      for (let k = slag.length - 1; k >= 0; k--) if (t - slag[k].t > VILA) slag.splice(k, 1);
      let s = null, bd = 0.25; for (const o of slag) { const d = Math.hypot(o.x - x, o.z - z); if (d < bd) { bd = d; s = o; } }
      if (!s) { s = { x, z, n: 0 }; slag.push(s); if (slag.length > 80) slag.shift(); }
      s.n++; s.t = t; if (s.n >= 3) slag.splice(slag.indexOf(s), 1); return s;
    }
    function kalla(x, z, t) {
      const s = kallor.find(o => Math.hypot(o.x - x, o.z - z) < 0.28); if (s) { s.len = Math.min(1.05, s.len + 0.27); s.t = t; return; }
      if (kallor.length >= K.SLAG) kallor.splice(kallor.indexOf(kallor.reduce((a, b) => a.t < b.t ? a : b)), 1);          // den äldsta sprickstjärnan släpper
      kallor.push({ x, z, len: 0.5, seed: 0.05 + Math.random() * 0.9, t });
    }
    function skriv() {
      for (const r of rutor) { if (!r.skriv) continue; r.skriv = false; const ox = (r.i % 4) * N, oy = Math.floor(r.i / 4) * N;
        for (let j = 0; j < N; j++) { let o = ((oy + j) * AW + ox) * 2, k = j * N; for (let i = 0; i < N; i++, k++, o += 2) { data[o] = r.D[k] * 255 + 0.5 | 0; data[o + 1] = r.Y[k] * 255 + 0.5 | 0; } } }
      tex.needsUpdate = true; let pa = 0;
      rutor.forEach(r => { U.uIsRuta.value[r.i].set(r.gx, r.gz, r.pa ? 1 : 0); if (r.pa) pa = 1; });
      for (let k = kallor.length - 1; k >= 0; k--) if (las(kallor[k].x, kallor[k].z) < 0.01) kallor.splice(k, 1);          // isen har läkt där
      U.uIsSlag.value.forEach((v, k) => { const s = kallor[k]; if (s) v.set(s.x, s.z, s.len, s.seed); else v.set(0, 0, 0, 0); });
      U.uIsPa.value = pa; smutsig = false;
    }
    function granne(r, i, j) {
      if (i >= 0 && i < N && j >= 0 && j < N) return r.D[j * N + i];
      const dx = i < 0 ? -1 : i >= N ? 1 : 0, dz = j < 0 ? -1 : j >= N ? 1 : 0, o = hitta(r.gx + dx, r.gz + dz); return o ? o.D[(j - dz * N) * N + (i - dx * N)] : 0;
    }
    // Hålet fryser från kanten och inåt: där hel is ligger bredvid sjunker skadan fort (FRONT per sekund), annars läker sprickorna sakta (LAK).
    function frys(r, h) {
      const D = r.D, Y = r.Y, D2 = r.D2; let kvar = false;
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const k = j * N + i; let d = D[k];
        if (d > 0) { if (d >= STANG && Math.min(granne(r, i - 1, j), granne(r, i + 1, j), granne(r, i, j - 1), granne(r, i, j + 1)) < STANG) d -= h * FRONT; d = Math.max(0, d - h * LAK); }
        if (d < STANG && Y[k] > 0) Y[k] = Math.max(0, Y[k] - h / NYIS);
        D2[k] = d; if (d > 0.004 || Y[k] > 0.004) kvar = true;
      }
      D.set(D2); r.skriv = true; smutsig = true; if (!kvar) tom(r);
    }
    // ingen går ner sig: där någon går (gläntorna kring dem som går, och hjälten) fryser hålet ihop till nyis
    function frysRunt(x, z, R) {
      for (let gx = Math.floor((x - R) / S); gx <= Math.floor((x + R) / S); gx++) for (let gz = Math.floor((z - R) / S); gz <= Math.floor((z + R) / S); gz++) {
        const r = hitta(gx, gz); if (!r) continue; let rord = false;
        const i0 = clamp(Math.floor(((x - R) / S - gx) * N), 0, N - 1), i1 = clamp(Math.ceil(((x + R) / S - gx) * N), 0, N - 1), j0 = clamp(Math.floor(((z - R) / S - gz) * N), 0, N - 1), j1 = clamp(Math.ceil(((z + R) / S - gz) * N), 0, N - 1);
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const k = j * N + i; if (r.D[k] >= STANG - 0.05 && Math.hypot((gx + (i + 0.5) / N) * S - x, (gz + (j + 0.5) / N) * S - z) < R) { r.D[k] = STANG - 0.05; rord = true; } }
        if (rord) { r.skriv = true; smutsig = true; }
      }
    }
    function folket() {
      const ut = [], v = U.uFri.value, rr = U.uFriR.value;
      for (let k = 0; k < v.length; k++) if (rr[k] > 0) { const q = v[k]; ut.push([q.x, q.y], [q.z, q.w], [(q.x + q.z) / 2, (q.y + q.w) / 2]); }          // positiv radie: någon som går (negativ är bara fri sikt, world.js)
      try { const W = V.Varld, g = W && W.gustavVid && W.gustavVid(); if (g) ut.push([g.x, g.z]); } catch (e) { /* ingen hjälte */ }
      return ut;
    }
    function stort() {          // ett slag, en film eller våren: isen är hel
      const I = V.Intro, G = V.Game, W = V.Varld;
      return U.uIce.value < 0.55 || !!(I && (I.aktiv || I.ifilm || I.tar)) || !!(G && G.s && G.skede && G.skede() === 'strid') || !!(W && W.slagNu && W.slagNu());
    }
    const Is = {
      // ett tryck på isen: 'knack', 'knakar' (andra trycket), 'brak' (isen brister), 'kant' (bryter loss vid ett hål) eller 'vak' (i hålet)
      tryck(x, z) {
        const t = nu();
        if (las(x, z) >= 0.9) { pensel(x, z, 0.3, 0.4, 0.3, false, t); binda(t); skriv(); return 'vak'; }          // i öppet vatten: bara ett plask
        let nara = 0; for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283; nara = Math.max(nara, las(x + Math.cos(a) * 0.2, z + Math.sin(a) * 0.2), las(x + Math.cos(a) * 0.38, z + Math.sin(a) * 0.38)); }
        const s = slagVid(x, z, t), n = Math.min(3, s.n);          // skadan sätts (inte läggs till), så tryck bredvid varandra gör det aldrig lättare: alltid tre
        pensel(s.x, s.z, 0.5, 0.55, [0.3, 0.56, 1][n - 1], true, t); pensel(s.x, s.z, 1.0, 0.15, n === 1 ? 0.1 : 0.14, true, t); kalla(s.x, s.z, t);
        binda(t); skriv(); return n === 1 ? 'knack' : n === 2 ? 'knakar' : nara >= 0.8 ? 'kant' : 'brak';
      },
      oppen(x, z) { return las(x, z) >= 0.7; },          // öppet vatten (eller ett flak) där: snöbollen stannar vid kanten
      rensa() { rutor.forEach(r => { if (r.pa) tom(r); }); kallor.length = 0; slag.length = 0; skriv(); },
      steg(dt) {
        if (!rutor.some(r => r.pa)) return;
        if (stort()) { Is.rensa(); return; }
        acc += dt; let n = 0;
        while (acc >= 0.2 && n++ < 3) {          // fem gånger i sekunden, lika fort hur fort datorn än ritar
          const t = nu(); acc -= 0.2;
          for (const p of folket()) frysRunt(p[0], p[1], 0.7);
          for (const r of rutor) if (r.pa && t - r.t > VILA) frys(r, 0.2);
        }
        if (acc > 0.6) acc = 0;
        if (smutsig) skriv();
      },
      _rutor: rutor, _kallor: kallor, _las: las
    };
    return Is;
  })();
  // ett plask i vattnet (också i ett hål i isen): några stänk, två ringar som vidgas och ett plask
  function plaskVatten(x, z, rs) {
    const Fx = V.Fx, L = V.Ljud;
    if (Fx) {
      for (let k = 0; k < 11; k++) { const a = Math.random() * 6.283, s = slump(0.25, 0.75); Fx.spawn({ x: x + Math.cos(a) * 0.04, y: 0.04, z: z + Math.sin(a) * 0.04, vx: Math.cos(a) * s, vy: slump(1.3, 2.1), vz: Math.sin(a) * s, g: 7, size: slump(0.045, 0.065), r: 0.84, gr: 0.93, b: 1, a: 0.95, max: slump(0.45, 0.6) }); }
      Fx.spawn({ x, y: 0.06, z, size: 0.22, grow: 0.7, r: 0.95, gr: 0.98, b: 1, a: 0.35, max: 0.35 });
    }
    ring(x, z, 0.012, 0.75 * (rs || 1), 0); ring(x, z, 0.014, 0.45 * (rs || 1), 0.25);
    if (L && L.sus && L.ac) { const t = L.ac.currentTime; L.sus(t, 0.3, 1500, 380, 0.08, 1.0); L.ton(360, t + 0.01, 0.11, 'sine', 0.05, 820); }
  }
  // isflisor som yr när isen spricker eller brister
  function flisor(x, z, n, v0, v1, max) {
    const Fx = V.Fx; if (!Fx) return;
    for (let k = 0; k < n; k++) { const a = Math.random() * 6.283, s = slump(v0, v1); Fx.spawn({ x, y: isYta(x, z), z, vx: Math.cos(a) * s, vy: slump(1.0, 1.8), vz: Math.sin(a) * s, g: 7, size: slump(0.04, 0.07), r: 0.84, gr: 0.93, b: 1, a: 0.95, max }); }
  }
  // Brasan (Johannes 2026-11-30: "brasan ska ha ett eget klick också, att de sprakar och flammar till"): ett tryck på en lägereld får den att
  // flamma upp med en kvast gnistor och lite rök, och det sprakar en stund. Eldarna står i Bygge.smoke (slag 'eld').
  // Snöbollen (Johannes 2026-11-30: "I snön kanske man kan trycka å göra en stor snöboll som man kan butta runt?"): trycker man fyra gånger på
  // samma ställe i snön blir det en snöboll. Ett tryck på bollen buttar iväg den bort från en: den rullar, tar upp snö och lämnar ett spår.
  // Johannes 2026-12-02: "Snöbollen ska bara bli större och större tills den kör fast, det blir kul, men inte överdrivet stor, så växa lite segare
  // än idag", "när den fastnar mot ett hus eller träd", "Den ska bara fastna där, inte försvinna": den växer hela tiden när den rullar i snön, allt
  // långsammare mot BOLL_MAX, och rullar den in i ett hus, ett träd, vattnet eller ett hål i isen kör den fast där. Ett tryck från andra hållet
  // rullar loss den; ett tryck mot det den fastnat i får den bara att gunga. Ingen boll försvinner förrän snön smälter.
  // Snögubbar (Johannes 2026-12-02: "om man rullar 2 på varandra, så sätts de på varandra, så man kan bygga snögubbar", "de är så stora som man själv
  // rullar så man får se till att de har rätt storlek"): en boll som rullar in i en lika stor eller större boll klättrar upp och sätts ovanpå. Tre på
  // varandra blir en snögubbe med två stenar som ögon och kvistar som armar. Det som står staplat rullar inte, det gungar bara.
  const bollar = [], snoTryck = [], BOLL_MAX = 0.6, BOLL_N = 40;
  let bollGeo = null;
  const vaxt = r => Math.max(0, 1 - Math.pow(Math.max(0, r - 0.2) / (BOLL_MAX - 0.2), 1.5));          // hur fort bollen växer: 1 som liten, 0 vid BOLL_MAX
  const botten = b => { while (b.pa) b = b.pa; return b; }, toppen = b => { while (b.ovan) b = b.ovan; return b; };
  const stapel = b => { const ut = []; for (let o = botten(b); o; o = o.ovan) ut.push(o); return ut; };
  function puff(x, y, z, n) { const Fx = V.Fx; if (Fx) for (let k = 0; k < n; k++) { const a = Math.random() * 6.283, s = slump(0.2, 0.6); Fx.spawn({ x, y, z, vx: Math.cos(a) * s, vy: slump(0.3, 0.8), vz: Math.sin(a) * s, g: 2, drag: 1.5, size: slump(0.05, 0.08), r: 0.96, gr: 0.98, b: 1, a: 0.9, max: 0.6 }); } }
  function knarr() { const L = V.Ljud; if (L && L.ac && L.sus) { const t = L.ac.currentTime; L.sus(t, 0.16, 800, 380, 0.07, 0.9); L.sus(t + 0.12, 0.12, 650, 320, 0.05, 0.9); } }
  function duns() { const L = V.Ljud; if (L && L.ac && L.ton && L.sus) { const t = L.ac.currentTime; L.ton(120, t, 0.14, 'sine', 0.07, 75); L.sus(t, 0.18, 700, 300, 0.06, 0.9); } }
  function snoSamla(x, z) {
    const nu = performance.now() / 1000;
    const b = bollar.find(o => Math.hypot(o.x - x, o.z - z) < o.r + 0.35);
    if (b) { if (!b.pa && !b.ovan) b.r = Math.min(BOLL_MAX, b.r + 0.025 * vaxt(b.r)); return; }          // trycker man bredvid en boll växer den
    let s = snoTryck.find(o => Math.hypot(o.x - x, o.z - z) < 0.6 && nu - o.t < 3); if (!s) { s = { x, z, n: 0 }; snoTryck.push(s); if (snoTryck.length > 8) snoTryck.shift(); }
    s.n++; s.t = nu; if (s.n < 4) return; snoTryck.splice(snoTryck.indexOf(s), 1);
    if (bollar.length >= BOLL_N) return;          // så många bollar räcker: snön yr bara
    if (!bollGeo) { const mb = new V.MB(); mb.snow = 0; mb.blob(0, 0, 0, 1, 1, 1, '#f4f7fc', { low: '#c9d4e6', snow: 0 }); bollGeo = mb.geometry(); }
    const m = new THREE.Mesh(bollGeo, V.Bygge.material()); m.castShadow = true; m.userData.hinderEj = true; Scene.scene.add(m);
    bollar.push({ x: s.x, z: s.z, y: Geo.groundAt(s.x, s.z) + 0.18, r: 0.2, vx: 0, vz: 0, m, smalt: 0, fast: null, pa: null, ovan: null, gung: 9 });
    const L = V.Ljud; if (L && L.ac && L.sus) L.sus(L.ac.currentTime, 0.25, 700, 350, 0.08, 0.9);
  }
  function bollVid(sx, sy) {
    let bast = null, bd = 1e9;
    for (const b of bollar) { const p = skarm(b.x, b.y, b.z), q = skarm(b.x, b.y + b.r, b.z); if (!p || !q) continue; const rp = Math.max(18, Math.hypot(q.x - p.x, q.y - p.y) * 1.3), d = Math.hypot(p.x - sx, p.y - sy); if (d < rp && d < bd) { bd = d; bast = b; } }
    return bast;
  }
  function gunga(b, dx, dz) { b.gung = 0; b.gdx = dx; b.gdz = dz; }
  function butta(b, sx, sy) {
    // bort från en, och åt sidan om man trycker på bollens kant: trycker man till vänster om mitten rullar den åt höger
    const c = Scene.camera.position, p = skarm(b.x, b.y, b.z), q = skarm(b.x, b.y + b.r, b.z);
    let fx = b.x - c.x, fz = b.z - c.z; const fl = Math.hypot(fx, fz) || 1; fx /= fl; fz /= fl;
    const rp = p && q ? Math.max(12, Math.hypot(q.x - p.x, q.y - p.y)) : 20, sid = p ? clamp((p.x - sx) / rp, -1, 1) * 0.8 : 0;
    let dx = fx - fz * sid, dz = fz + fx * sid; const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L;
    if (b.pa || b.ovan) { gunga(botten(b), dx, dz); knarr(); return; }          // det som står staplat rullar inte, det gungar
    if (b.fast && dx * b.fast[0] + dz * b.fast[1] > 0.5) { gunga(b, dx, dz); knarr(); puff(b.x + b.fast[0] * b.r, b.y, b.z + b.fast[1] * b.r, 4); return; }          // fast mot hindret: den gungar bara
    b.fast = null; const v = 2.4 / Math.pow(b.r / 0.2, 0.5); b.vx += dx * v; b.vz += dz * v;          // ju större, desto tyngre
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
  // kör fast: bollen stannar där den är, med en snöpuff mot det den rullade in i
  function stanna(b, fart) {
    const ux = b.vx / fart, uz = b.vz / fart; b.fast = [ux, uz]; b.vx = 0; b.vz = 0;
    if (fart > 0.25) { puff(b.x + ux * b.r, b.y, b.z + uz * b.r, Math.round(4 + fart * 4)); duns(); }
  }
  // en boll klättrar upp på en annan: den lyfts i en båge och vrids rätt (alla i stapeln vrids så att den mörkare sidan är nedåt)
  function klattra(b, t) {
    b.pa = t; t.ovan = b; b.vx = 0; b.vz = 0; b.fast = null; b.kl = { t: 0, x: b.x, y: b.y, z: b.z };
    for (const o of stapel(b)) o.rat = { q0: o.m.quaternion.clone(), q1: new THREE.Quaternion(), t: 0 };
    puff(b.x, b.y, b.z, 6); knarr();
  }
  // tre på varandra: en snögubbe, vänd mot kameran, med två stenar som ögon och kvistar som armar
  let stenGeo = null, stenMat = null, kvistMat = null, morotGeo = null, morotMat = null;
  function kladd(st) {
    const B = st[0], c = Scene.camera.position, ang = Math.atan2(c.x - B.x, c.z - B.z), q1 = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ang);
    st.forEach(o => { o.rat = { q0: o.m.quaternion.clone(), q1: q1.clone(), t: 0 }; });
    if (!stenGeo) { stenGeo = new THREE.DodecahedronGeometry(1, 0); stenMat = new THREE.MeshLambertMaterial({ color: 0x3b3a3f }); kvistMat = new THREE.MeshLambertMaterial({ color: 0x5a4330 }); }
    if (!morotGeo) { morotGeo = new THREE.ConeGeometry(0.1, 0.55, 7, 2); morotGeo.translate(0, 0.275, 0); morotGeo.rotateX(Math.PI / 2); morotMat = new THREE.MeshLambertMaterial({ color: 0xe0782a }); }
    const del = [], huvud = st[2].m, mitt = st[1].m;
    for (const s of [-1, 1]) { const e = new THREE.Mesh(stenGeo, stenMat); e.scale.setScalar(0.12); e.position.set(s * 0.3, 0.3, 0.88); e.rotation.set(Math.random() * 3, Math.random() * 3, 0); huvud.add(e); del.push(e); }          // ögonen
    { const n = new THREE.Mesh(morotGeo, morotMat); n.position.set(0, 0.06, 0.9); n.rotation.set(0.12 + Math.random() * 0.1, (Math.random() - 0.5) * 0.3, 0); n.castShadow = true; huvud.add(n); del.push(n); }          // morotsnäsan
    const kvist = (far, x, y, z, dx, dy, dz, len, tj) => { const g = new THREE.CylinderGeometry(tj * 0.6, tj, len, 5); g.translate(0, len / 2, 0); const m = new THREE.Mesh(g, kvistMat); m.position.set(x, y, z); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx, dy, dz).normalize()); m.castShadow = true; far.add(m); del.push(m); return m; };
    for (const s of [-1, 1]) { kvist(mitt, s * 0.8, 0.2, 0, s, 0.55, 0.05, 1.15, 0.075); kvist(mitt, s * 1.45, 0.56, 0.03, s * 0.5, 1, 0.1, 0.35, 0.045); kvist(mitt, s * 1.6, 0.64, 0.03, s, 0.15, -0.1, 0.32, 0.04); }          // armarna, med en klyka i änden
    B.gubbe = del;
  }
  function bortStapel(st) { for (const o of st) { Scene.scene.remove(o.m); sparBort(o); const i = bollar.indexOf(o); if (i >= 0) bollar.splice(i, 1); } const B = st[0]; if (B.gubbe) { B.gubbe.forEach(m => { if (m.geometry !== stenGeo && m.geometry !== morotGeo) m.geometry.dispose(); }); B.gubbe = null; } }
  const vB = new THREE.Vector3();
  function bollSteg(dt) {
    const H = V.Hinder;
    for (let i = bollar.length - 1; i >= 0; i--) {
      const b = bollar[i]; if (!b || b.pa) continue;          // det som står ovanpå följer den nedersta
      const sno = World.snowAt ? World.snowAt(b.x, b.z) : 0, fart = Math.hypot(b.vx, b.vz);
      if (fart > 0.01 && !b.ovan) {
        let nx = b.x + b.vx * dt, nz = b.z + b.vz * dt, klev = false;
        // en annan boll: klättra upp på den om man är lika stor eller mindre än den översta, knuffa den om den står ensam och är mindre; annars fast
        const o = bollar.find(q => q !== b && !q.pa && Math.hypot(q.x - nx, q.z - nz) < (b.r + q.r) * 0.85);
        if (o) {
          const t = toppen(o), n = stapel(o).length;
          if (n < 3 && b.r <= t.r + 0.005) { klattra(b, t); klev = true; }
          else if (n === 1) { o.vx += b.vx * 0.7; o.vz += b.vz * 0.7; o.fast = null; b.vx *= 0.25; b.vz *= 0.25; duns(); }
          else stanna(b, fart);
          nx = b.x; nz = b.z;
        } else if ((H && H.avst && H.avst(nx, nz) < b.r * 0.8) || (World.traden && World.traden(nx, nz, b.r + 0.12).length > 0) || (Geo.sdAt(nx, nz) < 0.05 && !(World.iceAt && World.iceAt(nx, nz))) || (Is && Is.oppen(nx, nz))) { stanna(b, fart); nx = b.x; nz = b.z; }          // ett hus, ett träd, vattnet eller ett hål i isen
        if (klev) continue;
        const d = Math.hypot(nx - b.x, nz - b.z); if (d > 0) { vB.set(b.vz, 0, -b.vx).normalize(); b.m.rotateOnWorldAxis(vB, d / b.r); }          // den rullar
        b.x = nx; b.z = nz; if (sno > 0.35 && d > 0) { b.r = Math.min(BOLL_MAX, b.r + d * 0.03 * vaxt(b.r)); sparLagg(b); }          // och tar upp snö och lämnar ett spår
        const f = Math.exp(-dt * 1.6); b.vx *= f; b.vz *= f;
      }
      if (sno < 0.2) b.smalt += dt; else b.smalt = 0;
      const st = stapel(b), k = Math.max(0, 1 - b.smalt / 6);
      st.forEach(o => { if (o.spar) o.spar.m.material.opacity = 0.85 * k; });
      if (k <= 0) { bortStapel(st); continue; }          // smälter när snön går bort, hela snögubben och spåren med den
      const g = b.gung || 0, amp = g < 2 ? Math.sin(g * 13) * Math.exp(-g * 3.2) : 0; b.gung = g + dt;          // gungar till när man trycker
      let y = Geo.groundAt(b.x, b.z);
      st.forEach((o, lv) => {
        const rr = o.r * k; y += lv ? (st[lv - 1].r * k + rr) * 0.8 : rr * 0.88;
        const off = amp * 0.03 * (lv * 1.2 + 0.3); let tx = b.x + (b.gdx || 0) * off, tz = b.z + (b.gdz || 0) * off, ty = y;
        if (o.kl) { o.kl.t += dt / 0.45; const f = Math.min(1, o.kl.t), e = ease(f); tx = lerp(o.kl.x, tx, e); tz = lerp(o.kl.z, tz, e); ty = lerp(o.kl.y, ty, e) + Math.sin(Math.PI * f) * 0.2;
          if (f >= 1) { o.kl = null; o.x = b.x; o.z = b.z; puff(tx, ty - rr, tz, 5); duns(); if (st.length === 3 && !b.gubbe && st.every(q => !q.kl)) kladd(st); } }
        if (o.rat) { o.rat.t += dt / 0.4; o.m.quaternion.copy(o.rat.q0).slerp(o.rat.q1, ease(o.rat.t)); if (o.rat.t >= 1) o.rat = null; }
        if (lv && !o.kl) { o.x = b.x; o.z = b.z; }
        o.y = ty; o.m.scale.setScalar(rr); o.m.position.set(tx, ty, tz);
      });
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
    const L = V.Ljud, ljud = L && L.ton && L.sus && L.ac, svar = Is ? Is.tryck(x, z) : 'knack', t0 = ljud ? L.ac.currentTime : 0;
    if (svar === 'vak') { plaskVatten(x, z, 0.32); flisor(x, z, 5, 0.2, 0.5, 0.5); return; }          // i hålet: flaket trycks under med ett plask
    { const Fx = V.Fx; if (Fx) for (let k = 0; k < 6; k++) { const a = Math.random() * 6.283, s = slump(0.2, 0.5); Fx.spawn({ x, y: Math.max(0.05, Geo.groundAt(x, z) + 0.03), z, vx: Math.cos(a) * s, vy: slump(0.5, 0.9), vz: Math.sin(a) * s, g: 5, size: 0.04, r: 0.72, gr: 0.86, b: 1, a: 1, max: 0.45 }); } }
    if (ljud && svar !== 'kant') { L.ton(760, t0, 0.07, 'triangle', 0.09, 330); L.sus(t0, 0.04, 3200, 1800, 0.05, 1.2); L.ton(2900, t0 + 0.01, 0.45, 'sine', 0.035, 650); L.ton(1900, t0 + 0.04, 0.3, 'sine', 0.02, 500); }          // knacket
    if (svar === 'knakar') { if (ljud) { L.sus(t0, 0.18, 2600, 700, 0.09, 0.8); L.ton(95, t0, 0.35, 'sine', 0.09, 55); L.ton(3400, t0 + 0.02, 0.6, 'sine', 0.03, 520); } }          // det knakar till
    else if (svar === 'brak') { flisor(x, z, 16, 0.3, 0.8, 0.7); if (ljud) { L.sus(t0, 0.35, 1800, 300, 0.12, 0.7); L.ton(70, t0, 0.6, 'sine', 0.12, 40); L.sus(t0 + 0.25, 0.3, 1500, 380, 0.07, 1.0); } }          // isen brister
    else if (svar === 'kant') { flisor(x, z, 10, 0.25, 0.7, 0.6); if (ljud) { L.sus(t0, 0.16, 2400, 800, 0.09, 0.8); L.ton(105, t0, 0.3, 'sine', 0.08, 60); L.ton(3100, t0 + 0.02, 0.45, 'sine', 0.025, 600); L.sus(t0 + 0.12, 0.25, 1500, 380, 0.06, 1.0); } }          // ett stycke is bryts loss och slår i vattnet
  }
  function plask(x, z) {
    if (World.iceAt && World.iceAt(x, z)) { isKnack(x, z); return; }          // isen
    plaskVatten(x, z);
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
    _ringar: ringar, _flaggor: flaggor, _isKnack: (x, z) => isKnack(x, z), _bollar: bollar, _is: Is
  };
  // ringarna på vattnet vidgas och bleknar, och gamla tryck stängs av (efter fem sekunder rör de ingenting)
  if (V.Fx && V.Fx.update) {
    const fx0 = V.Fx.update;
    V.Fx.update = function (dt) {
      const r0 = fx0.apply(this, arguments);
      try {
        for (const r of ringar) { if (r.t >= r.dur) continue; r.t += dt; const f = clamp(r.t / r.dur, 0, 1); r.m.visible = r.t > 0 && r.t < r.dur; if (!r.m.visible) continue; r.m.scale.setScalar(0.06 + r.max * (1 - Math.pow(1 - f, 2.2))); r.m.material.opacity = 0.55 * Math.pow(1 - f, 1.4); }
        for (const q of U.uPeta.value) if (q.w > 0 && U.uTime.value - q.z > 5) q.w = 0;
        studsSteg(dt); if (Is) Is.steg(dt); bollSteg(dt);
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
