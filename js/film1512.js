// Introfilmen "Nyåret 1512" som cinematic i människoskala (Johannes 2026-12-02: "som nya blodbadet, fast ännu bättre").
// Spelets egna gubbar (js/gubbar.js hjalteModell) filmas på nära håll i egna kulisser, med egen kamera, eget ljus och egen kanal till skärmen.
// Filmen lägger en egen duk över sidan, så den kan spelas både fristående (film1512.html) och ovanpå spelet.
// Det som sägs i text bygger på SBL: Svante Nilsson (urn:sbl:34641) och Sten Sture d.y. (urn:sbl:34642). Raderna i Västerås (Johannes OK 2026-12-02):
//   "riksförest från 28 jan 04"; rådsmajoriteten godtog 1507–09 kung Hans krav: "antingen han eller hans son Kristian skulle erkännas som kung eller svenskarna betala honom en årlig tribut";
//   "allmogen ville varken veta av Hans eller Kristian"; "de umbäranden kriget medförde för alla i riket"; rådet i Sthlm 1511 "uppsäga S tro och lydnad";
//   "frostig förlikning om en slutuppgörelse vid ett möte i Arboga nyåret 1512". (SBL nämner också sjukdomens art; filmen säger bara att han är sjuk.)
//   Svante är "försvagad av sjukdom" och dör "på Västerås slott, på årets sista dag" 1511 (meriter: sannolikt 31 dec; Olaus Petri: dagen efter nyår),
//   därför "vid nyåret 1512". Riksföreståndare från 28 jan 1504; Sverige har ingen kung (kung Hans avsatt 1501).
// Det som inte är belagt (slottets och kammarens utseende, vädret, ljuset, tjänaren vid sängen, klockan) är filmens bild och sägs aldrig i text.
(function () {
  'use strict';
  const V = window.VASA = window.VASA || {};
  const RAD = Math.PI / 180, lin = c => new THREE.Color(c).convertSRGBToLinear();
  const mix = (a, b, f) => a + (b - a) * f, mjuk = t => t * t * (3 - 2 * t), klamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

  // ---- personerna: spelets DRAKT-tabell får filmens egna personer (samma byggare som spelets gubbar) ----
  function personer() {
    const D = V.DRAKT; if (!D || D.svante) return;
    D.svante = [{ rock: '#e9e2d2', rock2: '#c9bfac', hatt: '#e9e2d2', mantel: null, svard: 0 }];          // i nattskjorta. Inget porträtt finns: spelets vanliga drag.
    D.tjanare = [{ rock: '#5a4a3a', rock2: '#44382c', hatt: '#3a3028', mantel: null, svard: 0 }];
    if (V.DRAG && !V.DRAG.svante) { V.DRAG.svante = [{ hatt: 'ingen', frisyr: 'kort' }]; V.DRAG.tjanare = [{ hatt: 'ingen', frisyr: 'kort', har: '#5a4030' }]; }          // barhuvade inomhus
    // Rådet i Arboga. Inga porträtt finns av de här herrarna eller av Erik Trolle: kläderna och dragen är filmens bild, inget som sägs.
    const herre = (rock, rock2, hatt, mantel, kedja) => [{ rock, rock2, hatt, mantel, kedja, svard: 0 }];
    Object.assign(D, {
      eriktrolle: herre('#5a1f2a', '#44161f', '#1e1a1c', '#2c3a30', 1),
      herre1: herre('#283c62', '#1e2e4c', '#1c1a20', '#5a1a1e', 1), herre2: herre('#2c4a34', '#203828', '#2a2420', '#3a2a22', 0), herre3: herre('#3a2e2a', '#2a201c', '#5a1a1e', '#1e2a40', 1),
      herre4: herre('#6a5a3a', '#4e422a', '#1c1a20', '#2a3550', 0), herre5: herre('#7a2228', '#5c181c', '#1c1a20', '#3a2a22', 1),
      biskop1: herre('#efe9dc', '#cfc6b4', '#5a2a5a', '#5a2a5a', 0), biskop2: herre('#e9e2d2', '#c9bfac', '#4a2450', '#4a2450', 0),
      stadsbo: [{ rock: '#6a5a48', rock2: '#4e4236', hatt: '#4a3a2c', mantel: null, svard: 0 }],
      // 1517: biskop Hans Brask (inget samtida porträtt: kläderna och dragen är filmens bild), riksmötets borgare och bönder
      brask: [{ rock: '#6a2a7a', rock2: '#521f5e', hatt: '#5a2268', mantel: '#3e1a46', svard: 0 }],
      borgare: [{ rock: '#3a3a46', rock2: '#2a2a34', hatt: '#1e1c22', mantel: null, svard: 0 }], borgare2: [{ rock: '#5a3a2a', rock2: '#442c20', hatt: '#2a2420', mantel: null, svard: 0 }],
      bonde: [{ rock: '#7a6e5a', rock2: '#5e5444', hatt: '#5a4a38', mantel: null, svard: 0 }], bonde2: [{ rock: '#6a6a5e', rock2: '#525248', hatt: '#3a3a32', mantel: null, svard: 0 }],
      // 1520: kusken och två av Stens svenner på isen (filmens bild)
      kusk: [{ rock: '#6a5e4e', rock2: '#524838', hatt: '#4a3c2e', mantel: null, svard: 0 }],
      svenn1: [{ rock: '#4a5560', rock2: '#38424c', hatt: '#2a2a30', mantel: '#5a4a3a', svard: 1 }], svenn2: [{ rock: '#5e4a36', rock2: '#463626', hatt: '#3a2e24', mantel: '#3a4a5a', svard: 1 }]
    });
    Object.assign(V.DRAG, {
      eriktrolle: [{ har: '#6a4a30', skagg: 'kort' }],
      herre1: [{ har: '#4a3424', skagg: 'hel' }], herre2: [{ har: '#9a8a78', skagg: 'kort' }], herre3: [{ har: '#2e2420', skagg: 'ingen' }],
      herre4: [{ har: '#b08050', skagg: 'ingen' }], herre5: [{ har: '#5a3a24', skagg: 'spets' }],
      biskop1: [{ har: '#d6d0c4', skagg: 'ingen', nasa: 'liten' }], biskop2: [{ har: '#7a6a5a', skagg: 'ingen' }],
      stadsbo: [{ har: '#8a6a44', skagg: 'kort', hatt: 'ingen', frisyr: 'kort' }],
      brask: [{ har: '#b4aea4', skagg: 'ingen', frisyr: 'kort' }],
      borgare: [{ har: '#6a4a30', skagg: 'kort' }], borgare2: [{ har: '#b08a5a', skagg: 'hel' }],
      bonde: [{ har: '#8a6a44', skagg: 'kort', hatt: 'ingen', frisyr: 'kort' }], bonde2: [{ har: '#c0a070', skagg: 'hel', hatt: 'ingen' }],
      kusk: [{ har: '#7a6048', skagg: 'hel' }], svenn1: [{ har: '#5a4030', skagg: 'hel' }], svenn2: [{ har: '#8a6a44', skagg: 'kort' }]
    });
  }

  // ---- duken, konturen och materialen ------------------------------------------------------------------
  let renderer = null, cam = null, scene = null, rot = '', musikFil = null, dom = null, klarFn = null, aktiv = false, hopp = false, uppdat = [], skyltar = [];
  const grad = (() => { const d = new Uint8Array([70, 140, 205, 255]); const t = new THREE.DataTexture(d, 4, 1, THREE.LuminanceFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
  // inne i kammaren: mjukare övergångar, så att ljusets sken inte blir hårda ringar på väggarna
  const gradInne = (() => { const d = new Uint8Array([34, 78, 128, 182, 230, 255]); const t = new THREE.DataTexture(d, 6, 1, THREE.LuminanceFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; return t; })();
  const matCache = {};
  function mat(c, opt) { const k = c + (opt ? JSON.stringify(opt) : ''); return matCache[k] || (matCache[k] = new THREE.MeshToonMaterial(Object.assign({ color: lin(c), gradientMap: grad }, opt || {}))); }
  let matFarg = null, matUte = null, matInne = null;
  // Konturen: en jämn, tunn mörk linje där något står framför något som är längre bort (samma som blodbadsfilmen).
  let djupRT, djupMat, konturMat, konturScen, konturKam; const _ds = new THREE.Vector2(), genom = [], fasta = [];
  function kontur() {
    djupRT = new THREE.WebGLRenderTarget(4, 4, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false });
    djupRT.depthTexture = new THREE.DepthTexture(4, 4); djupRT.depthTexture.type = THREE.FloatType;
    djupMat = new THREE.MeshBasicMaterial({ colorWrite: false });
    konturMat = new THREE.ShaderMaterial({
      uniforms: { tDjup: { value: djupRT.depthTexture }, upp: { value: new THREE.Vector2(1, 1) }, nara: { value: 0.1 }, fjarr: { value: 200 }, dimma: { value: new THREE.Vector2(30, 90) }, farg: { value: lin('#1c140e') }, tjock: { value: 1.2 }, styrka: { value: 0.6 } },
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: `uniform sampler2D tDjup; uniform vec2 upp, dimma; uniform float nara, fjarr, tjock, styrka; uniform vec3 farg; varying vec2 vUv;
        float lin(vec2 uv) { float z = texture2D(tDjup, uv).x * 2.0 - 1.0; return 2.0 * nara * fjarr / (fjarr + nara - z * (fjarr - nara)); }
        void main() { float c = lin(vUv); vec2 s = tjock / upp; float m = 0.0;
          m = max(m, lin(vUv + vec2(s.x, 0.0)) - c); m = max(m, lin(vUv - vec2(s.x, 0.0)) - c); m = max(m, lin(vUv + vec2(0.0, s.y)) - c); m = max(m, lin(vUv - vec2(0.0, s.y)) - c);
          m = max(m, lin(vUv + s * 0.7) - c); m = max(m, lin(vUv - s * 0.7) - c); m = max(m, lin(vUv + vec2(s.x, -s.y) * 0.7) - c); m = max(m, lin(vUv + vec2(-s.x, s.y) * 0.7) - c);
          float gr = 0.06 + c * 0.05; float a = smoothstep(gr, gr * 1.8, m) * (1.0 - smoothstep(dimma.x, dimma.y, c)); gl_FragColor = vec4(farg, a * styrka); }`,
      transparent: true, depthTest: false, depthWrite: false });
    konturScen = new THREE.Scene(); konturKam = new THREE.Camera(); konturScen.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), konturMat));
  }
  function rita() {
    if (!renderer.capabilities.isWebGL2) { renderer.render(scene, cam); return; }
    genom.length = fasta.length = 0;
    scene.traverse(o => { if (!o.isMesh && !o.isPoints && !o.isSprite) return; if (!o.visible) return; if (o.isPoints || o.isSprite || o.material.transparent) genom.push(o); else fasta.push(o); });
    for (const o of genom) o.visible = false;
    renderer.render(scene, cam);
    renderer.getDrawingBufferSize(_ds); if (djupRT.width !== _ds.x || djupRT.height !== _ds.y) djupRT.setSize(_ds.x, _ds.y);
    const u = konturMat.uniforms; u.upp.value.copy(_ds); u.tjock.value = Math.max(0.8, 0.9 * _ds.y / 720); u.nara.value = cam.near; u.fjarr.value = cam.far;
    u.dimma.value.set(scene.fog ? scene.fog.near : 30, scene.fog ? scene.fog.far : 90);
    scene.overrideMaterial = djupMat; renderer.shadowMap.autoUpdate = false; const bg = scene.background; scene.background = null;
    renderer.setRenderTarget(djupRT); renderer.clear(); renderer.render(scene, cam); renderer.setRenderTarget(null);
    scene.overrideMaterial = null; scene.background = bg;
    renderer.autoClear = false; renderer.render(konturScen, konturKam);
    if (genom.length) { scene.background = null; for (const o of fasta) o.visible = false; for (const o of genom) o.visible = true; renderer.render(scene, cam); for (const o of fasta) o.visible = true; scene.background = bg; }
    renderer.autoClear = true; renderer.shadowMap.autoUpdate = true;
  }

  function mater() { matUte = matFarg = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: grad }); matInne = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: gradInne }); }

  // ---- klossbyggaren: många klossar blir en mesh med färger (kulisserna) -----------------------------------
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _n3 = new THREE.Matrix3(), _a = new THREE.Vector3(), _b = new THREE.Vector3();
  const BOX = new THREE.BoxGeometry(1, 1, 1), BP = BOX.attributes.position.array, BN = BOX.attributes.normal.array, BI = BOX.index.array;
  class Klossar {
    constructor() { this.k = []; }
    add(w, h, d, c, x, y, z, rx, ry, rz) { this.k.push({ w, h, d, c, x: x || 0, y: y || 0, z: z || 0, rx: rx || 0, ry: ry || 0, rz: rz || 0 }); return this; }
    // en kloss med botten i y (lättare att ställa saker på marken)
    stall(w, h, d, c, x, y, z, ry) { return this.add(w, h, d, c, x, y + h / 2, z, 0, ry || 0, 0); }
    mesh(material) {
      const n = this.k.length, pos = new Float32Array(n * 72), nor = new Float32Array(n * 72), col = new Float32Array(n * 72), idx = new Uint32Array(n * 36);
      this.k.forEach((k, i) => {
        _s.set(k.w, k.h, k.d); _p.set(k.x, k.y, k.z); _q.setFromEuler(_e.set(k.rx, k.ry, k.rz)); _m.compose(_p, _q, _s); _n3.getNormalMatrix(_m); const c = lin(k.c);
        for (let v = 0; v < 24; v++) {
          _a.set(BP[v * 3], BP[v * 3 + 1], BP[v * 3 + 2]).applyMatrix4(_m); _b.set(BN[v * 3], BN[v * 3 + 1], BN[v * 3 + 2]).applyMatrix3(_n3).normalize();
          const o = (i * 24 + v) * 3; pos[o] = _a.x; pos[o + 1] = _a.y; pos[o + 2] = _a.z; nor[o] = _b.x; nor[o + 1] = _b.y; nor[o + 2] = _b.z; col[o] = c.r; col[o + 1] = c.g; col[o + 2] = c.b;
        }
        for (let j = 0; j < 36; j++) idx[i * 36 + j] = BI[j] + i * 24;
      });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1));
      const m = new THREE.Mesh(g, material || matFarg); m.castShadow = true; m.receiveShadow = true; return m;
    }
  }
  // ett tak med två sluttningar (gavlarna mot x), snö ovanpå
  function tak(K, x, y, z, w, d, h, farg, sno, gavel) {
    const lut = Math.atan2(h, d / 2), L = Math.hypot(h, d / 2);
    for (const s of [-1, 1]) { K.add(w + 0.3, 0.18, L + 0.2, farg, x, y + h / 2, z + s * d / 4, s * lut, 0, 0); if (sno) K.add(w + 0.34, 0.08, L + 0.16, '#e9eef6', x, y + h / 2 + 0.12, z + s * d / 4 - s * 0.03, s * lut, 0, 0); }
    // gavlarna: trappor av klossar som fyller trekanten
    for (let k = 0; k < 6; k++) { const f = (k + 0.5) / 6, hh = h / 6; K.add(0.2, hh, d * (1 - f) + 0.02, gavel || '#4e4a48', x - w / 2 + 0.1, y + f * h - hh / 2 + hh / 2, z); K.add(0.2, hh, d * (1 - f) + 0.02, gavel || '#4e4a48', x + w / 2 - 0.1, y + f * h - hh / 2 + hh / 2, z); }
  }

  // ---- en person ur spelets gubbar, med filmens material --------------------------------------------------
  function person(sort, rang) {
    personer(); const g = V.hjalteModell(sort, rang || 0), d = g.userData;
    // Spelets eget material (mjukt ljus), och gubbarna tar inte emot skuggor: skuggfläckar i ansiktena gjorde dem fula på nära håll (Johannes 2026-12-02)
    g.traverse(o => { if (o.isMesh && o !== d.ring) { if (o.material && o.material.vertexColors) o.material = V.Bygge.material(true); else o.material = matFarg; o.castShadow = true; o.receiveShadow = false; } });
    d.ring.visible = false; d.hast.visible = false; d.skV.visible = d.skH.visible = d.stavV.visible = d.stavH.visible = false; if (d.svH) d.svH.visible = false;
    g.scale.setScalar(1.652); g.userData.andas = 0; return g;
  }
  // står still och andas: lite rörelse i kroppen, armarna hänger
  function sta(g, t, fas) { const d = g.userData; d.kropp.position.y = 0.02 + Math.sin(t * 1.6 + (fas || 0)) * 0.004; }

  // ---- kameran: mjuka åk ------------------------------------------------------------------------------------
  // bas = en punkt som kameran följer (släden på isen): fran och mot räknas då från den
  const kam = { p: new THREE.Vector3(), m: new THREE.Vector3(), fran: null, till: null, mfran: null, mtill: null, t: 0, dur: 1, gung: 0.006, bas: null }, _km = new THREE.Vector3();
  let skott = 0;
  function kamera(fran, till, mfran, mtill, dur, fov) {
    kam.fran = new THREE.Vector3(...fran); kam.till = new THREE.Vector3(...(till || fran)); kam.mfran = new THREE.Vector3(...mfran); kam.mtill = new THREE.Vector3(...(mtill || mfran));
    kam.t = 0; kam.dur = dur || 1; skott++; cam.fov = fov || 38; cam.updateProjectionMatrix(); kamUpp(0);
  }
  function kamUpp(dt) {
    kam.t = Math.min(kam.dur, kam.t + dt); const e = ease(kam.t / kam.dur);
    if (kam.fran) { kam.p.lerpVectors(kam.fran, kam.till, e); kam.m.lerpVectors(kam.mfran, kam.mtill, e); }
    const tt = nu() / 1000, g = kam.gung, b = kam.bas; cam.position.set(kam.p.x + Math.sin(tt * 0.7) * g, kam.p.y + Math.sin(tt * 0.9) * g * 0.6, kam.p.z + Math.cos(tt * 0.6) * g); _km.copy(kam.m);
    if (b) { cam.position.add(b); _km.add(b); } cam.lookAt(_km);
  }

  // ---- tid ---------------------------------------------------------------------------------------------------
  const nu = () => performance.now();
  const vanta = s => new Promise(r => { const slut = nu() + s * 1000; const k = () => (hopp || nu() >= slut) ? r() : requestAnimationFrame(k); k(); });
  const senare = (s, f) => setTimeout(() => { if (!hopp && aktiv) f(); }, s * 1000);

  // ---- det som syns ovanpå bilden: svart, kortet med ort och år, textraden, namnskyltar ---------------------
  const CSS = `
  #f15 { position: fixed; inset: 0; z-index: 900; background: #000; overflow: hidden; font-family: 'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif; user-select: none; -webkit-user-select: none; }
  #f15 canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
  #f15 .vinj { position: absolute; inset: 0; z-index: 1; pointer-events: none; background: radial-gradient(ellipse 82% 78% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%); }
  #f15 .svart { position: absolute; inset: 0; z-index: 2; background: #000; opacity: 1; pointer-events: none; }
  #f15 .rand { position: absolute; left: 0; right: 0; height: 11vh; background: #000; z-index: 3; pointer-events: none; }
  #f15 .upp { top: 0; } #f15 .ner { bottom: 0; }
  #f15 .kort { position: absolute; inset: 0; z-index: 5; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; pointer-events: none; opacity: 0; transition: opacity 1.4s; }
  #f15 .kort.syns { opacity: 1; }
  #f15 .ort { font-family: 'Cinzel', 'Palatino Linotype', serif; font-size: 40px; letter-spacing: 0.2em; text-transform: uppercase; color: #efe2c4; text-shadow: 0 2px 14px #000; text-align: center; padding: 0 16px; }
  #f15 .streck { width: 120px; height: 1px; background: linear-gradient(90deg, transparent, #c9a648, transparent); }
  #f15 .ar { font-size: 22px; letter-spacing: 0.14em; color: #d9c9a3; font-style: italic; }
  #f15 .text { position: absolute; left: 50%; transform: translateX(-50%); width: max-content; max-width: 78vw; box-sizing: border-box; bottom: calc(11vh + 18px); z-index: 4; padding: 8px 22px 10px;
    background: rgba(10,8,6,0.46); border-radius: 10px; box-shadow: 0 0 26px 12px rgba(10,8,6,0.46); text-align: center; font-size: 25px; line-height: 1.38; color: #fff; text-shadow: 0 2px 8px #000; opacity: 0; transition: opacity 0.9s; pointer-events: none; }
  #f15 .text.syns { opacity: 1; }
  #f15 .skylt { position: absolute; z-index: 4; transform: translate(-50%, -100%); padding: 3px 10px 4px; border-radius: 6px; background: rgba(10,8,6,0.4); box-shadow: 0 0 12px 5px rgba(10,8,6,0.4);
    font-family: 'Cinzel', 'Palatino Linotype', serif; font-size: 15px; letter-spacing: 0.12em; color: #f2e6c8; text-shadow: 0 1px 4px #000; white-space: nowrap; opacity: 0; transition: opacity 1.2s; pointer-events: none; }
  #f15 .skylt.syns { opacity: 1; }
  #f15 .hoppa { position: absolute; right: 18px; top: calc(11vh + 16px); z-index: 6; font-family: 'Cinzel', 'Palatino Linotype', serif; font-size: 14px; letter-spacing: 0.1em; color: #e9dcc0; background: rgba(0,0,0,0.35);
    border: 1px solid rgba(233,220,192,0.35); border-radius: 5px; padding: 6px 12px; cursor: pointer; }
  #f15 .tryck { position: absolute; right: calc(max(18px, env(safe-area-inset-right, 0px)) + 4vw); bottom: calc(11vh + 22px); z-index: 6; display: flex; flex-direction: column; align-items: center; gap: 10px; opacity: 0; transition: opacity 0.8s; pointer-events: none; }
  #f15 .tryck.syns { opacity: 1; pointer-events: auto; }
  #f15 .tryck button { position: relative; width: 86px; height: 86px; border-radius: 50%; border: none; cursor: pointer; touch-action: manipulation;
    background: radial-gradient(circle at 42% 36%, #d0564a, #9a2620 58%, #6a1612); box-shadow: 0 0 0 5px rgba(140,30,24,0.35), 0 8px 20px rgba(0,0,0,0.6), inset 0 -5px 9px rgba(0,0,0,0.35); animation: f15puls 1.7s ease-in-out infinite; }
  #f15 .tryck button::before { content: ''; position: absolute; inset: 13px; border-radius: 50%; border: 3px solid rgba(70,10,8,0.55); box-shadow: inset 0 1px 0 rgba(255,190,170,0.25); }
  #f15 .tryck button::after { content: attr(data-g); position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 30px; color: rgba(70,10,8,0.7); text-shadow: 0 1px 0 rgba(255,190,170,0.3); }
  #f15 .tryck button.tryckt { animation: f15tryck 0.32s ease-out; }
  #f15 .tryck button:focus-visible { outline: 2px solid #e8c040; outline-offset: 4px; }
  #f15 .tryck span { font-family: 'Cinzel', 'Palatino Linotype', serif; font-size: 16px; letter-spacing: 0.12em; color: #f2e6c8; text-shadow: 0 1px 4px #000; padding: 2px 12px; border-radius: 6px; background: rgba(10,8,6,0.4); box-shadow: 0 0 12px 5px rgba(10,8,6,0.4); }
  #f15 .prickar { display: flex; gap: 8px; } #f15 .prickar i { width: 9px; height: 9px; border-radius: 50%; border: 1px solid rgba(242,230,200,0.7); background: rgba(0,0,0,0.3); transition: background 0.3s; }
  #f15 .prickar i.full { background: #c23a2e; border-color: #f2c0a8; }
  @keyframes f15puls { 0%, 100% { box-shadow: 0 0 0 5px rgba(140,30,24,0.35), 0 8px 20px rgba(0,0,0,0.6), inset 0 -5px 9px rgba(0,0,0,0.35); } 50% { box-shadow: 0 0 0 11px rgba(200,60,40,0.22), 0 8px 20px rgba(0,0,0,0.6), inset 0 -5px 9px rgba(0,0,0,0.35); } }
  #f15 .tryck.is button { background: radial-gradient(circle at 42% 36%, #9aaac6, #52627e 58%, #2c3650); animation-name: f15pulsIs; box-shadow: 0 0 0 5px rgba(120,150,200,0.3), 0 8px 20px rgba(0,0,0,0.6), inset 0 -5px 9px rgba(0,0,0,0.35); }
  #f15 .tryck.is button::before { border-color: rgba(20,30,52,0.5); box-shadow: inset 0 1px 0 rgba(220,235,255,0.25); }
  #f15 .tryck.is button::after { color: rgba(236,244,255,0.9); text-shadow: 0 1px 3px rgba(0,0,0,0.55); font-size: 40px; padding-bottom: 5px; }
  #f15 .tryck.is .prickar i.full { background: #b8cce8; border-color: #eef4ff; }
  @keyframes f15pulsIs { 0%, 100% { box-shadow: 0 0 0 5px rgba(120,150,200,0.3), 0 8px 20px rgba(0,0,0,0.6), inset 0 -5px 9px rgba(0,0,0,0.35); } 50% { box-shadow: 0 0 0 11px rgba(170,200,240,0.2), 0 8px 20px rgba(0,0,0,0.6), inset 0 -5px 9px rgba(0,0,0,0.35); } }
  @keyframes f15tryck { 0% { transform: scale(0.86); } 100% { transform: scale(1); } }
  @media (max-width: 700px) {
    #f15 .tryck { bottom: calc(8vh + 12px); right: max(16px, env(safe-area-inset-right, 0px)); } #f15 .tryck button { width: 74px; height: 74px; }
    #f15 .rand { height: 8vh; } #f15 .ort { font-size: 26px; } #f15 .ar { font-size: 17px; }
    #f15 .text { max-width: calc(100vw - 32px); padding: 6px 12px 8px; bottom: calc(8vh + 12px); font-size: 17.5px; }
    #f15 .hoppa { top: calc(8vh + 10px); right: 16px; }
  }`;
  function byggDom() {
    if (!document.getElementById('f15-css')) { const s = document.createElement('style'); s.id = 'f15-css'; s.textContent = CSS; document.head.appendChild(s); }
    const r = document.createElement('div'); r.id = 'f15';
    r.innerHTML = '<div class="vinj"></div><div class="svart"></div><div class="rand upp"></div><div class="rand ner"></div><div class="kort"><div class="ort"></div><div class="streck"></div><div class="ar"></div></div><div class="text"></div><div class="tryck"><button aria-label="Tryck" data-g="♛"></button><div class="prickar"></div><span></span></div><button class="hoppa">Hoppa över ▸▸</button>';
    document.body.appendChild(r); r.prepend(renderer.domElement);
    const $ = s => r.querySelector(s);
    dom = { r, svart: $('.svart'), kort: $('.kort'), ort: $('.ort'), ar: $('.ar'), text: $('.text'), hoppa: $('.hoppa'), tryck: $('.tryck') };
    dom.hoppa.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); F.hoppa(); });
  }
  let svartV = 1, svartM = 1, svartFart = 1;
  const svart = (m, sek) => { svartM = m; svartFart = sek ? 1 / sek : 999; };
  function text(s) { const e = dom.text; if (!s) { e.classList.remove('syns'); return; } const har = e.classList.contains('syns'); e.classList.remove('syns'); setTimeout(() => { if (!aktiv) return; e.textContent = s; e.classList.add('syns'); }, har ? 700 : 0); }
  function kort(ort, ar) { if (!ort) { dom.kort.classList.remove('syns'); return; } dom.ort.textContent = ort; dom.ar.textContent = ar; dom.kort.classList.add('syns'); }
  // namnskylten följer en punkt i världen (fn ger en Vector3)
  function skylt(namn, fn) { const e = document.createElement('div'); e.className = 'skylt'; e.textContent = namn; dom.r.appendChild(e); const s = { e, fn, visa() { e.classList.add('syns'); return s; }, gom() { e.classList.remove('syns'); return s; } }; skyltar.push(s); return s; }
  const _v = new THREE.Vector3();
  function skyltUpp() { const w = dom.r.clientWidth, h = dom.r.clientHeight; for (const s of skyltar) { _v.copy(s.fn()).project(cam); const bak = _v.z > 1; s.e.style.left = ((_v.x + 1) / 2 * w) + 'px'; s.e.style.top = ((1 - _v.y) / 2 * h) + 'px'; s.e.style.visibility = bak ? 'hidden' : ''; } }

  // ---- ljud: musiken, vinden, klockan, andetagen ---------------------------------------------------------------
  let ac = null, musik = null, musikG = null, vindG = null, vindF = null, mv = 0, mvMal = 0, mvFart = 1;
  function ljudStart() {
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) { ac = null; }
    if (musikFil) try { musik = new Audio(musikFil); musik.loop = true; musik.volume = 0; if (ac) { const s = ac.createMediaElementSource(musik); musikG = ac.createGain(); musikG.gain.value = 0; s.connect(musikG).connect(ac.destination); musik.volume = 1; } musik.play().catch(() => {}); } catch (e) { musik = null; }
    if (ac) {          // vinden: brus genom ett filter som långsamt andas
      const n = ac.sampleRate * 4, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); let last = 0; for (let i = 0; i < n; i++) { last = last * 0.985 + (Math.random() * 2 - 1) * 0.15; d[i] = last; }
      const s = ac.createBufferSource(); s.buffer = b; s.loop = true; vindF = ac.createBiquadFilter(); vindF.type = 'bandpass'; vindF.frequency.value = 420; vindF.Q.value = 0.6; vindG = ac.createGain(); vindG.gain.value = 0;
      s.connect(vindF).connect(vindG).connect(ac.destination); s.start();
    }
  }
  function musikVol(v, sek) { mvMal = v; mvFart = 1 / Math.max(0.05, sek || 1); }
  let vindMal = 0; const vind = v => { vindMal = v; };
  function ljudUpp(dt) {
    mv += klamp(mvMal - mv, -mvFart * dt, mvFart * dt); if (musikG) musikG.gain.value = mv * 0.55; else if (musik) musik.volume = klamp(mv * 0.55, 0, 1);
    if (vindG) { const t = nu() / 1000, by = 0.6 + 0.4 * Math.sin(t * 0.37) * Math.sin(t * 0.23 + 1); vindG.gain.value += (vindMal * by * 0.5 - vindG.gain.value) * Math.min(1, dt * 2); vindF.frequency.value = 330 + 220 * by; }
  }
  function ton(f, t0, dur, typ, vol) { if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(); o.type = typ || 'sine'; o.frequency.setValueAtTime(f, t0); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur); o.connect(g).connect(ac.destination); o.start(t0); o.stop(t0 + dur + 0.05); }
  function brus(t0, dur, fran, till, vol, typ) { if (!ac) return; const n = Math.max(1, Math.floor(ac.sampleRate * dur)), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource(); s.buffer = b; const f = ac.createBiquadFilter(); f.type = typ || 'lowpass'; f.frequency.setValueAtTime(fran, t0); f.frequency.exponentialRampToValueAtTime(till, t0 + dur); const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + dur * 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur); s.connect(f).connect(g).connect(ac.destination); s.start(t0); }
  const Ljud = {
    // en kyrkklocka på avstånd: grundton och klockans delningstoner (hum, prim, ters, kvint, nominal), lång efterklang
    klocka(f, vol) { if (!ac) return; const t = ac.currentTime; [[0.5, 0.55, 9], [1, 1, 7], [1.19, 0.5, 5], [1.5, 0.35, 4.5], [2, 0.45, 3.6], [2.52, 0.22, 2.6], [3.01, 0.15, 2]].forEach(p => { ton(f * p[0], t, p[2], 'sine', vol * p[1]); ton(f * p[0] * 1.003, t, p[2] * 0.8, 'sine', vol * p[1] * 0.4); }); brus(t, 0.12, 2400, 600, vol * 0.35, 'bandpass'); },
    andas(v) { if (!ac) return; const t = ac.currentTime; brus(t, 1.5, 700, 380, 0.03 * (v || 1), 'bandpass'); },
    blas() { if (!ac) return; brus(ac.currentTime, 0.5, 1600, 300, 0.05, 'bandpass'); },
    // en hov i snön: en dov duns. Stolen som skrapar mot stengolvet.
    hov(v) { if (!ac) return; brus(ac.currentTime, 0.11, 520, 110, 0.05 * (v || 1), 'lowpass'); },
    skrap() { if (!ac) return; brus(ac.currentTime, 0.42, 900, 380, 0.035, 'bandpass'); },
    // ett steg mot trägolvet, vaxet som trycks till ett sigill, pergament som rör sig
    steg(v) { if (!ac) return; brus(ac.currentTime, 0.07, 600, 150, 0.022 * (v || 1), 'lowpass'); },
    sigill() { if (!ac) return; const t = ac.currentTime; brus(t, 0.13, 420, 90, 0.09, 'lowpass'); ton(64, t, 0.24, 'sine', 0.07); },
    papper() { if (!ac) return; brus(ac.currentTime, 0.4, 3400, 1800, 0.02, 'bandpass'); },
    // släden: medarna som väser över snön, tömmarna som smäller, hästen som frustar
    mede(v) { if (!ac) return; brus(ac.currentTime, 0.62, 2200, 1500, 0.011 * (v || 1), 'bandpass'); },
    snart() { if (!ac) return; const t = ac.currentTime; brus(t, 0.05, 4200, 2200, 0.08, 'bandpass'); brus(t + 0.06, 0.1, 2600, 900, 0.035, 'bandpass'); },
    frust() { if (!ac) return; const t = ac.currentTime; brus(t, 0.75, 1200, 260, 0.06, 'bandpass'); brus(t + 0.1, 0.5, 500, 140, 0.04, 'lowpass'); }
  };

  // =====================================================================================================
  // Västerås slott, vid nyåret 1512
  // =====================================================================================================
  // Himlen: mörkt blå natt som ljusnar lite mot horisonten (en duk på en stor kula runt kameran)
  function himmel(topp, mitt, botten) {
    const cv = document.createElement('canvas'); cv.width = 4; cv.height = 256; const g = cv.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, topp); gr.addColorStop(0.55, mitt); gr.addColorStop(1, botten); g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
    const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; return t;
  }
  // snöflingor: mjuka prickar som faller och driver i vinden, i en låda runt en punkt
  function sno(n, mitt, storlek, fart, ljus) {
    const cv = document.createElement('canvas'); cv.width = cv.height = 32; const g = cv.getContext('2d'), gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.45, 'rgba(255,255,255,0.65)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
    const tex = new THREE.CanvasTexture(cv), pos = new Float32Array(n * 3), S = storlek; for (let i = 0; i < n; i++) { pos[i * 3] = (Math.random() - 0.5) * S[0]; pos[i * 3 + 1] = Math.random() * S[1]; pos[i * 3 + 2] = (Math.random() - 0.5) * S[2]; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const p = new THREE.Points(geo, new THREE.PointsMaterial({ size: fart.size, map: tex, transparent: true, depthWrite: false, color: lin(ljus || '#dfe6f4'), opacity: 0.9, sizeAttenuation: true, fog: true }));
    p.position.set(mitt[0], mitt[1], mitt[2]); p.frustumCulled = false; scene.add(p);
    const fas = new Float32Array(n).map(() => Math.random() * 6.28);
    uppdat.push(dt => { const t = nu() / 1000; for (let i = 0; i < n; i++) { let y = pos[i * 3 + 1] - fart.v * dt * (0.7 + (i % 5) * 0.12); if (y < 0) y += S[1]; pos[i * 3 + 1] = y; let x = pos[i * 3] + (fart.vind + Math.sin(t * 0.8 + fas[i]) * 0.25) * dt; if (x > S[0] / 2) x -= S[0]; if (x < -S[0] / 2) x += S[0]; pos[i * 3] = x; pos[i * 3 + 2] += Math.cos(t * 0.6 + fas[i]) * 0.12 * dt; } geo.attributes.position.needsUpdate = true; });
    return p;
  }
  // en gran: staplade kantiga koner med snö på
  function gran(K, x, z, h) { K.stall(0.25, h * 0.2, 0.25, '#3a2c22', x, 0, z); for (let k = 0; k < 4; k++) { const f = k / 4, w = (1 - f) * h * 0.42 + 0.3, y = h * (0.15 + f * 0.62); K.add(w, h * 0.22, w, '#1f3a30', x, y + h * 0.11, z, 0, k * 0.6 + x, 0); K.add(w * 0.8, 0.08, w * 0.8, '#dfe6ef', x, y + h * 0.225, z, 0, k * 0.6 + x, 0); } }

  // en mjuk ljusprick (lågan, fönstret, röken)
  function glodTex(a, b, c) {
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, a); gr.addColorStop(0.3, b); gr.addColorStop(1, c); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(cv);
  }

  // Slottet sett från isen. Hur Västerås slott såg ut 1512 vet ingen i detalj: ett torn, en ringmur och ett stenhus med högt tak är filmens bild.
  function slottet() {
    matFarg = matUte;
    scene = new THREE.Scene(); scene.background = himmel('#060914', '#121a30', '#28324e'); scene.fog = new THREE.Fog('#1b2340', 24, 135);
    const hemi = new THREE.HemisphereLight(lin('#7080b2'), lin('#121420'), 0.4); scene.add(hemi);
    const mane = new THREE.DirectionalLight(lin('#9fb0e0'), 0.34); mane.position.set(-30, 40, 20); mane.target.position.set(0, 0, -30); mane.castShadow = true;
    mane.shadow.mapSize.set(2048, 2048); Object.assign(mane.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60, near: 1, far: 160 }); mane.shadow.bias = -0.0008; scene.add(mane, mane.target);
    // marken: isen närmast, sedan stranden som stiger upp mot slottet. Under slottet är marken nästan plan (G).
    const G = 1.6, mark = new THREE.PlaneGeometry(400, 400, 100, 100); mark.rotateX(-Math.PI / 2); const P = mark.attributes.position;
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), strand = mjuk(klamp((-z - 14) / 9, 0, 1)), vag = klamp(Math.abs(x - 4) / 30 - 0.3, 0, 1);
      P.setY(i, strand * (G + vag * (Math.sin(x * 0.13) * 0.8 + Math.sin(x * 0.05 + z * 0.07) * 1.4 + 0.6)) - 0.05); }
    mark.computeVertexNormals(); const markM = new THREE.Mesh(mark, mat('#aeb9cf')); markM.receiveShadow = true; scene.add(markM);
    const is = new THREE.Mesh(new THREE.PlaneGeometry(400, 40), mat('#5a6884')); is.rotation.x = -Math.PI / 2; is.position.set(0, 0.012, 6); is.receiveShadow = true; scene.add(is);
    const K = new Klossar();
    // snödrivor och sprickor på isen, så att man ser att det är is
    for (let k = 0; k < 22; k++) { const x = (Math.random() - 0.5) * 90, z = 24 - Math.random() * 36; K.add(2 + Math.random() * 6, 0.06 + Math.random() * 0.08, 0.5 + Math.random() * 1.6, '#b4bfd4', x, 0.04, z, 0, Math.random() * 3, 0); }
    for (let k = 0; k < 16; k++) { const x = (Math.random() - 0.5) * 60, z = 22 - Math.random() * 32; K.add(3 + Math.random() * 7, 0.02, 0.05, '#3a465c', x, 0.03, z, 0, Math.random() * 3, 0); }
    // slottet (byggt från G - 1 så att det står i marken)
    const SX = 2, SZ = -34, STEN = '#77736f', STEN2 = '#5f5b58', MORK = '#10131a', SNO = '#dfe6f1', B = G - 1;
    K.stall(34, 5.2, 2, STEN, SX, B, SZ + 6);                                                       // ringmuren mot vattnet, krön på G + 4.2
    const MK = B + 5.2; for (let k = -8; k <= 8; k++) { K.stall(1.1, 0.85, 2.1, STEN2, SX + k * 2, MK, SZ + 6); K.stall(1.15, 0.12, 2.15, SNO, SX + k * 2, MK + 0.85, SZ + 6); }
    K.stall(34, 0.12, 2, SNO, SX, MK, SZ + 6);
    K.stall(2.6, 4.2, 2.3, MORK, SX + 9, B, SZ + 7.05);                                             // porten
    // tornet
    const TX = SX - 10, TT = B + 21; K.stall(8, 21, 8, STEN, TX, B, SZ + 1);
    for (let k = -1; k <= 1; k++) { K.stall(1.5, 1.2, 0.6, STEN2, TX + k * 3, TT, SZ + 5.1); K.stall(1.5, 1.2, 0.6, STEN2, TX + k * 3, TT, SZ - 3.1); K.stall(0.6, 1.2, 1.5, STEN2, TX - 4.1, TT, SZ + 1 + k * 3); K.stall(0.6, 1.2, 1.5, STEN2, TX + 4.1, TT, SZ + 1 + k * 3); }
    K.stall(8.2, 0.16, 8.2, SNO, TX, TT, SZ + 1);
    for (const [y, dx] of [[9, -1], [13.5, 1.5], [17.5, -1]]) K.stall(0.45, 1.3, 0.2, MORK, TX + dx, B + y, SZ + 5.02);   // gluggar
    // stenhuset med högt tak; övervåningen syns över muren, ett fönster lyser
    const HX = SX + 4, HZ = SZ - 1, HT = B + 13; K.stall(16, 13, 8, '#6f6a66', HX, B, HZ); tak(K, HX, HT, HZ, 16, 8, 6.5, '#33282a', true);
    for (let k = -3; k <= 3; k++) for (const y of [G + 5.4, G + 8.6]) { if (k === 1 && y === G + 8.6) continue; K.stall(0.8, 1.25, 0.2, '#161a26', HX + k * 2.1, y, HZ + 4.02); }
    const fonP = new THREE.Vector3(HX + 2.1, G + 8.6 + 0.62, HZ + 4.06);
    const fonM = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.25, 0.12), new THREE.MeshBasicMaterial({ color: lin('#ffc46a') })); fonM.position.copy(fonP); scene.add(fonM);
    for (const dx of [-0.2, 0.2]) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.25, 0.14), new THREE.MeshBasicMaterial({ color: lin('#2a1e16') })); sp.position.set(fonP.x + dx, fonP.y, fonP.z + 0.01); scene.add(sp); }
    { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.05, 0.14), new THREE.MeshBasicMaterial({ color: lin('#2a1e16') })); sp.position.set(fonP.x, fonP.y + 0.1, fonP.z + 0.01); scene.add(sp); }
    const fonS = new THREE.Sprite(new THREE.SpriteMaterial({ map: glodTex('rgba(255,200,120,0.75)', 'rgba(255,160,70,0.22)', 'rgba(255,140,60,0)'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    fonS.scale.set(4.2, 4.2, 1); fonS.position.copy(fonP).add(new THREE.Vector3(0, 0, 0.3)); scene.add(fonS);
    const fonG = new THREE.PointLight(lin('#ffb060'), 0.9, 7, 2); fonG.position.set(fonP.x, fonP.y, fonP.z + 1.6); scene.add(fonG);
    // ett runt hörntorn med koniskt tak
    const RX = SX + 17, RZ = SZ + 5; const rt = new THREE.Mesh(new THREE.CylinderGeometry(3, 3.2, 15, 10), mat(STEN)); rt.position.set(RX, B + 7.5, RZ); rt.castShadow = rt.receiveShadow = true; scene.add(rt);
    const rk = new THREE.Mesh(new THREE.ConeGeometry(3.7, 5.5, 10), mat(SNO)); rk.position.set(RX, B + 15 + 2.75, RZ); rk.castShadow = true; scene.add(rk);
    // staden bakom slottet: låga hus med snö på taken, några fönster lyser svagt, och ett kyrktorn långt bort i snön
    const husL = [[-30, -50], [-22, -54], [-38, -58], [-14, -60], [24, -52], [32, -58], [40, -50], [-46, -52], [14, -66], [-28, -68], [48, -64]];
    husL.forEach(([x, z], i) => { const w = 4 + (i % 3), h = 3 + (i % 2), d = 4, y = G - 0.4 + Math.sin(x) * 0.3; K.stall(w, h + 0.6, d, i % 2 ? '#5f4432' : '#514032', x, y - 0.6, z); tak(K, x, y + h, z, w, d, 2.4, '#30261f', true); });
    husL.filter((_, i) => i % 4 === 1).forEach(([x, z]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.6, 0.1), new THREE.MeshBasicMaterial({ color: lin('#c88a40'), fog: true })); m.position.set(x + 0.6, G - 0.4 + Math.sin(x) * 0.3 + 1.4, z + 2.06); scene.add(m); });
    K.stall(5, 21, 5, '#4e4844', -34, B, -84); const spir = new THREE.Mesh(new THREE.ConeGeometry(3.8, 7, 4), mat('#2a2628')); spir.position.set(-34, B + 21 + 3.5, -84); spir.rotation.y = Math.PI / 4; scene.add(spir);
    // granar längs stranden, som ramar in bilden
    [[-24, -18, 9], [-29, -22, 11], [-19, -23, 7], [28, -20, 10], [34, -17, 8], [24, -25, 12], [-42, -26, 12], [44, -26, 11], [-52, -20, 10], [54, -19, 9]].forEach(([x, z, h]) => gran(K, x, z, h));
    scene.add(K.mesh());
    const flingor = sno(2600, [0, 0, -4], [80, 40, 70], { v: 1.6, vind: 0.9, size: 0.22 });
    return { fonM, fonG, fonS, flingor, fonP };
  }

  // Kammaren. Rummet, sängen och tjänaren är filmens bild.
  function kammaren() {
    matFarg = matInne; const mi = c => new THREE.MeshToonMaterial({ color: lin(c), gradientMap: gradInne });
    scene = new THREE.Scene(); scene.background = new THREE.Color(lin('#040508')); scene.fog = null;
    const hemi = new THREE.HemisphereLight(lin('#4e5e90'), lin('#16110c'), 0.3); scene.add(hemi);
    const K = new Klossar(), VAGG = '#8f8474', VAGG2 = '#7f7464', TRA = '#5e4128', TRA2 = '#4a321e', TYG = '#6a1f22', TYG2 = '#521719';
    // golvet: plankor
    for (let k = -6; k <= 6; k++) K.add(0.36, 0.06, 6.4, k % 2 ? TRA : TRA2, k * 0.37, -0.03, 0.4);
    // väggarna: bakväggen, höger vägg och vänster vägg med ett fönster i en djup nisch
    K.add(5.6, 3.2, 0.4, VAGG, 0, 1.6, -2.2); K.add(0.4, 3.2, 6.4, VAGG2, 2.6, 1.6, 0.8);
    const FZ = -0.55, FY = 1.5, FW = 0.75, FH = 1.0, WX = -2.6;
    K.add(0.6, FY - FH / 2, 6.4, VAGG2, WX, (FY - FH / 2) / 2, 0.8);
    K.add(0.6, 3.2 - (FY + FH / 2), 6.4, VAGG2, WX, (3.2 + FY + FH / 2) / 2, 0.8);
    K.add(0.6, FH, FZ - FW / 2 + 2.4, VAGG2, WX, FY, (FZ - FW / 2 - 2.4) / 2);
    K.add(0.6, FH, 4.0 - (FZ + FW / 2), VAGG2, WX, FY, (FZ + FW / 2 + 4.0) / 2);
    K.add(0.62, 0.06, FW + 0.1, '#6e6456', WX + 0.02, FY - FH / 2 + 0.03, FZ);                                   // fönsterbänken
    for (let k = -1; k <= 1; k++) K.add(0.04, FH, 0.03, '#221c18', WX + 0.12, FY, FZ + k * FW / 2.2); for (let k = -1; k <= 1; k++) K.add(0.04, 0.03, FW, '#221c18', WX + 0.12, FY + k * FH / 2.6, FZ);
    // taket och bjälkarna
    K.add(5.6, 0.2, 6.8, '#2e2216', 0, 3.3, 0.8); for (let k = -2; k <= 2; k++) K.add(0.26, 0.26, 6.8, '#3e2c1a', k * 1.1, 3.07, 0.8);
    // en bonad på bakväggen, rött och blått
    K.add(1.5, 1.05, 0.04, '#6a2424', -1.45, 1.9, -1.98); K.add(1.32, 0.87, 0.045, '#2e4a3a', -1.45, 1.9, -1.975); for (const y of [1.66, 1.9, 2.14]) K.add(1.1, 0.05, 0.05, '#8a6a30', -1.45, y, -1.97);
    // sängen: ram, höga gavelstolpar med en sänghimmel, madrass, kuddar
    const BX = 0.2, MT = 0.55;
    K.add(1.3, 0.34, 2.3, TRA, BX, 0.25, -0.95); K.add(1.36, 1.0, 0.12, TRA2, BX, 0.7, -2.06);
    for (const s of [-1, 1]) { K.add(0.11, 2.1, 0.11, TRA2, BX + s * 0.64, 1.05, -2.04); K.add(0.11, 0.75, 0.11, TRA2, BX + s * 0.64, 0.375, 0.17); }
    K.add(1.44, 0.1, 1.0, TRA2, BX, 2.12, -1.6); K.add(1.46, 0.3, 0.05, TYG, BX, 1.95, -1.1); for (const s of [-1, 1]) K.add(0.05, 0.3, 1.0, TYG, BX + s * 0.72, 1.95, -1.6);      // himlen med kappa
    K.add(1.2, 1.5, 0.05, TYG2, BX, 1.2, -1.98);                                                                                        // tyget bakom huvudet
    for (const s of [-1, 1]) K.add(0.06, 1.5, 0.3, TYG, BX + s * 0.7, 1.2, -1.88);
    K.add(1.18, 0.14, 2.18, '#ddd4c0', BX, MT - 0.07, -0.95);
    // Svante sitter halvt upp mot kuddarna (lutad A från sängen), höften i H
    const A = 0.75, H = new THREE.Vector3(BX, MT + 0.1, -0.72), upp = new THREE.Vector3(0, Math.sin(A), -Math.cos(A)), fram = new THREE.Vector3(0, Math.cos(A), Math.sin(A));
    const pv = H.clone().addScaledVector(fram, -0.27).addScaledVector(upp, 0.52); K.add(1.0, 0.22, 1.0, '#ece5d4', pv.x, pv.y, pv.z, A, 0, 0);
    const pk = H.clone().addScaledVector(fram, -0.3).addScaledVector(upp, 0.9); K.add(0.8, 0.2, 0.42, '#f3eee2', pk.x, pk.y, pk.z, A, 0, 0);
    // bordet vid huvudändan med ljusstaken, en kanna och en bok
    const LX = BX + 1.02, LZ = -1.05;
    K.add(0.55, 0.06, 0.55, TRA, LX, 0.72, LZ); K.add(0.08, 0.7, 0.08, TRA2, LX, 0.36, LZ);
    K.add(0.1, 0.2, 0.1, '#7a5a3a', LX + 0.15, 0.85, LZ + 0.13); K.add(0.22, 0.05, 0.17, '#4a2420', LX - 0.1, 0.775, LZ + 0.14);
    // kistan vid fotändan och en pall
    K.add(0.9, 0.46, 0.5, '#4e3622', BX, 0.23, 0.6); K.add(0.94, 0.06, 0.54, '#6a4a2e', BX, 0.49, 0.6); K.add(0.12, 0.08, 0.04, '#b8963c', BX, 0.38, 0.86);
    K.add(0.36, 0.42, 0.36, TRA2, 1.8, 0.21, 0.35);
    scene.add(K.mesh());
    // utanför fönstret: natten och snön
    const ute = new THREE.Mesh(new THREE.PlaneGeometry(6, 5), new THREE.MeshBasicMaterial({ color: lin('#26355e') })); ute.position.set(WX - 2.5, 1.6, FZ); ute.rotation.y = Math.PI / 2; scene.add(ute);
    const flingor = sno(240, [WX - 1.3, 0, FZ], [1.6, 3.4, 2.4], { v: 0.5, vind: 0.15, size: 0.035 }, '#b9c6e6');
    // nattljuset genom fönstret: kallt och svagt, över sängen och tjänaren
    const mane = new THREE.SpotLight(lin('#8ea4e6'), 0.75, 12, 0.55, 0.5, 1.2); mane.position.set(WX - 2.0, 2.4, FZ + 0.05); mane.target.position.set(0.2, 0.8, -0.9); mane.castShadow = true; mane.shadow.mapSize.set(2048, 2048); mane.shadow.bias = -0.003; mane.shadow.normalBias = 0.04; scene.add(mane, mane.target);
    // ljuset: en ljusstake av mässing, en vit ljusstump och lågan
    const sx = LX - 0.1, sy = 0.75, sz = LZ - 0.06;
    const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.07, 0.16, 8), mi('#c9a648')); stake.position.set(sx, sy + 0.08, sz); scene.add(stake);
    const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.16, 8), mi('#eee8d8')); stump.position.set(sx, sy + 0.24, sz); scene.add(stump);
    const vek = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.025, 0.006), new THREE.MeshBasicMaterial({ color: 0x1a1410 })); vek.position.set(sx, sy + 0.33, sz); scene.add(vek);
    const lagaM = new THREE.MeshBasicMaterial({ color: lin('#ffe0a0'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    const laga = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.075, 6), lagaM); laga.position.set(sx, sy + 0.365, sz); scene.add(laga);
    const glodT = glodTex('rgba(255,214,150,0.9)', 'rgba(255,170,80,0.3)', 'rgba(255,140,60,0)');
    const glod = new THREE.Sprite(new THREE.SpriteMaterial({ map: glodT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); glod.scale.set(0.42, 0.42, 1); glod.position.copy(laga.position); scene.add(glod);
    const ljus = new THREE.PointLight(lin('#ffc88c'), 1.7, 7, 2); ljus.position.set(sx, sy + 0.45, sz); ljus.castShadow = true; ljus.shadow.mapSize.set(1536, 1536); ljus.shadow.bias = -0.006; ljus.shadow.normalBias = 0.02; ljus.shadow.camera.near = 0.05; scene.add(ljus);
    // röken efter lågan (syns när den slocknar)
    const rokT = glodTex('rgba(255,255,255,0.8)', 'rgba(255,255,255,0.3)', 'rgba(255,255,255,0)');
    const rok = []; for (let k = 0; k < 8; k++) { const r = new THREE.Sprite(new THREE.SpriteMaterial({ map: rokT, color: lin('#9a9aa2'), transparent: true, opacity: 0, depthWrite: false })); r.scale.set(0.05, 0.05, 1); r.position.copy(laga.position); scene.add(r); rok.push({ r, t: -0.2 - k * 0.3 }); }
    // när ljuset har slocknat vänjer sig ögat vid mörkret: ett svagt kallt sken i rummet
    const fyll = new THREE.PointLight(lin('#6f86c8'), 0, 6, 1.5); fyll.position.set(0.3, 1.9, 0.5); scene.add(fyll);
    // ljusets återsken från väggar och lakan: ett mjukt varmt fyllnadsljus utan skuggor, som följer lågan
    const aters = new THREE.PointLight(lin('#c8a888'), 0.5, 8, 1); aters.position.set(1.4, 1.9, 1.6); scene.add(aters);
    const L = { ljus, laga, glod, mane, hemi, fyll, aters, rok, slocknar: -1, flamma: 1, fladder: 0 };
    uppdat.push(dt => {
      const t = nu() / 1000;
      if (L.slocknar >= 0) { L.slocknar += dt; L.flamma = Math.max(0, 1 - L.slocknar / 0.5); }
      const ojamn = 1 - L.fladder * (0.5 + 0.5 * Math.sin(t * 17) * Math.sin(t * 5.3));          // innan den slocknar fladdrar lågan oroligt
      const fl = (0.88 + 0.07 * Math.sin(t * 13.1) + 0.04 * Math.sin(t * 23.7 + 1.3) + 0.03 * Math.sin(t * 5.3)) * L.flamma * ojamn;
      ljus.intensity = 1.7 * fl; aters.intensity = 0.5 * fl; laga.scale.set(1, (0.8 + 0.35 * fl) * (L.flamma > 0 ? 1 : 0.001), 1); laga.position.x = sx + Math.sin(t * 7) * (0.004 + L.fladder * 0.012) * L.flamma;
      laga.rotation.z = Math.sin(t * 9) * L.fladder * 0.35; laga.visible = L.flamma > 0.02; glod.material.opacity = fl; glod.visible = L.flamma > 0.02;
      if (L.slocknar >= 0) rok.forEach(q => { q.t += dt; if (q.t < 0) return; const a = q.t; q.r.position.set(sx + Math.sin(a * 2.2) * 0.04 * a, sy + 0.36 + a * 0.2, sz + Math.cos(a * 1.7) * 0.03 * a); q.r.scale.setScalar(0.04 + a * 0.05); q.r.material.opacity = Math.max(0, 0.34 * (1 - a / 3.4)); });
    });
    // Svante: spelets gubbe i nattskjorta, utan mössa, halvt uppsatt mot kuddarna. Benen ligger raka under täcket.
    const sv = person('svante'), d = sv.userData; const hoft = new THREE.Group(); hoft.position.copy(H); hoft.rotation.x = -Math.PI / 2 + A; sv.position.y = -0.42 * 1.652; hoft.add(sv); scene.add(hoft);
    d.benV.rotation.x = d.benH.rotation.x = -A; d.armV.rotation.x = d.armH.rotation.x = -0.62; d.armV.rotation.z = 0.12; d.armH.rotation.z = -0.12;
    d.ansikte('sorg', 0.5); d.huvud.rotation.x = 0.3;          // huvudet lite framåt, blicken mot fotändan
    // ögonlocken (bara i filmen): hud över ögat uppifrån, med en mörk fransrad i nederkanten. Ögat i spelets gubbe går från y 0.095 till 0.125 (framsidan z 0.109),
    // locket hänger från ögats överkant och täcker det helt när det är slutet. Tunga lock i början, slutna när han dör.
    const mbDel = fn => { const b = new V.MB(); b.snow = 0; fn(b); const m = new THREE.Mesh(b.geometry(), V.Bygge.material(true)); m.receiveShadow = false; return m; };
    const lock = [-1, 1].map(s => {
      const g = new THREE.Group(); g.position.set(s * 0.044, 0.1265, 0.1108); d.huvud.add(g);
      const lid = mbDel(b => b.box(0, -0.031, 0, 0.031, 0.031, 0.005, '#e8bb95', { low: '#dcac86' })); g.add(lid);
      const frans = mbDel(b => b.box(0, -0.0025, 0.0006, 0.032, 0.005, 0.006, '#3a2a20')); g.add(frans);
      const satt = v => { lid.scale.y = Math.max(0.001, v); frans.position.y = -0.031 * v; frans.visible = v > 0.04; };
      satt(0.45); return { satt };
    });
    // täcket: platt över benen och snett upp över magen till bröstet, med lakanet vikt över kanten
    const tacke = new THREE.Group(), tk = new Klossar(); tk.add(1.24, 0.18, 1.05, TYG, 0, 0, 0); tk.add(0.2, 0.3, 1.05, TYG2, -0.62, -0.08, 0); tk.add(0.2, 0.3, 1.05, TYG2, 0.62, -0.08, 0);
    const tf = tk.mesh(); tf.position.set(BX, MT + 0.25, -0.2); tacke.add(tf);
    const tb = new Klossar(); tb.add(1.22, 0.16, 0.3, TYG, 0, 0, 0); tb.add(1.24, 0.17, 0.08, '#e6dfcc', 0, 0.01, -0.15); const tbm = tb.mesh(); const tp = H.clone().addScaledVector(upp, 0.06).addScaledVector(fram, 0.16); tbm.position.copy(tp); tbm.rotation.x = A; tacke.add(tbm);
    scene.add(tacke);
    // tjänaren står vid fönstret, i det kalla ljuset
    const tj = person('tjanare'); tj.position.set(-1.38, 0, -0.25); tj.rotation.y = 2.12; scene.add(tj); tj.userData.ansikte('sorg', 0.3); tj.userData.armV.rotation.x = tj.userData.armH.rotation.x = -0.25;
    const andas = a => { d.bal.scale.z = 1 + a * 0.06; tbm.position.copy(tp).addScaledVector(fram, a * 0.025); tf.scale.y = 1 + a * 0.05; };
    return { L, sv, hoft, lock, tj, flingor, andas, huvud: () => d.huvud.localToWorld(new THREE.Vector3(0, 0.3, 0)), ansiktet: () => d.huvud.localToWorld(new THREE.Vector3(0, 0.09, 0.05)), ljusPos: new THREE.Vector3(sx, sy + 0.37, sz), BX, MT };
  }

  async function vasteras() {
    // kortet på svart
    svartV = svartM = 1; kort('Västerås slott', 'Nyåret 1512'); vind(0.5); await vanta(3.4); kort(null); await vanta(0.9); if (hopp) return;
    // 1. Slottet i natten, sett från isen. Ett fönster lyser.
    let U = slottet(); musikVol(0.8, 4);
    kamera([-7, 1.5, 30], [1, 2.0, 21], [4, 8, -34], [6, 9, -34], 9.5, 40); svart(0, 2.4);
    await vanta(1.6); text('Sverige har ingen kung. Sedan 1504 styrs riket av riksföreståndaren Svante Nilsson.'); await vanta(6.4); if (hopp) return;
    text(''); await vanta(0.4);
    kamera([9.6, 2.6, -8], [8.9, 3.2, -13.5], [8.1, 10.0, -31], [8.1, 10.4, -31], 9, 30);
    await vanta(0.8); text('Danmarks kung Hans kräver Sveriges krona, åt sig själv eller åt sonen Kristian. Annars ska Sverige betala honom tribut, en skatt år efter år.'); await vanta(7.6); if (hopp) return;
    text(''); await vanta(0.6);
    svart(1, 1.1); await vanta(1.2); if (hopp) return;
    // 2. Kammaren. Han sitter halvt uppe i sängen, ljuset brinner.
    uppdat = []; const R = kammaren(); vind(0.1);
    let andF = 1, andA = 1, andT = 0, varv = 0;
    uppdat.push(dt => {
      const t = nu() / 1000; andT += dt * 1.3 * andF; const a = (1 - Math.cos(andT)) / 2 * andA; R.andas(a);
      const v = Math.floor(andT / (Math.PI * 2)); if (v !== varv) { varv = v; if (andA > 0.25) Ljud.andas(0.5 * andA); }
      sta(R.tj, t, 1.2);
    });
    const sk = skylt('Svante Nilsson', R.huvud);
    kamera([1.3, 1.62, 2.75], [0.98, 1.5, 1.9], [-0.45, 1.0, -0.9], [-0.3, 1.02, -0.98], 11, 40); svart(0, 1.5);
    await vanta(1.6); sk.visa(); await vanta(0.8);
    text('Folket vill inte ha någon av dem. Men kriget tär på riket, och rådets herrar har vänt sig mot Svante.'); await vanta(6.4); if (hopp) return;
    text(''); sk.gom(); await vanta(0.5);
    // 3. Nära: ansiktet i ljusets sken. Andetagen blir glesare och tystnar, ögonen sluts, huvudet sjunker.
    const af = R.ansiktet();
    kamera([af.x + 0.62, af.y + 0.4, af.z + 1.42], [af.x + 0.5, af.y + 0.33, af.z + 1.18], [af.x + 0.08, af.y + 0.02, af.z], [af.x + 0.06, af.y + 0.0, af.z], 12, 30);
    await vanta(0.4); text('Svante är sjuk. Vid nyåret ska han och rådet göra upp i Arboga.'); await vanta(5.0); if (hopp) return;
    text(''); await vanta(0.8); if (hopp) return;
    musikVol(0, 5);
    { let t = 0; const hd = R.sv.userData.huvud, d = R.sv.userData; uppdat.push(dt => { t += dt; andF = mix(1, 0.45, mjuk(klamp(t / 3.5, 0, 1))); andA = 1 - mjuk(klamp((t - 0.8) / 3.2, 0, 1));
      const f = mjuk(klamp((t - 3.4) / 1.6, 0, 1)); R.lock.forEach(l => l.satt(mix(0.45, 1, mjuk(klamp((t - 2.6) / 1.2, 0, 1))))); hd.rotation.z = 0.24 * f; hd.rotation.x = 0.3 + 0.14 * f; hd.rotation.y = 0.16 * f; if (t > 3) d.ansikte('sorg', 0.5 * (1 - f)); }); }
    await vanta(5.4); if (hopp) return;
    // 4. Ljuset bakom honom fladdrar och slocknar. Röken stiger i det kalla ljuset från fönstret.
    const lp = R.ljusPos;
    kamera([af.x - 0.62, af.y + 0.14, af.z + 0.93], [af.x - 0.58, af.y + 0.13, af.z + 0.86], [(af.x + lp.x) / 2 - 0.04, lp.y, (af.z + lp.z) / 2 - 0.04], [(af.x + lp.x) / 2 - 0.04, lp.y + 0.01, (af.z + lp.z) / 2 - 0.04], 6, 34);
    { let t = 0; uppdat.push(dt => { t += dt; R.L.fladder = mjuk(klamp((t - 0.6) / 1.0, 0, 1)) * (R.L.slocknar >= 0 ? 0 : 1); }); }
    await vanta(2.0); if (hopp) return;
    Ljud.blas(); R.L.slocknar = 0; { let t = 0; uppdat.push(dt => { t += dt; const f = mjuk(klamp(t / 2.5, 0, 1)); R.L.mane.intensity = mix(0.75, 0.95, f); R.L.hemi.intensity = mix(0.3, 0.36, f); R.L.fyll.intensity = 0.55 * f; }); }
    await vanta(3.6); if (hopp) return;
    // 5. Tjänaren böjer huvudet.
    const tjH = R.tj.userData.huvud.localToWorld(new THREE.Vector3(0, 0.05, 0));
    kamera([1.2, 1.42, 0.3], [1.0, 1.4, 0.22], [tjH.x + 0.25, tjH.y - 0.12, tjH.z - 0.1], [tjH.x + 0.25, tjH.y - 0.18, tjH.z - 0.1], 5.5, 28);
    { let t = 0; const d = R.tj.userData; uppdat.push(dt => { t += dt; const f = mjuk(klamp((t - 1.0) / 2.2, 0, 1)); d.kropp.rotation.x = 0.16 * f; d.huvud.rotation.x = 0.42 * f; d.armH.rotation.x = d.armV.rotation.x = -0.25 - 0.3 * f; d.ansikte('sorg', 0.3 + 0.6 * f); }); }
    await vanta(4.8); if (hopp) return;
    svart(1, 1.0); await vanta(1.1); if (hopp) return;
    // 6. Ute igen: fönstret är mörkt. En klocka i staden ringer.
    uppdat = []; U = slottet(); U.fonM.material.color.copy(lin('#161a26')); U.fonG.intensity = 0; U.fonS.visible = false; vind(0.55);
    kamera([8.9, 3.2, -13.5], [2, 1.9, 22], [8.1, 10.4, -31], [5, 8.5, -34], 10.5, 30); svart(0, 1.6);
    { let t = 0; uppdat.push(dt => { t += dt; cam.fov = mix(30, 40, mjuk(klamp(t / 10, 0, 1))); cam.updateProjectionMatrix(); }); }
    await vanta(1.4); for (let k = 0; k < 3; k++) { if (hopp) return; Ljud.klocka(98, 0.22); await vanta(2.6); }
    svart(1, 2.2); vind(0); await vanta(2.4);
  }

  // =====================================================================================================
  // Arboga, januari 1512
  // =====================================================================================================
  // SBL Sten Sture d.y. (34642): "Tvekampen mellan Svante Nilsson och riksrådet hade slutat med ett avtal om riksmöte i Arboga i jan 1512. Där samlades också rådet
  //   och valde efter dennes död raskt Erik Trolle till riksföreståndare." SBL Svante Nilsson (34641): rådsmajoriteten godtog 1507–09 kung Hans krav; SBL 34642: inför
  //   midsommarmötet 1512 slöt sig "en stor majoritet av rådet" samman för att "fullfölja avtalet med kung Hans". Därav raden "De flesta av dem vill ge kung Hans det han kräver".
  // Var i Arboga rådet satt och hur salen såg ut vet vi inte: staden, stenhuset, salen, den tomma stolen och herrarnas kläder är filmens bild och sägs aldrig i text.

  // ryttare: hästen går i skritt (vänster bak, vänster fram, höger bak, höger fram), mannen gungar med
  function rida(g, w) {
    const d = g.userData; d.hast.visible = true;
    const ph = [Math.PI / 2, Math.PI * 1.5, 0, Math.PI];
    for (let i = 0; i < 4; i++) d.hb[i].rotation.x = Math.sin(w + ph[i]) * 0.36;
    const gung = Math.abs(Math.sin(w)) * 0.012; d.hast.position.y = gung; d.hast.rotation.x = Math.sin(w * 2) * 0.012; d.svans.rotation.x = 0.35 + Math.sin(w * 0.7) * 0.06;
    d.kropp.position.set(0, 0.4 + gung, -0.04); d.kropp.rotation.set(0.04 + Math.sin(w * 2) * 0.015, 0, 0);
    d.benV.rotation.set(-0.5, 0, -0.5); d.benH.rotation.set(-0.5, 0, 0.5); d.armV.rotation.set(-0.95, 0, 0.22); d.armH.rotation.set(-0.95, 0, -0.22);
  }
  // sitter på en stol vid bordet: låren rakt fram under bordet, händerna på bordsskivan
  const SITT_Y = -0.09;
  function sitt(g) { const d = g.userData; d.kropp.position.y = SITT_Y; d.benV.rotation.set(-1.42, 0, 0.05); d.benH.rotation.set(-1.42, 0, -0.05); d.armV.rotation.set(-1.18, 0, 0.12); d.armH.rotation.set(-1.18, 0, -0.12); d.kropp.rotation.x = 0.05; }
  // vänder huvud (och lite av kroppen) mot en punkt i världen; f = hur mycket (0..1)
  function tittaMot(g, p, f, upp) {
    const d = g.userData; let a = Math.atan2(p.x - g.position.x, p.z - g.position.z) - g.rotation.y; while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2;
    d.huvud.rotation.y = klamp(a * 0.75, -1.15, 1.15) * f; d.kropp.rotation.y = klamp(a * 0.25, -0.38, 0.38) * f; d.huvud.rotation.x = -(upp || 0) * f;
  }

  // Staden i grått vinterljus: en gata med timmerhus, ett stenhus med trappgavel där rådet samlas, kyrkan i fonden
  function arbogaUte() {
    matFarg = matUte;
    scene = new THREE.Scene(); scene.background = himmel('#76808f', '#a2aab6', '#c6ccd4'); scene.fog = new THREE.Fog(lin('#c6ccd4'), 20, 95);
    scene.add(new THREE.HemisphereLight(lin('#e6ecf6'), lin('#6a6058'), 0.78));
    const sol = new THREE.DirectionalLight(lin('#f4efe6'), 0.42); sol.position.set(-22, 30, 18); sol.target.position.set(0, 0, -14); sol.castShadow = true;
    sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 120 }); sol.shadow.bias = -0.0008; scene.add(sol, sol.target);
    const mark = new THREE.PlaneGeometry(220, 220, 80, 80); mark.rotateX(-Math.PI / 2); const P = mark.attributes.position;
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), ut = klamp((Math.abs(x) - 14) / 10, 0, 1); P.setY(i, ut * (Math.sin(x * 0.11 + z * 0.05) * 1.2 + Math.sin(z * 0.09) * 0.8 + 1.2)); }
    mark.computeVertexNormals(); const markM = new THREE.Mesh(mark, mat('#e2e6ec')); markM.receiveShadow = true; scene.add(markM);
    const gata = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 140), mat('#bab4aa')); gata.rotation.x = -Math.PI / 2; gata.position.set(0, 0.012, -30); gata.receiveShadow = true; scene.add(gata);
    const K = new Klossar(), SNO = '#e9eef6';
    // spår i snön: hjulspår och hovspår, och snövallar längs gatan
    for (const x of [-0.75, 0.75]) K.add(0.22, 0.02, 120, '#9c958b', x, 0.02, -30);
    for (let k = 0; k < 60; k++) K.add(0.14, 0.015, 0.2, '#8f887e', (Math.random() - 0.5) * 1.6, 0.025, 20 - Math.random() * 90, 0, Math.random(), 0);
    for (const s of [-1, 1]) for (let k = 0; k < 26; k++) K.add(0.7 + Math.random() * 0.6, 0.1 + Math.random() * 0.1, 2.4 + Math.random() * 2.2, '#d8dde5', s * (3.0 + Math.random() * 0.35), 0.03, 16 - k * 4.2, (Math.random() - 0.5) * 0.06, (Math.random() - 0.5) * 0.3, s * 0.12);
    // timmerhusen: gavlarna mot gatan, timmerstockarna som mörka rader, små fönster
    const rok = [];
    const hus = (x, z, w, d, h, vagg, takF, lyser) => {
      const s = Math.sign(x), fram = x - s * w / 2, mork = '#' + lin(vagg).multiplyScalar(0.62).convertLinearToSRGB().getHexString();
      K.stall(w, h, d, vagg, x, -0.1, z);
      for (let y = 0.3; y < h - 0.1; y += 0.34) K.add(0.05, 0.06, d + 0.02, mork, fram - s * 0.01, y, z);
      for (const ez of [-d / 2, d / 2]) for (const ex of [-w / 2, w / 2]) K.add(0.22, h, 0.22, mork, x + ex, h / 2 - 0.1, z + ez);
      tak(K, x, h - 0.1, z, w, d, Math.min(3.4, d * 0.55), takF, true, vagg);
      const fy = h * 0.55; K.add(0.08, 0.55, 0.5, '#1c1a1e', fram - s * 0.02, fy, z - d * 0.2); K.add(0.08, 1.7, 0.95, '#2a2018', fram - s * 0.02, 0.85, z + d * 0.22);
      if (lyser) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.5, 0.45), new THREE.MeshBasicMaterial({ color: lin('#e0a050'), fog: true })); m.position.set(fram - s * 0.06, fy, z - d * 0.2); scene.add(m); }
      if (lyser || Math.random() < 0.4) { const kx = x + s * w * 0.15, ky = h - 0.1 + Math.min(3.4, d * 0.55) * 0.75; K.stall(0.5, 1.4, 0.5, '#5e5650', kx, ky - 0.5, z); rok.push(new THREE.Vector3(kx, ky + 0.9, z)); }
    };
    const F1 = ['#5f4836', '#54402f', '#664c38', '#4e3c2e'], T1 = ['#3a2c24', '#33271f', '#40302a'];
    const vanster = [[18, 5.5, 6], [11, 6, 5.5], [4, 5, 6.5], [-24, 6, 6], [-31, 5, 5], [-38, 6.5, 6]], hoger = [[19, 6, 6.5], [12, 5, 5], [5, 6.5, 6], [-2, 5.5, 5], [-9, 6, 6.5], [-17, 5, 5.5], [-24, 6.5, 6], [-32, 5.5, 5], [-39, 6, 6]];
    vanster.forEach(([z, d, w], i) => hus(-3.6 - w / 2, z, w, d, 3.2 + (i % 2) * 0.6, F1[i % 4], T1[i % 3], i === 2));
    hoger.forEach(([z, d, w], i) => hus(3.6 + w / 2, z, w, d, 3.0 + (i % 3) * 0.5, F1[(i + 1) % 4], T1[(i + 1) % 3], i === 1 || i === 4));
    // stenhuset med trappgavel mot gatan, dörren står öppen
    const SX = -3.7 - 4.5, SZ = -10, SW = 9, SD = 8, SH = 6.2, STEN = '#8c857c', STEN2 = '#6e675f';
    K.stall(SW, SH, SD, STEN, SX, -0.1, SZ);
    const fr = SX + SW / 2;
    for (let k = 0; k < 6; k++) { const f = k / 6, bw = SD * (1 - f) * 0.96, hh = 0.75; K.stall(1.0, hh, bw, STEN, SX + SW / 2 - 0.5, SH - 0.1 + k * hh, SZ); K.stall(1.04, 0.1, bw + 0.04, SNO, SX + SW / 2 - 0.5, SH - 0.1 + (k + 1) * hh, SZ); }
    const tak2 = Math.atan2(4.4, SD / 2); for (const s of [-1, 1]) { K.add(SW - 1.0, 0.2, Math.hypot(4.4, SD / 2) + 0.2, '#3a2c28', SX - 0.5, SH - 0.1 + 2.2, SZ + s * SD / 4, s * tak2, 0, 0); K.add(SW - 1.0, 0.1, Math.hypot(4.4, SD / 2), SNO, SX - 0.5, SH - 0.1 + 2.34, SZ + s * SD / 4 - s * 0.04, s * tak2, 0, 0); }
    for (const [y, dz] of [[1.6, -2.4], [1.6, 2.6], [4.2, -2.4], [4.2, 0.1], [4.2, 2.6], [7.0, 0.1]]) { K.add(0.1, 1.0, 0.6, '#1e1c20', fr + 0.02, y, SZ + dz); K.add(0.14, 0.1, 0.8, STEN2, fr + 0.04, y + 0.55, SZ + dz); }
    K.add(0.12, 2.2, 1.3, '#120e0c', fr + 0.02, 1.0, SZ); K.add(0.16, 0.16, 1.7, STEN2, fr + 0.05, 2.18, SZ);
    const dorr = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.0, 1.1), new THREE.MeshBasicMaterial({ color: lin('#5a3a1e'), fog: true })); dorr.position.set(fr + 0.06, 0.95, SZ); scene.add(dorr);
    const dorrS = new THREE.Sprite(new THREE.SpriteMaterial({ map: glodTex('rgba(255,190,110,0.55)', 'rgba(255,150,70,0.16)', 'rgba(255,140,60,0)'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: true }));
    dorrS.scale.set(3.4, 3.4, 1); dorrS.position.set(fr + 0.4, 1.1, SZ); scene.add(dorrS);
    const dorrL = new THREE.PointLight(lin('#ffb060'), 0.6, 6, 2); dorrL.position.set(fr + 1.0, 1.3, SZ); scene.add(dorrL);
    // kyrkan i fonden: långhus tvärs över gatans slut och ett högt torn med spira
    const KZ = -62; K.stall(26, 10, 11, '#8a8279', 0, -0.1, KZ - 6); tak(K, 0, 9.9, KZ - 6, 26, 11, 6, '#3a2e2c', true, '#8a8279');
    K.stall(7, 24, 7, '#867e75', 0, -0.1, KZ); K.stall(7.2, 0.14, 7.2, SNO, 0, 23.9, KZ);
    const spir = new THREE.Mesh(new THREE.ConeGeometry(5.0, 14, 4), mat('#2e2a2c')); spir.position.set(0, 23.9 + 7, KZ); spir.rotation.y = Math.PI / 4; spir.castShadow = true; scene.add(spir);
    for (const y of [15, 19.5]) K.add(0.9, 2.0, 0.12, '#1e1c20', 0, y, KZ + 3.52);
    // granar och snötäckta gärdesgårdar längs vägen in till staden
    [[-16, 24, 8], [-20, 30, 10], [16, 26, 9], [22, 32, 11], [-26, 8, 9], [27, 6, 10], [-30, -20, 12], [30, -26, 11]].forEach(([x, z, h]) => gran(K, x, z, h));
    scene.add(K.mesh());
    // röken från skorstenarna
    const rokT = glodTex('rgba(255,255,255,0.8)', 'rgba(255,255,255,0.3)', 'rgba(255,255,255,0)'), rokar = [];
    rok.forEach(p => { for (let k = 0; k < 6; k++) { const r = new THREE.Sprite(new THREE.SpriteMaterial({ map: rokT, color: lin('#a8aab0'), transparent: true, opacity: 0, depthWrite: false })); scene.add(r); rokar.push({ r, p, t: k * 1.1 }); } });
    uppdat.push(dt => { for (const q of rokar) { q.t = (q.t + dt) % 6.6; const a = q.t; q.r.position.set(q.p.x + a * 0.5 + Math.sin(a * 1.3) * 0.2, q.p.y + a * 0.55, q.p.z + Math.cos(a) * 0.15); q.r.scale.setScalar(0.5 + a * 0.45); q.r.material.opacity = 0.3 * Math.min(1, a * 2) * (1 - a / 6.6); } });
    const flingor = sno(1800, [0, 0, -8], [40, 22, 56], { v: 0.9, vind: 0.35, size: 0.11 }, '#f6f8fc');
    return { dorrP: new THREE.Vector3(fr, 0, SZ), flingor };
  }

  // Salen: ett långt bord med grönt kläde, herrarna och två biskopar på stolar längs sidorna, en tom stol vid bordets ände.
  // Dagsljus genom fönstren till vänster, elden i spisen till höger och två ljus på bordet.
  function arbogaSal() {
    matFarg = matInne; const mi = c => new THREE.MeshToonMaterial({ color: lin(c), gradientMap: gradInne });
    scene = new THREE.Scene(); scene.background = new THREE.Color(lin('#06070a')); scene.fog = null;
    const hemi = new THREE.HemisphereLight(lin('#9aa6c8'), lin('#2a2018'), 0.36); scene.add(hemi);
    const K = new Klossar(), VAGG = '#b3a894', VAGG2 = '#a39884', TRA = '#5e4128', TRA2 = '#4a321e', STEN = '#6e665c', STEN2 = '#5e574e';
    const XV = 3.4, Z0 = -4.4, Z1 = 4.6, HT = 4.3;
    // golvet: stenplattor
    for (let i = -4; i < 4; i++) for (let j = -6; j < 6; j++) K.add(0.84, 0.06, 0.84, (i + j) % 2 ? STEN : STEN2, i * 0.85 + 0.425, -0.03, j * 0.85 + 0.425);
    // bakväggen med en bonad, högerväggen med spisen, vänsterväggen med två fönster
    K.add(XV * 2 + 0.4, HT, 0.4, VAGG, 0, HT / 2, Z0 - 0.2);
    // bonaden: en grön lövverksbonad med röd bård, blommor och blad i små klossar
    K.add(2.6, 1.8, 0.05, '#6a2228', 0, 2.35, Z0 + 0.03); K.add(2.36, 1.56, 0.055, '#2e4636', 0, 2.35, Z0 + 0.035);
    { const BF = ['#8a6a30', '#7a2a24', '#c9b48a', '#4e6a3e', '#a8843a']; let n = 0; for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) { const x = -1.04 + i * 0.26 + (j % 2) * 0.13, y = 1.72 + j * 0.25; if (x > 1.1) continue; K.add(0.1, 0.1, 0.06, BF[(n++ * 7 + j) % 5], x, y, Z0 + 0.04, 0, 0, 0.78); } }
    for (const y of [1.5, 3.2]) K.add(2.6, 0.06, 0.06, '#9a7a3a', 0, y, Z0 + 0.05);
    K.add(0.4, HT, Z1 - Z0, VAGG2, XV + 0.2, HT / 2, (Z0 + Z1) / 2); K.add(XV * 2 + 0.4, HT, 0.4, VAGG, 0, HT / 2, Z1 + 0.2);
    const FON = [-2.0, 1.4], FW = 0.9, FY0 = 1.25, FY1 = 3.1;
    let zz = Z0; for (const fz of FON) { K.add(0.5, HT, fz - FW / 2 - zz, VAGG2, -XV - 0.25, HT / 2, (zz + fz - FW / 2) / 2); K.add(0.5, FY0, FW, VAGG2, -XV - 0.25, FY0 / 2, fz); K.add(0.5, HT - FY1, FW, VAGG2, -XV - 0.25, (HT + FY1) / 2, fz); zz = fz + FW / 2; }
    K.add(0.5, HT, Z1 - zz, VAGG2, -XV - 0.25, HT / 2, (zz + Z1) / 2);
    for (const fz of FON) { K.add(0.55, 0.06, FW + 0.1, '#8a8072', -XV - 0.2, FY0 + 0.03, fz); for (let k = -1; k <= 1; k++) K.add(0.04, FY1 - FY0, 0.03, '#221c18', -XV - 0.12, (FY0 + FY1) / 2, fz + k * FW / 2.4); for (let k = 1; k <= 4; k++) K.add(0.04, 0.03, FW, '#221c18', -XV - 0.12, FY0 + k * (FY1 - FY0) / 5, fz); }
    // taket och bjälkarna
    K.add(XV * 2 + 0.8, 0.2, Z1 - Z0 + 0.4, '#2e2216', 0, HT + 0.1, (Z0 + Z1) / 2); for (let k = -3; k <= 4; k++) K.add(XV * 2, 0.28, 0.3, '#3e2c1a', 0, HT - 0.14, k * 1.15 - 0.3);
    // spisen i högerväggen
    const SPZ = 0.2; K.add(0.7, 0.2, 2.0, STEN2, XV - 0.35, 1.45, SPZ); K.add(0.5, 2.8, 1.7, STEN, XV - 0.15, 2.9, SPZ); K.add(0.6, 1.45, 0.2, STEN, XV - 0.3, 0.72, SPZ - 0.9); K.add(0.6, 1.45, 0.2, STEN, XV - 0.3, 0.72, SPZ + 0.9);
    K.add(0.1, 1.3, 1.6, '#16100c', XV - 0.02, 0.65, SPZ); for (let k = 0; k < 3; k++) K.add(0.12, 0.12, 0.8, '#3a2618', XV - 0.4, 0.08 + k * 0.05, SPZ - 0.2 + k * 0.2, 0, 0.4 - k * 0.4, 0);
    // bordet med grönt kläde, papper, sigill och bläckhorn
    const BZ0 = -2.7, BZ1 = 1.7, BL = BZ1 - BZ0, BM = (BZ0 + BZ1) / 2, BB = 1.1, BH = 0.76;
    K.add(BB + 0.06, 0.3, BL + 0.06, '#2e4a36', 0, BH - 0.15, BM); K.add(BB + 0.04, 0.02, BL + 0.04, '#365640', 0, BH + 0.01, BM);
    for (const [x, z, r] of [[-0.3, -1.2, 0.2], [0.28, -0.9, -0.15], [-0.25, 0.1, 0.4], [0.3, 0.3, 0.1], [0.05, -2.2, 0]]) K.add(0.24, 0.012, 0.32, '#e6dcc0', x, BH + 0.03, z, 0, r, 0);
    K.add(0.06, 0.05, 0.06, '#1a1612', 0.12, BH + 0.045, -2.3); K.add(0.05, 0.015, 0.05, '#8a1f1a', -0.02, BH + 0.03, -2.1);
    // stolarna: en vid varje plats, och den tomma högstolen vid bordets ände
    const stol = (x, z, ry, hog) => { const S = new Klossar(), b = hog ? 0.62 : 0.46;
      S.add(b, 0.06, b, TRA, 0, 0.47, 0); for (const sx of [-1, 1]) for (const sz of [-1, 1]) S.add(0.06, 0.47, 0.06, TRA2, sx * (b / 2 - 0.04), 0.235, sz * (b / 2 - 0.04));
      S.add(b, hog ? 1.35 : 0.5, 0.06, TRA2, 0, 0.5 + (hog ? 0.675 : 0.25), -b / 2 + 0.03);
      if (hog) { S.add(b - 0.1, 0.06, b - 0.1, '#7a2228', 0, 0.53, 0.02); S.add(b - 0.12, 0.9, 0.04, '#6a1e24', 0, 1.05, -b / 2 + 0.07); for (const sx of [-1, 1]) { S.add(0.06, 0.26, b, TRA2, sx * (b / 2 - 0.03), 0.66, 0); S.add(0.08, 0.1, 0.08, '#b8963c', sx * (b / 2 - 0.03), 1.84, -b / 2 + 0.03); } }
      const m = S.mesh(); m.position.set(x, 0, z); m.rotation.y = ry; scene.add(m); return m; };
    const tom = stol(0, BZ0 - 0.5, 0, true);
    // platserna: vänster sida ser åt +x, höger åt -x. Erik Trolle sitter på höger sida, näst närmast den tomma stolen.
    const SXP = 0.95, platser = [['biskop1', -1, -2.0], ['herre1', -1, -1.0], ['herre2', -1, 0.0], ['herre3', -1, 1.0], ['biskop2', 1, -2.0], ['eriktrolle', 1, -1.0], ['herre4', 1, 0.0], ['herre5', 1, 1.0]];
    const folk = {}, stolar = {};
    platser.forEach(([namn, s, z], i) => {
      const ry = s < 0 ? Math.PI / 2 : -Math.PI / 2;
      stolar[namn] = stol(s * (SXP + 0.06), z, ry, false);
      const g = person(namn); g.position.set(s * SXP, 0, z); g.rotation.y = ry; sitt(g); scene.add(g); g.userData.fas = i * 1.7; g.userData.ansikte('lugn'); folk[namn] = g;
    });
    // ljusen på bordet
    const lagor = [], lagaM = new THREE.MeshBasicMaterial({ color: lin('#ffe0a0'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    const glodT = glodTex('rgba(255,214,150,0.9)', 'rgba(255,170,80,0.3)', 'rgba(255,140,60,0)');
    for (const z of [-1.55, 0.55]) {
      const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.08, 0.2, 8), mi('#c9a648')); stake.position.set(0, BH + 0.12, z); scene.add(stake);
      const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.22, 8), mi('#eee8d8')); stump.position.set(0, BH + 0.33, z); scene.add(stump);
      const laga = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.08, 6), lagaM); laga.position.set(0, BH + 0.48, z); scene.add(laga);
      const glod = new THREE.Sprite(new THREE.SpriteMaterial({ map: glodT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); glod.scale.set(0.4, 0.4, 1); glod.position.copy(laga.position); scene.add(glod);
      const l = new THREE.PointLight(lin('#ffc88c'), 0.55, 4.5, 2); l.position.set(0, BH + 0.56, z); scene.add(l); lagor.push({ laga, l, glod, f: Math.random() * 6 });
    }
    // elden i spisen
    const eldM = new THREE.MeshBasicMaterial({ color: lin('#ffb050'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), eld = [];
    for (let k = 0; k < 7; k++) { const e = new THREE.Mesh(new THREE.ConeGeometry(0.09 + Math.random() * 0.06, 0.5 + Math.random() * 0.3, 5), eldM); e.position.set(XV - 0.38 + (Math.random() - 0.5) * 0.14, 0.4, SPZ + (k - 3) * 0.12); scene.add(e); eld.push({ e, f: Math.random() * 6 }); }
    const eldS = new THREE.Sprite(new THREE.SpriteMaterial({ map: glodTex('rgba(255,190,100,0.8)', 'rgba(255,140,60,0.25)', 'rgba(255,120,40,0)'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    eldS.scale.set(2.2, 2.0, 1); eldS.position.set(XV - 0.5, 0.6, SPZ); scene.add(eldS);
    const eldL = new THREE.PointLight(lin('#ffa860'), 1.25, 9, 1.6); eldL.position.set(XV - 0.9, 0.9, SPZ); eldL.castShadow = true; eldL.shadow.mapSize.set(1024, 1024); eldL.shadow.bias = -0.004; eldL.shadow.normalBias = 0.03; scene.add(eldL);
    // dagsljuset utanför fönstren, och ljuset in över bordet
    for (const fz of FON) {
      const ute = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.2), new THREE.MeshBasicMaterial({ color: lin('#c9d3e4') })); ute.position.set(-XV - 0.55, (FY0 + FY1) / 2, fz); ute.rotation.y = Math.PI / 2; scene.add(ute);
      const sp = new THREE.SpotLight(lin('#c4d0ea'), 0.85, 14, 0.62, 0.55, 1.1); sp.position.set(-XV - 1.6, 3.6, fz + 0.3); sp.target.position.set(0.6, 0.6, fz); sp.castShadow = true; sp.shadow.mapSize.set(1536, 1536); sp.shadow.bias = -0.002; sp.shadow.normalBias = 0.04; scene.add(sp, sp.target);
    }
    const fyll = new THREE.PointLight(lin('#c8a888'), 0.35, 10, 1); fyll.position.set(0.4, 2.6, 3.4); scene.add(fyll);
    scene.add(K.mesh());
    uppdat.push(dt => {
      const t = nu() / 1000;
      for (const q of lagor) { const fl = 0.9 + 0.06 * Math.sin(t * 12.7 + q.f) + 0.04 * Math.sin(t * 21.3 + q.f); q.l.intensity = 0.55 * fl; q.laga.scale.y = 0.8 + 0.3 * fl; q.glod.material.opacity = fl; }
      const ef = 0.85 + 0.1 * Math.sin(t * 7.3) + 0.07 * Math.sin(t * 13.1 + 1) + 0.05 * Math.sin(t * 3.1); eldL.intensity = 1.25 * ef; eldS.material.opacity = ef;
      for (const q of eld) { q.e.scale.y = 0.7 + 0.35 * Math.sin(t * (6 + q.f) + q.f) * 0.5 + 0.3 * ef; q.e.rotation.z = Math.sin(t * 5 + q.f) * 0.12; }
      for (const n in folk) if (!folk[n].userData.fri) { const d = folk[n].userData; d.bal.scale.z = 1 + Math.sin(t * 1.5 + d.fas) * 0.012; }
    });
    return { folk, stolar, tom, huvud: g => () => g.userData.huvud.localToWorld(new THREE.Vector3(0, 0.3, 0)), BH, SXP };
  }

  async function arboga() {
    svartV = svartM = 1; uppdat = []; skyltar.forEach(s => s.e.remove()); skyltar = [];
    kort('Arboga', 'Januari 1512'); vind(0.35); musikVol(0.55, 3); await vanta(3.4); kort(null); await vanta(0.9); if (hopp) return;
    // 1. Gatan i snön. Tre ryttare kommer mot stenhuset där rådet samlas.
    const U = arbogaUte(); const ryttare = [['herre1', -0.6, -16.5], ['biskop1', 0.75, -19.2], ['herre3', -0.3, -22.0]].map(([n, x, z], i) => { const g = person(n); g.position.set(x, 0, z); scene.add(g); return { g, z, w: i * 2.1, steg: 0 }; });
    uppdat.push(dt => { for (const r of ryttare) { r.z += dt * 1.25; r.g.position.z = r.z; const w0 = r.w; r.w += dt * 1.25 / 1.5 * Math.PI * 2; if (Math.floor(r.w / Math.PI) !== Math.floor(w0 / Math.PI)) Ljud.hov(klamp(1 - (r.z + 8) / -40, 0.15, 1)); rida(r.g, r.w); } });
    const sv = new THREE.Vector3(-4.5, 0, -10); uppdat.push(() => tittaMot(ryttare[0].g, sv, 0.6));
    kamera([2.5, 2.05, 0.4], [2.1, 2.15, 3.6], [-0.5, 2.0, -15], [-0.9, 1.95, -8], 10, 34); svart(0, 2.2);
    await vanta(1.8); text('Svante är död. Rådets herrar samlas ändå i Arboga.'); await vanta(6.2); if (hopp) return;
    text(''); await vanta(0.6); svart(1, 1.1); await vanta(1.2); if (hopp) return;
    // 2. Salen: längs bordet mot den tomma stolen.
    uppdat = []; const R = arbogaSal(); vind(0.04);
    kamera([0.35, 1.72, 4.1], [0.2, 1.55, 2.7], [0, 1.0, -3.2], [0, 1.05, -3.2], 10, 38); svart(0, 1.4);
    await vanta(1.6); text('De flesta av dem vill ge kung Hans det han kräver.'); await vanta(6.0); if (hopp) return;
    text(''); await vanta(0.6);
    // 3. Erik Trolle reser sig. De andra vänder sig mot honom.
    const T = R.folk.eriktrolle, Td = T.userData, sT = R.stolar.eriktrolle, sX0 = sT.position.x; Td.fri = true;
    const tH = () => Td.huvud.localToWorld(new THREE.Vector3(0, 0.1, 0));
    kamera([-3.0, 2.06, -0.5], [-2.9, 2.0, -0.6], [1.0, 1.36, -1.0], [1.05, 1.56, -1.0], 8, 26);
    const sk = skylt('Erik Trolle', R.huvud(T));
    await vanta(0.6); text('Utan att vänta väljer de Erik Trolle till riksföreståndare.');
    { let t = 0; uppdat.push(dt => { t += dt;
      const f = mjuk(klamp((t - 0.6) / 1.8, 0, 1)), lut = Math.sin(Math.PI * klamp((t - 0.6) / 1.8, 0, 1)) * 0.28;
      Td.kropp.position.y = mix(SITT_Y, 0.02, f); Td.benV.rotation.x = Td.benH.rotation.x = mix(-1.42, 0, f); Td.kropp.rotation.x = 0.05 + lut;
      Td.armV.rotation.x = Td.armH.rotation.x = mix(-1.18, -0.12, mjuk(klamp((t - 0.9) / 1.6, 0, 1)));
      T.position.x = mix(R.SXP, R.SXP + 0.14, f); sT.position.x = sX0 + 0.42 * mjuk(klamp((t - 0.4) / 0.9, 0, 1));
      if (t > 0.5 && !sT.userData.ljud) { sT.userData.ljud = 1; Ljud.skrap(); }
      const p = tH(); let k = 0; for (const n in R.folk) { if (n === 'eriktrolle') continue; tittaMot(R.folk[n], p, mjuk(klamp((t - 1.0 - (k++ % 4) * 0.18) / 1.3, 0, 1)), 0.18); }
      Td.huvud.rotation.y = 0.25 * mjuk(klamp((t - 2.6) / 1.5, 0, 1)); Td.huvud.rotation.x = -0.05; }); }
    await vanta(2.6); sk.visa(); await vanta(3.6); if (hopp) return;
    text(''); await vanta(0.5);
    // 4. Han står. Samma bild längs bordet som förut, men nu ser alla på honom, bredvid den tomma stolen.
    kamera([-0.75, 2.4, 3.4], [-0.68, 2.33, 3.1], [0.5, 1.15, -1.5], [0.5, 1.18, -1.5], 5, 38);
    await vanta(4.0); sk.gom(); svart(1, 1.6); vind(0); await vanta(1.8);
  }

  // =====================================================================================================
  // Stockholm, vintern 1512
  // =====================================================================================================
  // SBL Sten Sture d.y. (34642): född "omkring 1492" (1492 eller 1493; SBL kallar honom "den 20-årige" 1512), med på "en svensk-lybsk sjöexpedition mot Danmark 1510",
  //   och "vid årsskiftet 1510–11 deltog S tillsammans med fadern i försvaret av Västergötland mot danska angrepp". Före mars 1512 heter han Svantesson, därför skylten "Sten, Svantes son".
  // Var Sten var just den här vintern säger källorna inte (han begärde lejd för att komma till mötet i Arboga): bilden visar honom i Stockholm, där spelet börjar, utan datum.
  // Stadens utseende (muren, slottet med det höga tornet, Storkyrkans spira, gavelhusen, skeppen i isen) är filmens bild, fritt efter Vädersolstavlans stad.
  function stockholm() {
    matFarg = matUte;
    scene = new THREE.Scene(); scene.background = himmel('#0a1024', '#2a3458', '#b0784e'); scene.fog = new THREE.Fog(lin('#4a4a62'), 30, 170);
    scene.add(new THREE.HemisphereLight(lin('#8a98c8'), lin('#1a1c28'), 0.55));
    const kvall = new THREE.DirectionalLight(lin('#f0b080'), 0.32); kvall.position.set(-40, 14, -90); kvall.target.position.set(0, 0, 0); scene.add(kvall, kvall.target);
    const mane = new THREE.DirectionalLight(lin('#9fb0e0'), 0.3); mane.position.set(30, 40, 40); mane.target.position.set(0, 0, -40); mane.castShadow = true;
    mane.shadow.mapSize.set(2048, 2048); Object.assign(mane.shadow.camera, { left: -70, right: 70, top: 70, bottom: -70, near: 1, far: 200 }); mane.shadow.bias = -0.0008; scene.add(mane, mane.target);
    // isen och holmen: marken stiger från stranden upp mot kyrkan mitt på holmen
    const mark = new THREE.PlaneGeometry(400, 400, 120, 120); mark.rotateX(-Math.PI / 2); const P = mark.attributes.position;
    const holme = (x, z) => { const d = Math.hypot((x - 2) / 48, (z + 62) / 30); return d < 1 ? (1 - d * d) * 9 + 0.6 : Math.max(0, 1.4 - (d - 1) * 8) * 0.4; };
    for (let i = 0; i < P.count; i++) P.setY(i, holme(P.getX(i), P.getZ(i)) - 0.05);
    mark.computeVertexNormals(); const markM = new THREE.Mesh(mark, mat('#aeb9cf')); markM.receiveShadow = true; scene.add(markM);
    const is = new THREE.Mesh(new THREE.PlaneGeometry(400, 130), mat('#56627e')); is.rotation.x = -Math.PI / 2; is.position.set(0, 0.012, 32); is.receiveShadow = true; scene.add(is);
    const K = new Klossar(), SNO = '#e2e8f2', MORK = '#121620';
    for (let k = 0; k < 56; k++) { const x = (Math.random() - 0.5) * 120, z = 92 - Math.random() * 118; K.add(2 + Math.random() * 6, 0.06 + Math.random() * 0.08, 0.5 + Math.random() * 1.6, '#b0bbd0', x, 0.04, z, 0, Math.random() * 3, 0); }
    for (let k = 0; k < 40; k++) { const x = (Math.random() - 0.5) * 90, z = 90 - Math.random() * 108; K.add(3 + Math.random() * 7, 0.02, 0.05, '#36425a', x, 0.03, z, 0, Math.random() * 3, 0); }
    // muren längs stranden med runda torn
    const MZ = -29, STEN = '#7a746e', STEN2 = '#615b56';
    K.stall(84, 5.5, 1.6, STEN, 0, -0.2, MZ); for (let k = -20; k <= 20; k++) K.stall(1.0, 0.7, 1.7, STEN2, k * 2.05, 5.3, MZ);
    K.stall(84, 0.12, 1.6, SNO, 0, 5.3, MZ);
    for (const x of [-38, -18, 4, 22]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.4, 9, 10), mat(STEN)); t.position.set(x, 4.3, MZ); t.castShadow = t.receiveShadow = true; scene.add(t); const tk = new THREE.Mesh(new THREE.ConeGeometry(2.8, 4, 10), mat('#3a2e2c')); tk.position.set(x, 10.8, MZ); tk.castShadow = true; scene.add(tk); }
    K.stall(3.4, 4.6, 1.8, MORK, -8, -0.2, MZ + 0.05);
    // husen på holmen: gavlar mot vattnet, tegel och puts, mörka tak med snö, fönster som lyser
    const lampor = [], FARG = ['#8a5a44', '#9a6a4e', '#b8a88e', '#a89478', '#7a4e3c', '#c4b496'];
    let n = 0;
    for (let r = 0; r < 5; r++) for (let k = 0; k < 13; k++) {
      const x = -36 + k * 5.6 + (r % 2) * 2.8 + Math.sin(k * 3.1 + r) * 0.8, z = -34 - r * 6.2, y0 = holme(x, z) - 0.6, w = 3.8 + (k + r) % 3 * 0.7, h = 5 + ((k * 7 + r * 3) % 4) * 1.1, d = 5;
      if (x > 14) continue;
      const f = FARG[(k * 5 + r * 3) % FARG.length]; K.stall(w, h + 0.6, d, f, x, y0, z);
      const gav = Math.min(3.8, w * 0.75); for (let s = 0; s < 4; s++) { const bw = w * (1 - s / 4) * 0.98; K.stall(bw, gav / 4, 0.3, f, x, y0 + 0.6 + h + s * gav / 4, z + d / 2 - 0.15); }
      const lut = Math.atan2(gav, w / 2), L = Math.hypot(gav, w / 2); for (const s of [-1, 1]) { K.add(L + 0.1, 0.16, d - 0.1, '#2e2624', x + s * w / 4, y0 + 0.6 + h + gav / 2, z - 0.1, 0, 0, -s * lut); K.add(L, 0.08, d - 0.2, SNO, x + s * w / 4 - s * 0.03, y0 + 0.6 + h + gav / 2 + 0.12, z - 0.1, 0, 0, -s * lut); }
      for (const fy of [2.2, 4.4]) for (const fx of [-w / 4, w / 4]) { if (fy + 1 > h) continue; const lyser = ((n++ * 37) % 9) < 3; if (lyser) lampor.push(new THREE.Vector3(x + fx, y0 + 0.6 + fy, z + d / 2 + 0.03)); else K.add(0.5, 0.75, 0.06, MORK, x + fx, y0 + 0.6 + fy, z + d / 2 + 0.02); }
    }
    const lampM = new THREE.MeshBasicMaterial({ color: lin('#ffc070'), fog: true }), lampG = new THREE.BoxGeometry(0.5, 0.75, 0.06);
    const lampI = new THREE.InstancedMesh(lampG, lampM, lampor.length); lampor.forEach((p, i) => { _m.makeTranslation(p.x, p.y, p.z); lampI.setMatrixAt(i, _m); }); scene.add(lampI);
    // Storkyrkan mitt på holmen: långhus och ett högt torn med spira
    const KY = holme(-4, -62) - 0.6; K.stall(9, 12, 22, '#8a5a48', -4, KY, -66); tak(K, -4, KY + 12, -66, 9, 22, 0.1, '#2e2624', false);
    for (const s of [-1, 1]) K.add(9.4, 0.2, Math.hypot(5, 11) + 0.3, '#2e2624', -4 + s * 2.3, KY + 14.5, -66, 0, 0, -s * Math.atan2(5, 4.5));
    K.stall(6.5, 20, 6.5, '#8e6050', -4, KY, -53); const sp1 = new THREE.Mesh(new THREE.ConeGeometry(4.4, 14, 4), mat('#2a2628')); sp1.position.set(-4, KY + 20 + 7, -53); sp1.rotation.y = Math.PI / 4; sp1.castShadow = true; scene.add(sp1);
    for (const y of [10, 15]) K.add(0.8, 2.2, 0.12, MORK, -4, KY + y, -49.7);
    // slottet på holmens norra sida: borgen med det höga tornet, och en liten lysande glugg högt upp
    const BX = 28, BZ = -44, BY = holme(BX, BZ) - 0.8;
    K.stall(26, 11, 16, '#7e7872', BX, -0.3, BZ); tak(K, BX, 10.7, BZ, 26, 16, 5, '#30282a', true, '#7e7872');
    for (let k = -5; k <= 5; k++) K.stall(1.2, 0.8, 1.2, STEN2, BX + k * 2.4, 10.7, BZ + 8.1);
    K.stall(8, 24, 8, '#847e78', BX - 4, -0.3, BZ + 2); const sp2 = new THREE.Mesh(new THREE.ConeGeometry(6, 11, 4), mat('#2a2628')); sp2.position.set(BX - 4, 23.7 + 5.5, BZ + 2); sp2.rotation.y = Math.PI / 4; sp2.castShadow = true; scene.add(sp2);
    for (const [y, dx] of [[12, -1.5], [16, 1.5], [19.5, -1.5]]) K.add(0.6, 1.4, 0.12, MORK, BX - 4 + dx, y, BZ + 6.05);
    const glugg = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.3, 0.1), new THREE.MeshBasicMaterial({ color: lin('#ffc070'), fog: true })); glugg.position.set(BX - 4, 21.5, BZ + 6.1); scene.add(glugg);
    // skeppen som har frusit fast vid stranden
    for (const [x, z, ry] of [[-26, -21, 0.15], [-14, -19.5, -0.1]]) { const S = new Klossar(); S.add(9, 1.8, 3, '#3e2c20', 0, 1.0, 0); S.add(2.4, 1.4, 3.1, '#4a3424', 3.6, 2.4, 0); S.add(2.0, 1.0, 3.1, '#4a3424', -3.8, 2.1, 0); S.add(0.3, 13, 0.3, '#3a2a1c', 0.4, 7.6, 0); S.add(0.2, 0.2, 6, '#3a2a1c', 0.4, 11.5, 0); S.add(9.2, 0.12, 3.1, SNO, 0, 1.95, 0); const m = S.mesh(); m.position.set(x, 0, z); m.rotation.y = ry; scene.add(m); }
    [[-60, -20, 10], [-66, -10, 12], [62, -16, 11], [70, -6, 9]].forEach(([x, z, h]) => gran(K, x, z, h));
    scene.add(K.mesh());
    // röken från staden
    const rokT = glodTex('rgba(255,255,255,0.8)', 'rgba(255,255,255,0.3)', 'rgba(255,255,255,0)'), rokar = [];
    [[-20, 14, -40], [-6, 15, -46], [8, 16, -41], [-28, 15, -52], [2, 17, -58]].forEach(([x, y, z]) => { for (let k = 0; k < 5; k++) { const r = new THREE.Sprite(new THREE.SpriteMaterial({ map: rokT, color: lin('#6a6a80'), transparent: true, opacity: 0, depthWrite: false })); scene.add(r); rokar.push({ r, p: new THREE.Vector3(x, y, z), t: k * 1.5 }); } });
    uppdat.push(dt => { for (const q of rokar) { q.t = (q.t + dt) % 7.5; const a = q.t; q.r.position.set(q.p.x + a * 0.9, q.p.y + a * 0.9, q.p.z); q.r.scale.setScalar(1.2 + a * 0.9); q.r.material.opacity = 0.22 * Math.min(1, a * 2) * (1 - a / 7.5); } });
    const flingor = sno(2600, [0, 0, 60], [60, 30, 50], { v: 1.3, vind: 1.2, size: 0.13 }, '#d8e0f0');
    return { flingor };
  }

  // går: ben och armar i takt, kroppen gungar lite
  function ga(g, w, f) { const d = g.userData, s = Math.sin(w); d.kropp.position.set(0, 0.02 + Math.abs(s) * 0.02 * f, 0); d.kropp.rotation.set(0.06 * f, 0, 0); d.benV.rotation.set(s * 0.5 * f, 0, 0); d.benH.rotation.set(-s * 0.5 * f, 0, 0); d.armV.rotation.set(-s * 0.4 * f, 0, 0.1); d.armH.rotation.set(s * 0.4 * f, 0, -0.1); }

  async function stockholmScen() {
    svartV = svartM = 1; uppdat = []; skyltar.forEach(s => s.e.remove()); skyltar = [];
    kort('Stockholm', 'Vintern 1512'); vind(0.55); musikVol(0.8, 3); await vanta(3.4); kort(null); await vanta(0.9); if (hopp) return;
    stockholm();
    // Sten står ensam på isen och ser mot staden.
    const S = person('sten'), Sd = S.userData; S.position.set(-3.0, 0, 62); S.rotation.y = Math.PI + 0.04; scene.add(S); Sd.ansikte('arg', 0.25);
    let gar = 0, w = 0; uppdat.push(dt => { const t = nu() / 1000; if (gar > 0) { w += dt * 5.2; S.position.x += Math.sin(S.rotation.y) * 1.15 * dt * gar; S.position.z += Math.cos(S.rotation.y) * 1.15 * dt * gar; ga(S, w, gar); } else { sta(S, t, 0); Sd.armV.rotation.set(0.04, 0, 0.1); Sd.armH.rotation.set(0.04, 0, -0.1); } });
    const sH = () => Sd.huvud.localToWorld(new THREE.Vector3(0, 0.3, 0));
    // 1. Bakom honom: staden på andra sidan isen, ljusen tänds i fönstren.
    kamera([-1.6, 1.15, 65.4], [-1.85, 1.2, 64.6], [-3.3, 9, -40], [-3.4, 9.3, -40], 11, 38); svart(0, 2.2);
    const sk = skylt('Sten, Svantes son', sH);
    await vanta(1.8); sk.visa(); await vanta(0.6);
    text('Sten är bara omkring tjugo år, men han har redan varit med i kriget mot danskarna, till sjöss och i Västergötland.'); await vanta(7.4); if (hopp) return;
    text(''); sk.gom(); await vanta(0.4);
    // 2. Hans ansikte i snöyran.
    const af = Sd.huvud.localToWorld(new THREE.Vector3(0, 0.09, 0.05));
    kamera([af.x - 1.25, af.y + 0.02, af.z - 1.85], [af.x - 1.1, af.y, af.z - 1.6], [af.x, af.y - 0.12, af.z], [af.x, af.y - 0.1, af.z], 6, 30);
    { let t = 0; uppdat.push(dt => { t += dt; Sd.huvud.rotation.x = -0.06 * mjuk(klamp((t - 1) / 2, 0, 1)); Sd.ansikte('arg', 0.2 + 0.15 * mjuk(klamp((t - 2) / 2, 0, 1))); }); }
    await vanta(5.6); if (hopp) return;
    // 3. Han går ensam mot staden. Kameran stannar kvar och stiger, och han blir liten på isen.
    gar = 0; { let t = 0; uppdat.push(dt => { t += dt; gar = mjuk(klamp(t / 1.2, 0, 1)); }); }
    kamera([-3.1, 2.4, 69.5], [-2.4, 15, 92], [-3.1, 3.2, -40], [-2.6, -5.5, -46], 12, 42);
    await vanta(9.0); musikVol(0, 4); svart(1, 2.6); vind(0); await vanta(2.8);
  }

  // =====================================================================================================
  // Stockholm, november 1517: brevet om ärkebiskopen beseglas (spelets steg sRiv, scenen 'sigill')
  // =====================================================================================================
  // SBL Sten Sture d.y. (34642): i Stockholm i nov 1517 "uttalade råd och riksmöte enigt sin dom": ärkebiskop Gustav Trolle dömdes "förlustig sitt ämbete. Stäkets slott skulle nedbrytas".
  // SBL Hans Brask (16873): "Efter danskarnas nederlag beslöt ett riksmöte, att Staket skulle rivas och ärkebiskopen avsättas", och Brask satte sitt sigill under med "sin berömda protest".
  // Lappen under sigillet ("Härtill är jag nödd och tvungen") är en sägen. Filmen visar den i nutid, som filmerna gör, och spelets Läs mer (djup.js sRiv) säger att det är en sägen.
  // Trolle själv sitter belägrad på Stäket och syns inte (stegets text före filmen har redan förhöret). Var i Stockholm mötet hölls, salen, herrarnas kläder,
  // hur många sigill brevet fick och hur de sattes dit är filmens bild och sägs aldrig i text. Hängande sigill i remsor: Johannes val 2026-11-29.
  const vrid = (a, b, max) => { let d = b - a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return a + klamp(d, -max, max); };
  // en kort rörelse över dur sekunder: fn(0..1). Löftet löses när den är klar (eller när filmen hoppas över).
  const anim = (dur, fn) => new Promise(r => { let t = 0; uppdat.push(dt => { if (hopp) { r(); return true; } t = Math.min(dur, t + dt); fn(t / dur); if (t >= dur) { r(); return true; } }); });

  // Salen: vitkalkade väggar med mörk träpanel och ett rött målat band, två höga fönster i skymningen, en ljuskrona över bordet, ett rött kläde bakom Sten.
  function sal1517() {
    matFarg = matInne; const mi = c => new THREE.MeshToonMaterial({ color: lin(c), gradientMap: gradInne });
    scene = new THREE.Scene(); scene.background = new THREE.Color(lin('#05060a')); scene.fog = null;
    const hemi = new THREE.HemisphereLight(lin('#8a96c0'), lin('#2a2018'), 0.3); scene.add(hemi);
    const K = new Klossar(), XV = 4.0, Z0 = -3.0, Z1 = 6.0, HT = 4.6, ZM = (Z0 + Z1) / 2, ZL = Z1 - Z0;
    const KALK = '#c4baa4', KALK2 = '#b6ac96', PANEL = '#4e3622', PANEL2 = '#5e4229', TRA = '#5e4128', TRA2 = '#4a321e', BAND = '#8a3a26';
    // golvet: breda plankor
    for (let k = -12; k <= 12; k++) K.add(0.335, 0.06, ZL + 0.4, k % 2 ? '#5a3e26' : '#523822', k * 0.335, -0.03, ZM);
    // väggarna. Vänster vägg har två fönster i djupa nischer.
    K.add(XV * 2 + 0.4, HT, 0.4, KALK, 0, HT / 2, Z0 - 0.2); K.add(XV * 2 + 0.4, HT, 0.4, KALK, 0, HT / 2, Z1 + 0.2); K.add(0.4, HT, ZL, KALK2, XV + 0.2, HT / 2, ZM);
    const FON = [-1.3, 2.5], FW = 1.0, FY0 = 1.4, FY1 = 3.35;
    let zz = Z0; for (const fz of FON) { K.add(0.6, HT, fz - FW / 2 - zz, KALK2, -XV - 0.3, HT / 2, (zz + fz - FW / 2) / 2); K.add(0.6, FY0, FW, KALK2, -XV - 0.3, FY0 / 2, fz); K.add(0.6, HT - FY1, FW, KALK2, -XV - 0.3, (HT + FY1) / 2, fz); zz = fz + FW / 2; }
    K.add(0.6, HT, Z1 - zz, KALK2, -XV - 0.3, HT / 2, (zz + Z1) / 2);
    for (const fz of FON) { K.add(0.62, 0.07, FW + 0.1, '#8a8072', -XV - 0.28, FY0 + 0.035, fz); for (let k = -1; k <= 1; k++) K.add(0.05, FY1 - FY0, 0.04, '#1e1a16', -XV - 0.12, (FY0 + FY1) / 2, fz + k * FW / 2.3); for (let k = 1; k <= 4; k++) K.add(0.05, 0.04, FW, '#1e1a16', -XV - 0.12, FY0 + k * (FY1 - FY0) / 5, fz); }
    // träpanelen runt väggarna, med lister
    K.add(XV * 2, 1.15, 0.05, PANEL, 0, 0.575, Z0 + 0.025); K.add(XV * 2, 0.07, 0.09, PANEL2, 0, 1.18, Z0 + 0.045);
    K.add(0.05, 1.15, ZL, PANEL, XV - 0.025, 0.575, ZM); K.add(0.09, 0.07, ZL, PANEL2, XV - 0.045, 1.18, ZM);
    K.add(0.05, 1.15, ZL, PANEL, -XV + 0.025, 0.575, ZM); K.add(0.09, 0.07, ZL, PANEL2, -XV + 0.045, 1.18, ZM);
    for (let x = -XV + 0.5; x < XV; x += 0.8) K.add(0.09, 1.1, 0.07, PANEL2, x, 0.56, Z0 + 0.035);
    for (let z = Z0 + 0.5; z < Z1; z += 0.8) { K.add(0.07, 1.1, 0.09, PANEL2, XV - 0.035, 0.56, z); K.add(0.07, 1.1, 0.09, PANEL2, -XV + 0.035, 0.56, z); }
    // det målade bandet högt uppe, ovanför fönstren
    K.add(XV * 2, 0.24, 0.03, BAND, 0, 3.72, Z0 + 0.015); K.add(0.03, 0.24, ZL, BAND, XV - 0.015, 3.72, ZM); K.add(0.03, 0.24, ZL, BAND, -XV + 0.015, 3.72, ZM);
    // taket och bjälkarna
    K.add(XV * 2 + 0.8, 0.2, ZL + 0.4, '#2a1f14', 0, HT + 0.1, ZM); for (let z = Z0 + 0.7; z < Z1; z += 1.25) K.add(XV * 2, 0.3, 0.32, '#3a2a1a', 0, HT - 0.15, z);
    // klädet bakom Sten, med en himmel över
    K.add(2.4, 2.9, 0.04, '#7a1f24', 0, 2.05, Z0 + 0.07); K.add(2.1, 2.6, 0.045, '#6a1a20', 0, 2.05, Z0 + 0.075);
    for (const y of [0.62, 3.48]) K.add(2.5, 0.1, 0.05, '#a8843a', 0, y, Z0 + 0.08); for (const x of [-1.22, 1.22]) K.add(0.1, 2.96, 0.05, '#a8843a', x, 2.05, Z0 + 0.08);
    K.add(2.6, 0.1, 0.8, '#6a1a20', 0, 3.62, Z0 + 0.4); K.add(2.62, 0.26, 0.05, '#7a1f24', 0, 3.47, Z0 + 0.8); K.add(2.64, 0.05, 0.06, '#a8843a', 0, 3.36, Z0 + 0.8);
    // en dörr i högra väggen och en bänk längs den
    K.add(0.08, 2.3, 1.3, '#3a2818', XV - 0.06, 1.15, 3.3); for (const y of [0.5, 1.75]) K.add(0.1, 0.07, 1.2, '#26201c', XV - 0.08, y, 3.3);
    K.add(0.42, 0.06, 3.0, TRA, XV - 0.3, 0.45, -0.6); for (const z of [-1.9, -0.6, 0.7]) K.add(0.34, 0.42, 0.08, TRA2, XV - 0.3, 0.21, z);
    // bordet med rött kläde
    const TT = 0.8, TW = 1.9, TD = 0.95, TOPP = TT + 0.012;
    K.add(TW, 0.06, TD, TRA, 0, TT - 0.03, 0); for (const sx of [-1, 1]) for (const sz of [-1, 1]) K.add(0.08, TT - 0.06, 0.08, TRA2, sx * (TW / 2 - 0.1), (TT - 0.06) / 2, sz * (TD / 2 - 0.1));
    K.add(TW + 0.04, 0.012, TD + 0.04, '#7a2026', 0, TT + 0.006, 0); K.add(TW + 0.05, 0.28, 0.014, '#6a1a20', 0, TT - 0.13, TD / 2 + 0.027); K.add(TW + 0.05, 0.28, 0.014, '#6a1a20', 0, TT - 0.13, -TD / 2 - 0.027);
    for (const s of [-1, 1]) K.add(0.014, 0.28, TD + 0.05, '#6a1a20', s * (TW / 2 + 0.027), TT - 0.13, 0);
    // bläckhorn och penna
    K.add(0.06, 0.06, 0.06, '#1a1612', 0.6, TOPP + 0.03, 0.1); K.add(0.008, 0.008, 0.2, '#e8e2d2', 0.62, TOPP + 0.07, 0.04, 0.5, 0.3, 0);
    scene.add(K.mesh());

    // dagsljuset som håller på att ta slut, genom fönstren
    for (const fz of FON) {
      const ute = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.4), new THREE.MeshBasicMaterial({ color: lin('#3a4a7a') })); ute.position.set(-XV - 0.7, (FY0 + FY1) / 2, fz); ute.rotation.y = Math.PI / 2; scene.add(ute);
      const sp = new THREE.SpotLight(lin('#8ea2dc'), 0.55, 14, 0.62, 0.6, 1.2); sp.position.set(-XV - 1.6, 3.6, fz + 0.2); sp.target.position.set(0.4, 0.5, fz); sp.castShadow = true; sp.shadow.mapSize.set(1024, 1024); sp.shadow.bias = -0.002; sp.shadow.normalBias = 0.04; scene.add(sp, sp.target);
    }
    // ljuskronan: en järnring med åtta ljus, i en stång från taket
    const lagaM = new THREE.MeshBasicMaterial({ color: lin('#ffe0a0'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    const glodT = glodTex('rgba(255,214,150,0.9)', 'rgba(255,170,80,0.3)', 'rgba(255,140,60,0)'), jarn = mi('#26221e'), vax = mi('#eee8d8'), lagor = [];
    const KY = 2.95, KR = 0.5;
    const stang = new THREE.Mesh(new THREE.BoxGeometry(0.035, HT - KY, 0.035), jarn); stang.position.set(0, (HT + KY) / 2, 0); scene.add(stang);
    for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, b = new THREE.Mesh(new THREE.BoxGeometry(KR * 2 * Math.PI / 16 * 1.06, 0.045, 0.035), jarn); b.position.set(Math.sin(a) * KR, KY, Math.cos(a) * KR); b.rotation.y = a + Math.PI / 2; scene.add(b); }
    for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2 + Math.PI / 4, b = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, KR), jarn); b.position.set(Math.sin(a) * KR / 2, KY + 0.02, Math.cos(a) * KR / 2); b.rotation.y = a; scene.add(b); }
    const ljusVid = (x, y, z, h, glodS) => {
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, h, 8), vax); st.position.set(x, y + h / 2, z); scene.add(st);
      const l = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.065, 6), lagaM); l.position.set(x, y + h + 0.04, z); scene.add(l);
      const g = new THREE.Sprite(new THREE.SpriteMaterial({ map: glodT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); g.scale.set(glodS, glodS, 1); g.position.copy(l.position); scene.add(g);
      lagor.push({ l, g, f: Math.random() * 6 });
    };
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; const sk = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.02, 0.03, 8), jarn); sk.position.set(Math.sin(a) * KR, KY + 0.035, Math.cos(a) * KR); scene.add(sk); ljusVid(Math.sin(a) * KR, KY + 0.05, Math.cos(a) * KR, 0.13, 0.3); }
    const kronL = new THREE.PointLight(lin('#ffc88c'), 1.35, 9, 1.6); kronL.position.set(0, KY + 0.12, 0); kronL.castShadow = true; kronL.shadow.mapSize.set(1536, 1536); kronL.shadow.bias = -0.004; kronL.shadow.normalBias = 0.03; kronL.shadow.camera.near = 0.1; scene.add(kronL);
    // två ljusstakar på bordet
    const bordL = [];
    for (const x of [-0.72, 0.72]) {
      const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.075, 0.2, 8), mi('#c9a648')); stake.position.set(x, TOPP + 0.1, -0.25); scene.add(stake);
      ljusVid(x, TOPP + 0.2, -0.25, 0.2, 0.36);
      const l = new THREE.PointLight(lin('#ffc88c'), 0.45, 4, 2); l.position.set(x, TOPP + 0.5, -0.25); scene.add(l); bordL.push(l);
    }
    const fyll = new THREE.PointLight(lin('#c8a888'), 0.32, 12, 1); fyll.position.set(0.5, 2.4, 3.6); scene.add(fyll);
    uppdat.push(() => { const t = nu() / 1000;
      for (const q of lagor) { const fl = 0.9 + 0.06 * Math.sin(t * 12.7 + q.f) + 0.04 * Math.sin(t * 21.3 + q.f); q.l.scale.y = 0.8 + 0.3 * fl; q.g.material.opacity = fl; }
      const fl = 0.93 + 0.04 * Math.sin(t * 9.1) + 0.03 * Math.sin(t * 15.7 + 1); kronL.intensity = 1.35 * fl; for (const l of bordL) l.intensity = 0.45 * fl; });

    // ---- brevet: pergament med skrift och ett vikt band nertill, sju remsor med sigill. Det ligger på bordet med skriften mot herrarna. ----
    // Brevets eget plan: överkanten i y 0, skriften åt +z. Remsorna sitter i bandet nertill och fortsätter i brevets plan; när brevet lyfts hänger de.
    const BW = 0.52, BH = 0.42, SL = 0.17, brev = new THREE.Group(), pb = new Klossar();
    pb.add(BW, BH, 0.004, '#e6d8b4', 0, -BH / 2, 0);
    for (let i = 0; i < 11; i++) { const w = i === 10 ? 0.26 : i === 0 ? BW - 0.22 : BW - 0.1; pb.add(w, 0.009, 0.002, '#8a7856', -(BW - 0.1 - w) / 2 + (i === 0 ? 0.06 : 0), -0.055 - i * 0.027, 0.0025); }
    pb.add(BW, 0.05, 0.007, '#d8c9a2', 0, -BH + 0.025, 0.0045);
    brev.add(pb.mesh());
    const remsor = [], vaxM = mi('#9a2420'), vaxM2 = mi('#b4362c');
    for (let k = 0; k < 7; k++) {
      const x = -0.216 + k * 0.072, h = new THREE.Group(); h.position.set(x, -BH + 0.012, 0); brev.add(h);
      const rk = new Klossar(); rk.add(0.026, SL, 0.003, '#e2d4ae', 0, -SL / 2, 0); h.add(rk.mesh());
      // sigillet: en vaxkaka med ett upphöjt avtryck, liggande i remsans plan
      const s = new THREE.Group(); s.position.set(0, -SL + 0.004, 0.0068); h.add(s);
      const kaka = new THREE.Mesh(new THREE.CylinderGeometry(0.029, 0.031, 0.013, 16), vaxM); kaka.rotation.x = Math.PI / 2; s.add(kaka);
      const avtryck = new THREE.Group(); s.add(avtryck);
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.003, 16), vaxM2); ring.rotation.x = Math.PI / 2; ring.position.z = 0.0075; avtryck.add(ring);
      const vapen = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.02, 0.004), vaxM); vapen.position.z = 0.0085; avtryck.add(vapen);
      s.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = false; } });
      s.visible = false; avtryck.visible = false; remsor.push({ h, s, avtryck, x });
    }
    // Brasks lapp: ett litet vitt papper under hans sigill (remsan i mitten)
    const lk = new Klossar(); lk.add(0.044, 0.03, 0.002, '#f4efe2', 0, 0, 0); for (let i = 0; i < 3; i++) lk.add(0.032, 0.004, 0.0015, '#6a6050', 0, 0.009 - i * 0.008, 0.0012);
    const lapp = lk.mesh(); lapp.position.set(0, -SL + 0.004, 0.0018); lapp.visible = false; remsor[3].h.add(lapp);
    const BZ = -0.27;          // brevets överkant på bordet (närmast Sten)
    brev.position.set(0, TOPP + 0.002, BZ); brev.rotation.x = -Math.PI / 2; scene.add(brev);
    const sigillPos = k => { brev.updateMatrixWorld(true); return remsor[k].s.localToWorld(new THREE.Vector3(0, 0, 0.007)); };

    // ---- personerna ----
    const fas = () => Math.random() * 6;
    const sten = person('sten', 1); sten.position.set(-0.5, 0, -1.0); const stenGang = vandare(sten); scene.add(sten); sten.userData.ansikte('arg', 0.2); sten.userData.fas = 0.4;
    // de sju som sätter sigill: hem = platsen i bågen framför bordet, k = remsan, arm = handen närmast mitten
    const C = [0, 0.3], RB = 2.0, bage = a => [C[0] + Math.sin(a) * RB, C[1] + Math.cos(a) * RB];
    const herrar = [['herre1', -0.36, 2], ['biskop1', 0.36, 4], ['herre2', -0.76, 1], ['herre3', 0.76, 5], ['biskop2', -1.16, 0], ['herre4', 1.16, 6]].map(([n, a, k]) => {
      const g = person(n), [x, z] = bage(a); g.position.set(x, 0, z); g.rotation.y = Math.atan2(C[0] - x, -0.1 - z); scene.add(g); g.userData.ansikte('lugn');
      return { g, k, hem: [x, z, g.rotation.y], arm: x < 0 ? 'armV' : 'armH', fas: fas(), titta: 0.7, s: vandare(g) };
    });
    const brask = (() => { const g = person('brask'), x = -0.3, z = 2.6; g.position.set(x, 0, z); g.rotation.y = Math.atan2(-x, -0.1 - z); scene.add(g); g.userData.ansikte('sorg', 0.25); return { g, k: 3, hem: [x, z, g.rotation.y], arm: 'armV', fas: fas(), titta: 0.7, s: vandare(g) }; })();
    const h5 = person('herre5'); h5.position.set(0.45, 0, 2.72); h5.rotation.y = Math.atan2(-0.45, -0.1 - 2.72); scene.add(h5);
    // riksmötets män: borgare och bönder längs väggarna och bakom herrarna
    const folk = [['borgare', -2.6, 3.4], ['bonde', -1.7, 4.0], ['stadsbo', 1.8, 3.95], ['bonde2', 2.7, 3.3], ['borgare2', -3.2, 2.0], ['bonde', 3.25, 1.6], ['stadsbo', -1.05, 4.45], ['borgare', 1.1, 4.55]].map(([n, x, z]) => {
      const g = person(n); g.position.set(x, 0, z); g.rotation.y = Math.atan2(-x, -0.2 - z); scene.add(g); return { g, fas: fas(), titta: 0, max: 0.5 }; });
    const alla = [...herrar, brask, { g: h5, fas: fas(), titta: 0.7 }, ...folk];
    // var de tittar: brevet, eller den som går fram
    const F = { fokus: new THREE.Vector3(0, TOPP, 0.1), stenFokus: new THREE.Vector3(0, TOPP, 0.1), stenFolj: null }; let stenT = 0;
    uppdat.push(dt => { const t = nu() / 1000;
      for (const L of alla) { if (L.s) L.s.upp(dt); const d = L.g.userData;
        if (L.upptagen || (L.s && L.s.rör)) { const a = Math.max(0, 1 - dt * 2.5); d.huvud.rotation.y *= a; L.titta = 0; }
        else { L.titta = Math.min(L.max || 0.7, L.titta + dt * 0.8); sta(L.g, t, L.fas); tittaMot(L.g, F.fokus, L.titta, -0.12); }
        d.bal.scale.z = 1 + Math.sin(t * 1.5 + L.fas) * 0.012; }
      stenGang.upp(dt); if (stenGang.rör) stenT = 0; else if (!sten.userData.upptagen) { sta(sten, t, 0.4); stenT += klamp(0.6 - stenT, -dt, dt); if (F.stenFolj) F.stenFolj.getWorldPosition(F.stenFokus); tittaMot(sten, F.stenFokus, stenT, -0.1); }
    });
    return { sten, stenGang, herrar, brask, h5, folk, brev, remsor, lapp, sigillPos, TOPP, BZ, BW, BH, F, huvud: g => () => g.userData.huvud.localToWorld(new THREE.Vector3(0, 0.3, 0)) };
  }

  // går till en punkt på golvet och vänder sig sist åt ett håll. Vänder sig mjukt (ingen figur snurrar), saktar in i svängarna. Stegen hörs mot plankorna.
  function vandare(g) {
    const s = { mal: null, vinkel: null, w: Math.random() * 6, f: 0, klar: null, rör: false };
    s.ga = (x, z, vinkel) => new Promise(r => { s.mal = x === null ? null : [x, z]; s.vinkel = vinkel === undefined ? null : vinkel; s.klar = r; s.rör = true; });
    s.upp = dt => {
      let gar = 0;
      if (s.mal) {
        const dx = s.mal[0] - g.position.x, dz = s.mal[1] - g.position.z, L = Math.hypot(dx, dz);
        if (L < 0.015) s.mal = null;
        else { const h = Math.atan2(dx, dz); g.rotation.y = vrid(g.rotation.y, h, dt * 2.6); let sk = h - g.rotation.y; while (sk > Math.PI) sk -= Math.PI * 2; while (sk < -Math.PI) sk += Math.PI * 2;
          const v = Math.min(0.85, 0.2 + L * 2.2) * Math.max(0, Math.cos(sk)) * (0.35 + 0.65 * s.f), steg = Math.min(L, v * dt);
          g.position.x += Math.sin(g.rotation.y) * steg; g.position.z += Math.cos(g.rotation.y) * steg; gar = 1; }
      }
      if (!s.mal && s.vinkel !== null) { const a = vrid(g.rotation.y, s.vinkel, dt * 2.0); let rest = s.vinkel - a; while (rest > Math.PI) rest -= Math.PI * 2; while (rest < -Math.PI) rest += Math.PI * 2;
        g.rotation.y = a; if (Math.abs(rest) < 0.004) { g.rotation.y = s.vinkel; s.vinkel = null; } else gar = 0.4; }
      s.f += klamp(gar - s.f, -dt * 4, dt * 4);
      if (s.rör) { const w0 = s.w; s.w += dt * 5.4 * Math.max(0.55, s.f); ga(g, s.w, s.f); if (s.f > 0.3 && Math.floor(s.w / Math.PI) !== Math.floor(w0 / Math.PI)) Ljud.steg(s.f); }
      if (!s.mal && s.vinkel === null && s.f < 0.01 && s.rör) { s.rör = false; ga(g, s.w, 0); const k = s.klar; s.klar = null; if (k) k(); }
    };
    return s;
  }
  // var brevets överkant ska vara när Sten håller upp det: mellan händerna, en aning ovanför dem (han står ett steg bakom bordet, armarna lyfta och lite inåt)
  const LYFT_Z = 0.075;
  function lyftLage(S) {
    const d = S.userData, z0 = S.position.z, s = [d.kropp.rotation.x, d.armV.rotation.x, d.armH.rotation.x, d.armV.rotation.z, d.armH.rotation.z];
    S.position.z = -1.5; d.kropp.rotation.x = 0; d.armV.rotation.x = d.armH.rotation.x = -1.9; d.armV.rotation.z = LYFT_Z; d.armH.rotation.z = -LYFT_Z; S.updateMatrixWorld(true);
    const a = d.armV.localToWorld(new THREE.Vector3(-0.035, -0.285, 0.004)), b = d.armH.localToWorld(new THREE.Vector3(0.035, -0.285, 0.004)), m = a.add(b).multiplyScalar(0.5);
    S.position.z = z0; [d.kropp.rotation.x, d.armV.rotation.x, d.armH.rotation.x, d.armV.rotation.z, d.armH.rotation.z] = s; S.updateMatrixWorld(true);
    return new THREE.Vector3(0, m.y + 0.03, m.z);
  }
  // lutar sig över bordet med ena handen ner mot brevet: f 0..1, A = armens vinkel
  function grepp(g, arm, f, A) { const d = g.userData; d.kropp.rotation.x = 0.13 * f; d.kropp.position.y = 0.02; d[arm].rotation.x = A * f; d.huvud.rotation.x = 0.34 * f; }
  const handPos = (g, arm) => { g.updateMatrixWorld(true); return g.userData[arm].localToWorld(new THREE.Vector3(arm === 'armV' ? -0.035 : 0.035, -0.315, 0.004)); };
  // var han ska stå och hur armen ska vinklas för att handen ska nå punkten p på bordet
  function stalle(L, p) {
    const g = L.g, d = g.userData, pos = g.position.clone(), r = g.rotation.y, ky = d.kropp.rotation.y, hy = d.huvud.rotation.y; g.position.set(0, 0, 0); g.rotation.y = Math.PI; d.kropp.rotation.y = 0; let lo = -1.4, hi = -0.1, A = -0.8, h = null;
    for (let i = 0; i < 20; i++) { A = (lo + hi) / 2; grepp(g, L.arm, 1, A); h = handPos(g, L.arm); if (h.y > p.y + 0.02) lo = A; else hi = A; }
    grepp(g, L.arm, 0, A); d.kropp.rotation.y = ky; d.huvud.rotation.y = hy; g.position.copy(pos); g.rotation.y = r; g.updateMatrixWorld(true);
    return { x: p.x - h.x, z: p.z - h.z, A };
  }

  async function sigillFilm() {
    svartV = svartM = 1; uppdat = []; skyltar.forEach(s => s.e.remove()); skyltar = [];
    kort('Stockholm', 'November 1517'); musikVol(0.6, 3); await vanta(3.4); kort(null); await vanta(0.9); if (hopp) return;
    const R = sal1517(), S = R.sten, Sd = S.userData;
    // 1. Från salens bortre ände, över riksmötets huvuden mot bordet.
    kamera([0.35, 3.0, 5.6], [0.25, 2.55, 4.6], [0.0, 1.0, -0.7], [0.0, 1.05, -0.7], 11, 36); svart(0, 1.8);
    const sk = skylt('Sten Sture', R.huvud(S));
    await vanta(1.6); sk.visa(); await vanta(0.4);
    text('Rådet och riksmötet är eniga. Gustav Trolle ska inte längre vara ärkebiskop, och hans borg Stäket ska rivas.'); await vanta(7.0); if (hopp) return;
    text(''); sk.gom(); await vanta(0.5);
    // 2. Brevet på bordet, med sju tomma remsor.
    kamera([0.42, 1.42, 1.08], [0.3, 1.3, 0.92], [0.0, R.TOPP, 0.06], [0.0, R.TOPP, 0.08], 5, 32);
    await vanta(4.4); if (hopp) return;
    // 3. Över Stens axel: herrarna kommer fram en i taget. Spelaren trycker på sigillet.
    kamera([0.72, 1.85, -2.35], [0.66, 1.82, -2.22], [-0.05, 0.92, 0.6], [-0.05, 0.94, 0.62], 30, 40);
    await vanta(0.8); if (hopp) return;
    let kedja = Promise.resolve(); const hem = [];
    const besegla = L => { L.upptagen = true; const sp = R.sigillPos(L.k), st = stalle(L, sp); let fri;
      const friP = new Promise(r => { fri = r; });
      const hela = (async () => {
        R.F.stenFolj = L.g.userData.huvud;
        await L.s.ga(st.x, st.z, Math.PI); if (hopp) { fri(); return; }
        R.F.stenFolj = null; R.F.stenFokus.copy(sp);
        await anim(0.75, f => grepp(L.g, L.arm, mjuk(f), st.A)); fri();
        const s = R.remsor[L.k]; s.s.visible = true; s.s.scale.set(0.2, 0.2, 2.2); Ljud.sigill();
        await anim(0.5, f => { const e = mjuk(f); s.s.scale.set(mix(0.6, 1, e), mix(0.6, 1, e), mix(2.2, 1, e)); grepp(L.g, L.arm, 1, st.A); L.g.userData.kropp.rotation.x = 0.13 + 0.03 * Math.sin(Math.PI * f); }); s.avtryck.visible = true;
        await anim(0.7, f => grepp(L.g, L.arm, 1 - mjuk(f), st.A));
        L.upptagen = false; await L.s.ga(L.hem[0], L.hem[1], L.hem[2]);
      })(); hem.push(hela); return friP; };
    await tryck('Sätt sigillen', 6, k => { const L = R.herrar[k]; kedja = kedja.then(() => besegla(L)); }, 8, 2.2);
    await kedja; if (hopp) return;
    await vanta(0.6); if (hopp) return;
    // 4. Biskop Hans Brask kommer sist. Under sitt sigill lägger han en lapp.
    const B = R.brask, sb = skylt('Biskop Hans Brask', R.huvud(B.g)); B.upptagen = true;
    const sp = R.sigillPos(3), st = stalle(B, sp); R.F.stenFolj = B.g.userData.huvud;
    await vanta(0.3); sb.visa(); await B.s.ga(st.x, st.z, Math.PI); if (hopp) return;
    sb.gom();
    kamera([0.17, 1.52, -0.12], [0.15, 1.48, -0.08], [0.0, R.TOPP, 0.37], [0.0, R.TOPP, 0.37], 9, 30);
    R.F.stenFolj = null; R.F.stenFokus.copy(sp); await anim(0.8, f => grepp(B.g, B.arm, mjuk(f), st.A)); if (hopp) return;
    R.lapp.visible = true; Ljud.papper(); await vanta(0.2);
    await anim(0.9, f => grepp(B.g, B.arm, mix(1, 0.72, mjuk(f)), st.A)); if (hopp) return;
    await vanta(0.5); text('På lappen står det: "Härtill är jag nödd och tvungen."'); await vanta(2.6); if (hopp) return;
    await anim(0.7, f => grepp(B.g, B.arm, mix(0.72, 1, mjuk(f)), st.A)); if (hopp) return;
    { const s = R.remsor[3]; s.s.visible = true; s.s.scale.set(0.2, 0.2, 2.2); Ljud.sigill();
      await anim(0.5, f => { const e = mjuk(f); s.s.scale.set(mix(0.6, 1, e), mix(0.6, 1, e), mix(2.2, 1, e)); grepp(B.g, B.arm, 1, st.A); }); s.avtryck.visible = true; }
    await anim(0.8, f => grepp(B.g, B.arm, mix(1, 0.6, mjuk(f)), st.A)); await vanta(1.4); if (hopp) return;
    text('');
    // 5. Hans ansikte när han rätar på sig och ser på Sten.
    const bh = B.g.userData.huvud.localToWorld(new THREE.Vector3(0, 0.09, 0.05));
    kamera([bh.x + 0.55, bh.y + 0.05, bh.z - 1.25], [bh.x + 0.5, bh.y + 0.08, bh.z - 1.1], [bh.x, bh.y - 0.02, bh.z], [bh.x, bh.y + 0.04, bh.z], 5, 28);
    { const d = B.g.userData, sH = Sd.huvud.getWorldPosition(new THREE.Vector3());
      anim(1.0, f => grepp(B.g, B.arm, 0.6 * (1 - mjuk(f)), st.A)).then(() => anim(1.6, f => { tittaMot(B.g, sH, mjuk(f) * 0.8, 0.05); d.ansikte('sorg', 0.25 + 0.2 * mjuk(f)); })); }
    R.F.stenFolj = B.g.userData.huvud;
    await vanta(4.2); if (hopp) return;
    // 6. Han går tillbaka. Sju sigill ligger på bordet.
    B.upptagen = false; const bTillbaka = B.s.ga(B.hem[0], B.hem[1], B.hem[2]); R.F.stenFolj = null; R.F.stenFokus.set(0, R.TOPP, 0.2);
    kamera([0.95, 1.95, -1.65], [0.9, 1.9, -1.55], [-0.05, 0.85, 0.45], [-0.05, 0.86, 0.45], 6, 34);
    await bTillbaka; await vanta(0.8); if (hopp) return;
    // 7. Sten kliver fram till bordet och lyfter brevet.
    kamera([0.1, 2.0, 2.3], [0.08, 1.95, 2.1], [0.0, 1.0, -0.8], [0.0, 1.05, -0.8], 10, 32);
    R.F.fokus.set(0, 1.0, -0.6); R.F.stenFolj = null;
    await R.stenGang.ga(0, -0.9, 0); if (hopp) return;
    Sd.upptagen = true;
    const brev = R.brev, b0 = brev.position.clone(), b1 = lyftLage(S), hy0 = Sd.huvud.rotation.y, hx0 = Sd.huvud.rotation.x, ky0 = Sd.kropp.rotation.y;
    await anim(1.0, f => { const e = mjuk(f); Sd.kropp.rotation.x = 0.2 * e; Sd.kropp.rotation.y = ky0 * (1 - e); Sd.armV.rotation.x = Sd.armH.rotation.x = -1.0 * e; Sd.huvud.rotation.x = mix(hx0, 0.3, e); Sd.huvud.rotation.y = hy0 * (1 - e); }); if (hopp) return;
    Ljud.papper();
    let sving = 0; const t0 = nu() / 1000; R.haenger = 0;
    uppdat.push(dt => { sving = Math.max(0, sving - dt * 0.16); const t = nu() / 1000 - t0, th = brev.rotation.x;
      R.remsor.forEach((s, k) => { s.h.rotation.x = -th * R.haenger + Math.sin(t * 2.3 + k * 0.7) * 0.09 * sving; }); });
    let w = 0;
    await anim(2.2, f => { const e = mjuk(f), u = mjuk(klamp((f - 0.15) / 0.85, 0, 1)), bak = mjuk(klamp((f - 0.25) / 0.6, 0, 1));
      S.position.z = mix(-0.9, -1.5, bak); w += 0.14; const steg = Math.sin(Math.PI * klamp((f - 0.25) / 0.6, 0, 1)); Sd.benV.rotation.x = -Math.sin(w) * 0.34 * steg; Sd.benH.rotation.x = Math.sin(w) * 0.34 * steg;
      Sd.kropp.rotation.x = 0.2 * (1 - e); Sd.armV.rotation.x = Sd.armH.rotation.x = mix(-1.0, -1.9, e); Sd.armV.rotation.z = mix(0.1, LYFT_Z, e); Sd.armH.rotation.z = -Sd.armV.rotation.z; Sd.huvud.rotation.x = 0.3 * (1 - e) - 0.04 * e;
      brev.position.lerpVectors(b0, b1, e); brev.rotation.x = mix(-Math.PI / 2, -0.08, u); R.haenger = klamp((brev.position.y - b0.y) / 0.3, 0, 1); sving = 1; });
    Sd.benV.rotation.x = Sd.benH.rotation.x = 0;
    if (hopp) return;
    await vanta(1.6); if (hopp) return;
    // 8. Närmare: brevet med de sju sigillen som hänger i sina remsor.
    kamera([0.32, 1.72, 1.3], [0.22, 1.66, 1.0], [0.0, 1.08, -1.05], [0.0, 1.1, -1.05], 10, 34);
    musikVol(0.85, 3);
    await vanta(1.0); text('Den som har sitt sigill under brevet har varit med om att avsätta en ärkebiskop.'); await vanta(6.8); if (hopp) return;
    text(''); musikVol(0, 3); svart(1, 2.4); await vanta(2.8);
  }

  // =====================================================================================================
  // Mälarens is, februari 1520: Sten Sture dör i släden på väg hem (spelets steg sAsunden, scenen 'isen')
  // =====================================================================================================
  // SBL Sten Sture d.y. (34642): "På Åsundens is träffades han av en kanonkula och fördes svårt sårad mot Sthlm. I Strängnäs sammanträffade S [...] med biskop Matthias [...]
  //   På sin fortsatta färd mot Sthlm avled emellertid S." Död "3 febr 1520 (Westin 1946) på Björkfjärden i Mälaren", född "1492 eller 1493": 26–28 år, därför "inte ens trettio år".
  // Såret sägs ändå i första raden, så att den som missade kanonkulan i slaget vet varför han dör (Johannes 2026-12-03: "Skadad av kanonkulan dras han hem mot Stockholm på släden").
  // "Mälarens is" står redan på kortet. Hästen, kusken, ryttarna, vädret och ljuset är filmens bild och sägs aldrig i text.
  // Spelaren kör själv, som i kartans scen förut: varje tryck driver hästen framåt. Andedräkten syns i kylan, och hans blir svagare. Till sist stannar släden.
  const mbDel = fn => { const b = new V.MB(); b.snow = 0; fn(b); const m = new THREE.Mesh(b.geometry(), V.Bygge.material(true)); m.castShadow = true; return m; };
  // en rak stång mellan två punkter (tömmarna)
  function stang(c, tj) { const m = new THREE.Mesh(BOX, mat(c)); m.castShadow = true; m.userData.tj = tj; scene.add(m); return m; }
  function stangMellan(m, a, b) { m.position.copy(a).add(b).multiplyScalar(0.5); m.scale.set(m.userData.tj, m.userData.tj, Math.max(0.001, a.distanceTo(b))); m.lookAt(b); }
  // ett slumptal som blir detsamma varje gång (samma is och samma stränder i varje visning)
  let fro = 7; const slump = () => (fro = (fro * 16807) % 2147483647) / 2147483647;

  // Hästen som drar släden: spelets häst (gubbar.js), men med bogträ och grimma i stället för sadel och schabrak
  function dragHast() {
    const g = person('bud'), d = g.userData; d.kropp.visible = false; d.hast.visible = true;
    const pals = '#6a4a32', pals2 = '#4f3624', man = '#2e2118', LADER = '#2a1e16';
    const kr = mbDel(b => {
      b.box(0, 0.42, 0, 0.3, 0.3, 0.78, pals, { low: pals2 }); b.box(0, 0.5, -0.36, 0.26, 0.2, 0.1, pals, { low: pals2 });
      b.box(0, 0.405, -0.04, 0.31, 0.33, 0.07, LADER);          // bukgjorden
      b.push().move(0, 0.66, 0.34).rotX(-0.75); b.box(0, 0, 0, 0.17, 0.36, 0.2, pals, { low: pals2 }); b.box(0, 0.02, -0.105, 0.05, 0.34, 0.05, man); b.box(0, 0.0, 0, 0.23, 0.08, 0.26, '#5a3a26'); b.box(0, 0.075, 0, 0.21, 0.05, 0.24, LADER); b.pop();          // hals och man, bogträet
      b.push().move(0, 0.94, 0.56).rotX(0.35); b.box(0, -0.06, 0, 0.15, 0.16, 0.3, pals, { low: pals2 }); b.box(-0.055, 0.09, -0.1, 0.035, 0.07, 0.04, pals2); b.box(0.055, 0.09, -0.1, 0.035, 0.07, 0.04, pals2);
      b.box(-0.076, 0.03, 0.02, 0.012, 0.03, 0.03, '#1a1410'); b.box(0.076, 0.03, 0.02, 0.012, 0.03, 0.03, '#1a1410'); b.box(0, -0.035, 0.07, 0.16, 0.035, 0.1, LADER); b.pop();          // huvud, öron, ögon, grimman
    });
    d.hast.remove(d.hast.children[0]); d.hast.add(kr);
    return g;
  }
  // hästen går (f = 0..1) i skritt, och i trav (trav = 0..1) går benen parvis i kors
  function hastGa(g, w, f, trav) {
    const d = g.userData, ph = [Math.PI / 2, Math.PI * 1.5, 0, Math.PI], pt = [0, Math.PI, Math.PI, 0], A = (0.34 + 0.14 * trav) * f;
    for (let i = 0; i < 4; i++) d.hb[i].rotation.x = Math.sin(w + mix(ph[i], pt[i], trav)) * A;
    d.hast.position.y = Math.abs(Math.sin(w)) * (0.008 + 0.02 * trav) * f; d.hast.rotation.x = Math.sin(w * 2) * 0.012 * f; d.svans.rotation.x = 0.35 + Math.sin(w * 0.7) * 0.06 + 0.12 * trav * f;
  }

  // Släden: medar med järnskor, korg av trä, halm, fällar, skaklar fram till hästen. Den går mot +x.
  const HAST_X = 2.45;
  function slade() {
    const K = new Klossar(), TRA = '#6e5034', TRA2 = '#4e3824', JARN = '#3a3a40';
    for (const z of [-0.42, 0.42]) {
      K.add(2.3, 0.05, 0.07, JARN, -0.05, 0.025, z); K.add(0.46, 0.05, 0.07, JARN, 1.27, 0.14, z, 0, 0, 0.62);          // meden och dess uppböjda nos
      for (const x of [-0.95, -0.35, 0.3, 0.9]) K.add(0.06, 0.24, 0.06, TRA2, x, 0.17, z);          // stöttorna
      K.add(2.14, 0.3, 0.05, TRA, 0, 0.47, z * 1.1); K.add(2.18, 0.05, 0.09, TRA2, 0, 0.645, z * 1.1);          // sidan och relingen
    }
    K.add(2.14, 0.05, 0.98, TRA2, 0, 0.31, 0);          // botten
    K.add(0.06, 0.62, 0.98, TRA, -1.06, 0.6, 0); K.add(0.09, 0.05, 1.02, TRA2, -1.06, 0.935, 0);          // ryggstödet
    K.add(0.06, 0.22, 0.98, TRA, 1.06, 0.43, 0);          // framstycket
    K.add(0.3, 0.05, 0.94, TRA2, 0.85, 0.66, 0);          // kuskens bräda
    K.add(1.9, 0.08, 0.86, '#b89a5a', -0.05, 0.37, 0);          // halmen
    K.add(0.42, 0.26, 0.86, '#6a5646', -0.86, 0.56, 0, 0, 0, -0.55); K.add(0.3, 0.12, 0.6, '#8a7a68', -0.9, 0.8, 0, 0, 0, -0.55);          // fällen och dynan bakom hans rygg
    K.add(0.95, 0.22, 0.84, '#5a483a', 0.1, 0.53, 0); K.add(0.92, 0.04, 0.8, '#7a6656', 0.1, 0.66, 0);          // fällen över benen
    // skaklarna: från framstycket till bogträet, en på var sida om hästen
    for (const s of [-1, 1]) { const a = [1.0, 0.45, s * 0.44], b = [HAST_X + 0.5, 0.95, s * 0.2], dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], h = Math.hypot(dx, dz), L = Math.hypot(h, dy);
      K.add(L, 0.06, 0.06, TRA2, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, 0, -Math.atan2(dz, dx), Math.atan2(dy, h)); }
    return K.mesh();
  }

  // Fjärden: snö på isen, blanka fläckar av is, drivor längs vinden, skruvis, låga stränder med skog långt borta. Låg sol bakom släden.
  function fjarden() {
    matFarg = matUte; fro = 7;
    scene = new THREE.Scene(); scene.background = himmel('#46506a', '#9298ac', '#dcb08a'); scene.fog = new THREE.Fog(lin('#a6a9b9'), 40, 330);
    const hemi = new THREE.HemisphereLight(lin('#a8b4d0'), lin('#3a4052'), 0.64); scene.add(hemi);
    const sol = new THREE.DirectionalLight(lin('#f2b884'), 0.52); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
    Object.assign(sol.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 120 }); sol.shadow.bias = -0.0006; scene.add(sol, sol.target);
    const mark = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1000), mat('#c9d0dd')); mark.rotation.x = -Math.PI / 2; mark.receiveShadow = true; scene.add(mark);
    const K = new Klossar();
    for (let k = 0; k < 170; k++) { const x = -260 + slump() * 620, z = (slump() - 0.5) * 300; if (Math.abs(z) < 4) continue; K.add(4 + slump() * 18, 0.02, 1.5 + slump() * 6, slump() < 0.5 ? '#afbbd0' : '#a4b2c8', x, 0.012 + (k % 9) * 0.004, z, 0, 0.3 + (slump() - 0.5) * 0.5, 0); }          // blank is, nästan lika ljus som snön
    for (let k = 0; k < 150; k++) { const x = -260 + slump() * 620, z = (slump() - 0.5) * 300; if (Math.abs(z) < 2.2) continue; K.add(5 + slump() * 14, 0.05 + slump() * 0.08, 0.4 + slump(), '#dfe4ee', x, 0.04, z, 0, 0.3 + (slump() - 0.5) * 0.2, 0); }          // drivor
    for (let k = 0; k < 70; k++) { const x = -120 + k * 4.2 + slump() * 2, z = -34 + Math.sin(k * 0.35) * 6 + slump() * 1.5; K.add(0.8 + slump() * 1.3, 0.09, 0.5 + slump() * 0.8, slump() < 0.5 ? '#a9bad2' : '#c2cee0', x, 0.12 + slump() * 0.12, z, (slump() - 0.5) * 1.2, slump() * 3, (slump() - 0.5) * 1.2); }          // skruvis i en lång rad
    // stränderna: låg snötäckt mark och granskog, i norr närmare och i söder längre bort, och några holmar
    const strand = (z0, dz, glest) => { K.add(1400, 2.4, 80, '#d6dce6', 60, 0.0, z0 + dz * 40); for (let x = -330; x < 560; x += glest) for (const r of [0, 1]) { const z = z0 + dz * (4 + r * 9 + slump() * 6); gran(K, x + slump() * glest * 0.8, z, 7 + slump() * 7); } };
    strand(-150, -1, 6); strand(210, 1, 9);
    for (const [hx, hz, hr] of [[64, -46, 12], [-70, 58, 16], [170, 42, 18], [262, -58, 22], [-150, -66, 10], [120, 95, 14]]) {
      K.add(hr * 2, 1.0, hr * 1.4, '#d4dae4', hx, 0.1, hz, 0, slump() * 0.6, 0); K.add(hr * 1.3, 0.8, hr * 0.9, '#d8dee8', hx + hr * 0.2, 0.5, hz, 0, slump() * 0.6, 0);
      for (let k = 0; k < hr * 1.2; k++) { const a = slump() * 6.28, r = Math.sqrt(slump()) * hr * 0.8; gran(K, hx + Math.cos(a) * r, hz + Math.sin(a) * r * 0.6, 5 + slump() * 7); }
    }
    const km = K.mesh(); km.castShadow = false; scene.add(km);
    // solen lågt i sydväst, bakom släden: ett varmt sken vid horisonten
    const sken = new THREE.Sprite(new THREE.SpriteMaterial({ map: glodTex('rgba(255,214,160,0.9)', 'rgba(255,180,120,0.35)', 'rgba(255,160,110,0)'), transparent: true, depthWrite: false, fog: false, opacity: 0.85 }));
    sken.scale.setScalar(150); scene.add(sken);

    // ---- släden, hästen, kusken, Sten och ryttarna ----
    const sl = slade(); scene.add(sl);
    const hast = dragHast(); hast.rotation.y = Math.PI / 2; scene.add(hast);
    // Sten halvligger i släden med ryggen mot fällen och benen under fällen. Höften är vridpunkten: W (plats och riktning) > W2 (lutningen bakåt) > personen.
    const S = person('sten'), Sd = S.userData, W = new THREE.Group(), W2 = new THREE.Group(), HOFT = 0.545;
    W.position.set(-0.25, 0.48, 0); W.rotation.y = Math.PI / 2; W2.rotation.x = -0.85; S.position.y = -HOFT; W2.add(S); W.add(W2); sl.add(W);
    sitt(S); Sd.benV.rotation.set(-0.72, 0, 0.04); Sd.benH.rotation.set(-0.72, 0, -0.04); Sd.armV.rotation.set(-0.62, 0, 0.3); Sd.armH.rotation.set(-0.62, 0, -0.3); Sd.huvud.rotation.x = 0.5; Sd.ansikte('sorg', 0.35);
    // ögonlocken: de sluts till sist (lika hudfärg som ansiktet), och ljusglimten i ögonen släcks
    const lock = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * 0.044, 0.127, 0.1105); g.add(mbDel(b => b.box(0, -0.034, 0, 0.031, 0.034, 0.006, '#e2b48e', { low: '#d0a07c' }))); g.scale.y = 0.001; Sd.huvud.add(g); return g; });
    // kusken på brädan längst fram, med tömmarna i händerna
    const ku = person('kusk'), Kd = ku.userData, KW = new THREE.Group(); KW.position.set(0.83, 0.14, 0); KW.rotation.y = Math.PI / 2; KW.add(ku); sl.add(KW);
    sitt(ku); Kd.benV.rotation.set(-1.25, 0, 0.08); Kd.benH.rotation.set(-1.25, 0, -0.08);
    const tommar = [stang('#2a1e16', 0.022), stang('#2a1e16', 0.022)];
    // två ryttare på släden vänstra sida, den ena före och den andra efter (kameran står mest på den högra)
    const ryttare = [[person('svenn1'), 6.2, -3.3, 0.4], [person('svenn2'), -6.0, -2.2, 2.1]].map(([g, dx, dz, fas]) => { g.rotation.y = Math.PI / 2; scene.add(g); return { g, dx, dz, fas }; });
    // spåren efter medarna
    const spar = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat('#aab3c6'), 1600); spar.count = 0; spar.receiveShadow = true; spar.frustumCulled = false; scene.add(spar);
    const sparAdd = (x, z, w, d) => { if (spar.count >= 1600) return; _m.compose(_p.set(x, 0.006, z), _q.identity(), _s.set(w, 0.012, d)); spar.setMatrixAt(spar.count++, _m); spar.instanceMatrix.needsUpdate = true; };
    const flingor = sno(1500, [0, 0, 0], [40, 16, 30], { v: 0.9, vind: 1.5, size: 0.075 }, '#e8eef8'); flingor.material.opacity = 0.45;
    const tunga = sno(900, [0, 0, 0], [30, 14, 24], { v: 1.6, vind: 3.2, size: 0.1 }, '#eef2f8'); tunga.material.opacity = 0;

    // ---- andedräkten: små moln i kylan ----
    const andT = glodTex('rgba(255,255,255,0.9)', 'rgba(240,244,250,0.45)', 'rgba(255,255,255,0)');
    function puff(p, dir, storlek, styrka) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: andT, color: lin('#eef2f8'), transparent: true, opacity: 0, depthWrite: false })); s.position.copy(p); scene.add(s); let t = 0; const v = dir.clone();
      uppdat.push(dt => { t += dt; const f = t / 2.0; s.position.addScaledVector(v, dt * (1 - f * 0.7)); s.position.y += dt * 0.07; s.scale.setScalar(storlek * (0.3 + f * 1.4)); s.material.opacity = styrka * Math.min(1, t * 5) * Math.pow(1 - f, 1.5);
        if (t >= 2.0) { scene.remove(s); s.material.dispose(); return true; } });
    }
    const _mun = new THREE.Vector3(), _fram = new THREE.Vector3();
    const munPos = (g, z) => { g.userData.huvud.localToWorld(_mun.set(0, 0.035, 0.16)); g.userData.huvud.localToWorld(_fram.set(0, 0.0, 0.16 + (z || 0.5))); return _fram.sub(_mun).normalize(); };

    // ---- läget ----
    const T = { s: -30, v: 0, vMal: 0, vGa: 1.05, vRyck: 2.4, ryckT: 0, stopp: false, w: 0, kraft: 1, vader: 0, lever: true, andS: 0.8, andK: 2.2, andH: 1.4, sparX: -31, hovW: 0, medT: 0, ryck: 0, lock: 0, sjunk: 0, vand: 0 };
    const pos = new THREE.Vector3(T.s, 0, 0), _h = new THREE.Vector3(), _b = new THREE.Vector3();
    uppdat.push(dt => {
      const t = nu() / 1000;
      T.vMal = T.stopp ? 0 : nu() < T.ryckT ? T.vRyck : T.vGa;          // ett tryck: hästen travar en stund, sedan skritt igen
      T.v += klamp(T.vMal - T.v, -dt * 0.8, dt * 1.5); if (T.v < 0.003 && T.stopp) T.v = 0;
      T.s += T.v * dt; pos.x = T.s; sl.position.x = T.s; hast.position.set(T.s + HAST_X, 0, 0);
      const f = klamp(T.v / 0.9, 0, 1), trav = klamp((T.v - 1.15) / 1.0, 0, 1), w0 = T.w; T.w += dt * (1.2 + T.v * 2.9) * (f > 0.01 ? 1 : 0);
      hastGa(hast, T.w, f, trav);
      if (f > 0.15 && Math.floor(T.w / (Math.PI / 2)) !== Math.floor(w0 / (Math.PI / 2))) Ljud.hov(0.5 + 0.6 * trav);
      T.medT -= dt; if (T.v > 0.2 && T.medT <= 0) { T.medT = 0.5; Ljud.mede(Math.min(1, T.v / 1.6)); }
      // ryttarna följer med i samma takt
      for (const r of ryttare) { r.g.position.set(T.s + r.dx, 0, r.dz); rida(r.g, T.w * 0.96 + r.fas); for (let i = 0; i < 4; i++) r.g.userData.hb[i].rotation.x *= f; r.g.userData.hast.position.y *= f; }
      // spåren efter de två medarna
      while (T.sparX + 0.34 < T.s) { T.sparX += 0.34; sparAdd(T.sparX + 0.9, -0.42, 0.36, 0.075); sparAdd(T.sparX + 0.9, 0.42, 0.36, 0.075); }
      // kusken: tömmarna i händerna, ett ryck när spelaren driver på
      T.ryck = Math.max(0, T.ryck - dt * 3.2); const ry = Math.sin(T.ryck * Math.PI);
      if (T.vand <= 0) { Kd.armV.rotation.set(-1.05 - 0.4 * ry, 0, 0.12); Kd.armH.rotation.set(-1.05 - 0.4 * ry, 0, -0.12); Kd.kropp.rotation.x = 0.06 + 0.06 * ry; Kd.kropp.position.y = SITT_Y + Math.sin(t * 1.5) * 0.003; }
      else { const v = mjuk(klamp(T.vand, 0, 1)); Kd.huvud.rotation.y = -1.15 * v; Kd.kropp.rotation.y = -0.6 * v; Kd.armV.rotation.set(-1.05 + 0.55 * v, 0, 0.12); Kd.armH.rotation.set(-1.05 + 0.55 * v, 0, -0.12); Kd.huvud.rotation.x = 0.22 * v; Kd.ansikte('sorg', 0.7 * v); }
      sl.updateMatrixWorld(true); hast.updateMatrixWorld(true);
      for (const s of [0, 1]) { const arm = s ? 'armH' : 'armV'; _h.copy(handPos(ku, arm)); hast.userData.hast.localToWorld(_b.set(s ? 0.08 : -0.08, 0.84, 0.66)); stangMellan(tommar[s], _h, _b); }
      // andedräkten: hästens, kuskens och Stens. Hans blir svagare.
      T.andH -= dt; if (T.andH <= 0) { T.andH = T.v > 1.2 ? 1.0 : 1.9; const hh = hast.userData.hast; hh.localToWorld(_h.set(0, 0.86, 0.76)); hh.localToWorld(_b.set(0, 0.7, 1.2)); puff(_h, _b.sub(_h).normalize().multiplyScalar(0.35), 0.5, 0.42); }
      T.andK -= dt; if (T.andK <= 0) { T.andK = 2.8; const d = munPos(ku); puff(_mun, d.multiplyScalar(0.22), 0.28, 0.3); }
      T.andS -= dt; if (T.lever && T.andS <= 0) { T.andS = 2.1 + (1 - T.kraft) * 2.6; const d = munPos(S); puff(_mun, d.multiplyScalar(0.16 + 0.14 * T.kraft), 0.26 + 0.36 * T.kraft, 0.32 + 0.45 * T.kraft); Ljud.andas(0.12 + 0.25 * T.kraft); }
      // ögonen sluts och huvudet sjunker åt sidan
      for (const l of lock) l.scale.y = Math.max(0.001, mjuk(klamp(T.lock, 0, 1))); Sd.glimt.visible = T.lock < 0.6;
      { const k = mjuk(klamp(T.sjunk, 0, 1)); Sd.huvud.rotation.set(0.5 + 0.05 * k, 0.22 * k, 0.34 * k); Sd.ansikte('sorg', 0.35 * (1 - k)); }
      // vädret: mer snö och mindre ljus ju längre färden går
      const vd = T.vader; flingor.material.opacity = 0.45 + 0.4 * vd; tunga.material.opacity = 0.75 * vd; scene.fog.far = mix(330, 140, vd); scene.fog.near = mix(40, 18, vd); sol.intensity = mix(0.52, 0.12, vd); hemi.intensity = mix(0.64, 0.5, vd); sken.material.opacity = mix(0.85, 0.15, vd);
      flingor.position.set(T.s, 0, 0); tunga.position.set(T.s, 0, 0);
      sol.position.set(T.s - 45, 20, 36); sol.target.position.set(T.s, 0, 0); sken.position.set(T.s - 280, 14, 190);
    });
    const huvud = () => Sd.huvud.localToWorld(new THREE.Vector3(0, 0.36, 0));
    return { T, pos, sten: S, kusk: ku, huvud, ryttare };
  }

  async function isFilm() {
    svartV = svartM = 1; uppdat = []; skyltar.forEach(s => s.e.remove()); skyltar = []; kam.bas = null;
    kort('Mälarens is', 'Februari 1520'); vind(0.6); musikVol(0.6, 4); await vanta(3.4); kort(null); await vanta(0.9); if (hopp) return;
    const R = fjarden(), T = R.T; T.v = T.vGa;
    kam.bas = R.pos;
    // 1. Långt ute: släden och ryttarna är små mitt på den vita fjärden.
    kamera([-24, 10, 30], [-18, 7.5, 23], [5, 0.4, 0], [5, 0.6, 0], 10, 32); svart(0, 2.4);
    const sk = skylt('Sten Sture', R.huvud); await vanta(1.8); sk.visa(); await vanta(0.6);
    text('Svårt sårad av en kanonkula vid Åsunden dras Sten Sture på släden hem mot Stockholm.'); await vanta(7); if (hopp) return;
    text(''); sk.gom(); await vanta(0.5);
    // 2. Spelaren kör. Kameran följer släden: från sidan, bakifrån över kuskens axel, och till sist nära Sten.
    musikVol(0.42, 3);
    kamera([3.2, 1.25, 4.5], [2.6, 1.15, 3.9], [0.0, 0.8, 0], [0.2, 0.82, 0], 9, 40);
    const t0 = nu(); let klipp = 0;
    uppdat.push(() => {
      const t = (nu() - t0) / 1000; if (hopp) return true;
      T.kraft = 1 - 0.68 * klamp(t / 23, 0, 1); T.vader = klamp((t - 4) / 20, 0, 1); T.vGa = mix(1.05, 0.78, klamp(t / 23, 0, 1));          // hästen går tyngre, snön tätnar, och hans andetag blir svagare
      if (klipp === 0 && t > 8) { klipp = 1; kamera([-3.3, 1.78, -1.35], [-2.7, 1.68, -1.05], [3.0, 0.9, 0.25], [3.3, 0.9, 0.25], 8, 42); }
      if (klipp === 1 && t > 16) { klipp = 2; R.ryttare[1].g.visible = false; kamera([0.62, 1.47, 1.12], [0.48, 1.43, 1.0], [-0.72, 0.93, 0], [-0.73, 0.92, 0], 10, 36); }
      if (T.klar) return true;
    });
    await tryck('Kör', 8, () => { T.ryck = 1; Ljud.snart(); T.vRyck = mix(2.4, 1.7, 1 - T.kraft); T.ryckT = nu() + 1700; }, 6, 2.6, { glyf: '»', stil: 'is' });
    while (!hopp && (nu() - t0) / 1000 < 21) await vanta(0.2);
    if (hopp) return;
    // 3. Släden stannar. Hästen frustar. Han andas en sista gång, ögonen sluts.
    T.klar = true; T.stopp = true; T.kraft = 0.3;
    R.ryttare[1].g.visible = false; kamera([0.5, 1.3, 1.0], [0.36, 1.22, 0.88], [-0.73, 0.96, 0], [-0.74, 0.95, 0], 11, 34);
    await vanta(3.2); if (hopp) return; Ljud.frust(); musikVol(0.85, 5);
    await vanta(2.6); if (hopp) return;
    T.andS = 0; T.kraft = 0.12; await vanta(0.3); T.lever = false;
    { let t = 0; uppdat.push(dt => { if (hopp) return true; t += dt; T.lock = t / 2.2; T.sjunk = (t - 1.2) / 2.6; if (t > 4) return true; }); }
    await vanta(5.2); if (hopp) return;
    // 4. Kusken vänder sig om, och vi ser det han ser.
    kamera([2.4, 1.5, 1.7], [2.3, 1.48, 1.6], [0.2, 1.05, 0], [0.15, 1.03, 0], 4.5, 36);
    { let t = 0; uppdat.push(dt => { if (hopp) return true; t += dt; T.vand = (t - 0.6) / 1.8; if (t > 3) return true; }); }
    await vanta(4.2); if (hopp) return;
    kamera([1.4, 1.72, 0.95], [1.32, 1.7, 0.9], [-0.72, 0.92, 0.02], [-0.73, 0.9, 0.02], 5, 36);
    await vanta(4.6); if (hopp) return;
    // 5. Högt över fjärden: släden står stilla i snön. En klocka långt borta.
    R.ryttare[1].g.visible = true; kamera([-5, 2.6, 7.2], [-15, 15, 27], [0.6, 0.7, 0], [2.2, 0, 0], 13, 36);
    await vanta(1.6); Ljud.klocka(92, 0.14); await vanta(0.6);
    text('Den 3 februari dör Sten Sture här, på Björkfjärden. Han är inte ens trettio år gammal.'); await vanta(3.0); Ljud.klocka(92, 0.12); await vanta(5.0); if (hopp) return;
    text(''); musikVol(0, 4); svart(1, 2.8); vind(0); await vanta(3.0);
  }

  // knappen: ett rött sigill att trycka på (eller mellanslag/Enter). n tryck; fn(k) för varje. Den som inte trycker får det gjort åt sig:
  // först efter forst sekunder, sedan ett efter vart sedan sekunder.
  // o.glyf = tecknet på knappen, o.stil = 'is' för en kall blå knapp (släden på isen).
  function tryck(etikett, n, fn, forst, sedan, o) {
    return new Promise(r => {
      const e = dom.tryck, knapp = e.querySelector('button'), prick = e.querySelector('.prickar'); e.querySelector('span').textContent = etikett; prick.innerHTML = '<i></i>'.repeat(n);
      knapp.dataset.g = (o && o.glyf) || '♛'; e.classList.toggle('is', !!(o && o.stil === 'is'));
      let k = 0, sist = nu(), vant = forst; e.classList.add('syns');
      const slut = () => { e.classList.remove('syns'); knapp.removeEventListener('pointerdown', tr); removeEventListener('keydown', tang); r(); };
      const ett = sjalv => { if (k >= n) return; k++; sist = nu(); if (sjalv) vant = Math.max(vant, forst * 0.75); else vant = sedan; prick.children[k - 1].classList.add('full'); knapp.classList.remove('tryckt'); void knapp.offsetWidth; knapp.classList.add('tryckt'); fn(k - 1); if (k >= n) setTimeout(slut, 350); };
      const tr = ev => { ev.preventDefault(); ev.stopPropagation(); ett(true); };
      const tang = ev => { if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); ev.stopPropagation(); ett(true); } };
      knapp.addEventListener('pointerdown', tr); addEventListener('keydown', tang);
      uppdat.push(() => { if (k >= n) return true; if (!aktiv || hopp) { slut(); return true; } if (nu() - sist > vant * 1000) ett(false); });
    });
  }

  // ---- loopen --------------------------------------------------------------------------------------------------
  let sist = 0;
  function loop() {
    if (!aktiv) return; requestAnimationFrame(loop);
    const t = nu(), dt = Math.min(0.05, (t - (sist || t)) / 1000); sist = t;
    svartV += klamp(svartM - svartV, -svartFart * dt, svartFart * dt); dom.svart.style.opacity = svartV.toFixed(3);
    for (let i = 0; i < uppdat.length; i++) if (uppdat[i](dt) === true) { uppdat.splice(i, 1); i--; }
    ljudUpp(dt);
    if (scene) { kamUpp(dt); rita(); skyltUpp(); }
  }
  function storlek() { if (!renderer) return; const w = dom ? dom.r.clientWidth : innerWidth, h = dom ? dom.r.clientHeight : innerHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }

  const F = V.Film1512 = {
    // kor(klar, o): o.rot = sökvägen till audio/, o.musik = musikfilen (null: ingen musik, för den som har stängt av musiken i spelet).
    // klar(sett) körs när filmen är slut eller hoppad över, och duken är borta. sett = filmen gick till slutet.
    async kor(klar, o) {
      o = o || {}; rot = o.rot || ''; const film = o.film || '1512'; musikFil = o.musik === undefined ? rot + (film === 'sigill' ? 'audio/sigill.mp3' : 'audio/isen.mp3') : o.musik; klarFn = klar; aktiv = true; hopp = false; uppdat = []; skyltar = []; F.sett = false;
      renderer = new THREE.WebGLRenderer({ antialias: true }); renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.outputEncoding = THREE.sRGBEncoding;
      renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      cam = new THREE.PerspectiveCamera(38, 16 / 9, 0.05, 400);
      mater();
      byggDom(); kontur(); storlek(); addEventListener('resize', storlek); ljudStart(); sist = 0; loop();
      kam.bas = null;
      try { if (film === 'sigill') { await sigillFilm(); F.sett = !hopp; } else if (film === 'isen') { await isFilm(); F.sett = !hopp; } else { if (!o.scen || o.scen === 1) await vasteras(); if (!hopp && (!o.scen || o.scen === 2)) await arboga(); if (!hopp && (!o.scen || o.scen === 3)) await stockholmScen(); F.sett = !hopp && !o.scen; } } catch (e) { console.error('Film 1512', e); }
      F.slut();
    },
    hoppa() { hopp = true; },
    aktiv() { return aktiv; },
    sett: false,
    slut() {
      if (!aktiv) return; aktiv = false; removeEventListener('resize', storlek);
      try { if (musik) { musik.pause(); musik.src = ''; } if (ac) ac.close(); } catch (e) { /* ljudet är redan borta */ }
      if (dom) dom.r.remove(); dom = null; if (renderer) { renderer.dispose(); renderer.forceContextLoss && renderer.forceContextLoss(); } renderer = null; scene = null;
      const k = klarFn; klarFn = null; if (k) k(F.sett);
    },
    skottInfo() { return [skott, kam.dur]; },
    // för prov: bygg en kuliss och ställ kameran (fran, mot, fov) utan filmens förlopp. F.prov('kammaren', [x,y,z], [x,y,z], 38)
    prov(namn, fran, mot, fov) {
      if (!renderer) { aktiv = true; renderer = new THREE.WebGLRenderer({ antialias: true }); renderer.setPixelRatio(1); renderer.outputEncoding = THREE.sRGBEncoding; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        cam = new THREE.PerspectiveCamera(38, 16 / 9, 0.05, 400); mater(); byggDom(); kontur(); storlek(); sist = 0; loop(); }
      uppdat = []; skyltar.forEach(s => s.e.remove()); skyltar = []; F._t = { stalle, grepp, handPos, tittaMot, lyftLage, LYFT_Z }; F._R = ({ slottet, kammaren, arbogaUte, arbogaSal, stockholm, sal1517, fjarden })[namn](); F._scene = scene; F._renderer = renderer; svartV = svartM = 0; kamera(fran, fran, mot, mot, 1, fov || 38); kam.gung = 0; return F._R;
    }
  };
})();
