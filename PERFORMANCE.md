# Stargate Command 4.6 op Intel Iris Xe

**Advies voor de laptop** — kies Performance met dynamische resolutie op een scherm van 1920 × 1080. In de volledige wandeling bleef het gemiddelde in elk gebied boven 30 fps. De zwaarste afzonderlijke beelden en delen van de vaste test zakten lager. Balanced gaf in de regie en de poortzaal een hogere interne resolutie, maar haalde daar gemiddeld minder dan 30 fps.

De tests draaiden op 23 december 2026 in een apart Chrome-proces zonder zichtbaar venster. Chrome 159.0.8154.113 meldde acht logische processors en Intel Iris Xe 0x9A49 via ANGLE en Direct3D 11. De getallen betreffen de tijd tussen animatieframes van de browser. Ze meten geen fysieke beeldpresentatie, latentie van een Bluetooth-controller of exclusieve GPU-tijd. De RTX 5090 en de doelwaarde van 60 fps bij native 3840 × 2160 zijn niet getest.

## Vrij rondlopen met gesimuleerde controller

Twee volledige routes door C-1, de gang, de trap en R-1, inclusief de handscanner, het afbreken van een adres, een nieuwe verbinding en de terugweg naar de poortzaal. De test gebruikt de gewone spelbesturing en maakt onderweg vijf schermafbeeldingen. Die opnamen en het laden van nieuwe effecten kunnen de langste intervallen beïnvloeden. De duur per profiel mag verschillen.

| Gebied | Performance fps | P99 in ms | Balanced fps | P99 in ms |
|---|---:|---:|---:|---:|
| Poortzaal | 35,0 | 66,6 | 24,2 | 116,5 |
| Gang | 59,9 | 17,0 | 59,3 | 33,1 |
| Trap | 60,0 | 17,0 | 60,0 | 17,0 |
| Regie | 39,4 | 49,6 | 26,5 | 66,6 |
| **Gehele route** | **42,9** | **49,8** | **33,3** | **66,7** |

Performance registreerde 7.008 beelden in 163,5 seconden met 1.094–1.421 interne pixels in de breedte. Balanced registreerde 5.229 beelden in 157,2 seconden met 1.094–1.651 interne pixels. Beide tonen 1920 × 1080 uitvoerpixels. Bij P99 duurde 99% van de intervallen hooguit de genoemde tijd. Een lager getal geeft hier de gelijkmatigere weergave aan.

## Constant draaien in de poortzaal

Versie 4.5 en 4.6 zijn elk in een eigen browser gestart op Performance. De horizontale as van een gesimuleerde standaardcontroller bleef op 0,87 staan. Na acht seconden opwarming is per versie 22 seconden gemeten, zonder tussentijdse schermafbeeldingen. De camera bleef op de startpositie.

| Versie | Beelden | fps | Mediaan in ms | P95 in ms | P99 in ms | Maximum in ms | Langer dan 25 ms |
|---|---:|---:|---:|---:|---:|---:|---:|
| 4.5 | 1.311 | 59,55 | 16,7 | 17,0 | 17,4 | 50,2 | 9 |
| 4.6 | 1.316 | 59,77 | 16,7 | 16,8 | 17,1 | 33,8 | 5 |

De dynamische interne breedte was bij 4.5 tussen 1.094 en 1.190 pixels en bij 4.6 tussen 1.094 en 1.152 pixels. De beide metingen liggen dicht bij 60 fps. De ene ronde per versie en het verschil in resolutie geven onvoldoende basis om een structurele versnelling te claimen. Voor een uitspraak over de ervaren hapering is controle op het scherm met een echte DualSense nodig.

## Ingebouwde test met vaste renderschaal

Elke uitvoering duurt ongeveer 36 seconden. Per profiel is dezelfde route twee keer achter elkaar afgespeeld. Tijdens de benchmark staat de interne schaal vast. De onderstaande fasen zijn van de tweede uitvoering.

