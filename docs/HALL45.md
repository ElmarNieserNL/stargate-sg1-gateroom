# Gang, lift en sluizen in versie 4.5

De westelijke route heeft dezelfde doorsnede, hoogteverschillen en doorgangen als in 4.0. Deze revisie werkt de aansluitingen uit die van dichtbij zichtbaar zijn. De lift blijft gesloten.

## Van setfoto naar model

De [locatiecatalogus van Richard Dean Anderson](https://rdanderson.com/stargate/locations/index.htm) toont de staande decors van Stargate SG-1. Voor deze ronde zijn de vier gangfoto’s opnieuw bekeken naast de renders van 4.0. [TUNNELS4.md](TUNNELS4.md) bevat de eerdere vergelijking met onder meer *Point of View* en de herkomst van de plattegrond.

| Referentie | Wat zichtbaar is | Uitwerking in 4.5 |
|---|---|---|
| [Ronde gang](https://rdanderson.com/stargate/locations/images/215-hall4.jpg) | Donker lijf, lichtere binnenrand en smalle voeten op een vlakke vloer | De bogen hebben nu eindplaten, geboute verbindingen en een voetplaat met twee driehoekige verstijvers. Onder elke voet liggen vier ankers en een dunne onderplaat. |
| [Kruising](https://rdanderson.com/stargate/locations/images/215-hall3.jpg) | Een afzonderlijke groene leiding, een bundel kleine leidingen en ophangstangen tussen de bogen | De hoogte van de bevestigingen volgt de straal van de wand. De montageplaat ligt tegen de boog terwijl de stang verticaal blijft. Om de kleinere leidingen zitten beugels met moeren onder het draagprofiel. |
| [Lift](https://rdanderson.com/stargate/locations/images/215-hall2.jpg) | Een diepe blauwe omlijsting binnen een geel-zwarte rand, met schakelkasten op de wand | De lift heeft afzonderlijke afdichtingen, metalen dagkanten, een geleidedorpel en geschroefde schopplaten. De schakelkasten en drukknop hebben een achterplaat. |
| [Rechte gang](https://rdanderson.com/stargate/locations/images/215-hall1.jpg) | Eenvoudige portalen met vrij zicht op de vloerbanen | Het bestaande ritme en de vrije vloer zijn behouden. Het extra profielwerk ligt op de traptreden, tegen de stijlen en in de deuropening. |

De foto’s tonen de grote vormen en de plaats van de leidingen. De vorm van de ankers, de beugels, de trapverbindingen en de deurgeleiders is een constructieve invulling voor deze demo. De foto van de open lift geeft geen uitsluitsel over de afwerking van de gesloten deuren.

## Controle van de aansluitingen

In de eerste ronde zijn de gebogen spanten en de leidingen van onderaf en op vloerhoogte bekeken. De foto van de trap in die ronde liet een lichte kier zien onder de stootborden. In de tweede ronde sluit de omgezette onderrand aan op de lagere trede. De trapneus heeft twee antislipstroken. De leuning staat op geboute voetplaten met ronde hulzen en een koppeling bij de tussenregel.

Bij C-1 en R-1 overbrugt de achterplaat van de lezer de afstand tot de wand aan beide zijden. De stijlen kregen geleiders en een stalen voet. De bovenrail en de aanslagen zijn ook zichtbaar als de deuren openschuiven. Na controle vanuit de gang kreeg de brede dorpel een extra profiel aan de vloerrand.

De visuele controle gebruikte de vaste camera’s 09–12, 22–23 en 28–29 uit [VIEWS45.json](VIEWS45.json), vier extra detailcamera’s en negen aanvullende beelden met onder meer halfopen en open deuren. De opnamen zijn gemaakt met `tools/study.cjs` op een Intel Iris Xe in Chrome, kwaliteitsstand 3, één sample. De controles leverden geen WebGL-fout op. Dit was een controle van de geometrie vóór de definitieve lichtberekening.

| Geometrie vóór zichtselectie | 4.0 (2f6c22b) | 4.5 | Extra driehoeken |
|---|---:|---:|---:|
| Gang, trap en lift | 95.829 | 111.021 | 15.192 |
| Beide sluizen samen | 19.864 | 22.872 | 3.008 |

De telling gebruikt de driehoekindices van alle objecten die `makePassage` en `makeBulkheads` aan de scène toevoegen. Het aantal getekende driehoeken per frame hangt ook af van de camera, de deurstand en de schaduwen. De positie van de obstakels, de bewegingscurve van de deuren en de loophoogte zijn ongewijzigd.
