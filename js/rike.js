// Riket: var platserna ligger i världen, vägarna mellan dem och sjövägarna.
// Vägnätet är fast (handskrivet nedan) och räknas ut en gång när spelet startar.
(function (root) {
  'use strict';
  const V = root.VASA = root.VASA || {}, Geo = V.Geo, D = V.DATA;

  // Landsvägar mellan platser. Alla resor på land följer de här.
  // Räfsnäs–Strängnäs (2026-12-02): Räfsnäs står nu där gården låg, norr om Gripsholm, och vägen via Gripsholm vände tillbaka. Flykten 1520 rider den (intro.js).
  // Viborg–Kivinebb–Novgorod (2026-12-02): Kivinebb står nu vid Kivennapa (data.js), öster om den gamla vägen Viborg–Novgorod, så vägen går över Kivinebb
  // i stället för att ryssarna 1555–1556 går fram och tillbaka på en stickväg.
  const VAGAR = [['mora', 'rattvik'], ['rattvik', 'leksand'], ['leksand', 'storatuna'], ['storatuna', 'kopparberget'], ['storatuna', 'hedemora'], ['kopparberget', 'gavle'], ['hedemora', 'brunnback'],
    ['brunnback', 'sala'], ['sala', 'vasteras'], ['sala', 'uppsala'], ['gavle', 'uppsala'], ['uppsala', 'brunkeberg'], ['brunkeberg', 'stockholm'], ['vasteras', 'orebro'], ['vasteras', 'strangnas'],
    ['strangnas', 'gripsholm'], ['gripsholm', 'rafsnas'], ['rafsnas', 'strangnas'], ['rafsnas', 'nykoping'], ['gripsholm', 'stockholm'], ['nykoping', 'soderkoping'], ['soderkoping', 'stegeborg'], ['soderkoping', 'vadstena'], ['orebro', 'vadstena'],
    ['soderkoping', 'kisa'], ['kisa', 'virserum'], ['virserum', 'smaland'], ['smaland', 'kalmar'], ['vadstena', 'skara'], ['skara', 'alvsborg'], ['mora', 'oxberg'], ['oxberg', 'evertsberg'], ['evertsberg', 'salen'],
    ['salen', 'lima'], ['gavle', 'halsingland'], ['staket', 'stockholm'], ['vadla', 'stockholm'], ['brannkyrka', 'stockholm'], ['brannkyrka', 'nykoping'], ['stockholm', 'nykoping'], ['vasteras', 'uppsala'], ['kalmar', 'kronoberg'], ['kronoberg', 'halmstad'], ['halmstad', 'mared'], ['mared', 'getaryggen'], ['getaryggen', 'vadstena'], ['halmstad', 'axtorna'], ['axtorna', 'varberg'], ['varberg', 'alvsborg'], ['arboga', 'vasteras'], ['arboga', 'orebro'], ['reval', 'wesenberg'], ['wesenberg', 'narva'], ['reval', 'wenden'], ['viborg', 'kexholm'], ['uppsala', 'orbyhus'], ['soderkoping', 'linkoping'], ['linkoping', 'vadstena'], ['riga', 'kirkholm'], ['vasteras', 'skultuna'], ['orebro', 'filipstad'], ['kalmar', 'ryssby'], ['norrkoping', 'soderkoping'], ['norrkoping', 'nykoping'], ['kivinebb', 'novgorod'], ['skara', 'bogesund'], ['abo', 'helsingfors'], ['helsingfors', 'viborg'], ['viborg', 'kivinebb'], ['lubeck', 'lubeck']];
  // Vägarna som de gick (Johannes 2026-12-02, tråden "Gör vägarna till riktiga vägar": "de ska vara riktiga vägar, och om de inte finns exakt
  // så får man gissa efter hur vägarna går nu och anta"). Punkter i longitud och latitud, så att samma väg passar den vanliga kartan och provkartan
  // i 1,5× (prov15). Vägen börjar och slutar vid platserna där spelet ställer dem (rike.js P): den kapas där den kommer närmast och går sista biten dit.
  // Där vägen går över vatten på kartan (1500-talets strand) räknas den biten om över land (astar). Övriga vägar räknas som förut.
  // Ingen källa vi kunnat läsa ger vägarnas exakta läge på 1500-talet. Därför: byarna, kyrkorna och gästgiverierna nedan är belagda platser på
  // vägen (de flesta från 1600–1700-talens gästgiverier), och mellan dem följer vägen dagens äldre väg (OpenStreetMap/OSRM, 2026-12-02) = ANTAGANDE.
  //  - Uppsala–Stockholm: söderut förbi Sävja, Alsike (gästgiveri, Hans Högmans väghistoria), Märsta, Rotebro (gästgivargården vid bron över Edsån
  //    "på Uppsalavägen", Högman), Sollentuna, in mot Norrtull. Antagande: att den medeltida vägen gick samma väg som gästgiverivägen.
  //  - Uppsala–Gävle: norrut längs Uppsalaåsen (Svartbäcksgatan är "den norra infarten" och går nästan rakt till Björklinge, sv. Wikipedia; åsen
  //    "ett bra underlag för vägar, forntida som nutida", Upplandsmuseet, Bygd för bönder), Björklinge, Tierp, Mehede (gästgiveri, Högman 1767),
  //    över Dalälven vid Älvkarleby, längs kusten till Gävle. Antagande: sträckan mellan byarna (dagens gamla E4 / C 600).
  //  - Uppsala–Västerås: över Enköping (vägen Stockholm–Enköping "och vidare mot Dalarna och Bergslagen" fanns redan på medeltiden, sv. Wikipedia
  //    Enköpingsvägen), Litslena, sedan längs Mälaren till Västerås. Antagande: sträckan Uppsala–Litslena–Enköping (dagens väg 55).
  //  - Uppsala–Sala: ANTAGANDE hela vägen, efter dagens väg 72 förbi Läby och Vittinge. Ingen källa om den äldre vägen.
  //  - Uppsala–Örbyhus: ANTAGANDE hela vägen: samma väg som mot Gävle till norr om Björklinge, sedan österut genom Vendels socken (där Örbyhus
  //    ligger) till Örbyhus, som dagens vägar går (OSRM 2026-12-02). Vägen över Vattholma blev ett sicksack fram och tillbaka.
  const GOTA = [[18.0718, 59.3157], [18.0745, 59.3076], [18.0760, 59.3037], [18.0466, 59.2951], [18.0208, 59.2873], [18.0221, 59.2782], [18.0077, 59.2699], [18.0134, 59.2551], [17.9856, 59.2372], [17.9514, 59.2229], [17.9180, 59.2232], [17.9030, 59.2280], [17.8778, 59.2501], [17.8532, 59.2528], [17.8342, 59.2402], [17.7894, 59.2273], [17.7726, 59.2138], [17.7218, 59.2108], [17.6619, 59.1999], [17.6300, 59.1960],
    [17.6420, 59.1760], [17.6492, 59.1673], [17.6455, 59.1347], [17.6115, 59.1136], [17.5960, 59.0864], [17.5923, 59.0739], [17.5664, 59.0483], [17.5289, 58.9780], [17.4849, 58.9624], [17.4476, 58.9573], [17.4256, 58.9372], [17.3837, 58.9215], [17.2687, 58.8931], [17.2299, 58.8748], [17.2035, 58.8517], [17.1197, 58.8065], [17.0280, 58.7736], [17.0100, 58.7550]];
  // Västerås–Kolbäck–Köping (genom staden)–Arboga–Fellingsbro–Glanshammar–Örebro (källor vid Mälardalen i VAG_LL nedan).
  const NORR = [[16.5416, 59.6122], [16.5150, 59.6203], [16.4467, 59.6040], [16.4204, 59.5921], [16.3535, 59.5817], [16.3391, 59.5575], [16.3062, 59.5633], [16.2369, 59.5657], [16.2240, 59.5623], [16.0959, 59.5718], [16.0190, 59.5497], [15.9930, 59.5140], [15.9188, 59.4913], [15.8985, 59.4636], [15.8877, 59.3974], [15.8343, 59.3902],
    [15.8224, 59.4042], [15.8082, 59.4038], [15.7840, 59.4128], [15.6820, 59.4170], [15.5787, 59.4303], [15.5640, 59.4192], [15.5361, 59.4153], [15.5386, 59.4069], [15.5216, 59.4009], [15.4990, 59.4039], [15.4461, 59.3934], [15.4304, 59.3658], [15.3951, 59.3526], [15.4036, 59.3276], [15.3970, 59.3201], [15.4116, 59.3096], [15.2687, 59.3069], [15.2423, 59.2971], [15.2263, 59.2968], [15.2100, 59.2750]];
  const VAG_LL = {
    'uppsala|brunkeberg': [[17.6336, 59.8582], [17.6836, 59.8386], [17.7033, 59.8139], [17.6616, 59.7753], [17.6545, 59.7463], [17.6844, 59.7329], [17.7273, 59.7228], [17.7376, 59.7007], [17.7549, 59.6591], [17.8062, 59.6403], [17.8502, 59.6274], [17.8944, 59.6061], [17.8994, 59.5503], [17.9265, 59.5232], [17.9117, 59.4765], [17.9239, 59.4398], [17.9239, 59.4234], [18.0002, 59.3885], [18.0285, 59.3591], [18.0642, 59.3381]],
    'gavle|uppsala': [[17.1381, 60.6727], [17.1579, 60.6616], [17.1916, 60.6493], [17.2674, 60.6453], [17.3260, 60.6513], [17.3693, 60.6486], [17.4025, 60.6382], [17.4335, 60.6080], [17.4611, 60.5974], [17.4551, 60.5707], [17.4443, 60.5517], [17.4283, 60.5209], [17.4207, 60.4698], [17.4040, 60.4459], [17.4707, 60.4049], [17.4814, 60.3782], [17.4741, 60.3507], [17.4666, 60.2992], [17.4514, 60.2858], [17.4625, 60.2433], [17.4818, 60.2097], [17.4790, 60.1828], [17.5102, 60.1219], [17.5531, 60.1002], [17.5401, 60.0742], [17.5525, 60.0270], [17.5960, 59.9400], [17.6336, 59.8582]],
    'vasteras|uppsala': [[16.5413, 59.6125], [16.5816, 59.6114], [16.6171, 59.6068], [16.6782, 59.6237], [16.8108, 59.6223], [16.8859, 59.6399], [16.9451, 59.6391], [16.9852, 59.6490], [17.0516, 59.6439], [17.0779, 59.6356], [17.1455, 59.6462], [17.1708, 59.6531], [17.2301, 59.6607], [17.2676, 59.6635], [17.2792, 59.7160], [17.3092, 59.7426], [17.3517, 59.7509], [17.3825, 59.7638], [17.4560, 59.8057], [17.4890, 59.8175], [17.5285, 59.8398], [17.5926, 59.8541], [17.6336, 59.8582]],
    'sala|uppsala': [[16.5784, 59.9060], [16.6194, 59.9102], [16.6388, 59.9168], [16.6707, 59.9259], [16.7108, 59.9281], [16.7552, 59.9397], [16.8040, 59.9363], [16.9463, 59.9363], [17.0000, 59.9177], [17.0584, 59.9037], [17.2387, 59.8807], [17.2814, 59.8786], [17.3764, 59.8586], [17.4551, 59.8510], [17.5233, 59.8486], [17.5926, 59.8541], [17.6336, 59.8582]],
    'uppsala|orbyhus': [[17.6336, 59.8582], [17.5960, 59.9400], [17.5525, 60.0270], [17.5401, 60.0742], [17.5531, 60.1002], [17.5450, 60.1300], [17.5410, 60.1530], [17.5650, 60.1720], [17.6300, 60.1750], [17.6630, 60.1800], [17.6840, 60.1920], [17.7091, 60.2000]],
    // Göta landsväg, Stockholm–Södertälje (fanns "redan under medeltiden" och var till 1660-talet den enda landvägen söderut: skylten om Göta landsväg,
    // Stockholms stadsmuseum och Länsstyrelsen 1998; en. Wikipedia, Göta highway): från Götgatan på Södermalm över Skanstull, Årsta, Långbro, Huddinge,
    // Flottsbro vid sundet mellan Albysjön och Tullingesjön, till Södertälje. Mellan de platserna och vidare söderut förbi Järna och Vagnhärad till
    // Nyköping: ANTAGANDE efter dagens äldre väg (OSRM 2026-12-02); ingen källa vi läst ger vägen söder om Södertälje.
    // Johannes 2026-12-03: vägen Stockholm–Nyköping krökte runt vattnet vid Södertälje (A* över terrängen). Samma linje ger vägen till Brännkyrka (som står
    // där spelet ställer den, en stickväg från landsvägen) och den direkta vägen Stockholm–Nyköping (VAGAR), så att den som ska förbi inte går in till Brännkyrka.
    'stockholm|nykoping': GOTA, 'brannkyrka|stockholm': GOTA, 'brannkyrka|nykoping': GOTA,
    // Mälardalen (Johannes valde området 2026-12-03). BELAGT är bara stråken; vägens läge mellan orterna är ANTAGANDE efter dagens äldre vägar (OSRM 2026-12-03):
    //  - Stockholm–Stäket: Enköpingsvägen (över Solna, Spånga, Barkarby, Järfälla) fanns redan på medeltiden (sv. Wikipedia, Enköpingsvägen).
    //  - Västerås–Köping–Arboga–Örebro: Eriksgatan gick Örebro–Arboga–Köping–Västerås–Enköping (Västmanlands läns museum, Geografi på medeltid; Eriksgatan
    //    var ett begrepp, inte en fast väg), och Kungsvägen Arboga–Fellingsbro–Glanshammar–Örebro var huvudvägen från medeltiden (RAÄ/Kultur Lindesberg).
    //  - Västerås–Strängnäs: över Kvicksund (färja) och Eskilstuna. "Den stora landsvägen mellan Södermanland och Västmanland över sundet" står hos Grau
    //    (1700-talet); osäkert om den gick där redan på medeltiden.
    //  - Stockholm–Gripsholm: Göta landsväg till Södertälje (se ovan), sedan längs Mälarens södra sida till Mariefred: ANTAGANDE.
    //  - Gripsholm–Strängnäs, Gripsholm–Räfsnäs, Räfsnäs–Strängnäs, Räfsnäs–Nyköping (över Stjärnhov), Västerås–Sala, Västerås–Skultuna: ANTAGANDE hela vägen.
    'staket|stockholm': [[17.8252, 59.4683], [17.8559, 59.4123], [17.8710, 59.4047], [17.9137, 59.4197], [17.9299, 59.4148], [17.9386, 59.4175], [18.0014, 59.3880], [18.0713, 59.3252]],
    'gripsholm|stockholm': [[17.2147, 59.2462], [17.2079, 59.2295], [17.2883, 59.2207], [17.3658, 59.2020], [17.4782, 59.1874], [17.5387, 59.1850], [17.5636, 59.1883], [17.5771, 59.1970]].concat(GOTA.slice(0, 20).reverse()),
    'gripsholm|strangnas': [[17.2147, 59.2462], [17.1799, 59.2417], [17.1603, 59.2495], [17.0920, 59.2979], [17.0204, 59.3290], [17.0336, 59.3440], [17.0271, 59.3551]],
    'gripsholm|rafsnas': [[17.2147, 59.2462], [17.1799, 59.2417], [17.1646, 59.2482], [17.2146, 59.2589], [17.2223, 59.3012], [17.2263, 59.2982]],
    'rafsnas|strangnas': [[17.2263, 59.2982], [17.2223, 59.3012], [17.2146, 59.2589], [17.1646, 59.2482], [17.1603, 59.2495], [17.0920, 59.2979], [17.0204, 59.3290], [17.0336, 59.3440], [17.0271, 59.3551]],
    'rafsnas|nykoping': [[17.2263, 59.2982], [17.2223, 59.3012], [17.2146, 59.2589], [17.1646, 59.2482], [17.1791, 59.2417], [17.1645, 59.2232], [17.1935, 59.2041], [17.1843, 59.1946], [17.1893, 59.1649], [17.1660, 59.1440], [17.1521, 59.1408], [17.1318, 59.1219], [17.1229, 59.0907], [17.1593, 59.0689], [17.1547, 59.0479], [17.1770, 59.0015], [17.0992, 58.9263], [17.0895, 58.8833], [17.0606, 58.8587], [17.0817, 58.8131], [17.0830, 58.7990], [17.0711, 58.7868], [17.0757, 58.7762], [17.0680, 58.7674], [17.0355, 58.7552], [17.0102, 58.7548]],
    'vasteras|orebro': NORR, 'arboga|vasteras': NORR, 'arboga|orebro': NORR,
    'vasteras|strangnas': [[16.5416, 59.6122], [16.5150, 59.6203], [16.4467, 59.6040], [16.4204, 59.5921], [16.3535, 59.5817], [16.3505, 59.5671], [16.3212, 59.5354], [16.3218, 59.5177], [16.3044, 59.5031], [16.3049, 59.4784], [16.3213, 59.4501], [16.3566, 59.4361], [16.3729, 59.4064], [16.4160, 59.4060], [16.4682, 59.3927], [16.4677, 59.3828], [16.5160, 59.3686], [16.6892, 59.3683], [16.7770, 59.3805], [16.8348, 59.3740], [16.9060, 59.3568], [16.9373, 59.3678], [16.9538, 59.3668], [16.9776, 59.3779], [17.0295, 59.3769]],
    'sala|vasteras': [[16.5998, 59.9201], [16.5882, 59.9216], [16.5851, 59.9079], [16.5455, 59.8784], [16.5301, 59.8341], [16.5644, 59.7960], [16.5554, 59.7498], [16.5836, 59.7119], [16.5778, 59.6556], [16.5416, 59.6122]],
    'vasteras|skultuna': [[16.5416, 59.6122], [16.5245, 59.6204], [16.5155, 59.6381], [16.4611, 59.6835], [16.4306, 59.6983], [16.4295, 59.7204]]
  };
  // Vägen efter punkterna i VAG_LL, från plats a till plats b (null om den inte finns).
  function vagLL(a, b) {
    let ll = VAG_LL[a + '|' + b], vand = false; if (!ll) { ll = VAG_LL[b + '|' + a]; vand = true; } if (!ll) return null;
    let w = ll.map(q => Geo.toWorld(q[0], q[1])); if (vand) w.reverse();
    const pa = [P[a].x, P[a].z], pb = [P[b].x, P[b].z], nar = q => { let bi = 0, bd = 1e9; w.forEach((r, i) => { const d = Math.hypot(r[0] - q[0], r[1] - q[1]); if (d < bd) { bd = d; bi = i; } }); return bi; };
    let i0 = nar(pa), i1 = nar(pb); if (i1 < i0) { w.reverse(); i0 = nar(pa); i1 = nar(pb); } if (i1 <= i0) return null;          // linjen kan gå åt vilket håll som helst (GOTA delas av flera vägar)
    w = [pa].concat(w.slice(i0, i1 + 1), [pb]);
    // tätare punkter och mjukare kurvor; går en bit över vatten (1500-talets strand, sjöarna) räknas den om över land
    const ut = [w[0]], land = (x, z) => Geo.sdAt(x, z) > 0.05;          // smal landtunga räcker (Kvicksund på prov15); A* kräver 0,3
    for (let k = 1; k < w.length; k++) {
      const A = ut[ut.length - 1], B = w[k], L = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.max(1, Math.ceil(L / 0.2)); let torr = true;
      for (let j = 1; j < n && torr; j++) if (!land(A[0] + (B[0] - A[0]) * j / n, A[1] + (B[1] - A[1]) * j / n)) torr = false;
      if (torr) ut.push(B); else { const om = astar(A[0], A[1], B[0], B[1], false); for (let j = 1; j < om.length; j++) ut.push(om[j]); }
    }
    const fin = []; for (const q of ut) if (!fin.length || Math.hypot(q[0] - fin[fin.length - 1][0], q[1] - fin[fin.length - 1][1]) > 0.05) fin.push(q);
    return Geo.smoothLine(fin, 0.45, 0).concat([pb]);
  }
  const HAMN = { riga: 1, goteborg: 1, danzig: 1, narva: 1, reval: 1, visby: 1, varberg: 1, halmstad: 1, nykoping: 1, stockholm: 1, kalmar: 1, abo: 1, helsingfors: 1, viborg: 1, soderkoping: 1, lubeck: 1, malmo: 1, kopenhamn: 1, gavle: 1, alvsborg: 1, stegeborg: 1, vasteras: 0 };
  const TILL_SJOSS = { bornholm: 1, ostersjon: 1, finskaviken: 1, olandsudde: 1 };
  const RADIE = { bygd: 5.2, gruva: 5.6, stad: 6.4, slott: 5.6 };
  // Stockholm ritas mindre än en vanlig stor stad (Johannes valde det 2026-12-02, tråden om kartans geografi): staden var Stadsholmen med små malmar
  // omkring, och som stor stad räckte muren över Mälaren och Saltsjön och ända ut till Stäket. Nu står staden i sundet mellan sjön och havet.
  const RADIE_ORT = { stockholm: 0.75 };
  const radie = b => RADIE[b.slag] * (b.stor ? 1.35 : 1) * (RADIE_ORT[b.id] || 1);
  // Platser som låg alldeles intill en stad (1–11 km från Stadsholmen). Staden ritas ändå många gånger större än den var, så de läggs precis utanför
  // muren, åt det håll de ligger från stadens mitt (Johannes valde det 2026-12-02). Talet är hur långt utanför muren, i världens mått.
  const MITT = { stockholm: [18.0709, 59.3251] };          // Stadsholmen (sv. Wikipedia): där staden står, och därifrån räknas riktningen till platserna utanför
  // Ett tredje tal är riktningen i grader (0 norr, 90 öster) där källorna inte ger en punkt: Vädla. Slaget stod på Vädla gärde vid dagens Norra Djurgården
  // (norr om Stadsholmen) och danskarna hade landstigit på Djurgårdslandet (öster om staden), sv. Wikipedia, Slaget vid Vädla. Var Vädla låg exakt är
  // oklart, så slaget läggs mitt emellan, nordost om staden och vid vattnet, där danskarna kommer i land från skeppen.
  const UTANFOR = { brunkeberg: ['stockholm', 2.0], vadla: ['stockholm', 3.2, 45], brannkyrka: ['stockholm', 1.4], drottningholm: ['stockholm', 1.2] };
  // Platser som står precis där de låg, också vid stranden (rike.js flyttar annars en plats en bit från vattnet): Stäkets borg vid Stäksundet.
  const EXAKT = { staket: 1 };
  // Platser alldeles utanför en stad, där stadens hus inte får stå (bygge.js Tomt): de ovan och Stäket.
  const GRANNAR = { stockholm: Object.keys(UTANFOR).filter(id => UTANFOR[id][0] === 'stockholm').concat(['staket']) };

  const P = {};          // plats-id → { x, z, hav: {x,z} }
  const edges = {};      // 'a|b' → [[x,z], ...]
  const graph = {};      // a → [b, ...]

  // Platserna står där de låg (Johannes valde det 2026-12-02, paket 2 i rapporten om kartans geografi). Förut flyttades varje plats bort från vattnet:
  // en vanlig plats tills den stod ungefär 6 km in och en hamn några km, så att borgar och städer som låg vid vattnet stod i skogen (Vadstena, Varberg,
  // Kronoberg, Visby, Kalmar, Borgholm, Västerås, Strängnäs). Nu står platsen på sin punkt om den ligger på land, minst STRAND från stranden (så att
  // borgen når stranden men inte står i vattnet), annars på närmaste sådana land. Städernas hus står bara på land (bygge.js), så staden växer in mot
  // land från stranden.
  const STRAND = 1.0, STRAND_SLOTT = 1.5;          // ett slott (Gripsholm, Stegeborg) står mitt i sin tomt, så det står lite längre upp
  // Närmaste ruta som duger: land en bit från vatten, eller öppet vatten.
  function snap(x, z, ok, maxR) {
    if (ok(x, z)) return [x, z];
    for (let r = 0.6; r < (maxR || 14); r += 0.6) for (let a = 0; a < 6.283; a += 0.5 / r) { const px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r; if (ok(px, pz)) return [px, pz]; }
    return maxR ? null : [x, z];
  }
  // Riktiga kusten är smal på sina ställen (Öland vid Borgholm, Lovön, Stegeborg): ta hellre en plats nära stranden än en på fel ö eller fastlandet.
  function naraLand(x, z, krav) { for (const t of krav) { const p = snap(x, z, (a, b) => Geo.sdAt(a, b) > t[0] && Geo.sdAt(a, b) < t[1] && (t[1] > 50 || Geo.freshAt(a, b) < 0.5), 1.9); if (p) return p; } return snap(x, z, (a, b) => Geo.sdAt(a, b) > krav[0][0]); }

  // Närmaste öppna saltvatten, som hamnarna (P[id].hav).
  // Är öppet hav långt borta men ett smalt sund nära (Saltsjön vid Stockholm, sunden i skärgården) tas sundet. Kusten kring Stockholm ritas
  // sedan 2026-12-02 efter de riktiga sunden, och skeppen ska kunna segla in i dem (Johannes ville se danska flottan segla in mot staden).
  const salt = (t, x, z) => Geo.sdAt(x, z) < t && Geo.freshAt(x, z) < 0.3;
  const vattnetGammal = (x, z) => snap(x, z, (a, b) => salt(-1.2, a, b));
  const vattnet = (x, z) => snap(x, z, (a, b) => salt(-1.2, a, b), 4) || snap(x, z, (a, b) => salt(-0.15, a, b), 6) || vattnetGammal(x, z);
  // Hamnar vid ett smalt sund: bryggorna och ankarplatsen ligger i sundet vid staden, inte ute på öppna havet (Stockholm vid Saltsjön, 2026-12-02).
  const SUND_HAMN = { stockholm: 8.5, abo: 4 };          // sökradien: Stockholms hamn i Saltsjön utanför den förstorade Stadsholmen (geo.js STAD_HOLMAR)
  // Åbo: skärgården ritas sedan 2026-12-02 efter den riktiga kusten, så närmaste öppna vatten ligger ute i Skärgårdshavet ett par mil sydväst om staden.
  // Hamnen ligger i farvattnet vid Aurajoki, och skeppen går genom sunden söderut som på riktigt, inte västerut runt skärgården.

  // Smala sund som skeppen alltid seglade genom. Öresund vid Helsingör är 4 km brett, smalare än kartans öppna vatten (sd < -0,7), så skeppen mellan
  // Östersjön och Kattegatt seglade förut runt Själland genom Stora Bält. Men vägen gick genom Öresund (Öresundstullen vid Helsingör från 1429).
  // Kalmarsund är lika smalt vid Kalmar, och skeppen från norr seglade runt Öland för att nå stadens hamn. (Rapporten om kartans geografi, paket 6, 2026-12-02.)
  // Rutorna: [väst, syd, öst, nord] i grader.
  const SUND = [[12.45, 55.93, 12.80, 56.16], [16.28, 56.60, 16.56, 56.83]];          // Öresund vid Helsingör, Kalmarsund vid Kalmar
  let sundRuta = null;
  function iSund(k) {
    if (!sundRuta) {
      const NX = Geo.NX, NZ = Geo.NZ, C = Geo.CELL, toI = x => Math.max(0, Math.min(NX - 1, Math.round((x + Geo.W / 2) / C))), toJ = z => Math.max(0, Math.min(NZ - 1, Math.round((z + Geo.H / 2) / C)));
      sundRuta = new Uint8Array(NX * NZ);
      for (const [v, s, o, n] of SUND) { const a = Geo.toWorld(v, n), b = Geo.toWorld(o, s); for (let j = toJ(a[1]); j <= toJ(b[1]); j++) for (let i = toI(a[0]); i <= toI(b[0]); i++) sundRuta[j * NX + i] = 1; }
    }
    return sundRuta[k];
  }

  // ---- kortaste vägen över rutnätet (A*) ------------------------------------------------------
  function astar(x0, z0, x1, z1, sea) {
    const NX = Geo.NX, NZ = Geo.NZ, C = Geo.CELL, G = Geo.G, toI = x => Math.max(0, Math.min(NX - 1, Math.round((x + Geo.W / 2) / C))), toJ = z => Math.max(0, Math.min(NZ - 1, Math.round((z + Geo.H / 2) / C)));
    const si = toI(x0), sj = toJ(z0), ti = toI(x1), tj = toJ(z1), start = sj * NX + si, goal = tj * NX + ti;
    const smalS = sea && G.sd[start] > -0.7, smalG = sea && G.sd[goal] > -0.7;          // börjar eller slutar resan i ett smalt sund (Stockholms hamn i Saltsjön, landstigningen vid Vädla)
    const nara = k => { const i = k % NX, j = (k - i) / NX; return (smalS && Math.hypot(i - si, j - sj) < 24 * Geo.F) || (smalG && Math.hypot(i - ti, j - tj) < 24 * Geo.F); };          // de sista milen in i sundet (24 noder på den vanliga kartan, fler på en större)
    const pass = sea ? (k => G.sd[k] < -0.7 || (G.sd[k] < -0.15 && G.fresh[k] < 0.5 && (nara(k) || iSund(k)))) : (k => G.sd[k] > 0.3);          // till sjöss: öppet vatten, smala sund där resan börjar eller slutar i ett, och Öresund (SUND)
    const cost = sea ? (k => 1 + Math.max(0, 2.5 + G.sd[k]) * 1.2) : (k => 1 + Math.max(0, 1.6 - G.sd[k]) * 1.5 + Math.max(0, G.height[k] - 1.5) * 0.8 + (G.rdist[k] < 0.3 ? 2.5 : 0));
    const g = new Float32Array(NX * NZ).fill(1e9), from = new Int32Array(NX * NZ).fill(-1), closed = new Uint8Array(NX * NZ);
    const heap = [], hk = [];          // binär hög med (f, k)
    const push = (f, k) => { let i = heap.length; heap.push(f); hk.push(k); while (i > 0) { const p = (i - 1) >> 1; if (heap[p] <= f) break; heap[i] = heap[p]; hk[i] = hk[p]; i = p; } heap[i] = f; hk[i] = k; };
    const pop = () => { const top = hk[0], f = heap.pop(), k = hk.pop(), n = heap.length; if (n) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && heap[c + 1] < heap[c]) c++; if (heap[c] >= f) break; heap[i] = heap[c]; hk[i] = hk[c]; i = c; } heap[i] = f; hk[i] = k; } return top; };
    const h = k => { const i = k % NX, j = (k - i) / NX; return Math.hypot(i - ti, j - tj); };
    g[start] = 0; push(h(start), start);
    let found = false, guard = 0;
    while (heap.length && guard++ < 400000) {
      const k = pop(); if (closed[k]) continue; closed[k] = 1; if (k === goal) { found = true; break; }
      const i = k % NX, j = (k - i) / NX;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue; const ni = i + di, nj = j + dj; if (ni < 0 || nj < 0 || ni >= NX || nj >= NZ) continue;
        const nk = nj * NX + ni; if (closed[nk] || (!pass(nk) && nk !== goal)) continue;
        const ng = g[k] + (di && dj ? 1.414 : 1) * cost(nk);
        if (ng < g[nk]) { g[nk] = ng; from[nk] = k; push(ng + h(nk), nk); }
      }
    }
    const pts = [];
    if (found) { for (let k = goal; k >= 0; k = from[k]) { const i = k % NX, j = (k - i) / NX; pts.push([-Geo.W / 2 + i * C, -Geo.H / 2 + j * C]); if (k === start) break; } pts.reverse(); }
    if (pts.length < 2) return [[x0, z0], [x1, z1]];
    pts[0] = [x0, z0]; pts[pts.length - 1] = [x1, z1];
    // glesa ut och runda av
    const thin = [pts[0]]; for (let q = 3; q < pts.length - 2; q += 3) thin.push(pts[q]); thin.push(pts[pts.length - 1]);
    return Geo.smoothLine(thin, 0.45, 0);
  }
  function length(pts) { let s = 0; for (let q = 0; q + 1 < pts.length; q++) s += Math.hypot(pts[q + 1][0] - pts[q][0], pts[q + 1][1] - pts[q][1]); return s; }

  const R = V.Rike = {
    P, VAGAR, VAG_LL, RADIE, HAMN, radie, GRANNAR,
    // Körs innan marken byggs: lägg ut platserna, jämna till tomterna och räkna ut vägarna.
    init() {
      const G = Geo.G;
      for (const id in D.PLATSER) {
        const ll = MITT[id] || D.PLATSER[id], w = Geo.toWorld(ll[0], ll[1]); let p;
        if (MITT[id]) p = w;          // Stockholm står mitt på Stadsholmen (geo.js STAD_HOLMAR), inte på Norrmalm där data.js punkt ligger
        else if (TILL_SJOSS[id]) p = snap(w[0], w[1], (x, z) => Geo.sdAt(x, z) < -3);
        else if (EXAKT[id]) p = snap(w[0], w[1], (x, z) => Geo.sdAt(x, z) > 0.8, 3) || w;
        else p = snap(w[0], w[1], (x, z) => Geo.sdAt(x, z) > (D.BASER.some(b => b.id === id && b.slag === 'slott') ? STRAND_SLOTT : STRAND), 4) || (HAMN[id] ? naraLand(w[0], w[1], [[1.5, 3.6], [0.7, 3.6]]) : naraLand(w[0], w[1], [[2.2, 99], [1.3, 99], [0.7, 99]]));
        P[id] = { id, x: p[0], z: p[1] };
        if (HAMN[id]) { const h = (SUND_HAMN[id] && snap(p[0], p[1], (x, z) => salt(-0.15, x, z), SUND_HAMN[id] * Geo.F)) || snap(p[0], p[1], (x, z) => salt(-1.2, x, z), 14 * Geo.F) || p; P[id].hav = { x: h[0], z: h[1] }; }          // 14 * Geo.F: på en större karta ligger Söderköpings hamn (Slätbaken) lika långt bort i mil
      }
      const bas = {}; D.BASER.forEach(b => bas[b.id] = b);
      for (const id in UTANFOR) {
        const st = UTANFOR[id][0], c = P[st], m = MITT[st], b = bas[st]; if (!P[id] || !c || !m || !b) continue;
        const w0 = Geo.toWorld(m[0], m[1]), w = Geo.toWorld(D.PLATSER[id][0], D.PLATSER[id][1]), L = Math.hypot(w[0] - w0[0], w[1] - w0[1]) || 1, gr = UTANFOR[id][2], dx = gr !== undefined ? Math.sin(gr * Math.PI / 180) : (w[0] - w0[0]) / L, dz = gr !== undefined ? -Math.cos(gr * Math.PI / 180) : (w[1] - w0[1]) / L;
        const Rw = radie(b) * 0.92, mur = Rw / Math.sqrt(dx * dx + dz * dz / 0.72), ute = (x, z) => Math.sqrt((x - c.x) ** 2 + (z - c.z) ** 2 / 0.72) > Rw + 0.6;
        const tx = c.x + dx * (mur + UTANFOR[id][1]), tz = c.z + dz * (mur + UTANFOR[id][1]);
        let q = snap(tx, tz, (x, z) => Geo.sdAt(x, z) > 1.0 && ute(x, z), 3);          // närmaste land där, också nära stranden (Vädla, där danskarna går i land)
        for (let d = mur + UTANFOR[id][1]; d < mur + UTANFOR[id][1] + 6 && !q; d += 0.3) { const x = c.x + dx * d, z = c.z + dz * d; if (Geo.sdAt(x, z) > 1.0) q = [x, z]; }          // annars ut längs linjen tills det är land
        if (q) { P[id].x = q[0]; P[id].z = q[1]; }
      }
      // tomterna: plan mark där baserna står
      for (const id in P) {
        if (TILL_SJOSS[id]) continue;
        const r = bas[id] ? radie(bas[id]) + 1 : 2.6, p = P[id], hc = Math.max(0.16, Math.min(1.4, Geo.heightAt(p.x, p.z)));
        const i0 = Math.max(0, Math.floor((p.x - r + Geo.W / 2) / Geo.CELL)), i1 = Math.min(Geo.NX - 1, Math.ceil((p.x + r + Geo.W / 2) / Geo.CELL)), j0 = Math.max(0, Math.floor((p.z - r + Geo.H / 2) / Geo.CELL)), j1 = Math.min(Geo.NZ - 1, Math.ceil((p.z + r + Geo.H / 2) / Geo.CELL));
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
          const k = j * Geo.NX + i, d = Math.hypot(-Geo.W / 2 + i * Geo.CELL - p.x, -Geo.H / 2 + j * Geo.CELL - p.z);
          if (G.sd[k] <= 0.15 && d < 1.1 && G.sd[k] > -1.6 && !EXAKT[id]) { G.sd[k] = 0.5; G.land[k] = 1; G.fresh[k] = 0; G.height[k] = hc * 0.7; }          // inga pölar mitt på torget
          if (G.sd[k] <= 0.15) continue;
          const f = Geo.smooth(r, r * 0.5, d) * Geo.smooth(0.15, 1.2, G.sd[k]);
          G.height[k] += (hc - G.height[k]) * f; G.forest[k] *= 1 - f * 0.9; G.rock[k] *= 1 - f;
        }
        p.y = hc;
      }
      for (const [a, b] of VAGAR) {
        if (a === b) continue;
        const pts = vagLL(a, b) || astar(P[a].x, P[a].z, P[b].x, P[b].z, false); edges[a + '|' + b] = pts; edges[b + '|' + a] = pts.slice().reverse();
        (graph[a] || (graph[a] = [])).push(b); (graph[b] || (graph[b] = [])).push(a);
      }
    },
    // Röjda ytor och vägar som skogen ska hålla sig borta från.
    clearings() {
      const c = [], bas = {}; D.BASER.forEach(b => bas[b.id] = b);
      // städerna får plats för förstäderna när de växer (Johannes 2026-11-28)
      for (const id in P) if (!TILL_SJOSS[id]) c.push({ x: P[id].x, z: P[id].z, r: bas[id] ? radie(bas[id]) * (bas[id].slag === 'stad' ? 1.42 : 1) + 0.6 : 2.4 });
      return c;
    },
    roads() { const out = []; for (const [a, b] of VAGAR) if (a !== b) out.push(edges[a + '|' + b]); return out; },
    vagarVid(id) { const out = []; for (const [a, b] of VAGAR) { if (a === b) continue; if (a === id) out.push(edges[a + '|' + b]); else if (b === id) out.push(edges[b + '|' + a]); } return out; },
    // Kortaste landsvägen mellan två platser (genom vägnätet). Finns ingen väg räknas en ny ut rakt över terrängen.
    // Vägen går knut för knut i vägnätet, och vid en del knutar (Gripsholm på vägen Stockholm–Nyköping, Stäket, Brännkyrka) gick den förbi
    // avtaget, fram till knuten och samma väg tillbaka. Med kapaVandor tas sådana blindtarmar bort (förspelet, sedan 2026-11-26: Johannes såg
    // budet till Nyköping gå fram till knuten och vända). Gustavs värld går som förut tills förspelet är klart.
    path(a, b) { const p = R._path(a, b); return R.kapaVandor ? R.utanVandor(p) : p; },
    utanVandor(pts) {
      const p = pts.slice();
      for (let i = 0; i < p.length - 3; i++) {
        let s = 0, klipp = -1;
        for (let j = i + 1; j < p.length && s < 16; j++) { s += Math.hypot(p[j][0] - p[j - 1][0], p[j][1] - p[j - 1][1]); if (j > i + 2 && s > 1 && Math.hypot(p[j][0] - p[i][0], p[j][1] - p[i][1]) < 0.4) klipp = j; }
        if (klipp > 0) p.splice(i + 1, klipp - i);
      }
      return p;
    },
    _path(a, b) {
      if (a === b) return [[P[a].x, P[a].z], [P[a].x + 0.01, P[a].z]];
      const dist = {}, prev = {}, todo = new Set(Object.keys(graph)); for (const n of todo) dist[n] = 1e9; if (dist[a] === undefined || dist[b] === undefined) return astar(P[a].x, P[a].z, P[b].x, P[b].z, false);
      dist[a] = 0;
      while (todo.size) {
        let u = null; for (const n of todo) if (u === null || dist[n] < dist[u]) u = n; todo.delete(u); if (u === b || dist[u] >= 1e9) break;
        for (const w of graph[u]) { const d = dist[u] + R.edgeLen(u, w); if (d < dist[w]) { dist[w] = d; prev[w] = u; } }
      }
      if (prev[b] === undefined) return astar(P[a].x, P[a].z, P[b].x, P[b].z, false);
      const chain = [b]; while (chain[0] !== a) chain.unshift(prev[chain[0]]);
      let pts = []; for (let q = 0; q + 1 < chain.length; q++) { const e = edges[chain[q] + '|' + chain[q + 1]]; pts = pts.concat(q ? e.slice(1) : e); }
      return pts;
    },
    // Ligger (x, z) närmare en landsväg än r? Johannes 2026-12-03: "det ska vara öppet där det är väg, inga stånd eller hus i vägen". Husen i städerna
    // (bygge.js Tomt.ok) och i de små orterna (orter.js) ställs inte där, så att det alltid finns en fri gata där vägen går genom en ort.
    naraVag(x, z, r) {
      if (!R._vagRuta) { const ruta = R._vagRuta = new Map(); for (const [a, b] of VAGAR) { const e = a !== b && edges[a + '|' + b]; if (!e) continue;
        for (let k = 1; k < e.length; k++) { const A = e[k - 1], B = e[k]; for (let i = Math.floor(Math.min(A[0], B[0]) / 2) - 1; i <= Math.floor(Math.max(A[0], B[0]) / 2) + 1; i++) for (let j = Math.floor(Math.min(A[1], B[1]) / 2) - 1; j <= Math.floor(Math.max(A[1], B[1]) / 2) + 1; j++) { const n = i + ',' + j; let l = ruta.get(n); if (!l) ruta.set(n, l = []); l.push(A[0], A[1], B[0], B[1]); } } } }
      const l = R._vagRuta.get(Math.floor(x / 2) + ',' + Math.floor(z / 2)); if (!l) return false;
      for (let k = 0; k < l.length; k += 4) { const ax = l[k], az = l[k + 1], dx = l[k + 2] - ax, dz = l[k + 3] - az, L2 = dx * dx + dz * dz; let t = L2 ? ((x - ax) * dx + (z - az) * dz) / L2 : 0; t = Math.max(0, Math.min(1, t)); if (Math.hypot(x - ax - dx * t, z - az - dz * t) < r) return true; }
      return false;
    },
    edgeLen(a, b) { const e = edges[a + '|' + b]; return e._len || (e._len = length(e)); },
    // Sjövägen mellan två hamnar eller platser till sjöss.
    seaPath(a, b) {
      const key = 'hav:' + a + '|' + b; if (edges[key]) return edges[key];
      const pa = P[a].hav || P[a], pb = P[b].hav || P[b], pts = astar(pa.x, pa.z, pb.x, pb.z, true); edges[key] = pts; return pts;
    },
    // Sjövägen från en punkt på vattnet (ett skepp som redan är ute) till en hamn, ända in till platsen (levande.js: skeppen från slaget vid Vädla seglar vidare, 2026-12-01).
    seaFran(x, z, b) { const pb = P[b].hav ? [P[b].hav.x, P[b].hav.z] : vattnet(P[b].x, P[b].z), pts = astar(x, z, pb[0], pb[1], true); return pb[0] === P[b].x && pb[1] === P[b].z ? pts : pts.concat([[P[b].x, P[b].z]]); },
    // Sjövägen mellan två punkter, också till eller från en plats utan hamn: ut till närmaste öppna vatten, över havet och in till platsen.
    seaXY(x0, z0, x1, z1) {
      const key = 'xy:' + [x0, z0, x1, z1].map(v => v.toFixed(2)).join(','); if (edges[key]) return edges[key];
      let a = vattnet(x0, z0), b = vattnet(x1, z1), pts = astar(a[0], a[1], b[0], b[1], true);
      if (pts.length === 2) { a = vattnetGammal(x0, z0); b = vattnetGammal(x1, z1); pts = astar(a[0], a[1], b[0], b[1], true); }          // hittas ingen väg genom sunden: ut till öppet vatten som förut
      if (a[0] !== x0 || a[1] !== z0) pts = [[x0, z0]].concat(pts); if (b[0] !== x1 || b[1] !== z1) pts = pts.concat([[x1, z1]]);
      edges[key] = pts; return pts;
    },
    length,
    // Punkt och riktning en viss sträcka in på en väg.
    along(pts, d) {
      for (let q = 0; q + 1 < pts.length; q++) {
        const dx = pts[q + 1][0] - pts[q][0], dz = pts[q + 1][1] - pts[q][1], l = Math.hypot(dx, dz);
        if (d <= l || q + 2 === pts.length) { const t = l > 0 ? Math.min(1, d / l) : 0; return { x: pts[q][0] + dx * t, z: pts[q][1] + dz * t, ang: Math.atan2(dx, dz) }; }
        d -= l;
      }
      return { x: pts[0][0], z: pts[0][1], ang: 0 };
    },
    // Gustavs rundtur: närmaste granne genom de baser han äger på fastlandet.
    tour(ids) {
      const land = ids.filter(id => ['abo', 'helsingfors', 'viborg', 'reval', 'narva', 'danzig', 'riga', 'kirkholm', 'novgorod'].indexOf(id) < 0); if (!land.length) return [];
      const left = land.slice(), order = [left.shift()];
      while (left.length) { let best = 0, bd = 1e9; const c = P[order[order.length - 1]]; left.forEach((id, i) => { const d = Math.hypot(P[id].x - c.x, P[id].z - c.z); if (d < bd) { bd = d; best = i; } }); order.push(left.splice(best, 1)[0]); }
      return order;
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
