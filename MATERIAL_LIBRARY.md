# Materialen • versie 4.6

De modellen worden in meters gegenereerd. De editorwaarden voor kleur gaan eerst naar lineaire RGB. Het materiaal van een onderdeel bepaalt hoe de normale richting, ruwheid en kleur per pixel variëren. De ruwheid staat op de gebruikelijke schaal van 0 tot 1. De nummers verwijzen naar de materiaalkeuze in [surface.js](src/surface.js). Veel kleine details delen één materiaal en worden bij de opbouw samengevoegd.

## Oppervlakken van de apparaten

| Afwerking | Code | Gedrag en controle |
|---|---:|---|
| Gespoten staal | 2 | Licht onregelmatige reflectie over de grondlaag. Een ingeperste rand komt uit het model. Controleer het strijklicht langs deuren en panelen. |
| Glas | 3 | De ramen combineren doorzicht met reflectie onder een schuine hoek. Het kaartglas en de gedrukte lijnen liggen in verschillende vlakken. |
| Staal en messing | 8, 13 | Directionele penseelstructuur, variatie in glans en fijne krasjes. Vermijd zilver op gelakte schakelbehuizingen. |
| Rubber | 14 | Niet-metallisch. De ruwheid varieert tussen 0,64 en 0,94. Op de buigstukken komen de ribben uit de geometrie. |
| Kunststof | 20 | ABS met gedempte korrel, subtiele kleurverandering en lokaal gladdere contactzones. De ruwe delen van het toetsenbord zijn gescheiden van de gepolijste toetsen. |
| Bekleding | 21 | Twee weefrichtingen en een lichtere rand in strijklicht. De pixelgrootte dempt de vezelstructuur op afstand. De naad en de welving van de zitting zijn ruimtelijk. |
| Geborstelde fronten | 22 | Asymmetrische ruwheidsvariatie op meetmodules. De borstelrichting volgt het afgewerkte vlak. |
| Beeldbuis | 24 | Bol front, oplopende reflectie onder schuine hoeken, donkere rand en emissieve gegevens. Een scherm simuleert de glaslaag met reflectie en lichtuitvoer. Er is geen optische simulatie van het volledige glasvolume. |
| Technische plaatjes | 25 | Gedrukte inkt beïnvloedt de glans. De letters blijven vlak. De houders en sommige bevestigingen zijn aparte onderdelen. |
| Papier | 26 | Fijne vezelrichting, matte afwerking, geometrische bladranden en gebogen toplagen. |
| Keramiek | 27 | Lichte verstoring van de normaal onder een glanzend oppervlak. De binnenwand, rand en standring van de mok hebben een eigen profiel. |
| Gelakt hout | 28 | Langgerekte nerf, plaatselijk gepolijste werkrand en versteknaden op de vergadertafel. |

## Onderhoud

- **Opschriften.** [core.js](src/core.js) bevat de gedeelde set inventaris- en waarschuwingslabels. [operations.js](src/operations.js) gebruikt een aparte atlas van 1024 × 1536 voor de bediening, schakelvelden en dossierlabels. De generator stopt met een foutmelding als een rij buiten de atlas valt. Andere apparaten hebben eigen UV-velden op kleinere verzamelbladen.
- **Statische belichting.** [bake.cjs](tools/bake.cjs) integreert contactschaduw en een kleurterm op de statische hoekpunten. De reconstructie wordt vergeleken met de gecodeerde getallen. De drie reflectievelden zijn gefilterd op ruwheid. Verander na verplaatsing van wanden en lampen ook het ruimtelijk veld voor indirect licht.
- **Studio.** [studio46.cjs](tools/studio46.cjs) maakt beelden van de echte gegenereerde onderdelen in een afzonderlijke scène. Het hoofdlicht heeft 48 lichtposities. Zestien extra richtingen bemonsteren afscherming van het hemellicht. In de clayweergave krijgen alle onderdelen hetzelfde grijze materiaal. De draadweergave volgt de driehoeksindices. De productbeelden zijn bedoeld om constructie en silhouet te vergelijken, de opnamen in de regie tonen de definitieve spelverlichting.
- **Uitwisseling.** [export46.cjs](tools/export46.cjs) schrijft glTF 2.0 met ingesloten PNG's, UV's, lokale transformaties en ruwheid en metaalgehalte per materiaal. De schermen zijn stilgezet. De spelshaders, het lichtveld en het procedurele geluid zijn onderdeel van de WebGL-versie. De assemblynamen en materiaalnamen helpen bij het importeren. Maak bij import in millimeters één meter gelijk aan 1000 mm.
