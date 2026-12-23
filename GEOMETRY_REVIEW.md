# Onafhankelijke vormbeoordeling van 4.5

## Uitkomst na correctie

De herziene iris passeert de vaste ring, de cassette en de pennen in alle **804 geteste combinaties** van stand en detailniveau. De eigen pen blijft minimaal 13 mm in de geleidebus. De kleinste gemeten radiale speling binnen de hiel is 0,311 mm. De twee problemen achter de lip uit proef c zijn in deze controle verholpen. De [hertest](#hertest-van-de-geleiding-en-de-vaste-ring) beschrijft de meetgrenzen.

## Eerste oordeel over proef c

In proef **4.5c** leest het hart van de iris weer als een rozet. De bocht van de lange naad gaat zichtbaar over in een korte geprofileerde schouder. Aan de achterzijde van de lip zijn er nog twee mechanische conflicten. Een blad kan een naburige pen en de onderkant van de cassette raken. De eerste ronde krijgt daarom **geen mechanische vrijgave**. De maten hieronder horen bij deze tussenversie en dienen om de correcties na te meten.

## Beeldmateriaal en werkwijze

Als uitgangspunt geldt de [audit van 4.0](ASSET_AUDIT.md). De cameranummers verwijzen naar [VIEWS45.json](docs/VIEWS45.json). De inspectie gebruikt eerst een neutraal grijs materiaal, daarna de driehoeksranden en ten slotte de belichte versie. In het grijze beeld zitten nog licht en schaduwen. Een donkere strook op zichzelf bewijst dus geen fysieke spleet.

| Lokale serie | Beelden | Volgorde van de camera’s |
|---|---|---|
| `qa/inspect45a` · grijs | 01–18 | 01, 02, 05, 08, 07, 09, 12, 13, 14, 15, 04, 16, 18, 21, 24, 25, 34, 36 |
| `qa/inspect45a` · draadmodel | 19–25 | 02, 04, 16, 05, 08, 13, 14 |
| `qa/iris45b` en `qa/iris45c` · materiaal | 01–09 | 02, 03, 04, 16, 18, 34, 35, 36, 17 |

De reeks met grijs materiaal en draadmodel toont de vroege geometrie. De wijzigingen van proef c zijn afzonderlijk beoordeeld op de belichte beelden en in de geometrie van `src/iris.js`. De lokale testmappen zijn werkkopieën.

## Iris van voor naar achter

| Prioriteit | Camera | Bevinding | Besluit |
|---|---|---|---|
| P0 | 34 | In b loopt de boring in de hiel langs te lange koorden. Aan de vlakke onderzijde ligt één koorde 16,35 mm van de as. De pen heeft 18 mm straal. | In c heeft de boring 32 gelijke hoeken. De kleinste straal is nu 18,4 × cos(π/32) ≈ 18,31 mm. Dit verhelpt de plaatselijke insnijding door de eigen pen. |
| P0 | 03, 34 | In c ligt de schacht van een naburige pen in de baan van de plaat. Dit is aan de voorzijde door de zitting aan het zicht onttrokken. | Verkort de pennen en meet de doorloop van de plaat achter de lip opnieuw. Zie de steekproef hieronder. |
| P0 | 03, 34 | Bij een deel van de slag bereikt de bovenzijde van de gevormde neus de achterwand van de cassette. | Vergroot de ruimte achter de lip. Controleer tegelijk of de hiel op de as blijft en de ring het opgeborgen blad afdekt. |
| P1 | 02, 04, 16 | In b lopen lange zwarte stroken over de rechterhelft. Op de linkerhelft gaat de naad over in een stippellijn. De grijze beelden 02, 11 en 12 vertonen hetzelfde verschil. Het draadmodel 19–21 toont doorlopende schalen over de hele straal. | In c zijn beide zijden als afzonderlijke platen leesbaar. Behoud de korte schouder en de zachtere schaduw. |
| P1 | 03 | De binnenste omtrek van de halfopen iris toont in c korte vlakke uiteinden. Op drie en zes uur sluiten de vlakke kanten met een scherpe knik aan op de lange kromme. | Controleer de begrenzing van de bladbreedte en de rijen rond de knik. Beoordeel de tussenstanden ook vóór een rustige achtergrond. |
| P2 | 04, 18 | De schouder in c is in strijklicht veel beter leesbaar. Op de dichtstbijzijnde bocht volgt de lichte kant de buitenrand. De schouder is opgenomen in de bovenhuid en de losse punt uit 4.0 is verdwenen. | Behoud bij het vereenvoudigen van de doorsnede minstens één kolom op de top van deze vouw. In c vervalt de kolom bij t = 0,93 al in het tweede detailniveau. |
| P2 | 34 | De concentrische sponning en de korte onderbreking in de dekstrip zijn ook in grijs te zien. De zichtbare schroef heeft een andere straal dan het werkelijke scharnier. | Beschrijf de schroef op 2,352 m als bevestiging van de dekstrip. De draaias zit 99 mm verder naar buiten op 2,451 m. |
| P2 | 35 | De achterzijde van de iris is in c lichter. De bovenste klemmen en de overgang van de buitenzijde naar de ondersteuning vallen nog weg in het zwart. | Beoordeel de achterste klem in diffuus invullicht en controleer daarna de leesbaarheid met het zaallicht. |
| P3 | 36 | In c eindigen alle naden in hetzelfde punt. Rond het centrum blijven enkele losse witte pixels in het metaal zichtbaar. | Controleer dezelfde uitsnede met meer monsters en een kleine cameraverschuiving. De stilstaande opname bewijst geen open gat. |

### Wat de doorsnede verklaart

In b bedraagt het axiale hoogteverschil tussen de voorste bladrand en het aangrenzende bovenvlak bij een straal van 0,70 m ongeveer 28,3 mm. Na aftrek van de lokale 7,6 mm plaatdikte resteert daar ongeveer 20,7 mm lucht. Op 1,20 m is de sprong nog circa 25,5 mm. Dit zijn lokale waarden uit het profiel bij sluiting. De breedte van een zichtbare schaduw hangt ook van de lichtinval af.

De eerste uitvoering legt daardoor veel nadruk op de lange naden. De [beeldmeting](docs/IRIS_REFERENCES45.md) geeft de sterkste herhaling rond 0,30–0,325 van de openingsstraal. In c zit de korte vouw in hetzelfde stuk plaat. Het lokale lichtverloop volgt die vouw, vooral aan de linkerbovenkant van het hart. Een extra tweede sikkel zou de losse constructie uit 4.0 terugbrengen.

### Steekproef achter de lip van proef c

De initiële controle met `tools/clearance45.cjs` bemonsterde 164 combinaties van slag en detailniveau. De 3.839.088 vergeleken posities gaven geen negatieve kruising binnen het onderzochte deel van de opening. De kleinste gerapporteerde waarde was 0,0823 mm. De test beperkt de straal tot 2,299 m en vergelijkt bewegende bladen onderling. De vaste pennen en de achterkant van de cassette vallen buiten die toets.

Daarom zijn de unieke hoekpunten van het eerste blad op het hoogste detailniveau op 201 standen naar de wereldruimte getransformeerd. De stand u loopt van 0 bij open tot 1 bij gesloten in stappen van 0,005. Voor elke naburige pen zijn de hoekpunten binnen 18 mm van de as geselecteerd en is de kleinste z-waarde gemeten. Bij de eigen pen zijn de punten van de boring op 18,4 mm geselecteerd. Alle hoogten zijn gemeten vanaf het ringvlak.

| Onderdeel | Bereik of laagste gemeten z | Stand u | Betekenis voor proef c |
|---|---|---|---|
| Eigen boring | 15,55–29,50 mm | Volledige slag | Een pen tot 33 à 34 mm reikt door de eigen boring bij de gemeten beweging. |
| Eerstvolgende pen | 42,08 mm | 0,710 | Het gemeten punt ligt op 17,22 mm van de naburige as. De pen tot 84 mm steekt door het blad. |
| Tweede pen | 64,58 mm | 0,150 | Ook dit punt ligt onder de kop van de pen. |
| Derde pen | 93,61 mm | 0,000 | Dit punt passeert boven de pen. |
| Lip en cassette | Hoogste z van 141,26 mm | 0,300–0,345 | Binnen het onderzochte bereik van 2,282 tot 2,417 m straal komt het blad voorbij de 131 mm van de achterwand. |

De steekproef vindt hoekpunten voorbij de achterwand tussen u = 0,215 en 0,375. Een andere axiale beweging wijzigt ook de benodigde lengte van de pen. Herhaal de controle met de uiteindelijke plaats van alle vaste delen. De meting is een steekproef van hoekpunten. Ze geeft geen ondergrens voor de vrije afstand tussen twee volledige driehoeksoppervlakken, noch een garantie voor de verborgen aandrijving.

## Overige constructies

| Camera | Wat zonder materiaal zichtbaar blijft | Oordeel en resterend werk |
|---|---|---|
| 01, 05, 07 | Het bovendeel heeft een eigen silhouet. In draadbeeld 22 zijn vleugels, V-vorm, lamellen en tekens van elkaar te onderscheiden. In grijs 03 is de scheiding tussen het bovendeel en de kern smal. | Hoofdvorm behouden. Controleer de klem ook halverwege de vergrendeling. De vaste opname laat de vrije slag niet zien. |
| 08 | De leuningbak bestaat uit afzonderlijke delen. De trap heeft een herkenbare neus en een rand per trede. Het rooster geeft sterke interferentiepatronen in grijs 04. Draadbeeld 23 is op afstand vrijwel dicht. | De constructie is leesbaar. Beoordeel het rooster op speelschaal en gebruik minder fijne geometrie zodra de mazen onder één beeldpunt vallen. |
| 21 | In grijs 14 komen de voorste schoor en de korte schuine staander tegen elkaar aan onder de ligger. De rechthoekige kolomkop heeft één duidelijk zichtbare kop. De verbinding tussen beide diagonalen blijft onduidelijk. | Controleer de doorsnede van deze knoop in zijaanzicht. Zonder zicht op de andere zijde blijft de fysieke aansluiting onzeker. |
| 09 | De ribben eindigen op herhaalde driehoekige voeten. De oplegplaat en de twee uitstekende ankers steken in grijs 06 af tegen de vloer. De boog blijft over de hele gang rond. | Voldoende voor de looproute. Controleer bij de dichtste voet dat de driehoek vrij blijft van de uitstekende koppen. |
| 12 | De treden en leuningvoeten zijn herkenbaar. De smalle strips op de neuzen breken in grijs 07 op in korte streepjes. | Controleer bij hogere resolutie of het patroon door de bemonstering ontstaat. De rekken bovenaan de trap zijn te donker voor een detailoordeel. |
| 13 | In grijs 08 en draadbeeld 24 is de stand van de hangende monitoren, het middenpad en de aansluiting van de voorste armsteun zichtbaar. De staander in het midden beperkt het zicht op de achterste trap. | De opstelling kan blijven. Gebruik een tweede hoek voor de trap en achterkant van de rekken. |
| 14, 24 | Monitor, rand, sokkel en toetsen zijn in grijs 09 en 15 te onderscheiden. Draadbeeld 25 toont een onderverdeeld beeldvlak en een taps toelopende kast. De kabel van het linker paneel volgt een vloeiende bocht. | De grote vormen werken. De zichtbare kieren van de ventilatiesleuven zijn in deze opname te klein om de diepte te bevestigen. |
| 15, 25 | De bediening houdt in grijs 10 en 16 afzonderlijke toetsen, opstaande randen, een kast en schroefkoppen. De drie lampen van de scanner staan nog rechts. | Goed leesbare onderverdeling. De positie van de lampen blijft een afwijking van referentie 091. |

## Hertest van de geleiding en de vaste ring

De aangepaste slag bedraagt 1,04 radialen. De bladen staan bij volledige opening 47 mm verder naar achteren. Tussen u = 0,302 en 0,45 schuiven ze naar voren, nadat de neus onder de rand door is gedraaid. De laatste 2,2 mm zijn voor de sluiting. De hiel draagt nu een pen van 81 mm lengte. Deze schuift in een vaste bus tussen z = −127 en −34 mm. De profielkolommen boven op de vouw blijven op de vier detailniveaus behouden.

De eerste controle van de volledige ring liet twee aanvullende problemen zien. De kleine elementen aan de binnenwand liepen dwars door het pad van de iris. Ze zijn 82 mm naar achteren verplaatst. De eerste versie van de geleidebus stak bij geopende iris te ver naar voren. De voorkant van de bus is daarom van −22 naar −34 mm gebracht. De pen is tegelijk 15 mm langer geworden.

### Meting

Voer `node tools/pins45.cjs` uit vanuit de projectmap. Het [controlescript](tools/pins45.cjs) bouwt de modellen met de broncode van de demo. Het vergelijkt de driehoeken van elk detailniveau op 201 gelijk verdeelde standen, inclusief de twee eindstanden. Ook bij volledig geopende iris wordt de geometrie doorgerekend. De lokale uitvoer in `qa/pins45.json` bevat per meting het minimum en de bijbehorende stand. Voor meer standen kan bijvoorbeeld `node tools/pins45.cjs 400` worden gebruikt, met 401 standen per detailniveau.

De test neemt voor 354.379 driehoeken van de poort en de cassette het volledige bereik van straal en hoogte. Rond de ringas worden de hoekposities samengenomen in radiale stroken van 0,25 mm. Dat geeft een ruime begrenzing voor de vaste delen. De twintig geleidebussen worden afzonderlijk gecontroleerd. De test verifieert de rotatiesymmetrie van de bladtransformaties en meet vervolgens één blad tegen alle assen. De kleinste afstand tot een as kan op een driehoeksrand of binnen het geprojecteerde vlak liggen. Beide gevallen tellen mee. Voor de pennen wordt de omschreven cirkel gebruikt, voor de boringen de ingeschreven cirkel.

Alle waarden in de tabel zijn millimeters. De minima per kolom kunnen bij verschillende standen optreden.

| Detailniveau | Driehoeken per blad | Buitenwand | Voorzijde | Achterzijde | Naburige pen | Naburige bus |
|---|---:|---:|---:|---:|---:|---:|
| 0 | 4.990 | 1,169 | 8,548 | 23,907 | 6,081 | 28,489 |
| 1 | 2.670 | 1,184 | 8,547 | 23,907 | 5,241 | 27,586 |
| 2 | 1.822 | 1,329 | 8,464 | 23,907 | 4,036 | 26,801 |
| 3 | 1.318 | 1,483 | 7,212 | 23,907 | 2,385 | 25,197 |

Op detailniveau 3 is de berekende marge tot de naburige pen het kleinst bij u = 0,685. De grovere driehoeken bestrijken een groter oppervlak. De test combineert de laagste z van elke driehoek met haar hele projectie. Daardoor kan de berekende marge op dat niveau kleiner zijn dan de werkelijke vrije afstand.

| Eigen geleiding | Kleinste waarde in mm |
|---|---:|
| Pen tot rand van hielboring, radiaal | 0,311 |
| Pen tot wand van vaste bus, radiaal | 0,709 |
| Hiel tot voorzijde van eigen bus, axiaal | 4,286 |
| Uitstekende pen boven de hiel bij de boring | 3,015 |
| Insteek van pen in bus | 13,000 |
| Achterzijde van pen tot achterplaat | 33,000 |

De maximale berekende afwijking tussen de hartlijnen van pen en bus bedraagt 0,000236 mm. Als tegenproef zijn uitsluitend in het werkgeheugen de vroegere positie van de binnenste elementen, een te ver uitstekende pen en een hoger busfront teruggezet. De test meldde voor alle drie een negatieve marge.

### Grenzen

De tabel geeft conservatieve ondergrenzen in de gemeten richtingen per bemonsterde stand. Een negatieve waarde vraagt om inspectie van de betreffende vlakken. Deze toets bewijst geen continue botsingsvrijheid tussen de standen. Hij veronderstelt stijve bladen en concentrische boringen, zonder belasting, fabricagetoleranties of speling door slijtage. De afzonderlijke [bladcontrole](tools/clearance45.cjs) vergelijkt de platen onderling binnen de vrije opening. De verborgen aandrijving en onderling contact van de opgeborgen platen buiten die opening zijn hiermee niet volledig vastgesteld.

## Volgende beeldcontrole

Controleer de halve opening en de overgang tussen de detailniveaus in beweging. Beoordeel daarna 04, 18 en 36 opnieuw bij dezelfde beeldhoek. Sluit af met 02 en 16 op normale kijkafstand. Leg per hertest vast welke uitvoering is bekeken, zodat de gemeten problemen van deze tussenversie niet aan de uiteindelijke versie worden toegeschreven.
