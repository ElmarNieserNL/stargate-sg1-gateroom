# Iris, handpalmlezer en ontluchting

## Zelf proberen

Volg de groene lijn naar de regie. Ga voor het middelste raam staan. Met **E** of **×** bij het toetsenbord open je de adrescomputer. Kies een bestemming met links of rechts en start met **E** of **×**. In de poortzaal kun je ook direct met **E** of **×** activeren.

Zodra de verbinding stabiel is, kun je de Iris sluiten. Verlaat de computer met **Esc** of **○** en ga een halve meter naar rechts. Kijk omlaag naar de schuine lezer. Wacht tot de aanwijzing voor de Iris verschijnt en druk **E** of **×**. De knop op de computer bedient dezelfde aandrijving. In de loopstand en op de computer werken **I** en **L1** ook op afstand. De toets kun je wijzigen bij *Camera en geluid*. Daar kun je ook de cameratrilling uitzetten.

In de fotostand (**P**) regelt *Irispositie* de slag. De toets **I** bedient de motor. **L1** laat in deze stand de camera dalen. Met de punttoets ga je precies 1/24 seconde vooruit. De nummers hieronder staan in de fotolijst. De [cameragegevens](VIEWS4.json) bevatten de laatste 26 opnamen vanaf nummer 66.

| Fotostand | Opname | Waarop letten |
|---|---|---|
| 74 | Handscanner | Verzonken plaat, indicatoren, trekontlasting en uitlezing |
| 75 en 76 | Vrije opening en gesloten lamellen | Licht op de metalen ring en afscherming van de actieve verbinding |
| 77 | Sluiting in beweging | Overlap en dikte van de plaatranden bij 55,7% slag |
| 78 | Ontluchting | Aansluiting van de nevel op het mondstuk, 26,813 s na de start |
| 79 | Vortex vanuit de regie | Uitbarsting door het raam op 27,1 s |
| 88 | Iris door het glas | Zicht op de gesloten rozet vanuit de regie |

De rondleiding (**T** vanaf het startscherm) start de adreskeuze op 01:31. De uitbarsting piekt op 01:58,10. De Iris sluit van 02:02,60 tot 02:04,76 en opent van 02:51,00 tot 02:53,16.

## Wat de beelden ondersteunen

De [beeldindex](SOURCE_INDEX.md) en het [bronregister](../REFERENCE_REGISTER.md) geven herkomst en bewijskracht per onderwerp. Onderstaande keuzen gelden voor de demo.

