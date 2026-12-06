// Den levande kartan (Johannes 2026-11-28): andra personer i historien syns på kartan medan din egen berättelse pågår.
// De går runt i staden där de är, och reser vidare när det hände i verkligheten (styrs av spelets datum, G.datum()).
// Och alla orter som texterna nämner har en liten skylt på rätt plats.
(function () {
  'use strict';
  const V = window.VASA, D = V.DATA;

  // Orter som texterna nämner men som inte är egna platser i spelet: [longitud, latitud, namn]. Namn null = ingen skylt (en punkt till sjöss).
  const ORT = {
    kalo: [10.48, 56.29, 'Kalø'], vastervik: [16.6317, 57.7564, 'Västervik'], borgholm: [16.6433, 56.8706, 'Borgholm'], jonkoping: [14.16, 57.78, 'Jönköping'], nydala: [14.3403, 57.3228, 'Nydala kloster'], asunden: [13.33, 57.70, 'Åsunden'],
    enkoping: [17.08, 59.64, 'Enköping'], romfartuna: [16.53, 59.72, 'Romfartuna'], dalaro: [18.4444, 59.1558, 'Dalarö'], falkenberg: [12.49, 56.90, 'Falkenberg'],
    bohus: [11.99, 57.86, 'Bohus'], hova: [14.21, 58.86, 'Hova'], aspeboda: [15.46, 60.58, 'Aspeboda'], rankhyttan: [15.7197, 60.4761, 'Rankhyttan'],
    vissefjarda: [15.58, 56.53, 'Vissefjärda'], borga: [25.66, 60.39, 'Borgå'], ekenas: [23.43, 59.97, 'Ekenäs'], raumo: [21.51, 61.13, 'Raumo'], ulvsby: [21.88, 61.43, 'Ulvsby'],
    vilnius: [25.28, 54.69, 'Vilnius'], warnemunde: [12.08, 54.17, 'Warnemünde'], mon: [12.35, 54.95, 'Mön'], bukow: [11.6766, 54.0307, 'Bukow'], storakarlso: [17.97, 57.29, 'Stora Karlsö'],
    odensala: [17.83, 59.66, 'Odensala'], bjorkenas: [16.33, 56.71, 'Björkenäs'], hapsal: [23.54, 58.94, 'Hapsal'], jamburg: [28.6, 59.38, 'Jamburg'], koporje: [29.03, 59.71, 'Koporje'],
    plussa: [28.3, 59.12, 'Plussa'], ivangorod: [28.24, 59.37, 'Ivangorod'], kastelholm: [20.0806, 60.2331, 'Kastelholm'], varfruberga: [16.9372, 59.4386, 'Vårfruberga'],
    eksjo: [14.9747, 57.6647, 'Eksjö'],          // som i orter.js
    holmedal: [11.96, 59.47, 'Holmedal'],          // kyrkbyn i Nordmarken, som i orter.js (Holmedals kyrka 59,4736 N 11,9603 E enligt sv. Wikipedia)
    kattegatt: [11.5, 57.3, null], oresund: [12.75, 55.95, null]
  };
  // Namn på platser i spelet som inte är baser (baserna har sina egna namn)
  const NAMN = { vadla: 'Vädla', brannkyrka: 'Brännkyrka', bogesund: 'Bogesund', rafsnas: 'Räfsnäs', lubeck: 'Lübeck', kopenhamn: 'Köpenhamn', malmo: 'Malmö', alvsborg: 'Älvsborg',
    soderkoping: 'Söderköping', storatuna: 'Stora Tuna', kisa: 'Kisa', virserum: 'Virserum', skara: 'Skara', strangnas: 'Strängnäs', stegeborg: 'Stegeborg', orebro: 'Örebro', arboga: 'Arboga',
    halmstad: 'Halmstad', varberg: 'Varberg', axtorna: 'Axtorna', mared: 'Mared', visby: 'Visby', getaryggen: 'Getaryggen', wenden: 'Wenden', wesenberg: 'Wesenberg', kexholm: 'Kexholm',
    orbyhus: 'Örbyhus', borgholm: 'Borgholm', drottningholm: 'Drottningholm', staket: 'Stäket', brunkeberg: 'Brunkeberg', brunnback: 'Brunnbäck', kronoberg: 'Kronoberg', bornholm: 'Bornholm',
    smaland: 'Småland', halsingland: 'Hälsingland', lima: 'Lima', salen: 'Sälen', kivinebb: 'Kivinebb', olandsudde: 'Ölands norra udde', narva: 'Narva', reval: 'Reval', nykoping: 'Nyköping',
    linkoping: 'Linköping', teusina: 'Teusina', nokia: 'Nokia', norrkoping: 'Norrköping', riga: 'Riga', kirkholm: 'Kirkholm', skultuna: 'Skultuna', novgorod: 'Novgorod', filipstad: 'Filipstad', ryssby: 'Ryssby', kristianopel: 'Kristianopel' };
  const KALLA = 'sv. Wikipedia';

  // Personerna, per värld. stopp: [år, månad, plats, { sjo: flagga på skeppet, via: [platser på vägen], mer: vad personen gör där }].
  // fots: 1 = går till fots dit (annars rider personen över land).
  // efter: stegets id = stoppet räknas först när det steget är klart. slaget: [skepp] = skeppen i slaget här (varld.js _skeppStart) blir den här flottan när slaget
  // är slut, och den seglar vidare därifrån skeppen är (V.Levande.franSlaget). skepp: så många skepp från det stoppet. paVag: vad rutan säger medan de är på väg dit
  // (annars mer). storm: 1 = en storm på vägen dit. (Danskarnas flykt efter Vädla, Johannes 2026-12-01.)
  // med: [person, plats] = reser ombord hos någon annan: syns inte och reser inte vidare förrän den personen är framme vid platsen. Är platsen samma som stoppets
  // står han där när de kommer fram, utan en egen resa (2026-11-29: Gustav Eriksson var vid Kalø innan Kristians skepp med gisslan hade kommit till Danmark).
  // sok = namnet som texterna introducerar personen med; före det syns hen inte (kand = känd från start). Plats null = personen lämnar kartan. Datumen följer historien. Namnskyltarna säger bara vem det är, aldrig vad som ska hända.
  const FIG = {
    0: [
      { id: 'gustavE', namn: 'Gustav Eriksson', sort: 'gustav', sok: 'Gustav Eriksson', kalla: 'sv. Wikipedia, Gustav Vasa och Kalø', stopp: [
        [1512, 1, 'uppsala', { mer: 'Gustav Eriksson är en ung adelsman, son till riksrådet Erik Johansson. Han har gått i skola i Uppsala.' }],
        [1514, 6, 'stockholm', { mer: 'Gustav Eriksson tjänar vid Sten Stures hov i Stockholm, som många unga adelsmän.' }],
        [1518, 7.4, 'brannkyrka', { via: ['nykoping'], mer: 'Gustav Eriksson rider med Sten Stures här. Vid Brännkyrka ska han ha burit rikets fana.' }],
        [1518, 8.6, 'stockholm', { mer: 'Kristian II vill förhandla och kräver gisslan. Gustav Eriksson är en av de sex som skickas ut till honom.' }],
        [1518, 10.2, 'kopenhamn', { sjo: 'danmark', med: ['kristian', 'kopenhamn'], mer: 'Kristian håller inte sitt ord. Han seglar hem till Danmark med gisslan ombord, och Gustav Eriksson är fånge.' }],
        [1518, 10.8, 'kalo', { sjo: 'danmark', med: ['kristian', 'kopenhamn'], mer: 'Gustav Eriksson hålls fången på Kalø slott på Jylland, hos Erik Banér, en släkting till honom.' }],
        [1519, 9.3, 'lubeck', { mer: 'Gustav Eriksson rymmer från Kalø. Han är klädd som oxdrivare. Han tar sig söderut till den fria staden Lübeck.' }],
        // 2026-11-30 (Johannes valde "Ja, som förslaget"): SBL Gustav I (13315) och sv. Wikipedia, Gustav Vasa. Anna Eriksdotter (Bielke) på Kalmar slott tar emot honom väl.
        // Vad han gör under sommaren är oklart (Peder Svarts berättelse om knektarna i Kalmar håller inte, eftersom Kalmar ger upp först tre månader senare), så han syns
        // inte på kartan då: okand = skylten står kvar där han sågs sist och säger att ingen vet var han är. När freden kommer i september är han i Eksjötrakten.
        // Sedan Tärnö hos Joakim Brahe, Räfsnäs och Mariefred i oktober–november: efter förspelet, vars kalender slutar när Stockholm ger upp (filmen om Räfsnäs tar vid).
        [1520, 5.95, 'kalmar', { sjo: 'lubeck', mer: 'Med ett lybskt skepp kommer Gustav Eriksson hem. Den 31 maj går han i land vid Stensö strax söder om Kalmar. Anna Bielke, som håller Kalmar slott, tar emot honom väl.' }],
        [1520, 6.3, null, { okand: 1, mer: 'Ingen vet säkert var Gustav Eriksson är under sommaren 1520. Källorna säger inte vad han gör.' }],
        [1520, 9.15, 'eksjo', { mer: 'Gustav Eriksson är i trakten kring Eksjö i Småland när han får höra om freden i Stockholm.' }]] },
      { id: 'kristian', namn: 'Kristian II', sort: 'kristian', sok: 'Kristian', kalla: 'sv. Wikipedia, Kristian II och Slaget vid Brännkyrka', stopp: [
        [1512, 1, 'kopenhamn', { mer: 'Kristian är son till kung Hans av Danmark och tronföljare i Danmark och Norge. Han vill ha Sverige tillbaka i unionen.' }],
        [1513, 2.7, 'kopenhamn', { mer: 'Kung Hans är död, och Kristian ska bli kung i Danmark och Norge. Han vill ha Sverige tillbaka i unionen, med sig själv som kung.' }],          // SBL Kristian II: Hans d. 20 febr 1513, Kristian vald sommaren 1513
        [1518, 6.75, 'sodermalm', { sjo: 'danmark', fore: 'sBrannkyrka', vantar: 'Kristians flotta seglar in', mer: 'Kristian II har kommit själv med flotta och här. Han belägrar Stockholm från midsommar, och hans läger ligger på Södermalm.' }],          // Ingen källa sätter honom själv i striden vid Brännkyrka (DBL: hans andel omtvistad), så han stannar i lägret
        [1518, 10.2, 'kopenhamn', { sjo: 'danmark', mer: 'Belägringen har misslyckats. Kristian seglar hem till Köpenhamn med sex svenska gisslan ombord.' }],
        [1520, 5.5, 'stockholmLager', { sjo: 'danmark', mer: 'Kristian II kommer med sin flotta i slutet av maj, och Stockholm stängs in till lands och sjöss.' }]] },
      { id: 'trolle', namn: 'Gustav Trolle', sort: 'trolle', sok: 'Gustav Trolle', kalla: 'sv. Wikipedia, Gustav Trolle och Almarestäkets borg', stopp: [
        // Han syns först i steget om Stäket och sitter då redan på borgen (Johannes 2026-11-29: "Trolle ska väl redan vara där inne?"). SBL, Sten Sture d.y.
        // (34642): Sten Cristiernsson hade besökt Gustav och Erik Trolle på Stäket innan Sten Sture tog Nyköping och fick hans bekännelse, och ärkebiskopen vägrade
        // uppge Stäkets slott. Förut red han från Uppsala till Stäket medan Sten Sture tågade dit.
        [1516, 1, 'staket', { mer: 'Gustav Trolle är ny ärkebiskop i Uppsala, kyrkans högste man i Sverige. Han sitter på ärkebiskopens borg Stäket vid Mälaren. Han vill inte svära Sten Sture trohet förrän Stäket erkänns som kyrkans.' }],
        // 2026-11-30: han gick förut fritt omkring i Stockholm 1518–1519. sv. Wikipedia, Stäkets rivning: 'Ärkebiskopen tvingades kapitulera före årsskiftet 1518 och fängslades';
        // var han satt skiljer sig mellan källorna (Västerås slott resp. Stockholm), så han syns inte på kartan förrän han är fri igen 1520.
        [1517, 12.4, null, {}],
        [1520, 3, 'uppsala', { via: ['brunkeberg'], mer: 'Sten Sture är död. Gustav Trolle är fri, och Kristian vill ha honom tillbaka som ärkebiskop.' }]] },
      { id: 'kristina', namn: 'Kristina Gyllenstierna', kvinna: ['#7a2a3a', '#f2eee2'], ej: 'kristina', sok: 'Kristina', kalla: 'sv. Wikipedia, Kristina Nilsdotter (Gyllenstierna)', stopp: [
        [1512, 1, 'stockholm', { mer: 'Kristina Gyllenstierna är gift med Sten Sture och bor på Stockholms slott.' }]] }
    ],
    1: [
      { id: 'kristian', namn: 'Kristian II', sort: 'kristian', kand: 1, kalla: 'sv. Wikipedia, Kristian II och Blodbadet i Nydala', stopp: [
        [1520, 12, 'stockholm', { mer: 'Kristian II är krönt till kung av Sverige. Nu gör han sig redo att lämna Stockholm och resa hem till Danmark.' }],
        [1521, 1.6, 'jonkoping', { via: ['nykoping', 'soderkoping'], mer: 'Kristian II reser söderut genom Sverige, mot Danmark.' }],
        [1521, 2.05, 'nydala', { mer: 'Vid Nydala kloster i Småland låter Kristian avrätta abboten och flera munkar.' }],
        // Från Nydala till Köpenhamn: förut en rak linje, så han red över Öresund (Johannes 2026-11-29: "om han åkte båt så ska han åka båt i spelet också").
        // Dagen efter Nydala är han i Danmark (en. Wikipedia, Nydala Abbey Bloodbath, efter Palle Lauring), alltså i de danska landskapen. Var och hur han kom
        // över sundet säger källorna inte, och inte heller att det låg is, så texterna säger inget om det. Över vatten kommer man med skepp: på kartan rider han
        // till Malmö och seglar över till Köpenhamn.
        [1521, 2.25, 'malmo', { mer: 'Kristian II är tillbaka på danskt land, på väg hem till Köpenhamn.' }],
        [1521, 2.4, 'kopenhamn', { sjo: 'danmark', mer: 'Kristian II är tillbaka i Köpenhamn.' }],
        [1523, 4.3, 'kattegatt', { sjo: 'danmark', mer: 'De danska stormännen har avsatt Kristian. I april 1523 lämnar han Danmark med sina skepp för att söka hjälp utomlands.' }],
        [1523, 4.7, null, {}]] },
      { id: 'trolle', namn: 'Gustav Trolle', sort: 'trolle', sok: 'Trolle', kalla: 'sv. Wikipedia, Gustav Trolle', stopp: [
        [1521, 1, 'stockholm', { mer: 'Ärkebiskop Gustav Trolle är i Stockholm, där danskarna styr.' }],
        [1521, 4.5, 'uppsala', { mer: 'Ärkebiskopen är i sin stad Uppsala.' }],
        [1521, 5.7, 'stockholm', { via: ['brunkeberg'], mer: 'Bönderna har tagit ärkebiskopsgården i Uppsala, och Gustav Trolle har tagit sig till Stockholm.' }],
        [1521, 9.2, 'kopenhamn', { sjo: 'danmark', mer: 'Gustav Trolle måste lämna Sverige. Han far till Danmark.' }]] },
      { id: 'kristina', namn: 'Kristina Gyllenstierna', kvinna: ['#7a2a3a', '#f2eee2'], kand: 1, kalla: 'sv. Wikipedia, Kristina Nilsdotter (Gyllenstierna) och Blåtårn', stopp: [
        [1521, 1, 'stockholm', { mer: 'Sten Stures änka Kristina Gyllenstierna sitter fången på Stockholms slott.' }],
        [1521, 9, 'kopenhamn', { sjo: 'danmark', mer: 'Kristina Gyllenstierna förs fången till Danmark.' }],
        [1524, 1.5, 'kalmar', { sjo: 'danmark', mer: 'I januari 1524 får Kristina Gyllenstierna komma hem till Sverige, tillsammans med sin mor och sin son Nils.' }],
        [1524, 3, null, {}]] },
      { id: 'slagheck', namn: 'Didrik Slagheck', sort: 'slagheck', sok: 'Slagheck', kalla: 'sv. Wikipedia, Didrik Slagheck', stopp: [
        [1521, 1, 'stockholm', { mer: 'Didrik Slagheck styr Sverige åt Kristian II, från Stockholms slott.' }],
        [1521, 4, 'vasteras', { mer: 'Didrik Slagheck leder danskarna i Västerås.' }],
        [1521, 5, 'stockholm', { mer: 'Didrik Slagheck är tillbaka i Stockholm.' }],
        [1521, 9, 'kopenhamn', { sjo: 'danmark', mer: 'Didrik Slagheck kallas hem till Danmark. Kristian gör honom till ärkebiskop i Lund.' }],
        [1522, 1.8, null, {}]] },
      { id: 'norby', namn: 'Søren Norby', sort: 'norby', sok: 'Norby', kalla: 'sv. Wikipedia, Sören Norby', stopp: [
        [1521, 1, 'visby', { mer: 'Den danske sjöhjälten Søren Norby håller Gotland och Visby åt Kristian II.' }],
        [1525, 8, null, {}]] }
    ],
    2: [
      { id: 'johan', namn: 'Hertig Johan', sort: 'johan', kand: 1, kalla: 'sv. Wikipedia, Johan III', stopp: [
        [1560, 8, 'abo', { mer: 'Eriks bror Johan är hertig av Finland och håller hov på Åbo slott.' }],
        [1561, 3.6, 'arboga', { sjo: 'sverige', via: ['stockholm'], mer: 'Hertig Johan kommer till riksmötet i Arboga.' }],
        [1561, 6, 'abo', { via: ['stockholm'], sjo: 'sverige', mer: 'Hertig Johan är tillbaka i Åbo.' }],
        [1562, 8.6, 'reval', { sjo: 'sverige', mer: 'Hertig Johan reser söderut för att gifta sig med Katarina Jagellonica, syster till Polens kung.' }],
        [1562, 9.8, 'vilnius', { mer: 'I oktober 1562 gifter sig Johan och Katarina i Vilnius.' }],
        [1562, 12.2, 'reval', { mer: 'Johan och Katarina reser hem mot Finland.' }],
        [1562, 12.6, 'abo', { sjo: 'sverige', mer: 'Hertig Johan och hertiginnan Katarina är i Åbo.' }],
        [1563, 8.8, 'gripsholm', { sjo: 'sverige', mer: 'Hertig Johan är fånge och förs till Gripsholm.' }],
        [1567, 10.2, 'stockholm', { mer: 'Hertig Johan är fri igen.' }],
        [1568, 7, 'vadstena', { mer: 'Hertigarna Johan och Karl samlas i Östergötland.' }],
        [1568, 8.6, 'stockholm', { mer: 'Hertigarna kommer till Stockholm.' }]] },
      { id: 'rantzau', namn: 'Daniel Rantzau', sort: 'rantzau', sok: 'Rantzau', kalla: 'sv. Wikipedia, Daniel Rantzau', stopp: [
        [1565, 8.5, 'halmstad', { mer: 'Daniel Rantzau, en holsteinsk adelsman, leder den danska hären.' }],
        [1565, 10.5, 'axtorna', { mer: 'Daniel Rantzau går mot den svenska hären i Halland.' }],
        [1565, 11.5, 'halmstad', { mer: 'Daniel Rantzau är tillbaka i Halmstad.' }],
        [1567, 10.4, 'getaryggen', { mer: 'Daniel Rantzau går in i Sverige med hären, upp längs Nissastigen.' }],
        [1568, 2.5, 'halmstad', { via: ['jonkoping'], mer: 'Efter vintertåget genom Östergötland och Småland går Rantzau tillbaka till Halland.' }]] },
      { id: 'karin', namn: 'Karin Månsdotter', kvinna: ['#8a6a3a', '#efe9dc'], sok: 'Karin', kalla: 'sv. Wikipedia, Karin Månsdotter', stopp: [
        [1565, 1, 'stockholm', { mer: 'Karin Månsdotter, dotter till en knekt, lever vid Eriks hov.' }],
        [1567, 5, 'uppsala', { mer: 'Karin Månsdotter är med kungen i Uppsala.' }],
        [1567, 9, 'stockholm', { mer: 'Karin Månsdotter är i Stockholm.' }]] }
    ],
    5: [
      { id: 'delagardie', namn: 'Jakob De la Gardie', sort: 'delagardie', sok: 'De la Gardie', kalla: 'sv. Wikipedia, De la Gardieska fälttåget', stopp: [
        [1609, 2.9, 'viborg', { mer: 'Jakob De la Gardie samlar 5 000 man i Viborg.' }],
        [1609, 5, 'novgorod', { mer: 'Jakob De la Gardie går från Novgorod mot Moskva.' }],
        [1609, 6, null, {}]] },
      { id: 'gustavadolf', namn: 'Gustav Adolf', sort: 'gustavadolf', sok: 'Gustav Adolf', kalla: 'sv. Wikipedia, Karl IX och Kalmarkriget', stopp: [
        [1599, 11, 'stockholm', { mer: 'Prins Gustav Adolf, Karls son, föddes på Tre Kronor i december 1594.' }],
        [1611, 6.8, 'kristianopel', { mer: 'Gustav Adolf, 16 år, tar den danska staden Kristianopel med en överraskning.' }],
        [1611, 8, 'ryssby', { mer: 'Gustav Adolf är med sin far i lägret vid Ryssby.' }],
        [1611, 10.2, 'borgholm', { sjo: 'sverige', mer: 'Gustav Adolf tar tillbaka Borgholm på Öland.' }]] }
    ],
    4: [
      { id: 'karl', namn: 'Hertig Karl', sort: 'karl', sok: 'Karl', kalla: 'sv. Wikipedia, Avsättningskriget mot Sigismund och Uppsala möte', stopp: [
        [1592, 11, 'stockholm', { mer: 'Hertig Karl, kungens farbror, är den förnämste i regeringen medan kungen är i Polen.' }],
        [1593, 2.8, 'uppsala', { mer: 'Hertig Karl har kallat rikets präster till Uppsala möte.' }],
        [1593, 4, 'nykoping', { mer: 'Hertig Karl är hemma på Nyköpings slott, i sitt hertigdöme.' }],
        [1593, 9.9, 'stockholm', { mer: 'Hertig Karl väntar på kungen i Stockholm.' }],
        [1594, 8, 'nykoping', { mer: 'Hertig Karl styr riket tillsammans med rådet.' }],
        [1595, 9, 'soderkoping', { mer: 'Hertig Karl har kallat till riksdag i Söderköping, trots kungens förbud.' }],
        [1595, 11, 'nykoping', { mer: 'Hertig Karl är hemma på Nyköpings slott.' }],
        [1597, 3, 'arboga', { mer: 'Hertig Karl håller riksdag i Arboga, mot kungens förbud.' }],
        [1597, 9, 'abo', { sjo: 'sverige', mer: 'Hertig Karl belägrar Åbo slott. Klas Flemings änka Ebba Stenbock håller det.' }],
        [1597, 11, 'stockholm', { sjo: 'sverige', mer: 'Det sägs att kungen ska komma med en här. Hertig Karl återvänder till Stockholm.' }],
        [1598, 2.2, 'uppsala', { mer: 'Hertig Karl håller riksdag i Uppsala.' }],
        [1598, 6, 'nykoping', { mer: 'Hertig Karl tar emot kungens sändebud Samuel Laski i Nyköping.' }],
        [1598, 8.7, 'linkoping', { via: ['soderkoping'], mer: 'Hertig Karl och hans här står i Linköping och spärrar vägen för kungens folk.' }],
        [1598, 9.1, 'stegeborg', { via: ['soderkoping'], mer: 'Hertig Karl ligger i läger vid Mem, nära Stegeborg.' }],
        [1598, 9.7, 'linkoping', { via: ['soderkoping'], mer: 'Hertig Karl följer efter kungens här mot Linköping.' }],
        [1598, 11, 'stockholm', { via: ['soderkoping', 'nykoping'], mer: 'Hertig Karl tar Stockholm.' }],
        [1599, 2.9, 'kalmar', { mer: 'Hertig Karl leder själv anfallet mot Kalmars västra port.' }],
        [1599, 7.6, 'stockholm', { sjo: 'sverige', mer: 'Riksdagen i Stockholm avsätter kungen.' }],
        [1599, 8.6, 'abo', { sjo: 'sverige', mer: 'Hertig Karl tar själv befälet i Finland.' }]] },
      { id: 'fleming', namn: 'Klas Fleming', sort: 'fleming', sok: 'Fleming', kalla: 'sv. Wikipedia, Klubbekriget', stopp: [
        [1592, 11, 'abo', { mer: 'Riksmarsken Klas Fleming styr Finland från Åbo slott. Han är trogen kungen.' }],
        [1596, 12.8, 'nokia', { mer: 'Klas Fleming slår ner böndernas uppror vid Nokia.' }],
        [1597, 1.5, 'abo', { mer: 'Klas Fleming är tillbaka på Åbo slott.' }],
        [1597, 4.3, null, {}]] }
    ],
    3: [
      { id: 'erik', namn: 'Erik', sort: 'erik', kand: 1, kalla: 'sv. Wikipedia, Erik XIV', stopp: [
        [1568, 10, 'stockholm', { mer: 'Den avsatte kungen Erik sitter fången i ett torn på slottet Tre Kronor.' }],
        [1570, 7, 'abo', { sjo: 'sverige', mer: 'Erik förs över havet och hålls fången på Åbo slott.' }],
        [1571, 7, 'kastelholm', { sjo: 'sverige', mer: 'Erik flyttas till Kastelholm på Åland.' }],
        [1571, 10, 'gripsholm', { sjo: 'sverige', mer: 'Erik flyttas till Gripsholm.' }],
        [1573, 7, 'vasteras', { mer: 'Erik flyttas till Västerås slott.' }],
        [1574, 6, 'orbyhus', { mer: 'Erik flyttas till Örbyhus i Uppland. Där vaktas han hårt.' }],
        [1577, 2.3, null, {}]] }
    ]
  };

  // Landskap, länder och vatten som texterna nämner: en skylt mitt i området
  Object.assign(ORT, {
    danmark: [11.75, 55.45, 'Danmark'], norge: [11.0, 60.4, 'Norge'], finland: [24.3, 61.5, 'Finland'], polen: [19.6, 53.95, 'Polen'], ryssland: [30.4, 58.9, 'Ryssland'],
    estland: [25.6, 58.85, 'Estland'], livland: [25.9, 57.7, 'Livland'], karelen: [29.9, 61.4, 'Karelen'], tyskland: [12.6, 53.85, 'Tyskland'], halland: [12.75, 56.85, 'Halland'],
    dalarna: [14.6, 61.25, 'Dalarna'], gastrikland: [16.75, 60.55, 'Gästrikland'], uppland: [17.95, 60.05, 'Uppland'], sodermanland: [16.75, 59.05, 'Södermanland'], vastmanland: [16.1, 59.75, 'Västmanland'],
    ostergotland: [15.7, 58.25, 'Östergötland'], vastergotland: [13.3, 58.1, 'Västergötland'], gotland: [18.55, 57.45, 'Gotland'], skane: [13.55, 55.85, 'Skåne'], blekinge: [15.1, 56.25, 'Blekinge'],
    narke: [15.1, 59.15, 'Närke'], varmland: [13.3, 59.75, 'Värmland'], siljan: [14.8, 60.85, 'Siljan'], malaren: [17.0, 59.45, 'Mälaren'], vattern: [14.55, 58.35, 'Vättern'],
    vasterhavet: [11.1, 57.55, 'Västerhavet'], ladoga: [31.0, 60.9, 'Ladoga'], novgorod: [31.25, 58.52, 'Novgorod'], tiveden: [14.6, 58.75, 'Tiveden'],
    osterbotten: [22.3, 61.9, null], upplandkust: [18.75, 59.8, null]
  });

  // Härar och flottor, per värld: syns från steget som nämner dem (steg) och rör sig som de gjorde i verkligheten.
  // har = soldater till fots (slag = klädfärg), skepp = antal skepp till sjöss, flotta = bara skepp. flagga på skeppen och fanan.
  const HAR = {
    5: [
      { id: 'hKarl5', namn: 'Karls här', steg: 'kReval', har: { n: 10, slag: 'knekt' }, skepp: 4, flagga: 'sverige', alias: ['Karls här', 'svenskarna', 'Svenskarna'], kalla: 'sv. Wikipedia, Karl IX och Slaget vid Kirkholm', stopp: [
        [1600, 8, 'reval', { sjo: 'sverige', mer: 'Karl har gått i land i Reval med sin här.' }],
        [1600, 10, 'wenden', { mer: 'Hären går in i Livland. Först går det bra mot de oförberedda polackerna.' }],
        [1602, 6, 'reval', { mer: 'De följande åren går det sämre. Hären håller Estland.' }],
        [1605, 8.5, 'riga', { sjo: 'sverige', mer: 'Karl har kommit med 40 skepp. Hären belägrar Riga.' }],
        [1605, 9.5, 'kirkholm', { mer: 'Hären har gått tre mil i regn för att möta polackerna vid Kirkholm.' }],
        [1605, 10.5, 'reval', { mer: 'Det som är kvar av hären har tagit sig till Reval.' }],
        [1605, 12, null, {}]] },
      { id: 'hPolsk5', namn: 'Polska hären', steg: 'kLivland', har: { n: 8, slag: 'knekt' }, flagga: 'polen', alias: ['polackerna', 'Polackerna', 'Chodkiewicz ryttare'], kalla: 'sv. Wikipedia, Karl IX och Slaget vid Kirkholm', stopp: [
        [1600, 9, 'wenden', { mer: 'Polen har inte väntat sig krig. I Livland finns bara små styrkor.' }],
        [1605, 9, 'kirkholm', { mer: 'Jan Karol Chodkiewicz har slagit läger vid Kirkholm med omkring 3 600 ryttare, de bevingade husarerna.' }],
        [1605, 11, null, {}]] },
      { id: 'hDansk5', namn: 'Danska hären', steg: 'kOrebro', har: { n: 10, slag: 'dansk' }, skepp: 5, flagga: 'danmark', alias: ['danskarna', 'Danskarna', 'danska hären', 'danska lägret'], kalla: 'sv. Wikipedia, Kalmarkriget och Slaget vid Ryssby', stopp: [
        [1611, 4, 'kopenhamn', { mer: 'Kristian IV samlar sin här för att anfalla Sverige.' }],
        [1611, 5.1, 'kalmar', { sjo: 'danmark', mer: 'Kristian IV belägrar Kalmar själv. Den 27 maj tar danskarna staden med storm.' }],
        [1611, 8.7, 'ryssby', { mer: 'Kristian IV anfaller det svenska lägret vid Ryssby.' }],
        [1611, 9.2, 'kalmar', { mer: 'Danskarna håller Kalmar och Öland.' }]] }
    ],
    0: [
      // Datum (Johannes 2026-11-30: år och ordning måste stämma): en. Wikipedia Dano-Swedish War (1512–1520), efter Sundberg 2002: flottan seglar från Köpenhamn i maj 1517,
      // bränner Västervik och Stegeholm på vägen, är vid Stockholm 3 augusti (Vädla). Västerviks kommun: flottan var på väg mot Stockholm. 1518: avsegling 6 juni, framme
      // vid midsommar, Brännkyrka 27 juli (sv. Wikipedia), hem i början av oktober med gisslan. SBL Sten Sture d.y.: "En dansk eskader härjade längs Östersjökusten".
      { id: 'hDansk0', namn: 'Danska hären', steg: 'sVadla', har: { n: 9, slag: 'dansk' }, skepp: 4, flagga: 'danmark', alias: ['danska hären', 'danskarna', 'Kristians här'], kalla: 'sv. Wikipedia, Slaget vid Vädla, Slaget vid Brännkyrka och Slaget på Åsundens is', stopp: [
        [1517, 5, 'kopenhamn', { mer: 'Kristian II rustar en här och en flotta i Köpenhamn. De ska hjälpa ärkebiskopen Gustav Trolle.' }],
        [1517, 5.8, 'vastervik', { sjo: 'danmark', harj: 'vastervik1517', mer: 'På väg mot Stockholm går danskarna i land vid Västervik. Staden och borgen Stegeholm brinner.' }],
        // Söderköping 1517 (Johannes 2026-12-01 "ja till allt"): Olaus Petri, En swensk cröneka (Klemming 1860, s. 311): "The brandskattadhe Söderköping, brende vp Westerwijk,
        // brende vp Stäkaholm"; en. Wikipedia Dano-Swedish War (1512–1520), efter Sundberg 2002: brandskatt på Söderköping under resan mot Stockholm. Ingen brand, bara brandskatt.
        [1517, 6.5, 'soderkoping', { sjo: 'danmark', harj: 'soderkoping1517', mer: 'Danskarna ligger vid Söderköping. Staden måste betala dem brandskatt, annars bränner de den.' }],
        // slaget: skeppen från slaget (varld.js _skeppStart) som är den här flottan när slaget är slut (V.Levande.franSlaget). efter: stoppet räknas först när steget är klart.
        // fore/ankrar (Johannes 2026-12-02, regeln från Brännkyrka): flottan seglar in och lägger till medan man samlar till Vädla, inte när slaget börjar. Skeppen ligger
        // sedan för ankar där de kom, och hären står i land. Att de var framme vid Stockholm den 3 augusti och gick i land vid Gärdet: en. Wikipedia, efter Sundberg 2002.
        [1517, 8.1, 'vadla', { sjo: 'danmark', slaget: [0, 2], fore: 'sVadla', ankrar: 1, vantar: 'Danskarna seglar in', paVag: 'Skeppen seglar mot Stockholm. Kristian II har skickat dem för att undsätta ärkebiskopen på Stäket.', mer: 'Den danska hären har gått i land vid Vädla, nära Stockholm. Skeppen ligger för ankar bakom dem.' }],
        // Efter Vädla (Johannes 2026-12-01: "Jag vill se de hela vägen när de flyr och var de flyr"). Søren Nørby, Marinehistorisk Tidsskrift 2009 nr 3 (Marinens Bibliotek):
        // "hovedparten af den overlevende danske styrke returnerede til København, satte Søren Norby kurs mod Visby". Olaus Petri: "the Danske moste så dragha til baka igen".
        // SBL och sv. Wikipedia säger inte vart. Vägen till sjöss och dagen de seglar står ingenstans: sjövägen är spelets. Två av fyra skepp: de flesta går hem.
        [1517, 8.1, 'kopenhamn', { sjo: 'danmark', efter: 'sVadla', skepp: 2, paVag: 'Efter Vädla seglar de flesta av skeppen hem till Köpenhamn.', mer: 'De flesta av skeppen från Vädla har kommit hem till Köpenhamn.' }],
        [1518, 6, 'kopenhamn', { mer: 'Kristian II samlar en ny och större här, och leder den själv.' }],
        [1518, 6.75, 'sodermalm', { sjo: 'danmark', fore: 'sBrannkyrka', ankrar: 1, vantar: 'Kristians flotta seglar in', mer: 'Danskarna har kommit till Stockholm vid midsommar och belägrar staden. Lägret ligger på Södermalm.' }],          // Johannes 2026-12-01: man ska se dem komma med skeppen medan man samlar till Brännkyrka. Lägret först på Norrmalm, sedan Södermalm (sv. Wikipedia); hur de flyttade vet man inte, så här syns bara Södermalm, som i stegets text
        [1518, 10.1, 'kopenhamn', { sjo: 'danmark', mer: 'Efter Brännkyrka seglar hären hem igen.' }],
        [1519, 12, 'halmstad', { sjo: 'danmark', mer: 'En stor här av legoknektar samlas i Halland, under Otto Krumpen.' }],
        // fore (2026-12-03): som vid Vädla och Brännkyrka. Kalendern når 1 januari 1520 vid ungefär 85 % av samlandet (från Kaløscenen i september 1519), och när man kan trycka skyndar hären (×3), så att den står på södra stranden innan man trycker Stå emot.
        [1520, 1.0, 'asundenS', { via: ['falkenberg'], fore: 'sAsunden', vantar: 'Danskarna tågar fram', mer: 'Hären har gått över gränsen in i Västergötland och står vid södra änden av sjön Åsunden. På andra sidan sjön, vid Bogesund, väntar Sten Stures folk.' }],          // Johannes 2026-11-30/12-01: danskarna kommer över isen söderifrån; förut stod de vid Bogesund, där Sten står. Västsverige.com: hären samlas i Halland vintern 1519–20 och går upp, troligen längs Ätran (därav via Falkenberg vid Ätrans mynning); slaget 19 jan 1520. Exakt dag för ankomsten är okänd: 1.0 så att man ser tåget medan man samlar till steget (datumet når högst ~1520.1.27 före steget)
        [1520, 2.2, 'tiveden', { mer: 'Danskarna tar sig igenom skogarna i Tiveden, där svenskarna har fällt träd över vägen.' }],
        [1520, 3, 'strangnas', { mer: 'Hären går mot Mälardalen.' }],
        // byter: hären tar orten, och flaggan byts (Varld.ortByter). Den 6 mars 1520 hyllar rådsherrarna Kristian i Uppsala (SBL Kristian II, sv. Wikipedia). Johannes 2026-11-30.
        [1520, 3.17, 'uppsala', { byter: ['uppsala', 'danmark'], mer: 'Danskarna håller Uppsala. Här har rådsherrarna svurit Kristian trohet. På långfredagen kommer bönderna mot dem.' }],
        [1520, 5, 'stockholmLager', { mer: 'Hären belägrar Stockholm hela sommaren. Kristina Gyllenstierna håller staden.' }]] },
      // Den danska flottan i förspelet (Johannes 2026-11-30: man ska se live var danskarna är med skeppen och vilka städer de plundrar och bränner). Underlag:
      // /mnt/project-files/historikerradet/danska-harjningar.md. DBL Søren Norby: länsman på Gotland (Visborg) från april 1517, tog Borgholm i augusti 1519.
      // Västerviks kommun: Västervik och Stegeholm brändes 1517. SBL Sten Sture d.y.: eskadern härjade längs Östersjökusten 1517; 1518–19 fanns inget samlat försvar mot flottan.
      // SKBL Anna Bielke: hon försvarade Kalmar slott mot danskarna 1520; att Norbys skepp låg utanför Kalmar står hos Geijer (troligt). Inga andra orter: inget belägg.
      // Norby till Visby först efter Stockholm (2026-12-01): Nørby (Marinehistorisk Tidsskrift 2009 nr 3): utnämnd 28 april 1517 men "tog dog ikke straks til sit nye hjem",
      // var med flottan till Stockholm och "satte kurs mod Visby og sit nye len" efter nederlaget. Olaus Petri: "Seuerin Norby" var en av dem som kom med flottan.
      { id: 'fDansk0', namn: 'Danska flottan', steg: 'sStaket', flotta: 1, skepp: 3, flagga: 'danmark', alias: ['danska flottan', 'danska skepp', 'Norbys skepp'], kalla: 'DBL Søren Norby, Marinehistorisk Tidsskrift 2009, Olaus Petri, Västerviks kommun och SBL Sten Sture d.y.', stopp: [
        [1517, 8.1, 'vadla', { efter: 'sVadla', slaget: [3] }],
        [1517, 8.1, 'visby', { sjo: 'danmark', efter: 'sVadla', skepp: 1, paVag: 'Søren Norby har varit med vid Stockholm. Nu seglar han till Visby, där Kristian II har gjort honom till herre över Gotland.', mer: 'Søren Norby håller Gotland åt Kristian II. Från Visby ger sig hans skepp ut på Östersjön.' }],
        [1519, 7.6, 'borgholm', { sjo: 'danmark', harj: 'borgholm1519', mer: 'Søren Norby har tagit Borgholms slott på Öland.' }],
        [1520, 2.5, 'kalmar', { sjo: 'danmark', mer: 'Danska skepp ligger utanför Kalmar. Anna Bielke håller slottet mot dem.' }]] },
      // Skeppet Maria efter Vädla (Johannes 2026-12-01, "ja till allt"): J.H. Barfod, Den danske orlogsflåde før 1560 (Historisk Tidsskrift 1994), efter Danske Kancelli
      // brev 17/10 1517: Kristian II:s storskepp Maria hade varit i Stockholm, men sökte efter havari i en stor storm in i Revals hamn. Vägen dit och var stormen kom står
      // ingenstans: stormen på vägen är spelets bild av det. Vart Maria sedan tog vägen står inte heller, därför lämnar hon kartan när riksmötet är klart.
      { id: 'fMaria0', namn: 'Skeppet Maria', steg: 'sVadla', flotta: 1, skepp: 1, stor: 1, flagga: 'danmark', alias: ['skeppet Maria'], kalla: 'J.H. Barfod, Historisk Tidsskrift 1994 (Danske Kancelli, brev 17 oktober 1517)', stopp: [
        [1517, 8.1, 'vadla', { efter: 'sVadla', slaget: [1] }],
        [1517, 8.1, 'reval', { sjo: 'danmark', efter: 'sVadla', storm: 1, paVag: 'Kristian II:s stora skepp Maria har varit med vid Stockholm. Nu seglar det ut på Östersjön.', mer: 'En svår storm har slagit sönder Maria, och skeppet har sökt hamn i Reval.' }],
        [1517, 11.8, null, { efter: 'sRiv' }]] }
    ],
    1: [
      { id: 'hDansk1', namn: 'Danska hären', steg: 'brunnback', har: { n: 8, slag: 'dansk' }, flagga: 'danmark', alias: ['danska hären', 'danskarna'], kalla: 'sv. Wikipedia, Befrielsekriget', stopp: [
        [1521, 1, 'stockholm', { mer: 'Kristian II:s knektar håller Stockholm och slotten runt Mälaren.' }],
        [1521, 3.6, 'vasteras', { mer: 'En dansk här går från Stockholm mot Dalarna för att slå ner upproret.' }],
        [1521, 3.95, 'brunnback', { mer: 'Danskarna vill över Dalälven vid Brunnbäcks färja.' }],
        [1521, 4.5, 'vasteras', { mer: 'Efter Brunnbäck drar sig danskarna tillbaka till Västerås.' }],
        [1521, 5.3, 'stockholm', { mer: 'Det som är kvar av hären tar sig till Stockholm. Där håller danskarna ut bakom murarna.' }],
        [1523, 6.7, null, {}]] },
      { id: 'fLubeck1', namn: 'Lübecks flotta', steg: 'lubeck', flotta: 1, skepp: 4, flagga: 'lubeck', alias: ['Lübecks skepp', 'Lübecks flotta', 'lybska skepp'], kalla: 'sv. Wikipedia, Befrielsekriget', stopp: [
        [1522, 4, 'lubeck', { mer: 'Lübeck rustar skepp åt Gustav, på kredit.' }],
        [1522, 6, 'soderkoping', { sjo: 'lubeck', mer: 'Tio skepp med 750 tyska knektar kommer till Söderköping.' }],
        [1522, 9, 'stockholm', { sjo: 'lubeck', mer: 'Lübecks skepp stänger inloppet till Stockholm.' }],
        [1523, 7.2, 'lubeck', { sjo: 'lubeck', mer: 'Stockholm är taget. Skeppen seglar hem till Lübeck.' }],
        [1523, 9, null, {}]] },
      { id: 'fLubeck2', namn: 'Lübecks flotta', steg: 'grevefejden', flotta: 1, skepp: 4, flagga: 'lubeck', alias: ['Lübecks flotta'], kalla: 'sv. Wikipedia, Grevefejden', stopp: [
        [1535, 3, 'lubeck', { mer: 'I Grevefejden strider Lübeck om Danmarks tron. Flottan ska hålla Östersjön.' }],
        [1535, 6.1, 'bornholm', { sjo: 'lubeck', mer: 'Lübecks flotta möter den svenska, danska och preussiska flottan vid Bornholm.' }],
        [1535, 7, 'lubeck', { sjo: 'lubeck', mer: 'Slagen till sjöss seglar flottan hem.' }],
        [1535, 9, null, {}]] },
      { id: 'hDacke', namn: 'Dackes bönder', steg: 'kisa', har: { n: 9, slag: 'bonde' }, alias: ['Dackes män', 'Dackes bönder'], kalla: 'sv. Wikipedia, Dackefejden', stopp: [
        [1542, 7, 'vissefjarda', { mer: 'Bönderna i Småland har rest sig under Nils Dacke. De är arga över skatterna och över att kyrkornas silver tas.' }],
        [1542, 8.8, 'kisa', { mer: 'Dackes män väntar i skogarna vid Kisa, där vägen går fram.' }],
        [1542, 11, 'vissefjarda', { mer: 'Efter Kisa styr Dacke stora delar av Småland. Kungen sluter stillestånd med honom.' }],
        [1543, 2.8, 'virserum', { mer: 'Dackes bönder samlas på isarna vid Virserum.' }],
        [1543, 3.5, null, {}]] },
      { id: 'hRysk1', namn: 'Ryska hären', steg: 'viborg', har: { n: 9, slag: 'rysk' }, alias: ['Ryssarna', 'ryssarna', 'ryska hären'], kalla: 'sv. Wikipedia, Rysk-svenska kriget 1554–1557', stopp: [
        [1555, 11, 'novgorod', { mer: 'Tsar Ivan IV samlar en här i Novgorod. Kriget gäller gränsen i Karelen.' }],
        [1555, 12.8, 'viborg', { via: ['kivinebb'], mer: 'Den ryska hären belägrar Viborg.' }],
        [1556, 3, 'novgorod', { via: ['kivinebb'], mer: 'Ryssarna drar sig tillbaka efter belägringen.' }],
        [1557, 4.5, null, {}]] }
    ],
    2: [
      { id: 'fDansk2', namn: 'Danska flottan', steg: 'eBornholm', flotta: 1, skepp: 5, flagga: 'danmark', alias: ['danska flottan', 'den danska flottan'], kalla: 'sv. Wikipedia, Nordiska sjuårskriget', stopp: [
        [1563, 4, 'kopenhamn', { mer: 'Danmarks flotta ligger i Köpenhamn.' }],
        [1563, 5.8, 'bornholm', { sjo: 'danmark', mer: 'En dansk eskader seglar vid Bornholm.' }],
        [1563, 7, 'kopenhamn', { sjo: 'danmark', mer: 'Kriget har börjat. Flottan är hemma i Köpenhamn.' }],
        [1564, 5.6, 'olandsudde', { sjo: 'danmark', mer: 'Den danska och lybska flottan under Herluf Trolle möter svenskarna vid Öland.' }],
        [1564, 6.6, 'kopenhamn', { sjo: 'danmark', mer: 'Flottan är tillbaka i Köpenhamn.' }],
        [1564, 7.9, 'olandsudde', { sjo: 'danmark', mer: 'Herluf Trolle möter Klas Horn vid Öland igen.' }],
        [1564, 9, 'kopenhamn', { sjo: 'danmark', mer: 'Flottan är tillbaka i Köpenhamn.' }],
        [1565, 6.6, 'bornholm', { sjo: 'danmark', mer: 'Flottan går mot svenskarna mellan Rügen och Bornholm.' }],
        [1565, 7.5, 'kopenhamn', { sjo: 'danmark', mer: 'Flottan är tillbaka i Köpenhamn.' }],
        [1566, 7.2, 'olandsudde', { sjo: 'danmark', mer: 'Den danska och lybska flottan möter svenskarna vid Ölands norra udde.' }],
        [1566, 7.7, 'visby', { sjo: 'danmark', mer: 'Flottan ankrar på redden utanför Visby.' }],
        [1566, 8, null, {}]] },
      { id: 'hDansk2', namn: 'Danska hären', steg: 'eKagge', har: { n: 9, slag: 'dansk' }, flagga: 'danmark', alias: ['danska hären', 'danskarna'], kalla: 'sv. Wikipedia, Nordiska sjuårskriget och Daniel Rantzau', stopp: [
        [1563, 8, 'halmstad', { mer: 'Kung Fredrik II samlar den danska hären i Halland.' }],
        [1563, 8.9, 'alvsborg', { mer: 'Den danska hären belägrar Älvsborg, Sveriges enda hamn mot väster.' }],
        [1563, 10, 'halmstad', { mer: 'Danskarna är tillbaka i Halland.' }],
        [1563, 10.8, 'mared', { mer: 'Den danska hären följer efter svenskarna när de lämnar Halmstad.' }],
        [1563, 12, 'halmstad', { mer: 'Hären ligger i vinterkvarter i Halland.' }],
        [1565, 10.4, 'axtorna', { mer: 'Under Daniel Rantzau går hären mot den svenska hären i Halland.' }],
        [1565, 11.5, 'halmstad', { mer: 'Hären är tillbaka i Halmstad.' }],
        [1567, 10.4, 'getaryggen', { mer: 'Hären går in i Sverige, upp längs Nissastigen.' }],
        [1568, 2.5, 'halmstad', { via: ['jonkoping'], mer: 'Efter vintertåget genom Östergötland och Småland går hären tillbaka till Halland.' }]] }
    ],
    3: [
      { id: 'hRysk3', namn: 'Ryska hären', steg: 'jReval1', har: { n: 10, slag: 'rysk' }, alias: ['Ryssarna', 'ryssarna', 'ryska hären'], kalla: 'sv. Wikipedia, Belägringen av Reval, Slaget vid Wenden och Livländska kriget', stopp: [
        [1570, 7, 'narva', { mer: 'Tsar Ivan IV har gjort Magnus av Ösel till kung i Livland. Med en rysk här ska han ta Reval.' }],
        [1570, 8.8, 'reval', { via: ['wesenberg'], mer: 'Hären belägrar Reval. Ryssarna tänker ligga kvar över vintern.' }],
        [1571, 3.2, 'narva', { via: ['wesenberg'], mer: 'Magnus av Ösel bränner sitt läger och drar sig undan.' }],
        [1576, 12, 'narva', { mer: 'En stor rysk här samlas för att ta Reval.' }],
        [1577, 1.2, 'reval', { via: ['wesenberg'], mer: 'Ryssarna belägrar Reval igen.' }],
        [1577, 3.3, 'narva', { via: ['wesenberg'], mer: 'Efter sju veckor drar sig ryssarna tillbaka.' }],
        [1578, 9.5, 'wenden', { mer: 'Den ryska hären belägrar Wenden i Livland.' }],
        [1578, 11, null, {}],
        [1589, 12, 'novgorod', { mer: 'Ryssland vill ha tillbaka städerna vid Finska viken.' }],
        [1590, 1.4, 'narva', { via: ['jamburg'], mer: 'Ryssarna belägrar Narva.' }],
        [1590, 4, null, {}]] },
      { id: 'hPolsk3', namn: 'Polska hären', steg: 'jWenden', har: { n: 8, slag: 'knekt' }, alias: ['polackerna', 'polacker'], kalla: 'sv. Wikipedia, Slaget vid Wenden', stopp: [
        [1578, 8, 'vilnius', { mer: 'Kung Stefan Batory av Polen och Litauen skickar en här till Livland.' }],
        [1578, 10.3, 'wenden', { mer: 'Polacker och svenskar går mot ryssarna vid Wenden tillsammans.' }],
        [1578, 12, 'vilnius', { mer: 'Polackerna går tillbaka mot Litauen.' }],
        [1579, 2, null, {}]] }
    ],
    4: [
      { id: 'hPolsk4', namn: 'Polska hären', steg: 'siFlottan', har: { n: 10, slag: 'knekt' }, skepp: 6, flagga: 'polen', alias: ['kungens här', 'Kungens här', 'polska hären', 'en här'], kalla: 'sv. Wikipedia, Kriget mot Sigismund', stopp: [
        [1598, 5, 'danzig', { mer: 'Kungens här samlas i Danzig: omkring 5 000 man, de flesta legoknektar, och omkring hundra skepp.' }],
        [1598, 7.9, 'kalmar', { sjo: 'polen', mer: 'Hären har gått i land vid Kalmar.' }],
        [1598, 8.9, 'stegeborg', { sjo: 'polen', mer: 'Flottan och hären går norrut till Stegeborg.' }],
        [1598, 9.6, 'linkoping', { mer: 'Kungens här går mot Linköping.' }],
        [1598, 10.2, 'kalmar', { mer: 'Efter Stångebro lovar kungen att skicka hem sin här.' }],
        [1598, 10.6, 'danzig', { sjo: 'polen', mer: 'Hären och flottan seglar hem till Danzig.' }],
        [1598, 12, null, {}]] },
      { id: 'hKarl', namn: 'Hertig Karls här', steg: 'siStegeborg', har: { n: 10, slag: 'knekt' }, flagga: 'sverige', alias: ['Karls här', 'Karls folk'], kalla: 'sv. Wikipedia, Slaget vid Stegeborg och Slaget vid Stångebro', stopp: [
        [1598, 7, 'nykoping', { mer: 'Hertig Karl samlar sin här i Södermanland.' }],
        [1598, 8.7, 'linkoping', { via: ['soderkoping'], mer: 'Karls här står i Linköping och spärrar vägen.' }],
        [1598, 9.1, 'stegeborg', { via: ['soderkoping'], mer: 'Karls här ligger i läger vid Mem, nära Stegeborg.' }],
        [1598, 9.7, 'linkoping', { via: ['soderkoping'], mer: 'Karls här följer efter kungens folk mot Linköping.' }],
        [1598, 11, 'stockholm', { via: ['soderkoping', 'nykoping'], mer: 'Hertig Karls här tar Stockholm.' }],
        [1599, 2.9, 'kalmar', { mer: 'Karls här belägrar Kalmar slott.' }],
        [1599, 5.6, null, {}]] },
      { id: 'hFinsk', namn: 'Finska hären', steg: 'siKorv', har: { n: 8, slag: 'knekt' }, skepp: 3, flagga: 'sverige', alias: ['finnarna'], kalla: 'sv. Wikipedia, Arvid Stålarm', stopp: [
        [1598, 6, 'abo', { mer: 'Arvid Stålarm, som håller Finland åt kungen, rustar en här.' }],
        [1598, 7.3, 'upplandkust', { sjo: 'sverige', mer: 'Finnarna går i land på Upplandskusten.' }],
        [1598, 8, 'abo', { sjo: 'sverige', mer: 'Upplandsbönderna möter dem, och finnarna seglar tillbaka.' }],
        [1598, 9, null, {}]] },
      { id: 'hKlubbor', namn: 'Böndernas här', steg: 'siKlubbor', har: { n: 9, slag: 'bonde' }, alias: ['Bönderna', 'bönderna'], kalla: 'sv. Wikipedia, Klubbekriget', stopp: [
        [1596, 11, 'osterbotten', { mer: 'Bönderna i Österbotten har rest sig mot knektarna som bor i deras gårdar. Deras vapen är klubbor.' }],
        [1596, 12.4, 'nokia', { mer: 'Böndernas här möter Klas Flemings ryttare vid Nokia.' }],
        [1597, 1.5, null, {}]] }
    ]
  };

  const txt2 = [];
  const SK_AV = 3.0;          // avståndet mellan skeppen i en flotta, längs vägen (förut 2,4: de stora skeppen i slaget vid Vädla gick in i varandra när de låg för ankar, 2026-12-03)
  let scene = null, figs = [], taggEl = {}, orter = null, orterV = -1;
  const datumNu = () => { const d = V.Game.datum(); return d.ar + (d.man - 1) / 12; };
  const dat = s => s[0] + (s[1] - 1) / 12;
  function punkt(id) {
    const R = V.Rike; if (R.P[id]) return { x: R.P[id].x, z: R.P[id].z };
    if (id === 'stockholmLager') { const a = V.Varld && V.Varld.belLager && V.Varld.belLager(); if (a) return { x: a.x, z: a.z }; }          // 1520: lägret utanför murarna, inte inne bland husen
    if (id === 'asundenS') { const a = V.Varld && V.Varld.asundenSyd && V.Varld.asundenSyd(); if (a) return { x: a.x, z: a.z }; }
    if (id === 'sodermalm') { const so = V.Varld && V.Varld.sodermalm && V.Varld.sodermalm(); if (so) return { x: so.c.x, z: so.c.z }; }
    const o = ORT[id]; if (!o) return null; const w = V.Geo.toWorld(o[0], o[1]); return { x: w[0], z: w[1] };
  }
  const platsNamn = id => { const b = D.BASER.find(q => q.id === id); return b ? b.namn : NAMN[id] || (ORT[id] && ORT[id][2]) || ''; };
  // Platser som bara finns för härarnas resor (lägren och Åsundens södra strand): namn i rutan och i notisen om att de ger sig av, men ingen skylt på kartan.
  // Förut stod id:t i notisen ("seglar från Köpenhamn till sodermalm") och rutan sa bara "På väg till" (2026-12-03).
  const RESNAMN = { sodermalm: 'Södermalm', stockholmLager: 'lägret vid Stockholm', asundenS: 'södra änden av Åsunden' };
  const visNamn = id => platsNamn(id) || RESNAMN[id] || '';
  // vägen mellan två stopp: via de platser som stoppet anger, landsväg eller sjöväg
  function vag(fran, till, sjo, via) {
    const R = V.Rike, kedja = [fran].concat(via || [], [till]); let pts = [];
    const hamn = id => R.P[id] && (R.P[id].hav || V.Geo.sdAt(R.P[id].x, R.P[id].z) < -0.7);          // en hamn, eller en plats ute på havet
    for (let k = 0; k + 1 < kedja.length; k++) {
      const a = kedja[k], b = kedja[k + 1]; let del;
      const so = (a === 'sodermalm' || b === 'sodermalm') && V.Varld && V.Varld.sodermalm && V.Varld.sodermalm();
      if (so && sjo) {          // till och från lägret på Södermalm: sjövägen till Stockholm, men in till ankarplatsen vid lägret i stället för hamnen i staden
        const ut = a === 'sodermalm', h = ut ? b : a, ph = R.P[h].hav || R.P[h], sp = so.vag || (so.vag = {}), hk = h;
        if (!sp[hk]) sp[hk] = R.seaXY(ph.x, ph.z, so.w.x, so.w.z); del = [[R.P[h].x, R.P[h].z]].concat(sp[hk], [[so.c.x, so.c.z]]); if (ut) del.reverse();
        pts = pts.concat(k ? del.slice(1) : del); continue;
      }
      // Till sjöss till eller från en plats utan hamn (Vädla, Västervik): först ut till öppet vatten, sedan över havet. Förut gick vägen rakt över land,
      // och skeppen syntes inte förrän de var ute på vattnet igen (danskarnas väg till och från Vädla, 2026-12-01).
      if (sjo && R.seaXY && !(hamn(a) && hamn(b))) { const p = punkt(a), q = punkt(b); del = R.seaXY(p.x, p.z, q.x, q.z); if (V.Varld && V.Varld._sjoRunt) try { del = V.Varld._sjoRunt(del); } catch (e) { /* som förut */ }
        if (overLand(del) && V.Varld && V.Varld.sjoVag) { const W = V.Varld; let ph = havVid(a, p, true), qh = havVid(b, q, true), s2 = W.sjoVag(ph.x, ph.z, qh.x, qh.z); if (!s2) { ph = havVid(a, p); qh = havVid(b, q); s2 = W.sjoVag(ph.x, ph.z, qh.x, qh.z); }          // från hamnen ute vid havet där platsen har en (Söderköping: Slätbaken), annars från vattnet närmast platsen, och går inte det från grannstadens hamn (lägret vid Stockholm 1520)
          if (s2) { const W = V.Varld, rs = (A, B) => (W.runtStad && W.runtStad(A, B)) || [A, B];          // landbiten mellan hamnen och platsen går runt staden, inte genom den
            del = (ph !== p ? rs([p.x, p.z], [ph.x, ph.z]).slice(0, -1) : []).concat(s2, qh !== q ? rs([qh.x, qh.z], [q.x, q.z]).slice(1) : []); } }          // stora kartan (2026-12-03): Rike.seaXY drog en rak linje över land till platser i trånga farleder (Söderköping, Vädla, lägret vid Stockholm 1520), och skeppen syntes inte på vägen
        pts = pts.concat(k ? del.slice(1) : del); continue; }
      if (R.P[a] && R.P[b]) { del = sjo ? R.seaPath(a, b) : R.path(a, b); if (!sjo && V.Varld && V.Varld._runt) try { del = V.Varld._runt(del, a, b, true); } catch (e) { /* som förut */ } if (sjo && V.Varld && V.Varld._sjoRunt) try { del = V.Varld._sjoRunt(del); } catch (e) { /* som förut */ } }          // till sjöss runt skeppen vid bryggorna          // förbi städerna på vägen (Johannes 2026-11-29: håll er på vägarna)
      else { const p = punkt(a), q = punkt(b); del = [[p.x, p.z], [q.x, q.z]]; }
      if (sjo && R.P[a] && R.P[a].hav && k === 0) del = [[R.P[a].x, R.P[a].z]].concat(del);
      if (sjo && R.P[b] && R.P[b].hav && k === kedja.length - 2) del = del.concat([[R.P[b].x, R.P[b].z]]);
      pts = pts.concat(k ? del.slice(1) : del);
    }
    return pts;
  }

  // Hamnen ute vid havet för en plats: dess egen (Rike hav), annars (utom med egen) den närmaste ortens inom 20 enheter (lägret utanför Stockholm 1520). Annars platsen själv.
  function havVid(id, p, egen) {
    const R = V.Rike; if (R.P[id] && R.P[id].hav) return R.P[id].hav; if (egen) return p; let b = null, bd = 20;
    for (const k in R.P) { const q = R.P[k]; if (!q.hav) continue; const d = Math.hypot(q.x - p.x, q.z - p.z); if (d < bd) { bd = d; b = q.hav; } }
    return b || p;
  }
  // Går en sjöväg en bit över land (mer än tre enheter i sträck, utom närmast ändarna där platsen ligger på land)?
  function overLand(pts) {
    const Geo = V.Geo; let tot = 0; for (let k = 1; k < pts.length; k++) tot += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
    let s0 = 0, run = 0; for (let k = 1; k < pts.length; k++) { const a = pts[k - 1], b = pts[k], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (let d = 0; d < l; d += 0.4) { const ss = s0 + d; if (ss < 4 || ss > tot - 4) { run = 0; continue; } if (Geo.sdAt(a[0] + (b[0] - a[0]) * d / l, a[1] + (b[1] - a[1]) * d / l) > -0.1) { run += 0.4; if (run > 3) return true; } else run = 0; }
      s0 += l; }
    return false;
  }
  const L = V.Levande = {
    ORT, FIG, NAMN, get figs() { return figs; },
    init(sc) {
      for (const f of figs) { if (f.h) f.h.scene.remove(f.h.g); if (f.u) V.Folk.remove(f.u); if (f.us) f.us.forEach(u => V.Folk.remove(u)); if (f.fana) f.fana.parent && f.fana.parent.remove(f.fana); if (f.skeppen) f.skeppen.forEach(k => k.parent && k.parent.remove(k)); if (f.skepp) f.skepp.parent && f.skepp.parent.remove(f.skepp); }
      for (const id in taggEl) taggEl[id].remove(); taggEl = {};
      scene = sc; figs = []; orter = null;
      const S = V.Game.s;
      L._lankStil();
      for (const d of (FIG[S.varld] || []).concat(HAR[S.varld] || [])) {
        const f = { d, k: undefined, leg: null, vandra: null };
        if (d.har || d.flotta) {          // en här: en klunga soldater med fana, till sjöss några skepp
          f.us = []; if (d.har) for (let i = 0; i < d.har.n; i++) f.us.push(V.Folk.add(0, 0, d.har.slag, { pike: i % 3 !== 1, sc: 1.25, vis: false, fortur: 1 }));          // folket kliver undan för hären (hinder.js)
          if (d.flagga && d.har) { f.fana = V.Bygge.flagga(d.flagga); f.fana.scale.setScalar(1.3); f.fana.visible = false; sc.add(f.fana); }
          f.skeppen = [];
        }
        else if (d.kvinna) f.u = V.Folk.add(0, 0, 'kvinna', { col: d.kvinna[0], col2: d.kvinna[1], sc: 1.3, vis: false, vaj: 1, fortur: 1 });
        else { const h = Object.create(V.Gustav); h.init(sc, d.sort); h.utanRing = true; h.kanSkida = false;          /* ingen åker skidor på kartan: snön där följer årstiden som visas, inte personens datum (Gustav åkte skidor till Räfsnäs i augusti 1520, 2026-11-29) */ h.g.scale.setScalar(1.4 * 1.06); h.g.visible = false; f.h = h; }
        figs.push(f);
      }
    },
    // Har berättelsen introducerat personen? (Johannes 2026-11-28: ingen huvudperson syns på kartan innan hen har introducerats.)
    // Nämns hen i ett stegs titel eller Läs mer syns hen när steget står på tur; nämns hen först i krönikan efter steget syns hen när steget är klart.
    // kand = känd från början av världen (världens inledning eller förra världen).
    _introducerad(d, nasta) {
      if (d.kand) return true;
      if (d.steg) { const i = D.UPPDRAG.findIndex(u => u.id === d.steg); return i >= 0 && nasta >= i; }          // härar och flottor: från steget som nämner dem
      if (!d.sok) return true;
      const L0 = D.UPPDRAG;
      if (d._intro === undefined || d._introL !== L0) { d._introL = L0; d._intro = 1e9; for (let i = 0; i < L0.length; i++) { const u = L0[i]; if ([u.titel, u.mer].join(' ').indexOf(d.sok) >= 0) { d._intro = i; break; } if ([u.kronika, u.vet, u.vet2, u.efter].join(' ').indexOf(d.sok) >= 0) { d._intro = i + 1; break; } } }
      return nasta >= d._intro;
    },
    // hur långt personen har kommit: det sista stoppet vars datum har passerat (-1 = inte ännu)
    _mal(f, nu) { let k = -1; const fo = L._fore(); f.d.stopp.forEach((s, i) => { const o = s[3]; if ((dat(s) <= nu + 1e-6 || (o && o.fore && (o.fore === fo || L._klart(o.fore)))) && !(o && o.efter && !L._klart(o.efter))) k = i; }); return k; },
    // fore: stegId = fienden är framme innan man trycker på steget (Johannes 2026-12-02: "skeppen ska inte komma vid slaget, utan segla sakta medan man väntar innan
    // man tryckt Möt"). Dit hinner de inte med datumet: kalendern når aldrig stegets eget datum medan man samlar, och vid Vädla kom flottan bara tio dagar före slaget.
    // Därför räknas stoppet som nått när man har samlat det mesta (S.datum, som aldrig går bakåt). Kartan visar bara årstiden, så inget datum blir fel.
    _fore() { const S = V.Game.s, u = D.UPPDRAG[S.nasta]; return u && !S.aktivt && (S.datum || 0) >= 0.85 ? u.id : null; },
    // Fienden som ska vara framme före nästa steg (fore) är fortfarande på väg dit: stegets knapp väntar tills den har kommit, och
    // säger vad som sker på kartan (Johannes 2026-12-05: "man ska vänta och det ska hänvisa till det som sker på kartan"). Förut kunde man
    // trycka Stoppa vid Vädla innan flottan hade lagt till, och då seglade skeppen in när slaget började. { f, text } eller null.
    // Fastnar en figur väntar knappen inte längre än 90 s i spelet; slaget låter då skeppen segla sista biten (varld.js _landStart).
    vantar() {
      const S = V.Game.s, u = !S.aktivt && !S.slut && D.UPPDRAG[S.nasta];
      let ut = null;
      if (u && L._fore() === u.id) for (const f of figs) {
        if (!f.pos || !(f.syns || f.leg) || f.k === undefined) continue; const st = f.d.stopp, j = st.findIndex(q => q[3] && q[3].fore === u.id); if (j < 0 || f.k >= j) continue;          // syns är falskt en stund när skeppen lämnar en hamn inne i land (Söderköping): flottan är ändå på väg
        if (!ut || (f.d.har && !ut.f.d.har)) ut = { f, text: st[j][3].vantar || (st[j][3].sjo ? 'Skeppen seglar in' : 'Fienden är på väg') };          // hären före personen (Brännkyrka: Kristian och hans här seglar tillsammans)
      }
      return ut && (L._redoT || 0) < 90 ? ut : null;          // _redoT: sekunder i spelet sedan man fick ihop allt (update), så att en flik i bakgrunden inte räknas
    },
    _klart(id) { const i = D.UPPDRAG.findIndex(u => u.id === id); return i >= 0 && V.Game.s.nasta > i; },          // är steget klart?
    // Det som händer när personen kommer till ett stopp: en ort byter ägare (byter), danskarna härjar (harj). tyst = personen kom inte dit på kartan.
    _vid(st, j, tyst) { const o = j >= 0 && st[j] && st[j][3], W = V.Varld; if (!o || !W) return; if (o.byter && W.ortByter) W.ortByter(o.byter[0], o.byter[1], tyst); if (o.harj && W.harjar) W.harjar(o.harj, tyst); },
    // Skeppen från slaget blir de levande flottorna när slaget är slut (varld.js, händelsen klart): de seglar vidare därifrån de är, och inget skepp försvinner
    // (Johannes 2026-12-01: "Jag vill se de hela vägen när de flyr och var de flyr"). skepp: [{ x, z, ang }] i den ordning som slaget skapade dem.
    franSlaget(plats, skepp) {
      if (!scene || !skepp || !skepp.length) return; const S = V.Game.s, nu = datumNu(), med = [];
      for (const f of figs) {
        if (!f.us) continue; const st = f.d.stopp, i = st.findIndex(s => s[2] === plats && s[3] && s[3].slaget); if (i < 0) continue;
        const fly = st[i][3].slaget.map(n => skepp[n]).filter(Boolean); if (!fly.length || !L._introducerad(f.d, S.nasta) || L._mal(f, nu) < i) continue;
        for (let j = Math.max(0, f.k === undefined ? 0 : f.k + 1); j < i; j++) L._vid(st, j, true);          // stopp som tiden hoppade förbi
        f.k = f.kSett = f.kom = i; f.leg = null; f.vandra = null; f.fly = fly; f.vatten = true; f.nSkepp = fly.length; f.pos = { x: fly[0].x, z: fly[0].z }; f.vila = fly[0].ang; med.push(f);
      }
      if (med.length) L._flykt = { figs: med, t: 0 };
    },
    // är personen id framme vid plats (det sista stoppet där före stoppet nx)? Finns personen inte i världen, eller syns hen inte alls (inte introducerad), räknas det som framme.
    _framme(med, nx) { const g = figs.find(q => q.d.id === med[0]); if (!g || g.k === undefined) return !g; let idx = -1; g.d.stopp.forEach((s, i) => { if (s[2] === med[1] && dat(s) <= dat(nx) + 1e-6) idx = i; }); return idx < 0 || g.k < 0 || g.k >= idx; },
    update(dt, t) {
      if (!scene || !figs.length) return;
      const S = V.Game.s, nu = datumNu(), film = !!(V.Intro && (V.Intro.aktiv || V.Intro.ifilm)), dold = film || S.slut || V.Game.skede() === 'strid';
      const nu0 = !S.aktivt && D.UPPDRAG[S.nasta], redo = !!nu0 && V.Game.framsteg(nu0) >= 1; L._redoT = redo ? (L._redoT || 0) + (film ? 0 : dt) : 0;          // redo: man kan trycka på nästa steg. Fienden som ska vara framme före det (fore) seglar då fortare, så att man hinner se den lägga till
      const akt = S.aktivt && D.UPPDRAG.find(u => u.id === S.aktivt.id), UI = V.UI, rutor = !!(UI && ((UI.berattarUppe && UI.berattarUppe()) || (UI.pausar && UI.pausar())));          // rutor: skeppen från slaget väntar medan rutorna efter steget läses (som W._hemSteg)
      // Medan en film går står resorna still och ingen ger sig av, så att man ser resan på kartan efteråt (Gustav Erikssons flykt från Kalø till Lübeck efter filmen om den).
      for (const f of figs) {
        const st = f.d.stopp, intro = !L._introducerad(f.d, S.nasta), mal = (f.d.ej && S.hjalte === f.d.ej) || intro ? -1 : L._mal(f, nu);          // efter: personen syns först när steget med hans egen introduktion är klart 
        if (f.k === undefined || mal < f.k) { f.k = mal; f.leg = null; f.vandra = null; f.pos = mal >= 0 && st[mal][2] ? punkt(st[mal][2]) : null; }      // vid start: personen står på sin plats
        else if (!f.leg && mal - f.k > 1) { f.k = mal - 1; f.vandra = null; f.pos = st[f.k][2] ? punkt(st[f.k][2]) : null; }          // tiden har hoppat: bara den sista resan syns
        f.ombord = false;
        const iSlaget = !!akt && st.some((s, i) => (i === f.k || i === f.k + 1) && s[2] === akt.plats && s[3] && s[3].slaget);          // slaget visar dem själv (varld.js): ingen andra flotta på väg dit under tiden
        if (!f.leg && f.k < mal && !film) {          // dags att resa vidare till nästa stopp
          const nx = st[f.k + 1], o = nx[3] || {};
          if (o.med && !L._framme(o.med, nx)) f.ombord = true;          // ombord hos någon annan som inte är framme än: syns inte
          else if (o.med && o.med[1] === nx[2]) { f.k++; f.pos = punkt(nx[2]); f.vandra = null; }          // kom fram med dem
          else if (!nx[2]) { f.k++; f.pos = null; }
          else if (f.k < 0 || !f.pos) { f.k++; f.pos = punkt(nx[2]); }
          else {
            const R = V.Rike, fr = st[f.k][2]; let pts;
            if (o.sjo && f.vatten && R.seaXY) { const q = punkt(nx[2]); pts = R.P[nx[2]] ? R.seaFran(f.pos.x, f.pos.z, nx[2]) : R.seaXY(f.pos.x, f.pos.z, q.x, q.z); }          // skeppen är redan ute på vattnet (från slaget): därifrån
            else { pts = vag(fr, nx[2], o.sjo, o.via); pts.unshift([f.pos.x, f.pos.z]); }
            f.leg = { pts, len: R.length(pts), d: 0, sjo: o.sjo, fots: !o.sjo && !!o.fots, fly: f.vatten ? f.fly : null, storm: !!o.storm }; f.nSkepp = o.skepp || 0; f.fly = null; f.vatten = false; f.skada = false; f.vandra = null;
          }
        }
        let x, z, ang = 0, fart = 0, sjo = false, fots = true, syns = !!f.pos && !dold && !f.ombord && !iSlaget;
        if (f.leg) {
          // farten: till sjöss 2,0, till häst 1,5 och till fots 0,9 enheter i sekunden (gånger kartans storlek Geo.F, så att resorna tar lika lång tid på en större karta). Förut 3,2 och 2,4: resorna gick så fort att man inte hann se dem (Johannes 2026-11-29).
          const lg = f.leg, bas = (lg.sjo ? 2.0 * L._stormFart(lg) : lg.fots ? 0.9 : 1.5) * V.Geo.F, hast = redo && st.some((s, i) => i > f.k && s[3] && s[3].fore === nu0.id); if (hast && !lg.hastV) lg.hastV = Math.max(3 * bas, (lg.len - lg.d) / 25); if (!film && !(lg.fly && rutor)) lg.d += dt * (hast ? lg.hastV : bas); const a = V.Rike.along(lg.pts, Math.min(lg.d, lg.len)); x = a.x; z = a.z; ang = a.ang; fart = lg.fots ? 0.45 : 0.55; sjo = !!lg.sjo; fots = !!lg.fots; f.pos = { x, z }; syns = !dold && !iSlaget;          // när man väntar på knappen (levande.js vantar) är fienden framme inom ungefär 25 s, också från Köpenhamn till Södermalm (2026-12-05)
          if (sjo && (f.h || f.u) && V.Geo.sdAt(x, z) > 0.15) { sjo = false; fots = true; fart = 0.45; }          // en person på en sjöresa går den bit som är på land (från staden ner till hamnen, från stranden upp till lägret): inga skepp på land (stora kartan, 2026-12-03)
          if (lg.d >= lg.len) { f.leg = null; f.k++; f.kom = f.k; f.pos = punkt(st[f.k][2]); f.vandra = null; if (lg.storm) f.skada = true; }          // kom = kom dit på kartan. skada: skeppet ligger lite på sidan efter stormen
        } else if (f.pos && (f.d.har || f.d.flotta)) { x = f.pos.x; z = f.pos.z; ang = f.vila === undefined ? 0 : f.vila; sjo = !!f.vatten; }          // en här ligger i läger, en flotta för ankar. vatten: skeppen från slaget, ute på vattnet
        else if (f.pos) {          // går runt i staden, stannar en stund, går vidare
          const Hi = V.Hinder, q0 = !f.vandra && Hi ? Hi.plats(f.pos.x, f.pos.z, 0.25) : [f.pos.x, f.pos.z];          // inte i ett hus (js/hinder.js)
          const c = punkt(st[f.k][2]), v = f.vandra || (f.vandra = { x: q0[0], z: q0[1], tx: q0[0], tz: q0[1], vila: 1 + Math.random() * 2, ang: Math.random() * 6 });
          if (v.vila > 0) { v.vila -= dt; if (v.vila <= 0) { for (let k = 0; k < 12; k++) { const a = Math.random() * 6.283, r = 0.5 + Math.random() * 1.6, px = c.x + Math.cos(a) * r, pz = c.z + Math.sin(a) * r; if (V.Geo.sdAt(px, pz) > 0.6) { const vg = !Hi ? [[v.x, v.z], [px, pz]] : Hi.bra(px, pz, 0.25) ? Hi.vag([v.x, v.z], [px, pz], 0.22, true) : null; if (!vg) continue; v.vag = vg; v.vi = 1; v.tx = px; v.tz = pz; break; } } if (v.vila <= 0 && !v.vag) v.vila = 1; } }          // bara dit man kan gå runt husen och där man syns
          else { const m = (v.vag && v.vag[v.vi]) || [v.tx, v.tz], dx = m[0] - v.x, dz = m[1] - v.z, l = Math.hypot(dx, dz); if (l < 0.05) { if (v.vag && v.vi < v.vag.length - 1) v.vi++; else { v.vag = null; v.vila = 2 + Math.random() * 5; } } else { const s = Math.min(l, dt * 0.45); v.x += dx / l * s; v.z += dz / l * s; v.ang = Math.atan2(dx, dz); fart = 0.3; } }
          x = v.x; z = v.z; ang = v.ang; f.pos = { x, z };
        }
        if (f.kSett !== f.k) { for (let j = (f.kSett === undefined ? -1 : f.kSett) + 1; j < f.k; j++) L._vid(st, j, true); f.kSett = f.k; L._vid(st, f.k, f.kom !== f.k); }          // också stopp som tiden hoppade förbi (Västervik brinner ändå), tyst          // harj: danskarna härjar orten när skeppen kommer dit (varld.js HARJ)          // en ort byter ägare när hären kommer dit
        f.okand = false;
        if (!syns && !dold && !f.leg && f.k > 0 && !st[f.k][2] && (st[f.k][3] || {}).okand) { for (let i = f.k - 1; i >= 0; i--) if (st[i][2]) { const p = punkt(st[i][2]); if (p) { x = p.x; z = p.z; f.okand = true; } break; } }          // ingen vet var personen är: skylten står där hen sågs sist
        if (f.us) { if (!L._har(f, x, z, ang, syns, sjo, t, dt)) syns = false; const ak = f.d.flotta && !f.leg && f.ankar && f.ankar[0], sk = f.skX !== null && f.skX !== undefined; f.syns = syns; f.sx = sk ? f.skX : ak ? ak.x : x; f.sz = sk ? f.skZ : ak ? ak.z : z; f.till = ak || sk ? 2.6 : 2.4; if (f.leg) f.vila = ang; continue; }
        if (f.h) { if (syns) f.h.place(x, z, ang, fart, t, dt, sjo, fots); else f.h.g.visible = false; }
        if (f.u) { f.u.vis = syns && !sjo; if (syns) { f.u.x = x; f.u.z = z; f.u.ang = ang; f.u.gar = fart > 0; } }
        // till sjöss: ett skepp
        if (syns && sjo && f.leg) {          // f.leg är borta den bild då resan tar slut: då har personen kommit i land (annars stannade hela spelet, 2026-11-28)
          if (!f.skepp || f.skeppFlagga !== f.leg.sjo) { if (f.skepp) scene.remove(f.skepp); f.skepp = V.skepp(f.leg.sjo); f.skepp.scale.setScalar(2.0); f.skeppFlagga = f.leg.sjo; scene.add(f.skepp); }
          f.skepp.visible = true; f.skepp.position.set(x, 0.02 + Math.sin(t * 1.4) * 0.03, z); f.skepp.rotation.y = ang;
        } else if (f.skepp) f.skepp.visible = false;
        f.syns = syns; f.sx = x; f.sz = z; f.till = sjo ? 2.7 : f.h ? (fots ? 2.0 : 2.45) : 1.2;
      }
      L._isar(dt);
      // Efter slaget följer kameran flottorna en stund, och går upp i höjd medan de skiljs åt, så att man ser vart var och en seglar. Den släpper när man själv rör kartan.
      const fl = L._flykt;
      if (fl && !rutor && !film) { fl.t += dt; const W = V.Varld; if (!fl.satt && W && !V.tyst) { fl.satt = true; const t0 = performance.now(); W._foljer = { t: t0, zoomFran: t0, pos: () => L._flyktMitt() }; } }
    },
    // Skeppen går inte genom varandra (Johannes 2026-11-29: allt är solitt, båtar går inte genom varandra): två skepp som kommer för nära glider isär
    // på vattnet, och sedan sakta tillbaka mot sin väg. Gäller alla flottor på kartan, också två flottor som seglar samma väg (skeppen från Vädla).
    _isar(dt) {
      const sk = [], Geo = V.Geo; for (const f of figs) if (f.skeppen) for (const k of f.skeppen) if (k.visible) sk.push(k);
      for (const k of sk) { const u = k.userData, q = Math.max(0, 1 - dt * 0.25); u.ox = (u.ox || 0) * q; u.oz = (u.oz || 0) * q; }
      for (let i = 0; i < sk.length; i++) for (let j = i + 1; j < sk.length; j++) {
        const A = sk[i], B = sk[j], dx = B.position.x - A.position.x, dz = B.position.z - A.position.z, l = Math.hypot(dx, dz), D = (A.userData.r || 1.05) + (B.userData.r || 1.05);
        if (l >= D) continue; const nx = l > 1e-3 ? dx / l : 1, nz = l > 1e-3 ? dz / l : 0, m = Math.min(D - l, dt * 3);
        const fa = Geo.sdAt(A.position.x - nx * m, A.position.z - nz * m) < -0.3, fb = Geo.sdAt(B.position.x + nx * m, B.position.z + nz * m) < -0.3, ma = fa ? (fb ? m / 2 : m) : 0, mb = fb ? (fa ? m / 2 : m) : 0;          // inte upp på land
        A.userData.ox = (A.userData.ox || 0) - nx * ma; A.userData.oz = (A.userData.oz || 0) - nz * ma; B.userData.ox = (B.userData.ox || 0) + nx * mb; B.userData.oz = (B.userData.oz || 0) + nz * mb;
      }
    },
    _flyktMitt() {
      const fl = L._flykt; if (!fl) return null; const ps = fl.figs.filter(f => f.syns && f.leg && f.leg.sjo);
      if (!ps.length || fl.t > 75) { L._flykt = null; return null; }
      let cx = 0, cz = 0, r = 0; ps.forEach(f => { cx += f.sx; cz += f.sz; }); cx /= ps.length; cz /= ps.length; ps.forEach(f => { r = Math.max(r, Math.hypot(f.sx - cx, f.sz - cz)); });
      if (r > 42) { L._flykt = null; return null; }
      return { x: cx, z: cz, d: Math.min(78, 30 + r * 1.15) };
    },
    // Stormen på vägen (stopp med storm): den kommer en bit ut, är som värst i mitten och drar förbi. Skeppet går saktare i stormen, och lite saktare efteråt.
    _storm(lg) { if (!lg || !lg.storm) return 0; const q = lg.d / (lg.len || 1), sm = V.Geo.smooth; return sm(0.12, 0.25, q) * (1 - sm(0.7, 0.85, q)); },
    _stormFart(lg) { if (!lg.storm) return 1; const q = lg.d / (lg.len || 1); return 1 - 0.35 * L._storm(lg) - 0.15 * V.Geo.smooth(0.3, 0.6, q); },
    // namnskyltarna över personerna. Ett tryck visar vad personen gör just nu.
    // En här på kartan: soldaterna går i en kolonn längs vägen och ligger i läger på platsen; till sjöss och för ankar syns skeppen.
    _har(f, x, z, ang, syns, sjo, t, dt) {
      const d = f.d, lg = f.leg, Geo = V.Geo, fly = lg ? lg.fly : f.vatten ? f.fly : null;          // fly: där skeppen från slaget är
      const ankH = syns && !lg && !fly && !d.flotta && f.k >= 0 && d.stopp[f.k] && (d.stopp[f.k][3] || {}).ankrar ? L._ankarVid(f) : null;          // ankrar: hären har gått i land och skeppen ligger kvar för ankar (Vädla 1517, Södermalm 1518)
      const tillSjoss = syns && (sjo || (!!d.flotta && !lg) || !!(ankH && ankH.skepp.length)), nS = tillSjoss ? (f.nSkepp || d.skepp || 3) : 0;
      while (f.skeppen.length < nS) { const k = V.skepp(d.flagga || 'sverige', !!d.stor); k.scale.setScalar(1.8); k.visible = false; k.userData.r = d.stor ? 1.4 : 1.05; scene.add(k); f.skeppen.push(k); }          // stor: ett stort skepp (Maria)
      let ankar = null;
      if (ankH) ankar = ankH.skepp; else if (tillSjoss && !lg && !fly) { if (f.ankarK !== f.k) { f.ankarK = f.k; f.ankar = L._ankarplats(x, z, nS); } ankar = f.ankar; }
      let syntSkepp = 0; const st = L._storm(lg), w = fly && lg ? Geo.smooth(0, 3, lg.d) : 1; f.skX = null;
      f.skeppen.forEach((k, i) => {
        if (i >= nS || (ankar && !ankar[i])) { k.visible = false; return; }
        let px, pz, a; const F = fly && (fly[i] || fly[0]);
        if (lg && !fly && lg.d - i * SK_AV < 0) { k.visible = false; return; }          // skeppen lämnar hamnen ett i taget
        if (lg) { const b = V.Rike.along(lg.pts, Math.max(0, Math.min(lg.d, lg.len) - i * SK_AV)), sid = i ? (i % 2 ? 0.7 : -0.7) : 0; px = b.x + Math.cos(b.ang) * sid; pz = b.z - Math.sin(b.ang) * sid; a = b.ang;          // ett skepps längd isär (förut 1,1: skeppen gick in i varandra)
          if (F && w < 1) { px = F.x + (px - F.x) * w; pz = F.z + (pz - F.z) * w; a = F.ang + Math.atan2(Math.sin(a - F.ang), Math.cos(a - F.ang)) * w; } }          // skeppen från slaget glider över på vägen, och vänder sakta
        else if (F) { px = F.x; pz = F.z; a = F.ang; }
        else { px = ankar[i].x; pz = ankar[i].z; a = ankar[i].a !== undefined ? ankar[i].a : 0.6 + i * 0.9; }
        const ud = k.userData; px += ud.ox || 0; pz += ud.oz || 0;          // undanglidningen (L._isar)
        if (lg && !(F && w < 1) && V.Geo.sdAt(px, pz) > -0.1) { k.visible = false; return; }          // inga skepp på land (där vägen går genom en flodmynning)
        const lista = (lg && lg.storm ? 0.13 * Geo.smooth(0.3, 0.6, lg.d / (lg.len || 1)) : f.skada ? 0.13 : 0);          // efter stormen ligger skeppet lite på sidan
        k.position.set(px, 0.02 + Math.sin(t * 1.4 + i) * 0.03 + Math.sin(t * 2.7 + i) * 0.07 * st, pz); k.rotation.y = a; k.rotation.z = lista + Math.sin(t * 2.2 + i * 2) * (0.03 + 0.17 * st); k.scale.setScalar(F ? (lg ? 1.8 + 0.3 * (1 - w) : 2.1) : 1.8); k.visible = true; syntSkepp++;          // skeppen i slaget är lite större
        if (f.skX === null) { f.skX = px; f.skZ = pz; }
        if (st > 0.02 && i === 0 && dt) L._stormFx(px, pz, a, st, dt);
      });
      if (ankH) { const lgr = L._lagerVid(f); f.skX = lgr ? lgr.x : null; f.skZ = lgr ? lgr.z : null; }          // skylten står vid hären i land, inte vid skeppen
      const iland = syns && !sjo && !d.flotta;
      f.us.forEach((u, i) => {
        u.vis = iland; if (!iland) return;
        if (lg) { const b = V.Rike.along(lg.pts, Math.max(0, Math.min(lg.d, lg.len) - (i >> 1) * 0.45)), sid = (i % 2 ? 0.2 : -0.2); u.x = b.x + Math.cos(b.ang) * sid; u.z = b.z - Math.sin(b.ang) * sid; u.ang = b.ang; u.gar = true; }
        else {          // lägret: i en ring runt platsen, på land
          const a = i * 2.4, r = 0.5 + 0.3 * Math.sqrt(i), lgr = ankH && L._lagerVid(f), cx = lgr ? lgr.x : Geo.sdAt(x + 1.3, z + 0.4) > 0.6 ? x + 1.3 : x, cz = lgr ? lgr.z : cx !== x ? z + 0.4 : z; let px = cx + Math.cos(a) * r, pz = cz + Math.sin(a) * r;          // lägret ligger strax utanför staden. lgr: hären står på stranden där skeppen ligger
          if (Geo.sdAt(px, pz) < 0.3) { px = lgr ? cx : x; pz = lgr ? cz : z; }
          u.x = px; u.z = pz; u.ang = a + Math.PI + Math.sin(t * 0.3 + i) * 0.4; u.gar = false;
        }
      });
      if (f.fana) { f.fana.visible = iland; if (iland) { const u = f.us[0]; f.fana.position.set(u.x + 0.2, Geo.groundAt(u.x, u.z), u.z); f.fana.rotation.y = u.ang + 1.2; } }
      if (tillSjoss && !syntSkepp) return false;
      return true;
    },
    // Stormen kring skeppet: mörka moln, regn och skum över relingen. Bara prickar och moln, inga streck (Johannes: inga tunna flimrande linjer).
    _stormFx(x, z, a, s, dt) {
      const Fx = V.Fx; if (!Fx || !Fx.spawn) return; const c = V.Scene && V.Scene.cam, cd = c ? c.d : 40, lugn = V.lugn ? 0.6 : 1, r = Math.random, vx = 1.4, vz = 0.5;          // vinden blåser åt samma håll hela stormen
      let n = Math.floor(dt * 260 * s * lugn + r());
      for (let k = 0; k < n; k++) { const y = 2.6 + r() * 2.4, v = 6.5 + r() * 1.5; Fx.spawn({ x: x + (r() - 0.5) * 8 - vx * y / v, y, z: z + (r() - 0.5) * 8 - vz * y / v, vx, vy: -v, vz, size: 0.04 + cd * 0.0011, r: 0.8, gr: 0.85, b: 0.92, a: 0.6, fade: 0, max: y / v }); }          // regnet: når vattnet och är borta
      n = Math.floor(dt * 9 * s + r());
      for (let k = 0; k < n; k++) { const m = 0.17 + r() * 0.06, q = r() * 6.283, d = 1 + r() * 4.5; Fx.spawn({ x: x + Math.cos(q) * d - vx * 1.5, y: 4.4 + r() * 1.3, z: z + Math.sin(q) * d * 0.8 - vz * 1.5, vx: vx * 0.6, vz: vz * 0.6, size: 1.2, grow: 0.85, r: m, gr: m * 1.12, b: m * 1.45, a: 0.6 * s, max: 3.5 + r() * 1.5 }); }          // molnen: tunga och mörka över skeppet, de driver med vinden
      n = Math.floor(dt * 16 * s + r());
      for (let k = 0; k < n; k++) { const sid = r() < 0.5 ? 1 : -1, fram = (r() - 0.3) * 0.9; Fx.spawn({ x: x + Math.cos(a) * 0.45 * sid + Math.sin(a) * fram, y: 0.12, z: z - Math.sin(a) * 0.45 * sid + Math.cos(a) * fram, vx: (r() - 0.5) * 0.8 + vx * 0.3, vy: 1.1 + r() * 0.9, vz: (r() - 0.5) * 0.8, g: 4.5, size: 0.12, grow: 0.15, r: 0.95, gr: 0.97, b: 1, a: 0.85, max: 0.55 }); }          // skum över relingen
    },
    // var skeppen ankrar: på vattnet närmast platsen
    // Där skeppen ankrar när hären har gått i land (ankrar). Vid Södermalm samma platser som i slaget vid Brännkyrka (W.sodermalmAnkar). Annars där sjövägen dit
    // tar slut, i kölvattnet på varandra som de kom: så ligger de kvar där man såg dem lägga till. s = hur långt in på sjövägen (vag) skeppet ligger.
    _ankarVid(f) {
      const k = f.k, st = f.d.stopp, s = st[k]; if (f.ankarP && f.ankarP.k === k) return f.ankarP;
      const n = f.nSkepp || f.d.skepp || 3, R = V.Rike, Geo = V.Geo, W = V.Varld; let ut = null;
      if (s[2] === 'sodermalm' && W && W.sodermalmAnkar) { const a = W.sodermalmAnkar(); if (a) ut = { skepp: a.slice(0, n), vag: null }; }
      if (!ut && k > 0 && st[k - 1][2]) { const o = s[3] || {}; let pts = null; try { pts = vag(st[k - 1][2], s[2], o.sjo, o.via); } catch (e) { /* inget */ }
        if (pts && pts.length > 1) { const len = R.length(pts); let e = len; for (; e > 0; e -= 0.3) { const b = R.along(pts, e); if (Geo.sdAt(b.x, b.z) < -0.5) break; }
          if (e > 0) { ut = { skepp: [], vag: pts }; for (let i = 0; i < n; i++) { const se = Math.max(0, e - i * SK_AV), b = R.along(pts, se); let sid = i ? (i % 2 ? 0.7 : -0.7) : 0; if (Geo.sdAt(b.x + Math.cos(b.ang) * sid, b.z - Math.sin(b.ang) * sid) > -0.3) sid = 0; ut.skepp.push({ x: b.x + Math.cos(b.ang) * sid, z: b.z - Math.sin(b.ang) * sid, a: b.ang, s: se }); } } } }
      if (!ut) { const p = punkt(s[2]); ut = { skepp: p ? L._ankarplats(p.x, p.z, n).filter(Boolean).map((q, i) => ({ x: q.x, z: q.z, a: 0.6 + i * 0.9 })) : [], vag: null }; }
      ut.k = k; return (f.ankarP = ut);
    },
    // Lägret när hären har gått i land från skeppen (ankrar): på land nära det första skeppet, så långt från städerna som går och inte i ett hus (js/hinder.js).
    // Vid Södermalm lägret som i slaget vid Brännkyrka (null: som förut, vid platsen). Förut stod hären vid Vädla tätt intill slottet i Stockholm.
    _lagerVid(f) {
      const a = L._ankarVid(f); if (a.lager !== undefined) return a.lager; const s = f.d.stopp[f.k], p = punkt(s[2]), s0 = a.skepp[0]; let c = null;
      if (s[2] !== 'sodermalm' && s0 && p) { const Geo = V.Geo, Hi = V.Hinder, R = V.Rike, stader = D.BASER.map(b => R.P[b.id]).filter(Boolean); let bast = -1e9;
        for (let r = 1.5; r <= 5.5; r += 0.5) for (let k = 0; k < 24; k++) { const a = k / 24 * 6.2832, x = s0.x + Math.cos(a) * r, z = s0.z + Math.sin(a) * r; if (Geo.sdAt(x, z) < 1.0 || (Hi && Hi.bra && !Hi.bra(x, z, 1.2))) continue;
          let st = 1e9; for (const q of stader) st = Math.min(st, Math.hypot(q.x - x, q.z - z)); const v = Math.min(st, 14) - r * 0.6; if (v > bast) { bast = v; c = { x, z }; } } }          // på land nära skeppen, så långt från staden som går (vid Vädla: på gärdet, inte vid slottet)
      return (a.lager = c);
    },
    // För slaget (varld.js): ligger fiendens flotta redan för ankar vid platsen? Då tar slaget över skeppen där de ligger, och hären tågar ut från lägret i land.
    // Annars var flottan är på väg dit (pos), eller null.
    ankrade(plats) {
      for (const f of figs) {
        if (!f.us || f.k === undefined) continue; const st = f.d.stopp, i = st.findIndex(s => s[2] === plats && s[3] && s[3].slaget); if (i < 0) continue;
        if (f.k === i && !f.leg && (st[i][3] || {}).ankrar) { const a = L._ankarVid(f), p = punkt(plats); if (!a || !a.skepp.length || !p) return null; const Geo = V.Geo, lgr = L._lagerVid(f), cx = lgr ? lgr.x : Geo.sdAt(p.x + 1.3, p.z + 0.4) > 0.6 ? p.x + 1.3 : p.x, cz = lgr ? lgr.z : cx !== p.x ? p.z + 0.4 : p.z; return { framme: true, skepp: a.skepp, vag: a.vag, lager: { x: cx, z: cz } }; }          // lägret: där hären står på kartan (L._har)
        if (f.k === i - 1 && f.leg && f.leg.sjo && f.pos) return { framme: false, pos: { x: f.pos.x, z: f.pos.z } };
        return null;
      }
      return null;
    },
    _ankarplats(x, z, n) {
      const Geo = V.Geo, vatten = (px, pz) => Geo.sdAt(px, pz) < -0.5; let c = null;
      for (let r = 0.5; r <= 7 && !c; r += 0.5) for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r; if (vatten(px, pz)) { c = { x: px, z: pz }; break; } }
      const ut = []; if (!c) return ut;
      for (let i = 0; i < n; i++) { let p = null; for (let k = 0; k < 10 && !p; k++) { const a = i * 2.1 + k * 0.7, r = i ? 1.7 + k * 0.35 : 0, px = c.x + Math.cos(a) * r, pz = c.z + Math.sin(a) * r; if (vatten(px, pz)) p = { x: px, z: pz }; } ut.push(p); }
      return ut;
    },
    // Läs mer-rutorna: platser, personer och härar som nämns går att trycka på, och kameran åker dit
    _lankStil() {
      if (!document.getElementById('lank-stil')) { const st = document.createElement('style'); st.id = 'lank-stil'; st.textContent = '.lank{color:#7a3410;font-weight:600;text-decoration:underline dotted 1.5px;text-underline-offset:3px;cursor:pointer;border-radius:3px}.lank:hover{color:#a5481a;background:rgba(232,192,64,.18)}'; document.head.appendChild(st); }
      const UI = V.UI; if (UI && !UI._lankad) { UI._lankad = 1; const ruta = UI.ruta; UI.ruta = function (html) { const r = ruta.apply(this, arguments); try { if (/class="mal"/.test(html)) L.lanka(r.querySelector('.ruta-in') || r); } catch (e) { } return r; }; }
    },
    _mal_namn() {
      const S = V.Game.s, R = V.Rike, ut = [], sett = {};
      const lagg = (n, m) => { if (n && n.length > 2 && !sett[n]) { sett[n] = 1; ut.push([n, m]); } };
      for (const f of figs) if (f.syns) for (const n of [f.d.namn, f.d.sok].concat(f.d.alias || [])) lagg(n, { f });
      if (S.hjalte !== 'kristina') for (const n of ({ 0: ['Sten Sture'], 1: ['Gustav Eriksson', 'Gustav'], 2: ['Erik'], 3: ['Johan'], 4: ['Sigismund'] })[S.varld] || []) lagg(n, { hjalte: 1 });
      for (const b of D.BASER) if (R.P[b.id]) lagg(b.namn, { plats: b.id });
      for (const id in NAMN) if (punkt(id)) lagg(NAMN[id], { plats: id });
      for (const id in ORT) if (ORT[id][2]) lagg(ORT[id][2], { plats: id });
      for (const id in R.P) { const n = V.UI.platsnamn(id); if (n !== id) lagg(n, { plats: id }); }
      return ut;
    },
    lanka(el) {
      if (!el) return; const mal = L._mal_namn(); if (!mal.length) return;
      mal.sort((a, b) => b[0].length - a[0].length);
      const karta = {}; for (const [n, m] of mal) karta[n] = m;
      const re = new RegExp('(?<![\\p{L}])(' + mal.map(m => m[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')(s)?(?![\\p{L}])', 'gu');
      const tagna = new Set(), noder = [], w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      while (w.nextNode()) { const nd = w.currentNode, p = nd.parentElement; if (p && !p.closest('h2, .svag, button, .lank, .mal')) noder.push(nd); }
      for (const nd of noder) {
        const t = nd.nodeValue; re.lastIndex = 0; let m, sist = 0, frag = null;
        while ((m = re.exec(t))) {
          const mm = karta[m[1]], nyckel = mm.f ? 'f' + mm.f.d.id : mm.hjalte ? 'h' : 'p' + mm.plats; if (tagna.has(nyckel)) continue; tagna.add(nyckel);
          frag = frag || document.createDocumentFragment(); frag.appendChild(document.createTextNode(t.slice(sist, m.index)));
          const s = document.createElement('span'); s.className = 'lank'; s.textContent = m[0]; s.addEventListener('click', ev => { ev.stopPropagation(); L.gaTill(mm); }); frag.appendChild(s); sist = m.index + m[0].length;
        }
        if (frag) { frag.appendChild(document.createTextNode(t.slice(sist))); nd.parentNode.replaceChild(frag, nd); }
      }
    },
    gaTill(m) {
      const UI = V.UI, W = V.Varld, Sc = V.Scene, G = V.Game; UI.stang(); V.Ljud && V.Ljud.vakna && V.Ljud.vakna();
      const d = Math.min(Sc.cam.d, 34);
      if (m.f) { const f = m.f; Sc.flyTo(f.sx, f.sz + 1.2, d, 1.0); W._foljer = { t: performance.now(), pos: () => f.syns || f.leg ? { x: f.sx, z: f.sz } : null }; return; }          // f.leg: kameran tappar inte flottan när skeppen ett ögonblick inte syns i ett smalt sund (2026-12-05)
      if (m.hjalte) { W.foljHjalten(); const h = V.Gustav; if (h && h.g) Sc.flyTo(h.g.position.x, h.g.position.z + 1.2, d, 1.0); return; }
      if (G.s.bas[m.plats] && UI.onVisaBas) { UI.visaStad(m.plats); UI.onVisaBas(m.plats); return; }
      const p = punkt(m.plats); if (!p) return; Sc.flyTo(p.x, p.z + 1.2, Math.min(Sc.cam.d, 40), 1.0); W._foljer = { t: performance.now(), pos: () => ({ x: p.x, z: p.z }) };
    },
    taggar(spel, golv) {
      const box = document.getElementById('ortnamn'); if (!box) return;
      const satta = [];          // skyltar som redan står: flera personer i samma stad får sina namn i en liten stapel
      for (const id of ['vem-du', 'vem-bud']) { const h = document.getElementById(id); if (h && h.style.display === 'block') { const r = h.getBoundingClientRect(); satta.push({ x: r.left + r.width / 2, y: r.bottom, w: r.width }); } }          // hjältens namn står kvar, de andra flyttar upp
      for (const f of figs) {
        let e = taggEl[f.d.id];
        // boken i skylten visar att man kan trycka och läsa mer
        if (!e) { e = taggEl[f.d.id] = document.createElement('div'); e.className = 'vem annan'; e.dataset.fig = f.d.id; e.innerHTML = f.d.namn + '<svg class="vem-bok" viewBox="0 0 24 24"><path d="M4 4.5h7c1 0 1 .6 1 1.2V20c0-.7-.4-1.2-1-1.2H4zM20 4.5h-7c-1 0-1 .6-1 1.2V20c0-.7.4-1.2 1-1.2h7z" fill="#fff3d6" stroke="#5a4634" stroke-width="1.6" stroke-linejoin="round"/></svg>'; box.appendChild(e); e.addEventListener('click', ev => { ev.stopPropagation(); L.mer(f); }); }
        const ok = !f.syns && !!f.okand; if (e._ok !== ok) { e._ok = ok; e.firstChild.nodeValue = f.d.namn + (ok ? ' ?' : ''); e.classList.toggle('okand', ok); }          // okänt var: frågetecken
        let syns = spel && (f.syns || ok);
        if (syns) { const sp = V.Scene.screenPoint(f.sx, V.Geo.groundAt(f.sx, f.sz) + f.till, f.sz); syns = !sp.behind && sp.y > 50 && sp.y < golv && sp.x > 10 && sp.x < innerWidth - 10 && !V.UI._skymd(sp); if (syns) { let y = sp.y - 8; const bw = f.d.namn.length * 7.6 + 18; for (let k = 0; k < 4; k++) { const krock = satta.find(r => Math.abs(r.x - sp.x) < (r.w + bw) / 2 && Math.abs(r.y - y) < 21); if (!krock) break; y = krock.y - 22; } satta.push({ x: sp.x, y, w: bw }); e.style.transform = 'translate(' + Math.round(sp.x) + 'px,' + Math.round(y) + 'px) translate(-50%, -100%)'; } }
        e.style.display = syns ? 'flex' : 'none';
      }
    },
    visNamn: id => visNamn(id),
    mer(f) {
      const st = f.d.stopp, s = f.leg ? st[f.k + 1] : st[Math.max(0, f.k)], o = (s && s[3]) || {}, d = V.Game.datum();
      const vn = s && visNamn(s[2]), var_ = f.leg ? 'På väg till ' + vn : s && !s[2] && o.okand ? 'Okänt var' : vn ? vn[0].toUpperCase() + vn.slice(1) : '';
      V.UI.ruta('<h2>' + f.d.namn + '</h2><p class="mal">' + var_ + ', ' + d.ar + '</p><p>' + ((f.leg && o.paVag) || o.mer || '') + '</p><button class="stang">Stäng</button>', false); V.UI._paus = true;          // paVag: vad de gör på vägen dit
    },
    // ortsskyltarna: platser som den här världens texter nämner, och platser där personerna är, som inte redan har ett namn på kartan
    orter(upptagna) {
      const S = V.Game.s; if (V.Game.skede() === 'strid' || (V.Intro && (V.Intro.aktiv || V.Intro.ifilm))) return [];
      const nyckel = S.varld + ':' + S.nasta + ':' + figs.filter(f => f.syns).length;
      if (!orter || orterV !== nyckel) {          // kartan växer med berättelsen: bara platser som har nämnts hittills, och dit personerna och härarna har gått
        orterV = nyckel; const steg = D.UPPDRAG, ids = {};
        const txt = steg.map((u, i) => i < S.nasta ? [u.titel, u.mer, u.kronika, u.vet, u.vet2, u.efter, V.DJUP && V.DJUP[u.id]].join(' ') : i === S.nasta ? [u.titel, u.mer].join(' ') : '').join(' ');
        steg.forEach((u, i) => { if (i > S.nasta) return; if (u.plats) ids[u.plats] = 1; if (u.fran) ids[u.fran] = 1; });
        for (const f of figs) if (f.k !== undefined && f.k >= 0) for (let i = 0; i <= Math.min(f.k + 1, f.d.stopp.length - 1); i++) { const s = f.d.stopp[i]; if (s[2]) ids[s[2]] = 1; if (s[3].mer) txt2.push(s[3].mer); }
        const alla = txt + ' ' + txt2.join(' '); txt2.length = 0;
        for (const id in NAMN) if (alla.indexOf(NAMN[id]) >= 0) ids[id] = 1;
        for (const id in ORT) if (ORT[id][2] && alla.indexOf(ORT[id][2]) >= 0) ids[id] = 1;
        orter = [];
        for (const id in ids) { const n = platsNamn(id), p = punkt(id); if (!n || !p || (ORT[id] && !ORT[id][2])) continue; orter.push({ id: 'o:' + id, plats: id, namn: n, x: p.x, z: p.z + 0.9, y: Math.max(0.02, V.Geo.groundAt(p.x, p.z + 0.9)), liten: true }); }
      }
      // inte där det redan står ett namn
      return orter.filter(o => !upptagna[o.plats] && !upptagna['_' + Math.round(o.x / 2.2) + ',' + Math.round(o.z / 2.2)]);
    }
  };
})();
