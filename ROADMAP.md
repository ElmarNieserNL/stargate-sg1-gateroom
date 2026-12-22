# Ontwikkelfasen

| Fase | Uitwerking | Controle |
|---|---|---|
| 01–02 | Setstudie, bestaande 2.0.2 veiliggesteld. Gevel, ramen en de bestaande positie van de regie zijn vaste punten. | [Onderzoek](RESEARCH.md) en [plattegrond met doorsnede](docs/Niveau-28.svg) |
| 03 | Eerst de beloopbare omtrek, deurblokkering en hoogtefunctie zonder inventaris. | node tools/route.cjs --grey |
| 04–05 | Ribben, aansluitingen, lift, medische sluis, trap en deuren. Horizontale onderregel van de oude wand onderbroken na beeldcontrole. | [Westelijke route](docs/PASSAGE.md) |
| 06–08 | Racks, wandinstallaties, klok, bureau-indeling, telefoons, stoelposities, notities en bedrading. | [Regie](docs/OPERATIONS.md) |
| 09 | Adressen, HUD, muis, toetsen en standaard gamepad. De poort verwerkt de gekozen reeks zelf. | node tools/walkthrough.cjs 2 |
| 10–11 | PBR, procedurele texturen, licht per armatuur, contactschaduw en een nieuwe statische occlusieberekening. | node tools/bake.cjs 28 |
| 12–13 | Fresnel, transmissie, secundaire reflectie, aparte spiegelcamera bij hoge profielen, licht door het venster op bureaus en regiewand. | Beelden 13–14, 18–23 |
| 14 | Positieafhankelijke filtering, ventilatie, contactgeluiden, trap en deurmotoren. | [Akoestiek](docs/ACOUSTICS.md) |
| 15–16 | Een afzonderlijke beoordelaar vergelijkt schaal, assen, licht, kaartlezers, labels en zichtlijnen met de referenties. | [Art direction](docs/ART-DIRECTION-V3.md) |
| 17–18 | Zichtbaarheid per zone, schermfrequenties, aangepaste fotovlucht, numerieke en browserproeven. | [Kwaliteitscontrole](QUALITY_REVIEW.md) |
| 19–20 | Automatische rondleiding, nieuwe opnamepunten en uitgiftecontrole. | [Volgende stappen](NEXT_STEPS.md) |

Fasen liepen gedeeltelijk parallel. Camerabeweging en geluid delen de tijdlijn uit tour.js. De film bevat gemonteerde shots. De vrij beloopbare route heeft geen camerawissels.

