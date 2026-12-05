// Start och huvudloop: bygger världen, laddar sparfilen och kopplar ihop regler, värld och gränssnitt.
// Spelet har två världar än så länge: förspelet (Sten Sture den yngre, varld 0) och Gustav Vasa (varld 1).
// När en värld tar slut sparas nästa världs början och sidan laddas om, så byggs kartan upp på nytt.
(function () {
  'use strict';
  const V = window.VASA, Geo = V.Geo, World = V.World, Scene = V.Scene, G = V.Game, UI = V.UI, Varld = V.Varld, R = V.Rike, D = V.DATA, q = new URLSearchParams(location.search);
  const SPAR = /[?&]prov=/.test(location.search) ? 'kronan_prov' : 'kronan_v1';          // en testversion (?prov=resa) sparar för sig, så att den vanliga sparningen inte skrivs över
  let spelar = false, arstid = 0, last = 0, uiAcc = 0, sparAcc = 0, frames = 0, snabb = +q.get('snabb') || 1, byter = false;

  // Läget före steget som pågår (Johannes 2026-11-28: "om man startat ett q och det buggar" ska man komma tillbaka dit, med resurserna kvar).
  // Laddar man om mitt i ett steg börjar man alltså före steget och kan starta det igen.
  let foreSteg = null; const omgjort = {};
  function skriv() { try { G.s.sparad = Date.now(); G.s.arstid = arstid; const a = G.s.aktivt, f = foreSteg && a && foreSteg.id === a.id ? foreSteg : null; localStorage.setItem(SPAR, f ? f.s : JSON.stringify(G.s)); } catch (e) { /* fullt eller avstängt */ } }
  function spara() { if (spelar && !byter) skriv(); }
  function ladda() { try { const t = localStorage.getItem(SPAR); if (t) { G.ladda(JSON.parse(t)); return true; } } catch (e) { /* trasig sparfil: börja om */ } return false; }
  // Ladda om sidan utan ?ny, så att den nya sparfilen gäller.
  function laddaOm() { const p = new URLSearchParams(location.search); ['ny', 'fusk', 'varld'].forEach(k => p.delete(k)); const s = p.toString(); location.href = location.pathname + (s ? '?' + s : ''); }

  function tryck(auto, mal) {
    if (V.Intro && V.Intro.tar) { V.Ljud.vakna(); V.Intro.tar(); return; }          // i filmen och i scenerna är trycket det som scenen säger
    if (!spelar || (V.Intro && V.Intro.aktiv)) return; V.Ljud.vakna();
    const f = G.tryck(auto === true, mal); if (f && !f.skede) V.Ljud.spela(Varld._ryttare().sno ? 'skida' : 'hov');          // i striden låter världen själv (Varld._drag)
  }
  const UTSIKT = 32;          // en bra nivå att se sig omkring från: dit zoomar kameran ut efter ett inzoomat moment
  const HALL_TAKT = 0.25;          // sekunder mellan trycken när knappen hålls in
  let haller = false, hallT = 0;          // mellanslag eller knappen hålls in: buden går i jämn takt utan att man behöver hamra
  // Slag där man trycker direkt på fienden (Johannes 2026-11-28): fältslag, överfall, samtal och sjöslag. Belägringarna har kvar sina ringar.
  function fritt(u) { u = u || G.uppdrag(); return !!(u && u.order); }          // alla slag och händelser med order, också belägringarna (Johannes 2026-11-28: "Inga ringar i eventen")
  function slagHur(u) { u = u || {}; return u.belagring ? (u.mod ? 'Raden längst ner säger vad som händer i staden. Tryck på staden för att göra det: skjuta med kanonerna, mana försvararna och besegla Kristinas brev.<br>Stapeln högst upp är stadens mod. Den sjunker när det går emot staden.' : 'Tryck för att göra det som raden säger.') : u.typ === 'overfall' ? 'Tryck på vakterna.' : u.typ === 'samtal' ? 'Tryck på dem.' : u.slag === 'flotta' ? 'Tryck på fiendens skepp.' : 'Tryck på dem för att slåss!'; }
  // Slagets inledning (Johannes 2026-11-29: "slagen startar rushat, man fattar inte"). Klockan står still under den (a.lasa).
  // 1 titelkortet: plats, datum och skälen (stegets Läs mer-text), med Läs mer. 2 uppställningen: kameran visar fienden och sedan de egna, med en rad om var och en.
  // 3 målet och en knapp som startar slaget. Texterna säger bara det man vet före slaget, aldrig hur det går. Ett tryck på slagfältet går vidare.
  let inled = null;
  function slagInled(u, a) {
    const il = u.inled, M = () => Varld.slagMitt && Varld.slagMitt(), kam = (p, d) => { Varld._inledMal = p ? { x: p.x, z: p.z + 0.6, d } : null; };
    const over = () => { const m = M(); if (m) kam({ x: (m.e.x + m.f.x) / 2, z: (m.e.z + m.f.z) / 2 }, 26); };
    a.lasa = 1; inled = { u, steg: 1, tid: [] }; if (!u.flottaIn) over(); V.Ljud.spela('trumma');
    const klar = () => { inled.tid.forEach(clearTimeout); inled = null; Varld._inledMal = null; a.lasa = 0; UI.textBort(); V.Ljud.spela('horn'); };
    const mal = () => { if (!inled || inled.steg >= 3) return; inled.steg = 3; inled.tid.forEach(clearTimeout); UI.textBort(); over();
      UI.efter = klar; UI.berattar('Ditt mål', '', '<b>' + il.mal + '</b><br>' + slagHur(u), [], null); const kn = document.querySelector('#berattar button'); if (kn) kn.innerHTML = il.knapp + ' <svg viewBox="0 0 14 14"><path d="M3 2l8 5-8 5z"/></svg>'; };
    const upp = () => { if (!inled) return; inled.steg = 2; inled.t0 = performance.now(); const m = M(); if (!m) return mal(); const t = (f, ms) => inled.tid.push(setTimeout(f, ms));
      kam(m.f, 15); t(() => kam(m.e, 15), 3400); t(mal, 6800); };
    const titel = () => { if (!inled) return; inled.steg = 1; over(); UI.efter = upp; UI.berattar(il.plats || UI.platsnamn(u.plats), il.datum, u.mer, [], () => (UI.inledMer || UI.merInfo)(u)); };
    if (u.flottaIn && Varld.flottaVisa && Varld.flottaVisa(titel)) inled.steg = 0; else titel();          // först ser man fiendens flotta komma och männen gå i land, utan text
    inled.vidare = () => { if (inled && inled.steg === 2) mal(); };
  }
  function handelse(typ, d) {
    Varld.handelse(typ, d);
    if (typ === 'tryck') { if (spelar && !(V.lugn && d.skede)) UI.tryckt(d); }          // i förspelets slag inga siffror från knappen: där syns trycken i slaget
    else if (typ === 'marknad') { if (!V.lugn) { UI.skylt('Marknadsdag i ' + G.BAS[d.bas].namn); V.Ljud.spela('klocka'); } }
    else if (typ === 'marknadKlar') { const p = Varld.pos(d.bas); UI.flyt(p.x, p.y + 2.2, p.z, 'Marknad +' + V.tal(d.antal) + (d.res === 'man' ? ' män' : ' mark'), d.res); V.Ljud.spela('dubbel');
    }
    else if (typ === 'sold' && d.dubbel) UI.nivaSkylt('sold', null, d.niva);          // guldrutan med siffror före och efter (Johannes 2026-11-28)
    else if (typ === 'infor') { if (UI.nyttHar(d.id)) { G.s.nyttText = Object.assign(G.s.nyttText || {}, { [d.id]: d.text }); if ((G.s.nytt || []).indexOf(d.id) < 0) G.s.nytt = (G.s.nytt || []).concat(d.id); } else UI.notis(d.text, d.id); UI.tick(true); }          // en ny sak i taget, som en notis som står kvar tills man har tryckt på den eller stängt den (Johannes 2026-11-28)
    else if (typ === 'slagTryck') UI._studs = performance.now();
    else if (typ === 'malVald' && !fritt()) { UI._studs = performance.now(); UI.svar('Tryck nu på knappen', true); V.Ljud.spela('kop'); }
    else if (typ === 'malForst') { if (performance.now() > (UI._forstT || 0)) { UI._forstT = performance.now() + (fritt() ? 4000 : 1800); if (fritt()) UI.text(slagHur(G.uppdrag()), 3); else UI.svar('Tryck på ringen i slaget', false); } }          // ringen i slaget studsar till
    else if (typ === 'slagStart' && d.u.inled && fritt(d.u) && !V.tyst) slagInled(d.u, G.s.aktivt);          // slaget får en lugn inledning: varför, vilka, målet, sedan start (Johannes 2026-11-29)
    else if (typ === 'slagStart') { V.Ljud.spela('horn'); if (fritt(d.u)) { if (!V.tyst) { const a0 = G.s.aktivt, o0 = d.u.order[0]; a0.lasa = 1; UI.efter = () => { a0.lasa = 0; }; UI.berattar(UI.platsnamn(d.u.plats), d.u.ar, (o0 && o0.vanta ? o0.rad + '<br>' : '') + '<b>' + slagHur(d.u) + '</b>', []); } } else UI.skylt(d.u.belagring ? 'Belägringen börjar' : 'Slaget börjar', true); }          // en ruta att läsa och trycka bort, sedan strid (Johannes 2026-11-28)
    else if (typ === 'order' && fritt(d.u)) { if (!(d.i === 0 && d.typ === 'vanta')) UI.text(d.o.rad + (d.o.hur ? '<br><small>' + d.o.hur + '</small>' : ''), (d.typ === 'hugg' ? G.ORDER.hugg : d.typ === 'vanta' ? d.o.vanta : G.ORDER.langd) + 0.5, true); V.Ljud.spela(d.typ === 'vanta' ? 'trumma' : 'horn'); }          // slag utan ring: en kort rad per order, på samma ställe
    else if (typ === 'order') { const a0 = G.s.aktivt, ex = d.typ !== 'vanta' && a0 && !a0.forklarad ? 'Tryck många gånger på ringen i slaget. Den flyttar sig dit varje order gäller. Stapeln högst upp visar vem som är på väg att vinna.' : ''; if (ex) a0.forklarad = 1; UI.text(d.o.rad + (d.o.hur ? '<br>' + d.o.hur : '') + (ex ? '<br><b>' + ex + '</b>' : ''), d.typ === 'hugg' ? 6.8 : d.typ === 'vanta' ? 5.5 : 5, !!ex); V.Ljud.spela(d.typ === 'hugg' ? 'trumma' : 'horn'); }          // första gången förklaras varje sort          // i början av varje slag
    else if (typ === 'hugg') { UI.svar(d.traff ? 'Träff' : d.igen ? 'Vänta på nästa ring' : d.d < 0 ? 'Lite tidigt' : 'Lite sent', d.traff); }          // varje hugg får ett svar där ringen är
    else if (typ === 'orderVanta') UI.svar('Vänta tills ringen når pricken', false);
    else if (typ === 'orderSvar' && !fritt(d.u)) { if (!d.o.alltid && d.bra) UI.svar('Bra', true); }
        if (typ === 'orderSvar' && fritt(d.u)) { const r = d.o.alltid || (d.bra ? d.o.bra : d.o.miss); if (r) UI.text(r, 3, true); }          // i pausen mellan två ordrar: vad den ledde till (Johannes 2026-11-29: raderna under slagen behålls)
    if (typ === 'orderSvar' && !fritt(d.u)) { UI.text(d.o.alltid || (d.bra ? d.o.bra : d.o.miss), 3.2); if (d.bra && !d.o.alltid) V.Ljud.spela('klart'); }
    else if (typ === 'kula') { UI.text(d.o.rad, 6.5); V.Ljud.spela('kanon'); Scene.shake(0.5); if (d.o.efter && !V.tyst) setTimeout(() => UI.text(d.o.efter, 6), 6800 / Math.min(snabb, 10)); }
    else if (typ === 'byggnad') { UI.skylt(d.b.skylt || d.b.namn + ' står klart'); if (d.b.klart) UI.notis(d.b.klart, d.id); V.Ljud.spela('hammare'); const w = Varld.byggPlats(d.id); if (w && !V.tyst) { Varld._foljPaus = performance.now() + 4000; Varld._foljD = Scene.cam.td; Scene.flyTo(w.x, w.z + 1, 22, 1.0); } UI.tick(true); }          // kameran går dit så att man ser huset resas
    else if (typ === 'hus') { if (d.niva === 1 && !d.h.start) { const ord = d.h.namn.split(' ')[0]; UI.skylt(d.h.namn + ' står ' + (/na$/.test(ord) ? 'klara' : /et$/.test(ord) ? 'klart' : 'klar')); const w = Varld.byggPlats(d.id); if (w && !V.tyst) { Varld._foljPaus = performance.now() + 4000; Varld._foljD = Scene.cam.td; Scene.flyTo(w.x, w.z + 1, 22, 1.0); } } UI.tick(true); }          // stadens hus: kameran går dit första gången
    else if (typ === 'handling') { V.Ljud.spela(d.id === 'tal' ? 'sorl' : d.id === 'monstra' ? 'horn' : 'kop'); const h = D.HANDLINGAR.find(q => q.id === d.id); UI.skylt(UI.handlNamn(h) + (d.fick ? ': +' + V.tal(d.fick) + ' män' : '')); }
    else if (typ === 'skattUt') { if (!d.auto) V.Ljud.spela('kop'); }
    else if (typ === 'skatt') { UI.skattKlar(d.mark); const p = Varld.skattTill && Varld.pos(Varld.skattTill); if (p) UI.flyt(p.x, p.y + 1.8, p.z, 'Skatt +' + V.tal(d.mark) + ' mark', 'mark'); if (!d.auto) V.Ljud.spela('samling'); }
    else if (typ === 'samling' && !d.lopare) { const p = Varld.pos(d.bas); UI.flyt(p.x, p.y + 1.8, p.z, d.res === 'mark' ? 'Skatt +' + V.tal(d.antal) + ' mark' : '+' + V.tal(d.antal) + ' män går med', d.res); V.Ljud.spela('samling'); }
    else if (typ === 'niva' && d.dubbel) UI.nivaSkylt('bas', d.bas, d.niva);          // står kvar så att man hinner läsa den (Johannes 2026-11-28)
    else if (typ === 'stapel') { const q = Varld.varvPlats(); UI.flyt(q.x, 2.2, q.z, '+' + d.man + ' män på varvet (' + V.tal(d.alla) + ')', 'man'); }
    else if (typ === 'skepp') { const q = Varld.varvPlats(); UI.flyt(q.x, 2.2, q.z, 'Skeppet sjösätts vid Björkenäs', 'mark'); UI.skylt(d.n === 1 ? 'Ditt första skepp är sjösatt vid Björkenäs' : 'Ett skepp till är sjösatt: ' + d.n + ' i flottan'); V.Ljud.spela('dubbel'); }
    else if (typ === 'egenskap') { const e = G.egLista().find(q => q.id === d.id); if (e) UI.skylt(e.namn + ', nivå ' + d.niva); }
    else if (typ === 'leverans') UI.leverans(d);
    else if (typ === 'arbetare') { const p = Varld.pos(d.bas); UI.flyt(p.x, p.y + 2.4, p.z, d.antal + ' lag i gruvan', 'mark'); V.Fx.damm(p.x, p.y + 0.2, p.z, 10); }
    else if (typ === 'konst' && d.dubbel) UI.nivaSkylt('konst', d.id, d.niva);          // förmågorna dubblar inte var tionde nivå: rutan kommer bara när något faktiskt händer
    else if (typ === 'full') V.Ljud.spela('full');
    else if (typ === 'skickat') { V.Ljud.spela(d.u.slag === 'beslut' ? 'klocka' : 'horn'); if (V.Musik && (d.u.slag === 'tag' || d.u.strid)) V.Musik.spar('krig'); if (d.u.belagring && !d.u.order && !V.tyst) UI.text('Kristians armé och flotta stänger in Stockholm. Håll ut.', 9); }
    else if (typ === 'val') {
      const visa = () => { if (!V.tyst) UI.text(d.u.valText || 'Biskop Brask säger nej. Riksdagen tvekar.', 30); V.Ljud.spela('sorl'); };
      if (d.u.valScen && !V.tyst && V.Intro && V.Intro.scener[d.u.valScen]) V.Intro.scen(d.u.valScen, visa); else visa();          // först scenen, sedan valet
    }
    else if (typ === 'valFore') { if (!V.tyst) UI.text(d.f.text, 30); V.Ljud.spela('sorl'); }          // det som sägs innan valet (u.fore)
    else if (typ === 'klart') {
      const u = d.u; V.Ljud.spela(u.strid === 'nederlag' ? 'nej' : 'klart'); if (V.Musik) V.Musik.spar(V.Musik.grund()); UI.textBort();
      if (!V.tyst && Scene.cam.d < UTSIKT - 2 && !Scene.cam.locked) Scene.flyTo(Scene.cam.x, Scene.cam.z, UTSIKT, 1.8);
      foreSteg = null;          // steget är klart: nu gäller läget efter det
      if (!V.tyst) { if (u.scen && V.Intro && V.Intro.scener[u.scen]) { G.s.scenKvar = u.id; setTimeout(() => V.Intro.scen(u.scen, () => efterScen(u)), (u.slag === 'tag' ? 250 : 1800) / Math.min(snabb, 10)); } else UI.klart(u); }          // först scenen, sedan rutan som säger vad som hände. scenKvar: laddar man om under filmen spelas den igen (Johannes 2026-11-28)
      if (u.ger && u.ger.titel && !V.tyst) setTimeout(() => UI.skylt(u.ger.titel === 'Kung' ? 'Sveriges kung' : u.ger.titel), 900);
      if (u.ger && u.ger.slut) { if (D.VARLDAR[G.s.varld].slutScen && !V.tyst) G.s.slutKvar = 1; else setTimeout(() => UI.slut(), 5000); }          // Gustavs värld: först farvälet, sedan filmen om hans död, sist rutan om arvet (slutFilm)
      spara();
    } else if (typ === 'varldSlut') {
      // förspelet är över: portarna är öppnade. Nästa värld börjar med filmen om blodbadet.
      // Rutan med vad som hände står kvar tills spelaren trycker Fortsätt (eller en halv minut har gått).
      byter = true; Scene.cam.locked = true; let gjort = false;
      const vidare = () => { if (gjort) return; gjort = true; UI.visa(false); UI.dolj(); UI.film.svart(1, 3); setTimeout(() => { G.nyVarld(G.s.varld + 1); skriv(); laddaOm(); }, 3500); };
      UI.efter = vidare; setTimeout(vidare, 30000 / Math.min(snabb, 10));
    }
  }
  // Årstiden följer historien, inte klockan: den är den årstid då det senaste steget skedde. När nästa steg görs glider den fram till det stegets månad
  // medan hären är på väg. I förspelet följer den dessutom datumet medan man samlar (samlarDatum nedan); i de andra världarna står den still tills nästa steg.
  // Det steg vars datum kartan ska visa: det som pågår, annars det senaste. efterMan = månaden som scenen efter steget slutade i (förspelet).
  function senaste() {
    const S = G.s, a = S.aktivt; if (a) return D.UPPDRAG.find(u => u.id === a.id);
    if (S.nasta > 0) { const p = D.UPPDRAG[S.nasta - 1]; return S.varld === 0 && p.efterMan ? { ar: p.ar, man: p.efterMan } : p; }
    return { ar: D.VARLDAR[S.varld].ar0, man: D.VARLDAR[S.varld].man0 || 1 };          // världens början
  }
  // Medan man samlar till nästa steg i förspelet följer kartan samma datum som fienderna (G.datum), så att årstiden och året går fram med det som händer på kartan
  // (Johannes 2026-12-05). Är glappet längre än ett år (Nyköping, hösten 1512 till 1516) räknas året upp, men årstiden står still tills det sista året, så att snön bara kommer en gång.
  // Ger { m: månaden vars årstid ska synas, räknad i månader från år 0, ar: året medan årstiden står still } eller null när ett steg pågår, och i de andra världarna.
  function samlarDatum() {
    const S = G.s, nu = D.UPPDRAG[S.nasta]; if (S.varld !== 0 || S.aktivt || S.slut || !nu) return null;
    const p = senaste(), d = G.datum(), m0 = p.ar * 12 + p.man - 1, m = d.ar * 12 + d.man - 1, nar = (nu.ar * 12 + nu.man - 1 - m0) * 0.92;          // nar: så långt kalendern hinner innan steget skickas (0,92 i G.datum)
    const fran = nar > 12 ? m0 + 12 * (Math.ceil(nar / 12) - 1) : m0;          // från den månaden följer årstiden datumet (samma årstid som m0, så att inget hoppar)
    return m < fran ? { m: m0, ar: d.ar } : { m };
  }
  const arstidMal = () => { const sd = samlarDatum(); return ((((sd ? sd.m / 12 : (senaste().man - 1) / 12) % 1) + 1) % 1); };
  function arstidSteg(dt) {
    const u = senaste(), a = G.s.aktivt, sd = samlarDatum(), mal = arstidMal();
    {
      // Det som händer visas i den årstid det hände (Johannes 2026-11-26). När ett steg går iväg är kartan framme vid stegets
      // årstid inom en sekund, kortaste vägen (från höst till sommar går den bakåt genom sensommaren, inte framåt genom vintern).
      // Bara belägringen av Stockholm låter månaderna gå medan den pågår: från april till september.
      let d = ((((mal - arstid) % 1) + 1.5) % 1) - 0.5;
      if (sd) { const fram = (((mal - arstid) % 1) + 1) % 1; if (fram <= 0.92) d = fram; }          // medan man samlar går tiden bara framåt: hösten blir vinter, inte sommar igen (också när allt kommer på en gång, upp till elva månader)
      if (Math.abs(d) < 0.002) return;
      const v = a && !a.val ? (u.belagring ? Math.abs(d) / Math.max(1, a.dur - a.t) : 0.5) : 1 / 30;
      arstid = (((arstid + Math.sign(d) * Math.min(Math.abs(d), v * dt)) % 1) + 1) % 1; return;
    }
  }
  // Datumet uppe i hörnet: året då det senaste steget skedde, årstiden så som den syns på kartan. Medan man samlar i förspelet: det år som årstiden på kartan hör till,
  // så att året och årstiden byts samtidigt också när årstiden glider ikapp datumet (året styr också orternas storlek och texter).
  V.kalender = () => {
    const sd = samlarDatum(); if (!sd) return { ar: senaste().ar, man: arstid * 12 + 1 };
    if (sd.ar !== undefined) return { ar: sd.ar, man: arstid * 12 + 1 };
    const efter = ((((((sd.m / 12) % 1) - arstid) % 1) + 1.25) % 1) - 0.25;          // så långt årstiden på kartan ligger efter datumet
    return { ar: Math.floor((sd.m - efter * 12) / 12), man: arstid * 12 + 1 };
  };
  // Hoppa fram till ett visst uppdrag (för prov och skärmbilder):  ?fusk=7
  V.fusk = function (n) {
    V.tyst = true; G.s.intro = true;
    for (let guard = 0; guard < 400 && G.s.nasta < n && !G.s.slut; guard++) {
      const u = D.UPPDRAG[G.s.nasta]; G.s.res.man = G.tak(); G.s.res.mark = Math.max(G.s.res.mark, (G.kostnad(u).mark || 0) * 1.01, 1e3); if (!G.s.aktivt) G.skicka(0.01); if (G.s.aktivt && !G.s.aktivt.val) G.s.aktivt.t = Math.max(G.s.aktivt.t, G.s.aktivt.dur - 0.01); G.steg(0.05); if (G.s.aktivt && G.s.aktivt.val) G.valj();
      for (const id in G.s.bas) for (let k = 0; k < 3; k++) { G.s.res[G.prisRes(id)] = Math.max(G.s.res[G.prisRes(id)], G.pris(id)); G.kop(id); }
    }
    G.s.res.man = G.tak() * 0.7; G.s.tryck = 10; G.s.tips = { ak: 1, full: 1, kop: 1, upp: 1, tak: 1, skatt: 1 }; G.s.handlSagt = 3; if (G.s.varld === 1 && G.s.nasta > 4) G.s.las.sold = true; G.s.skattSagt = 1; V.tyst = false; Varld.sync(true);
  };

  // Ett tryck på ett av husen man byggt (Johannes 2026-11-28: "Man ska kunna trycka direkt på rådstugan för att uppgradera den, det gäller alla byggnader som hamnar osv").
  // Som med städerna: första trycket öppnar husets kort och kameran går dit och stannar där, nästa tryck bygger ut det.
  function husTryck(id) {
    const w = Varld.husPos(id);
    if (!UI.husVald(id)) { UI.visaHus(id); if (w) { Scene.flyTo(w.x, w.z + 1.2, Math.min(Scene.cam.d, 26), 0.9); Varld.foljHus(id); } return; }
    const svar = UI.husKop(id), h = D.BYGGNADER.find(q => q.id === id);
    if (svar === true) { if (!(h && h.niva)) Varld.husHopp(id); return; }          // stadens hus hoppar redan av sig själva (varld.js, händelsen hus)
    if (svar && w) UI.flyt(w.x, w.y + 2.2, w.z, svar, 'nej');
  }
  function hemma() { return Varld.pos((D.VARLDAR[G.s.varld] || D.VARLDAR[1]).hem); }
  function efterScen(u) { delete G.s.scenKvar; spara(); if (G.s.slutKvar && u.ger && u.ger.slut) UI.efter = slutFilm; UI.klart(u); }
  // Världens sista film (Gustavs död, intro.js dod) när rutan om sista steget är bortryckt, sedan rutan om arvet.
  // slutKvar står kvar tills filmen är sedd: laddar man om spelas den igen (Johannes 2026-11-28: man ska komma tillbaka till före filmen).
  function slutFilm() {
    const n = D.VARLDAR[G.s.varld].slutScen, klar = () => { delete G.s.slutKvar; spara(); UI.slut(); };
    if (!n || !V.Intro || !V.Intro.scener[n]) { klar(); return; }
    spara(); V.Intro.scen(n, klar, true);
  }
  // Ett fel i en del av spelet får aldrig stoppa resten (2026-11-28: när en person som seglade på kartan kom fram stannade hela spelet vid Brännkyrka).
  // Händer felet medan ett steg pågår går spelet tillbaka till läget före steget, med resurserna kvar, så att man kan starta det igen.
  const felSett = {};
  function fel(var_, e) {
    const k = var_ + ': ' + (e && e.message); if (!felSett[k]) { felSett[k] = 1; console.error('Kronan, fel i ' + k, e); }
    const a = G.s.aktivt, stegets = var_ === 'spelet' || /^händelse (skickat|slagStart|order|orderSvar|orderVanta|hugg|kula|malVald|malForst|slagTryck|val|klart)$/.test(var_);          // fel i stegets egna regler och händelser, inte i det som bara syns runt omkring
    if (a && stegets && foreSteg && foreSteg.id === a.id && !omgjort[a.id]) tillbaka();
  }
  function forsok(var_, f) { try { f(); } catch (e) { fel(var_, e); } }
  function tillbaka() {
    const f = foreSteg; if (!f) return; foreSteg = null; omgjort[f.id] = 1;
    forsok('tillbaka', () => Varld._slutVis()); G.ladda(JSON.parse(f.s)); G.s.sparad = Date.now();
    UI.dolj(); UI.efter = null; UI.textBort(); if (inled) { inled.tid.forEach(clearTimeout); inled = null; Varld._inledMal = null; } Scene.cam.locked = false; Varld._foljer = null;
    forsok('tillbaka', () => Varld.sync(true)); UI.tick(true); skriv();
  }
  function start(nyss) {
    spelar = true; UI.visa(true); UI.film.pa(false); Scene.cam.locked = false;
    const p = hemma(); if (nyss) Scene.flyTo(p.x, p.z + 1.5, G.s.varld === 0 ? 34 : 30, 2.2); UI.tick(true);
  }
  function boot() {
    Scene.init(document.getElementById('view'));
    Geo.init(); R.init();
    World.build(Scene.scene, R.clearings(), R.roads());
    // sparfilen läses innan världen befolkas, eftersom förspelet och Gustavs värld har olika hjältar
    const hade = !q.has('ny') && ladda();
    if (!hade) G.nyVarld(q.has('varld') ? +q.get('varld') : q.has('fusk') ? 1 : 0);
    let hoppat = null, hoppFusk = 0;          // testläget: börja precis före ett steg (Johannes 2026-11-29). Låtsasspelaren spelar fram dit innan världen byggs (js/testhopp.js)
    if (V.TESTLAGE && q.has('hopp')) { const m = q.get('hopp').split(':'); G.s.hopp = { v: +m[0] || 0, n: +m[1] || 0 }; const p2 = new URLSearchParams(location.search); p2.delete('hopp'); p2.delete('ny'); history.replaceState(null, '', location.pathname + (p2.toString() ? '?' + p2 : '')); }          // ?hopp=1:26 = Gustavs värld med 26 steg gjorda, alltså före steg 27 (som ?fusk=26). En omladdning fortsätter sedan där
    if (G.s.hopp && V.TESTLAGE && V.Testhopp) { const h = G.s.hopp; delete G.s.hopp; try { hoppat = V.Testhopp.hopp(h.v, h.n); console.log('Kronan, testhopp till värld ' + h.v + ' steg ' + (h.n + 1) + ':', hoppat); } catch (e) { console.error('Kronan, testhoppet', e); const lj = G.s.ljud, mu = G.s.musik; G.ny(); G.s.ljud = lj; G.s.musik = mu; G.s.arv = (D.VARLDAR[h.v] || {}).arvTest || 0; G.nyVarld(h.v); hoppFusk = h.n; } }          // gick det fel: fram dit som med ?fusk
    V.lugn = true;          // förspelet är lugnt: färre gnistor, lägre ljud, nästan ingen skakning (Johannes 2026-11-26: "det ska vara lugnt och skönt")
    UI.init(); Varld.init(Scene.scene);
    G.ut = (typ, d) => { try { handelse(typ, d); } catch (e) { fel('händelse ' + typ, e); } };          // ett fel i det som visas får inte avbryta spelets regler mitt i
    { const skicka0 = G.skicka; G.skicka = function () { const fore = JSON.stringify(Object.assign({}, G.s, { sparad: Date.now(), arstid })); const ok = skicka0.apply(G, arguments); if (ok && G.s.aktivt) foreSteg = { s: fore, id: G.s.aktivt.id }; return ok; }; }          // läget före steget
    if (G.s.aktivt && G.s.aktivt.lasa) G.s.aktivt.lasa = 0;          // rutan före striden finns inte kvar efter en omladdning: striden får inte vänta på den
    V.Ljud.init(); V.Ljud.pa(G.s.ljud); if (V.Musik) { V.Musik.satt(G.s.ljud && G.s.musik !== false); V.Musik.spar(V.Musik.grund()); }
    if (q.has('fusk')) V.fusk(+q.get('fusk'));
    if (hoppFusk) { V.fusk(hoppFusk); delete G.s.arstid; }
    Varld.sync(true);
    arstid = hade && G.s.arstid >= 0 && !q.has('fusk') ? G.s.arstid % 1 : arstidMal(); Scene.setSeason(q.has('season') ? +q.get('season') : arstid);
    const p = q.has('lon') ? Geo.place(+q.get('lon'), +q.get('lat')) : hemma(); Scene.jump(p.x, p.z + 1.5, +q.get('d') || 30);
    if ((hoppat || hoppFusk) && !q.has('lon')) { const tj = n => forsok('testhoppet', () => { const w = Varld.gustavVid(); if (!w.x && !w.z && n < 90) { requestAnimationFrame(() => tj(n + 1)); return; } Scene.jump(w.x, w.z + 1.5, 30); }); tj(0); }          // efter ett testhopp: där hjälten är. Hjälten har ingen plats förrän världen har ritats en gång; på stora kartan (2026-12-03) hamnade kameran därför ute på havet vid 0,0
    UI.onTryck = tryck; UI.onSkicka = () => Varld.skicka(); UI.onSkatt = () => G.skatt();
    UI.hittaLage = () => { const slag = Varld.slagNu && Varld.slagNu(), c = Scene.cam, m = slag ? Varld._foljVis : Varld.gustavVid(); return { text: slag ? 'Till slaget' : 'Hitta mig', langt: !!m && (Math.hypot(c.tx - m.x, c.tz - m.z) > 9 || c.td > (slag ? 55 : 90)) }; };          // knappen säger vart den tar en, och lyser när man är långt från det som händer (Johannes 2026-11-30)
    UI.onHitta = () => { if (Varld.slagNu && Varld.slagNu()) { Scene.cam.user = 0; Varld._foljMig = 0; Scene.cam.td = Math.min(Scene.cam.td, 30); return; }          // under ett slag får man zooma ut fritt (Johannes 2026-11-30); Hitta mig tar en tillbaka till slaget
      const w = Varld.gustavVid(); Scene.cam.user = performance.now(); Varld._foljMig = Scene.cam.user; Scene.flyTo(w.x, w.z + 1.2, UTSIKT, 0.9); Varld.foljHjalten(); };          // knappen Hitta mig
    UI.onVisaBas = id => { const w = Varld.pos(id); Scene.flyTo(w.x, w.z + 1.2, Math.min(Scene.cam.d, 30), 0.9); Varld.foljPlats(id); };          // förspelet: kameran stannar vid staden
    UI.onBorjaOm = () => { byter = true; try { localStorage.removeItem(SPAR); } catch (e) { /* inget */ } laddaOm(); };
    UI.onVidare = arv => { byter = true; G.s.arv += arv; G.s.varv++; G.nyVarld(G.s.varld + 1); skriv(); laddaOm(); };          // nästa regents värld, med arvet
    UI.onTestVarld = v => { byter = true; const lj = G.s.ljud, mu = G.s.musik; G.ny(); G.s.ljud = lj; G.s.musik = mu; G.s.arv = (D.VARLDAR[v] || {}).arvTest || 0; G.nyVarld(v); skriv(); laddaOm(); };          // testläget: vilken värld som helst från början, med dess film (Eriks värld är vägd för ungefär 40 arv från Gustav)
    UI.onTestSteg = (v, n) => { byter = true; const lj = G.s.ljud, mu = G.s.musik; G.ny(); G.s.ljud = lj; G.s.musik = mu; G.nyVarld(v); G.s.hopp = { v, n }; skriv(); laddaOm(); };          // testläget: precis före steg n i värld v. Hoppet görs när sidan har laddats om (se boot)
    UI.onIgen = arv => { byter = true; G.s.arv += arv; G.s.varv++; const s = G.ny(true); s.intro = true; s.introV = 2; skriv(); laddaOm(); };
    let hjT = 0; const hjDubbel = () => { const n = performance.now(), d = n - hjT < 500; hjT = d ? 0 : n; return d; };          // två tryck på kungen inom en halv sekund öppnar hans sida
    Scene.onClick = (e, g) => {
      if (inled && inled.steg === 0) { Varld.flottaKlar && Varld.flottaKlar(); return; }
      if (Varld.landKlar && Varld.landKlar()) return;          // Vädla: ett tryck medan flottan seglar in och männen går i land hoppar fram till när alla står i led
      if (inled && inled.steg === 2) { if (performance.now() - inled.t0 > 700) inled.vidare(); return; }          /* samma tryck som stängde rutan räknas inte */
      { const a = G.s.aktivt, b = a && a.lasa && document.getElementById('berattar'), kn = b && b.style.display !== 'none' && b.querySelector('button'); if (kn) { kn.click(); return; } }          // rutan före slaget försvinner när man trycker på slagfältet, som den säger (Johannes 2026-11-29)
      if (spelar && G.skede() === 'strid' && (G.uppdrag() || {}).order) { const tr = Varld.slagKlick(e.clientX, e.clientY);          /* kameran ligger kvar där den är när man trycker på fienden (Johannes 2026-11-28) */ if (tr === 'traff') { tryck(false, 'ring'); return; } if (tr === 'ring') { tryck(false, 'ring'); return; } if (tr === 'miss') return; tryck(false, 'karta'); return; }          // slagen 2026-11-28: man trycker direkt på fienden (belägringarna har kvar sina ringar)          // ett tryck på ringen räknas, annars inte          // i ett slag i förspelet är varje tryck på kartan en order
      if (spelar && !G.skede() && Varld.hjalteVid && Varld.hjalteVid(e.clientX, e.clientY)) { V.Ljud.vakna(); if (hjDubbel()) UI.kung(); else if (V.HjaltePeta) V.HjaltePeta.klick(V.Gustav); return; }          // kungen går före staden han står i. Ett tryck: han gör sin egen sak (hjaltepeta.js); dubbeltryck: hans sida (Johannes 2026-11-30)
      const folk = spelar && !G.skede() && V.Peta && V.Peta.traffNagon && V.Peta.traffNagon(e);          // träffar trycket en människa, en flagga eller en klocka reagerar bara den: staden öppnas eller byggs inte ut av misstag (Johannes 2026-11-30)
      { const hid = spelar ? Varld.husVid(e.clientX, e.clientY) : null; if (hid && UI.husMal(hid)) { if (folk) return; V.Ljud.vakna(); husTryck(hid); return; } }          // ett av husen man byggt, som rådstugan eller hamnen (Johannes 2026-11-28)
      const id = Varld.basVid(g) || Varld.byggVid(g), egen = !!(id && spelar && G.s.bas[id]);
      if (egen && folk && !(G.s.marknad && G.s.marknad.bas === id)) return;
      if (egen && !(G.s.marknad && G.s.marknad.bas === id) && (!UI.stadVald(id) || UI.husValt())) { V.Ljud.vakna(); UI.visaStad(id); Varld.foljPlats(id); return; }          // ett tryck på en egen stad öppnar alltid dess flik först, också när hjälten står mitt i den (Johannes 2026-11-27); nästa tryck bygger ut den
      if (spelar && Varld.valjVid(e.clientX, e.clientY, egen)) { V.Ljud.vakna(); if (Varld.valdHjalte && !G.skede()) { if (hjDubbel()) UI.kung(); else if (V.HjaltePeta) V.HjaltePeta.klick(V.Gustav); } return; }          // ett tryck på kungen öppnar hans sida (Johannes 2026-11-28)          // förspelet: det man trycker på följs (Johannes 2026-11-26)
      if (!egen) { tryck(); return; }
      if (G.s.marknad && G.s.marknad.bas === id) { V.Ljud.vakna(); G.marknadTa(); UI.tick(); return; }
      UI.valj(id); V.Ljud.vakna();
      if (!UI.kop(id)) { const w = Varld.pos(id), res = G.prisRes(id), fattas = G.pris(id) - G.s.res[res]; UI.flyt(w.x, w.y + 2.4, w.z, G.stoppad(id) ? 'Uppror' : fattas > 0 ? 'Fattas ' + V.tal(Math.ceil(fattas)) + (res === 'man' ? ' män' : ' mark') : 'Fattas ' + V.tal(Math.ceil(G.dagsverke(id) - G.s.res.man)) + ' män till dagsverken', 'nej'); V.Ljud.spela('trumma'); }
    };
    let svavT = 0;          // med mus: handen visar vad som går att trycka på, ett hus man byggt eller en egen stad
    Scene.onHover = e => {
      const nu = performance.now(); if (nu - svavT < 100) return; svavT = nu; const c = Scene.renderer.domElement; let ja = false;
      if (spelar && !V.pek && G.skede() !== 'strid' && !(V.Intro && V.Intro.aktiv)) { const hid = Varld.husVid(e.clientX, e.clientY); if (hid && UI.husMal(hid)) ja = true; else { const g = Scene.groundPoint(e.clientX, e.clientY), id = g && (Varld.basVid(g) || Varld.byggVid(g)); ja = !!(id && G.s.bas[id]); } }
      if (c.style.cursor !== (ja ? 'pointer' : '')) c.style.cursor = ja ? 'pointer' : '';
    };
    window.addEventListener('keydown', e => { if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) { haller = true; tryck(); } } else if (spelar && !e.repeat && /^Digit[1-3]$/.test(e.code)) UI.handla(+e.code.slice(5) - 1); });
    window.addEventListener('keyup', e => { if (e.code === 'Space') haller = false; }); window.addEventListener('blur', () => { haller = false; });
    const ak = document.getElementById('ak'); ak.addEventListener('pointerdown', () => { haller = true; }); ['pointerup', 'pointerleave', 'pointercancel'].forEach(n => ak.addEventListener(n, () => { haller = false; }));
    window.addEventListener('beforeunload', spara); document.addEventListener('visibilitychange', () => { if (document.hidden) spara(); });
    const S = G.s, film = q.get('intro') !== '0' && V.Intro;
    // nara: introt slutade inne hos Sten Sture och spelet börjar där (js/titel.js, Johannes 2026-11-29). Kameran står kvar hos honom medan han pratar
    // och glider sedan ut över staden, om man inte själv har flyttat den.
    if (film && S.varld === 0 && S.t === 0) V.Intro.titel(nara => { start(!nara); const t0 = performance.now(), ut = nara ? () => { if (Scene.cam.user > t0 || Scene.cam.fly) return; const p = hemma(); Scene.flyTo(p.x, p.z + 1.5, 34, 2.6); } : null; if (V.Startprat) V.Startprat.kor(0, () => { UI.forklara(0); if (ut) ut(); });          /* efter bubblorna: rutan med vem du är, målet och hur man spelar, en gång (Johannes 2026-11-30: "jaha, vad gör man nu då?") */ else { UI.forklara(0); if (ut) setTimeout(ut, 1500); } });          // Sten Sture säger sina meningar i pratbubblor (startprat.js)                                      // helt nytt spel: titeln, sedan Sten Stures tid
    // Gustavs värld börjar med blodbadet. introV 2 = filmen med blodbadet (2026-11-29): en sparning från en äldre version, som står vid Gustavs första steg
    // och redan har "sett" filmen, får se den nu (Johannes bror fick ingen film vid blodbadet). Inte efter ett testhopp, där hoppar man förbi filmen med flit.
    else if (film && S.varld === 1 && (!S.intro || (S.nasta === 0 && !S.aktivt && !S.testhopp && (S.introV || 0) < 2))) V.Intro.kor(() => { G.s.intro = true; G.s.introV = 2; arstid = 0.04; start(true); spara(); UI.forklara(1); });
    else if (film && S.varld >= 2 && !S.intro) { G.s.intro = true; start(true); spara(); UI.forklara(S.varld); }          // Eriks värld börjar med rutan om vem man är
    else {
      if (S.varld >= 1) S.intro = true; start(false);
      if (q.has('scen') && V.Intro) setTimeout(() => V.Intro.scen(q.get('scen'), null, true), 1200);          // ?scen=kalo spelar en scen direkt (för prov och skärmbilder)
      const b = hade ? G.borta((Date.now() - S.sparad) / 1000) : null, visaB = () => { if (b && (b.fick.man > 1 || b.fick.mark > 1)) UI.borta(b); };
      const su = S.scenKvar && D.UPPDRAG.find(u => u.id === S.scenKvar);          // laddade man om mitt i en film börjar den om (Johannes 2026-11-28: "Om nåt buggar under en cutscene, så ska man komma tillbaka innan den")
      if (su && su.scen && V.Intro && V.Intro.scener[su.scen]) setTimeout(() => V.Intro.scen(su.scen, () => { efterScen(su); visaB(); }, true), 1200); else { delete S.scenKvar; if (S.slutKvar && S.slut) setTimeout(slutFilm, 1200); else visaB(); }
    }
    requestAnimationFrame(frame);
  }
  function frame(now) {
    requestAnimationFrame(frame);          // först, så att ett fel längre ner aldrig kan stoppa spelet
    let dt = Math.min(0.1, (now - (last || now)) / 1000); last = now; const t = (V.U.uTime.value += dt);
    if (spelar && !(V.Intro && V.Intro.aktiv)) {
      // håller man in knappen eller mellanslag trycker spelet själv i jämn takt (Johannes 2026-11-29: "knappen ska hålla inne om man håller den inne"). Det man får laddas över en sekund (G.tryck), så det ger inte mer än att trycka själv. Inte i ett slag.
      if (haller && !UI.pausar() && G.skede() !== 'strid') { hallT += dt; if (hallT >= HALL_TAKT) { hallT = 0; tryck(true); } } else hallT = 0;
      if (!UI.pausar()) {                                 // tiden står still medan rutan i början läses
        forsok('spelet', () => { for (let k = 0; k < snabb; k++) G.steg(dt); });
        // (förspelet startade förr nästa steg av sig själv. Johannes 2026-11-27: "Inget startar förrän man har alla resurser".)
        forsok('årstiden', () => arstidSteg(dt * snabb));
      }
      forsok('årstiden', () => { if (!q.has('season')) Scene.setSeason(arstid); });
      forsok('världen', () => Varld.update(dt * Math.min(snabb, 4), t));
      sparAcc += dt; if (sparAcc > 10) { sparAcc = 0; spara(); }
    } else if (V.Intro && V.Intro.update) forsok('filmen', () => V.Intro.update(dt, t));
    forsok('folket', () => { Varld.fri(); V.Folk.update(t); V.Fx.mat.uniforms.uH.value = Scene.renderer.domElement.height * 1.866; V.Fx.update(dt, Scene.cam); });
    const film15 = V.Film1512 && V.Film1512.aktiv();          // introfilmen ritar på en egen duk ovanpå: kartan behöver inte ritas under tiden
    forsok('kameran', () => { Scene.keyPan(dt); Scene.update(dt); if (!film15) Scene.render(); }); forsok('rutorna', () => UI.frame());
    uiAcc += dt; if (uiAcc > 0.1) { uiAcc = 0; if (spelar) forsok('rutorna', () => UI.tick()); }
    if (++frames === 3) { document.getElementById('load').classList.add('gone'); window.VASA_READY = true; }
    V.fps = V.fps ? V.fps * 0.95 + (1 / Math.max(dt, 0.001)) * 0.05 : 60;
    // orkar datorn inte med sänks skärpan först och skuggorna sedan
    if (frames > (Scene.mobil ? 200 : 400) && frames % (Scene.mobil ? 120 : 240) === 0 && V.fps < 27 && !document.hidden && !film15) { const r = Scene.renderer; if (V.Efterbild && V.Efterbild.pa) V.Efterbild.pa = false; else if (r.getPixelRatio() > 1) { r.setPixelRatio(1); Scene.resize(); } else if (r.shadowMap.enabled) { r.shadowMap.enabled = false; Scene.scene.traverse(o => { if (o.material) o.material.needsUpdate = true; }); } }
  }
  window.addEventListener('load', () => setTimeout(boot, 30));
})();
