# Niveau 28 · Geluid tussen de ruimtes

Deuropeningen verbinden drie klankruimtes. Het trappenhuis vormt een eigen overgang. Onderstaande waarden zijn ontwerpkeuzes voor het 3D-model. Er zijn geen akoestische metingen van de filmset beschikbaar. Alle bronnen, inclusief de voetstappen, worden lokaal gesynthetiseerd in [audio.js](../src/audio.js). Zie ook [het basisontwerp van de poorthal](AUDIO.md) en [de plattegrond](Niveau-28.svg).

## Wat je hoort

| Plek | Bronnen | Overgang |
| --- | --- | --- |
| Poorthal | Ventilatie, voeding, draaiwerk, zeven contacten, opening en wateroppervlak | Lange nagalm en vroege weerkaatsingen van beton en staal. |
| C-1 en R-1 | Ontgrendeling, motor, eindstop en korte bevestiging | De snelheid van beide deurhelften stuurt de motor. Ook omkeren tijdens het sluiten is hoorbaar. R-1 klinkt iets lichter. |
| Westgang | Luchtinlaat bij de kruising en zachte elektrische brom bij de wand | De poort klinkt doffer als de deur dichtgaat. Een open deur laat meer geluid door, vooral dicht bij de doorgang. |
| Zes treden | Rooster, stalen steun en zoolcontact met vijf variaties | De staplengte wordt korter. Een extra reflectie volgt de positie op de trap. |
| Regie | Twee ventilatoren, apparatuur, terminal en relais | Korte reflecties, doffere poort achter glas en een heldere toon bij bediening. De bevestiging komt van het dichtstbijzijnde paneel of de actieve terminal. |

Het systeem mengt 17 ruimtelijke bronposities, twee voetkanalen en 14 doorlopende lagen. Een geleidelijke overgang van 82 cm rond de deurdrempels voorkomt een hoorbare sprong. Alleen de bronnen uit de poorthal gaan door het filter voor de scheidingswand. De lagere tonen van de poort blijven hoorbaar in de regie. De voetstappen en de terminal blijven dichtbij.

Bij X −5,00 en Z 8,80 verandert de volumefactor van de poort van 0,092 naar 0,776 als C-1 opent. De grensfrequentie stijgt daar van 797 naar 8.896 Hz. In de regie wordt de grensfrequentie achter glas circa 2.559 Hz. Het rekenmodel benadert de geluidsoverdracht met afstand, doorgang, filtering en vertraagde reflecties.

## Controle

Een gesimuleerde deurcyclus op 24, 30, 60, 90, 120, 144 en 240 updates per seconde gaf per deur twee ontgrendelingen en twee eindstops. Bij elke test waren er zeven slagen van het bovenste mechanisme en één opening van de horizon. De test controleerde ook de drie afzonderlijke bevestigingsbronnen en de trapstappen. Dit zijn controles van de tijdlijn. De werkelijke beeldsnelheid hangt af van de computer en de gekozen beeldkwaliteit.

De offline stereomix gebruikt dezelfde klankbronnen en tijdlijn. De plaatsing en galm zijn in deze versie benaderingen van de Web Audio-mix. De test van de volledige 180 seconden leverde 8.640.000 stereoframes op bij 48 kHz. De maximale samplewaarde bedroeg 18.724 bij een bereik tot 32.767. De filmexport gebruikt de lokale AVC- en AAC-encoders van Chrome en verpakt de gegevens als MP4.

## Visuele controle en herkomst

Voor deze deelstudie zijn 41 beelden bekeken uit twee collecties. Elf waren al bekend van het eerdere model. Negen aanvullende archieffoto’s en 21 beelden uit de wiki zijn als contactbladen bekeken. De aantallen kunnen overlappen met die van andere deelstudies. De bronnen zijn uitsluitend gebruikt om materiaal, plaatsing en schaal te beoordelen. Beelden en geluidsopnamen zijn niet in het model opgenomen.

