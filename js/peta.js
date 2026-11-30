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
  function plask(x, z) {
    const Fx = V.Fx, L = V.Ljud, is = World.iceAt && World.iceAt(x, z);
    if (is) {          // isen: ett knäpp och lite isflisor
      if (Fx) for (let k = 0; k < 6; k++) { const a = Math.random() * 6.283, s = slump(0.2, 0.5); Fx.spawn({ x, y: 0.05, z, vx: Math.cos(a) * s, vy: slump(0.5, 0.9), vz: Math.sin(a) * s, g: 5, size: 0.04, r: 0.72, gr: 0.86, b: 1, a: 1, max: 0.45 }); }
      if (L && L.ton && L.ac) { const t = L.ac.currentTime; L.ton(2300, t, 0.05, 'triangle', 0.035, 1700); L.ton(1600, t + 0.05, 0.06, 'triangle', 0.025, 1200); }
      return;
    }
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
  // några små bollar som kommer upp"): ett moln av snödamm som pyser upp och driver undan, och flingor som kastas upp och dalar ner igen.
  function snoYr(x, z, y, stor) {
    const Fx = V.Fx; if (!Fx) return; const k0 = stor || 1, vx0 = 0.3, vz0 = 0.1;          // en svag vind tar molnet åt sidan
    for (let k = 0; k < Math.round(20 * k0); k++) { const a = Math.random() * 6.283, s = slump(0.4, 1.2); Fx.spawn({ x: x + Math.cos(a) * 0.08, y: y + 0.05, z: z + Math.sin(a) * 0.08, vx: Math.cos(a) * s + vx0, vy: slump(0.25, 0.65), vz: Math.sin(a) * s + vz0, g: 0.04, drag: 2.0, size: slump(0.28, 0.46) * k0, grow: 0.9, r: 0.72, gr: 0.8, b: 0.94, a: 0.62, max: slump(1.4, 2.2) }); }          // snödammet: blågrått som snö i skugga, annars syns det inte mot snön
    for (let k = 0; k < Math.round(55 * k0); k++) { const a = Math.random() * 6.283, s = slump(0.25, 1.2); Fx.spawn({ x, y: y + 0.04, z, vx: Math.cos(a) * s + vx0 * 0.6, vy: slump(0.9, 1.9), vz: Math.sin(a) * s + vz0 * 0.6, g: 1.5, drag: 1.3, size: slump(0.06, 0.11), r: k % 3 ? 1 : 0.86, gr: k % 3 ? 1 : 0.9, b: 1, a: 1, max: slump(1.3, 2.1), golv: 1 }); }          // flingorna, några i skugga
  }
  function trad(t) {
    stot(t.x, t.z, 1.3);
    const Fx = V.Fx, L = V.Ljud, lov = t.sort === 'bjork' || t.sort === 'ek', topp = t.y + t.sk * 0.95;
    if (Fx) {
      const sno = World.snowAt ? World.snowAt(t.x, t.z) : 0, host = U.uAutumn.value, kal = U.uBare.value;
      const ut = (n, c, sz, extra) => { for (let k = 0; k < n; k++) { const a = Math.random() * 6.283, s = slump(0.35, 0.8), f = typeof c === 'function' ? c(k) : c; Fx.spawn(Object.assign({ x: t.x + Math.cos(a) * 0.12, y: topp + slump(-0.15, 0.1), z: t.z + Math.sin(a) * 0.12, vx: Math.cos(a) * s, vy: slump(0.35, 0.75), vz: Math.sin(a) * s, g: 0.9, drag: 1.7, size: sz, r: f[0], gr: f[1], b: f[2], a: 1, max: slump(1.3, 1.9), golv: 1 }, extra)); } };
      if (sno > 0.35 && (!lov || kal > 0.5)) { ut(30, [0.95, 0.97, 1], slump(0.06, 0.1), { a: 0.95 }); snoYr(t.x, t.z, topp - 0.1, 0.7); }          // snön yr ur kronan, med ett moln av snödamm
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
      if (u) { gubbe(u); return 'gubbe'; }
      const g = Scene.groundPoint(sx, sy); if (!g) return null;
      const t = tradVid(sx, sy, g); if (t) { trad(t); return 'trad'; }
      if (f) { flagga(f.m); return 'flagga'; }          // nära en flagga, och inget annat träffades
      if (vatten(g.x, g.z)) { plask(g.x, g.z); return 'vatten'; }
      stot(g.x, g.z, 1.3); if (World.snowAt && World.snowAt(g.x, g.z) > 0.35) snoYr(g.x, g.z, Geo.groundAt(g.x, g.z)); return 'mark';          // bredvid träden: de närmaste svajar lite; i snön yr det
    },
    _ringar: ringar, _flaggor: flaggor
  };
  // ringarna på vattnet vidgas och bleknar, och gamla tryck stängs av (efter fem sekunder rör de ingenting)
  if (V.Fx && V.Fx.update) {
    const fx0 = V.Fx.update;
    V.Fx.update = function (dt) {
      const r0 = fx0.apply(this, arguments);
      try {
        for (const r of ringar) { if (r.t >= r.dur) continue; r.t += dt; const f = clamp(r.t / r.dur, 0, 1); r.m.visible = r.t > 0 && r.t < r.dur; if (!r.m.visible) continue; r.m.scale.setScalar(0.06 + r.max * (1 - Math.pow(1 - f, 2.2))); r.m.material.opacity = 0.55 * Math.pow(1 - f, 1.4); }
        for (const q of U.uPeta.value) if (q.w > 0 && U.uTime.value - q.z > 5) q.w = 0;
        studsSteg(dt);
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
    cv.addEventListener('pointerup', e => { const d = ned; ned = null; if (!d || !e.isPrimary || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6) return; try { P.tryck(e.clientX, e.clientY); } catch (err) { console.warn('peta', err); } });
  }
})();
