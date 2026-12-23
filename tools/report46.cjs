'use strict';
// node tools/report46.cjs [--proof] [--check]
// All JPEGs are embedded unchanged. Only the miniature index is resampled.
// See docs/VIEWS46.json and docs/INSPECT46.json for the world-space rigs.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const sharp=require('sharp');
const root=path.resolve(__dirname,'..'),proof=process.argv.includes('--proof');
const output=path.join(root,proof?'qa/report46.html':'outputs/Stargate-Command-v4.6-Verslag.html');
const views=require('../docs/VIEWS46.json'),closeups=require('../docs/INSPECT46.json');
const captions=[
 ['Beeldbuis van voren','Onder het glas liggen zes afzonderlijke toetsen in een uitsparing. Volg de lijn naar rechts tot aan de ronde schakelaar en de lichtgeleider in de rand.'],
 ['Achterkant van de monitor','De ventilatieopeningen zijn verdeeld over drie groepen. Zoom in op de plaat eronder voor de borgschroeven van de signaalstekker, de aparte netstekker en het typeplaatje.'],
 ['Rode lijntelefoon','De bovenkap sluit via een donkere pakking op de onderbak aan. De twaalf toetsen steken door openingen in het schuine front. Let ook op de vorm van de vorken onder de hoorn.'],
 ['Hoorn en spiraalsnoer','Volg het snoer vanaf de nieuwe aansluitbus in de zijkant tot waar de windingen op het blad komen. De brug van de hoorn heeft een gebogen profiel en de uiteinden lopen uit in afzonderlijke schelpen.'],
 ['Toetsenbord','De toetskappen hebben een holle bovenzijde en een eigen helling per rij. De spatiebalk is bol. De afwijkende volgorde van de lettertoetsen volgt de setfoto’s.'],
 ['Balmuis en mat','Twee knopvlakken volgen de welving van de bovenkap. Vergelijk de kier tussen de knoppen, de naad langs de zijkant en de afgeronde hoeken van de mat.'],
 ['Computerbehuizing','Links liggen het cd-station en het diskettestation in een eigen raam. Rechts van het rooster zitten de twee statuslampjes en de ronde aan-uitknop. De voeding en poorten staan in het achteraanzicht in de studio.'],
 ['Bedieningspaneel','Volg de reeks schakelaars onder de beeldbuis. Bekijk daarna de ringen rond de controlelampen en de rode drukknop. De studio laat ook de montage aan de zijkant zien.'],
 ['Irisbediening','Langs de glasplaat lopen een smalle rand en een verdiept profiel. Aan de rechterkant zitten de statuslamp, losse toetsen en het rooster. Beoordeel de diepte van de sleuven ook in clay.'],
 ['Onder het bureau','Kijk tussen het blad en het bovenste ladefront. De werkbank kreeg een stootrand en extra bevestigingen. De komgrepen hebben een eigen achterwand en de bovenste lade heeft een slotcilinder.'],
 ['Bureaustoel','De vorm van de zitting loopt door in de bekleding aan de voorzijde. Onder de zitting verbinden de verstelbeugel en de gasveer de stoel met de stervoet. Kies Detail in de studio voor een blik onder de stoel.'],
 ['Instrumentenrek','Bekijk de bevestigingskoppen langs de staanders en de insteekbussen op de panelen. De fronten volgen de maten van een 19-inchrek. De bedieningsknoppen steken op verschillende hoogtes uit.'],
 ['Schakelkast','De rode lastscheider heeft een opening voor een hangslot en een donkere standenplaat. Vergelijk de sluitnaad, het scharnier en de invoer aan de bovenkant van de kast.'],
 ['Verlichtingsarmatuur','Midden tussen de leidingen hangen de lichtvakken in een metalen behuizing. Controleer de middennaad en de verbinding met de eindkap. Op 20 cm zijn de sluitclips beter te zien.'],
 ['Deurmechanisme','De lezer naast de deur heeft een eigen kaartgeleiding en een rand om de statuslamp. De sleutelcilinder ligt in de onderste plaat. Vergelijk ook de overgang van de lezer naar de wand.'],
 ['Leidingen en meters','De twee manometers hebben een eigen schaal, wijzer en draaipunt. Onder de meters zitten de handwielen op een spindel. De flenshelften sluiten aan weerszijden van de pakking.'],
 ['Bekabeling van de monitor','De signaal- en voedingskabel buigen afzonderlijk af naar het werkblad. Bekijk de verdikking bij de stekkers en volg het verloop naar de ronde kabeldoorvoer.'],
 ['Volledig werkstation','De werkplek brengt de toetsen, muis, telefoon en beeldbuis samen. Volg de randen van de apparatuur op het blad en let op de ruimte tussen het toetsenbord en de monitorvoet.'],
 ['Overzicht van de regiekamer','De bureaus lopen langs het raam. Aan de overkant staan de instrumentenrekken. Vergelijk vanaf deze afstand de nieuwe stoelprofielen en de verdeling van de apparatuur.'],
 ['Overzicht van de hoofdgang','De kleurbanen en tunnelbogen vormen vaste aanknopingspunten. Kijk omhoog naar de leidingen en lichtbakken en volg de ophangingen tot aan de kruising.'],
 ['Adresconsole','Langs het scherm staan vier drukknoppen en een numeriek veld. Onder de schermrand heeft de rij verlichte toetsen een eigen montageprofiel met bevestigingspunten aan weerszijden.'],
 ['Meetmodules','Bekijk de rij aansluitingen boven het kleine scherm. Stekkers, hulzen en knoppen geven de frontpanelen verschillende dieptes.'],
 ['Schuifdeur R-1','De komgrepen vallen in de beide bladen. Controleer de verticale sluitnaad, de aansluitingen op de stijlen en de lezer aan de rechterkant.'],
 ['Trappenhuis','Bij deze lage kijkhoek vallen de wandlichten en de bedrading langs de trap op. De looplijn, leuning en tredehoogte zijn vaste referenties.'],
 ['Logboek en pen','Het logboek heeft losse katernen en een omkrullende hoek. Volg de pen van de conische punt via de gripringen tot aan de clip en de drukknop.'],
 ['Koffiemok','De binnenzijde loopt door tot de afgeronde drinkrand. Het oor heeft een ovale doorsnede met bredere aanzetten. Onderin de beker volgt de vloeistofrand de binnenwand.'],
 ['Poortzaal','Dit overzicht houdt de poort, brug en trappen in beeld. De technische onderdelen langs de wanden zijn vanaf hier veel kleiner dan bij de afzonderlijke inspecties.'],
 ['Headset op standaard','Volg de beugel vanaf het kussen over de verstelbare geleider tot aan het draaipunt van de oorschelp. Het snoer en de microfoonarm zijn afzonderlijk gevormd.'],
 ['Brandblusser','In de smalle ruimte naast het rek staat het vat met een afgeronde schouder. Bekijk de aansluiting van de slang en de manier waarop het etiket de ronding volgt.'],
 ['Toegangslezer','Bij het tweede paneel is de kaartgeleiding van voren zichtbaar. Bekijk het lichtvenster en de sleutelcilinder onder de toetsen.'],
 ['Dossierbak','De vier ordners hebben afzonderlijke ruggen, kaften en papierblokken. Let onderaan op de ronde vingergrepen en bovenaan op de bladranden.'],
 ['Ophanging in de tunnel','Volg het draagjuk van de gekleurde leidingen naar de gebogen tunnelwand. De moeren boven en onder de dwarsrail en de kabelinvoer zijn los gemodelleerd.'],
 ['Afsluiter','De spindel loopt vanuit de naaf van het handwiel naar het klephuis. Aan de groene stijgleiding is de donkere pakking tussen de flenshelften goed af te lezen.'],
 ['Zijkant van de beeldbuis','De buitenkap loopt vanaf de voorrand taps toe. Vergelijk de naden aan de zijkant en de verdiepte openingen in de kap met het achteraanzicht.'],
 ['Toetsen in profiel','Vanuit deze lage hoek is het verschil tussen de rijen goed zichtbaar. Let op de holle toetsvlakken en de vorm van de kappen waar ze uit de onderste schaal komen.'],
 ['Langs de werkbank','Volg de serie werkplekken langs de raampartij. Dezelfde onderdelen keren op verschillende afstanden terug. Beoordeel het profiel van de voet, de muis en de toetsen tegen het laminaat.']
];
// id, title, scene camera (1-based), additional inspection guidance.
const products=[
 ['crt','Beeldbuismonitor',1,'Kijk achter de kap naar de ribben van de ventilatiesleuven en de twee stekkers. De kantelvoet heeft een dwarsas en een draairing.'],
 ['phone','Lijntelefoon',3,'Bekijk de ronding van de hoorn, de afzonderlijke schelpen en de beide aansluitingen voor de lijn en de hoorn.'],
 ['palm','Handscanner',9,'De polssteun, glasrand en afdekplaat met openingen liggen op verschillende hoogtes.'],
 ['console','Bedieningspaneel',8,'De schuine bediening, lampjes en het toegangspaneel vormen één vrijstaande kast.'],
 ['keys','Toetsenbord',5,'Vergelijk de verschillende toetsenrijen en de gebogen spatiebalk. De letters staan op een gedeelde textuur.'],
 ['mouse','Balmuis en mat',6,'Controleer de schaalnaad en de ruimte tussen de knoppen. De losse weergave stopt bij de kabeltule.'],
 ['pc','Systeemeenheid',7,'Bekijk de achterkant voor de beschermkap van de ventilator, de voeding, de poorten en de uitbreidingssleuven. De kabelboom blijft in de kamer.'],
 ['chair','Bureaustoel',11,'Kijk in het detailbeeld onder de zitting naar de stelhendel, de draaipunten en de aansluiting op de gasveer.'],
 ['dial','Adresconsole',21,'De toetsen aan de onderzijde zitten op een afzonderlijke rail. Bekijk ook de sleuven in de bovenplaat en de twee kabels aan de achterkant.'],
 ['mic','Tafelmicrofoon',21,'De hals buigt vanaf de verzwaarde voet naar het microfoonrooster. Rond de aansluiting zitten een moer en een getrapte rubberhuls.'],
 ['cup','Koffiemok',26,'Het oor sluit met twee verbrede voeten aan op het keramiek. Kijk naar de doorlopende kromming van de rand.'],
 ['headset','Headset',28,'Volg de verstelbare hoofdband via de jukken naar de oorkussens. Vergelijk de vorm van de microfoonarm en het snoer.']
];
if(!proof)products.push(
 ['servicePad','Hulptoetsenblok',18,'Kijk langs de randen van de toetsen, de bevestiging van het blok en de kabelinvoer. Het toetsenblok staat in de regie naast de beeldbuis.'],
 ['rackModule','Rackinstrument',12,'Zeven fronten van elk twee hoogte-eenheden met twee patchkabels. Volg de kabels tot de genummerde bussen. Achter de fronten zit in de demo de vaste kast. Die is hier weggelaten.'],
 ['reader','Badgelezer',15,'Bekijk de smalle kaartgeleiding en de afstand tot de toetsen, de lichtopening en de sleutelcilinder. De vlakke montagezijde ligt in de ruimte tegen het kozijn.']
);
const macros=[1,3,5,6,7,8,9,11,13,15,14,33,2,17];
const detailNotes=[
 'Kijk langs de onderrand van de beeldbuis. In de schuine aanzichten zie je de afstand tussen de afzonderlijke toetsen en de afgeschuinde zitting erachter.',
 'Bekijk de steunpunten van de hoorn van beide kanten. Volg daarna de hoeken van het schuine toetsenveld, waar de losse bovenplaat in de kap valt.',
 'De lage aanzichten maken de helling van de toetsrijen zichtbaar. Kijk naar de aflopende zijden van de kappen en de ruimte tussen de toetsen.',
 'Vergelijk de gebogen rug van de muis met de twee drukvlakken en volg de kabel naar de tule. Langs de mat is de overgang van de deklaag naar het rubber te zien.',
 'Het vlakke front vangt weinig licht onder het bureau. In de schuine aanzichten tekenen de diepte van de schijfladen en het uitstekende profiel van de knop zich af.',
 'Kijk onder de beeldbuis naar de smalle rand rond de knoppen. De schuine aanzichten laten zien hoe ver de toetsen uitsteken en waar ze terugvallen in de kast.',
 'Volg de overgang van het glas naar de steun aan de voorzijde. De lichtknop, de donkere toetsen en het kleine rooster vallen in afzonderlijke uitsparingen.',
 'Onder de zitting komen het kantelmechanisme en de verstelling samen. Volg vanaf de stervoet de gasveer omhoog naar de onderkant van de stoel.',
 'Bekijk het borgoog van de lastscheider, de ribbels van de rode greep en het draaipunt voor de standenplaat. De waarschuwing op het kastdeksel geeft de schaal van het geheel aan.',
 'De lamp zit in een eigen ring onder het toetsenveld. In de schuine aanzichten kun je de diepte van de toetsen en de positie van het sleutelgat beoordelen.',
 'De lichtvakken liggen achter een smal frame. Volg de buitenrand naar de eindkap en zoek langs de behuizing naar de metalen sluitclips.',
 'De donkere pakking scheidt de beide flenshelften. Let op de boutkoppen boven de flens en de moeren eronder. Het groene leidingdeel loopt door tot de aansluiting.',
 'De signaalstekker en voeding zitten naast elkaar in het achterpaneel. Kijk naar de uitsteeklengte van de stekkers en hoe de kabels uit hun hulzen komen.',
 'Volg de bochten van de twee zwarte kabels vanaf de monitor naar het blad. In de zijaanzichten is te zien hoe ze naast elkaar naar de ronde doorvoer lopen.'
];
const kinds=['Werkplek','Installaties','Overzichten','Techniek','Bureaudetails'];
const groups=[0,0,0,0,0,0,0,1,0,0,0,1,1,1,1,1,1,2,2,2,3,3,3,2,4,4,2,4,3,3,4,3,3,4,4,2];
const studioViews=['Beauty','Clay','Wireframe','Detail','Achterzijde'];
const read=(dir)=>JSON.parse(fs.readFileSync(path.join(root,'qa',dir,'shots.json'),'utf8').replace(/^\uFEFF/,''));
const file=(dir,n)=>fs.readFileSync(path.join(root,'qa',dir,String(n).padStart(2,'0')+'.jpg'));
const encode=b=>'data:image/jpeg;base64,'+b.toString('base64');
async function picture(buf,w,h){
 const {width,height}=await sharp(buf).metadata();
 assert.equal(width*h,height*w,'Unexpected frame aspect ratio');
 return {res:[width,height],src:encode(buf)};
}
const thumb=async b=>encode(await sharp(b).resize(168,96,{fit:'cover'}).jpeg({quality:82}).toBuffer());
function assertView(a,v){
 for(const key of ['position','target','fov','age','doors','iris','dir','ratio','inspect'])
  assert.deepEqual(a[key]??0,v[key]??0,'Unexpected '+key+' at '+v.name);
}
async function build(){
 const a='before46',b=proof?'review46':'after46',c=proof?'studioProof46':'studio46',d=proof?'mac46b':'inspect46';
 const old=read(a),now=read(b),studio=read(c),close=read(d);
 assert.equal(views.length,36);assert.equal(captions.length,views.length);assert.equal(groups.length,views.length);
 assert.equal(old.length,views.length);assert.equal(now.length,views.length);
 assert.equal(close.length,42);assert.equal(closeups.length,42);assert.equal(studio.length,60);
 if(!proof)studio.push(...read('studio46extra').map(s=>({...s,dir:'studio46extra'})));
 assert.equal(studio.length,products.length*5);
 const records=[[],[],[]];
 for(const [i,v] of views.entries()){
  assertView(old[i].v,v);assertView(now[i].v,v);
  const aFile=file(a,i+1),bFile=file(b,i+1);
  const first=await picture(aFile,16,9),last=await picture(bFile,16,9);
  if(!proof)assert.deepEqual(first.res,last.res,'Mismatched A/B resolution at '+(i+1));
  const [title,note]=captions[i];
  records[0].push({title,note,category:kinds[groups[i]],camera:i+1,v,thumbnail:await thumb(bFile),frames:[first,last]});
 }
 for(const [id,title,camera,note] of products){
  const frames=[];let thumbnail;
  for(let mode=0;mode<5;mode++){
   const ref=studio.find(s=>s.id===id&&s.view===mode);
   assert(ref,id+' view '+mode);
   const img=file(ref.dir||c,ref.index);if(!mode)thumbnail=await thumb(img);
   frames.push(await picture(img,4,3));
  }
  records[1].push({title,note,camera,frames,thumbnail,category:[8,12,15].includes(camera)?'Installaties':'Werkplek'});
 }
 for(const [i,camera] of macros.entries()){
  const frames=[];let thumbnail;
  for(let k=0;k<3;k++){
   const j=i*3+k,v=closeups[j],pic=file(d,j+1);
   if(!proof)assertView(close[j].v,v);
   const cm=100*Math.hypot(...v.target.map((x,axis)=>x-v.position[axis]));
   assert(Math.abs(cm-20)<.25,'Check target distance '+v.name);
   if(k===1)thumbnail=await thumb(pic);
   frames.push({...await picture(pic,16,9),v});
  }
  const title=closeups[i*3].name.split(' / ')[0];
  records[2].push({title,note:detailNotes[i],camera,frames,thumbnail,category:kinds[groups[camera-1]]});
 }
 const template=fs.readFileSync(path.join(__dirname,'report46.html'),'utf8');
 const data=JSON.stringify({records,studioViews,proof}).replaceAll('<','\\u003c');
 const html=template.replace('12 modellen in de productstudio',products.length+' modellen in de productstudio').replace('/*REPORT_DATA*/',()=>data);
 fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,html);
 console.log(output,fs.statSync(output).size,'bytes','36 comparisons, '+studio.length+' studio images and 42 close-ups');
}
async function check(){
 const {chromium}=require('playwright'),{pathToFileURL}=require('node:url');
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  const p=await browser.newPage({viewport:{width:1366,height:768}});
  p.setDefaultTimeout(45000);
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  p.on('request',req=>{if(/^https?:/.test(req.url()))errors.push('External resource '+req.url())});
  await p.goto(pathToFileURL(output).href,{timeout:85000});
  await p.waitForFunction(()=>document.querySelector('#now').naturalWidth>0);
  const split=async()=>Number(await p.locator('#split').inputValue());
  for(const [key,n] of [['a',100],['b',0],['c',50]]){await p.keyboard.press(key);assert.equal(await split(),n)}
  for(const key of ['ArrowRight','ArrowLeft','f','z','z'])await p.keyboard.press(key);
  assert.equal(await p.locator('#zoom').innerText(),'4×');assert(await p.locator('body.large').count());
  await p.keyboard.press('Escape');
  assert.equal(await p.locator('#zoom').innerText(),'1×');
  const r=await p.locator('#frame').boundingBox();
  await p.mouse.move(r.x+r.width*.5,r.y+100);await p.mouse.down();
  await p.mouse.move(r.x+r.width*.28,r.y+110,{steps:5});await p.mouse.up();
  assert(Math.abs(28-await split())<1);
  await p.click('#links button:first-child');
  assert.equal(await p.getAttribute('#studio','aria-selected'),'true');
  await p.keyboard.press('3');assert.equal(await p.locator('#section').innerText().then(x=>x.toLowerCase()),'wireframe');
  await p.click('#links button:last-child');assert.equal(await p.getAttribute('#inspect','aria-selected'),'true');
  await p.click('#compare');await p.selectOption('#group','core');assert.equal(await p.locator('.row').count(),20);
  await p.click('#prev');assert.equal(await p.getAttribute('#r19','aria-current'),'true');
  await p.selectOption('#group','');
  let seen=0;
  for(const [id,n,views] of [['compare',36,2],['studio',products.length,5],['inspect',14,3]]){
   await p.click('#'+id);assert.equal(await p.locator('.row').count(),n);
   for(let i=0;i<n;i++){
    const decoded=await p.evaluate(async ({i,views,id})=>{
     const image=async key=>{const el=document.getElementById(key);await el.decode();return el.naturalWidth};
     document.querySelectorAll('.row')[i].click();
     if(id==='compare')return [await image('old'),await image('now')];
     const result=[];
     for(let j=0;j<views;j++){document.querySelectorAll('#switch button')[j].click();result.push(await image('now'))}
     return result
    },{i,views,id});
    assert(decoded.every(w=>w>0));seen+=decoded.length
   }
  }
  assert.equal(seen,114+products.length*5);
  await p.click('#method');await p.keyboard.press('Escape');
  for(const [width,height] of [[320,690],[390,844],[768,1024],[1024,768],[1536,864]]){
   await p.setViewportSize({width,height});
   for(const id of ['compare','studio','inspect']){
    await p.click('#'+id);await p.click('#r0');
    await p.locator('#now').evaluate(el=>el.decode());
    const layout=await p.evaluate(()=>{
     const r=document.getElementById('frame').getBoundingClientRect();
     return {fits:document.documentElement.scrollWidth<=innerWidth,ratio:r.width/r.height}
    });
    assert(layout.fits,id+' layout at '+width);
    assert(Math.abs(layout.ratio-(id==='studio'?4/3:16/9))<.002,'aspect ratio at '+width);
    if(proof&&[390,1536].includes(width))await p.screenshot({path:path.join(root,'qa/proof46-'+width+'-'+id+'.jpg'),quality:90})
   }
  }
  assert.deepEqual(errors,[]);console.log('Verified '+seen+' images, links, keyboard, slider and layout from 320 to 1536 px.');
 }finally{await browser.close()}
}
build().then(()=>process.argv.includes('--check')&&check()).catch(e=>{console.error(e);process.exitCode=1});