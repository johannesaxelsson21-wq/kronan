// Husen: timrade stugor, kyrkor, borgar, gruvor och städer. Allt byggs av enkla former med kraftiga proportioner.
// En bas växer i steg (var tionde nivå): varje steg är ett eget nät som poppar upp och sedan står kvar.
(function () {
  'use strict';
  const V = window.VASA, Geo = V.Geo, MB = V.MB, U = V.U;

  const TAK = { torv: { c: '#587a38', r: '#6c8f45' }, span: { c: '#4a3e34', r: '#5c4d40' }, tegel: { c: '#a04a30', r: '#b55a3a' }, halm: { c: '#b39a58', r: '#c7ae68' }, bly: { c: '#5e6f6c', r: '#74868a' }, brant: { c: '#231c17', r: '#151110' } };          // brant = förkolnat tak (orter.js brandHus)
  const PUTS = ['#d9cfb6', '#c9a56c', '#b85f44', '#e3dccb', '#a9785a', '#cdb58a'];
  const K = 1.4;          // husen ritas större än de står: kraftiga proportioner

  // Ortens historiska storlek (Johannes 2026-11-30: "främst historisk storlek, det måste vi ha, alltid"). Invånare enligt Sven Lilja, Städernas
  // folkmängd och tillväxt, Sverige (med Finland) ca 1570-tal till 1810-tal (Historisk tätortsstatistik del 2, 1996), läst på ortshistoria.se
  // (Stads- och kommunhistoriska institutet) 2026-11-30: [1570-talet, 1610-talet]. Lilja börjar på 1570-talet, så 1570-talets tal gäller hela 1500-talet.
  // Helsingfors: omkring 800 på 1500-talet (historia.hel.fi, Demographic trends in Helsinki). Åbo: omkring 2 000 (fi. Wikipedia, Turun historia:
  // medeltiden, "lienee") och omkring 3 000 på 1600-talet. Orter utan tal i källorna (Viborg, Reval, Narva, Danzig, Göteborg, byarna i Dalarna,
  // gruvorna) har inget sådant tak, bara taket mot grannen. Antalet hus: fyra gånger fler invånare ger dubbelt så många hus (Johannes godkände
  // det på bilderna), så att Hedemora inte blir tre hus och Stockholm inte hundra gånger Västerås.
  const FOLK = { stockholm: [9100, 8900], uppsala: [1714, 1710], kalmar: [1445, 1456], vasteras: [948, 980], hedemora: [304, 342], gavle: [924, 1530], vadstena: [1031, 1033], nykoping: [1301, 1956], helsingfors: [800, 800], abo: [2000, 3000] };
  // Stockholm före 1523 (Johannes 2026-12-03): 5 000–7 000 invånare i slutet av 1400-talet (en. Wikipedia, Stockholm during the Middle Ages, efter
  // Nilsson och Rye, Staden på vattnet 1, 2002), mitt emellan 6 000 = 81 hus. Liljas tal från 1570-talet gäller efter Gustavs intåg 1523.
  const FOLK_FORE = { stockholm: [1523, 6000] };
  const arNu = () => { try { return V.kalender ? V.kalender().ar : 1530; } catch (e) { return 1530; } };
  const histTak = id => { const y = arNu(), f = FOLK_FORE[id] && y < FOLK_FORE[id][0] ? FOLK_FORE[id][1] : FOLK[id] && FOLK[id][y < 1600 ? 0 : 1]; return f ? Math.round(1.05 * Math.sqrt(f)) : 1e9; };

  // Husens färgprogram: snö på taken, flaggor som vajar, och en målad yta i stället för platt färg
  // (plankor och stenar skiftar lite i ton, och taken har rader av spån). slat = utan den målade ytan, för gubbar och vapen.
  const mats = {};
  function material(slat) {
    const key = slat ? 'slat' : 'hus'; if (mats[key]) return mats[key];
    const mat = mats[key] = new THREE.MeshLambertMaterial({ vertexColors: true }); mat.extensions = { derivatives: true };
    mat.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aFx; uniform float uTime, uSnow; uniform vec2 uMap; varying float vSnowB; varying vec4 vYtaB;' + (V.World.PETA_FN ? V.World.PETA_DEKL + V.World.PETA_FN : 'float petaK(vec2 pp) { return 0.0; }'))
        .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
          if (aFx.y > 3.5 && aFx.y < 4.5) { vec4 wpN = modelMatrix * vec4(position, 1.0); float fwN = aFx.x, phN = uTime * 2.6 - fwN * 5.5 + wpN.x * 0.7 + wpN.z * 0.5;
            float lutN = (cos(phN) * -5.5 * 0.07 * fwN + sin(phN) * 0.07) / 0.55; objectNormal = normalize(vec3(objectNormal.x - lutN * objectNormal.z, objectNormal.y, objectNormal.z)); }`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          vec4 wp4 = modelMatrix * vec4(transformed, 1.0);
          float sLocB = smoothstep(0.5, 0.72, uSnow * 1.25 + (0.5 - wp4.z / uMap.y - 0.5) * 0.5);
          vSnowB = aFx.y < 3.5 ? sLocB * aFx.x * smoothstep(0.15, 0.5, normal.y) : 0.0;
          vYtaB = vec4(wp4.xyz, aFx.y < 2.5 ? smoothstep(0.25, 0.4, normal.y) * (1.0 - smoothstep(0.9, 0.97, normal.y)) : -1.0);
          if (aFx.y > 3.5 && aFx.y < 4.5) { float fwB = aFx.x, phB = uTime * 2.6 - fwB * 5.5 + wp4.x * 0.7 + wp4.z * 0.5;          // flaggduken böljar (Johannes 2026-11-28: "så de vajar snyggt i vinden")
            float kB = petaK(modelMatrix[3].xz);          // ett tryck vid flaggan (peta.js): den fladdrar mer en stund, samma i efterbild.js
            transformed.z += (sin(phB) * 0.07 * (1.0 + 1.8 * kB) + sin(phB * 0.6 + transformed.y * 6.0) * 0.02 * (1.0 + 2.0 * kB) + sin(uTime * 11.0 - fwB * 8.0 + transformed.y * 9.0) * 0.045 * kB) * fwB; transformed.x -= (1.0 - cos(phB)) * 0.012 * fwB * (1.0 + kB); }`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vSnowB; varying vec4 vYtaB;')
        .replace('#include <color_fragment>', `#include <color_fragment>
          ${slat ? '' : `if (vYtaB.w > -0.5) {
            float narB = clamp(1.0 - fwidth(vYtaB.x) * 26.0, 0.0, 1.0);                                   // på håll flyter ytan ihop till ren färg
            vec3 rutaB = floor(vec3(vYtaB.x * 9.0 + floor(vYtaB.y * 15.0) * 0.5, vYtaB.y * 15.0, vYtaB.z * 9.0));
            float tonB = fract(sin(dot(rutaB, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
            float radB = smoothstep(0.0, 0.16, fract(vYtaB.y * 15.0));                                    // en mörk fog under varje rad
            diffuseColor.rgb *= mix(1.0, (0.9 + 0.17 * tonB) * mix(1.0, 0.8 + 0.2 * radB, vYtaB.w), narB);
          }`}
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93, 0.96, 1.0), vSnowB);`);
    };
    return mat;
  }

  // ---- husdelar -------------------------------------------------------------------------------
  function dorr(mb, x, z, h, w) { w = w || 0.14; mb.quad([x - w / 2 - 0.016, 0.045, z - 0.002], [x + w / 2 + 0.016, 0.045, z - 0.002], [x + w / 2 + 0.016, 0.066 + h, z - 0.002], [x - w / 2 - 0.016, 0.066 + h, z - 0.002], '#8a6a45', '#a5845a', 0); mb.quad([x - w / 2, 0.05, z], [x + w / 2, 0.05, z], [x + w / 2, 0.05 + h, z], [x - w / 2, 0.05 + h, z], '#2c1f16', '#3a2a1e', 0); }
  // Fönster med ljus karm och spröjs i kors
  function fonster(mb, x, y, z, s, lit) {
    const k = '#ead9b8', p = lit ? '#f0c060' : '#2f3a44', H = s * 2.2, f = 0.013, sp = 0.0045;
    mb.quad([x - s - f, y - f, z - 0.002], [x + s + f, y - f, z - 0.002], [x + s + f, y + H + f, z - 0.002], [x - s - f, y + H + f, z - 0.002], k, null, 0);
    mb.quad([x - s, y, z], [x + s, y, z], [x + s, y + H, z], [x - s, y + H, z], p, null, 0);
    mb.quad([x - sp, y, z + 0.001], [x + sp, y, z + 0.001], [x + sp, y + H, z + 0.001], [x - sp, y + H, z + 0.001], k, null, 0); mb.quad([x - s, y + H * 0.55 - sp, z + 0.001], [x + s, y + H * 0.55 - sp, z + 0.001], [x + s, y + H * 0.55 + sp, z + 0.001], [x - s, y + H * 0.55 + sp, z + 0.001], k, null, 0);
  }
  // Timrad stuga. Nocken längs x, dörren mot söder.
  function stuga(mb, w, d, h, tak, opt) {
    opt = opt || {}; const t = TAK[tak || 'torv'];
    mb.box(0, 0, 0, w + 0.08, 0.06, d + 0.08, '#8d877d', { low: '#6f6a62' });
    mb.box(0, 0.06, 0, w, h, d, opt.vagg || '#7b6650', { low: opt.vaggLag || '#4f3f31', noTop: true });
    if (!opt.vagg) for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (let k = 0; k < 4; k++) mb.box(sx * (w / 2 + 0.014), 0.06 + h * (k + 0.5) / 4 - 0.018, sz * (d / 2 + 0.014), 0.052, 0.036, 0.052, '#5e4a38');          // knutar
    for (let k = 1; k < 4; k++) { const y = 0.06 + h * k / 4; mb.quad([-w / 2 - 0.005, y - 0.012, d / 2 + 0.004], [w / 2 + 0.005, y - 0.012, d / 2 + 0.004], [w / 2 + 0.005, y + 0.012, d / 2 + 0.004], [-w / 2 - 0.005, y + 0.012, d / 2 + 0.004], '#4a3a2c', null, 0); }
    mb.gable(0, 0.06 + h, 0, w, d * (opt.brant || 0.58), d, t.c, { over: 0.1, gable: opt.gavel || '#6a5642', ridge: t.r });
    dorr(mb, opt.dx || -w * 0.18, d / 2 + 0.006, h * 0.72); fonster(mb, w * 0.24, 0.06 + h * 0.4, d / 2 + 0.006, 0.045, opt.ljus);
    if (opt.skorsten) mb.box(w * 0.22, 0.06 + h + d * 0.2, 0, 0.13, d * 0.42, 0.13, '#8d877d', { low: '#6f6a62' });
  }
  // Härbre: liten bod på stolpar med utskjutande övervåning.
  function harbre(mb) {
    for (const sx of [-0.18, 0.18]) for (const sz of [-0.14, 0.14]) mb.box(sx, 0, sz, 0.07, 0.14, 0.07, '#5a4838');
    mb.box(0, 0.14, 0, 0.5, 0.2, 0.42, '#735e49', { low: '#4f3f31', noTop: true }); mb.box(0, 0.34, 0, 0.62, 0.2, 0.5, '#7b6650', { low: '#5a4838', noTop: true });
    mb.gable(0, 0.54, 0, 0.62, 0.26, 0.5, TAK.span.c, { over: 0.08, gable: '#6a5642', ridge: TAK.span.r }); dorr(mb, 0, 0.215, 0.26, 0.1);
  }
  function lada(mb) { mb.box(0, 0, 0, 1.15, 0.42, 0.7, '#6f5c49', { low: '#473829', noTop: true }); mb.gable(0, 0.42, 0, 1.15, 0.5, 0.7, TAK.halm.c, { over: 0.12, gable: '#5f4d3c', ridge: TAK.halm.r }); mb.quad([-0.2, 0.02, 0.356], [0.2, 0.02, 0.356], [0.2, 0.36, 0.356], [-0.2, 0.36, 0.356], '#2c1f16', '#3a2a1e', 0); }
  // Sockenkyrka i vitkalkad sten med brant spåntak, kor i öster och vapenhus i söder.
  function kyrka(mb) {
    if (V.Kanda && V.Kanda.kyrka(mb)) return;          // ortens egen kyrka (kanda.js)
    mb.box(0, 0, 0, 1.5, 0.78, 0.8, '#e6dfce', { low: '#bfb7a5', noTop: true }); mb.gable(0, 0.78, 0, 1.5, 0.78, 0.8, TAK.span.c, { over: 0.08, gable: '#e6dfce', ridge: TAK.span.r });
    mb.box(0.98, 0, 0, 0.56, 0.6, 0.58, '#e2dbc9', { low: '#bfb7a5', noTop: true }); mb.gable(0.98, 0.6, 0, 0.56, 0.55, 0.58, TAK.span.c, { over: 0.06, gable: '#e2dbc9', ridge: TAK.span.r });
    mb.push().move(-0.28, 0, 0.58).rotY(Math.PI / 2); mb.box(0, 0, 0, 0.36, 0.42, 0.36, '#e2dbc9', { low: '#bfb7a5', noTop: true }); mb.gable(0, 0.42, 0, 0.36, 0.34, 0.36, TAK.span.c, { over: 0.05, gable: '#e2dbc9' }); mb.pop();
    dorr(mb, -0.28, 0.77, 0.3, 0.13);
    for (const fx of [0.15, 0.5]) fonster(mb, fx, 0.34, 0.406, 0.04, false);
    mb.box(-0.75, 1.56, 0, 0.03, 0.22, 0.03, '#3a2a1e'); mb.box(-0.75, 1.68, 0, 0.12, 0.03, 0.03, '#3a2a1e');
  }
  // Klockstapel: fristående rödtjärat klocktorn av trä.
  function klockstapel(mb) {
    mb.box(0, 0, 0, 0.46, 0.5, 0.46, '#6a3526', { low: '#45231a', noTop: true }); mb.hip(0, 0.5, 0, 0.5, 0.22, 0.5, '#4a3e34', 0.06);
    mb.box(0, 0.66, 0, 0.3, 0.42, 0.3, '#74392a', { low: '#55291e', noTop: true }); mb.box(0, 0.8, 0.151, 0.25, 0.22, 0.01, '#1e1814');
    mb.klocka(-0.055, 1.0, 0.17, 0.062, true); mb.klocka(0.075, 1.0, 0.17, 0.045);          // den stora och den lilla klockan i ljudgluggen (js/klockor.js)
    mb.hip(0, 1.08, 0, 0.34, 0.2, 0.34, '#4a3e34', 0.06); mb.cone(0, 1.24, 0, 0.09, 0.5, 6, '#4a3e34', { low: '#3a3029' });
  }
  // Domkyrka i tegel. torn: antal västtorn.
  function domkyrka(mb, torn, s) {
    if (V.Kanda && V.Kanda.dom(mb, torn, s)) return;          // ortens egen domkyrka (kanda.js)
    s = s || 1; mb.push().scale(s);
    mb.box(0, 0, 0, 2.4, 1.15, 0.9, '#9c4c38', { low: '#733526', noTop: true }); mb.gable(0, 1.15, 0, 2.4, 0.8, 0.9, '#52635f', { over: 0.05, gable: '#9c4c38', ridge: '#687a76' });
    for (const sz of [-0.62, 0.62]) { mb.box(0, 0, sz, 2.2, 0.62, 0.36, '#964733', { low: '#6e3223', noTop: true }); mb.quad([-1.1, 0.62, sz + (sz > 0 ? 0.18 : -0.18)], [1.1, 0.62, sz + (sz > 0 ? 0.18 : -0.18)], [1.1, 0.95, sz - (sz > 0 ? 0.18 : -0.18)], [-1.1, 0.95, sz - (sz > 0 ? 0.18 : -0.18)], '#52635f', '#687a76', 1); }
    for (let k = 0; k < 5; k++) { const x = -0.9 + k * 0.45; mb.box(x, 0, 0.84, 0.1, 0.7, 0.1, '#8a4230', { low: '#663022' }); mb.box(x, 0, -0.84, 0.1, 0.7, 0.1, '#8a4230', { low: '#663022' }); fonster(mb, x + 0.22, 0.2, 0.805, 0.05, false); }
    mb.cyl(1.2, 0, 0, 0.46, 0.46, 1.0, 8, '#9c4c38', { low: '#733526' }); mb.cone(1.2, 1.0, 0, 0.5, 0.6, 8, '#52635f', { low: '#3f4d4a' });
    const tz = torn === 2 ? [-0.36, 0.36] : [0];
    for (const z of tz) { if (z === tz[tz.length - 1]) { mb.box(-1.42, 1.48, z + 0.312, 0.4, 0.32, 0.01, '#1e1814'); mb.klocka(-1.5, 1.77, z + 0.33, 0.1, true); mb.klocka(-1.3, 1.77, z + 0.33, 0.07); }          // ljudgluggen åt söder med klockorna
      mb.box(-1.42, 0, z, 0.62, 2.0, 0.62, '#a5523c', { low: '#733526', noTop: true }); mb.hip(-1.42, 2.0, z, 0.66, 0.3, 0.66, '#52635f', 0.04); mb.cone(-1.42, 2.2, z, 0.2, 1.0, 6, '#5e726d', { low: '#3f4d4a' }); fonster(mb, -1.42, 1.3, z + 0.312, 0.06, false); }
    dorr(mb, -1.42, torn === 2 ? 0.675 : 0.312, 0.4, 0.2);
    mb.pop();
  }
  // Borgarhus i en stad: smalt, högt, gaveln mot gatan (söder).
  function stadshus(mb, w, d, h, puts, tak) {
    const t = TAK[tak || 'tegel'];
    const th = w * 0.6, sten = puts !== '#7b6650';          // takhöjden: lagom brant (förut 0,85 och taket stack ut som en fena)
    mb.push().rotY(Math.PI / 2); mb.box(0, 0, 0, d, h, w, puts, { low: '#6f6253', noTop: true }); mb.gable(0, h, 0, d, th, w, t.c, { over: 0.035, gable: puts, ridge: t.r }); mb.pop();
    if (sten) { for (let i = 1; i <= 3; i++) { const f = i / 4, y = h + th * f - 0.03, x = (w / 2) * (1 - f) + 0.02; for (const s of [-1, 1]) mb.box(s * x, y, d / 2 - 0.035, 0.075, 0.07, 0.075, puts, { low: puts }); } mb.box(0, h + th - 0.02, d / 2 - 0.035, 0.08, 0.08, 0.075, puts, { low: puts }); }          // trappgavel
    fonster(mb, 0, h + th * 0.22, d / 2 + 0.006, 0.026, false);          // gavelfönster
    dorr(mb, -w * 0.15, d / 2 + 0.006, 0.26, 0.11); fonster(mb, w * 0.2, 0.12, d / 2 + 0.006, 0.04, false); fonster(mb, -w * 0.2, h * 0.62, d / 2 + 0.006, 0.035, false); fonster(mb, w * 0.2, h * 0.62, d / 2 + 0.006, 0.035, false);
  }
  function mur(mb, x0, z0, x1, z1, h) {
    const dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz), a = Math.atan2(-dz, dx);
    mb.push().move((x0 + x1) / 2, 0, (z0 + z1) / 2).rotY(a); mb.box(0, 0, 0, L, h, 0.16, '#9a948a', { low: '#6f6a62' });
    for (let k = 0; k < Math.floor(L / 0.22); k++) mb.box(-L / 2 + 0.11 + k * 0.22, h, 0.05, 0.1, 0.09, 0.06, '#9a948a', { low: '#827c73' });
    mb.pop();
  }
  function glugg(mb, x, y, z, h) { mb.quad([x - 0.016, y, z], [x + 0.016, y, z], [x + 0.016, y + h, z], [x - 0.016, y + h, z], '#1e1a17', null, 0); }          // skottglugg
  function port(mb, x, z, w, h) { mb.quad([x - w / 2 - 0.03, 0, z - 0.002], [x + w / 2 + 0.03, 0, z - 0.002], [x + w / 2 + 0.03, h + 0.05, z - 0.002], [x - w / 2 - 0.03, h + 0.05, z - 0.002], '#7f786d', '#8f887c', 0); mb.quad([x - w / 2, 0, z], [x + w / 2, 0, z], [x + w / 2, h * 0.75, z], [x - w / 2, h * 0.75, z], '#2a2018', '#3a2c20', 0); mb.tri([x - w / 2, h * 0.75, z], [x + w / 2, h * 0.75, z], [x, h, z], '#3a2c20', 0); }
  function rundtorn(mb, x, z, r, h, sten, tak, spets) { glugg(mb, x, h * 0.45, z + r * 0.97 + 0.004, 0.12); glugg(mb, x, h * 0.75, z + r * 0.955 + 0.004, 0.1); mb.cyl(x, 0, z, r, r * 0.94, h, 9, sten || '#9a948a', { low: '#6a655d' }); mb.cyl(x, h, z, r * 1.1, r * 1.1, 0.1, 9, sten || '#9a948a', { low: '#827c73' }); mb.cone(x, h + 0.1, z, r * 1.15, spets || r * 1.5, 9, tak || '#4a3e34', { low: '#372e28' }); }
  function fyrtorn(mb, x, z, w, h, sten, tak) { glugg(mb, x, h * 0.5, z + w / 2 + 0.004, 0.13); fonster(mb, x, h * 0.72, z + w / 2 + 0.005, 0.03, false); mb.box(x, 0, z, w, h, w, sten || '#9a948a', { low: '#6a655d', noTop: true }); mb.hip(x, h, z, w, w * 0.8, w, tak || '#4a3e34', 0.06); }

  // Borgar. Varje sort har en tydlig siluett.
  function borg(mb, sort, steg) {
    if (V.Kanda && V.Kanda.borg(mb, sort, steg)) return;          // ortens egen borg, så som den såg ut det året (kanda.js)
    if (sort === 'liten') {
      mur(mb, -1, 0.8, 1, 0.8, 0.5); mur(mb, -1, -0.8, 1, -0.8, 0.5); mur(mb, -1, -0.8, -1, 0.8, 0.5); mur(mb, 1, -0.8, 1, 0.8, 0.5);
      port(mb, -0.45, 0.885, 0.3, 0.34); fyrtorn(mb, -0.1, -0.2, 0.8, 1.25, '#a39c90', '#4a3e34'); rundtorn(mb, 1, 0.8, 0.3, 0.8); rundtorn(mb, -1, 0.8, 0.26, 0.7); mb.box(0.5, 0, -0.35, 0.6, 0.5, 0.5, '#a39c90', { low: '#6a655d', noTop: true }); mb.gable(0.5, 0.5, -0.35, 0.6, 0.3, 0.5, '#4a3e34', { gable: '#a39c90' });
    } else if (sort === 'kalmar') {
      mur(mb, -1.1, 1.1, 1.1, 1.1, 0.62); mur(mb, -1.1, -1.1, 1.1, -1.1, 0.62); mur(mb, -1.1, -1.1, -1.1, 1.1, 0.62); mur(mb, 1.1, -1.1, 1.1, 1.1, 0.62);
      for (const [x, z] of [[-1.1, -1.1], [1.1, -1.1], [-1.1, 1.1], [1.1, 1.1]]) rundtorn(mb, x, z, 0.38, 1.05, '#a8a093', '#4a3e34', 0.7);
      mb.box(0, 0, -0.5, 1.5, 0.9, 0.6, '#aaa295', { low: '#6a655d', noTop: true }); mb.gable(0, 0.9, -0.5, 1.5, 0.45, 0.6, '#4a3e34', { gable: '#aaa295' }); fyrtorn(mb, -0.55, 0.25, 0.55, 1.2, '#a8a093'); mb.box(0.4, 0, 0.3, 0.8, 0.6, 0.5, '#a39c90', { low: '#6a655d', noTop: true }); mb.gable(0.4, 0.6, 0.3, 0.8, 0.35, 0.5, '#4a3e34', { gable: '#a39c90' });
    } else if (sort === 'stockholm') {
      // Stockholms slott: det runda kärntornet från 1200-talet mitt i en muromgärdad borg. Namnet Tre Kronor kom först 1588.
      mur(mb, -1.7, 1.2, 1.7, 1.2, 0.75); mur(mb, -1.7, -1.2, 1.7, -1.2, 0.75); mur(mb, -1.7, -1.2, -1.7, 1.2, 0.75); mur(mb, 1.7, -1.2, 1.7, 1.2, 0.75);
      port(mb, -0.75, 1.285, 0.34, 0.4); for (const [x, z] of [[-1.7, -1.2], [1.7, -1.2], [-1.7, 1.2], [1.7, 1.2]]) fyrtorn(mb, x, z, 0.52, 1.1, '#a39c90');
      for (const y of [0.7, 1.25, 1.7]) fonster(mb, 0.2, y, -0.1 + 0.565, 0.035, y < 1);          // fönster i kärntornet
      mb.cyl(0.2, 0, -0.1, 0.56, 0.52, 2.0, 12, '#aba395', { low: '#6a655d' }); mb.cyl(0.2, 2.0, -0.1, 0.62, 0.62, 0.14, 12, '#aba395', { low: '#8a8479' }); mb.cone(0.2, 2.14, -0.1, 0.6, 0.7, 12, '#4a3e34', { low: '#372e28' });
      mb.box(-0.95, 0, -0.65, 1.1, 0.95, 0.6, '#a8a093', { low: '#6a655d', noTop: true }); mb.gable(-0.95, 0.95, -0.65, 1.1, 0.4, 0.6, '#4a3e34', { gable: '#a8a093' });
      mb.box(1.05, 0, 0.5, 0.9, 0.8, 0.55, '#a39c90', { low: '#6a655d', noTop: true }); mb.gable(1.05, 0.8, 0.5, 0.9, 0.36, 0.55, '#4a3e34', { gable: '#a39c90' }); fyrtorn(mb, 0, 1.2, 0.5, 0.95, '#9a948a');
    } else if (sort === 'gripsholm') {
      // Fyra torn kring en sluten borggård, tegel på en sockel av gråsten. Byggs steg för steg från 1537, kärnan klar omkring 1545.
      // Hur tornens tak såg ut på 1500-talet står inte (sv. Wikipedia, Gripsholms slott, läst 2026-11-29), så enkla spetsiga tak i stället för kopparkupoler.
      const T = [[-0.85, -0.7, 0.5, 1.55], [0.9, -0.6, 0.44, 1.35], [-0.8, 0.75, 0.4, 1.2], [0.85, 0.8, 0.46, 1.4]], n = Math.min(4, 1 + steg);
      for (let k = 0; k < n; k++) { const t = T[k]; mb.cyl(t[0], 0, t[1], t[2], t[2] * 0.95, t[3], 10, '#a1503a', { low: '#733526' }); mb.cyl(t[0], t[3], t[1], t[2] * 1.06, t[2] * 1.06, 0.08, 10, '#a1503a', { low: '#8a4230' }); mb.cone(t[0], t[3] + 0.08, t[1], t[2] * 1.1, t[2] * 1.3, 10, '#4a3e34', { low: '#372e28' }); }
      if (steg >= 1) { mb.box(0, 0, -0.75, 1.5, 0.95, 0.5, '#9c4c38', { low: '#733526', noTop: true }); mb.gable(0, 0.95, -0.75, 1.5, 0.4, 0.5, TAK.tegel.c, { gable: '#9c4c38', ridge: TAK.tegel.r }); }
      if (steg >= 2) { mb.push().rotY(Math.PI / 2); mb.box(0, 0, 0.95, 1.2, 0.85, 0.45, '#9c4c38', { low: '#733526', noTop: true }); mb.gable(0, 0.85, 0.95, 1.2, 0.36, 0.45, TAK.tegel.c, { gable: '#9c4c38', ridge: TAK.tegel.r }); mb.pop(); }
      if (steg >= 3) { mb.box(0.05, 0, 0.85, 1.4, 0.8, 0.45, '#9c4c38', { low: '#733526', noTop: true }); mb.gable(0.05, 0.8, 0.85, 1.4, 0.36, 0.45, TAK.tegel.c, { gable: '#9c4c38', ridge: TAK.tegel.r }); mb.push().rotY(Math.PI / 2); mb.box(0, 0, -0.9, 1.2, 0.85, 0.45, '#9c4c38', { low: '#733526', noTop: true }); mb.gable(0, 0.85, -0.9, 1.2, 0.36, 0.45, TAK.tegel.c, { gable: '#9c4c38', ridge: TAK.tegel.r }); mb.pop(); }
      if (steg < 3) stallning(mb, 0.1, 0.1, 1.2, 1.0 + steg * 0.2);
    } else if (sort === 'vadstena') {
      mb.box(0, 0, 0, 2.6, 1.0, 0.75, '#b9b0a0', { low: '#7a7469', noTop: true }); mb.gable(0, 1.0, 0, 2.6, 0.5, 0.75, '#52635f', { gable: '#b9b0a0', ridge: '#6d807b' });
      fyrtorn(mb, 0, 0, 0.62, 1.7, '#bdb4a4', '#52635f'); mb.cone(0, 2.15, 0, 0.12, 0.6, 6, '#52635f');
      for (const [x, z] of [[-1.7, -0.9], [1.7, -0.9], [-1.7, 0.9], [1.7, 0.9]]) { mb.cyl(x, 0, z, 0.5, 0.46, 0.55, 10, '#a8a093', { low: '#6a655d' }); mb.cone(x, 0.55, z, 0.52, 0.3, 10, '#52635f', { low: '#3f4d4a' }); }
      mur(mb, -1.7, 0.9, 1.7, 0.9, 0.42); mur(mb, -1.7, -0.9, 1.7, -0.9, 0.42); mur(mb, -1.7, -0.9, -1.7, 0.9, 0.42); mur(mb, 1.7, -0.9, 1.7, 0.9, 0.42);
    } else if (sort === 'viborg') {
      mb.cyl(0, 0, 0, 0.5, 0.44, 2.3, 10, '#e2dccd', { low: '#a39c90' }); mb.cone(0, 2.3, 0, 0.5, 0.7, 10, '#4a3e34', { low: '#372e28' });
      mur(mb, -1.2, 0.9, 1.2, 0.9, 0.6); mur(mb, -1.2, -0.9, 1.2, -0.9, 0.6); mur(mb, -1.2, -0.9, -1.2, 0.9, 0.6); mur(mb, 1.2, -0.9, 1.2, 0.9, 0.6);
      mb.box(0.75, 0, -0.3, 0.7, 0.85, 0.9, '#d8d1c0', { low: '#9a948a', noTop: true }); mb.gable(0.75, 0.85, -0.3, 0.7, 0.4, 0.9, '#4a3e34', { gable: '#d8d1c0' }); rundtorn(mb, -1.2, 0.9, 0.3, 0.9, '#d8d1c0');
    }
  }
  function stallning(mb, x, z, w, h) {       // byggnadsställning av ljust virke
    for (const sx of [-w / 2, 0, w / 2]) for (const sz of [-w / 2, w / 2]) mb.box(x + sx, 0, z + sz, 0.04, h, 0.04, '#b9935f');
    for (let y = 0.35; y < h; y += 0.35) { mb.box(x, y, z + w / 2, w, 0.03, 0.05, '#b9935f'); mb.box(x, y, z - w / 2, w, 0.03, 0.05, '#b9935f'); mb.box(x, y, z, w * 0.9, 0.02, w, '#c9a46f', { snowTop: 0.3 }); }
  }
  // Gruvan: dagbrott med stenkant, spel (vindspel), hyttor och malmhögar.
  function gruvhal(mb, r) {
    mb.cyl(0, 0.012, 0, r, r * 0.9, 0.004, 14, '#241f1c', { cap: '#1c1816', capSnow: 0 });
    for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283, rr = r * (1 + ((k * 7) % 5) * 0.03); mb.blob(Math.cos(a) * rr, 0.04, Math.sin(a) * rr, 0.2 + (k % 3) * 0.05, 0.13, 0.18, '#857f77', { top: '#9d968c', low: '#5f5a54' }); }
    mb.cyl(0, 0.014, 0, r * 0.55, r * 0.5, 0.003, 10, '#120f0e', { cap: '#0d0b0a', capSnow: 0 });
  }
  function spel(mb) {
    for (const s of [-1, 1]) { mb.push().move(s * 0.22, 0, 0).rotZ(s * 0.28); mb.box(0, 0, 0, 0.05, 0.62, 0.05, '#7b6650'); mb.pop(); }
    mb.push().move(0, 0.42, 0).rotZ(Math.PI / 2); mb.cyl(0, -0.2, 0, 0.07, 0.07, 0.4, 6, '#5a4838'); mb.pop();
    mb.gable(0, 0.56, 0, 0.5, 0.16, 0.34, '#4a3e34', { over: 0.04 });
  }
  function hytta(mb, hjul) {
    mb.box(0, 0, 0, 0.8, 0.36, 0.6, '#8d877d', { low: '#5f5a54', noTop: true }); mb.gable(0, 0.36, 0, 0.8, 0.32, 0.6, '#4a3e34', { over: 0.08, gable: '#6a5642' });
    mb.box(0.2, 0.3, -0.05, 0.2, 0.62, 0.2, '#7a746b', { low: '#5f5a54' }); dorr(mb, -0.15, 0.306, 0.24, 0.13);
    if (hjul) { mb.push().move(-0.48, 0.3, 0).rotZ(Math.PI / 2); mb.cyl(0, -0.04, 0, 0.3, 0.3, 0.08, 10, '#6b5743', { cap: '#5a4838' }); mb.pop(); }
  }
  function mila(mb) { mb.cone(0, 0, 0, 0.34, 0.34, 8, '#2e2824', { low: '#1f1b18', tip: '#3a332e', snowLow: 0, snowTip: 0.2 }); }
  function malm(mb, c) { mb.blob(0, 0.05, 0, 0.2, 0.12, 0.18, c, { low: '#3a2a22' }); mb.blob(0.16, 0.04, 0.08, 0.13, 0.09, 0.12, c, { low: '#3a2a22' }); }
  function talt(mb) { mb.hip(0, 0, 0, 0.44, 0.36, 0.44, '#d8cdb2', 0); mb.box(0, 0.36, 0, 0.02, 0.1, 0.02, '#5a4838'); }
  function eld(mb) { for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283; mb.blob(Math.cos(a) * 0.1, 0.02, Math.sin(a) * 0.1, 0.045, 0.03, 0.045, '#6f6a62'); } const k0 = mb.kind; mb.kind = 3; mb.cone(0, 0.02, 0, 0.07, 0.2, 5, '#ffb030', { tip: '#ffe9a0', low: '#ff6a1a', snowLow: 0, snowTip: 0 }); mb.kind = k0; }
  function brygga(mb, len) { mb.box(0, 0.05, len / 2, 0.3, 0.04, len, '#8a7256', { low: '#5a4838' }); for (let k = 0; k < len; k += 0.4) for (const s of [-0.13, 0.13]) mb.box(s, -0.2, k + 0.1, 0.05, 0.27, 0.05, '#4f3f31'); }
  function gardsgard(mb, x0, z0, x1, z1) { const L = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(-(z1 - z0), x1 - x0); mb.push().move((x0 + x1) / 2, 0, (z0 + z1) / 2).rotY(a); for (let k = -L / 2; k < L / 2; k += 0.16) { mb.push().move(k, 0, 0).rotZ(-0.9); mb.box(0, -0.02, 0, 0.022, 0.26, 0.022, '#8f8475'); mb.pop(); } mb.box(0, 0.09, 0, L, 0.02, 0.02, '#8f8475'); mb.pop(); }
  function stand(mb) { for (const sx of [-0.2, 0.2]) for (const sz of [-0.12, 0.12]) mb.box(sx, 0, sz, 0.03, 0.3, 0.03, '#6b5743'); mb.box(0, 0.14, 0, 0.44, 0.03, 0.28, '#8a7256'); mb.gable(0, 0.3, 0, 0.46, 0.1, 0.3, '#b8482f', { over: 0.03 }); }
  // Skrov på stapelbädden (Stora Kravelen byggs i Stockholm 1532).
  function stapel(mb) { mb.box(0, 0.08, 0, 1.5, 0.22, 0.4, '#7b6650', { low: '#4f3f31' }); mb.box(0.62, 0.3, 0, 0.3, 0.18, 0.36, '#735e49'); mb.box(-0.6, 0.3, 0, 0.36, 0.26, 0.38, '#735e49'); for (let k = -0.6; k <= 0.6; k += 0.3) mb.box(k, 0, 0.3, 0.04, 0.36, 0.04, '#b9935f'), mb.box(k, 0, -0.3, 0.04, 0.36, 0.04, '#b9935f'); }

  // ---- små saker till de särskilda nivåerna (D.TIOTAL, 2026-11-29) ----
  // En eka: en liten roddbåt, uppdragen på stranden.
  function eka(mb) { mb.box(0, 0.0, 0, 0.17, 0.07, 0.44, '#6f5540', { low: '#4a3628', top: '#5a4534' }); mb.tri([-0.085, 0.0, 0.22], [0.085, 0.0, 0.22], [0, 0.0, 0.34], '#4a3628', 0); mb.tri([0.085, 0.07, 0.22], [-0.085, 0.07, 0.22], [0, 0.08, 0.34], '#5a4534', 0); mb.box(0, 0.05, 0.02, 0.15, 0.012, 0.05, '#8a7256'); }
  // En hässja där fisken torkar: två stolpar och tre stänger.
  function hassja(mb) { for (const x of [-0.26, 0.26]) mb.box(x, 0, 0, 0.035, 0.4, 0.035, '#6b5743'); for (const y of [0.17, 0.27, 0.37]) mb.box(0, y, 0, 0.58, 0.018, 0.018, '#8f8475'); for (let k = -0.2; k <= 0.2; k += 0.08) mb.box(k, 0.31, 0, 0.025, 0.06, 0.012, '#9aa3a8'); }
  // En skottavla av halm på en bock, för bågskyttarna. Tavlan vänder sig mot +z.
  function skottavla(mb) { for (const x of [-0.1, 0.1]) mb.box(x, 0, -0.05, 0.03, 0.3, 0.03, '#6b5743'); mb.push().move(0, 0.27, 0).rotX(Math.PI / 2); mb.cyl(0, -0.04, 0, 0.15, 0.15, 0.07, 12, '#c9a85c', { cap: '#d8bd73' }); mb.cyl(0, 0.031, 0, 0.09, 0.09, 0.006, 12, '#b8482f', { cap: '#b8482f' }); mb.cyl(0, 0.037, 0, 0.04, 0.04, 0.006, 10, '#e8e0cc', { cap: '#e8e0cc' }); mb.pop(); }
  // En skuta vid bryggan: ett litet handelsfartyg med en mast och seglet beslaget (som i husniva.js).
  function skutaB(mb) { mb.box(0, -0.07, 0, 0.32, 0.17, 0.78, '#6f5540', { low: '#4a3628', top: '#8a7256' }); mb.tri([-0.16, -0.07, 0.39], [0.16, -0.07, 0.39], [0, -0.07, 0.66], '#4a3628', 0); mb.tri([0.16, 0.1, 0.39], [-0.16, 0.1, 0.39], [0, 0.13, 0.66], '#8a7256', 0);
    mb.quad([-0.16, -0.07, 0.39], [0, -0.07, 0.66], [0, 0.13, 0.66], [-0.16, 0.1, 0.39], '#5a4534', '#6f5540', 0); mb.quad([0, -0.07, 0.66], [0.16, -0.07, 0.39], [0.16, 0.1, 0.39], [0, 0.13, 0.66], '#5a4534', '#6f5540', 0);
    mb.box(0, 0.1, -0.3, 0.33, 0.1, 0.2, '#7b6048', { low: '#5a4534', top: '#8a7256' }); mb.box(0, 0.1, 0.06, 0.03, 0.72, 0.03, '#5a4838'); mb.box(0, 0.66, 0.06, 0.4, 0.025, 0.025, '#5a4838'); mb.box(0, 0.62, 0.06, 0.36, 0.045, 0.05, '#d8ccb0', { low: '#bfb39a' }); }

  // ---- en tomt håller reda på var det redan står något ----------------------------------------
  class Tomt {
    constructor(base, p) { this.b = base; this.p = p; this.K = K; this.occ = []; this.vag = [];
      // vägarna in till platsen hålls fria, så blir det gator mellan husen
      // vägen hålls fri ända ut förbi förstäderna, med punkter tätt nog att inget hus hamnar mellan dem (Johannes 2026-11-29: budet gick in i husen)
      const R0 = V.Rike.radie ? V.Rike.radie(base) : V.Rike.RADIE[base.slag] * (base.stor ? 1.35 : 1), ut0 = Math.max(9, R0 * 1.35 + 0.5);
      for (const pts0 of (V.Rike.vagarVid ? V.Rike.vagarVid(base.id) : [])) {
        const pts = []; for (let k = 0; k < pts0.length; k++) { if (k) { const a = pts0[k - 1], b = pts0[k], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.45); for (let j = 1; j < n; j++) pts.push([a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]); } pts.push(pts0[k]); }
        let last = null; for (const q of pts) { const d = Math.hypot(q[0] - p.x, q[1] - p.z); if (d > ut0) break; if (last && Math.hypot(q[0] - last[0], q[1] - last[1]) < 0.4) continue; last = q; this.occ.push([(q[0] - p.x) / K, (q[1] - p.z) / K, 0.36]); this.vag.push([(q[0] - p.x) / K, (q[1] - p.z) / K]); } }
      for (const h of V.DATA.BYGGNADER) if (h.plats === base.id && !h.niva && h.x !== undefined && h.id !== 'torn') { this.occ.push([h.x, h.z, h.tomt && V.Game && V.Game.s && V.Game.s.varld === (h.varld || 0) ? h.tomt : 0.75]);          // köpta byggnader har sin plats från början (tomt: rådstugan har en tom tomt runt sig att växa på, husniva.js)
        if (h.sikt) for (const q of h.sikt) this.occ.push([h.x + q[0], h.z + q[1], q[2]]); }          // sikt: en fri gång söderut, så att inga hus skymmer byggnaden för kameran (Johannes 2026-11-29)
      // inga hus på platserna strax utanför staden (Stäket, Vädla, Brunkeberg och Brännkyrka vid Stockholm, där det står en borg, ett läger eller ett slag)
      if (V.Rike.P && V.Rike.P[base.id] === p) for (const id of (V.Rike.GRANNAR && V.Rike.GRANNAR[base.id]) || []) { const q = V.Rike.P[id]; if (q) this.occ.push([(q.x - p.x) / K, (q.z - p.z) / K, 2.6 / K]); }
      this.rnd = Geo.rng(base.id.length * 7919 + base.id.charCodeAt(0) * 131 + base.id.charCodeAt(1)); this.R = R0; }
    ok(x, z, r) {
      const wx = this.p.x + x * K, wz = this.p.z + z * K; if (Geo.sdAt(wx, wz) < 0.45 || Geo.riverAt(wx, wz) < 0.3) return false;
      for (const o of this.occ) if (Math.hypot(o[0] - x, o[1] - z) < o[2] + r) return false;
      if (V.Rike.naraVag && V.Rike.naraVag(wx, wz, (0.36 + r) * K)) return false;          // inga hus på någon landsväg, också de som bara går förbi (rike.js naraVag)
      return true;
    }
    // Står en byggnad med halva bredden r (tomtens mått) helt på land? Mitten och åtta punkter runt om får inte ligga i vattnet eller i ån.
    torr(x, z, r) { for (let k = -1; k < 8; k++) { const a = k * 0.785, d = k < 0 ? 0 : r, wx = this.p.x + (x + Math.cos(a) * d) * K, wz = this.p.z + (z + Math.sin(a) * d) * K; if (Geo.sdAt(wx, wz) < 0.3 || Geo.riverAt(wx, wz) < 0.15) return false; } return true; }
    // Slottet, domkyrkan, kyrkan och myntet där de ska stå (q), eller på det närmaste land som är ledigt, inte närmare mitten än dmin (där torget ligger).
    // Sedan 2026-12-02 står platserna där de låg, ofta vid stranden (rike.js STRAND, paket 2 i rapporten om kartans geografi), och då kan
    // byggnadens vanliga ställe i tomten ligga i vattnet. Står den redan på land flyttas den inte.
    land(q, r, dmin) {
      if (this.torr(q[0], q[1], r)) return q;          // som förut, utan att se efter vägarna (domkyrkans och kyrkans vanliga ställen)
      const dmax = Math.max(Math.hypot(q[0], q[1]), dmin) + 1.0; let bast = null, bd = 1e9;
      for (let x = -dmax; x <= dmax; x += 0.25) for (let z = -dmax; z <= dmax; z += 0.25) { const h = Math.hypot(x, z), e = Math.hypot(x - q[0], z - q[1]); if (h < dmin || h > dmax || e >= bd) continue; if (this.ok(x, z, 0.6) && this.torr(x, z, r)) { bast = [x, z]; bd = e; } }
      return bast || q;
    }
    take(x, z, r) { this.occ.push([x, z, r]); }
    // Hur långt ut orten får bygga (världens mått): inte mer än knappt halvvägs till nästa plats i spelet, och en bit ifrån de små städerna
    // (orter.js, ett par hus stora). Förut växte Västerås ända upp i Sala (Johannes 2026-11-30: "västerås och sala och runt där är de riktigt tätt").
    takR() {
      if (this._tak !== undefined) return this._tak; const p = this.p; let d = 1e9;
      for (const b of V.DATA.BASER) { if (b.id === this.b.id) continue; const q = V.Rike.P[b.id]; if (q) d = Math.min(d, Math.hypot(q.x - p.x, q.z - p.z) * 0.45); }
      if (V.Orter && V.Orter.lage) for (const st of V.Orter.STADER) { if (!V.Orter.lage(st, arNu()).n) continue; const q = Geo.place(st[1], st[2]), e = Math.hypot(q.x - p.x, q.z - p.z); d = Math.min(d, e * 0.7, e - 2.5); }
      return this._tak = Math.max(2.6, d);
    }
    // hitta en ledig plats i ringen rmin..rmax
    find(rmin, rmax, r) {
      const T = this.takR() / K; if (rmax > T) { rmax = T; rmin = Math.min(rmin, T * 0.55); }          // inte utanför taket mot grannen
      for (let k = 0; k < 60; k++) { const a = this.rnd() * 6.283, d = rmin + this.rnd() * (rmax - rmin) * (0.4 + k / 100), x = Math.cos(a) * d, z = Math.sin(a) * d * 0.9; if (this.ok(x, z, r)) { this.take(x, z, r); return [x, z]; } }
      return null;
    }
    y(x, z) { return (Geo.groundAt(this.p.x + x * K, this.p.z + z * K) - this.p.y) / K; }
    // Huset vänder dörren mot den närmaste vägen, eller mot mitten av platsen om ingen väg är nära (förut stod husen åt alla håll).
    vand(x, z) {
      let bx = 0, bz = 0.5, bd = 2.2; for (const q of this.vag) { const d = Math.hypot(q[0] - x, q[1] - z); if (d < bd) { bd = d; bx = q[0]; bz = q[1]; } }
      return Math.atan2(bx - x, bz - z) + (this.rnd() - 0.5) * 0.2;
    }
    // Stadsplanen (Johannes 2026-11-27). Vägarna in till staden blir dess gator. Där de möts ligger torget. Husen står tätt i rader på båda sidor
    // om gatorna, med gaveln och dörren mot gatan, som i en medeltida stad. Smala gränder går ut från gatorna med fler hus. Tomterna är
    // sorterade från torget och utåt, så staden växer längs sina gator. Är staden omgiven av en mur står alla hus innanför den.
    plan() {
      if (this._plan) return this._plan;
      const b = this.b, p = this.p, k = b.stor ? 1.45 : 1, Rw = this.R / K * 0.92, rnd = Geo.rng(b.id.length * 131 + b.id.charCodeAt(0) * 7 + 17);
      const P = this._plan = { hus: [], torg: null };
      const ell = (x, z) => Math.sqrt((x * x) / (Rw * Rw) + (z * z) / (Rw * Rw * 0.72)) * Rw, inne = (x, z) => b.mur ? (ell(x, z) < Rw - 0.55 || (!b.mur0 && ell(x, z) > Rw + 0.55 && Math.hypot(x, z) < this.R / K * 1.25)) : Math.hypot(x, z) < this.R / K * (b.slag === 'stad' ? 1.6 : 1.15) && Math.hypot(x, z) * K < this.takR();          // en stad får förstäder längre ut när den växer          // är staden omgiven av en mur står husen innanför, och när det blir fullt där växer förstäder utanför (som på malmarna kring Stockholm)
      // en tomt: läge, vart dörren vetter (fx, fz), ordning (d) och gatbiten framför huset (seg)
      const lot = (x, z, fx, fz, d, seg) => { if (inne(x, z)) P.hus.push({ x: x + (rnd() - 0.5) * 0.03, z: z + (rnd() - 0.5) * 0.03, a: Math.atan2(fx, fz) + (rnd() - 0.5) * 0.06, d, seg }); };
      const vagar = (V.Rike.vagarVid ? V.Rike.vagarVid(b.id) : []).map(pts => pts.map(q => [(q[0] - p.x) / K, (q[1] - p.z) / K])).filter(l => l.length > 1);
      // torget: långt åt det håll stranden går (eller längs den första vägen in)
      let ux = 1, uz = 0;
      if (p.hav) { const dx = p.hav.x - p.x, dz = p.hav.z - p.z, L = Math.hypot(dx, dz) || 1; ux = -dz / L; uz = dx / L; }
      else if (vagar[0]) { const q = vagar[0].find(q => Math.hypot(q[0], q[1]) > 2) || vagar[0][vagar[0].length - 1], L = Math.hypot(q[0], q[1]) || 1; ux = q[0] / L; uz = q[1] / L; }
      const sp = V.Stadsplan ? V.Stadsplan(b.id, p) : null; if (sp && sp.u) { ux = sp.u[0]; uz = sp.u[1]; }          // stadens egen plan efter verkligheten (orter.js): gatorna längs ån eller stranden
      // PROV (tydlig stadsplan): ett enda gatunät i torgets riktning. Gatorna går längs u (längs ån eller stranden) var GS:e längdenhet,
      // gränderna tvärs över var AL:e. Torget är ett obebyggt kvarter mitt i staden, med husen runt om vända mot det. Husen står
      // i rader med gaveln mot gatan, alla i gatans riktning. Inga hus längs vägarna in utanför nätet: vägarna hålls fria (tomtens occ).
      let cx = sp && sp.torg ? sp.torg[0] : 0, cz = sp && sp.torg ? sp.torg[1] : 0.2;
      const vx = -uz, vz = ux, GS = b.stor ? 1.75 : 2.1, AL = 2.6, RAD = b.stor ? 0.5 : 0.62, TU = AL / 2 - 0.2, TV = GS / 2 - 0.2, T = P.torg = { x: cx, z: cz, ux, uz, vx, vz, TU, TV, a: Math.atan2(ux, uz) };
      // står torget i ån eller i vattnet (Uppsala: Fyrisån går genom mitten) flyttas det till närmaste torra plats, inte där slottet eller domkyrkan står
      { const tor = (x, z) => [[0, 0], [1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0]].every(c => this.torr(x + c[0] * TU * ux + c[1] * TV * vx, z + c[0] * TU * uz + c[1] * TV * vz, 0.12)) && ![sp && sp.borg, sp && sp.dom].some(q => q && Math.hypot(q[0] - x, q[1] - z) < 2.4);
        if (!(sp && sp.torg) && !tor(cx, cz)) { let bd = 1e9, bq = null; for (let x = -3.5; x <= 3.5; x += 0.25) for (let z = -3.5; z <= 3.5; z += 0.25) { const d = Math.hypot(x - cx, z - cz); if (d < bd && tor(x, z)) { bd = d; bq = [x, z]; } } if (bq) { cx = T.x = bq[0]; cz = T.z = bq[1]; } } }
      const ore = sp && sp.oregelbunden, bojd = (u, j) => ore ? 0.16 * Math.sin(u * 0.33 + j * 1.7) * Math.min(1, Math.abs(u) / 3) : 0, lut = (u, j) => ore ? 0.16 * 0.33 * Math.cos(u * 0.33 + j * 1.7) * Math.min(1, Math.abs(u) / 3) : 0;          // gatorna böjer sig mjukt utanför torget, båda sidor lika
      const UV = (u, v) => [cx + u * ux + v * vx, cz + u * uz + v * vz];
      T.stand = [[-0.55, -0.4], [0.55, 0.4], [0.55, -0.4], [-0.55, 0.4]].map(q => UV(q[0] * TU, q[1] * TV));
      T.brunn = UV(0, 0);
      for (let j = -4; j <= 5; j++) for (const s of [-1, 1]) for (let i = -13; i <= 13; i++) {
        const gv = (j - 0.5) * GS, u = i * 0.66 + 0.33, m = ((u + AL / 2) % AL + AL) % AL; if (m < 0.5 || m > AL - 0.5) continue;          // gränden
        const v = gv + s * RAD + bojd(u, j); if (Math.abs(u) < TU + 0.25 && Math.abs(v) < TV + 0.1) continue;          // torget är fritt
        const q = UV(u, v), fx = -s * vx + lut(u, j) * ux * -s, fz = -s * vz + lut(u, j) * uz * -s, vidTorg = Math.abs(u) < TU + 0.9 && Math.abs(v) < TV + 0.9;
        lot(q[0], q[1], fx, fz, (vidTorg ? -3 : 0) + Math.hypot(u, v * 1.2) + (b.mur && ell(q[0], q[1]) > Rw ? 6 : 0), vidTorg ? 'torg' : [UV(u - 0.36, gv + bojd(u, j)), UV(u + 0.36, gv + bojd(u, j))]);
      }
      // vägarna in genom staden blir dess huvudgator: hus tätt längs dem med gaveln mot vägen (som förut, men utan gränder åt sidorna).
      // Rutnätets tomter som skulle stå på vägen eller i vägen för husen längs den tas bort, så att raderna inte krockar.
      const vagHus = [];
      vagar.forEach(pts => { let acc = 0, nasta = 0.4;
        for (let i = 1; i < pts.length; i++) {
          const ax = pts[i - 1][0], az = pts[i - 1][1], bx = pts[i][0], bz = pts[i][1], L = Math.hypot(bx - ax, bz - az); if (L < 1e-6) continue;
          const nx = -(bz - az) / L, nz = (bx - ax) / L;
          while (nasta <= acc + L) { const f = (nasta - acc) / L, x = ax + (bx - ax) * f, z = az + (bz - az) * f; nasta += 0.66;
            for (const s of [-1, 1]) { const hx = x + nx * s * 0.7, hz = z + nz * s * 0.7, dx = hx - cx, dz = hz - cz;
              if (Math.abs(dx * ux + dz * uz) < TU + 0.4 && Math.abs(dx * vx + dz * vz) < TV + 0.4) continue;          // inte på torget
              if (this.vag.some(q => Math.hypot(q[0] - hx, q[1] - hz) < 0.62)) continue;          // inte på en annan väg
              if (!inne(hx, hz)) continue; vagHus.push({ x: hx, z: hz, a: Math.atan2(-nx * s, -nz * s), d: Math.hypot(dx, dz) * 1.05 + 1.5, seg: null }); } }
          acc += L; if (Math.hypot(ax, az) > this.R / K * 1.6) break;
        } });
      P.hus = P.hus.filter(q => !this.vag.some(r => Math.hypot(r[0] - q.x, r[1] - q.z) < 0.62) && !vagHus.some(r => Math.hypot(r.x - q.x, r.z - q.z) < 0.6)).concat(vagHus);
      P.hus.sort((a, c) => a.d - c.d);
      return P;
    }
    // Står tomten framför kyrkan eller domkyrkan, sett från kameran (som alltid tittar norrut)? Där byggs inga hus, så att kyrkan syns
    // (Johannes 2026-12-03: "Gillar inte husen som täcker kyrkan"). Domkyrkan är ungefär 2,4 × skalan lång, sockenkyrkan ungefär 2.
    framfor(x, z) {
      const s = this.b.stor ? 0.8 : 0.72, k = [];
      if (this.domPos) k.push([this.domPos[0], this.domPos[1], 1.75 * s + 0.1, 3.6]);          // tornet står i väster: gången är lite bredare åt det hållet
      if (this.kyrkaPos) k.push([this.kyrkaPos[0], this.kyrkaPos[1], 1.25, 3.0]);
      return k.some(c => x - c[0] > -c[2] - 0.5 && x - c[0] < c[2] + 0.2 && z - c[1] > -0.3 && z - c[1] < c[3]);
    }
    // Nästa lediga tomt i planen. Gatan framför huset målas på marken när huset byggs.
    lott() {
      for (const q of this.plan().hus) {
        if (q.tagen || !this.ok(q.x, q.z, 0.25) || this.framfor(q.x, q.z)) continue; q.tagen = 1; this.take(q.x, q.z, 0.4);
        if (q.seg) (this._nyGata || (this._nyGata = [])).push(q.seg);
        return q;
      }
      return null;
    }
    torg() { const T = this.plan().torg; for (let u = -T.TU * 0.75; u <= T.TU * 0.75 + 1e-6; u += T.TU * 0.375) for (let v = -T.TV * 0.5; v <= T.TV * 0.5 + 1e-6; v += T.TV * 0.5) this.take(T.x + u * T.ux + v * T.vx, T.z + u * T.uz + v * T.vz, 0.32); }
  }
  const fire = [], smoke = [];        // lägereldar och skorstenar (världskoordinater), läses av Folk
  function addSmoke(t, x, y, z, slag) { smoke.push({ x: t.p.x + x * K, y: t.p.y + y * K, z: t.p.z + z * K, slag: slag || 'rok', bas: t.b.id }); }

  // En punkt vid stranden åt havet: off åt sidan från hamnens linje, inland så långt upp på land (tomtens mått). b = där bryggan börjar, a = vinkeln ut mot vattnet.
  function strandVid(t, off, inland) {
    if (!t.p.hav) return null; const dx = t.p.hav.x - t.p.x, dz = t.p.hav.z - t.p.z, d = Math.hypot(dx, dz) || 1; let s = 0.5;
    for (; s < d + 2; s += 0.15) if (Geo.sdAt(t.p.x + dx / d * s - dz / d * off, t.p.z + dz / d * s + dx / d * off) < 0.1) break;
    if (s >= d + 2) return null; const r = s - (inland || 0.6);
    return { x: (dx / d * r - dz / d * off) / K, z: (dz / d * r + dx / d * off) / K, a: Math.atan2(dx, dz), bx: (dx / d * (s - 0.3) - dz / d * off) / K, bz: (dz / d * (s - 0.3) + dx / d * off) / K };
  }
  // Särskilda nivåer i orterna som ger män (D.TIOTAL, Johannes 2026-11-29: "10 och 20 gjorde inget speciellt i de städerna som ger män"): det orten bygger på nivå 10, 20, 30 och 40.
  // Åbo, Nyköping, Gävle och Vadstena bygger som städer (torg, sjöbodar, tullbod, borgarhus), byarna i Dalarna fäbodar, skottavlor och gårdar. Källorna står i data.js vid TIOTAL.
  function tioSteg(t, ti, s, mb, put, hus, tak) {
    const b = t.b, rnd = t.rnd, g = ti.bygg, dala = /^(mora|rattvik|leksand)$/.test(b.id);
    const borgarhus = n => hus(1.5, 3.0, n, m => stadshus(m, 0.46 + rnd() * 0.12, 0.62, 0.5 + rnd() * 0.3, PUTS[Math.floor(rnd() * PUTS.length)], rnd() < 0.6 ? 'tegel' : 'span'), 0.6);
    if (s === 1 && b.kyrka && !b.kloster && !(V.Kanda && V.Kanda.torn && V.Kanda.torn(b.id))) { const k = t.find(1.4, 2.6, 0.42); if (k) put(k[0], k[1], 0, klockstapel); }          // klockstapeln som förut (inte där kyrkan har eget torn)
    if (g === 'torg') { hus(0.9, 1.8, 4, stand, 0.4); borgarhus(1); }
    else if (g === 'borgarhus') borgarhus(3);
    else if (g === 'tegelhus') hus(1.3, 2.6, 2, m => stadshus(m, 0.56, 0.7, 0.62, '#a14a36', 'tegel'), 0.66);          // handelshus av tegel, som Udd Jönssons hus i Vadstena
    else if (g === 'sjobodar' || g === 'fiske' || g === 'tullbod') {
      const sidor = g === 'fiske' ? [1.7, -1.7] : g === 'tullbod' ? [-0.9, 0.9] : [1.05, -1.05];
      let n = 0; for (const off of sidor) { if (g === 'tullbod' && n) break; const q = strandVid(t, off, g === 'fiske' ? 0.35 : 0.6); if (!q || !t.ok(q.x, q.z, 0.34)) continue; t.take(q.x, q.z, 0.34); n++;
        if (g === 'fiske') { put(q.x, q.z, q.a + 1.3, eka); const r = strandVid(t, off + (off > 0 ? 0.55 : -0.55), 1.0); if (r && t.ok(r.x, r.z, 0.32)) { t.take(r.x, r.z, 0.32); put(r.x, r.z, q.a + Math.PI / 2, hassja); } }
        else if (g === 'tullbod') put(q.x, q.z, q.a, m => stuga(m, 0.62, 0.5, 0.4, 'span', { skorsten: 1, ljus: 1 }));          // tullboden med dörren mot vattnet, där skepparna betalar
        else put(q.x, q.z, q.a, m => stuga(m, 0.7, 0.48, 0.34, 'span', {}));          // sjöboden med dörren mot vattnet
      }
      if (g === 'sjobodar') { const q = strandVid(t, 0, 0); if (q) { const c = Math.cos(q.a), sn = Math.sin(q.a); mb.push().move(q.bx + 0.36 * c + 1.0 * sn, -t.p.y / K, q.bz - 0.36 * sn + 1.0 * c).rotY(q.a); skutaB(mb); mb.pop(); } }          // en skuta vid ortens egen brygga
      else if (g === 'fiske') hus(1.2, 2.2, 1, m => stuga(m, 0.62, 0.46, 0.32, 'span', {}), 0.5);          // en bod för redskapen
    }
    else if (g === 'fabod' || g === 'utfabod') {          // fäboden: en stuga och ett fähus inom en gärdsgård, en bit ut från byn
      const r0 = g === 'fabod' ? 2.6 : 3.4, q = t.find(r0, r0 + 1.0, 0.8);
      if (q) put(q[0], q[1], rnd() * 6.283, m => { m.push().move(-0.25, 0, 0); stuga(m, 0.58, 0.44, 0.3, 'torv', { skorsten: 1 }); m.pop(); m.push().move(0.35, 0, 0.05); stuga(m, 0.5, 0.42, 0.26, 'torv', {}); m.pop(); gardsgard(m, -0.7, 0.5, 0.7, 0.5); gardsgard(m, -0.7, -0.45, 0.7, -0.45); gardsgard(m, -0.7, -0.45, -0.7, 0.5); });
    }
    else if (g === 'bagskyttar') { for (let k = 0; k < 2; k++) { const q = t.find(1.8, 2.9, 0.3); if (q) put(q[0], q[1], Math.atan2(-q[0], -q[1]), skottavla); } }          // tavlorna vänder sig mot byn, där skyttarna står
    else if (g === 'gardar') { hus(1.8, 3.4, 2, m => stuga(m, 1.25, 0.7, 0.62, 'span', { skorsten: 1, ljus: 1 }), 0.8); hus(2.0, 3.6, 2, lada, 0.75); }
    if (dala && g !== 'gardar') hus(1.4, 3.0, 2, m => stuga(m, 0.9, 0.6, 0.33, tak(), { skorsten: 1, ljus: 1 }));          // och byn växer som förut
    if (/^(sjobodar|fiske|tullbod)$/.test(g)) borgarhus(1);
  }
  // Påbyggnad: huset närmast torget som har minst våningar får en våning till, och ett trähus blir ett stenhus. Det nya huset är lite större än det
  // gamla och täcker det. De större städerna får högst två våningar till. En liten stad (under 900 invånare, som Hedemora) förblir en trästad: där
  // kommer bara detaljerna.
  const liten = id => { const f = FOLK[id]; return !!f && f[arNu() < 1600 ? 0 : 1] < 900; };
  function byggPa(t, put, rnd) {
    if (liten(t.b.id)) return false; const c = t.byggda.filter(o => o.v < 2); if (!c.length) return false;
    c.sort((a, b) => (a.v - b.v) * 10 + Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z)); const o = c[0];
    o.w += 0.04; o.d += 0.04; o.h += 0.3; o.v++; if (o.puts === '#7b6650') { o.puts = PUTS[Math.floor(rnd() * PUTS.length)]; o.tk = 'tegel'; }
    put(o.x, o.z, o.a, m => stadshus(m, o.w, o.d, o.h, o.puts, o.tk)); return true;
  }
  function kalgard(m) { m.box(0, 0, 0, 0.98, 0.025, 0.78, '#6b5236'); gardsgard(m, -0.5, -0.4, 0.5, -0.4); gardsgard(m, 0.5, -0.4, 0.5, 0.4); gardsgard(m, 0.5, 0.4, -0.5, 0.4); gardsgard(m, -0.5, 0.4, -0.5, -0.4); for (let r = -0.28; r <= 0.29; r += 0.14) for (let s = -0.36; s <= 0.37; s += 0.12) m.blob(s, 0.03, r, 0.05, 0.05, 0.05, '#4f8a30'); }          // kålgård inom gärdsgård
  function brunn(m) { m.cyl(0, 0, 0, 0.12, 0.12, 0.12, 8, '#8f887c', { cap: '#2a3a44' }); for (const s of [-1, 1]) m.box(s * 0.11, 0, 0, 0.025, 0.34, 0.025, '#6b5743'); m.box(0, 0.34, 0, 0.26, 0.025, 0.025, '#6b5743'); }          // brunn med vinda
  // Stadens detaljer i tur och ordning: marknadsstånd, kålgård, brunn, och ett trähus som byggs om till stenhus
  function stadDetalj(t, put, rnd) {
    const nr = (t._detalj = (t._detalj || 0) + 1) % 4;
    if (nr === 1) { const T = t.plan().torg; if (T.stand.length) { const q = T.stand.shift(); put(q[0], q[1], T.a, stand); } }          // PROV: stånden bara på torget
    else if (nr === 2) { if (!byggPa(t, put, rnd)) { /* inget */ } }          // PROV: inga kålgårdar mitt i staden
    else if (nr === 3) { const T = t.plan().torg; if (T.brunn && !T.harBrunn) { T.harBrunn = 1; put(T.brunn[0], T.brunn[1], 0, brunn); t.take(T.brunn[0], T.brunn[1], 0.22); } }          // PROV: brunnen mitt på torget
    else if (liten(t.b.id)) { const q = t.find(2.2, 4.4, 0.62); if (q) put(q[0], q[1], t.vand(q[0], q[1]), kalgard); }
    else { const o = t.byggda.find(o => o.puts === '#7b6650'); if (o) { o.w += 0.03; o.d += 0.03; o.h += 0.08; o.puts = PUTS[Math.floor(rnd() * PUTS.length)]; o.tk = 'tegel'; put(o.x, o.z, o.a, m => stadshus(m, o.w, o.d, o.h, o.puts, o.tk)); } }
  }
  // Byns detaljer i tur och ordning: kålgård, hässja, brunn och ett stånd
  function byDetalj(t, put, rnd) {
    const nr = (t._detalj = (t._detalj || 0) + 1) % 4;
    if (nr === 1) { const q = t.find(2.0, 4.0, 0.62); if (q) put(q[0], q[1], t.vand(q[0], q[1]), kalgard); }
    else if (nr === 2) { const q = t.find(1.8, 3.6, 0.36); if (q) put(q[0], q[1], rnd() * 6.283, hassja); }
    else if (nr === 3) { const q = t.find(1.0, 2.6, 0.22); if (q) put(q[0], q[1], 0, brunn); }
    else { const q = t.find(0.9, 2.2, 0.4); if (q) put(q[0], q[1], t.vand(q[0], q[1]), stand); }
  }
  // Bygg ett steg av en bas. Ger ett nät i tomtens egna koordinater.
  function steg(t, s, paint) {
    const mb = new MB(), b = t.b, rnd = t.rnd, put = (x, z, a, fn) => { mb.push().move(x, t.y(x, z), z); if (a) mb.rotY(a); fn(mb); mb.pop(); };
    const husFri = (rmin, rmax, n, fn, rad) => { let ut = 0; for (let k = 0; k < n; k++) { const q = t.find(rmin, rmax, rad || 0.62); if (q) { put(q[0], q[1], t.vand(q[0], q[1]), m => fn(m, q)); ut++; t.antal = (t.antal || 0) + 1; } } return ut; };
    // efter ortens historiska storlek, eller när det inte finns plats innanför taket mot grannen, växer byn med detaljer i stället för fler hus
    const hus = (rmin, rmax, n, fn, rad) => { if (b.slag !== 'bygd' || s === 0) return husFri(rmin, rmax, n, fn, rad); let ut = 0;
      for (let k = 0; k < n; k++) { if ((t.antal || 0) < histTak(b.id) && husFri(rmin, rmax, 1, fn, rad)) ut++; else byDetalj(t, put, rnd); } return ut; };
    if (b.slag === 'bygd') {
      const tak = () => rnd() < 0.6 ? 'torv' : 'span';
      if (s === 0) {
        // slottet och domkyrkan där de låg i verkligheten när orter.js vet det (Åbo: slottet vid åns mynning, domkyrkan i staden), annars
        // som förut. Platserna tas före husen, så att inga hus hamnar där och domkyrkan inte senare ställs framför något som byggs (Johannes 2026-11-29).
        const lg = (b.borg || b.dom) && V.Stadsplan ? V.Stadsplan(b.id, t.p) || {} : {}; let bp = lg.borg || [2.3, -1.6];
        if (b.borg && !t.ok(bp[0], bp[1], 1.1)) { search: for (let r = 0.3; r < 2.4; r += 0.3) for (let v = 0; v < 6.283; v += 0.35) { const x = bp[0] + Math.cos(v) * r, z = bp[1] + Math.sin(v) * r; if (t.ok(x, z, 1.1)) { bp = [x, z]; break search; } } }          // borgen står inte på vägen in
        if (b.borg) bp = t.land(bp, lg.borgR || 0.75, 1.9);          // och inte i vattnet (Åbo: vid stranden, orter.js LAGE borgR)
        if (b.borg) { t.take(bp[0], bp[1], 1.5); t.borgPos = bp; }
        if (b.dom && lg.dom) { const q = t.land(lg.dom, 0.8, 1.6); t.take(q[0], q[1], 1.3); t.domPos = q; }
        t.take(0, 0.5, 0.5); put(0, 0.5, 0, eld); fire.push({ x: t.p.x, z: t.p.z + 0.5 * K, y: t.p.y }); addSmoke(t, 0, 0.3, 0.5, 'eld');
        hus(0.9, 1.6, 2, m => stuga(m, 0.95, 0.62, 0.34, tak(), { skorsten: 1, ljus: 1 })); hus(1.0, 1.8, 1, harbre, 0.45);
        if (b.kloster) { const [kx, kz] = t.land([0.3, -2.0], 1.1, 1.6); t.take(kx - 0.6, kz - 0.4, 1.3); put(kx - 0.6, kz - 0.4, 0, m => { kyrka(m); m.box(1.3, 0, 0.8, 1.2, 0.5, 0.5, '#e2dbc9', { low: '#bfb7a5', noTop: true }); m.gable(1.3, 0.5, 0.8, 1.2, 0.36, 0.5, TAK.span.c, { gable: '#e2dbc9' }); }); }
        if (b.borg) { put(bp[0], bp[1], 0, m => borg(m, b.borg, 0)); t.flag = [bp[0] - 0.1, 1.9, bp[1] - 0.2]; }
        if (b.kyrka && !b.kloster) { const [kx, kz] = t.land([-0.4, -2.0], 0.6, 1.4); t.kyrkaPos = [kx, kz]; t.take(kx, kz, 1.15); if (!(V.Kanda && V.Kanda.egenKyrka && V.Kanda.egenKyrka(t, kx, kz))) put(kx, kz, 0, kyrka); }          // sockenkyrkan står där från början (Moras torn 1581: kanda.js ritar den för sig)
        if (b.dom) { const q = t.domPos || t.find(1.8, 2.8, 1.3) || t.land([0, -2.5], 0.8, 1.6); put(q[0], q[1], 0, m => domkyrka(m, 1, 0.7)); }          // domkyrkan fanns och står från början (Åbo domkyrka invigd 1300, sv. Wikipedia); förut kom den på nivå 10
      } else if (V.DATA.TIOTAL && V.DATA.TIOTAL[b.id] && V.DATA.TIOTAL[b.id][s - 1]) { tioSteg(t, V.DATA.TIOTAL[b.id][s - 1], s, mb, put, husFri, tak);          // särskilda nivåer (D.TIOTAL)
      } else if (s === 1) {
        if (b.kyrka && !b.kloster && !(V.Kanda && V.Kanda.torn && V.Kanda.torn(b.id))) { const k = t.find(1.4, 2.6, 0.42); if (k) put(k[0], k[1], 0, klockstapel); }          // en kyrka med eget klocktorn (Leksand, Nyköping …) har ingen klockstapel bredvid
        hus(1.3, 2.4, 2, m => stuga(m, 0.9, 0.6, 0.32, tak(), { skorsten: 1 })); hus(1.4, 2.6, 1, lada, 0.75);
      } else if (s === 2) { hus(1.6, 3.0, 3, m => stuga(m, 0.9 + rnd() * 0.2, 0.6, 0.33, tak(), { skorsten: 1, ljus: 1 })); hus(1.4, 2.8, 2, harbre, 0.45); hus(0.9, 1.6, 1, stand, 0.4); }
      else if (s === 3) { hus(1.8, 3.4, 2, m => { stuga(m, 1.25, 0.7, 0.62, 'span', { skorsten: 1, ljus: 1 }); }, 0.8); hus(2.0, 3.6, 2, lada, 0.75); hus(1.0, 2.0, 2, stand, 0.4); }
      else { hus(2.2, 3.9, 4, m => stuga(m, 0.9 + rnd() * 0.3, 0.62, 0.33 + (rnd() < 0.3 ? 0.28 : 0), tak(), { skorsten: 1, ljus: rnd() < 0.5 }), 0.66); hus(2.2, 3.8, 1, harbre, 0.45); }
      if (b.hamn && s === 0 && t.p.hav) hamn(t, mb, 1);          // hamnen fanns och står från början (2026-11-29); förut kom den på nivå 10
      // åkertegar runt byn, fler för varje steg
      if (paint) for (let k = 0; k < 2 + s; k++) { const a = rnd() * 6.283, d = t.R + 0.8 + rnd() * (1.5 + s * 0.6), x = t.p.x + Math.cos(a) * d, z = t.p.z + Math.sin(a) * d; if (Geo.sdAt(x, z) > 0.8 && Geo.heightAt(x, z) < 1.6) paint.field(x, z, 1.2 + rnd() * 1.4, 0.7 + rnd() * 0.8, rnd() * 3.14); }
    } else if (b.slag === 'gruva') {
      const c = b.silver ? '#9a9da3' : '#8a4f33';
      if (s === 0) {
        // Kopparberget: flera mindre gruvhål; den stora gropen (Stora Stöten) bildades först vid raset 1687, och redan ett ras 1655 fick
        // "flera av de äldre gruvhålen att smälta ihop" (sv. Wikipedia, Falu koppargruva och Stora Stöten, lästa 2026-11-29).
        if (b.silver) { t.take(0, -0.2, 1.5); put(0, -0.2, 0, m => gruvhal(m, 1.25)); put(-0.9, -0.5, 0.4, spel); put(1.0, 0.3, -0.3, spel); }
        else { t.take(0, -0.2, 1.5); put(-0.55, -0.55, 0, m => gruvhal(m, 0.5)); put(0.6, -0.25, 0, m => gruvhal(m, 0.45)); put(-0.15, 0.5, 0, m => gruvhal(m, 0.42)); put(-0.95, 0.05, 0.4, spel); put(1.15, 0.3, -0.3, spel); put(0.35, 0.95, 1.2, spel); }
        if (hus(1.8, 2.6, 1, m => hytta(m, false), 0.6)) addSmoke(t, t.occ[t.occ.length - 1][0] + 0.2, 1.0, t.occ[t.occ.length - 1][1], 'rok'); hus(1.7, 2.6, 2, m => malm(m, c), 0.3);
        hus(2.0, 3.0, 1, m => stuga(m, 0.9, 0.6, 0.33, 'span', { skorsten: 1, ljus: 1 }));
      } else if (s === 1) { put(0.1, -1.2, 1.2, spel); if (hus(1.9, 3.0, 1, m => hytta(m, true), 0.7)) addSmoke(t, t.occ[t.occ.length - 1][0] + 0.2, 1.0, t.occ[t.occ.length - 1][1], 'rok'); if (hus(1.9, 3.2, 2, mila, 0.4)) addSmoke(t, t.occ[t.occ.length - 1][0], 0.35, t.occ[t.occ.length - 1][1], 'rok'); hus(1.7, 2.8, 2, m => malm(m, c), 0.3); }
      else { if (hus(2.0, 3.6, 1, m => hytta(m, s % 2 === 0), 0.7)) addSmoke(t, t.occ[t.occ.length - 1][0] + 0.2, 1.0, t.occ[t.occ.length - 1][1], 'rok'); hus(2.0, 3.8, 2, m => stuga(m, 0.9, 0.6, 0.33, 'span', { skorsten: 1, ljus: rnd() < 0.5 })); if (hus(2.0, 3.8, 1 + (s % 2), mila, 0.4)) addSmoke(t, t.occ[t.occ.length - 1][0], 0.35, t.occ[t.occ.length - 1][1], 'rok'); hus(1.6, 3.2, 2, m => malm(m, c), 0.3); if (s === 2) put(-0.3, 0.9, 2.4, spel); }
    } else if (b.slag === 'stad') {
      const k = b.stor ? 1.45 : 1, ritaHus = m => { const w = 0.46 + rnd() * 0.16, timmer = rnd() < (b.stor ? 0.3 : 0.5); stadshus(m, w, 0.62 + rnd() * 0.2, 0.5 + rnd() * 0.42, timmer ? '#7b6650' : PUTS[Math.floor(rnd() * PUTS.length)], timmer ? 'span' : rnd() < 0.7 ? 'tegel' : 'span'); };
      // Staden växer med nya hus tills den är så stor som den var (histTak) eller inte får plats innanför taket mot grannen. Sedan växer den inåt:
      // varannan gång byggs ett hus vid torget på med en våning (och blir ett stenhus), varannan gång kommer en detalj (stadDetalj).
      t.byggda = t.byggda || [];
      const nyttHus = q => { const w = 0.46 + rnd() * 0.16, d = 0.62 + rnd() * 0.2, h = 0.5 + rnd() * 0.42, timmer = rnd() < (b.stor ? 0.3 : 0.5), puts = timmer ? '#7b6650' : PUTS[Math.floor(rnd() * PUTS.length)], tk = timmer ? 'span' : rnd() < 0.7 ? 'tegel' : 'span';
        put(q.x, q.z, q.a, m => stadshus(m, w, d, h, puts, tk)); t.byggda.push({ x: q.x, z: q.z, a: q.a, w, d, h, puts, tk, v: 0 }); };
      const husN = n => { for (let i = 0; i < Math.round(n * k); i++) { const q = t.byggda.length < histTak(b.id) ? t.lott() : null; if (q) { nyttHus(q); continue; }
        if ((t._vaxt = (t._vaxt || 0) + 1) % 2 || !byggPa(t, put, rnd)) stadDetalj(t, put, rnd); } };          // på tomterna i stadsplanen, med gaveln mot gatan
      const stand2 = n => { const T = t.plan().torg; for (let i = 0; i < n && T.stand.length; i++) { const q = T.stand.shift(); put(q[0], q[1], T.a, stand); } };          // marknadsstånd på torget
      if (s === 0) {
        const lg = V.Stadsplan ? V.Stadsplan(b.id, t.p) || {} : {}, fri = q => { if (!q) return null; for (let r = 0; r < 1.8; r += 0.3) for (let v = 0; v < 6.283; v += r ? 0.6 / r : 7) { const x = q[0] + Math.cos(v) * r, z = q[1] + Math.sin(v) * r; if (t.ok(x, z, 0.6)) return [x, z]; } return null; };          // slottets och domkyrkans riktiga lägen i staden (orter.js)
        if (b.borg) { const [bx, bz] = t.land(lg.borg ? fri(lg.borg) || lg.borg : b.stor ? [2.6, -2.2] : [2.4, -1.5], lg.borgR || 0.75, 1.9); t.borgPos = [bx, bz]; t.take(bx, bz, b.borg === 'stockholm' ? 2.2 : 1.6); put(bx, bz, 0, m => borg(m, b.borg, 0)); t.flag = [bx + (b.borg === 'stockholm' ? 0.2 : -0.1), b.borg === 'stockholm' ? 2.84 : b.borg === 'viborg' ? 3.0 : 2.1, bz + (b.borg === 'stockholm' ? -0.1 : -0.2)]; }
        if (b.dom) { const [dx, dz] = t.land(lg.dom ? fri(lg.dom) || lg.dom : b.stor ? [-1.6, -1.9] : [-0.9, -1.9], 0.8, 1.6); t.domPos = [dx, dz]; t.take(dx, dz, 1.5 * (b.stor ? 0.8 : 0.72)); put(dx, dz, 0, m => domkyrka(m, b.dom, b.stor ? 0.8 : 0.72)); }
        else if (b.kyrka) { const [kx, kz] = t.land([-0.6, -1.8], 0.6, 1.4); t.kyrkaPos = [kx, kz]; t.take(kx, kz, 1.1); if (!(V.Kanda && V.Kanda.egenKyrka && V.Kanda.egenKyrka(t, kx, kz))) put(kx, kz, 0, kyrka); }          // en kyrka som byggs om medan man spelar (Hedemoras torn 1523) ritar kanda.js för sig
        if (b.mynt) { const [mx, mz] = t.land([1.4, -0.9], 0.45, 1.4); t.myntPos = [mx, mz]; t.take(mx, mz, 0.7); put(mx, mz, 0, m => { m.box(0, 0, 0, 0.9, 0.5, 0.7, '#9a948a', { low: '#6a655d', noTop: true }); m.gable(0, 0.5, 0, 0.9, 0.4, 0.7, TAK.tegel.c, { gable: '#9a948a' }); m.box(0.25, 0.5, 0, 0.18, 0.6, 0.18, '#7a746b'); dorr(m, -0.1, 0.356, 0.3, 0.14); }); addSmoke(t, mx + 0.25, 1.2, mz, 'rok'); }
        if (b.hamn && t.p.hav && !b.ny) hamn(t, mb, b.stor ? 3 : 2);          // en nygrundad stad har ingen hamn förrän den byggs (Hamnen i D.BYGGNADER)
        t.torg(); husN(b.stor ? 11 : 6); if (b.mur0) stadsmur(t, mb, put);          // Stockholms mur fanns från början (mur0 i data.js)
      } else if (s === 1) { husN(4); stand2(2); }          // ett kvarter var femte nivå: först runt torget, sedan längs gatorna och till sist förstäderna utanför muren
      else if (s === 2) { husN(4); if (b.mur && !b.mur0) stadsmur(t, mb, put); }
      else { husN(4 + (s > 8 ? 1 : 0)); if (s === 3) stand2(2); }
      if (paint && t._nyGata) { for (const g of t._nyGata) { if (g === 'torg') { if (!t._torgRitat) { t._torgRitat = 1; const T = t.plan().torg; for (let v = -T.TV - 0.15; v <= T.TV + 0.16; v += 0.3) paint.road([[T.x + (-T.TU - 0.15) * T.ux + v * T.vx, T.z + (-T.TU - 0.15) * T.uz + v * T.vz], [T.x + (T.TU + 0.15) * T.ux + v * T.vx, T.z + (T.TU + 0.15) * T.uz + v * T.vz]].map(q => [t.p.x + q[0] * K, t.p.z + q[1] * K]), 0.36); } } else paint.road(g.map(q => [t.p.x + q[0] * K, t.p.z + q[1] * K]), 0.2); } t._nyGata = null; }          // gatorna syns på marken
      if (b.ny && s === 0) { /* en nygrundad stad har inga gamla hus */ }
    } else if (b.slag === 'slott') {
      if (s === 0) t.take(0, -0.3, 1.9);
      if (s <= 3) put(0, -0.3, 0, m => borg(m, b.borg, s));
      if (s === 0) t.flag = [-0.85, 2.5, -1.0];
      hus(2.2, 3.4, 1 + (s > 1 ? 1 : 0), m => stuga(m, 1.0, 0.62, 0.34, 'span', { skorsten: 1, ljus: 1 }), 0.66); if (s >= 1) hus(2.2, 3.6, 1, lada, 0.75);
      if (paint) for (let q = 0; q < 2; q++) { const a = rnd() * 6.283, d = t.R + 1 + rnd() * 2, x = t.p.x + Math.cos(a) * d, z = t.p.z + Math.sin(a) * d; if (Geo.sdAt(x, z) > 0.8) paint.field(x, z, 1.8 + rnd(), 1 + rnd() * 0.6, rnd() * 3.14); }
    }
    return mb;
  }
  function hamn(t, mb, n) {
    const dx = t.p.hav.x - t.p.x, dz = t.p.hav.z - t.p.z, d = Math.hypot(dx, dz), a = Math.atan2(dx, dz);
    for (let k = 0; k < n; k++) {
      // gå från tomten mot vattnet tills stranden tar slut
      const off = (k - (n - 1) / 2) * 0.9; let s = 0.5; for (; s < d + 2; s += 0.15) if (Geo.sdAt(t.p.x + dx / d * s - dz / d * off, t.p.z + dz / d * s + dx / d * off) < 0.1) break;
      const x = (dx / d * (s - 0.3) - dz / d * off) / K, z = (dz / d * (s - 0.3) + dx / d * off) / K;
      mb.push().move(x, -t.p.y / K, z).rotY(a); brygga(mb, 1.5); mb.pop(); t.take(x, z, 0.5);
    }
    t.kaj = { x: t.p.x + dx / d * 1.2, z: t.p.z + dz / d * 1.2 };
  }
  function stadsmur(t, mb, put) {
    const R = t.R / K * 0.92, n = 12;
    for (let k = 0; k < n; k++) {
      const a0 = k / n * 6.283 + 0.2, a1 = (k + 1) / n * 6.283 + 0.2, x0 = Math.cos(a0) * R, z0 = Math.sin(a0) * R * 0.85, x1 = Math.cos(a1) * R, z1 = Math.sin(a1) * R * 0.85, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
      if (Geo.sdAt(t.p.x + mx * K, t.p.z + mz * K) < 0.5 || (Math.abs(a0 - 1.57) < 0.4)) continue;        // ingen mur i vattnet, och en öppning för porten i söder
      if (t.borgPos && Math.abs(mx - t.borgPos[0]) < 2.1 && Math.abs(mz - t.borgPos[1]) < 1.6) continue;          // står slottet i muren (Stockholm) är dess egna murar stadsmuren där
      // en port där en väg går in i staden, med ett torn på var sida (Johannes 2026-11-29: budet gick in i muren; vägarna går nu genom portar)
      // Bara själva porten står öppen (ett fritt gap på ungefär 1,0, med ett torn på var sida), resten av muren står kvar (förut föll hela
      // murbiten bort där vägen gick: ett stort hål i Stockholms mur).
      const dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz) || 1, G2 = 0.68 / L, uSeg = q => ((q[0] - x0) * dx + (q[1] - z0) * dz) / (L * L), dSeg = q => { const u = Math.max(0, Math.min(1, uSeg(q))); return Math.hypot(q[0] - x0 - u * dx, q[1] - z0 - u * dz); };
      const portar = []; t.vag.forEach(q => { if (dSeg(q) >= 0.55) return; const u = Math.max(G2, Math.min(1 - G2, uSeg(q))); if (!portar.some(p => Math.abs(p - u) < G2 * 2.5)) portar.push(u); }); portar.sort((a, b) => a - b);
      const bit = (ua, ub) => { if (ub - ua < 0.04 / L) return; const ax = x0 + dx * ua, az = z0 + dz * ua, bx = x0 + dx * ub, bz = z0 + dz * ub; mb.push().move(0, t.y((ax + bx) / 2, (az + bz) / 2), 0); mur(mb, ax, az, bx, bz, 0.5); mb.pop(); };
      let u0 = 0; portar.forEach(u => { bit(u0, u - G2); for (const s of [-1, 1]) { const q = [x0 + dx * (u + s * G2), z0 + dz * (u + s * G2)]; mb.push().move(0, t.y(q[0], q[1]), 0); rundtorn(mb, q[0], q[1], 0.18, 0.72); mb.pop(); } u0 = u + G2; });
      bit(u0, 1); if (k % 3 === 0 && !portar.length) { mb.push().move(0, t.y(x0, z0), 0); rundtorn(mb, x0, z0, 0.24, 0.75); mb.pop(); }
    }
  }

  // ---- flaggor: tre kronor, Dannebrogen, Lübecks vitt och rött ---------------------------------
  // utanStang: bara duken (flaggbytet i varld.js: duken hissas ner och upp längs en egen stång)
  function flagga(sort, utanStang) {
    const mb = new MB(); if (!utanStang) mb.cyl(0, 0, 0, 0.022, 0.016, 1.0, 5, '#5a4838');
    mb.kind = 4;
    const duk1 = (c, y0, y1, x0, x1, off) => { for (const s of [1, -1]) { const z = s * (0.004 + (off ? off * 2.5 : 0)), A = [x0, y0, z], B = [x1, y0, z], C = [x1, y1, z], Dd = [x0, y1, z], col = V.col(c), n = s; const i0 = mb._v(A[0], A[1], A[2], 0, 0, n, col, x0 / 0.55), i1 = mb._v(B[0], B[1], B[2], 0, 0, n, col, x1 / 0.55), i2 = mb._v(C[0], C[1], C[2], 0, 0, n, col, x1 / 0.55), i3 = mb._v(Dd[0], Dd[1], Dd[2], 0, 0, n, col, x0 / 0.55); if (s > 0) mb.i.push(i0, i1, i2, i0, i2, i3); else mb.i.push(i0, i2, i1, i0, i3, i2); } };
    const duk = (c, y0, y1, x0, x1, off) => { const n = Math.max(1, Math.ceil((x1 - x0) / 0.05)); for (let k = 0; k < n; k++) duk1(c, y0, y1, x0 + (x1 - x0) * k / n, x0 + (x1 - x0) * (k + 1) / n, off); };          // smala remsor: hela duken böljer
    const seg = (c, y0, y1, off) => { for (let k = 0; k < 4; k++) duk(c, y0, y1, 0.02 + k * 0.1325, 0.02 + (k + 1) * 0.1325, off); };
    if (sort === 'sverige') {          // tre kronor på blått: en ring och tre uddar per krona
      seg('#27539e', 0.64, 0.98);
      for (const [x, y] of [[0.11, 0.845], [0.335, 0.845], [0.222, 0.695]]) { duk('#e8c040', y, y + 0.032, x, x + 0.112, 0.004); for (const k of [0, 1, 2]) duk('#e8c040', y + 0.032, y + (k === 1 ? 0.09 : 0.072), x + 0.004 + k * 0.04, x + 0.028 + k * 0.04, 0.004); }
    }
    else if (sort === 'danmark') { seg('#b8312a', 0.64, 0.98); duk('#f2ede2', 0.78, 0.84, 0.02, 0.55, 0.004); duk('#f2ede2', 0.64, 0.98, 0.16, 0.23, 0.004); }
    else if (sort === 'norge') { seg('#b8312a', 0.64, 0.98); duk('#e8c040', 0.72, 0.9, 0.2, 0.36, 0.004); duk('#e8c040', 0.86, 0.92, 0.17, 0.24, 0.004); }          // Norges guldlejon på rött
    else if (sort === 'ryssland') { seg('#9a2a22', 0.64, 0.98); duk('#e8c040', 0.72, 0.9, 0.22, 0.34, 0.004); duk('#e8c040', 0.86, 0.94, 0.17, 0.39, 0.004); }          // storfurstens guldörn på rött
    else if (sort === 'orden') { seg('#f2ede2', 0.64, 0.98); duk('#2a2622', 0.78, 0.84, 0.02, 0.55, 0.004); duk('#2a2622', 0.64, 0.98, 0.25, 0.31, 0.004); }          // Tyska ordens svarta kors på vitt
    else if (sort === 'lubeck') { seg('#f2ede2', 0.81, 0.98); seg('#b8312a', 0.64, 0.81); }
    else if (sort === 'polen') { seg('#b8312a', 0.64, 0.98); duk('#f2ede2', 0.71, 0.89, 0.18, 0.38, 0.004); duk('#e8c040', 0.89, 0.94, 0.22, 0.34, 0.004); }          // Polens vita örn på rött
    else if (sort === 'vasa') { seg('#e8c040', 0.64, 0.98); duk('#2a2622', 0.7, 0.92, 0.22, 0.34, 0.004); duk('#2a2622', 0.76, 0.86, 0.14, 0.42, 0.004); }
    const m = new THREE.Mesh(mb.geometry(), material()); m.castShadow = false; return m;          // ingen skugga: skuggbilden böljar inte med duken (Johannes 2026-11-28)
  }

  V.Bygge = {
    K, material, Tomt, steg, flagga, fire, smoke, talt, eld, stallning, stapel, stuga, kyrka, borg, hytta,
    brygga, lada, mila, malm, gardsgard, dorr, fonster, harbre, TAK,          // till stadens byggnader som växer (husniva.js)
    mesh(mb) { const m = new THREE.Mesh(mb.geometry(), material()); m.castShadow = true; m.receiveShadow = true; if (mb.kl && V.Klockor) V.Klockor.hang(m, mb.kl, m.material); return m; }          // kyrkklockorna hänger i nätet (js/klockor.js)
  };
})();
