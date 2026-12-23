# Deuren, toegangslezers en lift in 4.6

De referenties onderbouwen de werking en opbouw van de onderdelen. De vorm, kleuren, maatvoering en fictieve paneelopschriften sluiten aan bij het bestaande spel. Het precieze fabrikaat van de set is onbekend.

| Familie | Modellering en materiaal | Technische referentie |
| --- | --- | --- |
| P11 | De twee blauwe deuren van lift 28 hebben een eigen sluitkant, een donkere voeg, stalen aanslagen en bevestigingsplaten. De schoenen onder het blad lopen in een groef van 16 mm. Er liggen afzonderlijke slijtstrips en verzonken schroeven op de dorpel. | [Ondergeleiding van Fermator](https://lift-spares.se/nl/products/lower-door-guide-fermator-agh-01p-16mm-groove-1-pair) |
| P12 | De oproepknop heeft een isolatiering, amber lichtgeleider, stalen drukvlak en voelbare pijl. Verder zijn er een pakking, twee sleufschroeven, een klankrooster en een afgewerkte kabelinvoer. De ring en pijl zijn aparte geometrie. | [MoviLift Roma](https://movilift.it/products/roma-pushbutton) |
| P28 | C-1 en R-1 hebben elk twee holle schuifkasten met rubberen eindaanslagen. Het blad heeft platte assen en montageplaten. Bij de bovenrail zijn er rolgeleiders met een ingesloten as. Twee hoogtes voor de optische sensoren, een onderste schoen en een nieuwe afdichting werken het kozijn af. | [ASSA ABLOY SL500, opbouw van rail en ondergeleiding op p. 10](https://www.assaabloyentrance.com/in/en/product-assets/automatic-doors/sl500/user-manual/user_manual_assa_abloy_sl500_en_in.pdf#page=10) |
| P29 | Vier lezers met een eigen kaartgleuf, geleidelippen, sleutelcilinder, locator op de 5, lichtkap en rand, kanaaltjes voor de zoemer en een afgedichte invoer. De indicator volgt de bestaande deurstatus. De sleuf, sleutel en fictieve opschriften horen bij het ontwerp van de demo. | [HID ProxPro 5355, paneelmontage, toetsen en statusled](https://s3.amazonaws.com/s3-absupply-net/images/hid_5355_instructions.pdf#page=3) |
| P30 | Twee actieve deursets en de dichte C-2 delen geperste vlakken met verzonken bevestigingen en vlak liggende komgrepen. De rand van de gemarkeerde drempel heeft een omgezette lip en schroefkoppen. De extra vormdetails van één buitenplaat blijven in dezelfde mesh. | [ASSA ABLOY SL500, technische doorsneden](https://www.assaabloyentrance.com/master-blueprint/nl-be/product-assets/automatic-doors/sl500-s/downloads/product-drawings/Product%20drawing%20-%20ASSA%20ABLOY%20-%20SL500%20S%20-%20Slim%20-%20en%20-%207.0.pdf#page=9) |

## Passing en controles

Een eerste meting wees op doorsnijding van de schuifvlakken met onder meer de massieve wand achter de bekleding. De westwand heeft nu per blad een eigen vrije ruimte. De oorspronkelijke vrije doorgang van 1,68 m, de slag van 888 mm per helft, de aansturing en de spelerbegrenzing zijn behouden. Het onderste en bovenste profiel laten ook de kleine verticale beweging toe.

`node tools/door46.cjs` vergelijkt per deur de volledige bewegingsruimte van twaalf onderdelen met alle statische begrenzingsdozen uit de kamer, de gang en de deurmodule. De berekening gebeurt in het lokale kozijnstelsel en omvat de uiterste verticale beweging van ±1,5 mm. Bij de controle waren er 22.028 vaste meshes per deur in de eerste ronde en 24.623 per deur na de laatste herbouw. Beide controles gaven nul doorsnijdingen boven de tolerantie van 0,01 mm. Het aantal vaste meshes kan veranderen wanneer de inrichting wordt aangepast. De toets gaat over bewegende bladen tegenover hun omgeving. Hij laat de onderlinge passing van onderdelen van hetzelfde blad buiten beschouwing.

De routeproef met `node tools/route.cjs` passeerde beide doorgangen in twee richtingen en controleerde de blokkeerfunctie. Bij de inspectie van de Facility waren er nul gedegenereerde driehoeken, ongeldige normale lengtes, omgekeerde vlakken en gemengde normaalrichtingen.

De eerste 23 beelden bestreken beide zijden van beide actieve deuren, elk gesloten, halfopen en volledig open, plus detailopnamen van de lezers, de drempel, de rail, de rol, de sensor en de lift. Op de lezers bedekte de sleuf vanuit een schuine hoek het opschrift. Voor de tweede ronde is de lip smaller gemaakt en is de tekst verplaatst. De lift en C-2 blijven vergrendeld. De extra sensoren en toetsen zijn gemodelleerde details zonder nieuwe spelinteractie.

De tweede reeks van twaalf beelden bevestigde de aangepaste lezer, de liftknop en de gesloten afdekking van de schuifkasten bij schuine inkijk vanuit beide ruimtes. De vaste doppen en roosters benaderen de interne constructie. Achter het klankrooster is geen actieve luidspreker gemodelleerd.
