// Spelets regler. Rör aldrig sidan eller 3D-världen: allt som ska synas skickas ut som händelser via Game.ut.
// Går att köra i node (tools/balansbot.js).
(function (root) {
  'use strict';
  const V = root.VASA = root.VASA || {}, D = V.DATA || require('./data.js');
  const RAW = {}; D.BASER.forEach(b => RAW[b.id] = b);
  const BAS = new Proxy(RAW, { get: (t, id) => typeof id === 'string' && t[id] ? P(id) : t[id] });          // BAS[id] ger ortens värden i den värld som spelas (t.ex. Viborg ger män i förspelet, granskningen 2026-11-30)
  const KONST = {}; D.KONSTER.forEach(k => KONST[k.id] = k);
  const TID = { bud: 7, tag: 16, rid: 11, flotta: 18, bygg: 12, beslut: 2.5 };       // uppdragens längd i sekunder om världen inte säger annat
  const KONST_MAX = 30, SOLD = { p0: 2, c0: 250, r: 1.3 }, SOLD0 = { p0: 0.25, c0: 80, r: 1.32 }, KAMP = 0.6;          // KAMP: så långt in i ett fälttåg börjar striden

  // varld 0 = förspelet (Sten Sture den yngre 1512–1520), varld 1 = Gustav Vasa.
  function nytt(varld) {
    const v = D.VARLDAR[varld] ? varld : 1, Vd = D.VARLDAR[v];          // varje värld: sin start, sin hjälte, sin titel (D.VARLDAR)
    const s = { v: 1, varld: v, t: 0, sparad: Date.now(), res: { man: 0, mark: 0 }, tot: { man: 0, mark: 0 }, skuld: 0, skuldMax: 0, bas: Object.assign({}, Vd.start), konst: { skidor: 0, tal: 0, bud: 0, sigill: 0, langd: 0 }, sold: 0, handl: {},
      nasta: 0, aktivt: null, nyk0: 1, x: { man: 1, mark: 1 }, las: Object.assign({}, Vd.las), uppror: {}, fart: 0, full: false, sistaTryck: 99, tryck: 0, fartX: 1, fogde: {}, lan: {}, titel: Vd.titel, hjalte: Vd.hjalte,
      kronika: [], datum: 0, intro: false, arv: 0, varv: 0, slut: false, borg: {}, ljud: true, tips: {}, forspel: {}, husPlan: 1, erikAlv: 1, erikGrav: 1 };          // erikAlv: Eriks värld utan steget eAlvsborg (2026-11-29)
    if (v === 0) { s.bygg = {}; for (const b of D.BYGGNADER) if (b.fanns && !b.niva) s.bygg[b.id] = 1; }          // förspelet: rådstugan och Kungsladugården står där från början (D.BYGGNADER fanns, 2026-11-29)
    return s;
  }
  let S = nytt(1);
  const par = {};          // basens siffror i den värld som spelas
  function P(id) { const k = S.varld + id, O = S.varld === 0 ? D.STURE_BAS : D[(D.VARLDAR[S.varld] || {}).basVarden] || null; return par[k] || (par[k] = O && O[id] ? Object.assign({}, RAW[id], O[id]) : RAW[id]); }          // förspelet och Eriks värld har egna siffror
  Object.defineProperty(D, 'UPPDRAG', { get() { return D[(D.VARLDAR[S.varld] || D.VARLDAR[1]).lista]; }, configurable: true });
  const G = V.Game = {
    get s() { return S; }, BAS, KONST, KONST_MAX,
    ut: function () {},                 // händelser till gränssnittet: (typ, data)
    ny(arv) { const gammal = S; S = nytt(gammal.varld); if (arv) { S.arv = gammal.arv; S.varv = gammal.varv; S.intro = true; S.ljud = gammal.ljud; S.forspel = gammal.forspel; } return S; },
    // Byt värld. Från förspelet följer städernas storlek med (de står kvar, nu i Kristians händer) och krönikan.
    nyVarld(v) { const g = S; S = nytt(v); S.ljud = g.ljud; S.musik = g.musik; S.arv = g.arv; S.varv = g.varv; if (v === 1 && g.varld === 0 && g.nasta > 0) { S.forspel = Object.assign({}, g.bas); S.kronika = g.kronika.slice(); } if (v === 2 && g.varld === 1) S.forspel = Object.assign({}, g.bas); return S; },          // Gustavs städer står kvar när Erik tar över
    // ---- en ny sak i taget (förspelet, Johannes 2026-11-26): varje ny knapp, byggnad och förmåga kommer för sig, med en lugn rad om vad den är ----
    // nar = när den annars hade funnits. Den första som kan komma kommer, sedan dröjer det minst INFOR_MELLAN sekunder till nästa.
    INFOR_MELLAN: 55,
    INFOR: [
      { id: 'bryggor', nar: () => G.husFinns0('bryggor'), text: 'Stockholm har bryggor där Hansans skepp lägger till. Under Stockholms flik kan du bygga ut dem, så ger staden mer mark.' },
      { id: 'bonder', nar: () => S.las.mark && S.res.man >= G.tak() * 0.8 && G.manRa() > 0, text: 'Hären kan inte ta emot alla på en gång. Bönderna som inte behövs stannar hemma och betalar skatt. Det blir mark.' },
      { id: 'skatt', nar: () => G.harSkatt0(), text: 'Nu kan du driva in skatt: skicka ut män, så kommer de hem med mark. Kortet ligger under Män.' },
      { id: 'knektar', nar: () => G.byggnader0().some(b => b.id === 'knektar'), text: 'Vid slottet kan du bygga ett hus för knektar. Sedan kan mark bli män.' },
      { id: 'vhamn', nar: () => G.husFinns0('vhamn'), text: 'I Västerås hamn skeppas järn och koppar från Bergslagen ut. Under Västerås flik kan den byggas ut.' },
      { id: 'garnison', nar: () => G.husFinns0('garnison'), text: 'Vid Viborgs slott ligger en garnison. Under Viborgs flik kan den växa, så ger Viborg fler män.' },
      { id: 'aboHamn', nar: () => G.husFinns0('aboHamn'), text: 'Viborg har en hamn, och handeln där ger dig mark. Under Viborgs flik kan hamnen byggas ut.' },
      { id: 'h:tal', nar: () => G.harHandling0('tal'), text: 'Sten Sture kan tala till folket. Knappen Tala ger män, och sedan behöver han vila en stund.' },
      { id: 'h:brev', nar: () => G.harHandling0('brev'), text: 'Som riksföreståndare har Sten Sture ett kansli. Kanslern Peder Jakobsson skriver hans brev, och de beseglas med hans sigill. Knappen Skriv brev ger mer mark en stund.' },
      { id: 'radstugaN', nar: () => G.husFinns0('radstugaN'), text: 'Stockholms rådstuga står vid Stortorget. Där sitter borgmästare och råd. Under Stockholms flik kan den byggas ut, så ger staden mer mark.' },
      { id: 'gardar', nar: () => G.husFinns0('gardar'), text: 'Kring Nyköping kan det bli fler gårdar. Då ger bönderna där fler män.' },
      { id: 'nykHamn', nar: () => G.husFinns0('nykHamn'), text: 'Nyköping har en hamn vid åmynningen, och handeln där ger dig mark. Under Nyköpings flik kan hamnen byggas ut.' },
      { id: 'marknad', nar: () => S.t > 60 && S.nasta >= 2, text: 'Ibland är det marknadsdag i en stad. Då står en gyllene knapp över staden: tryck på den.' },
      { id: 'ladugard', nar: () => S.nasta >= 5, text: 'Kronan har en gård vid Vädla utanför staden, Kungsladugården. Den föder ditt folk och dina hästar, så armén rymmer en fjärdedel fler.' },
      { id: 'disting', nar: () => G.husFinns0('disting'), text: 'Uppsala har en stor marknad i februari, Distingen. Under Uppsalas flik kan den byggas ut.' },
      { id: 'torn', nar: () => G.byggnader0().some(b => b.id === 'torn'), text: 'Stockholms mur kan få nya torn. De ger fler män och skjuter när staden belägras.' },
    ],
    inford(id) { return S.varld !== 0 || !G.INFOR.some(q => q.id === id) || !!(S.inford && S.inford[id]); },
    _infor() {
      if (S.varld !== 0 || S.slut || G.skede() || S.t < 45 || S.t - (S.infordT || 0) < G.INFOR_MELLAN || (S.notis && S.notis.length) || (S.nytt && S.nytt.length)) return; const inf = S.inford || (S.inford = {});          // en i taget: nästa kommer först när förra notisen är sedd, och INFOR_MELLAN räknas från dess (ui.js _notisBort)
      for (const q of G.INFOR) { if (inf[q.id] || !q.nar()) continue; inf[q.id] = S.t; S.infordT = S.t; G.ut('infor', { id: q.id, text: q.text }); return; }
    },
    inforAlla() { const inf = S.inford || (S.inford = {}); for (const q of G.INFOR) if (!inf[q.id]) inf[q.id] = S.t || 1; },          // för provet
    ladda(o) { S = Object.assign(nytt(D.VARLDAR[o.varld] ? o.varld : 1), o); S.res = Object.assign({ man: 0, mark: 0 }, o.res); S.x = Object.assign({ man: 1, mark: 1 }, o.x); S.konst = Object.assign({ skidor: 0, tal: 0, bud: 0, sigill: 0, langd: 0 }, o.konst); if (S.varld === 1 && S.nasta > D.VASA.findIndex(u => u.id === 'hedemora')) S.las.sold = true; if (S.varld === 0 && !o.nyk0) { S.nyk0 = 1; const i = S.aktivt ? D.STURE.findIndex(u => u.id === S.aktivt.id) : -1; if (i >= 0) S.nasta = i; else if (S.nasta > D.STURE.findIndex(u => u.id === 'sNykoping')) S.nasta++; }          /* Nyköping blev eget steg före Stäket 2026-11-29: äldre sparfiler efter Stäket flyttas ett fram */ if (S.varld === 2 && !o.erikAlv) { S.erikAlv = 1; const i = S.aktivt ? D.ERIK.findIndex(u => u.id === S.aktivt.id) : -1; if (i >= 0) S.nasta = i; else if (S.nasta > 0) S.nasta--; } if (S.varld === 2 && !o.erikGrav) { S.erikGrav = 1; const i = S.aktivt ? D.ERIK.findIndex(u => u.id === S.aktivt.id) : -1; if (i >= 0) S.nasta = i; else if (S.nasta >= 2) S.nasta++; }          /* begravningen (eGraven) är nytt andra steg: äldre sparfiler efter det flyttas ett fram */          /* en äldre sparfil i Eriks värld: första steget (eAlvsborg) finns inte längre, så stegnumret flyttas ett bakåt */ if (!S.husPlan) { S.husPos = {}; S.husPlan = 1; } if (!S.skattLag) S.skattLag = S.skatt ? [Object.assign({ nr: 1 }, S.skatt)] : []; if (S.varld === 0 && !S.inford && S.t > 0) { S.inford = {}; for (const q of G.INFOR) if (q.nar()) S.inford[q.id] = 1; } G._fanns(); return S; },
    // Äldre sparfiler (2026-11-29): rådstugan och Kungsladugården står i förspelet från början, och Tullen i Kalmar heter nu Hamnen (samma nivåer).
    _fanns() { if (S.varld === 0) { const bg = S.bygg || (S.bygg = {}); for (const b of D.BYGGNADER) if (b.fanns && !b.niva) bg[b.id] = 1; } if (S.hus && S.hus.tullen) { S.hus.kalmarHamn = (S.hus.kalmarHamn || 0) + S.hus.tullen; delete S.hus.tullen; if (S.husPos3) delete S.husPos3.tullen; } },
    alla() { return D.STURE.concat(D.VASA); },

    // Hären kan inte bli hur stor som helst: taket följer vad nästa fälttåg kräver (uppdragens manskap är historiens siffror).
    // Män är alltså en mätare som fylls på, inte en hög som växer: de används till fälttåg, till att bygga ut bygderna och till att driva in skatt.
    tak() {
      let n = 0; for (let k = S.nasta; k < D.UPPDRAG.length && !n; k++) n = D.UPPDRAG[k].kostar.man || 0;
      const lg = S.varld === 0 && S.nasta > D.STURE.findIndex(u => u.id === 'sStaket') ? 1.25 : 1,          /* Kungsladugården fanns hela tiden (2026-11-29), men hären växer med den från Stäket 1516, när Hästar kommer, som när den köptes förut */ tk = S.titel === 'Kung' && (D.VARLDAR[S.varld] || {}).takKung || 0, t = Math.max(30, tk, Math.ceil(n * 1.25 * lg / 10) * 10); if (!(S.tak >= t)) S.tak = t; return S.tak;          // kungsladugården föder fler; takKung: som kung har man rikets stående armé (Eriks värld, Johannes 2026-11-28)
    },
    // En bygd kan inte bli större än hären tillåter: kostar nästa nivå fler män än hären rymmer får den vänta tills hären har vuxit.
    maxad(id) { return G.prisRes(id) === 'man' && !!S.bas[id] && (G.pris(id) > G.tak() || G.manFull()); },
    // Från Eriks värld (Johannes 2026-11-28: "jag genererar så mycket män så jag kan spamma den och inte förlora en enda"): armén fylls som fortast på MAN_FYLL sekunder.
    // Det som ger män kan inte ge mer än så, och kan inte byggas ut förbi det. Då kostar det något att skicka iväg män. Förspelet och Gustavs värld är som förut.
    MAN_FYLL: 40,
    manRa() { let s = G.soldProd(); for (const id in S.bas) if (BAS[id].ger === 'man') s += G.prod(id); return s; },
    manTak() { return S.varld >= 2 ? G.tak() / G.MAN_FYLL : Infinity; },
    manF() { const ra = G.manRa(), t = G.manTak(); if (S.varld >= 2) return ra > t ? t / ra : 1; if (!ra) return 1; const T = G.tak(), B = T / (S.varld === 0 ? G.MAN_IN0 : G.MAN_IN), f = Math.min(1, S.res.man / T); return B / (ra + B) * (f <= G.MAN_FRI ? 1 : 1 - (1 - G.MAN_GOLV) * (f - G.MAN_FRI) / (1 - G.MAN_FRI)); },
    // Förspelet och Gustavs värld (Johannes 2026-11-29: "man får så man har cap hela tiden"): hären tar emot högst taket delat med MAN_IN i sekunden, och över MAN_FRI av taket färre ju fullare den är
    // (vid full bara MAN_GOLV av det). Taket är 1,25 gånger nästa steg, så det steget kräver når man i full fart. Bygderna ger lika mycket som förut: de som inte ryms i hären stannar hemma och betalar skatt, och det blir mark (bonder), till skattens kurs gånger BONDE.
    // Så lönar sig varje utbyggnad, och hären blir inte större än historiens siffror (taket följer stegen som förut).
    MAN_IN: 60, MAN_IN0: 30, MAN_GOLV: 0.15, MAN_FRI: 0.8, BONDE: 1.8, BONDE0: 1,          // ...0 = förspelet (balansboten 2026-11-29)
    bondeKurs() { if (S.varld >= 2 || !S.las.mark) return 0; return G.takt('mark') / (S.full ? G.fullX() : 1) * 12 * (S.varld === 0 ? G.BONDE0 : G.BONDE) / Math.max(10, G.tak() * 0.4); },          // mark per man som inte ryms
    _bonder(n) { if (!(n > 0)) return 0; const m = n * G.bondeKurs(); if (!m) return 0; S.res.mark += m; S.tot.mark += m; S.bondeM = (S.bondeM || 0) + m; if (!S.bonderSett && S.las.mark && S.varld === 1 && S.t > 30) { S.bonderSett = 1; G.ut('infor', { id: 'bonder', text: G.BONDER_TEXT }); } return m; },
    bondeTakt() { return S.varld >= 2 ? 0 : G.manRa() * (S.full ? G.fullX() : 1) * (1 - G.manF()) * G.bondeKurs(); },          // mark i sekunden från bönderna hemma, för siffrorna
    BONDER_TEXT: 'Hären kan inte ta emot alla på en gång. Bönderna som inte behövs stannar hemma och betalar skatt. Det blir mark.',
    manFull() { return S.varld >= 2 && G.manRa() >= G.manTak(); },
    // ---- baser ------------------------------------------------------------------------------
    niva(id) { return S.bas[id] || 0; },
    stoppad(id) { for (const u in S.uppror) if (S.uppror[u] && D.UPPROR[u].baser.indexOf(id) >= 0) return u; return null; },
    // Hur mycket var tionde nivå ger (Johannes 2026-11-28: summorna ska passa verkligheten, samma tempo). 2 = dubbelt, som förut. Världen sätter sin egen i D.VARLDAR (dubbel).
    dub() { return (D.VARLDAR[S.varld] || {}).dubbel || 2; },
    varvTid(id) { return Math.max(3, 10 * Math.pow(0.9, Math.floor((S.bas[id] || 0) / 10)) * G.konstVarv()); },          // sekunder mellan leveranserna: 10 i början, en tiondel kortare var tionde nivå
    kritChans(id) { return Math.min(0.4, 0.08 + 0.02 * Math.floor((S.bas[id] || 0) / 10) + G.konstKrit()); },          // chansen att en leverans blir dubbel
    levStorlek(id, L) { L = L === undefined ? (S.bas[id] || 0) : L; const v = Math.max(3, 10 * Math.pow(0.9, Math.floor(L / 10)) * G.konstVarv()); return G.prod(id, L) * v / (1 + G.kritChans(id)); },          // en vanlig leverans vid nivå L
    levFas(id) { const q = S.lev && S.lev[id]; return q ? Math.min(1, q.t / (id === 'sold' ? 10 : G.varvTid(id))) : 0; },
    arvX() { return S.varld >= 2 ? 1 + ((D.VARLDAR[S.varld] || {}).arvTest || 0) * 0.05 : 1; },          // inget prestige längre (Johannes 2026-11-29: man spelar för att få veta vad som händer). Eriks och de senare världarna behåller den fasta faktor de är vägda för (arvTest), oavsett hur man spelat
    // produktion per sekund för en bas, utan fartbonus
    prod(id, niva) {
      const b = P(id), L = niva === undefined ? (S.bas[id] || 0) : niva; if (!L) return 0;
      if (niva === undefined && G.stoppad(id)) return 0;
      let p = b.p0 * L * Math.pow(G.dub(), Math.floor(L / 10)) * S.x[b.ger] * G.arvX() * G.gang(b.ger);
      p *= G.husX(id);          // stadens hus
      if (b.slag === 'stad' && S.las.privilegier) p *= 0.5;                         // Lübeck tar handeln
      if (b.slag === 'gruva') p *= 1 + 0.1 * G.arb(id);                             // gruvarbetare: en tiondel mer för varje lag
      p *= G.konstLev(b.ger); p *= b.ger === 'mark' ? G.tullX() * G.egX('mark') * (b.slag === 'gruva' ? G.egX('gruva') : 1) : G.egX('man');          // kungens egenskaper: män, all mark, gruvorna                              // skeppens tull och kungens krigskonst (Eriks värld)
      return p;
    },
    // Län utan stad på kartan (D.LAN, Stäkes län 1516): en fast inkomst av mark, levereras var tionde sekund som platserna.
    lanProd(id) { if (!S.lan) return 0; if (id) return S.lan[id] && D.LAN[id] ? (D.LAN[id].ort ? G.ortLan(id) : D.LAN[id].p) : 0; let s = 0; for (const k in S.lan) s += G.lanProd(k); return s; },
    // Orternas egna inkomster (D.LAN med ort, 2026-11-29): en liten andel (p) av rikets inkomst av mark (G._mT, mätt förra varvet, utan orternas egna). Den växer med ortens
    // nivå, mer var tionde nivå (de särskilda nivåerna) och med byggnaden som bygger ut den. Så följer den med när riket växer och blir bara några procent. L = ortens nivå (annars nu).
    ortLan(id, L) { const q = D.LAN[id], n = L === undefined ? (S.bas[q.ort] || 0) : L; if (!n || (q.fran10 && n < 10) || (L === undefined && G.stoppad(q.ort))) return 0; let x = 1; for (const h of D.BYGGNADER) if (h.lan === id && S.hus && S.hus[h.id]) x *= 1 + h.ger * S.hus[h.id];
      return q.p * (G._mT || 0) * n / (n + 20) * (1 + 0.25 * Math.floor(n / 10)) * x; },
    ortLanFor(ort) { for (const id in D.LAN) { const q = D.LAN[id]; if (q.ort === ort && G.iVarld(q)) return id; } return null; },          // ortens egen inkomst i den värld som spelas
    _ortLan() { if (S.slut) return; for (const id in D.LAN) { const q = D.LAN[id]; if (!q.ort || (S.lan && S.lan[id]) || !G.iVarld(q) || !S.bas[q.ort]) continue; const h = D.BYGGNADER.find(b => b.lan === id && G.iVarld(b)); if (h ? !G.husFinns(h.id) : (S.bas[q.ort] || 0) < 10) continue; (S.lan || (S.lan = {}))[id] = 1; } },          // inkomsten börjar när hamnens kort kommer, eller på nivå 10
    fullX() { return 2 + (S.varld === 0 ? Math.floor(S.konst.skidor / 10) : 0); },                       // så mycket ger full fart
    takt(res) { let s = res === 'man' ? G.soldProd() : G.lanProd(); for (const id in S.bas) if (BAS[id].ger === res) s += G.prod(id); if (res === 'man') s *= G.manF(); return s * (S.full ? G.fullX() : 1); },
    // ---- sold: knektar som får betalt. Köps för mark och ger män, och var tionde nivå dubblar som allt annat. ----
    // Mynten i Hedemora 1521 slogs för att betala hären, och 1522 kom de första tyska legoknektarna.
    // I förspelet (SOLD0) är det knektar i Sten Stures tjänst, med förspelets små siffror. De låses upp av huset för knektar (D.BYGGNADER).
    soldProd(L) { if (S.varld < 2) return 0; const So = S.varld === 0 ? SOLD0 : SOLD; L = L === undefined ? (S.sold || 0) : L; return L ? So.p0 * L * Math.pow(G.dub(), Math.floor(L / 10)) * S.x.man * G.arvX() * G.gang('man') * G.egX('man') * G.konstLev('man') : 0; },
    soldPris() { const So = S.varld === 0 ? SOLD0 : SOLD; if (S.varld < 2) { const p = Math.max(So.c0, G.takt('mark') / (S.full ? G.fullX() : 1) * G.SOLD_SEK); return p < 1000 ? Math.ceil(p) : Math.ceil(p / 10) * 10; } const p = So.c0 * Math.pow(So.r, S.sold || 0); return p < 1000 ? Math.ceil(p) : p; },
    // Förspelet och Gustavs värld (Johannes 2026-11-29): soldaterna är ett dyrt köp när man behöver män fort, inte en nivå som ger män hela tiden.
    // Ett köp ger genast en fjärdedel av hären och kostar SOLD_SEK sekunders inkomst av mark. Sparfiler med gamla nivåer: de ger inga män längre.
    SOLD_SEK: 90,
    soldGer() { return Math.max(5, Math.ceil(G.tak() * 0.25 / 5) * 5); },
    // ---- byggnader (förspelet): köps för mark, byggs vid platsen och låser upp något ----
    byggnader() { return G.byggnader0().filter(b => G.inford(b.id)); },
    byggnader0() { return S.varld === 0 && !S.slut ? D.BYGGNADER.filter(b => !b.niva && S.nasta >= b.fran && (!b.plats || S.bas[b.plats]) && !(S.bygg && S.bygg[b.id])) : []; },
    kanBygga(id) { const b = G.byggnader().find(q => q.id === id); return !!b && S.res.mark >= b.kostar; },
    bygg(id) { if (!G.kanBygga(id)) return false; const b = D.BYGGNADER.find(q => q.id === id); S.res.mark -= b.kostar; (S.bygg || (S.bygg = {}))[id] = 1; if (b.las) S.las[b.las] = true; if (b.xman) S.x.man *= b.xman; G.ut('byggnad', { id, b }); return true; },
    // ---- stadens hus (förspelet): köps i stadens flik, och varje nivå ger staden mer av det den ger (Johannes 2026-11-26) ----
    hus(id) { return (S.hus && S.hus[id]) || 0; },
    iVarld(h) { const v = h.varld || 0; return Array.isArray(v) ? v.indexOf(S.varld) >= 0 : v === S.varld; },          // hör huset till världen som spelas?
    husFinns(id) { return G.husFinns0(id) && G.inford(id); },
    husFinns0(id) { const h = D.BYGGNADER.find(q => q.id === id); return !!h && G.iVarld(h) && !S.slut && !!h.niva && S.nasta >= h.fran && !!S.bas[h.plats] && (!h.efter || !!(S.bygg && S.bygg[h.efter])) && !(h.stang && S.nasta >= h.stang); },          // stang: byggnaden är borta från det steget (myntverket i Hedemora efter 1524)          // efter: en fortsättning på en byggnad som först byggs en gång (rådstugan)
    // Byggnaderna är stadens stora utbyggnader (Johannes 2026-11-28): nästa nivå kräver att staden har vuxit HUS_STEG nivåer till, ett nytt kvarter (stegAv i varld.js).
    // start: nivåer som byggnaden redan har när kortet kommer (rådstugan står där från början av sin fortsättning).
    HUS_STEG: 5,
    husNiva(id) { const h = D.BYGGNADER.find(q => q.id === id); return G.hus(id) + ((h && h.start) || 0); },
    husKrav(id) { const h = D.BYGGNADER.find(q => q.id === id); return G.HUS_STEG * (h && h.fanns ? G.hus(id) : G.husNiva(id)); },          // fanns: nivå 1 fanns redan, så första utbyggnaden kräver inget, som när den byggdes förut (2026-11-29)          // stadens nivå som nästa nivå kräver: nivå 2 kräver 5, nivå 3 kräver 10
    husVantar(id) { const h = D.BYGGNADER.find(q => q.id === id); return !!h && (S.bas[h.plats] || 0) < G.husKrav(id); },
    husLista() { return D.BYGGNADER.filter(h => h.niva && G.husFinns(h.id)).map(h => h.id); },
    husRes(h) { return h.res || BAS[h.plats].ger; },          // res: hamnen i Nyköping och Viborg kostar mark fast orten ger män
    husPris(id) { const h = D.BYGGNADER.find(q => q.id === id), p = (h.c0 || P(h.plats).c0 * h.cx) * Math.pow(h.r, G.hus(id)); return p < 1000 ? Math.ceil(p) : p; },          // Gustavs hus: cx gånger platsens första pris
    kanHus(id) { const h = D.BYGGNADER.find(q => q.id === id); return G.husFinns(id) && !G.husVantar(id) && S.res[G.husRes(h)] >= G.husPris(id); },
    kopHus(id) { if (!G.kanHus(id)) return false; const h = D.BYGGNADER.find(q => q.id === id), res = G.husRes(h); S.res[res] -= G.husPris(id); (S.hus || (S.hus = {}))[id] = G.hus(id) + 1; G.ut('hus', { id, h, niva: S.hus[id] }); return true; },
    husX(plats) { if (!S.hus) return 1; let x = 1; for (const h of D.BYGGNADER) if (h.niva && !h.lan && G.iVarld(h) && (h.till || h.plats) === plats && S.hus[h.id]) x *= 1 + h.ger * S.hus[h.id]; return x; },          // till: huset ger mer åt en annan ort (hamnen i Gävle åt Kopparberget)
    kanSold() { return !!S.las.sold && !G.manFull() && S.res.mark >= G.soldPris() && (S.varld >= 2 || S.res.man + G.soldGer() <= G.tak()); },
    kopSold() { if (!G.kanSold()) return false; S.res.mark -= G.soldPris(); S.sold = (S.sold || 0) + 1; if (S.varld < 2) { const n = G.soldGer(); S.res.man += n; S.tot.man += n; G.ut('sold', { niva: S.sold, dubbel: false, man: n }); G.ut('leverans', { bas: 'sold', n, res: 'man', krit: false }); return true; } G.ut('sold', { niva: S.sold, dubbel: S.sold % 10 === 0 }); return true; },
    pris(id, L) { const b = P(id), p = b.c0 * Math.pow(b.r, L === undefined ? (S.bas[id] || 0) : L); return p < 1000 ? Math.ceil(p) : p; },
    // Vad en utbyggnad betalas med: män bygger män, allt annat kostar mark. (Johannes prövade tanken att allt skulle kosta mark
    // natten mot 2026-11-26 och ångrade sig: "Män ska bygga män, det är bättre så".) De män man har får fler att sluta upp.
    prisRes(id) { return BAS[id].ger === 'man' ? 'man' : 'mark'; },
    rad(id) { const L = S.bas[id] || 0; return (L + 1) % 10 === 0; },             // är nästa nivå en dubbling?
    // Dagsverken: när något stort byggs på en plats som ger mark (var tionde nivå: stadsmuren, slottet, en ny hytta) arbetar män på bygget.
    // Det kostar tre tiondelar av vad armén rymmer, utöver marken. Finns inga män än kostar det inget.
    dagsverke(id) { if (BAS[id].ger === 'man' || !G.rad(id) || !Object.keys(S.bas).some(b => BAS[b].ger === 'man')) return 0; return Math.max(5, Math.ceil(G.tak() * 0.3 / 5) * 5); },
    kanKopa(id) { return !!S.bas[id] && S.res[G.prisRes(id)] >= G.pris(id) && S.res.man >= G.dagsverke(id); },
    kop(id) {
      if (!G.kanKopa(id)) return false; const dv = G.dagsverke(id);
      S.res[G.prisRes(id)] -= G.pris(id); if (dv) { S.res.man -= dv; S.dagsN = (S.dagsN || 0) + 1; } S.bas[id]++;
      G.ut('niva', { bas: id, niva: S.bas[id], dubbel: S.bas[id] % 10 === 0, dagsverke: dv });
      return true;
    },
    // Gruvarbetare: män som sätts i arbete i en gruva. De lämnar armén, och gruvan ger en tiondel mer för varje lag.
    // Ett lag kan inte vara större än armén, så antalet växer med historien.
    arb(id) { return (S.arb && S.arb[id]) || 0; },
    arbPris(id) { return Math.ceil(20 * Math.pow(1.35, G.arb(id)) / 5) * 5; },
    arbMax(id) { return G.arbPris(id) > G.tak(); },
    kanArb(id) { return BAS[id].slag === 'gruva' && !!S.bas[id] && !G.stoppad(id) && !G.arbMax(id) && S.res.man >= G.arbPris(id); },
    kopArb(id) { if (!G.kanArb(id)) return false; S.res.man -= G.arbPris(id); if (!S.arb) S.arb = {}; S.arb[id] = G.arb(id) + 1; G.ut('arbetare', { bas: id, antal: S.arb[id] }); return true; },
    // ---- varvet (Eriks värld, Johannes 2026-11-28: "ett tidsenligt korrekt arbete att sätta män i"): män bygger skepp på Björkenäs skeppsgård norr om Kalmar,
    // där Mars kölsträcktes 1561. Lag av män arbetar där och bygger skepp efter skepp, fler män går fortare (Johannes 01:48). Färdiga skepp tar tull av fartygen på Östersjön (Klas Horns flotta 1565–1566):
    // varje skepp ger en tjugofemtedel mer mark. Männen lämnar armén, så armén har plats igen. Grunden och förenklingen står i docs/historia.md.
    VARV_ARB: 150000, VARV_LAG: 50, VARV_MAX: 500, TULL: 0.02, SKEPP_MAX: 25,          // 500 män bygger första skeppet på fem minuter, ett lag på 50 min          // VARV_ARB: mansekunder för första skeppet (hela armén på 750 bygger det på en minut, ett lag på 75 på tio), varje skepp en femtedel mer
    efter(id) { const i = D.UPPDRAG.findIndex(u => u.id === id); return i >= 0 && S.nasta > i; },
    harVarv() { return S.varld === 2 && !!S.bas.kalmar && !S.slut && (G.efter('eMars') || G.varvMan() > 0 || G.skepp() > 0); },          // varvet från Mars (1562), inte före
    skepp() { return S.skepp || 0; },
    varvMan() { return S.varvMan || 0; },          // män som arbetar på skeppsgården. De stannar där och bygger skepp efter skepp.
    varvLag() { return G.VARV_LAG; },
    varvFullt() { return G.varvMan() >= G.VARV_MAX; },          // skeppsgården har plats för några hundra arbetare, inte fler
    skeppArbete() { return G.VARV_ARB * Math.pow(1.15, G.skepp()); },
    flottanFull() { return G.skepp() >= G.SKEPP_MAX; },          // flottan blir inte större än så (tullen högst +50 %)
    skeppKvar() { const s = S.stapel; return s && G.varvMan() && !G.flottanFull() ? (1 - s.t) * G.skeppArbete() / G.varvMan() : Infinity; },          // sekunder kvar på skeppet som byggs
    kanSkepp() { return G.harVarv() && !G.flottanFull() && !G.varvFullt() && S.res.man >= G.varvLag(); },
    kopSkepp() { if (!G.kanSkepp()) return false; const m = G.varvLag(); S.res.man -= m; S.varvMan = G.varvMan() + m; if (!S.stapel) S.stapel = { t: 0 }; G.ut('stapel', { man: m, alla: S.varvMan }); return true; },          // ett lag till på varvet
    tullX() { return S.varld === 2 && G.efter('eHorn') ? 1 + G.TULL * G.skepp() * (1 + G.egSteg('flotta') * G.eg('flotta')) : 1; },          // flottans egenskap gör varje skepp värt mer
    _varv(dt) { const s = S.stapel; if (s && s.man && !S.varvMan) { S.varvMan = s.man; s.t = Math.min(0.99, s.t / 30); delete s.man; } if (!G.varvMan() || G.flottanFull()) return; const q = S.stapel || (S.stapel = { t: 0 }); q.t += dt * G.varvMan() / G.skeppArbete(); while (q.t >= 1 && !G.flottanFull()) { q.t -= 1; S.skepp = G.skepp() + 1; G.ut('skepp', { n: S.skepp }); } },          // äldre sparfiler: ett skepp på stapeln blir ett lag på varvet
    // ---- kungens egenskaper (Johannes 2026-11-28): tryck på kungen, så öppnas hans sida. Dyra nivåer som gör en sak mer givande, aldrig en resa kortare.
    // Varje värld har sina egna (D.EGENSKAPER[varld]), med grund i det källorna säger om regenten (docs/historia.md).
    egAlla() { return ((D.EGENSKAPER && D.EGENSKAPER[S.varld]) || []).filter(e => !e.bort); },
    egSteg(id) { const e = G.egAlla().find(q => q.id === id); return e ? e.steg : 0; },
    egOpen(e) { if (!e.fran) return true; const i = D.UPPDRAG.findIndex(u => u.id === e.fran); return i >= 0 && S.nasta > i; },          // fran: först efter det steget
    egLista() { return G.egAlla().filter(e => G.eg(e.id) > 0 || (G.egOpen(e) && S.egNy && S.egNy[e.id])); },          // de som finns och har kommit fram
    eg(id) { return (S.eg && S.eg[id]) || 0; },
    EG_MAX: 5,          // fem nivåer med kännbar effekt (Johannes 2026-11-28 15:21)
    egPris(id) { const e = G.egLista().find(q => q.id === id); return e ? e.c0 * Math.pow(e.r, G.eg(id)) : Infinity; },
    kanEg(id) { const e = G.egLista().find(q => q.id === id); return !!e && !S.slut && G.eg(id) < G.EG_MAX && S.res.mark >= G.egPris(id); },
    kopEg(id) { if (!G.kanEg(id)) return false; S.res.mark -= G.egPris(id); if (!S.eg) S.eg = {}; S.eg[id] = G.eg(id) + 1; G.ut('egenskap', { id, niva: S.eg[id] }); return true; },
    egX(vad) { let x = 1; for (const e of G.egAlla()) if (e.ger === vad) x *= 1 + e.steg * G.eg(e.id); return x; },          // vad = 'man' (all produktion av män) eller 'skatt'
    // ---- kungens förmågor ---------------------------------------------------------------------
    konstPris(id) { const k = KONST[id], p = k.c0 * Math.pow(S.varld === 0 && k.r0 ? k.r0 : k.r, S.konst[id]); return p < 1000 ? Math.ceil(p) : p; },          // r0: dyrare steg i förspelet (Fler bud: en löpare per köp)
    konstMax(id) { const k = KONST[id]; return S.varld === 0 && k && k.max0 ? k.max0 : KONST_MAX; },
    // I förspelet kommer varje förmåga från en byggnad eller ett steg (KONSTER bygg0 och steg0). I Gustavs värld låses alla upp på en gång.
    harKonst(id) { return G.harKonst0(id) && (!!(S.konstNy && S.konstNy[id]) || S.konst[id] > 0); },          // en förmåga syns först när den har kommit fram (alla världar)
    // Förmågorna kommer en i taget även efter förspelet (Johannes 2026-11-28: "de ska introduceras en och en i spelet så man inte blir overwhelmed"): minst 90 sekunder mellan dem.
    _konstInfor() {
      if (S.slut || G.skede()) return; if (S.t - (S.konstNyT === undefined ? -60 : S.konstNyT) < 90) return; if (S.varld === 0 && (S.t < 45 || S.t - (S.infordT || 0) < G.INFOR_MELLAN)) return; const vem = (D.KUNGINFO && D.KUNGINFO[S.varld] || {}).namn || 'kungen';
      { const en = S.egNy || (S.egNy = {}), e = G.egAlla().find(q => G.egOpen(q) && !en[q.id]); if (e) { en[e.id] = 1; S.konstNyT = S.infordT = S.t; G.ut('infor', { id: 'e:' + e.id, text: 'Ny egenskap under fliken ' + vem + ': ' + e.namn + '. ' + e.vad }); return; } }          // egenskaperna kommer också en i taget
      const ny = S.konstNy || (S.konstNy = {}); const k = D.KONSTER.find(q => G.harKonst0(q.id) && !ny[q.id] && !(S.konst[q.id] > 0)); if (!k) return;
      ny[k.id] = 1; S.konstNyT = S.infordT = S.t;
      G.ut('infor', { id: 'k:' + k.id, text: 'Ny förmåga under fliken ' + vem + ': ' + (S.varld === 0 && k.sture ? k.sture : (k.per && k.per[S.varld] || {}).namn || k.namn) + '. ' + (S.varld === 0 ? k.vad0 || k.vad : (k.per && k.per[S.varld] || {}).vad || k.vad1 || k.vad) });
    },
    harKonst0(id) {
      if (id === 'langd' && (S.varld === 0 || !G.harSkatt())) return false;          // jordeböckerna först när det finns skatt att driva in, och aldrig hos Sten Sture (de kom under Gustav Vasa)
      const k = KONST[id]; if (S.varld !== 0) { const p = k.per && k.per[S.varld]; return !!S.las.konster && !!p && G.egOpen(p); }          // bara regentens egna förmågor (data.js, per)
      if (k.flik0 === 'man' && !Object.keys(S.bas).some(b => BAS[b].ger === 'man')) return false;          // Ordets makt först när någon ort ger män (Viborg), annars finns varken män eller fliken Män (2026-12-05)
      return k.steg0 ? S.nasta > D.STURE.findIndex(u => u.id === k.steg0) : !!(S.bygg && S.bygg[k.bygg0]);          // steg0 först: Hästar har sin gård (bygg0) men kommer med ett steg, för gården fanns redan (2026-11-29)
    },
    kanKonst(id) { return G.harKonst(id) && S.konst[id] < G.konstMax(id) && S.res.mark >= G.konstPris(id); },
    tryckSek() { return 0.3 * (1 + 0.05 * G.kf('sigill')); },                 // så många sekunders inkomst ger ett tryck
    skattSek() { return 12 * (S.varld === 0 ? G.SKATT_X0 : S.varld === 1 ? G.SKATT_X : 1) * (1 + 0.05 * S.konst.langd); },                    // och så många ger en skatteindrivning
    kopKonst(id) { if (!G.kanKonst(id)) return false; S.res.mark -= G.konstPris(id); S.konst[id]++; G.ut('konst', { id, niva: S.konst[id], dubbel: S.konst[id] % 10 === 0 }); return true; },
    hastighet() { return 2.3 * (1 + Math.min(40, G.kf('skidor')) * 0.045); },                                    // Gustavs toppfart i världsenheter per sekund
    samling() { return (6 + G.kf('tal') * 0.8) * Math.pow(G.dub(), Math.floor(G.kf('tal') / 10)); },     // sekunders produktion per besök
    lopare() { return S.las.konster ? Math.min(6, G.kf('bud')) : 0; },          // en löpare per köp av Fler bud (Johannes 2026-11-29)
    lopFart() { return 1.5 * (1 + G.kf('bud') * 0.03); },
    kf(id) { return S.varld === 0 ? S.konst[id] : 0; },          // förmågornas gamla verkan (tryck, ritt, besök, löpare) gäller bara i förspelet
    // Förmågorna efter förspelet verkar direkt på leveranserna (Johannes 2026-11-28 11:26)
    konstLev(res) { return S.varld === 0 ? 1 : 1 + 0.03 * (res === 'mark' ? S.konst.sigill : S.konst.tal); },          // Sigillet: markleveranser, Ordets makt: leveranser av män
    konstVarv() { return S.varld === 0 ? 1 : Math.max(0.7, 1 - 0.015 * S.konst.skidor); },          // Skidor och hästar: varven går fortare
    konstKrit() { return S.varld === 0 ? 0 : 0.005 * S.konst.bud; },          // Fler bud: oftare dubbla leveranser
    lopSamling() { return G.samling() * 0.15 * Math.pow(G.dub(), Math.floor(G.kf('bud') / 10)); },

    // ---- farten: mätaren fylls av tryck, sjunker sakta och ger dubbel produktion när den är full ----
    // ---- egna handlingar: sådant hjälten gör själv, med vila emellan ------------------------------
    harHandling(id) { return G.harHandling0(id) && (id !== 'tal' || G.inford('h:tal')) && (id !== 'brev' || G.inford('h:brev')); },
    harHandling0(id) {
      if (S.slut) return false; const harMan = Object.keys(S.bas).some(b => BAS[b].ger === 'man');
      // i förspelet kommer en ny sak i taget: breven när man blivit riksföreståndare (steg 3), talet steget efter
      if (id === 'tal') return S.nasta >= (S.varld === 0 ? 5 : 1) && harMan;          // förspelet: efter Stäket (5 sedan sNykoping kom in 2026-11-29)
      if (id === 'brev') return (S.varld === 0 ? S.nasta > D.STURE.findIndex(u => u.id === 'sAllmoge') : S.nasta >= 1) && !!S.las.mark && G.takt('mark') > 0;          // i förspelet skriver kansliet breven när Sten är riksföreståndare (kanslern Peder Jakobsson, sv. Wikipedia; 2026-11-29)
      return S.varld === 1 && S.nasta > D.VASA.findIndex(u => u.id === 'budLeksand') && !!S.bas.leksand;          // Dalkarlarnas uppbåd: bara Gustav, när byarna kring Siljan har gått med
    },
    handlingar() { return D.HANDLINGAR.filter(h => G.harHandling(h.id)); },
    handl(id) { if (!S.handl) S.handl = {}; return S.handl[id] || (S.handl[id] = { t: 0, v: 0 }); },
    kanHandla(id) { return G.harHandling(id) && G.handl(id).v <= 0 && !(id === 'monstra' && G.uppbadStopp()); },
    uppbadStopp() { const h = D.HANDLINGAR.find(q => q.id === 'monstra'); return h.uppbad.some(b => G.stoppad(b)); },          // dalkarlarna gör uppror mot kungen
    uppbad() { const h = D.HANDLINGAR.find(q => q.id === 'monstra'); let p = 0; for (const b of h.uppbad) if (S.bas[b]) p += G.prod(b); return Math.max(0, Math.min(p * h.sek * (S.full ? G.fullX() : 1), G.tak() - S.res.man)); },
    handla(id) {
      if (!G.kanHandla(id)) return false; const h = D.HANDLINGAR.find(q => q.id === id), o = G.handl(id); o.v = h.vila; o.t = h.tid || 0;
      let fick = 0; if (h.uppbad) { fick = G.uppbad(); S.res.man += fick; S.tot.man += fick; } else if (h.direkt) { fick = Math.max(0, Math.min(G.tak() * h.direkt, G.tak() - S.res.man)); S.res.man += fick; S.tot.man += fick; }
      G.ut('handling', { id, fick }); return true;
    },
    // så många gånger mer ger allt av en tillgång just nu, medan en handling verkar
    gang(res) { let x = 1; if (S.handl) for (const h of D.HANDLINGAR) if (h.ger && h.ger[res] && S.handl[h.id] && S.handl[h.id].t > 0) x *= h.ger[res]; return x; },

    // Varje tryck svarar direkt: mätaren fylls på sex tryck, budet får ett ryck framåt (upp till dubbel fart),
    // och man får något direkt i handen: minst en mark eller en man, annars en kvarts sekunds inkomst.
    tryck(auto, mal) {          // mal = 'traff' eller 'miss' när man trycker på slagfältet i förspelets slag (main.js), annars inget          // auto = knappen hålls in och spelet trycker själv: det räknas inte som en order i ett slag
      { const m = S.aktivt && S.aktivt.mom; if (m && !m.svar && !auto && m.typ !== 'vanta') {          // förspelets slag: först ringen i slaget, sedan knappen. Att hålla in räknas inte.
        if (mal !== 'ring') { if (mal !== 'karta') G.ut('malForst', {}); }          // knappen räknas inte: man trycker på ringen
        else { m.n = (m.n || 0) + 1; const a = S.aktivt, u = D.UPPDRAG.find(q => q.id === a.id); a.lage = Math.min(u && (u.strid === 'nederlag' || u.forlust) ? 0.7 : 0.94, (a.lage === undefined ? 0.5 : a.lage) + 0.018); if (u && u.mod && a.modPlus !== undefined) a.modPlus = Math.min(0.12, a.modPlus + 0.012); G.ut('slagTryck', { o: u && u.order && u.order[m.i] }); } } }
      const kraft = Math.min(1, S.sistaTryck);          // det man får laddas upp över en sekund: att hamra ger inte mer än att trycka i lugn takt
      S.fart = Math.min(1, S.fart + 0.17); S.sistaTryck = 0; S.tryck++; S.ryck = Math.min(1, (S.ryck || 0) + 0.5);
      if (S.fart >= 1 && !S.full) { S.full = true; G.ut('full', {}); }
      const fick = {}, tak = G.tak(), sk = G.skede(); if (sk) { fick.skede = sk; S.aktivt.slag = (S.aktivt.slag || 0) + 1; }
      for (const r of ['mark', 'man']) {
        if (r === 'mark' ? !S.las.mark : !Object.keys(S.bas).some(id => BAS[id].ger === 'man')) continue;
        let n = Math.max(1 + S.konst.sigill * 0.25, G.takt(r) * G.tryckSek()) * kraft; if (r === 'man') n = Math.max(0, Math.min(n, tak - S.res.man)); if (n <= 0) continue;
        S.res[r] += n; S.tot[r] += n; fick[r] = n;
      }
      G.ut('tryck', fick); return fick;
    },
    // ---- striden: där är spelaren med ------------------------------------------------------------
    // Medan striden pågår syns varje tryck på kartan (en salva, en stöt). Det går aldrig fortare för det:
    // inget tryck får göra en resa eller ett moment kortare, man ska alltid se hela vägen (Johannes 2026-11-25).
    KAMP,
    skede() { const a = S.aktivt; if (!a || a.val) return null; const u = D.UPPDRAG.find(q => q.id === a.id); return u && (u.strid || (u.belagring && u.order)) && a.t / a.dur >= (u.belagring ? 0 : (a.k0 || KAMP)) ? 'strid' : null; },          // förspelets belägring av Stockholm är också ett slag, från början
    // ---- förspelets slag: order i rätt ögonblick -----------------------------------------------
    // Slaget har två eller tre ögonblick (D.STURE order). I vart och ett sluter sig en ring kring knappen, och ett tryck när den är framme
    // är rätt läge. Utgången följer historien vad man än gör: det man spelar om är hur många av männen som kommer hem (_klar).
    ORDER: { borjan: 1.5, inledBorjan: 0.3, langd: 5, mellan: 1.5, mal: 3.2, slack: 0.7, hugg: 7, takt: 1.1, fonster: 0.35, tps: 2.2, efterKula: 9 },          // tps = tryck i sekunden som ger fullt
    // Slagets ögonblick i tid: när vart och ett börjar och hur länge det varar. slut = när det sista är över (efter kanonkulan: när han är buren ur striden).
    _plan(u) {
      if (u._plan) return u._plan; const O = G.ORDER, mom = []; let t = u.inled ? O.inledBorjan : O.borjan, kula = false;          // efter inledningen går leden mot varandra en stund innan första ordern (Johannes 2026-11-29)
      for (const o of u.order) { const typ = o.hand === 'kula' ? 'kula' : o.hugg ? 'hugg' : o.vanta ? 'vanta' : 'order', langd = typ === 'kula' ? 0 : typ === 'hugg' ? (u.mod ? 4.5 : O.hugg) : typ === 'vanta' ? o.vanta : O.langd; mom.push({ typ, start: t, langd }); if (typ === 'kula') { kula = true; t += O.efterKula; break; } t += langd + (u.mod ? 1 : 2.5); }          // Håll Stockholm (u.mod) tar en minut (Johannes 2026-11-30)          // lugnare: tid att se vad ordern ledde till (Johannes 2026-11-29)          // belägringen i lugnare takt
      return (u._plan = { mom, slut: t, kula });
    },
    slagTid(u) { const P = G._plan(u); return P.slut + (u.strid === 'nederlag' && !P.kula ? 6 : 3) + (u.tillSkepp ? 11 : 0); },          // tillSkepp: fienden går ombord och seglar bort (Vädla)          // och en stund efteråt: de som vann trycker på, de som förlorade flyr
    _order(dt) {
      const a = S.aktivt; if (!a || a.val || a.kula) return; const u = D.UPPDRAG.find(q => q.id === a.id); if (!u || !u.order || G.skede() !== 'strid') return;
      const P = G._plan(u), tb = a.t - (u.belagring ? 0 : a.dur * (a.k0 || KAMP)); if (!a.borjat) { a.borjat = 1; a.lage = 0.5; if (u.mod) { a.mod = a.modMal = 1; a.modPlus = 0; } G.ut('slagStart', { u }); }
      if (u.mod && a.mod !== undefined) { if (tb > P.slut) a.modMal += (0.04 - a.modMal) * Math.min(1, (dt || 0) * 0.5); a.modPlus *= Math.max(0, 1 - (dt || 0) * 0.35); a.mod += (Math.max(0.02, Math.min(1, a.modMal + a.modPlus)) - a.mod) * Math.min(1, (dt || 0) * 1.5); }          // Stadens mod
      { const seger = u.strid !== 'nederlag';          // dragkampen: dina tryck för den mot dig, motståndaren tar tillbaka, och efter sista ordern går den dit historien gick
        if (tb > P.slut) a.lage += ((seger ? 0.88 : 0.12) - a.lage) * Math.min(1, (dt || 0) * 0.8);
        else if (a.mom && !a.mom.svar && a.mom.typ !== 'vanta') a.lage -= 0.035 * (dt || 0);
        else a.lage += (0.5 - a.lage) * 0.12 * (dt || 0);
        a.lage = Math.max(0.04, Math.min(0.96, a.lage)); }
      let i = -1; for (let k = 0; k < P.mom.length; k++) if (tb >= P.mom[k].start) i = k;
      if (a.mom && !a.mom.svar && (a.mom.i !== i || tb - P.mom[a.mom.i].start > P.mom[a.mom.i].langd)) G._momSlut(u, P);          // ögonblicket är över
      if (i < 0) return; const m = P.mom[i], tm = tb - m.start; if (tm > m.langd && m.typ !== 'kula') return;          // kulan varar 0 s: den ska ändå komma (förut kom den bara om en bildruta råkade landa precis på starten)          // pausen mellan två
      if (!a.mom || a.mom.i !== i) {
        const o = u.order[i]; if (m.typ === 'kula') { a.kula = true; a.mom = null; a.lage = 0.22; G.ut('kula', { u, o }); return; }
        const forst = !(S.lart && S.lart[m.typ]); S.lart = S.lart || {}; S.lart[m.typ] = 1;          // första gången varje sort kommer förklaras den
        a.mom = { i, typ: m.typ, svar: null, tm: 0, traff: 0, miss: 0, slag: {} }; if (u.mod && o.mod && a.modMal !== undefined) a.modMal = Math.max(0.05, a.modMal + o.mod); G.ut('order', { u, o, i, typ: m.typ, forst });
      }
      a.mom.tm = tm;
    },
    // Hugg i takt: en ring når knappen var takt-sekund. Ett tryck när den är där är ett hugg som tar. Tryck emellan är slag i luften.
    _hugg(m) {
      const O = G.ORDER, j = Math.round(m.tm / O.takt), n = Math.floor(O.hugg / O.takt), u = D.UPPDRAG.find(q => q.id === S.aktivt.id), o = u && u.order[m.i];
      const d = m.tm - Math.max(1, j) * O.takt;          // hur långt från takten trycket kom: minus är för tidigt
      if (j >= 1 && j <= n && Math.abs(d) <= O.fonster && !m.slag[j]) { m.slag[j] = 1; m.traff++; G.ut('hugg', { traff: true, o, d }); } else { m.miss++; G.ut('hugg', { traff: false, o, d, igen: !!m.slag[j] }); }
    },
    _momSlut(u, P) {
      const a = S.aktivt, m = a.mom, o = u.order[m.i], O = G.ORDER;
      if (m.typ === 'vanta') { m.svar = 'klar'; return; }
      const mal = Math.max(4, P.mom[m.i].langd * O.tps), p = Math.min(1, (m.n || 0) / mal), bra = p >= 0.5;          // halva vägen räcker för att det ska gå bra
      m.svar = bra ? 'bra' : 'svag'; if (!o.alltid) a.poang = (a.poang || 0) + p; else a.lage = Math.max(0.12, (a.lage || 0.5) - 0.3); G.ut('orderSvar', { u, o, i: m.i, bra, svar: m.svar, typ: m.typ });          // anfallet som slogs tillbaka
    },
    _orderSvar(tryckt) {
      const a = S.aktivt, u = D.UPPDRAG.find(q => q.id === a.id), o = u.order[a.mom.i], O = G.ORDER, d = a.mom.tm - O.mal, bra = tryckt && Math.abs(d) <= O.slack;
      a.mom.svar = bra ? 'bra' : !tryckt ? 'sent' : d < 0 ? 'tidigt' : 'sent'; if (bra && !o.alltid) a.poang = (a.poang || 0) + 1; G.ut('orderSvar', { u, o, i: a.mom.i, bra, svar: a.mom.svar, typ: 'order' });
    },
    fartNu() { return (0.12 + 0.88 * S.fart) * (1 + (S.ryck || 0)); },          // hur fort hjälten far just nu, som del av toppfarten

    // ---- driv in skatt: skicka ut män som kommer hem med mark ---------------------------------
    // Det kostar fyra tiondelar av vad hären rymmer och ger en kvarts minuts inkomst. Så är män värda något också mellan fälttågen.
    harSkatt() { return G.harSkatt0() && G.inford('skatt'); },
    harSkatt0() { return !!S.las.mark && G.takt('mark') > 0 && Object.keys(S.bas).some(id => BAS[id].ger === 'man'); },
    skattPris() { return Math.max(10, Math.ceil(G.tak() * 0.4 / 5) * 5); },
    skattGer() { return Math.max(10, G.takt('mark') * G.skattSek() * G.egX('skatt')); },
    SKATT_X: 2, SKATT_X0: 4,          // förspelet och Gustavs värld: varje lag ger dubbelt, eftersom hären fylls långsammare (Johannes 2026-11-29)
    skattMax() { return 3; },
    // Fogdarna driver in skatten (Johannes 2026-11-29: "någon som ger order så att skatten drivs in automatiskt, dyrt ska det vara", en motsvarighet till fogdarna som kommer sent):
    // ett dyrt köp när fogdarna finns (Pyhys förvaltning 1538), sedan går ett lag ut av sig själv när hären är minst SKATT_AUTO full och det ändå finns män kvar till nästa steg.
    // Kan slås av och på. Fogden drev in skatterna från bönderna under Gustav Vasa (Skatteverket, De svenska skatternas historia: "Där fanns en fogde med uppgift att driva in skatterna från bönderna").
    // Bara i Gustavs värld (Eriks värld har sin egen).
    ORDER_SEK: 300, SKATT_AUTO: 0.85,
    harSkattOrder() { return S.varld === 1 && !!S.las.fogdar && G.harSkatt(); },
    skattOrderPris() { const p = Math.max(500, G.takt('mark') / (S.full ? G.fullX() : 1) * G.ORDER_SEK); return p < 1000 ? Math.ceil(p) : Math.ceil(p / 100) * 100; },          // fem minuters inkomst av mark när den köps
    kanSkattOrder() { return G.harSkattOrder() && !S.skattOrder && S.res.mark >= G.skattOrderPris(); },
    kopSkattOrder() { if (!G.kanSkattOrder()) return false; S.res.mark -= G.skattOrderPris(); S.skattOrder = 1; S.skattOrderAv = false; G.ut('skattOrder', {}); return true; },
    skattOrderVaxla() { if (!S.skattOrder) return false; S.skattOrderAv = !S.skattOrderAv; return !S.skattOrderAv; },
    _skattOrder() {
      if (!S.skattOrder || S.skattOrderAv || S.varld >= 2 || G.kanSkicka() || !G.kanSkatt() || S.res.man < G.tak() * G.SKATT_AUTO) return;
      const u = D.UPPDRAG[S.nasta], behov = u && !S.aktivt ? (G.kostnad(u).man || 0) : 0; if (S.res.man - G.skattPris() >= behov) G.skatt(0, true);
    },                                              // så många skattelag kan vara ute på en gång
    skattUte() { return S.skattLag ? S.skattLag.length : 0; },
    kanSkatt() { return G.harSkatt() && G.skattUte() < G.skattMax() && !S.slut && S.res.man >= G.skattPris(); },
    skatt(dur, auto) {
      if (!G.kanSkatt()) return false;
      const man = G.skattPris(); S.res.man -= man; S.skattNr = (S.skattNr || 0) + 1; const lag = { t: 0, dur: dur || 12, man, auto: !!auto, nr: S.skattNr };
      if (!S.skattLag) S.skattLag = []; S.skattLag.push(lag); S.skatt = S.skattLag[0];
      G.ut('skattUt', { man, auto: !!auto, nr: lag.nr }); return true;
    },
    // Gustav eller en löpare kom fram till en bas: folk sluter upp (eller pengar samlas in).
    besok(id, lopare) {
      const p = G.prod(id); if (!p) return 0;
      const r = BAS[id].ger, n0 = p * (lopare ? G.lopSamling() : G.samling()), n = r === 'man' && S.varld < 2 ? n0 * G.manF() : n0;
      S.res[r] += n; S.tot[r] += n; if (r === 'man') { if (S.varld < 2) G._bonder(n0 - n + Math.max(0, S.res.man - G.tak())); S.res.man = Math.min(S.res.man, G.tak()); } G.ut('samling', { bas: id, antal: n, res: r, lopare: !!lopare });
      return n;
    },

    // ---- uppdrag ----------------------------------------------------------------------------
    uppdrag() { return S.aktivt ? D.UPPDRAG.find(u => u.id === S.aktivt.id) : D.UPPDRAG[S.nasta] || null; },
    kostnad(u) {
      const k = Object.assign({}, u.kostar);
      if (k.skuldDel) { k.mark = Math.min(S.skuld, S.skuldMax * k.skuldDel); delete k.skuldDel; }
      else if (k.mark > 0 && D.UPPDRAG[S.nasta] === u) { if (!S.sett || S.sett.id !== u.id) S.sett = { id: u.id, mark: k.mark }; else if (S.sett.mark > k.mark) S.sett.mark = k.mark; k.mark = S.sett.mark; }
      return k;
    },
    framsteg(u) { const k = G.kostnad(u); let f = 1; for (const r in k) if (k[r] > 0) f = Math.min(f, S.res[r] / k[r]); return Math.max(0, Math.min(1, f)); },
    kanSkicka() { const u = D.UPPDRAG[S.nasta]; return !!u && !S.aktivt && !S.slut && G.framsteg(u) >= 1; },
    skicka(dur, k0) {          // k0 = hur stor del av uppdraget som är vägen dit, när den inte är KAMP (förspelets slag)
      if (!G.kanSkicka()) return false;
      const u = D.UPPDRAG[S.nasta], k = G.kostnad(u);
      for (const r in k) S.res[r] -= k[r];
      if (u.kostar.skuldDel) S.skuld = Math.max(0, S.skuld - k.mark);
      S.aktivt = { id: u.id, t: 0, dur: (u.tid || dur || TID[u.slag]) / (u.slag === 'beslut' || u.slag === 'bygg' ? 1 : S.fartX), val: false, k0: k0 || undefined, man: k.man || 0 };
      G.ut('skickat', { u, kostnad: k });
      return true;
    },
    // Förspelet går sin gång vad spelaren än gör: när uppdragets minut är inne fylls kassan på så att det går iväg.
    tvinga() {
      const u = D.UPPDRAG[S.nasta]; if (!u || S.aktivt || S.slut || !u.senast || S.t / 60 < u.senast) return false;
      const k = G.kostnad(u); for (const r in k) if (S.res[r] < k[r]) S.res[r] = k[r]; return true;
    },
    // Riksdagen 1527: uppdraget blir inte klart förrän spelaren själv har hotat att avgå.
    valj() { const a = S.aktivt; if (a && a.val) { const u = D.UPPDRAG.find(q => q.id === a.id), f = u && u.fore, i = a.foreI || 0; if (f && i < f.length) { a.foreI = i + 1; a.valT = 0; G.ut('valFore', { u, f: f[i] }); return; } a.val = false; a.valt = true; G._klar(); } },          // fore: det som sägs innan man väljer (sRiv: talet till riksmötet)
    _klar() {
      const u = D.UPPDRAG.find(q => q.id === S.aktivt.id), g = u.ger || {}, akt = S.aktivt;
      S.aktivt = null; S.nasta++; S.datum = 0;
      // förspelets slag: de som står kvar på fältet när slaget är slut kommer hem (akt.kvar, varld.js; Johannes 2026-12-02: "ju fler danskar du dödar desto fler män har man kvar"). Utan gubbar som förut: en femtedel, upp till två tredjedelar om orderna gavs i rätt läge
      S.fick = { mark: 0, man: g.man || 0 };          // det som kom in på en gång, för medaljongerna i rutan
      S.hem = null; if (u.order && akt.man && !u.belagring) { const n = u.order.filter(o => o.ord && !o.alltid && !o.vanta).length || 1, p = Math.min(1, (akt.poang || 0) / n), hem = Math.round(akt.man * (akt.kvar !== undefined ? akt.kvar : 0.2 + 0.45 * p)); S.res.man = Math.min(G.tak(), S.res.man + hem); S.hem = { id: u.id, hem, av: akt.man, p }; }
      if (g.bas) g.bas.forEach(id => { if (!S.bas[id]) S.bas[id] = 1; });
      if (g.lan) g.lan.forEach(id => { (S.lan || (S.lan = {}))[id] = 1; });          // ett län utan stad (D.LAN)
      if (g.x) for (const r in g.x) S.x[r] *= r === 'mark' ? Math.pow(g.x[r], (D.VARLDAR[S.varld] || {}).xExp || 1) : g.x[r];          // xExp < 1: stegens lyft blir mindre (historiska belopp, Johannes 2026-11-28)
      if (g.las) g.las.forEach(l => S.las[l] = true);
      if (g.mark) { const m = g.mark * S.x.mark; S.res.mark += m; S.tot.mark += m; S.fick.mark += m; }
      if (g.man) { S.res.man = Math.min(G.tak(), S.res.man + g.man); S.tot.man += g.man; }
      if (g.markTid) { const m = Math.max(1000, G.takt('mark') / (S.full ? G.fullX() : 1) * g.markTid); S.res.mark += m; S.tot.mark += m; S.fick.mark += m; }
      if (g.fart) S.fartX *= g.fart;
      if (g.titel) S.titel = g.titel;
      if (g.borg) Object.assign(S.borg, g.borg);
      if (u.lan) { S.skuld = S.skuldMax = Math.max(42000, G.takt('mark') / (S.full ? G.fullX() : 1) * 2400); }           // lånet väger som fyrtio minuters inkomst
      if (g.skuldDel) S.skuld = Math.max(0, S.skuld - S.skuldMax * g.skuldDel);
      if (g.startar) S.uppror[g.startar] = true;
      if (g.slutar) { if (g.slutar === 'privilegier') S.las.privilegier = false; else S.uppror[g.slutar] = false; }
      if (g.slut) { S.slut = true; S.arvNu = G.arvVid(); }
      if (g.hjalte) { S.hjalte = g.hjalte; S.titel = 'Kristina'; S.hjalteT = S.t; }                  // Sten Sture är död, Kristina Gyllenstierna för riket vidare
      if (g.slutVarld) S.slut = true;
      S.kronika.push({ id: u.id, ar: u.ar });
      G.ut('klart', { u });
      if (g.slutVarld) G.ut('varldSlut', { u });
    },
    // Arvet till nästa regent: växer med allt du byggt upp.
    arvVid() { let n = 0; for (const id in S.bas) n += S.bas[id]; return Math.max(1, Math.floor(n / 25 + Math.log10(Math.max(10, S.tot.mark)) / 3)); },

    // ---- fogdar: sköter en bas åt kungen ----------------------------------------------------
    fogdePris(id) { const p = G.pris(id) * 25; return S.varld === 1 ? Math.min(p, 2e6) : p; },          // i Gustavs värld högst två miljoner mark (2026-11-29, historiska belopp)
    fogdeVaxla() { S.fogdeAv = !S.fogdeAv; G.ut('fogdeAv', { av: !!S.fogdeAv }); return !S.fogdeAv; },          // Johannes 2026-11-29: lätt att slå av och på, så att man kan spara mark
    kopFogde(id) { if (!S.las.fogdar || S.fogde[id] || S.res.mark < G.fogdePris(id)) return false; S.res.mark -= G.fogdePris(id); S.fogde[id] = true; G.ut('fogde', { bas: id }); return true; },

    // ---- tidens gång --------------------------------------------------------------------------
    // Kalendern rör sig mot nästa uppdrags datum i takt med att man närmar sig det.
    // I förspelet börjar den där scenen efter steget slutade (efterMan, som årstiden på kartan i main.js): efter Stäket hösten 1519, då Gustav Eriksson har rymt till Lübeck.
    datum() {
      const p0 = S.nasta > 0 ? D.UPPDRAG[S.nasta - 1] : null, prev = p0 ? (S.varld === 0 && p0.efterMan ? { ar: p0.ar, man: p0.efterMan } : p0) : { ar: D.VARLDAR[S.varld].ar0, man: D.VARLDAR[S.varld].man0 || 1 }, next = D.UPPDRAG[S.nasta] || prev, akt = S.aktivt ? D.UPPDRAG.find(u => u.id === S.aktivt.id) : null;
      if (akt) return { ar: akt.ar, man: akt.man };
      const tot = (next.ar - prev.ar) * 12 + (next.man - prev.man), f = Math.max(S.datum, G.framsteg(next) * 0.92); S.datum = f;
      const m = (prev.ar * 12 + prev.man - 1) + Math.max(0, tot) * f;
      return { ar: Math.floor(m / 12), man: m % 12 + 1 };
    },
    steg(dt) {
      S.t += dt; S.sistaTryck += dt; if (S.ryck > 0) S.ryck = Math.max(0, S.ryck - 0.9 * dt);
      if (G.lopare() >= 3) { S.fart = Math.min(1, S.fart + 0.25 * dt); if (S.fart >= 1 && !S.full) { S.full = true; G.ut('full', {}); } }          // tre löpare håller mätaren full av sig själva
      else if (S.sistaTryck > 1.2) S.fart = Math.max(0, S.fart - 0.02 * dt);          // mätaren sjunker sakta: full fart håller i sig i tio sekunder utan tryck
      if (S.handl) for (const id in S.handl) { const o = S.handl[id]; if (o.t > 0) o.t = Math.max(0, o.t - dt); if (o.v > 0) o.v = Math.max(0, o.v - dt); }
      if (S.full && S.fart < 0.8) { S.full = false; G.ut('slutFull', {}); }
      const fx = S.full ? G.fullX() : 1;
      // Varje plats fyller en mätare och levererar det den har samlat när mätaren är full (Johannes 2026-11-28: "få resources i en klump ... med den mätaren för varje grej").
      // I medeltal ger den lika mycket som förut. Ibland blir leveransen dubbel (god skörd, rik malmåder ...), och var tionde nivå går varvet fortare.
      const mf = G.manF(), lv = S.lev || (S.lev = {});
      for (const id in S.bas) { const r = BAS[id].ger, p = G.prod(id) * fx * dt * (r === 'man' ? mf : 1); if (!p) continue; const q = lv[id] || (lv[id] = { t: 0, n: 0 }); q.n += p; q.t += dt * fx;          // full mätare: varvet går fx gånger fortare, klumpen blir lika stor som vanligt
        const v = G.varvTid(id); if (q.t >= v) { const kc = G.kritChans(id), krit = Math.random() < kc, n = q.n * (krit ? 2 : 1) / (1 + kc); S.res[r] += n; S.tot[r] += n; q.t = q.t - v > v ? 0 : q.t - v; q.n = 0; G.ut('leverans', { bas: id, n, res: r, krit }); } }
      if (S.sold) { const p = G.soldProd() * fx * dt * mf, q = lv.sold || (lv.sold = { t: 0, n: 0 }); q.n += p; q.t += dt * fx; if (q.t >= 10) { S.res.man += q.n; S.tot.man += q.n; G.ut('leverans', { bas: 'sold', n: q.n, res: 'man', krit: false }); q.t = q.t - 10 > 10 ? 0 : q.t - 10; q.n = 0; } }          // soldaterna kommer också i klumpar, var tionde sekund
      G._ortLan(); G._mT = Math.max(0, (G.takt('mark') + G.bondeTakt()) / (S.full ? G.fullX() : 1) - G.lanProd());          /* rikets inkomst av mark utan orternas egna (G.ortLan) */ if (S.lan) for (const id in S.lan) { const p = G.lanProd(id) * fx * dt; if (!p) continue; const q = lv[id] || (lv[id] = { t: 0, n: 0 }), v = G.varvTid(id); q.n += p; q.t += dt * fx; if (q.t >= v) { S.res.mark += q.n; S.tot.mark += q.n; G.ut('leverans', { bas: id, lan: 1, n: q.n, res: 'mark', krit: false }); q.t = q.t - v > v ? 0 : q.t - v; q.n = 0; } }          // länen
      const tak = G.tak(); if (S.varld < 2) G._bonder(G.manRa() * fx * dt * (1 - mf) + Math.max(0, S.res.man - tak)); if (S.res.man > tak) S.res.man = tak;
      if (S.aktivt && S.aktivt.val && S.varld === 0) { S.aktivt.valT = (S.aktivt.valT || 0) + dt; if (S.aktivt.valT > 30) G.valj(); }      // i förspelet väntar historien inte
      if (S.aktivt && !S.aktivt.val) {
        if (!S.aktivt.lasa) S.aktivt.t += dt; G._order(dt);          // slaget väntar medan rutan före striden läses (main.js slagStart)
        if (S.aktivt.t >= S.aktivt.dur) { const u = D.UPPDRAG.find(q => q.id === S.aktivt.id); if (u.val && !S.aktivt.valt) { S.aktivt.val = true; G.ut('val', { u }); } else G._klar(); }
      }
      if (S.las.fogdar && !S.fogdeAv) for (const id in S.fogde) { let n = 0; while (S.fogde[id] && G.kanKopa(id) && G.pris(id) <= S.res[G.prisRes(id)] * 0.12 && n++ < 5) G.kop(id); }
      if (S.skattLag && S.skattLag.length) {
        for (let k = S.skattLag.length - 1; k >= 0; k--) { const l = S.skattLag[k]; l.t += dt; if (l.t >= l.dur) { S.skattLag.splice(k, 1); const m = G.skattGer(); S.res.mark += m; S.tot.mark += m; S.skattN = (S.skattN || 0) + 1; G.ut('skatt', { mark: m, auto: l.auto, nr: l.nr }); } }
      }
      S.skatt = S.skattLag && S.skattLag[0] || null;
      {          // står hären full i tjugo sekunder ger den sig ut och driver in skatt av sig själv (med fogdar i riket genast). Inte om nästa steg i historien går att ta.
        S.fullT = S.res.man >= G.tak() * 0.999 ? (S.fullT || 0) + dt : 0;
        if (S.varld >= 2 && (S.las.fogdar ? S.fullT > 0 : S.fullT > 4) && !G.kanSkicka() && G.kanSkatt()) G.skatt(0, true);          // förspelet och Gustavs värld: de som inte ryms blir mark ändå (_bonder)
      }
      G._skattOrder();          // ordern om skatten, om den är köpt och påslagen
      G._varv(dt);          // skeppet på stapeln
      G._konstInfor();          // en förmåga i taget
      G._infor();          // förspelet: en ny sak i taget
      // marknadsdag: då och då är det marknad i en bygd eller stad. Den som trycker där får en klump på en gång.
      if (S.marknad) { S.marknad.t -= dt; if (S.marknad.t <= 0) { S.marknad = null; G.ut('marknadSlut', {}); } }
      else if (!S.slut && S.t > 40 && G.skede() !== 'strid' && G.inford('marknad')) {          // förspelet: ingen marknad mitt i ett slag
        S.marknadT = (S.marknadT === undefined ? 35 : S.marknadT) - dt;
        if (S.marknadT <= 0) { const ids = Object.keys(S.bas).filter(id => (BAS[id].slag === 'bygd' || BAS[id].slag === 'stad') && G.prod(id) > 0); S.marknadT = 140 + Math.random() * 60; if (ids.length) { S.marknad = { bas: ids[Math.floor(Math.random() * ids.length)], t: 30 }; G.ut('marknad', { bas: S.marknad.bas }); } }
      }
    },
    marknadTa() {
      const m = S.marknad; if (!m) return false; const id = m.bas; let r = BAS[id].ger, n;
      if (S.varld === 0) {          // förspelet: tjugo sekunder av hela inkomsten av det platsen ger, så att det alltid märks. Är armén nästan full blir det mark i stället.
        n = Math.max(5, G.takt(r) * 20);
        if (r === 'man' && G.tak() - S.res.man < n * 0.5 && S.las.mark) { r = 'mark'; n = Math.max(5, G.takt('mark') * 20); }
        else if (r === 'man') n = Math.max(0, Math.min(n, G.tak() - S.res.man));
      } else { n = Math.max(5, G.prod(id) * (S.full ? G.fullX() : 1) * 40); if (r === 'man') n = Math.max(0, Math.min(n, G.tak() - S.res.man)); }
      S.res[r] += n; S.tot[r] += n; S.marknad = null; G.ut('marknadKlar', { bas: id, antal: n, res: r }); return true;
    },
    // Tid som gått medan spelet var stängt: baserna har arbetat på (utan fartbonus), högst åtta timmar.
    borta(sek) {
      sek = Math.min(8 * 3600, sek); if (sek < 20) return null; S.handl = {};
      const f = { man: 0, mark: 0 }, var_full = S.full; S.full = false; S.fart = 0;
      const mf = G.manF(); if (S.varld < 2) f.mark += G._bonder(G.manRa() * sek * (1 - mf)); for (const id in S.bas) { const r = BAS[id].ger, p = G.prod(id) * sek * (r === 'man' ? mf : 1); S.res[r] += p; S.tot[r] += p; f[r] += p; }
      if (S.sold) { const p = G.soldProd() * sek * mf; S.res.man += p; S.tot.man += p; f.man += p; }
      { const p = G.lanProd() * sek; S.res.mark += p; S.tot.mark += p; f.mark += p; }          // länen
      if (S.aktivt && !S.aktivt.val) S.aktivt.t += sek;
      G._varv(sek);
      if (S.varld < 2) f.mark += G._bonder(Math.max(0, S.res.man - G.tak()));
      S.res.man = Math.min(S.res.man, G.tak());
      return { sek, fick: f, var_full };
    }
  };

  // ---- siffror på svenska ---------------------------------------------------------------------
  const ORD = ['', ' tusen', ' milj.', ' mdr', ' bilj.', ' bdr', ' trilj.', ' tdr', ' kv.', ' kvdr', ' kvint.', ' kvintdr'];
  V.tal = function (n) {
    if (!isFinite(n)) return '∞'; if (n < 0) return '-' + V.tal(-n);
    if (n < 10) return (Math.floor(n * 10) / 10).toString().replace('.', ',');
    if (n < 10000) return Math.floor(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    if (n >= 1e36) { const x = Math.floor(Math.log10(n)); return (n / Math.pow(10, x)).toFixed(2).replace('.', ',') + ' · 10^' + x; }
    let e = Math.min(ORD.length - 1, Math.floor(Math.log10(n) / 3)), v = n / Math.pow(1000, e);
    if (v >= 999.5 && e < ORD.length - 1) { v /= 1000; e++; }
    return (v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v.toFixed(2)).replace('.', ',') + ORD[e];
  };
  const MAN = ['januari', 'februari', 'mars', 'april', 'maj', 'juni', 'juli', 'augusti', 'september', 'oktober', 'november', 'december'];
  V.arstid = function (d) { const m = Math.floor(d.man); return (m <= 2 || m === 12 ? 'Vintern' : m <= 5 ? 'Våren' : m <= 8 ? 'Sommaren' : 'Hösten') + ' ' + d.ar; };
  V.manad = d => MAN[Math.max(0, Math.min(11, Math.floor(d.man) - 1))];
  if (typeof module !== 'undefined' && module.exports) module.exports = G;
})(typeof window !== 'undefined' ? window : globalThis);
