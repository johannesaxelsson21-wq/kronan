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
    'vasteras|skultuna': [[16.5416, 59.6122], [16.5245, 59.6204], [16.5155, 59.6381], [16.4611, 59.6835], [16.4306, 59.6983], [16.4295, 59.7204]],
    // Övriga riket (Johannes 2026-12-03: "gör alla"). Källa för stråken: Hildebrand, Sveriges medeltid I s. 988–998 och II s. 21–22 (Eriksgatan enligt
    // Magnus Erikssons landslag och riksvägarna, efter Styffe). Vägens läge mellan orterna är överallt ANTAGANDE efter dagens äldre vägar (OSRM 2026-12-03).
    // Östergötland: Eriksgatan Nyköping – Svintuna på Kolmården – Norrköping – Linköping – Holaveden – Gränna – Jönköping (belagt stråk); väg över Aspveden
    // till Söderköping och "upp längs Stångån förbi Vimmerby till Kalmar" (Hildebrand), därför går Söderköping–Kisa över Linköping och Kisa–Virserum över
    // Vimmerby. Söderköping–Stegeborg, Linköping–Vadstena, Örebro–Vadstena (över Askersund och Motala), Virserum–Småland–Kalmar: ANTAGANDE. Kalmar–Ryssby räknas som förut
    // (dagens väg gick en omväg över kusten).
    'nykoping|soderkoping': [[17.0099, 58.7602], [17.0165, 58.7572], [16.9967, 58.7501], [16.9398, 58.7452], [16.8460, 58.7578], [16.7537, 58.7522], [16.6884, 58.7591], [16.5559, 58.7547], [16.4251, 58.7375], [16.3429, 58.7032], [16.3175, 58.6807], [16.2126, 58.6697], [16.1678, 58.6450], [16.1275, 58.6040], [16.1266, 58.5869], [16.1069, 58.5798], [16.1866, 58.5741], [16.2106, 58.5795], [16.2271, 58.5599], [16.2819, 58.5360], [16.2906, 58.5109], [16.3194, 58.4842]],
    'norrkoping|nykoping': [[16.1490, 58.5790], [16.1401, 58.5840], [16.1155, 58.5807], [16.1714, 58.6472], [16.2176, 58.6711], [16.3197, 58.6813], [16.3431, 58.7032], [16.4264, 58.7376], [16.5574, 58.7547], [16.6869, 58.7589], [16.7525, 58.7520], [16.8491, 58.7574], [16.9410, 58.7452], [16.9967, 58.7500], [17.0167, 58.7571], [17.0099, 58.7602]],
    'norrkoping|soderkoping': [[16.1490, 58.5790], [16.1866, 58.5741], [16.2108, 58.5793], [16.2271, 58.5599], [16.2819, 58.5360], [16.2906, 58.5109], [16.3194, 58.4842]],
    'soderkoping|stegeborg': [[16.3194, 58.4842], [16.3609, 58.4623], [16.4324, 58.4590], [16.5089, 58.4349], [16.5854, 58.4257], [16.5973, 58.4162]],
    'soderkoping|linkoping': [[16.3194, 58.4842], [16.1248, 58.4938], [16.0386, 58.4829], [16.0176, 58.5043], [15.9885, 58.5073], [15.9461, 58.4894], [15.8374, 58.4760], [15.6725, 58.4342], [15.6564, 58.4186], [15.6184, 58.4219], [15.6091, 58.4090], [15.6199, 58.4100]],
    'soderkoping|vadstena': [[16.3194, 58.4842], [16.1248, 58.4938], [16.0386, 58.4829], [16.0176, 58.5043], [15.9882, 58.5073], [15.9461, 58.4894], [15.8374, 58.4760], [15.6725, 58.4342], [15.6564, 58.4186], [15.6184, 58.4219], [15.6091, 58.4091], [15.6181, 58.4082], [15.5804, 58.4402], [15.5471, 58.4380], [15.4101, 58.3905], [15.2946, 58.3715], [15.1274, 58.3881], [15.0652, 58.4067], [15.0056, 58.4413], [14.9379, 58.4385], [14.9130, 58.4461]],
    'linkoping|vadstena': [[15.6199, 58.4100], [15.5804, 58.4402], [15.5509, 58.4384], [15.4023, 58.3888], [15.3007, 58.3718], [15.2162, 58.3752], [15.1040, 58.3932], [15.0056, 58.4413], [14.9379, 58.4385], [14.9130, 58.4461]],
    'orebro|vadstena': [[15.2100, 59.2750], [15.1485, 59.2480], [15.1185, 59.1769], [15.0621, 59.1031], [15.0055, 59.0697], [15.0435, 59.0059], [15.0316, 58.9493], [15.0016, 58.9385], [14.9984, 58.9259], [14.9681, 58.9077], [14.9031, 58.8919], [14.8952, 58.8786], [14.9287, 58.8373], [14.9303, 58.8148], [14.9965, 58.7808], [14.9839, 58.7280], [14.9629, 58.7076], [14.9688, 58.6701], [14.9548, 58.6466], [14.9803, 58.6255], [14.9868, 58.5766], [15.0126, 58.5558], [15.0247, 58.5078], [14.9284, 58.4624], [14.9213, 58.4416], [14.9130, 58.4461]],
    'soderkoping|kisa': [[16.3194, 58.4842], [16.1248, 58.4938], [16.0386, 58.4829], [16.0176, 58.5043], [15.9886, 58.5073], [15.9461, 58.4894], [15.8360, 58.4757], [15.6855, 58.4344], [15.5268, 58.4365], [15.5570, 58.4048], [15.5422, 58.3816], [15.5676, 58.3216], [15.5652, 58.2916], [15.6044, 58.2457], [15.6633, 58.2198], [15.6812, 58.1611], [15.6695, 58.1024], [15.6497, 58.0846], [15.6619, 58.0363], [15.6298, 57.9900]],
    'kisa|virserum': [[15.6298, 57.9900], [15.6575, 57.9637], [15.6773, 57.9223], [15.7470, 57.8586], [15.7757, 57.7357], [15.8393, 57.6692], [15.8461, 57.5408], [15.8423, 57.5170], [15.8208, 57.4979], [15.8402, 57.4710], [15.8352, 57.4384], [15.8074, 57.4062], [15.8074, 57.3889], [15.7573, 57.3892], [15.7455, 57.3815], [15.6517, 57.3649], [15.6058, 57.3436], [15.5802, 57.3200]],
    'virserum|smaland': [[15.5802, 57.3200], [15.5700, 57.2724], [15.5427, 57.2528], [15.4905, 57.1648], [15.3752, 57.1651], [15.3239, 57.1571], [15.2679, 57.1262], [15.2928, 57.1178], [15.2979, 57.1062]],
    'smaland|kalmar': [[15.2979, 57.1062], [15.2928, 57.1178], [15.2679, 57.1262], [15.2169, 57.1150], [15.1858, 57.0898], [15.1930, 57.0614], [15.2057, 57.0420], [15.3035, 56.9773], [15.3441, 56.9299], [15.3842, 56.9160], [15.4560, 56.9093], [15.4956, 56.9137], [15.6085, 56.8965], [15.6648, 56.8765], [15.7028, 56.8453], [15.7764, 56.8190], [15.7963, 56.7893], [15.8573, 56.7714], [15.8903, 56.7524], [15.9212, 56.7538], [15.9324, 56.7345], [16.0871, 56.7068], [16.1194, 56.6883], [16.2531, 56.6697]],
    'kalmar|kronoberg': [[16.2531, 56.6697], [16.1183, 56.6886], [16.0872, 56.7069], [15.9328, 56.7352], [15.9074, 56.7257], [15.8473, 56.7335], [15.7406, 56.7070], [15.7096, 56.7164], [15.5990, 56.7228], [15.5150, 56.7372], [15.2964, 56.7309], [15.2697, 56.7440], [15.2523, 56.7768], [15.1227, 56.7941], [15.0284, 56.8642], [14.8731, 56.8845], [14.8338, 56.8822], [14.8238, 56.9024], [14.8404, 56.9086], [14.8336, 56.9187]],
    // Västergötland och Halland: Nissastigen Halmstad–Jönköping längs Nissan (Mared–Getaryggen), Älvsborg/Lödöse – Risveden – Skara, Skara – Varnhem – över
    // Billingen – Skövde, och Eriksgatan Jönköping–Holaveden mot Östergötland (Getaryggen–Vadstena över Gränna) är belagda stråk (Hildebrand). Vadstena–Skövde
    // (runt Vätterns norra del), Skara–Bogesund, Kronoberg–Halmstad och kustvägen Halmstad–Axtorna–Varberg–Älvsborg: ANTAGANDE.
    'getaryggen|vadstena': [[13.9990, 57.7875], [13.9881, 57.7850], [13.9887, 57.7721], [14.0048, 57.7646], [14.0732, 57.7740], [14.1246, 57.7495], [14.1404, 57.7587], [14.1852, 57.7607], [14.1957, 57.7731], [14.2631, 57.7898], [14.2682, 57.8633], [14.3025, 57.9089], [14.3568, 57.9623], [14.4407, 57.9938], [14.4874, 58.0283], [14.5498, 58.0924], [14.5846, 58.1691], [14.6147, 58.1982], [14.6660, 58.2276], [14.8186, 58.2541], [14.8571, 58.2670], [14.8808, 58.2872], [14.9238, 58.2938], [14.9146, 58.3539], [14.9245, 58.3905], [14.8982, 58.4339], [14.9214, 58.4414], [14.9130, 58.4461]],
    'mared|getaryggen': [[12.9712, 56.7919], [12.9664, 56.8347], [13.0326, 56.8554], [13.0862, 56.9563], [13.2053, 56.9805], [13.2435, 57.0183], [13.3519, 57.0636], [13.3830, 57.1159], [13.3841, 57.1413], [13.4370, 57.1894], [13.4407, 57.2338], [13.5087, 57.2806], [13.6032, 57.4197], [13.6410, 57.4415], [13.6523, 57.4734], [13.6799, 57.4888], [13.6759, 57.5118], [13.6964, 57.5607], [13.7777, 57.6290], [13.8363, 57.6642], [13.8590, 57.7215], [13.8962, 57.7542], [13.9874, 57.7535], [14.0117, 57.7626], [13.9889, 57.7717], [13.9881, 57.7850], [13.9990, 57.7875]],
    'halmstad|mared': [[12.8601, 56.6700], [12.8462, 56.6741], [12.9419, 56.7525], [12.9691, 56.8026], [12.9712, 56.7919]],
    'vadstena|skara': [[14.9130, 58.4461], [14.9213, 58.4413], [14.9284, 58.4624], [15.0277, 58.5084], [15.0139, 58.5174], [15.0127, 58.5558], [14.9869, 58.5766], [14.9803, 58.6257], [14.9548, 58.6466], [14.9688, 58.6701], [14.9629, 58.7076], [14.9839, 58.7280], [14.9968, 58.7804], [14.9312, 58.8141], [14.9023, 58.8322], [14.8440, 58.8095], [14.8001, 58.7794], [14.7904, 58.7497], [14.7562, 58.7204], [14.5957, 58.6620], [14.5403, 58.6315], [14.5309, 58.6071], [14.4952, 58.5738], [14.5099, 58.5235], [14.4679, 58.5107], [14.4469, 58.4931], [14.3659, 58.4899], [14.2656, 58.4544], [14.2003, 58.4509], [14.1198, 58.4177], [13.8960, 58.3979], [13.8175, 58.3810], [13.7695, 58.3936], [13.7090, 58.3774], [13.5915, 58.3994], [13.4396, 58.3899]],
    'skara|alvsborg': [[13.4396, 58.3899], [13.3145, 58.3520], [13.1661, 58.3438], [13.0755, 58.2972], [13.0348, 58.2894], [12.9291, 58.2340], [12.8635, 58.1468], [12.7932, 58.1673], [12.7399, 58.1538], [12.7116, 58.1376], [12.7119, 58.1274], [12.6857, 58.1304], [12.6479, 58.1157], [12.5888, 58.1079], [12.5355, 58.1195], [12.4883, 58.0823], [12.4369, 58.0768], [12.3861, 58.0862], [12.2886, 58.0492], [12.2572, 58.0602], [12.1961, 58.0521], [12.1530, 58.0303], [12.1648, 58.0102], [12.1551, 57.9724], [12.1048, 57.9533], [12.0651, 57.9216], [12.0178, 57.8610], [12.0154, 57.7894], [11.9960, 57.7218], [11.9570, 57.7025], [11.9063, 57.6901]],
    'skara|bogesund': [[13.4396, 58.3899], [13.4343, 58.3182], [13.4641, 58.3080], [13.5157, 58.2463], [13.5641, 58.2255], [13.5607, 58.1906], [13.5884, 58.1746], [13.5591, 58.1505], [13.5615, 58.1338], [13.5159, 58.0823], [13.5426, 58.0573], [13.5490, 58.0290], [13.5693, 58.0230], [13.5720, 58.0136], [13.5294, 57.9822], [13.5140, 57.9449], [13.4702, 57.9015], [13.4334, 57.8857], [13.4405, 57.8287], [13.4203, 57.8172], [13.4199, 57.7900]],
    'kronoberg|halmstad': [[14.8336, 56.9187], [14.8391, 56.9098], [14.8280, 56.9032], [14.7549, 56.8912], [14.6842, 56.8973], [14.6059, 56.9201], [14.5457, 56.9224], [14.4568, 56.9047], [14.3713, 56.9046], [14.2393, 56.8880], [14.1094, 56.8563], [13.9814, 56.8494], [13.9420, 56.8586], [13.9094, 56.8337], [13.9011, 56.8123], [13.8286, 56.7863], [13.7917, 56.7640], [13.7597, 56.7575], [13.5096, 56.7516], [13.3975, 56.7279], [13.2626, 56.7121], [13.1314, 56.7212], [13.0671, 56.7078], [13.0376, 56.7093], [12.9215, 56.6771], [12.8601, 56.6700]],
    'halmstad|axtorna': [[12.8601, 56.6700], [12.9016, 56.6735], [12.8849, 56.7210], [12.8605, 56.7479], [12.8154, 56.7674], [12.7779, 56.7969], [12.7209, 56.8124], [12.6986, 56.8433], [12.5146, 56.9323], [12.5740, 56.9719], [12.5876, 56.9969], [12.6495, 57.0223], [12.6397, 57.0397]],
    'axtorna|varberg': [[12.6397, 57.0397], [12.6424, 57.0686], [12.5797, 57.0955], [12.5642, 57.0966], [12.5069, 57.0689], [12.4712, 57.0698], [12.4349, 57.0591], [12.3776, 57.0776], [12.3228, 57.1117], [12.3075, 57.1100]],
    'varberg|alvsborg': [[12.3075, 57.1100], [12.2926, 57.1113], [12.2882, 57.1230], [12.3151, 57.1289], [12.2210, 57.2405], [12.2095, 57.3564], [12.1880, 57.3975], [12.1569, 57.4306], [12.1078, 57.4455], [12.0439, 57.4793], [12.0641, 57.5876], [12.0336, 57.6342], [12.0225, 57.6469], [11.9291, 57.6461], [11.9063, 57.6517], [11.8895, 57.6669], [11.9063, 57.6901]],
    // Dalarna och Norrland: från Västmanland "över Långheden och Brunnbäcks färja till Dalarna och Kopparberget" (Hildebrand); Kopparbergsvägen mot Hedemora,
    // och från Hedemora "via (Stora) Tuna till Kopparberget" och "via Tuna till Siljansbygden" (Montelius, Spåren av Dalarnas medeltida vägnät, NVM årbok
    // 2012); Rättvik–Mora gick "förmodligen" som dagens väg 70 (samma källa). Leksand, Västerdalarna (Oxberg–Evertsberg–Sälen–Lima), Örebro–Filipstad,
    // Kopparberget–Gävle och Gävle–Hälsingland: ANTAGANDE.
    'brunnback|sala': [[16.2394, 60.1146], [16.2430, 60.1195], [16.2743, 60.1148], [16.3160, 60.0970], [16.3444, 60.0311], [16.4531, 59.9874], [16.4706, 59.9603], [16.5224, 59.9299], [16.5300, 59.9086], [16.5998, 59.9201]],
    'hedemora|brunnback': [[15.9895, 60.2749], [16.0537, 60.2153], [16.1139, 60.1917], [16.1670, 60.1585], [16.1996, 60.1537], [16.1913, 60.1408], [16.2430, 60.1195], [16.2394, 60.1146]],
    'storatuna|hedemora': [[15.5044, 60.4306], [15.5092, 60.4370], [15.6003, 60.4090], [15.6260, 60.3915], [15.6864, 60.3776], [15.7788, 60.3378], [15.9337, 60.3141], [15.9786, 60.2971], [15.9895, 60.2749]],
    'storatuna|kopparberget': [[15.5044, 60.4306], [15.5109, 60.4379], [15.4473, 60.4813], [15.5028, 60.4937], [15.5489, 60.5170], [15.5558, 60.5366], [15.6162, 60.5859], [15.6110, 60.5977]],
    'leksand|storatuna': [[15.0001, 60.6999], [15.0420, 60.7024], [15.0814, 60.6820], [15.0888, 60.6679], [15.0585, 60.6435], [15.0510, 60.6074], [15.1207, 60.5785], [15.1328, 60.5606], [15.1663, 60.5510], [15.2513, 60.5527], [15.3044, 60.5324], [15.3463, 60.5278], [15.4310, 60.4790], [15.4469, 60.4808], [15.5070, 60.4397], [15.5044, 60.4306]],
    'rattvik|leksand': [[15.1455, 60.8916], [15.1228, 60.8878], [15.1035, 60.8728], [15.1038, 60.8445], [15.0490, 60.8180], [15.0514, 60.7955], [15.0188, 60.7728], [15.0100, 60.7270], [15.0464, 60.7063], [15.0001, 60.6999]],
    'mora|rattvik': [[14.5608, 61.0122], [14.6252, 61.0065], [14.6815, 60.9877], [14.7523, 60.9388], [14.8257, 60.9221], [14.9486, 60.9047], [15.0455, 60.9141], [15.1134, 60.8874], [15.1455, 60.8916]],
    'mora|oxberg': [[14.5608, 61.0122], [14.5418, 61.0097], [14.5310, 61.0273], [14.4941, 61.0470], [14.4336, 61.0520], [14.3350, 61.0788], [14.2541, 61.1174], [14.1967, 61.1233]],
    'oxberg|evertsberg': [[14.1967, 61.1233], [14.1728, 61.1163], [14.1070, 61.1143], [14.0218, 61.1264], [13.9794, 61.1233], [13.9616, 61.1300]],
    'evertsberg|salen': [[13.9616, 61.1300], [13.9242, 61.1353], [13.8955, 61.1153], [13.8555, 61.1125], [13.7683, 61.0849], [13.6629, 61.0704], [13.6194, 61.0788], [13.5507, 61.0745], [13.3740, 61.0483], [13.3313, 61.0671], [13.2706, 61.1604]],
    'salen|lima': [[13.2706, 61.1604], [13.3287, 61.0743], [13.3394, 61.0320], [13.3311, 61.0001], [13.3598, 60.9401]],
    'orebro|filipstad': [[15.2100, 59.2750], [15.1313, 59.2395], [15.0721, 59.2478], [15.0192, 59.2430], [14.8953, 59.2542], [14.8296, 59.2521], [14.7619, 59.2745], [14.6895, 59.2817], [14.6755, 59.2941], [14.6438, 59.2981], [14.5844, 59.3247], [14.5181, 59.3385], [14.5021, 59.3778], [14.4351, 59.3998], [14.4245, 59.4289], [14.3295, 59.4722], [14.3260, 59.4949], [14.2583, 59.5750], [14.2615, 59.6333], [14.2106, 59.6659], [14.1771, 59.7121], [14.1603, 59.7100]],
    'kopparberget|gavle': [[15.6110, 60.5977], [15.6415, 60.6050], [15.7077, 60.5896], [15.7514, 60.5929], [15.9080, 60.5664], [15.9762, 60.5684], [16.1837, 60.5409], [16.2918, 60.5413], [16.3268, 60.5605], [16.4121, 60.5699], [16.5222, 60.5694], [16.5969, 60.6077], [16.6641, 60.6099], [16.7486, 60.6281], [16.8155, 60.6333], [16.8926, 60.6246], [16.9906, 60.6309], [17.0844, 60.6685], [17.1301, 60.6751]],
    'gavle|halsingland': [[17.1301, 60.6751], [17.0951, 60.6718], [17.0884, 60.6779], [17.0716, 60.7750], [17.0828, 60.8300], [17.0157, 60.9047], [17.0103, 60.9300], [17.0344, 60.9600], [16.9804, 61.0140], [16.9584, 61.0504], [16.9661, 61.0717], [16.9340, 61.1231], [16.8644, 61.1627], [16.7960, 61.1743], [16.7290, 61.2169], [16.6176, 61.2106], [16.5760, 61.2225], [16.6000, 61.2750]],
    // Finland och Baltikum: Kungsvägen längs kusten från Åbo till Viborg var postväg redan på 1300-talet (en. Wikipedia, King's Road). Läget, och resten
    // (Viborg–Kexholm, Viborg–Kivinebb–Novgorod, Reval–Wesenberg–Narva, Reval–Wenden, Riga–Kirkholm): ANTAGANDE efter dagens vägar. Vid ryska gränsen
    // (Vaalimaa) går dagens väg inte att räkna fram; där dras en rak bit.
    'abo|helsingfors': [[22.2699, 60.4601], [22.3180, 60.4858], [22.4890, 60.4428], [22.6118, 60.4419], [22.6816, 60.4235], [22.9786, 60.4342], [23.0978, 60.4180], [23.1661, 60.4174], [23.3699, 60.3723], [23.4873, 60.3811], [23.5267, 60.3915], [23.5815, 60.3898], [23.6679, 60.3678], [23.7801, 60.3812], [23.8737, 60.3661], [23.9390, 60.3272], [24.0414, 60.3054], [24.0997, 60.2831], [24.1505, 60.2861], [24.2007, 60.3018], [24.2737, 60.3027], [24.3265, 60.2917], [24.4126, 60.2884], [24.5044, 60.2561], [24.5685, 60.2437], [24.5960, 60.2281], [24.7102, 60.2007], [24.8210, 60.2093], [24.8814, 60.2024], [24.8855, 60.2084], [24.9357, 60.2064], [24.9798, 60.2169], [24.9799, 60.2099]],
    'helsingfors|viborg': [[24.9799, 60.2099], [24.9808, 60.2206], [25.0687, 60.2520], [25.3291, 60.2823], [25.3887, 60.3102], [25.4942, 60.3350], [25.5240, 60.3544], [25.6191, 60.3901], [25.6789, 60.3941], [25.7050, 60.4179], [25.8148, 60.4348], [25.8676, 60.4768], [25.9234, 60.4925], [26.1020, 60.4773], [26.1498, 60.4616], [26.2108, 60.4536], [26.2713, 60.4661], [26.2645, 60.4745], [26.3221, 60.4897], [26.4359, 60.4929], [26.5410, 60.4861], [26.7294, 60.5036], [26.8711, 60.4988], [26.9425, 60.5179], [27.0087, 60.5571], [27.0546, 60.5685], [27.1200, 60.5703], [27.1745, 60.5634], [27.1973, 60.5696], [27.2367, 60.5553], [27.3044, 60.5697], [27.3918, 60.5690], [27.4645, 60.5956], [27.6047, 60.5916], [27.6713, 60.6089], [27.7036, 60.6043], [27.7130, 60.5891], [27.7002, 60.5800], [27.9040, 60.6095], [27.9320, 60.6225], [27.9583, 60.6097], [27.9573, 60.5939], [27.9752, 60.5933], [28.0226, 60.6100], [28.2582, 60.6266], [28.3798, 60.6674], [28.4945, 60.6769], [28.5883, 60.7219], [28.6155, 60.7265], [28.6381, 60.7440], [28.6782, 60.7442], [28.7294, 60.7144], [28.7799, 60.7200]],
    'viborg|kexholm': [[28.7799, 60.7200], [28.7605, 60.7265], [28.7582, 60.7370], [28.8079, 60.7646], [28.8170, 60.7918], [28.8436, 60.8152], [28.8423, 60.8413], [28.8634, 60.8496], [28.9656, 60.8590], [29.0106, 60.8778], [29.1494, 60.8972], [29.1592, 60.9274], [29.1952, 60.9247], [29.2449, 60.9549], [29.2975, 60.9716], [29.3018, 60.9806], [29.3456, 60.9891], [29.3742, 61.0072], [29.4002, 61.0069], [29.4137, 61.0175], [29.4279, 61.0037], [29.5710, 60.9727], [29.7041, 60.9235], [29.7729, 60.9173], [29.8303, 60.9271], [29.8833, 60.9210], [29.9147, 60.9266], [30.0022, 60.9027], [30.0599, 60.9115], [30.0899, 60.9393], [30.1722, 60.9857], [30.1792, 61.0054], [30.1398, 61.0190]],
    'viborg|kivinebb': [[28.7799, 60.7200], [28.7999, 60.7173], [28.8409, 60.7239], [28.8747, 60.6733], [28.9562, 60.6582], [29.0503, 60.6284], [29.1007, 60.6025], [29.1892, 60.5789], [29.2527, 60.5084], [29.3253, 60.4718], [29.3882, 60.4087], [29.4184, 60.3919], [29.5125, 60.3618], [29.6150, 60.3595], [29.7259, 60.3265], [29.7304, 60.3482], [29.7510, 60.3568], [29.7830, 60.3332]],
    'kivinebb|novgorod': [[29.7830, 60.3332], [29.7979, 60.3040], [29.7809, 60.3108], [29.8451, 60.2800], [29.8660, 60.2530], [29.9368, 60.2230], [29.9745, 60.1488], [30.0576, 60.1357], [30.1018, 60.0871], [30.1348, 60.0718], [30.1547, 60.0418], [30.2158, 60.0228], [30.2327, 60.0101], [30.2037, 59.9469], [30.2062, 59.9084], [30.2943, 59.8774], [30.2753, 59.8332], [30.3295, 59.8102], [30.3746, 59.7634], [30.4892, 59.7448], [30.5215, 59.7180], [30.6430, 59.6532], [30.6587, 59.5881], [30.6812, 59.5679], [30.7252, 59.5541], [30.8300, 59.4896], [30.9868, 59.4363], [31.0119, 59.3860], [31.1371, 59.2970], [31.1803, 59.2520], [31.2306, 59.2249], [31.3062, 59.1388], [31.3622, 59.1014], [31.3688, 59.0524], [31.3502, 58.9361], [31.4645, 58.7945], [31.4004, 58.7091], [31.2647, 58.5476], [31.2693, 58.5199]],
    'reval|wesenberg': [[24.7800, 59.4399], [24.7842, 59.4320], [24.8662, 59.4419], [24.8748, 59.4365], [25.0160, 59.4525], [25.1863, 59.4345], [25.6133, 59.4617], [25.7402, 59.4640], [25.9300, 59.4539], [26.0139, 59.4628], [26.1151, 59.4411], [26.2792, 59.4214], [26.3339, 59.3719], [26.3382, 59.3513], [26.3601, 59.3499]],
    'wesenberg|narva': [[26.3601, 59.3499], [26.4295, 59.3653], [26.5735, 59.3715], [26.6119, 59.3848], [26.6595, 59.4211], [26.7605, 59.4453], [26.9117, 59.4384], [26.9920, 59.4121], [27.0421, 59.4118], [27.0747, 59.4033], [27.1808, 59.4219], [27.2784, 59.4202], [27.3221, 59.4062], [27.3869, 59.3696], [27.4604, 59.3630], [27.5608, 59.3806], [27.5803, 59.3899], [27.6320, 59.3938], [27.7804, 59.3902], [27.9470, 59.3750], [28.0305, 59.4070], [28.0975, 59.3904], [28.1902, 59.3800]],
    'reval|wenden': [[24.7800, 59.4399], [24.7726, 59.4299], [25.0251, 59.2429], [25.0469, 59.1926], [25.0783, 59.1835], [25.1334, 59.1816], [25.2386, 59.1460], [25.3081, 59.1121], [25.3325, 59.0801], [25.4442, 59.0366], [25.5399, 59.0266], [25.6003, 58.9824], [25.6248, 58.9111], [25.6886, 58.8824], [25.7393, 58.8429], [25.7575, 58.8145], [25.7698, 58.7460], [25.7614, 58.7221], [25.7326, 58.7004], [25.5913, 58.6525], [25.5693, 58.6250], [25.5695, 58.5758], [25.5960, 58.5468], [25.5858, 58.5143], [25.6022, 58.4820], [25.5920, 58.4029], [25.5615, 58.3877], [25.5577, 58.3588], [25.5758, 58.3301], [25.5941, 58.2427], [25.6214, 58.2104], [25.5802, 58.1707], [25.5969, 58.1526], [25.5823, 58.1198], [25.5613, 58.1072], [25.5456, 58.1081], [25.5608, 58.0954], [25.5411, 58.0299], [25.5491, 58.0011], [25.4582, 57.9769], [25.4065, 57.9523], [25.3707, 57.9472], [25.3469, 57.9135], [25.3534, 57.8837], [25.4321, 57.7725], [25.4220, 57.7268], [25.4287, 57.6588], [25.4611, 57.5888], [25.4227, 57.5381], [25.4044, 57.4721], [25.4418, 57.4376], [25.4350, 57.4103], [25.3808, 57.3652], [25.3251, 57.3342], [25.2689, 57.3164], [25.2696, 57.3105]],
    'riga|kirkholm': [[24.1001, 56.9500], [24.2875, 56.8648], [24.3466, 56.8488], [24.3945, 56.8448], [24.4051, 56.8619], [24.4176, 56.8583]]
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
