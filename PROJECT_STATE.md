# Stargate Command 4.0

**Reference Accuracy & Photorealism Overhaul** · 22 december 2026

De actieve bron staat in deze repository. De distributie gebruikt de 24 scripts en de shell uit src. De [instructies voor bouwen en starten](README.md) horen bij deze versie. GitHub is ongewijzigd.

## Herstelpunten

De werkmap naast deze repository bevat een volledig archief van versie 3.0 van 1.013.606.154 bytes. In dezelfde lokale map checkpoints staan tussentijdse kopieën SGC-4.0-R1 en SGC-4.0-R2. Het distributiearchief bevat de HTML van zowel 3.0 als 4.0 voor de gecontroleerde vergelijking. De oude HTML en de cameratabel zijn de basis voor de voor-beelden.

## Technische toestand

- X = −12,60 m is de as van de verplaatste westelijke vleugel. De poorten van C-1 en R-1 vormen de overgangen naar de bestaande kamers. De begaanbare retourroute is 69,16 m. De afstand is gemeten met de routeproef, zonder extra stappen bij de handscanner.
- De laatst meegeleverde contactschaduwen gebruiken 28 monsters per hoekpunt. Na wijzigingen aan de statische geometrie moeten deze opnieuw worden berekend. Controleer eerst de passages en de foto’s van de werkstations.
- De poortklok, de Iris en vier dampuitlaten delen hun timing met de film. De 91 fotostanden, inclusief 26 nieuwe, gebruiken dezelfde scène. De afzonderlijke inspectievariant wordt uitsluitend door het hulpprogramma aangemaakt.
- De actuele meetbestanden staan in [validation4](docs/validation4/). De map validatie en de bestanden met het achtervoegsel -3 zijn oudere achtergrondinformatie. De 3.0-plattegrond is ongeschikt voor de verplaatste trap.
- De laatst geconstateerde visuele afwijkingen en prestatiegrenzen staan in [bekende beperkingen](KNOWN_ISSUES.md). Begin bij [vervolgwerk](NEXT_STEPS.md).

## Werkverdeling

Dertien afzonderlijke specialistische agents hebben in opeenvolgende groepen bijgedragen. Er waren hoogstens drie specialisten tegelijk naast de integrator. Elke specialist is eenmaal geteld, ook wanneer dezelfde agent een tweede beoordeling heeft gedaan. De werkzaamheden waren verdeeld over tunnelonderzoek en geometrie, controlekamer en computers, industriële onderdelen, geluid, gelijkenis met het voorbeeld, fotorealisme, geometrische optimalisatie, bronregister, bediening, documentatie van de mechaniek, reproduceerbaarheid van de uitgave, onafhankelijke codecontrole en eindbeeldcontrole. De integrator verzorgde onder meer de projectkopie, verbinding tussen modules, materiaal- en lichtrevisies, Iris en damp, opeenvolgende testrondes, uitvoer en presentatie.

Het beoogde budget van acht tot twaalf actieve uren is niet als verstreken tijd bereikt. De ontwikkelrondes liepen parallel en enkele studies maakten gebruik van eerder verzamelde beelden. Het bronnenregister specificeert de herkomst.
