# Iris 4.5 – beeldmeting en mechanische referenties

## Van het scherm naar het model

De [opname vanaf de helling](https://www.stargate-fusion.com/uploads/records/193/df3e34f68dc042135e41-detail.jpg?v=dbede14e483c23e7930399805127109d) en het [schuine aanzicht in het lexicon van Richard Dean Anderson](https://rdanderson.com/stargate/lexicon/images/iris.jpg) tonen een terugliggende, matgrijze schijf met gebogen naden. De donkere korte punten in het hart hebben meer contrast dan de lange buitenste naden. Over de schijf loopt één groot lichtverloop. Tussen de punten wisselt de schaduwsterkte met de lichtinval. De [beschrijving van het materiaal en de bediening](https://rdanderson.com/stargate/lexicon/entries/iris.htm) noemt titanium en later een fictieve legering. De werkelijke ruwheid, dikte en lagering zijn daaruit niet af te leiden.

In de [openingssequentie van *Sight Unseen*, S06E13](https://clip.cafe/stargate-sg-1-1997/receiving-sg-1s-idc-sir-request-permission-open-the-iris/) zijn zestien opeenvolgende monsters met een interval van 0,5 s bekeken. De camera beweegt van de gesloten Iris naar de lezer. De statuslamp verandert, de opening zelf ligt dan buiten beeld. Deze opname ondersteunt de volgorde van bediening, maar levert geen betrouwbare snelheid of draairichting van de motor op. De projectduur van 2,16 s blijft een ontwerpkeuze.

### Hoeveel sectoren zijn er zichtbaar?

Voor twee frontale opnamen uit de [beeldindex](SOURCE_INDEX.md) is de herhaling van de schaduwen gemeten. R is de geschatte halve breedte van de vrije opening. De centra zijn in pixels vanaf linksboven aangegeven.

| Opname | Centrum | R | Verticale factor | Sterkste herhaling | Piekcontrast |
|---|---:|---:|---:|---:|---:|
| [092, regie](https://www.stargate-fusion.com/images/news/divers/salle-commandement-big.jpg) | 423, 233 | 143 | 1,025 | 20 | 0,300 R |
| [055, S06E13](https://clip.cafe/clipimg/receiving-sg-1s-idc-sir-request-permission-open-the-iris.jpg) | 1091, 264 | 295 | 0,975 | 20 | 0,325 R |

Per ellips zijn 180 gelijk verdeelde groenkanaalwaarden bemonsterd, op negen stralen van 0,20 tot en met 0,40 R in stappen van 0,025 R. Voor ieder aantal van 16 tot en met 24 werd de som van de gekwadrateerde Fourieramplitudes over die stralen gemaximaliseerd. Het zoekgebied rond het geschatte hart was ±6 px horizontaal en ±7 px verticaal, met hoogteschaal 0,90–1,15 in stappen van 0,025. De beginschattingen waren (422,234) en (1086,259). De twintigste harmonische scoorde afgerond 317 en 2150, de sterkste alternatieven 257 en 1672. De monsters zijn gevoelig voor perspectief en schaduw.

Daarom zijn twintig sectoren van 18° een verdedigbare modelkeuze. [GateWorld](https://www.gateworld.net/wiki/Iris) noemt meer dan twintig platen. Een [zelfgebouwde replica](https://imgur.com/gallery/first-completed-prototype-of-stargate-sg-1-iris-replica-q0RAlFJ) gebruikt twintig. Geen van deze indicaties bewijst het aantal verborgen onderdelen van de originele constructie.

In beeld 055 verschuift de fase van het donkere patroon tussen 0,20 en 0,375 R ongeveer 9° tegen de klok in, gezien vanaf de helling. Dit beschrijft de kromming in stilstand. Houd de diepste ondersnijding rond 0,30–0,33 R en laat de punten rond 0,40 R aflopen. Bij R = 2,286 m komt dat neer op circa 0,69–0,75 m en 0,91 m. Laat de lange buitennaden subtieler reageren op licht.

## Mechanische vertaling

| Technische bron | Bruikbare observatie | Ontwerpbesluit voor de demo |
|---|---|---|
| [Cosina, ontwerp en assemblage](https://www.cosina.co.jp/news/diaphragm-blade-design-and-assembly/) | Een ring beweegt gebogen metalen bladen synchroon. Het laatste blad schuift onder zijn buren. | Geef elke plaat een lage hiel en een hogere vrije rand. Controleer ook het paar 20–1, zonder oplopende stapeling rond de hele omtrek. |
| [Micromachines 17, 1089, §2.2](https://www.mdpi.com/2072-666X/17/9/1089) en [figuur 2](https://mdpi-res.com/micromachines/micromachines-17-01089/article_deploy/html/images/micromachines-17-01089-g002-550.jpg) | Een vaste pen, een beweeglijke volger en een sleuf in de aandrijfring bepalen de baan. Twee bogen vormen het bladprofiel. | Laat een zichtbare lagerbus samenvallen met de rotatieas. Toets de volledige bewegingsenvelop aan de binnenlip en de opbergruimte. De optische proefopstelling heeft een andere schaal. |
| [Iris Calculator, volledige sluiting](https://iris-calculator.com/full-closure/) | Twee gescheiden bladgroepen laten de uiteinden voorbij het centrum bewegen. Een glijblad voorkomt haken. | Een afdichting in frontale projectie bewijst nog geen vrije slag. Inspecteer het hart op penetratie, ook vlak voor volledige sluiting en onder een scherpe hoek. |

### Aandachtspunten uit 4.0

De oude generator had al twintig afzonderlijke meshes met hoofdplaten van 6 mm en toppen van 4 mm. De extra top begon op 81 mm en de hoofdhuid lag overwegend op 63 mm ten opzichte van de eigen bladbasis. De bovenste strook miste een doorlopende aansluiting. De bevestiging zat op straal 2,239 m en het mathematische scharnier op 2,451 m. De shader verborg materiaal buiten 2,317 m. Hierdoor kon een frontale dekkingsproef slagen terwijl de zijkant nog onvoldoende was uitgewerkt.

Controleer de vernieuwde constructie in neutraal grijs en met strijklicht. Zoek bij elke overgang een voorvlak, een fysieke snede, de terugliggende plaat en een plaatselijke schaduw. Leg bij 0, 10, 25, 50, 75, 90 en 100% opening de zichtbare spleet en de relatie met het huis vast. Beoordeel gaten in projectie en doorsnijding van volumes afzonderlijk. Alle maten en onderdelen achter de zichtbare rand blijven technische interpretaties.
