# Stargate Command 4.6

**AAA Prop & Microgeometry Overhaul** · 23 december 2026

De actieve bron staat in deze lokale repository. De stabiele referentie voor de A/B-beelden is de pagina van 4.5 op basis van bronstand `297a269`. Het ongewijzigde referentiebestand staat onder outputs. De ontwikkeling vond lokaal plaats op `local/props-4.6`. De GitHub-versie bundelt de wijzigingen vanaf versie 4.0 in één update. De genoemde tussenversies zijn lokale Git-commits.

## Wat er is opgeleverd

| Onderdeel | Inhoud |
|---|---|
| Speelbare demo | Eén offline HTML met eigen WebGL 2-renderer, geluid, spelbesturing en rondleiding. De x64-starter bevat dezelfde pagina. |
| [Register](ASSET_INVENTORY.md) | 127 families. 13 vervangen, 77 verbeterd, 3 aangepast voor de passing, 34 behouden. Alle 18 prioriteit S-families zijn bewerkt. |
| [Bronnen](ASSET_RESEARCH.md) | Producten per familie, interpretaties en technische tekeningen. Fabrikanten van de echte set zijn niet bevestigd. |
| [Beoordeling](ASSET_QUALITY_REVIEW.md) | Eerste inspectie, lijst van twintig en tweede inspectie. |
| Beeldverslag | 36 paren 4.5 en 4.6, 75 studiobeelden en 42 opnamen van details in de scène. |
| Bijlage | Twintig paren van de correctieronde en zestien extra vergelijkingen in de poortzaal. Hier is de werkversie tussen de eerdere en latere opnamen veranderd. |
| Losse modellen | Vijftien glTF 2.0-bestanden met de hoge geometrische detaillering. De volledige omgeving en de bewerkbare vormprofielen staan in de broncode. |
| [Prestaties](PERFORMANCE.md) | Meetomstandigheden, resultaten per projectfase, aandachtspunten en ontbrekende hardwaretests. |

## Bewaarpunten

- `297a269` is de basis van de bewaarde bronkopie.
- `2074414` bevat het register, de eerste herbouw van hero-objecten en de inspectieomgeving.
- `b73fe12` bevat de systeemeenheden, invoerapparatuur en installaties in de gang.
- `a862a52` bevat de meubels, kleine objecten, nieuwe deursparingen, modeluitwisseling en eerste lichtberekening.
- De werkversie na de twintig correcties bevat ook de definitieve contactschaduwen, herberekende indirecte verlichting en drie reflectievelden van 128 pixels per zijde.

De oude rapporten in de bronmap beschrijven historische tussenversies. [Lees mij](README.md) bevat de actuele bouwwijze. Gebruik voor verdere ontwikkeling de JS-bron en sla de gegenereerde HTML opnieuw op via het bouwscript. De letterlijke modelgegevens in het spel zijn gegenereerd. Het afzonderlijke glTF-pakket is een momentopname voor inspectie en uitwisseling.

## Afbakening

De adressen, spelersroute, bediening, irisbeweging, horizon en uitbarsting hebben dezelfde functie als in de basisversie. De schakelbeweging van de twee toegankelijke deuren heeft nu vrije ruimte achter de dagkanten. Nieuwe schroeven, serviceluiken, druktoetsen en kabels zijn onderdelen van bestaande objecten. Er zijn geen nieuwe speelbare ruimten of extra menu's toegevoegd.

Het onderzoek en de ontwikkeling verliepen in opeenvolgende parallelle werkverdelingen. De gevraagde acht tot twaalf uur waren een ambitie. Deze sessie was korter. Er is geen tijd toegevoegd aan de registratie om die ambitie te halen.
