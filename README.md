# Stargate Command 4.6

**AAA Prop & Microgeometry Overhaul** · Interactieve WebGL 2-studie van niveau 28

Open [de demo](outputs/Stargate-Command-v4.6.html) in Chrome of Edge met hardwareversnelling. De modellen, shaders, lichtgegevens en geluiden zitten in de pagina. Je kunt offline spelen door het bestand te dubbelklikken. Kies **Ga naar binnen** om zelf te lopen of **Rondleiding** om de route, de handscanner en de activatie in drie minuten te zien.

De aparte Windows-uitgave voor x64 bevat dezelfde pagina. De starter bewaart een gecontroleerde kopie onder `%LOCALAPPDATA%\StargateCommand`, opent die in een eigen venster van Chrome of Edge en valt zo nodig terug op de standaardbrowser. Instellingen worden per browser en, afhankelijk van de browser, per lokaal bestand bewaard.

## Eerste wandeling

1. Kijk naar de poort. Loop naar de blauwe deur **C-1** aan de linkerwand en druk op **E** of **kruis**. Laat de doorgang vrij als je de deur weer wilt sluiten.
2. Volg **groen** door de gebogen ribben. Sla op de kruising linksaf, neem de trap en ga boven linksaf naar **R-1**. Blauw voert naar de gesloten lift van niveau 28.
3. Loop in de regie tussen de stoelen door naar het middelste raam. Bedien de centrale computer met **E** of **kruis**. Kies een adres en bevestig met dezelfde knop. Je kunt de terminal meteen verlaten en door het glas kijken.
4. Na de zevende vergrendeling ontluchten de klemmen en komt de vortex naar voren. Wacht tot **Verbonden** verschijnt. Bedien de handscanner direct rechts van het toetsenbord met **E** of **kruis**. De Iris sluit in 2,16 seconden. Bedien het paneel opnieuw om haar te openen.
5. Volg **rood** terug naar de poortzaal. Buiten het bereik van C-1 bedient **E** of **kruis** rechtstreeks de poort.

De drie adressen veranderen de draaireeks en de schermen. De demo speelt zich binnen de basis af. Alleen C-1 en R-1 zijn doorgangen. De lift en C-2 zijn decor.

## Bediening

De controllernamen volgen de PlayStation-indeling. Geef het venster focus en druk op een knop zodat de browser de controller kan herkennen. De demo gebruikt de standaardindeling van de Gamepad API. Muis en toetsenbord blijven beschikbaar.

| Actie | Toetsenbord en muis | Controller |
|---|---|---|
| Naar binnen vanuit het hoofdmenu | Enter | Kruis |
| Rondleiding vanuit het hoofdmenu | T | R1 |
| Rondleiding stoppen en zelf lopen | T of Enter | Kruis of cirkel |
| Gateroom-film van 2 min 24 s | C | Driehoek tijdens het lopen |
| Lopen en rondkijken | WASD en muis, eventueel slepen | Linker- en rechterstick |
| Sneller of preciezer bewegen | Shift of Z | R2 of L2 |
| Deur, terminal of handscanner bedienen | E | Kruis |
| Adres kiezen op de terminal | Pijl links of rechts | D-pad links of rechts |
| Terminal bevestigen, kiezen afbreken of verbinding sluiten | E of Enter | Kruis |
| Terminal verlaten | Esc of P | Cirkel |
| Iris bedienen tijdens lopen of op de terminal | I | L1 |
| Werklicht en noodlicht wisselen | F | Vierkant |
| Fotomodus openen of verlaten | P | Cirkel |
| Fotocamera omhoog of omlaag | Spatie of Q | R1 of L1 |
| Interface of prestatiemeter wisselen | H of F1 | D-pad omhoog of omlaag |
| Instellingen en pauze | Esc | Options |

In **Instellingen → Camera en geluid** kun je de sneltoets voor de Iris wijzigen, de dode zone en kijkgevoeligheid afstellen en cameratrilling of loopbeweging uitschakelen. In de fotomodus dient L1 om te dalen. Gebruik daar het toetsenbord of de schuifregelaar voor de Iris.

**Vergrendeling.** Een uitgaande verbinding vereist een volledig geopende Iris. Op de terminal kun je het kiezen gedurende de eerste 25,2 seconden afbreken. De Iris is geblokkeerd tijdens het activeren, tijdens het verbreken van de verbinding en zolang de lamellen bewegen. Na 28,55 seconden kun je haar voor de actieve horizon sluiten. De Iris behoudt haar stand wanneer de verbinding eindigt.

## Fotomodus en beeldkwaliteit

**P** zet de tijd stil. Kies een van de 91 camerapunten, wijzig de verticale beeldhoek of stel de scherpstelafstand in. Met **.** ga je 1/24 seconde vooruit. **K** of **Bewaar PNG** rendert een afzonderlijke opname tot 3840 × 2160. Geef bij 16 of 32 samples de GPU tijd om de opname uit te rekenen.

| Camerapunt | Onderwerp |
|---|---|
| 66–70 | Tunnelas, laag standpunt, ring, vloerlijnen en plafond |
| 71–74 | Regie, werkstation, meetapparatuur en scanner |
| 75–77 | Iris open, gesloten en halverwege de beweging |
| 78–79 | Damp uit de klemmen en zicht op de vortex vanuit de regie |
| 80–91 | Details van apparatuur, lift, toegangen en doorkijken |

