# Beeldinspectie van Stargate Command 4.0

De iris verdient de eerste modelronde. In het frontaanzicht is de korte rozet herkenbaar. Zodra je vanaf de loopbrug schuin langs de schijf kijkt, zie je dat de punten los boven de grote bladen liggen. Ook de verbinding met de ring houdt in detail geen stand. Bij de rest van de scène zit de grootste winst in de aansluitingen tussen onderdelen. De hoofdverhoudingen van de poort, de ronde gang en de regiekamer kunnen blijven.

## Uitgangspunt

De nulmeting gebruikt versie `2f6c22b`, de 36 standpunten uit [VIEWS45.json](docs/VIEWS45.json) en de oorspronkelijke broncode van die versie. De lokale beeldreeks staat in `qa/before45` met dezelfde nummering, van 01 tot 36. De overzichten beginnen bij 01 en 19. De beelden zijn op de Intel Iris Xe gemaakt op 1280 × 720, met één monster per beeldpunt. Beoordeel zeer dunne lijntjes daarom ook met meer monsters. Uit een stilstaand beeld valt geen conclusie over haperingen of flikkering te trekken.

De nummers hieronder horen bij de camera’s, ook als een andere testreeks de beelden in een andere volgorde opslaat. De [referentiestudie](REFERENCE_REGISTER.md) beschrijft de bekende setdetails en de eigen interpretaties. De genoemde maten van onderdelen komen uit het model. Ze zijn geen maten van het originele decor.

## Besluit per modelgroep

| Groep | Klasse | Behouden en ingrijpen |
|---|---|---|
| Irisblad, hart, hiel en lagering | D | Opnieuw modelleren vanaf een doorsnede. Behoud de twintig sectoren en controleer de slag opnieuw. |
| Binnenlip en opbergruimte van de iris | D | Bouw een doorlopende zitting die de bewegende rand afdekt. |
| Poortlichaam en symboolbaan | B | Behoud diameter en vakverdeling. Herzie groeven, aanzet van de tekens en kantbreedte. |
| Chevron en vergrendeling | B | Behoud de gespleten V. Werk loopvlakken, aanslag en transparante kern uit. |
| Rode klemmen en hydraulische aansluiting | C | Bouw de zitting en stangverbinding in doorsnede op. |
| Watervlak, uitbarsting en damp | A | Behoud vorm en timing. Controleer de overgang naar de vaste constructie. |
| Loopbrug, rooster en bordes | B | Behoud de helling. Maak de vakken, vloeroplegging en lampdragers afleesbaar. |
| Vakwerk onder de brug | C | Herwerk de knopen, de ligging van de kruisen en de kolomkoppen. |
| Poortzaal, beton en staalconstructie | B | Verdeel het licht over voor- en achterzijde. Verfijn de ophanging van leidingen. |
| Ronde gang en schaal | A | Behoud straal, ritme, loopbreedte en zicht op de kruising. |
| Ribvoeten en leidingdragers | C | Geef de krachten een zichtbare weg naar de ondergrond. |
| Vloerbanen | A | Behoud de kleuren en verstekken. Varieer alleen het gebruiksspoor. |
| Trap, deurportalen en lift | B | Behoud de doorgangen. Werk rail, dorpel, leuningvoet en neus uit. |
| Staande bedieningskasten | B | Behoud de twee uitvoeringen. Herzie de lege meteropening en de glans van het werkvlak. |
| Regie, zichtglas en opstelling | A | Behoud de zichtlijn. Controleer reflecties vanuit de stoel en vanaf de looproute. |
| CRT-behuizingen en ventilatie | C | Bouw de wand met uitsparingen, een binnenwand en een afgedekte overgang naar het front. |
| Toetsenbord, muis en handscanner | B | Behoud maat en bestaande functies. Verfijn toetsprofiel, kabels, schermrand en lampen. |
| Meetrekken, bureau, stoelen en klein gerei | B | Werk de aansluitingen, draagpunten en voorwerpen binnen handbereik uit. |
| Blusser, wandmeter en toegangslezer | A | De omtrek en schaal werken. Kleine bevestigingen vragen plaatselijk aandacht. |

