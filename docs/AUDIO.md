# Geluid van de poortkamer

De demo maakt alle klanken zelf in `src/audio.js`. De browser hoeft geen audiobestanden op te halen. Er zijn geen opnamen, fragmenten of samples uit de televisieserie gebruikt. Het is een eigen interpretatie van een zware mechanische constructie in een hoge betonnen hal.

## Luisterroute

Ga tussen de loopbrug en de linkerwand staan. Draai naar de schakelkasten en loop terug naar het midden. Het geluid van de twee ventilatieroosters en de transformator blijft op zijn plek. Op de helling verandert de korte, droge voetstap in een metalen aanslag met een langer uitklinkend rooster. Schakel de werkverlichting om voor het relaisgeluid.

Start de poort vanaf de zijkant. Het zware rollen komt uit het onderstel, de aanslag van de klem komt van boven en elke ontsteking krijgt een kort accent aan de betreffende kant. De drukgolf trekt met de uitzetting de ruimte in. Na het terugtrekken hoor je de twee kanten van het wateroppervlak afzonderlijk. Met een hoofdtelefoon valt dit het best op.

## Ontwerp en synchronisatie

| Onderdeel | Aansturing | Klanklagen |
|---|---|---|
| Rust | Twee ventilatieroosters op 4,21 m, schakelkast op 1,30 m | Gefilterde luchtstromen, ventilatorbladritme, 60 Hz en boventonen, af en toe een lossend ventiel of trillende beugel |
| Lopen | Afgelegde afstand, snelheid en ondergrond | Vijf varianten per oppervlak, hak en teen, textiel, links en rechts afwisselend |
| Aandrijving | Absolute hoeksnelheid met klein verschil per draairichting | Laag rolgeluid, onregelmatig tandcontact, resonantie en aanloop |
| Zeven vergrendelingen | Na 2,50 s van iedere stap begint een klemcyclus van 1,10 s | Loskomen op 25%, ontsteking op 54%, zware inslag op 64% van de klemcyclus |
| Opbouw | 25,20 s na de start | Stijgende laagfrequente resonanties, toenemende luchtdruk |
| Uitbarsting | 26,40 s na de start | Laag drukfront, draaiende luchtlagen, bruisende waterdruppels, bron schuift maximaal 3,98 m naar voren |
| Terugloop | 27,27 s na de start | Aanzuigende ruis, aflopende drukpuls en korte bellen |
| Verbinding | Lichtsterkte en uitzetting van het wateroppervlak | Twee onafhankelijke afspeelsnelheden, kabbelend water en een lage pulserende grondtoon |
| Sluiting | Begin van de sluitanimatie | Dalende resonanties, vloeistof en een gedempte naslag |

De tijden beschrijven de animatie in deze demo. Het zijn geen metingen aan een uitzending. De vergrendelingen gebruiken in beide mixers dezelfde tijdstippen. Sprongen van 0,8 seconde of meer slaan gemiste geluiden over, zodat zoeken in de animatie geen reeks achterstallige inslagen veroorzaakt.

## Realtime weergave

Een lokale Web Worker berekent de klankbank met een vaste startwaarde voor toeval. De code valt zo nodig terug op de hoofdthread. De bank bevat monogeluiden van 32 kHz. De browser rekent ze om naar de frequentie van het uitvoerapparaat. De audiocontext opent pas na een gebruikershandeling.

De camera stuurt positie en oriëntatie van de luisteraar aan. Negen ruimtelijke bronnen gebruiken afstandsdemping volgens het inverse model. Twee daarvan gebruiken HRTF voor de hoogste klem en de bewegende drukgolf. De overige zeven gebruiken equal-power panning. Voor de voeten zijn er twee aparte stereokanalen. De software beperkt het aantal gelijktijdige korte geluiden tot 24 en koppelt de bron en versterker na afloop los.

De stereogalm gebruikt een zelf berekende impulsrespons van 1,95 seconde. De eerste reflecties volgen geschatte extra weglengtes langs wanden, plafond en staal. Hoogfrequent geluid in de diffuse staart sterft sneller uit. Achter het glas van de controlekamer en achter de ring verzwakt een laagdoorlaatfilter het hoog. Eén compressor tempert de pieken voor de volumeregelaar.

De impulsrespons en filters benaderen de ruimte. Afzonderlijke objecten blokkeren het geluid niet. De nagalmtijd is een artistieke keuze. Er is geen akoestische meting van de originele set beschikbaar. De al gestarte korte geluiden spelen op eigen snelheid uit bij tijdvertraging.

