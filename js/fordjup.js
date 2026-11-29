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
        'Rådet är rikets mäktigaste herrar och biskopar. En stor del av dem har slutit förbund: de vill hålla avtalet med Danmarks kung Hans, och de vill själva bestämma vem som ska styra riket.',
        'Sten Sture säger att det inte är rådet ensamt som ska välja. Folket i riket måste också få ett ord med i laget.',
        'Som sin far söker han stöd hos bönderna och borgarna, och hos fogdarna och häradshövdingarna som har lovat honom trohet.'] },
      // SBL Sten Sture d.y. (34642): Jakob Ulvsson avträdde till förmån för Gustav Trolle; frågan om Stäkets län var kronans eller kyrkans; Trolle utverkade i Rom bullor
      // om kyrkans äganderätt och rätt att hålla väpnade knektar, och vigdes där; S belade länet med kvarstad; Trolle kallade det "ett rov från kyrkan" och ställde som villkor
      // för en trohetsförsäkran att S erkände kyrkans äganderätt.
      staket: { fraga: 'Vad gäller striden om Stäket?', text: [
        'Den gamle ärkebiskopen Jakob Ulvsson har lämnat sitt ämbete till Gustav Trolle. Ärkebiskoparna har haft borgen Stäket och länet runt den. Men är länet kyrkans, eller är det rikets?',
        'Gustav Trolle har varit i Rom och blivit vigd där. Påven har gett honom brev på att Stäket är kyrkans, och rätt att hålla egna knektar.',
        'Sten Sture har lagt beslag på länet tills saken är avgjord. Ärkebiskopen kallar det ett rov från kyrkan, och han vill inte svära Sten trohet förrän Stäket erkänns som kyrkans.'] },
      // SBL Sten Sture d.y. (34642): kung Hans dog 20 febr 1513; i recessen i Malmö 1513 kallas Kristian "utvald konung till Sverige"; vid rådsmötet i Södertälje 1516
      // kallades han inte längre utvald kung till Sverige. data.js: Kristian vill ha riket tillbaka i unionen med sig själv som kung; danskarna undsätter ärkebiskopen.
      kristian: { fraga: 'Varför lägger sig Kristian II i?', text: [
        'Kristian II är kung i Danmark och Norge sedan hans far kung Hans dog 1513. Han vill att Sverige ska tillbaka i unionen, med honom som kung.',
        'I fredsavtalet i Malmö 1513 kallades Kristian Sveriges utvalde kung. Men sedan förra året kallar rådet honom inte längre så.',
        'Ärkebiskopen och hans far Erik Trolle har förhandlat med honom i hemlighet.'] },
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
      stenshar: { fraga: 'Vem slåss för Sten Sture?', text: [
        'Sten Sture har inte pengar att hyra utländska knektar. Herrarna som har slotten och länen får behålla mycket av inkomsterna, och bygder som är viktiga för honom, som Dalarna, har fått skatten efterskänkt.',
        'I stället gör han som Sturarna före honom: en mindre skara tränade knektar slåss tillsammans med bönder som kallas samman när fienden kommer.',
        'Så försvarades Stockholm mot danskarna förra året.'] },
      // sv. Wikipedia, Almarestäkets borg: vid vattenleden mellan Stockholm och Uppsala; "ständig dragkamp mellan kungen och kyrkan om vem som fick styra över borgen";
      // nedbränd natten till 11 nov 1434 på order av Erik av Pommern och Hans Kröpelin för att Engelbrekts trupper inte skulle erövra den (Karlskrönikan); 1440 fick
      // ärkebiskop Nils Ragvaldsson bygga en ny borg, färdig omkring tio år senare; teglet fraktat till Stockholm 1519. Borgens ålder (källan säger både 1100- och 1300-tal) utelämnas.
      staketborg: { fraga: 'Varför är Stäket så viktigt?', text: [
        'Stäket ligger vid ett smalt sund i Mälaren, där vattenvägen mellan Stockholm och Uppsala går fram. Den som har borgen kan stänga leden.',
        'Länge har kungar och kyrka dragits om vem som ska ha den. När Engelbrekts här drog fram brände kungens män den gamla borgen, så att Engelbrekt inte skulle få den.',
        'Sedan fick ärkebiskop Nils Ragvaldsson lov att bygga en ny. Det är den borgens tegel som nu förs till Stockholm.'] },
      // SBL Sten Sture d.y. (34642): inför 1517 hade Kristian fått ärkebiskop Birger i Lund att bannlysa S, "något S satt sig över"; Gustav Trolles klagoskrift till påven;
      // ärkebiskop Birger och biskop Lage Urne "lyste bann över S och en skara av hans anhängare samt belade Sverige med interdikt. Det gav Kristian ett starkt moraliskt
      // stöd"; Kristian "hade värvat vältränade knektar i Nordtyskland och skapat en imponerande invasionsarmé". sv. Wikipedia, Bannlysning och Interdikt.
      bannet: { fraga: 'Vad betyder det att vara bannlyst?', text: [
        'Den som är bannlyst är utesluten ur kyrkans gemenskap. Ett interdikt är ännu mer: kyrkan förbjuder gudstjänster och sakrament i ett helt land.',
        'Gustav Trolle har klagat hos påven. På påvens uppdrag har ärkebiskopen i Lund och en dansk biskop lyst bann över Sten Sture och många av hans män, och hela Sverige har lagts under interdikt.',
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
        'Blir bröderna osams ska några av rikets främsta män döma mellan dem, och ingen får vända sig till främmande furstar.'] }
    },
    // stegets id -> rutorna som hör till steget, i den ordning de visas
    steg: {
      sVasteras: ['unionen'], sAllmoge: ['radet'], sStaket: ['staket'], sVadla: ['kristian'],
      sAbo: ['slotten'], sRiv: ['anklagelsen'], sBrannkyrka: ['stenshar'], sTegel: ['staketborg'], sAsunden: ['bannet'], sUppsala: ['herrarna'], sStockholm: ['kristina'],
      budRattvik: ['dalkarlar'], vadstena: ['riksforestandare'], lubeck: ['lubeck'], blockad: ['norby'], kalmar: ['kristianfall'], strangnas: ['kungaval'], finland: ['finland'], malmo: ['skane'], betala1: ['skulden'], dal1: ['dalarna'], nt: ['nyalaran'], riksdag: ['kyrkan'], tuna: ['daljunkern'], klockor: ['klockorna'],
      kopparberget2: ['dalarna2'], grevefejden: ['grevefejden'], pyhy: ['pyhy'],
      orebro: ['arvrike'], arv: ['arvlag'], kisa: ['smaland'], viborg: ['ryssland'], hertigar: ['hertigar'], farval: ['testamentet']
    }
  };
})();
