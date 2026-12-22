# Geluid · De Iris en de laatste vergrendeling

## Wat je hoort

In de poortzaal komt de ontgrendeling van onder de ring. De aandrijving zet aan en remt af met dezelfde curve als de lamellen. Twee afzonderlijke glijgeluiden aan weerskanten verschuiven van gewicht tijdens de slag. De twintig contactmomenten volgen de verplaatsing van de aandrijfring. De lamellen bewegen gelijktijdig. Bij het sluiten valt het mechanisme zwaarder in de zitting dan bij het terugtrekken. De lage natrilling van de draagconstructie klinkt door nadat de motor stopt.

Aan het bureau hoor je eerst het lokale relais. De mechaniek bereikt je gedempt via het glas. Bij een gesloten Iris blijft de lage resonantie van een actieve verbinding hoorbaar. De waterlaag zakt naar 17% van de oorspronkelijke amplitude. De luchtinlaat, elektrische wandkast en trapbron zijn drie meter mee verschoven met de westelijke vleugel.

| Tijd na begin van kiezen | Gebeurtenis | Ontwerp |
| --- | --- | --- |
| 0 s | Voorbereiding | Relais, leeskop en aandrijving op afzonderlijke posities |
| 0–25,2 s | Zeven cycli | De versnelling volgt de ring. Elke volgende vergrendeling krijgt meer gewicht. Bij de laatste drie slagen resoneert de draagconstructie mee. |
| 24,70 s | Eerste drukontlasting | Vier zacht openende ventielen op de gemodelleerde uitlaten |
| 25,20–26,18 s | Energieopbouw | Een stijgende toon met onregelmatige luchtstroming en een zwaardere grondtoon |
| 26,20–26,30 s | Korte adempauze | De voeding en de omgevingslaag nemen af. De klank van het staal sterft uit. |
| 26,31 s | Hoofdontlasting | De vier uitlaten krijgen iets andere aanzetten en drukcurven. |
| 26,40–28,55 s | Vortex en terugslag | Een bewegende waterbron, een drukfront onder de ring en twee korte trillingen aan de zijkanten |
| Vanaf 28,55 s | Stabiele verbinding | De waterlaag en ventilatie blijven achter. In de regie is de computer weer goed hoorbaar. |

De dubbele ontluchting, het tempo en de klankkleur zijn ontwerpkeuzes. Uit de beschikbare bronnen is geen exacte geluidsmeting of ventielvolgorde af te leiden. De demonstratie bevat uitgaand kiezen. Het sluiten voor een inkomende verbinding wordt in de serie ook getoond.

## Bronnen en afwegingen

- [Heroes, deel 1 · seizoen 7](https://www.stargate-sg1-solutions.com/wiki/7.17_%22Heroes_Part_1%22_Transcript) beschrijft de handbediening in de regie en de bijzondere rol van het zevende contact. De laatste vergrendeling heeft daarom een eigen laagfrequente reactie.
- [The Enemy Within · seizoen 1](https://www.stargate-sg1-solutions.com/wiki/1.03_%22The_Enemy_Within%22_Transcript) beschrijft een hoorbare verbinding achter de gesloten Iris. Er blijft dus laag geluid aanwezig.
- [Window of Opportunity · seizoen 4](https://www.stargate-sg1-solutions.com/wiki/4.06_%22Window_Of_Opportunity%22_Transcript) onderscheidt rotatie, mechanische verplaatsing en daadwerkelijke activering. De geluiden worden apart aangestuurd.
- [Iris · Richard Dean Anderson](https://www.rdanderson.com/stargate/lexicon/entries/iris.htm) beschrijft het metaal, de aanpassing van de bediening en de afscherming. Het geluid van de metalen platen is een eigen synthese.
- [Locatiestudie 3.0](ACOUSTICS.md) documenteert de setfoto’s en de akoestische benadering van de verschillende vertrekken.

De bronnen onderbouwen de volgorde en de functie van de gebeurtenissen. Er is geen originele dialoog, muziek of opname uit de serie gebruikt. Alle golfvormen worden in [audio.js](../src/audio.js) uit gedempte trillingen, frequentieverlopen en gefilterde ruis berekend. De versie telt 22 geplaatste bronnen, twee voetkanalen en 17 doorlopende lagen. De bronbank bevat circa 8,93 MiB aan monofone samples. De liveversie gebruikt Web Audio. De film gebruikt dezelfde partituur met een afzonderlijk stereomodel voor plaatsing en galm.

## Twee luisterrondes en meting

Na de eerste luisterproef overstemde het glijgeluid de geleiding. De tweede afstemming vermindert het breedbandige aandeel, maakt de twintig contacten duidelijker hoorbaar en geeft de aanslag een kortere, dubbele metalen naloop.

Met [audio4.cjs](../tools/audio4.cjs) zijn de signalen voor zowel stilstand als een bestaande verbinding getest. Voer `node tools/audio4.cjs --tour --wav` uit vanuit de projectmap om de meetgegevens en de lokale stereoproeven opnieuw te maken. De onderstaande niveaus zijn RMS per tijdvenster in het gerenderde signaal, met een referentie van 32.768 sample-eenheden. Het zijn geen geluidsdrukmetingen.

| Proef | Gemeten |
| --- | ---: |
| Volledige sluitbeweging inclusief eindslag in de poortzaal | −18,13 dBFS |
| Dezelfde sluitbeweging vanuit de regie | −26,18 dBFS |
| Eerste en laatste rotatie, nabij de poort | −22,07 en −16,71 dBFS |
| Opbouw en korte rust, nabij de poort | −14,81 en −26,93 dBFS |
| Drukgolf en stabiel oppervlak, nabij de poort | −12,64 en −22,70 dBFS |
| Piek van de drie minuten durende stereoproef vóór AAC-encoding | −2,44 dBFS |

De proef op 15, 24, 30, 60, 90, 120, 144 en 240 updates per seconde en met onregelmatige stappen gaf telkens 40 geleidecontacten over sluiten en openen, twee eindstops, twee keer vier uitstoten, zeven vergrendelingen en één vortex. De filmproef telt 8.640.000 stereoframes op 48 kHz. De controle van de klank gebruikt het offline PCM-signaal. De precieze hoofdtelefoonweergave en de fysieke luidsprekers zijn niet gemeten.

Een gesimuleerde Web Audio-graaf controleerde daarnaast de levensduur van tijdelijke bronnen, inclusief pauze en hervatten. Alle 105 gestarte eenmalige bronnen werden vrijgegeven. De maximale gelijktijdige bezetting was negen bij een ingestelde grens van 24. Dit is een logische controle met een nagebootste audioklok.