**A** vraagt om beperkte verfijning, **B** om duidelijke verbetering, **C** om ingrijpend geometrisch herontwerp en **D** om volledige herbouw van het genoemde onderdeel.

## 50 waarnemingen en controles

### P0 · Fundamentele constructiefouten

| Nr. | Camera | Waarneming in 4.0 | Eerste controle bij herbouw |
|---|---|---|---|
| 01 | 04, 18 | De korte punt rechts loopt vrij boven een lange naad en lijkt losgeknipt. In `src/iris.js` staan twee afzonderlijke plaatprofielen per blad. Bij het hart ligt de onderzijde van de korte vorm op 77 mm en de bovenkant van het hoofdblad op 63 mm. | Snijd één blad dwars door de rozet. De 14 mm lucht bij de aanzet moet plaatsmaken voor een doorlopende verbinding. |
| 02 | 03, 34 | De buitenkant eindigt aan de binnenwand zonder zichtbare verbinding met een as. Het hoofdblad stopt op straal 2,384 m en het theoretische draaipunt ligt op 2,451 m. | Overbrug de 67 mm met een hiel die de werkelijke as omsluit. Volg het draaipunt door de slag. |
| 03 | 03, 16, 34 | De bewegende plaat verdwijnt langs een cirkel. De fragmentshader in `src/surface.js` knipt het staal buiten 2,317 m af. In 34 ontbreekt de sponning die een dergelijke overgang zou verklaren. | Bekijk de beweging zonder afkappen, van beide zijden en onder een strijkhoek. Een vaste lip moet het opgeborgen deel verbergen. |

### P1 · Storend in de gewone kijkroute

| Nr. | Camera | Waarneming in 4.0 | Gewenste correctie |
|---|---|---|---|
| 04 | 02, 26 | Op afstand overheersen vlekken op het metaal. Vooral links boven het hart vallen de naden weg. | Laat één breed lichtverloop de plaat dragen. Bewaar het sterkste lokale contrast voor de binnenste rozet. |
| 05 | 03 | De halve opening heeft dubbele, los op elkaar liggende bladpunten. Tussen de scherpe punten lopen diepe blauwe wiggen. | Controleer de vrije omtrek op kwart-, halve en driekwartslag. Vorm een samenhangende neus per sector. |
| 06 | 04, 18 | De bovenrand van de voorste korte punt heeft zichtbare knikken vóór het uiteinde. De helderheid verspringt driehoek voor driehoek. | Verdeel de segmenten volgens de kromming en maak de normaal doorlopend tot aan de vouw. |
| 07 | 16, 36 | Rond het sluitpunt waaieren de brede vlakken uit tot een vlakke ster. Welke plaat boven de volgende ligt, is alleen verder naar buiten leesbaar. | Laat de dikte beheerst afnemen en controleer de volgorde over alle twintig overgangen, ook de laatste naar de eerste. |
| 08 | 02, 16 | De buitenrand draagt een brede, vrijwel gelijkmatig donkere band. De afname is in de shader gekoppeld aan afstand tot het ringhart. | Laat de lip en de afstand tot de zitting de slagschaduw bepalen. |
| 09 | 35 | Aan de achterzijde vallen het ringlichaam, de bevestigingen en de buitenste bladstrook samen in een zwart silhouet. De wandlamp ernaast is helder. | Beoordeel de achterzijde in normaal zaallicht en apart met invullicht. Scheid vormverlies van onderbelichting. |
| 10 | 01, 08 | De linker leuninglamp is één wit vlak. De rand van de bak, het glas en de bevestigingen verdwijnen over grote lengte. | Houd de lichtbron helder met een afleesbare sponning en onderbrekingen bij de klemmen. |
| 11 | 07, 08, 26 | Haaks kruisende roosterlijnen lopen in het verre deel van de helling samen tot heldere en donkere banen. | Vergelijk een stilstaand beeld met meerdere monsters en een langzame wandeling. Behoud het grove vakritme op afstand. |
| 12 | 06, 19 | De rode klem heeft grote lege rechthoekige vakken naast de stang. Het aangrijppunt op de ring is zelfs van dichtbij lastig te volgen. | Maak de beide klemwangen, de zitting en het loopvlak van de stang zichtbaar. |
| 13 | 09, 23 | De bogen lijken op hun smalle uiteinden op de grond te staan. De zeer dunne uitstulping van de voetplaat verdwijnt op ooghoogte. | Geef lijf en flens een gemeenschappelijke voet met zijsteun en vloerankers. Houd de loopbreedte vrij. |

