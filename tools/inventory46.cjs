'use strict';
// Reproduce the baseline independently of current source offsets. Each source
// span has a single owner. The first matching call site owns a shared helper.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(path.resolve(__dirname,'../outputs/Stargate-Command-v4.5.html'),'utf8');
const parts=Array.from(source.matchAll(/<script>\n([\s\S]*?)\n<\/script>/g),m=>m[1]);
const names='clock core gpu deck industry room ring fluid camera audio surface post renderer probes irradiance baked operations passage views4 facility iris vapour tour main'.split(' ');
if(parts.length!==names.length)throw Error('Use the archived 4.5 page, commit 297a269.');
const spans=new Map(), families=[], warnings={};
function register(line){
 const [id,span,qty,zone,prio,asset,geo,finish,task,ref]=line.split('|');
 if(!ref)throw Error('Incomplete row '+id);
 const f={id,span,qty,zone,prio,asset,geo,finish,task,ref,tri:0,materials:new Set(),count:0,freq:{}};
 families.push(f);
 for(const segment of span.split(',')){
   const [file,run]=segment.split(':'),[a,b=a]=run.split('-').map(Number);
   for(let j=a;j<=b;j++){
    const slot=file+':'+j;if(!spans.has(slot))spans.set(slot,f);
   }
 }
}
function inspect(m,frames){
 const keys=Array.from(frames.matchAll(/(?:^|[\s(])([a-z]+)\.js:(\d+):\d+/gm),k=>k[1]+':'+k[2]);
 const key=keys.find(k=>spans.has(k)),f=spans.get(key);
 if(!f){const k=keys.find(k=>!k.startsWith('core:'));warnings[k]=(warnings[k]||0)+1;return}
 f.tri+=(m.geometry.index?.array.length??m.geometry.attributes.position.count)/3;
 f.materials.add(m.material);f.count++;
 f.freq[key]=(f.freq[key]||0)+1;
}
const stub=new Proxy({}, {get(){return ()=>stub}});
const ctx=vm.createContext({document:{createElement(){return {getContext(){return stub}}}},inspect});
function measure(){
 vm.runInContext('Error.stackTraceLimit=20',ctx);
 for(const n of ['clock','core','industry','room','deck','ring','operations','facility','passage','iris']){
   const s=parts[names.indexOf(n)].replace('this.isMesh=true','this.isMesh=true;inspect(this,new Error().stack)');
   vm.runInContext(s,ctx,{filename:n+'.js'});
 }
 vm.runInContext('let root=new Group();makeRoom(root);makeDeck(root);makeFacility(root);makeRing(root);makePalm(root);makeIris(root);',ctx);
 for(const f of families)if(process.argv.includes('--trace'))console.log(f.id,f.tri,f.materials.size,Object.entries(f.freq).slice(0,3).map(([k,v])=>k.split(':')[1]+'x'+v).join(' '));
 if(Object.keys(warnings).length)console.log('Unassigned mesh calls',warnings);
}

const dataset=`R01|room:1205-1333|22|R/B|S0|CRT met beeldbuis|bol glas, taps karkas|ABS, fosfor|Diepe achterkant mist contrast. Netsnoer, grille, typeplaat en regelaars splitsen|CRT
R02|room:1441-1454|5|R|S0|CRT-voet|schijf, twee oren|warm ABS|Stelwrijving en zool ontbreken. Scharnier en pads maken|CRT
R03|room:1456-1472|10|R|S1|Signaal- en netsnoer|stift, snoer, tule|rubber, staal|Stekker en kabel verspringen. Afstemmen op echte contactmaten en mantel|CRT
R04|operations:44-173,room:1388-1390|6|R|S0|Werktoetsenbord|losse toetsen, bodem|legenda-atlas|Profiel te vlak. Rijhoogte, holling en steunen modelleren|PC
R05|room:1507-1512|5|R|A1|Toetsenbordsnoer|doorvoer, ribben|grafiet|Rechte aanzet. Soepele buiging en aparte krimpkous geven|PC
R06|room:1515-1528|5|R|S0|Balmuis|mantel, twee toetsen|ABS, glijders|Knoppen liggen los. Deksel uitsnijden met middennaad en kabelnek|PC
R07|room:1513-1514|5|R|A0|Muismat|snijvlak|rubber|Textiel en rand ontbreken. Gelaagd rond profiel maken|PC
R08|room:1395-1440|2|R|S1|Computer onder bureau|bedrijfslades, kabels|stalen mantel|Achterzijde te vlak. Zetwerk, ventilator en kaartsloten onderscheiden|PC
R09|room:1474-1506|4|R|S0|Hulptoetsenblok|12 knoppen, drie lampen|email, opdruk|Geen toetsgeleiders. Toetskommen en opschriften afstemmen|REG
R10|operations:469-541|1|R|S0|Adresconsole|schuine kap, CRT|beeldkaart, lak|Onduidelijke deling. Binnenkader, ondernaad en glans glas toevoegen|REG
R11|operations:542-565|1|R|S0|Adresconsole toetsstrip|druktoetsen, rail|kleurlak|Dunne indicaties. Lichtleiders en toetsgeleiders|REG
R12|operations:566-579|1|R|A1|Consolekabelboom|bundel en tule|rubber|Aansluitingen weinig leesbaar. Gescheiden signaal en net|REG
R13|iris:219-600|1|R|S0|Iris-handscanner|hellende wangen, sensor|statuslicht|Sensor oogt als vlak. Glaskant, dichtingsprofiel, schroefkop en tekst|REG
R14|operations:580-608|1|R|S0|Zwanenhalsmicrofoon|bewegingsboog, ribben|lak en staal|Capsule oogt dicht. Binnenrooster en schakelaar detailleren|REG
R15|operations:609-618|1|R|B2|Digitale klok|wandbeugel|cijferkaart|Kast leest als lijst. Bezel en aansluitdoos toevoegen|REG
R16|room:2129-2173|1|R|S0|Rode telefoon|voet, belhuis, toetsen|rode kunststof|Montagelaag ontbreekt. Schuine schaal, onderbak, contactprofielen|TEL
R17|room:2174-2200|1|R|S0|Telefoonhoorn|langsprofiel, steunen|gelakte greep|Rasters te vlak. Gescheiden kapsels, gripnaad en drukhaak|TEL
R18|room:2201-2211|1|R|S0|Spiraalsnoer|getransporteerde helix|donkere mantel|Windingen uniform. Variabele spoed, eindstukken en trekklem|TEL
R19|room:2104-2128|1|R|A0|Headset met houder|dubbele band, microfoon|kunststof|Oorkussen mist diepte. Naad, versteljuk en plofkap|TEL
R20|room:2051-2092|3|R|A0|Logblokken|gestapelde vellen|kaartdruk|Rechte randen. Papierkrul en scheiding bij klem|K
R21|room:2093-2103|2|R|A0|Mok|holle wand en oor|glazuur|Aansluitvlak en voet weinig afleesbaar. Standring en binnenlip|K
R22|room:2212-2223|1|R|B1|Documenthouder|vier omslagen|bedrukte ruggen|Pak oogt massief. Papierkaternen scheiden|K
R23|operations:785-818|1|R|A0|Klembord|klem en kaart|papier|Clip mist veer. Omgezette lip en vouwrand|K
R24|operations:819-850|1|R|B0|Potlood|schacht|lak|Punt en beslag onderscheiden. Kern en felsrand|K
R25|room:2025-2048|1|R|A0|Werkbank|vijf velden, steunwanden|laminaat|Rand te uniform. Stootlijst en kabelbeheer|K
R26|operations:763-784|4|R|A1|Ladeblokken|drie fronten|grijze coating|Greep vlak. Verzonken kom, slot en aanslag|K
R27|room:1037-1134|13|R/B|A0|Draaistoelen|3 lage, 10 hoge ruggen|stof en kunstleer|Onderstel te eenvoudig. Gasveer, verstelhendel en rolvorken|K
R28|room:1971-1985|1|R|A1|Hoge werkkruk|voetlus, lift|vinyl|Ring zweeft optisch. Lassteunen, stelmoer en voetkap|K
R29|room:1628-1680|6|R|A1|Apparatuurrack|staanders, lades|poederlak|Gatenritme ontbreekt. Montageprofiel en kabelogen|RACK
R30|room:1592-1627|98|R|S1|Rackinstrumenten|oren, reliëfknoppen|acht panelen|Meters vlak. Verschillende frontdieptes, wartels en fanrooster|RACK
R31|room:1960-1965|1|R|A1|Uittrekconsole|werkplaat en toetsen|bedrukte toetsen|Zijgeleiders te kaal. Rail, vergrendeling en stootrand|RACK
R32|room:1966-1970|1|R|A1|Rackhoorn|haken, snoer|donkere kunststof|Rechte greep. Microfoonkapsel en veercontact|TEL
R33|room:1887-1901|1|R|A1|Mobiele monitorwagen|drie niveaus|staal|Onderkant mist contrast. Wielgaffel en plintrand|K
R34|room:1902-1943|5|R|B2|Opschorting repetitieschermen|beugels, trekstangen|lak en staal|Ophanging weinig mechanisch. Klembeugels en kabelhouder|CRT
R35|room:1986-2001|2|R|B1|Zijmeubels beeldschermen|stellingen|platen|Schermen lezen als blok. Zijpanelen met losse borglippen|K
R36|room:2002-2017|1|R|B1|Theemeubel|tafel, ketel, twee kopjes|email|Silhouet kaal. Deksel, toevoer, schakelaar en oren|K
R37|room:2018-2024|1|R|A1|Brandblusser regie|cilinder, strepen|rode lak|Hendel en slang te simpel. Afsluiter, beugel en instructievlak|BL
R38|room:1817-1880|1|R|A1|Kaartglas|gescheiden lagen|glas en druk|Rand zweeft optisch. Afstandhouders en penbevestiging|REG
R39|room:1881-1885|1|R|B2|Alarmniveaubord|lijst|transparante opdruk|Kast mist retourhoek. Legende achter diffusor zetten|REG
R40|operations:680-709|1|R|A1|Verdeler wenteltrap|automaten, scharnieren|metaal|As en drukwerk missen. Scharnierpennen en groepnummers|EL
R41|operations:710-719|2|R|B1|Kolomindicators|signaalbakken|gemonteerde kap|Dichte eenheid. Lens, wartel en onderhoudsnaad|EL
R42|operations:652-679|1|R|B2|Oostwand techniek|lampen, leidingen|lak|Geen zichtbare opvang. Leidingklemmen en inspectiepanelen|EL
R43|operations:731-747|1|R|B2|Plafondladder regie|sporten, bundels|verzinkt|Strak ritme. Bindbanden en ophangstangen|EL
R44|operations:756-762|2|R|B2|Luchtretour|lamellen|poederlak|Weinig contrast. Uitneembaar raam en sluitingen|HV
R45|room:2431-2447,operations:720-730,operations:748-755|1|R|B1|Wenteltrap|39 treden en afzetting|staal|Mastkraag eenvoudig. Tredesteunen en einddoppen|K
R46|room:1764-1798|2|R|B2|Trappen bovenverdieping|11 treden per vlucht|geverfde profielen|Treden kaal. Antisliprand en staanderplaat|K
R47|room:1733-1758|1|R|C3|Afgesloten werkplaats|bureau en installaties|staal|Achter glas. Alleen silhouet bewaken|REG
B01|room:2232-2293|1|B|B3|Vergadertafel|achthoek en voet|lak en inleg|Rand schematisch. Kopse verbinding en sokkel|K
B02|room:2294-2337|1|B|C3|Scheiding met medaillon|letters in reliëf|brons en glas|Oplegging vlak. Afstandshouders beoordelen|K
B03|room:2338-2379|2|B|C3|Vlag op standaard|geplooid doek|bedrukte stof|Zoom ontbreekt. Omgeslagen rand en bevestiging|K
B04|room:2380-2397|1|B|C3|Presentatiemeubel|schuin blad, kast|lak|Dichte deuren. Grepen en raamnaden|K
B05|room:2398-2413|1|B|C3|Leeslamp met dossier|scharnierarm|staal en papier|Armspanning onduidelijk. Draaipunten en snoer|K
B06|room:2414-2430|1|B|C3|Wandlamp en vensterbank|koof|diffusor|Beugel kaal. Eindkappen controleren|EL
P01|passage:281-318,passage:265-280|11|P|A1|Tunnelspanten|rib, schoren, ankerplaat|staal|Kleine lasvoet. Onderlegplaat en lasnaad|H
P02|passage:258,passage:319-325|2|P|A1|Tunnelbekleding|gebogen schil|beton|Doorlopende huid. Plaatselijke stortnaad|H
P03|passage:330-358|5|P|B1|Overgangsportalen|koker en drukplaat|poederlak|Hoeken uniform. Sluitprofiel en ankers|H
P04|passage:360-385|6|P|A1|Traptreden hoofdgang|neus en ophanging|rubber en staal|Randcontrast laag. Vervangbare antislipstrook|H
P05|passage:386-428|2|P|A1|Trapleuningen|staander en muursteun|coating|Kunststofmof ontbreekt. Wandplaat en dop|H
P06|passage:429-452|5|P|A1|Routebanden|versteksegment|vloerverf|Slijtage uniform. Remspoor rond de bocht|H
P07|passage:453-471|12|P|A2|Gangarmatuur|twee buizen, bak|emissie|Witte stroken. Eindvoeten, reflector en sluitclips|EL
P08|passage:472-478|7|P|B1|Beschermkorflamp|spijlen|gekleurd glas|Dichte randen. Los glas en schroefkop|EL
P09|passage:479-495|10|P|B1|Gebogen voetlicht|omhulsel, strips|lichtglas|Contact met wand vlak. Afdichtband en klem|EL
P10|passage:186-197,passage:496-504|1|P|A2|Wegwijzers|hangende panelen|tekstkaart|Dunne rand. Ophangbeugel en eindstrip|H
P11|passage:505-547|1|P|A1|Liftdeur|twee bladen, dorpel|blauw staal|Onleesbare kieren. Aanslag en geleideschoen|H
P12|passage:548-555|1|P|A0|Liftoproep|knop en plaat|indicator|Ondiepe knop. Perforatie, pijl en randbus|EL
P13|passage:556-587|4|P|A1|Lastscheiders|plaatkast op montageoren|lak|Hendel kaal. Vergrendelbaar zadel en standen|EL
P14|passage:588-604|2|P|B1|Zekeringhouders|drager en leidingen|donkere kunststof|Vlak deksel. Steen en klemnummers|EL
P15|passage:605-616|2|P|B1|Onderdoorvoer|aftakking en bocht|staal|Eindpunt kaal. Wartel en beschermmantel|EL
P16|passage:617-654|5|P|A2|Hoofdleidingen|gebogen profielen|kleurcoating|Herhaalde naden. Individuele mofringen|HV
P17|passage:655-692|7|P|B2|Ophangjukken|koppelschoenen|verzinkt|Draadstang glad. Moeren en wartels|HV
P18|passage:693-702|2|P|B2|Dwarsvoeding|geklipte banen|metaal|Buitenradius dun. Beschermhuls en geleiding|EL
P19|passage:713-727|2|P|A0|Manometer|ophanging en schaal|glas en inkt|Schaal mist bereik. Aparte wijzer en schaaltekst|HV
P20|passage:703-712,passage:728-770|4|P|A1|Kleppenstation|flenzen en klepstelen|kleurmetaal|Leidingfunctie onzeker. Spindel, handwiel en identificatie|HV
P21|passage:771-799|8|P|A1|Regelkasten|scharnier en slot|lak en sticker|Uniform front. Deurretour, slotbus en ventilatie|EL
P22|passage:809-837|3|P|A2|Kabelbanen|ladder met kabelbundel|staal|Kabeluiteinden dun. Wartelblokken en bochtsteunen|EL
P23|passage:842-863|2|P|A0|Wandtelefoon|kast en hoorn|kunststof|Hoorn generiek. Veerhaak, roosters en snoer|TEL
P24|passage:864-883|2|P|A1|Gangblusser|vat en handgreep|poederlak|Afsluiter te vlak. Manometer en slangtule|BL
P25|passage:884-893|5|P|B1|Stijgbuizen|doorvoeren|kleurmetaal|Effen buis. Ringklem en wandplaat|HV
P26|passage:900-930|1|P|A1|Afzuiger|zeven bladen, korf|staal en lak|Kern kaal. Naaf, motorplaat en aansluitdoos|HV
P27|passage:931-965|2|P|B1|Trapgoot|wandprofielen|staal|Bovenrand vlak. Rooster en eindkap|EL
P28|facility:83-280|2|P|A1|Schuifdeurmechanisme|rail en schuifzak|metaal, rubber|Bevestiging verborgen. Dorpel en wagen detailleren|H
P29|industry:418-450|4|P|S0|Badgelezer|doos en bedieningsvlak|licht en kunststof|Sleuf en lamp te vlak. Inzet en statusiconen|EL
P30|industry:349-417,industry:451-545|3|P|A1|Deursets inclusief noodzijde|gestanst blad|lak|Dorpel vlak. Lip en versleten loopvlak|H
P31|passage:198-239|1|P|B1|Gangvloeren en wanden|hal, vloer, dak|beton|Schaal goed. Technische aansluitingen bij wand bewaken|H
G01|room:187-203|20|G|B2|Bekistingsvelden|panelen en doppen|stortbeton|Vlekken herhalen. Variatie per stort|G
G02|room:204-212|2|G|B2|Wandrooster|lamellen|staal|Kader zonder sluiting. Snelsluitingen|HV
G03|room:213-227|10|G/R|B2|Lichtbalken|ligger met buis|lichtglas|Voetcontact vaag. Beugels en drukclips|EL
G04|room:228-239|2|G|B2|Rood alarmlicht|geribde lens|rood glas|Lenshouder vlak. Schroeven en pakking|EL
G05|room:636-647|1|G|A1|Alarmbel|gong, stift en drukknop|lak en staal|Slagarm ontbreekt. Kapmoer en bedieningsring|EL
G06|room:253-276|4|G|B2|Servicekolommen|kanalen, klemmen|donker metaal|Klemmen identiek. Sleuf en vulplaat|G
G07|room:282-288|29|G|B2|Lasdoos|wandblok|lak|Dichte voet. Wartels, deksel en drukwerk|EL
G08|room:312-322|1|G|B3|Achterlicht|kap met rooster|amber|Ophanging dun. Aansluitpijp en eindkap|EL
G09|room:733-747|1|G|A1|Noodscheider|hendel, kast, buizen|lak|Beschermplaat vlak. Hendelsleuf en vergrendeling|EL
G10|room:448-481|4|G|A1|Condensatorvat|rondprofiel|porselein, staal|Bovenkap homogeen. Klembanden en aansluitmoer|HV
G11|room:493-540|2|G|A1|Schakelpaneel|kast en meters|metaal en inkt|Front ondiep. Schakelaar en instrumentrand|EL
G12|room:541-559|2|G|B3|Projector|gekantelde kap|glas en staal|Glas vlak. Reflector en vergrendeling|EL
G13|room:566-581|2|G|B2|Pilaster|verjongende steun|beton|Oplegging vlak. Sleutelplaat controleren|G
G14|room:582-594|6|G|B2|Servicelamp|wanddoos|lak|Achteraansluiting vaag. Wartel en glasrand|EL
G15|room:765-876|2|G|A2|Observatievenster|drie ruiten per niveau|glas en beton|Raamveren kaal. Kitvoeg en stelprofiel|REG
G16|industry:108-174|1|G|A1|Blusinstallatie|fles, voet en slang|geverfd staal|Klep onduidelijk. Hendel, krimpbus en band|BL
G17|industry:175-227,industry:294-346|4|G|S0|Staande bedienkast|schuine wangen|email|Naad te uniform. Plaatrand en voetplaat|REG
G18|industry:228-293|4|G|S0|Console-instrumenten|meter, jacks, toetsbanken|metaal, druk|Glas en selectorring vlak. Markering en knopdiepte|REG
G19|room:2496-2565|1|G|C3|Schacht en luik|dakliggers en rail|staal|Vlakke flenzen. Knoopplaat en bouten|G
G20|room:2566-2591|1|G|C3|Loopkat|wielen en dwarsbalk|lak|Eindassen kaal. Lager en wielprofiel|G
G21|deck:55-101|44|G|A1|Roosterpanelen|open staven|staal|Bevestiging zwak. Klembeugels en opleg|D
G22|deck:102-163|1|G|A1|Werkvloer|plaat en markering|epoxy|Te egale voegen. Stootrand bij toegang|D
G23|deck:246-316|1|G|B2|Techniek onder dek|panelen en riemen|metaal|Donkere naden. Grendel en lagerkraag|D
G24|deck:317-348|1|G|B2|Achtertrap|acht treden|staal|Randen uniform. Voetplaat controleren|D
G25|deck:349-379|2|G|B2|Aandrijving|poelie, koelribben|gietmetaal|Algemene massa. Klemmendoos en as|D
G26|deck:380-428|2|G|A1|Zijtrappen|acht treden per zijde|staal, rubber|Zetwerk gelijkmatig. Eindkap en trapneus|D
G27|deck:429-466,deck:535-579|1|G|B1|Loopbrugvakwerk|schoren en knopen|verzinkt staal|Effen platen. Aansluitbout en las|D
G28|deck:467-534|2|G|A1|Lichtrail|handloop en kappen|diffusor|Klemmen kort. Voedingsaansluiting controleren|D
G29|deck:580-599|1|G|B2|Rolwieg|as en bok|staal|Frame kaal. Lagerhuis en voetanker|D
G30|deck:600-640,deck:664-756|4|G|A2|Poortklemmen|bek, stang, beugels|rood staal|Bestaande constructie toetsen op aansluiting|D
G31|deck:641-663|2|G|B2|Borgketting|haak en losse schakels|metaal|Knooppunt klein. Oog controleren|D
G32|deck:757-940,industry:79-107|4|G|B2|Klemhydrauliek|slangen en verdelers|rubber, metaal|Bestaande bochten bewaken|D
G33|iris:9-161|20|G|A1|Irislamel|bewogen persplaat|geborsteld staal|Beweging en schaduw behouden|IR
G34|iris:164-216|1|G|B2|Iriscassette|flens, twintig lagerpunten|staal|Geen ingreep aan lagerpassing|IR
G35|ring:1-1100|1|G|A1|Poort en klemstangen|39 tekens, negen sectoren|legering en lichtglas|Silhouet en animatie behouden|IR
G36|room:279-311,room:323-359|1|G|B2|Achterwand diensten|retourvelden, beugels|beton en staal|Aansluiting kolom kaal. Montagering controleren|G
G37|room:595-635,room:648-732,room:748-764|2|G|B2|Zijwanden en bekabeling|verticale bundels|beton en coating|Repetitieve leidingen. Aansluitbussen toevoegen|G
R48|room:1681-1732,room:1759-1763,room:1799-1816|2|R/B|B2|Vloerplaten en kolommen|twee verdiepingen|geverfd staal|Kop en voet weinig onderscheiden. Voegplaat beoordelen|REG
R49|room:1948-1959|1|R|B2|Servicegoot bij rack|buis en wandsteunen|staal|Klemmen eenvoudig. Steunen en draadeinden|RACK
R50|room:2221-2224|1|R|A1|Zijbureau|blad en onderkast|laminaat|Naadloos blok. Lade en kunststof lip|K
R51|operations:619-651|128|R|B1|Computervloertegels|losse tegels met plint|vinyl|Herhalend oppervlak. Snijlijn langs de wand|REG
P32|passage:800-808|1|P|B2|Alarmtoevoer|enkele buis|metaal|Knik kaal. Wartel aan kap|EL
G38|deck:237-245|4|G|B1|Afvoerputten|roosterstaven, randen|zink|Randen egaal. Uitneembaar kader en slibspoor|D`;
dataset.split("\n").forEach(register);measure();
if(Object.keys(warnings).length || families.some(f=>!f.tri||!f.materials.size))throw Error('Check every family before writing');
const nf=n=>n.toLocaleString('nl-NL');
const dest=path.resolve(__dirname,'../ASSET_INVENTORY.md');
// Scope checked against git diff 297a269 -- src/{room,operations,industry,passage,facility,iris}.js.
// Count families, not new parts or changes to shared material and lighting code.
const groups={R:'Regie en werkplekken',B:'Briefingruimte',P:'Gangen en toegang',G:'Poortzaal en loopbrug'};
const work={
 R01:'Glasrand en verzonken bedieningspaneel. De werkplekvariant heeft 21 openingen achterop',
 R02:'Draairing, vier contactschijven en twee wangen met dwarsas',
 R03:'HD15- en netstekker, trekontlasting, gescheiden bochten en doorvoeren',
 R04:'Nieuwe kast en 101 toetsen met holle kappen per rij, bolle spatiebalk en opklapbare voetjes',
 R06:'Doorlopende gebogen schaal, losse knoppen, balhouder en vier glijvoeten',
 R07:'Afgerond rubber met geweven bovenlaag en een plaatselijk glanzend gebruiksspoor',
 R08:'Cd-lade, diskettefront, voeding met ventilator, aansluitplaat en uitbreidingskaarten',
 R09:'Afneembaar achterdeksel, gebogen montagevoeten en tule met aansluitbus',
 R10:'Bovenplaat van 3 mm met open ventilatiesleuven, schroeven en steunrand',
 R11:'Verdiepte toetsstrook met afzonderlijke rand en bevestigingen',
 R12:'Afzonderlijke achteraansluitingen en ondersteuning van de kabelmantel',
 R13:'Rand om het tastvlak, lens, polssteun, rooster en aansluitzijde',
 R14:'Microfoonrooster, kraag en montagebus op de voet',
 R15:'Kastranden met eindplaten en bevestigingen',
 R16:'Gescheiden schalen met pakking, twaalf toetsopeningen, vorken en lijnstekker',
 R17:'Ronde brug, geprofileerde eindkappen, schroefranden en openingen met achterplaat',
 R18:'23 windingen met variabele spoed, gebogen uiteinden en twee detailniveaus',
 R19:'Gevoerde band, veren, schuiven, draaibare jukken, oorkussens, microfoon en statief',
 R20:'Losse katernen en blad met omgekrulde hoek, pen met drukknop en clip',
 R21:'Gedraaid keramiekprofiel, standring, ovale greep en meniscus',
 R22:'Vier ordners met gescheiden kaften, tussenbladen, vingergaten en rugstroken',
 R23:'Papierlagen en rubber hoeken met twee schroefveren om de klemas',
 R24:'Zeskantige laklaag, geslepen hout, grafiet, gerilde metalen bus en gum',
 R25:'Stootrand, beugels, stelbouten, rubbervoeten en opgehangen kabelgoot',
 R26:'Twaalf ladefronten met komgrepen en titelkaart, slotcilinders en gootafsluiting',
 R27:'Onderstel, dubbele wielen, zitprofiel, onderschaal, verstelknop en hevel',
 R28:'Hoge zitting met bies, steunring, vijf spaken, mof, stelschroef en hefboom',
 R29:'Montageoren, bevestigingspunten en bovenkasten met ventilatieroosters',
 R30:'Fronten op een raster van 44,45 mm, genummerde aansluitingen, schakelaars en meters',
 R31:'Toetsenplank 292 mm lager en 41 mm verder naar voren, met scharnierpennen',
 R32:'Verticale hoorn met gebogen greep, twee kapsels, houder en spiraalsnoer',
 R33:'Leuning, legborden met opstaande randen, beugelwielen en zes genummerde omslagen',
 R35:'Steunstrips, borgranden, voet en bevestigingslippen rond de monitoren',
 R36:'Stelvoeten, onderkast, waterketel met kraan en snoer, twee koppen',
 R37:'Geprofileerd vat, banden, meter, borgpen, hendels, slang en gebogen etiket',
 R40:'Twaalf automaten met afzonderlijke hendels en identificatie',
 R41:'Terugliggend lichtvenster en geboute buitenplaat',
 R42:'Scharnieren, verzonken sluiting en service-etiket',
 R43:'Geboute ophangplaat en afzonderlijk leidingzadel',
 R44:'Filter achter de schoepen en een afzonderlijk vastgezet randprofiel',
 R45:'Twee metalen klemmen verbinden het niveaukaartje met de trapleuning',
 R47:'Twee statuszuilen met achttien indexvelden, bevestigingen en variërende lampstanden',
 R49:'Geschroefd gootdeksel, lamellen, montagebeugels en kabelwartels',
 R50:'Losse deuren en bovenladen, grepen, sloten, plint en beschermrand',
 B01:'Kopse servicepanelen, dragers, versteknaden en plaatselijke glansvariatie',
 B04:'Ingelegde ladefronten, scharnieren, greepsteunen, sluitingen en kaarthouders',
 B05:'Dubbel gelede lamp met spiraalveren, uitgeholde kap, snoer en bedrukt dossier',
 B06:'Afgewerkte lichtkap en steunen onder de vensterbank',
 P07:'Gescheiden buisvoeten, reflector, afdichtingen, sluitclips, eindkap en typeplaat',
 P08:'Verankerd glas, dwarsstrip, klemranden en vier schroeven',
 P09:'Gebogen afdichting en eindklemmen langs de tunnelronding',
 P11:'Sluitkanten, stalen aanslagen, geleideschoenen, groef en slijtstrips',
 P12:'Geïsoleerde drukknop met lichtgeleider, voelbare pijl, rooster en kabelinvoer',
 P13:'Deurnaad, scharnier, hendel met borgoog, standenplaat en wartels',
 P14:'Vier genummerde zekeringen per houder met klemmen en aansluitbussen',
 P15:'Leidingbocht, vloermof, muurklemmen en afsluitbare aansluitdoos',
 P16:'Moffen per leidingdiameter met pakking, klemhelften en bouten',
 P17:'Borgmoeren boven en onder de draagrail',
 P18:'Driedelige huls, stangvoet en plafondplaat',
 P19:'Losse wijzer, draaipunt, schaal tot 160 psi en metalen ring',
 P20:'Geboute flenshelften, pakking, klephuis, spindel, handwielmoer en hanglabel',
 P21:'Komgrepen, sloten, scharnieren, lamellen en verhoogde schakelaars',
 P22:'Omgezette randen, eindblokken, invoerbussen en draadeinden met moeren',
 P23:'Twaalf bedrukte toetsen, geprofileerde hoorn, haakcontact en trekontlasting',
 P24:'Geprofileerde schouder en hals, drukmeter, borgpen, slangtule en etiket',
 P25:'Doorvoerringen, wandvoeten en inspectieplaat',
 P26:'Zes korfankers, gelaagde naaf en aansluitkast met kabel',
 P28:'Holle schuifkasten, aanslagrubbers, rolgeleiders, ondergeleiding en sensoren',
 P29:'Kaartgleuf, geleidelippen, sleutelcilinder, voelstip, statuslicht en zoemeropeningen',
 P30:'Geperste deurvlakken, verzonken grepen en geschroefde drempelrand',
 P32:'Wartels bij de lamp en het plafond, plus twee vastgeboute zadels',
 G02:'Verzonken lamelrand, donkere pakking, sluitkoppen en randprofielen',
 G03:'Buizen met contactkragen, lamphouders, drukclips en afsluitplaten',
 G04:'Onderlegring, lenskraag en bevestigingsschroeven',
 G05:'Afzonderlijke slagarm met draaipunt en slagkop, geïsoleerde drukknop',
 G06:'Vulplaten en sleuven in de leidingsteunen',
 G07:'Deksel met pakking, sleufschroeven, flenslippen, wartels en identificatie',
 G08:'Aansluitbussen, losse rand en kapbevestiging',
 G09:'As met greep, verdiepte sleuf, borgogen, kruismoeren en sluitclips',
 G10:'Geschroefde isolatorflens met afdichting, drukring, wartel en kabeltule',
 G11:'Rosetten, slot, wijzers, schakelaars en lichtlenzen met dubbele ringen',
 G12:'Verbreed juk met kantelbussen en asmoeren, lensrand, koelribben en achterkap',
 G13:'Oplegplaten en onderlegringen',
 G14:'Gevouwen bovenplaat, afscherming, reflectorranden en pakking tegen het glas',
 G15:'Kitlijn aan de voorzijde en stelprofiel aan de achterzijde van het glas',
 G16:'Klemstroken, afsluiter, borgpen, verzegeling, wijzer en gebruiksaanwijzing',
 G17:'Kastranden en scharnieren, achterdeksels met sleuven, trekontlasting en beugel',
 G18:'Gekartelde draaiknop, tuimelaars en geprofileerde toetsen met variërende rijhoek',
 G19:'Montageplaten op de dakluikdragers',
 G20:'Wielen aan weerszijden van de rail met steekassen, zijplaten en lagerbevestiging'
};
const fitted={
 R05:'Kabelbocht en doorvoer verplaatst, ring verkleind',
 R48:'Schuifruimte voor R-1 vrijgemaakt en dorpel bij de regieblusser ingekort',
 G01:'Betonvelden rondom C-1 ingekort voor de schuifkasten'
};
const replaced=new Set('R02 R04 R06 R07 R16 R17 R18 R19 R21 R24 R28 R32 R37'.split(' '));
const familyIds=new Set(families.map(f=>f.id));
if(familyIds.size!==127||families.length!==127||
    [...Object.keys(work),...Object.keys(fitted)].some(id=>!familyIds.has(id)||(work[id]&&fitted[id]))||
    [...replaced].some(id=>!work[id]))throw Error('Check scope of the 4.6 inventory.');
const reviewPath='ASSET_QUALITY_REVIEW.md';
const review=fs.readFileSync(path.resolve(__dirname,'..',reviewPath),'utf8');
function reviewRound(heading){
 const result=new Map(),table=review.split('## '+heading)[1]?.split(/\n##/)[0]||'';
 for(const [,n,id] of table.matchAll(/^\| (\d\d) \| ([RGBP]\d\d) \|/gm))result.set(id,n);
 return result;
}
const first=reviewRound('Eerste ronde'),second=reviewRound('Tweede ronde');
if(first.size!==20||second.size!==20||[...first].some(([id,n])=>!work[id]||second.get(id)!==n))
 throw Error('Review numbers and families must match in both rounds.');
const studio=new Set('R01 R02 R03 R04 R06 R08 R09 R10 R11 R13 R14 R16 R17 R18 R19 R21 R27 R30 G17 G18 P29'.split(' '));
const targeted=new Set('R28 R47 G17 B01'.split(' '));
const scene=new Set('P05 P24 R17 R23'.split(' '));
function reviewStatus(id){
 const checked=[];
 if(first.has(id))checked.push('[Ronde 1 + 2, nr. '+first.get(id)+']('+reviewPath+'#tweede-ronde)');
 if(studio.has(id))checked.push('Studio');
 if(['R01','R16','R04','R06','R08','G18','R13','R27','P13','P29','P07','P20','R03'].includes(id))checked.push('[20 cm]('+reviewPath+'#meetafstand-en-kijkhoeken)');
 if(scene.has(id))checked.push('Ruimte');
 if(targeted.has(id))checked.push('Aanvullend');
 return checked.join(' · ')||'Bron';
}
function status(id){
 if(replaced.has(id))return 'Vervangen';
 if(work[id])return 'Verbeterd';
 return fitted[id]?'Passing':'Ongewijzigd';
}
function totals(name,rows){
 const cols=['Verbeterd','Vervangen','Passing','Ongewijzigd'].map(s=>rows.filter(r=>status(r.id)===s).length);
 return '| '+[name,rows.length,...cols,rows.filter(r=>first.has(r.id)).length].join(' | ')+' |';
}
const summary=['| Groep | Families | Verbeterd | Vervangen | Alleen passing | Ongewijzigd | Twee rondes |','|---|---:|---:|---:|---:|---:|---:|'];
for(const [prefix,name] of Object.entries(groups))summary.push(totals(name,families.filter(f=>f.id[0]===prefix)));
summary.push(totals('**Totaal**',families));
const priority=['S','A','B','C'].map(p=>totals(p,families.filter(f=>f.prio[0]===p)));
const m=['# Objectregister · Stargate Command 4.6','',
 'Van de **'+families.length+' families uit 4.5** zijn er **'+Object.keys(work).length+' inhoudelijk herwerkt**. Bij '+(Object.keys(work).length-replaced.size)+' families zijn bestaande modellen verbeterd en bij '+replaced.size+' is het hoofdmodel opnieuw opgebouwd. Bij de overige '+(families.length-Object.keys(work).length)+' families is de vormgeving behouden. Daarvan kregen er '+Object.keys(fitted).length+' alleen een aanpassing voor de passing.',
 '',...summary,'',
 'De eerste vier telkolommen na het aantal families sluiten elkaar uit. De laatste kolom telt de families die in de [eerste en tweede visuele ronde](ASSET_QUALITY_REVIEW.md) vanaf dezelfde positie zijn bekeken. Ze zijn al meegeteld bij de uitvoering.',
 '', '### Verdeling naar zichtbaarheid', '',summary[0].replace('Groep','Klasse'),summary[1],...priority,summary.at(-1),
 '', '### Welke wijzigingen tellen mee?', '',
 'De indeling volgt de modellen uit 4.5. Een familie telt één keer, ongeacht het aantal exemplaren, onderdelen, camera’s of correctierondes. Zo horen de twaalf ladefronten bij één familie en hebben de telefoon, hoorn en het spiraalsnoer elk een eigen familie. Een gewijzigd onderdeel telt als verbetering als de basisvorm bleef staan. Bij vervanging is het kenmerkende hoofdmodel opnieuw opgebouwd. De drie paswijzigingen staan bij R05, R48 en G01. Een andere lichtval of gedeelde materiaalinstelling telt op zichzelf niet mee.',
 '',
 'De uitvoering is afgeleid uit de wijzigingen ten opzichte van `297a269` in [room.js](src/room.js), [operations.js](src/operations.js), [industry.js](src/industry.js), [passage.js](src/passage.js), [facility.js](src/facility.js) en [iris.js](src/iris.js). In het laatste bestand is de handscanner aangepast. De irislamellen en cassette zijn behouden.',
 '',
 'De **controle** vermeldt de specifiek gedocumenteerde kijkproef. Het nummer bij *Ronde 1 + 2* verbindt de oorspronkelijke bevinding aan de hercontrole. *Studio* verwijst naar de [vijftien producten, inclusief de daarin gemonteerde onderdelen](ASSET_QUALITY_REVIEW.md#eindcontrole-in-de-studio-en-in-de-spelversie). *Ruimte* duidt een [expliciet beoordeeld detail](ASSET_QUALITY_REVIEW.md#wat-na-controle-geen-eigen-herstelpunt-kreeg) aan. *Aanvullend* markeert de [vier latere aandachtspunten](ASSET_QUALITY_REVIEW.md#aanvullende-hoeken-en-resterende-aandachtspunten), ook als de vorm daarna nog is veranderd. *Bron* betekent dat de status hier berust op vergelijking van de modelcode. De afzonderlijke vakstudies bevatten meer controles. Een losse productopname bewijst alleen de op dat moment zichtbare uitvoering.',
 '', '## Meting en leeswijzer','',
 'De **nulmeting van 4.5** omvat '+nf(families.reduce((a,f)=>a+f.count,0))+' aangemaakte meshes en '+nf(families.reduce((a,f)=>a+f.tri,0))+' driehoeken. Alle geometrie- en materiaalcijfers in de familietabellen beschrijven die versie. De kolommen rechts tonen de uitgevoerde wijzigingen en controles van 4.6.',
 '',
 'Het register komt uit de lokaal bewaarde [4.5-pagina](outputs/Stargate-Command-v4.5.html) van bronstand `297a269`. Het script [inventory46.cjs](tools/inventory46.cjs) bouwt het model in een geheugencontext zonder beeldscherm op en koppelt elke aanmaak van een mesh aan de eerst toepasselijke functie in de aanroepketen. Bij gecombineerde modellen valt bijvoorbeeld de monitor op een wagen onder de beeldbuizen en het chassis onder de wagen. Eén mesh wordt één keer geteld. De telling omvat procedurele geometrie vóór samenvoegen en zichtselectie, met twintig lamellen op het hoogste detailniveau. Deeltjes, vloeistof en compositie-effecten buiten de scenegraaf vallen erbuiten.',
 '',
 'De kolom **n** telt geplaatste apparaten of de benoemde modules. Bij een samengestelde installatie geldt één samenstel als eenheid. Aantallen zijn handmatig uit de lussen en hun aanroepen afgeleid. Gebruik `node tools/inventory46.cjs --trace` voor de controle met bronregelnummers en frequenties. **Δ** is het totale aantal driehoeken van die familie in de nulversie. **M** telt verschillende materiaalobjecten binnen de familie. Door gedeelde materialen kan M niet over rijen worden opgeteld. Het script combineert de nulmeting met de vastgelegde modelwijzigingen en controleert de twintig nummers in beide inspectierondes.',
 '',
 'De gebruiksafstand is een ingeschatte ondergrens in de normale loopstand, gemeten als kijkklasse. De vrije fotocamera kan dichterbij komen. **0** betekent ongeveer 0,25 m, **1** ongeveer 0,5 m, **2** circa 1 m en **3** circa 2 m of meer. **S** staat voor prominent in directe bediening, **A** voor vaak goed zichtbaar, **B** voor zijdelings of tijdelijk in beeld, **C** voor voornamelijk achtergrond. **R** is de regie, **B** de briefingruimte, **P** de gangen en **G** de poortzaal.',
 '', 'De beoordelingsbasis bestaat uit de bron, de tussenrenders van 4.5 in `qa/review45` en de latere reeks in `qa/iris45d`. Deze reeksen zijn lokale werkbestanden. Zie [4.5-camera’s](docs/VIEWS45.json) en [4.6-camera’s](docs/VIEWS46.json) voor de reproduceerbare standpunten. De kolom met de ingreep beschrijft de oorspronkelijke beoordeling. Een vermelding in dit register betekent op zichzelf geen wijziging in 4.6.',
 '',
 '## Referenties per familie','',
 'De codes verwijzen naar de beschikbare studiedocumenten en productgroepen. [Onderzoek voor versie 4.6](ASSET_RESEARCH.md) bundelt de aanvullingen. Een overeenkomst in vorm geldt hier als modelleerreferentie, zonder aanspraak op een geïdentificeerd serienummer.',
 '',
 '- **CRT, PC, TEL, RACK** betreffen respectievelijk beeldbuizen, computerrandapparatuur, telefonie en meetrekken in de [regiestudie](docs/STATIONS4.md) en [detailstudie van de werkplek](docs/CONTROL45.md).',
 '- **REG, K** verwijzen naar de [regie en kantoorinrichting](docs/CONTROL45.md) en de [beeldindex](docs/SOURCE_INDEX.md).',
 '- **EL, HV, BL** betreffen elektrische bediening, vloeistof- en luchtinstallaties en brandbeveiliging in [technische installaties](docs/INDUSTRY4.md) en [gangdetails](docs/HALL45.md).',
 '- **H, G, D, IR** verwijzen naar [tunnels](docs/TUNNELS4.md), [poortzaal](docs/INDUSTRY4.md), [loopbrug](docs/DECK45.md), [ring](docs/GATE45.md) en [Iris](docs/IRIS_REFERENCES45.md).',
 ''];
for(const [group,title] of Object.entries(groups)){
 m.push('## '+title,'','| ID | Familie | n 4.5 | Zone | Zicht + afstand | Δ 4.5 | M 4.5 | Vorm in 4.5 | Oppervlak 4.5 | Beoordeling en voorgestelde ingreep in 4.5 | Ref. | Uitvoering 4.6 | Controle 4.6 |','|---|---|---:|---|---|---:|---:|---|---|---|---|---|---|');
 for(const f of families.filter(v=>v.id.startsWith(group))){
 const change=work[f.id]||fitted[f.id];
 const execution=status(f.id)+(change?' · '+change:'');
 m.push('| '+[f.id,f.asset,f.qty,f.zone,f.prio,nf(f.tri),f.materials.size,f.geo,f.finish,f.task,f.ref,execution,reviewStatus(f.id)].join(' | ')+' |');
 }
 m.push('')
}
fs.writeFileSync(dest,m.join('\n'),'utf8');
console.log(m[2]);
