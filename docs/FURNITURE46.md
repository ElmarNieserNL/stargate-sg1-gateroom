# Werkplekken en meubilair · 4.6

De regiekamer blijft op de bestaande posities. Het meubelwerk gebruikt dezelfde meterschaal en statische materiaalgroepen als de apparatuur. Er zijn geen nieuwe spelhandelingen.

## Productonderzoek

De precieze merken van de oorspronkelijke set zijn onbekend. Onderstaande naslagwerken zijn constructieve analogieën. De moderne voorbeelden leveren informatie over aansluitingen en onderdelen. De vormgeving, verhoudingen en kleurstelling volgen de bestaande demo.

| Referentie | Toepassing | Zekerheid |
| --- | --- | --- |
| [Steelcase Criterion Plus, gebruikershandleiding](https://www.thehumansolution.com/content/steelcase-criterion-user-guide.pdf) | Samenhang tussen armsteun, zithoogtehendel, rugverstelling, zitting en kantelpunt | Sterke functionele analogie. De knop, scharnieren en stervoet zijn eigen modellen. |
| [Steelcase Storage, onderbouwblokken](https://www.steelcase.com/content/uploads/2024/02/storage-spec-guide.pdf#page=166) | Onderbouw met slotcilinder, losse stelpootjes, twee ondiepe laden en dossierlade | Indeling analoog. Frontmaten, handgrepen en verdeelstukken zijn voor deze kamer gekozen. |
| [Steelcase kabelbeheer onder het werkblad](https://www.steelcase.com/products/power-cable-management/steelcase-universal-cable-management-kit/) | Positie van bedrading in de ruimte tussen blad en het knievlak | Functionele vergelijking. De vaste stalen goot is op maat getekend voor de vier beeldschermpunten. |
| [Luxor AVJ42, technische fiche](https://www.luxorworkspaces.com/media/wysiwyg/luxor_pdf/AVJ42_SpecSheet_202304.pdf#page=1) | Stalen drieplateauwagen met opstaande randen, kabel en zwenkwielen | Functionele vergelijking. De bestaande smalle voetafdruk is behouden. |

Voor de hoge werkkruk zijn de onderdelen van de stoelfamilie hergebruikt. Voor het zijmeubel en de vergadertafel was vooral de bestaande opbouw bepalend. Er is geen bevestiging van een specifiek product. De bronmodellen staan in `src/room.js`, de ladefronten in `src/operations.js`.

## Uitvoering en inspectie

| ID | Uitvoering | Controle |
| --- | --- | --- |
| R25 | Vijf laminaatpanelen op 819 mm behouden. Nieuwe meerdelige stootrand, beugels, stelbouten, rubbervoeten, kabelgoot met ophanging en teruglopende kabelparen. | De oude draagplaat eindigt 6,5 mm lager dan het werkvlak. De losse dekplaten vullen dat verschil al op. De monitorvoeten raken het laminaat. |
| R26 | De twaalf ladefronten zijn opnieuw opgebouwd met een open kom, achterwand, omgezette randen, greep, titelkaart en een cilinderslot op iedere bovenste lade. | Recht van voren en strijkend langs greep en slot gecontroleerd. De diepte is zichtbaar bij een schuine kijkhoek. |
| R27 | Drie lage stoelen kregen een nieuw onderstel, dubbele wielen met assen, gevormde zitting, genaaide bies, kunststof rugschaal, verstelbare armsteunen, kniehevel en verstelknop. De tien hoge stoelen gebruiken dezelfde basis met minder secties en een afzonderlijk vinyl zitprofiel. | Losse beauty-, clay-, draadmodel-, detail- en achteraanzichten. De eerste studie liet een te diepe plooi in het midden zien. De vervorming neemt nu af met de doorsnede. De rugverbinding is aangevuld en de eindvlakken van de armsteunen en spaken zijn gesloten. |
| R28 | Opnieuw opgebouwde verhoogde zitting met ring, vijf spaken, mof, stelschroef, hefboom en rugplaat. | Schuin zijaanzicht bij de koffiehoek, met vrij zicht op voetsteun en lift. |
| R33 | Nieuwe leuning, legborden met opstaande randen, stekkerdoos, kabel, beugelwielen en zes omslagen. | De CRT-sokkel kreeg een rubberstrip en de monitor is 34 mm verhoogd om overlap te beperken. |
| R35 | Steunstrips, borgranden, vaste voet en losse bevestigingslippen rond de vier videomonitoren. | Vanaf de stoelgang bekeken, inclusief overgangen van scherm naar meetpanelen. |
| R50 | Onderbouw met gescheiden kastdeuren en bovenladen, grepen, sloten, plint en beschermrand. | Aanzicht vanaf het rechter gangpad. |
| B01 | Kopse onderhoudspanelen, bevestigingsmiddelen en dragers onder het achthoekige blad. | Schuin langs de rand en langs de hoge ruggen gecontroleerd. De bestaande inleg is behouden. |

De geometriecontrole met `node tools/normals45.cjs --details` telde na de laatste profielwijzigingen in het kamermodel geen omgekeerde vlakken, gemengde normaalrichtingen of nuloppervlakken. `node tools/stations4.cjs --check` slaagde bij de test van de nieuwe ladefronten. De microgeometrie is statisch. Bekabeling eindigt binnen de onderdelen waar deze uit zicht verdwijnt. Verborgen busverbindingen, laderails en bewegende interne delen van gasveren zijn niet volledig uitgewerkt. In het lage camerastandpunt onder het bureau blijft het lichtniveau beperkt. De losse studiostudies laten de vorm daar beter zien.