### P2 · Vorm of materiaal schiet van dichtbij tekort

| Nr. | Camera | Waarneming in 4.0 | Gewenste correctie |
|---|---|---|---|
| 14 | 04, 16 | Het geborstelde metaal heeft één grove wolkstructuur. De korrel volgt de lokale UV’s, maar de anisotropierichting in `src/surface.js` volgt de wereldpositie rond de ring. | Koppel ook de richting van de metaalglans aan de lokale bladtransformatie en vergelijk dezelfde plaat in twee standen. |
| 15 | 05 | De oranje kern heeft een felle gele plek en een dunne donkere dwarsnaad. De overgang naar de opstaande zijranden is vlak. | Controleer lens, klem en schaduw afzonderlijk bij gedoofde en brandende lamp. |
| 16 | 05, 20 | De smalle punten van de verhoogde symbolen verdwijnen in brede lichte afschuiningen. | Maak de afschuining smaller en houd een duidelijk bovenvlak over tot dicht bij de punt. |
| 17 | 20, 34 | De langwerpige donkere sleuven onder de symboolbaan houden onder een schuine hoek hetzelfde zachte randje. Een binnenwand is onleesbaar. | Geef de sleuven een profiel en bodem. De binnenwand moet een deel van de bodem aan het zicht onttrekken. |
| 18 | 05, 20 | De gegraveerde bogen, de rand en het vlak achter de tekens dragen een vergelijkbaar sterk fijn patroon. Hierdoor verdwijnt het verschil tussen gietwerk en bewerkt metaal. | Reserveer de fijnste glans voor bewerkte randen en laat het grote veld rustiger reageren. |
| 19 | 06 | De schuine lichte kast boven de slangkoppelingen heeft een vrijwel wit, rechthoekig eindvlak. Zijn aansluiting op de arm is onduidelijk. | Toon het draaipunt en de naad van de kap in zijaanzicht. |
| 20 | 08, 21 | De dwarsverbanden onder de helling verdwijnen rechtstreeks achter stijlen en door elkaar. Lasplaat of uitsparing is bij de voorste knoop moeilijk te herkennen. | Leg een doorsnede door het kruis en plaats de profielen in verschillende vlakken met een gemeenschappelijke knoop. |
| 21 | 21 | De brede ligger lijkt boven de korte kolomkop te rusten op een smal, donker contact. De voorste bout verklaart de aansluiting maar ten dele. | Maak oplegplaat en randafstand van de bevestiging afleesbaar van onderen. |
| 22 | 09, 10 | De binnenste flens geeft over de hele boog een vlakke lichte strip. Het kleine kantje is alleen op de dichtste rib te onderscheiden. | Behoud het smalle kantje en geef het bij strijklicht een eigen reflectie. |
| 23 | 10 | De tussenvelden hebben een opvallend gelijkmatige korrel en nauwelijks toonverschil tussen vlak en ribvoet. | Voeg plaatselijk occlusie bij de oplegging toe. Houd de middenvelden rustig. |
| 24 | 12 | De treden ogen als losse zwarte stroken met een gele lijn. De voorrand gaat optisch over in het stootbord. | Profileer de neus en laat de antislipstrook op het horizontale vlak aansluiten. |
| 25 | 11, 28 | Beide deurhelften eindigen boven de gele markering. Een onderste geleiding is bij de middennaad nauwelijks te herkennen. | Werk de dorpel in doorsnede uit en controleer hem met de deur open. |
| 26 | 14, 27 | In de zijwand van de beige monitor zijn de luchtsleuven uitsluitend als zwarte streepjes te lezen. Ze missen diepte onder de schuine kijkhoek. | Geef de kap wanddikte, open sleuven en een terugliggende afscherming. |
| 27 | 14, 25 | De zwarte bureausnoeren maken hoekige bochten. Naast de microfoonvoet is de overgang van recht naar gebogen abrupt. | Gebruik vloeiende bochten met een herkenbare kabelinvoer en behoud contact met het blad. |
| 28 | 15 | De spiegelvlekken op het schuine staal lopen door over de zwarte bedieningsvlakken. Vooral de kleine toetsen links onder worden moeilijk leesbaar. | Scheid de ruwheid van poederlak, kunststof en glas. |
| 29 | 15 | Boven beide dubbele groene lampen zit hetzelfde lege zwarte vak. Op ooghoogte oogt dit als een ontbrekend instrument. | Maak een herkenbare meter of een gesloten afdekplaat met bevestiging. |
| 30 | 14, 31 | De toetsvlakken lezen als platte blokjes met dezelfde stand van voor naar achter. Vooral de spatiebalk draagt één lange vlakke reflectie. | Varieer de rijhelling, hol de gewone kappen en bol de spatiebalk. |
| 31 | 25 | De hand en het raster lijken direct op het vlak te staan. De donkere schermrand biedt weinig aanwijzing voor een beschermruit. | Laat het beeld onder een dunne rand en een beheerste spiegeling liggen. |
| 32 | 13, 27 | De fronten van het meetrek zijn rijk gevuld, maar bij de aangesloten kabels blijft het verschil tussen bus, stekker en snoer gering. | Modelleer busrand en trekontlasting op de zichtbare aansluitingen. |

