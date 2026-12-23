'use strict';
// node tools/report45.cjs [--proof] [--check]
// Re-exporting the report never renders the game or processes the archived pixels.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const sharp=require('sharp');
const root=path.resolve(__dirname,'..');
const proof=process.argv.includes('--proof');
const dest=path.join(root,proof?'qa/report45.html':'outputs/Stargate-Command-v4.5-Verslag.html');
const views=require('../docs/VIEWS45.json');
const chapters=['Iris','Stargate','Poortzaal','Gang en trap','Controlekamer'];
const notes=[
 [1,'Stargate','Volg de omtrek van de poort vanaf de bovenste chevron. De nieuwe randen op de symboolplaten volgen de cirkel. In de rode steunen zijn de oplegringen, afdichtingen en zuigerstangen uitgewerkt.'],
 [0,'Iris gesloten','De twintig lamellen draaien om afzonderlijke assen. Een geperste rug loopt uit naar de punt van elk blad. Kijk hoe de aanlichting over de rug verandert, vooral waar de sluiting in het midden samenkomt.'],
 [0,'Halve slag','De uitsparing ontstaat tussen de bewegende bladen. Controleer aan de rand van het blauwe vlak waar de punt van de ene lamel onder de volgende schuift. De halve slag beschrijft de aandrijving, niet het vrije oppervlak.'],
 [0,'Lamellen van dichtbij','De bovenkant, afgeschuinde snijkant en onderzijde vormen samen één doorsnede. Let rechts op de smalle lichtvangende rand en de bredere schaduw op het dieper liggende staal.'],
 [1,'Bovenste chevron','De lenshouder loopt tussen twee geleiders. De opstaande randen van de vleugels worden smaller naar de punt. Vergelijk ook de rand van het verhoogde teken net onder de oranje lens.'],
 [1,'Wandklem','Volg de zuigerstang tussen de rode zijplaten. De afdichtingen, boutkoppen en ringen maken zichtbaar waar de stang wordt geleid en de bevestiging op de steun drukt.'],
 [2,'Poortzaal','Dit overzicht toont de maat van de bewerkte onderdelen ten opzichte van de zaal. Langs de brug verdelen smalle stalen banden de lichtkappen. De hoofdmaten van de looproute zijn behouden.'],
 [2,'Loopbrug','De lichtbakken rusten op schuine zadels. Rechts in beeld sluiten de trapbomen aan op de rand van het bordes. De treden kregen zijplaten, rubberen inleg en een omgezette neus.'],
 [3,'Hoofdgang','De herhaling van de tunnelbogen is behouden. Volg de binnenflens naar de vloer. Iedere voet heeft een onderplaat, twee verstijvers en vier ankers.'],
 [3,'Tunnelprofiel','De gebogen profielen zijn bij de overgangen voorzien van eindplaten en bouten. Het schuine aanzicht laat zien hoe ver de flens uit de wand steekt.'],
 [3,'Sluis C-1','Kijk naar de aansluiting van het stalen kozijn op de vloer. Geleiders, aanslagen en een extra rand langs de dorpel liggen binnen de bestaande deurmaat.'],
 [3,'Trappenhuis','De stootborden sluiten via een omgezette onderrand aan op de trede eronder. Iedere neus draagt twee antislipstroken. De leuning staat op geboute platen met ronde hulzen.'],
 [4,'Controlekamer','Let links op de diepte van de monitoren en rechts op de aansluitingen in de rekken. De stoelen hebben bevestigingen onder de zitting. Op de bureaus liggen dienststaten en klemborden.'],
 [4,'Werkstation','De zijkant van de CRT loopt taps toe. De ventilatiesleuven hebben binnenwanden van 4 mm en een afscherming erachter. Let ook op de afzonderlijke toetsrijen en de kabel op het blad.'],
 [2,'Technische consoles','Boven de noodknoppen zijn analoge meters geplaatst. De schaal en de wijzer zijn losse onderdelen. De nieuwe testbussen en schakelaars zijn decor. De beeldschermen volgen de simulatie.'],
 [0,'Iris onder 45°','De strijkende reflectie maakt de vorm van de persing zichtbaar. De richting van de borstelstructuur hoort bij de lokale assen van het blad en draait met de lamel mee.'],
 [0,'Iris open','Controleer de vrije doorgang langs de binnenrand. De geleidering en de bevestigingen blijven aan de buitenomtrek zichtbaar wanneer de lamellen zijn ingetrokken.'],
 [0,'Langs het blad','Bij deze lage kijkhoek valt het getrapte profiel sterk op. Volg de snijkant van het voorste blad naar het midden en let op de afnemende materiaaldikte.'],
 [1,'Zijaanzicht','Hier zijn vooral de diepte van de chevrons, de aansluiting van de klem op de ring en het gepolijste deel van de stang af te lezen.'],
 [1,'Symboolbaan','De baan telt 39 platen. De smalle afschuiningen op de symbolen vangen afzonderlijke hooglichten. De oppervlaktestructuur blijft verantwoordelijk voor het fijnste lijnwerk.'],
 [2,'Onder de brug','De schoren komen bij elkaar op een stalen knoopplaat. Om de staander lopen ze langs elkaar. Door het geringe invullicht is de vorm in de clayweergave beter af te lezen.'],
 [3,'Leidingwerk','De bevestigingen volgen de kromming van de tunnel. De draagstangen hangen verticaal. Onder de kleinere leidingen zitten klemmen met moeren aan de dwarsdrager.'],
 [3,'Voetplaten en vloer','De routebanen geven de bestaande vrije breedte aan. Bekijk aan weerszijden waar de ankers en driehoekige verstijvers de boog op de vloer vastzetten.'],
 [4,'Beeldbuis','De zachte bolling van de beeldbuis is behouden. Let op de overgang van de glasplaat naar de pakking, de omranding en de rij bedieningselementen onder het scherm.'],
 [4,'Handscanner','Controlebeeld van de bestaande bediening bij gesloten Iris. Het signaal op het scherm hoort bij dezelfde simulatietoestand als de lamellen in het vooraanzicht.'],
 [4,'Zicht op de Iris','Door het glas van de controlekamer is de sluiting veel kleiner in beeld. Beoordeel of het reliëf rond het midden ook op deze afstand leesbaar blijft.'],
 [4,'Meetrek','De aansluitingen kregen metalen bussen en aangrijppunten voor de stekkers. Volg de kabels tot aan de frontplaat en vergelijk de schaduw direct onder de aansluitingen.'],
 [3,'Sluis R-1','De deurstijlen hebben geleiders en een stalen voet. Rechts zit de lezer met een achterplaat op de wand. De doorgang en het bestaande deurritme zijn behouden.'],
 [3,'Toegangslezer','Van dichtbij is te zien hoe de nieuwe achterplaat het hoogteverschil tussen de lezer en de muur opvangt. Let op de schaduwrand langs de behuizing.'],
 [2,'Plafond van de zaal','Controlebeeld van het bestaande plafond, de lichtbronnen en de bovenzijde van de poort. De hoek maakt eventuele verschuivingen van het silhouet van de ring zichtbaar.'],
 [4,'Toetsenbord','De 101 toetsen volgen per rij een andere helling. De bovenzijde van een toets is hol, de spatiebalk is bol. De afwijkende volgorde van de letters is behouden.'],
 [4,'Activatie','Controlebeeld van de Kawoosh vanaf de werkplekken. Beide opnamen komen uit hetzelfde moment van de activatie. Let op de lichtreactie van de apparatuur op de voorgrond.'],
 [4,'Observatieglas','Controlebeeld van de doorkijk langs het bureau en de reflectie van de controlekamer. De glaslaag en de apparatuur erachter moeten bij deze kijkhoek afzonderlijk leesbaar blijven.'],
 [0,'Lagerschoen','De vaste klem met bevestigingsbout zit op de geleidering. Het draaipunt van de lamel ligt verder naar buiten, onder de ring. Die verborgen constructie is een mechanische interpretatie.'],
 [1,'Achterzijde','De vaste achterzijde heeft omgezette ribben en negen dekplaten met opstaande randen. Het lagere lichtniveau aan deze zijde laat minder detail in de klemmen zien.'],
 [0,'Sluitpunt','De bladen worden dunner naar het midden toe en delen daar één sluitpunt. Volg de lijnen tot aan de as en vergelijk de vorm ook zonder materiaal bij Inspectie.']
];
const modes=['Eindbeeld','Clay','Wireframe','Vertexnormalen','Vlaknormalen','Ruwheid','Metaalgehalte','Occlusie','Direct licht','Indirect licht','Diffuus licht','Zijlicht','Strijklicht'];
const hints=[
 'Volledige materiaal- en lichtberekening van het spel. Gebruik dit beeld naast de losse kanalen om de bijdrage van de afwerking te beoordelen.',
 'Neutraal grijs met de geometrische vertexnormalen. Texturen, materiaalreliëf, gloed en de bewegende effecten zijn uitgeschakeld. Let op de vorm van de randen en het contact tussen de onderdelen.',
 'Zichtbare randen van de werkelijke driehoeken na de dieptetest. De diagonalen laten de triangulatie van gebogen vlakken en afschuiningen zien.',
 'Kleurcodering van de geïnterpoleerde vertexnormalen in wereldruimte. Kijk naar vloeiende overgangen op rondingen en scherpe overgangen bij de snijkanten.',
 'Normaal uit de lokale vlakrichting per pixel. De kleurverschillen maken de facetten van de onderliggende driehoeken zichtbaar.',
 'Materiaalruwheid vóór de lichtberekening. Lichtere delen spreiden het spiegelende licht over een bredere hoek.',
 'Metaalfractie in het oppervlakte­model. Wit staat voor metaal en zwart voor een diëlektrisch oppervlak zoals lak of kunststof.',
 'Indicatie van de lokale afscherming. Op de Iris wordt de zichtbaarheid voor het bladlicht gebruikt. Voor vaste delen zie je de lichtfactor uit de berekening per vertex, los van de aangebrachte basiskleur. Die bevat ook een kleine bijdrage van kleurreflectie.',
 'Diagnostisch beeld met minder omgevingslicht. Gebruik het om de richting van de armaturen te beoordelen. De twee lichtbeelden zijn benaderingen en tellen niet exact op tot het eindbeeld.',
 'Diagnostisch beeld met de directe lichtfunctie uitgeschakeld. Er kunnen resterende bijdragen van lokale lichtbronnen zijn. De helderheid is aangepast voor inspectie.',
 'Neutrale grijstest met licht van voren en iets van boven. Bekijk de persing zonder borstelstructuur of gekleurde reflecties.',
 'Een harde bron van links maakt de hoogteverschillen langs de snijkanten zichtbaar.',
 'De lichtbron staat bijna evenwijdig aan het sluitvlak. Kleine hellingsverschillen tekenen zich af in de grijswaarden.'
];
const read=(dir)=>JSON.parse(fs.readFileSync(path.join(root,'qa',dir,'shots.json'),'utf8'));
const frame=(dir,k)=>fs.readFileSync(path.join(root,'qa',dir,String(k+1).padStart(2,'0')+'.jpg'));
const encode=b=>'data:image/jpeg;base64,'+b.toString('base64');
const thumb=async b=>encode(await sharp(b).resize(144,81).jpeg({quality:79}).toBuffer());
const size=async b=>{const {width,height}=await sharp(b).metadata();return [width,height]};
async function build(){
 const a='before45',b=proof?'review45':'after45',c=proof?'inspect45a':'inspect45';
 const pre=read(a),post=read(b),diag=read(c);
 assert.equal(notes.length,36);assert.equal(pre.length,views.length);assert.equal(post.length,views.length);assert.equal(diag.length,60);
 const compare=[],inspection=[];
 for(const [i,v] of views.entries()){
  assert.deepEqual(pre[i].v,v);assert.deepEqual(post[i].v,v);
  const first=frame(a,i),last=frame(b,i),s=await size(first),t=await size(last);
  if(!proof)assert.deepEqual(s,t,'A/B dimensions differ at '+(i+1));
  assert.equal(s[0]*t[1],s[1]*t[0]);
  const [chapter,title,note]=notes[i];
  compare.push({camera:i+1,v,group:chapters[chapter],title,note,shape:t,thumbnail:await thumb(last),old:encode(first),image:encode(last)});
 }
 for(const [i,s] of diag.entries()){
  const k=views.findIndex(v=>v.name===s.v.name);
  assert(k>=0);const mode=s.v.inspect;
  assert(modes[mode]);const pic=frame(c,i);
  inspection.push({camera:k+1,v:s.v,mode,group:modes[mode],title:notes[k][1],note:hints[mode],shape:await size(pic),thumbnail:await thumb(pic),image:encode(pic)});
 }
 const template=fs.readFileSync(path.join(__dirname,'report45.html'),'utf8');
 const data=JSON.stringify({compare,inspection,chapters,modes,proof}).replaceAll('<','\\u003c');
 const html=template.replace('/*REPORT_DATA*/',()=>data);
 fs.writeFileSync(dest,html);
 console.log(dest,fs.statSync(dest).size,'bytes',compare.length,'pairs',inspection.length,'diagnostic views');
}
async function check(){
 const {chromium}=require('playwright'),{pathToFileURL}=require('url');
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  const p=await browser.newPage({viewport:{width:1366,height:768}});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(pathToFileURL(dest).href);
  await p.waitForFunction(()=>document.querySelector('#now').naturalWidth>0);
  for(const key of ['a','b','c','ArrowRight','ArrowLeft','f','z','z'])await p.keyboard.press(key);
  assert.equal(await p.locator('#zoom').innerText(),'4×');
  assert(await p.locator('body.large').count());
  await p.keyboard.press('Escape');
  assert.equal(await p.locator('#zoom').innerText(),'1×');
  const rect=await p.locator('#frame').boundingBox();
  await p.mouse.move(rect.x+rect.width*.5,rect.y+100);await p.mouse.down();
  await p.mouse.move(rect.x+rect.width*.28,rect.y+110,{steps:5});await p.mouse.up();
  assert(Math.abs(28-Number(await p.locator('#split').inputValue()))<1);
  for(const tab of ['compare','inspect']){
   await p.click('#'+tab);
   const count=await p.locator('.row').count();assert.equal(count,tab==='compare'?36:60);
   for(let j=0;j<count;j++){
    const sizes=await p.evaluate(async j=>{
     document.querySelectorAll('.row')[j].click();
     const images=document.querySelector('#compare').getAttribute('aria-selected')==='true'?['old','now']:['now'];
     return Promise.all(images.map(async id=>{const pic=document.getElementById(id);await pic.decode();return pic.naturalWidth}));
    },j);
    assert(sizes.every(x=>x>0));
   }
  }
  await p.click('#method');await p.keyboard.press('Escape');
  for(const [width,height] of [[390,844],[1024,768],[1536,864]]){
   await p.setViewportSize({width,height});
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'layout at '+width);
  }
  assert.deepEqual(errors,[]);console.log('Verified 132 images, keyboard and layout.');
 }finally{await browser.close()}
}
build().then(()=>process.argv.includes('--check')&&check()).catch(e=>{console.error(e);process.exitCode=1});
