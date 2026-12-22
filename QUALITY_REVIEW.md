# Beeldcontrole en eindproeven

## Onderzoek en controle van de vorm

De [eerste beeldcontrole](docs/BLIND-A.md) beoordeelt de gelijkenis met de set. De [tweede](docs/BLIND-B.md) beoordeelt de geloofwaardigheid van constructie en materialen. Beide bevatten ook een herbeoordeling na aanpassingen. De [laatste controle](docs/FINAL-FRAMES.md) betreft de resterende afwijkingen in de uiteindelijke beelden.

| Proef | Conclusie |
|---|---|
| [Oude beelden](docs/validation4/v3.jpg), [tussenronde](docs/validation4/interim.jpg), [eindbeelden](docs/validation4/v4.jpg) | De stalen boog loopt door tot de vloer, de zijvleugel is langer en de onderste gang heeft een lichtere afwerking. Het verloop van de blauwe baan blijft abrupt. |
| [Deur](docs/validation4/c2.jpg) en [telefoon](docs/validation4/phone.jpg) | De plint stopt naast de deurstijl. De rand van de kunststof kap komt niet meer door de toetsplaat heen. |
| [Vijftig materiaalproeven](docs/validation4/passes.jpg) | Vijf uitsneden met elk tien weergaven. De beperkingen van de afgeleide licht- en occlusiebeelden staan in de [materiaalcontrole](MATERIAL_REVIEW.md). |
| [Fotoreeks](docs/validation4/ultra4.json) | 26 keer 3840 × 2160. Alle opnamen gebruiken de losse 4.0-build op Ultra met vier samples. |
| [Filmcontrole](docs/validation4/movie.json) en [decoder](docs/validation4/decode4.json) | De eerste export miste één sample. De overdracht van videoblokken is gecorrigeerd. De volledige groep tussen 156 en 158 seconden is opnieuw gerenderd en samen met de originele stereomix verpakt. Alle 4.320 videobeelden van de uiteindelijke MP4 zijn gedecodeerd op volgorde en resolutie. In 55 visuele steekproeven was er geen zwart beeld. [Overzicht](docs/validation4/video-sheet.jpg) |

## Functionele proeven

- De routeproef slaagde met de kale schil en de ingerichte ruimtes. De eerste integratie liet de deur bij R-1 te laat bewegen in de film. De aanzet is 0,8 seconde vervroegd. De vluchtproef omvat 91 fotocamera’s en 10.800 tijdstappen.
- De [CPU-regressies](docs/validation4/regression.json) omvatten 64 keer afbreken, snel opnieuw starten, 64 volledige verbindingen en 448 vergrendelingen. De Irisproef doorloopt 200 motorcycli en een rastercontrole van 25 standen. Zie [Iris](docs/IRIS4.md).
- De automatische [looptest](docs/validation4/walk4.json) gebruikt de standaardindeling van een gesimuleerde gamepad. Er is gelopen en gedraaid met stickinvoer. De proef omvat doorgang, trap, bedieningsbereik, handscanner, bestemmingskeuze, annuleren, doorlopen tijdens het kiezen, openen en sluiten, terugkeer en vergrendeling bij een gesloten Iris.
- De [UI-proef](docs/validation4/ui4-final.log) controleert muis loslaten op drie echte keuzelijsten in Chrome. In de fotostand zijn acht samples, de tijdstap van 1/24 seconde en het opslaan van een PNG beproefd. [Opties](docs/validation4/options.json) registreert de 26 bedieningen, zes profielen en de rondleiding.
- De [aanvullende Chrome-proef](docs/validation4/cycles4-final.log) omvat volledig scherm, terugkeren, een aangepaste toets, uitschakelen van de trilling en opnieuw laden. [WebGL-tellingen](docs/validation4/cycles4.json) bleven constant in zeven herhalingen. Dit is een beperkte test van objecten die WebGL aanmaakt en verwijdert. Het sluit een langzaam oplopend systeem- of drivergeheugen niet uit.
- De [geluidscontrole](docs/validation4/measurements.json) bevat de aanval, de pauze en de piek van de uitbarsting. Bij de simulatie van het geluidssysteem werden alle 105 eenmalige bronnen vrijgegeven. De audiocontrole vervangt geen luistersessie op de eigen luidsprekers.

De proeven zijn over verschillende versies van de bouw verdeeld. De suite is niet in haar geheel na iedere losse wijziging herhaald. De spelpagina is uitgevoerd in Chrome op de lokale Intel Iris Xe. Voor Windows is de inhoud van de ingebedde pagina geverifieerd met de meegeleverde controlefunctie. Het fysieke invoerapparaat, een zichtbaar Windows-venster op de externe monitor en de afzonderlijke RTX-computer vallen buiten de meting.
