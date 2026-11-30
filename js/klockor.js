// Kyrkklockorna (Johannes 2026-11-29: "Man ska kunna ringa i klocktornen ... så det blir effektfullt när man har haft dom hela tiden
// och tryckt på dom och sen tar vasa och [tar] dom"). Varje kyrka med torn eller klockstapel har en stor och en liten klocka i
// ljudgluggen åt söder (mot kameran). Ett tryck på en klocka: den svänger och ringer.
//
// Klockskatten (sv. Wikipedia, Klockskatt, läst 2026-11-29): beslutad i Uppsala omkring trettondagen 1530, "en klocka skulle tas ut
// från varje kyrka, kapell och kloster i rikets städer"; i Örebro i januari 1531 utvidgad till landsförsamlingarna, som skulle lämna
// "sin största klocka" eller lösa den med koppar eller pengar (en socken med bara en klocka betalade "halv lösen"). Klockorna fördes
// till de större hamnarna och skeppades till Lübeck, där en agent för kungen sålde dem. Att de smältes ner står inte där.
// Dalarna (sv. Wikipedia, Dalupproren): Leksandsbönderna misshandlade kungens utskickade, Tunabönderna tog sin klocka tillbaka, och
// i augusti 1531 erbjöd de sig att betala 2000 mark för sina klockor, vilket kungen godtog. I januari 1533 vid Kopparberget blev
// "den hjälp i klockor och penningar, som dalkarlarna dittills hållit inne" utkrävd.
// I spelet: när steget "Ta en klocka från varje kyrka" (1531) är gjort försvinner den stora klockan i alla kyrkor i Gustavs värld,
// utom i Dalarna (orterna i upproret om klockorna), där den försvinner när steget vid Kopparberget 1533 är gjort. Städerna (1530)
// och landet (1531) tas i samma steg. Hur många klockor varje kyrka hade står inte: spelet visar en stor och en liten.
// I förspelet hänger alla klockor kvar. I världarna efter Gustav hänger två klockor igen: kyrkorna skaffade nya
// (Storkyrkans Timklocka är gjuten 1560, Rättviks storklocka omgjuten 1593, Stora Kopparbergs storklocka från 1598, sv. Wikipedia).
(function () {
  'use strict';
  const V = window.VASA = window.VASA || {};
  const KL = V.Klockor = { plats: null, lista: [] };
  const BRONS = '#9a7a34', BRONSL = '#5c4418', MORK = '#2a221c';

  // Byggsatsen: mb.klocka(x, y, z, r, stor) hänger en klocka med upphängningen i (x, y, z), r = klockans radie. Platsen (ortens id)
  // tas från den kyrka som ritas just nu (kanda.js sätter Kanda.plats, orter.js och bygge.js sätter Klockor.plats).
  V.MB.prototype.klocka = function (x, y, z, r, stor) {
    const M = this.m.clone().multiply(new THREE.Matrix4().makeTranslation(x, y, z)), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3();
    M.decompose(p, q, s);
    (this.kl || (this.kl = [])).push({ p, q, s: s.x * r, stor: !!stor, plats: (V.Kanda && V.Kanda.plats) || KL.plats });
    return this;
  };

  // klockans form: krön, flank som vidgar sig, slagring och kläpp; upphängningen överst (y = 0), klockan hänger nedåt
  const geo = {};
  function form(stor) {
    if (geo[stor]) return geo[stor];
    const mb = new V.MB(); mb.snow = 0;
    mb.box(0, -0.12, 0, 0.5, 0.12, 0.16, '#3a2c20');                                                     // oket som klockan hänger i
    mb.cyl(0, -0.32, 0, 0.58, 0.5, 0.2, 10, BRONS, { low: BRONSL });                                     // krönet
    mb.cyl(0, -0.95, 0, 1.0, 0.6, 0.65, 12, BRONS, { low: BRONSL });                                     // flanken
    mb.cyl(0, -1.05, 0, 1.06, 1.0, 0.1, 12, '#b08c3c', { low: BRONSL });                                 // slagringen
    mb.blob(0, -1.0, 0, 0.18, 0.18, 0.18, MORK, { snow: 0 });                                            // kläppen
    geo[stor] = mb.geometry();
    return geo[stor];
  }

  // efter att en byggnad blivit ett nät: klockorna hängs i nätet, så att de följer med när det flyttas, skalas eller tas bort
  KL.hang = function (mesh, kl, material) {
    for (const k of kl) {
      const pivot = new THREE.Object3D(); pivot.position.copy(k.p); pivot.quaternion.copy(k.q); pivot.userData.hinderEj = true;          // svänger: inget hinder för gångbarheten (hinder.js), tornet runt den är det
      const sw = new THREE.Object3D(), m = new THREE.Mesh(form(k.stor), material); m.scale.setScalar(k.s); m.castShadow = true; sw.add(m); pivot.add(sw); mesh.add(pivot);          // sw svänger, pivot står still
      KL.lista.push({ pivot, sw, mesh: m, rot: mesh, r: k.s, stor: k.stor, plats: k.plats || null, sv: 0, svT: 0, ute: 0, fas: Math.random() * 6 });
    }
  };

  // ---- vilka klockor som är tagna ----------------------------------------------------------------
  function gjort(id) { const D = V.DATA, S = V.Game && V.Game.s; if (!D || !S) return false; const i = D.UPPDRAG.findIndex(u => u.id === id); return i >= 0 && S.nasta > i; }
  function dalarna(plats) { const U = V.DATA && V.DATA.UPPROR && V.DATA.UPPROR.klock; return !!(U && plats && U.baser.indexOf(plats) >= 0); }
  // Bara i det svenska riket: Lund, Visby och Skåne var danska, Danzig polskt (Orter.agare, efter året när skatten tas ut).
  function svensk(k) {
    if (k.rike === undefined) { try { const p = k.mesh.getWorldPosition(new THREE.Vector3()), ll = V.Geo.toLonLat(p.x, p.z), a = V.Orter && V.Orter.agare ? V.Orter.agare(k.plats, ll[0], ll[1]) : null; k.rike = a ? a[0] || 'ingen' : 'sverige'; } catch (e) { k.rike = 'sverige'; } }
    return k.rike === 'sverige';
  }
  KL.tagen = function (k) {
    const S = V.Game && V.Game.s; if (!k.stor || !S || S.varld !== 1) return false;
    if (!gjort('klockor') || !svensk(k)) return false;
    return dalarna(k.plats) ? gjort('kopparberget2') : true;
  };

  // ---- tryck och ringning ------------------------------------------------------------------------
  const v1 = new THREE.Vector3(), v2 = new THREE.Vector3();
  function syns(o) { let n = o; while (n) { if (!n.visible) return false; if (!n.parent && n !== V.Scene.scene) return false; n = n.parent; } return true; }
  function mitt(k, ut) { k.mesh.getWorldPosition(ut); const s = k.mesh.getWorldScale(v2); ut.y -= 0.6 * s.y; return ut; }
  // Ett tryck på skärmen (clientX, clientY): ringer klockan som är närmast fingret, om någon är nära nog. true = en klocka ringde.
  KL.tryck = function (cx, cy) {
    const Sc = V.Scene; if (!Sc || !Sc.screenPoint) return false;
    let bast = null, bd = 1e9;
    for (const k of KL.lista) {
      if (k.ute > 0.5 || !syns(k.mesh)) continue;
      mitt(k, v1); const a = Sc.screenPoint(v1.x, v1.y, v1.z); if (a.behind) continue;
      const sk = k.mesh.getWorldScale(v2).y, b = Sc.screenPoint(v1.x, v1.y + sk, v1.z), rpx = Math.hypot(b.x - a.x, b.y - a.y);
      const d = Math.hypot(a.x - cx, a.y - cy); if (d < Math.max(20, rpx * 2.4) && d < bd) { bd = d; bast = k; }
    }
    if (!bast) return false;
    const nu = performance.now(); if (bast.sist && nu - bast.sist < 120) return true;          // samma tryck två gånger (två lyssnare): en ringning
    bast.sist = nu; KL.ring(bast); return true;
  };
  // Tonen: den stora klockan djup, den lilla en kvint högre; varje kyrka lite egen (efter platsens namn)
  function ton(k) { let h = 0; for (const c of (k.plats || 'x')) h = (h * 31 + c.charCodeAt(0)) % 997; const f = 174 * (1 + (h % 13 - 6) * 0.012); return k.stor ? f : f * 1.5; }
  // Ett tryck sätter klockan i gungning (Johannes 2026-11-30: "Gör så att klockorna låter när de slår ihop, och att de dinglar och ringer ett
  // tag", och samma dag: "de ringer dubbelt så fort ... de ska låta som kyrkklockor när man trycker, man ska också kunna spamma på dom ... så de
  // reagerar med hur man trycker"). Klockan svänger i en långsam takt, ett slag ungefär var 1,3 sekund, och stannar sakta. Varje tryck ger ett
  // slag direkt och mer fart åt svängen, så att den ringer mer och längre ju mer man trycker. Mellan trycken slår kläppen i varje vändläge.
  const VARV = 2.5;          // svängens vinkelfart: ett slag ungefär var 1,26 sekund i vändlägena
  KL.ring = function (k) {
    const L = V.Ljud, nu = performance.now() / 1000; if (L && L.vakna) L.vakna();
    if (k.sv < 0.01) { k.svT = 0; k.slagN = -1; }          // stod den still börjar svängen från mitten
    k.sv = Math.min(1.0, k.sv + 0.32);
    if (!k.slagT || nu - k.slagT > 0.22) slag(k, nu);          // trycket slår an klockan direkt
    const sys = KL.lista.find(o => o !== k && o.rot === k.rot && !o.ute && o.stor !== k.stor);          // den andra klockan i samma torn ringer med, lite efter
    if (sys && sys.sv < 0.01) setTimeout(() => { if (sys.sv < 0.01) { sys.svT = 0; sys.slagN = -1; } sys.sv = Math.min(0.6, sys.sv + 0.3); slag(sys, performance.now() / 1000); }, 650);
  };
  // Kyrkklockans klang: en kyrkklocka har en djup brumton (en oktav under), grundtonen, en liten ters, en kvint och nominalen (en oktav över),
  // som klingar av olika länge. Tonen efter hur hårt kläppen slår (hur långt klockan svänger).
  function klang(f, vol, dur) {
    const L = V.Ljud; if (!L || !L.ton) return;
    for (const [r, a, d] of [[0.5, 0.75, 1.3], [1, 0.55, 1], [1.2, 0.42, 0.85], [1.5, 0.3, 0.7], [2, 0.7, 0.75], [2.5, 0.18, 0.5], [3, 0.2, 0.45], [4, 0.1, 0.3]]) L.ton(f * r, undefined, dur * d, 'sine', vol * a);
    L.ton(f * 5.4, undefined, 0.09, 'triangle', vol * 0.18);          // anslaget
  }
  function slag(k, nu) {
    const kraft = Math.min(1, k.sv / 0.5); if (kraft < 0.1) return; k.slagT = nu || performance.now() / 1000;
    klang(ton(k), (k.stor ? 0.11 : 0.075) * (0.25 + 0.75 * kraft), k.stor ? 5.0 : 3.6);
  }
  // ---- varje bildruta: svängen, och de tagna klockorna som tas ned ----------------------------------
  let sistT = performance.now(), rensT = 0;
  function steg() {
    requestAnimationFrame(steg);
    const nu = performance.now(), dt = Math.min(0.1, (nu - sistT) / 1000); sistT = nu;
    // Trycket: js/peta.js (världen man kan peta på) frågar klockorna först. Finns den inte, går ett tryck på kartan hit före resten.
    const Sc = V.Scene; if (!V.Peta && Sc && typeof Sc.onClick === 'function' && !Sc.onClick._klockor) {
      const f = Sc.onClick, w = function (e) { const G = V.Game; if (!(V.Intro && V.Intro.aktiv) && !(G && G.skede && G.skede() === 'strid') && KL.tryck(e.clientX, e.clientY)) return; return f.apply(this, arguments); };
      w._klockor = true; Sc.onClick = w;
    }
    if ((rensT += dt) > 2) { rensT = 0; KL.lista = KL.lista.filter(k => { let n = k.rot; while (n.parent) n = n.parent; return V.Scene && n === V.Scene.scene; }); }          // byggnader som ritats om eller tagits bort
    for (const k of KL.lista) {
      const tagen = KL.tagen(k);
      if (tagen && k.ute < 1) { k.ute = k.ute ? Math.min(1, k.ute + dt * 0.8) : (k.forst === false ? 0.001 : 1); }          // tas den medan man ser på glider den ned; i en ny laddning är den redan borta
      else if (!tagen && k.ute) k.ute = 0;
      k.forst = false;
      if (k.ute >= 1) { k.pivot.visible = false; continue; }
      k.pivot.visible = true; k.mesh.position.y = -k.ute * 2.4; k.mesh.scale.setScalar(k.r * (1 - k.ute * 0.6));
      if (k.sv > 0.004) {
        k.svT += dt; k.sv *= Math.exp(-dt * 0.32); const fas = k.svT * VARV; k.sw.rotation.z = Math.sin(fas) * Math.min(0.8, k.sv);
        const n = Math.floor((fas - Math.PI / 2) / Math.PI), nu = performance.now() / 1000; if (n >= 0 && n !== k.slagN) { k.slagN = n; if (!k.slagT || nu - k.slagT > 0.8) slag(k, nu); }          // i vändläget slår kläppen (inte strax efter ett tryck)
      }
      else if (k.sv) { k.sv = 0; k.sw.rotation.z = 0; }
    }
  }
  requestAnimationFrame(steg);
})();
