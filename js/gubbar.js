// Gubbarna och hjältarna. Kraftiga proportioner som i Warcraft 3: stora huvuden, tydliga händer, mössor och vapen som syns på håll.
// Vanligt folk ritas i svep (en omgång per sort) och rör ben och armar i färgprogrammet. Hjälten är en egen ledad figur.
(function () {
  'use strict';
  const V = window.VASA, Geo = V.Geo, MB = V.MB, U = V.U, World = V.World;
  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), s3 = new THREE.Vector3(), p3 = new THREE.Vector3(), e3 = new THREE.Euler();
  const SKALA = 1.4, HUD = '#e2b48e', HUD2 = '#c08e6a', STAL = '#b4bac0', STAL2 = '#858c93';

  // Kläder: första färgen är rocken, den andra mössan, huvan eller förklädet. Bönder i vadmal, knektar i brokigt, danskar i rött.
  const FARG = {
    bonde: [['#8a8273', '#a8322a'], ['#6f6558', '#2f4f8a'], ['#9a8f78', '#3f6a3a'], ['#5f6a5a', '#8a6a2a'], ['#7d6a52', '#a8322a'], ['#a39a86', '#6a3a5a'], ['#77705f', '#c9b48a']],
    knekt: [['#c8452c', '#d9a82e'], ['#d9a82e', '#c8452c'], ['#3a6fb0', '#f0e6c8'], ['#4f9a3c', '#d9a82e'], ['#9a3f9a', '#f0e6c8'], ['#c8452c', '#3a6fb0']],
    dansk: [['#b8312a', '#f0ece2'], ['#c23a30', '#f0ece2']],
    borgare: [['#5a4a6a', '#2a2622'], ['#3f5f6a', '#5a2a2a'], ['#7a4a3a', '#2f3f5a'], ['#4f6a4a', '#2a2622'], ['#6a5a3a', '#5a2a2a']],
    kvinna: [['#7a4a3a', '#efe9dc'], ['#4f6a5a', '#efe9dc'], ['#6a5a7a', '#e6dcc8'], ['#8a6a3a', '#efe9dc'], ['#5a6a8a', '#e6dcc8']],
    bergsman: [['#5a5550', '#3a2e24'], ['#6a5f52', '#3a2e24'], ['#4f4a45', '#4a3a2c']],
    rysk: [['#4f6a3a', '#5a4030'], ['#6a5a2a', '#4a3526'], ['#7a3a2a', '#5a4030']]
  };
  // Hårfärger för folket, från ljust till mörkt, och några gråa äldre. Ryssarna mörkare.
  const HARV = ['#e0c48a', '#cfa868', '#b08550', '#8e6238', '#6e4a2c', '#4e3624', '#a85e30', '#9e9890', '#c9c4ba'], HARV_W = [9, 12, 13, 14, 14, 10, 6, 6, 4];
  function harFarg(typ) { const w = typ === 'rysk' ? [0, 0, 1, 3, 6, 9, 0, 3, 1] : typ === 'kvinna' ? HARV_W : HARV_W; let r = Math.random() * w.reduce((a, b) => a + b, 0); for (let k = 0; k < w.length; k++) { r -= w[k]; if (r < 0) return HARV[k]; } return HARV[4]; }
  const HAR = { skytt: '#8a4a2a', bonde: '#7a5a3a', bage: '#b8935a', knekt: '#8a4a2a', dansk: '#5a4a3a', borgare: '#8a8580', bergsman: '#3a2e24', rysk: '#2e2620', kvinna: '#7a5a3a' };

  // en smal låda från punkt A till punkt B (bågens delar, pilen, svärdsklingan)
  function led(b, A, B, w, hex, opt) { const d = new THREE.Vector3(B[0] - A[0], B[1] - A[1], B[2] - A[2]), L = d.length(); b.push(); b.m.multiply(new THREE.Matrix4().compose(new THREE.Vector3(A[0], A[1], A[2]), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(1, 1, 1))); b.box(0, 0, 0, w, L, w, hex, opt); b.pop(); }
  // Yxan och hackan byggs i greppets mått: handen i origo, skaftet längs +z och eggen (spetsen) åt -y. BAR = så bärs de (skaftet upp längs armen).
  const BAR = new THREE.Matrix4().makeTranslation(0.14, 0.214, 0.03).multiply(new THREE.Matrix4().makeRotationX(-Math.PI / 2));
  function yxa(b, m) { b.push(); if (m) b.m.multiply(m); b.box(0, -0.011, 0.1, 0.022, 0.022, 0.34, '#7b6650'); b.box(0, -0.075, 0.23, 0.02, 0.08, 0.08, STAL, { low: STAL2 }); b.pop(); }
  function hacka(b, m) { b.push(); if (m) b.m.multiply(m); b.box(0, -0.011, 0.096, 0.022, 0.022, 0.38, '#7b6650'); b.box(0, -0.095, 0.266, 0.026, 0.19, 0.026, STAL2); b.pop(); }
  // ---- en gubbe: kroppsdelar märkta så att färgprogrammet kan svänga ben och armar -------------
  function figur(typ) {
    const bar = /_b$/.test(typ); if (bar) typ = typ.slice(0, -2);          // bonde_b, borgare_b: samma gubbe utan mössa (egen mesh, så att djup och skugga stämmer)
    const b = new MB(); b.snow = 0;
    const del = (part, kind) => { b.part = part; b.kind = kind; };
    const kvinna = typ === 'kvinna', lang = typ === 'borgare' || typ === 'rysk', knekt = typ === 'knekt' || typ === 'skytt', har = HAR[typ];
    for (const [s, part] of [[-1, 1], [1, 2]]) {                                          // stövlar och ben
      del(part, 0); b.box(s * 0.055, 0, 0.014, 0.08, 0.055, 0.118, knekt || typ === 'dansk' ? '#2a2420' : '#3d2e22', { low: '#241c16' });
      del(part, knekt ? 6 : 7); b.box(s * 0.055, 0.05, 0, 0.072, 0.17, 0.082, '#ffffff', { low: '#d2d2d2' });
    }
    del(0, 5);
    if (kvinna) { b.cyl(0, 0.03, 0, 0.135, 0.09, 0.21, 8, '#ffffff', { low: '#c6c6c6' }); del(0, 6); b.box(0, 0.06, 0.082, 0.105, 0.16, 0.02, '#ffffff', { low: '#dcdcdc' }); del(0, 5); }
    else b.box(0, lang ? 0.09 : 0.15, 0, 0.195, lang ? 0.14 : 0.08, 0.13, '#eeeeee', { low: '#c4c4c4', noTop: true });      // rockskört
    b.box(0, 0.215, 0, 0.178, 0.07, 0.118, '#ffffff', { low: '#dedede' }); b.box(0, 0.27, 0, 0.21, 0.13, 0.128, '#ffffff', { low: '#e4e4e4' });      // bål, bred över axlarna
    del(0, 0); b.box(0, 0.226, 0, 0.19, 0.028, 0.128, knekt ? '#d9b030' : '#2e2118');                                             // bälte
    if (typ === 'dansk') b.box(0, 0.262, 0.002, 0.196, 0.135, 0.14, STAL, { low: STAL2 });                                       // bröstharnesk
    for (const [s, part] of [[-1, 3], [1, 4]]) {                                          // armar och händer
      // ärmen och handen har botten: när armen svänger fram syns undersidan, och utan botten såg handen ihålig ut framifrån (Johannes 2026-12-03)
      del(part, knekt ? 6 : 5); b.box(s * 0.14, 0.235, 0, knekt ? 0.078 : 0.062, 0.16, knekt ? 0.088 : 0.074, '#e8e8e8', { low: '#c2c2c2', bottom: true });
      del(part, 0); b.box(s * 0.14, 0.188, 0.006, 0.056, 0.052, 0.062, HUD, { low: HUD2, bottom: true });
    }
    del(0, 0); b.box(0, 0.395, 0, 0.07, 0.03, 0.06, HUD2);                                                                          // hals
    del(7, 0); b.blob(0, 0.492, 0, 0.09, 0.094, 0.088, HUD, { low: HUD2, snow: 0 });                                                           // huvud
    b.box(-0.033, 0.494, 0.078, 0.021, 0.024, 0.012, '#2a1f18'); b.box(0.033, 0.494, 0.078, 0.021, 0.024, 0.012, '#2a1f18');      // ögon
    b.box(0, 0.468, 0.084, 0.024, 0.032, 0.018, HUD2);                                                                              // näsa
    const ny = V.FOLK_ANSIKTE !== false, sk = !kvinna && typ !== 'dansk';
    if (ny) { del(7, 8); b.box(-0.033, 0.508, 0.079, 0.03, 0.011, 0.012, '#8c8c8c'); b.box(0.033, 0.508, 0.079, 0.03, 0.011, 0.012, '#8c8c8c'); del(7, 0); for (const s of [-1, 1]) { b.push().move(0, 0.441, 0.0761).rotY(s * 0.358); b.box(s * 0.0075, 0, -0.006, 0.015, 0.007, 0.012, '#341612'); b.pop(); } }      // ögonbryn (i hårets färg) och mun, som hos de kända personerna. Munnen sitter i ansiktet och följer huvudets sneda sidor; har han skägg sitter en mun i skägget i stället (nedan)
    if (ny) {          // håret och skägget får sin färg per person (aVar), och skägget kan tas bort
      if (!kvinna) { del(7, 8); b.blob(0, 0.51, -0.028, 0.092, 0.085, 0.072, '#ffffff', { low: '#c8c8c8', snow: 0 }); }
      if (sk) { del(5, 8); b.blob(0, 0.442, 0.05, typ === 'rysk' ? 0.075 : 0.062, typ === 'rysk' ? 0.07 : 0.046, 0.046, '#ffffff', { low: '#c8c8c8', snow: 0 });
        del(5, 0); for (const s of [-1, 1]) { b.push().move(0, 0.441, 0.0903).rotY(s * (typ === 'rysk' ? 0.23 : 0.277)); b.box(s * 0.0075, 0, -0.006, 0.015, 0.007, 0.012, '#341612'); b.pop(); } }          // munnen i skägget (döljs med skägget)
      del(7, 0);
    } else {
    if (!kvinna) b.blob(0, 0.51, -0.028, 0.092, 0.085, 0.072, har, { snow: 0 });                                                    // hår
    if (!kvinna && typ !== 'dansk') b.blob(0, 0.442, 0.05, typ === 'rysk' ? 0.075 : 0.062, typ === 'rysk' ? 0.07 : 0.046, 0.046, har, { snow: 0 });      // skägg
    }
    // huvudbonad
    if (bar) { }          // barhuvad: bara håret
    else if (typ === 'bonde') { del(7, 6); b.blob(0, 0.568, -0.004, 0.095, 0.05, 0.092, '#ffffff', { low: '#cccccc', snow: 0 }); b.push().move(0, 0.59, -0.02).rotX(-0.55); b.cone(0, 0, 0, 0.062, 0.13, 6, '#ffffff', { low: '#d0d0d0', snowLow: 0, snowTip: 0 }); b.pop(); }
    else if (typ === 'bage') { del(7, 6); b.blob(0, 0.518, -0.022, 0.102, 0.098, 0.096, '#ffffff', { low: '#c8c8c8', snow: 0 }); del(0, 6); b.box(0, 0.378, 0, 0.235, 0.046, 0.155, '#f0f0f0', { low: '#cfcfcf' }); }
    else if (typ === 'bergsman') { del(7, 0); b.blob(0, 0.562, 0, 0.094, 0.046, 0.092, '#4a3a2c', { snow: 0 }); b.box(0, 0.47, -0.085, 0.13, 0.09, 0.02, '#4a3a2c'); }
    else if (knekt) { del(7, 5); b.cyl(0, 0.556, 0, 0.155, 0.155, 0.018, 9, '#ffffff', { cap: '#f0f0f0', capSnow: 0 }); b.blob(0, 0.59, 0, 0.088, 0.046, 0.088, '#ffffff', { snow: 0 }); del(7, 0); b.push().move(0.075, 0.6, -0.03).rotZ(-0.6); b.box(0, 0, 0, 0.026, 0.15, 0.052, '#f4f1e8'); b.pop(); }
    else if (typ === 'dansk') { del(7, 0); b.cyl(0, 0.548, 0, 0.13, 0.13, 0.016, 9, STAL, { cap: STAL, capSnow: 0 }); b.blob(0, 0.572, 0, 0.092, 0.058, 0.092, STAL, { low: STAL2, snow: 0 }); }
    else if (typ === 'borgare') { del(7, 6); b.blob(0.012, 0.568, 0, 0.108, 0.036, 0.102, '#ffffff', { snow: 0 }); del(0, 0); b.box(0, 0.383, 0, 0.222, 0.032, 0.146, '#5a4030'); }
    else if (kvinna) { del(7, 6); b.blob(0, 0.518, -0.018, 0.1, 0.1, 0.096, '#ffffff', { low: '#d8d8d8', snow: 0 }); }
    else if (typ === 'rysk') { del(7, 0); b.cyl(0, 0.54, 0, 0.1, 0.09, 0.1, 8, '#4a3526', { low: '#352518', cap: '#5a4030', capSnow: 0 }); }
    // vapen och redskap
    if (typ === 'bonde') { del(12, 0); yxa(b, BAR); }                                // yxa (samma som i arbetet, js nedan)
    else if (typ === 'bage') {          // bågen på ryggen (14) eller i vänster hand (9), strängen (11) och pilen (10); kogret sitter kvar
      del(14, 0); b.push().move(-0.02, 0.19, -0.088).rotZ(0.4); b.box(0, 0, 0, 0.02, 0.44, 0.02, '#6b5743'); b.pop(); del(0, 0); b.box(0.07, 0.24, -0.085, 0.05, 0.2, 0.05, '#5a4030'); b.box(0.07, 0.44, -0.085, 0.04, 0.03, 0.04, '#e6dcc8');
      const H = BAGE.H, P = t => [H.x, H.y + 0.055 * t * t, H.z + 0.2 * t]; del(9, 0);
      for (const [t0, t1] of [[-1, -0.6], [-0.6, -0.25], [-0.25, 0.25], [0.25, 0.6], [0.6, 1]]) led(b, P(t0), P(t1), Math.abs(t0 + t1) < 0.1 ? 0.024 : 0.017, '#6b5743');
      del(11, 0); b.box(H.x, H.y + 0.052, H.z - 0.1, 0.006, 0.006, 0.2, '#e8e2d4'); b.box(H.x, H.y + 0.052, H.z + 0.1, 0.006, 0.006, 0.2, '#e8e2d4');
      const N = BAGE.NOCK, S = [H.x + N.x, H.y + 0.055 + N.y, H.z + N.z], dA = v3(H.x - S[0], H.y - S[1], H.z - S[2]).normalize(), T = [H.x + dA.x * 0.06, H.y + dA.y * 0.06, H.z + dA.z * 0.06];
      del(10, 0); led(b, S, T, 0.009, '#8a6a45'); led(b, T, [T[0] + dA.x * 0.025, T[1] + dA.y * 0.025, T[2] + dA.z * 0.025], 0.016, STAL2); led(b, S, [S[0] + dA.x * 0.045, S[1] + dA.y * 0.045, S[2] + dA.z * 0.045], 0.02, '#e8e2d4');
    }
    else if (typ === 'bergsman') { del(12, 0); hacka(b, BAR); }                              // hacka
    else if (knekt || typ === 'dansk' || typ === 'rysk') {          // svärdet: skidan vid höften, fästet där (13) tills han drar det och har det i höger hand (8)
      del(0, 0); b.push().move(-0.118, 0.215, -0.02).rotX(0.95); b.box(0, -0.215, 0, 0.024, 0.22, 0.034, '#6a4a30', { low: '#4e3622' }); del(13, 0); b.box(0, 0.006, 0, 0.07, 0.016, 0.03, '#d9b030'); b.box(0, 0.022, 0, 0.018, 0.05, 0.018, '#4a3424'); b.box(0, 0.072, 0, 0.026, 0.02, 0.026, '#d9b030'); b.pop();
      const H = [0.14, HY, HZ], d = v3(0, -0.45, 0.9).normalize(), at = s => [H[0] + d.x * s, H[1] + d.y * s, H[2] + d.z * s]; del(8, 0);
      led(b, at(-0.04), at(0.03), 0.018, '#4a3424'); b.box(...at(0.03), 0.075, 0.016, 0.022, '#d9b030'); led(b, at(0.045), at(0.36), 0.022, STAL, { low: STAL2 }); b.box(...at(-0.055), 0.026, 0.024, 0.026, '#d9b030');
    }
    return b.geometry();
  }
  // ---- hållningar: armar som kan peka åt alla håll, huvudet som vrids, och vapnen som följer händerna ----------
  // Gubbens egna mått (som figur() ovan): axeln i x ±0,14, handen i höjd 0,188. I en hållning vrids armen kring axeln
  // (0,33 upp) och kan bli lite kortare eller längre (k), som när armbågen böjs. Allt räknas här i JS och skickas
  // per gubbe till färgprogrammet: aArmL/aArmR = (lyft, vridning, längd, ...), aPose = (vad som syns, hur långt strängen är dragen).
  const PY = 0.33, HY = 0.188, NA = 0.142, HZ = 0.006;
  const v3 = (x, y, z) => new THREE.Vector3(x, y, z), ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, lerp = (a, b, f) => a + (b - a) * f;
  // vinklar som får armen att peka mot en punkt (x, y, z) i gubbens mått
  function armTill(sida, x, y, z, ut) {
    const dx = x - sida * 0.14, dy = y - PY, dz = z, L = Math.hypot(dx, dy, dz) || 1e-4;
    ut[0] = -Math.acos(Math.max(-1, Math.min(1, -dy / L))); ut[1] = Math.atan2(dx, dz); ut[2] = L / NA; return ut;
  }
  // var en punkt som sitter i handen hamnar när armen står i en hållning (samma räkning som färgprogrammet)
  function iHand(sida, a, p) {
    const q = v3(p.x - sida * 0.14, p.y - PY + (a[2] - 1) * (HY - PY), p.z);
    return q.applyAxisAngle(v3(1, 0, 0), a[0]).applyAxisAngle(v3(0, 1, 0), a[1]).add(v3(sida * 0.14, PY, 0));
  }
  const tillHand = (a, v) => v.clone().applyAxisAngle(v3(0, 1, 0), -a[1]).applyAxisAngle(v3(1, 0, 0), -a[0]);          // från gubbens mått till handens

  // Bågen: han står med vänster sida mot målet, vänster arm rak med bågen och höger hand drar strängen till kinden.
  const BAGE = { yaw: Math.PI / 2, huvud: -Math.PI / 2 + 0.06, L: [0, 0, 1] };
  { const d = v3(-1, 0.1, 0.12).normalize(); armTill(-1, -0.14 + d.x * NA * 1.08, PY + d.y * NA * 1.08, d.z * NA * 1.08, BAGE.L); }
  BAGE.H = v3(-0.14, HY, HZ);                                     // greppet, i handens mått
  BAGE.S0 = iHand(-1, BAGE.L, v3(-0.14, HY + 0.055, HZ));        // strängens mitt när den är slak, i gubbens mått
  BAGE.A = v3(0.03, 0.4, 0.07);                                   // ankaret: handen vid kinden när strängen är dragen
  BAGE.Q = v3(0.08, 0.46, -0.08);                                 // kogret på ryggen
  BAGE.NOCK = tillHand(BAGE.L, BAGE.A.clone().sub(BAGE.S0));
  BAGE.GRIP = 0.7;                                                // så långt dragen är strängen när handen tar den (armen räcker dit)
  // Geväret: kolven mot höger axel, han står snett med vänster axel mot målet.
  const GEV = { yaw: 0.85, L: 0.42 };
  GEV.d = v3(-Math.sin(GEV.yaw), 0, Math.cos(GEV.yaw)); GEV.S = v3(0.06, 0.4, 0.04);
  GEV.B = v3(-0.1, 0, 0.15); GEV.dl = v3(0.14, 0.39, -0.09).normalize();          // laddning: kolven i marken, mynningen vid höger axel
  const Z = v3(0, 0, 1), Y = v3(0, 1, 0);
  GEV.qSikta = new THREE.Quaternion().setFromUnitVectors(Z, GEV.d);
  GEV.qRekyl = new THREE.Quaternion().setFromUnitVectors(Z, GEV.d.clone().add(v3(0, 0.37, 0)).normalize());
  GEV.qLadda = new THREE.Quaternion().setFromUnitVectors(Z, GEV.dl);
  GEV.rygg = new THREE.Matrix4().compose(v3(0.1, 0.13, -0.095), new THREE.Quaternion().setFromUnitVectors(Z, v3(-0.45, 0.89, -0.03).normalize()), v3(1, 1, 1));
  // Piken: fälld framåt i höfthöjd, han står snett och stöter.
  const PIK = { yaw: 0.6, G0: v3(0.165, 0.32, 0.03), R0: v3(0.06, 0.27, -0.02) };
  PIK.d = v3(-Math.sin(PIK.yaw), -0.06, Math.cos(PIK.yaw)).normalize(); PIK.q = new THREE.Quaternion().setFromUnitVectors(Y, PIK.d);
  // Svärdet: nyckelbilder [tid, höger lyft, höger vridning, vänster lyft, vänster vridning, framåtlut, vridning i kroppen]
  const SVARD = [[0, -1.15, 0.15, -0.55, -0.25, 0, 0], [0.36, -2.75, 0.55, -0.7, -0.35, -0.04, 0.3], [0.5, -0.35, -0.5, 0.15, -0.1, 0.14, -0.25], [0.64, -0.45, -0.45, 0.1, -0.1, 0.12, -0.2], [1, -1.15, 0.15, -0.55, -0.25, 0, 0]];
  const PERIOD = { svard: 1.15, bage: 2.7, gevar: 4.8, pik: 1.3 };
  const VAPEN = { knekt: 'svard', dansk: 'svard', rysk: 'svard', bage: 'bage', skytt: 'gevar' };
  const vapenFor = u => u.vapen !== undefined ? u.vapen : u.pike ? 'pik' : VAPEN[u.typ] || null;          // den som bär en pik slåss med den (i slagen bär hälften av bönderna pik)
  const POSE = { b: 0, L: [0, 0, 1], R: [0, 0, 1], huvud: 0, yaw: 0, lean: 0, flags: 0, draw: 0, pik: null, gevar: null, skott: null, fran: v3(0, 0, 0) };
  const mP = new THREE.Matrix4(), mQ = new THREE.Matrix4(), mR = new THREE.Matrix4(), qT = new THREE.Quaternion(), qI = new THREE.Quaternion(), vT = v3(0, 0, 0), vU = v3(0, 0, 0);
  const forbi = (a, b, x) => a <= b ? a < x && b >= x : a < x || b >= x;          // passerade fasen x mellan förra bilden och nu?
  function posera(u, dt) {
    const P = POSE, v = vapenFor(u), kamp = !!(v && u.strid && !u.takt && !u.redskap && u.fall < 0.3 && !u.sitter && !u.skidar);
    u.vb = (u.vb || 0) + ((kamp ? 1 : 0) - (u.vb || 0)) * Math.min(1, dt * 5); if (u.vb < 0.003) u.vb = 0;
    P.b = u.vb; P.flags = u.skagg === false ? 1 : 0; P.draw = 0; P.yaw = 0; P.lean = 0; P.huvud = 0; P.pik = null; P.skott = null;
    P.gevar = u.typ === 'skytt' ? GEV.rygg : null;
    if (!v || P.b === 0) { u.vt = undefined; return slut(u, arbete(u, dt, P)); }
    const f0 = u.vt === undefined ? (u.fas / 6.2832) % 1 : u.vt, f = (f0 + (kamp ? dt / PERIOD[v] : 0)) % 1; u.vt = f;
    const vis = P.b > 0.5, L = P.L, R = P.R;
    if (v === 'svard') {
      let k = 1; while (SVARD[k][0] < f) k++; const a = SVARD[k - 1], c = SVARD[k], e = ease((f - a[0]) / (c[0] - a[0]));
      R[0] = lerp(a[1], c[1], e); R[1] = lerp(a[2], c[2], e); R[2] = 0.95; L[0] = lerp(a[3], c[3], e); L[1] = lerp(a[4], c[4], e); L[2] = 1;
      P.lean = lerp(a[5], c[5], e); P.yaw = lerp(a[6], c[6], e); P.huvud = -P.yaw; if (vis) P.flags += 2;
      if (kamp && forbi(f0, f, 0.47)) P.skott = 'hugg';
    } else if (v === 'bage') {
      L[0] = BAGE.L[0]; L[1] = BAGE.L[1]; L[2] = BAGE.L[2]; P.yaw = BAGE.yaw; P.huvud = BAGE.huvud; P.lean = -0.03;
      // Armarna är korta, så handen når inte strängen vid bågen: han tar den där den räcker (GRIP av dragningen) och strängen följer med dit.
      let pil = f >= 0.05 && f < 0.6 ? 1 : 0; const h = vT, G = BAGE.GRIP, hG = vU.copy(BAGE.S0).lerp(BAGE.A, G);
      if (f < 0.06) { P.draw = G * ease(f / 0.06); h.copy(hG); }
      else if (f < 0.4) { P.draw = lerp(G, 1, ease((f - 0.06) / 0.34)); h.copy(BAGE.S0).lerp(BAGE.A, P.draw); }
      else if (f < 0.6) { P.draw = 1; h.copy(BAGE.A); }
      else if (f < 0.7) h.copy(BAGE.A).add(vU.set(0.03, 0.01, -0.03).multiplyScalar(ease((f - 0.6) / 0.05)));
      else if (f < 0.85) h.copy(BAGE.A).add(vU.set(0.03, 0.01, -0.03)).lerp(BAGE.Q, ease((f - 0.7) / 0.15));
      else h.copy(BAGE.Q).lerp(hG, ease((f - 0.85) / 0.15));
      armTill(1, h.x, h.y, h.z, R);
      if (vis) P.flags += 4 + (pil ? 8 : 0);
      if (kamp && forbi(f0, f, 0.6)) { P.skott = 'pil'; P.fran.copy(iHand(-1, BAGE.L, BAGE.H)); }
    } else if (v === 'gevar') {
      // var geväret är: siktar, skjuter (rekyl), sänker, laddar med laddstocken, lyfter igen
      let q = GEV.qSikta, s = vT.copy(GEV.S), ram = -1;
      if (f < 0.3) { }
      else if (f < 0.36) { const e = ease((f - 0.3) / 0.06); q = qT.copy(GEV.qSikta).slerp(GEV.qRekyl, e); s.addScaledVector(GEV.d, -0.03 * e); P.lean = -0.08 * e; }
      else if (f < 0.46) { const e = ease((f - 0.36) / 0.1); q = qT.copy(GEV.qRekyl).slerp(GEV.qSikta, e); s.addScaledVector(GEV.d, -0.03 * (1 - e)); P.lean = -0.08 * (1 - e); }
      else if (f < 0.56) { const e = ease((f - 0.46) / 0.1); q = qT.copy(GEV.qSikta).slerp(GEV.qLadda, e); s.lerp(GEV.B, e); }
      else if (f < 0.88) { q = GEV.qLadda; s.copy(GEV.B); ram = Math.abs(Math.sin((f - 0.56) / 0.32 * Math.PI * 3)); }
      else { const e = ease((f - 0.88) / 0.12); q = qT.copy(GEV.qLadda).slerp(GEV.qSikta, e); s.copy(GEV.B).lerp(GEV.S, e); }
      mP.compose(s, q, vU.set(1, 1, 1));
      const hv = v3(0, -0.022, 0.05).applyMatrix4(mP), hl = v3(0, -0.02, f < 0.46 ? 0.16 : f < 0.56 ? lerp(0.16, 0.3, ease((f - 0.46) / 0.1)) : f < 0.88 ? 0.3 : lerp(0.3, 0.16, ease((f - 0.88) / 0.12))).applyMatrix4(mP);
      if (ram >= 0) hv.copy(v3(0, 0.01, GEV.L).applyMatrix4(mP)).add(vU.set(0, 0.02 + 0.07 * ram, 0));
      armTill(1, hv.x, hv.y, hv.z, R); armTill(-1, hl.x, hl.y, hl.z, L);
      P.yaw = GEV.yaw; P.huvud = f < 0.46 || f > 0.94 ? -GEV.yaw : -GEV.yaw * 0.4;
      P.gevar = P.b >= 0.999 ? mP : blandaMatris(GEV.rygg, mP, ease(P.b), mQ);
      if (kamp && forbi(f0, f, 0.3)) { P.skott = 'gevar'; P.fran.copy(v3(0, 0.01, GEV.L + 0.01).applyMatrix4(mP)); }
    } else if (v === 'pik') {
      const th = f < 0.45 ? 0.01 * Math.sin(f * 14) : f < 0.56 ? 0.1 * ease((f - 0.45) / 0.11) : 0.1 * (1 - ease((f - 0.56) / 0.44));
      const g = vT.copy(PIK.R0).addScaledVector(PIK.d, th);
      armTill(1, g.x, g.y, g.z, R); const gl = vU.copy(g).addScaledVector(PIK.d, 0.12); armTill(-1, gl.x, gl.y, gl.z, L);
      P.yaw = PIK.yaw; P.huvud = -PIK.yaw; P.lean = th;
      qT.copy(qI).slerp(PIK.q, P.b); const pos = vU.copy(PIK.G0).lerp(g, P.b);
      P.pik = mP.makeTranslation(-PIK.G0.x, -PIK.G0.y, -PIK.G0.z).premultiply(mQ.makeRotationFromQuaternion(qT)).premultiply(mR.makeTranslation(pos.x, pos.y, pos.z));
      if (kamp && forbi(f0, f, 0.52)) P.skott = 'stot';
    }
    P.bL = P.bR = P.bK = P.stance = P.b; P.gH = P.gV = P.korn = null; u._bL = u._bR = u._bK = 0; u._verk = null; u._gH = u._gV = null;
    return slut(u, P);
  }
  // mellan två lägen för geväret (från ryggen till händerna när han går in i striden)
  const qA = new THREE.Quaternion(), qB = new THREE.Quaternion(), pA = v3(0, 0, 0), pB = v3(0, 0, 0), sA = v3(0, 0, 0);
  function blandaMatris(a, b, f, ut) { a.decompose(pA, qA, sA); b.decompose(pB, qB, sA); return ut.compose(pA.lerp(pB, f), qA.slerp(qB, f), sA.set(1, 1, 1)); }

  // ---- arbete: varje syssla i folkliv.js får en egen rörelse, med samma hållningar som vapnen ----------
  // Armarna är korta (0,14 från axeln till handen), så det som i verkligheten ofta görs med båda händerna görs här med en, som spelets
  // förebild gör (yxan, hackan och hammaren). Redskapet sitter i handen och vinklas med handleden. Slaget träffar vid 0,70 av rörelsen,
  // samtidigt som folkliv.js låter flisor, sten och gnistor flyga.
  const nav = (sida, x, y, z, ut) => { const dx = x - sida * 0.14, dy = y - PY, L = Math.hypot(dx, dy, z) || 1e-4, f = (L + 0.026) / L; return armTill(sida, sida * 0.14 + dx * f, PY + dy * f, z * f, ut); };          // handens mitt i (x, y, z)
  function nyckel(K, f, ut, slag) {          // nyckelbilder [tid, värden ...]: mjukt mellan dem, men allt snabbare in i slaget
    let k = 1; while (k < K.length - 1 && K[k][0] < f) k++;
    const a = K[k - 1], c = K[k], x = Math.max(0, Math.min(1, (f - a[0]) / ((c[0] - a[0]) || 1))), e = c[0] === slag ? x * x : ease(x);
    for (let j = 1; j < a.length; j++) ut[j - 1] = lerp(a[j], c[j], e); return ut;
  }
  const SLAG = 0.7;
  // [tid, höger lyft, höger vridning, höger längd, handleden, vänster lyft, vänster vridning, vänster längd, framåtlut]
  const ARB = {
    hugga: [[0, -0.84, -0.2, 1.22, 0.84, -0.45, 0.15, 1, 0.14], [0.18, -1.2, -0.12, 1.15, 0.75, -0.45, 0.15, 1, 0.08], [0.56, -2.75, 0.4, 0.95, 0.3, -1.05, 0.35, 1, -0.06], [0.7, -0.8, -0.2, 1.25, 0.8, -0.5, 0.12, 1, 0.17], [0.82, -0.84, -0.2, 1.22, 0.84, -0.47, 0.14, 1, 0.15], [1, -0.84, -0.2, 1.22, 0.84, -0.45, 0.15, 1, 0.14]],
    hacka: [[0, -0.8, -0.15, 1.25, 0.75, -0.5, 0.2, 1, 0.08], [0.18, -1.1, -0.1, 1.15, 0.6, -0.5, 0.2, 1, 0.04], [0.56, -2.7, 0.4, 0.95, 0.25, -1.0, 0.3, 1, -0.08], [0.7, -0.75, -0.15, 1.28, 0.75, -0.55, 0.15, 1, 0.12], [0.82, -0.8, -0.15, 1.25, 0.75, -0.52, 0.18, 1, 0.1], [1, -0.8, -0.15, 1.25, 0.75, -0.5, 0.2, 1, 0.08]],
    smida: [[0, -1.05, -0.28, 1.12, 1.3, -0.95, 0.3, 1.15, 0.05], [0.28, -1.1, -0.25, 1.12, 1.25, -0.95, 0.3, 1.15, 0.05], [0.56, -2.5, 0.05, 1, 0.25, -0.95, 0.3, 1.15, -0.03], [0.7, -1.1, -0.28, 1.15, 1.36, -0.95, 0.3, 1.15, 0.08], [0.8, -1.25, -0.27, 1.12, 1.3, -0.95, 0.3, 1.15, 0.06], [1, -1.05, -0.28, 1.12, 1.3, -0.95, 0.3, 1.15, 0.05]],
    // skäran: vänster hand tar om säden, höger hand skär in mot den. [tid, höger lyft, vridning, längd, vänster lyft, vridning, längd, framåtlut]
    skara: [[0, -0.8, 0.3, 1.1, -0.85, 0.35, 1.1, 0], [0.45, -0.78, 0.6, 1.1, -0.85, 0.3, 1.1, 0], [0.7, -0.92, -0.3, 1.2, -0.88, 0.38, 1.1, 0.05], [0.85, -0.9, -0.25, 1.18, -0.86, 0.36, 1.1, 0.04], [1, -0.8, 0.3, 1.1, -0.85, 0.35, 1.1, 0]]
  };
  const PSI = { hugga: -0.2, hacka: -0.15, smida: -0.3 };          // redskapet vridet lite inåt kring armen
  // sådden: ett kast per dubbelsteg. Handen tar säden framför bröstet och kastar ut den i en båge åt höger. [tid, lyft, vridning, längd, kroppen]
  const SA = (() => { const t = nav(1, 0.02, 0.35, 0.12, [0, 0, 1]); return [[0, t[0], t[1], t[2], -0.12], [0.12, t[0], t[1], t[2], -0.12], [0.38, -1.62, 1.25, 1.05, 0.2], [0.55, -1.45, 1.15, 1.02, 0.16], [1, t[0], t[1], t[2], -0.12]]; })();
  const SA_V = nav(-1, -0.1, 0.44, 0.12, [0, 0, 1]);          // vänster hand håller säcken vid axeln
  // lien: vänster hand på övre handtaget, höger på det mellersta; orvet går ner till bladet framför till höger (folkliv-ny.js ritar den)
  const LIE_V = nav(-1, -0.04, 0.34, 0.09, [0, 0, 1]), LIE_H = nav(1, 0.061, 0.264, 0.143, [0, 0, 1]);
  const BAR_V = nav(-1, -0.1, 0.44, 0.12, [0, 0, 1]), KAG_H = nav(1, 0.1, 0.44, 0.1, [0, 0, 1]);          // säcken på vänster axel, kaggen på höger
  const AMB_H = nav(1, 0.21, 0.2, 0.02, [0, 0, 1]), AMB_V = nav(-1, -0.21, 0.2, 0.02, [0, 0, 1]);          // ämbaren: armarna ut från kroppen
  const KAR_H = nav(1, 0.12, 0.2, 0.08, [0, 0, 1]), KAR_V = nav(-1, -0.12, 0.2, 0.08, [0, 0, 1]);          // skottkärrans handtag
  // greppet: handens mitt (redskapets origo) när armen hänger, och samma punkt i vänster hand
  const GR1 = new THREE.Matrix4().makeTranslation(0.14, 0.214, 0.03), GR0 = new THREE.Matrix4().makeTranslation(-0.14, 0.214, 0.03);
  const tA = [0, 0, 0, 0, 0, 0, 0, 0], mG = new THREE.Matrix4(), mG3 = new THREE.Matrix4(), mG2 = new THREE.Matrix4(), mH = new THREE.Matrix4(), mB = new THREE.Matrix4();
  function syssla(u) {
    if (u.sitter || u.skidar || u.fall > 0.3) return null;
    const r = u.redskap, s = u.slag && u.slag.typ;
    if (r === 'hammare') return u.strid ? 'smida' : null;
    if (!r && u.strid && s === 'flis') return 'hugga';
    if (!r && u.strid && s === 'sten') return 'hacka';
    if (r === 'sack') return u.strid ? 'sa' : 'sack';
    if (r === 'lie') return 'meja';
    if (r === 'skara') return u.strid ? 'skara' : null;
    if (r === 'ambar' || r === 'kagge') return r;
    if (r === 'karra' || r === 'karraS') return 'karra';
    if (!r && u.strid && u.takt) return 'prata';
    return null;
  }
  // redskapet hålls plant mot marken (eller hänger rakt ner) hur armen än står: armens vridning tas bort i handen
  function plant(G, A, lut, ut) { return ut.copy(G).multiply(mG2.makeRotationX(-A[0])).multiply(mH.makeRotationY(-A[1])).multiply(mB.makeRotationX(-lut)); }
  const kop = (a, ut) => { ut = ut || [0, 0, 1]; ut[0] = a[0]; ut[1] = a[1]; ut[2] = a[2]; return ut; };
  function arbete(u, dt, P) {
    const sy = syssla(u), L = P.L, R = P.R; let wL = false, wR = false, wK = false, verk = null;
    P.gH = null; P.gV = null; P.korn = null; P.stance = 0;
    const fW = (((u.ph * 1.7) / 6.2832) % 1 + 1) % 1;
    if (sy === 'hugga' || sy === 'hacka' || sy === 'smida') {          // slag efter slag: yxan i kubben, hackan i malmen, hammaren på städet
      const k = nyckel(ARB[sy], fW, tA, SLAG);
      R[0] = k[0]; R[1] = k[1]; R[2] = k[2]; L[0] = k[4]; L[1] = k[5]; L[2] = k[6]; P.lean = k[7]; wL = wR = wK = true;
      P.gH = mG.copy(GR1).multiply(mG2.makeRotationY(PSI[sy])).multiply(mH.makeRotationX(k[3]));
      if (sy !== 'smida') verk = sy === 'hugga' ? 'yxa' : 'hacka';
    } else if (sy === 'skara') {          // skörden: böjd över säden, vänster hand tar om stråna och skäran drar in mot den
      const k = nyckel(ARB.skara, fW, tA, SLAG);
      R[0] = k[0]; R[1] = k[1]; R[2] = k[2]; L[0] = k[3]; L[1] = k[4]; L[2] = k[5]; P.lean = k[6]; wL = wR = wK = true;
      P.gH = plant(GR1, R, u.lean + P.lean, mG).multiply(mG2.makeRotationY(R[1] + 0.25));
    } else if (sy === 'sa') {          // sådden
      const f = ((u.ph / 6.2832) % 1 + 1) % 1, k = nyckel(SA, f, tA);
      R[0] = k[0]; R[1] = k[1]; R[2] = k[2]; P.yaw = k[3]; P.huvud = -k[3] * 0.5; kop(SA_V, L); wL = wR = wK = true;
      if (u._sf !== undefined && forbi(u._sf, f, 0.33)) P.korn = iHand(1, R, vU.set(0.14, 0.2, 0.006));
      u._sf = f;
    } else if (sy === 'meja') { kop(LIE_V, L); kop(LIE_H, R); wL = wR = true; }
    else if (sy === 'sack') { kop(BAR_V, L); wL = true; }
    else if (sy === 'kagge') { kop(KAG_H, R); wR = true; }
    else if (sy === 'ambar') {          // två ämbar: armarna raka och lite ut, ämbaren hänger rakt ner
      kop(AMB_H, R); kop(AMB_V, L); wL = wR = wK = true; P.lean = -0.03;
      P.gH = plant(GR1, R, u.lean + P.lean, mG); P.gV = plant(GR0, L, u.lean + P.lean, mG3);
    } else if (sy === 'karra') { kop(KAR_H, R); kop(KAR_V, L); wL = wR = wK = true; P.lean = 0.06; }
    else if (sy === 'prata') {          // den som talar gör gester med händerna, mest med den högra
      const th = u.ph * 1.15 + (u.fas || 0);
      const a = 0.5 + 0.5 * Math.sin(th), c = Math.max(0, Math.sin(th * 0.5 + 1));          // höger hand går upp och ner i takt med orden, vänster ibland med
      R[0] = -0.35 - 0.75 * a; R[1] = 0.1 + 0.35 * Math.sin(th * 0.7 + 0.5); R[2] = 0.85;
      L[0] = -0.12 - 0.7 * c; L[1] = -0.05 - 0.3 * c; L[2] = 0.9; wL = wR = true; P.huvud = 0.12 * Math.sin(th * 0.4);
    }
    // in i och ur hållningen på ungefär en tredjedels sekund; går han ur den behåller armarna sista läget medan de glider tillbaka
    const r = Math.min(1, dt * 6), bl = (key, on) => { let b = u[key] || 0; b += ((on ? 1 : 0) - b) * r; if (b < 0.003) b = 0; return (u[key] = b); };
    P.bL = bl('_bL', wL); P.bR = bl('_bR', wR); P.bK = bl('_bK', wK);
    if (wL) u._pL = kop(L, u._pL); else if (P.bL && u._pL) kop(u._pL, L);
    if (wR) u._pR = kop(R, u._pR); else if (P.bR && u._pR) kop(u._pR, R);
    if (wK) { const K = u._pK || (u._pK = [0, 0, 0]); K[0] = P.yaw; K[1] = P.lean; K[2] = P.huvud; } else if (P.bK && u._pK) { P.yaw = u._pK[0]; P.lean = u._pK[1]; P.huvud = u._pK[2]; }
    if (P.gH) (u._gH || (u._gH = new THREE.Matrix4())).copy(P.gH); else if (wR) u._gH = null;
    if (P.gV) (u._gV || (u._gV = new THREE.Matrix4())).copy(P.gV); else if (wL) u._gV = null;
    if (verk) u._verk = verk; else if (wR || !P.bR) u._verk = null;
    if ((u._verk && P.bR > 0) || u.redskap) P.flags += 16;          // yxan eller hackan är i arbete, eller händerna har ett annat redskap: den som bärs (del 12) göms
    return P;
  }
  // armarnas slutliga läge sparas på gubben, så att redskapen (här och i folkliv.js) kan sitta i händerna
  function slut(u, P) {
    P.hopp = 0; if (u.peta && V.Folk.peta) V.Folk.peta(u, P);          // ett tryck på gubben (peta.js): han vinkar, bugar eller hoppar till, ovanpå det han gör
    const a = u._aL || (u._aL = [0, 0, 1, 0]), c = u._aR || (u._aR = [0, 0, 1, 0]);
    a[0] = P.L[0]; a[1] = P.L[1]; a[2] = P.L[2]; a[3] = P.bL; c[0] = P.R[0]; c[1] = P.R[1]; c[2] = P.R[2]; c[3] = P.bR; return P;
  }
  // handens läge i gubbens mått, exakt som färgprogrammet räknar armen (också när den svänger som förr)
  const mH2 = new THREE.Matrix4();
  function handMatris(u, sida, ut) {
    const A = sida > 0 ? u._aR : u._aL, b = A ? A[3] : 0, w = u.sitter ? 3 : u.skidar ? 1 : (u.pike && !u.strid) || u.halla ? 2 : 0;
    const sw = Math.sin(u.ph) * u.amp, ski = w === 1 ? 1 : 0, still = w >= 2 ? 1 : 0, sit = w >= 3 ? 1 : 0, gar = u.amp >= 0.01 ? 1 : 0;
    const a0 = sida > 0 ? lerp(sw * 0.7, (-0.45 - sw * 0.8) * gar, ski) * (1 - still) - u.akt * (1.25 + 0.95 * Math.sin(u.ph * 1.7)) - sit * 0.55
      : lerp(-sw * 0.7, (-0.45 + sw * 0.8) * gar, ski) * (1 - still * 0.8) - sit * 0.55;
    const k = 1 + ((A ? A[2] : 1) - 1) * b, px = sida * 0.14 * b, py = 0.385 + (PY - 0.385) * b;
    return ut.makeTranslation(px, py, 0).multiply(mH2.makeRotationY((A ? A[1] : 0) * b)).multiply(mH2.makeRotationX(lerp(a0, A ? A[0] : 0, b))).multiply(mH2.makeTranslation(-px, -py + (k - 1) * (HY - py), 0));
  }
  // redskapets läge i gubbens mått: handen gånger greppet (vilan = som redskapet sitter när armen hänger)
  const mB2 = new THREE.Matrix4();
  function grepp(u, sida, ut, vilan) {
    vilan = vilan || (sida > 0 ? GR1 : GR0);
    const g = sida > 0 ? u._gH : u._gV, b = sida > 0 ? (u._bR || 0) : (u._bL || 0);
    handMatris(u, sida, ut);
    return ut.multiply(g && b > 0 ? (b >= 0.999 ? g : blandaMatris(vilan, g, ease(b), mB2)) : vilan);
  }

  // ---- färgprogrammet: samma hållning i bilden, i skuggan och i djupet som ger kanterna (efterbild.js) ----------
  const f5 = x => x.toFixed(5);
  V.FOLK_DEKL = 'attribute float aPart; attribute vec4 aAnim; attribute vec4 aArmL; attribute vec4 aArmR; attribute vec4 aPose;';
  V.FOLK_GLSL = `
mat3 fRX(float a) { float c = cos(a), s = sin(a); return mat3(1.0, 0.0, 0.0, 0.0, c, s, 0.0, -s, c); }
mat3 fRY(float a) { float c = cos(a), s = sin(a); return mat3(c, 0.0, -s, 0.0, 1.0, 0.0, s, 0.0, c); }
float fBit(float f, float v) { return mod(floor(f / v + 0.01), 2.0); }
vec3 folkPose(vec3 p, inout vec3 n) {
  float pt = aPart, fl = aPose.x, hide = 0.0;
  // delar som bara syns i ett läge: skägget, svärdet i handen eller vid höften, bågen i handen eller på ryggen, pilen på strängen
  if (pt > 4.5 && pt < 5.5) hide = fBit(fl, 1.0);
  else if (pt > 7.5 && pt < 8.5) hide = 1.0 - fBit(fl, 2.0);
  else if (pt > 12.5 && pt < 13.5) hide = fBit(fl, 2.0);
  else if (pt > 11.5 && pt < 12.5) hide = fBit(fl, 16.0);
  else if ((pt > 8.5 && pt < 9.5) || (pt > 10.5 && pt < 11.5)) hide = 1.0 - fBit(fl, 4.0);
  else if (pt > 13.5 && pt < 14.5) hide = fBit(fl, 4.0);
  else if (pt > 9.5 && pt < 10.5) hide = 1.0 - fBit(fl, 8.0);
  if (hide > 0.5) { n = vec3(0.0, 1.0, 0.0); return vec3(0.0, 0.3, 0.0); }
  float sw = sin(aAnim.x) * aAnim.y, ski = step(0.5, aAnim.w) * step(aAnim.w, 1.5), still = step(1.5, aAnim.w), sit = step(2.5, aAnim.w);
  mat3 R = mat3(1.0); vec3 piv = vec3(0.0);
  if (pt > 0.5 && pt < 2.5) {          // benen svänger kring höften; i strid står han med vänster fot fram
    float s = pt < 1.5 ? 1.0 : -1.0;
    R = fRX(mix(s * sw * mix(0.8, 0.25, ski), -1.1, sit) + aPose.w * (1.0 - aAnim.y) * (s > 0.0 ? -0.22 : 0.16)); piv = vec3(0.0, 0.215, 0.0);
  } else if ((pt > 2.5 && pt < 4.5) || (pt > 7.5 && pt < 12.5)) {          // armarna och det som sitter i händerna
    bool hoger = (pt > 3.5 && pt < 4.5) || (pt > 7.5 && pt < 8.5) || (pt > 11.5 && pt < 12.5);
    vec4 A = hoger ? aArmR : aArmL; float b = A.w;
    float a0 = hoger ? mix(sw * 0.7, (-0.45 - sw * 0.8) * step(0.01, aAnim.y), ski) * (1.0 - still) - aAnim.z * (1.25 + 0.95 * sin(aAnim.x * 1.7)) - sit * 0.55
                     : mix(-sw * 0.7, (-0.45 + sw * 0.8) * step(0.01, aAnim.y), ski) * (1.0 - still * 0.8) - sit * 0.55;
    float k = mix(1.0, A.z, b);
    piv = mix(vec3(0.0, 0.385, 0.0), vec3(hoger ? 0.14 : -0.14, ${f5(PY)}, 0.0), b);
    R = fRY(A.y * b) * fRX(mix(a0, A.x, b));
    if (pt > 10.5 && pt < 11.5) p += clamp(1.0 - abs(p.z - ${f5(HZ)}) / 0.2, 0.0, 1.0) * aPose.y * vec3(${f5(BAGE.NOCK.x)}, ${f5(BAGE.NOCK.y)}, ${f5(BAGE.NOCK.z)});
    if (pt > 9.5 && pt < 10.5) p += (aPose.y - 1.0) * vec3(${f5(BAGE.NOCK.x)}, ${f5(BAGE.NOCK.y)}, ${f5(BAGE.NOCK.z)});
    vec3 q = p - piv;
    // längre arm: ärmen sträcks (bara nedanför axeln) och handen flyttas med, i samma storlek
    // ärmens topp (ovanför vridpunkten) blir kortare när armen lyfts, så att axeln inte sticker ut bakåt eller åt sidan
    if (pt < 4.5 && aFx.y > 4.5) { if (q.y < 0.0) q.y *= 1.0 + (k - 1.0) * ${f5(NA / (PY - 0.235))}; else q.y *= mix(1.0, mix(0.3, 1.0, clamp((R * vec3(0.0, -1.0, 0.0)).y * -1.0, 0.0, 1.0)), b); } else q.y += (k - 1.0) * (${f5(HY)} - piv.y);
    n = R * n; return piv + R * q;
  } else if ((pt > 4.5 && pt < 5.5) || (pt > 6.5 && pt < 7.5)) {          // huvudet (och skägget) vrids mot målet
    R = fRY(aPose.z); piv = vec3(0.0, 0.4, 0.0);
  }
  n = R * n; return piv + R * (p - piv);
}`;
  let matFolk = null, matDjup = null;
  function folkMaterial() {
    if (matFolk) return matFolk;
    matFolk = new THREE.MeshLambertMaterial({ vertexColors: true });
    matFolk.onBeforeCompile = sh => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aFx; attribute vec3 aCol; ' + V.FOLK_DEKL + V.FOLK_GLSL)
        .replace('#include <color_vertex>', `vColor = color.xyz;
          #ifdef USE_INSTANCING_COLOR
            { vec3 hi = floor(aCol / 1024.0), c2 = hi / 1023.0, har = (aCol - hi * 1024.0) / 1023.0;          // två färger i ett: kläderna och håret
              if (aFx.y > 4.5 && aFx.y < 5.5) vColor *= instanceColor; else if (aFx.y > 5.5 && aFx.y < 6.5) vColor *= c2; else if (aFx.y > 6.5 && aFx.y < 7.5) vColor *= instanceColor * 0.6; else if (aFx.y > 7.5) vColor *= har; }
          #endif`)
        .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvec3 fPos = folkPose(position, objectNormal);')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed = fPos;');
    };
    return matFolk;
  }
  function folkDjup() {          // skuggan följer också hållningen
    if (matDjup) return matDjup;
    matDjup = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
    matDjup.onBeforeCompile = sh => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aFx; ' + V.FOLK_DEKL + V.FOLK_GLSL)
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n{ vec3 fN = vec3(0.0, 1.0, 0.0); transformed = folkPose(transformed, fN); }');
    };
    return matDjup;
  }

  // ---- flygande pilar: de flyger i en båge, vänder spetsen efter farten och blir stående i marken en stund ----------
  const pilar = [], PILMAX = 240;
  let pilM = null, gevM = null;
  // mynningsflammans blixt och ett litet moln av krutrök som driver bort framför pipan (mindre än kanonernas, V.Fx.krut)
  function krutrok(p, ang) {
    const Fx = V.Fx, sx = Math.sin(ang), sz = Math.cos(ang);
    Fx.spawn({ x: p.x, y: p.y, z: p.z, size: 0.32, r: 1, gr: 0.85, b: 0.45, a: 1, max: 0.09 });
    for (let k = 0; k < 7; k++) { const f = 0.4 + Math.random() * 0.9; Fx.spawn({ x: p.x + sx * 0.05 * k, y: p.y + (Math.random() - 0.5) * 0.04, z: p.z + sz * 0.05 * k, vx: sx * f + (Math.random() - 0.5) * 0.15, vy: 0.08 + Math.random() * 0.12, vz: sz * f + (Math.random() - 0.5) * 0.15, drag: 2.2, size: 0.09 + Math.random() * 0.05, grow: 0.22, r: 0.88, gr: 0.87, b: 0.84, a: 0.5, max: 1.6 + Math.random() * 0.9 }); }
  }
  function skjutPil(x0, y0, z0, x1, y1, z1) {
    if (pilar.length >= PILMAX) pilar.shift();
    const D = Math.hypot(x1 - x0, z1 - z0), T = 0.45 + D * 0.05, g = 5;
    pilar.push({ x: x0, y: y0, z: z0, vx: (x1 - x0) / T, vy: (y1 - y0) / T + g * T / 2, vz: (z1 - z0) / T, g, t: 0, fast: false, q: new THREE.Quaternion() });
  }

  // ---- folk: alla gubbar av samma sort ritas i ett svep ------------------------------------------
  const MAX = { bonde: 320, bage: 260, knekt: 220, dansk: 140, borgare: 180, kvinna: 200, bergsman: 110, rysk: 70, bonde_b: 110, borgare_b: 50, skytt: 120 }, units = [], mesh = {};
  let pike, ski, sistT = 0, yxaM = null, hackaM = null; const MAXV = 120, mT = new THREE.Matrix4(), vK = v3(0, 0, 0);
  // en näve säd ur handen, ut åt höger framför såningsmannen
  function sadd(p, q) { for (let k = 0; k < 9; k++) { vK.set(0.5 + Math.random() * 0.6, 0.2 + Math.random() * 0.3, 0.15 + Math.random() * 0.6).applyQuaternion(q); V.Fx.spawn({ x: p.x, y: p.y, z: p.z, vx: vK.x, vy: vK.y, vz: vK.z, g: 3, size: 0.028, r: 0.86, gr: 0.76, b: 0.5, a: 1, fade: 1, max: 0.45 + Math.random() * 0.2 }); } }
  const m4b = new THREE.Matrix4(), vW = v3(0, 0, 0), vM = v3(0, 0, 0);
  const Folk = V.Folk = {
    units, FARG, skjutPil, handMatris, grepp,
    onSkott: null,          // (u, vad, från, mål) – spelet kan ta över ljud och träffar; svarar den true ritas ingen egen pil
    init(scene) {
      for (const typ in MAX) {
        const g = figur(typ), m = mesh[typ] = new THREE.InstancedMesh(g, folkMaterial(), MAX[typ]), N = MAX[typ], ia = (n, f) => new THREE.InstancedBufferAttribute(new Float32Array(N * n).fill(f), n);
        g.setAttribute('aAnim', ia(4, 0)); g.setAttribute('aCol', ia(3, 1048575)); g.setAttribute('aArmL', ia(4, 0)); g.setAttribute('aArmR', ia(4, 0)); g.setAttribute('aPose', ia(4, 0));
        m.customDepthMaterial = folkDjup();
        m.castShadow = true; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.setColorAt(0, new THREE.Color(1, 1, 1)); m.count = 0; scene.add(m);
      }
      const pb = new MB(); pb.snow = 0; pb.box(0.165, 0, 0.03, 0.02, 1.12, 0.02, '#7b6650'); pb.cone(0.165, 1.12, 0.03, 0.03, 0.11, 4, STAL, { snowLow: 0, snowTip: 0 });
      pike = new THREE.InstancedMesh(pb.geometry(), V.Bygge.material(true), 420); pike.frustumCulled = false; pike.castShadow = true; pike.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      const sb = new MB(); sb.snow = 0; for (const s of [-1, 1]) { sb.box(s * 0.055, 0, 0.05, 0.036, 0.014, 0.74, '#9a7648'); sb.box(s * 0.055, 0.012, 0.42, 0.036, 0.028, 0.06, '#9a7648'); sb.box(s * 0.17, 0.0, 0.1, 0.014, 0.36, 0.014, '#6b5743'); }
      ski = new THREE.InstancedMesh(sb.geometry(), V.Bygge.material(true), 140); ski.frustumCulled = false; ski.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      // geväret: kolv av trä och pipa av järn, byggt längs +z från kolven
      const gb = new MB(); gb.snow = 0; gb.box(0, -0.03, 0.06, 0.026, 0.034, 0.12, '#6b4a2e', { low: '#4f3622' }); gb.box(0, -0.016, 0.16, 0.022, 0.024, 0.1, '#6b4a2e'); gb.box(0, -0.002, 0.27, 0.016, 0.016, 0.3, '#4a4f55', { low: '#33373c' }); gb.box(0.014, -0.012, 0.13, 0.01, 0.02, 0.04, '#4a4f55');
      gevM = new THREE.InstancedMesh(gb.geometry(), V.Bygge.material(true), MAX.skytt); gevM.frustumCulled = false; gevM.castShadow = true; gevM.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      // pilen: spetsen i origo och skaftet bakåt, så att den blir stående i marken med spetsen ner
      const ab = new MB(); ab.snow = 0; ab.box(0, -0.005, -0.15, 0.01, 0.01, 0.28, '#8a6a45'); ab.box(0, -0.008, -0.01, 0.016, 0.016, 0.03, STAL2); ab.box(0, -0.012, -0.27, 0.004, 0.024, 0.05, '#e8e2d4');
      pilM = new THREE.InstancedMesh(ab.geometry(), V.Bygge.material(true), PILMAX); pilM.frustumCulled = false; pilM.castShadow = true; pilM.instanceMatrix.setUsage(THREE.DynamicDrawUsage); pilM.count = 0;
      // yxan och hackan när de används (samma form som de som bärs, del 12)
      const nyM = fn => { const b = new MB(); b.snow = 0; fn(b); const m = new THREE.InstancedMesh(b.geometry(), V.Bygge.material(true), MAXV); m.frustumCulled = false; m.castShadow = true; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.count = 0; return m; };
      yxaM = nyM(b => yxa(b)); hackaM = nyM(b => hacka(b));
      scene.add(pike, ski, gevM, pilM, yxaM, hackaM);
    },
    // Ny gubbe. slag styr sort och kläder: bonde, knekt, dansk, borgare, by (bybor), bergsman, rysk, skytt.
    add(x, z, slag, opt) {
      opt = opt || {}; let typ = slag;
      if (slag === 'bonde') typ = opt.pike || Math.random() < 0.42 ? 'bage' : 'bonde';
      else if (slag === 'by') typ = Math.random() < 0.38 ? 'kvinna' : Math.random() < 0.5 ? 'bage' : 'bonde';
      else if (slag === 'borgare') typ = Math.random() < 0.42 ? 'kvinna' : 'borgare';
      const pal = FARG[typ === 'bage' ? 'bonde' : typ === 'skytt' ? 'knekt' : typ] || FARG.bonde, f = pal[Math.floor(Math.random() * pal.length)];
      const u = Object.assign({ x, z, ang: Math.random() * 6.28, sc: 0.94 + Math.random() * 0.14, col: f[0], col2: f[1], typ, pike: false, skidar: false, vis: true, gar: false, strid: false, fas: Math.random() * 6.28, ph: Math.random() * 6.28, amp: 0, akt: 0, lean: 0, fall: 0, y: 0, slag, har: harFarg(typ), skagg: typ === 'rysk' || Math.random() < 0.68, barhuvad: (typ === 'bonde' && Math.random() < 0.25) || (typ === 'borgare' && Math.random() < 0.15), bred: 0.92 + Math.random() * 0.18 }, opt);          // var och en ser lite olika ut: hår, skägg, mössa och kroppsbyggnad
      units.push(u); return u;
    },
    remove(u) { const i = units.indexOf(u); if (i >= 0) units.splice(i, 1); },
    update(t) {
      const dt = Math.max(0, Math.min(0.1, t - sistT)); sistT = t; const n = {}; let np = 0, ns = 0, ng = 0, ny = 0, nh = 0;
      for (const typ in mesh) n[typ] = 0;
      for (const u of units) {
        let k = u.typ; if (u.barhuvad && mesh[k + '_b'] && n[k + '_b'] < MAX[k + '_b']) k += '_b';
        const m = mesh[k]; if (!u.vis || !m || n[k] >= MAX[k]) continue;
        const Z = V.slagZon; if (Z && !u.iSlag && (u.x - Z.x) * (u.x - Z.x) + (u.z - Z.z) * (u.z - Z.z) < Z.r2) continue;          // ingen springer genom slagfältet (Johannes 2026-11-29)
        const ror = u.gar || u.strid; if (ror) u.ph += dt * (u.takt || (u.skidar ? 7 : u.strid ? 13 : 10.5));          // takt och kraft: lugnare arbete och gester (folkliv.js)
        u.amp += ((u.gar ? 1 : 0) - u.amp) * Math.min(1, dt * 8); u.akt += ((u.strid ? (u.kraft || 1) : 0) - u.akt) * Math.min(1, dt * 6);
        const P = posera(u, dt);
        const gy = Geo.groundAt(u.x, u.z) + u.y, bob = Math.abs(Math.sin(u.ph)) * 0.022 * u.amp * (u.skidar ? 0.3 : 1), sc = u.sc * SKALA * (1 - u.fall * 0.2), i = n[k]++, br = u.bred || 1;
        e3.set(u.lean + P.lean * P.bK + u.fall * 1.5 + (u.skidar ? 0.16 * u.amp : 0), u.ang + P.yaw * P.bK, 0, 'YXZ'); u._kl = P.lean * P.bK; u._ky = P.yaw * P.bK; q4.setFromEuler(e3);
        p3.set(u.x, gy + bob + u.fall * 0.06 + P.hopp, u.z); s3.set(sc * br, sc, sc * br); m4.compose(p3, q4, s3);
        m.setMatrixAt(i, m4); m.setColorAt(i, V.col(u.col));
        const c2 = V.col(u.col2), hc = V.col(u.har || HAR[u.typ] || '#7a5a3a'), at = m.geometry.attributes, kv = c => Math.round(Math.max(0, Math.min(1, c)) * 1023);
        at.aCol.setXYZ(i, kv(c2.r) * 1024 + kv(hc.r), kv(c2.g) * 1024 + kv(hc.g), kv(c2.b) * 1024 + kv(hc.b));
        at.aAnim.setXYZW(i, u.ph, u.amp, u.akt, u.sitter ? 3 : u.skidar ? 1 : (u.pike && !u.strid) || u.halla ? 2 : 0);          // halla: händerna håller något (skottkärran, lien i folkliv.js) och svänger inte
        at.aArmL.setXYZW(i, P.L[0], P.L[1], P.L[2], P.bL); at.aArmR.setXYZW(i, P.R[0], P.R[1], P.R[2], P.bR); at.aPose.setXYZW(i, P.flags, P.draw, P.huvud * P.bK, P.stance);
        if (u._verk && P.bR > 0 && u.fall < 0.5) { const yx = u._verk === 'yxa', M = yx ? yxaM : hackaM; if ((yx ? ny : nh) < MAXV) M.setMatrixAt(yx ? ny++ : nh++, m4b.multiplyMatrices(m4, grepp(u, 1, mT, BAR))); }          // yxan och hackan i arbete
        if (P.korn && V.Fx && !V.tyst) sadd(vW.copy(P.korn).applyMatrix4(m4), q4);
        if (u.pike && np < 420 && u.fall < 0.5) pike.setMatrixAt(np++, P.pik ? m4b.multiplyMatrices(m4, P.pik) : m4);
        if (P.gevar && ng < MAX.skytt && u.fall < 0.5) gevM.setMatrixAt(ng++, m4b.multiplyMatrices(m4, P.gevar));
        if (P.skott) {          // pilen lämnar bågen, kulan pipan: i världens mått
          const fran = vW.copy(P.fran).applyMatrix4(m4), mal = u.skottMal ? vM.set(u.skottMal.x, Geo.groundAt(u.skottMal.x, u.skottMal.z) + 0.25, u.skottMal.z) : vM.set(u.x + Math.sin(u.ang) * 6, gy + 0.2, u.z + Math.cos(u.ang) * 6);
          if (!(Folk.onSkott && Folk.onSkott(u, P.skott, fran, mal))) {
            if (P.skott === 'pil') skjutPil(fran.x, fran.y, fran.z, mal.x + (Math.random() - 0.5) * 0.6, mal.y, mal.z + (Math.random() - 0.5) * 0.6);
            else if (P.skott === 'gevar' && V.Fx) krutrok(fran, u.ang);
          }
        }
        if (u.skidar && ns < 140) { e3.set(0, u.ang, 0); q4.setFromEuler(e3); p3.y = gy + 0.012; m4.compose(p3, q4, s3); ski.setMatrixAt(ns++, m4); }
      }
      // pilarna i luften
      for (let j = pilar.length - 1; j >= 0; j--) {
        const p = pilar[j];
        if (!p.fast) {
          p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
          p.q.setFromUnitVectors(Z, vW.set(p.vx, p.vy, p.vz).normalize());
          const gm = Geo.groundAt(p.x, p.z); if (p.vy < 0 && p.y <= gm + 0.02) { p.fast = true; p.y = gm + 0.02; }
        } else if ((p.t += dt) > 6) { pilar.splice(j, 1); continue; }
      }
      pilar.forEach((p, j) => pilM.setMatrixAt(j, m4b.compose(vW.set(p.x, p.y, p.z), p.q, s3.set(SKALA, SKALA, SKALA))));
      pilM.count = pilar.length; pilM.instanceMatrix.needsUpdate = true;
      for (const typ in mesh) { const m = mesh[typ], at = m.geometry.attributes; m.count = n[typ]; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; at.aCol.needsUpdate = true; at.aAnim.needsUpdate = true; at.aArmL.needsUpdate = true; at.aArmR.needsUpdate = true; at.aPose.needsUpdate = true; }
      yxaM.count = ny; hackaM.count = nh; yxaM.instanceMatrix.needsUpdate = true; hackaM.instanceMatrix.needsUpdate = true;
      pike.count = np; ski.count = ns; gevM.count = ng; pike.instanceMatrix.needsUpdate = true; ski.instanceMatrix.needsUpdate = true; gevM.instanceMatrix.needsUpdate = true;
    }
  };

  // ---- hjälten: Gustav Eriksson eller Sten Sture, på skidor när det ligger snö och annars till häst ----
  // Kläderna följer titeln: Gustav börjar i grå vadmal och röd mössa och slutar i kungens mantel och krona.
  const DRAKT = {
    gustav: [{ rock: '#7b8690', rock2: '#59636d', hatt: '#b0352c', mantel: null }, { rock: '#2f4a7a', rock2: '#22375c', hatt: '#1e1c22', mantel: '#5a4030', kedja: 1, fjader: 1 }, { rock: '#8a1f24', rock2: '#641519', hatt: '#1e1c22', mantel: '#f2eee2', kedja: 1, krona: 1 }],
    bud: [{ rock: '#7a6a52', rock2: '#5c4f3d', hatt: '#8a3a2a', mantel: null }],
    sigismund: [{ rock: '#1f1d24', rock2: '#141218', hatt: '#18161c', mantel: '#7a1f2a', kedja: 1, fjader: 1 }, { rock: '#1f1d24', rock2: '#141218', hatt: '#18161c', mantel: '#7a1f2a', kedja: 1, fjader: 1 }, { rock: '#1f1d24', rock2: '#141218', hatt: '#18161c', mantel: '#7a1f2a', kedja: 1, krona: 1 }],
    karl: [{ rock: '#2f3a2a', rock2: '#1f281c', hatt: '#1c2218', mantel: '#2f4f3a', kedja: 1, fjader: 1 }, { rock: '#2f3a2a', rock2: '#1f281c', hatt: '#1c2218', mantel: '#2f4f3a', kedja: 1, fjader: 1 }, { rock: '#2f3a2a', rock2: '#1f281c', hatt: '#1c2218', mantel: '#f2eee2', kedja: 1, krona: 1 }],
    fleming: [{ rock: '#6a7078', rock2: '#4a5058', hatt: '#3a3f46', mantel: '#2a3550', kedja: 1 }, { rock: '#6a7078', rock2: '#4a5058', hatt: '#3a3f46', mantel: '#2a3550', kedja: 1 }, { rock: '#6a7078', rock2: '#4a5058', hatt: '#3a3f46', mantel: '#2a3550', kedja: 1 }],
    gustavadolf: [{ rock: '#2f4f8a', rock2: '#223c6c', hatt: '#1e1c22', mantel: '#c9a648', kedja: 1, fjader: 1 }, { rock: '#2f4f8a', rock2: '#223c6c', hatt: '#1e1c22', mantel: '#c9a648', kedja: 1, fjader: 1 }, { rock: '#2f4f8a', rock2: '#223c6c', hatt: '#1e1c22', mantel: '#f2eee2', kedja: 1, krona: 1 }],
    delagardie: [{ rock: '#7a6a52', rock2: '#5c4f3d', hatt: '#2a2630', mantel: '#8a1f24', kedja: 1, fjader: 1 }],
    johan: [{ rock: '#2a2630', rock2: '#1c1920', hatt: '#1e1c22', mantel: '#4a3a6a', kedja: 1, fjader: 1 }, { rock: '#2a2630', rock2: '#1c1920', hatt: '#1e1c22', mantel: '#4a3a6a', kedja: 1, fjader: 1 }, { rock: '#2a2630', rock2: '#1c1920', hatt: '#1e1c22', mantel: '#f2eee2', kedja: 1, krona: 1 }],
    erik: [{ rock: '#2a6a5a', rock2: '#1e4d42', hatt: '#1e1c22', mantel: '#8a1f24', kedja: 1, fjader: 1 }, { rock: '#2a6a5a', rock2: '#1e4d42', hatt: '#1e1c22', mantel: '#8a1f24', kedja: 1, fjader: 1 }, { rock: '#8a1f24', rock2: '#641519', hatt: '#1e1c22', mantel: '#f2eee2', kedja: 1, krona: 1 }],
    // Gustav i hans sista år, 1560 (intro.js, farval och dod): grått skägg ("ganska grå" redan 1546). I nattskjorta i sängen, i kungens dräkt på tronen.
    gamle: [{ rock: '#efe9dc', rock2: '#cfc6b4', hatt: '#efe9dc', mantel: null, skagg: '#d6d0c4' }, { rock: '#efe9dc', rock2: '#cfc6b4', hatt: '#efe9dc', mantel: null, skagg: '#d6d0c4' }, { rock: '#8a1f24', rock2: '#641519', hatt: '#1e1c22', mantel: '#f2eee2', kedja: 1, krona: 1, skagg: '#d6d0c4' }],
    // hertig Magnus, Gustavs tredje son (bara i scenerna 1560)
    magnus: [{ rock: '#5a4a6a', rock2: '#433650', hatt: '#1e1c22', mantel: '#2f4f3a', kedja: 1, fjader: 1 }, { rock: '#5a4a6a', rock2: '#433650', hatt: '#1e1c22', mantel: '#2f4f3a', kedja: 1, fjader: 1 }],
    // de andra personerna på den levande kartan (levande.js)
    kristian: [{ rock: '#8a1f24', rock2: '#641519', hatt: '#1e1c22', mantel: '#1e1c22', kedja: 1, krona: 1 }],
    trolle: [{ rock: '#efe9dc', rock2: '#cfc6b4', hatt: '#7a2a6a', mantel: '#7a2a6a', kedja: 1 }],
    slagheck: [{ rock: '#3a3a3a', rock2: '#262626', hatt: '#1e1c22', mantel: '#b8312a' }],
    norby: [{ rock: '#b8312a', rock2: '#8a2420', hatt: '#1e1c22', mantel: null, kedja: 1, fjader: 1 }],
    rantzau: [{ rock: '#b4bac0', rock2: '#858c93', hatt: '#b8312a', mantel: '#b8312a', fjader: 1 }],
    sten: [{ rock: '#2f4f8a', rock2: '#223c6c', hatt: '#d9b030', mantel: '#a8322a', fjader: 1 }, { rock: '#2f4f8a', rock2: '#223c6c', hatt: '#d9b030', mantel: '#d9b030', kedja: 1, fjader: 1 }]
  };
  // Egna drag per person, bara det som är belagt (porträtt och samtida beskrivningar; underlag i karaktärsgalleriet). Den som saknas här har spelets vanliga drag.
  // har = hår och skägg. skagg: kort | hel | tvar | lang | kluven | spets | pip | ingen. must 'upp' = uppvriden mustasch. frisyr: vanlig | lugg | kort | hog (hög panna).
  // hatt: barett (vanlig) | bred | hog | ingen. nasa: liten | kort. kinder: röda kinder. lang = längd, smal = axlarnas bredd, ansikte 'lang' = långlagt.
  const DRAG = {
    gustav: [{ har: '#c9965a', nasa: 'liten' }, { har: '#c9965a', nasa: 'liten' }, { har: '#c9965a', skagg: 'fyrkant', must: 'hang', frisyr: 'kortlugg', nasa: 'liten', hatt: 'binck' }],          // Per Brahe: ljust hår, liten rak näsa. Som kung: Binck 1542 (lugg, bred barett) och SBL (kort tvärklippt skägg på 1540-talet)
    gamle: [{ har: '#d6d0c4', skagg: 'kluven', nasa: 'liten' }],          // SBL: senare långt och kluvet ner på bröstet
    kristian: [{ har: '#4a3222', skagg: 'hel', frisyr: 'lugg', hatt: 'bred', lang: 1.04 }],          // Sittow 1514/15, Cranach 1525: mörkbrunt hår och skägg, bred svart hatt
    erik: [{ har: '#b8743a', skagg: 'spets', frisyr: 'kort', hatt: 'ingen' }],          // van der Meulen och Verwilt 1561: kortklippt rödblont hår, långt spetsigt skägg, barhuvad
    johan: [{ har: '#b8803e', nasa: 'kort', lang: 1.04 }, { har: '#b8803e', nasa: 'kort', lang: 1.04 }, { har: '#b8803e', skagg: 'lang', nasa: 'kort', hatt: 'hog', lang: 1.04 }],          // SBL: reslig, kort näsa. Som kung: långt skägg, hög hatt (porträtt efter van Uther)
    magnus: [{ har: '#d2b070' }],          // SBL: gravtumbans färger visar att han var blond
    karl: [{ har: '#6a4a2e', skagg: 'pip', must: 'upp', frisyr: 'hog' }, { har: '#6a4a2e', skagg: 'pip', must: 'upp', frisyr: 'hog' }, { har: '#6a4a2e', skagg: 'pip', must: 'upp', frisyr: 'hog', hatt: 'ingen' }],          // NM 15072
    sigismund: [{ har: '#3a2a20', skagg: 'pip', must: 'upp', lang: 1.04, smal: 0.93 }],          // Soutman 1624; "rather tall, slim"
    gustavadolf: [{ har: '#d8b468', skagg: 'pip', must: 'upp', frisyr: 'hog', hatt: 'ingen', lang: 1.05, ansikte: 'lang' }],          // holländskt sändebud 1616: reslig, blond, långlagt ansikte, tillspetsat gulaktigt skägg; Hoefnagel 1624
    delagardie: [{ har: '#8a4a2a', skagg: 'pip', must: 'upp', hatt: 'ingen' }]          // porträtt 1606
  };
  // En liten del som bara ritas när huvudet är minst px bildpunkter högt på skärmen (annars krymps den till ingenting precis innan den ritas).
  const _nv = new THREE.Vector3(), _nb = new THREE.Vector2();
  function baraNara(m, px) {
    m.onBeforeRender = (r, s, c) => { if (!c.isPerspectiveCamera) return; _nv.setFromMatrixPosition(m.matrixWorld).applyMatrix4(c.matrixWorldInverse); const d = -_nv.z; if (d <= 0) return;
      r.getDrawingBufferSize(_nb); if (0.24 * m.matrixWorld.getMaxScaleOnAxis() / (2 * d * Math.tan(c.fov * Math.PI / 360)) * _nb.y < px) m.matrixWorld.makeScale(0, 0, 0); };
  }
  function del(fn) { const b = new MB(); b.snow = 0; fn(b); const m = new THREE.Mesh(b.geometry(), V.Bygge.material(true)); m.castShadow = true; return m; }
  function hjalteModell(sort, rang) {
    const d = DRAKT[sort][Math.min(rang, DRAKT[sort].length - 1)], g = new THREE.Group(), skagg = d.skagg || (sort === 'sten' ? '#6a4a2a' : '#b07a3a');
    const kropp = new THREE.Group(); g.add(kropp);
    const bal = del(b => {
      b.box(0, -0.08, 0, 0.27, 0.1, 0.18, d.rock, { low: d.rock2, noTop: true });                             // rockskört
      b.box(0, 0, 0, 0.245, 0.09, 0.165, d.rock, { low: d.rock2 }); b.box(0, 0.075, 0, 0.29, 0.17, 0.18, d.rock, { low: d.rock2 });
      b.box(0, 0.012, 0, 0.26, 0.036, 0.175, d.kedja ? '#d9b030' : '#3a2a1e');                               // bälte
      if (d.kedja) for (let k = -2; k <= 2; k++) b.box(k * 0.045, 0.17 - Math.abs(k) * 0.022, 0.092, 0.03, 0.03, 0.012, '#e8c040');      // guldkedja över bröstet
      if (d.mantel) { b.push().move(0, 0.245, -0.1).rotX(0.16); b.box(0, -0.4, 0, 0.34, 0.4, 0.03, d.mantel, { low: d.mantel }); b.pop(); b.box(0, 0.225, 0, 0.33, 0.045, 0.21, d.mantel === '#f2eee2' ? '#f2eee2' : '#6a4a34'); }      // mantel och krage
      if (d.svard !== 0) { b.push().move(-0.16, 0.02, -0.01).rotX(0.5); b.box(0, -0.3, 0, 0.024, 0.32, 0.04, STAL, { low: STAL2 }); b.box(0, 0.012, 0, 0.09, 0.02, 0.04, '#d9b030'); b.pop(); }      // svärd (svard: 0 = obeväpnad, t.ex. tjänare och den sjuke i sängen)
    });
    const u = Object.assign({}, (DRAG[sort] || [])[Math.min(rang, (DRAG[sort] || [{}]).length - 1)] || {}), har = u.har || skagg, hattTyp = u.hatt || 'barett', lang = u.lang || 1;
    const huvud = del(b => {
      const hy = u.ansikte === 'lang' ? 0.085 : 0.09, hr = u.ansikte === 'lang' ? 0.132 : 0.122;
      b.box(0, -0.04, 0, 0.09, 0.05, 0.08, HUD2);
      b.blob(0, hy, 0, 0.118, hr, 0.114, HUD, { low: HUD2, snow: 0 });
      b.box(-0.044, 0.095, 0.102, 0.027, 0.03, 0.014, '#2a1f18'); b.box(0.044, 0.095, 0.102, 0.027, 0.03, 0.014, '#2a1f18');
      for (const s of [-1, 1]) b.box(s * 0.117, 0.078, -0.004, 0.02, 0.046, 0.034, HUD2);          // öronen
      const nh = u.nasa === 'liten' ? 0.038 : u.nasa === 'kort' ? 0.034 : 0.045, nb = u.nasa === 'liten' ? 0.026 : 0.03, ny = u.nasa === 'liten' ? 0.066 : u.nasa === 'kort' ? 0.07 : 0.06;
      b.push().move(0, ny, 0.104).rotX(-0.32); b.box(0, 0, 0.004, nb, nh, 0.024, HUD, { low: HUD2 }); b.pop();          // näsan sticker ut mer nertill, som en kil
      if (u.kinder) { b.blob(-0.068, 0.062, 0.086, 0.026, 0.02, 0.018, '#dc9c80', { snow: 0 }); b.blob(0.068, 0.062, 0.086, 0.026, 0.02, 0.018, '#dc9c80', { snow: 0 }); }
      // håret
      const fr = u.frisyr || 'vanlig';
      if (fr === 'kort') b.blob(0, 0.125, -0.014, 0.124, 0.104, 0.11, har, { snow: 0 });
      else if (fr === 'hog') { b.blob(0, 0.112, -0.052, 0.122, 0.106, 0.088, har, { snow: 0 }); }
      else b.blob(0, 0.11, -0.036, 0.12, 0.11, 0.094, har, { snow: 0 });
      if (fr === 'kortlugg') { b.box(0, 0.144, 0.058, 0.2, 0.04, 0.1, har); b.blob(-0.107, 0.124, -0.006, 0.032, 0.064, 0.1, har, { snow: 0 }); b.blob(0.107, 0.124, -0.006, 0.032, 0.064, 0.1, har, { snow: 0 }); }       // rak lugg och håret över öronen ner till näsans höjd (Binck 1542)
      if (fr === 'lugg') { b.box(0, 0.144, 0.058, 0.2, 0.04, 0.1, har); b.blob(-0.1, 0.075, -0.012, 0.042, 0.085, 0.1, har, { snow: 0 }); b.blob(0.1, 0.075, -0.012, 0.042, 0.085, 0.1, har, { snow: 0 }); }       // rak lugg och hår över öronen (Binck 1542, Cranach 1525)
      // skägget
      const sk = u.skagg || 'kort';
      if (sk === 'kort') b.blob(0, 0.022, 0.066, 0.086, 0.062, 0.06, har, { snow: 0 });
      else if (sk === 'hel') { b.blob(0, 0.02, 0.062, 0.1, 0.075, 0.068, har, { snow: 0 }); b.blob(0, -0.03, 0.074, 0.075, 0.06, 0.05, har, { snow: 0 }); }
      else if (sk === 'fyrkant') { b.blob(0, 0.03, 0.062, 0.096, 0.06, 0.062, har, { snow: 0 }); b.box(0, -0.105, 0.07, 0.175, 0.15, 0.1, har); }          // brett och fyrkantigt, som hos Binck 1542 (SBL: kort och tvärklippt)
      else if (sk === 'tvar') { b.blob(0, 0.025, 0.064, 0.092, 0.065, 0.062, har, { snow: 0 }); b.cyl(0, -0.058, 0.066, 0.07, 0.082, 0.09, 6, har, { cap: har, capSnow: 0 }); }          // relativt kort och tvärklippt (SBL om 1540-talet)
      else if (sk === 'lang') { b.blob(0, 0.025, 0.066, 0.09, 0.06, 0.06, har, { snow: 0 }); b.blob(0, -0.07, 0.08, 0.075, 0.12, 0.05, har, { snow: 0 }); }
      else if (sk === 'kluven') { b.blob(0, 0.025, 0.066, 0.09, 0.06, 0.06, har, { snow: 0 }); b.blob(0, -0.05, 0.078, 0.078, 0.1, 0.052, har, { snow: 0 }); for (const s of [-1, 1]) { b.push().move(s * 0.026, -0.14, 0.086).rotZ(s * 0.2); b.blob(0, 0, 0, 0.034, 0.06, 0.034, har, { snow: 0 }); b.pop(); } }      // långt och kluvet ner på bröstet (SBL, senare år)
      else if (sk === 'spets') { b.blob(0, 0.025, 0.066, 0.088, 0.058, 0.06, har, { snow: 0 }); b.push().move(0, 0.0, 0.076).rotX(Math.PI); b.cone(0, 0, 0, 0.07, 0.2, 5, har, { snowLow: 0, snowTip: 0 }); b.pop(); }
      else if (sk === 'pip') { b.push().move(0, 0.0, 0.098).rotX(Math.PI - 0.35); b.cone(0, 0, 0, 0.03, 0.075, 4, har, { snowLow: 0, snowTip: 0 }); b.pop(); }
      if (u.must === 'hang') { const mf = '#' + new THREE.Color(har).multiplyScalar(0.82).getHexString(); for (const s of [-1, 1]) { b.push().move(s * 0.034, 0.056, 0.13).rotZ(-s * 0.5); b.box(0, -0.014, 0, 0.068, 0.028, 0.026, mf); b.pop(); } }          // tjock mustasch som går ut över skägget (Binck 1542)
      if (u.must === 'upp') for (const s of [-1, 1]) { b.push().move(s * 0.03, 0.046, sk === 'pip' || sk === 'ingen' ? 0.104 : 0.122).rotZ(s * 0.45); b.box(0, 0, 0, 0.046, 0.016, 0.02, har); b.pop(); }
      // huvudbonaden
      if (hattTyp === 'binck') { b.push().move(0.022, 0.168, 0.004).rotZ(-0.36).rotX(-0.06); b.cyl(0, 0, 0, 0.228, 0.218, 0.026, 12, d.hatt, { cap: d.hatt, capSnow: 0 }); b.blob(0, 0.03, 0, 0.15, 0.048, 0.15, d.hatt, { snow: 0 });
        b.pop();
        b.blob(-0.118, 0.2, 0.05, 0.052, 0.058, 0.05, '#eeeae0', { snow: 0 }); b.blob(-0.096, 0.236, 0.07, 0.04, 0.04, 0.038, '#f6f3ec', { snow: 0 }); b.blob(-0.136, 0.19, 0.012, 0.036, 0.036, 0.034, '#e2ddd0', { snow: 0 }); }          // den vita plymen sitter under brättet på den uppvikta sidan          // Bincks porträtt 1542: bred svart barett, snett på huvudet, vit plym
      else if (hattTyp === 'bred') { b.push().move(0, 0.175, 0).rotZ(-0.12); b.cyl(0, 0, 0, 0.192, 0.192, 0.022, 12, d.hatt, { cap: d.hatt, capSnow: 0 }); b.blob(0, 0.036, 0, 0.128, 0.052, 0.128, d.hatt, { snow: 0 }); b.pop(); }
      else if (hattTyp === 'hog') { b.cyl(0, 0.165, 0, 0.124, 0.112, 0.16, 8, d.hatt, { cap: d.hatt, capSnow: 0 }); if (!d.krona) b.cyl(0, 0.19, 0, 0.127, 0.124, 0.032, 8, '#d9b030', { low: '#b08a1c' }); }
      else if (hattTyp !== 'ingen') { b.cyl(0, 0.175, 0, 0.158, 0.158, 0.024, 10, d.hatt, { cap: d.hatt, capSnow: 0 }); b.blob(0, 0.215, 0, 0.115, 0.058, 0.115, d.hatt, { snow: 0 }); }
      if (d.fjader && hattTyp !== 'ingen' && hattTyp !== 'binck') { b.push().move(0.09, hattTyp === 'hog' ? 0.3 : 0.23, -0.04).rotZ(-0.7); b.box(0, 0, 0, 0.03, 0.2, 0.06, '#f4f1e8'); b.pop(); }
      const ky = hattTyp === 'ingen' ? 0.168 : 0.2;
      if (d.krona && hattTyp !== 'binck') { b.cyl(0, ky, 0, 0.122, 0.13, 0.05, 10, '#e8c040', { low: '#b08a1c' }); for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283; b.cone(Math.cos(a) * 0.118, ky + 0.05, Math.sin(a) * 0.118, 0.026, 0.07, 4, '#e8c040', { snowLow: 0, snowTip: 0 }); } }
    });
    // ljusglimten i ögonen: en egen liten del som bara ritas när ansiktet syns stort (kungens ruta, filmerna). På kartan vore den en bråkdel av en bildpunkt och skulle blinka.
    const glimt = del(b => { b.box(-0.038, 0.113, 0.1095, 0.008, 0.008, 0.002, '#f2ede4'); b.box(0.05, 0.113, 0.1095, 0.008, 0.008, 0.002, '#f2ede4'); }); glimt.castShadow = false; huvud.add(glimt); baraNara(glimt, 60);
    // ansiktet som kan visa känslor (filmerna): ögonbryn och mun i två halvor, egna små delar som kan vridas
    const brynF = new THREE.Color(har).multiplyScalar(0.55).getHexString(), bryn = [-1, 1].map(s => { const m = del(b => b.box(0, -0.008, 0, 0.042, 0.013, 0.016, '#' + brynF)); m.position.set(s * 0.044, 0.134, 0.106); huvud.add(m); return m; });
    // Munnen sitter i skägget (eller i hakan), inte ovanpå det (Johannes 2026-12-02: "jag gillar inte riktigt deras munnar, att de ligger på skägget"):
    // framkanten precis vid ytan och de två halvorna följer skäggets sneda sidor. yta = skäggets (utan skägg: huvudets) mitt i z, djup och bredd; 0.851 och 0.382 är ikosaederns framkant och lutning.
    const sk2 = u.skagg || 'kort', yta = { kort: [0.066, 0.06, 0.086], hel: [0.062, 0.068, 0.1], tvar: [0.064, 0.062, 0.092], lang: [0.066, 0.06, 0.09], kluven: [0.066, 0.06, 0.09], spets: [0.066, 0.06, 0.088] }[sk2] || [0, 0.114, 0.118];
    const framM = sk2 === 'fyrkant' ? 0.12 : yta[0] + 0.851 * yta[1], lutM = sk2 === 'fyrkant' ? 0 : Math.atan(yta[1] * 0.382 / yta[2]);
    const munY = sk2 === 'tvar' ? 0.044 : sk2 === 'fyrkant' ? 0.026 : 0.03, mun = [-1, 1].map(s => { const m = del(b => { b.push().rotY(s * lutM); b.box(s * 0.012, -0.004, -0.007, 0.026, 0.008, 0.014, '#341612'); b.pop(); }); m.position.set(0, munY, framM + 0.0012); huvud.add(m); return m; });
    const ansikte = (k, styrka) => { const f = styrka === undefined ? 1 : styrka, A = { lugn: [0, 0, 0, 1], arg: [-0.42, -0.006, 0.12, 1], sorg: [0.38, 0.004, 0.32, 1], glad: [0, 0.008, -0.34, 1.3], skrik: [0.22, 0.014, 0, 3.4] }[k] || [0, 0, 0, 1];
      bryn[0].rotation.z = A[0] * f; bryn[1].rotation.z = -A[0] * f; bryn[0].position.y = bryn[1].position.y = 0.134 + A[1] * f; mun[0].rotation.z = A[2] * f; mun[1].rotation.z = -A[2] * f; mun[0].scale.y = mun[1].scale.y = 1 + (A[3] - 1) * f; };
    // Handen och skon har också botten (Johannes 2026-12-03: händerna såg ihåliga ut framifrån när armen var lyft).
    // Ärmen har en botten och handens framsida ligger en aning innanför ärmens (Johannes 2026-12-02: ärmarna "fladdrade" i närbild när armarna låg på bordet:
    // två ytor i samma plan vid handleden flimrade, och genom glipan runt handen syntes rakt igenom ärmen).
    const arm = s => del(b => { const x0 = s * 0.035 - 0.0425, x1 = s * 0.035 + 0.0425; b.box(s * 0.035, -0.22, 0, 0.085, 0.24, 0.1, d.rock, { low: d.rock2 });
      b.quad([x0, -0.22, -0.05], [x1, -0.22, -0.05], [x1, -0.22, 0.05], [x0, -0.22, 0.05], d.rock2, d.rock2, 0); b.box(s * 0.035, -0.285, 0.004, 0.074, 0.07, 0.08, HUD, { low: HUD2, bottom: true }); });
    const stav = () => del(b => { b.box(0, -0.62, 0.02, 0.02, 0.62, 0.02, '#6b5743'); b.cyl(0, -0.58, 0.02, 0.05, 0.05, 0.012, 6, '#3a2a1e', { cap: '#3a2a1e', capSnow: 0 }); });
    const ben = s => del(b => { b.box(0, -0.25, 0, 0.1, 0.27, 0.112, '#4a3b2d', { low: '#3a2c20' }); b.box(0, -0.33, 0.02, 0.112, 0.085, 0.16, '#2a2018', { bottom: true }); });
    const skida = () => del(b => { b.box(0, 0, 0.1, 0.055, 0.018, 1.15, '#9a7648', { low: '#7a5a34' }); b.push().move(0, 0.016, 0.66).rotX(-0.5); b.box(0, 0, 0, 0.055, 0.018, 0.1, '#9a7648'); b.pop(); });
    bal.position.y = 0.42; huvud.position.y = 0.72; kropp.add(bal, huvud);
    if (lang !== 1) { kropp.scale.y = lang; huvud.scale.y = 1 / lang; } if (u.smal) bal.scale.x = u.smal;
    const armV = arm(-1), armH = arm(1), stavV = stav(), stavH = stav(); armV.position.set(-0.16, 0.655, 0); armH.position.set(0.16, 0.655, 0); stavV.position.set(-0.035, -0.26, 0.02); stavH.position.set(0.035, -0.26, 0.02); armV.add(stavV); armH.add(stavH); kropp.add(armV, armH); if (u.smal) { armV.position.x *= u.smal; armH.position.x *= u.smal; }
    const svH = del(b => { b.box(0.035, -0.78, 0, 0.026, 0.48, 0.042, STAL, { low: STAL2 }); b.box(0.035, -0.31, 0, 0.11, 0.022, 0.05, '#d9b030'); }); svH.visible = false; armH.add(svH);          // svärdet i handen när han slåss
    const benV = ben(-1), benH = ben(1); benV.position.set(-0.075, 0.42, 0); benH.position.set(0.075, 0.42, 0); kropp.add(benV, benH);
    const skV = skida(), skH = skida(); skV.position.set(-0.075, 0.012, 0); skH.position.set(0.075, 0.012, 0); g.add(skV, skH);
    // hästen
    const hast = new THREE.Group(), pals = '#6a4a32', pals2 = '#4f3624', man = '#2e2118';
    const hk = del(b => {
      b.box(0, 0.42, 0, 0.3, 0.3, 0.78, pals, { low: pals2 }); b.box(0, 0.5, -0.36, 0.26, 0.2, 0.1, pals, { low: pals2 });
      b.push().move(0, 0.66, 0.34).rotX(-0.75); b.box(0, 0, 0, 0.17, 0.36, 0.2, pals, { low: pals2 }); b.box(0, 0.02, -0.105, 0.05, 0.34, 0.05, man); b.pop();          // hals och man
      b.push().move(0, 0.94, 0.56).rotX(0.35); b.box(0, -0.06, 0, 0.15, 0.16, 0.3, pals, { low: pals2 }); b.box(-0.055, 0.09, -0.1, 0.035, 0.07, 0.04, pals2); b.box(0.055, 0.09, -0.1, 0.035, 0.07, 0.04, pals2); b.box(-0.076, 0.03, 0.02, 0.012, 0.03, 0.03, '#1a1410'); b.box(0.076, 0.03, 0.02, 0.012, 0.03, 0.03, '#1a1410'); b.pop();      // huvud, öron, ögon
      b.box(0, 0.715, -0.02, 0.33, 0.035, 0.36, sort === 'sten' ? '#2f4f8a' : sort === 'bud' ? '#5a4634' : d.krona ? '#8a1f24' : '#7a2a22', { low: sort === 'bud' ? '#3a2c20' : '#d9b030' }); b.box(0, 0.74, -0.02, 0.2, 0.05, 0.26, '#4a3526');      // schabrak och sadel
    });
    const hben = () => del(b => { b.box(0, -0.4, 0, 0.085, 0.42, 0.095, pals, { low: pals2 }); b.box(0, -0.44, 0.005, 0.095, 0.06, 0.105, '#2a2018'); });
    const svans = del(b => { b.box(0, -0.3, -0.03, 0.06, 0.32, 0.06, man); });
    const hb = [hben(), hben(), hben(), hben()]; hb[0].position.set(-0.1, 0.44, 0.3); hb[1].position.set(0.1, 0.44, 0.3); hb[2].position.set(-0.1, 0.44, -0.3); hb[3].position.set(0.1, 0.44, -0.3);
    svans.position.set(0, 0.68, -0.4); svans.rotation.x = 0.35; hast.add(hk, svans, ...hb); g.add(hast);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.54, 32), new THREE.MeshBasicMaterial({ color: 0xf2b830, transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.035; ring.renderOrder = 3; ring.layers.set(1); g.add(ring);
    g.userData = { ansikte, bryn, mun, glimt, kropp, bal, huvud, armV, armH, stavV, stavH, svH, benV, benH, skV, skH, hast, hb, svans, ring };
    return g;
  }
  V.hjalteModell = hjalteModell; V.DRAKT = DRAKT; V.DRAG = DRAG;          // filmerna lägger till sina egna personer (js/film1512.js). Kungens sida visar samma gubbe i en egen ruta (ui.js UI.kung)
  const RANG = { Riddare: 0, 'Hövitsman': 0, 'Riksföreståndare': 1, Hertig: 1, Kung: 2, Polen: 2, Kristina: 1 };
  V.Gustav = {
    init(scene, sort) { this.scene = scene; this.sort = sort || 'gustav'; this.kanSkida = this.sort === 'gustav'; this.rang = 0; this.g = hjalteModell(this.sort, 0); this.g.scale.setScalar(SKALA * (this.sort === 'bud' ? 1.0 : 1.18)); this.g.visible = false; scene.add(this.g); this.x = 0; this.z = 0; this.ang = 0; this.fart = 0; this.steg = 0; this.spar = []; this.initSpar(scene); },
    // Byt kläder när titeln ändras.
    klad(titel) { const r = RANG[titel] || 0; if (r === this.rang) return; this.rang = r; const gammal = this.g; this.g = hjalteModell(this.sort, r); this.g.scale.copy(gammal.scale); this.g.position.copy(gammal.position); this.g.rotation.copy(gammal.rotation); this.g.visible = gammal.visible; this.scene.remove(gammal); this.scene.add(this.g); },
    // Flytta och animera. fart 0..1 styr hur ivrigt han stakar eller galopperar.
    // tillFots = han står på sin plats, utan häst och skidor
    place(x, z, ang, fart, t, dt, tillSjoss, tillFots) {
      const d = this.g.userData, sno = !tillFots && this.kanSkida && (World.snowAt(x, z) > 0.45 || World.iceAt(x, z)), gy = Geo.groundAt(x, z);          // Sten Sture och hans bud rider året om
      this.x = x; this.z = z; let da = ang - this.ang; while (da > Math.PI) da -= 6.283; while (da < -Math.PI) da += 6.283; this.ang += da * Math.min(1, dt * 8);
      this.fart += (fart - this.fart) * Math.min(1, dt * 6); this.sno = sno; const f = this.fart; this.steg += dt * (sno ? 4 + f * 6 : 5 + f * 9); const w = this.steg, s = Math.sin(w), ror = Math.min(1, f * 3);
      this.g.visible = !tillSjoss; this.g.position.set(x, gy, z); this.g.rotation.y = this.ang;
      d.skV.visible = d.skH.visible = d.stavV.visible = d.stavH.visible = sno; d.hast.visible = !sno && !tillFots; d.ring.visible = this.sort !== 'bud' && !this.utanRing;          // ringen visar vem som är du. Budet har ingen.
      if (tillFots && f > 0.04) {       // går till fots (scenerna om Gustav Eriksson före 1520)
        const gg = Math.min(1, f * 4); d.kropp.position.set(0, 0.02 + Math.abs(s) * 0.02 * gg, 0); d.kropp.rotation.set(0.08 * gg, 0, 0);
        d.benV.rotation.set(s * 0.55 * gg, 0, 0); d.benH.rotation.set(-s * 0.55 * gg, 0, 0); d.armV.rotation.set(-s * 0.45 * gg, 0, 0.1); d.armH.rotation.set(s * 0.45 * gg, 0, -0.1);
      } else if (tillFots) {       // står och ser ut över sitt folk
        d.kropp.position.set(0, 0.02 + Math.sin(t * 1.6) * 0.006, 0); d.kropp.rotation.set(0, Math.sin(t * 0.5) * 0.12, 0);
        d.benV.rotation.set(0, 0, 0); d.benH.rotation.set(0, 0, 0); d.armV.rotation.set(0.05, 0, 0.1); d.armH.rotation.set(-0.25 + Math.sin(t * 1.6) * 0.03, 0, -0.1);
      } else if (sno) {            // diagonalåkning: ben och motsatt arm fram, stavarna i snön
        d.kropp.position.set(0, 0.02 + Math.abs(s) * 0.015 * ror, 0); d.kropp.rotation.set(0.1 + 0.22 * f, 0, 0);
        d.benV.rotation.set(s * 0.42 * ror, 0, 0); d.benH.rotation.set(-s * 0.42 * ror, 0, 0); d.skV.position.z = -s * 0.16 * ror; d.skH.position.z = s * 0.16 * ror;
        d.armV.rotation.set(-0.35 - s * 0.75 * (0.25 + ror * 0.75), 0, 0.12); d.armH.rotation.set(-0.35 + s * 0.75 * (0.25 + ror * 0.75), 0, -0.12);
      } else {             // till häst: galopp med fram- och bakben i otakt
        const gal = Math.abs(Math.sin(w * 0.5)) * 0.07 * (0.15 + ror);
        d.hast.position.y = gal; d.hast.rotation.x = Math.sin(w) * 0.06 * ror;
        d.hb[0].rotation.x = s * 0.75 * ror; d.hb[1].rotation.x = Math.sin(w + 0.9) * 0.75 * ror; d.hb[2].rotation.x = Math.sin(w + 3.1) * 0.7 * ror; d.hb[3].rotation.x = Math.sin(w + 4.0) * 0.7 * ror; d.svans.rotation.x = 0.35 + 0.3 * ror + Math.sin(w * 0.7) * 0.1;
        d.kropp.position.set(0, 0.4 + gal, -0.04); d.kropp.rotation.set(0.06 + 0.12 * f + Math.sin(w) * 0.03 * ror, 0, 0);
        d.benV.rotation.set(-0.5, 0, -0.5); d.benH.rotation.set(-0.5, 0, 0.5); d.armV.rotation.set(-1.0, 0, 0.25); d.armH.rotation.set(-1.0 + Math.sin(w) * 0.08 * ror, 0, -0.25);
      }
      if (this.stupad && tillFots) { d.kropp.position.set(0, 0.09, 0); d.kropp.rotation.set(-1.45, 0.3, 0); d.armV.rotation.set(-0.4, 0, 0.9); d.armH.rotation.set(-0.4, 0, -0.9); d.benV.rotation.set(0.1, 0, 0.12); d.benH.rotation.set(-0.15, 0, -0.1); }          // han ligger på isen
      // slass: han är med i striden (Varld sätter det). Svärdet i höger hand, hugg efter hugg, och hästen stegrar sig lite.
      if (d.svH) d.svH.visible = !!this.slass && !sno;
      if (this.slass && !sno) { const hg = Math.sin(t * 7.5); d.armH.rotation.set(-2.05 + hg * 0.85, 0, -0.3); d.kropp.rotation.y = hg * 0.16; if (!tillFots) { d.hast.rotation.x = -0.07 + Math.sin(t * 3.7) * 0.06; d.hb[0].rotation.x = -0.5 + Math.sin(t * 7.5) * 0.4; d.hb[1].rotation.x = -0.5 + Math.sin(t * 7.5 + 1.2) * 0.4; } }
      else d.kropp.rotation.y = tillFots && !(f > 0.04) ? d.kropp.rotation.y : 0;
      d.ring.material.opacity = 0.7 + 0.2 * Math.sin(t * 3); d.ring.scale.setScalar(1 + 0.06 * Math.sin(t * 3));
      if (sno && !tillSjoss) this.addSpar(x, z, gy); this.drawSpar(t);
    },
    // Skidspåren ligger kvar en stund efter honom.
    initSpar(scene) {
      const N = 160; this.sparN = N; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 4 * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(N * 4 * 3).fill(1), 3));
      const idx = []; for (let k = 0; k < N - 1; k++) for (const o of [0, 2]) { const a = k * 4 + o, b = a + 1, c = a + 4, dd = a + 5; idx.push(a, c, b, b, c, dd); }
      g.setIndex(idx); this.sparMesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, blending: THREE.MultiplyBlending, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
      this.sparMesh.frustumCulled = false; this.sparMesh.renderOrder = 3; this.sparMesh.layers.set(1); scene.add(this.sparMesh);
    },
    addSpar(x, z, y) { const l = this.spar[this.spar.length - 1]; if (l && Math.hypot(l.x - x, l.z - z) < 0.22) return; this.spar.push({ x, z, y, ang: this.ang, t: U.uTime.value }); if (this.spar.length > this.sparN) this.spar.shift(); },
    drawSpar(t) {
      const pos = this.sparMesh.geometry.attributes.position, col = this.sparMesh.geometry.attributes.color, n = this.spar.length;
      for (let k = 0; k < this.sparN; k++) {
        const s = this.spar[Math.min(k, n - 1)] || { x: 0, z: 0, y: -5, ang: 0, t: -99 }, cx = Math.cos(s.ang), sz = -Math.sin(s.ang), age = Math.min(1, (t - s.t) / 45), c = 0.74 + 0.26 * age;
        [-0.15, -0.09, 0.09, 0.15].forEach((o, j) => { pos.setXYZ(k * 4 + j, s.x + cx * o, s.y + 0.025, s.z + sz * o); col.setXYZ(k * 4 + j, k >= n ? 1 : c, k >= n ? 1 : c + 0.02, k >= n ? 1 : Math.min(1, c + 0.06)); });
      }
      pos.needsUpdate = true; col.needsUpdate = true; this.sparMesh.geometry.setDrawRange(0, Math.max(0, n - 1) * 12);
    }
  };
  // Budet: den som far runt med bud och brev åt hjälten. Samma ledade figur i enklare kläder.
  V.Bud = Object.create(V.Gustav);
})();
