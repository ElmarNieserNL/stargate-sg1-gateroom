# Objectregister · Stargate Command 4.6

Van de **127 families uit 4.5** zijn er **90 inhoudelijk herwerkt**. Bij 77 families zijn bestaande modellen verbeterd en bij 13 is het hoofdmodel opnieuw opgebouwd. Bij de overige 37 families is de vormgeving behouden. Daarvan kregen er 3 alleen een aanpassing voor de passing.

| Groep | Families | Verbeterd | Vervangen | Alleen passing | Ongewijzigd | Twee rondes |
|---|---:|---:|---:|---:|---:|---:|
| Regie en werkplekken | 51 | 31 | 13 | 2 | 5 | 13 |
| Briefingruimte | 6 | 4 | 0 | 0 | 2 | 0 |
| Gangen en toegang | 32 | 23 | 0 | 0 | 9 | 0 |
| Poortzaal en loopbrug | 38 | 19 | 0 | 1 | 18 | 7 |
| **Totaal** | 127 | 77 | 13 | 3 | 34 | 20 |

De eerste vier telkolommen na het aantal families sluiten elkaar uit. De laatste kolom telt de families die in de [eerste en tweede visuele ronde](ASSET_QUALITY_REVIEW.md) vanaf dezelfde positie zijn bekeken. Ze zijn al meegeteld bij de uitvoering.

### Verdeling naar zichtbaarheid

| Klasse | Families | Verbeterd | Vervangen | Alleen passing | Ongewijzigd | Twee rondes |
|---|---:|---:|---:|---:|---:|---:|
| S | 18 | 12 | 6 | 0 | 0 | 3 |
| A | 52 | 31 | 6 | 1 | 14 | 8 |
| B | 49 | 28 | 1 | 2 | 18 | 9 |
| C | 8 | 6 | 0 | 0 | 2 | 0 |
| **Totaal** | 127 | 77 | 13 | 3 | 34 | 20 |

### Welke wijzigingen tellen mee?

De indeling volgt de modellen uit 4.5. Een familie telt één keer, ongeacht het aantal exemplaren, onderdelen, camera’s of correctierondes. Zo horen de twaalf ladefronten bij één familie en hebben de telefoon, hoorn en het spiraalsnoer elk een eigen familie. Een gewijzigd onderdeel telt als verbetering als de basisvorm bleef staan. Bij vervanging is het kenmerkende hoofdmodel opnieuw opgebouwd. De drie paswijzigingen staan bij R05, R48 en G01. Een andere lichtval of gedeelde materiaalinstelling telt op zichzelf niet mee.

De uitvoering is afgeleid uit de wijzigingen ten opzichte van `297a269` in [room.js](src/room.js), [operations.js](src/operations.js), [industry.js](src/industry.js), [passage.js](src/passage.js), [facility.js](src/facility.js) en [iris.js](src/iris.js). In het laatste bestand is de handscanner aangepast. De irislamellen en cassette zijn behouden.

