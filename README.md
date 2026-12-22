# Stargate Command 4.0

**Reference Accuracy & Photorealism Overhaul** · Interactieve WebGL 2-studie van niveau 28

Open [de demo](outputs/Stargate-Command-v4.0.html) in Chrome of Edge met hardwareversnelling. De modellen, shaders, lichtgegevens en geluiden zitten in de pagina. Je kunt offline spelen door het bestand te dubbelklikken. Kies **Ga naar binnen** om zelf te lopen of **Rondleiding** om de route, de handscanner en de activatie in drie minuten te zien.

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

De zes profielen lopen van Compatibility (0) via Performance (1), Balanced (2), High (3) en Ultra (4) tot Cinematic (5). Begin op geïntegreerde hardware met **Balanced** en 1920 × 1080 uitvoer. Controleer met **F1** ook de interne resolutie. Bij dynamische resolutie past de demo de schaal tijdens het bewegen aan. Na circa 250 ms stilstand keert de gekozen renderschaal terug. Alleen de gepauzeerde fotomodus stapelt meerdere samples.

Voor een vaste interne resolutie schakel je **Dynamische resolutie** uit en zet je **Renderschaal** op 100%. De benchmark in Instellingen duurt 36 seconden en schakelt de dynamische schaal en de ingestelde fps-limiet tijdelijk uit. Zie [prestatiemetingen](PERFORMANCE.md) voor de testomstandigheden.

## Zelf bouwen

Voer de opdrachten uit in de uitgepakte projectmap. De HTML en de CPU-tests werken met Node.js zonder externe modules. De gebruikte Node.js-versie is 24.24.0. Met een reguliere Node-installatie kun je npm gebruiken om de tests te groeperen. Je kunt de meegeleverde lichtgegevens bij een gewone build hergebruiken.

```powershell
node tools/build.cjs
npm test
node tools/audio4.cjs
```

De build controleert de scripts, voegt ze aan `src/layout.html` toe en schrijft het resultaat in `outputs`. De tests controleren onder meer de route met en zonder decorgeometrie, de bediening, de 91 camerapunten, de ring, de Iris en de schermen van de regie. Meetbestanden komen in `qa`. Zonder npm kun je de `node`-opdrachten uit [package.json](package.json) onder `scripts.test` afzonderlijk uitvoeren.

Na wijzigingen aan statische geometrie bereken je de occlusie opnieuw. Deze stap overschrijft `src/baked.js` en kan enkele minuten duren.

```powershell
node tools/bake.cjs 28
npm run build
npm test
```

### Windows-starter

Voer na de HTML-build de volgende opdracht uit in PowerShell op Windows x64 met de C#-compiler van .NET Framework 4 onder `%WINDIR%\Microsoft.NET\Framework64\v4.0.30319`.

```powershell
.\tools\Windows.ps1
```

Het script maakt `outputs/Stargate-Command-v4.0-Windows.exe` en vergelijkt de ingesloten pagina byte voor byte met de HTML-build. Die controle start geen speelvenster.

### Browsercontroles en extra profielen

Installeer voor deze opdrachten Google Chrome met WebGL 2 en de ontwikkelafhankelijkheden Playwright en Sharp uit `package.json`. De eerste pakketinstallatie vereist toegang tot de pakketbron. De scripts gebruiken het lokaal geïnstalleerde Chrome-kanaal. Voer de metingen afzonderlijk uit, zonder gelijktijdige video-export.

```powershell
npm install
New-Item -ItemType Directory -Force -Path qa | Out-Null
npm run test:gpu
node tools/bench.cjs 2 1
node tools/profiles.cjs --check
```

De browsertests controleren onder meer keuzemenu's, instellingen, volledige schermweergave en een wandeling met gesimuleerde controller. De benchmark test achtereenvolgens Balanced en Performance. Het profielscript schrijft drie extra startpagina's in `outputs/profiles-v4` voor Balanced op 1080p met dynamische schaal, Performance op vaste 1080p en Ultra op 4K. De apparaatnamen geven het beoogde gebruik aan.