## Offline montage

Vanuit de bronmap levert deze Node-opdracht het geluid van de standaard rondleiding van 144 seconden.

```powershell
node -e "require('fs').writeFileSync('cinema.wav',require('./src/audio.js').renderCinema())"
```

`renderCinema(16,'cinema',72)` geeft bijvoorbeeld het traject van 72 tot 88 seconden terug als WAV-buffer. Roep voor een eigen route `renderWav(duur, t => ({s, camera}))` aan met de toestand en voorbereide camera voor tijdstip `t`. Voeg desgewenst `walkingSpeed` en `onMetal` toe. Bij een kort fragment beginnen de lusfasen opnieuw en zijn er korte in- en uitfades.

De montage gebruikt dezelfde klankbank en animatieklok. De Node-mixer werkt met stereopanning, vroege reflecties en vier onderling gekoppelde vertragingslijnen. Daarmee kan hij onafhankelijk van browsersnelheid geluid aanleveren. Het resultaat verschilt enigszins van de HRTF-weergave en convolutie in de browser.

## Controles

| Controle | Uitkomst tijdens ontwikkeling |
|---|---|
| Gesimuleerde benchmarkklok op 2, 3, 4, 5, 10, 15, 24, 30, 45, 60 en 120 updates per seconde | Alle 26 mechanische en energiesignalen per cyclus. Een eerdere test sloeg bij 2 updates per seconde twee aanslagen over. De code controleert nu ook de vorige klemcyclus. Dit meet de gebeurtenislogica en zegt niets over de grafische framerate. |
| Chrome zonder zichtbaar venster, echt Web Audio, twee versnelde testcycli | Worker gestart, per cyclus zeven vergrendelingen en één uitbarsting, negen ruimtelijke bronnen door beide cycli heen, werkverlichting geschakeld en pauze hervat zonder scriptfouten |
| Luisterproef van delen van de Node-mix | Na de eerste proef zijn de voetstappen gevarieerd, boventonen van de aanslag verlengd en hoge ruis op de stabiele verbinding verminderd. Intro, voetstappen, laatste vergrendelingen, uitbarsting, verbinding en sluiting zijn apart beluisterd. |
| Volledige Node-proefmix, gemeten met FFmpeg ebur128 | 144 s, 48 kHz, stereo PCM16, 27.648.044 bytes. Geïntegreerd −20,6 LUFS, spreiding 19,1 LU en true peak −3,1 dBTP. De waarden gelden voor de geteste WAV vóór videocompressie. |

De ruimtelijke plaatsing op een fysieke hoofdtelefoon en de belasting van de audio-uitvoer op de twee doelcomputers zijn nog niet gemeten.

## Onderzoeksbronnen

- [GateWorld over de klankkeuze in de televisieserie, onderdeel 3](https://www.gateworld.net/news/2022/08/10-things-stargate-tv-show-changed-from-movie/) beschrijft de zware metalen vergrendeling. Dat motiveert de afzonderlijke resonanties van plaatwerk en onderstel.
- [GateWorld, interview met John Gajdecki](https://www.gateworld.net/news/2020/07/stargate-vfx-supervisor-creating-kawoosh-effect-sg1-early-days/) en [The Companion over de opnamen](https://www.thecompanion.app/stargate-sg-1-children-of-the-gods-oral-history/) onderscheiden de draaiende studiopoort van het transportmodel en beschrijven de luchtdruk in de watertank. Die materiaalkeuze inspireerde de druk- en schuimlagen.
- [GateWorld over de uitzetting en terugloop](https://www.gateworld.net/wiki/Kawoosh) onderbouwt de volgorde van de bewegende bron en de zuigende naslag.
- De technische basis staat in MDN over [de luisteraar](https://developer.mozilla.org/en-US/docs/Web/API/AudioListener), [ruimtelijke bronnen](https://developer.mozilla.org/en-US/docs/Web/API/PannerNode), [HRTF en equal-power](https://developer.mozilla.org/en-US/docs/Web/API/PannerNode/panningModel) en [convolutie](https://developer.mozilla.org/en-US/docs/Web/API/ConvolverNode).
- [Wendt, van de Par en Ewert, JAES 2014](https://aes.org/publications/elibrary/elibrary-page/?id=17550) bespreken vroege reflecties en teruggekoppelde vertraging voor een diffuse staart. De offline mixer gebruikt een vereenvoudiging van dit principe.