De zes profielen lopen van Compatibility (0) via Performance (1), Balanced (2), High (3) en Ultra (4) tot Cinematic (5). Begin op geïntegreerde hardware met **Performance** en 1920 × 1080 uitvoer. Controleer met **F1** ook de interne resolutie. Bij dynamische resolutie past de demo de schaal tijdens het bewegen aan. Na circa 250 ms stilstand keert de gekozen renderschaal terug. Alleen de gepauzeerde fotomodus stapelt meerdere samples.

Voor een vaste interne resolutie schakel je **Dynamische resolutie** uit en zet je **Renderschaal** op 100%. De benchmark in Instellingen duurt 36 seconden en schakelt de dynamische schaal en de ingestelde fps-limiet tijdelijk uit. Zie [prestatiemetingen](PERFORMANCE.md) voor de testomstandigheden.

## Broncode en modellen

[Objectregister](ASSET_INVENTORY.md) · [onderzoek](ASSET_RESEARCH.md) · [onafhankelijke controle](ASSET_QUALITY_REVIEW.md) · [materialen](MATERIAL_LIBRARY.md) · [meting](PERFORMANCE.md) · [projectstatus](PROJECT_STATE.md) · [aandachtspunten](NEXT_STEPS.md)

De bronmodellen staan onder `src`. De maten zijn meters. Het model van de tafeltelefoon gebruikt lokaal millimeterprofielen die tijdens het genereren worden omgerekend. De onderdelen zitten in de generators. Een wijziging aan een generator werkt door in alle exemplaren.

| Bestand | Verantwoordelijkheid |
|---|---|
| [room.js](src/room.js) | Beeldbuizen, telefoon, pc, rekken, meubels en de uitrusting van de zalen |
| [operations.js](src/operations.js) | Hoofdterminal, toetsenbord, microfoon, klok en wandpanelen |
| [iris.js](src/iris.js) | Handscanner en de bestaande iris |
| [industry.js](src/industry.js) | Bedienkasten, hang- en sluitwerk, technische onderdelen |
| [passage.js](src/passage.js) en [facility.js](src/facility.js) | Doorloop, deuren, lift en leidingwerk |
| [gpu.js](src/gpu.js) en [renderer.js](src/renderer.js) | Bufferopbouw, zichtbaarheid, detailniveaus en renderpasses |
| [surface.js](src/surface.js) en [core.js](src/core.js) | Materiaalrespons, geometrische basiselementen en technische opschriften |

## Zelf bouwen

De pagina heeft geen runtime-afhankelijkheden buiten een recente WebGL 2-browser. Bouw vanuit de uitgepakte map. De HTML-generator en de CPU-tests werken met Node.js. Voor de browserproeven en stilstaande beelden zijn ook Playwright, Sharp en Chrome nodig. De Windows-starter gebruikt de x64 C#-compiler van .NET Framework 4.

```powershell
node tools/build.cjs
npm test
& .\tools\Windows.ps1
```

De Windows-build controleert zelf of alle ingesloten bytes overeenkomen. Voor de browserproeven installeer je de ontwikkelpakketten uit package.json en gebruik je de volgende opdrachten.

```powershell
npm install
npm run test:gpu
node tools/bench.cjs 1 1 2 2
node tools/normals45.cjs --details
node tools/pins45.cjs
node tools/clearance45.cjs 0,1,2,3 25 720
```

De getallen 45 in de namen van enkele audits verwijzen naar de eerste versie van de test. Ze gebruiken de actuele bron. De binaire uitvoer en de HTML kunnen lokaal opnieuw worden gemaakt. Het standaardpakket bevat ook eerdere HTML-versies voor vergelijking.

## Licht opnieuw berekenen

De al berekende gegevens staan in deze bronuitgave. Na modelwijzigingen kun je de belichting als volgt vernieuwen. Sluit zware applicaties af als er weinig geheugen beschikbaar is.

```powershell
$env:SGC_BAKE_THREADS='3'
node tools/bake.cjs 32
node tools/irradiance.cjs 256
node tools/probes.cjs src 128 192
node tools/build.cjs
```

## Opnamen en losse werkmodellen

```powershell
$env:SGC_VIEW='outputs/Stargate-Command-v4.5.html'
node tools/study.cjs qa/before46 4 1280 1 docs/VIEWS46.json
$env:SGC_VIEW='outputs/Stargate-Command-v4.6.html'
node tools/study.cjs qa/after46 4 1280 1 docs/VIEWS46.json
node tools/study.cjs qa/inspect46 4 1024 1 docs/INSPECT46.json
node tools/studio46.cjs qa/studio46 crt,phone,palm,console,keys,mouse,pc,chair,dial,mic,cup,headset 1920
node tools/studio46.cjs qa/studio46extra extra 1920
node tools/export46.cjs qa/glb46
node tools/export46.cjs qa/glb46extra extra
node tools/products46.cjs
node tools/report46.cjs --check
```

De 36 camera's houden tijdstip, deurstand, beeldhoek en resolutie gelijk tussen beide versies. De 42 inspecties gebruiken veertien meetpunten met elk drie hoeken. Het standpunt ligt op 0,20 m van het gekozen detailpunt. De afstand tot het dichtstbijzijnde uitstekende deel kan kleiner zijn. De studio gebruikt de onderdelen van het hoogste detailniveau. De 75 PNG's staan na de controle in `qa/producten46` en de vijftien GLB-bestanden in `qa/modellen46`.

De aanvullende detailbijlage bevat historische tussenstanden. De daarin ingesloten beelden van de vroege werkversie zijn apart meegeleverd in de zelfstandige HTML-bijlage. De huidige bron genereert de verbeterde versie. Gebruik [de twintig extra camerastanden](docs/AUDIT46.json) voor een nieuwe controle.