| Onderwerp | Zichtbaar of beschreven | Interpretatie in het model |
|---|---|---|
| Gesloten rozet | [050, schijf in opslag](https://rdanderson.com/stargate/locations/images/215-iris.jpg), [053, vanaf de helling](https://www.stargate-fusion.com/uploads/records/193/df3e34f68dc042135e41-detail.jpg?v=dbede14e483c23e7930399805127109d) en [054, schuin aanzicht](https://www.gateworld.net/wiki/images/c/c1/Iris.jpg) tonen een gedempt metalen vlak met gebogen naden en korte punten rond het hart. | De verborgen draaipunten, het aantal bewegende delen en de richting van de afzonderlijke punten zijn afgeleid. De opslagfoto toont één gesloten schijf. |
| Aantal lamellen | De [beschrijving op GateWorld](https://www.gateworld.net/wiki/Iris) en een [werkend fanprototype](https://imgur.com/gallery/first-completed-prototype-of-stargate-sg-1-iris-replica-q0RAlFJ) geven verschillende aanknopingspunten voor de verdeling. | Twintig sectoren van 18° leveren een leesbaar patroon en voldoende overlap. Het exacte aantal in de serie blijft onzeker. |
| Bediening | [091, lezer naast een hand](https://www.stargate-fusion.com/uploads/records/633/3b45ea500705f11be2c9-detail.jpg?v=3828570c1d22c55655c8464dbe9307d4), het [lexicon](https://rdanderson.com/stargate/lexicon/entries/iris.htm) en het [transcript van Hallucinations](https://www.stargate-fusion.com/series/1-stargate-sg-1/6-saison-6/122-hallucinations/transcript-vo.html) ondersteunen een lokale handbediening. | Het front van 253 × 321 mm, de ingetekende hand, de uitlezing en de kleuren zijn eigen ontwerp. De lampen zitten rechts. In beeld 091 staan ze links. |
| Drukontlasting | [008, steun en leidingwerk](https://rdanderson.com/stargate/locations/images/215-gate3.jpg) en [060, nevel naast de ring](https://3.bp.blogspot.com/-4mUMgcqn4jI/V4WjLal3r8I/AAAAAAABEk4/W5kAnrW9JtQlUSQRxjmhyBM5RaJDO7-gQCLcB/s1600/Stargate_SG-1_1-01_003b.jpg) tonen de ruimtelijke relatie. De bron van de nevel is onduidelijk. | Vier uitlaten en twee drukpulsen verbinden de leiding zichtbaar met de activering. De precieze positie, timing en uitstroom zijn ontwerpkeuzen. |

Voor de uitbarsting bieden de beelden 061–065 en het [interview over de oorspronkelijke effecten](https://www.gateworld.net/news/2020/07/stargate-vfx-supervisor-creating-kawoosh-effect-sg1-early-days/) context. De demo berekent het [wateroppervlak](FLUID.md), de damp en het [geluid](AUDIO4.md) zelf.

## Mechanische opbouw

In [iris.js](../src/iris.js) draagt ieder van de twintig stijve delen een hoofdplaat met een huid van 6 mm, een korte tegengesteld gebogen punt van 4 mm en een verzonken bevestiging. Voorvlak, keerzijde, zijkanten en omgezette rand zijn geometrie. Eén lamel telt 1.474 driehoeken, samen 29.480 vóór afscherming. De twee lokaal opgebouwde texturen van 512 × 512 pixels sturen kleur en ruwheid. De borstelrichting beweegt met het blad. Verschillende UV-verschuivingen en kleine toonverschillen onderbreken de herhaling.

De as ligt op 3,16 m boven het nulpunt. De binnenlip in [ring.js](../src/ring.js) heeft een straal van 2,286 m. Het watervlak en de dekkingsproef gebruiken 2,299 m. De proef bestrijkt dus ook 13 mm achter de lip. In [surface.js](../src/surface.js) vallen fragmenten van lamellen buiten 2,317 m weg om het opgeborgen deel achter de ring te verbergen.

De motor in [clock.js](../src/clock.js) doorloopt de slag in 2,16 s. Bij sluiting loopt de fase *u* van 0 naar 1. De resterende draaihoek is `1,05 × (1 − 3u² + 2u³)` radiaal per blad, ongeveer 60,2° bij aanvang. Elk blad draait rond een vast punt op een straal van 2,451 m. De plaats volgt uit de verschuiving van dat punt bij rotatie. De laatste 10% van de slag brengt het geheel 6 mm naar voren in de zitting. Openen volgt dezelfde baan terug. De afmetingen blijven constant. Bij volledige opening vervalt de tekenopdracht voor de lamellen.

De drie lampen op de lezer geven open (groen), beweging (oranje) of gesloten (rood) aan. *SEAL* geeft de sluitfase. *APERTURE* op de toegangspost toont het complement. Beide meters volgen de motor in circa twintig stappen. Halverwege de tijd staat de meter dus op 50% terwijl de geprojecteerde vrije oppervlakte al tot 30,39% is afgenomen.

## Samenloop met de poort

- De vier toestanden zijn `IRIS_OPEN`, `IRIS_CLOSING`, `IRIS_CLOSED` en `IRIS_OPENING`. De motor accepteert één opdracht per slag. Een tweede druk tijdens het bewegen wordt genegeerd.
- Een uitgaand adres starten vereist een volledig geopende, stilstaande Iris. De motor is geblokkeerd vanaf de start tot 28,55 s en tijdens het beëindigen van de verbinding. Op de computer kun je de adreskeuze vóór 25,2 s afbreken.
- In stand-by en bij een stabiele verbinding kun je openen of sluiten. Beëindiging van de verbinding laat de Iris in zijn stand. Terug naar het startscherm herstelt de beginstand.
- Tijdens het sluiten wijkt het actieve wateroppervlak maximaal 122 mm terug. De lichtbijdrage in de omgeving daalt tot 1,8% van de oorspronkelijke waarde. De lamellen houden een lokale blauwe randreflectie en de waterklank blijft gedempt hoorbaar. Deze numerieke factoren zijn artistieke instellingen.
- De loopcamera blokkeert de doorgang vanaf het begin van de beweging, ook vanaf de achterkant. Fotomodus biedt een vrije camera voor inspectie.

## Damp en licht

De mondstukken in [industry.js](../src/industry.js) eindigen lokaal op `(±0,353, 0,420, 0,353)` m. Omgerekend naar de wereldcoördinaten van [vapour.js](../src/vapour.js) liggen de bovenste uitlaten op `(±2,602445, 5,44099, 0,353)` en de onderste op `(±3,413885, 3,17822, 0,353)`. De afronding geeft minder dan 0,003 mm verschil tussen mondstuk en berekend startpunt.

Een korte, zwakkere puls begint op 24,70 s. De hoofdpuls volgt vanaf circa 26,31 s, met 23 ms verschuiving per uitlaat en enkele milliseconden variatie per deeltje. Ieder dampvolume blijft maximaal 2,12 s bestaan. De straal zet uit, stijgt en wijkt uit wanneer de uitbarsting aanzwelt. De verlichting volgt het oranje van de vergrendelingen en het blauw van de poort. Een kortstondige daling in de werkverlichting en de zwaardere laatste slag gaan aan de ontlading vooraf.

De GPU tekent per uitlaat 13 volumes op Compatibility en Performance, 23 op Balanced en High, 34 op Ultra en Cinematic, bij de standaardinstelling voor het vloeistofeffect. Drie dieptemonsters per zichtbare straal gebruiken een gedeeld ruisvolume van 48³ texels. De diepte van de bestaande scène begrenst de integraal bij de wand of de klem. De poortklok bepaalt de positie zodat terugspoelen in fotomodus dezelfde vorm teruggeeft.

## Controle en grenzen

Voer de opdrachten uit vanuit de projectmap. De eerste twee controles gebruiken de CPU. De derde heeft een gebouwde versie en een browser met WebGL 2 nodig.

| Proef | Resultaat |
|---|---|
| `node tools/iris-test.cjs` | 25 frontale projecties met afnemend of gelijk vrij oppervlak. Open waren 115.816 van 115.816 meetpunten vrij. Halverwege waren het er 35.200. Bij volledige sluiting vielen 0 van 1.853.028 punten door een opening. De eindproef gebruikt 1.536 × 1.536 pixels, de overige 384 × 384. |
| Zelfde proef, klok en regie | 100 cycli in stand-by en 100 bij actieve verbinding. Vier toestanden gezien in 10.800 tijdstappen van de rondleiding. Geen gelijktijdige uitbarsting en sluiting gevonden. |
| `node tools/iris-input.cjs` | Acht groepen met gesimuleerde invoer, onder meer bediening via lezer, computer en L1, blokkeringen, menupauze, botsing aan beide kanten, 91 fotostanden en zes profielen. |
| `node tools/cycles4.cjs` | Zeven reeksen van zestien beelden op Intel Iris Xe via ANGLE en Direct3D 11, 640 × 360, Balanced. De telling bleef op 579 buffers, 90 texturen, 6 framebuffers, 290 vertex arrays en 10 programma's. Ook de herbelegging naar J, uitgeschakelde trilling, volledig scherm en het opnieuw laden van de instellingen slaagden. |

De dekkingsproef meet het vooraanzicht op een eindig raster. Volledige mechanische speling, onderlinge doorsnijdingen van alle plaatvolumes en een waterdichte passing zijn hiermee onbewezen. De aandrijving is kinematisch. De verborgen lagering, krachten en een echt mechanisch stangenstelsel zijn buiten het model gebleven. De lezer reageert op een bedieningsactie en verzamelt geen biometrische gegevens.

De [eerste](BLIND-A.md) en [tweede](BLIND-B.md) beeldbeoordeling signaleren een opvallende binnenster, een donkere horizontale schaduw onderaan en vergelijkbare dampvormen links en rechts. Een volgende vormproef kan de overgang van de lange plaat naar de korte punt verlagen en de schaduw per blad toetsen in fotostanden 76 en 77. De damp is een procedurele benadering. Druk, condensatie en stroming rond obstakels worden niet fysisch doorgerekend.
