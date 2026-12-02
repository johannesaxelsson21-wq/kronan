// Landskapet: mark, vatten, skog och årstider. Allt ritas med egna färgprogram så att det går att zooma hur nära som helst.
(function () {
  'use strict';
  const V = window.VASA = window.VASA || {}, Geo = V.Geo, MB = V.MB, lin = V.hexToLin;
  const v3 = hex => { const c = lin(hex); return new THREE.Vector3(c.r, c.g, c.b); };

  // Gläntorna (V.Varld.fri): upp till FRI_N kapslar, en sträcka med en bredd (x1, z1, x2, z2 i uFri, radien i uFriR). Positiv radie: trädet kliver åt sidan,
  // ut mot kanten, och blir lite mindre ju längre in det stod. Negativ radie: trädet krymper bort. Samma kod i trädens färg, skuggor och djupbilden (efterbild.js).
  // FRI_N = hur många gläntor man lämnar in åt gången; skuggan får FRI_GPU platser, så att spåren där någon har gått (fri() nedan) ryms med.
  const FRI_N = 12, FRI_GPU = 24, FRI_DEKL = 'uniform vec4 uFri[' + FRI_GPU + ']; uniform float uFriR[' + FRI_GPU + '];',
    FRI_GLSL = '{ vec2 fip = instanceMatrix[3].xz; float fri = 1.0; vec2 friU = vec2(0.0);\n' +
      ' for (int i = 0; i < ' + FRI_GPU + '; i++) { float fr = uFriR[i]; if (fr == 0.0) break; vec4 fq = uFri[i]; vec2 pa = fip - fq.xy, ba = fq.zw - fq.xy; vec2 fv = pa - ba * clamp(dot(pa, ba) / max(dot(ba, ba), 0.0001), 0.0, 1.0); float fd = length(fv);\n' +
      '  if (fr < 0.0) fri = min(fri, smoothstep(-fr * 0.5, -fr, fd));\n' +
      '  else if (fd < fr) { float fk = 1.0 - fd / fr; vec2 fp = (fd > 0.001 ? fv / fd : vec2(0.7071)) * (fr - fd) * 0.85; if (dot(fp, fp) > dot(friU, friU)) friU = fp; fri = min(fri, 1.0 - 0.55 * fk); } }\n' +
      ' transformed.y -= (1.0 - fri) * 1.25; transformed.xz *= 0.6 + 0.4 * fri;\n' +
      ' if (dot(friU, friU) > 0.0) { vec3 fo = vec3(friU.x, 0.0, friU.y); vec3 c0 = instanceMatrix[0].xyz, c1 = instanceMatrix[1].xyz, c2 = instanceMatrix[2].xyz; transformed += vec3(dot(c0, fo) / dot(c0, c0), dot(c1, fo) / dot(c1, c1), dot(c2, fo) / dot(c2, c2)); } }';
  // Ett tryck på kartan (js/peta.js, Johannes 2026-11-29: "trycka på saker i kartvärlden och få en reaktion"): träden kring trycket svajar till,
  // de närmaste först och mest, och flaggorna fladdrar. uPeta = (x, z, när, radie), upp till PETA_N tryck på en gång. Samma kod i trädens färg,
  // skuggor och djupbilden (efterbild.js), annars hamnar kanten bredvid trädet. petaK = hur mycket ett tryck når punkten just nu (0 till 1).
  // Trädens egen gungning i vinden (och lövträden smalare när de är kala). Också i djupbilden (efterbild.js): där den saknades låg trädets mörka
  // kant en bit bredvid toppen och vandrade fram och tillbaka.
  const TRAD_SVAJ = 'if (aFx.y > 1.5) { transformed.xz *= 1.0 - 0.2 * uBare; }\n' +
    ' { vec3 sip = instanceMatrix[3].xyz; float sway = sin(uTime * 1.4 + sip.x * 0.8 + sip.z * 0.6) * 0.03 * transformed.y * transformed.y; transformed.x += sway; transformed.z += sway * 0.5; }';
  const PETA_N = 4, PETA_DEKL = 'uniform vec4 uPeta[' + PETA_N + '];',
    PETA_FN = 'float petaK(vec2 pp) { float pk = 0.0; for (int i = 0; i < ' + PETA_N + '; i++) { vec4 q = uPeta[i]; if (q.w <= 0.0) continue; float d = length(pp - q.xy), a = uTime - q.z - d * 0.15; if (d < q.w && a > 0.0) pk = max(pk, (1.0 - d / q.w) * smoothstep(0.0, 0.1, a) * exp(-a * 1.3)); } return pk; }',
    // Trädet man tryckte på (trycket står precis på det, d < 0,06) gungar som en fjäder: trycks ihop, sträcker på sig och svänger tillbaka
    // (Johannes 2026-11-29: "jag vill bara att de lätt ska göra något, och att det ska vara skönt att klicka"). Grannarna svajar bara lite.
    PETA_TRAD = '{ vec2 pq = instanceMatrix[3].xz, pu = vec2(0.0); float pb = 0.0;\n' +
      ' for (int i = 0; i < ' + PETA_N + '; i++) { vec4 q = uPeta[i]; if (q.w <= 0.0) continue; float d = length(pq - q.xy), a = uTime - q.z - d * 0.16; if (d >= q.w || a <= 0.0 || a > 4.0) continue;\n' +
      '  if (d < 0.06) { pb -= sin(a * 13.0) * exp(-a * 3.6); pu.x += 1.5 * sin(a * 9.0) * exp(-a * 2.2); continue; }\n' +
      '  vec2 dv = pq - q.xy + vec2(0.25, 0.0); float k = 1.0 - d / q.w; pu += dv / max(length(dv), 0.001) * k * k * 0.6 * sin(a * 8.5) * exp(-a * 1.8) * smoothstep(0.0, 0.05, a); }\n' +
      ' if (pb != 0.0) { transformed.y *= 1.0 + 0.22 * pb; transformed.xz *= 1.0 - 0.11 * pb; }\n' +
      ' if (dot(pu, pu) > 0.0) { vec3 po = vec3(pu.x, 0.0, pu.y) * 0.17 * transformed.y * transformed.y, p0 = instanceMatrix[0].xyz, p1 = instanceMatrix[1].xyz, p2 = instanceMatrix[2].xyz; transformed += vec3(dot(p0, po) / dot(p0, p0), dot(p1, po) / dot(p1, p1), dot(p2, po) / dot(p2, p2)); } }';

  // Den sönderslagna isen (Johannes 2026-12-02: "där man trycker tar man bort isen ... så man kan göra stora sammanhängande hål och inte små modeller
  // överallt"). peta.js räknar hur sönderslagen isen är i upp till IS_RUTOR rutor om IS_STOR x IS_STOR kartenheter (IS_N x IS_N punkter var), och
  // skriver det i uIsTex (fyra rutor i bredd, två i höjd): luminansen är skadan (0 hel, 1 krossad), alfa är nyisen (det var öppet vatten nyss).
  // Isen är delad i små flak (en Voronoi-väv, lite slingrig). Ett flak går sönder och blir öppet vatten när skadan i dess mitt är större än flakets
  // egen gräns (0,62 till 0,88), så att hålets kant följer flakens kanter och några flak blir kvar och guppar i hålet. Sprickorna går mellan flaken
  // och strålar ut från där man tryckt (uIsSlag: x, z, längd, frö). Vattnet och älvarna (Åsunden) ritar isen med isSkada().
  const IS_STOR = 8, IS_N = 128, IS_RUTOR = 8, IS_SLAG = 12;
  const ISEN_GLSL = `
    uniform sampler2D uIsTex; uniform vec3 uIsRuta[${IS_RUTOR}]; uniform vec4 uIsSlag[${IS_SLAG}]; uniform float uIsPa, uIsPx;
    vec2 isLas(vec2 p) {
      vec2 g = floor(p / ${IS_STOR}.0), uv = vec2(-1.0);
      for (int i = 0; i < ${IS_RUTOR}; i++) { vec3 r = uIsRuta[i]; if (r.z > 0.5 && r.x == g.x && r.y == g.y) { float fi = float(i); uv = (vec2(mod(fi, 4.0), floor(fi / 4.0)) + clamp(p / ${IS_STOR}.0 - g, ${0.5 / IS_N}, ${1 - 0.5 / IS_N})) / vec2(4.0, 2.0); } }
      if (uv.x < 0.0) return vec2(0.0);
      vec4 t = texture2D(uIsTex, uv); return vec2(t.r, t.a);
    }
    vec2 isH2(vec2 c) { vec3 p3 = fract(vec3(c.xyx) * vec3(0.1031, 0.1030, 0.0973)); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.xx + p3.yz) * p3.zy); }
    // en spricka: mörk springa (x) med ljus kant av krossad is (y), e = avståndet till sprickans mitt, w = dess halva bredd, px = en bildpunkt.
    // Är sprickan smalare än en bildpunkt bleknar den i stället för att flimra.
    vec2 isLinje(float e, float w, float px) { float f = clamp(w * 2.5 / px, 0.0, 1.0); return vec2(1.0 - smoothstep(w, w + px, e), 1.0 - smoothstep(w * 2.6, w * 2.6 + px, e)) * f; }
    // a = (öppet vatten, sprickornas springa, sprickornas ljusa kant, den vita iskanten mot vattnet), b = (nyis, ljust vatten under iskanten, flak som guppar (fas), 0)
    void isSkada(vec2 p, vec3 kam, out vec4 a, out vec4 b) {
      a = vec4(0.0); b = vec4(0.0);
      if (uIsPa < 0.5) return;
      vec2 dn = isLas(p); if (dn.x < 0.012 && dn.y < 0.012) return;
      float px = max(0.0012, length(kam - vec3(p.x, 0.0, p.y)) * uIsPx * 1.3);
      const float C = 0.11;
      vec2 w = p + (vec2(vnoise(p * 4.0), vnoise(p * 4.0 + 17.0)) - 0.5) * 0.1 + (vec2(vnoise(p * 11.0 + 5.0), vnoise(p * 11.0 + 29.0)) - 0.5) * 0.03;
      vec2 q = w / C, ci = floor(q), cf = fract(q), mg = vec2(0.0), mr = vec2(0.0); float md = 8.0;
      for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(float(i), float(j)), r = g + 0.08 + 0.84 * isH2(ci + g) - cf; float d = dot(r, r); if (d < md) { md = d; mr = r; mg = g; } }
      vec2 id = ci + mg; float h = hash12(id + 0.37);
      vec2 dc = isLas((q + mr) * C);
      float oppen = step(0.62 + 0.26 * h, dc.x), eK = 8.0, eS = 8.0;
      for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
        vec2 g = mg + vec2(float(i), float(j)), r = g + 0.08 + 0.84 * isH2(ci + g) - cf;
        if (dot(r - mr, r - mr) < 0.0001) continue;
        float e = dot(0.5 * (mr + r), normalize(r - mr)) * C;
        vec2 nid = ci + g; float nd = isLas((q + r) * C).x, no = step(0.62 + 0.26 * hash12(nid + 0.37), nd);
        if (no != oppen) eK = min(eK, e);
        else if (oppen < 0.5 && min(nd, dc.x) > 0.36 + 0.4 * hash12(id + nid)) eS = min(eS, e);
      }
      float kk = 0.5 * (1.0 - smoothstep(0.0, px, eK));
      a.x = oppen > 0.5 ? 1.0 - kk : kk;
      if (oppen > 0.5) b.y = (1.0 - smoothstep(0.0, 0.06, eK)) * smoothstep(0.0, 0.012 + px, eK);          // ljust under iskanten, men en mörk skugga precis vid den
      else { a.w = 1.0 - smoothstep(0.02, 0.02 + px, eK); b.z = dc.x > 0.6 ? 0.05 + 0.95 * h : 0.0; b.x = smoothstep(0.03, 0.7, dc.y) * (1.0 - smoothstep(0.5, 0.6, dc.x)); }          // nyisen syns när det frusit igen
      vec2 sp = isLinje(eS, 0.004, px);
      for (int k = 0; k < ${IS_SLAG}; k++) {
        vec4 s = uIsSlag[k]; if (s.z <= 0.0) continue;
        vec2 d = p - s.xy; float r = length(d); if (r > s.z || r < 0.001) continue;
        float n = 5.0 + floor(fract(s.w * 7.31) * 4.0), u = atan(d.y, d.x) / 6.2832 * n + s.w * 3.0, kr = floor(u + 0.5);
        float lk = s.z * (0.6 + 0.4 * hash12(vec2(kr, s.w * 91.0)));
        float vr = (vnoise(vec2(r * 7.0, kr * 3.1 + s.w * 37.0)) - 0.5) * 0.06 / max(r, 0.04);
        if (r < lk) sp = max(sp, isLinje(r * sin(min(abs((u - kr) * 6.2832 / n - vr), 1.4)), 0.0105 * (1.0 - r / lk * 0.85), px));          // strålen slingrar sig och smalnar av
        float r0 = lk * 0.45, ak = (kr - s.w * 3.0) / n * 6.2832 + (vnoise(vec2(r0 * 7.0, kr * 3.1 + s.w * 37.0)) - 0.5) * 0.06 / r0, sg = hash12(vec2(kr, s.w)) < 0.5 ? -1.0 : 1.0;
        vec2 bd = vec2(cos(ak + 0.5 * sg), sin(ak + 0.5 * sg)), v = p - s.xy - vec2(cos(ak), sin(ak)) * r0; float t = dot(v, bd), bl = lk * 0.35;
        if (t > 0.0 && t < bl) sp = max(sp, isLinje(abs(v.x * bd.y - v.y * bd.x), 0.0065 * (1.0 - t / bl * 0.85), px));
      }
      sp *= smoothstep(0.012, 0.05, dn.x); a.y = sp.x; a.z = sp.y;
    }
  `;

  // Gemensamma värden som alla färgprogram läser (tid, årstid, sol).
  const U = V.U = {
    uFri: { value: Array.from({ length: FRI_GPU }, () => new THREE.Vector4()) }, uFriR: { value: new Float32Array(FRI_GPU) },          // gläntor kring dem som rör sig, så att ingen går genom ett träd (se FRI_GLSL)
    uPeta: { value: Array.from({ length: PETA_N }, () => new THREE.Vector4()) },          // tryck på kartan som får träd och flaggor att röra sig (se PETA_TRAD)
    uTime: { value: 0 }, uSnow: { value: 0 }, uGreen: { value: 1 }, uAutumn: { value: 0 }, uBare: { value: 0 }, uIce: { value: 0 }, uCloud: { value: 1 },
    uCropCol: { value: v3('#7fae3a') }, uCropAmt: { value: 1 }, uMap: { value: new THREE.Vector2(Geo.W, Geo.H) }, uParch: { value: v3('#e6d7b8') },
    uSunDir: { value: new THREE.Vector3(-0.45, 0.6, 0.55).normalize() }, uSunCol: { value: new THREE.Vector3(1, 0.95, 0.85) }, uAmb: { value: new THREE.Vector3(0.5, 0.55, 0.65) },
    uPaint: { value: null }, uData: { value: null }, uFlat: { value: new THREE.Vector3(1, 1, 1) },      // uFlat = ljuset på en plan yta, så att isen får samma ljus som snön
    // den sönderslagna isen (se ISEN_GLSL och peta.js): rutorna, var sprickorna strålar ut ifrån, om något alls är sönder, och hur stor en bildpunkt är
    uIsTex: { value: (() => { const t = new THREE.DataTexture(new Uint8Array(IS_N * 4 * IS_N * 2 * 2), IS_N * 4, IS_N * 2, THREE.LuminanceAlphaFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; return t; })() },
    uIsRuta: { value: Array.from({ length: IS_RUTOR }, () => new THREE.Vector3()) }, uIsSlag: { value: Array.from({ length: IS_SLAG }, () => new THREE.Vector4()) }, uIsPa: { value: 0 }, uIsPx: { value: 0.002 }
  };

  const NOISE = `
    float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
    float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.0-2.0*f);
      return mix(mix(hash12(i), hash12(i+vec2(1.,0.)), u.x), mix(hash12(i+vec2(0.,1.)), hash12(i+vec2(1.,1.)), u.x), u.y); }
    float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a*vnoise(p); p = p*2.03 + vec2(11.7,-5.3); a *= .5; } return s/0.9375; }
  `;
  const EDGE = `
    { vec2 ep = vWPos.xz; float eg = min(min(ep.x + uMap.x*0.5, uMap.x*0.5 - ep.x), min(ep.y + uMap.y*0.5, uMap.y*0.5 - ep.y));
      float ef = smoothstep(0.0, 18.0, eg + (fbm(ep*0.09) - 0.5)*14.0); gl_FragColor.rgb = mix(uParch, gl_FragColor.rgb, ef); }
  `;

  // ---- årstider -----------------------------------------------------------------------------
  // t = 0 är nyår, 0.5 är midsommar. Tolv värden per kurva, ett för mitten av varje månad.
  const K = {
    snow: [1, 1, 0.86, 0.48, 0.12, 0, 0, 0, 0, 0.06, 0.45, 0.85],
    green: [0.05, 0.05, 0.1, 0.35, 0.8, 1, 1, 0.95, 0.8, 0.5, 0.2, 0.08],
    autumn: [0, 0, 0, 0, 0, 0, 0, 0.05, 0.5, 1, 0.6, 0],
    bare: [1, 1, 1, 0.75, 0.1, 0, 0, 0, 0, 0.25, 0.85, 1],
    ice: [1, 1, 0.9, 0.4, 0, 0, 0, 0, 0, 0, 0.15, 0.7],
    crop: [0, 0, 0, 0.1, 0.5, 0.9, 1, 1, 0.75, 0.35, 0, 0],
    sunEl: [20, 24, 31, 39, 46, 51, 50, 45, 38, 30, 23, 19]
  };
  const CROPC = ['#7fae3a', '#7fae3a', '#7fae3a', '#7fae3a', '#7fae3a', '#86ad3c', '#a3ad42', '#c9a94a', '#bfa258', '#ab9660', '#8f8455', '#7fae3a'];
  const SUNC = ['#ffd2a6', '#ffd8b0', '#ffe2c0', '#ffeacc', '#fff0d6', '#fff3dc', '#fff3dc', '#ffefd2', '#ffe6c2', '#ffdcb2', '#ffd4a8', '#ffcfa2'];
  const AMBC = ['#8fa4d6', '#93a8d6', '#9bb0d8', '#a3b8da', '#a9bfdc', '#adc4de', '#adc4de', '#a9bfda', '#a3b6d6', '#9aacd4', '#92a4d4', '#8ea2d6'];
  function key(arr, t) { const m = ((t % 1) + 1) % 1 * 12 - 0.5, i = Math.floor(m), f = m - i, a = arr[(i + 12) % 12], b = arr[(i + 13) % 12]; return a + (b - a) * f; }
  function keyCol(arr, t) { const m = ((t % 1) + 1) % 1 * 12 - 0.5, i = Math.floor(m), f = m - i; return lin(arr[(i + 12) % 12]).clone().lerp(lin(arr[(i + 13) % 12]), f); }
  const season = { t: 0.5, sunEl: 50, snow: 0 };
  function setSeason(t) {
    season.t = t;
    U.uSnow.value = season.snow = key(K.snow, t); U.uGreen.value = key(K.green, t); U.uAutumn.value = key(K.autumn, t); U.uBare.value = key(K.bare, t); U.uIce.value = key(K.ice, t);
    U.uCropAmt.value = key(K.crop, t); const cc = keyCol(CROPC, t); U.uCropCol.value.set(cc.r, cc.g, cc.b);
    season.sunEl = key(K.sunEl, t); season.sunCol = keyCol(SUNC, t); season.ambCol = keyCol(AMBC, t);
    const el = season.sunEl * Math.PI / 180, az = -0.72;      // solen står i sydväst
    U.uSunDir.value.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).normalize();
    U.uSunCol.value.set(season.sunCol.r, season.sunCol.g, season.sunCol.b); U.uAmb.value.set(season.ambCol.r, season.ambCol.g, season.ambCol.b);
  }
  // Hur mycket snö som ligger på en plats just nu (samma räkning som i färgprogrammen).
  function snowAt(x, z) { const latN = 0.5 - z / Geo.H, s = U.uSnow.value * 1.25 + (latN - 0.5) * 0.5 + Geo.groundAt(x, z) * 0.05; return Geo.smooth(0.5, 0.72, s); }
  function iceAt(x, z) { return U.uIce.value > 0.55 && Geo.heightAt(x, z) < 0 && (Geo.freshAt(x, z) > 0.5 || Geo.sdAt(x, z) > -3.5); }

  // ---- målad mark: älvar (röd), stigar och gårdsplaner (grön), åkrar (blå) -------------------
  const Paint = {
    init() {
      const cw = 4096, ch = Math.round(cw * Geo.H / Geo.W); this.cw = cw; this.ch = ch;
      const c = this.canvas = document.createElement('canvas'); c.width = cw; c.height = ch;
      const x = this.ctx = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, cw, ch); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round'; x.lineJoin = 'round';
      this.k = cw / Geo.W;
      const t = this.tex = new THREE.CanvasTexture(c); t.flipY = false; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4;
      U.uPaint.value = t;
    },
    X(x) { return (x / Geo.W + 0.5) * this.cw; }, Z(z) { return (z / Geo.H + 0.5) * this.ch; },
    line(pts, w, color, soft) {
      const x = this.ctx; x.strokeStyle = color;
      for (let pass = 0; pass < (soft ? 3 : 1); pass++) {
        x.globalAlpha = soft ? [0.3, 0.4, 0.6][pass] : 1; x.lineWidth = Math.max(1, w * this.k * (soft ? [1.9, 1.35, 0.85][pass] : 1));
        x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(this.X(p[0]), this.Z(p[1])) : x.moveTo(this.X(p[0]), this.Z(p[1]))); x.stroke();
      }
      x.globalAlpha = 1;
    },
    river(pts, w) { this.line(pts, w, '#ff0000', true); },
    road(pts, w) { this.line(pts, w || 0.16, '#00ff00', true); },
    yard(x, z, r) { const c = this.ctx, g = c.createRadialGradient(this.X(x), this.Z(z), 0, this.X(x), this.Z(z), r * this.k); g.addColorStop(0, 'rgba(0,255,0,0.85)'); g.addColorStop(0.6, 'rgba(0,255,0,0.6)'); g.addColorStop(1, 'rgba(0,255,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(this.X(x), this.Z(z), r * this.k, 0, 7); c.fill(); },
    field(x, z, w, d, ang) { const c = this.ctx; c.save(); c.translate(this.X(x), this.Z(z)); c.rotate(ang); c.fillStyle = '#0000ff'; c.fillRect(-w / 2 * this.k, -d / 2 * this.k, w * this.k, d * this.k); c.restore(); },
    commit() { this.tex.needsUpdate = true; }
  };

  // ---- marken -------------------------------------------------------------------------------
  function buildTerrain() {
    const G = Geo.G, NX = Geo.NX, NZ = Geo.NZ, n = NX * NZ, C = Geo.CELL;
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), bio = new Float32Array(n * 4), sd = new Float32Array(n);
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
      const k = j * NX + i;
      pos[3 * k] = -Geo.W / 2 + i * C; pos[3 * k + 1] = G.height[k]; pos[3 * k + 2] = -Geo.H / 2 + j * C;
      const hl = G.height[j * NX + Math.max(0, i - 1)], hr = G.height[j * NX + Math.min(NX - 1, i + 1)], hu = G.height[Math.max(0, j - 1) * NX + i], hd = G.height[Math.min(NZ - 1, j + 1) * NX + i];
      const nx = hl - hr, nz = hu - hd, ny = 2 * C, l = Math.hypot(nx, ny, nz);
      nor[3 * k] = nx / l; nor[3 * k + 1] = ny / l; nor[3 * k + 2] = nz / l;
      bio[4 * k] = G.forest[k]; bio[4 * k + 1] = G.field[k]; bio[4 * k + 2] = G.shoreF[k]; bio[4 * k + 3] = G.rock[k]; sd[k] = G.sd[k];
    }
    const idx = new Uint32Array(Geo.GW * Geo.GH * 6); let q = 0;
    for (let j = 0; j < Geo.GH; j++) for (let i = 0; i < Geo.GW; i++) { const a = j * NX + i, b = a + 1, c = a + NX, d = c + 1; idx[q++] = a; idx[q++] = c; idx[q++] = b; idx[q++] = b; idx[q++] = c; idx[q++] = d; }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    g.setAttribute('aBio', new THREE.BufferAttribute(bio, 4)); g.setAttribute('aSd', new THREE.BufferAttribute(sd, 1)); g.setIndex(new THREE.BufferAttribute(idx, 1));
    g.computeBoundingSphere();

    const m = new THREE.MeshPhongMaterial({ color: 0xffffff, specular: 0x000000, shininess: 1 });
    const C3 = { cGrassA: '#7a9f3a', cGrassB: '#4f8431', cGrassDry: '#948f55', cGrassAut: '#a39240', cFloor: '#2e5227', cMoss: '#426c2d', cSoil: '#6b5031', cRock: '#93908a', cRockD: '#6d6b68',
      cSand: '#d6c38f', cHeath: '#7f8650', cDirt: '#8a6c45', cSnow: '#eef3fb', cSnowPack: '#d5dcea', cRiver: '#3a8aa6', cIce: '#c3dbee', cBed: '#24555c', cReed: '#6f8a3a' };
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, U); for (const k in C3) sh.uniforms[k] = { value: v3(C3[k]) };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aBio; attribute float aSd; varying vec4 vBio; varying float vSd; varying vec3 vWPos; varying vec3 vWNor;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvBio = aBio; vSd = aSd; vWPos = transformed; vWNor = normal;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        varying vec4 vBio; varying float vSd; varying vec3 vWPos; varying vec3 vWNor;
        uniform float uTime, uSnow, uGreen, uAutumn, uCropAmt, uCloud; uniform vec3 uCropCol, uParch; uniform vec2 uMap; uniform sampler2D uPaint;
        uniform vec3 ${Object.keys(C3).join(', ')};
        ${NOISE}
        ${ISEN_GLSL}
        vec3 terrainColor() {
          vec2 p = vWPos.xz; float h = vWPos.y;
          float n1 = fbm(p * 0.33), n2 = fbm(p * 1.7 + 13.0), n3 = vnoise(p * 7.0 + 3.0);
          vec4 paint = texture2D(uPaint, p / uMap + 0.5);
          float slope = 1.0 - normalize(vWNor).y;
          vec3 grass = mix(cGrassA, cGrassB, smoothstep(0.3, 0.7, n1));
          grass = mix(cGrassDry, grass, uGreen); grass = mix(grass, cGrassAut, uAutumn * 0.55);
          float fo = smoothstep(0.3, 0.7, vBio.x + (n2 - 0.5) * 0.35);
          vec3 col = mix(grass, mix(cFloor, cMoss, n2), fo * 0.8);
          // åkrarnas lapptäcke
          vec2 cell = floor(p / 2.6 + vec2(n1, n2) * 0.5); float plot = hash12(cell);
          float lapp = step(1.0 - vBio.y * 0.85, plot) * step(0.2, vBio.y) * (1.0 - fo);
          float fieldAmt = max(lapp, paint.b);
          float ang = plot * 6.283, stripe = 0.5 + 0.5 * sin(dot(p, vec2(cos(ang), sin(ang))) * 16.0), kind = fract(plot * 7.31);
          vec3 soil = cSoil * (0.85 + 0.3 * stripe);
          vec3 crop = mix(soil, uCropCol * (0.9 + 0.2 * stripe), uCropAmt * step(0.25, kind));
          crop = mix(crop, grass * 1.06, step(kind, 0.25) * 0.8);
          col = mix(col, crop, fieldAmt);
          // klippor, strand, fjäll
          float rocky = smoothstep(0.38, 0.72, vBio.w + (n2 - 0.5) * 0.4 + slope * 3.0);
          vec3 rock = mix(cRockD, cRock, n3);
          col = mix(col, rock, rocky * 0.85);
          float shore = smoothstep(0.17, 0.05, h) * (1.0 - smoothstep(0.0, 0.5, vBio.w));
          float klipp = smoothstep(0.3, 0.46, 0.5 - p.y / uMap.y + (n1 - 0.5) * 0.12);          // norr om Skåne är kusten klippor, inte sand
          vec3 strand = mix(cSand * (0.92 + 0.16 * n3), mix(cRock, cSand, 0.25) * (0.8 + 0.3 * n3), klipp);
          col = mix(col, mix(strand, mix(cReed, grass, 0.4), vBio.z), shore);
          float fjall = smoothstep(2.5, 3.3, h + (n1 - 0.5) * 0.8);
          col = mix(col, mix(cHeath, rock, n2 * 0.7), fjall * 0.9);
          col = mix(col, cDirt * (0.85 + 0.3 * n3), paint.g * 0.9);
          col *= 0.88 + 0.24 * n2;
          col = mix(cBed, col, smoothstep(-0.1, 0.01, h));           // botten syns mörk genom grunt vatten
          // snö och is
          float latN = 0.5 - p.y / uMap.y;
          float s = uSnow * 1.25 + (latN - 0.5) * 0.5 + h * 0.05 + (n1 - 0.5) * 0.3 - rocky * slope * 0.6 + fjall * 0.35 * uSnow;
          float snow = smoothstep(0.5, 0.72, s);
          vec3 snowC = mix(cSnow * (0.95 + 0.07 * n3), cSnowPack, paint.g * 0.7);
          col = mix(col, snowC, snow);
          float riv = smoothstep(0.3, 0.55, paint.r);
          vec3 rc = cRiver * (0.8 + 0.35 * vnoise(p * 3.0 + vec2(uTime * 0.4, uTime * 0.15)));
          // istäcket på älvarna och de smala sjöarna (Åsunden): blåaktig is med strimmor av snö, så att man ser att det är is och inte mark (Johannes 2026-11-30)
          float strimma = smoothstep(0.55, 0.85, vnoise(p * vec2(1.6, 5.0) + 3.0)) * 0.3;
          vec3 isC = mix(mix(cIce, cRiver, 0.62) * (0.9 + 0.12 * n3), cSnow * 0.97, strimma);
          float isAmt = smoothstep(0.55, 0.8, s);
          if (riv > 0.0) { vec4 isA, isB; isSkada(p, cameraPosition, isA, isB);          // isen som man slagit sönder (ISEN_GLSL)
            isC = mix(isC, vec3(0.31, 0.45, 0.55), isB.x * 0.85); if (isB.z > 0.0) isC = mix(isC, cIce, 0.4) * (0.93 + 0.06 * sin(uTime * 1.7 + isB.z * 6.28));
            isC = mix(isC, vec3(0.9, 0.95, 1.0), isA.z * 0.5); isC = mix(isC, vec3(0.16, 0.27, 0.36), isA.y * 0.9); isC = mix(isC, vec3(0.66, 0.82, 0.93), isA.w * 0.9);
            rc = mix(rc, vec3(0.30, 0.66, 0.74), isB.y * 0.75 * isAmt); isAmt *= 1.0 - isA.x; }
          rc = mix(rc, isC, isAmt);
          col = mix(col, col * 0.72, smoothstep(0.08, 0.3, paint.r) * (1.0 - snow * 0.35));      // strandbrink, också med snö
          col = mix(col, rc, riv);
          float cl = smoothstep(0.5, 0.75, fbm(p * 0.017 + uTime * vec2(0.011, 0.005)));
          col *= 1.0 - 0.28 * cl * uCloud;
          return col;
        }`)
        .replace('#include <map_fragment>', 'diffuseColor.rgb = terrainColor();')
        .replace('#include <tonemapping_fragment>', EDGE + '\n#include <tonemapping_fragment>');
    };
    const mesh = new THREE.Mesh(g, m); mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.matrixAutoUpdate = false;
    return mesh;
  }

  // ---- vattnet ------------------------------------------------------------------------------
  function buildWater() {
    const G = Geo.G, NX = Geo.NX, NZ = Geo.NZ, data = new Uint8Array(NX * NZ * 4);
    for (let k = 0; k < NX * NZ; k++) {
      data[4 * k] = Math.max(0, Math.min(255, Math.round((G.sd[k] / 12 + 0.5) * 255)));
      data[4 * k + 1] = G.fresh[k] ? 255 : 0; data[4 * k + 2] = Math.max(0, Math.min(255, Math.round(-G.height[k] / 1.5 * 255))); data[4 * k + 3] = 255;
    }
    // sötvattnet ska inte läcka ut i havet när bilden jämnas ut: sprid sjömärket ett steg in över land
    const g1 = new Uint8Array(NX * NZ);
    for (let j = 1; j < NZ - 1; j++) for (let i = 1; i < NX - 1; i++) { const k = j * NX + i; if (G.land[k]) { let f = 0, w = 0; for (const o of [-1, 1, -NX, NX]) if (!G.land[k + o]) { w++; f += G.fresh[k + o]; } g1[k] = w ? Math.round(255 * f / w) : 0; } else g1[k] = G.fresh[k] ? 255 : 0; }
    for (let k = 0; k < NX * NZ; k++) data[4 * k + 1] = g1[k];
    const tex = new THREE.DataTexture(data, NX, NZ, THREE.RGBAFormat); tex.magFilter = tex.minFilter = THREE.LinearFilter; tex.needsUpdate = true; U.uData.value = tex;
    const geo = new THREE.PlaneGeometry(Geo.W, Geo.H, 1, 1); geo.rotateX(-Math.PI / 2);
    const C3 = { cShallow: '#49b3bb', cMid: '#2c86b4', cDeep: '#1a4f8a', cLake: '#2d7fa3', cSky: '#bfd8f2', cIce: '#d3e5f3', cSnow: '#eef3fb' };
    const uni = Object.assign({ uCam: { value: new THREE.Vector3() } }, U); for (const k in C3) uni[k] = { value: v3(C3[k]) };
    const m = new THREE.ShaderMaterial({
      uniforms: uni, transparent: true, depthWrite: false,
      vertexShader: 'varying vec3 vWPos; void main(){ vWPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `
        varying vec3 vWPos; uniform sampler2D uData; uniform vec2 uMap; uniform float uTime, uIce, uCloud, uSnow; uniform vec3 uSunDir, uSunCol, uAmb, uCam, uParch, uFlat;
        uniform vec3 ${Object.keys(C3).join(', ')};
        ${NOISE}
        ${ISEN_GLSL}
        void main() {
          vec2 p = vWPos.xz; vec4 d = texture2D(uData, p / uMap + 0.5);
          float off = -(d.r - 0.5) * 12.0;                 // avstånd ut från land, noggrant nära stranden
          if (off < -0.5) discard;
          float fresh = d.g, deep = d.b * 1.5;             // djupet tar över längre ut
          vec2 w1 = p * 0.8 + uTime * vec2(0.06, 0.035), w2 = p * 2.6 - uTime * vec2(0.05, 0.08);
          float e = 0.2, a0 = fbm(w1), ax = fbm(w1 + vec2(e, 0.0)), az = fbm(w1 + vec2(0.0, e));
          float wv = a0 * 0.65 + vnoise(w2) * 0.35;
          vec3 n = normalize(vec3((a0 - ax) * 2.2, 1.0, (a0 - az) * 2.2));
          vec3 col = mix(cShallow, cMid, smoothstep(0.0, 3.2, off)); col = mix(col, cDeep, smoothstep(0.55, 1.15, deep));
          col = mix(col, mix(cShallow, cLake, smoothstep(0.0, 1.6, off)), fresh * 0.8);
          col *= 0.86 + 0.28 * wv;
          vec3 v = normalize(uCam - vWPos);
          float spec = pow(max(dot(reflect(-uSunDir, n), v), 0.0), 70.0);
          float fres = pow(1.0 - max(dot(n, v), 0.0), 3.0);
          float light = clamp(uSunDir.y * 1.1 + 0.25, 0.4, 1.1);
          col = (mix(col, cSky, fres * 0.4) * light + spec * 0.55) * (uSunCol * 0.6 + uAmb * 0.55);
          // bränningar mot stranden
          float band = smoothstep(1.1, 0.05, off) * (1.0 - fresh * 0.85);
          float fo = band * smoothstep(0.35, 0.75, 0.5 + 0.5 * sin(off * 6.5 - uTime * 1.5 + vnoise(p * 1.3) * 6.0)) * (0.5 + 0.5 * vnoise(p * 4.0 + uTime * 0.3));
          fo = max(fo, smoothstep(0.07, 0.0, off) * 0.35 * (1.0 - fresh));
          col = mix(col, vec3(1.0) * (uSunCol * 0.6 + uAmb * 0.55), fo * 0.7 * (1.0 - uIce * 0.8));
          float alpha = mix(0.8, 0.97, smoothstep(0.0, 1.2, off));
          // is: sjöarna fryser helt, havet längs kusterna. Snön ligger kvar på isen utom där vinden blåst den ren.
          float latN = 0.5 - p.y / uMap.y, nz = fbm(p * 0.35);
          float amt = uIce * (0.55 + latN * 0.6) * max(fresh, smoothstep(0.75 + latN * 0.3, 0.2, deep));
          float ice = smoothstep(0.42, 0.56, amt + (nz - 0.5) * 0.35);
          float bare = smoothstep(0.58, 0.72, fbm(p * 0.55 + 4.0)) * smoothstep(0.3, 1.2, off);
          vec3 iceC = mix(cSnow * 0.985, cIce, bare * 0.8) * (0.97 + 0.04 * vnoise(p * 6.0));
          iceC *= uFlat;
          if (ice > 0.0) { vec4 isA, isB; isSkada(p, uCam, isA, isB);          // isen som man slagit sönder (ISEN_GLSL): nyis, flak som guppar, sprickor, vit kant och vatten under kanten
            iceC = mix(iceC, vec3(0.31, 0.45, 0.55) * uFlat, isB.x * 0.85); if (isB.z > 0.0) iceC = mix(iceC, cIce * uFlat, 0.4) * (0.93 + 0.06 * sin(uTime * 1.7 + isB.z * 6.28));
            iceC = mix(iceC, vec3(0.9, 0.95, 1.0) * uFlat, isA.z * 0.5); iceC = mix(iceC, vec3(0.16, 0.27, 0.36) * uFlat, isA.y * 0.9); iceC = mix(iceC, vec3(0.66, 0.82, 0.93) * uFlat, isA.w * 0.9);
            col = mix(col, vec3(0.30, 0.66, 0.74) * (uSunCol * 0.6 + uAmb * 0.55), isB.y * 0.75 * ice); ice *= 1.0 - isA.x; }
          col = mix(col, iceC, ice); alpha = mix(alpha, 1.0, ice);
          float cl = smoothstep(0.5, 0.75, fbm(p * 0.017 + uTime * vec2(0.011, 0.005)));
          col *= 1.0 - 0.28 * cl * uCloud;
          gl_FragColor = vec4(col, alpha);
          ${EDGE}
          gl_FragColor = linearToOutputTexel(gl_FragColor);
        }`
    });
    const mesh = new THREE.Mesh(geo, m); mesh.renderOrder = 2; mesh.frustumCulled = false; mesh.matrixAutoUpdate = false;
    mesh.onBeforeRender = (r, s, cam) => { uni.uCam.value.copy(cam.position); U.uIsPx.value = 2 * Math.tan((cam.fov || 50) * Math.PI / 360) / Math.max(1, r.domElement.height); };          // uIsPx: hur stor en bildpunkt är på ett avstånd 1 bort
    return mesh;
  }

  // ---- skogen -------------------------------------------------------------------------------
  function treeGeoms() {
    const out = {};
    const SN = { snowLow: 0, snowTip: 0.95 };
    let b = new MB(); b.kind = 0; b.cyl(0, 0, 0, 0.05, 0.035, 0.3, 5, '#4a3524'); b.kind = 1;                          // gran
    b.cone(0, 0.14, 0, 0.36, 0.52, 7, '#214f35', Object.assign({ low: '#143a27', tip: '#2b6340' }, SN)); b.cone(0, 0.44, 0, 0.29, 0.48, 7, '#245538', Object.assign({ low: '#173f2b', tip: '#2f6a43' }, SN));
    b.cone(0, 0.74, 0, 0.22, 0.44, 6, '#27583a', Object.assign({ low: '#19442e', tip: '#337048' }, SN)); b.cone(0, 1.02, 0, 0.14, 0.42, 6, '#2b603f', Object.assign({ low: '#1c4a32', tip: '#3a7a50' }, SN));
    out.gran = b.geometry();
    b = new MB(); b.kind = 0; b.cyl(0, 0, 0, 0.055, 0.035, 1.0, 5, '#a0683c', { low: '#5f422c' }); b.kind = 1;        // tall
    b.blob(0, 1.12, 0, 0.34, 0.2, 0.34, '#2f6238', { top: '#48824a', low: '#1f4a2c' }); b.blob(0.16, 0.92, 0.08, 0.2, 0.12, 0.2, '#2c5c36', { top: '#407842', low: '#1e452a' }); b.blob(-0.15, 1.0, -0.1, 0.18, 0.11, 0.18, '#2c5c36', { top: '#407842', low: '#1e452a' });
    out.tall = b.geometry();
    b = new MB(); b.kind = 0; b.cyl(0, 0, 0, 0.045, 0.025, 0.9, 5, '#efebe2', { low: '#bdb8ac' }); b.kind = 2;        // björk
    b.blob(0, 1.0, 0, 0.26, 0.34, 0.26, '#6f9f3a', { top: '#93c24d', low: '#4f8030' }); b.blob(-0.15, 0.74, 0.1, 0.2, 0.2, 0.2, '#6a9c38', { top: '#86b845', low: '#4a7a2d' }); b.blob(0.14, 0.82, -0.08, 0.19, 0.22, 0.19, '#6c9d39', { top: '#8cbd49', low: '#4c7c2e' });
    out.bjork = b.geometry();
    b = new MB(); b.kind = 0; b.cyl(0, 0, 0, 0.1, 0.07, 0.5, 5, '#5a4330', { low: '#3d2d20' }); b.kind = 2;         // ek och bok
    b.blob(0, 0.9, 0, 0.46, 0.38, 0.46, '#4c8033', { top: '#6ea343', low: '#335f27' }); b.blob(0.3, 0.7, -0.12, 0.3, 0.26, 0.3, '#4a7d32', { top: '#66993f', low: '#305a25' });
    b.blob(-0.28, 0.72, 0.14, 0.3, 0.25, 0.3, '#487a31', { top: '#63953d', low: '#2e5724' }); b.blob(0.02, 0.68, 0.3, 0.26, 0.22, 0.26, '#4a7d32', { top: '#66993f', low: '#305a25' });
    out.ek = b.geometry();
    for (const k in out) out[k].setAttribute('aTrad', new THREE.BufferAttribute(new Float32Array(out[k].attributes.position.count).fill(1), 1));          // märker träden för djuppasset i efterbild.js
    return out;
  }
  let treeMat = null;
  function treeMaterial() {
    if (treeMat) return treeMat;
    const m = treeMat = new THREE.MeshLambertMaterial({ vertexColors: true });
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, U);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vBare; varying float vSnowK;')
        .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93, 0.96, 1.0), smoothstep(0.38, 0.6, abs(vSnowK)) * step(0.0, vSnowK) + smoothstep(0.2, 0.9, -vSnowK) * 0.5);');
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aFx; uniform float uTime, uSnow, uAutumn, uBare; uniform vec2 uMap; ' + FRI_DEKL + PETA_DEKL + ' varying float vBare; varying float vSnowK;')
        .replace('#include <color_vertex>', `#include <color_vertex>
          vec3 ipos = instanceMatrix[3].xyz;
          float rnd = fract(sin(dot(ipos.xz, vec2(12.9898, 78.233))) * 43758.5453);
          float sLoc = smoothstep(0.5, 0.72, uSnow * 1.25 + (0.5 - ipos.z / uMap.y - 0.5) * 0.5 + ipos.y * 0.05);
          float leafy = step(1.5, aFx.y);
          vec3 aut = mix(vec3(0.72, 0.42, 0.03), vec3(0.55, 0.11, 0.02), rnd * rnd) * (0.6 + 1.4 * vColor.g);
          vColor.rgb = mix(vColor.rgb, aut, leafy * uAutumn * (0.55 + 0.45 * rnd));
          vColor.rgb = mix(vColor.rgb, vec3(0.2, 0.15, 0.12), leafy * uBare);
          vSnowK = sLoc * aFx.x * mix(1.0, -1.0, leafy);          // barrträd får vita toppar, kala lövträd bara lite rimfrost
          vBare = leafy * uBare;`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          ${TRAD_SVAJ}
          ${PETA_TRAD}
          ${FRI_GLSL}`);
    };
    return m;
  }
  // samma glänta i skuggorna, annars ligger skuggan kvar efter ett träd som har vikit undan
  let treeDjup = null;
  function treeDepth() {
    if (treeDjup) return treeDjup;
    const m = treeDjup = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
    m.onBeforeCompile = sh => { sh.uniforms.uFri = U.uFri; sh.uniforms.uFriR = U.uFriR; sh.uniforms.uPeta = U.uPeta; sh.uniforms.uTime = U.uTime; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime; ' + FRI_DEKL + PETA_DEKL).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + PETA_TRAD + '\n' + FRI_GLSL); };          // skuggan svajar med (trycket i peta.js)
    return m;
  }

  // clear: [{x, z, r}], roads: [[[x,z],...]] där inga träd ska stå
  function buildForest(clear, roads) {
    const group = new THREE.Group(), geoms = treeGeoms(), rnd = Geo.rng(1520), CH = 44, SP = 0.74;
    const cx = Math.ceil(Geo.W / CH), cz = Math.ceil(Geo.H / CH), buckets = {};
    // Gläntor och vägar i ett rutnät (rutor om 6 enheter), så att varje träd bara prövas mot det som ligger nära (2026-12-02: på den större kartan
    // tog skogen tre sekunder att plantera). Samma regler som förut: en vägbit räknas om dess början ligger inom 6 åt båda hållen.
    const RG = 6, rnx = Math.ceil(Geo.W / RG) + 2, rut = (x, z) => (Math.floor((z + Geo.H / 2) / RG) + 1) * rnx + Math.floor((x + Geo.W / 2) / RG) + 1;
    const glRut = new Map(), vagRut = new Map(), lagg = (M, k, v) => { const l = M.get(k); if (l) l.push(v); else M.set(k, [v]); };
    for (const c of clear) { const ri = Math.ceil(c.r / RG); for (let dj = -ri; dj <= ri; dj++) for (let di = -ri; di <= ri; di++) lagg(glRut, rut(c.x + di * RG, c.z + dj * RG), c); }
    for (const r of roads) for (let q = 0; q + 1 < r.length; q++) lagg(vagRut, rut(r[q][0], r[q][1]), [r[q], r[q + 1]]);
    const blocked = (x, z) => {
      const gl = glRut.get(rut(x, z)); if (gl) for (const c of gl) { const dx = x - c.x, dz = z - c.z; if (dx * dx + dz * dz < c.r * c.r) return true; }
      const k0 = rut(x, z);
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const l = vagRut.get(k0 + dj * rnx + di); if (l) for (const [a, b] of l) if (Math.abs(x - a[0]) < 6 && Math.abs(z - a[1]) < 6 && Geo.segDist(x, z, a, b) < 0.42) return true; }
      return false;
    };
    let count = 0;
    for (let z = -Geo.H / 2 + 20; z < Geo.H / 2 - 20; z += SP) for (let x = -Geo.W / 2 + 20; x < Geo.W / 2 - 20; x += SP) {
      const px = x + (rnd() - 0.5) * SP * 0.95, pz = z + (rnd() - 0.5) * SP * 0.95, r0 = rnd(), r1 = rnd(), r2 = rnd(), r3 = rnd();
      const f = Geo.forestAt(px, pz); if (f < 0.04) continue;
      const clump = Geo.fbm(px * 0.42, pz * 0.42, 2, 91);
      if (r0 > f * (0.5 + clump * 1.1)) continue;
      const h = Geo.heightAt(px, pz); if (h < 0.09 || Geo.riverAt(px, pz) < 0.28) continue;
      if (blocked(px, pz)) continue;
      const lf = Geo.leafAt(px, pz), ll = Geo.toLonLat(px, pz);
      let kind;
      if (r1 < lf) kind = (ll[1] < 57.6 && r2 < 0.75) || r2 < 0.2 ? 'ek' : 'bjork'; else kind = r2 < 0.68 ? 'gran' : 'tall';
      const key = kind + ':' + Math.floor((px + Geo.W / 2) / CH) + ':' + Math.floor((pz + Geo.H / 2) / CH);
      (buckets[key] || (buckets[key] = [])).push(px, h, pz, r3, r2);
      count++;
    }
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), c = new THREE.Color();
    for (const key in buckets) {
      const arr = buckets[key], n = arr.length / 5, kind = key.split(':')[0], mesh = new THREE.InstancedMesh(geoms[kind], treeMaterial(), n);
      let minx = 1e9, maxx = -1e9, minz = 1e9, maxz = -1e9, maxy = 0;
      for (let k = 0; k < n; k++) {
        const x = arr[5 * k], y = arr[5 * k + 1], z = arr[5 * k + 2], a = arr[5 * k + 3], b = arr[5 * k + 4], sc = (kind === 'ek' ? 0.9 : 0.82) + a * 0.5;
        p.set(x, y - 0.03, z); q.setFromAxisAngle(up, a * 6.283); s.set(sc * (0.9 + b * 0.2), sc * (0.9 + (1 - b) * 0.3), sc * (0.9 + b * 0.2));
        mesh.setMatrixAt(k, m4.compose(p, q, s)); const t = 0.82 + ((a * 7.13) % 1) * 0.3; c.setRGB(t, t * (0.96 + b * 0.08), t * 0.97); mesh.setColorAt(k, c);
        if (x < minx) minx = x; if (x > maxx) maxx = x; if (z < minz) minz = z; if (z > maxz) maxz = z; if (y > maxy) maxy = y;
      }
      mesh.geometry = mesh.geometry.clone(); mesh.geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3((minx + maxx) / 2, maxy / 2, (minz + maxz) / 2), Math.hypot(maxx - minx, maxz - minz, maxy) / 2 + 2);
      mesh.customDepthMaterial = treeDepth();
      mesh.frustumCulled = true;          // three stänger av gallringen för InstancedMesh. Med den egna sfären ovan ritas bara de skogsrutor som syns, inte alla 70 000 träd
      mesh.castShadow = true; mesh.receiveShadow = false; mesh.matrixAutoUpdate = false; group.add(mesh);
    }
    group.userData.count = count; group.userData.korgar = buckets; group.userData.CH = CH;          // korgarna: så att ett tryck kan hitta trädet det träffade (peta.js)
    return group;
  }

  V.World = {
    U, Paint, season, setSeason, snowAt, iceAt, IS: { STOR: IS_STOR, N: IS_N, RUTOR: IS_RUTOR, SLAG: IS_SLAG },          // IS: den sönderslagna isens rutor (ISEN_GLSL)
    // Säg var gläntorna ska vara den här bildrutan: [[x, z, radie], ...], högst åtta
    FRI_N, FRI_DEKL, FRI_GLSL, PETA_N, PETA_DEKL, PETA_FN, PETA_TRAD, TRAD_SVAJ,
    // Träden inom r från (x, z): [{ x, y, z, sort, d, sk }] (sk = trädets storlek). traNara: bara det närmaste, eller null.
    traden(x, z, r) {
      const u = this.forest && this.forest.userData, K = u && u.korgar, ut = []; if (!K) return ut; const CH = u.CH, cx = Math.floor((x + Geo.W / 2) / CH), cz = Math.floor((z + Geo.H / 2) / CH);
      for (const sort of ['gran', 'tall', 'bjork', 'ek']) for (let i = cx - 1; i <= cx + 1; i++) for (let j = cz - 1; j <= cz + 1; j++) {
        const a = K[sort + ':' + i + ':' + j]; if (!a) continue;
        for (let k = 0; k < a.length; k += 5) { const d = Math.hypot(a[k] - x, a[k + 2] - z); if (d < r) ut.push({ x: a[k], y: a[k + 1], z: a[k + 2], sort, d, sk: (sort === 'ek' ? 0.9 : 0.82) + a[k + 3] * 0.5 }); }
      }
      return ut;
    },
    traNara(x, z, r) { let b = null; for (const t of this.traden(x, z, r)) if (!b || t.d < b.d) b = t; return b; },
    // q = [x1, z1, x2, z2, radie], en punkt har x2 = x1 och z2 = z1. Gläntorna följer figurerna mjukt (Johannes 2026-11-30: "träden ... blir små
    // och stora väldigt snabbt ibland när man går nära, gör att om man gått där så är de nere i marken lite och sen poppar upp"): trädet sjunker
    // ner i marken i stället för att krympa (FRI_GLSL), en ny glänta sjunker in på en kvarts sekund i stället för på en gång, där någon har gått
    // ligger ett spår kvar (en kapsel längs vägen) som släpper träden sakta på två sekunder, och en glänta som försvinner släpper också sakta.
    fri(lista) {
      const nu = performance.now() / 1000, F = this._friSpar || (this._friSpar = { akt: [], spar: [], t: nu }), dt = Math.max(0, Math.min(0.1, nu - F.t)), SLAPP = 2.0; F.t = nu;
      const akt = [];
      for (const q of lista) { if (!q) continue; const mx = (q[0] + q[2]) / 2, mz = (q[1] + q[3]) / 2, punkt = q[0] === q[2] && q[1] === q[3];
        let b = null, bd = 1.2; for (const p of F.akt) { if (p.tagen || Math.sign(p.q[4]) !== Math.sign(q[4])) continue; const d = Math.hypot(p.mx - mx, p.mz - mz); if (d < bd) { bd = d; b = p; } }
        const n = { q, mx, mz, s: b ? Math.min(1, b.s + dt / 0.25) : 0.1, ank: b ? b.ank : [mx, mz] }; if (b) b.tagen = true;
        if (punkt && Math.hypot(n.ank[0] - mx, n.ank[1] - mz) > 0.7) { F.spar.push({ q: [n.ank[0], n.ank[1], mx, mz, q[4]], t: nu }); n.ank = [mx, mz]; }          // spåret efter den som gick
        akt.push(n); }
      for (const p of F.akt) if (!p.tagen && p.s > 0.05) F.spar.push({ q: [p.q[0], p.q[1], p.q[2], p.q[3], p.q[4] * p.s], t: nu });          // gläntan som försvann
      F.akt = akt; F.spar = F.spar.filter(o => nu - o.t < SLAPP).slice(-48);
      const ut = akt.map(n => [n.q[0], n.q[1], n.q[2], n.q[3], n.q[4] * n.s]);
      for (let i = F.spar.length - 1; i >= 0 && ut.length < FRI_GPU; i--) { const o = F.spar[i], s = 1 - (nu - o.t) / SLAPP; ut.push([o.q[0], o.q[1], o.q[2], o.q[3], o.q[4] * s]); }
      const v = U.uFri.value, r = U.uFriR.value, ut2 = ut.filter(q => q[4]); for (let k = 0; k < FRI_GPU; k++) { const q = ut2[k]; if (q && q[4]) { v[k].set(q[0], q[1], q[2], q[3]); r[k] = q[4]; } else { v[k].set(0, 0, 0, 0); r[k] = 0; } }
    },
    build(scene, clear, roads) {
      Geo.init(); Paint.init();
      for (const r of Geo.G.rivers) Paint.river(r.pts, r.w);
      this.terrain = buildTerrain(); this.water = buildWater(); this.forest = buildForest(clear || [], roads || []);
      scene.add(this.terrain, this.water, this.forest);
      Paint.commit(); setSeason(0.5);
    }
  };
})();