### Beelden, inspectie en rondleiding opnieuw renderen

```powershell
node tools/study.cjs qa/ultra4 4 3840 4 docs/VIEWS4.json
node tools/inspection.cjs qa/inspect4final 1152
node tools/tour-export.cjs 1920 180 3 24
node tools/film-scan.cjs outputs/Stargate-Command-v4.0-Rondleiding.mp4
```

De eerste opdracht rendert de 26 nieuwe camerapunten op Ultra met vier samples. De tweede genereert vijf reeksen van tien diagnostische beelden uit een tijdelijke inspectiepagina. De filmexport gebruikt Chrome met WebCodecs voor H.264 en AAC. Hij berekent alle 4320 beelden op High en de stereomix op dezelfde tijdlijn. De laatste opdracht controleert een steekproef van de MP4. Voor een korte proef rond de activatie gebruik je `node tools/tour-export.cjs 1280 8 2 24 113`. Die schrijft naar `qa/tour-preview.mp4`.

## Bronnen en projectopbouw

- [Onderzoek](RESEARCH.md), [bronregister](REFERENCE_REGISTER.md) en [beeldindex](docs/SOURCE_INDEX.md)
- [Tunnel en cameraprojectie](docs/TUNNELS4.md), [controlekamer](docs/STATIONS4.md) en [industriële details](docs/INDUSTRY4.md)
- [Iris](docs/IRIS4.md), [geluid](docs/AUDIO4.md), [modelcontrole](MODEL_REVIEW.md) en [materialen](MATERIAL_REVIEW.md)
- [Beeldcontrole](QUALITY_REVIEW.md), [beperkingen](KNOWN_ISSUES.md), [wijzigingen](CHANGELOG.md), [projectstatus](PROJECT_STATE.md) en [vervolgwerk](NEXT_STEPS.md)

De bronmodellen zijn procedureel opgebouwd in `src`. De scripts voor beeldonderzoek uit eerdere versies kunnen oude builds, tussentijdse modellen of lokaal opgeslagen referentiefoto's verwachten. De bovenstaande bouw- en testopdrachten werken met het materiaal van versie 4.0. De setfoto's van derden blijven bij hun oorspronkelijke bronnen.

Onafhankelijke technische fanstudie voor persoonlijk gebruik. Geen officiële uitgave.
## Beeldverslag opnieuw opbouwen

Het distributiearchief bevat de oude zelfstandige pagina en beide cameratabellen. Maak eerst de nieuwe opnamen met de hierboven genoemde opdrachten. De bouwer verwacht de mappen qa/ultra4 en qa/inspect4final. Gebruik daarna in PowerShell vanuit de uitgepakte map de volgende opdrachten.

```powershell
$env:SGC_VIEW = 'outputs/Stargate-Command-v3.0.html'
node tools/study.cjs qa/v3match4 3 1600 3 docs/VIEWS3.json
Remove-Item Env:\SGC_VIEW
node tools/report4.cjs
node tools/check-report4.cjs
```

Het verslag gebruikt de opgeslagen meetresultaten in docs/validation4. Het opent zonder externe scripts. De klikbare bronlinks leiden naar de betreffende website. De nieuwe en oude beelden zijn hieronder ook als overzicht beschikbaar.

- [3.0](docs/validation4/v3.jpg), [4.0](docs/validation4/v4.jpg) en [de materiaalproeven](docs/validation4/passes.jpg)
- [Vergelijking en eindcontrole](QUALITY_REVIEW.md) en [prestaties](PERFORMANCE.md)
- [Zelfstandige pagina 3.0 voor de vergelijking](outputs/Stargate-Command-v3.0.html)

Met `node tools/decode4.cjs` kan Chrome alle videobeelden van de MP4 uit deze uitgave controleren. Dit script gaat uit van de vaste uitvoer van de meegeleverde MP4-schrijver. De helper tour-repair4.cjs diende om een ontbrekende groep van de eerste export te vervangen en is bij een normale nieuwe export overbodig.
