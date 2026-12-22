# Beeldcontrole en validatie van versie 3.0

## Drie vergelijkingsronden

De vaste reeks is reproduceerbaar met tools/study.cjs. In de fotomodus zijn dit opnamen 41 t/m 60. De aanvullende reeks 61 t/m 65 houdt meer voorgrond in beeld. Alle ronden zijn op dezelfde pc in Chrome met een WebGL 2-context uitgevoerd. De eerste twee reeksen zijn op High bij 1280 × 720 berekend. In de derde zijn twee subpixelmonsters per beeld gecombineerd na de nieuwe statische belichtingsberekening.

| Beelden | Ronde 1 | Ronde 2 | Ronde 3 |
|---|---|---|---|
| 01–02 | Een stalen leiding op 26 cm hoogte doorkruist de open deur. Het metaal is te donker. | Plint en leiding eindigen nu links en rechts van de opening. Omkasting, bouten, licht en richtingbord toegevoegd. | Dorpel en vloer zijn ononderbroken. Beeld 24 toont ook de gehele motorbehuizing. |
| 03–06 | De leidingen vallen voor het bord. Kranen hebben hoekige wielranden en weinig onderscheid. | Rondere wielen, verschillende meterstanden, labels en kabelverbindingen. | Groene en rode lijn zijn te volgen. CONTROL hangt 8 cm hoger. Beeld 25 toont alle afsluiters. |
| 07–08 | Rode toets raakt het woord OVERRIDE. | Reliëfranden voor de cijferrijen vallen over de bedrukking. | Randen verwijderd en knop verlaagd. Smalle marge rond het opschrift blijft. |
| 09–11 | Markering en uiteinden van de leuning vallen op. | Afgeronde verbindingen aangebracht, lijnen eindigen op de bordessen. | Kabelgoten eindigen in dozen. De toegang tot de regie is vanuit de gang zichtbaar. |
| 12–14 | Vloer, rechterwand en werkplekken ogen vlak. | Afgeschuinde tegels, wandlampen, aanvullende verlichtingspunten en rekken. | Schaduwberekening vernieuwd, armaturen en steunen gecontroleerd. De ring blijft vanaf de bedieningsplaats zichtbaar. |
| 15–17 | Sterk leesbaar CRT-beeld. Werkplekken herhalen zich. | Papieren, klembord en radiopost maken de apparatuur onderscheidbaar. | Toetsen, bevestigingen, verplaatste stoel, telefoonsnoer en werklicht gecontroleerd. |
| 18–20 | Glas werkt onder een hoek. De nauwe beelden tonen nauwelijks de regie. | Toegevoegde 21–23 laten glas, poort en apparatuur samen zien. Donkere stoelen vangen weinig licht. | De oplichtende vensterbank en tafel geven meer blauw aan de randen en tegelvloer. Het centrale zicht is behouden. |

De [onafhankelijke beoordeling](docs/ART-DIRECTION-V3.md) hoort bij deze reeks. De contactbladen bij de broncode tonen de staat van elke ronde. In het derde blad zijn 25 beelden opgenomen. De precieze planning van de montage is verkend met 53 afzonderlijke opnamen en een numerieke controle op 10.800 tijdstippen.

## Functionele tests

- De eerste test doorliep de omtrek zonder inventaris. De herhaling gebruikte de werkelijke obstakels van gang en regie. Afgelegde afstand 57,21 m. Tussendoor zijn extra lange updates van 106 ms ingevoegd. Deur dicht, omkeren van de looprichting, weigeren van sluiten op de drempel, zes treden, terminalbereik en de weg terug met actieve poort zijn gecontroleerd.
- De browsertest in tools/walkthrough.cjs biedt aan Chrome één gesimuleerde standaardcontroller aan. De test schrijft geen cameraposities of simulatietijd. Eerst Chulak kiezen en na de eerste vergrendeling afbreken. Daarna de basis van Apophis openen, de terminal verlaten, op de Kawoosh wachten en afsluiten. Vervolgens met een geopende verbinding naar Chulak door beide deuren terug en ter plaatse uitschakelen.
- De afzonderlijke regressietest doorloopt 64 onderbrekingen, herstarts en volledige cycli. Ook de uitslag van de rechterstick bij 60, 120, 144 en 240 Hz, dynamische schaal tijdens draaien en herstel van de gekozen scherpte bij stilstand zijn met gesimuleerde intervallen getest. De tests op de echte browser controleren onder meer de profiel-, resolutie- en camerakeuze via de muis, PNG-export, een beeld vooruit en bewaarde instellingen.
- Alle 65 vaste punten blijven bij de eerste fotomodusupdate op hun plek. De oorspronkelijke 40 zijn bovendien tegen geometrie getest. De 21 vergrendelingen van de drie adressen passen op de verwachte ringposities.
- Het eigen Windows-startprogramma is gecompileerd voor x64. De ingebouwde verificatiestand vergelijkt alle ingesloten bytes met het losse bestand. Voor de feitelijke grafische tests is Chrome gebruikt.
- De finale berekening van statische occlusie gebruikte 28 stralen per punt, 1.106.257 punten en 30.975.196 stralen. De kamer, brug, poort en gang zijn in dezelfde berekening opgenomen. Dit zijn vooraf berekende gegevens. Dynamische schaduwen, licht en reflecties worden tijdens het spelen berekend.