### P3 · Ontbrekende of moeilijk herkenbare onderdelen

| Nr. | Camera | Waarneming in 4.0 | Gewenste correctie |
|---|---|---|---|
| 33 | 05 | Onder de beweegbare V is een donkere rechthoek zichtbaar waarin het einde van de geleiding verdwijnt. | Laat aanslag en zijgeleiders in de opgetilde stand zien. |
| 34 | 06, 19 | De rode schotten tonen veel blanke lak tussen de ribben. De plaats van de demontabele verbinding is onduidelijk. | Voeg alleen op de dragende plaatsen een kop en ring toe. |
| 35 | 08 | Het einde van de schuine roostervakken gaat nagenoeg naadloos over in het vlakke bordes. | Markeer de oplegging met een eindprofiel dat in profiel de hellingsknik volgt. |
| 36 | 09, 22 | De lichte dwarsdrager hangt onder vier buizen. Op de voorste drager zijn bevestigingen rond de afzonderlijke buizen moeilijk te volgen. | Sluit de beugels om de buizen en toon de moeren aan de onderzijde. |
| 37 | 22 | De slanke trekstangen verdwijnen tegen de gebogen schaal. De overgang van de verticale stang naar de schuine boog blijft onduidelijk. | Draai de bovenplaat mee met het lokale raakvlak en houd de stang verticaal. |
| 38 | 10, 23 | De fijne deling in het lijf van de rib loopt dood bij de lichtere lip. De sectorverbinding is onduidelijk. | Werk de koppeling uit met een eindplaat of zichtbare verbindingsnaad. |
| 39 | 12 | De leuningstaanders eindigen op kleine donkere blokken. Aan de bordeszijde ontbreekt een leesbare overgang van buis naar voet. | Toon huls en oplegplaat, zonder het vrije pad te versmallen. |
| 40 | 11, 28, 29 | De toegangslezer heeft een diepe zwarte kast. De plaats waar die op de wand steunt verdwijnt in het zijaanzicht. | Laat de achterplaat aantoonbaar aansluiten op de wand aan beide zijden van de doorgang. |
| 41 | 13 | De voorste armsteun steekt als een balkje naast het stoelkussen. Het dragende onderdeel onder de zitting verdwijnt. | Toon de verbinding tussen steun en stoelbak bij lage ooghoogte. |
| 42 | 14 | Het opstaande cijferpaneel links van het scherm heeft twaalf vrijwel identieke lichte vierkantjes. De functies zijn moeilijk te onderscheiden. | Geef de toetsen een consistente legenda of onderscheid functiegroepen met kleur. |
| 43 | 14, 24 | De papieren naast de bediening dragen voornamelijk evenwijdige lijnen. Dichtbij ontbreekt de structuur van een dienststaat. | Maak de kop, tijdkolom en een paar ingevulde regels herkenbaar. |
| 44 | 25 | De drie statuslampen staan rechts van het scherm. In referentie 091 zitten ze links. | Verifieer de gewenste uitvoering aan de hand van de bedieningspositie. Dit is een gedocumenteerde afwijking van één foto. |

