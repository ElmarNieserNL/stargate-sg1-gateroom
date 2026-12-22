# MATERIAL REVIEW · Stargate Command 4.0

De shader leest sRGB naar lineair en rekent de verlichting uit in lineaire kleur. De glans en metallische respons komen uit de afzonderlijke materiaalwaarden. Een nieuwe materiaalcode voor ABS (20) begrenst de ruwheid op 0,36–0,83 met fijne spuitgietkorrel. De stof (21) gebruikt gefilterde ketting- en inslagdraden met een zachte schuine lichtrespons. Gewalst metaal (22) heeft een fijne richting en ongelijke ruwheid. De sluitplaten (23) hebben lokaal UV, een apart kraspatroon en een tangentiële reflectie om de centrale as. De kleurverschillen langs de randen zijn onderdeel van de plaatprofielen. De donkere lak, kabelmantels, kaprubbers, beton en observatieglas behouden hun eigen behandeling.
## Beoordeling met vaste camera’s

In de inspectievariant leveren vijf vaste camera’s elk tien weergaven. De test splitst het frontale overzicht van de gang, de beeldbuis, handscanner, gesloten Iris en deurbediening uit. Het neutrale kleibeeld maakt het verloop van de vorm bij één lichtrichting zichtbaar. Het draadmodel gebruikt de werkelijke indexbuffers met een diepteproef. De normalenkleuren geven de richting van de geometrische normaal weer.

De weergave van basiskleur deelt de lokale tint zo ver mogelijk uit de kleur. Ruwheid en metaalgedrag komen uit de shader. Occlusie is hier de luminantie van de voorberekende vertexkleur en bevat een deel van de lokale kleur. Bij de lichtproeven zijn respectievelijk algemene vulling en analytische directe verlichting uitgezet. Deze lagen zijn diagnostisch en kunnen niet als lineaire compositinglagen worden opgeteld.

## Verlichting

De laatste berekening heeft 36.308.580 stralen getest op 1.296.735 hoekpunten in 234 groepen. Daarvan werden 27.028.329 treffers geregistreerd. De gegevens zitten in src/baked.js. De renderer gebruikt plaatselijke lichtbronnen, voorgebakken omgevingslicht, reflectiegegevens en profielafhankelijke beeldruimte-effecten. De dynamische bijdrage van het water neemt af als de Iris sluit. Er is geen live padtracering en er zijn geen externe KTX2-textuurpakketten. De camera ziet meer omgevingslicht dan in sommige donker gefilmde afleveringen.

Zie de [rekenuitvoer](docs/validation4/bake4d.log) en de [diagnostische camera’s en statistieken](docs/validation4/inspection4.json).
