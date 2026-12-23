'use strict';
// node tools/reviewbook46.cjs [--check]
// Assemble the original JPEGs. Match by pose and camera metadata, never by title.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),sharp=require('sharp');
const root=path.resolve(__dirname,'..');
const name='Stargate-Command-v4.6-Detailcontrole.html';
const audit=[
 ['R37','Blusser bij het kaartglas','De onderdorpel liep door de rode fles. Na het inkorten van de dorpel blijft de bovenste spanband rondom zichtbaar. Controleer ook de ruimte langs de slang.'],
 ['R03','Twee snoeren, twee invoeren','Volg het netsnoer en de signaalkabel tot aan het blad. Elk snoer buigt nu afzonderlijk af en gaat door een eigen opening in de gedeelde ring.'],
 ['R09','Steun van het hulppaneel','Onderaan de schuine kast loopt het snoer via een aansluitbus en trekontlasting naar achteren. De voet steunt op omgezette profielen. Het afneembare deksel zit aan de achterzijde.'],
 ['R26','Eindplaten onder het bureau','De kabelgoot en de ronde voetrail liepen dwars door de ladeblokken. Beide eindigen nu bij de kastwand, waar afzonderlijke flenzen de overgang markeren.'],
 ['R27','Onderzijde van de armsteun','De armlegger heeft een eigen onderschaal. Bij deze lage kijkhoek zijn de verbinding met de telescopische drager en de stelknop te onderscheiden. De zwarte onderdelen blijven hier donker.'],
 ['R40','Groepenkast BUS 28-C','De twaalf groepen hebben een nummer en een functie. De tuimelaars draaien om een as. De rode hendel rechts staat onder een andere hoek.'],
 ['R41','Niveauaanduiding op de kolom','De plaat kreeg omgezette randen en schroeven op de hoeken. Een smalle rand omsluit de groene lichtstrook onder het opschrift.'],
 ['R42','Luiken in de oostwand','Links tekenen de scharnierlippen zich af tegen de plaat. Rechts zit de sluiting met een ronde rozet. De omgezette rand maakt de afzonderlijke luiken herkenbaar.'],
 ['R43','Plafondankers en kabelklemmen','Kijk naar het ophangpunt boven de rode kabel. De plafondplaat heeft nu twee ankers. Daaronder houden afzonderlijke klemmen de kabels op de ladder.'],
 ['R44','Retourrooster','De schuine lamellen liggen in een afzonderlijk raam. Achter de voorrand is het filtergaas zichtbaar. De sluitingen onderaan maken het raam demonteerbaar in de modelopbouw.'],
 ['R45','Bord bij de wenteltrap','Het bord hing los onder de leuning. Twee beugels sluiten nu om de buis en grijpen over de bovenrand van de plaat.'],
 ['R22','Dossierbak aan het raam','Vergelijk de bovenzijde van de vier mappen. De papierpakketten hebben verschillende randen en uitstekende tabbladen, met kleine kleurverschillen per scheiding.'],
 ['R33','Index op de monitorwagen','Op de middelste plank onderscheiden de mapruggen zich door een lettercode en een onderwerp. De omslagen en de afzonderlijke papierpakketten geven de ruggen dikte.'],
 ['G07','Leidinginvoer in de lasdoos','De toevoerleidingen krijgen per aansluiting een bus bij de kastwand. Tussen het deksel en de wand zijn ook de montagepunten zichtbaar.'],
 ['G14','Rand van het opaalglas','Langs de lichtkap liggen een donkere pakking en een metalen frame. Kijk vooral naar de kapbevestiging onderaan en de plaat boven de lamp.'],
 ['G12','Kantelpunt van de schijnwerper','Naast de lichtbundel zijn de zijplaten en het bevestigingspunt van de kantelas verder uitgewerkt. In het midden maskeert de heldere lens een deel van de reflector.'],
 ['G11','Schakelaars van de meetkast','De bedieningen hebben een eigen voet en een zichtbare schakelrichting. De acht signaallampen steken met een afzonderlijke lens en ring uit het front.'],
 ['G18','Toetsen op de schuine console','Let op de randen van de toetsvakken. De kappen staan per rij op een andere hoogte en hebben een eigen helling. De smalle schaduwen tussen de rijen laten dat subtiele verschil zien.'],
 ['G09','Borging van de noodscheider','De rode hendel draait om een zichtbare as in een diepere sleuf. De standmarkeringen en de identificatieplaat blijven vrij van de greep.'],
 ['G05','Slagarm van de alarmbel','Rechts van de gong loopt nu een slagarm naar de zwarte slagkop. Het scharnier maakt de mechanische koppeling met de montageplaat zichtbaar.']
];
const hall=[
 [1,'G02','Oostkast','Het lamellenpakket ligt terug in de kastdeur. De onderlinge afstand van de lamellen en de donkere pakking tekenen zich af tegen het randprofiel.'],
 [2,'G09','Hendel en standmarkering','De korte rode greep zit tussen twee zijsteunen. Op de plaat boven de sleuf staat de groepscode. Links van de greep zijn beide standen aangegeven.'],
 [3,'G11','Instrumenten in vier groepen','De kast heeft per groep een meter, een identificatiestrook en afzonderlijke schakelaars. Links en rechts van de deurnaad vallen de handgreeprozetten op.'],
 [4,'G11','Wijzer en schaal','De naald ligt voor de schaal. De eenheid staat onder de wijzerplaat, buiten de baan van de naald. De cijfers en circuitcodes zijn fictief.'],
 [5,'G16','Blusser naast C-1','De fles heeft aparte klemstroken, een andere indeling van het etiket en een uitgewerkte slangaansluiting. Dit is het wandtoestel in de poortzaal.'],
 [6,'G16','Drukmeter en verzegeling','De meter kreeg een eigen naald en een gekleurde schaal. Let ook op de borgpen, de geribde slangaansluiting en de vorm van de handgrepen.'],
 [7,'G05','Gong en slagkop','Van opzij is de vrije ruimte tussen de rode schaal en de slagkop herkenbaar. De as en het omgezette uiteinde verbinden de arm met het vaste deel.'],
 [8,'G05','Drukknop onder de bel','Een afzonderlijke ring en isolatierand omlijsten het drukvlak. Het opschrift boven de knop geeft de functie aan.'],
 [9,'G10','Bevestiging van het vat','De band rondom de cilinder sluit met een eigen verbindingsplaat en bevestigingsmiddelen. Vergelijk ook de aansluitpunten naast de leidingen.'],
 [10,'G10','Flens aan de isolator','De isolator staat op een ring met afzonderlijke bouten en een donkere afdichting. De aansluitstukken aan de bovenzijde volgen de richting van de kabel.'],
 [11,'G08','Lamp aan de achterwand','De lichtkap wordt boven en onder opgesloten door afzonderlijke platen. De aanvoer aan de bovenzijde eindigt in een aansluitbus.'],
 [12,'G12','Lens en ophangjuk','Bij dit frontale aanzicht is vooral de omlijsting van de lens en de as aan de zijkant zichtbaar. De lichtbron zelf blijft fel.'],
 [13,'G14','Servicelamp aan de zijwand','Het metalen profiel volgt de zijkanten van de kap. Een terugliggende pakking, een onderrand en een gevouwen bovenplaat begrenzen het opaalglas.'],
 [14,'G03','Dubbele lichtbak','Volg beide buizen tot aan het uiteinde van de bak. Contactkragen, lamphouders en eindplaten scheiden het glas van de drager.'],
 [16,'G20','Loopkat aan de dakrail','Boven de dwarsligger zijn de zijplaten, afdekkingen en lagerpunten van de loopkat te zien. De donkere zone achter de rail maakt de binnenste wielen minder goed zichtbaar.'],
 [18,'G07','Lasdozen aan de oostwand','De deksels zijn afzonderlijk gemonteerd en gecodeerd. De bussen aan weerszijden markeren de overgang van de rechte buizen naar de kast.']
];
const json=f=>JSON.parse(fs.readFileSync(path.join(root,f),'utf8').replace(/^\uFEFF/,''));
const file=(dir,n)=>path.join(root,'qa',dir,String(n).padStart(2,'0')+'.jpg');
async function series(a,b,rows,isHall){
 const x=json('qa/'+a+'/shots.json'),y=json('qa/'+b+'/shots.json'),rig=json('docs/AUDIT46.json');
 if(!isHall){assert.equal(x.length,audit.length);assert.equal(rig.length,audit.length)}
 const list=[];
 for(const [j,row] of rows.entries()){
   const [number,code,title,body]=isHall?row:[j+1,...row];
   const cam=x[number-1].v,match=y.findIndex(q=>JSON.stringify(q.v)===JSON.stringify(cam));
   assert(match>=0,code+' missing camera');
   if(!isHall){assert.deepEqual(cam,rig[j]);assert.equal(cam.name,code)}
   const imgs=[fs.readFileSync(file(a,number)),fs.readFileSync(file(b,match+1))];
   const meta=await Promise.all(imgs.map(b=>sharp(b).metadata()));
   const {width:w,height:h}=meta[0];assert(w===meta[1].width&&h===meta[1].height&&w*9===h*16);
   assert(!imgs[0].equals(imgs[1]),'Repeated picture '+code);
   const thumb=await sharp(imgs[1]).resize(152,86).jpeg({quality:79}).toBuffer();
   list.push({code,title,body,cam,w,h,thumb:thumb.toString('base64'),imgs:imgs.map(i=>i.toString('base64'))});
 }
 return list
}
async function check(file){
 const {chromium}=require('playwright'),browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  const p=await browser.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(String(e)));p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  await p.goto(pathToFileURL(file).href);
  for(const [width,height] of [[1440,900],[980,700],[390,844],[320,640]]){
   await p.setViewportSize({width,height});
   for(const mode of ['pair','wipe','blink']){
     await p.locator('#'+mode).click();
     const dims=await p.evaluate(async()=>{
       await Promise.all([...document.querySelectorAll('#viewer img')].map(img=>img.decode()));
       return [document.documentElement.scrollWidth,innerWidth,document.querySelector('#viewer').clientHeight]
     });
     assert(dims[0]<=dims[1]+1&&dims[2]>100,dims.join('/'));
     if(width===1440&&mode==='pair'||width===390&&mode==='wipe')await p.screenshot({path:path.join(root,'qa/reviewbook46-'+width+'.png')})
   }
  }
  await p.locator('#pair').click();
  await p.locator('#hall').click();assert.equal(await p.locator('h1').innerText(),hall[0][2]);
  await p.locator('#next').click();assert.equal(await p.locator('h1').innerText(),hall[1][2]);
  await p.locator('#audit').click();assert.equal(await p.locator('h1').innerText(),audit[0][1]);
  await p.keyboard.press('ArrowLeft');assert.equal(await p.locator('h1').innerText(),audit.at(-1)[1]);
  const n=await p.evaluate(async()=>{
    let n=0;for(const item of book)for(const data of item.imgs){
      const i=new Image();i.src=src(data);await i.decode();if(i.naturalWidth===item.w&&i.naturalHeight===item.h)n++
    }return n
  });
  assert.equal(n,(audit.length+hall.length)*2);assert.deepEqual(errors,[]);console.log('Checked',n,'images and all modes at 4 widths.')
 }finally{await browser.close()}
}
(async()=>{
  const data=[...await series('audit46a','audit46b',audit,false),...await series('zaal46voor','zaal46d',hall,true)];
  const template=fs.readFileSync(path.join(__dirname,'reviewbook46.html'),'utf8');
  const html=template.replace('/*DATA*/',()=>JSON.stringify(data)).replace('/*N*/',String(audit.length));
  const dest=path.join(root,'outputs',name);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,html,'utf8');
  console.log(data.length,'pairs',Buffer.byteLength(html),'bytes');
  if(process.argv.includes('--check'))await check(dest)
})().catch(err=>{console.error(err);process.exitCode=1});
