# Richtingsafhankelijk indirect licht

Het metaal gebruikt de reflectiekaarten uit `tools/probes.cjs`. Het diffuse licht heeft een eigen berekening in `tools/irradiance.cjs`. Dit verschil zie je aan de achterwand en de consoles. De kleur van het licht in de schaduw hangt daar af van de omliggende oppervlakken en de richting waarin het vlak wijst. De bestaande vertex-occlusie en SSAO blijven verantwoordelijk voor de fijne aansluitingen.

## Opnieuw berekenen

Voer de opdrachten uit vanuit de projectmap. De eerste heeft alleen Node.js nodig. Voor de tweede zijn Playwright, Chrome en Sharp nodig.

```powershell
node tools/irradiance.cjs 72
node tools/irradiance-check.cjs
```

De eerste opdracht schrijft het lichtveld naar `src/irradiance.js` en de laatste transportstatistiek naar `work/bounceDev/latest.json`. Herhaal dit na een wijziging in de statische geometrie en bouw daarna de HTML opnieuw. De tweede leest direct uit de bronmap en schrijft PNG-paren, een vergelijkingsblad en `scores.json` naar `work/bounceDev/verify/`. Links staat het beeld zonder dit veld, rechts met. De overige instellingen zijn gelijk. De controle gebruikt geen bestanden van de teruggevonden setfoto's.

## Methode

- Een rooster van 18 × 16 × 48 punten beslaat de hal, het achterbordes, de controlekamer en de vergaderruimte. De steek is ongeveer 54 cm.
- Vanuit elk bruikbaar punt bemonstert de berekening de bol in standaard 72 richtingen. De doorsneden gebruiken dezelfde statische driehoeken en versnellingsstructuur als de vertex-bake. Bewegende delen, transparant glas en uitsneden tellen hierbij niet als massieve panelen.
- De eerste treffer levert de positie, geometrische normaal, diffuse materiaalkleur, gemiddelde vertexkleur en emissie. Aanvullende schaduwstralen naar nabije armaturen testen of er een vrije zichtlijn is. De dominante bronnen zijn de spots op de ring, de plafondbakken, de amber achterlamp, de leuningen, de deuren en de twee bovenliggende kantoorverdiepingen. Posities, energie en kleur zijn benaderingen van het lichtontwerp.
- Per kleurkanaal slaan we de gemiddelde invallende radiantie en drie richtingscoëfficiënten op. De eerste-orde cosinusbenadering gebruikt het gemiddelde plus tweemaal het inproduct van het gemiddelde richtingsmoment en de oppervlaknormaal. We begrenzen de richtingscomponent om negatieve waarden tegen te gaan.
- Meetpunten in massieve objecten krijgen een buur uit hetzelfde vertrek. Bij de ramen en de tussenvloer verschuift het bemonsteringspunt naar de juiste kant van de scheiding. Dat beperkt lichtlekken.
- WebGL 2 leest één 3D-textuur met drie kleurstroken, elk met vier coëfficiënten in RGBA8. Deze gebruikt 165.888 bytes aan pixels op texture-unit 11. De shader combineert de uitkomst met de bestaande invulling. De invloed neemt af wanneer de poort opent. Bij maximale lichtsterkte van de activatie en bij noodverlichting is deze bijdrage nul. De lichtere profielen gebruiken de bestaande invulling.

## Controle van de ontwikkelversie

Bij de eerste geïntegreerde proef met 72 richtingen waren er 847.872 primaire stralen en 1.657.247 schaduwstralen, waarvan 710.966 geblokkeerd. Alle 2.516 afgewezen posities hadden een bruikbare buur in hetzelfde vertrek. Geen van de 41.472 kleurkanalen overschreed het gekozen opslagbereik. De berekening duurde 37,83 seconden inclusief assemblage van de geometrie. Deze getallen horen bij de proefgeometrie. De exacte richtings- en straalaantallen van de meegeleverde bake staan in `sgIndirect.description`.

De proef gebruikte Chrome met een WebGL-canvas van 896 × 504. Voor elk standpunt zijn de beelden in RGB uitgelezen. Y′ is de gemiddelde gewogen helderheid van het weergegeven beeld op een schaal van 0 tot 255. MAE is de gemiddelde absolute afwijking per kleurkanaal. Dit is een controle van de geleverde lichtbijdrage en geen FPS-meting.

| Camera | Profiel | Y′ zonder | Y′ met | MAE |
|---|---|---:|---:|---:|
| 01 · overzicht | High | 51,259 | 50,740 | 1,039 |
| 03 · tegenaanzicht | High | 54,216 | 53,487 | 1,372 |
| 06 · helling | High | 71,419 | 71,282 | 0,793 |
| 08 · vergrendeling | High | 87,758 | 87,835 | 0,135 |
| 11 · open poort | High | 97,271 | 97,271 | 0,000 |
| 12 · expansie | High | 145,299 | 145,299 | <0,001 |
| 32 · werkpost | High | 45,872 | 44,553 | 2,276 |
| 01 · overzicht | Performance | 52,305 | 52,305 | 0,000 |
| 01 · overzicht | Cinematic | 52,462 | 51,945 | 1,035 |

De grootste gemeten afwijking op het expansiebeeld was één kleurstap. De bureaus en wanden profiteren meer van dit veld dan het bijna volledig metalen oppervlak van de chevrons. 

## Grenzen

Het lichtveld bevat één diffuse terugkaatsing. Het geeft ruimtelijke kleuroverdracht weer op de schaal van de hal. Het vervangt geen volledige path-tracingberekening. Subtiele schaduwen van dunne kabels en details kleiner dan de steek kunnen vervagen. De monitorbeelden en de bewegende poort leveren geen tijdsafhankelijke terugkaatsing aan deze statische bake. De bestaande dynamische lichtbronnen verzorgen de activatie en waterreflecties.
