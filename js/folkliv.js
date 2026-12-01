// Folklivet (Johannes 2026-11-29: "NPC:er i städer och på landet som lever och har ett syfte"). Folket i orterna har sysslor som passar
// platsen och årstiden på kartan: smeden slår vid städet, månglarna står vid stånden på torget och köparna kommer dit, hamnfolket bär
// säckar och kaggar från bryggan till köpmännens hus (bara när vattnet är öppet; ligger isen står hamnen stilla), kvinnorna bär vatten
// i ämbar från stranden. Den som inte har en fast syssla går med ett ärende mellan husen, handlar, står och pratar en stund med några
// andra (två till fyra, och den som talar gör små gester) eller sätter sig och vilar en stund på bänken vid husväggen eller vid elden.
// Varld._folk skapar folket (V.Varld.vandrare) som förut; här får de sina sysslor. Alla vägar räknas runt husen (V.Hinder.vag), och den som
// står eller sitter gör det på en fri plats (V.Hinder.fri/bra). Redskapen ritas i ett svep efter gubbarna. Källor: docs/folkliv.md.
(function () {
  'use strict';
  const V = window.VASA; if (!V || !V.Varld || !V.Folk || !V.Hinder || !V.Bygge || !V.MB) return;
  const W = V.Varld, F = V.Folk, H = V.Hinder, Geo = V.Geo, World = V.World, B = V.Bygge, MB = V.MB;
  const K = B.K, SKALA = 1.4, ri = (a, b) => a + Math.random() * (b - a), valj = l => l[Math.floor(Math.random() * l.length)];
  const mot = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
  const vatten = (x, z) => Geo.sdAt(x, z) < 0.2 || (Geo.riverAt && Geo.riverAt(x, z) < 0.3);
  const torr = (x, z) => Geo.sdAt(x, z) > 0.5 && !(Geo.riverAt && Geo.riverAt(x, z) < 0.5);          // en bit upp från strandkanten (Varld._iHus räknar allt närmare vattnet än 0,4 som i vattnet)
  // Syns den som står i (x, z) från kameran? Kameran står söderut, men inte alltid rakt söderut (den tittar på något annat en bit bort),
  // så strålen prövas rakt söderut och snett åt båda håll, i en lägre vinkel (36 grader) än kamerans lägsta (40). Den får inte gå under något tak.
  const TL = Math.tan(36 * Math.PI / 180), TL2 = Math.tan(27 * Math.PI / 180);
  function ses(x, z, bred) { const tl = bred ? TL2 : TL; for (const a of bred ? [0, 0.6, -0.6, 0.95, -0.95] : [0, 0.6, -0.6]) { const hx = Math.sin(a), hz = Math.cos(a); for (let s = 0.15; s < 6; s += 0.1) { const y = 0.55 + s * tl; if (y > 3.5) break; if (H.hojd(x + hx * s, z + hz * s) > y) return false; } } return true; }
  const m4 = new THREE.Matrix4(), m5 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), p3 = new THREE.Vector3(), s3 = new THREE.Vector3(), e3 = new THREE.Euler();
  let scene = null, vagBudget = 0;

  // ---- redskapen (i gubbens egna mått, samma som js/gubbar.js: handen till höger vid x 0,14, axlarna i höjd 0,4) ----
  // De som hålls i handen (hand: h eller v) byggs i greppets mått: handens mitt i origo och skaftet framåt längs +z (V.Folk.grepp sätter dem i handen).
  const TRA = '#8a6a45', TRA2 = '#5f4630', JARN = '#5a5f66', JARN2 = '#3c4046';
  const RED = {
    // smedens hammare: skaftet framåt ur handen, huvudet längst ut
    hammare: { hand: 'h', max: 24, bygg: b => { b.box(0, -0.011, 0.08, 0.022, 0.022, 0.2, '#7b6650'); b.box(0, -0.035, 0.17, 0.045, 0.07, 0.06, JARN, { low: JARN2 }); } },
    // en säck på vänster axel
    sack: { max: 40, bygg: b => { b.blob(-0.11, 0.43, -0.02, 0.085, 0.07, 0.14, '#c9b38a', { low: '#9a8460', snow: 0 }); b.box(-0.11, 0.47, 0.115, 0.03, 0.03, 0.03, '#9a8460'); } },
    // en liten kagge på höger axel, liggande
    kagge: { max: 30, bygg: b => { b.push().move(0.1, 0.44, -0.11).rotX(Math.PI / 2); b.cyl(0, 0, 0, 0.068, 0.068, 0.2, 8, TRA, { low: TRA2, cap: '#a5835a', capSnow: 0 }); b.cyl(0, 0.03, 0, 0.072, 0.072, 0.02, 8, '#3a3028'); b.cyl(0, 0.15, 0, 0.072, 0.072, 0.02, 8, '#3a3028'); b.pop(); } },
    // ett ämbar av laggade stavar i var hand (ett vattenok är inte belagt för 1500-talets Sverige, ämbaren är det: docs/folkliv.md)
    ambarH: { hand: 'h', max: 30, bygg: b => ambar(b, 1) },
    ambarV: { hand: 'v', max: 30, bygg: b => ambar(b, -1) },
    // skäran: kort skaft framåt ur handen och ett böjt blad (säden skars med skära, höet slogs med lie)
    skara: { hand: 'h', max: 40, bygg: b => { b.box(0, -0.012, 0.035, 0.024, 0.024, 0.11, '#7b6650'); for (let k = 0; k <= 6; k++) { const a = k / 6 * Math.PI; b.box(-0.06 + Math.cos(a) * 0.06, -0.009, 0.1 + Math.sin(a) * 0.06, 0.026, 0.012, 0.026, '#9aa0a8', { low: '#7a8088' }); } } },
    // lien: orvet från vänster hand (övre handtaget) snett ner framför kroppen till bladet på marken, höger hand på det mellersta handtaget,
    // bladet längs marken åt vänster (gubben svänger hela kroppen; V.Folk sätter händerna på handtagen)
    lie: { max: 30, bygg: b => { const T = [-0.04, 0.34, 0.09], B0 = [0.32, 0.07, 0.28], H0 = [0.061, 0.264, 0.143]; stav(b, T, B0, 0.022, '#7b6650'); b.box(T[0], T[1] - 0.012, T[2] + 0.02, 0.02, 0.024, 0.05, '#6b5640'); b.box(H0[0], H0[1] - 0.01, H0[2] + 0.025, 0.02, 0.02, 0.06, '#6b5640');
      b.push().move(B0[0], B0[1] - 0.006, B0[2]).rotY(1.0); b.box(-0.13, 0, 0, 0.26, 0.012, 0.04, '#9aa0a8', { low: '#7a8088' }); b.box(-0.3, 0, 0.006, 0.1, 0.012, 0.026, '#9aa0a8', { low: '#7a8088' }); b.pop(); } },
    // skottkärran: handtagen i händerna, lådan och hjulet framför (skottkärran användes vid Kopparberget redan på 1500-talet: docs/folkliv.md)
    karra: { max: 20, bygg: b => karra(b, '#7a5040') },
    karraS: { max: 20, bygg: b => karra(b, '#8a8d93') }
  };
  function karra(b, malm) { for (const s of [-1, 1]) b.box(s * 0.12, 0.17, 0.25, 0.022, 0.022, 0.42, '#7b6650'); b.box(0, 0.13, 0.36, 0.26, 0.09, 0.24, TRA, { low: TRA2 }); b.box(0, 0.215, 0.36, 0.2, 0.02, 0.18, malm); b.push().move(0, 0.06, 0.53).rotZ(Math.PI / 2); b.cyl(0, -0.02, 0, 0.06, 0.06, 0.04, 8, '#5f4630', { cap: '#5f4630', capSnow: 0 }); b.pop(); for (const s of [-1, 1]) b.box(s * 0.1, 0, 0.3, 0.02, 0.1, 0.02, TRA2); }
  function ambar(b, s) { b.box(0, -0.039, -0.024, 0.012, 0.05, 0.012, '#4a3a2c'); b.cyl(0, -0.139, -0.024, 0.042, 0.05, 0.1, 8, TRA, { low: TRA2, cap: '#5a7a8a', capSnow: 0 }); b.cyl(0, -0.114, -0.024, 0.052, 0.052, 0.012, 8, '#3a3028'); }          // hänger under handen
  // en smal låda från punkt A till punkt B (lievets orv)
  function stav(b, A, B0, w, hex) { const d = new THREE.Vector3(B0[0] - A[0], B0[1] - A[1], B0[2] - A[2]), L = d.length(); b.push(); b.m.multiply(new THREE.Matrix4().compose(new THREE.Vector3(A[0], A[1], A[2]), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(1, 1, 1))); b.box(0, 0, 0, w, L, w, hex); b.pop(); }
  const KOMB = { ambar: ['ambarH', 'ambarV'] };          // ett redskap som är flera delar
  // det man sitter på: en bänk vid husväggen och en stock vid elden (sitsen i höjd med gubbens säte, js/gubbar.js läge 3)
  const SATE = {
    bank: b => { b.box(0, 0.074, -0.03, 0.4, 0.024, 0.12, '#8a7256', { low: '#6f5c49' }); for (const s of [-1, 1]) b.box(s * 0.16, 0, -0.03, 0.035, 0.074, 0.1, '#6f5c49'); },
    stock: b => { b.push().move(0, 0.05, -0.03).rotZ(Math.PI / 2); b.cyl(0, -0.22, 0, 0.05, 0.05, 0.44, 7, '#7a5a3a', { low: '#5a4028', cap: '#c8a878', capSnow: 0 }); b.pop(); },
    // och det som står kvar där man arbetar: huggkubben med ett vedträ, vedtraven bredvid, och kärvarna på åkern efter skördefolket
    kubbe: b => { b.cyl(0, 0, 0, 0.075, 0.07, 0.09, 7, '#7a5a3a', { low: '#5a4028', cap: '#b8946a', capSnow: 0 }); b.cyl(0.01, 0.09, 0, 0.03, 0.03, 0.08, 6, '#8a6a45', { cap: '#c8a878', capSnow: 0 }); },
    trave: b => { for (let r = 0; r < 3; r++) for (let k = 0; k < 4 - r; k++) { b.push().move(-0.12 + k * 0.08 + r * 0.04, 0.035 + r * 0.06, 0).rotX(Math.PI / 2); b.cyl(0, -0.11, 0, 0.035, 0.035, 0.22, 6, r % 2 ? '#8a6a45' : '#7a5a3a', { cap: '#c8a878', capSnow: 0 }); b.pop(); } },
    karve: b => { b.cyl(0, 0, 0, 0.06, 0.035, 0.18, 7, '#d8b860', { low: '#b8963e', cap: '#e8cc78', capSnow: 0 }); b.cyl(0, 0.09, 0, 0.04, 0.04, 0.02, 7, '#a07a30'); b.cone(0, 0.18, 0, 0.045, 0.06, 7, '#e2c470', { snowLow: 0, snowTip: 0 }); }
  };
  const SITT_NED = 0.117;          // så långt sjunker gubben när han sätter sig (benen 1,1 radianer fram kring höften i 0,215)
  const satesMesh = {};
  function nat(fn, max) { const b = new MB(); b.snow = 0; fn(b); const m = new THREE.InstancedMesh(b.geometry(), B.material(true), max); m.castShadow = true; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.count = 0; m.userData.hinderEj = 1; return m; }
  function init(sc) {
    if (scene === sc) return; scene = sc;
    for (const k in RED) { const r = RED[k]; r.mesh = nat(r.bygg, r.max); sc.add(r.mesh); }
    for (const k in SATE) { satesMesh[k] = nat(SATE[k], 40); sc.add(satesMesh[k]); }
  }

  // ---- orterna: var dörrarna, stånden, bryggan, stranden, smedjan och sätena finns ----
  const orter = {};
  function ort(id, t) {
    const tm = W.tomt[id]; if (!tm) return null; let o = orter[id];
    if (!o || o.tm !== tm) o = orter[id] = { id, tm, b: tm.b, p: tm.p, grupper: [], sate: [], dorrar: [], stand: [], strand: null, koll: -1e9, smedja: null };
    if (t - o.koll > 4) { o.koll = t; try { kartlagg(o); } catch (e) { console.warn('folkliv', e); } }
    return o;
  }
  const W2 = (o, x, z) => [o.p.x + x * K, o.p.z + z * K];
  // åkrarna som Bygge målar runt byarna (World.Paint.field), så att folket vet var de ligger
  const akrar = [];
  if (World.Paint && World.Paint.field) { const f0 = World.Paint.field; World.Paint.field = function (x, z, w, d, a) { if (!akrar.some(f => Math.abs(f.x - x) < 0.01 && Math.abs(f.z - z) < 0.01)) akrar.push({ x, z, w, d, a }); return f0.apply(this, arguments); }; }
  const akerPunkt = (f, u, v) => [f.x + u * Math.cos(f.a) - v * Math.sin(f.a), f.z + u * Math.sin(f.a) + v * Math.cos(f.a)];
  // årstiden som den syns på kartan (World.season.t: 0 är nyår, 0,5 den första juli): vårsådd, slåtter, skörd, vinter. Källor: docs/folkliv.md.
  function sasong(o) {
    const t = World.season ? World.season.t : 0.5;
    if (World.snowAt(o.p.x, o.p.z) > 0.3) return 'vinter';
    if (t >= 0.3 && t < 0.42) return 'sadd';          // mitten av april till slutet av maj
    if (t >= 0.53 && t < 0.62) return 'slatter';       // från mitten av juli till mitten av augusti
    if (t >= 0.62 && t < 0.74) return 'skord';        // från mitten av augusti till slutet av september
    return null;
  }
  function kartlagg(o) {
    const tm = o.tm, b = o.b, P = tm._plan;
    // husen och deras dörrar: i en stad tomterna i stadsplanen, annars husen i byn (de står med dörren mot vägen eller mitten)
    o.dorrar = [];
    if (P) for (const q of P.hus) { if (!q.tagen) continue; const c = W2(o, q.x, q.z), f = [Math.sin(q.a), Math.cos(q.a)], d = [c[0] + f[0] * 0.78, c[1] + f[1] * 0.78]; if (H.fri(d[0], d[1], 0.16) && !vatten(d[0], d[1])) o.dorrar.push({ c, f, d, a: q.a }); }
    else for (let i = tm.vag.length; i < tm.occ.length; i++) { const q = tm.occ[i]; if (q[2] < 0.42 || q[2] > 1.0 || Math.hypot(q[0], q[1] - 0.5) < 0.3) continue; const c = W2(o, q[0], q[1]); if (vatten(c[0], c[1])) continue; const L = Math.hypot(q[0], q[1] - 0.5) || 1, f = [-q[0] / L, -(q[1] - 0.5) / L], d = [c[0] + f[0] * (q[2] * K + 0.15), c[1] + f[1] * (q[2] * K + 0.15)]; if (H.fri(d[0], d[1], 0.16) && !vatten(d[0], d[1])) o.dorrar.push({ c, f, d, a: Math.atan2(f[0], f[1]), r: q[2] * K * 0.75 }); }
    for (const d of o.dorrar) d.syns = ses(d.d[0], d.d[1]);
    o.synliga = o.dorrar.filter(d => d.syns);          // ärendena går helst till dörrar som syns från kameran
    // torget och stånden: månglaren står på norra sidan (med ansiktet mot kameran), köparna på den södra
    o.torg = null; o.stand = o.stand || [];
    if (P && P.torg) {
      const T = P.torg; o.torg = T; const alla = [[-0.6, -0.45], [0.6, 0.45], [0.6, -0.45], [-0.6, 0.45]], n = alla.length - T.stand.length;
      for (let i = 0; i < n; i++) {
        if (o.stand[i]) { const st = o.stand[i]; st.salj = st.salj0 && H.fri(st.salj0[0], st.salj0[1], 0.15) && ses(st.salj0[0], st.salj0[1]) ? st.salj0 : null; st.kund = st.kund0.filter(q => H.fri(q[0], q[1], 0.15) && ses(q[0], q[1])); continue; }          // har något byggts framför sedan
        const u = alla[i][0] * T.TU, v = alla[i][1] * T.TV, c = W2(o, u * T.ux + v * T.vx, T.z + u * T.uz + v * T.vz);
        let f = [Math.sin(T.a), Math.cos(T.a)]; if (f[1] < 0) f = [-f[0], -f[1]];          // f pekar söderut, mot köparna
        const s = [f[1], -f[0]], salj = [c[0] - f[0] * 0.5, c[1] - f[1] * 0.5], kund = [-1, 1].map(k => [c[0] + f[0] * 0.5 + s[0] * k * 0.2, c[1] + f[1] * 0.5 + s[1] * k * 0.2]);
        o.stand[i] = { c, salj0: salj, kund0: kund, salj: H.fri(salj[0], salj[1], 0.15) && ses(salj[0], salj[1]) ? salj : null, kund: kund.filter(q => H.fri(q[0], q[1], 0.15) && ses(q[0], q[1])), saljare: null, kunder: [] };          // ett stånd där månglaren skyms (bakom ett torn) står tomt
      }
    }
    // hamnen: där bryggorna går ut (Bygge hamn), och en punkt ute i vattnet för att se om det är is
    o.kaj = null;
    if (tm.kaj && o.p.hav) {
      const dx = o.p.hav.x - o.p.x, dz = o.p.hav.z - o.p.z, d = Math.hypot(dx, dz) || 1; let s = 0.5; for (; s < d + 2; s += 0.1) if (Geo.sdAt(o.p.x + dx / d * s, o.p.z + dz / d * s) < 0.1) break;
      const kx = o.p.x + dx / d * (s - 0.4), kz = o.p.z + dz / d * (s - 0.4), q = H.plats(kx, kz, 0.16);
      o.kaj = { p: q, is: [o.p.x + dx / d * (s + 0.8), o.p.z + dz / d * (s + 0.8)], ang: Math.atan2(dx, dz) };
    }
    o.hamnOppen = !!o.kaj && !World.iceAt(o.kaj.is[0], o.kaj.is[1]) && ses(o.kaj.p[0], o.kaj.p[1]);          // (och bara där man ser bryggan)          // när isen ligger seglar ingen: hamnen står stilla
    // stranden där man hämtar vatten (en gång per ort: stranden flyttar sig inte)
    if (!o.strand) {
      o.strand = []; const R = tm.R * 1.1;
      for (let k = 0; k < 28; k++) {
        const a = k / 28 * 6.2832, ux = Math.sin(a), uz = Math.cos(a); let sista = null;
        for (let r = 0.6; r < R; r += 0.15) { const x = o.p.x + ux * r, z = o.p.z + uz * r; if (vatten(x, z)) { if (sista) o.strand.push({ p: sista, ang: a, r }); break; } if (r > 0.9 && torr(x, z)) sista = [x, z]; }
      }
      // inte på en borggård, och dit man går utan stora omvägar (inte runt en mur)
      const bp = tm.borgPos ? W2(o, tm.borgPos[0], tm.borgPos[1]) : null, br = (b.borg === 'stockholm' ? 2.2 : 1.6) * K + 0.6, fran = o.torg ? W2(o, o.torg.x, o.torg.z) : [o.p.x, o.p.z + 0.5 * K];
      const langd = v => { let s = 0; for (let i = 1; i < v.length; i++) s += Math.hypot(v[i][0] - v[i - 1][0], v[i][1] - v[i - 1][1]); return s; };
      o.strand = o.strand.filter(q => !(bp && Math.hypot(q.p[0] - bp[0], q.p[1] - bp[1]) < br) && !(o.kaj && Math.hypot(q.p[0] - o.kaj.p[0], q.p[1] - o.kaj.p[1]) < 0.8)).sort((a, c) => a.r - c.r).slice(0, 8)
        .filter(q => { const v = H.fri(q.p[0], q.p[1], 0.16) && H.vag(fran, q.p, 0.15, true); return v && langd(v) < Math.hypot(q.p[0] - fran[0], q.p[1] - fran[1]) * 1.8 + 1.2; }).slice(0, 5);
    }
    o.stranden = o.strand.filter(q => H.fri(q.p[0], q.p[1], 0.16) && ses(q.p[0], q.p[1]));          // där inget hus har byggts sedan, och där man syns
    // byn: åkrarna runt den och en eller två vedplatser (huggkubbe och vedtrave) vid stugornas solsida
    if (b.slag === 'bygd') {
      o.akrar = akrar.filter(f => Math.hypot(f.x - o.p.x, f.z - o.p.z) < tm.R * 2.4 && torr(f.x, f.z)).sort((a, c) => Math.hypot(a.x - o.p.x, a.z - o.p.z) - Math.hypot(c.x - o.p.x, c.z - o.p.z)).slice(0, 4);          // de närmaste: ingen går långt genom skogen (träden kliver undan för ett begränsat antal grupper, js/hinder.js)
      if (sasong(o) !== 'skord' && o.karvar && o.karvar.length) { o.karvar = []; satenAndrade = true; }          // skörden är bärgad
      o.ved = (o.ved || []).filter(v => { const ok = ses(v.plats[0], v.plats[1], 1) && H.fri(v.plats[0], v.plats[1], 0.12); if (!ok) rivGrupp(v.g); return ok; });          // har ett hus byggts framför: vedplatsen flyttar
      if (o.ved.length < 2) for (const d of o.dorrar) {
        if (o.ved.length >= 2) break; const k = [d.c[0] + 0.55, d.c[1] + (d.r || 0.8) + 0.4], pl = [k[0] - 0.47, k[1] + 0.04], tr = [k[0] + 0.36, k[1] - 0.1];
        if (Math.hypot(k[0] - o.p.x, k[1] - o.p.z - 0.5 * K) < 2.6 || o.ved.some(v => Math.hypot(v.kubbe[0] - k[0], v.kubbe[1] - k[1]) < 2.5) || (o.sate || []).some(s => Math.hypot(s.p[0] - k[0], s.p[1] - k[1]) < 0.9)) continue;
        if (!H.fri(k[0], k[1], 0.2) || !H.fri(pl[0], pl[1], 0.3) || !H.fri(tr[0], tr[1], 0.22) || vatten(k[0], k[1]) || vatten(pl[0], pl[1]) || !ses(pl[0], pl[1], 1)) continue;
        o.ved.push(vedplats(o, k, pl, tr));
      }
    }
    // gruvan: gruvhålet, malmhögarna, hyttan (där röken stiger högt) och milorna (B.smoke, Bygge: gruvans steg)
    if (b.slag === 'gruva') {
      const hal = W2(o, 0, -0.2), halR = 1.25 * K + 0.5, hog = [], hyttor = [], fore = o.gruva ? o.gruva.hog : [];
      for (let i = tm.vag.length; i < tm.occ.length; i++) { const q = tm.occ[i]; if (Math.abs(q[2] - 0.3) < 1e-6) { const c = W2(o, q[0], q[1]); for (const [sx, sz] of [[1, 0.1], [-1, 0.1], [0, 1], [0.7, 0.7], [-0.7, 0.7]]) { const pl = [c[0] + sx * 0.34, c[1] + sz * 0.34]; if (H.fri(pl[0], pl[1], 0.18) && !vatten(pl[0], pl[1]) && ses(pl[0], pl[1], 1)) { const g0 = fore.find(q => Math.hypot(q.c[0] - c[0], q.c[1] - c[1]) < 0.01 && Math.hypot(q.plats[0] - pl[0], q.plats[1] - pl[1]) < 0.01); hog.push(g0 || { c, plats: pl, ang: mot(pl, c), vem: null }); break; } } } }
      for (const s of (B.smoke || [])) if (s.bas === o.id && s.y - o.p.y > 0.9 * K * 0.9) { const c = [s.x - 0.2 * K, s.z], d = H.plats(c[0], c[1] + 0.95, 0.18); if (ses(d[0], d[1])) hyttor.push({ c, d, ang: mot(d, c) }); }
      o.gruva = { hal, halR, hog, hyttor };
    }
    // smedjan: i en stad på en ledig tomt i kanten av det som är byggt, när staden har vuxit lite.
    // Har staden sedan vuxit så att ett hus skymmer smeden, flyttar smedjan ut till den nya kanten.
    const S = o.smedja; if (S && !(H.fri(S.plats[0], S.plats[1], 0.16) && ses(S.plats[0], S.plats[1], 1))) rivSmedja(o);
    if (!o.smedja && b.slag === 'stad' && P && o.dorrar.length >= 7) smedja(o);
    // sätena: bänkar vid husväggarna som vetter mot söder, stockar runt elden i en by
    sate(o);
  }
  function smedja(o) {
    const tm = o.tm, P = tm._plan; let ut = 0; for (const q of P.hus) if (q.tagen) ut = Math.max(ut, Math.hypot(q.x, q.z));
    const kand = P.hus.filter(q => !q.tagen && Math.hypot(q.x, q.z) > ut * 0.7 && Math.hypot(q.x, q.z) < ut + 0.7 && Math.cos(q.a) > -0.2 && tm.ok(q.x, q.z, 0.35)).sort((a, c) => Math.abs(Math.hypot(a.x, a.z) - ut) - Math.abs(Math.hypot(c.x, c.z) - ut));          // i kanten av det som är byggt
    const torrt = (x, z, r) => !vatten(x, z) && !vatten(x + r, z) && !vatten(x - r, z) && !vatten(x, z + r) && !vatten(x, z - r);
    for (const q of kand) {
      const c = W2(o, q.x, q.z), f = [Math.sin(q.a), Math.cos(q.a)];
      if (!torrt(c[0], c[1], 0.9) || !H.fri(c[0], c[1], 0.5) || o.dorrar.filter(d => Math.hypot(d.c[0] - c[0], d.c[1] - c[1]) < 2.2).length < 2) continue;          // intill husen, inte ensam ute på ängen
      // städet mitt på tomten, ässjan norr om det (bakom, sett från kameran) och smeden vid sidan av städet, så att man ser honom från sidan
      const stad = [c[0] + f[0] * 0.1, c[1] + f[1] * 0.1], ass = [stad[0], stad[1] - 0.46];
      if (!H.fri(ass[0], ass[1], 0.32) || !torrt(ass[0], ass[1], 0.3)) continue;
      let plats = null; for (const k of [-1, 1]) { const s = [stad[0] + k * 0.36, stad[1]]; if (H.fri(s[0], s[1], 0.3) && torrt(s[0], s[1], 0.2) && ses(s[0], s[1], 1)) { plats = s; break; } }
      if (!plats) continue;
      tm.take(q.x, q.z, 0.4); const occ = tm.occ[tm.occ.length - 1];          // huset byggs inte där smedjan står
      const g = new THREE.Group(), mat = B.material(true);
      const ab = new MB(); ab.snow = 0;          // städet på en stubbe
      ab.cyl(0, 0, 0, 0.075, 0.068, 0.13, 7, '#7a5a3a', { low: '#5a4028', cap: '#a5835a', capSnow: 0 }); ab.box(0, 0.13, 0, 0.07, 0.05, 0.15, JARN, { low: JARN2 }); ab.box(0, 0.18, 0, 0.095, 0.028, 0.2, '#6a7078', { low: JARN }); ab.box(0, 0.186, 0.125, 0.045, 0.018, 0.06, JARN);
      const am = new THREE.Mesh(ab.geometry(), mat); am.castShadow = true; am.position.set(stad[0], Geo.groundAt(stad[0], stad[1]), stad[1]); am.scale.setScalar(SKALA); g.add(am);
      const hb = new MB(); hb.snow = 0;          // ässjan: en härd av sten i midjehöjd med glöden i en grop, och bälgen bredvid
      hb.box(0, 0, 0, 0.36, 0.26, 0.28, '#8a8278', { low: '#5f5a52', top: '#6f6a62' }); for (const s of [-1, 1]) { hb.box(s * 0.15, 0.26, 0, 0.06, 0.04, 0.28, '#7a746b'); hb.box(0, 0.26, s * 0.11, 0.36, 0.04, 0.06, '#7a746b'); }
      hb.kind = 3; hb.box(0, 0.262, 0, 0.24, 0.022, 0.16, '#ff8a3a', { top: '#ffb050' }); hb.kind = 0;
      hb.box(0.26, 0.12, 0, 0.14, 0.06, 0.18, '#5a4030', { low: '#3a2a1e' }); hb.box(0.33, 0.13, 0, 0.04, 0.03, 0.08, '#3a2a1e');
      const hm = new THREE.Mesh(hb.geometry(), B.material()); hm.castShadow = true; hm.position.set(ass[0], Geo.groundAt(ass[0], ass[1]), ass[1]); hm.scale.setScalar(SKALA); g.add(hm);
      const rok = { x: ass[0], y: Geo.groundAt(ass[0], ass[1]) + 0.4, z: ass[1], slag: 'rok', bas: o.id };
      scene.add(g); if (B.smoke) B.smoke.push(rok);          // lite rök ur ässjan
      o.smedja = { g, stad, ass, plats, occ, rok, ang: mot(plats, stad), angAss: mot(plats, ass), topp: [stad[0], Geo.groundAt(stad[0], stad[1]) + 0.21 * SKALA, stad[1]], smed: null };
      return;
    }
  }
  // en vedplats: huggkubben och vedtraven står i världen (som städet: ingen går igenom dem)
  function vedplats(o, k, pl, tr) {
    const g = new THREE.Group(), mat = B.material(true), lagg = (fn, p, a) => { const b = new MB(); b.snow = 0; fn(b); const m = new THREE.Mesh(b.geometry(), mat); m.castShadow = true; m.position.set(p[0], Geo.groundAt(p[0], p[1]), p[1]); m.rotation.y = a || 0; m.scale.setScalar(SKALA); g.add(m); };
    lagg(SATE.kubbe, k); lagg(SATE.trave, tr, 0.1); scene.add(g);
    return { kubbe: k, plats: pl, trave: tr, ang: mot(pl, k), g, topp: [k[0], Geo.groundAt(k[0], k[1]) + 0.2 * SKALA, k[1]], vem: null };
  }
  function rivGrupp(g) { if (!g) return; if (g.parent) g.parent.remove(g); g.traverse(m => { if (m.geometry) m.geometry.dispose(); }); }
  function rivSmedja(o) {
    const S = o.smedja; if (!S) return; o.smedja = null;
    if (S.g.parent) S.g.parent.remove(S.g); S.g.traverse(m => { if (m.geometry) m.geometry.dispose(); });
    const i = o.tm.occ.indexOf(S.occ); if (i >= 0) o.tm.occ.splice(i, 1);
    if (B.smoke) { const j = B.smoke.indexOf(S.rok); if (j >= 0) B.smoke.splice(j, 1); }
    if (S.smed && S.smed.liv) { S.smed.liv.roll = null; S.smed.liv.ko.length = 0; S.smed.liv.steg = null; vila(S.smed.u); S.smed.u.redskap = null; }
  }
  function sate(o) {
    o.sate = o.sate.filter(s => H.fri(s.p[0], s.p[1], 0.17) && !vatten(s.p[0], s.p[1]) && ses(s.p[0], s.p[1]));          // ett hus som har byggts där: bänken är borta
    if (o.b.slag === 'stad') {
      if (o.sate.length >= 3) return;
      for (const d of o.dorrar) {
        if (o.sate.length >= 3) break; if (d.f[1] < 0.55) continue;          // bara väggar som vetter mot söder, så att man ser den som sitter
        const sd = [d.f[1], -d.f[0]], p = [d.c[0] + d.f[0] * 0.8 + sd[0] * 0.2, d.c[1] + d.f[1] * 0.8 + sd[1] * 0.2];
        if (o.sate.some(s => Math.hypot(s.p[0] - p[0], s.p[1] - p[1]) < 2.5) || !H.fri(p[0], p[1], 0.17) || vatten(p[0], p[1]) || !ses(p[0], p[1])) continue;
        o.sate.push({ p, ang: d.a, sort: 'bank', vem: null });
      }
    } else if (o.sate.length < 3) {
      // i en by och vid en gruva: en stock på solsidan av stugorna (elden mitt i byn är uppbådets samlingsplats)
      const fx = o.p.x, fz = o.p.z + 0.5 * K;
      for (const d of o.dorrar) {
        if (o.sate.length >= 3) break; const p = [d.c[0], d.c[1] + (d.r || 0.8) + 0.24];
        if (Math.hypot(p[0] - fx, p[1] - fz) < 2.4 || o.sate.some(s => Math.hypot(s.p[0] - p[0], s.p[1] - p[1]) < 2) || (o.ved || []).some(v => Math.hypot(v.plats[0] - p[0], v.plats[1] - p[1]) < 1 || Math.hypot(v.kubbe[0] - p[0], v.kubbe[1] - p[1]) < 1) || !H.fri(p[0], p[1], 0.17) || vatten(p[0], p[1]) || !ses(p[0], p[1])) continue;
        o.sate.push({ p, ang: 0, sort: 'stock', vem: null });
      }
    }
    satenAndrade = true;
  }
  let satenAndrade = true;
  function ritaSaten() {
    if (!satenAndrade) return; satenAndrade = false; const n = {}; for (const k in satesMesh) n[k] = 0;
    for (const id in orter) for (const s of orter[id].sate.concat(orter[id].karvar || [])) { if (!s.sort) s.sort = 'karve'; const m = satesMesh[s.sort]; if (!m || n[s.sort] >= 40) continue; e3.set(0, s.ang, 0); q4.setFromEuler(e3); p3.set(s.p[0], Geo.groundAt(s.p[0], s.p[1]), s.p[1]); s3.set(SKALA, SKALA, SKALA); m4.compose(p3, q4, s3); m.setMatrixAt(n[s.sort]++, m4); }
    for (const k in satesMesh) { satesMesh[k].count = n[k]; satesMesh[k].instanceMatrix.needsUpdate = true; }
  }

  // ---- sysslorna ----
  // En syssla är en rad steg: gå (ga), stå (sta), arbeta (jobb), sitta (sitt), prata i en grupp (grupp), handla vid ett stånd (handla) och
  // sälja (salj). När raden är slut planeras nästa.
  function valjRoll(o, v, lista) {
    const u = v.u, antal = r => lista.filter(w => w.liv && w.liv.roll === r).length;
    if (o.smedja && !o.smedja.smed && u.typ === 'borgare') { o.smedja.smed = v; return 'smed'; }
    for (const s of o.stand) if (s && s.salj && !s.saljare && (u.typ === 'borgare' || u.typ === 'kvinna')) { s.saljare = v; v.liv.stand = s; return 'salj'; }
    if (o.hamnOppen && (u.typ === 'borgare' || u.typ === 'bonde' || u.typ === 'bage') && o.synliga.length && antal('hamn') < Math.min(3, Math.floor(lista.length / 4))) return 'hamn';
    if (o.stranden.length && o.synliga.length && u.typ === 'kvinna' && antal('vatten') < (lista.length > 12 ? 2 : 1)) return 'vatten';
    // byn: åkerarbetet följer årstiden, och den som har yxa hugger ved
    if (o.b.slag === 'bygd') {
      const sas = sasong(o);
      if (sas && sas !== 'vinter' && o.akrar && o.akrar.length && u.typ !== 'bonde' && !(sas !== 'skord' && u.typ === 'kvinna') && antal('aker') < Math.ceil(lista.length * 0.4)) { v.liv.sas = sas; return 'aker'; }
      if (u.typ === 'bonde' && o.ved) { const p = o.ved.find(q => !q.vem); if (p && antal('ved') < (sas === 'vinter' ? 2 : 1)) { p.vem = v; v.liv.ved = p; return 'ved'; } }
    }
    // gruvan: bergsmännen hackar i malmhögarna och kör malmen till hyttan i skottkärra
    if (o.b.slag === 'gruva' && o.gruva && u.typ === 'bergsman') {
      { const h = o.gruva.hog.find(q => !q.vem || !q.vem.liv || q.vem.liv.roll !== 'hacka'); if (h && antal('hacka') < Math.ceil(lista.length * 0.35)) { h.vem = v; v.liv.hog = h; return 'hacka'; } }
      if (o.gruva.hyttor.length && antal('karra') < Math.min(3, Math.ceil(lista.length * 0.25))) return 'karra';
    }
    return 'gang';
  }
  function slappRoll(o, v) {
    const L = v.liv; if (!L) return;
    if (L.roll === 'smed' && o.smedja && o.smedja.smed === v) o.smedja.smed = null;
    if (L.roll === 'salj' && L.stand && L.stand.saljare === v) L.stand.saljare = null;
    if (L.ved && L.ved.vem === v) L.ved.vem = null;
    if (L.hog && L.hog.vem === v) L.hog.vem = null;
    L.roll = null; L.stand = null; L.ved = null; L.sas = null; L.hog = null;
  }
  function giltig(o, v) {
    const L = v.liv; if (!L.roll) return false;
    if (L.roll === 'smed') return !!o.smedja && o.smedja.smed === v;
    if (L.roll === 'salj') return !!L.stand && !!L.stand.salj && L.stand.saljare === v && o.stand.indexOf(L.stand) >= 0;
    if (L.roll === 'hamn') return o.hamnOppen && o.synliga.length > 0;
    if (L.roll === 'vatten') return o.stranden.length > 0 && o.synliga.length > 0;
    if (L.roll === 'aker') return sasong(o) === L.sas && !!o.akrar && o.akrar.length > 0;          // årstiden har gått: något annat att göra
    if (L.roll === 'ved') return !!L.ved && L.ved.vem === v && (o.ved || []).indexOf(L.ved) >= 0;
    if (L.roll === 'hacka') return !!o.gruva && !!L.hog && L.hog.vem === v && o.gruva.hog.indexOf(L.hog) >= 0;
    if (L.roll === 'karra') return !!o.gruva && o.gruva.hyttor.length > 0;
    return true;
  }
  const narmaste = (lista, p, n) => lista.slice().sort((a, b) => Math.hypot(a.d[0] - p[0], a.d[1] - p[1]) - Math.hypot(b.d[0] - p[0], b.d[1] - p[1])).slice(0, n);
  function planera(o, v, t) {
    const L = v.liv, u = v.u, ko = L.ko; u.redskap = null;          // en ny runda: händerna är tomma
    if (!giltig(o, v) || (L.roll === 'gang' && Math.random() < 0.2)) { slappRoll(o, v); L.roll = valjRoll(o, v, W.vandrare[o.id] || []); L.rast = t + ri(40, 90); }          // den utan fast syssla tar en som har blivit ledig
    // en rast ibland: också den som har en fast syssla pratar en stund eller sätter sig
    if (L.roll !== 'gang' && t > L.rast) { L.rast = t + ri(50, 110); if (Math.random() < 0.5 && rast(o, v, t)) return; }
    const r = L.roll;
    if (r === 'smed') { const S = o.smedja; ko.push({ t: 'ga', mal: S.plats }, { t: 'jobb', tid: ri(12, 22), plats: S.plats, ang: S.ang, takt: 4.6, kraft: 1, gnista: S.topp, red: 'hammare' }, { t: 'sta', tid: ri(2, 4), plats: S.plats, ang: S.angAss, red: 'hammare' }); return; }
    if (r === 'salj') { const s = L.stand; ko.push({ t: 'ga', mal: s.salj }, { t: 'salj', tid: ri(25, 45), plats: s.salj, ang: mot(s.salj, s.c), stand: s }); return; }
    if (r === 'hamn') { const k = o.kaj, d = valj(narmaste(o.synliga, k.p, 6)); ko.push({ t: 'ga', mal: k.p, fart: 0.5 }, { t: 'sta', tid: ri(1.2, 2.2), ang: k.ang, lyft: Math.random() < 0.6 ? 'sack' : 'kagge' }, { t: 'ga', mal: d.d, fart: 0.36 }, { t: 'sta', tid: ri(1, 1.6), ang: d.a + Math.PI, lagg: true }); return; }
    if (r === 'vatten') { const s = valj(o.stranden), d = valj(narmaste(o.synliga, s.p, 8)); ko.push({ t: 'ga', mal: s.p, red: 'ambar', fart: 0.42 }, { t: 'sta', tid: ri(2, 3.2), ang: s.ang, red: 'ambar' }, { t: 'ga', mal: d.d, red: 'ambar', fart: 0.36 }, { t: 'sta', tid: ri(1.2, 2), ang: d.a + Math.PI, red: 'ambar' }); return; }
    if (r === 'aker') {          // ut på en åker och arbeta sig långsamt längs en rad
      const f = valj(o.akrar), v0 = ri(-0.35, 0.35) * f.d, u0 = -f.w * 0.4, u1 = f.w * 0.4, sid = Math.random() < 0.5, a = sid ? akerPunkt(f, u0, v0) : akerPunkt(f, u1, v0), b = sid ? akerPunkt(f, u1, v0) : akerPunkt(f, u0, v0);
      if (L.sas === 'slatter') { const vm = (f.d / 2 + 0.45) * (Math.random() < 0.5 ? 1 : -1), a2 = akerPunkt(f, u0, vm), b2 = akerPunkt(f, u1, vm); ko.push({ t: 'ga', mal: a2 }, { t: 'meja', fran: a2, till: b2, fart: 0.07, tid: ri(16, 26) }); return; }          // höet slås på ängen intill åkern
      if (L.sas === 'skord') { ko.push({ t: 'ga', mal: a }, { t: 'skara', fran: a, till: b, fart: 0.05, tid: ri(16, 26), aker: f }); return; }
      ko.push({ t: 'ga', mal: a }, { t: 'sa', fran: a, till: b, fart: 0.2, tid: ri(14, 22) }); return;          // vårsådd: man går över åkern och kastar ut säden med handen
    }
    if (r === 'ved') { const p = L.ved; ko.push({ t: 'ga', mal: p.plats }, { t: 'jobb', tid: ri(12, 20), plats: p.plats, ang: p.ang, takt: 3.4, kraft: 1, flis: p.topp, red: null }, { t: 'sta', tid: ri(2, 4), plats: p.plats, ang: mot(p.plats, p.trave) }); return; }
    if (r === 'hacka') { const h = L.hog; ko.push({ t: 'ga', mal: h.plats }, { t: 'jobb', tid: ri(14, 24), plats: h.plats, ang: h.ang, takt: 3.2, kraft: 1, lean: 0.25, sten: [h.c[0], Geo.groundAt(h.c[0], h.c[1]) + 0.15, h.c[1]], red: null }); return; }
    if (r === 'karra') {
      const G = o.gruva, kr = o.b.silver ? 'karraS' : 'karra', hy = valj(G.hyttor), dx = hy.c[0] - G.hal[0], dz = hy.c[1] - G.hal[1], L0 = Math.hypot(dx, dz) || 1, a0 = Math.atan2(dx, dz); let kant = null;
      for (const da of [0, 0.5, -0.5, 1.0, -1.0, 1.5, -1.5]) { const a = a0 + da, q = H.plats(G.hal[0] + Math.sin(a) * (G.halR + 0.3), G.hal[1] + Math.cos(a) * (G.halR + 0.3), 0.2); if (ses(q[0], q[1]) && !vatten(q[0], q[1])) { kant = q; break; } }
      if (!kant) kant = H.plats(G.hal[0] + dx / L0 * (G.halR + 0.3), G.hal[1] + dz / L0 * (G.halR + 0.3), 0.2);          // vid gruvhålets kant, på sidan mot hyttan
      ko.push({ t: 'ga', mal: kant, red: kr, halla: true, fart: 0.4 }, { t: 'sta', tid: ri(2, 3.5), ang: mot(kant, G.hal), red: kr, halla: true }, { t: 'ga', mal: hy.d, red: kr, halla: true, fart: 0.32 }, { t: 'sta', tid: ri(1.5, 2.5), ang: hy.ang, red: kr, halla: true });
      return;
    }
    // utan fast syssla: ett ärende, handla, prata eller vila
    const x = Math.random(), kanHandla = o.stand.some(s => s && s.saljare && s.kund.length);
    if (x < 0.22 && rast(o, v, t, 'prata')) return;
    if (x < 0.36 && rast(o, v, t, 'vila')) return;
    // en plats som ingen annan står på eller är på väg till (Johannes 2026-12-01: förut valde flera samma plats vid ståndet och trängdes där)
    const tagen = q => (W.vandrare[o.id] || []).some(w => w !== v && w.liv && ((w.liv.steg && (w.liv.steg.plats === q || w.liv.steg.mal === q)) || w.liv.ko.some(s2 => s2.plats === q || s2.mal === q)));
    if (x < 0.56 && kanHandla) { const st = o.stand.filter(s => s && s.saljare && s.kund.some(q => !tagen(q))); if (st.length) { const s = valj(st), k = valj(s.kund.filter(q => !tagen(q))); ko.push({ t: 'ga', mal: k }, { t: 'handla', tid: ri(4, 7), plats: k, ang: mot(k, s.c), stand: s }); return; } }
    if (o.synliga.length) { const fria = o.synliga.filter(d => !tagen(d.d)), d = valj(fria.length ? fria : o.synliga); ko.push({ t: 'ga', mal: d.d }, { t: 'sta', tid: ri(2, 5), ang: d.a + Math.PI }); return; }
    for (let k = 0; k < 10; k++) { const r = ri(0.6, o.tm.R * 0.6), a = ri(0, 6.283), q = [o.p.x + Math.sin(a) * r, o.p.z + Math.cos(a) * r]; if (!vatten(q[0], q[1]) && H.bra(q[0], q[1], 0.2) && ses(q[0], q[1])) { ko.push({ t: 'ga', mal: q }, { t: 'sta', tid: ri(2, 4), ang: ri(-0.8, 0.8) }); return; } }          // inga dörrar ännu: ett ställe där man syns
    ko.push({ t: 'sta', tid: ri(1, 2), ang: u.ang });
  }
  // en rast: prata i en grupp eller sitta (vad = 'prata', 'vila' eller vilket som)
  function rast(o, v, t, vad) {
    const L = v.liv, u = v.u;
    if (vad !== 'vila') { const r = hittaGrupp(o, v, t); if (r) { L.ko.push({ t: 'grupp', g: r.g, k: r.k }); return true; } if (vad === 'prata') return false; }
    const fria = o.sate.filter(s => !s.vem); if (!fria.length) return false;
    const s = fria.sort((a, b) => Math.hypot(a.p[0] - u.x, a.p[1] - u.z) - Math.hypot(b.p[0] - u.x, b.p[1] - u.z))[0]; s.vem = v;
    L.ko.push({ t: 'ga', mal: s.p, sate: s }, { t: 'sitt', tid: ri(9, 18), sate: s }); return true;
  }

  // ---- samtalen: två till fyra som står i en ring och pratar, en i taget gör gester ----
  function motesplats(o) {
    if (o.torg) { const T = o.torg, u = ri(-0.55, 0.55) * T.TU, w = ri(-0.4, 0.4) * T.TV; return W2(o, u * T.ux + w * T.vx, T.z + u * T.uz + w * T.vz); }
    if (o.dorrar.length && Math.random() < 0.7) { const d = valj(o.dorrar); return [d.d[0] + d.f[0] * 0.45 + ri(-0.3, 0.3), d.d[1] + d.f[1] * 0.45 + ri(-0.3, 0.3)]; }
    const a = ri(0, 6.283), r = ri(2.4, 3.4); return [o.p.x + Math.sin(a) * r, o.p.z + 0.5 * K + Math.cos(a) * r];          // inte vid elden, där uppbådet samlas
  }
  function hittaGrupp(o, v, t) {
    const u = v.u;
    for (const g of o.grupper) { const k = g.vem.indexOf(null); if (!g.slut && k >= 0 && t - g.t0 < 8 && Math.hypot(g.P[0] - u.x, g.P[1] - u.z) < 7) { g.vem[k] = v; return { g, k }; } }
    if (o.grupper.filter(g => !g.slut).length >= Math.max(1, Math.floor((W.vandrare[o.id] || []).length / 6))) return null;
    for (let k = 0; k < 10; k++) {
      const P = motesplats(o); if (!P || vatten(P[0], P[1]) || !H.bra(P[0], P[1], 0.4) || !ses(P[0], P[1])) continue;
      const n = 2 + (Math.random() < 0.55 ? 1 : 0) + (Math.random() < 0.2 ? 1 : 0), a0 = ri(0, 6.283), platser = [];
      for (let i = 0; i < n; i++) { const a = a0 + i / n * 6.2832, q = [P[0] + Math.sin(a) * 0.25, P[1] + Math.cos(a) * 0.25]; if (H.fri(q[0], q[1], 0.15) && !vatten(q[0], q[1]) && ses(q[0], q[1])) platser.push(q); }
      if (platser.length < 2) continue;
      const g = { P, platser, vem: platser.map(() => null), t0: t, start: 0, slut: 0, talare: null, byt: 0 }; g.vem[0] = v; o.grupper.push(g);
      // några andra som går omkring i närheten kommer också
      for (const w of (W.vandrare[o.id] || [])) {
        const k = g.vem.indexOf(null); if (k < 0) break; const L = w.liv;
        if (w === v || !L || L.roll !== 'gang' || !L.steg || (L.steg.t !== 'ga' && L.steg.t !== 'sta') || L.steg.sate || Math.hypot(w.u.x - P[0], w.u.z - P[1]) > 5 || Math.random() < 0.35) continue;
        avbryt(w); L.ko.length = 0; g.vem[k] = w; L.ko.push({ t: 'grupp', g, k });
      }
      return { g, k: 0 };
    }
    return null;
  }
  function grupper(o, t) {
    for (const g of o.grupper) {
      if (g.slut) continue;
      const med = g.vem.filter(Boolean), framme = med.filter(w => w.liv && w.liv.steg && w.liv.steg.g === g && w.liv.steg.framme);
      if (!g.start && framme.length >= 2 && (framme.length === med.length || t - g.t0 > 6)) { g.start = t; g.tid = ri(10, 18); }
      if (!g.start && t - g.t0 > 14) { g.slut = t; continue; }          // ingen kom: var och en går vidare
      if (g.start) {
        if (t - g.start > g.tid || framme.length < 2) { g.slut = t; continue; }
        if (t > g.byt) { g.byt = t + ri(1.6, 3.2); const andra = framme.filter(w => w !== g.talare); g.talare = Math.random() < 0.15 ? null : valj(andra.length ? andra : framme); }
      }
    }
    o.grupper = o.grupper.filter(g => !g.slut || t - g.slut < 1);
  }

  // ---- att utföra stegen ----
  function avbryt(v) { const u = v.u, L = v.liv; if (L.steg && L.steg.sate && L.steg.sate.vem === v) L.steg.sate.vem = null; for (const s of L.ko) if (s.sate && s.sate.vem === v) s.sate.vem = null; L.steg = null; L.vag = null; vila(u); }
  function vila(u) { u.strid = false; u.takt = 0; u.kraft = 0; u.sitter = false; u.lean = 0; u.halla = false; u.slag = null; }
  function slapp(s, v) {          // lämna platsen i gruppen, vid ståndet eller på bänken
    if (s.t === 'grupp' && s.g.vem[s.k] === v) s.g.vem[s.k] = null;
    if (s.t === 'handla' && s.stand) s.stand.kunder = s.stand.kunder.filter(w => w !== v);
    if (s.sate && s.sate.vem === v) s.sate.vem = null;
  }
  function klar(v) { const L = v.liv; if (L.steg && L.steg.lagg) v.u.redskap = null; if (L.steg && L.steg.sate && L.steg.t === 'sitt' && L.steg.sate.vem === v) L.steg.sate.vem = null; L.steg = null; L.vag = null; vila(v.u); }
  function vrid(u, a, dt) { if (a === undefined) return; let d = a - u.ang; while (d > Math.PI) d -= 6.2832; while (d < -Math.PI) d += 6.2832; u.ang += d * Math.min(1, dt * 6); }
  function star(u, p) { if (p && Math.hypot(p[0] - u.x, p[1] - u.z) < 0.35) { u.x = p[0]; u.z = p[1]; } }          // den som står på sin plats står kvar där (de som går förbi kliver undan)
  // Står den här skymd av ett hus för kameran just nu (den står där den ritas, js/hinder.js)? Provas två gånger i sekunden.
  // Den som bara står och väntar, pratar, handlar eller vilar går då vidare i stället för att stå kvar bakom huset.
  function skyms(s, u, dt) {
    if ((s.nk = (s.nk === undefined ? 0 : s.nk) - dt) > 0) return s.dold > 0.8; s.nk = 0.5;
    const x = u._fot ? u._fot.rx : u.x, z = u._fot ? u._fot.rz : u.z;
    s.dold = H.iBild(x, z) && !H.synlig(x, z) ? (s.dold || 0) + 0.5 : 0; return s.dold > 0.8;
  }
  function pa(s, u, t) { if (!s.plats) return true; if (!H.fri(s.plats[0], s.plats[1], 0.14)) return false; if (!s.pa) { if (Math.hypot(s.plats[0] - u.x, s.plats[1] - u.z) > 0.5) return false; s.pa = 1; } u.x = s.plats[0]; u.z = s.plats[1]; return true; }          // på sin arbetsplats, eller inte alls
  function ga(v, s, dt, t) {
    const L = v.liv, u = v.u;
    if (!L.vag) {
      if (vagBudget <= 0) { u.gar = false; return false; }
      vagBudget--; L.vag = H.vag([u.x, u.z], s.mal, 0.15, true) || H.vag([u.x, u.z], s.mal, 0.15, false); L.vi = 1; L.fast = 0; L.sist = 1e9;
      if (!L.vag) return true;
    }
    let kvar = (s.fart || L.fart) * dt; const vg = L.vag;
    while (kvar > 0 && L.vi < vg.length) {
      const m = vg[L.vi], dx = m[0] - u.x, dz = m[1] - u.z, d = Math.hypot(dx, dz);
      const st = Math.min(d, kvar), nx = u.x + dx / (d || 1) * st, nz = u.z + dz / (d || 1) * st;
      if (!H.fri(nx, nz, 0.14) && H.fri(u.x, u.z, 0.14) && (L.hinder || 0) < 3) { L.hinder = (L.hinder || 0) + 1; const q = H.plats(u.x, u.z, 0.18); u.x = q[0]; u.z = q[1]; L.vag = null; u.gar = false; return false; }          // ett nytt hus står i vägen: kliv undan och räkna en ny väg runt det (tredje gången går man ändå)
      if (Geo.sdAt(nx, nz) <= 0.45 && Geo.sdAt(u.x, u.z) > 0.45) return true;          // vid strandkanten: framme så nära vattnet man kommer
      if (d <= kvar) { u.x = m[0]; u.z = m[1]; kvar -= d; L.vi++; } else { u.x = nx; u.z = nz; vrid(u, Math.atan2(dx, dz), dt * 1.5); kvar = 0; }
    }
    u.gar = true;
    const mal = vg[vg.length - 1], kvarL = Math.hypot(mal[0] - u.x, mal[1] - u.z);
    if (kvarL < L.sist - 0.05) { L.sist = kvarL; L.fast = 0; L.hinder = 0; } else if ((L.fast += dt) > 4) { L.vag = null; L.fast = 0; L.sist = 1e9; if (t - s.t0 > 25) return true; }          // fastnat: en ny väg, eller ge upp
    return L.vi >= vg.length;
  }
  // ett arbete längs en rad på åkern eller ängen: långsamt framåt från fran till till. Svar: false när raden är slut eller vägen stängd.
  function langs(u, s, dt, t) {
    if (s.d === undefined && Math.hypot(s.fran[0] - u.x, s.fran[1] - u.z) > 0.6) return false;          // han kom aldrig fram till raden
    const dx = s.till[0] - s.fran[0], dz = s.till[1] - s.fran[1], L0 = Math.hypot(dx, dz) || 1; s.d = Math.min(L0, (s.d || 0) + s.fart * dt);
    const x = s.fran[0] + dx / L0 * s.d, z = s.fran[1] + dz / L0 * s.d; if (!H.fri(x, z, 0.15) || !torr(x, z)) return false;
    u.x = x; u.z = z; s.ang = Math.atan2(dx, dz); return s.d < L0 && t - s.t0 < s.tid;
  }
  function kor(o, v, dt, t) {
    const L = v.liv, u = v.u;
    if (!H.fri(u.x, u.z, 0.14)) { const q = u._fot && H.fri(u._fot.rx, u._fot.rz, 0.14) ? [u._fot.rx, u._fot.rz] : H.plats(u.x, u.z, 0.16); u.x = q[0]; u.z = q[1]; L.vag = null; }          // står i ett hus (det byggdes där han stod): ut där gångbarheten redan ritar honom
    if (!L.steg) { if (!L.ko.length) planera(o, v, t); L.steg = L.ko.shift() || null; if (!L.steg) return; L.steg.t0 = t; L.vag = null; }
    const s = L.steg;
    if (s.red) u.redskap = s.red; else if (s.t === 'ga' && !s.lyft && (u.redskap === 'ambar' || u.redskap === 'karra' || u.redskap === 'karraS')) u.redskap = null;
    u.halla = !!s.halla;
    if (s.t !== 'ga' && !(s.t === 'grupp' && !s.framme) && !H.fri(u.x, u.z, 0.14)) { slapp(s, v); klar(v); return; }          // ett hus har byggts där: gå därifrån
    switch (s.t) {
      case 'ga': if (ga(v, s, dt, t)) klar(v); return;
      case 'sta':
        u.gar = false; star(u, s.plats); vrid(u, s.ang, dt); if (!s.plats && skyms(s, u, dt)) { klar(v); return; }
        if (s.lyft && !s.lyfte && t - s.t0 > s.tid * 0.6) { s.lyfte = 1; u.redskap = s.lyft; }
        if (s.lagg && t - s.t0 > s.tid * 0.5) u.redskap = null;
        if (t - s.t0 > s.tid) klar(v); return;
      case 'jobb':          // smeden vid städet, vedhuggaren vid kubben, bergsmannen i malmhögen: slag efter slag på samma ställe
        if (!pa(s, u, t)) { klar(v); return; } u.gar = false; vrid(u, s.ang, dt); u.strid = true; u.takt = s.takt; u.kraft = s.kraft; u.lean = s.lean || 0;
        u.slag = s.gnista ? { typ: 'gnista', p: s.gnista } : s.flis ? { typ: 'flis', p: s.flis } : s.sten ? { typ: 'sten', p: s.sten } : null;
        if (t - s.t0 > s.tid) klar(v); return;
      case 'sa':          // vårsådden: han går sakta över åkern med säcken och kastar ut säden med handen
        u.redskap = 'sack'; if (!langs(u, s, dt, t)) { klar(v); return; } u.gar = true; u.takt = 4.2; u.strid = true; u.kraft = 0.55; vrid(u, s.ang, dt); return;
      case 'meja':          // slåttern: han svänger lien i breda tag och flyttar sig lite framåt för varje tag
        u.redskap = 'lie'; u.halla = true; if (!langs(u, s, dt, t)) { klar(v); return; } u.gar = false; u.lean = 0.12; s.svep = (s.svep || Math.random() * 6) + dt * 2.3;
        u.ang = s.ang + 0.55 * Math.sin(s.svep); return;
      case 'skara':          // skörden: böjd över säden skär man med skäran och binder en kärve då och då
        u.redskap = 'skara'; if (!langs(u, s, dt, t)) { klar(v); return; } u.gar = false; u.lean = 0.55; u.strid = true; u.takt = 3.0; u.kraft = 0.5; vrid(u, s.ang, dt);
        if (t - (s.karve || s.t0) > 6.5) { s.karve = t; karv(o, [u.x - Math.sin(s.ang) * 0.3, u.z - Math.cos(s.ang) * 0.3], s.aker); }
        return;
      case 'salj': {
        if (!s.stand.salj || !pa(s, u, t)) { klar(v); return; }
        if (!s.fram && skyms(s, u, dt)) { const c = s.stand.c, n = [s.plats[0] - c[0], s.plats[1] - c[1]], alt = [c[0] - n[0], c[1] - n[1]];          // skymd bakom ståndet: han går runt till framsidan och ordnar varorna en stund
          if (H.fri(alt[0], alt[1], 0.15)) { klar(v); L.ko.unshift({ t: 'ga', mal: alt }, { t: 'salj', tid: ri(8, 14), plats: alt, ang: mot(alt, c), stand: s.stand, fram: 1 }); return; } }
        u.gar = false; vrid(u, s.ang, dt); const k = s.stand.kunder.filter(w => w.liv && w.liv.steg && w.liv.steg.t === 'handla' && w.liv.steg.stand === s.stand);
        const tal = k.length && Math.sin(t * 0.9 + u.fas) > 0; u.strid = tal; u.takt = 3; u.kraft = 0.42;          // talar med köparen, i tur och ordning med honom
        if (t - s.t0 > s.tid && !k.length) klar(v); return;
      }
      case 'handla': {
        if (!s.stand.saljare || skyms(s, u, dt)) { s.stand.kunder = s.stand.kunder.filter(w => w !== v); klar(v); return; } if (s.stand.kunder.indexOf(v) < 0) s.stand.kunder.push(v);
        u.gar = false; star(u, s.plats); vrid(u, s.ang, dt); const tal = Math.sin(t * 0.9 + s.stand.saljare.u.fas) <= 0; u.strid = tal; u.takt = 3; u.kraft = 0.4;
        if (t - s.t0 > s.tid) { s.stand.kunder = s.stand.kunder.filter(w => w !== v); klar(v); } return;
      }
      case 'sitt': {
        const st = s.sate; if (!o.sate.includes(st) || !H.fri(st.p[0], st.p[1], 0.14) || (st.vem && st.vem !== v) || (!s.satt && Math.hypot(st.p[0] - u.x, st.p[1] - u.z) > 0.5)) { if (st.vem === v) st.vem = null; klar(v); return; } st.vem = v; s.satt = 1;
        u.gar = false; u.x = st.p[0]; u.z = st.p[1]; vrid(u, st.ang, dt * 2); u.sitter = true; u.y = (u.y || 0) - SITT_NED * SKALA * u.sc;
        if (t - s.t0 > s.tid || skyms(s, u, dt)) { st.vem = null; klar(v); } return;
      }
      case 'grupp': {
        const g = s.g, k = s.k, plats = g.platser[k]; if (g.slut || g.vem[k] !== v || !plats || !H.fri(plats[0], plats[1], 0.14)) { if (g.vem[k] === v) g.vem[k] = null; klar(v); return; }
        if (!s.framme) { const gs = s.ga || (s.ga = { mal: plats, t0: t }); if (ga(v, gs, dt, t)) { L.vag = null; if (Math.hypot(plats[0] - u.x, plats[1] - u.z) > 0.5) { g.vem[k] = null; klar(v); return; } s.framme = true; } return; }
        u.gar = false; u.x = plats[0]; u.z = plats[1]; vrid(u, mot(plats, g.P), dt); if (skyms(s, u, dt)) { g.vem[k] = null; klar(v); return; }
        const tal = g.start && g.talare === v; u.strid = !!tal; u.takt = 3.1; u.kraft = 0.45; return;
      }
    }
    klar(v);
  }
  // en kärve blir stående på åkern där skördefolket har gått (högst några per by; de tas bort när skörden är över)
  function karv(o, p, f) {
    if (!o.karvar) o.karvar = []; if (!H.fri(p[0], p[1], 0.1) || vatten(p[0], p[1])) return;
    o.karvar.push({ p, ang: Math.random() * 6.28, aker: f }); if (o.karvar.length > 14) o.karvar.shift(); satenAndrade = true;
  }

  // varje bildruta, efter Varld._folk (som skapar folket och låter dem kliva undan för varandra)
  function liv(dt, t) {
    const vand = W.vandrare; if (!vand || !scene) return; vagBudget = 4;
    for (const id in vand) {
      const lista = vand[id]; if (!lista.length) continue; const o = ort(id, t); if (!o) continue;
      grupper(o, t);
      for (const v of lista) {
        const u = v.u; if (!v.liv) { v.liv = { roll: null, ko: [], steg: null, vag: null, vi: 0, fart: ri(0.42, 0.55), rast: 0 }; }
        try { kor(o, v, dt, t); } catch (e) { console.warn('folkliv', e); v.liv.steg = null; v.liv.ko.length = 0; }
        v.tx = u.x; v.tz = u.z; v.vanta = 1e9;          // Varld._folk ska inte skicka dem någon annanstans
      }
    }
    ritaSaten();
  }
  // Uppbådet som samlas kring elden i byarna (Varld._folk) står där _hopPlats ställer dem och flyttar sig inte. Välj då platser som syns
  // också när kameran står snett (modelltrådens prov 2026-11-29: en bonde vid elden i Leksand stod skymd bakom en stuga i varje steg).
  if (W._hopPlats) { const hp0 = W._hopPlats; W._hopPlats = function (cx, cz) { let q = null; for (let k = 0; k < 10; k++) { q = hp0.call(this, cx, cz); if (ses(q[0], q[1], 1)) return q; } return q; }; }
  const folk0 = W._folk;
  W._folk = function (dt, t) { const r = folk0.apply(this, arguments); try { if (!scene && V.Scene && V.Scene.scene) init(V.Scene.scene); liv(dt, t); } catch (e) { console.warn('folkliv', e); } return r; };

  // ---- redskapen ritas där gubben ritas (js/gubbar.js gör samma sak i färgprogrammet: armarna svänger kring axeln i höjd 0,385) ----
  // armens vinkel kring axeln, som i färgprogrammet: h = höger arm (del 4, med verktyget), v = vänster (del 3)
  function armVinkel(u, hand) {
    const w = u.sitter ? 3 : u.skidar ? 1 : u.pike && !u.strid ? 2 : 0, sw = Math.sin(u.ph) * u.amp, ski = w === 1, still = w >= 2 ? 1 : 0, sit = w >= 3 ? 1 : 0, gar = u.amp > 0.01 ? 1 : 0;
    if (hand === 'v') return (ski ? (-0.45 + sw * 0.8) * gar : -sw * 0.7) * (1 - still * 0.8) - sit * 0.55;
    return (ski ? (-0.45 - sw * 0.8) * gar : sw * 0.7) * (1 - still) - u.akt * (1.25 + 0.95 * Math.sin(u.ph * 1.7)) - sit * 0.55;
  }
  const upd0 = F.update;
  F.update = function (t) {
    const r = upd0.apply(this, arguments);
    try {
      const n = {}; for (const k in RED) n[k] = 0;
      for (const u of F.units) {
        if (!u.vis || !u.redskap) { if (u._sl !== undefined && !u.strid) u._sl = undefined; continue; }
        const delar = KOMB[u.redskap] || [u.redskap];
        const p = u._fot, x = p ? p.rx : u.x, z = p ? p.rz : u.z, gy = Geo.groundAt(x, z) + (u.y || 0), bob = Math.abs(Math.sin(u.ph)) * 0.022 * u.amp * (u.skidar ? 0.3 : 1), sc = u.sc * SKALA * (1 - u.fall * 0.2);
        e3.set(u.lean + (u._kl || 0) + u.fall * 1.5 + (u.skidar ? 0.16 * u.amp : 0), u.ang + (u._ky || 0), 0, 'YXZ'); q4.setFromEuler(e3); p3.set(x, gy + bob + u.fall * 0.06, z); s3.set(sc * (u.bred || 1), sc, sc * (u.bred || 1));          // samma bredd som gubben (gubbar.js), annars hamnar redskapet bredvid handen
        for (const k of delar) {
          const R0 = RED[k]; if (!R0 || !R0.mesh || n[k] >= R0.max) continue;
          m4.compose(p3, q4, s3);
          if (R0.hand && F.grepp) m4.multiply(F.grepp(u, R0.hand === 'h' ? 1 : -1, m5));          // i handen, som armen står (js/gubbar.js)
          else if (R0.hand) { m5.makeTranslation(0, 0.385, 0); m4.multiply(m5); m5.makeRotationX(armVinkel(u, R0.hand)); m4.multiply(m5); m5.makeTranslation(R0.hand === 'h' ? 0.14 : -0.14, 0.214 - 0.385, 0.03); m4.multiply(m5); }
          R0.mesh.setMatrixAt(n[k]++, m4);
        }
        // hammaren slår i städet: gnistor
        if (u.slag && u.strid && V.Fx && !V.tyst) { const sl = Math.sin(u.ph * 1.7), q = u.slag.p; if (u._sl !== undefined && u._sl > -0.9 && sl <= -0.9) { if (u.slag.typ === 'gnista') for (let k = 0; k < 4; k++) V.Fx.gnista(q[0], q[1], q[2]); else { const tra = u.slag.typ === 'flis'; for (let k = 0; k < 3; k++) V.Fx.spawn({ x: q[0], y: q[1], z: q[2], vx: (Math.random() - 0.5) * 0.7, vy: 0.5 + Math.random() * 0.5, vz: (Math.random() - 0.5) * 0.7, g: 3, size: 0.04, r: tra ? 0.86 : 0.55, gr: tra ? 0.72 : 0.52, b: tra ? 0.5 : 0.5, a: 1, fade: 1, max: 0.5 }); } } u._sl = sl; }          // ett slag: gnistor ur städet, flisor ur kubben, sten ur malmen
      }
      for (const k in RED) { const m = RED[k].mesh; if (!m) continue; m.count = n[k]; m.instanceMatrix.needsUpdate = true; }
    } catch (e) { console.warn('folkliv', e); }
    return r;
  };

  V.Folkliv = { orter, liv, RED };
})();
