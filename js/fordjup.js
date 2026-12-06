// Fördjupningen, stegens tredje nivå (Johannes 2026-11-28: "på läs mer sidan så ska man fördjupa sig en gång till i flera saker som förklarar
// varför läget är som det är"). Nivå 1 är stegkortet, nivå 2 Läs mer, nivå 3 de här rutorna. Frivilligt, för den som vill lära sig mer.
// Varje ruta är en fråga och några korta stycken. Texterna står i stegets nutid: bara det som har hänt till och med stegets år, aldrig hur det går.
// En ruta som hör till flera steg får bara säga sådant som gäller vid det tidigaste av dem. Källorna står här och i docs/historia.md, aldrig i spelet.
//   SBL = Svenskt biografiskt lexikon, "Gustav I" av Ivan Svalenius (sok.riksarkivet.se/sbl/Presentation.aspx?id=13315)
//   Hildebrand = Emil Hildebrand, Sveriges historia till våra dagar IV, Gustav Vasa (1920), runeberg.org/shtvd/4
(function () {
  'use strict';
  const V = window.VASA = window.VASA || {};
  V.FORDJUP = {
    amnen: {
      // ---- förspelet: Sten Sture den yngre (och introts bakgrund) ----
      // sv. Wikipedia, Kalmarunionen (1397) och Riksföreståndare (Sten Sture d.ä. 1470–1497 och 1501–1503, Svante Nilsson 1504–1511).
      // SBL Svante Nilsson (34641): rådsmajoriteten accepterade 1507–09 kung Hans krav, att han eller sonen Kristian skulle erkännas som kung eller att svenskarna
      // betalade en årlig tribut; "allmogen ville varken veta av Hans eller Kristian och allra minst betala tribut". SBL Sten Sture d.y. (34642): Köpenhamnsfreden 1509.
      unionen: { fraga: 'Varför har Sverige ingen kung?', text: [
        'Sedan 1397 ska Sverige, Danmark och Norge ha samma kung. Det kallas Kalmarunionen. Men under de senaste fyrtio åren har Sverige nästan hela tiden styrts av en svensk riksföreståndare i stället för av unionskungen i Danmark.',
        'Danmarks kung Hans har inte gett upp. Vid freden 1509 gick rådet med på att antingen ta honom eller hans son Kristian till kung, eller betala honom en skatt varje år.',
        'Bönderna vill inte veta av någon av dem.'] },
      // SBL Sten Sture d.y. (34642): inför valmötet i Stockholm vid midsommar 1512 slöt en stor majoritet av rådet förbund för att fullfölja avtalet med kung Hans och hävda
      // rådets rätt att bestämma styrelsen; S hävdade att valet inte var något rådet ensamt kunde avgöra utan att rikets menigheter måste ha ett ord med i laget;
      // försäkringar om trohet från slottshövitsmän, häradshövdingar och fogdar; propaganda vid de stora marknaderna (som fadern Svante, SBL 34641).
      radet: { fraga: 'Varför vill rådet inte ha Sten Sture?', text: [
        'Rådet är rikets mäktigaste herrar och biskopar. De vill själva bestämma vem som ska styra riket.',
        'Sten Sture säger att det inte är rådet ensamt som ska välja. Folket i riket måste också få ett ord med i laget.',
        'Som sin far söker han stöd hos bönderna och borgarna, och hos fogdarna och häradshövdingarna som har lovat honom trohet.'] },
      // SBL Sten Sture d.y. (34642): Jakob Ulvsson avträdde till förmån för Gustav Trolle; frågan om Stäkets län var kronans eller kyrkans; Trolle utverkade i Rom bullor
      // om kyrkans äganderätt och rätt att hålla väpnade knektar, och vigdes där; S belade länet med kvarstad; Trolle kallade det "ett rov från kyrkan" och ställde som villkor
      // för en trohetsförsäkran att S erkände kyrkans äganderätt. 2026-11-30 (Johannes: det som inte är med ska in i texterna, inte som nya steg): "Jakob Ulvsson sökte medla
      // men S föredrog att i spetsen för en skara honom trogna rådsmedlemmar uppsöka ärkebiskopen i Uppsala domkyrka. Vid mötet vidhöll Gustav Trolle sin ståndpunkt medan
      // S krävde trohetsförsäkringar" (före rådsmötet i Södertälje sommaren 1516).
      staket: { fraga: 'Vad gäller striden om Stäket?', text: [
        'Den gamle ärkebiskopen Jakob Ulvsson har lämnat sitt ämbete till Gustav Trolle. Ärkebiskoparna har haft borgen Stäket och länet runt den. Men är länet kyrkans, eller är det rikets?',
        'Gustav Trolle har varit i Rom och blivit vigd där. Påven har gett honom brev på att Stäket är kyrkans, och rätt att hålla egna knektar.',
        'Sten Sture har lagt beslag på länet tills saken är avgjord. Ärkebiskopen kallar det ett rov från kyrkan, och han vill inte svära Sten trohet förrän Stäket erkänns som kyrkans.',
        'Den gamle ärkebiskopen Jakob försökte medla. Men Sten Sture gick i stället med flera av rådets herrar till Gustav Trolle i Uppsala domkyrka och krävde att han skulle svära honom trohet. Ärkebiskopen stod fast vid sitt.'] },
      // Läs mer till nyheten februari 1513 (nyheter.sAbo nedan). SBL Kristian II (11768): f 2 juli 1481; ståthållare i Norge 1506–12, "där han i faderns anda med kraft
      // hävdade kungamakten, i sin handelspolitik anknöt till holländarna o gynnade borgarståndet på aristokratins bekostnad", influerad av köpmansänkan från Amsterdam Sigbrit
      // Willemsson; "ledde 11 ett omfattande härnadståg i västra Sverige, då Skara o Jönköping plundrades". Han är 31 år i februari 1513.
      kristian1513: { fraga: 'Vem är Kristian?', text: [
        'Kristian är trettioett år. Sedan 1506 har han styrt Norge åt sin far. Där har han hållit hårt på kungens makt och gynnat borgarna framför adeln.',
        'Han vill hellre handla med holländarna än med de tyska städerna, och hans rådgivare är en köpmansänka från Amsterdam, Sigbrit.',
        'Svenskarna känner honom redan. För två år sedan ledde han ett härtåg i västra Sverige, och Skara och Jönköping plundrades.'] },
      // Tillagt 2026-11-29 (Johannes: "kan man läsa nånstans att han dör och att Kristian blir kung?"). SBL Sten Sture d.y. (34642): kung Hans död 20 febr 1513;
      // delegaterna i Malmö 1513 "utverkade stillestånd på två år"; i Khvn sommaren 1515 tvingades Kristian "gå med på ytterligare stillestånd på två år";
      // efter mötena i Södertälje 1514 och Vadstena 1515 var S:s "ställning som rikets styresman ... nu erkänd av alla". Första steget efter 1513 är sNykoping (1516).
      hansdod: { fraga: 'Vad har hänt sedan Sten blev riksföreståndare?', text: [
        'Kung Hans av Danmark dog i februari 1513. Hans son Kristian II är nu kung i Danmark och Norge.',
        'Samma år kom Sverige och Danmark överens om stillestånd, och det har sedan förlängts. Men Kristian vill fortfarande bli kung i Sverige också.',
        'Här hemma har rådet till slut godtagit att Sten Sture styr riket.'] },
      // SBL Sten Sture d.y. (34642): kung Hans dog 20 febr 1513; i recessen i Malmö 1513 kallas Kristian "utvald konung till Sverige"; vid rådsmötet i Södertälje 1516
      // kallades han inte längre utvald kung till Sverige. data.js: Kristian vill ha riket tillbaka i unionen med sig själv som kung; danskarna undsätter ärkebiskopen.
      // 2026-11-30: "Inför angreppet på Sverige 1517 hade han fått ärkebiskop Birger i Lund att bannlysa S för behandlingen av Gustav Trolle, något S satt sig över";
      // "En dansk eskader härjade längs Östersjökusten och en dansk häravdelning gick till angrepp på Sthlm" (SBL 34642).
      kristian: { fraga: 'Varför lägger sig Kristian II i?', text: [
        'Kristian II har varit kung i Danmark och Norge sedan 1513, då hans far kung Hans dog. Han vill att Sverige ska tillbaka i unionen, med honom som kung.',
        'I fredsavtalet från Malmö 1513 står Kristian som Sveriges utvalde kung. Men sedan förra året kallar rådet honom inte längre så.',
        'Sten Kristiernsson har bekänt att ärkebiskopen och Erik Trolle var med när han förhandlade med Kristian.',          // bekännelsen, som flera rådsherrar inte trodde på (SBL 34642)
        'Inför anfallet har Kristian fått ärkebiskop Birger i Lund att bannlysa Sten Sture för hur han behandlar Gustav Trolle. Sten bryr sig inte om det. Danska skepp härjar längs Östersjökusten.'] },
      // Tillagt 2026-11-29 (Johannes: "fördjupning på alla, så att man kan lära sig mer"): resten av förspelets steg.
      // SBL Sten Sture d.y. (34642): slottsloven på alla slott i riket utom ett var ställd på S, "ett verk av Svante Nilsson"; slottshövitsmännen hans främsta
      // stödgrupp; fatabursorganisationen med häradshövdingar och fogdar; rådet förbjöd bönderna att leverera skatt till slotten. sv. Wikipedia, Slottslän.
      slotten: { fraga: 'Varför är slotten så viktiga?', text: [
        'Ett slott är mer än en borg. Till varje slott hör ett län, bygden runt omkring. Därifrån tar slottets fogdar upp skatten, och på slottet finns knektar.',
        'Den som är hövitsman på ett slott har lovat att hålla det åt en viss herre. Det kallas slottslov. Svante Nilsson har sett till att nästan alla slott i riket är lovade åt hans son Sten.',
        'Så länge slottsherrarna håller fast vid sina löften är det svårt för rådet att gå förbi honom.'] },
      // SBL Sten Sture d.y. (34642): ärkebiskopens vägran att svära S trohet "betraktades som ett brott mot rikets skrivna lag"; Sten Cristiernssons bekännelse;
      // Erik Trolle fängslades; anklagelsen att Gustav Trolle "ville nu dra in kung Kristian i riket"; rådet ville inte döma honom utan krävde att han lovade stå till
      // rätta och gav en trohetsförsäkran; "Kyrkan hade enigt demonstrerat mot belägringen av Stäkets slott"; efter att danskarna slagits tillbaka "ville [han]
      // kapitulera men S vägrade förhandla med honom"; riksmöte till Stockholm i nov 1517.
      anklagelsen: { fraga: 'Vad anklagas ärkebiskopen för?', text: [
        'Sten Sture säger att ärkebiskopen bryter mot rikets lag när han vägrar att svära honom trohet. Fången Sten Kristiernsson har bekänt att han har förhandlat med kung Kristian, och att Gustav och Erik Trolle var med. Erik Trolle sitter nu fängslad.',
        'Sten säger också att ärkebiskopen vill dra in Kristian i riket. Men rådet har inte velat döma honom, och hela kyrkan har protesterat mot belägringen av Stäket.',
        'Nu, när danskarna har slagits tillbaka, vill ärkebiskopen ge upp. Sten vill inte förhandla med honom. Han vill att rikets ledare ska samlas och avgöra saken.'] },
      // SBL Sten Sture d.y. (34642): S hade inga militära resurser; förläningspolitiken "hade gynnat läntagarna men missgynnat honom själv"; han efterskänkte skatt
      // till "strategiskt viktiga landskapsmenigheter, som Dalarna"; "inga möjligheter att värva utländska knektar"; "smärre förband av tränade knektar samverka med
      // spontant uppbådad allmoge. Det fungerade vid försvaret av Sthlm 1517". Inget om hur det går 1518.
      kristian1518: { fraga: 'Hur kom Kristian till Stockholm?', text: [
        'Den 6 juni seglar Kristian II mot Stockholm med en ny här. Vid midsommar är de framme.',
        'Först slår hären läger på Norrmalm, på Brunkebergsåsen norr om staden. Sedan flyttar de lägret till Södermalm, där det är lättare att försvara sig.',
        'Två gånger försöker de storma staden. Båda gångerna misslyckas det, och Stockholm håller.',
        'Sten Sture är utanför staden. Där samlar han en här för att bryta belägringen.'] },
      // ---- ett om varje slag (2026-11-30): det man vet före slaget, i en röd tråd ----
      vadla1517: { fraga: 'Hur kommer danskarna hit?', text: [
        'I maj seglar den danska flottan från Köpenhamn mot Stockholm. Den 3 augusti är den framme, och soldaterna går i land på Djurgårdslandet vid Gärdet, strax intill staden.',
        'De ska undsätta ärkebiskopen Gustav Trolle. Sedan förra året sitter han instängd i sin borg Stäket i Mälaren, och Sten Stures män belägrar den.',
        'Vägen till borgen går förbi Stockholm. Sten Sture går ut från staden med sina ryttare för att möta danskarna innan de når fram.'] },
      // 2026-11-30: SBL 34642: S hade "inga möjligheter att värva utländska knektar. Inför slutuppgörelsen med Kristian 1519 bortföll möjligheten helt sedan kungen förmått
      // hansestäderna att förbjuda svenska värvningar."
      asunden1520: { fraga: 'Varför anfaller Kristian nu?', text: [
        'Det hänger ihop med Stäket. Hösten 1517 avsatte riksmötet ärkebiskopen Gustav Trolle och beslöt att hans borg skulle rivas. Nu är den riven. Men enligt kyrkans lag får bara påven avsätta en ärkebiskop.',
        'Därför har kyrkan lyst bann över Sten Sture och hans män, och hela Sverige ligger under interdikt. Kristian kan säga att han går i krig för kyrkans sak.',
        'Han har hyrt vältränade knektar i Nordtyskland. Sten Sture kan inte göra detsamma. Han har inte pengar till det, och Kristian har fått de tyska hansestäderna att förbjuda svenskarna att värva knektar hos dem.',
        'Mitt i vintern går Kristians här under Otto Krumpen från Halland in i Västergötland, upp genom Ätrans dal.',
        'Sten Sture rider till Västergötland för att leda försvaret. Hans här samlas vid Bogesund, på norra stranden av den frusna sjön Åsunden.'] },
      // 2026-11-30: sv. Wikipedia, Slaget på Åsundens is: "en kanonkula som studsade upp från isen och träffade honom strax ovanför ena knäet, skottet dödade också hans häst";
      // "Krumpens här brandskattade de västgötska socknarna och brände Bogesund (nuvarande Ulricehamn), Falköping, Skövde och Skara". SBL 34642: "I Strängnäs sammanträffade S
      // – enligt vad Olaus Petri berättar i sin krönika – med biskop Matthias och bad denne medla mellan honom och ärkebiskop Gustav. Denne sade sig då vara villig till
      // försoning och redo att svära S trohet." Bara en källa, skriven senare: det sägs i texten.
      uppsala1520: { fraga: 'Vad har hänt sedan Åsunden?', text: [
        'Vid Åsunden studsade en kanonkula upp från isen och träffade Sten Sture strax ovanför knät. Samma skott dödade hans häst. Han fördes i släde mot Stockholm.',
        'I Strängnäs bad han biskop Matthias att medla mellan honom och Gustav Trolle, och Gustav Trolle svarade att han var villig att försonas och svära Sten trohet. Det vet vi bara från en krönika som skrevs senare. Den 3 februari dog Sten Sture på Mälarens is.',
        'Otto Krumpens här har bränt Bogesund och Falköping i Västergötland. Samma år brinner också Skövde och Skara.',
        'Hans änka Kristina Gyllenstierna tar befälet på Stockholms slott. Hon håller också Västerås, Kalmar, Nyköping och Finland, och hon skriver till allmogen i Södermanland och Rekarne.',
        'Den 6 mars hyllar de flesta herrarna Kristian i Uppsala. Danskarna under Otto Krumpen håller staden.',
        'Men bönderna ger inte upp. I Västerås samlas bönder och bergsmän med stöd från Dalarna och Stockholm, och i början av april tågar de mot Uppsala.'] },
      // Fördjupning till nyhetsrutan efter Åsunden (nyheter.sAsunden.fd). Källor i kommentaren vid nyheter.sAsunden.
      brander1520: { fraga: 'Hur illa brinner städerna?', text: [
        'Bogesund bränns ner av danskarna, och stadens arkiv brinner upp.',
        'Falköping bränns också av danskarna. Branden räknas som en av de tre stora bränderna i stadens äldre historia.',
        'I Skövde brinner delar av staden.',
        'En anteckning från samma år, som finns i Jönköpings rådhusarkiv, säger att Skara, Skövde och Falköping brändes ner.',
        'Ingen källa berättar hur många hus som brann, om någon dog eller i vilken ordning städerna brann.',
        'Bönderna på landet får betala brandskatt: pengar till hären för att den inte ska bränna deras gårdar. Den gäller socknarna, inte städerna.',
        'Bogesund och Falköping bränns av danskarna en gång till, 1566.'] },
      stockholm1520: { fraga: 'Hur stängs Stockholm in?', text: [
        'Efter Sten Stures död tar Kristian själv befälet över kriget.',
        'Kalmar håller länge emot, men Søren Norby tar staden efter en lång belägring. Sedan seglar han till Stockholm.',
        'I början av maj kommer Norbys flotta. Staden stängs från sjön, och två härar slår läger vid stadens förorter.',
        'Kristian försöker köpa staden med salt och sill. På slottet Tre Kronor har försvararna bra kanoner.'] },
      falun1521: { fraga: 'Varför går Gustav till Kopparberget?', text: [
        'I januari väljer dalkarlarna i Mora Gustav Eriksson till sin hövitsman.',
        'Vid koppargruvan i Falun sitter kungens fogde Kristoffer Olsson med skatten, och där har tyska köpmän sina bodar.',
        'Gustav rider från Mora med några hundra dalkarlar, de flesta från trakten kring Siljan. Han vill ta fogden och skatten, och få bergsmännen med sig.'] },
      brunnback1521: { fraga: 'Vad händer vid färjan?', text: [
        'Upproret i Dalarna växer. I Västerås samlar Kristians män en här för att slå ner det.',
        'Hären tågar norrut och slår läger vid färjan i Brunnbäck vid Dalälven. På andra sidan älven ligger Dalarna.',
        'Dalkarlarna under Peder Svensson kommer mest från Falun. Gustav själv är inte med.'] },
      vasteras1521: { fraga: 'Hur förbereder sig Gustavs här?', text: [
        'I Hedemora har Gustav låtit slå mynt, klippingar, fyrkantiga nödmynt.',
        'Den 23 april mönstrar hären vid Romfartuna kyrka, norr om Västerås. Där övas den och delas in i rotar och fänikor.',
        'Den 28 april tågar hären mot Västerås. I staden och på slottet sitter danskarna under Didrik Slagheck.'] },
      uppsala1521: { fraga: 'Vem går mot Uppsala?', text: [
        'Medan Gustav ligger med hären vid Västerås går en bondehär under Lars Eriksson mot Uppsala.',
        'Vid Enköping driver den danskarnas hövitsman Bengt Bjugg tillbaka till Uppsala.',
        'I Uppsala håller Bjugg ärkebiskopsgården.'] },
      stockholm1522: { fraga: 'Hur länge har Stockholm varit belägrat?', text: [
        'Sedan midsommar 1521 ligger Gustavs här runt Stockholm, först vid Brunkeberg och från oktober vid Järva, Lovön och Sätra.',
        'Försvararna gör flera utfall, och staden får mat och folk med skepp.',
        'Efter avtalet med Lübeck flyttas lägren till Kungsholmen, Södermalm och Djurgården. I oktober 1522 kommer åtta örlogsskepp från Lübeck.'] },
      kalmar1523: { fraga: 'Hur ser det ut i Kalmar?', text: [
        'Kalmar är en av de sista platserna som håller för Kristian. I staden finns 60 tyska legoknektar.',
        'Borgarna har fått höra att alla svenska borgare ska dödas om staden anfalls.',
        'Gustav själv är inte här. Hans befälhavare Arvid Västgöte och Peder Hansson ligger utanför staden.'] },
      tuna1528: { fraga: 'Varför kommer kungen till Tuna?', text: [
        'Det är inte första gången dalkarlarna reser sig. 1524 och 1525 försökte Peder Jakobsson och Knut Mikaelsson få med dem. De flydde till Norge och avrättades i februari 1527.',
        'Daljunkern säger att han är Sten Stures son. Han har anhängare i Mora och Orsa, och kyrkoherdarna i Malung och Tuna står på hans sida.',
        'Kungen kallade honom till riksdagen i Västerås 1527, för att möta Sten Stures änka Kristina Gyllenstierna. Han kom inte.',
        'Nu, i februari 1528, kommer kungen själv till tinget i Tuna med en stor här.'] },
      bornholm1535: { fraga: 'Varför seglar flottan mot Lübeck?', text: [
        'Sverige har lånat stora summor av Lübeck under befrielsekriget. För att betala skulden måste varje sockenkyrka 1531 lämna en klocka.',
        'Nu strider Lübeck om Danmarks tron, och Sverige går med Kristian III mot Lübeck.',
        'Flottan under Måns Svensson Some seglar från Stockholm. I Söderköping köper den smör och säljer järn, och i Kalmar tar den ombord omkring 1 800 knektar.',
        'Vid Gotland möter den sju preussiska skepp som slåss på samma sida.'] },
      kisa1542: { fraga: 'Vem är det kungen skickar?', text: [
        'Nils Dacke kommer från gränsbygden mot Blekinge.',
        'Bönderna i Småland är arga över skatterna och över att kyrkornas silver tas. Kungen skickar sina hyrda tyska knektar mot dem, genom de djupa skogarna vid Kisa.'] },
      virserum1543: { fraga: 'Vad har hänt sedan Kisa?', text: [
        'Vid Kisa förlorade kungens knektar mot Dackes bönder i skogen. Den 8 november 1542 måste kungen gå med på stillestånd.',
        'Sedan dess styr Dacke nästan hela Småland, utom Kalmar och Jönköping. Han håller ting i Växjö och sätter egna fogdar i häradena.',
        'I mars 1543 ska kungens här från Linköping till Kalmar. För att slippa ett nytt bakhåll i skogen tar den vägen förbi Virserum.'] },
      stenshar: { fraga: 'Vem slåss för Sten Sture?', text: [
        'Sten Sture har inte pengar att hyra utländska knektar. Herrarna som har slotten och länen får behålla mycket av inkomsterna, och bygder som är viktiga för honom, som Dalarna, har fått skatten efterskänkt.',
        'I stället gör han som Sturarna före honom: en mindre skara tränade knektar slåss tillsammans med bönder som kallas samman när fienden kommer.',
        'Så försvarades Stockholm mot danskarna förra året.'] },
      // sv. Wikipedia, Almarestäkets borg: vid vattenleden mellan Stockholm och Uppsala; "ständig dragkamp mellan kungen och kyrkan om vem som fick styra över borgen";
      // nedbränd natten till 11 nov 1434 på order av Erik av Pommern och Hans Kröpelin för att Engelbrekts trupper inte skulle erövra den (Karlskrönikan); 1440 fick
      // ärkebiskop Nils Ragvaldsson bygga en ny borg, färdig omkring tio år senare; teglet fraktat till Stockholm 1519. Borgens ålder (källan säger både 1100- och 1300-tal) utelämnas.
      // 2026-11-30 (Johannes: det som inte är med ska in i texterna). SBL 34642: "Påven hade gett sin avlatskommissarie i Tyskland Johannes Angelus Arcimboldus i uppdrag att
      // medla fred mellan Sverige och Danmark. Han kom till Sverige hösten 1518 och S stödde helhjärtat hans insamlingsverksamhet. Någon nytta hade han emellertid inte av honom,
      // ty då Arcimboldus på våren 1519 lämnade Sverige och for till Danmark sökte Kristian fängsla honom och han fick hals över huvud fly tillbaka till Sverige. Kvar i Lund
      // lämnade han hela sitt bagage med de i Sverige insamlade medlen, vilka Kristian lade beslag på." sv. Wikipedia, Avlat: "efterskänkandet av timliga (jordiska) straff som uppkommit till följd av synd".
      arcimboldus: { fraga: 'Vem är påvens sändebud?', text: [
        'Hösten 1518 kom Johannes Angelus Arcimboldus till Sverige. Påven har skickat honom för att medla fred mellan Sverige och Danmark.',
        'Han samlar också in pengar till kyrkan genom att sälja avlat, brev som lovar att man ska slippa en del av straffet för sina synder. Sten Sture hjälpte honom gärna med insamlingen.',
        'I våras for Arcimboldus till Danmark. Där försökte Kristian fängsla honom, och han fick fly hals över huvud tillbaka till Sverige. Allt han hade samlat in i Sverige blev kvar i Lund, och Kristian tog det.',
        'Sten Sture fick ingen nytta av honom.'] },
      staketborg: { fraga: 'Varför är Stäket så viktigt?', text: [
        'Stäket ligger vid ett smalt sund i Mälaren, där vattenvägen mellan Stockholm och Uppsala går fram. Den som har borgen kan stänga leden.',
        'Länge har kungar och kyrka dragits om vem som ska ha den. När Engelbrekts här drog fram brände kungens män den gamla borgen, så att Engelbrekt inte skulle få den.',
        'Sedan fick ärkebiskop Nils Ragvaldsson lov att bygga en ny. Det är den borgens tegel som nu förs till Stockholm.'] },
      // SBL Sten Sture d.y. (34642): inför 1517 hade Kristian fått ärkebiskop Birger i Lund att bannlysa S, "något S satt sig över"; Gustav Trolles klagoskrift till påven;
      // ärkebiskop Birger och biskop Lage Urne "lyste bann över S och en skara av hans anhängare samt belade Sverige med interdikt. Det gav Kristian ett starkt moraliskt
      // stöd"; Kristian "hade värvat vältränade knektar i Nordtyskland och skapat en imponerande invasionsarmé". sv. Wikipedia, Bannlysning och Interdikt.
      bannet: { fraga: 'Vad betyder det att vara bannlyst?', text: [
        'Den som är bannlyst är utesluten ur kyrkans gemenskap. Ett interdikt är ännu mer: kyrkan förbjuder gudstjänster och sakrament i ett helt land.',
        'Gustav Trolle har klagat hos påven. På påvens uppdrag har ärkebiskopen i Lund och en dansk biskop lyst bann över Sten Sture och många av hans män, och hela Sverige har lagts under interdikt. Ärkebiskopen i Lund har bannlyst Sten en gång förut, 1517, men då brydde sig Sten inte om det.',
        'Nu kan Kristian säga att han har kyrkan på sin sida. Han har hyrt vältränade knektar i Nordtyskland till sin här.'] },
      // SBL Kristina Nilsdotter (13412): "ett antal sv riksråd 6 mars 1520 i Uppsala erkänt Kristian som kung"; hon fortsatte försvaret av Stockholm och "uppmuntrade
      // motståndet i landsorten". SBL Sten Sture d.y. (34642): "Kristina Nilsdotter sökte få någon av rådet att överta riksföreståndarskapet, men förgäves. Riksrådet var nu
      // helt inriktat på att äntligen kunna genomföra sin fredspolitik."
      herrarna: { fraga: 'Varför går herrarna över till Kristian?', text: [
        'Rådets herrar har länge velat ha fred med Danmark. Nu, när Sten Sture är död, finns ingen som håller emot.',
        'Kristina Gyllenstierna har försökt få någon av dem att bli riksföreståndare, men ingen vill. I mars har flera av rådets herrar mötts i Uppsala och erkänt Kristian som kung.',
        'Men Kristina ger inte upp, och hon uppmuntrar dem som fortsätter att göra motstånd ute i landet.'] },
      // SBL Kristina Nilsdotter (13412): dotter till riksrådet Nils Eriksson (Gyllenstierna); gift 16 nov 1511 i Stockholm med Sten Sture; fem barn, Nils född 21 nov 1512;
      // Stockholms tänkebok 1519 kallar henne "vår kära furstinna"; "synes det naturligt, att K N efter makens död å sina barns vägnar övertog ledningen";
      // i slutet av maj kom Kristian med en flotta och belägrade Stockholm. (Hennes födelseår är bara "enl uppg" och utelämnas.)
      kristina: { fraga: 'Vem är Kristina Gyllenstierna?', text: [
        'Kristina Gyllenstierna är Sten Stures änka. Hennes far Nils Eriksson satt i rådet. Hon gifte sig med Sten i Stockholm 1511, och de har fem barn. Den äldste, Nils, är sju år.',
        'I Stockholm kallas hon "vår kära furstinna".',
        'Nu leder hon försvaret för sina barns skull, fast flera av rådets herrar redan har erkänt Kristian som kung.'] },
      // ---- Gustav Vasa ----
      // Tillagt 2026-11-29 (Johannes: "när spelet har väckt dina lustar att lära sig, så ska man kunna lära sig"): rutor där storyn annars saknar sitt varför.
      // SBL Gustav I (13315): Dalarna korade honom till hövitsman i jan 1521; de förmögna bergsmännen i söder gick med av skäl som är "i mycket oviss[a]":
      // "Till gammal Sturevänlig inställning kunde han appellera såsom Sturarnas närmaste vuxne manlige släkting och fullföljare av deras politik. Men möjligt
      // är också att mäktiga ekonomiska intressen spelade in, främst Kristians planer att reorganisera och effektivare exploatera bergverken i Sverige."
      // Engelbrekt och dalahären 1432–34 (SBL 16127) och Nils Stures dalkarlar vid Brunkeberg 1471 (SBL 34628) står i introt (js/titel.js).
      dalkarlar: { fraga: 'Varför följer dalkarlarna Gustav?', text: [
        'Dalkarlarna har rest sig förr. Engelbrekt ledde dem mot kungens fogdar, och vid Brunkeberg slogs de för Sturarna.',
        'Gustav Eriksson är Sturarnas närmaste vuxne släkting, och han för deras kamp mot unionskungen vidare. Det väger tungt i Dalarna, där man länge har hållit på Sturarna.',
        'Kung Kristian har också planer på att ordna om bergsbruket och få ut mer av gruvorna. Det kan få bergsmännen, som driver gruvorna, att ställa sig på Gustavs sida.'] },
      // SBL Gustav I: "Det stora avfallet inom det högre frälsets och prästerskapets led började med västgötalagmannen Ture Jönsson (Tre rosor) och
      // Linköpingsbiskopen Hans Brask i spetsen. Som en konsekvens härav kom G:s erkännande som riksföreståndare vid ett möte i Vadstena i aug 1521."
      // SBL Kristian II (11768): krönt till svensk arvkonung 4 nov 1520, flydde Sverige jan 1521 och Danmark först april 1523. Riksföreståndarna: se unionen ovan.
      riksforestandare: { fraga: 'Vad är en riksföreståndare?', text: [
        'En riksföreståndare styr riket i stället för en kung. Sten Sture hade samma titel, och före honom hans far Svante Nilsson.',
        'Riket har ingen kung som svenskarna själva har valt. Kristian II är fortfarande kung i Danmark och Norge, och han kallar sig också Sveriges kung.',
        'Nu går rikets herrar och biskopar över till Gustav, först lagmannen Ture Jönsson i Västergötland och biskop Hans Brask i Linköping. På mötet i Vadstena erkänner de honom som riksföreståndare.'] },
      // SBL: Kristians planer att slå ut tyskarna ur den nordiska marknaden med holländarna som främsta handelspartner; Lübecks hjälp från sommaren 1522
      // "till en början endast genom ett privat lybskt konsortium", mot skuldförbindelser och löfte om stora handelsprivilegier.
      lubeck: { fraga: 'Varför hjälper Lübeck Gustav?', text: [
        'Lübeck är den ledande staden i Hansan, förbundet av tyska handelsstäder kring Östersjön. Dess köpmän sköter en stor del av handeln i Norden.',
        'Kristian II vill slå ut de tyska köpmännen och göra holländarna till Nordens främsta handelspartner. Därför är han Lübecks fiende.',
        'En grupp köpmän i Lübeck är beredd att skaffa Gustav skepp, knektar och krigsförråd. Han ska betala längre fram, och han lovar staden stora rättigheter i handeln.'] },
      // sv. Wikipedia, Søren Norby: amiral över den danska flottan och länsman på Visborg på Gotland från 1517, "Från denna sjöstrategiskt viktiga punkt
      // behärskade han Östersjön åt kungen"; vid Stockholms erövring 1520 blockerade han staden från sjösidan; under befrielsekriget "försökte Norby nå fram
      // till den instängda staden med förnödenheter".
      norby: { fraga: 'Vem är Søren Norby?', text: [
        'Søren Norby är kung Kristians amiral, den skickligaste sjömannen i den danska flottan. När Kristian tog Stockholm stängde Norbys skepp staden från sjösidan.',
        'Han har Gotland och slottet Visborg i Visby. Därifrån behärskar han Östersjön åt kungen.',
        'Nu försöker han få fram mat och förnödenheter till det instängda Stockholm.'] },
      // SBL Kristian II: "envälde o arvrike. Bakom låg också som olycksbådande varning de våldsamma handlingarna mot ståndsbröder i Sthlm"; "Aug 22 gick
      // Lübeck o Danzig till öppet krig med förödande handelsblockad. På nyåret uppsade de jylländska riksråden kungen tro o lydnad o drog med sig hans
      // farbror, Fredrik av Holstein"; flydde "Danmark jan 23 till Nederländerna i april 23".
      kristianfall: { fraga: 'Varför förlorar Kristian II Danmark?', text: [
        'Kristian vill göra kungen starkare och kronan ärftlig. Den danska adeln är rädd för honom, och blodbadet i Stockholm har visat vad han kan göra mot herrar som står emot.',
        'Lübeck och Danzig har gått i krig mot honom och stänger handeln.',
        'Vid nyåret säger riksråden på Jylland upp sin trohet och tar hans farbror Fredrik till kung. I april lämnar Kristian sina riken och flyr till Nederländerna.'] },
      // SBL: Kristian flydde 13 april 1523; Fredrik nyvald dansk kung med hela Danmarks adel; "Säkert är att den nye danske kungens unionsplaner aktualiserade
      // kungavalet, likaså att lybeckarna önskade det och verkade pådrivande"; valet pekade på G "som ju stod som befrielsekampens segrare".
      kungaval: { fraga: 'Varför ska Sverige välja en kung nu?', text: [
        'Kristian II har flytt, och i Danmark har adeln gjort hans farbror Fredrik till kung. Fredrik vill ha tillbaka Sverige i unionen med Danmark.',
        'Har Sverige en egen kung blir det svårt för honom. Lübecks sändebud är med i Strängnäs, och Lübeck vill också att Sverige får en kung.',
        'Den som har lett kriget mot Kristian är Gustav.'] },
      // sv. Wikipedia, Finlands historia: Finland var en del av kungariket Sverige från 1200-talet och hade ingen egen ställning som land under den svenska
      // tiden. Åbo är stiftsstad och har slott; slotten och deras län styrs av kungens män (DJUP finland: de sista slotten ger upp).
      finland: { fraga: 'Varför hör Finland till riket?', text: [
        'Finland har hört till det svenska riket sedan 1200-talet. Det är inget eget land, utan en del av riket som Uppland eller Småland.',
        'Över havet från Stockholm ligger Åbo, med biskopen och ett av rikets stora slott.',
        'Från slotten styrs bygden runt omkring, och i flera av dem sitter Kristians män kvar.'] },
      // sv. Wikipedia, Skånes historia: Skåne var från åtminstone 900-talet en del av Danmark, ett av Danmarks viktigaste landskap, och gav de danska kungarna
      // kontroll över inloppet till Östersjön; Lund ärkebiskopssäte. sv. Wikipedia, Malmö recess (1524): Sverige ska genast lämna tillbaka Blekinge; Gotland till
      // den som har Visby 1 sept 1525 tills hansestäderna dömt; hansestäderna ska döma i alla tvistefrågor. Søren Norby har Visborg till 1525 (sv. Wikipedia).
      skane: { fraga: 'Varför hör Skåne till Danmark?', text: [
        'Skåne har hört till Danmark i mer än femhundra år. Det är ett av Danmarks viktigaste landskap, med ärkebiskopens stad Lund.',
        'Den som har Skåne har också makten över Öresund, inloppet till Östersjön.',
        'I Malmö bestäms att Sverige ska lämna tillbaka Blekinge. Om Gotland, där Søren Norby fortfarande sitter, ska Hansans städer döma senare.'] },
      // SBL: beroendet av Lübeck "med dess penningkrav och tullfria handelsmonopol i Sverige"; "skuldtablån, varom det sedan 1524 stått tvist"; kronans inkomster det vitala problemet.
      skulden: { fraga: 'Varför är skulden till Lübeck så stor?', text: [
        'Skeppen, knektarna och krigsförråden från Lübeck gjorde det möjligt att vinna kriget, men allt köptes på kredit.',
        'Kronan har små inkomster, och nu vill Lübeck ha betalt. Kungen och Lübeck är inte ens överens om hur stor skulden är.',
        'Samtidigt får Lübecks köpmän handla i Sverige utan att betala tull.'] },
      // SBL: kungavalet "omintetgjort planerna på Sturehusets restauration" sågs av många som förräderi; Sturemän i ledningen för de första dalupproren;
      // klippingarna gav dyrtid och förluster vid avlysningen 1524; missväxt, bergsbrukets tillbakagång och arbetslöshet; ropet om en ny lära.
      dalarna: { fraga: 'Varför vänder sig Dalarna mot kungen?', text: [
        'Många i Dalarna håller på Sturarna. Att Gustav själv blev kung ser en del som ett svek mot Sten Stures släkt.',
        'Klippingarna, nödmynten från kriget, har gjort allt dyrare, och när de drogs in förlorade folk pengar. Skörden har slagit fel, bergsbruket går sämre och många saknar arbete.',
        'Och man säger att en ny lära ska föras in i riket.'] },
      // sv. Wikipedia, Reformationen: Luthers 95 teser mot avlatshandeln 1517; människan rättfärdig enbart genom tro; enbart Bibeln bindande för kyrkan.
      // sv. Wikipedia, Olaus Petri: studier i Wittenberg 1516–18, "avgörande intryck från Martin Luther"; diakon 1520; gifte sig 1525, "bröt ... med den
      // katolska kyrkorätten"; Brask bad kungen ingripa, "men Gustav Vasa försvarade Petris beslut". SBL Gustav I: "Här kom reformationens män honom till
      // hjälp. Deras uppfattning att kyrkans pengar rätteligen var folkets gav honom den teoretiska motiveringen för en reduktion".
      nyalaran: { fraga: 'Vad är den nya läran?', text: [
        'I Wittenberg i Tyskland har Martin Luther gått till angrepp mot kyrkans handel med avlat, brev som sägs köpa människor fria från straff för sina synder. Han lär att människan räddas bara genom tron, och att Bibeln väger tyngre än påven och kyrkans lagar.',
        'Olaus Petri har studerat i Wittenberg och hört Luther. Förra året gifte han sig, fast han är vigd i kyrkans tjänst och kyrkans lag förbjuder det. Biskop Hans Brask ber kungen att stoppa honom, men kungen försvarar honom.',
        'Den nya lärans män säger också att kyrkans rikedomar egentligen tillhör folket. Det passar kungen, som har stora skulder.'] },
      // SBL: kronans inkomster det vitala problemet; Lübecks sändebud våren 1527 krävde att amorteringarna, som vilat, omedelbart skulle återupptas;
      // biskoparnas slott och följen; reformatorernas uppfattning "att kyrkans pengar rätteligen var folkets"; adel och allmoge ville "förbliva vid goda gamla kristliga sedvänjor".
      kyrkan: { fraga: 'Varför vill kungen åt kyrkans rikedomar?', text: [
        'Kronan har för små inkomster, och från Lübeck har sändebud kommit som kräver att avbetalningarna på skulden börjar igen.',
        'Kyrkan är rik, och biskoparna har egna slott och beväpnade följen. De nya predikanterna, som Olaus Petri, lär att kyrkans rikedomar egentligen tillhör folket. Det ger kungen ett skäl att ta dem.',
        'Men många i adeln och bland bönderna vill hålla fast vid de gamla kristna sedvänjorna.'] },
      // SBL: Daljunkerns uppror kom omedelbart efter Peder Jakobsson (Sunnanväders) avrättning i Uppsala i febr 1527; en uppviglare "som uppgav sig vara Sten Sture d y:s son"
      // och som stöddes av den gamle Sturetjänaren Peder Grym; "upprepad missväxt och en ny gärd för den lybska skuldens avbetalning gav näring åt oron".
      daljunkern: { fraga: 'Vem är Daljunkern?', text: [
        'En ung man i Dalarna säger att han är Sten Stures son. Peder Grym, som en gång tjänade Sturarna, står på hans sida.',
        'Folk är redan arga. Skörden har slagit fel igen, och en ny skatt tas ut för att betala skulden till Lübeck.',
        'Och Peder Sunnanväder, som ledde det förra upproret i Dalarna, har blivit avrättad i Uppsala.'] },
      // SBL: "Förnyad missväxt och den för lybska skuldens avbetalning påbjudna klockskatten" våren 1531.
      klockorna: { fraga: 'Varför ska kyrkorna lämna sina klockor?', text: [
        'Skulden till Lübeck ska betalas, och kronan har inte pengarna. Kyrkklockorna är gjorda av brons, och brons är mycket värt.',
        'Därför ska varje sockenkyrka lämna en klocka. Men skörden har slagit fel igen, och många bygder har det svårt redan.'] },
      // SBL: Kristian II landsteg i Norge nov 1531 och gick sommaren 1532 i dansk fångenskap; "Säkert är att Dalarna 1532 vägrat krigstjänst";
      // G ville "för alltid avsluta landskapets roll som självständig maktfaktor". Att bergsmännen haft förbindelser med Kristian är "möjligt — men ovisst" och sägs inte.
      dalarna2: { fraga: 'Varför går kungen mot Dalarna nu?', text: [
        'När Kristian II förra året försökte ta tillbaka Norden vägrade Dalarna att skicka folk till kriget. Nu sitter Kristian fången i Danmark.',
        'Kungen har mött uppror i Dalarna gång på gång. Han vill att landskapet aldrig mer ska kunna sätta sig emot honom.'] },
      // SBL: den tyska perioden; Conrad von Pyhy "det tidigare habsburgska rådet och juristen", kansler från 1538; "kejsarlagens absoluta härskarmakt,
      // Habsburgbyråkratins ämbetsmannaorganisation"; kammarråd, räntekammare för uppbörd och utgift, räknekammare för revision.
      pyhy: { fraga: 'Varför tar kungen in tyskar?', text: [
        'Kungen vill styra riket som furstarna i Tyskland gör. Conrad von Pyhy är jurist och har varit rådgivare åt habsburgarna, kejsarens släkt.',
        'Han ska ordna förvaltningen efter tysk förebild, med ämbetsmän som var och en sköter sin del.',
        'Och kungens makt ska vara sådan att ingen kan sätta sig emot den.'] },
      // SBL: Grevefejden utlöstes av en radikalare regim i Lübeck som krävde Nordens deltagande mot holländarnas handelskonkurrens; försvarsallians med Kristian III.
      // sv. Wikipedia, Grevefejden: Fredrik I dog april 1533; Lübeck ville återinsätta Kristian II; greve Kristofer av Oldenburg befälhavare och gav kriget namn;
      // Gustav Vasa "inte ville se Kristian II åter på Danmarks tron". SBL: Kristian i dansk fångenskap från sommaren 1532.
      grevefejden: { fraga: 'Varför står Sverige på Danmarks sida?', text: [
        'Lübeck vill styra handeln på Östersjön och stänga ute holländarna, men Sverige och Danmark vill handla med dem.',
        'Sedan den danske kungen Fredrik dog vill Lübeck sätta Kristian II på tronen igen. Han sitter fången i Danmark sedan 1532. Lübecks här leds av greve Kristofer av Oldenburg, och därför kallas kriget grevefejden.',
        'Kristian II är kungen som lät halshugga Gustavs far. Gustav vill inte se honom som kung igen, och han sluter förbund med Danmarks nye kung Kristian III mot Lübeck.'] },
      // SBL: arvriket proklamerades vid arvhyllningen i Örebro vid nyår 1540; Salagruvan gav vid mitten av 1530-talet sitt maximum; de utländska soldenärerna
      // behölls efter grevefejden, en stående armé; "Maktbalansen mellan konung och folk hade rubbats till den förres förmån". Kungen valdes enligt landslagen (Hildebrand).
      arvrike: { fraga: 'Varför ska kronan gå i arv?', text: [
        'Sveriges kungar har alltid valts. Gustav vill att kronan i stället ska gå i arv till hans söner.',
        'Kungen har aldrig varit så stark som nu. Salagruvan ger mycket silver, och han har behållit de hyrda knektarna från kriget mot Lübeck.',
        'Nu ska rådet svära att hans söner ska ärva riket.'] },
      // SBL: "i Västerås 1544 blev det riksdagen — ej som i Örebro 1540 den maktfullkomlige suveränen — som stadfäste arvriket"; Pyhy i livslångt fängelse efter Dackefejden.
      arvlag: { fraga: 'Varför ska riksdagen besluta om arvriket?', text: [
        'I Örebro var det bara rådet som svor, och det var kungen själv som bestämde.',
        'Sedan dess har mycket hänt. Dackes uppror har skakat riket, och kanslern Conrad von Pyhy sitter i fängelse.',
        'Den här gången är det riksdagen, där rikets stånd möts, som ska besluta att Sverige är ett arvrike.'] },
      // SBL: "1541 hade silverkonfiskationen gått fram över Smålands kyrkor, allehanda ekonomiska förbud hade utfärdats och den stegrade skattebördan träffade hårt
      // just småbönderna och de allt talrikare nybyggarna i landskapets södra skogs- och gränsområden"; de gamla handelsförbindelserna med de danska grannprovinserna.
      // Förbudet att sälja oxar och hästar över gränsen: data.js, steget kyrksilver (sv. Wikipedia, Dackefejden).
      smaland: { fraga: 'Varför är bönderna i Småland så arga?', text: [
        'Kungens män har tagit silvret ur Smålands kyrkor. Skatterna har höjts, och nya förbud gör livet svårare.',
        'I skogarna och gränsbygden i söder bor många småbönder och nybyggare. De har alltid handlat med grannarna i de danska landskapen, och nu får de inte sälja sina oxar och hästar över gränsen.'] },
      // sv. Wikipedia, Freden i Novgorod: konflikter alltsedan Nöteborgstraktaten 1323, "båda länderna hade intresse av att beskatta befolkningen i gränsbygden";
      // Ivan IV krävde gränsen enligt Nöteborgstraktaten, Gustav ville ha den "i enlighet med den nuvarande bebyggelsegränsen"; gränsmöten uppsköts 1538, 1547;
      // "ömsesidiga anklagelser om gränsöverträdelser"; "i början av 1555 utbröt öppet krig". SBL Gustav I: "efter gränsintermezzon till krig med Ryssland 1555".
      ryssland: { fraga: 'Varför är det krig med Ryssland?', text: [
        'Gränsen mot Ryssland i Karelen bestämdes vid Nöteborg för mer än tvåhundra år sedan, men ingen är överens om var den går. Båda sidor vill ta skatt av folket i gränsbygden.',
        'Rysslands härskare Ivan vill att gränsen dras som det gamla fördraget säger. Gustav vill att den går där folk bor och odlar.',
        'Möten om gränsen skjuts upp år efter år, och båda sidor anklagar varandra för att gå över den. I början av 1555 blir det krig.'] },
      // Hildebrand s. 432–434: apanage i pengar kunde inte komma i fråga när avlöningen byggde på förläningar; behovet av en starkare regering i den avlägsna
      // landsändan; Johan fick 1556 Åbo och Kumogårds län och översta befallningen över krigsfolket och sedan över hela landet.
      hertigar: { fraga: 'Varför får sönerna egna län?', text: [
        'Kungens yngre söner ska inte bli kungar, men de måste kunna leva som furstar. Riket betalar sina herrar med län och gårdar, inte med pengar.',
        'Därför får sönerna egna län med skatterna därifrån. Långt ute i riket behövs dessutom en stark ledare på plats.',
        'Johan har redan fått Åbo län och befälet i Finland.'] },
      // Hildebrand s. 436–438: testamentet ger Erik kronan, de yngre sönerna furstliga län; i saker som rikets välfärd beror på får ingen besluta på egen hand,
      // utan med alla deras och rikets förnämsta ständers råd och samtycke; tvister mellan bröderna döms av "några av de förnämste av riket", inte av främmande furstar.
      testamentet: { fraga: 'Vad står i kungens testamente?', text: [
        'Erik ska få kronan. Johan, Magnus och Karl får egna hertigdömen, som de styr nästan som kungar.',
        'Men i saker som rikets väl hänger på får ingen av dem bestämma ensam. Det ska ske med brödernas, rådets och ständernas samtycke.',
        'Blir bröderna osams ska några av rikets främsta män döma mellan dem, och ingen får vända sig till främmande furstar.'] },
      // ---- Frågor om just det steget handlar om (Johannes 2026-11-29 kväll: "fördjupningar om det som det handlar om, sånt man vill veta för att få ännu mer kontext") ----
      // SBL Svante Nilsson (34641): riksföreståndare från 28 jan 1504; marsk 1497; 1510 erövrade han Kalmar slott och Borgholm; rådet 1511 i Sthlm uppsade honom tro och lydnad,
      // han hänvisade till allmogen (Dalarnas allmoge och Sthlms borgare); "försvagad av sjukdom"; möte i Arboga nyåret 1512; dog på Västerås slott på årets sista dag ("sannol").
      svante: { fraga: 'Vem var Svante Nilsson?', text: [
        'Svante Nilsson har styrt riket som riksföreståndare sedan 1504. Han var rikets marsk, och för två år sedan tog han Kalmar slott och Borgholm från danskarna.',
        'Rådet har länge varit emot honom. I fjol sa det upp sin trohet mot honom, och då vände han sig till bönderna i Dalarna och borgarna i Stockholm.',
        'Ett möte i Arboga vid nyår skulle avgöra striden. Men Svante var sjuk, och vid årsskiftet dog han på Västerås slott.'] },
      // sv. Wikipedia, Erik Trolle (efter Nordisk familjebok): riksråd 1487, "sympatiserade till en början med unionskungen Hans, men gick efter dennes fall över till riksföreståndaren
      // Svante Nilsson". SBL Sten Sture d.y.: rådet valde honom i Arboga; rådsförbundet ville fullfölja avtalet med kung Hans. (Valets datum skiljer sig mellan källorna och utelämnas.)
      eriktrolle: { fraga: 'Vem är Erik Trolle?', text: [
        'Erik Trolle har suttit i rikets råd i tjugofem år. Först höll han på kung Hans, men när Hans förlorade Sverige gick han över till Svante Nilsson.',
        'Riksföreståndare blev han aldrig på riktigt. Valet i Arboga revs upp innan han hann ta över.'] },          // en. Wikipedia, Erik Trolle: "never actually took office"
      // sv. Wikipedia, Sten Kristiernsson (Oxenstierna): en av Sten Sture d.ä:s närmaste män, våldsaktioner mot kung Hans män, bannlyst 1504 på kung Hans begäran; hövitsman på
      // Nyköpingshus flera gånger 1502–1516; 1511 lämnade han ett rådsmöte och försökte resa bönderna i Uppland mot Svante Nilsson; 1516 vägrade han hörsamma en kallelse till
      // riksföreståndaren. SBL Sten Sture d.y.: "den gamle fribytaren"; "S misstänkte, att han hade besökt Gustav och Erik Trolle på Stäket". Inget om hur det går.
      stenkristiernsson: { fraga: 'Vem är Sten Kristiernsson?', text: [
        'Sten Kristiernsson är en gammal riddare och rådsherre, hövitsman på Nyköpings slott. En gång var han Sten Sture den äldres närmaste man, och han har varit bannlyst för sina våldsdåd mot kung Hans män.',
        'Han har brutit med Sturarna förut. För fem år sedan försökte han resa bönderna i Uppland mot Svante Nilsson.',
        'Nu vägrar han komma när Sten Sture kallar honom, och Sten misstänker att han har varit hos Gustav och Erik Trolle på Stäket.'] },
      // sv. Wikipedia, Stockholms stadsmurar: den yngre muren uppförd under 1400- och 1500-talen, borgen Tre Kronor i norr. sv. Wikipedia, Belägringen av Stockholm: vid midsommar
      // 1521 slog Gustavs här läger vid Brunkeberg; "den svenska hären mestadels bestod av bönder och ... avsaknaden av en flotta resulterade i att Stockholm inte kunde blockeras från havet".
      stockholm1521: { fraga: 'Varför är Stockholm så svårt att ta?', text: [
        'Stockholm ligger på en holme mellan Mälaren och havet. Runt staden går murar, och i norr ligger slottet Tre Kronor.',
        'Gustavs här består mest av bönder. De kan stänga vägarna på land, men de kan inte storma murarna.',
        'Och Gustav har inga skepp. Vägen från havet står öppen för danskarna.'] },
      // sv. Wikipedia, Erik Fleming (efter SBL och Biografiskt lexikon för Finland): född 1487 på Qvidja i Egentliga Finland, tjänade i ungdomen utomlands, fogde i Norrfinland
      // 1512–1520; 1522 i kampen mot Kristian II:s trupper i Finland och mot den danska flottan i sjöslaget vid Stockholm; 1523 ståthållare och hövitsman för Gustavs trupper i Finland.
      fleming: { fraga: 'Vem leder kriget i Finland?', text: [
        'Erik Fleming är en finsk adelsman från gården Qvidja nära Åbo. Han har tjänat i främmande land och varit fogde i norra Finland i många år.',
        'Förra året stred han mot Kristians knektar i Finland, och han var med när Søren Norbys skepp drevs tillbaka utanför Stockholm.',
        'Nu leder han Gustavs män i Finland.'] },
      // sv. Wikipedia, Viborgs slott (efter Nordisk familjebok): grundat 1293 av Torgils Knutsson på en holme längst in i Viborgska viken; "under århundraden rikets förnämsta värn
      // emot Ryssland", under senmedeltiden "rikets förnämsta fästning näst Stockholm"; Knut Jönsson Posse slog tillbaka ryssarnas stormning 30 nov 1495. Inget om 1556.
      viborgslott: { fraga: 'Varför är Viborg så viktigt?', text: [
        'Viborgs slott byggdes av Torgils Knutsson, som styrde riket för mer än tvåhundrafemtio år sedan. Det ligger på en holme längst in i Viborgska viken.',
        'Slottet är rikets främsta värn mot Ryssland, och länge har det varit rikets starkaste fästning näst Stockholm.',
        'För drygt sextio år sedan stormade ryssarna Viborg, men hövitsmannen Knut Posse slog tillbaka dem.'] },
      // ---- Gustav Vasa, resten av stegen (tillagt 2026-11-29, Johannes: "fördjupning på alla, så att man kan lära sig mer") ----
      // SBL Gustav I (13315): vid Sturehovet från 18 års ålder; deltog i försvaret av Sthlm 1517 och 1518; 2 okt 1518 i gisslan, danska flottan avseglade med dem;
      // nära ett års "internering" på Kalö, avvek och kom i sept 1519 till Lybeck, i maj 1520 över till Kalmar; vägrade infinna sig till kröningen, vilket räddade honom
      // från blodbadet "där hans fader och svåger och flera andra manliga anförvanter miste livet och där hans mor och trenne systrar fängslades"; "all släktens egendom konfiskerad".
      gustav: { fraga: 'Vad har hänt Gustav Eriksson?', text: [
        'Gustav Eriksson har tjänat vid Sten Stures hov och var med när Stockholm försvarades mot kung Kristian.',
        'Han var en av gisslan som Kristian förde med sig till Danmark. Efter nästan ett år rymde han till Lübeck, och därifrån tog han sig hem till Kalmar i maj förra året.',
        'Han kom inte till Kristians kröning, och därför klarade han sig undan blodbadet. Men hans far och hans svåger avrättades, hans mor och tre systrar sitter fångna, och släktens gods är taget.'] },
      // sv. Wikipedia, Bergsman: bönder som vid sidan av jordbruket bedrev bergsbruk, både brytning och förädling av malm, ofta i hyttlag. SBL Gustav I: "de förmögna och
      // inflytelserika bergsmännen i söder"; Kristian hade "vänt sig till det i gruvdrift erfarna Sachsen med bön om bergsordning, bergmästare, smältare och övrigt kunnigt
      // gruvfolk"; "bergsbruket var för sitt kapitalbehov och sin avsättning sammanknutet med Sthlm, där nu Sturemännen fallit och ett nytt råd satt i ledningen".
      bergsman: { fraga: 'Vilka är bergsmännen?', text: [
        'Bergsmännen är bönder som också bryter malm och smälter den till metall. Ofta arbetar de tillsammans i lag kring en hytta.',
        'Vid Kopparberget är de rika och har mycket att säga till om. Pengarna till gruvorna och köparna av metallen finns i Stockholm, och där har Sturarnas män just mist livet.',
        'Kung Kristian har bett om gruvfolk och en ny ordning för bergsbruket från Sachsen i Tyskland, där man är van vid gruvor. Många bergsmän undrar vad det ska bli av dem.'] },
      // sv. Wikipedia, Gävle: nämns som stad 1413, äldsta kända stadsprivilegier 1446, "utskeppningshamn för norra Bergslagen".
      gavle: { fraga: 'Varför är Gävle viktigt?', text: [
        'Gävle är en gammal stad vid kusten, med egna stadsrättigheter sedan 1446.',
        'Hit förs järn och koppar från norra Bergslagen och skeppas ut över havet. Den som har Gävle har en väg ut till havet för Bergslagens metall.'] },
      // sv. Wikipedia, Dalklipping: klippingar slogs i Hedemora och Söderköping 1521–1522 under befrielsekriget; åtsidan en man i rustning med svärd i höger hand, frånsidan
      // två korslagda dalpilar, tre kronor och bokstaven G. SBL Gustav I: "De s k klippingarna, som G låtit slå i början av 1520-talet". Hur de togs emot sägs inte här (först efteråt).
      klipping: { fraga: 'Hur ser klippingarna ut?', text: [
        'En klipping är ett fyrkantigt mynt. Plåten klipps i bitar, och i varje bit slås bilden in.',
        'På ena sidan står en man i rustning med ett svärd i handen. På den andra syns tre kronor, bokstaven G och två korslagda pilar.'] },
      // sv. Wikipedia, Slaget vid Brunnbäcks färja: danskarna under Henrik Slagheck, bror till Didrik Slagheck, tågade från Västerås mot Dalälven och slog läger vid färjeläget.
      // sv. Wikipedia, Didrik Slagheck: "en av de tre styresmän, som Kristian kvarlämnade i Sverige". Inget om utgången.
      slagheck: { fraga: 'Vem leder danskarna?', text: [
        'Kung Kristian har rest hem till Danmark och lämnat tre styresmän efter sig i Sverige. En av dem är Didrik Slagheck.',
        'Hans bror Henrik Slagheck leder hären som nu tågar från Västerås mot Dalarna för att slå ner upproret.'] },
      // sv. Wikipedia, Didrik Slagheck (efter NE och Nordisk familjebok): oäkta son till en westfalisk präst; uppskattad av Kristian II och Sigbrit; "utpekad som aktivt medverkande
      // till Stockholms blodbad"; biskop i Skara efter den avrättade biskop Vincent; en av de tre styresmännen; "illa omtyckt i Sverige". Inget om utgången.
      didrik: { fraga: 'Vem är Didrik Slagheck?', text: [
        'Didrik Slagheck är präst och kommer från Westfalen i Tyskland. Han står kung Kristian nära, och många pekar ut honom som en av dem som drev fram blodbadet i Stockholm.',
        'Efter blodbadet blev han biskop i Skara, i stället för biskop Vincent, som halshöggs i Stockholm. Nu är han en av Kristians tre styresmän i Sverige, och han är illa omtyckt.'] },
      // sv. Wikipedia, Slaget om Uppsala: Jöns Olofsson besegrades och dödades av Bengt Bjugg; Lars Eriksson mötte Bjugg vid Enköping och tvingade honom tillbaka till Uppsala;
      // 18 maj firades Sankt Eriksmässa i Uppsala. sv. Wikipedia, Uppsala domkyrka: Erik den heliges reliker. Inget om utgången.
      uppsala: { fraga: 'Varför är Uppsala så viktigt?', text: [
        'Uppsala är ärkebiskopens stad. I domkyrkan, rikets största kyrka, vilar Erik den helige, och i maj firas hans fest, Sankt Eriksmässan.',
        'Staden hålls av hövitsmannen Bengt Bjugg. Han har just slagit en av Gustavs bondeskaror i västra Uppland, och dess ledare Jöns Olofsson har stupat. Men vid Enköping fick Lars Eriksson honom att dra sig tillbaka till Uppsala.'] },
      // SBL Kristina Nilsdotter (13412): efter kröningen anklagades hon, hennes make, mor och anhängare 7 nov av ärkebiskop Gustav Trolle; undertecknarna förklarades skyldiga
      // till kätteri, "vilken dom ledde till Sthlms blodbad". SBL Sten Sture d.y.: påvliga bullor gav Trolle rätt att hålla knektar och "själv anföra dem i strid".
      // sv. Wikipedia, Slaget om Uppsala: ärkebiskopens motanfall; vid midsommar hade Gustav drivit tillbaka ärkebiskopen till Stockholm.
      trolle: { fraga: 'Vad har hänt Gustav Trolle?', text: [
        'Gustav Trolle är ärkebiskop igen sedan Kristian tog riket. Efter kröningen i Stockholm var det han som anklagade Sten Stures änka och Sturarnas män för det som gjordes mot honom. Domen över dem ledde till blodbadet.',
        'Påven har gett honom rätt att hålla egna knektar och själv leda dem i strid, och i Uppsala gick han till motanfall mot Gustavs bönder.',
        'Nu har han dragit sig tillbaka till Stockholm.'] },
      // sv. Wikipedia, Berend von Melen: sachsisk militär i Kristian II:s tjänst, slogs till riddare vid kröningen 1520, sattes av Søren Norby som befälhavare över Stegeborg;
      // Norby kunde från Gotland understödja slotten och städerna som Kristians män höll. sv. Wikipedia, Stegeborg: ö i ett trångt sund vid Slätbaken, vid inloppet till Söderköping.
      // Hur det går med slottet och med von Melen sägs inte.
      melen: { fraga: 'Vem håller Stegeborg?', text: [
        'Berend von Melen är en krigare från Sachsen i kung Kristians tjänst. Han slogs till riddare när Kristian kröntes i Stockholm.',
        'Søren Norby har satt honom att hålla Stegeborg. Slottet ligger på en ö i ett smalt sund vid Slätbaken, vid farleden in till Söderköping.',
        'Från Gotland kan Norby skicka hjälp till de slott och städer som fortfarande håller för Kristian.'] },
      // SBL Gustav I: G förfogade över Kopparberget och Sala, "vars avkastning dock minskats på grund av svåra gruvras"; från våren 1522 ärkestolens inkomster och Västerås stift
      // "tillika med silverhjälp från kyrkan" (silverlån 1522); "utöver bondehärarna behövdes helt andra, ytterst penningkrävande militära maktmedel för att betvinga de ännu i dansk
      // ägo varande stödjepunkterna". DJUP vasteras: bönderna har inga kanoner.
      kriget: { fraga: 'Hur betalar Gustav kriget?', text: [
        'Gustav har Kopparberget och silvergruvan i Sala. Men i Sala har gruvan rasat, och den ger mindre än förut.',
        'Sedan i våras tar han också in ärkebiskopens och Västerås stifts inkomster, och kyrkan har lånat honom silver.',
        'Det räcker till bondehärarna. Men för att ta slotten behövs knektar, kanoner och skepp, och det kostar mycket mer.'] },
      // sv. Wikipedia, Belägringen av Stockholm: först utan flotta; efter överenskommelsen med Lübeck kom tio örlogsfartyg med tyska ryttare och knektar, "de flesta bönderna
      // kunde återvända hem"; lägren flyttades närmare, flottbroar mellan lägren, en skans; i okt 1522 åtta lybska skepp till; Norby drevs tillbaka i november.
      belagring: { fraga: 'Hur har Stockholm stängts in?', text: [
        'Först kunde bönderna bara stänga vägarna på land. Sedan kom Lübecks skepp med tyska ryttare och knektar, och de flesta bönderna kunde gå hem.',
        'Nu ligger lägren tätt runt staden, på holmarna och stränderna, med broar av flottar mellan dem. Lübecks skepp stänger vägen från havet.',
        'I november försökte Søren Norby bryta sig igenom med sina skepp, men han drevs tillbaka.'] },
      // sv. Wikipedia, Mariefreds kloster: det enda kartusianklostret i Norden; Sten Sture d.ä. gav 1493 gården Gripsholm till kartusianerna, med villkoret att gården skulle
      // återgå till de rätta arvingarna om klostret eller orden inte längre hölls vid makt; Gustav gjorde i dec 1525 anspråk som arvtagare, rådet godkände i jan 1526.
      // sv. Wikipedia, Erik Johansson (Vasa): Sten Sture d.ä. var hans morbror, alltså bror till Gustavs farmor Birgitta Gustavsdotter.
      kartusianer: { fraga: 'Varför vill kungen ha Gripsholm tillbaka?', text: [
        'Munkarna i Mariefred är kartusianer, en ansedd orden. Deras kloster är det enda av sitt slag i Norden.',
        'Sten Sture den äldre, bror till Gustavs farmor, gav en gång gården Gripsholm till munkarna. Men om klostret inte längre kunde hållas vid makt skulle gården gå tillbaka till hans arvingar.',
        'Nu säger kungen att han är arvingen, och rådet har gett honom rätt.'] },
      // SBL Gustav I: "De första kungaåren blev för G en ständig kamp för att bevara sin ställning"; efter Västerås 1527 "Med starkare ekonomisk ryggrad och med den etablerade
      // intressegemenskapen med adeln följde nya steg mot maktkonsolidering. Den länge uppskjutna kröningen"; "Den gamla kröningseden, som alltid innehållit ett konungens löfte
      // att skydda biskoparnas makt och kyrkans privilegier". (Hur eden ändras sägs inte före kröningen.)
      kroningen: { fraga: 'Varför kröns kungen först nu?', text: [
        'Under de första åren som kung har Gustav haft fullt upp med att hålla sig kvar: skulden till Lübeck, upproren i Dalarna och de mäktiga biskoparna.',
        'Efter riksdagen i Västerås har kronan fått mer pengar, och adeln står på hans sida. Nu är det dags.',
        'I den gamla kröningseden lovar kungen att skydda biskoparnas makt och kyrkans rättigheter. Men efter Västerås är biskoparnas makt en annan.'] },
      // SBL Gustav I: kyrkomötet i Örebro febr 1529, "det gamla bibehölls, blott med 'den rätta meningen' klarlagd ... Men därmed tillfredsställdes ingendera parten"; revolten
      // med Ture Jönsson, skarabiskopen Magnus Haraldsson och jönköpingsborgmästaren Nils Arvidsson; ekonomiskt: hård politik mot Lybeck och att holländare fick befara Östersjön
      // hotade den västsvenska handeln över Lödöse, och en konflikt med Lybeck skulle försvåra exporten "av de viktiga animalieprodukterna".
      vastgota: { fraga: 'Varför är herrarna i Västergötland missnöjda?', text: [
        'På kyrkomötet i Örebro i vintras fick de gamla bruken i kyrkan vara kvar, men med den rätta meningen förklarad. Ingen blev nöjd.',
        'Lagmannen Ture Jönsson, biskop Magnus i Skara och borgmästaren Nils Arvidsson i Jönköping vill inte ha den nya läran.',
        'Det gäller också handeln. Kungen är hård mot Lübeck och släpper in holländarna på Östersjön. Blir det strid med Lübeck kan bygderna i väster få svårt att sälja sin boskap, sina hudar och sitt smör.'] },
      // SBL Gustav I: beroendet av Lybeck; "Den värvade här och flotta som Lybeck ställt till hans förfogande"; Kristian II landsteg i nov 1531 på Norges västkust med en flotta
      // utrustad i Holland. sv. Wikipedia, Stora Kravelen (1532): det första skeppet på Stockholms skeppsgård nedanför Tre Kronor, tågverket beställt i Danzig (brev 7 april 1532),
      // "Sveriges ditintills största skepp". Storleken i meter utelämnas.
      flottan: { fraga: 'Varför behöver riket egna skepp?', text: [
        'Flottan som vann kriget mot Kristian II kom från Lübeck. Så länge riket inte har egna stora skepp är det beroende av staden.',
        'Hösten 1531 kom Kristian II med en flotta från Holland och gick i land i Norge för att ta tillbaka sina riken.',
        'Det nya skeppet byggs på skeppsgården nedanför slottet Tre Kronor, och tågverket beställs i Danzig. Det ska bli det största skepp riket har haft.'] },
      // sv. Wikipedia, Sala silvergruva: privilegiebrevet av Sten Sture d.y. 1512 föreskrev att allt silver skulle säljas till kronan; Gustav tog kontroll för att det skulle efterlevas;
      // 1534 påbjöd han att alla gamla hyttor i byarna runt gruvan skulle läggas ner och rivas och utvinningen centreras till gruvan "för att lättare kunna kontrolleras".
      salasilver: { fraga: 'Varför ska allt silver till Sala?', text: [
        'Av silvret slås mynt. Redan Sten Sture bestämde att allt silver från gruvan ska säljas till kronan.',
        'Men malmen smälts i små hyttor ute i byarna runt gruvan, och där är det svårt för kronan att hålla räkningen.',
        'Nu ska de gamla hyttorna rivas, och allt silver ska smältas vid gruvan, där kungens folk ser vad som tas fram.'] },
      // sv. Wikipedia, Gripsholms slott: drotsen Bo Jonsson (Grip) förvärvade gårdarna 1377–1380 och byggde en borg; namnet Gripsholm 1381, efter griphuvudet i hans vapen;
      // Gustav lät riva borgen och började 1537 uppföra ett slott med byggmästarna Henrik von Cöllen och Fredrik Nussdorffer, i tegel, "en försvarsborg mot både utländska som inhemska hot".
      gripsholm: { fraga: 'Varför heter slottet Gripsholm?', text: [
        'Den första borgen här byggdes av drotsen Bo Jonsson Grip för mer än hundrafemtio år sedan. Namnet kommer från gripen i hans vapen.',
        'Kungen har låtit riva den gamla borgen. Nu ska ett nytt slott byggas av tegel, ett fäste mot fiender både utifrån och inifrån riket.',
        'Byggmästarna heter Henrik von Cöllen och Fredrik Nussdorffer.'] },
      // sv. Wikipedia, Gustav Vasas bibel: utgiven av en bibelkommission med ärkebiskop Laurentius Petri i ledningen, byggde främst på Luthers tyska översättning av Gamla
      // testamentet 1534, NT reviderat från 1526; omfattande bildmaterial i träsnitt. SBL Gustav I: "För att stoppa reformatorernas självständighet och kritik kom vid årsskiftet
      // 1539/40 dödsdomen över Laurentius Andreæ och Olaus Petri — dock ej verkställd"; Pyhy begärde ed och kontroll av bibelöversättarna.
      bibeln: { fraga: 'Vem har översatt Bibeln?', text: [
        'Översättningen har gjorts av lärda män under ärkebiskop Laurentius Petri. Gamla testamentet bygger främst på Martin Luthers tyska översättning, och Nya testamentet från 1526 har setts över.',
        'Boken får många bilder, skurna i trä.',
        'Kungen vill inte att kyrkans män ska bli för självständiga. Vid årsskiftet för ett år sedan dömdes Olaus Petri och Laurentius Andreae till döden, men domarna har inte verkställts.'] },
      // sv. Wikipedia, Georg Norman (efter Nordisk familjebok): tysk börd med stamgods på Rügen, studier i Wittenberg under Luther och Melanchthon, rekommendationsbrev från båda;
      // 8 dec 1539 "ordinator och superattendent öfver biskopar, prelater och alla andeliga"; visitation i Öster- och Västergötland 1540. SBL Gustav I: Norman anställd 1539 som
      // prins Eriks lärare; kyrkoordningen 1540 "författad av kyrkoministern Georg Norman", religionsrådet, prästvisitationer och kyrksilverinsamling.
      norman: { fraga: 'Vem är Georg Norman?', text: [
        'Georg Norman är en lärd tysk från Rügen. Han har studerat i Wittenberg hos Luther och Melanchthon, och han kom till Sverige med brev från dem båda för att bli lärare åt prins Erik.',
        'Nu är han kungens man över biskoparna och prästerna. Han har skrivit en ny ordning för kyrkan, och hans folk reser runt i stiften, ser efter prästerna och samlar in kyrkornas silver.'] },
      // SBL Nils Dacke (15765): enligt Gustav Vasa danskfödd från Blekinge; släkten "stor och ansedd och bosatt på såväl småländska som blekingska sidan av riksgränsen"; "typiska
      // gränsbor"; hösten 1536 dödade han och Jon Andersson ridfogden Inge Arvidsson i Södra Möre, fredlösa; nåd 1538 mot böter; kronobonde på Flaka; våren 1542 åter till skogen,
      // fogdemord, Dackefejden från juni 1542. Inget om utgången.
      dacke: { fraga: 'Vem är Nils Dacke?', text: [
        'Nils Dacke är en gränsbo från Möre i sydöstra Småland. Hans släkt är stor och ansedd och bor på båda sidor om gränsen mot Blekinge, som hör till Danmark.',
        'För några år sedan dödade han och en kamrat en av kungens fogdar och blev fredlösa. Sedan fick de nåd mot böter, och Dacke blev kronobonde vid gränsen.',
        'Förra våren gick han till skogs igen. Hans män har dödat kungens fogdar, och bönderna har slutit upp bakom honom.'] },
      // SBL Gustav I: kanslern var under hela upproret utomlands, slöt 1542 förbund med Frankrike, våren 1543 värvade han stora ryttarskaror i Nordtyskland; "G ville emellertid inte
      // öppet engagera sig i storkriget, och de många värvade krigarna ville han ej efter Dackefejdens slut betala"; "lät han stora knektskaror övergå i fransk tjänst"; Pyhy i
      // livslångt fängelse; "Lokalt rekryterade sv knektar gav G stöd mot nya uppror".
      knektar: { fraga: 'Varför vill kungen inte ha fler hyrda knektar?', text: [
        'Medan Dacke gjorde uppror var kanslern Conrad von Pyhy utomlands. Han slöt förbund med Frankrike och värvade stora skaror ryttare i Nordtyskland i kungens namn.',
        'Men kungen vill inte dras in i det stora kriget mot kejsaren, och han vill inte betala alla de hyrda krigarna. Många av dem får gå i fransk tjänst i stället, och Pyhy sitter i fängelse.',
        'Nu vill kungen ha svenska knektar från rikets egna bygder i stället.'] },
      // sv. Wikipedia, Vadstena slott: under Vadstenas äldsta tider ingen försvarsborg, en enklare stadsmur på 1400-talet; byggt 1545 som försvarsanläggning "i syfte att skydda
      // Stockholm och riket från eventuella danska och småländska attacker"; platsen kallad Sanden; invånarna, mest hantverkare (kopparslagare, skinnare, smeder, skomakare,
      // skräddare), fick ersättningstomter och trähusen revs.
      vadstena: { fraga: 'Varför byggs ett slott i Vadstena?', text: [
        'Vadstena har aldrig haft någon borg till sitt skydd, bara en enkel stadsmur.',
        'Nu ska ett fäste byggas vid Vätterns strand, för att skydda Stockholm och riket mot anfall från Danmark och Småland.',
        'Slottet byggs i den del av staden som kallas Sanden. Hantverkarna som bor där, smeder, skomakare och skräddare, får nya tomter på andra håll, och deras trähus rivs.'] },
      // sv. Wikipedia, Avelsgård: stor gård där kronan eller en adelsman bedrev storskaligt jordbruk under jordägarens eller fogdens överinseende, i stället för att arrendera ut
      // mindre gårdar till landbor. SBL Gustav I: "Själv var G landets störste godsägare, som på sina avelsgårdar prövade jordbruksdrift i större enheter"; på 1540-talet ökade
      // statens inkomster i varor, "uppsamling i kronans varuhus och försäljning genom konungens köpmän".
      avelsgard: { fraga: 'Vad är en avelsgård?', text: [
        'På en avelsgård driver ägaren själv ett stort jordbruk, och en fogde leder arbetet. Annars delas jorden upp i små gårdar åt landbor, som betalar för att bruka den.',
        'Kungen är rikets störste jordägare, och på sina avelsgårdar prövar han att bruka jorden i större enheter.',
        'Kronan tar allt mer av sina inkomster i varor. De samlas i kronans förråd och säljs av kungens egna köpmän.'] },
      // sv. Wikipedia, Helsingfors: grundat 12 juni 1550 som rival till hansestaden Reval, vid en fors nära Vanda ås utlopp längst in i Gammelstadsviken; borgare från Borgå,
      // Ekenäs, Raumo och Ulvsby beordrades att flytta dit.
      helsingfors: { fraga: 'Vem ska bo i den nya staden?', text: [
        'Reval är en hansestad, och kungen vill att handeln går genom en stad i hans eget rike i stället.',
        'Den nya staden läggs vid en fors nära Vanda ås mynning, längst in i en vik.',
        'Borgare från Borgå, Ekenäs, Raumo och Ulvsby får order att flytta dit.'] },
      // SBL Gustav I: "G begav sig själv över till Finland. En av Jakob Bagge företagen flottaktion uppför Neva mot Nöteborg kombinerad med en framstöt även till lands ledde ej till
      // något resultat. Ryssarnas offensiv lyckades dock ej heller, och deras angrepp i jan 1556 mot Viborg och Nyslott ändades i flykt. Kriget pressade G mycket hårt. Han var
      // förgrymmad på livländarna, på sönerna Erik och Johan"; krigsutgifterna "fasansfullt höga". Fredsvillkoren sägs inte.
      ryskakriget: { fraga: 'Hur har kriget gått?', text: [
        'Jakob Bagge har seglat med flottan uppför Neva mot fästningen Nöteborg, och samtidigt har en här gått fram till lands. Det gav ingenting.',
        'Ryssarna har inte lyckats bättre. Deras anfall mot Viborg och Nyslott i januari förra året slutade med att de flydde.',
        'Kungen har själv varit i Finland under kriget. Det kostar fruktansvärt mycket, och han är vred på livländarna och på sina söner Erik och Johan.'] },
      // ---- byggnadernas Läs mer (rutan över korten) ----
      // Tillagt 2026-11-29 (Johannes: "en läs mer knapp också om man vill läsa om handeln som bedrivs"). Gäller förspelet och Gustavs värld (1512–1560).
      // en.wikipedia, Stockholm during the Middle Ages: Koggahamnen "were the merchants' large sea-going ships were moored"; exporten sköttes från Kornhamnstorg och
      // Järntorget; "trade was dominated by Germans"; i skattelängden 1460 "one third of the city's tax-paying population were Germans", "most originating from Lübeck,
      // Danzig, and Westphalia"; tyskarna "formed an elite in the city centred on ... Järntorget". en.wikipedia, History of Stockholm (1500-talet): "German merchants and
      // ships managed the export of Swedish primary products such as osmond iron, raw copper, and butter"; exporten ett sätt att få "salt, wine, and luxury goods";
      // "the most important export item being bar iron and the most important destination Lübeck"; "one of the best natural harbours of the era".
      // sv.wikipedia, Osmundjärn: en viktig svensk exportvara från 1200-talet till 1600-talet. sv.wikipedia, Hansan: Lübeck; Hansans storhetstid 1400-talet.
      handeln: { fraga: 'Vad handlar man med vid bryggorna?', text: [
        'Stockholm har en av de bästa hamnarna i Östersjön. Köpmännens stora havsgående skepp lägger till vid Koggahamnen, på stadens södra sida. Handeln sköts från torgen där, Järntorget och Kornhamnstorg.',
        'Ut ur riket går järn, koppar och smör. Järnet säljs i små stycken som kallas osmundar. Den viktigaste hamnen dit det går är Lübeck, den ledande staden i Hansan, förbundet av tyska handelsstäder.',
        'Tillbaka kommer det som inte finns i Sverige: salt, vin och dyra varor till herrarna.',
        'Handeln sköts till stor del av tyska köpmän på tyska skepp. Många av stadens borgare är tyskar. De flesta kommer från Lübeck, Danzig och Westfalen. De är stadens förnämsta borgare och håller till kring Järntorget.'] },
      // en.wikipedia, Disting: "an annual market which has been held in Uppsala, Sweden, since pre-historic times"; ursprungligen i slutet av februari eller början av mars,
      // enligt Snorre flyttad till kyndelsmäss; Snorre (Heimskringla): "thither came people from all parts of Svithjod"; "markets, and meetings for buying".
      disting: { fraga: 'Vad är Distingen?', text: [
        'Distingen är en marknad som har hållits i Uppsala varje år sedan förhistorisk tid. Från början låg den i slutet av februari eller i början av mars, och sedan flyttades den till kyndelsmäss i början av februari.',
        'Enligt Snorre Sturlasson kom folk dit från hela Svitjod, alltså Svealand. Där köper och säljer man, och där möts man.'] },
      // en.wikipedia, Falun Mine: brytningen började omkring år 1000 (osäkert) och pågick säkert 1080; första dokumentet 1288; stadgan 1347; "Free miners" med andelar
      // efter hur mycket de ägde i hyttorna; malmen rostades i öppna härdar och smältes tills "crude copper"; "Nobles and foreign merchants from Lübeck had taken over
      // from farmers"; "The merchants transported and sold the copper in Europe."
      hytta: { fraga: 'Hur blir malmen koppar?', text: [
        'Vid Kopparberget har man brutit malm i flera hundra år, kanske sedan omkring år 1000. Redan år 1347 fick gruvan en stadga om hur arbetet ska skötas.',
        'Malmen rostas först i öppna härdar och smälts sedan i hyttan. Det görs om och om igen tills det blir råkoppar.',
        'De fria bergsmännen har del i gruvan efter hur mycket de äger i hyttorna. Köpmän, många från Lübeck, för koppar ut och säljer den i Europa.'] },
      // en.wikipedia, Sala Silver Mine: "in continuous production from the 15th century"; tre storhetstider, "the main one in the early 16th century".
      silver: { fraga: 'Vad är Sala silvergruva?', text: [
        'I Sala bryts silvermalm sedan 1400-talet. Nu, i början av 1500-talet, ger gruvan mer än den någonsin har gjort. I hyttan smälts malmen till silver.'] },
      // en.wikipedia, Stortorget: rådstugan "once north of the square", påbuden lästes upp därifrån två gånger om året; (branden 1419 står bara där, inte på sv.wiki: utelämnas);
      // "Merchants, all burghers, dominated the assembly. The remaining citizens were entirely excluded from any influence"; "By 1400, the city had some 6,000 inhabitants".
      // (Wikipedia säger också att rådet hade lika många svenskar och tyskar, men inte när; det utelämnas.)
      radstugan: { fraga: 'Vad händer i rådstugan?', text: [
        'Rådstugan står vid Stortorget mitt i Stockholm.',
        'Här samlas stadens råd. Två gånger om året läses stadens påbud upp härifrån.',
        'Köpmännen, som alla är borgare, har störst makt i rådet.'] },
      // Britannica, Västerås: "a market centre and a bishopric by the beginning of the Middle Ages", "a major export harbour for iron and copper from the Bergslagen
      // mining region", "at the confluence of the Svartån River and Lake Mälar". Historiska museet, Järn- och kopparbrytning under medeltiden: "Iron was Sweden's most
      // important export during the Middle Ages"; masugnar kallade hyttor; bergslag; Bergslagen "from northern Uppland across southern Dalarna, Gästrikland, Västmanland, and Värmland".
      bergslagen: { fraga: 'Vad skeppas från Västerås?', text: [
        'Västerås ligger där Svartån rinner ut i Mälaren. Staden har varit marknadsplats och biskopssäte sedan länge.',
        'Härifrån skeppas järn och koppar från Bergslagen ut. Bergslagen sträcker sig från norra Uppland över södra Dalarna, Gästrikland, Västmanland och Värmland.',
        'Järnet är rikets viktigaste vara att sälja utomlands. Malmen smälts i hyttor, och kring gruvorna har man slutit sig samman i bergslag.'] },
      // en.wikipedia, Turku Castle: "a bastion and administrative center", under 1400-talet "a key fortification in the eastern regions of the Kalmar Union" (turunlinna.fi);
      // hövitsmännen "were selected from among commanders who enjoyed the ruler's confidence" och "collected taxes from the local population through their bailiffs".
      aboslott: { fraga: 'Vad är Åbo slott?', text: [
        'Åbo slott är Finlands stora fäste och platsen varifrån landet styrs.',
        'Slottets hövitsman är en man som härskaren litar på. Genom sina fogdar tar han upp skatten i landet runt omkring.'] },
      // Viborg i förspelet (1512, ersätter Åbo efter granskningen 2026-11-30). Slottets historia som viborgslott ovan (sv. Wikipedia, Viborgs slott, efter Nordisk familjebok),
      // men räknat från 1512: 1293 = drygt tvåhundra år, 1495 = sjutton år. SBL Sten Sture d.y. (34642): rådet gav Viborg och S:t Olofsborg åt Nils Bosson (Grip), en motståndare till Sten.
      // 2026-11-30 (Johannes: det som inte är med ska in i texterna). SBL 34642: S "fick dock betala ett högt pris för ämbetet"; "När valet kungjordes i Sthlm sades det
      // emellertid att det gjorts av rådet ensamt"; S erkände "rådets krav om att alla 'riksvårdande ärenden' skulle avgöras i rådet"; "S måste också erkänna kyrkans rätt
      // till fria val av sina ämbetsinnehavare" – Hemming Gadh vald 1500 men inte konfirmerad av påven, höll sig kvar som electus med stöd av Svante och S, nu valde
      // domkapitlet "sin kandidat: Hans Brask". Hemming Gadh ledde 1510 förhandlingarna med hanseaterna, där S var med, och "anses ha haft betydelse för S ända fram till
      // dess att han fördes till Danmark". Gadhs ålder och Brasks år utelämnas.
      valpriset: { fraga: 'Vad fick Sten Sture betala för att bli vald?', text: [
        'Sten Sture är vald till riksföreståndare, men det har kostat. Han har sagt att folket i riket måste få vara med och välja. Ändå kungörs det att rådet ensamt har valt honom.',
        'Han har också gått med på att alla viktiga frågor ska avgöras i rådet, och att kyrkan själv får välja sina biskopar.',
        'Det sista drabbar Hemming Gadh, en av Stens närmaste rådgivare. Han valdes till biskop i Linköping för länge sedan, men påven har aldrig godkänt honom. Svante Nilsson och Sten har hållit honom kvar. Nu väljer domkapitlet i Linköping sin egen man, Hans Brask.'] },
      viborgstod: { fraga: 'Varför vill Sten Sture ha Viborg?', text: [
        'Viborgs slott ligger på en holme längst in i Viborgska viken. Det byggdes av Torgils Knutsson, som styrde riket för drygt tvåhundra år sedan.',
        'Slottet är rikets främsta värn mot Ryssland, och länge har det varit rikets starkaste fästning näst Stockholm. För sjutton år sedan stormade ryssarna Viborg, men hövitsmannen Knut Posse slog tillbaka dem.',
        'Rådet har gett Viborg och Olofsborg åt Nils Bosson, en av Stens motståndare. Men Sten Sture vill ha slotten i händerna på män som håller dem åt honom.'] },
      // Carta marina 1539 (Johannes 2026-12-01: "ja till allt" om Holmedal och kartan). SBL Olaus Magnus (7681, Gunnar Broberg): f okt 1490 i Linköping; "sju års studier
      // i flera av Germaniens mest berömda städer"; brodern Johannes utsågs till ärkebiskop några månader efter att Gustav I 1523 gjort O till domprost i Strängnäs,
      // och O reste till Rom för att få valet stadfäst; Lübeck 1525, Danzig "under ca tio år" O:s fasta punkt, verksam "diplomatiskt för Gustav"; påven accepterade inte
      // Johannes; Gustav hotade att konfiskera brödernas tillgångar om de inte återvände, "ett hot som realiserades i början av 1530"; "Någon möjlighet att återvända utan
      // Gustavs stöd fanns inte"; 1518 gav Arcimboldus O uppdraget att resa i Norrland, "Denna resa, som fick stor betydelse för historieverket liksom för Carta marina",
      // längs kusten, Torneå midsommar 1519; "Från 1527 arbetade O på sin karta"; bosatte sig 1538 i Venedig; patriarken Hieronymus Quirinus "hjälpte till med de dryga
      // utgifterna för Carta marina", tryckt i Venedig 1539, "170 X 125 cm fördelat på nio kartblad", havsmonster. Inget om det som kommer senare (Rom, Historia 1555).
      // Holmedal: kartan själv (Wikimedia Commons, Carta_Marina.jpeg) har "HOLM DAL" vid bergen mellan Vermelandia och Norvegia; socken i Nordmarks härad (Ahlenius 1895 s. 294).
      cartamarina: { fraga: 'Vem har gjort kartan?', text: [
        'Olaus Magnus är född i Linköping och har studerat i flera tyska städer. Hans äldre bror Johannes valdes till ärkebiskop i Uppsala 1523.',
        'När påvens sändebud Arcimboldus var i riket fick Olaus resa åt honom i Norrland. Han for längs kusten ända upp till Torneå, och den resan har betytt mycket för kartan.',
        'Kungen gjorde honom till domprost i Strängnäs 1523. Sedan for Olaus till Rom för att få påven att godkänna Johannes som ärkebiskop. Efter det har han bott utomlands, i nästan tio år i Danzig, och skött uppdrag åt kungen.',
        'Men påven ville länge inte godkänna Johannes. Kungen krävde att bröderna skulle komma hem, och när de inte gjorde det tog han deras egendom i början av 1530. Nu bor de i Venedig, och utan kungens stöd kan de inte återvända.',
        'Sedan 1527 har Olaus arbetat på kartan, och patriarken i Venedig hjälper honom att betala den. Den är tryckt på nio blad och full av folk, djur och sjöodjur.',
        'Långt i väster, alldeles under bergen som skiljer riket från Norge, står namnet Holm dal. Det är Holmedal, en socken i Nordmarken.'] }
    },
    // Nyheter mellan stegen: visas som en egen berättelseruta efter stegets ruta (UI.klart). Nyckel = steget de kommer efter.
    // SBL Sten Sture d.y. (34642): kung Hans död 20 febr 1513, "S fick tidigt underrättelse om kungens död". SBL Kristian II (11768): hyllad som tronföljare i Danmark 1487
    // och Norge 1489, vald till dansk och norsk kung sommaren 1513 (därför "ska bli", inte "är"). SBL Svante Nilsson (34641): freden 1509, Hans eller Kristian som kung eller tribut.
    nyheter: {
      // Västergötland bränns efter Åsunden (Johannes 2026-11-30: "brände danskarna de städerna? om de gjorde det så vill jag ha med det i spelet").
      // sv. Wikipedia, Slaget på Åsundens is: "Detta innebar att vägen upp mot Mälardalen i princip stod öppen. Krumpens här brandskattade de västgötska socknarna och brände
      // Bogesund (nuvarande Ulricehamn), Falköping, Skövde och Skara." sv. Wikipedia, Skövde: "År 1520 ... En av de danska härarna drog genom Västergötland och brände ner
      // Skövde, Falköping, Skara och Bogesund (Ulricehamn)." sv. Wikipedia, Falköping: plundrades och brändes av danska trupper två gånger under 1500-talet. Brandskatt:
      // pengar som en här kräver av en bygd för att inte bränna den (sv. Wikipedia, Brandskattning); den gällde socknarna, städerna brändes. Ingen källa säger att städerna
      // vägrade betala, och inget om hur många hus som brann eller om döda: det sägs inte. Populär Historia 1/1994 ("Kamp om makt slutade i nederlag"): "Bogesund brändes ner,
      // också stadens arkiv blev lågornas rov"; "Enligt en samtida notis i Jönköpings rådhusarkiv brändes också Skara, Skövde och Falköping ner". sv. Wikipedia, Sten Sture den
      // yngres krig mot Danmark (Huldén 2008, s. 223): "Bogesund, Falköping, Skövde och Skara brändes". Ordningen och dagarna är inte kända.
      // Kontrollerat 2026-11-30: Bohusläns museum rapport 2006:43 s. 7 (Bogesund): "Staden brändes av danskarna både vid detta tillfälle och år 1566". S:t Olofs kyrkas
      // byggnadshistoria s. 9 (Falköping): "1520 och 1566 bränns staden av danskarna". RAÄ Medeltidsstaden 27 Falköping s. 8: "de tre stora bränderna 1520, 1566 och 1769".
      // RAÄ Medeltidsstaden 28 Skövde s. 10: "Delar av stadens bebyggelse har enligt skriftligt källmaterial brandhärjats åren 1520, 1566" (säger inte av vem). Skara har
      // bara Jönköpingsnotisen (Populär Historia) och Huldén; påståendet att Skara bara plundrades 1520 finns inte i källan det hänvisade till. Därför säger texten bara att
      // danskarna bränner Bogesund och Falköping och att Skövde och Skara brinner samma år (Johannes valde "Alla fyra, försiktig text" 2026-11-30).
      // brand: bränderna i varld.js BRANDER som kameran visar först, rutan kommer sedan, rutan kommer sedan (ui.js, varld.js _brander). Johannes valde detta 2026-11-30 ("Ruta och rök på kartan").
      sAsunden: { plats: 'Västergötland', ar: 'Vintern 1520', brand: 'vg1520', fd: 'brander1520',
        text: 'Kristians här drar vidare norrut och bränner Bogesund och Falköping. Samma år brinner också Skövde och Skara. Bönderna runt omkring måste betala för att slippa få sina gårdar brända.' },
      // sRiv: rutan "Stäket december 1517" är borttagen; det nya står på stegets kort (korta.js sRiv), Johannes valde "Ett kort med det nya" 2026-12-01.
      // Carta marina tryckt i Venedig 1539 (SBL Olaus Magnus 7681, källor vid amnen.cartamarina). Kommer efter steget pyhy (1538), före orebro (1540).
      pyhy: { plats: 'Venedig', ar: '1539', fd: 'cartamarina',
        text: 'I Venedig trycks en stor karta över Norden. Den är gjord av Olaus Magnus, en präst från Linköping som bor utomlands. På kartan finns riket med sina landskap, sjöar och socknar, ända bort till Holmedal vid gränsen mot Norge.' },
      // Freden med Ryssland (Johannes 2026-12-03: "Bara freden med ryssland"). Bergström 1943 s. 6: Stens sändebud slöt fred i Novgorod 9 maj 1513, 60 år.
      // Hjärne, De äldsta svensk-ryska legationsakterna (1884, Runeberg hhsvery/0003): utkast till "Sten Sture den yngres sändebuds ratifikationsbref af år 1513
      // å fredstraktaten af år 1510". Diplomatarium Fennicum 5645 (30 mars 1513): sändebud avfärdade till Ryssland. Dag, ort och längd står bara hos Bergström,
      // därför säger rutan bara det alla tre håller med om: våren 1513, sändebuden i Ryssland, freden från 1510 bekräftas. Inget samband med Viborgsresan 1512.
      sAbo: { plats: 'Danmark', ar: 'Februari 1513', fd: 'kristian1513',
        text: 'Ett bud kommer från Danmark: kung Hans är död. Hans son Kristian har länge varit hyllad som tronföljare, och nu ska han bli kung i Danmark och Norge. Enligt freden 1509 ska Sverige ta Kristian till kung, eller betala skatt till Danmark varje år.',
        sedan: { plats: 'Ryssland', ar: 'Våren 1513', text: 'Sten Stures sändebud har rest till Ryssland. Där bekräftar de freden som Sverige och Ryssland slöt år 1510.' } }
    },
    // stegets id -> rutorna som hör till steget, i den ordning de visas
    ort: { abo: { 1: 'finland' }, viborg: { 0: 'viborgstod' }, nykoping: { 0: 'stenshar' }, mora: { 1: 'dalkarlar' }, rattvik: { 1: 'dalkarlar' }, leksand: { 1: 'dalkarlar' } },          // orter som ger män: Läs mer om vad de ger härskaren, per värld (ui.js _ortLas). Övriga visar ortens fakta.
    eg: { bonder: 'radet', slotten: 'slotten', krigsfolk: 'knektar', forvaltning: 'pyhy', bergsbruk: 'salasilver' },          // kungens egenskaper med Läs mer: ämnet från steget där egenskapen kommer (ui.js)
    hus: { bryggor: 'handeln', bryggor1: 'handeln', disting: 'disting', disting1: 'disting', hytta: 'hytta', silverhytta: 'silver', myntet: 'klipping', radstugaN: 'radstugan', vhamn: 'bergslagen', vhamn1: 'bergslagen', gavleHamn: 'gavle', garnison: 'viborgstod', garnison1: 'aboslott' },          // byggnader med Läs mer i rutan över kortet (ui.js husKort)
    steg: {
      sVasteras: ['svante', 'unionen', 'slotten'], sAllmoge: ['eriktrolle', 'radet'], sNykoping: ['stenkristiernsson', 'hansdod'], sStaket: ['staket'], sVadla: ['vadla1517', 'kristian'],
      sAbo: ['valpriset', 'viborgstod'], sRiv: ['anklagelsen'], sBrannkyrka: ['kristian1518', 'stenshar'], sTegel: ['staketborg', 'arcimboldus'], sAsunden: ['asunden1520', 'bannet'], sUppsala: ['uppsala1520', 'herrarna'], sStockholm: ['stockholm1520', 'kristina'],
      budRattvik: ['gustav'], vadstena: ['riksforestandare'], lubeck: ['lubeck'], blockad: ['stockholm1522', 'norby'], kalmar: ['kalmar1523', 'kristianfall'], strangnas: ['kungaval'], finland: ['fleming', 'finland'], malmo: ['skane'], betala1: ['skulden'], dal1: ['dalarna'], nt: ['nyalaran'], riksdag: ['kyrkan'], tuna: ['tuna1528', 'daljunkern'], klockor: ['klockorna'],
      kopparberget2: ['dalarna2'], grevefejden: ['bornholm1535', 'grevefejden'], pyhy: ['pyhy'],
      orebro: ['arvrike'], arv: ['arvlag'], kisa: ['kisa1542', 'smaland'], viborg: ['viborgslott', 'ryssland'], hertigar: ['hertigar'], farval: ['testamentet'],
      budLeksand: ['dalkarlar'], kopparberget: ['falun1521', 'bergsman'], gavle: ['gavle'], hedemora: ['klipping'], brunnback: ['brunnback1521', 'slagheck'], vasteras: ['vasteras1521', 'didrik'], uppsala: ['uppsala1521', 'uppsala'], brunkeberg: ['stockholm1521', 'trolle'],
      stegeborg: ['melen'], slotten: ['kriget'], intag: ['belagring'], mariefred: ['kartusianer'], kroning: ['kroningen'], vastgota: ['vastgota'], kravelen: ['flottan'], sala: ['salasilver'],
      gripsholm: ['gripsholm'], bibeln: ['bibeln'], kyrksilver: ['norman'], virserum: ['virserum1543', 'dacke'], fotfolk: ['knektar'], vadstenaslott: ['vadstena'], gardar: ['avelsgard'], helsingfors: ['helsingfors'], novgorod: ['ryskakriget']
    }
  };
})();
