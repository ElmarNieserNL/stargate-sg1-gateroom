# Iris Xe en aangepast detailniveau

## Wat de renderer overslaat

De grootste winst zit in de extra dieptepass. De twee zwaarste statische batches van de poort bevatten tijdens de eerste meting samen ruim 208.000 driehoeken. Voorheen ging ook alle kleine reliëf in de voorafgaande dieptepass mee. In de nieuwe variant doet die pass op Compatibility, Performance en Balanced alleen de ondoorzichtige vlakken groter dan 10 cm². Ieder kleiner vlak schrijft in de gewone kleurpass nog steeds zijn diepte. Een schroefkop behoudt daardoor ook met een geïntegreerde GPU zijn silhouet.

Een tweede indexbereik is voor de blikrichting naar de poort. De CPU berekent per driehoek een bovengrens voor het inproduct van geometrische normaal en de vector naar de camera binnen de kijkzone. Alleen vlakken die daar gegarandeerd van de camera af wijzen, vallen af. Zodra de camera buiten die zone komt, kiest de renderer het volledige bereik. Bewegende delen worden voor deze toets overgeslagen. Een extra frustumtest voorkomt tekenwerk voor de kantoorruimte als deze volledig buiten beeld valt. Glas en uitsneden houden hun reguliere pad. Bij een uitbreiding van de ruimte moet de begrenzing van het volume achter z = 13,8 m in de renderer opnieuw worden gecontroleerd.

Het volledige indexbereik blijft beschikbaar voor schaduwen, vlakreflecties, High, Ultra en Cinematic. De runtime gebruikt waar mogelijk 16-bits indices. De waarde 65535 is gereserveerd voor primitive restart. De CPU-bake leest ongewijzigde indexlijsten en de originele vertexvolgorde. De afgeleide buffers worden pas na de bake-decodering opgebouwd. De vereenvoudigde shader wordt alleen gebruikt bij profiel 0 of 1 zonder vlakreflectie met de bilineaire schaduwinstelling. Een wijziging van de instellingen kan bij de eerste wissel eenmalig compilatietijd kosten.

## Controle tijdens ontwikkeling

De F1-proef gebruikte de tussentijdse V2-scène en Chrome met ANGLE D3D11 op Intel Iris Xe, profiel Performance, 1424 × 801 pixels. Dezelfde camera en klokstand zijn per meting opnieuw ingesteld. De eerste beelden warmden de twee shaderpaden en schaduwkaarten op. Voor het meten werd één pixel teruggelezen om te wachten tot het tekenwerk klaar was. De 22 standpunten zijn telkens in de volgorde A, B, B, A doorlopen. Beide paden hadden dezelfde indextypen. A gebruikte het volledige bereik en de algemene shader, B de extra selectie en vereenvoudigde shader.

| Grootheid | A | B |
|---|---:|---:|
| Gemeten beelden | 44 | 44 |
| Ingestuurde driehoeken per beeld, alle passes | 1.076.629 | 597.660 |
| Tekenopdrachten per beeld | 129,7 | 125,2 |
| Gemiddelde tekentijd met synchronisatie | 37,59 ms | 34,45 ms |
| Mediaan | 35,35 ms | 32,40 ms |

Alle 22 RGBA-buffers waren in een aparte pixelcontrole per byte gelijk. Dat gold ook voor de zes expansiehoeken. In twee eerdere proeven veranderden op de controlekamerfoto zes kleurwaarden bij het herordenen van overlappende vlakken. Daarop is de oorspronkelijke volgorde behouden en wordt de kortere lijst enkel gekozen als de volledige achterruimte buiten het kijkvolume ligt. Een te grove drempel van 50 cm² voor de dieptepass is verworpen omdat die bij macro-opnamen meer werk in de kleurpass opleverde.

Deze korte meting toont 44,5% minder ingestuurde driehoeken. De tijdwinst was kleiner en wisselend per camera. De computer deed ook ander werk en de meting sluit onder meer beeldpresentatie, UI, audio en het bijwerken van animaties uit. Voor de werkelijke beeldsnelheid geldt de afzonderlijke routebenchmark op de uiteindelijke build. De scène kan daar een andere hoeveelheid geometrie bevatten.

## Herhalen

In de projectmap met Node, Playwright en Chrome kan de test worden herhaald.

```powershell
node tools/lodbench.cjs herhaling 1 1424 0,1,1,0 1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22
```

De uitvoer staat in `work/lodDev/herhaling.json`. De korte test kapt de uitvoer af als het tekenen te lang duurt. Controleer het aantal regels onder `rows` en het aantal gecontroleerde beelden onder `checks`. Op een trage machine kan de controle worden opgesplitst in kleinere groepen standpunten.
