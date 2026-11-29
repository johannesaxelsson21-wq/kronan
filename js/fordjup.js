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
      // ---- Gustav Vasa ----
      // SBL: Kristians planer att slå ut tyskarna ur den nordiska marknaden med holländarna som främsta handelspartner; Lübecks hjälp från sommaren 1522
      // "till en början endast genom ett privat lybskt konsortium", mot skuldförbindelser och löfte om stora handelsprivilegier.
      lubeck: { fraga: 'Varför hjälper Lübeck Gustav?', text: [
        'Lübeck är den ledande staden i Hansan, förbundet av tyska handelsstäder kring Östersjön. Dess köpmän sköter en stor del av handeln i Norden.',
        'Kristian II vill slå ut de tyska köpmännen och göra holländarna till Nordens främsta handelspartner. Därför är han Lübecks fiende.',
        'En grupp köpmän i Lübeck är beredd att skaffa Gustav skepp, knektar och krigsförråd. Han ska betala längre fram, och han lovar staden stora rättigheter i handeln.'] },
      // SBL: Kristian flydde 13 april 1523; Fredrik nyvald dansk kung med hela Danmarks adel; "Säkert är att den nye danske kungens unionsplaner aktualiserade
      // kungavalet, likaså att lybeckarna önskade det och verkade pådrivande"; valet pekade på G "som ju stod som befrielsekampens segrare".
      kungaval: { fraga: 'Varför ska Sverige välja en kung nu?', text: [
        'Kristian II har flytt, och i Danmark har adeln gjort hans farbror Fredrik till kung. Fredrik vill ha tillbaka Sverige i unionen med Danmark.',
        'Har Sverige en egen kung blir det svårt för honom. Lübecks sändebud är med i Strängnäs, och Lübeck vill också att Sverige får en kung.',
        'Den som har lett kriget mot Kristian är Gustav.'] },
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
      lubeck: ['lubeck'], strangnas: ['kungaval'], betala1: ['skulden'], dal1: ['dalarna'], riksdag: ['kyrkan'], tuna: ['daljunkern'], klockor: ['klockorna'],
      kopparberget2: ['dalarna2'], grevefejden: ['grevefejden'], pyhy: ['pyhy'],
      orebro: ['arvrike'], arv: ['arvlag'], kisa: ['smaland'], hertigar: ['hertigar'], farval: ['testamentet']
    }
  };
})();
