// Testläget (Johannes 2026-11-29): börja precis före ett valfritt steg, med kartan, städerna och resurserna som om man hade spelat fram dit.
// En låtsasspelare spelar världen fram till steget och väntar tills det går att starta. Det är samma spelare som tools/balansbot.js (läget aktiv):
// den trycker hela tiden, rider runt mellan städerna, köper det som betalar sig snabbast och sparar till nästa steg.
// Nivåer, förmågor, hus och kassa blir alltså som för en som har spelat, inte påhittade. Steg som inte har kunnat spelas fram i tid tvingas fram (som ?fusk).
// Rör inte sidan: main.js kör hoppet när sidan laddas, innan världen byggs. Går att köra i node: node tools/testhopp-prov.js
(function (root) {
  'use strict';
  const V = root.VASA = root.VASA || {};
  const SJO = { abo: 1, helsingfors: 1, viborg: 1, reval: 1 };          // dit rider hjälten inte (som i balansboten)
  const DT = 1;          // sekunder per varv: grövre än balansbotens 0,25, så att hoppet går fort (leveranserna kommer ändå bara var tredje sekund eller mer)

  // Spela världen som är laddad (G.s) fram till steg n och vänta tills det går att starta. n = Infinity: hela världen.
  function spela(n, opt) {
    opt = opt || {};
    const G = V.Game, D = V.DATA, Geo = V.Geo, S = G.s, t0 = Date.now(), maxMs = opt.maxMs || 9000, ut0 = G.ut;
    const mal = Math.min(n, D.UPPDRAG.length);
    const pos = id => Geo.toWorld(D.PLATSER[id][0], D.PLATSER[id][1]);
    const dist = (a, b) => { const p = pos(a), q = pos(b); return Math.hypot(p[0] - q[0], p[1] - q[1]) * 1.25; };
    const payback = (cost, gain) => gain > 0 ? cost / gain : 1e18;
    let route = [], runners = [], g = { i: 0, d: 0 }, tapAcc = 0, lastHist = -99, valt = false, sett = -1; const hist = [];
    const eff = res => { if (hist.length < 2) return G.takt(res); const a = hist[0], b = hist[hist.length - 1]; return Math.max(G.takt(res) * 0.5, (b[res] - a[res]) / Math.max(1, b.t - a.t)); };
    function rebuild() {          // rundan mellan städerna: närmaste granne
      const ids = Object.keys(S.bas).filter(id => !SJO[id] && D.PLATSER[id]); route = [];
      if (!ids.length) return; if (ids.length === 1) { route = [{ id: ids[0], len: 9 }]; return; }
      const left = ids.slice(), tour = [left.shift()];
      while (left.length) { let best = 0, bd = 1e9; left.forEach((id, i) => { const d = dist(tour[tour.length - 1], id); if (d < bd) { bd = d; best = i; } }); tour.push(left.splice(best, 1)[0]); }
      tour.forEach((id, i) => route.push({ id, len: dist(id, tour[(i + 1) % tour.length]) }));
      g = { i: 0, d: 0 }; runners.forEach((r, k) => { r.i = k % route.length; r.d = 0; });
    }
    function advance(p, d, lop) { p.d += d; let k = 0; while (p.d >= route[p.i % route.length].len && k++ < 50) { p.d -= route[p.i % route.length].len; p.i = (p.i + 1) % route.length; G.besok(route[p.i].id, lop); } }
    const klar = () => S.slut || (S.nasta >= mal && !S.aktivt && (mal >= D.UPPDRAG.length || G.kanSkicka()));
    G.ut = typ => { if (typ === 'val') valt = true; };          // inget syns medan låtsasspelaren spelar
    try {
      for (let step = 0; step < 14 * 3600 / DT && !klar() && Date.now() - t0 < maxMs; step++) {
        if (sett !== S.nasta) { sett = S.nasta; rebuild(); }
        if (S.t - lastHist >= 5) { hist.push({ t: S.t, man: S.tot.man, mark: S.tot.mark }); if (hist.length > 13) hist.shift(); lastHist = S.t; }
        tapAcc += DT * 3; while (tapAcc >= 1) { G.tryck(); tapAcc--; }          // tre tryck i sekunden: en ivrig människa
        if (route.length) {
          advance(g, G.hastighet() * 0.6 * DT, false);
          const nl = G.lopare(); while (runners.length < nl) runners.push({ i: runners.length % route.length, d: 0 });
          for (const r of runners) advance(r, G.lopFart() * DT, true);
        }
        G.steg(DT); if (valt) { valt = false; G.valj(); }
        const u = D.UPPDRAG[S.nasta];
        if (S.nasta < mal && G.kanSkicka()) G.skicka();          // steget man vill prova skickas inte
        for (const b of G.byggnader()) if (b.kostar <= S.res.mark * 0.5) G.bygg(b.id);
        for (const h of D.BYGGNADER) if (h.niva && G.kanHus(h.id) && G.husPris(h.id) <= S.res[G.husRes(h)] * 0.3) G.kopHus(h.id);
        if (S.varld !== 1) for (let q = 0; q < 4 && G.kanSold() && G.soldPris() <= S.res.mark * 0.12; q++) G.kopSold();
        const need = u && !S.aktivt ? G.kostnad(u) : {};          // köp det som betalar sig snabbast, men spara till nästa steg
        for (const cur of ['man', 'mark']) {
          for (let guard = 0; guard < 40; guard++) {
            let best = null, bp = 1e18;
            for (const id in S.bas) if (G.prisRes(id) === cur && !G.stoppad(id) && G.dagsverke(id) <= S.res.man - (need.man && S.res.man >= need.man ? need.man : 0)) { const c = G.pris(id); let gain = G.prod(id, S.bas[id] + 1) - G.prod(id, S.bas[id]); if (G.BAS[id].ger !== cur) gain *= (G.harSkatt() ? G.skattGer() / G.skattPris() : 1) * (need.man && S.res.man < need.man ? 4 : 1); const p = payback(c, gain) * (G.rad(id) ? 0.5 : 1); if (p < bp) { bp = p; best = { c, f: () => G.kop(id) }; } }
            if (cur === 'mark') for (const k of D.KONSTER) if (G.harKonst(k.id) && S.konst[k.id] < G.konstMax(k.id)) { const c = G.konstPris(k.id), p = payback(c, (eff('mark') + 1) * 0.05); if (p < bp) { bp = p; best = { c, f: () => G.kopKonst(k.id) }; } }
            if (!best || best.c > S.res[cur]) break;
            const rate = eff(cur) + 1e-9, wait = need[cur] ? Math.max(0, need[cur] - S.res[cur]) / rate : 1e9;
            if (need[cur] && S.res[cur] - best.c < need[cur] && bp > Math.max(20, wait * 0.9)) break;
            best.f();
          }
        }
        if (G.kanSkepp && G.kanSkepp() && S.res.man >= G.tak() * 0.9 && S.res.man - G.varvLag() >= (need.man || 0)) G.kopSkepp();
        if (G.egLista) for (const e of G.egLista()) if (G.kanEg(e.id) && G.egPris(e.id) <= S.res.mark * 0.15) G.kopEg(e.id);
        for (const id in S.bas) if (G.BAS[id].slag === 'gruva') { let k = 0; while (k++ < 5 && G.kanArb(id) && S.res.man - G.arbPris(id) >= (need.man || 0)) G.kopArb(id); }
        if (S.las.fogdar) for (const id in S.bas) if (!S.fogde[id] && G.fogdePris(id) < S.res.mark * 0.05) G.kopFogde(id);
        if (S.marknad && S.marknad.t < 22) G.marknadTa();
        if (step % 2 === 0) for (const h of D.HANDLINGAR) if (G.kanHandla(h.id) && (h.id !== 'monstra' || S.res.man < G.tak() * 0.6)) G.handla(h.id);
        if (step % 3 === 0 && G.kanSkatt() && ((need.mark && S.res.mark < need.mark) || S.res.man - G.skattPris() >= (need.man || 0))) G.skatt();
      }
      // Hann låtsasspelaren inte fram tvingas resten av stegen fram, och kassan fylls på så att steget går att starta.
      let tvingat = 0;
      for (let guard = 0; guard < 400 && !S.slut && (S.nasta < mal || S.aktivt); guard++) {
        if (S.aktivt) { if (S.aktivt.val) G.valj(); else { S.aktivt.lasa = 0; S.aktivt.t = Math.max(S.aktivt.t, S.aktivt.dur); G.steg(0.01); if (valt) { valt = false; G.valj(); } } continue; }
        fyll(G, D.UPPDRAG[S.nasta]); if (!G.skicka(0.01)) break; tvingat++;
      }
      const u = D.UPPDRAG[S.nasta]; if (u && !S.slut && !G.kanSkicka()) { fyll(G, u); if (!G.kanSkicka()) tvingat++; }
      return { ms: Date.now() - t0, sek: S.t, tvingat };
    } finally { G.ut = ut0; }
  }
  // Precis så mycket som steget kostar (män upp till vad armén rymmer).
  function fyll(G, u) { const k = G.kostnad(u), S = G.s; for (const r in k) if (k[r] > 0 && S.res[r] < k[r]) S.res[r] = r === 'man' ? Math.min(G.tak(), Math.ceil(k[r])) : Math.ceil(k[r]); }

  // Hela hoppet: ny värld v, spelad fram till steg n (0 = första steget i världen).
  // Gustavs och Eriks världar bygger på världen före (förspelets och Gustavs städer står kvar, game.js nyVarld), så den spelas först i sin helhet.
  // Arvet är detsamma som när man börjar världen i Regentlängden (arvTest).
  function hopp(v, n, opt) {
    const G = V.Game, D = V.DATA, lj = G.s.ljud, mu = G.s.musik, ut = { forut: null };
    G.ny(); G.s.ljud = lj; G.s.musik = mu;
    if (v === 1 || v === 2) { G.nyVarld(v - 1); G.s.arv = 0; G.s.intro = true; ut.forut = spela(Infinity, opt); }
    G.s.arv = (D.VARLDAR[v] || {}).arvTest || 0; G.nyVarld(v);
    const S = G.s; S.intro = true;
    Object.assign(ut, spela(n, opt));
    // det en spelare redan har sett: tipsrutorna, notiserna och de nya sakerna (ui.js _tips, tick, klart)
    S.tips = { ak: 1, full: 1, kop: 1, upp: 1, driv: 1, dags: 1, byggFlik: 1, bygg: 1, knekt: 1, stad: 1, stadByt: 1, skattFlik: 1, skatt: 1, tak: 1 };
    S.handlSagt = 3; S.skattSagt = 1; S.kungSagt = 1;
    if (S.titel === 'Kung') S.takSagt = 1; if (G.harVarv && G.harVarv()) S.varvSagt = 1;
    if (S.varld === 0) G.inforAlla();
    S.notis = []; S.nytt = []; S.sparad = Date.now(); delete S.arstid; delete S.scenKvar; delete S.slutKvar; S.testhopp = { v, n, t: Date.now() };
    return ut;
  }
  V.Testhopp = { spela, hopp };
  if (typeof module !== 'undefined' && module.exports) module.exports = V.Testhopp;

  // ---- knappen Test i menyn uppe till höger: bara när V.TESTLAGE är på (ui.js) --------------------------------------------
  // Först regenten, sedan steget, sist en ruta som frågar en gång till. UI.onTestSteg och UI.onTestVarld finns i main.js.
  if (typeof document === 'undefined' || !V.UI) return;
  const UI = V.UI, $ = id => document.getElementById(id);
  const namn = v => v === 0 ? 'Sten Sture den yngre' : V.DATA.REGENTER[v - 1][0];
  const aren = v => v === 0 ? [1512, 1520] : V.DATA.REGENTER[v - 1].slice(1);
  const lista = v => { const Vd = V.DATA.VARLDAR[v]; return (Vd && V.DATA[Vd.lista]) || []; };
  const init0 = UI.init;
  UI.init = function () {
    init0.apply(this, arguments); if (!V.TESTLAGE || /[?&]granskning(&|=|$)/.test(location.search) || $('m-test')) return;          // inte i länken till granskarna (?granskning, som Spela i Regentlängden)
    const b = document.createElement('button'); b.id = 'm-test'; b.textContent = 'Test'; b.setAttribute('aria-label', 'Testläge: börja före ett steg'); $('meny').insertBefore(b, $('meny').firstChild);
    b.addEventListener('click', () => UI.testVal());
  };
  UI.testVal = function () {
    const S = V.Game.s; let h = '<h2>Testläge</h2><p class="svag">Välj regent och steg. Spelet börjar precis före steget, som om allt före det var gjort.</p><div class="test-lista">';
    V.DATA.VARLDAR.forEach((Vd, v) => { if (!Vd || !lista(v).length) return; const a = aren(v); h += '<button class="test-rad' + (v === S.varld ? ' nu' : '') + '" data-v="' + v + '"><span class="test-ar">' + a[0] + '–' + a[1] + '</span><b>' + namn(v) + '</b><span class="test-mer">' + lista(v).length + ' steg</span></button>'; });
    UI.ruta(h + '</div><button class="stang">Stäng</button>');
    document.querySelectorAll('.test-rad[data-v]').forEach(b => b.addEventListener('click', () => stegVal(+b.dataset.v)));
  };
  function stegVal(v) {
    const S = V.Game.s, D = V.DATA, L = lista(v), har = v === S.varld && !S.slut ? S.nasta : -1; let akt = null;
    let h = '<h2>' + namn(v) + '</h2><p class="svag">Tryck på steget du vill prova.</p><div class="test-lista"><button class="test-rad test-borjan" data-n="-1"><b>Från början' + (v <= 1 ? ', med filmen' : '') + '</b></button>';
    L.forEach((u, i) => {
      if (u.akt !== akt) { akt = u.akt; if (D.AKTER[akt]) h += '<h3>' + D.AKTER[akt] + '</h3>'; }
      h += '<button class="test-rad' + (i === har ? ' nu' : '') + '" data-n="' + i + '"><span class="test-ar">' + u.ar + '</span><span class="test-nr">' + (i + 1) + '</span><b>' + u.titel + '</b>' + (i === har ? '<em>du är här</em>' : '') + '</button>';
    });
    UI.ruta(h + '</div><button class="test-tillbaka">Tillbaka</button><button class="stang">Stäng</button>');
    document.querySelectorAll('.test-rad[data-n]').forEach(b => b.addEventListener('click', () => bekrafta(v, +b.dataset.n)));
    document.querySelector('.test-tillbaka').addEventListener('click', () => UI.testVal());
    const nu = document.querySelector('.test-lista .test-rad.nu'); if (nu) nu.scrollIntoView({ block: 'center' });
  }
  function bekrafta(v, n) {
    const u = lista(v)[n], plats = u && UI.platsnamn ? UI.platsnamn(u.plats) : '';
    UI.ruta('<h2>' + (u ? u.titel : namn(v)) + '</h2><p>' + (u ? 'Steg ' + (n + 1) + ', ' + u.ar + (plats ? ', ' + plats : '') : 'Från början') + '</p><p class="svag">' + (u ? 'Spelet börjar precis före steget, med städerna, figurerna och kassan som om alla steg före det var gjorda. Det tar några sekunder.' : 'Världen börjar från början' + (v <= 1 ? ', med sin film.' : '.')) + ' Det du har nu försvinner.</p><button id="test-ja">Börja här</button><button class="test-tillbaka">Tillbaka</button>');
    $('test-ja').addEventListener('click', () => { const b = $('test-ja'); b.disabled = true; b.textContent = u ? 'Spelar fram till steget …' : 'Börjar om …'; setTimeout(() => { if (u) UI.onTestSteg && UI.onTestSteg(v, n); else UI.onTestVarld && UI.onTestVarld(v); }, 60); });
    document.querySelector('.test-tillbaka').addEventListener('click', () => stegVal(v));
  }
})(typeof window !== 'undefined' ? window : globalThis);