| Fase | Performance op 1421 × 799 | Balanced op 1651 × 929 |
|---|---:|---:|
| Overzicht | 46,7 | 37,0 |
| Lopen | 48,8 | 36,4 |
| Detail | 35,8 | 27,7 |
| Adres | 39,1 | 32,1 |
| Vortex | 27,7 | 27,9 |
| Verbinding | 28,6 | 26,9 |
| Sluiten | 32,3 | 26,2 |
| **Totaal in fps** | **38,3** | **31,6** |
| 1000 gedeeld door P99 in ms | 19,9 | 15,1 |

Het totaal is gewogen naar de duur van de fasen. De adresfase duurt het langst. De eerste Performance-test haalde 38,5 fps, de eerste Balanced-test direct na omschakelen 18,4 fps. Die eerste omschakeling had een lange aanloop en sloeg vroege meetpunten over. Shadercompilatie is een mogelijke oorzaak. De tijd per shader is niet geïsoleerd. De oudere 4.5-vergelijking viel samen met werk aan de lichtberekening. Deze meting is voor controle bewaard en is ongeschikt als bewijs van een snelheidswinst.

## Kosten van de extra details

Voor dezelfde 36 camera's en scènetijdstippen zijn de renderstatistieken van beide versies vergeleken op profiel 4 bij 1280 × 720, met één monster per camera. De tellers bevatten herhaalde tekenopdrachten voor onder andere schaduw en reflectie. De bedragen zijn schattingen uit de renderer per bufferklasse. Ze geven geen totaal voor gereserveerd videogeheugen.

| Grootheid | 4.5 | 4.6 |
|---|---:|---:|
| Objecten in renderer | 18.607 | 30.366 |
| Geometrie in MiB | 91,5 | 126,9 |
| Texturen in MiB | 121,3 | 150,0 |
| Texturen in de teller | 87 | 94 |
| Reflectieveld per zijde in pixels | 64 | 128 |
| Renderdoelen in MiB | 113,9 | 113,9 |
| Mediaan tekenopdrachten per opname | 395 | 546,5 |
| Maximum tekenopdrachten per opname | 1.162 | 1.395 |
| Mediaan ingediende driehoeken | 1.877.170,5 | 1.651.340 |
| Maximum ingediende driehoeken | 5.813.614 | 7.668.652 |

Gebundelde meshes, gedeelde buffers, instancing, materiaalatlassen, vooraf berekende belichting en zichtbaarheid per ruimte en cameravolume beperken het werk. Kleine details van toetsenbord, muis en telefoonkabel wisselen met de afstand. Binnen gedeelde buffers kunnen onzichtbare delen worden overgeslagen. De piekbelasting nam toe. De lagere mediaan voor ingediende driehoeken hangt mede af van de gekozen standpunten. Er zijn geen vier afzonderlijke meshes voor ieder klein voorwerp en geen KTX2-texturen in deze uitgave.

## Controle en herhaling

De ruwe metingen staan in de bronmap `docs/validation46`. Daar staan de twee wandelingen, de opeenvolgende vaste tests, alle intervallen van de draaiproef en de twee reeksen van 36 camera’s. Gebruik na installatie van de ontwikkelpakketten vanuit de projectmap de volgende opdrachten. Voer de browserproeven één voor één uit en wacht met andere zware processen tot de laatste proef klaar is.

```powershell
node tools/build.cjs
node tools/bench.cjs 1 1 2 2
node tools/walkthrough.cjs 1
node tools/walkthrough.cjs 2
node tools/rotation46.cjs 4.5 4.6
```

De uitvoer komt in de lokale map `qa`. Voor een volgende meting verdienen de eerste profielwisseling, het activeren van de poort en het afsluiten van een verbinding bijzondere aandacht.

## Controle op 3840 × 2160

Zes opnamen op Ultra zijn gerenderd met één monster per camera op de Iris Xe. Voor elk beeld rapporteerde de renderer 3840 × 2160 en geen WebGL-fout. De JPEG's in `docs/validation46/uhd` staan in de volgorde werkstation, poortzaal, hoofdgang, connectorkant van de monitor, hoorn met snoer en bureaustoel. De camera's zijn vastgelegd in `docs/UHD46.json`. Deze afzonderlijke beelden bewijzen de uitvoerresolutie. Ze laten de realtime snelheid bij 4K open.

```powershell
node tools/study.cjs qa/uhd46 4 3840 1 docs/UHD46.json
```
