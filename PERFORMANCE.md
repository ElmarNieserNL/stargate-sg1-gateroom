# Prestaties · 4.0

## Advies voor deze laptop

Begin voor lopen en draaien op **Performance** bij 1920 × 1080. De vaste benchmark haalde met dat profiel gemiddeld 40,3 en 42,6 fps. Bij de uitbarsting waren dat 33,2 en 37,2 fps. Balanced geeft een scherper intern beeld en valt in de zwaarste ruimten vaker onder 30 fps. De automatische keuze voor Iris Xe is nog steeds Balanced. De test gebruikte een eigen tijdelijk browserprofiel.

## Proefopstelling

Chrome 159.0.8154.108 zonder zichtbaar venster op Windows, Intel Iris Xe via ANGLE en Direct3D 11. Uitgangsmaat 1920 × 1080. De meting omvat de intervallen tussen animatieframes. De cijfers hangen ook af van systeemlast, GPU-stuurprogramma, opwarmgedrag en de browser. Er is geen externe meting van het fysieke scherm of de Bluetooth-verbinding uitgevoerd.

## Looproute

Het script stuurt via de standaard gamepadindeling de assen en knoppen aan. De route gaat via C-1 en de trap naar de regie en terug. Er zitten ook stilstand, deurbediening, een afgebroken kiesreeks, de handscanner, twee verbindingen, het afsluiten van de Iris en enkele schermopnamen in de meting. De engine bepaalt de tijd en de camerapositie. Voor 99% van de gemeten intervallen is de duur ten hoogste de p99 in de tabel.

| Balanced | Beelden | Gemiddelde fps | p99 in ms | Interne breedte in pixels |
|---|---:|---:|---:|---:|
| Poortzaal | 813 | 27,1 | 66,7 | 1094–1651 |
| Onder- en bovengang | 1812 | 59,8 | 17,0 | 1094–1651 |
| Trap | 228 | 60,0 | 16,9 | 1094–1171 |
| Regie | 2945 | 29,7 | 50,3 | 1094–1651 |
| Totaal in 163,1 seconden | 5798 | 35,6 | 50,4 | 1094–1651 |

[Route en gegevens](docs/validation4/walk4.json) · [eerder ontwikkelstadium](docs/validation4/walk4-before.json). In het eerdere stadium was het totaal 33,5 fps, de regie 26,7 en de poortzaal 29,4. De verschillen in systeemlast en in de tijd die de camera in iedere kamer doorbrengt, maken een causaal snelheidspercentage onbetrouwbaar. De poortzaal laat in deze twee metingen zelfs een lagere waarde zien.

## Vaste route in het instellingenmenu

Per profiel twee opeenvolgende volledige runs van 36 seconden in een nieuwe sessie per profiel. De uitvoer is in beide gevallen 1920 × 1080 en de interne resolutie blijft tijdens deze benchmark vast. De kolom bij p99 geeft 1000 gedeeld door de p99-frametijd in milliseconden. Het is geen gemiddelde van de langzaamste procent beelden.

| Profiel | Intern | Beelden | Gemiddelde fps | Bij p99 in fps | Uitbarsting in fps |
|---|---|---:|---:|---:|---:|
| Performance 1 | 1421 × 799 | 1453 | 40,3 | 20,0 | 33,2 |
| Performance 2 | 1421 × 799 | 1535 | 42,6 | 29,4 | 37,2 |
| Balanced 1 | 1651 × 929 | 999 | 27,7 | 14,9 | 22,2 |
| Balanced 2 | 1651 × 929 | 1203 | 33,4 | 19,9 | 28,2 |

De [vier volledige metingen](docs/validation4/routes.json) registreren alle zeven fasen. De [eerdere wisselproef](docs/validation4/routes-cold.json) leverde 30,9 en 32,5 fps op. Tijdens de wissel van Balanced naar Performance duurde het eerste interval 5.649,9 ms en ontbraken de onderdelen Lopen en Detail. De precieze oorzaak van deze pauze is onbekend. Die uitslag is afzonderlijk bewaard.

Voor een nieuwe proef met Chrome, Playwright en de actuele distributie, in PowerShell vanuit de projectmap

```powershell
node tools/walkthrough.cjs 2
$env:SGC_PROFILE = '1'
node tools/bench.cjs 1 1
Copy-Item qa/routes.json qa/profile1.json
$env:SGC_PROFILE = '2'
node tools/bench.cjs 2 2
Copy-Item qa/routes.json qa/profile2.json
Remove-Item Env:\SGC_PROFILE
```

## Wat er wordt bespaard

De lichte profielen gebruiken extra selecties van de statische geometrie bij vastgestelde posities en kijkrichtingen. De selectie valt buiten die grenzen terug op de volledige kleurgeometrie. De dieptevoorbewerking laat de kleinste driehoeken over aan de kleurpassage. Bij de 42°-camera voor het bureau daalden de ingediende driehoeken in de kleurpassage van 687.563 naar 331.633 en in de dieptepassage van 140.996 naar 19.887. Het aantal opdrachten daalde van 271 tot 240. De extra gegevens in deze CPU-proef beslaan ongeveer 6,46 MiB.

De [uiteindelijke geometrieproef](docs/validation4/proof4.log) controleerde 2.426.515 combinaties, waarvan 1.485.544 buiten zicht of van de camera af gericht waren. De [technische notitie](docs/profiling4.md) beschrijft de eerdere proef en de geldigheidsgrenzen. Deze telling omvat geen complete kostenberekening van schaduwen, reflecties, de bewegende verbinding of nabewerking.

Stilstand gebruikt 250 ms na de laatste camerabeweging de gekozen profielschaal. De meetreeks voor beweging wordt daarna opnieuw opgebouwd. In de fotostand brengt de gepauzeerde camera meerdere subpixelmonsters samen. Dit zijn afzonderlijke functies. De [regressies](docs/validation4/regression.json) toetsen de bewegingsschaal en draaisnelheid met gesimuleerde tijd. Daarmee blijft de fysieke gelijkmatigheid van een scherm onbewezen.

## Hogere profielen en geheugen

Alle zes presets zijn in de echte webpagina geselecteerd. [Drie startvarianten](docs/validation4/variants4.log) zijn ook direct geopend op de Intel GPU. De naam van een preset zegt niets over de aanwezige videokaart. De Ultra-variant opende op 3840 × 2160. In [26 losse beelden](docs/validation4/ultra4.json) waren de uitvoer en rendermaten beide 3840 × 2160. Dit zijn offline-beeldproeven. Het doel van 60 fps bij 4K op de RTX 5090 is niet gemeten.

[Zeven reeksen](docs/validation4/cycles4.json) gaven op 640 × 360 bij Balanced telkens 579 buffers, 90 textures, 6 framebuffers, 290 vertex arrays en 10 programma’s. Geometrie volgens de renderstatistiek op die positie is 85.562.882 bytes. De aantallen bleven stabiel. Het besturingssysteem, de driver en het gedrag na uren spelen zijn hiermee niet volledig onderzocht.
