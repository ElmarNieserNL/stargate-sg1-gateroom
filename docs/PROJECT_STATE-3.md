# Stargate Command 3.0 • The Control Room

22 december 2026. De doorontwikkeling begon met de lokale 2.0.2-bron met 40 camerastandpunten. De losse eerdere distributie telde 36 standpunten. De integrale back-up van beide versies staat lokaal buiten de repository. Broncode en losse bouw zijn gescheiden gehouden. Er is geen wijziging aan GitHub gedaan.

## Doorlopende wereld

Niveau 28 is één scène. De speler gebruikt één camerapositie en één botsingsvolume. De wand van de Gateroom en de westelijke regiewand hebben echte openingen. C-1 en R-1 werken met twee schuivende deurhelften, een tijdcurve en een beveiligde zone. Het centrale werkstation draait de bestaande simulatie met een van drie indexreeksen. De ruimte wordt tijdens het kiezen en verbinden nooit gewisseld.

- De indeling en hoogte staan op [Niveau-28.svg](docs/Niveau-28.svg). De vaste controlebeelden staan in [facility.js](src/facility.js).
- De westgang, werkkamer, audio en montage zijn onafhankelijk ontwikkelde modules. De vier parallelle rollen waren modellering van de route, inrichting van de regie, geluidsontwerp en presentatie, en onafhankelijke visuele beoordeling. Integratie, deurmechaniek, renderer, bediening en tests zijn centraal uitgevoerd.
- De actuele technische keuzes staan in [ROADMAP.md](ROADMAP.md), [RESEARCH.md](RESEARCH.md), [QUALITY_REVIEW.md](QUALITY_REVIEW.md) en [NEXT_STEPS.md](NEXT_STEPS.md). Historische documentatie in docs beschrijft ook eerdere fasen.
- Alle programmaonderdelen draaien offline. Het Windows-programma opent dezelfde ingesloten pagina in een lokaal browservenster.

