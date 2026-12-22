'use strict';
const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp');
const dest=process.argv[2]||'outputs';
fs.mkdirSync(dest,{recursive:true});
const id='Stargate-Command-v3.0',name=id+'-Veldgids.html';
const views=[
 [1,'Toegang C-1','Kijk naar de poort en loop naar de blauwe deur aan de linkerwand.'],
 [24,'Vrije doorgang','E of kruis opent de sluis. De beveiliging houdt de deur open zolang je in de doorgang staat.'],
 [3,'Westgang','Volg de groene lijn door de tunnel. De rode lijn wijst straks de weg terug.'],
 [6,'Kruising','Sla linksaf bij de medische deur. De lift en de medische afdeling blijven gesloten.'],
 [25,'Drukregelaars','De afsluiters, meetklokken en identificatieplaatjes zitten in de zijtak bij de lift.'],
 [9,'Zes treden','Ga de trap op en sla boven linksaf. Achter R-1 ligt de controlekamer.'],
 [10,'Bovenbordes','Vanaf de trap kijk je terug naar de lift. De rode markering voert naar de Gateroom.'],
 [12,'Regie','Loop achter de stoelen langs naar het middelste raam.'],
 [17,'De bedieningsplaats','Ga voor het lage scherm staan. Druk op E of kruis om de computer te bedienen.'],
 [16,'De adresreeks','Kies een adres met links of rechts. Druk opnieuw op E of kruis. De cijfers rechts volgen de zeven vergrendelingen.'],
 [18,'Het observatievenster','Bij een schuine kijkhoek wordt de reflectie van de apparatuur sterker.'],
 [13,'Door de ruit','Kijk over de werkbank naar de metalen brug. De ring in de verte is dezelfde ring als in de hal.'],
 [21,'Kawoosh','Na ruim 26 seconden ontstaat de vortex. De felste lichtpuls valt rond 27,1 seconden.'],
 [23,'Blauw licht in de regie','Het licht valt via het venster op de beeldbuizen, de bureaus en de vloer.'],
 [22,'Verbinding stabiel','Verlaat de bediening op elk moment met Esc of cirkel. Volg rood terug naar de actieve poort.']
];
(async()=>{
 const items=[];
 const stills='qa/beeldselectie';fs.mkdirSync(stills,{recursive:true});
 for(let [i,title,caption] of views){
  const n=String(i).padStart(2,'0'),f='qa/ultra/'+n+'.png';
  const m=await sharp(f).metadata();if(m.width!==3840||m.height!==2160)throw Error('Missing UHD image '+n);
  fs.copyFileSync(f,stills+'/'+String(items.length+1).padStart(2,'0')+'-'+title.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^A-Za-z0-9]+/g,'-')+'.png');
  const img=await sharp(f).resize(1440).jpeg({quality:90}).toBuffer();items.push({src:'data:image/jpeg;base64,'+img.toString('base64'),title,caption})
 }
 const plan='data:image/svg+xml;base64,'+fs.readFileSync('docs/Niveau-28.svg').toString('base64');
 const page=`<!DOCTYPE html><html lang="nl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <title>Stargate Command 3.0 • Veldgids niveau 28</title>
 <style>
 *{box-sizing:border-box}html{background:#091119;color:#e3edf2;font:17px/1.58 "Segoe UI",sans-serif;scroll-behavior:smooth;--ice:#95ddd7;--line:#344651;--amber:#f7b762}
 body{max-width:1260px;padding:0 40px 64px;margin:auto}nav,footer,.row{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
 nav,footer{padding:21px 0}nav,.tag,.count,footer,small{font:13px/1.45 Consolas,monospace;text-transform:uppercase;letter-spacing:.115em;color:var(--ice)}
 nav a{margin-right:15px}a{color:var(--ice);text-decoration-thickness:1px;text-underline-offset:.25em}
 header{min-height:440px;padding:6%;display:flex;align-items:flex-end;background:linear-gradient(90deg,#06101af7,transparent 71%),linear-gradient(0deg,#07151c80,transparent 55%),url('${items[13].src}') center 58%/cover}
 h1,h2,h3,p{margin:0}h1{font-size:clamp(50px,7vw,100px);line-height:.98;letter-spacing:-.052em;font-weight:650;margin:.18em 0 .24em}h2{font-size:clamp(29px,3.8vw,52px);letter-spacing:-.045em;line-height:1.16;margin:.3em 0 .55em;font-weight:570}h3{font-size:22px;letter-spacing:-.025em;font-weight:550;margin:.5em 0 .22em}
 p{color:#bccdd5;margin:.2em 0 .8em;max-width:71ch}header p{max-width:390px;color:#e4ecf1}.tag{color:var(--amber)}
 section{padding:47px 0;border-bottom:1px solid var(--line)}.cols{display:grid;grid-template-columns:1fr 1fr;gap:6%}
 kbd{font:bold .9em Consolas,monospace;background:#1a303d;padding:.15em .38em;border-radius:4px;border:1px solid #547485;color:white}
 img{width:100%;height:auto;display:block}button{background:#152a36;border:1px solid #4f6570;color:white;font:16px "Segoe UI",sans-serif;padding:.6em 1.15em;border-radius:4px;cursor:pointer}button:hover,button:focus{border-color:white;background:#2c4958}
 #frame{display:block;width:100%;padding:0;border:0;background:#111;cursor:zoom-in}.strip{display:grid;grid-template-columns:repeat(8,1fr);gap:6px;margin-top:16px}.strip button{padding:0;border:2px solid transparent;opacity:.67}.strip button[aria-current=true]{border-color:var(--amber);opacity:1}.strip button:hover{opacity:1}
 .gallery{margin-top:16px}.text{min-height:90px;padding:0 0 7px}.gallery .row{margin-top:8px}.controls{display:flex;gap:6px}
 .stat{display:grid;grid-template-columns:7em 1fr 4em;align-items:center;gap:8px;margin:12px 0;font-size:15px}.stat div{height:8px;background:#1c313d}.stat b{height:100%;background:#79cbc6;display:block}
 aside{border-left:2px solid var(--amber);padding-left:17px;margin:17px 0;color:#e0e7e8}
 dialog{width:99vw;border:0;background:#071219;padding:0;color:white}dialog::backdrop{background:#000d}dialog img{max-height:92vh;object-fit:contain;cursor:zoom-out}dialog button{position:absolute;right:10px;top:10px}#kaart img{margin:22px 0 12px;cursor:zoom-in}
 @media(max-width:770px){body{padding:0 16px 30px}.cols{grid-template-columns:1fr;gap:14px}header{min-height:360px}.strip{grid-template-columns:repeat(5,1fr)}section{padding:30px 0}.text{min-height:146px}nav a{font-size:11px;margin-right:6px}}
 </style>
 <nav><span>SGC &nbsp;/&nbsp; 28 &nbsp;·&nbsp; 3.0</span><div><a href="#route">Route</a><a href="#bediening">Bediening</a><a href="#kaart">Kaart</a><a href="#techniek">Techniek</a></div></nav>
 <header><div><div class="tag">Stargate Command &nbsp; / &nbsp; Veldgids</div><h1>The Control<br>Room</h1><p>Van de poorthal door de westgang naar de bediening. Volg groen naar de regie en rood terug naar de poort.</p></div></header>
 <section id="route"><small>01 &nbsp; / &nbsp; Route in vijftien beelden</small><h2>De weg naar het raam</h2>
 <div class="gallery"><button id="frame" aria-label="Vergroot het beeld"><img id="shot" width="1440" height="810" alt=""></button>
 <div class="row"><span id="counter" class="count"></span><div class="controls"><button id="previous">← Vorige</button><button id="next">Volgende →</button></div></div>
 <div aria-live="polite" class="text"><h3 id="title"></h3><p id="caption"></p></div><div class="strip"></div></div></section>
 <section id="bediening"><small>02 &nbsp; / &nbsp; Bediening</small><h2>Zelf de poort openen</h2><div class="cols"><div><h3>Met toetsenbord en muis</h3>
 <p>Loop met <kbd>WASD</kbd> en kijk met de muis. <kbd>Shift</kbd> versnelt en <kbd>Z</kbd> vertraagt. Gebruik <kbd>E</kbd> bij C-1, R-1 en de computer voor het middelste raam.</p>
 <p>Kies met <kbd>←</kbd> of <kbd>→</kbd> tussen Abydos, Chulak en de basis van Apophis. <kbd>E</kbd> start de reeks. <kbd>Esc</kbd> geeft je de camera terug. In de Gateroom werkt <kbd>E</kbd> ook als directe bediening buiten bereik van C-1.</p></div>
 <div><h3>Met een DualSense</h3><p>De linkerstick beweegt, de rechterstick kijkt. <kbd>R2</kbd> versnelt en <kbd>L2</kbd> vertraagt. Kruis opent de deur of computer. Kies met de richtingstoetsen en bevestig met kruis. Cirkel verlaat de terminal.</p>
 <p>R1 start de rondleiding vanaf het hoofdmenu. Driehoek start de oorspronkelijke film. Gebruik vierkant voor de noodverlichting en Options voor het menu.</p></div></div>
 <aside>Tijdens het kiezen kun je met E of kruis afbreken. Na 25,2 seconden begint de energieopbouw. Vanaf 28,55 seconden is de verbinding stabiel en kun je haar met dezelfde knop afsluiten.</aside>
 <p>Met P open je de fotomodus. Kies standpunt 61 voor de Kawoosh of 62 voor de stabiele verbinding. H verbergt de interface, K bewaart een PNG en F1 toont de frametijden.</p></section>
 <section id="kaart"><small>03 &nbsp; / &nbsp; Architectuur</small><h2>Zes treden hoger</h2><p>De ooghoogte gaat van 1,65 naar 2,718 meter. De zes stalen treden zijn elk 178 mm hoog en 300 mm diep. Een vloeiende ondergrond voor de camera voorkomt dat elk opstapje een afzonderlijke schok geeft.</p>
 <img src="${plan}" alt="Plattegrond van niveau 28 en doorsneden van de poorthal en trap" id="plan" tabindex="0">
 <p>De indeling volgt de zichtas en raamhoogte van het bestaande model. De westelijke route combineert aanwijzingen uit setfoto’s en plattegronden met een eigen trap en bordes. De lift en de medische sluis zijn toekomstige aansluitingen.</p></section>
 <section id="techniek"><small>04 &nbsp; / &nbsp; Technisch verslag</small><h2>Dezelfde poort vanuit vier ruimtes</h2>
 <div class="cols"><div><h3>Beeld en akoestiek</h3>
 <p>Deuren, schermen, chevrons en de lichtpuls delen één klok. De gang krijgt licht van acht armaturen. Waar de muren de zichtlijn blokkeren, slaat de renderer onzichtbare delen van de hal over. Het kiezen gaat door.</p>
 <p>Het centrale venster krijgt vanaf High een spiegelcamera als vlakreflectie aanstaat. Het glasmodel houdt rekening met de kijkhoek en een tweede, zwakkere reflectie. De zijruiten gebruiken een lichtere benadering. De lichtpuls bereikt de regie via de ramen en kleurt de rand van het bureau, de stoelen en de tegelvloer.</p>
 <p>De openstand van de deuren regelt hoeveel geluid de volgende ruimte bereikt. Achter het glas blijven de lage tonen van de poort aanwezig. De motor, de eindstop, de voetstappen en de apparatuur hebben elk een eigen bron.</p></div>
 <div><h3>Gemeten op Intel Iris Xe</h3><p>Chrome, 1920 × 1080 uitvoer, Balanced met dynamische renderschaal. Gemiddelde fps per deel van de heen- en terugweg tijdens de tweede beeldronde.</p>
 ${[['Gateroom',39.9],['Gang',59.9],['Trap',60],['Regie',35.4],['Hele proef',41.4]].map(([label,f])=>'<div class="stat"><span>'+label+'</span><div><b style="width:'+100*f/60+'%"></b></div><span>'+f.toFixed(1).replace('.',',')+'</span></div>').join('')}
 <p>5.228 beelden in 126,4 seconden. In de regie duurde 1% van de beelden ongeveer 50 ms of langer. Kies Performance voor meer vloeiendheid. De interne breedte varieerde van 1094 tot 1651 pixels.</p>
 <p>Voor een RTX 5090 is Ultra bij 3840 × 2160 het uitgangspunt. De 4K-foto’s zijn met vier samples berekend. De snelheid op die kaart is nog niet gemeten.</p></div></div></section>
 <section><small>05 &nbsp; / &nbsp; Herkomst en grenzen</small><h2>Van set naar speelruimte</h2>
 <div class="cols"><div><p>Het <a href="https://rdanderson.com/stargate/features/articles/2002-07-setday1.htm">verslag van een setbezoek</a>, de <a href="https://www.rdanderson.com/stargate/cheyenne/images/cheyenne.jpg">plattegrond van niveaus 27 en 28</a> en de <a href="https://rdanderson.com/stargate/locations/images/215-hall4.jpg">ribben van de gang</a> bepaalden de volgorde van de ruimtes. De <a href="https://rdanderson.com/stargate/locations/images/215-control1.jpg">foto van de regie</a> en de <a href="https://rdanderson.com/stargate/glyphs/">adressenindex</a> hielpen bij de inrichting en bediening.</p></div>
 <div><p>De drie adressen bedienen de ring. De bestemmingen zelf zijn geen speelbare werelden. De kaartlezers reageren als geheel. Losse toetsen en afsluiters zijn decor. De controllerproeven gebruikten gesimuleerde invoer. In de broncode staan de volledige bronnenlijst, drie beeldcontroles en de aandachtspunten voor vervolgwerk.</p></div></div></section>
 <footer><span>Niveau 28 &nbsp; / &nbsp; Fandemo</span><a href="#route">Terug naar de route ↑</a></footer>
 <dialog id="zoom"><button>Sluiten ×</button><img alt=""></dialog>
 <script>
 const pictures=${JSON.stringify(items)},el=s=>document.querySelector(s),strip=el('.strip'),zoom=el('#zoom');let selected=0;
 pictures.forEach((v,i)=>{const a=document.createElement('button');a.setAttribute('aria-label',v.title);a.innerHTML='<img alt="" src="'+v.src+'">';a.onclick=()=>show(i);strip.append(a)});
 function show(i){selected=(i+pictures.length)%pictures.length;let p=pictures[selected];el('#title').textContent=p.title;el('#caption').textContent=p.caption;el('#counter').textContent=String(selected+1).padStart(2,'0')+' / '+pictures.length;el('#shot').src=p.src;el('#shot').alt=p.title;Array.from(strip.children).forEach((a,i)=>a.setAttribute('aria-current',String(i===selected)))}
 el('#previous').onclick=()=>show(selected-1);el('#next').onclick=()=>show(selected+1);
 function enlarge(image){el('#zoom img').src=image.src;el('#zoom img').alt=image.alt;zoom.showModal()}
 el('#frame').onclick=()=>enlarge(el('#shot'));el('#plan').onclick=()=>enlarge(el('#plan'));zoom.onclick=()=>zoom.close();
 document.addEventListener('keydown',e=>{if(zoom.open)return;if(e.key==='ArrowRight')show(selected+1);if(e.key==='ArrowLeft')show(selected-1);if(e.key==='Enter'&&e.target===el('#plan'))enlarge(el('#plan'))});show(0)
 </script></html>`;
 fs.writeFileSync(path.join(dest,name),page);console.log(name,Buffer.byteLength(page))
})();
