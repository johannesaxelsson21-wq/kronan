// Kampanjsidan: titelskärmen där man väljer regent (Johannes 2026-11-29: "Startskärmen kan vi ha där man väljer regent, en snygg sån campaign sida,
// typ som Warcraft 3 har på Humans, Orcs, Night elf osv, en sida med deras campaign, det är ju sturarna först nu, sen vasa osv").
// Egen form, ingen kopia: en rad fanor som hänger i var sin gyllene stång över Stockholm vintern 1512 (titelns bakgrund, js/titel.js), grupperade
// efter ätt som i Regentlängden (Sturarna, Vasaätten). Varje fana har regentens egen 3D-gubbe ur spelet i en medaljong, namnet och åren.
// Åren räknas ur data.js: världens första år (VARLDAR ar0) och året för dess sista steg.
// Vad som går att välja: förspelet (Sturarna) alltid. Gustav Vasa i testläget, och annars när man en gång har spelat färdigt förspelet (kronan_klara).
// Nya världar är pausade, så Erik XIV och de efter honom står som "Kommer senare" (också med ?granskning, där bara förspelet och Gustav granskas).
// Fanorna är släta, utan sköldar eller vapen: ätternas vapen är inte stämda mot källorna (hellre inget än en gissning).
(function () {
  'use strict';
  const V = window.VASA, D = V.DATA, G = V.Game;
  const KLARA = 'kronan_klara';

  // Det man har spelat färdigt: när en värld tar slut och nästa börjar (main.js varldSlut och onVidare) sparas den nya världens nummer.
  // Testlägets Spela och Test börjar med G.ny(), där t = 0, och räknas inte.
  const nyVarld0 = G.nyVarld;
  G.nyVarld = function (v) {
    try { const S = G.s; if (v > 0 && S && S.varld === v - 1 && S.t > 0 && S.nasta > 0 && v > (+localStorage.getItem(KLARA) || 0)) localStorage.setItem(KLARA, String(v)); } catch (e) { /* utan lagring: inget att låsa upp */ }
    return nyVarld0.apply(this, arguments);
  };

  const ar = v => { const Vd = D.VARLDAR[v], L = D[Vd.lista] || []; return [Vd.ar0, L.length ? L[L.length - 1].ar : Vd.ar0]; };
  // rang: kläderna (gubbar.js RANG). Sten Sture som riksföreståndare, de andra som kungar.
  const KAMP = D.VARLDAR.map((Vd, v) => ({ v, sort: Vd.hjalte, rang: v === 0 ? 1 : 2, namn: v === 0 ? 'Sten Sture' : v === 1 ? 'Gustav Vasa' : Vd.kung || Vd.namn, sub: v === 0 ? 'den yngre' : '', ar: ar(v) }));
  const ATTER = [['Sturarna', [0]], ['Vasaätten', KAMP.slice(1).map(k => k.v)]];
  function kan(v) {
    if (v === 0) return true;
    let klara = 0; try { klara = +localStorage.getItem(KLARA) || 0; } catch (e) { /* inget */ }
    return v === 1 && (!!V.TESTLAGE || klara >= 1);
  }
  const lasText = v => v === 1 ? 'Spela Sturarna först' : 'Kommer senare';
  const LAS = '<svg viewBox="0 0 16 18" aria-hidden="true"><path d="M4 8V5.5a4 4 0 0 1 8 0V8" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="2" y="8" width="12" height="9" rx="2" fill="currentColor"/></svg>';

  function fana(k, i) {
    const ok = kan(k.v);
    return '<button class="kp-fana ' + (ok ? 'kan' : 'las') + '" data-v="' + k.v + '" style="--i:' + i + '" aria-label="' + k.namn + (k.sub ? ' ' + k.sub : '') + ', ' + k.ar[0] + '–' + k.ar[1] + (ok ? '' : ', ' + lasText(k.v)) + '">' +
      '<span class="kp-lyft"><span class="kp-stang"></span><span class="kp-svaj">' +
      '<svg class="kp-tyg" viewBox="0 0 170 340" preserveAspectRatio="none" aria-hidden="true"><path class="kp-duk" d="M3 0H167V290L85 337L3 290Z"/><path class="kp-vav" d="M3 0H167V290L85 337L3 290Z"/><path class="kp-som" d="M11 7H159V285L85 326L11 285Z"/></svg>' +
      '<span class="kp-med"><canvas width="240" height="240"></canvas></span>' +
      '<span class="kp-namn">' + k.namn + (k.sub ? '<small>' + k.sub + '</small>' : '') + '</span><span class="kp-orn"><i></i>✦<i></i></span><span class="kp-ar">' + k.ar[0] + '–' + k.ar[1] + '</span>' +
      (ok ? '<span class="kp-knapp">Spela</span>' : '<span class="kp-las">' + LAS + lasText(k.v) + '</span>') +
      '</span></span></button>';
  }

  // Regenternas 3D-gubbar, en gång, med en tillfällig egen ritare (samma gubbe som i kungens ruta, ui.js _kungFig). De låsta syns bara som skuggor.
  function rita(rot) {
    if (!window.THREE || !V.hjalteModell) return;
    let ren; try { ren = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); } catch (e) { return; }
    const N = 240; ren.setPixelRatio(1); ren.setSize(N, N, false); ren.setClearColor(0x000000, 0);
    const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(22, 1, 0.02, 50);
    sc.add(new THREE.HemisphereLight(0xfff4dc, 0x5a4634, 1.0)); const sol = new THREE.DirectionalLight(0xfff0d0, 0.9); sol.position.set(1.5, 2.5, 2.5); sc.add(sol);
    rot.querySelectorAll('.kp-fana').forEach(f => {
      const k = KAMP[+f.dataset.v], cv = f.querySelector('canvas'); if (!k || !cv) return;
      let g = null;
      try {
        g = V.hjalteModell(k.sort, k.rang); const d = g.userData;
        if (d.hast) d.hast.visible = false; if (d.ring) d.ring.visible = false; ['skV', 'skH', 'stavV', 'stavH', 'svH'].forEach(n => { if (d[n]) d[n].visible = false; });
        g.traverse(o => { if (o.layers) o.layers.enableAll(); });
        d.kropp.position.set(0, 0.02, 0); d.kropp.rotation.set(0, 0, 0); d.benV.rotation.set(0, 0, 0); d.benH.rotation.set(0, 0, 0); d.armV.rotation.set(0.05, 0, 0.1); d.armH.rotation.set(-0.25, 0, -0.1);
        g.rotation.y = 0.32; sc.add(g); g.updateMatrixWorld(true);
        // bara det som syns (hästen, skidorna och svärdet är dolda): huvud och bröst i medaljongen
        const box = new THREE.Box3(), syns = o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
        g.traverse(o => { if (o.isMesh && o.geometry && syns(o)) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); box.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)); } });
        const h = box.max.y - box.min.y || 1, ty = box.max.y - h * 0.25;
        cam.position.set(h * 0.05, ty + h * 0.03, h * 1.62); cam.lookAt(0, ty, 0); cam.updateProjectionMatrix();
        ren.render(sc, cam);
        const c = cv.getContext('2d'); c.clearRect(0, 0, N, N); c.drawImage(ren.domElement, 0, 0, N, N);
        if (f.classList.contains('las')) { c.globalCompositeOperation = 'source-in'; c.fillStyle = 'rgba(28,19,14,0.94)'; c.fillRect(0, 0, N, N); c.globalCompositeOperation = 'source-over'; }
      } catch (e) { /* utan bild står namnet ensamt */ }
      if (g) { sc.remove(g); g.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
    });
    ren.dispose(); if (ren.forceContextLoss) ren.forceContextLoss();
  }

  let E = null, skugga = null, valt = null;
  function bygg(rot) {
    const e = document.createElement('div'); e.className = 'kp';
    e.innerHTML = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
      '<linearGradient id="kp-g-duk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8e2a34"/><stop offset=".55" stop-color="#6b1c25"/><stop offset="1" stop-color="#4b1219"/></linearGradient>' +
      '<linearGradient id="kp-g-las" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4c403a"/><stop offset=".6" stop-color="#362d29"/><stop offset="1" stop-color="#26201d"/></linearGradient>' +
      '<pattern id="kp-g-vav" width="3" height="3" patternUnits="userSpaceOnUse"><rect width="3" height="1" fill="rgba(255,255,255,0.035)"/><rect width="1" height="3" fill="rgba(0,0,0,0.05)"/></pattern></defs></svg>' +
      '<div class="kp-rad">' + ATTER.map(([hus, vs]) => '<div class="kp-grupp"><div class="kp-hus"><i></i><b>' + hus + '</b><i></i></div><div class="kp-fanor">' + vs.map(v => fana(KAMP[v], v)).join('') + '</div></div>').join('') + '</div>';
    rot.appendChild(e);
    e.querySelectorAll('.kp-fana').forEach(f => f.addEventListener('click', ev => {
      ev.preventDefault(); ev.stopPropagation(); if (!e.classList.contains('syns')) return; V.Ljud && V.Ljud.vakna();
      if (f.classList.contains('las')) { V.Ljud && V.Ljud.spela('trumma'); f.classList.remove('nej'); void f.offsetWidth; f.classList.add('nej'); return; }
      V.Ljud && V.Ljud.spela('klocka'); f.classList.add('vald'); const cb = valt; valt = null; if (cb) cb(+f.dataset.v);
    }));
    skugga = document.createElement('div'); skugga.className = 'kp-skugga'; rot.insertBefore(skugga, e);
    try { rita(e); } catch (er) { /* bara bilderna */ }
    return e;
  }

  V.Kampanj = {
    // visa(#titel, valj): fanorna tonar in en i taget; valj(v) körs en gång när man trycker på en regent som går att spela
    visa(rot, valj) {
      if (!E || !rot.contains(E)) E = bygg(rot);
      valt = valj; E.querySelectorAll('.vald').forEach(f => f.classList.remove('vald'));
      requestAnimationFrame(() => { E.classList.add('syns'); skugga.classList.add('syns'); });
    },
    dolj() { valt = null; if (E) E.classList.remove('syns'); if (skugga) skugga.classList.remove('syns'); }
  };
})();
