# Poort en ophanging in versie 4.5

Bij schuin zicht langs de ring viel in versie 4.0 op dat de donkere groeven in de binnenrand vlak bleven. De zijkanten van de tekens hadden brede glimmende randen. Op de achterkant leken enkele ribben los te komen van de gebogen ondergrond. De rode wandklemmen hadden een vrijwel lege zitting en een nauwelijks zichtbare zuigerstang.

## Bronnen en keuzes

[David Gian-Cursio](https://www.gian-cursio.net/2026/04/stargate-reference-information-2/) telt langs de binnenrand 74 tekens per sector. Zijn telling en de volgorde van de langwerpige en ronde uitsparingen bepalen de verdeling over de negen sectoren. De diepte van de groeven en de breedte van de randen zijn hier geschat. De vaste achterkant heeft een eigen profiel met sleuven. Alleen op de voorzijde loopt een bewegende baan met symbolen.

[Propstore](https://propstore.com/product/stargate-sg-1-t-v-series-1997-2007/sfx-moving-stargate-chevron/) vermeldt voor de beweegbare bovenbouw 24 × 57 × 44 cm en beschrijft de bevestigingspunten in de V, de grijze afwerking en de doorschijnende oranje hars. De bestaande maatvoering van de [bovenste chevron](CHEVRON.md) blijft behouden. De verborgen geleiders en de bevestigingen van de rode steunen zijn een mechanische interpretatie. Alle nieuwe vlakken worden opgebouwd in [ring.js](../src/ring.js).

## Drie modelrondes

1. **Binnenrand.** Elke zijde telt 594 langwerpige uitsparingen en 72 ronde gaten met een gesloten bodem. De zijwanden lopen tot 4,1 mm onder het schuine metaalvlak. Bij een schuine kijkhoek wordt de bodem gedeeltelijk afgedekt. De fijnere lijntekening blijft in de oppervlaktestructuur.
2. **Symboolbaan, achterkant en chevrons.** Beide randen van de 39 symboolplaten volgen de kromming van de ring. De schuine kant van een symbool is nu 1,65 mm breed en 1,7 mm hoog. De ribben op de achterzijde hebben omgezette flanken en de negen dekplaten hebben een opstaande rand en vier bouten. De bovenste lenshouder schuift tussen twee geleiders. De smalle opstaande rand van elke vleugel loopt af richting de punt. De nieuwe vlakken bewegen mee met de bestaande onderdelen.
3. **Ophanging en materiaal.** Tussen de rode schotten van de vier wandklemmen zitten aan beide kanten telkens twee boutkoppen met oplegringen. De vrijliggende stangen hebben elk twee afdichtingen en een gepolijst loopvlak. De klep en de klem delen dezelfde plaats in de zaal. De bevestigingen worden per plaats één keer opgebouwd. Een kleinere bijdrage van de fijne korrel aan kleur en oppervlaktenormaal houdt krassen en de grotere vlekken leesbaar.

## Controle

Dezelfde zes camera's tonen de bovenste chevron, de symboolbaan, de achterzijde, de onderste klem, het geheel vanaf de loopbrug en de bovenste ophanging. De beelden zijn per ronde gerenderd op een Intel Iris Xe, op 816 × 459 pixels met kwaliteitsstand 3. Vier extra detailbeelden met invullicht op 992 × 558 pixels tonen onder meer de achterpanelen en de geopende bovenste klem. In de eerste opnamen met de oude lichtberekening bleef de achterzijde bij standaardlicht erg donker. Het invullicht diende alleen om de vorm te beoordelen.

| Los poortmodel | Hoekpunten | Driehoeken | Objecten |
|---|---:|---:|---:|
| 4.0 | 447.892 | 259.453 | 15 |
| Na ronde 1 | 513.156 | 322.057 | 15 |
| Na ronde 2 en 3 | 527.742 | 333.909 | 15 |

De gegraveerde randen delen hoekpunten tussen de uitsparingen. Samen gebruiken ze 61.280 hoekpunten. De bevestigingen van de vier muursteunen vallen buiten het losse poortmodel. Eén extra statisch object bevat 18.944 hoekpunten en 9.856 driehoeken voor alle steunen samen. De dichtstbijzijnde nieuwe rand ligt op 2,304 m van de as. De kleinste straal van het bestaande binnenprofiel bleef 2,286 m.

Met `node tools/prop-section.cjs live` zijn de indexen, normaalrichtingen en de begrenzing van alle 39 symbolen gecontroleerd. De 504 controles van het draaiende wiel, de lens en de V-klem slaagden. Het losse model en een afzonderlijke controle van de steunbevestigingen telden elk nul driehoeken met een tegengestelde normaal of zonder oppervlak.
