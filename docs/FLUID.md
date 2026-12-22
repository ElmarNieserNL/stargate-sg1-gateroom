# De waterkolom en de event horizon

De activatie in deze demo bestaat uit één doorlopend, van beide kanten zichtbaar wateroppervlak. Dat oppervlak bolt naar voren, snoert in, krijgt een grillige kop en trekt terug in de ring. Onder elke kijkhoek gebruikt WebGL dezelfde geometrie. Vanuit de controlekamer zie je daardoor een andere doorsnede dan naast de loopbrug.

## Wat de makers beschrijven

| Bron | Conclusie voor de demo |
|---|---|
| [Interview met VFX-supervisor John Gajdecki, The Companion](https://www.thecompanion.app/john-gajdecki-stargate-vfx/) | De ploeg combineerde hogesnelheidsopnamen in een watertank met digitale rimpels. Gajdecki onderscheidt de tv-versie uitdrukkelijk van de film. In de demo verdwijnt de uitstulping in een trillende waterspiegel zonder tweede draaikolk achter de ring. |
| [James Tichenor bij Dial the Gate](https://www.youtube.com/watch?v=pU06FiDUM4A) en [verslag met uitspraken van Tichenor](https://www.stargatearchive.com/news/making-the-stargate-kawoosh/) | De ploeg gebruikte water vanuit verschillende kijkhoeken en combineerde het met een digitale laag. Het profiel van de demo kan daarom ook van opzij, van bovenaf en van achteren worden bekeken. |
| [Cameraman Jim Menard over praktische projectie en bewegend licht](https://josephmallozzi.com/2008/08/13/august-13-2008-special-guest-blogger-stargate-director-of-photography-jim-menard-your-favorite-ronon-line-and-the-weird-food-purchase-of-the-day/) | Menard bespreekt projectie in de ring en koel gereflecteerd licht via bewegende spiegelfolie. De lichtbron combineert helderblauwe middentonen en bijna witte accenten. |
| [GateWorld, Energy vortex](https://www.gateworld.net/wiki/Kawoosh) en [Richard Dean Anderson, Lexicon](https://rdanderson.com/stargate/lexicon/entries/stargate.htm) | De onstabiele uitbarsting volgt op de laatste vergrendeling en gaat over in een trillend vlak. De tijden en afmetingen hieronder zijn ontwerpkeuzes. |

### Wegwijzer voor beeldvergelijking

| Onderwerp | Externe referentie |
|---|---|
| Uitbarsting in de Gateroom | [Zijaanzicht bij Slashfilm](https://www.slashfilm.com/img/gallery/how-stargates-team-practically-created-the-unstable-vortex-effect/the-unstable-vortex-kawoosh-effect-in-emmerichs-stargate-was-tricky-to-replicate-1751917975.jpg) |
| Waterkolom tegen een donkere omgeving | [GateWorld, buitenopname](https://www.gateworld.net/wp-content/uploads/2024/04/stargate-kawoosh-02.jpg) |
| Verhouding tussen vlak, ring en loopbrug | [Children of the Gods, beeld 0356](https://www.gateworld.net/gallery/displayimage.php?album=12&pid=21623) |
| Blauwe gloed op metaal | [Chain Reaction, productiefoto](https://gateworld.net/gallery/albums/sg1_season4/415-ChainReaction/photos/415_chainreaction_02.jpg) |
| Testopname en vergelijking tussen film en serie | [Beeldmateriaal bij het interview met Gajdecki](https://www.thecompanion.app/john-gajdecki-stargate-vfx/) |

De zoekdienst leverde in deze deelopdracht wel verwijzingen en bijschriften, maar geen bruikbare beeldbestanden voor een eigen meting per videoframe. De tijdlijn is afgestemd op de demo. De visuele tests hieronder betreffen rechtstreeks bekeken WebGL-renders. Geen foto, videospoor, bestaand model of beeld uit de serie is in deze shaders opgenomen.

## Vorm, timing en optiek

De bron staat in `src/fluid.js`. De hoofdtijdlijn staat in `src/clock.js`. Alle tijden zijn seconden vanaf de start van het kiezen.

| Moment | Beeld |
|---|---|
| 26,4 | Een onregelmatig lichtfront vult de opening vanuit het midden. Het materiaal schuift 13 mm onder de metalen binnenrand om een kier bij strijklicht te voorkomen. |
| 26,47–27,10 | De schil strekt uit langs de lokale Z-as. Een kubische spline langs zestien profielpunten vormt de aanzet, de hals en de gekrulde kop. Het nominale voorste profielpunt ligt 4,30 m voor het ringvlak. Turbulentie en druppels overschrijden die afstand plaatselijk. |
| 27,11–28,09 | De hals trekt samen. Reeksen druppels komen los van afzonderlijke plooien. De oppervlakte keert terug in het vlak met een gedempte radiale golf. |
| Vanaf 28,55 | Een doorlopend veld met grote en kleine golven blijft bewegen. Na de terugslag daalt de geometrische dichtheid. Het materiaal blijft per beeldpunt berekend. |
| Sluiting | Na 0,15 s erodeert het oppervlak vanaf de rand. De geometrie verdwijnt uiterlijk na 1,33 s. De bediening keert na 1,6 s terug naar stand-by. |

De shader gebruikt een eigen periodiek golfveld met 35 componenten. Twee kleurkanalen slaan de analytische hellingen op. De andere kanalen bevatten hoogte en fase. Meerdere bewegingsrichtingen breken de herhaling. Een gebroken kijkstraal bemonstert een virtuele tweede waterlaag. Een kijkhoekafhankelijke glans, teruglopende rimpels en fijne golfjes geven beweging aan de rand. Bij de golfkop komt de detaillering uit een driedimensionaal ruisveld met meerdere frequenties en vervormde coördinaten. De druppels volgen dezelfde vormfunctie als de waterkolom. Ze worden op diepte getest en schrijven geen diepte.

Dit is een procedurele benadering. De shader lost geen stromingsvergelijkingen op. De optische breking toont een interne lichtlaag. Er wordt geen andere wereld achter de ring gerenderd. Met een camera midden in de kolom kan de binnenkant van de schil zichtbaar worden.

## Vijf ontwikkelrondes

1. De eerste reeks van negen aanzichten toonde een herkenbaar profiel. Op de kop waren witte, uitgerekte driehoeken te zien. Op het rustige oppervlak waren de contrasten te hard.
2. De tweede reeks verving de uitgerekte hoekcoördinaten door een driedimensionaal ruisveld van 48³ texels. Nieuwe monsters legden de witte accenten op afzonderlijke plooien. De hoge lichten kregen meer tekening.
3. Een reeks van zestien tijdstippen liet zien dat losse deeltjes ver van de kop een kunstmatige krans vormden. Deeltjes worden nu in groepjes op het vervormde oppervlak geplaatst. Bij de eerste proef met nevel waren nog grote ronde vlekken te zien.
4. De transparantie, straal en vorm van de nevel zijn aangepast. Zijaanzichten, een frontaal beeld en een beeld in de laagste stand zijn opnieuw beoordeeld. De witte vlekken verdwenen en de fijne druppels bleven zichtbaar.
5. In de samengestelde scène zijn onder meer beelden 11, 12, 14, 21 en 22 bekeken. Bij 21 ontbrak detail in het rustige water naast de metalen rand. Extra bewegende, capillaire golfjes en smalle lichtstrepen geven de close-up structuur. De shader verzwakt ze op afstand om flikkering tegen te gaan. De samengestelde beelden 21, 11 en 12 zijn opnieuw bekeken.

## Belastingsprofiel

| Voorinstelling | Driehoeken tijdens de uitbarsting | Driehoeken na de terugslag | Maximaal aantal punten |
|---|---:|---:|---:|
| Compatibility | 6.912 | 6.912 | 0 |
| Performance | 21.600 | 6.912 | 800 |
| Balanced | 21.600 | 21.600 | 1.950 |
| High | 55.296 | 21.600 | 3.000 |
| Ultra | 55.296 | 55.296 | 4.760 |
| Cinematic | 110.592 | 55.296 | 7.400 |

Per cameradoorgang gebruikt het effect nul tekenopdrachten bij stilstand, één voor het water en eventueel één voor de spray. Een afzonderlijke spiegeldoorgang kan deze opnieuw uitvoeren. Voor de vier geometrieniveaus en de spray samen worden 3.360.000 bytes aan buffers aangemaakt. Drie texturen inclusief mipmaps gebruiken samen 942.456 bytes aan ruwe gegevens. Interne reserveringen van de driver zijn hierin niet meegerekend.

### Geïsoleerde regressietest

De test draaide in Chrome met WebGL 2 via ANGLE en SwiftShader. De camera stond op (5, 3,9, 6,9) m en keek naar (0, 3,16, 1,9) m met een verticale beeldhoek van 49°. Alle zes profielen doorliepen tien meetpunten per cyclus. Die punten waren stand-by, 20,00 s, 26,54 s, 26,90 s, 27,10 s, 27,67 s, 28,01 s, 30,00 s en vervolgens 0,72 en 1,59 s na het sluitcommando.

- RGBA16F op 360 × 216 doorliep drie cycli per profiel, in totaal 180 beelden.
- RGBA8 op 320 × 180 doorliep twee cycli per profiel, in totaal 120 beelden.
- Geen WebGL-fout of niet-eindige RGB-waarde bij teruglezen. Er kwamen gedurende de cycli geen WebGL-buffers, programma’s, vertex arrays of texturen bij. De opruimfunctie gaf alle getelde eigen objecten vrij.
- De som van het groene kanaal varieerde tussen herhalingen maximaal 0,00012%. Transparante deeltjes kunnen door afronding kleine verschillen geven.
- Op High bedekte de waterlaag in de HDR-test bij de piek 24,47% van het beeld, in stabiele toestand 14,54% en na sluiting 0%.

De test meet de waterlaag zonder de rest van de scène. De resultaten geven geen framerate voor de Iris Xe of de RTX 5090.