## Metingen op de Iris Xe

De meting betreft de geïntegreerde versie tijdens de tweede beeldronde op deze pc, in Chrome zonder zichtbaar venster met ANGLE en Direct3D 11. De uitgang is 1920 × 1080. Balanced herstelt 1651 × 929 in rust en verlaagt de interne resolutie bij beweging. Er is een minimum van 1094 pixels breed gemeten. Deze tabel bevat ook de meetkosten en de tijd voor enkele schermafdrukken. De tijden komen van de browser en zeggen niets over de scan-out van een fysiek beeldscherm.

| Deel | Beelden | Gemiddelde fps | P99 frametijd |
|---|---:|---:|---:|
| Gateroom | 756 | 39,9 | 37,2 ms |
| Gangen | 1.397 | 59,9 | 17,1 ms |
| Trap | 228 | 60,0 | 17,0 ms |
| Regie inclusief verbinding | 2.847 | 35,4 | 49,9 ms |
| Hele proef | 5.228 | 41,4 | 35,0 ms |

De aparte Gateroom-benchmark van 36 seconden mat met een vaste schaal van 86% op Balanced gemiddeld 45,2 fps, met 32,6 fps tijdens de vortex. Performance mat gemiddeld 49,6 fps. Bij de eerste profielwisseling viel een opstartpauze van ruim drie seconden in de tweede meting. De eerste deelfasen van die meting geven daardoor geen bruikbare vergelijking. De latere vortexfase haalde 52,6 fps. De pc is een Iris Xe-systeem. Er is geen praktijktest op de RTX 5090 of met een fysieke Bluetooth-controller uitgevoerd.

## Herhaling na de derde ronde

De aanvullende integratietest herhaalde de volledige route inclusief afbreken, sluiten en teruglopen naar de open verbinding. Tijdens de meting liepen ook bestandscontroles. In 130,44 seconden werden 5.246 beelden geregistreerd. De gemiddelde frequentie was 40,2 fps, met 35,3 in de hal van de poort, 59,9 in de gang, 60 op de trap en 35,0 in de regie. De P99-frametijd voor de hele test bedroeg 49,9 ms. De verschillende meetreeksen staan in [route-R2.json](docs/validatie/route-R2.json) en [route-R3.json](docs/validatie/route-R3.json).

In een afzonderlijke Chrome-proef zijn de waarden van alle 24 instellingen in het hoofdmenu gekoppeld aan hun interne variabelen. Alle zes profielen leverden een WebGL-beeld zonder foutstatus. Starten, pauzeren, hervatten en stoppen van de nieuwe rondleiding en acht progressieve monsters voor opname 61 zijn gecontroleerd. De drie vooraf ingestelde versies in outputs/profiles-v3 gebruikten de verwachte afmetingen, inclusief 3840 × 2160 op het profiel voor de RTX. De testcomputer bleef hierbij dezelfde Iris Xe. Een profielnaam is geen hardwaremeting. De Windows-bouwstap heeft de uiteindelijke pagina van 3.920.937 bytes gecontroleerd.

## Opnamen

- In de losse fotocollectie staan 15 PNG's op 3840 × 2160. Alle zijn op Ultra met vier temporeel stilstaande subpixelmonsters opgebouwd. De namen volgen de route uit de losse veldgids.
- De film telt 4.320 AVC-beelden bij 24 fps en 8.438 gecodeerde audiopakketten op een tijdlijn van 180 seconden. Alle tijdstempels van de encoder zijn op de beoogde cadans gecontroleerd. De uitgelezen afmetingen zijn 1920 × 1080. Een extra decodetest op 55 momenten vond geen zwarte beelden in de steekproef. De MP4-mix benadert de interactieve ruimtelijke weergave.
- De rondleiding gebruikt het hoge profiel en dezelfde wereldklok. De cameradoelen worden waar nodig via de kortste hoek geïnterpoleerd. Bij de doorgangen zijn beide deurhelften volledig opengeschoven. Tussen montagepunten is een maximale draaisnelheid van 28,53 graden per seconde berekend.
- Vergelijk de losse contactbladen [R1](docs/validatie/R1.jpg), [R2](docs/validatie/R2.jpg), [R3](docs/validatie/R3.jpg) en [de uiteindelijke film](docs/validatie/Film.jpg). De automatische tests sluiten verschillen tussen stuurprogramma’s, beeldschermen en fysieke controllers niet uit.