### P4 · Afwerking bij korte kijkafstand

| Nr. | Camera | Waarneming in 4.0 | Gewenste correctie |
|---|---|---|---|
| 45 | 34 | De kleine verzonken cirkel op het blad heeft een kantige buitenomtrek en een bijna zwarte kern. | Controleer na de herbouw of deze bevestiging nog een functie heeft. Verfijn alleen zichtbare koppen. |
| 46 | 10, 22 | De grijze schaafplekken liggen vooral op de lichte flens, ook hoog in de boog buiten handbereik. | Koppel slijtage aan montagepunten en het onderste deel van de passage. |
| 47 | 23 | De gekleurde vloerbanen hebben over de hele kruising dezelfde gave rand en verzadiging. | Beperk slijtage tot de looplijn over de bocht. Behoud de bedoelde onderbreking in rood. |
| 48 | 13, 14 | De lichte bekers hebben een dunne, donkere bovenzijde. Wanddikte en binnenruimte zijn op het bureau moeilijk te onderscheiden. | Geef de zichtbare beker een binnenwand met een afgeronde drinkrand. |
| 49 | 14, 31 | De ruimte tussen de toetsgroepen en de lichte bovenkap is één egaal donker vlak. | Zorg voor een smalle contactschaduw aan de voet van hoge toetsen. |
| 50 | 27 | Op het rek hangen de twee verbindingssnoeren in grotendeels identieke vlakke bogen. | Varieer de vrije lengte en laat de kabels vlak na de stekker eerst recht uitlopen. |

## Volgorde van de volgende beoordeling

1. Bekijk 02, 04, 16, 18, 34 en 36 in grijs en met draadmodel. Beoordeel doorsnede, overlap en de aansluiting op de ring. Herhaal met de halve opening van 03 en de rugzijde van 35.
2. Controleer de poort vanaf de helling in 01 en 08, daarna van dichtbij in 05, 06, 19 en 20. Bekijk de onderzijde in 21. Houd dezelfde camera’s en uitsnede.
3. Loop de gang via 09 tot en met 12 en vergelijk de bevestigingen in 22, 23, 28 en 29. Behoud de gekleurde routes en de vrije doorgang.
4. Controleer regie en bediening in 13 tot en met 15, 24 tot en met 27 en 31. De afwijkende letters op het toetsenbord zijn bewust aangebracht in `src/operations.js`. Laat ze intact.
5. Gebruik 07, 17, 26, 30, 32 en 33 voor de gezamenlijke lichtcontrole. Schakel terug naar het normale zaallicht vóór de vergelijking. Leg resterende afwijkingen apart vast.

Deze lijst beschrijft het vertrekpunt in 4.0. Een bevinding geldt pas als opgelost na controle van hetzelfde detail in de nieuwe versie.