De **controle** vermeldt de specifiek gedocumenteerde kijkproef. Het nummer bij *Ronde 1 + 2* verbindt de oorspronkelijke bevinding aan de hercontrole. *Studio* verwijst naar de [vijftien producten, inclusief de daarin gemonteerde onderdelen](ASSET_QUALITY_REVIEW.md#eindcontrole-in-de-studio-en-in-de-spelversie). *Ruimte* duidt een [expliciet beoordeeld detail](ASSET_QUALITY_REVIEW.md#wat-na-controle-geen-eigen-herstelpunt-kreeg) aan. *Aanvullend* markeert de [vier latere aandachtspunten](ASSET_QUALITY_REVIEW.md#aanvullende-hoeken-en-resterende-aandachtspunten), ook als de vorm daarna nog is veranderd. *Bron* betekent dat de status hier berust op vergelijking van de modelcode. De afzonderlijke vakstudies bevatten meer controles. Een losse productopname bewijst alleen de op dat moment zichtbare uitvoering.

## Meting en leeswijzer

De **nulmeting van 4.5** omvat 18.607 aangemaakte meshes en 1.134.442 driehoeken. Alle geometrie- en materiaalcijfers in de familietabellen beschrijven die versie. De kolommen rechts tonen de uitgevoerde wijzigingen en controles van 4.6.

Het register komt uit de lokaal bewaarde [4.5-pagina](outputs/Stargate-Command-v4.5.html) van bronstand `297a269`. Het script [inventory46.cjs](tools/inventory46.cjs) bouwt het model in een geheugencontext zonder beeldscherm op en koppelt elke aanmaak van een mesh aan de eerst toepasselijke functie in de aanroepketen. Bij gecombineerde modellen valt bijvoorbeeld de monitor op een wagen onder de beeldbuizen en het chassis onder de wagen. Eén mesh wordt één keer geteld. De telling omvat procedurele geometrie vóór samenvoegen en zichtselectie, met twintig lamellen op het hoogste detailniveau. Deeltjes, vloeistof en compositie-effecten buiten de scenegraaf vallen erbuiten.

De kolom **n** telt geplaatste apparaten of de benoemde modules. Bij een samengestelde installatie geldt één samenstel als eenheid. Aantallen zijn handmatig uit de lussen en hun aanroepen afgeleid. Gebruik `node tools/inventory46.cjs --trace` voor de controle met bronregelnummers en frequenties. **Δ** is het totale aantal driehoeken van die familie in de nulversie. **M** telt verschillende materiaalobjecten binnen de familie. Door gedeelde materialen kan M niet over rijen worden opgeteld. Het script combineert de nulmeting met de vastgelegde modelwijzigingen en controleert de twintig nummers in beide inspectierondes.

De gebruiksafstand is een ingeschatte ondergrens in de normale loopstand, gemeten als kijkklasse. De vrije fotocamera kan dichterbij komen. **0** betekent ongeveer 0,25 m, **1** ongeveer 0,5 m, **2** circa 1 m en **3** circa 2 m of meer. **S** staat voor prominent in directe bediening, **A** voor vaak goed zichtbaar, **B** voor zijdelings of tijdelijk in beeld, **C** voor voornamelijk achtergrond. **R** is de regie, **B** de briefingruimte, **P** de gangen en **G** de poortzaal.

De beoordelingsbasis bestaat uit de bron, de tussenrenders van 4.5 in `qa/review45` en de latere reeks in `qa/iris45d`. Deze reeksen zijn lokale werkbestanden. Zie [4.5-camera’s](docs/VIEWS45.json) en [4.6-camera’s](docs/VIEWS46.json) voor de reproduceerbare standpunten. De kolom met de ingreep beschrijft de oorspronkelijke beoordeling. Een vermelding in dit register betekent op zichzelf geen wijziging in 4.6.

## Referenties per familie

De codes verwijzen naar de beschikbare studiedocumenten en productgroepen. [Onderzoek voor versie 4.6](ASSET_RESEARCH.md) bundelt de aanvullingen. Een overeenkomst in vorm geldt hier als modelleerreferentie, zonder aanspraak op een geïdentificeerd serienummer.

- **CRT, PC, TEL, RACK** betreffen respectievelijk beeldbuizen, computerrandapparatuur, telefonie en meetrekken in de [regiestudie](docs/STATIONS4.md) en [detailstudie van de werkplek](docs/CONTROL45.md).
- **REG, K** verwijzen naar de [regie en kantoorinrichting](docs/CONTROL45.md) en de [beeldindex](docs/SOURCE_INDEX.md).
- **EL, HV, BL** betreffen elektrische bediening, vloeistof- en luchtinstallaties en brandbeveiliging in [technische installaties](docs/INDUSTRY4.md) en [gangdetails](docs/HALL45.md).
- **H, G, D, IR** verwijzen naar [tunnels](docs/TUNNELS4.md), [poortzaal](docs/INDUSTRY4.md), [loopbrug](docs/DECK45.md), [ring](docs/GATE45.md) en [Iris](docs/IRIS_REFERENCES45.md).

## Regie en werkplekken

| ID | Familie | n 4.5 | Zone | Zicht + afstand | Δ 4.5 | M 4.5 | Vorm in 4.5 | Oppervlak 4.5 | Beoordeling en voorgestelde ingreep in 4.5 | Ref. | Uitvoering 4.6 | Controle 4.6 |
|---|---|---:|---|---|---:|---:|---|---|---|---|---|---|
| R01 | CRT met beeldbuis | 22 | R/B | S0 | 27.408 | 16 | bol glas, taps karkas | ABS, fosfor | Diepe achterkant mist contrast. Netsnoer, grille, typeplaat en regelaars splitsen | CRT | Verbeterd · Glasrand en verzonken bedieningspaneel. De werkplekvariant heeft 21 openingen achterop | Studio · [20 cm](ASSET_QUALITY_REVIEW.md#meetafstand-en-kijkhoeken) |
| R02 | CRT-voet | 5 | R | S0 | 2.220 | 4 | schijf, twee oren | warm ABS | Stelwrijving en zool ontbreken. Scharnier en pads maken | CRT | Vervangen · Draairing, vier contactschijven en twee wangen met dwarsas | Studio |
| R03 | Signaal- en netsnoer | 10 | R | S1 | 6.640 | 5 | stift, snoer, tule | rubber, staal | Stekker en kabel verspringen. Afstemmen op echte contactmaten en mantel | CRT | Verbeterd · HD15- en netstekker, trekontlasting, gescheiden bochten en doorvoeren | [Ronde 1 + 2, nr. 02](ASSET_QUALITY_REVIEW.md#tweede-ronde) · Studio · [20 cm](ASSET_QUALITY_REVIEW.md#meetafstand-en-kijkhoeken) |
| R04 | Werktoetsenbord | 6 | R | S0 | 28.044 | 6 | losse toetsen, bodem | legenda-atlas | Profiel te vlak. Rijhoogte, holling en steunen modelleren | PC | Vervangen · Nieuwe kast en 101 toetsen met holle kappen per rij, bolle spatiebalk en opklapbare voetjes | Studio · [20 cm](ASSET_QUALITY_REVIEW.md#meetafstand-en-kijkhoeken) |
| R05 | Toetsenbordsnoer | 5 | R | A1 | 4.170 | 4 | doorvoer, ribben | grafiet | Rechte aanzet. Soepele buiging en aparte krimpkous geven | PC | Passing · Kabelbocht en doorvoer verplaatst, ring verkleind | Bron |
| R06 | Balmuis | 5 | R | S0 | 5.210 | 7 | mantel, twee toetsen | ABS, glijders | Knoppen liggen los. Deksel uitsnijden met middennaad en kabelnek | PC | Vervangen · Doorlopende gebogen schaal, losse knoppen, balhouder en vier glijvoeten | Studio · [20 cm](ASSET_QUALITY_REVIEW.md#meetafstand-en-kijkhoeken) |
| R07 | Muismat | 5 | R | A0 | 60 | 1 | snijvlak | rubber | Textiel en rand ontbreken. Gelaagd rond profiel maken | PC | Vervangen · Afgerond rubber met geweven bovenlaag en een plaatselijk glanzend gebruiksspoor | Bron |
| R08 | Computer onder bureau | 2 | R | S1 | 4.228 | 11 | bedrijfslades, kabels | stalen mantel | Achterzijde te vlak. Zetwerk, ventilator en kaartsloten onderscheiden | PC | Verbeterd · Cd-lade, diskettefront, voeding met ventilator, aansluitplaat en uitbreidingskaarten | Studio · [20 cm](ASSET_QUALITY_REVIEW.md#meetafstand-en-kijkhoeken) |
| R09 | Hulptoetsenblok | 4 | R | S0 | 7.000 | 13 | 12 knoppen, drie lampen | email, opdruk | Geen toetsgeleiders. Toetskommen en opschriften afstemmen | REG | Verbeterd · Afneembaar achterdeksel, gebogen montagevoeten en tule met aansluitbus | [Ronde 1 + 2, nr. 03](ASSET_QUALITY_REVIEW.md#tweede-ronde) · Studio |
| R10 | Adresconsole | 1 | R | S0 | 4.578 | 21 | schuine kap, CRT | beeldkaart, lak | Onduidelijke deling. Binnenkader, ondernaad en glans glas toevoegen | REG | Verbeterd · Bovenplaat van 3 mm met open ventilatiesleuven, schroeven en steunrand | Studio |
| R11 | Adresconsole toetsstrip | 1 | R | S0 | 2.816 | 11 | druktoetsen, rail | kleurlak | Dunne indicaties. Lichtleiders en toetsgeleiders | REG | Verbeterd · Verdiepte toetsstrook met afzonderlijke rand en bevestigingen | Studio |
| R12 | Consolekabelboom | 1 | R | A1 | 950 | 5 | bundel en tule | rubber | Aansluitingen weinig leesbaar. Gescheiden signaal en net | REG | Verbeterd · Afzonderlijke achteraansluitingen en ondersteuning van de kabelmantel | Bron |
| R13 | Iris-handscanner | 1 | R | S0 | 4.004 | 11 | hellende wangen, sensor | statuslicht | Sensor oogt als vlak. Glaskant, dichtingsprofiel, schroefkop en tekst | REG | Verbeterd · Rand om het tastvlak, lens, polssteun, rooster en aansluitzijde | Studio · [20 cm](ASSET_QUALITY_REVIEW.md#meetafstand-en-kijkhoeken) |
| R14 | Zwanenhalsmicrofoon | 1 | R | S0 | 2.642 | 5 | bewegingsboog, ribben | lak en staal | Capsule oogt dicht. Binnenrooster en schakelaar detailleren | REG | Verbeterd · Microfoonrooster, kraag en montagebus op de voet | Studio |
| R15 | Digitale klok | 1 | R | B2 | 346 | 6 | wandbeugel | cijferkaart | Kast leest als lijst. Bezel en aansluitdoos toevoegen | REG | Verbeterd · Kastranden met eindplaten en bevestigingen | Bron |
| R16 | Rode telefoon | 1 | R | S0 | 1.402 | 8 | voet, belhuis, toetsen | rode kunststof | Montagelaag ontbreekt. Schuine schaal, onderbak, contactprofielen | TEL | Vervangen · Gescheiden schalen met pakking, twaalf toetsopeningen, vorken en lijnstekker | Studio · [20 cm](ASSET_QUALITY_REVIEW.md#meetafstand-en-kijkhoeken) |
| R17 | Telefoonhoorn | 1 | R | S0 | 3.404 | 5 | langsprofiel, steunen | gelakte greep | Rasters te vlak. Gescheiden kapsels, gripnaad en drukhaak | TEL | Vervangen · Ronde brug, geprofileerde eindkappen, schroefranden en openingen met achterplaat | Studio · Ruimte |
| R18 | Spiraalsnoer | 1 | R | S0 | 3.564 | 3 | getransporteerde helix | donkere mantel | Windingen uniform. Variabele spoed, eindstukken en trekklem | TEL | Vervangen · 23 windingen met variabele spoed, gebogen uiteinden en twee detailniveaus | Studio |
| R19 | Headset met houder | 1 | R | A0 | 3.410 | 6 | dubbele band, microfoon | kunststof | Oorkussen mist diepte. Naad, versteljuk en plofkap | TEL | Vervangen · Gevoerde band, veren, schuiven, draaibare jukken, oorkussens, microfoon en statief | Studio |
| R20 | Logblokken | 3 | R | A0 | 996 | 6 | gestapelde vellen | kaartdruk | Rechte randen. Papierkrul en scheiding bij klem | K | Verbeterd · Losse katernen en blad met omgekrulde hoek, pen met drukknop en clip | Bron |
| R21 | Mok | 2 | R | A0 | 2.648 | 4 | holle wand en oor | glazuur | Aansluitvlak en voet weinig afleesbaar. Standring en binnenlip | K | Vervangen · Gedraaid keramiekprofiel, standring, ovale greep en meniscus | Studio |
| R22 | Documenthouder | 1 | R | B1 | 360 | 7 | vier omslagen | bedrukte ruggen | Pak oogt massief. Papierkaternen scheiden | K | Verbeterd · Vier ordners met gescheiden kaften, tussenbladen, vingergaten en rugstroken | [Ronde 1 + 2, nr. 12](ASSET_QUALITY_REVIEW.md#tweede-ronde) |
| R23 | Klembord | 1 | R | A0 | 682 | 6 | klem en kaart | papier | Clip mist veer. Omgezette lip en vouwrand | K | Verbeterd · Papierlagen en rubber hoeken met twee schroefveren om de klemas | Ruimte |
| R24 | Potlood | 1 | R | B0 | 100 | 5 | schacht | lak | Punt en beslag onderscheiden. Kern en felsrand | K | Vervangen · Zeskantige laklaag, geslepen hout, grafiet, gerilde metalen bus en gum | Bron |
| R25 | Werkbank | 1 | R | A0 | 1.152 | 7 | vijf velden, steunwanden | laminaat | Rand te uniform. Stootlijst en kabelbeheer | K | Verbeterd · Stootrand, beugels, stelbouten, rubbervoeten en opgehangen kabelgoot | Bron |
| R26 | Ladeblokken | 4 | R | A1 | 2.912 | 8 | drie fronten | grijze coating | Greep vlak. Verzonken kom, slot en aanslag | K | Verbeterd · Twaalf ladefronten met komgrepen en titelkaart, slotcilinders en gootafsluiting | [Ronde 1 + 2, nr. 04](ASSET_QUALITY_REVIEW.md#tweede-ronde) |
| R27 | Draaistoelen | 13 | R/B | A0 | 37.960 | 7 | 3 lage, 10 hoge ruggen | stof en kunstleer | Onderstel te eenvoudig. Gasveer, verstelhendel en rolvorken | K | Verbeterd · Onderstel, dubbele wielen, zitprofiel, onderschaal, verstelknop en hevel | [Ronde 1 + 2, nr. 05](ASSET_QUALITY_REVIEW.md#tweede-ronde) · Studio · [20 cm](ASSET_QUALITY_REVIEW.md#meetafstand-en-kijkhoeken) |
| R28 | Hoge werkkruk | 1 | R | A1 | 1.280 | 4 | voetlus, lift | vinyl | Ring zweeft optisch. Lassteunen, stelmoer en voetkap | K | Vervangen · Hoge zitting met bies, steunring, vijf spaken, mof, stelschroef en hefboom | Aanvullend |
| R29 | Apparatuurrack | 6 | R | A1 | 13.548 | 11 | staanders, lades | poederlak | Gatenritme ontbreekt. Montageprofiel en kabelogen | RACK | Verbeterd · Montageoren, bevestigingspunten en bovenkasten met ventilatieroosters | Bron |
| R30 | Rackinstrumenten | 98 | R | S1 | 39.448 | 15 | oren, reliëfknoppen | acht panelen | Meters vlak. Verschillende frontdieptes, wartels en fanrooster | RACK | Verbeterd · Fronten op een raster van 44,45 mm, genummerde aansluitingen, schakelaars en meters | Studio |
| R31 | Uittrekconsole | 1 | R | A1 | 856 | 3 | werkplaat en toetsen | bedrukte toetsen | Zijgeleiders te kaal. Rail, vergrendeling en stootrand | RACK | Verbeterd · Toetsenplank 292 mm lager en 41 mm verder naar voren, met scharnierpennen | Bron |
| R32 | Rackhoorn | 1 | R | A1 | 804 | 2 | haken, snoer | donkere kunststof | Rechte greep. Microfoonkapsel en veercontact | TEL | Vervangen · Verticale hoorn met gebogen greep, twee kapsels, houder en spiraalsnoer | Bron |
| R33 | Mobiele monitorwagen | 1 | R | A1 | 688 | 8 | drie niveaus | staal | Onderkant mist contrast. Wielgaffel en plintrand | K | Verbeterd · Leuning, legborden met opstaande randen, beugelwielen en zes genummerde omslagen | [Ronde 1 + 2, nr. 13](ASSET_QUALITY_REVIEW.md#tweede-ronde) |
| R34 | Opschorting repetitieschermen | 5 | R | B2 | 4.288 | 8 | beugels, trekstangen | lak en staal | Ophanging weinig mechanisch. Klembeugels en kabelhouder | CRT | Ongewijzigd | Bron |
| R35 | Zijmeubels beeldschermen | 2 | R | B1 | 352 | 6 | stellingen | platen | Schermen lezen als blok. Zijpanelen met losse borglippen | K | Verbeterd · Steunstrips, borgranden, voet en bevestigingslippen rond de monitoren | Bron |
| R36 | Theemeubel | 1 | R | B1 | 556 | 7 | tafel, ketel, twee kopjes | email | Silhouet kaal. Deksel, toevoer, schakelaar en oren | K | Verbeterd · Stelvoeten, onderkast, waterketel met kraan en snoer, twee koppen | Bron |
| R37 | Brandblusser regie | 1 | R | A1 | 412 | 6 | cilinder, strepen | rode lak | Hendel en slang te simpel. Afsluiter, beugel en instructievlak | BL | Vervangen · Geprofileerd vat, banden, meter, borgpen, hendels, slang en gebogen etiket | [Ronde 1 + 2, nr. 01](ASSET_QUALITY_REVIEW.md#tweede-ronde) |
| R38 | Kaartglas | 1 | R | A1 | 2.494 | 8 | gescheiden lagen | glas en druk | Rand zweeft optisch. Afstandhouders en penbevestiging | REG | Ongewijzigd | Bron |
| R39 | Alarmniveaubord | 1 | R | B2 | 92 | 3 | lijst | transparante opdruk | Kast mist retourhoek. Legende achter diffusor zetten | REG | Ongewijzigd | Bron |
| R40 | Verdeler wenteltrap | 1 | R | A1 | 1.580 | 9 | automaten, scharnieren | metaal | As en drukwerk missen. Scharnierpennen en groepnummers | EL | Verbeterd · Twaalf automaten met afzonderlijke hendels en identificatie | [Ronde 1 + 2, nr. 06](ASSET_QUALITY_REVIEW.md#tweede-ronde) |
| R41 | Kolomindicators | 2 | R | B1 | 192 | 5 | signaalbakken | gemonteerde kap | Dichte eenheid. Lens, wartel en onderhoudsnaad | EL | Verbeterd · Terugliggend lichtvenster en geboute buitenplaat | [Ronde 1 + 2, nr. 07](ASSET_QUALITY_REVIEW.md#tweede-ronde) |
| R42 | Oostwand techniek | 1 | R | B2 | 1.172 | 6 | lampen, leidingen | lak | Geen zichtbare opvang. Leidingklemmen en inspectiepanelen | EL | Verbeterd · Scharnieren, verzonken sluiting en service-etiket | [Ronde 1 + 2, nr. 08](ASSET_QUALITY_REVIEW.md#tweede-ronde) |
| R43 | Plafondladder regie | 1 | R | B2 | 948 | 6 | sporten, bundels | verzinkt | Strak ritme. Bindbanden en ophangstangen | EL | Verbeterd · Geboute ophangplaat en afzonderlijk leidingzadel | [Ronde 1 + 2, nr. 09](ASSET_QUALITY_REVIEW.md#tweede-ronde) |
| R44 | Luchtretour | 2 | R | B2 | 616 | 4 | lamellen | poederlak | Weinig contrast. Uitneembaar raam en sluitingen | HV | Verbeterd · Filter achter de schoepen en een afzonderlijk vastgezet randprofiel | [Ronde 1 + 2, nr. 10](ASSET_QUALITY_REVIEW.md#tweede-ronde) |
| R45 | Wenteltrap | 1 | R | B1 | 3.212 | 7 | 39 treden en afzetting | staal | Mastkraag eenvoudig. Tredesteunen en einddoppen | K | Verbeterd · Twee metalen klemmen verbinden het niveaukaartje met de trapleuning | [Ronde 1 + 2, nr. 11](ASSET_QUALITY_REVIEW.md#tweede-ronde) |
| R46 | Trappen bovenverdieping | 2 | R | B2 | 2.372 | 5 | 11 treden per vlucht | geverfde profielen | Treden kaal. Antisliprand en staanderplaat | K | Ongewijzigd | Bron |
| R47 | Afgesloten werkplaats | 1 | R | C3 | 2.652 | 13 | bureau en installaties | staal | Achter glas. Alleen silhouet bewaken | REG | Verbeterd · Twee statuszuilen met achttien indexvelden, bevestigingen en variërende lampstanden | Aanvullend |
| R48 | Vloerplaten en kolommen | 2 | R/B | B2 | 1.712 | 9 | twee verdiepingen | geverfd staal | Kop en voet weinig onderscheiden. Voegplaat beoordelen | REG | Passing · Schuifruimte voor R-1 vrijgemaakt en dorpel bij de regieblusser ingekort | Bron |
| R49 | Servicegoot bij rack | 1 | R | B2 | 788 | 5 | buis en wandsteunen | staal | Klemmen eenvoudig. Steunen en draadeinden | RACK | Verbeterd · Geschroefd gootdeksel, lamellen, montagebeugels en kabelwartels | Bron |
| R50 | Zijbureau | 1 | R | A1 | 44 | 1 | blad en onderkast | laminaat | Naadloos blok. Lade en kunststof lip | K | Verbeterd · Losse deuren en bovenladen, grepen, sloten, plint en beschermrand | Bron |
| R51 | Computervloertegels | 128 | R | B1 | 5.728 | 7 | losse tegels met plint | vinyl | Herhalend oppervlak. Snijlijn langs de wand | REG | Ongewijzigd | Bron |

## Briefingruimte

| ID | Familie | n 4.5 | Zone | Zicht + afstand | Δ 4.5 | M 4.5 | Vorm in 4.5 | Oppervlak 4.5 | Beoordeling en voorgestelde ingreep in 4.5 | Ref. | Uitvoering 4.6 | Controle 4.6 |
|---|---|---:|---|---|---:|---:|---|---|---|---|---|---|
| B01 | Vergadertafel | 1 | B | B3 | 816 | 8 | achthoek en voet | lak en inleg | Rand schematisch. Kopse verbinding en sokkel | K | Verbeterd · Kopse servicepanelen, dragers, versteknaden en plaatselijke glansvariatie | Aanvullend |
| B02 | Scheiding met medaillon | 1 | B | C3 | 2.088 | 10 | letters in reliëf | brons en glas | Oplegging vlak. Afstandshouders beoordelen | K | Ongewijzigd | Bron |
| B03 | Vlag op standaard | 2 | B | C3 | 10.480 | 3 | geplooid doek | bedrukte stof | Zoom ontbreekt. Omgeslagen rand en bevestiging | K | Ongewijzigd | Bron |
| B04 | Presentatiemeubel | 1 | B | C3 | 872 | 6 | schuin blad, kast | lak | Dichte deuren. Grepen en raamnaden | K | Verbeterd · Ingelegde ladefronten, scharnieren, greepsteunen, sluitingen en kaarthouders | Bron |
| B05 | Leeslamp met dossier | 1 | B | C3 | 320 | 6 | scharnierarm | staal en papier | Armspanning onduidelijk. Draaipunten en snoer | K | Verbeterd · Dubbel gelede lamp met spiraalveren, uitgeholde kap, snoer en bedrukt dossier | Bron |
| B06 | Wandlamp en vensterbank | 1 | B | C3 | 400 | 7 | koof | diffusor | Beugel kaal. Eindkappen controleren | EL | Verbeterd · Afgewerkte lichtkap en steunen onder de vensterbank | Bron |

## Gangen en toegang

| ID | Familie | n 4.5 | Zone | Zicht + afstand | Δ 4.5 | M 4.5 | Vorm in 4.5 | Oppervlak 4.5 | Beoordeling en voorgestelde ingreep in 4.5 | Ref. | Uitvoering 4.6 | Controle 4.6 |
|---|---|---:|---|---|---:|---:|---|---|---|---|---|---|
| P01 | Tunnelspanten | 11 | P | A1 | 37.384 | 6 | rib, schoren, ankerplaat | staal | Kleine lasvoet. Onderlegplaat en lasnaad | H | Ongewijzigd | Bron |
| P02 | Tunnelbekleding | 2 | P | A1 | 2.134 | 3 | gebogen schil | beton | Doorlopende huid. Plaatselijke stortnaad | H | Ongewijzigd | Bron |
| P03 | Overgangsportalen | 5 | P | B1 | 1.768 | 4 | koker en drukplaat | poederlak | Hoeken uniform. Sluitprofiel en ankers | H | Ongewijzigd | Bron |
| P04 | Traptreden hoofdgang | 6 | P | A1 | 2.652 | 9 | neus en ophanging | rubber en staal | Randcontrast laag. Vervangbare antislipstrook | H | Ongewijzigd | Bron |
| P05 | Trapleuningen | 2 | P | A1 | 6.808 | 6 | staander en muursteun | coating | Kunststofmof ontbreekt. Wandplaat en dop | H | Ongewijzigd | Ruimte |
| P06 | Routebanden | 5 | P | A1 | 22 | 3 | versteksegment | vloerverf | Slijtage uniform. Remspoor rond de bocht | H | Ongewijzigd | Bron |
| P07 | Gangarmatuur | 12 | P | A2 | 5.424 | 6 | twee buizen, bak | emissie | Witte stroken. Eindvoeten, reflector en sluitclips | EL | Verbeterd · Gescheiden buisvoeten, reflector, afdichtingen, sluitclips, eindkap en typeplaat | [20 cm](ASSET_QUALITY_REVIEW.md#meetafstand-en-kijkhoeken) |
| P08 | Beschermkorflamp | 7 | P | B1 | 1.484 | 4 | spijlen | gekleurd glas | Dichte randen. Los glas en schroefkop | EL | Verbeterd · Verankerd glas, dwarsstrip, klemranden en vier schroeven | Bron |
| P09 | Gebogen voetlicht | 10 | P | B1 | 2.380 | 3 | omhulsel, strips | lichtglas | Contact met wand vlak. Afdichtband en klem | EL | Verbeterd · Gebogen afdichting en eindklemmen langs de tunnelronding | Bron |
| P10 | Wegwijzers | 1 | P | A2 | 1.376 | 5 | hangende panelen | tekstkaart | Dunne rand. Ophangbeugel en eindstrip | H | Ongewijzigd | Bron |
| P11 | Liftdeur | 1 | P | A1 | 2.262 | 9 | twee bladen, dorpel | blauw staal | Onleesbare kieren. Aanslag en geleideschoen | H | Verbeterd · Sluitkanten, stalen aanslagen, geleideschoenen, groef en slijtstrips | Bron |
| P12 | Liftoproep | 1 | P | A0 | 244 | 4 | knop en plaat | indicator | Ondiepe knop. Perforatie, pijl en randbus | EL | Verbeterd · Geïsoleerde drukknop met lichtgeleider, voelbare pijl, rooster en kabelinvoer | Bron |
| P13 | Lastscheiders | 4 | P | A1 | 2.532 | 9 | plaatkast op montageoren | lak | Hendel kaal. Vergrendelbaar zadel en standen | EL | Verbeterd · Deurnaad, scharnier, hendel met borgoog, standenplaat en wartels | [20 cm](ASSET_QUALITY_REVIEW.md#meetafstand-en-kijkhoeken) |
| P14 | Zekeringhouders | 2 | P | B1 | 1.304 | 5 | drager en leidingen | donkere kunststof | Vlak deksel. Steen en klemnummers | EL | Verbeterd · Vier genummerde zekeringen per houder met klemmen en aansluitbussen | Bron |
| P15 | Onderdoorvoer | 2 | P | B1 | 712 | 4 | aftakking en bocht | staal | Eindpunt kaal. Wartel en beschermmantel | EL | Verbeterd · Leidingbocht, vloermof, muurklemmen en afsluitbare aansluitdoos | Bron |
| P16 | Hoofdleidingen | 5 | P | A2 | 9.052 | 8 | gebogen profielen | kleurcoating | Herhaalde naden. Individuele mofringen | HV | Verbeterd · Moffen per leidingdiameter met pakking, klemhelften en bouten | Bron |
| P17 | Ophangjukken | 7 | P | B2 | 7.420 | 3 | koppelschoenen | verzinkt | Draadstang glad. Moeren en wartels | HV | Verbeterd · Borgmoeren boven en onder de draagrail | Bron |
| P18 | Dwarsvoeding | 2 | P | B2 | 400 | 3 | geklipte banen | metaal | Buitenradius dun. Beschermhuls en geleiding | EL | Verbeterd · Driedelige huls, stangvoet en plafondplaat | Bron |
| P19 | Manometer | 2 | P | A0 | 424 | 4 | ophanging en schaal | glas en inkt | Schaal mist bereik. Aparte wijzer en schaaltekst | HV | Verbeterd · Losse wijzer, draaipunt, schaal tot 160 psi en metalen ring | Bron |
| P20 | Kleppenstation | 4 | P | A1 | 5.426 | 10 | flenzen en klepstelen | kleurmetaal | Leidingfunctie onzeker. Spindel, handwiel en identificatie | HV | Verbeterd · Geboute flenshelften, pakking, klephuis, spindel, handwielmoer en hanglabel | [20 cm](ASSET_QUALITY_REVIEW.md#meetafstand-en-kijkhoeken) |
| P21 | Regelkasten | 8 | P | A1 | 4.680 | 8 | scharnier en slot | lak en sticker | Uniform front. Deurretour, slotbus en ventilatie | EL | Verbeterd · Komgrepen, sloten, scharnieren, lamellen en verhoogde schakelaars | Bron |
| P22 | Kabelbanen | 3 | P | A2 | 2.704 | 7 | ladder met kabelbundel | staal | Kabeluiteinden dun. Wartelblokken en bochtsteunen | EL | Verbeterd · Omgezette randen, eindblokken, invoerbussen en draadeinden met moeren | Bron |
| P23 | Wandtelefoon | 2 | P | A0 | 1.484 | 7 | kast en hoorn | kunststof | Hoorn generiek. Veerhaak, roosters en snoer | TEL | Verbeterd · Twaalf bedrukte toetsen, geprofileerde hoorn, haakcontact en trekontlasting | Bron |
| P24 | Gangblusser | 2 | P | A1 | 1.356 | 6 | vat en handgreep | poederlak | Afsluiter te vlak. Manometer en slangtule | BL | Verbeterd · Geprofileerde schouder en hals, drukmeter, borgpen, slangtule en etiket | Ruimte |
| P25 | Stijgbuizen | 5 | P | B1 | 1.012 | 5 | doorvoeren | kleurmetaal | Effen buis. Ringklem en wandplaat | HV | Verbeterd · Doorvoerringen, wandvoeten en inspectieplaat | Bron |
| P26 | Afzuiger | 1 | P | A1 | 2.383 | 7 | zeven bladen, korf | staal en lak | Kern kaal. Naaf, motorplaat en aansluitdoos | HV | Verbeterd · Zes korfankers, gelaagde naaf en aansluitkast met kabel | Bron |
| P27 | Trapgoot | 2 | P | B1 | 2.250 | 7 | wandprofielen | staal | Bovenrand vlak. Rooster en eindkap | EL | Ongewijzigd | Bron |
| P28 | Schuifdeurmechanisme | 2 | P | A1 | 14.442 | 16 | rail en schuifzak | metaal, rubber | Bevestiging verborgen. Dorpel en wagen detailleren | H | Verbeterd · Holle schuifkasten, aanslagrubbers, rolgeleiders, ondergeleiding en sensoren | Bron |
| P29 | Badgelezer | 4 | P | S0 | 7.640 | 10 | doos en bedieningsvlak | licht en kunststof | Sleuf en lamp te vlak. Inzet en statusiconen | EL | Verbeterd · Kaartgleuf, geleidelippen, sleutelcilinder, voelstip, statuslicht en zoemeropeningen | Studio · [20 cm](ASSET_QUALITY_REVIEW.md#meetafstand-en-kijkhoeken) |
| P30 | Deursets inclusief noodzijde | 3 | P | A1 | 1.452 | 15 | gestanst blad | lak | Dorpel vlak. Lip en versleten loopvlak | H | Verbeterd · Geperste deurvlakken, verzonken grepen en geschroefde drempelrand | Bron |
| P31 | Gangvloeren en wanden | 1 | P | B1 | 3.920 | 6 | hal, vloer, dak | beton | Schaal goed. Technische aansluitingen bij wand bewaken | H | Ongewijzigd | Bron |
| P32 | Alarmtoevoer | 1 | P | B2 | 24 | 1 | enkele buis | metaal | Knik kaal. Wartel aan kap | EL | Verbeterd · Wartels bij de lamp en het plafond, plus twee vastgeboute zadels | Bron |

## Poortzaal en loopbrug

| ID | Familie | n 4.5 | Zone | Zicht + afstand | Δ 4.5 | M 4.5 | Vorm in 4.5 | Oppervlak 4.5 | Beoordeling en voorgestelde ingreep in 4.5 | Ref. | Uitvoering 4.6 | Controle 4.6 |
|---|---|---:|---|---|---:|---:|---|---|---|---|---|---|
| G01 | Bekistingsvelden | 20 | G | B2 | 6.124 | 5 | panelen en doppen | stortbeton | Vlekken herhalen. Variatie per stort | G | Passing · Betonvelden rondom C-1 ingekort voor de schuifkasten | Bron |
| G02 | Wandrooster | 2 | G | B2 | 352 | 3 | lamellen | staal | Kader zonder sluiting. Snelsluitingen | HV | Verbeterd · Verzonken lamelrand, donkere pakking, sluitkoppen en randprofielen | Bron |
| G03 | Lichtbalken | 10 | G/R | B2 | 1.960 | 6 | ligger met buis | lichtglas | Voetcontact vaag. Beugels en drukclips | EL | Verbeterd · Buizen met contactkragen, lamphouders, drukclips en afsluitplaten | Bron |
| G04 | Rood alarmlicht | 2 | G | B2 | 920 | 5 | geribde lens | rood glas | Lenshouder vlak. Schroeven en pakking | EL | Verbeterd · Onderlegring, lenskraag en bevestigingsschroeven | Bron |
| G05 | Alarmbel | 1 | G | A1 | 784 | 7 | gong, stift en drukknop | lak en staal | Slagarm ontbreekt. Kapmoer en bedieningsring | EL | Verbeterd · Afzonderlijke slagarm met draaipunt en slagkop, geïsoleerde drukknop | [Ronde 1 + 2, nr. 20](ASSET_QUALITY_REVIEW.md#tweede-ronde) |
| G06 | Servicekolommen | 4 | G | B2 | 5.232 | 5 | kanalen, klemmen | donker metaal | Klemmen identiek. Sleuf en vulplaat | G | Verbeterd · Vulplaten en sleuven in de leidingsteunen | Bron |
| G07 | Lasdoos | 29 | G | B2 | 7.424 | 3 | wandblok | lak | Dichte voet. Wartels, deksel en drukwerk | EL | Verbeterd · Deksel met pakking, sleufschroeven, flenslippen, wartels en identificatie | [Ronde 1 + 2, nr. 14](ASSET_QUALITY_REVIEW.md#tweede-ronde) |
| G08 | Achterlicht | 1 | G | B3 | 344 | 6 | kap met rooster | amber | Ophanging dun. Aansluitpijp en eindkap | EL | Verbeterd · Aansluitbussen, losse rand en kapbevestiging | Bron |
| G09 | Noodscheider | 1 | G | A1 | 336 | 8 | hendel, kast, buizen | lak | Beschermplaat vlak. Hendelsleuf en vergrendeling | EL | Verbeterd · As met greep, verdiepte sleuf, borgogen, kruismoeren en sluitclips | [Ronde 1 + 2, nr. 19](ASSET_QUALITY_REVIEW.md#tweede-ronde) |
| G10 | Condensatorvat | 4 | G | A1 | 14.264 | 11 | rondprofiel | porselein, staal | Bovenkap homogeen. Klembanden en aansluitmoer | HV | Verbeterd · Geschroefde isolatorflens met afdichting, drukring, wartel en kabeltule | Bron |
| G11 | Schakelpaneel | 2 | G | A1 | 4.108 | 17 | kast en meters | metaal en inkt | Front ondiep. Schakelaar en instrumentrand | EL | Verbeterd · Rosetten, slot, wijzers, schakelaars en lichtlenzen met dubbele ringen | [Ronde 1 + 2, nr. 17](ASSET_QUALITY_REVIEW.md#tweede-ronde) |
| G12 | Projector | 2 | G | B3 | 856 | 4 | gekantelde kap | glas en staal | Glas vlak. Reflector en vergrendeling | EL | Verbeterd · Verbreed juk met kantelbussen en asmoeren, lensrand, koelribben en achterkap | [Ronde 1 + 2, nr. 16](ASSET_QUALITY_REVIEW.md#tweede-ronde) |
| G13 | Pilaster | 2 | G | B2 | 1.664 | 6 | verjongende steun | beton | Oplegging vlak. Sleutelplaat controleren | G | Verbeterd · Oplegplaten en onderlegringen | Bron |
| G14 | Servicelamp | 6 | G | B2 | 1.896 | 5 | wanddoos | lak | Achteraansluiting vaag. Wartel en glasrand | EL | Verbeterd · Gevouwen bovenplaat, afscherming, reflectorranden en pakking tegen het glas | [Ronde 1 + 2, nr. 15](ASSET_QUALITY_REVIEW.md#tweede-ronde) |
| G15 | Observatievenster | 2 | G | A2 | 11.420 | 12 | drie ruiten per niveau | glas en beton | Raamveren kaal. Kitvoeg en stelprofiel | REG | Verbeterd · Kitlijn aan de voorzijde en stelprofiel aan de achterzijde van het glas | Bron |
| G16 | Blusinstallatie | 1 | G | A1 | 2.408 | 9 | fles, voet en slang | geverfd staal | Klep onduidelijk. Hendel, krimpbus en band | BL | Verbeterd · Klemstroken, afsluiter, borgpen, verzegeling, wijzer en gebruiksaanwijzing | Bron |
| G17 | Staande bedienkast | 4 | G | S0 | 17.720 | 21 | schuine wangen | email | Naad te uniform. Plaatrand en voetplaat | REG | Verbeterd · Kastranden en scharnieren, achterdeksels met sleuven, trekontlasting en beugel | Studio · Aanvullend |
| G18 | Console-instrumenten | 4 | G | S0 | 10.216 | 15 | meter, jacks, toetsbanken | metaal, druk | Glas en selectorring vlak. Markering en knopdiepte | REG | Verbeterd · Gekartelde draaiknop, tuimelaars en geprofileerde toetsen met variërende rijhoek | [Ronde 1 + 2, nr. 18](ASSET_QUALITY_REVIEW.md#tweede-ronde) · Studio · [20 cm](ASSET_QUALITY_REVIEW.md#meetafstand-en-kijkhoeken) |
| G19 | Schacht en luik | 1 | G | C3 | 8.628 | 9 | dakliggers en rail | staal | Vlakke flenzen. Knoopplaat en bouten | G | Verbeterd · Montageplaten op de dakluikdragers | Bron |
| G20 | Loopkat | 1 | G | C3 | 2.316 | 8 | wielen en dwarsbalk | lak | Eindassen kaal. Lager en wielprofiel | G | Verbeterd · Wielen aan weerszijden van de rail met steekassen, zijplaten en lagerbevestiging | Bron |
| G21 | Roosterpanelen | 44 | G | A1 | 27.616 | 1 | open staven | staal | Bevestiging zwak. Klembeugels en opleg | D | Ongewijzigd | Bron |
| G22 | Werkvloer | 1 | G | A1 | 6.684 | 7 | plaat en markering | epoxy | Te egale voegen. Stootrand bij toegang | D | Ongewijzigd | Bron |
| G23 | Techniek onder dek | 1 | G | B2 | 10.984 | 8 | panelen en riemen | metaal | Donkere naden. Grendel en lagerkraag | D | Ongewijzigd | Bron |
| G24 | Achtertrap | 1 | G | B2 | 4.104 | 6 | acht treden | staal | Randen uniform. Voetplaat controleren | D | Ongewijzigd | Bron |
| G25 | Aandrijving | 2 | G | B2 | 3.508 | 8 | poelie, koelribben | gietmetaal | Algemene massa. Klemmendoos en as | D | Ongewijzigd | Bron |
| G26 | Zijtrappen | 2 | G | A1 | 10.488 | 7 | acht treden per zijde | staal, rubber | Zetwerk gelijkmatig. Eindkap en trapneus | D | Ongewijzigd | Bron |
| G27 | Loopbrugvakwerk | 1 | G | B1 | 12.056 | 11 | schoren en knopen | verzinkt staal | Effen platen. Aansluitbout en las | D | Ongewijzigd | Bron |
| G28 | Lichtrail | 2 | G | A1 | 15.912 | 7 | handloop en kappen | diffusor | Klemmen kort. Voedingsaansluiting controleren | D | Ongewijzigd | Bron |
| G29 | Rolwieg | 1 | G | B2 | 5.824 | 8 | as en bok | staal | Frame kaal. Lagerhuis en voetanker | D | Ongewijzigd | Bron |
| G30 | Poortklemmen | 4 | G | A2 | 32.248 | 13 | bek, stang, beugels | rood staal | Bestaande constructie toetsen op aansluiting | D | Ongewijzigd | Bron |
| G31 | Borgketting | 2 | G | B2 | 2.112 | 2 | haak en losse schakels | metaal | Knooppunt klein. Oog controleren | D | Ongewijzigd | Bron |
| G32 | Klemhydrauliek | 4 | G | B2 | 17.032 | 12 | slangen en verdelers | rubber, metaal | Bestaande bochten bewaken | D | Ongewijzigd | Bron |
| G33 | Irislamel | 20 | G | A1 | 99.800 | 1 | bewogen persplaat | geborsteld staal | Beweging en schaduw behouden | IR | Ongewijzigd | Bron |
| G34 | Iriscassette | 1 | G | B2 | 30.200 | 3 | flens, twintig lagerpunten | staal | Geen ingreep aan lagerpassing | IR | Ongewijzigd | Bron |
| G35 | Poort en klemstangen | 1 | G | A1 | 340.435 | 14 | 39 tekens, negen sectoren | legering en lichtglas | Silhouet en animatie behouden | IR | Ongewijzigd | Bron |
| G36 | Achterwand diensten | 1 | G | B2 | 9.944 | 8 | retourvelden, beugels | beton en staal | Aansluiting kolom kaal. Montagering controleren | G | Ongewijzigd | Bron |
| G37 | Zijwanden en bekabeling | 2 | G | B2 | 10.140 | 11 | verticale bundels | beton en coating | Repetitieve leidingen. Aansluitbussen toevoegen | G | Ongewijzigd | Bron |
| G38 | Afvoerputten | 4 | G | B1 | 2.112 | 3 | roosterstaven, randen | zink | Randen egaal. Uitneembaar kader en slibspoor | D | Ongewijzigd | Bron |
