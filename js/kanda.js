// Kända byggnader: varje ort får sina egna slott och kyrkor, så som de såg ut på 1500-talet, så att man känner igen dem.
// Samma klossiga stil och färger som resten av husen (bygge.js). Källor och förenklingar står i docs/historia.md under "Kända byggnader".
// Byggnaderna följer året: Tre Kronor får sin spira med kronorna 1588, Kalmar sina runda hörntorn från 1535 och så vidare.
// Kopplingen: bygge.js frågar V.Kanda först i borg(), domkyrka() och kyrka(). Vilken ort som byggs sätts här genom att Bygge.steg
// och Varld._dekor lindas in, så att bygge.js och varld.js bara behöver en rad var.
(function () {
  'use strict';
  const V = window.VASA, B = V.Bygge, MB = V.MB;

  // ---- färger (samma familj som bygge.js) ----
  const STEN = '#aba395', STENL = '#6a655d', KALK = '#c4bdab', KALKL = '#827c70', TEGEL = '#a1503a', TEGELL = '#733526';
  const TAK = '#4a3e34', TAKL = '#372e28', KOPPAR = '#52635f', KOPPARL = '#3f4d4a', KOPPARR = '#6d807b', GULD = '#e8c040', VIT = '#e6dfce', VITL = '#bfb7a5';

  // Året då världen står: året för det senaste steget. Byggnaderna ritas om när världen laddas.
  function ar() { if (K.arTest) return K.arTest; try { return V.kalender ? V.kalender().ar : 1540; } catch (e) { return 1540; } }

  // ---- små byggstenar ----
  function fon(mb, x, y, z, w, h) { w = w || 0.05; h = h || w * 1.8; mb.quad([x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, y + h, z], [x - w / 2, y + h, z], '#2f3a44', null, 0); }
  function slits(mb, x, z, r, h) { for (const y of [0.35, 0.62, 0.85]) if (y * h < h - 0.15) fon(mb, x, y * h, z + r + 0.004, 0.03, 0.1); }
  function port(mb, x, z, w, h) { mb.quad([x - w / 2, 0, z], [x + w / 2, 0, z], [x + w / 2, h * 0.72, z], [x - w / 2, h * 0.72, z], '#2a2018', '#3a2c20', 0); mb.tri([x - w / 2, h * 0.72, z], [x + w / 2, h * 0.72, z], [x, h, z], '#3a2c20', 0); }
  function mur(mb, x0, z0, x1, z1, h, c, lo) {
    const dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz), a = Math.atan2(-dz, dx);
    mb.push().move((x0 + x1) / 2, 0, (z0 + z1) / 2).rotY(a); mb.box(0, 0, 0, L, h, 0.16, c, { low: lo });
    for (let k = 0; k < Math.floor(L / 0.22); k++) mb.box(-L / 2 + 0.11 + k * 0.22, h, 0.05, 0.1, 0.09, 0.06, c, { low: c });
    mb.pop();
  }
  // Runt torn. tak: 'kon' (spetsig huv), 'huv' (renässanshuv med lanternin), 'platt' (bara krenelering), eller inget.
  function runt(mb, x, z, r, h, c, lo, tak, takc) {
    mb.cyl(x, 0, z, r, r * 0.95, h, 12, c, { low: lo }); slits(mb, x, z, r * 0.95, h);
    mb.cyl(x, h, z, r * 1.08, r * 1.08, 0.1, 12, c, { low: lo });
    if (tak === 'kon') mb.cone(x, h + 0.1, z, r * 1.12, r * 1.45, 12, takc || TAK, { low: TAKL });
    else if (tak === 'huv') { mb.blob(x, h + 0.1, z, r * 1.05, r * 0.62, r * 1.05, takc || KOPPAR, { top: KOPPARR, low: KOPPARL, snow: 0.8 }); mb.cyl(x, h + 0.1 + r * 0.55, z, r * 0.22, r * 0.2, r * 0.35, 6, takc || KOPPAR); mb.cone(x, h + 0.1 + r * 0.9, z, r * 0.24, r * 0.75, 6, takc || KOPPAR, { low: KOPPARL }); }
    else if (tak === 'platt') for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; mb.box(x + Math.cos(a) * r, h + 0.1, z + Math.sin(a) * r, 0.09, 0.09, 0.09, c, { low: c }); }
  }
  // Fyrkantigt torn med tälttak, eller med spira (spets > 0: hur hög spiran är).
  function fyr(mb, x, z, w, h, c, lo, takc, spets) {
    mb.box(x, 0, z, w, h, w, c, { low: lo, noTop: true }); fon(mb, x, h * 0.55, z + w / 2 + 0.005, 0.045); fon(mb, x, h * 0.8, z + w / 2 + 0.005, 0.04);
    if (spets) { mb.hip(x, h, z, w, w * 0.25, w, takc || TAK, 0.04); mb.cone(x, h + w * 0.2, z, w * 0.32, spets, 8, takc || TAK, { low: TAKL }); }
    else mb.hip(x, h, z, w, w * 0.8, w, takc || TAK, 0.05);
  }
  // En slottslänga eller ett kyrkskepp: låda med sadeltak. rot: nocken går längs z i stället för x.
  function langa(mb, x, z, w, h, d, c, lo, takc, opt) {
    opt = opt || {}; mb.push().move(x, 0, z); if (opt.rot) mb.rotY(Math.PI / 2);
    mb.box(0, 0, 0, w, h, d, c, { low: lo, noTop: true }); mb.gable(0, h, 0, w, opt.th || d * 0.62, d, takc || TAK, { over: 0.04, gable: c, ridge: opt.ridge || takc || TAK });
    if (opt.fon !== false) for (let k = 0; k < Math.floor(w / 0.32); k++) { const fx = -w / 2 + 0.2 + k * 0.32; fon(mb, fx, h * 0.55, d / 2 + 0.005, 0.045); if (h > 0.8) fon(mb, fx, h * 0.2, d / 2 + 0.005, 0.04); }
    if (opt.trapp) for (const s of [-1, 1]) trapp(mb, s * w / 2, h, d, opt.th || d * 0.62, c);
    mb.pop();
  }
  // Trappgavel (renässans): trappsteg längs gavelns kanter.
  function trapp(mb, x, y, d, th, c) {
    for (let i = 0; i <= 3; i++) { const f = i / 4, zz = (d / 2) * (1 - f); for (const s of [-1, 1]) mb.box(x, y + th * f - 0.02, s * zz, 0.07, 0.1, 0.08, c, { low: c }); }
    mb.box(x, y + th - 0.02, 0, 0.08, 0.14, 0.08, c, { low: c });
  }
  // Krona av guld: en ring och fem uddar.
  function krona(mb, x, y, z, r) {
    mb.cyl(x, y, z, r, r * 1.05, r * 0.5, 10, GULD, { low: '#b8902a' });
    for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283; mb.cone(x + Math.cos(a) * r * 0.85, y + r * 0.5, z + Math.sin(a) * r * 0.85, r * 0.2, r * 0.55, 4, GULD, { low: '#b8902a', snowLow: 0, snowTip: 0 }); }
  }

  // =====================================================================================
  // Stockholms slott (Tre Kronor). Mitt i borgen det runda kärntornet (kastalen) från 1200-talet, ungefär 15 m brett och 25 m högt.
  // Gustav Vasa lät bygga en ny yttre mur i tegel med vallgrav och porthus 1536–1547 och höjde tornet på 1540-talet.
  // Sydöstra tornet byggdes 1556. Johan III höjde kärntornet igen och satte 1588 upp tre förgyllda kronor på spiran: därav namnet.
  function treKronor(mb, Y) {
    const tegel = Y >= 1536, mc = tegel ? TEGEL : STEN, ml = tegel ? TEGELL : STENL;
    // yttre muren, med öppning för porten framtill
    mur(mb, -1.75, -1.25, 1.75, -1.25, 0.62, mc, ml); mur(mb, -1.75, -1.25, -1.75, 1.25, 0.62, mc, ml); mur(mb, 1.75, -1.25, 1.75, 1.25, 0.62, mc, ml);
    mur(mb, -1.75, 1.25, -0.98, 1.25, 0.62, mc, ml); mur(mb, -0.42, 1.25, 1.75, 1.25, 0.62, mc, ml);
    // Muren och rundlarna från 1536; vallgraven och porthuset med vindbrygga först 1541–1547 (sv. Wikipedia, Tre Kronor, läst 2026-11-29)
    if (tegel) { for (const [x, z] of [[-1.75, -1.25], [1.75, -1.25], [-1.75, 1.25], [1.75, 1.25]]) runt(mb, x, z, 0.3, 0.78, TEGEL, TEGELL, 'kon'); if (Y >= 1541) fyr(mb, -1.28, 1.42, 0.52, 1.05, TEGEL, TEGELL); }          // porthuset vid portöppningen (öppningen själv står fri, så att man kan gå in och ut: Johannes 2026-11-29, figurerna ska gå på vägarna)
    else { for (const [x, z] of [[-1.75, -1.25], [1.75, -1.25], [-1.75, 1.25], [1.75, 1.25]]) fyr(mb, x, z, 0.42, 0.9, STEN, STENL); }          // porten i södra muren står öppen
    // högborgens längor kring en trång gård
    const j3 = Y >= 1575;          // Johan III:s renässansgavlar
    langa(mb, 0.15, -0.82, 2.9, 1.15, 0.6, STEN, STENL, TAK, { trapp: j3 });
    langa(mb, -1.22, -0.05, 1.3, 1.0, 0.56, STEN, STENL, TAK, { rot: 1, trapp: j3 });
    langa(mb, 1.35, -0.1, 1.2, 1.05, 0.56, STEN, STENL, TAK, { rot: 1, trapp: j3 });
    langa(mb, 0.55, 0.62, 1.4, 0.72, 0.42, STEN, STENL, TAK, {});
    if (Y >= 1556) fyr(mb, 1.38, 0.62, 0.56, 1.6, STEN, STENL, Y >= 1575 ? KOPPAR : TAK, Y >= 1575 ? 0.55 : 0);          // sydöstra tornet
    if (j3) { mb.cyl(0.95, 1.15 + 0.3, -0.82, 0.1, 0.09, 0.28, 6, STEN); mb.cone(0.95, 1.73, -0.82, 0.13, 0.5, 6, KOPPAR, { low: KOPPARL }); }          // takryttare på norra längan
    // kärntornet
    const x = 0.05, z = -0.12, r = 0.58, h = Y < 1544 ? 2.0 : Y < 1585 ? 2.5 : 2.95;
    mb.cyl(x, 0, z, r, r * 0.94, h, 14, '#b0a899', { low: STENL });
    for (let y = 0.45; y < h - 0.2; y += 0.42) { fon(mb, x, y, z + r * 0.96 + 0.004, 0.05, 0.09); fon(mb, x + r * 0.55, y + 0.1, z + r * 0.78, 0.04, 0.08); }
    mb.cyl(x, h, z, r * 1.08, r * 1.08, 0.14, 14, '#b0a899', { low: '#8a8479' });
    let top;
    if (Y < 1588) { mb.cone(x, h + 0.14, z, r * 1.08, 0.8, 14, TAK, { low: TAKL }); top = h + 0.9; }
    else {
      // lanternin, huv och den höga spiran med de tre kronorna
      mb.cone(x, h + 0.14, z, r * 1.08, 0.42, 14, KOPPAR, { low: KOPPARL });
      mb.cyl(x, h + 0.42, z, 0.24, 0.22, 0.42, 8, '#b0a899', { low: STENL }); for (let k = 0; k < 4; k++) { const a = k / 4 * 6.283 + 0.4; fon(mb, x + Math.cos(a) * 0.235, h + 0.52, z + Math.sin(a) * 0.235, 0.05, 0.14); }
      mb.blob(x, h + 0.86, z, 0.28, 0.2, 0.28, KOPPAR, { top: KOPPARR, low: KOPPARL, snow: 0.6 });
      mb.cone(x, h + 0.95, z, 0.1, 1.5, 8, KOPPAR, { low: KOPPARL, snowTip: 0 });
      krona(mb, x, h + 1.08, z, 0.17); krona(mb, x, h + 1.42, z, 0.14); krona(mb, x, h + 1.74, z, 0.115);
      top = h + 2.45;
    }
    K._flagga = [x + r * 0.85, h + 0.35, z + 0.1];          // fanan på kärntornets krön
    return top;
  }

  // =====================================================================================
  // Kalmar slott. En medeltida borg med längor kring en gård och ett kärntorn i mitten: kastalen från Knut Erikssons tid, "ett runt
  // befästningstorn", som blev kärntorn när Magnus Ladulås byggde borgen runt den på 1280-talet. Från 1535 byggdes runda hörntorn
  // (rondeller) på udden. Kärntornet revs när Johan III byggde nya längor, och de andra tornen fick då renässanshuvar (sv. Wikipedia,
  // Kalmar slott, läst 2026-11-29). Året står inte; 1575 är när Dominicus Pahr tar över bygget efter sin bror.
  function kalmar(mb, Y) {
    const ren = Y >= 1575, c = KALK, lo = KALKL;
    // längorna kring borggården
    langa(mb, 0, -0.82, 2.0, 1.0, 0.5, c, lo, TAK, { trapp: ren });
    langa(mb, -0.84, 0.02, 1.2, 0.9, 0.46, c, lo, TAK, { rot: 1 });
    langa(mb, 0.84, 0.02, 1.2, 0.95, 0.46, c, lo, TAK, { rot: 1 });
    langa(mb, 0.2, 0.84, 1.4, 0.82, 0.44, c, lo, TAK, { trapp: ren });
    // porttornet framtill, med spira efter ombyggnaden
    fyr(mb, -0.62, 0.95, 0.46, 1.25, c, lo, ren ? KOPPAR : TAK, ren ? 0.75 : 0); port(mb, -0.62, 1.185, 0.2, 0.32);
    // hörnen: medeltida fyrkantiga torn, som byts mot runda rondeller ett i taget från 1535
    const H = [[-1.12, 1.12], [1.12, 1.12], [1.12, -1.12], [-1.12, -1.12]], runda = Y < 1535 ? 0 : Y < 1545 ? 2 : Y < 1555 ? 3 : 4;
    H.forEach(([x, z], k) => { if (k < runda) runt(mb, x, z, 0.46, 1.0, c, lo, ren ? 'huv' : 'kon'); else fyr(mb, x, z, 0.46, 1.2, c, lo); });
    mur(mb, -1.12, 1.12, 1.12, 1.12, 0.55, c, lo); mur(mb, -1.12, -1.12, 1.12, -1.12, 0.55, c, lo); mur(mb, -1.12, -1.12, -1.12, 1.12, 0.55, c, lo); mur(mb, 1.12, -1.12, 1.12, 1.12, 0.55, c, lo);
    // kärntornet i mitten, runt, rivet under Johan III
    if (!ren) runt(mb, 0.05, 0.0, 0.36, 1.95, c, lo, 'kon');
    K._flagga = ren ? [1.12, 1.6, 1.12] : [0.05, 2.35, 0.0];
    return ren ? 1.7 : 2.4;
  }

  // =====================================================================================
  // Uppsala domkyrka: rikets största kyrka, i tegel. Långhus med sidoskepp, tvärskepp, ett högt kor med omgång i öster och två torn i väster.
  // Tornen var inte färdigbyggda när reformationen tog pengarna och fick sina höga spiror först 1614–1619; på 1500-talet hade de låga tak.
  function uppsalaDom(mb, Y, s) {
    const c = '#a5523c', lo = TEGELL, tak = KOPPAR, r = '#687a76';
    mb.push().scale(s || 1).move(-0.15, 0, 0);
    langa(mb, -0.3, 0, 2.4, 1.35, 0.95, c, lo, tak, { th: 0.85, ridge: r, fon: false });
    for (const sz of [-0.64, 0.64]) { mb.box(-0.3, 0, sz, 2.3, 0.7, 0.36, '#964733', { low: '#6e3223', noTop: true }); mb.quad([-1.45, 0.7, sz + Math.sign(sz) * 0.19], [0.85, 0.7, sz + Math.sign(sz) * 0.19], [0.85, 1.05, sz - Math.sign(sz) * 0.18], [-1.45, 1.05, sz - Math.sign(sz) * 0.18], tak, r, 1); }
    for (let k = 0; k < 5; k++) { const x = -1.3 + k * 0.48; for (const sz of [-0.85, 0.85]) mb.box(x, 0, sz, 0.1, 0.78, 0.1, '#8a4230', { low: '#663022' }); fon(mb, x + 0.24, 0.18, 0.825, 0.06, 0.32); fon(mb, x + 0.24, 0.85, 0.48, 0.06, 0.3); }
    langa(mb, 1.05, 0, 2.2, 1.35, 0.56, c, lo, tak, { rot: 1, th: 0.6, ridge: r, fon: false }); fon(mb, 1.05, 0.5, 1.105, 0.12, 0.55);          // tvärskeppet med sitt stora gavelfönster
    langa(mb, 1.7, 0, 0.8, 1.3, 0.86, c, lo, tak, { th: 0.8, ridge: r, fon: false });
    mb.cyl(2.12, 0, 0, 0.66, 0.64, 0.72, 10, '#964733', { low: '#6e3223' }); mb.cone(2.12, 0.72, 0, 0.7, 0.38, 10, tak, { low: KOPPARL });          // koromgången
    mb.cyl(2.12, 0, 0, 0.43, 0.43, 1.3, 8, c, { low: lo }); mb.cone(2.12, 1.3, 0, 0.47, 0.72, 8, tak, { low: KOPPARL });          // koret
    mb.cyl(1.05, 1.35 + 0.55, 0, 0.09, 0.08, 0.3, 6, c); mb.cone(1.05, 2.2, 0, 0.12, 0.6, 6, tak, { low: KOPPARL });          // takryttaren över korsmitten
    // västtornen
    const th = 2.6;
    mb.box(-1.82, 0, 0, 0.6, 1.5, 0.5, '#a95740', { low: lo, noTop: true }); mb.gable(-1.82, 1.5, 0, 0.6, 0.3, 0.5, tak, { gable: '#a95740' });          // mellanbyggnaden med porten
    for (const z of [-0.46, 0.46]) {
      mb.box(-1.82, 0, z, 0.6, th, 0.6, '#a95740', { low: lo, noTop: true }); fon(mb, -1.82, th * 0.62, z + 0.305, 0.08, 0.2); if (z > 0) klockor(mb, -1.82, th * 0.8, z + 0.3, 0.6); else fon(mb, -1.82, th * 0.82, z + 0.305, 0.07, 0.14);
      for (const sx of [-0.27, 0.27]) mb.box(-1.82 + sx, 0, z + 0.27, 0.08, th * 0.7, 0.08, '#8a4230', { low: '#663022' });          // strävpelare i hörnen
      if (Y < 1614) { mb.hip(-1.82, th, z, 0.62, 0.62, 0.62, tak, 0.04); mb.cone(-1.82, th + 0.55, z, 0.05, 0.3, 4, tak); }
      else { mb.hip(-1.82, th, z, 0.68, 0.2, 0.68, tak, 0.04); mb.cyl(-1.82, th + 0.18, z, 0.2, 0.18, 0.3, 8, tak); mb.cone(-1.82, th + 0.48, z, 0.22, 1.9, 8, tak, { low: KOPPARL }); }
    }
    port(mb, -1.82, 0.762, 0.2, 0.42);
    mb.pop();
    return th + (Y < 1614 ? 0.4 : 2.4);
  }

  // =====================================================================================
  // Kyrkor med torn i väster: långhus, kor i öster och ett västtorn med spira. Används för domkyrkorna och de stora stadskyrkorna.
  // o: L längd, H murhöjd, D bredd, c färg, tw/th tornets bredd och höjd, sp spirans höjd (0 = tälttak), horn = fyra småtorn kring spiran,
  // apsis = runt kor, kor = rakt kor, dyrk = takryttare, strav = strävpelare, platt = tornet slutar platt med en låg huv.
  function tornkyrka(mb, o) {
    const c = o.c || TEGEL, lo = o.lo || TEGELL, tak = o.tak || KOPPAR, L = o.L || 2.2, H = o.H || 1.05, D = o.D || 0.95, tx = -L / 2 - (o.tw || 0.62) / 2 + 0.02;
    langa(mb, 0, 0, L, H, D, c, lo, tak, { th: o.tH || D * 0.85, ridge: tak === KOPPAR ? KOPPARR : tak, fon: false });
    for (let k = 0; k < Math.floor(L / 0.45); k++) { const x = -L / 2 + 0.3 + k * 0.45; fon(mb, x, H * 0.25, D / 2 + 0.005, 0.07, H * 0.45); if (o.strav !== false) mb.box(x + 0.22, 0, D / 2 + 0.04, 0.08, H * 0.75, 0.08, c, { low: lo }); }
    if (o.apsis) { mb.cyl(L / 2, 0, 0, D * 0.46, D * 0.46, H * 0.95, 8, c, { low: lo }); mb.cone(L / 2, H * 0.95, 0, D * 0.5, D * 0.6, 8, tak, { low: KOPPARL }); }
    else if (o.kor !== false) langa(mb, L / 2 + 0.35, 0, 0.7, H * 0.85, D * 0.7, c, lo, tak, { th: D * 0.6, fon: false });
    if (o.ryttare) { mb.cyl(L * 0.15, H + D * 0.8, 0, 0.08, 0.07, 0.22, 6, c); mb.cone(L * 0.15, H + D * 0.8 + 0.2, 0, 0.11, 0.55, 6, tak, { low: KOPPARL }); }
    const tw = o.tw || 0.62, th = o.th || 2.0;
    mb.box(tx, 0, 0, tw, th, tw, c, { low: lo, noTop: true }); port(mb, tx, tw / 2 + 0.005, 0.2, 0.42);
    fon(mb, tx, th * 0.55, tw / 2 + 0.005, 0.07, 0.17);
    if (o.klockor !== false) klockor(mb, tx, th - 0.44, tw / 2, tw);          // ljudgluggen åt söder med klockorna (js/klockor.js)
    else fon(mb, tx, th * 0.78, tw / 2 + 0.005, 0.07, 0.17);
    if (o.platt) { mb.box(tx, th, 0, tw + 0.06, 0.08, tw + 0.06, c, { low: lo }); mb.hip(tx, th + 0.08, 0, tw * 0.6, 0.25, tw * 0.6, tak, 0.02); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) mb.cone(tx + a * tw * 0.42, th + 0.08, b * tw * 0.42, 0.06, 0.35, 5, tak); }
    else if (o.sp) {
      mb.hip(tx, th, 0, tw, tw * 0.22, tw, tak, 0.04); mb.cone(tx, th + tw * 0.18, 0, tw * 0.36, o.sp, 8, tak, { low: KOPPARL });
      if (o.horn) for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) mb.cone(tx + a * tw * 0.4, th, b * tw * 0.4, 0.08, o.sp * 0.3, 6, tak, { low: KOPPARL });
    } else mb.hip(tx, th, 0, tw, tw * 0.9, tw, tak, 0.05);
    return th + (o.sp || 0.6);
  }
  // Ljudgluggen i ett torn med en stor och en liten klocka: x mitt på tornet, y0 gluggens underkant, z tornets sydvägg, w tornets bredd.
  function klockor(mb, x, y0, z, w) {
    const gw = Math.min(0.42, w * 0.62), r = gw * 0.25;
    mb.quad([x - gw / 2, y0, z + 0.006], [x + gw / 2, y0, z + 0.006], [x + gw / 2, y0 + 0.28, z + 0.006], [x - gw / 2, y0 + 0.28, z + 0.006], '#1e1814', null, 0);
    if (mb.klocka) { mb.klocka(x - gw * 0.22, y0 + 0.26, z + 0.025, r, true); mb.klocka(x + gw * 0.27, y0 + 0.26, z + 0.025, r * 0.7); }
  }
  const medSkala = f => (mb, Y, s) => { mb.push().scale(s || 1); const h = f(mb, Y); mb.pop(); return h * (s || 1); };

  // Västerås domkyrka: bred hallkyrka (fem skepp från 1517), halvrund absid och ett västtorn från omkring 1420 med hög medeltida spira.
  const vasterasDom = medSkala((mb, Y) => tornkyrka(mb, { L: 2.3, H: 1.0, D: 1.35, tH: 0.95, apsis: 1, tw: 0.7, th: 2.15, sp: 1.9 }));
  // Storkyrkan (S:t Nikolai) i Stockholm: stadens kyrka i tegel med hög spira, så som den syns på Vädersolstavlan 1535.
  // Kungen lät riva det polygonala koret av försvarsskäl (sv. Wikipedia, Storkyrkan), när slottets nya mur byggdes från 1536
  // ("ett av Storkyrkans kor", sv. Wikipedia, Tre Kronor). Före det ett mångkantigt kor i öster, efter det en rak östvägg.
  const storkyrkan = medSkala((mb, Y) => tornkyrka(mb, Object.assign({ L: 2.0, H: 1.0, D: 1.05, tw: 0.6, th: 1.85, sp: 1.6 }, Y < 1536 ? { apsis: 1 } : { kor: false })));
  // Åbo domkyrka: tegelkyrka med ett västtorn, en hög spira och fyra små hörntorn kring den (troligen den senmedeltida formen).
  const aboDom = medSkala((mb, Y) => tornkyrka(mb, { L: 2.2, H: 1.1, D: 1.0, tw: 0.7, th: 2.0, sp: 1.45, horn: 1, ryttare: 1 }));
  // Strängnäs domkyrka: västtornet murat 1424–1444 och höjt efter branden 1473, ett av rikets högsta, och ett gemensamt tak över hela
  // kyrkan. Hur tornet slutade före huven 1739–1745 står inte (sv. Wikipedia), så det får ett lågt tälttak i stället för en gissad spira.
  const strangnasDom = medSkala((mb, Y) => tornkyrka(mb, { L: 2.1, H: 1.05, D: 1.1, tw: 0.72, th: 2.4, ryttare: 1 }));
  // Linköpings domkyrka: lång katedral i kalksten, färdig i början av 1500-talet. Dagens västtorn är från 1747–1758 och det
  // medeltida tornets form står inte (sv. Wikipedia), så ett lågt tälttak i stället för en spira.
  const linkopingDom = medSkala((mb, Y) => tornkyrka(mb, { L: 2.4, H: 1.1, D: 1.0, c: '#c9c2b0', lo: KALKL, tw: 0.66, th: 1.9, kor: true }));
  // Mariakyrkan i Danzig: världens största tegelkyrka, en jättelik hallkyrka med ett tungt torn som slutar platt.
  const danzigDom = medSkala((mb, Y) => tornkyrka(mb, { L: 2.6, H: 1.35, D: 1.4, tH: 1.0, tw: 0.95, th: 2.5, platt: 1, kor: true, tak: '#a04a30' }));

  // Mora kyrka: stenkyrka med sin huvudform från 1480-talet. Tornet med sin höga spira byggdes 1581 och täckte då den ornamenterade
  // västfasaden i tegel (sv. Wikipedia, Mora kyrka); före det syns tegelgaveln i väster. Att väggarna var vita är en gissning (dagens puts är från 1895).
  function moraKyrka(mb, Y) {
    if (Y >= 1581) return tornkyrka(mb, { L: 1.4, H: 0.78, D: 0.85, c: VIT, lo: VITL, tak: TAK, tw: 0.46, th: 1.35, sp: 1.25, strav: false });
    langa(mb, 0, 0, 1.5, 0.78, 0.85, VIT, VITL, TAK, { th: 0.75, fon: false }); langa(mb, 0.98, 0, 0.56, 0.6, 0.58, VIT, VITL, TAK, { th: 0.5, fon: false });
    mb.box(-0.765, 0, 0, 0.03, 0.78, 0.86, TEGEL, { low: TEGELL }); mb.tri([-0.782, 0.78, -0.43], [-0.782, 0.78, 0.43], [-0.782, 1.53, 0], TEGEL, 0); mb.tri([-0.782, 0.78, 0.43], [-0.782, 0.78, -0.43], [-0.782, 1.53, 0], TEGEL, 0);          // västgaveln i tegel
    port(mb, -0.3, 0.43, 0.16, 0.34); fon(mb, 0.2, 0.32, 0.43, 0.06, 0.2); return 1.6;
  }
  // Leksands kyrka: "Omkring 1425–1450 försågs kyrkan med ett högt torn, Dalarnas första" (sv. Wikipedia, Leksands kyrka, läst 2026-11-29).
  // Tornets form och väggarnas yta står inte: vitkalkad sten som spelets andra sockenkyrkor och ett lågt tälttak i stället för en gissad spira.
  // 1573 rasade tornet i en storm och "fick återuppbyggas" (året står inte), 1627 brann det och klockorna flyttades till en klockstapel
  // (färdig 1630); "En ny tornspira byggdes 1641". Spelet visar tornet med tälttak fram till 1641 och spiran därefter.
  const leksandKyrka = medSkala((mb, Y) => tornkyrka(mb, { L: 1.35, H: 0.78, D: 0.85, c: VIT, lo: VITL, tak: TAK, tw: 0.5, th: 1.8, sp: Y >= 1641 ? 1.5 : 0, strav: false }));
  // Hedemora kyrka (sent 1200- eller tidigt 1300-tal): "Kyrktornet med tillhörande vapenhus började byggdes år 1523 i kyrkans västra ände",
  // och "Tidigare låg kyrkans ingång i söder"; "År 1621 kröntes tornet av en hög spira" (sv. Wikipedia, Hedemora kyrka, läst 2026-11-29).
  // När tornet var färdigt och hur det slutade före 1621 står inte: från 1523 ett torn med lågt tälttak. Före 1523 en kyrka utan torn med
  // porten i söder; var klockorna hängde då står inte, så den har inga.
  const hedemoraKyrka = medSkala((mb, Y) => {
    if (Y >= 1523) return tornkyrka(mb, { L: 1.4, H: 0.8, D: 0.85, c: VIT, lo: VITL, tak: TAK, tw: 0.48, th: 1.5, sp: Y >= 1621 ? 1.3 : 0, strav: false });
    langa(mb, 0, 0, 1.5, 0.8, 0.85, VIT, VITL, TAK, { th: 0.75, fon: false }); langa(mb, 0.98, 0, 0.56, 0.62, 0.6, VIT, VITL, TAK, { th: 0.5, fon: false });
    port(mb, -0.3, 0.43, 0.16, 0.34); fon(mb, 0.2, 0.32, 0.43, 0.06, 0.2); return 1.6;
  });
  // S:t Nicolai i Nyköping: "I början av 1400-talet vidgades kyrkan med sidoskepp på ömse sidor om långhuset, och samtidigt uppfördes ett nytt
  // västtorn, det som ännu finnes kvar"; "På 1630-talet fick tornet en ny spira" (sv. Wikipedia, Sankt Nicolai kyrka, Nyköping, läst 2026-11-29).
  // Hur tornet slutade före 1630-talet står inte: lågt tälttak. Bred kyrka för sidoskeppen.
  const nykopingKyrka = medSkala((mb, Y) => tornkyrka(mb, { L: 1.5, H: 0.85, D: 1.05, c: VIT, lo: VITL, tak: TAK, tw: 0.52, th: 1.7, sp: Y >= 1630 ? 1.4 : 0, strav: false }));
  // Kyrkor med eget klocktorn: där ritar bygge.js ingen klockstapel bredvid (Mora fick sin klockstapel först 1672, när tornet brunnit).
  const TORN = { leksand: () => true, nykoping: () => true, hedemora: Y => Y >= 1523, mora: Y => Y >= 1581 };
  // Vadstena klosterkyrka (Blåkyrkan): lång hallkyrka av kalksten från trakten, utan torn, med ett ursprungligen mycket högrest tak
  // (sänkt 1781–1786; takryttaren kom först 1892–1898, så den är inte med). Rödtornet, tegeltornet med trappgavlar från 1400-talet,
  // var stadskyrkan S:t Pers torn; kyrkan revs 1829 och tornet blev kvar (sv. Wikipedia, Vadstena klosterkyrka, läst 2026-11-29).
  // S:t Pers kyrkas utseende står inte, så den är ett enkelt långhus öster om tornet.
  function blakyrkan(mb, Y) {
    const c = '#a3abb0', lo = '#6e767c';
    langa(mb, -0.25, 0, 2.5, 0.95, 1.0, c, lo, TAK, { th: 1.25, fon: false });
    for (let k = 0; k < 5; k++) { const x = -1.3 + 0.25 + k * 0.48; fon(mb, x + 0.1, 0.22, 0.505, 0.08, 0.5); mb.box(x - 0.13, 0, 0.53, 0.09, 0.8, 0.07, c, { low: lo }); }
    port(mb, -1.0, 0.505, 0.18, 0.4);
    // S:t Pers kyrka med Rödtornet i väster, söder om klosterkyrkan
    mb.push().move(-1.2, 0, 1.3); mb.box(0, 0, 0, 0.42, 1.55, 0.42, TEGEL, { low: TEGELL, noTop: true }); fon(mb, 0, 0.95, 0.215, 0.05); klockor(mb, 0, 1.12, 0.21, 0.42);          // klockorna hängde i Rödtornet (docs/kanda.md)
    mb.gable(0, 1.55, 0, 0.42, 0.32, 0.42, TAK, { gable: TEGEL }); for (const s of [-1, 1]) trapp(mb, s * 0.21, 1.55, 0.42, 0.32, TEGEL); mb.pop();          // Rödtornet med trappgavlar
    langa(mb, -0.45, 1.3, 1.1, 0.62, 0.55, '#b4ad9e', STENL, TAK, { th: 0.5, fon: false }); port(mb, -0.6, 1.58, 0.14, 0.3);
    return 2.4;
  }

  // ---- slott och borgar ----
  // Stäket: ärkebiskopens borg vid Mälarens inlopp, med ett högt fyrkantigt kärntorn innanför ringmuren. Riven 1517–1518.
  function staket(mb, Y) {
    mur(mb, -1.1, 0.85, 1.1, 0.85, 0.55, STEN, STENL); mur(mb, -1.1, -0.85, 1.1, -0.85, 0.55, STEN, STENL); mur(mb, -1.1, -0.85, -1.1, 0.85, 0.55, STEN, STENL); mur(mb, 1.1, -0.85, 1.1, 0.85, 0.55, STEN, STENL);
    port(mb, 0.35, 0.935, 0.28, 0.36);
    fyr(mb, -0.35, -0.2, 0.75, 1.95, '#a39c90', STENL);
    langa(mb, 0.55, -0.35, 0.9, 0.75, 0.55, TEGEL, TEGELL, TAK, { rot: 1, trapp: 1 });
    runt(mb, 1.1, 0.85, 0.28, 0.85, STEN, STENL, 'kon'); runt(mb, -1.1, -0.85, 0.26, 0.8, STEN, STENL, 'kon');
    K._flagga = [-0.35, 2.4, -0.2]; return 2.7;
  }
  // Västerås slott: medeltida borg vid Svartåns mynning med ett fyrkantigt kärntorn i fyra våningar. Gustav Vasa byggde på längorna 1540–1544.
  function vasterasSlott(mb, Y) {
    const hog = Y >= 1544;
    langa(mb, 0.72, 0.05, 1.5, hog ? 1.15 : 0.85, 0.5, STEN, STENL, TAK, { rot: 1, trapp: Y >= 1575 });
    langa(mb, -0.72, 0.05, 1.4, hog ? 1.0 : 0.8, 0.48, STEN, STENL, TAK, { rot: 1 });
    langa(mb, 0, -0.6, 1.0, 0.75, 0.42, STEN, STENL, TAK, {});
    mur(mb, -0.95, 0.85, 0.95, 0.85, 0.5, STEN, STENL); port(mb, 0, 0.935, 0.26, 0.36);
    fyr(mb, 0.72, -0.68, 0.66, 2.0, '#b0a899', STENL);          // kärntornet i nordöstra hörnet
    K._flagga = [0.72, 2.55, -0.68]; return 2.6;
  }
  // Uppsala: före slottet den gamla "Uppsala gård", som stod kvar till 1567; hur den såg ut står inte (sv. Wikipedia, Uppsala slott),
  // så en låg gård utan torn. Gustav Vasa började bygga slottet på åsen 1549 som en befästning; Johan III byggde om det till palats efter branden 1572.
  function uppsalaSlott(mb, Y) {
    if (Y < 1549) { langa(mb, 0, -0.1, 1.7, 0.75, 0.6, STEN, STENL, TAK, {}); langa(mb, -0.75, 0.45, 0.8, 0.6, 0.45, STEN, STENL, TAK, { rot: 1 }); K._flagga = [0.6, 1.25, -0.1]; return 1.2; }
    const pal = Y >= 1572;
    langa(mb, 0, -0.15, 2.3, pal ? 1.25 : 1.05, 0.7, TEGEL, TEGELL, TAK, { trapp: pal });
    runt(mb, -1.25, 0, 0.55, 1.15, TEGEL, TEGELL, pal ? 'huv' : 'kon'); runt(mb, 1.25, 0, 0.55, 1.15, TEGEL, TEGELL, pal ? 'huv' : 'kon');
    if (Y < 1567) { mb.box(0.3, 1.05, -0.15, 0.04, 0.4, 0.04, '#b9935f'); }
    K._flagga = [-1.25, 1.75, 0]; return 1.9;
  }
  // Åbo slott: lång gråstensborg vid Aura ås mynning, huvudborg med förborg. Hertig Johan byggde om det i renässans 1556–1563.
  function aboSlott(mb, Y) {
    const ren = Y >= 1556, c = '#b4ad9e';
    langa(mb, 0.1, -0.2, 2.2, ren ? 1.35 : 1.05, 0.8, c, STENL, TAK, { trapp: ren });
    fyr(mb, -1.15, -0.2, 0.62, ren ? 1.95 : 1.7, c, STENL, TAK, ren ? 0.6 : 0); fyr(mb, 1.15, -0.25, 0.55, 1.6, c, STENL);
    mur(mb, -1.2, 0.85, 1.2, 0.85, 0.45, c, STENL); mur(mb, -1.2, 0.85, -1.2, 0.15, 0.45, c, STENL); mur(mb, 1.2, 0.85, 1.2, 0.15, 0.45, c, STENL); port(mb, 0.4, 0.935, 0.24, 0.32);
    K._flagga = [-1.15, 2.35, -0.2]; return 2.4;
  }
  // Nyköpingshus: rektangulär borg med förborgar och Kungstornet. Sten Sture förstörde utanverken 1516. Efter ett danskt krigshot 1544
  // lät Gustav Vasa förstärka borgen; arbetet började omkring 1547 med Kanonrondellen i nordöstra hörnet. Hertig Karl började bygga om
  // den till renässanspalats 1574 (Riksantikvarieämbetet, arkeologisk rapport om Gustav Vasas kanonrondell, efter Bergman 1992).
  function nykopingshus(mb, Y) {
    const ren = Y >= 1574;
    langa(mb, 0, -0.55, 2.0, ren ? 1.15 : 0.9, 0.55, ren ? VIT : STEN, ren ? VITL : STENL, TAK, { trapp: ren });
    langa(mb, -0.8, 0.15, 1.0, 0.8, 0.45, STEN, STENL, TAK, { rot: 1 });
    fyr(mb, 0.75, 0.2, 0.62, 1.7, STEN, STENL, TAK, ren ? 0.5 : 0);          // Kungstornet
    if (Y >= 1547) runt(mb, 1.2, -0.75, 0.5, 0.85, STEN, STENL, 'platt');          // Kanonrondellen i nordöstra hörnet
    mur(mb, -1.05, 0.85, 1.1, 0.85, 0.45, STEN, STENL); port(mb, 0.2, 0.935, 0.24, 0.32);
    K._flagga = [0.75, 2.15, 0.2]; return 2.2;
  }
  // Stegeborg: borg på en ö vid Slätbaken. Ett fyrkantigt tegeltorn från 1200-talet och ett runt torn från slutet av 1400-talet,
  // som Johan III lät höja när han byggde om borgen 1578–1590.
  function stegeborg(mb, Y) {
    const j3 = Y >= 1578;
    langa(mb, -0.1, -0.5, 1.6, 0.85, 0.5, STEN, STENL, TAK, { trapp: j3 }); langa(mb, -0.1, 0.55, 1.4, 0.75, 0.45, STEN, STENL, TAK, {});
    fyr(mb, 0.85, 0.5, 0.6, 1.55, TEGEL, TEGELL);
    runt(mb, -1.0, 0, 0.45, j3 ? 1.6 : 1.15, STEN, STENL, j3 ? 'huv' : 'kon');
    K._flagga = [0.85, 1.95, 0.5]; return 2.1;
  }
  // Borgholm på Öland: en kastal i en ringmur (kastalens form står inte; här rund). "Under krigen mellan Sverige och Danmark förstördes
  // slottet i början av 1500-talet och upprustades inte förrän under Johan III:s regeringstid" (sv. Wikipedia, belägrat 18 veckor 1510):
  // från 1510 en skadad borg med rasad mur och tak som har brunnit. Från 1572 en av rikets första bastionsfästningar.
  function borgholm(mb, Y) {
    if (Y < 1572) {
      const skadad = Y >= 1510;
      for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283, b = (k + 1) / 10 * 6.283; if (k === 3 || (skadad && (k === 6 || k === 8))) continue; mur(mb, Math.cos(a) * 1.0, Math.sin(a) * 0.85, Math.cos(b) * 1.0, Math.sin(b) * 0.85, skadad ? (k % 3 ? 0.36 : 0.22) : (k % 3 ? 0.5 : 0.35), STEN, STENL); }
      if (skadad) { mb.cyl(-0.15, 0, -0.1, 0.45, 0.43, 0.95, 12, STEN, { low: STENL, cap: '#6a655d' }); mb.box(0.45, 0, -0.35, 0.42, 0.42, 0.7, STEN, { low: STENL, top: '#5a554d' }); for (let k = 0; k < 5; k++) mb.blob(0.9 + (k % 2) * 0.2, 0.03, -0.6 + k * 0.28, 0.12, 0.07, 0.1, STEN, { low: STENL }); K._flagga = null; return 1.1; }
      runt(mb, -0.15, -0.1, 0.45, 1.25, STEN, STENL, 'platt'); langa(mb, 0.45, -0.35, 0.7, 0.55, 0.42, STEN, STENL, TAK, { rot: 1 });
      K._flagga = [-0.15, 1.6, -0.1]; return 1.5;
    }
    const c = '#b8b09f';
    langa(mb, 0, -0.65, 1.7, 1.15, 0.45, c, STENL, TAK, {}); langa(mb, 0, 0.65, 1.7, 1.05, 0.45, c, STENL, TAK, {});
    langa(mb, -0.75, 0, 0.85, 1.1, 0.42, c, STENL, TAK, { rot: 1 }); langa(mb, 0.75, 0, 0.85, 1.1, 0.42, c, STENL, TAK, { rot: 1 });
    port(mb, 0, 0.88, 0.22, 0.4);
    for (const [x, z] of [[-1.0, -0.88], [1.0, -0.88], [-1.0, 0.88], [1.0, 0.88]]) { mb.push().move(x, 0, z).rotY(Math.PI / 4); mb.box(0, 0, 0, 0.62, 0.7, 0.62, c, { low: STENL }); mb.pop(); }          // bastionerna
    K._flagga = [0, 1.75, -0.65]; return 1.8;
  }
  // Örebro slott: på medeltiden en U-formad borg, "tre trevåningars byggnadslängor åt söder, väster och åt norr", med kärntornet i det
  // sydvästra hörnet, inom en sju meter hög ringmur av gråsten (sv. Wikipedia, Örebro slott). Gården öppen mot öster, där muren går.
  // Hertig Karl byggde om det från 1573: fyra längor i fyrkant, vitkalkade, med låga runda hörntorn.
  function orebro(mb, Y) {
    if (Y < 1573) {
      langa(mb, 0, -0.7, 1.8, 0.95, 0.48, STEN, STENL, TAK, {}); langa(mb, -0.75, -0.05, 0.85, 0.9, 0.45, STEN, STENL, TAK, { rot: 1 }); langa(mb, 0.3, 0.7, 1.2, 0.9, 0.45, STEN, STENL, TAK, {});
      fyr(mb, -0.75, 0.72, 0.6, 1.8, STEN, STENL);
      mur(mb, 1.05, -0.95, 1.05, 0.95, 0.55, STEN, STENL); mb.push().move(1.05, 0, 0).rotY(Math.PI / 2); port(mb, 0, 0.085, 0.24, 0.36); mb.pop();
      K._flagga = [-0.75, 2.2, 0.72]; return 2.3;
    }
    langa(mb, 0, -0.72, 1.9, 1.3, 0.48, VIT, VITL, TAK, { trapp: 1 }); langa(mb, 0, 0.72, 1.9, 1.2, 0.46, VIT, VITL, TAK, { trapp: 1 });
    langa(mb, -0.75, 0, 1.0, 1.2, 0.44, VIT, VITL, TAK, { rot: 1 }); langa(mb, 0.75, 0, 1.0, 1.2, 0.44, VIT, VITL, TAK, { rot: 1 });
    port(mb, 0, 0.955, 0.22, 0.42);
    for (const [x, z] of [[-1.0, -0.95], [1.0, -0.95], [-1.0, 0.95], [1.0, 0.95]]) runt(mb, x, z, 0.4, 0.7, STEN, STENL, 'platt');
    K._flagga = [0, 2.0, -0.72]; return 2.0;
  }
  // Viborgs slott: på en holme i viken. S:t Olofs torn reser sig högt över resten, fyrkantigt nedtill och åttakantigt upptill.
  function viborg(mb, Y) {
    const c = '#e2dccd', lo = '#a39c90';
    mb.box(-0.2, 0, -0.2, 0.8, 1.5, 0.8, c, { low: lo, noTop: true }); fon(mb, -0.2, 0.9, 0.205, 0.06, 0.12);
    mb.cyl(-0.2, 1.5, -0.2, 0.42, 0.38, 1.05, 8, c, { low: lo }); fon(mb, -0.2, 1.9, 0.18, 0.05, 0.12);
    mb.cyl(-0.2, 2.55, -0.2, 0.44, 0.44, 0.08, 8, c, { low: lo }); mb.cone(-0.2, 2.63, -0.2, 0.45, 0.75, 8, TAK, { low: TAKL });
    langa(mb, 0.65, -0.1, 1.1, 1.0, 0.6, '#d8d1c0', lo, TAK, { rot: 1 });
    mur(mb, -1.2, 0.85, 1.0, 0.9, 0.55, c, lo); mur(mb, -1.2, -0.85, 1.0, -0.75, 0.55, c, lo); mur(mb, -1.2, -0.85, -1.2, 0.85, 0.55, c, lo); mur(mb, 1.0, -0.75, 1.0, 0.9, 0.55, c, lo);
    runt(mb, 1.0, 0.9, 0.32, 0.95, c, lo, 'kon');
    K._flagga = [-0.2, 3.0, -0.2]; return 3.4;
  }
  // Reval (Domberget) och Narva (Hermanns borg): fyrkantiga ordensborgar med ett mycket högt fyrkantigt torn, Lange Hermann och Hermann.
  function ordensborg(mb, Y, hojd) {
    const c = '#b9b2a2';
    langa(mb, 0, -0.55, 1.6, 0.9, 0.5, c, STENL, TAK, {}); langa(mb, -0.6, 0.15, 0.9, 0.8, 0.45, c, STENL, TAK, { rot: 1 });
    mur(mb, -0.95, 0.85, 0.95, 0.85, 0.6, c, STENL); mur(mb, 0.95, -0.85, 0.95, 0.85, 0.6, c, STENL); port(mb, 0, 0.935, 0.24, 0.36);
    fyr(mb, 0.65, 0.5, 0.6, hojd, c, STENL);
    K._flagga = [0.65, hojd + 0.4, 0.5]; return hojd + 0.5;
  }
  // Vadstena slott: "byggdes som försvarsanläggning av kung Gustav Vasa år 1545", med vallar, vallgravar och fyra kanontorn (postejer).
  // Under utbyggnaden 1555–omkring 1563 blev det hertig Magnus palats: två våningar höga paviljonger förenade av lägre längor. Takformerna
  // på rekonstruktionsritningen "måste betraktas som fria rekonstruktioner", taket står inte, och den andra praktgaveln sattes upp 1620
  // (sv. Wikipedia, Vadstena slott): därför vanliga mörka tak, inget mittorn med spira och trappgavlar först från 1620.
  function vadstenaSlott(mb, Y) {
    const c = '#bdb4a4';
    if (Y >= 1555) {
      langa(mb, 0, 0, 2.6, 1.0, 0.75, c, STENL, TAK, { th: 0.5, trapp: Y >= 1620 });
      for (const x of [-0.9, 0.9]) { mb.box(x, 0, 0, 0.7, 1.4, 0.85, c, { low: STENL, noTop: true }); mb.hip(x, 1.4, 0, 0.72, 0.55, 0.87, TAK, 0.04); fon(mb, x, 0.8, 0.43, 0.06); fon(mb, x, 0.3, 0.43, 0.06); }
      port(mb, 0, 0.38, 0.2, 0.36);
    } else port(mb, 0, 0.99, 0.22, 0.34);          // fästningen 1545–1554: bara murarna och kanontornen (vad som stod innanför står inte)
    for (const [x, z] of [[-1.7, -0.9], [1.7, -0.9], [-1.7, 0.9], [1.7, 0.9]]) runt(mb, x, z, 0.46, 0.55, '#a8a093', STENL, 'kon');
    mur(mb, -1.7, 0.9, 1.7, 0.9, 0.42, '#a8a093', STENL); mur(mb, -1.7, -0.9, 1.7, -0.9, 0.42, '#a8a093', STENL); mur(mb, -1.7, -0.9, -1.7, 0.9, 0.42, '#a8a093', STENL); mur(mb, 1.7, -0.9, 1.7, 0.9, 0.42, '#a8a093', STENL);
    return 2.4;
  }

  // =====================================================================================
  // Fler orter (Johannes 2026-11-28: "om de är en borg eller fästning där så ska den vara markerat på något sätt, med ett kloster eller vad det nu är").
  // Varje ort på kartan med en borg, fästning, ett kloster eller en domkyrka det året. Listan med årtal står i docs/kanda.md.
  // Kyrka utan torn (klosterkyrkor): långt skepp, brant tak, takryttare.
  function hallkyrka(mb, Y, o) {
    o = o || {}; const c = o.c || STEN, lo = o.lo || STENL, tak = o.tak || TAK, L = o.L || 1.9;
    langa(mb, 0, 0, L, o.H || 0.85, o.D || 0.85, c, lo, tak, { th: o.th || 0.85, fon: false });
    for (let k = 0; k < Math.floor(L / 0.42); k++) { const x = -L / 2 + 0.25 + k * 0.42; fon(mb, x, 0.22, (o.D || 0.85) / 2 + 0.005, 0.07, 0.4); }
    mb.cyl(0, (o.H || 0.85) + (o.th || 0.85) - 0.1, 0, 0.07, 0.06, 0.2, 6, c); mb.cone(0, (o.H || 0.85) + (o.th || 0.85) + 0.08, 0, 0.1, 0.5, 6, tak, { low: TAKL });
    port(mb, -L / 2 + 0.3, (o.D || 0.85) / 2 + 0.005, 0.16, 0.36); return 2.2;
  }
  // Helsingborg: Kärnan, det höga fyrkantiga tegeltornet från 1310-talet på åsen ovanför sundet. Borgen "omgavs av en rund tegelmur på
  // ca 500 meters omkrets med 14 halvrunda försvarstorn", och i söder låg ett porttorn med vindbrygga (sv. Wikipedia, Kärnan).
  function karnan(mb, Y) {
    const N = 14, R = 1.25;
    for (let k = 0; k < N; k++) {
      const a = k / N * 6.283, b = (k + 1) / N * 6.283;
      if (k !== 3) mur(mb, Math.cos(a) * R, Math.sin(a) * R, Math.cos(b) * R, Math.sin(b) * R, 0.5, TEGEL, TEGELL);          // bit 3 (77–103°) är öppningen för porten i söder
      mb.cyl(Math.cos(a) * (R + 0.06), 0, Math.sin(a) * (R + 0.06), 0.13, 0.13, 0.62, 8, TEGEL, { low: TEGELL });
    }
    fyr(mb, 0, R * 0.97, 0.42, 0.85, TEGEL, TEGELL); port(mb, 0, R * 0.97 + 0.215, 0.18, 0.32);          // porttornet i söder
    mb.box(0, 0, -0.1, 0.85, 2.7, 0.85, '#a95740', { low: TEGELL, noTop: true }); for (const y of [0.9, 1.5, 2.1]) fon(mb, 0, y, 0.33, 0.07, 0.16);
    for (let k = 0; k < 4; k++) for (const s of [-1, 1]) { mb.box(-0.3 + k * 0.2, 2.7, -0.1 + s * 0.4, 0.1, 0.12, 0.08, '#a95740', { low: '#a95740' }); mb.box(s * 0.4, 2.7, -0.4 + k * 0.2, 0.08, 0.12, 0.1, '#a95740', { low: '#a95740' }); }
    mb.hip(0, 2.7, -0.1, 0.6, 0.35, 0.6, TAK, 0.02);
    langa(mb, 0.6, 0.35, 0.8, 0.6, 0.4, TEGEL, TEGELL, TAK, {});
    K._flagga = [0, 3.1, -0.1]; return 3.1;
  }
  // Landskrona citadell: Kristian III:s kastell från 1549, fyra längor i fyrkant med runda hörntorn och vallgrav.
  function landskrona(mb, Y) {
    langa(mb, 0, -0.6, 1.4, 1.0, 0.42, TEGEL, TEGELL, TAK, {}); langa(mb, 0, 0.6, 1.4, 0.9, 0.42, TEGEL, TEGELL, TAK, {});
    langa(mb, -0.6, 0, 0.8, 0.95, 0.4, TEGEL, TEGELL, TAK, { rot: 1 }); langa(mb, 0.6, 0, 0.8, 0.95, 0.4, TEGEL, TEGELL, TAK, { rot: 1 });
    for (const [x, z] of [[-0.75, -0.75], [0.75, -0.75], [-0.75, 0.75], [0.75, 0.75]]) runt(mb, x, z, 0.32, 1.25, TEGEL, TEGELL, 'kon');
    port(mb, 0, 0.815, 0.2, 0.36); return 1.8;
  }
  // Malmöhus. Föregångaren började byggas 1434 av Erik av Pommern: "en rektangulär anläggning omgiven av höga murar med ett porttorn".
  // Det nya slottet byggdes 1526–1539 (Fredrik I gav order 1525), och 1537–1540 fick det vallgrav och vallar med fyra stora hörntorn av
  // tegel (sv. Wikipedia, Malmöhus). Materialet i den gamla borgen står inte, så den är grå.
  function malmohus(mb, Y) {
    if (Y < 1526) {
      mur(mb, -1.0, -0.8, 1.0, -0.8, 0.7, STEN, STENL); mur(mb, -1.0, -0.8, -1.0, 0.8, 0.7, STEN, STENL); mur(mb, 1.0, -0.8, 1.0, 0.8, 0.7, STEN, STENL);
      mur(mb, -1.0, 0.8, -0.3, 0.8, 0.7, STEN, STENL); mur(mb, 0.3, 0.8, 1.0, 0.8, 0.7, STEN, STENL);
      fyr(mb, 0, 0.8, 0.55, 1.35, STEN, STENL); port(mb, 0, 1.08, 0.22, 0.38);          // porttornet
      langa(mb, 0, -0.45, 1.6, 0.8, 0.5, STEN, STENL, TAK, {});
      K._flagga = [0, 1.75, 0.8]; return 1.8;
    }
    langa(mb, 0, -0.2, 1.9, 1.05, 0.6, TEGEL, TEGELL, TAK, { trapp: 1 });
    if (Y >= 1537) {
      for (const [x, z] of [[-1.35, -0.85], [1.35, -0.85], [-1.35, 0.85], [1.35, 0.85]]) runt(mb, x, z, 0.42, 0.85, TEGEL, TEGELL, 'platt');
      mur(mb, -1.35, 0.85, -0.3, 0.85, 0.4, TEGEL, TEGELL); mur(mb, 0.3, 0.85, 1.35, 0.85, 0.4, TEGEL, TEGELL); mur(mb, -1.35, -0.85, 1.35, -0.85, 0.4, TEGEL, TEGELL);
      mur(mb, -1.35, -0.85, -1.35, 0.85, 0.4, TEGEL, TEGELL); mur(mb, 1.35, -0.85, 1.35, 0.85, 0.4, TEGEL, TEGELL);
    }
    port(mb, 0, 0.105, 0.22, 0.36);
    K._flagga = [0, 1.75, -0.2]; return 1.7;
  }
  // Lunds domkyrka: romansk sandstenskyrka med två västtorn och halvrund absid, ärkesäte i Norden.
  function lundDom(mb, Y) {
    const c = '#bfae8c', lo = '#7f705a';
    langa(mb, 0.15, 0, 2.1, 1.05, 0.9, c, lo, TAK, { th: 0.7, fon: false });
    for (let k = 0; k < 4; k++) fon(mb, -0.6 + k * 0.45, 0.55, 0.455, 0.07, 0.28);
    mb.cyl(1.2, 0, 0, 0.44, 0.44, 0.95, 10, c, { low: lo }); mb.cone(1.2, 0.95, 0, 0.48, 0.4, 10, TAK, { low: TAKL });
    for (const z of [-0.36, 0.36]) { mb.box(-1.15, 0, z, 0.56, 2.1, 0.56, c, { low: lo, noTop: true }); if (z > 0) klockor(mb, -1.15, 1.55, z + 0.28, 0.56); else fon(mb, -1.15, 1.5, z + 0.285, 0.08, 0.18); mb.hip(-1.15, 2.1, z, 0.58, 0.6, 0.58, TAK, 0.03); }
    port(mb, -1.15, 0.645, 0.18, 0.36); return 2.7;
  }
  // Visby: Sankta Maria med sitt stora västtorn och två östtorn, och bit av ringmuren med sina fyrkantiga torn.
  function visby(mb, Y) {
    tornkyrka(mb, { L: 1.6, H: 0.9, D: 0.9, c: '#cfc8b5', lo: KALKL, tak: TAK, tw: 0.62, th: 1.7, sp: 1.0 });
    for (const z of [-0.35, 0.35]) { mb.box(1.15, 0, z, 0.32, 1.35, 0.32, '#cfc8b5', { low: KALKL, noTop: true }); mb.cone(1.15, 1.35, z, 0.22, 0.55, 4, TAK, { low: TAKL }); }
          // ringmuren ritas runt hela staden (orter.js ringmur)
    return 2.8;
  }
  // Älvsborg på Klippan vid Göta älvs mynning, älven i norr. Efter Göteborgs stadsmuseum, Gamla Älvsborg i nytt ljus (arkeologisk rapport
  // 2011:1, efter Wideen 1963 och Munthe 1902), se docs/kanda.md:
  //  1502 avbildad av Paul Dolnstein, "slottet är av trä och täckt med jordtorvor", palissader längs klippans sidor; bränd samma år.
  //  1519 sätter danskarna den i stånd med jordvallar och skansar av timmer. 1523 bränd när danskarna lämnar den. 1525 börjar svenskarna
  //  bygga om, "Älvsborg blir efterhand ett stenslott"; ett murat kruttorn 1532–1538, troligen i sydost mot staden.
  //  Planen som Gripsholms: "ett runt torn i söder från vilket det gick ut gördelmurar åt båda sidor mot andra hörntorn och sammanbands av
  //  våningslängor"; gråstensmuren mellan "de båda rundtornen" i sydväst, ett runt hörntorn i öster, den gamla längan åt älven. Muren nämns
  //  1547, och då byggs staden söder om borgen (bränd 1563). Gustav Vasas bålverk på norra sidan; Johan III:s kanonterrasser där från 1578.
  //  Rivningen beslutas 1660. Antalet torn står inte, så de tre som nämns.
  function alvsborg(mb, Y) {
    const TRA = '#7b6650', TRAL = '#4f3f31', TORV = '#6f7350', TORVL = '#4f5238';
    mb.blob(0, 0, 0, 1.3, 0.45, 1.0, '#7d776c', { top: '#8e877b', low: '#5a554d', snow: 0.5 });          // klippan
    mb.push().move(0, 0.3, 0);
    if (Y >= 1523 && Y < 1525) {          // brandplatsen efter 1523
      for (let k = 0; k < 7; k++) mb.box(-0.6 + k * 0.2, 0, (k % 3 - 1) * 0.25, 0.07, 0.12 + (k % 2) * 0.1, 0.07, '#2e2824', { low: '#1f1b18' });
      mb.pop(); K._flagga = null; return 0.8;
    }
    if (Y < 1547) {          // trä och torv
      mb.blob(0, 0.02, 0, 1.05, 0.12, 0.8, TORV, { low: TORVL, snow: 0.8 });          // torvvallen
      for (let k = 0; k < 26; k++) { const a = k / 26 * 6.283; if (Math.abs(a - 1.2) < 0.18) continue; mb.box(Math.cos(a) * 0.92, 0.05, Math.sin(a) * 0.7, 0.06, 0.42, 0.06, TRA, { low: TRAL }); }          // palissaden, öppning vid porten
      langa(mb, -0.15, -0.3, 1.1, 0.45, 0.42, TRA, TRAL, TAK, { th: 0.32 }); langa(mb, -0.5, 0.25, 0.6, 0.4, 0.38, TRA, TRAL, TAK, { rot: 1, th: 0.28 });          // timrade hus
      fyr(mb, 0.45, 0.0, 0.36, 0.95, TRA, TRAL);          // timrat torn
      mb.box(0.33, 0.05, 0.62, 0.28, 0.32, 0.1, TRA, { low: TRAL });          // porten av grova stockar
      if (Y >= 1538) runt(mb, 0.62, 0.4, 0.22, 0.7, STEN, STENL, 'kon');          // det murade kruttornet i sydost
      mb.pop(); K._flagga = [0.45, 1.8, 0.0]; return 1.9;
    }
    // stenborgen: stort runt torn i söder, runda torn i sydväst och öster, gördelmurar och längor innanför
    runt(mb, 0.05, 0.55, 0.42, 1.25, STEN, STENL, 'kon'); runt(mb, -0.75, 0.25, 0.3, 0.9, STEN, STENL, 'kon'); runt(mb, 0.82, -0.05, 0.3, 0.9, STEN, STENL, 'kon');
    mur(mb, 0.05, 0.55, -0.75, 0.25, 0.6, STEN, STENL); mur(mb, 0.05, 0.55, 0.82, -0.05, 0.6, STEN, STENL);
    mur(mb, -0.75, 0.25, -0.7, -0.6, 0.6, STEN, STENL); mur(mb, 0.82, -0.05, 0.6, -0.6, 0.6, STEN, STENL);
    langa(mb, -0.05, -0.55, 1.3, 0.75, 0.42, STEN, STENL, TAK, { fon: true });          // den gamla längan åt älven
    if (Y >= 1588) langa(mb, 0.45, 0.05, 0.6, 0.6, 0.36, STEN, STENL, TAK, { rot: 1 });          // längorna vid östra muren, troligen omkring 1588
    if (Y < 1578) for (const x of [-0.6, 0.1, 0.7]) mb.blob(x, -0.1, -0.95, 0.32, 0.16, 0.18, TORV, { low: TORVL, snow: 0.8 });          // Gustav Vasas bålverk av jord på norra sidan
    else { mb.box(0.05, -0.1, -0.98, 1.5, 0.32, 0.36, STEN, { low: STENL }); mb.push().move(0.85, -0.1, -0.95).rotY(Math.PI / 4); mb.box(0, 0, 0, 0.4, 0.32, 0.4, STEN, { low: STENL }); mb.pop(); }          // Johan III:s kanonterrasser
    mb.pop();
    if (Y >= 1547 && Y < 1563) for (let k = 0; k < 5; k++) { mb.push().move(-0.9 + k * 0.42, 0, 1.25 + (k % 2) * 0.22); stadshus(mb, 0.3, 0.35, 0.32); mb.pop(); }          // staden Älvsborg söder om borgen
    K._flagga = [0.05, 2.3, 0.55]; return 2.3;
  }
  // Ett litet borgarhus för staden vid Älvsborg (trä, sadeltak med gaveln mot gatan)
  function stadshus(mb, w, d, h) { mb.box(0, 0, 0, w, h, d, '#7b6650', { low: '#4f3f31', noTop: true }); mb.gable(0, h, 0, w, w * 0.6, d, TAK, { over: 0.03, gable: '#7b6650' }); fon(mb, 0, h * 0.5, d / 2 + 0.005, 0.04, 0.06); }
  // Varberg: borgen vid kusten, fyra längor kring en gård och ett högt torn.
  function varberg(mb, Y) {
    langa(mb, 0, -0.55, 1.5, 0.9, 0.45, STEN, STENL, TAK, {}); langa(mb, -0.55, 0.15, 0.9, 0.8, 0.42, STEN, STENL, TAK, { rot: 1 });
    fyr(mb, 0.55, 0.35, 0.55, 1.6, STEN, STENL); mur(mb, -0.8, 0.75, 0.25, 0.75, 0.5, STEN, STENL); port(mb, -0.3, 0.835, 0.22, 0.34);
    for (const [x, z] of [[-1.0, -0.9], [1.0, -0.9]]) runt(mb, x, z, 0.32, 0.7, STEN, STENL, 'platt');
    K._flagga = [0.55, 2.0, 0.35]; return 2.1;
  }
  // Kronobergs slott på en holme i Helgasjön: "In 1444 Lars Mikaelson, Bishop of Växjö, built a stone building", förstört 1470–71 och
  // åter befäst 1472; kronan tar det vid reformationen, Dackes bönder har det 1542, och sedan befästs det ytterligare (en. Wikipedia,
  // Kronoberg Castle). Formen före ombyggnaden 1616 (då de fyra runda hörntornen kom) står inte: ett stenhus i en ringmur.
  function kronoberg(mb, Y) {
    if (Y >= 1616) { langa(mb, 0, -0.1, 1.5, 1.0, 0.9, STEN, STENL, TAK, {}); for (const [x, z] of [[-0.85, -0.6], [0.85, -0.6], [-0.85, 0.45], [0.85, 0.45]]) runt(mb, x, z, 0.28, 1.15, STEN, STENL, 'kon'); K._flagga = [0.85, 1.65, -0.6]; return 1.8; }
    langa(mb, -0.1, -0.25, 1.2, 0.95, 0.55, STEN, STENL, TAK, {});
    mur(mb, -0.9, 0.6, 0.9, 0.6, 0.45, STEN, STENL); mur(mb, -0.9, -0.75, 0.9, -0.75, 0.45, STEN, STENL); mur(mb, -0.9, -0.75, -0.9, 0.6, 0.45, STEN, STENL); mur(mb, 0.9, -0.75, 0.9, 0.6, 0.45, STEN, STENL);
    port(mb, 0.3, 0.685, 0.2, 0.32);
    K._flagga = [-0.1, 1.6, -0.25]; return 1.6;
  }
  // Tavastehus: tegelborgen vid sjön Vanajavesi. "I slutet av medeltiden höjdes borgen och fick fyra kvadratiska hörntorn"; på Vasatiden
  // en yttre försvarsmur med två runda kanontorn, i nordväst och sydost (sv. Wikipedia, Tavastehus slott; kungen skickade murmästaren
  // Henrik von Cöllen dit 1559, därför kanontornen från 1559).
  function tavastehus(mb, Y) {
    mb.box(0, 0, -0.1, 1.3, 1.5, 1.0, TEGEL, { low: TEGELL, noTop: true }); mb.gable(0, 1.5, -0.1, 1.3, 0.55, 1.0, TAK, { gable: TEGEL });
    for (const y of [0.5, 1.0]) for (const x of [-0.35, 0.35]) fon(mb, x, y, 0.405, 0.06, 0.14);
    for (const [x, z] of [[-0.6, -0.55], [0.6, -0.55], [-0.6, 0.35], [0.6, 0.35]]) fyr(mb, x, z, 0.24, 1.8, TEGEL, TEGELL);          // de fyra fyrkantiga hörntornen
    mur(mb, -1.2, 0.85, 1.2, 0.85, 0.5, STEN, STENL); mur(mb, -1.2, -0.85, -1.2, 0.85, 0.5, STEN, STENL); mur(mb, 1.2, -0.85, 1.2, 0.85, 0.5, STEN, STENL); mur(mb, -1.2, -0.85, 1.2, -0.85, 0.5, STEN, STENL);
    if (Y >= 1559) { runt(mb, -1.2, -0.85, 0.32, 0.7, STEN, STENL, 'platt'); runt(mb, 1.2, 0.85, 0.32, 0.7, STEN, STENL, 'platt'); }          // kanontornen i nordväst och sydost
    K._flagga = [0, 2.2, -0.1]; return 2.2;
  }
  // Olofsborg (Nyslott): Erik Axelsson Totts borg från 1475 på en klippö, tre runda torn i rad.
  function olofsborg(mb, Y) {
    mb.blob(0, 0, 0, 1.4, 0.3, 0.9, '#7d776c', { top: '#8e877b', low: '#5a554d', snow: 0.5 });
    mb.push().move(0, 0.2, 0); for (const [x, h] of [[-0.85, 1.4], [0, 1.65], [0.85, 1.3]]) runt(mb, x, -0.1, 0.36, h, STEN, STENL, 'kon');
    mur(mb, -0.85, 0.35, 0.85, 0.35, 0.6, STEN, STENL); mb.pop();
    K._flagga = [0, 2.4, -0.1]; return 2.5;
  }
  // Kexholm: borgen på holmen i Vuoksens mynning vid Ladoga. Efter en brand ett fyrkantigt stentorn; "Redan år 1582 byggdes det gamla
  // tornet om till ett runt torn" (sv. Wikipedia, Kexholms fästning).
  function kexholm(mb, Y) { if (Y >= 1582) runt(mb, 0.4, -0.2, 0.5, 1.35, STEN, STENL, 'kon'); else fyr(mb, 0.4, -0.2, 0.8, 1.35, STEN, STENL); langa(mb, -0.45, 0, 1.0, 0.75, 0.45, STEN, STENL, TAK, { rot: 1 }); mur(mb, -0.9, 0.65, 0.9, 0.65, 0.45, STEN, STENL); K._flagga = [0.4, 2.0, -0.2]; return 2.0; }
  // Örbyhus i Uppland: "det gamla tornhuset" som Johan Kristiernsson (Vasa) byggde efter 1451, "med kupolformat fyrkantigt tak med svängd
  // profil". Gustav Vasa köpte godset 1538 och "lät befästa Örbyhus med starka murar och kasematter": gråmuren, utvändigt fyrkantig, med
  // kanongluggar (sv. Wikipedia, Örbyhus slott). Här satt Erik XIV fången och dog 1577. Tornets material står inte: grått.
  function orbyhus(mb, Y) {
    mb.box(0, 0, 0, 0.8, 1.45, 0.8, STEN, { low: STENL, noTop: true }); for (const y of [0.45, 0.85, 1.15]) fon(mb, 0, y, 0.405, 0.06, 0.12);
    mb.hip(0, 1.45, 0, 0.86, 0.22, 0.86, TAK, 0.04); mb.hip(0, 1.65, 0, 0.5, 0.42, 0.5, TAK, 0.02); mb.cone(0, 2.05, 0, 0.05, 0.22, 4, TAK);          // det svängda fyrkantiga kupoltaket
    if (Y >= 1538) { mur(mb, -1.0, -0.95, 1.0, -0.95, 0.55, STEN, STENL); mur(mb, -1.0, 0.95, -0.3, 0.95, 0.55, STEN, STENL); mur(mb, 0.3, 0.95, 1.0, 0.95, 0.55, STEN, STENL); mur(mb, -1.0, -0.95, -1.0, 0.95, 0.55, STEN, STENL); mur(mb, 1.0, -0.95, 1.0, 0.95, 0.55, STEN, STENL);
      for (const x of [-0.65, 0.65]) fon(mb, x, 0.25, 1.035, 0.08, 0.06); }          // gråmuren med kanongluggar
    K._flagga = [0, 2.3, 0]; return 2.3;
  }
  // Drottningholm: Katarina Jagellonicas lustslott på Lovön, byggt från 1580.
  function drottningholm(mb, Y) { langa(mb, 0, 0, 2.0, 1.05, 0.6, VIT, VITL, TAK, { trapp: 1 }); for (const x of [-1.15, 1.15]) fyr(mb, x, 0, 0.5, 1.5, VIT, VITL, KOPPAR, 0.45); return 2.4; }
  // Västervik: Stegeholms slott på Slottsholmen. "Stegeholm brändes 1517 ... av Kristian II:s danska flotta, men Sverige återtog och
  // återuppbyggde slottet 1521"; efter 1677 fick det förfalla (sv. Wikipedia, Stegeholm). Samma år som orter.js.
  function stegeholm(mb, Y) { fyr(mb, -0.3, -0.1, 0.6, 1.45, STEN, STENL); langa(mb, 0.45, 0, 0.8, 0.7, 0.42, STEN, STENL, TAK, { rot: 1 }); mur(mb, -0.8, 0.6, 0.8, 0.6, 0.45, STEN, STENL); K._flagga = [-0.3, 1.9, -0.1]; return 1.9; }
  // Domkyrkan i Skara: "västfrontens dubbeltorn" finns sedan 1100-talets stenkyrka (sv. Wikipedia, Skara domkyrka). Hur tornen slutade
  // på 1500-talet står inte, och spirorna är från 1886–1894, så två torn med låga tälttak.
  const skaraDom = medSkala((mb, Y) => {
    const c = '#b8b09f', lo = STENL;
    langa(mb, 0, 0, 2.0, 1.0, 0.95, c, lo, TAK, { th: 0.8, fon: false }); langa(mb, 1.35, 0, 0.7, 0.85, 0.66, c, lo, TAK, { th: 0.57, fon: false });
    for (let k = 0; k < 4; k++) fon(mb, -0.7 + k * 0.45, 0.25, 0.48, 0.07, 0.45);
    mb.box(-1.25, 0, 0, 0.5, 1.2, 0.5, c, { low: lo, noTop: true }); mb.gable(-1.25, 1.2, 0, 0.5, 0.25, 0.5, TAK, { gable: c }); port(mb, -1.25, 0.255, 0.18, 0.38);          // mellanpartiet med porten
    for (const z of [-0.42, 0.42]) { mb.box(-1.25, 0, z, 0.5, 1.75, 0.5, c, { low: lo, noTop: true }); if (z > 0) klockor(mb, -1.25, 1.28, z + 0.25, 0.5); else fon(mb, -1.25, 1.3, z + 0.255, 0.07, 0.16); mb.hip(-1.25, 1.75, z, 0.52, 0.42, 0.52, TAK, 0.04); }
    return 2.2;
  });
  const mariestadDom = medSkala((mb, Y) => tornkyrka(mb, { L: 1.8, H: 0.95, D: 0.95, c: VIT, lo: VITL, tak: TAK, tw: 0.56, th: 1.8, sp: 1.5, strav: false }));
  // Klosterkyrkorna: Mariakyrkan i Sigtuna (dominikanernas, tegel) och Nådendals birgittinkloster.
  const sigtuna = (mb, Y) => hallkyrka(mb, Y, { c: TEGEL, lo: TEGELL, L: 1.9 });
  const nadendal = (mb, Y) => hallkyrka(mb, Y, { c: '#b4ad9e', L: 2.0, th: 1.0 });

  // =====================================================================================
  // Visingsö i Vättern (Johannes 2026-11-28: "Visingsö borde väl vara med på kartan").
  // Näs: kungaborgen från 1100-talet på södra udden, bränd 1318 och ruin sedan dess (ett runt och ett fyrkantigt torn med mur emellan).
  // Visingsborg: grunden lades på 1570-talet, fyrkantigt slott av tegel med fyra torn och förgyllda spiror, färdigt först på 1660-talet.
  // Brahehus: Per Brahe den yngres hus på berget ovanför Gränna, byggt från 1637, brann 1708.
  // Lägena efter sv. Wikipedia (Näs slott, Visingsborg, Brahehus; läst 2026-12-02): Näs stod förut i Vättern söder om ön.
  const VISINGSO = [14.335, 58.03], NAS = [14.2911, 57.9981], VBORG = [14.3522, 58.035], BRAHEHUS = [14.5049, 58.0529];
  function nasRuin(mb) {
    const c = '#8f897d', lo = '#5e5950';
    mb.cyl(-0.45, 0, 0, 0.42, 0.4, 0.75, 10, c, { low: lo, cap: '#7a7468' }); mb.box(0.45, 0, 0, 0.6, 1.0, 0.6, c, { low: lo, top: '#7a7468' });
    mb.box(0, 0, 0.1, 0.7, 0.4, 0.14, c, { low: lo }); for (let k = 0; k < 6; k++) mb.blob(-0.9 + k * 0.35, 0.05, 0.6 + (k % 2) * 0.2, 0.12, 0.08, 0.1, c, { low: lo });
  }
  function visingsborg(mb, Y) {
    const c = TEGEL, lo = TEGELL, spira = '#c9a24a';
    const torn = (x, z) => { mb.box(x, 0, z, 0.45, 1.5, 0.45, c, { low: lo, noTop: true }); mb.hip(x, 1.5, z, 0.47, 0.2, 0.47, KOPPAR, 0.03); mb.cone(x, 1.66, z, 0.13, 0.75, 6, spira, { low: '#9a7a32', snowTip: 0 }); };
    langa(mb, -0.75, 0, 1.5, 1.05, 0.5, c, lo, TAK, { rot: 1, trapp: 1 }); torn(-0.75, -0.85); torn(-0.75, 0.85);          // västra längan, Per Brahe den äldres
    if (Y < 1590) { mb.box(-0.2, 0.3, 0, 0.04, 0.9, 1.6, '#b9935f'); mb.box(-0.2, 0.75, 0, 0.3, 0.03, 1.6, '#b9935f'); }          // byggnadsställning
    if (Y >= 1660) { langa(mb, 0, 0.75, 1.5, 1.0, 0.45, c, lo, TAK, {}); langa(mb, 0.75, 0, 1.5, 1.0, 0.45, c, lo, TAK, { rot: 1 }); torn(0.75, -0.85); torn(0.75, 0.85); }
    return 2.5;
  }
  function brahehus(mb, Y) { mb.box(0, 0, 0, 1.3, 1.15, 0.6, '#c2b597', { low: '#857a62', noTop: true }); mb.gable(0, 1.15, 0, 1.3, 0.45, 0.6, TAK, { gable: '#c2b597' }); for (const x of [-0.7, 0.7]) fyr(mb, x, 0.3, 0.42, 1.55, '#c2b597', '#857a62'); for (const x of [-0.3, 0.3]) fon(mb, x, 0.6, 0.305, 0.07, 0.16); return 2.0; }
  // Byggnaderna står på kartans Visingsö (geo.js har ön sedan 2026-11-28), på sina riktiga platser.
  function visingsoMesh(Y) {
    const G = V.Geo, g = new THREE.Group();
    const stall = (p, f) => { const q = G.toWorld(p[0], p[1]), mb = new MB(); f(mb, Y); const m = B.mesh(mb); m.position.set(q[0], Math.max(0.02, G.groundAt(q[0], q[1])), q[1]); m.scale.setScalar(B.K * 0.36); g.add(m); };
    stall(NAS, nasRuin);
    if (Y >= 1575) stall(VBORG, visingsborg);
    return g;
  }
  // Kartusianklostret Pax Mariae i Mariefred vid Gripsholm: munkarna började bygga 1493, klosterkyrkan invigdes 1504 och låg där Mariefreds
  // kyrka ligger i dag, och klostret drogs in 1526 (sv. Wikipedia, Mariefred och Gripsholms slott, läst 2026-11-29). Utseendet står inte:
  // en enkel klosterkyrka och en länga. Det syns till året då det dras in (steget Stäng klostret i Mariefred).
  const PAXMARIAE = [17.2236, 59.2597];
  function paxMariae(mb, Y) { hallkyrka(mb, Y, { c: '#b4ad9e', L: 1.7 }); langa(mb, 0.15, 0.95, 1.4, 0.55, 0.45, '#b4ad9e', STENL, TAK, {}); return 2.0; }
  const EGNA = { paxmariae: { lonlat: PAXMARIAE, namn: 'Pax Mariae', tid: [1493, 1526], mesh: Y => { const mb = new MB(); paxMariae(mb, Y); const m = B.mesh(mb), q = V.Geo.toWorld(PAXMARIAE[0], PAXMARIAE[1]); m.position.set(q[0], V.Geo.groundAt(q[0], q[1]), q[1]); m.scale.setScalar(B.K * 0.5); return m; } },
    visingso: { lonlat: VISINGSO, namn: 'Visingsö', mesh: visingsoMesh }, brahehus:{ lonlat: BRAHEHUS, namn: 'Brahehus', tid: [1637, 1708], mesh: Y => { const mb = new MB(); brahehus(mb, Y); const m = B.mesh(mb), q = V.Geo.toWorld(BRAHEHUS[0], BRAHEHUS[1]); m.position.set(q[0], V.Geo.groundAt(q[0], q[1]), q[1]); m.scale.setScalar(B.K * 0.5); return m; } } };

  // Orter som bara syns på kartan och inte har en borg: deras kända byggnad i stället för två stugor.
  const ORT = { strangnas: (mb, Y) => strangnasDom(mb, Y, 0.8), linkoping: (mb, Y) => linkopingDom(mb, Y, 0.8), orebro, borgholm, staket,
    helsingborg: karnan, landskrona, malmo: malmohus, lund: lundDom, visby, alvsborg, varberg, tavastehus, nyslott: olofsborg, kexholm, orbyhus, drottningholm, vastervik: stegeholm,
    wenden: (mb, Y) => ordensborg(mb, Y, 2.0), wesenberg: (mb, Y) => ordensborg(mb, Y, 1.8), skara: (mb, Y) => skaraDom(mb, Y, 0.8), mariestad: (mb, Y) => mariestadDom(mb, Y, 0.8), sigtuna, nadendal };
  // Byggnader som inte stod hela tiden: [första året, sista året]. Andra stod genom hela 1500-talet.
  // Ett intervall [från, till] eller flera [[från, till], ...]. Älvsborg: bränd 1502, uppbyggd 1519, rivningen beslutad 1660 (Göteborgs
  // stadsmuseum 2011). Kronoberg: biskopens stenhus från 1444. Stegeholm: bränd 1517, uppbyggd 1521, förfaller efter 1677.
  const TID = { landskrona: [1549, 9999], kronoberg: [1444, 9999], drottningholm: [1580, 9999], mariestad: [1593, 9999], vastervik: [[0, 1516], [1521, 1677]], alvsborg: [1519, 1660], staket: [0, 1519] };
  const finns = (id, Y) => { const t = TID[id]; if (!t) return true; return (Array.isArray(t[0]) ? t : [t]).some(i => Y >= i[0] && Y <= i[1]); };

  // ---- uppslagen: ortens id först, sedan borgens sort ----
  const BORG = { stockholm: treKronor, kalmar, staket, vasteras: vasterasSlott, uppsala: uppsalaSlott, abo: aboSlott, nykoping: nykopingshus, stegeborg, borgholm, orebro, viborg, vadstena: vadstenaSlott, kronoberg,
    reval: (mb, Y) => ordensborg(mb, Y, 2.4), narva: (mb, Y) => ordensborg(mb, Y, 2.7) };
  const DOM = { uppsala: uppsalaDom, vasteras: vasterasDom, stockholm: storkyrkan, abo: aboDom, strangnas: strangnasDom, linkoping: linkopingDom, danzig: danzigDom };
  const KYRKA = { mora: moraKyrka, vadstena: blakyrkan, leksand: (mb, Y) => leksandKyrka(mb, Y, 0.9), hedemora: (mb, Y) => hedemoraKyrka(mb, Y, 0.9), nykoping: (mb, Y) => nykopingKyrka(mb, Y, 0.9) };

  const K = V.Kanda = {
    plats: null, arTest: 0, _flagga: null, _ritad: {},
    // Svarar true om orten har en egen borg och den är ritad.
    borg(mb, sort, steg) { const f = BORG[K.plats] || (sort !== 'liten' && BORG[sort]); if (!f) return false; K._flagga = null; if (!K._tom) f(mb, ar(), steg); return true; },          // _tom: ett slott ritas en gång, inte en gång per steg
    dom(mb, torn, s) { const f = DOM[K.plats]; if (!f) return false; f(mb, ar(), s); return true; },
    kyrka(mb) { const f = KYRKA[K.plats]; if (!f) return false; f(mb, ar()); return true; },
    torn(id) { const f = TORN[id]; return !!(f && f(ar())); },          // har kyrkan ett eget klocktorn det här året
    // För prov och skärmbilder: rita en ort direkt, oberoende av spelet.  V.Kanda.rita('stockholm', 'borg', 1590)
    rita(id, sort, Y, s) { const mb = new MB(), was = K.arTest; K.arTest = Y || 0; K.plats = id; try { (sort === 'dom' ? DOM : sort === 'kyrka' ? KYRKA : sort === 'ort' ? ORT : BORG)[id](mb, ar(), s || 1); } finally { K.arTest = was; K.plats = null; } return B.mesh(mb); },
    lista() { return { borg: Object.keys(BORG), dom: Object.keys(DOM), kyrka: Object.keys(KYRKA), ort: Object.keys(ORT) }; }
  };

  // Bygge.steg vet vilken ort som byggs: tala om det för borg(), domkyrka() och kyrka(). Fanan flyttas till den nya borgens krön.
  const stegFore = B.steg;
  B.steg = function (t, s, paint) {
    K.plats = t && t.b ? t.b.id : null; if (K.plats) K._ritad[K.plats] = 1; K._tom = !!(t && t.b && t.b.slag === 'slott' && s > 0 && BORG[t.b.id]);
    try {
      const mb = stegFore.call(this, t, s, paint);
      if (s === 0 && K._flagga && t.b.borg && BORG[t.b.id] && t.b.slag === 'stad') { const bx = t.borgPos ? t.borgPos[0] : t.b.stor ? 2.6 : 2.4, bz = t.borgPos ? t.borgPos[1] : t.b.stor ? -2.2 : -1.5, f = K._flagga; t.flag = [bx + f[0], f[1], bz + f[2]]; }
      return mb;
    } finally { K.plats = null; K._flagga = null; K._tom = false; }
  };
  // Orterna som bara syns på kartan (Varld._orter) ritas i _dekor med nyckeln 'ort' + id.
  if (V.Varld && V.Varld._dekor) {
    const dekorFore = V.Varld._dekor;
    V.Varld._dekor = function (key, on, make) {
      const id = typeof key === 'string' && key.indexOf('ort') === 0 ? key.slice(3) : key, egen = key !== id && (ORT[id] || BORG[id]);
      // en ort på kartan med en känd byggnad: den i stället för stugorna (samma storlek som borgarna där)
      if (egen && on) make = () => { const mb = new MB(); K.plats = id; egen(mb, ar(), 1); const m = B.mesh(mb), p = V.Rike.P[id]; m.position.set(p.x, V.Geo.groundAt(p.x, p.z), p.z); m.scale.setScalar(B.K * 0.8); return m; };
      K.plats = id;
      try { return dekorFore.call(this, key, on, make); } finally { K.plats = null; }
    };
  }
  // De kända byggnaderna står kvar på kartan i alla världar och år där de fanns, också där orten bara är en skylt
  // (Johannes 2026-11-28: "Örebro slott nämns i introt men det finns inget slott där?"). När orten blir en egen bas med tomt
  // tar basen över (den ritar samma borg och kyrka), och en ort som Varld._orter redan ritar hoppas över.
  const INTE = { staket: 1 };          // Stäket ritas av förspelet (varld.js) och står kvar tills rivningen 1519
  function finnsBas(b, S) { return !(b.varld && b.varld.indexOf(S.varld) < 0) && (S.varld >= 2 || !(b.slag === 'slott' || b.ny || b.id === 'sala')); }
  function stallning(id, Y) {
    const borg = id !== 'vadstena' && BORG[id], kyrka = DOM[id] || KYRKA[id] || (!borg && ORT[id]);
    if (!borg && !kyrka) return null;
    const mb = new MB(); K.plats = id;
    try {
      if (borg && kyrka) { mb.push().move(1.25, 0, -0.45); borg(mb, Y, 0); mb.pop(); mb.push().move(-1.45, 0, 0.35); kyrka(mb, Y, 0.7); mb.pop(); }
      else if (borg) borg(mb, Y, 0);
      else kyrka(mb, Y, DOM[id] ? 0.8 : 1);
    } finally { K.plats = null; K._flagga = null; }
    return mb;
  }
  // Var orten ligger: en plats i spelet, en ort i levande.js, eller en stad i orter.js. Vid en stad står byggnaden strax norr om husen.
  const platsCache = {};
  function plats(id) {
    if (platsCache[id] !== undefined) return platsCache[id];
    const R = V.Rike, L = V.Levande; let p = null;
    // en stad i orter.js (också spelets egna platser, som ritas där som små städer tills spelet tar över): byggnaden norr om husen
    const q = V.Orter && V.Orter.lagg ? V.Orter.lagg().find(o => o.st[0] === id) : null;
    if (q) p = V.Orter.kandaPlats ? Object.assign({ stad: 1 }, V.Orter.kandaPlats(q)) : { x: q.x + 0.4, z: q.z - 2.0, stad: 1 };          // mitt i staden, där orter.js håller platsen fri (Johannes 2026-11-28: städerna fick inte krocka)
    else if (R.P[id]) p = R.P[id];
    else if (L && L.ORT && L.ORT[id]) { const w = V.Geo.toWorld(L.ORT[id][0], L.ORT[id][1]); p = { x: w[0], z: w[1] }; }
    if (p) platsCache[id] = p; return p;
  }
  K.stall = function () {
    const W = V.Varld, G = V.Game, D = V.DATA, R = V.Rike; if (!W || !G || !G.s || !R || !R.P) return;
    const S = G.s, Y = ar(), ort = {}; (W._ortLista || []).forEach(o => { ort[o.id] = 1; }); K._namnBorg = {};
    const ids = {}; [BORG, DOM, KYRKA, ORT].forEach(t => Object.keys(t).forEach(id => { ids[id] = 1; }));
    for (const id in ids) {
      if (INTE[id] || !finns(id, Y)) continue; const p = plats(id); if (!p || V.Geo.sdAt(p.x, p.z) < 0.3) continue;
      const egen = K._ritad[id];          // spelet har ritat orten som egen bas, med samma borg och kyrka
      const pa = !egen && !ort['ort' + id];
      if (pa && K._stallAr[id] !== undefined && K._stallAr[id] !== Y) W._dekor('kanda' + id, false);          // ett annat år: rita om
      W._dekor('kanda' + id, pa, () => { K._stallAr[id] = Y; const mb = stallning(id, Y), m = B.mesh(mb); m.position.set(p.x, V.Geo.groundAt(p.x, p.z), p.z); m.scale.setScalar(B.K * (p.stad ? 0.62 : 0.8)); return m; });
      if (NAMNGE[id] && pa) K._namnBorg[id] = p;
    }
  };
  // Borgar som står på kartan men som ingen text ännu har nämnt fick inget namn (Johannes 2026-11-29: "Älvsborg finns med som plats men inte med namn?").
  // Namnet står så länge borgen står (TID). En borg som är en egen bas, eller redan har en skylt från texterna eller orter.js, behåller den.
  const NAMNGE = { alvsborg: 'Älvsborg', stegeborg: 'Stegeborg', borgholm: 'Borgholm', kronoberg: 'Kronoberg', orbyhus: 'Örbyhus', drottningholm: 'Drottningholm', tavastehus: 'Tavastehus' };
  K._namnBorg = {};
  // Egna orter som inte finns i spelets platser (Visingsö, Brahehus): ritas och får ett namn på kartan.
  K._egnaNamn = [];
  K.egna = function () {
    const W = V.Varld, Y = ar(), ut = [];
    for (const id in EGNA) {
      const e = EGNA[id], pa = !e.tid || (Y >= e.tid[0] && Y <= e.tid[1]);
      if (pa && K._stallAr[id] !== undefined && K._stallAr[id] !== Y) W._dekor('kanda' + id, false);
      W._dekor('kanda' + id, pa, () => { K._stallAr[id] = Y; return e.mesh(Y); });
      if (pa) { const q = V.Geo.toWorld(e.lonlat[0], e.lonlat[1]); ut.push({ id: 'kanda' + id, namn: e.namn, x: q[0] + (id === 'visingso' ? 0.7 : 0.9), z: q[1] + (id === 'visingso' ? 1.0 : 0.6), y: Math.max(0.1, V.Geo.groundAt(q[0], q[1])) }); }
    }
    K._egnaNamn = ut;
  };
  K._stallAr = {};
  // Kyrkor i spelets egna orter som byggs om medan man spelar (Hedemoras torn från 1523 och spiran 1621, Moras torn 1581): basen ritar dem
  // inte i sitt nät, utan de ritas här för sig på kyrkans plats och ritas om när året passerar ett av årtalen (förut stod basens kyrka kvar
  // som den såg ut det år orten blev ens egen).
  const OMBYGG = { hedemora: [1523, 1621], mora: [1581] };
  K._basKyrka = {}; K._basKyrkaAr = {};
  K.egenKyrka = function (t, x, z) {
    const id = t && t.b && t.b.id; if (!OMBYGG[id] || !KYRKA[id]) return false;
    const wx = t.p.x + x * B.K, wz = t.p.z + z * B.K; K._basKyrka[id] = { x: wx, y: V.Geo.groundAt(wx, wz), z: wz }; return true;
  };
  function basKyrkor() {
    const W = V.Varld, Y = ar();
    for (const id in K._basKyrka) {
      const q = K._basKyrka[id], n = OMBYGG[id].filter(a => Y >= a).length, pa = !!K._ritad[id];
      if (pa && K._basKyrkaAr[id] !== undefined && K._basKyrkaAr[id] !== n) W._dekor('baskyrka' + id, false);
      W._dekor('baskyrka' + id, pa, () => { K._basKyrkaAr[id] = n; const mb = new MB(); K.plats = id; try { KYRKA[id](mb, Y); } finally { K.plats = null; } const m = B.mesh(mb); m.position.set(q.x, q.y, q.z); m.scale.setScalar(B.K); return m; });
    }
  }
  if (V.Varld && V.Varld.sync) {
    const syncFore = V.Varld.sync;
    V.Varld.sync = function () { const r = syncFore.apply(this, arguments); try { K.stall(); K.egna(); basKyrkor(); } catch (e) { console.warn('kanda', e); } return r; };
  }
  if (V.Varld && V.Varld.ortnamn) {
    const namnFore = V.Varld.ortnamn;
    V.Varld.ortnamn = function () { const ut = namnFore.apply(this, arguments); try { if (V.Game.skede() !== 'strid') for (const o of K._egnaNamn) ut.push(o);
      if (V.Game.skede() !== 'strid' && !(V.Intro && (V.Intro.aktiv || V.Intro.ifilm))) for (const id in K._namnBorg) { const p = K._namnBorg[id]; if (!p || V.Game.s.bas[id] || ut.some(o => o.id === id || o.plats === id || Math.hypot(o.x - p.x, o.z - p.z - 0.9) < 1.5)) continue; const z = p.z + 0.9; ut.push({ id: 'borg:' + id, plats: id, namn: NAMNGE[id], x: p.x, z, y: Math.max(0.02, V.Geo.groundAt(p.x, z)), liten: true }); }          // borgarnas namn
    } catch (e) { /* inget */ } return ut; };
  }
})();