### [Richard Dean Anderson · locatiearchief](https://rdanderson.com/stargate/locations/index.htm)

- De ribben van de gang, de leidingen, de drie vloerlijnen en de gemarkeerde deur suggereren korte reflecties en plaatselijke mechaniek. [215-hall1.jpg](https://rdanderson.com/stargate/locations/images/215-hall1.jpg) · [215-hall2.jpg](https://rdanderson.com/stargate/locations/images/215-hall2.jpg) · [215-hall3.jpg](https://rdanderson.com/stargate/locations/images/215-hall3.jpg) · [215-hall4.jpg](https://rdanderson.com/stargate/locations/images/215-hall4.jpg)
- De ruimte rond de loopbrug en de hoogte van de staalconstructie geven de hal een langer galmkarakter. [215-gate1.jpg](https://rdanderson.com/stargate/locations/images/215-gate1.jpg) · [215-gate2.jpg](https://rdanderson.com/stargate/locations/images/215-gate2.jpg) · [215-gate3.jpg](https://rdanderson.com/stargate/locations/images/215-gate3.jpg) · [215-gate4.jpg](https://rdanderson.com/stargate/locations/images/215-gate4.jpg) · [215-gate5.jpg](https://rdanderson.com/stargate/locations/images/215-gate5.jpg) · [215-gate6.jpg](https://rdanderson.com/stargate/locations/images/215-gate6.jpg)
- De consoles, apparatuur en toetsen staan dicht bij de waarnemer. Dat motiveert een ingehouden ventilatorgeluid en een kort contactgeluid. [215-console.jpg](https://rdanderson.com/stargate/locations/images/215-console.jpg) · [215-control1.jpg](https://rdanderson.com/stargate/locations/images/215-control1.jpg) · [215-control2.jpg](https://rdanderson.com/stargate/locations/images/215-control2.jpg) · [215-control3.jpg](https://rdanderson.com/stargate/locations/images/215-control3.jpg) · [215-control4.jpg](https://rdanderson.com/stargate/locations/images/215-control4.jpg) · [215-keyboard1.jpg](https://rdanderson.com/stargate/locations/images/215-keyboard1.jpg) · [215-keyboard2.jpg](https://rdanderson.com/stargate/locations/images/215-keyboard2.jpg)
- De bovenruimte en twee wanddetails zijn alleen als context bekeken. [215-briefing1.jpg](https://rdanderson.com/stargate/locations/images/215-briefing1.jpg) · [215-briefing2.jpg](https://rdanderson.com/stargate/locations/images/215-briefing2.jpg) · [215-oneill2.jpg](https://rdanderson.com/stargate/locations/images/215-oneill2.jpg)

### [Stargate SG-1 Solutions · SGC Base](https://stargate-sg1-solutions.com/wiki/Stargate_Command_%28SGC%29_Base)

- Doorkijk van de poort naar het venster en omgekeerd. De rekken achterin en de bezoekers bij de consoles geven de schaal van de regie aan. [Sgcgateroom.jpg](https://stargate-sg1-solutions.com/w/images/5/5a/Sgcgateroom.jpg) · [Sgcgateroom01.jpg](https://stargate-sg1-solutions.com/w/images/5/54/Sgcgateroom01.jpg) · [Sgcoperationsroom.jpg](https://stargate-sg1-solutions.com/w/images/4/43/Sgcoperationsroom.jpg) · [Sgcoperationsroom01.jpg](https://stargate-sg1-solutions.com/w/images/b/b9/Sgcoperationsroom01.jpg) · [Sgcoperationsroom02.jpg](https://stargate-sg1-solutions.com/w/images/3/33/Sgcoperationsroom02.jpg)
- Kaartlezers, technische kasten en de verschillende typen wanden. [Sgcaccess03.jpg](https://stargate-sg1-solutions.com/w/images/e/ea/Sgcaccess03.jpg) · [Sgcpp01.jpg](https://stargate-sg1-solutions.com/w/images/2/24/Sgcpp01.jpg) · [Sgcpp02.jpg](https://stargate-sg1-solutions.com/w/images/8/86/Sgcpp02.jpg) · [Sgcpp03.jpg](https://stargate-sg1-solutions.com/w/images/3/3f/Sgcpp03.jpg)
- Monitoren en andere technische ruimten ter vergelijking met de regie. [Sgcscb01.jpg](https://stargate-sg1-solutions.com/w/images/e/eb/Sgcscb01.jpg) · [Sgcscb03.jpg](https://stargate-sg1-solutions.com/w/images/2/2b/Sgcscb03.jpg) · [Sgcscb02.jpg](https://stargate-sg1-solutions.com/w/images/3/39/Sgcscb02.jpg) · [Sgcsecarmoury.jpg](https://stargate-sg1-solutions.com/w/images/b/b4/Sgcsecarmoury.jpg) · [Sgcsecpp01.jpg](https://stargate-sg1-solutions.com/w/images/f/fd/Sgcsecpp01.jpg) · [Sgcsecpp02.jpg](https://stargate-sg1-solutions.com/w/images/c/ca/Sgcsecpp02.jpg) · [Sgcmalpbay.jpg](https://stargate-sg1-solutions.com/w/images/0/0f/Sgcmalpbay.jpg) · [Sgcmalpbay1.jpg](https://stargate-sg1-solutions.com/w/images/9/9f/Sgcmalpbay1.jpg)
- Toegang en briefing als context voor omliggende verdiepingen. [Sgcaccess01.jpg](https://stargate-sg1-solutions.com/w/images/8/81/Sgcaccess01.jpg) · [Sgcaccess02.jpg](https://stargate-sg1-solutions.com/w/images/8/88/Sgcaccess02.jpg) · [Sgcbriefingroom01.jpg](https://stargate-sg1-solutions.com/w/images/c/c2/Sgcbriefingroom01.jpg) · [Sgcbriefingroom02.jpg](https://stargate-sg1-solutions.com/w/images/4/43/Sgcbriefingroom02.jpg)

Zestien kleine [afleveringsminiaturen](https://gallery.stargatearchive.com/?p=screen-caps%2Fsg1%2Fseason1%2F121%2Findex) waren te klein voor materiaalonderzoek en zijn buiten deze telling gelaten.

## Onderbouwing en techniek

- [Within the Serpent’s Grasp](https://www.gateworld.net/sg1/s1/within-the-serpents-grasp/transcript/) beschrijft de gangen en kaartlezer op niveau 28. [The Enemy Within](https://www.gateworld.net/sg1/s1/the-enemy-within/transcript/) en [Proving Ground](https://www.gateworld.net/sg1/s5/proving-ground/) geven context bij de toegang en trappen. C-1 en R-1 zijn labels van dit model.
- [Embarkation room](https://gateworld.net/wiki/Embarkation_room) beschrijft de afscherming van het observatievenster. De twee schuifdeuren in de gang hebben elk een eigen mechanisme.
- [Audiokinetic · Wwise](https://www.audiokinetic.com/files/?get=2015.1.9_5624%2FWwise_UserGuide_en.pdf#page=93) behandelt demping en filtering bij afscherming. De implementatie gebruikt de [Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API) en een [BiquadFilterNode](https://developer.mozilla.org/en-US/docs/Web/API/BiquadFilterNode/BiquadFilterNode).
- Bij de export zijn [WebCodecs](https://developer.mozilla.org/en-US/docs/Web/API/WebCodecs_API/Using_the_WebCodecs_API), de [AVC-registratie](https://www.w3.org/TR/2026/DNOTE-webcodecs-avc-codec-registration-20260608/) en [Apple · Movie atoms](https://developer.apple.com/documentation/quicktime-file-format/movie_atoms) gebruikt als technische referenties.
