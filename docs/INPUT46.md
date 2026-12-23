# Invoerapparatuur van de werkstations · 4.6

## Vorm en bronkeuze

De setfoto’s [HELP](https://rdanderson.com/stargate/locations/images/215-keyboard1.jpg) en [COZY PIG](https://rdanderson.com/stargate/locations/images/215-keyboard2.jpg) zijn de reden voor de opzettelijk verwisselde opschriften. De bestaande twee varianten blijven herkenbaar. Sommige kleine tekens buiten de opvallende woorden zijn interpretaties. De precieze fabrieksmodellen van de rekwisieten zijn niet bevestigd.

De fysieke indeling volgt een [IBM Enhanced Keyboard, Model M 1391401 uit 1987](https://www.clickykeyboards.com/product/1987-ibm-model-m-1391401-made-by-ibm-02-nov-87/). De [Microsoft Mouse User’s Guide uit 1990](https://minuszerodegrees.net/manuals/Microsoft/Microsoft%20Mouse%20-%20User%27s%20Guide%20-%201990.pdf#page=1) en de [bespreking van de Microsoft Serial-PS/2 Mouse in COMPUTE!](https://www.atarimagazines.com/compute/issue132/49_Microsoft_SerialPS.php) onderbouwen de gladde ivoorkleurige kap, de grotere linkerknop en de keuze voor twee knoppen zonder wiel. Beide modellen zijn merkneutraal. De maten hieronder beschrijven de reconstructie.

## Geometrie en materialen

- Het toetsenbord van 466 × 190 mm heeft 101 toetsen op een raster van 19,05 mm. De ANSI-Enter beslaat 2,25 eenheden, de spatiebalk zeven. De nul van het cijferblok is dubbelbreed en de plus en Enter zijn dubbelhoog.
- Per rij variëren hoogte en hoek. De kap heeft een holte van 0,78 mm, afgeschuinde randen en uitlopende wanden. De spatiebalk is bol. Drie voelstreepjes markeren de rustpositie. De kast heeft een deelnaad, voetjes, een ovale badge en drie statusvensters.
- Elke opschriftenvariant gebruikt een eigen atlas van 1920 × 560 pixels. De meer gebruikte toetsen reflecteren iets scherper. De glansverschillen en het fijne kunststofreliëf blijven zichtbaar zonder extra opschriftvlakken.
- De muis meet ongeveer 63 × 107 mm. De bovenschaal en twee onafhankelijke knopvlakken volgen dezelfde gebogen doorsnede. De schaalnaad, schakelruimte en geribde kabeltule zijn aparte geometrie. Onderop zitten een balhouder en vier glijvoetjes. Het snoer loopt in de werkstationscène via het bureau weg. De losse productweergave eindigt bij de tule.
- Op de rubberlaag van de mat ligt een geweven dek met afgeronde hoeken. De mat meet 124 × 160 × 2,87 mm. Een kleine textuur verzacht het contact met de vaste muis en toont een licht gepolijste baan aan de gebruikerskant.

## Hergebruik en controle

De toetsen worden per rij, maat en detailniveau uit dezelfde geometrische mal geplaatst. De renderer krijgt de instanties samengevoegd per bord en afwerking, met de positie en atlascoördinaten al verwerkt. Dat zijn statische batches voor de lichtberekening. Er is geen afzonderlijke GPU-instancingpass voor elke toets. Gelijke borden delen hun geometrie. Ook de muisvormen en de mattextuur worden hergebruikt.

| Product | Driehoeken dichtbij | Driehoeken op afstand |
| --- | ---: | ---: |
| Toetsenbord inclusief kast | 9.798 | 2.680 |
| Muis en mat | 6.128 | 1.360 |

De cijfers betreffen één product exclusief de kabelroute van het bureau. Op afstand vervalt de onderverdeling van de toetsvlakken en krijgt de muis een vereenvoudigde kap. De controle in `node tools/stations4.cjs --check` telt de toetsen en toetst detailniveaus, gedeelde mallen en geometrie. De controlebeelden komen uit `node tools/studio46.cjs qa/input46 keys,mouse 768` en de standpunten Toetsenbord, Muis en mat, Bureau en Werkstation van `docs/VIEWS46.json`.
