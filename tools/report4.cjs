'use strict';
// node tools/report4.cjs after rendering the stills, diagnostic passes and V3 baselines (see README).
const fs=require('node:fs'),sharp=require('sharp'),assert=require('node:assert/strict');
const text=f=>fs.readFileSync(f,'utf8').replace(/^\ufeff/,'');
const read=f=>JSON.parse(text(f));
const shots=read('docs/VIEWS4.json');
const notes=[
 [67,'De westelijke vleugel ligt drie meter verder naar buiten. Kijk vanaf de drempel naar de voet van de eerste rib en naar de afstand tussen de volgende bogen. Dit is een eigen overzichtsstandpunt.'],
 [67,'De camera staat 1,08 m hoog, uit het midden van de gang. Volg de flenzen langs het plafond. Het setbeeld heeft een andere uitsnede en een hogere lichtwaarde op de vloer.'],
 [68,'De lijfplaat, binnenflens, bouten en onderlegringen zijn apart gemodelleerd. De lichte rand volgt de kromming van het metaal. De maat van de boutkop is geschat.'],
 [72,'De drie banen splitsen met schuine verstekken. Volg groen naar de trap, blauw naar de lift en rood rechtdoor. De banden sluiten aan op de vloervlakken tussen de ribben.'],
 [68,'Aan één kant lopen vier slankere leidingen. Aan de andere kant loopt een enkele dikke buis. Let op de beugels, koppelingen en de vrije ruimte om de lichtbak.'],
 [85,'De werkplekken kijken door het glas naar de ring. De meetrekken en het verrijdbare toestel vormen een tweede rij. Er blijft ruimte over om tussen de stoelen en de rekken te lopen.'],
 [88,'De beeldbuis heeft een verzonken beeldvlak, een dikke achterkast met sleuven en een afzonderlijke voet. Het kleine toetsenblok en de gekleurde schakelaars zitten links van de buis.'],
 [99,'Kijk naar het verschil tussen een dichte afdekplaat, een geschroefd meetfront en een schermkast. De kabels en aansluitingen maken de meetrekken minder uniform.'],
 [91,'Op de plek van de oude apparatuur zit nu een schuine handpalmlezer. Het percentage geeft de sluiting aan. Op de monitor staat de resterende opening. De lezer werkt via de interactietoets.'],
 [93,'De bladen draaien weg achter de rand. Bij een stabiele verbinding blijft het blauwe vlak volledig zichtbaar. De binnenrand van de ring en het wateroppervlak zijn twee afzonderlijke onderdelen.'],
 [53,'Twintig bladen vormen een gesloten rozet. De tweede ster rond het middelpunt blijft bij frontaal licht sterker zichtbaar dan op de referentie. De verborgen aandrijving is gereconstrueerd.'],
 [54,'Dezelfde aandrijving draait alle twintig bladen. Door de kromming neemt de vrije oppervlakte sneller af dan de motorstand. De bron laat de eindstand zien. De tussenstand is een eigen reconstructie.'],
 [60,'Vlak voor de uitbarsting ontsnapt kort damp bij de klemmen. De richting volgt de lokale uitlaat. De hoeveelheid en de duur zijn op zicht en geluid gekozen.'],
 [62,'Van achter het glas zie je de drukgolf en de verandering van het licht op het staal. Het geluidsniveau valt kort terug voor de piek. De camera kan zonder trilling blijven staan.'],
 [87,'De concentrische banen zijn op de plotruit aangebracht. Kijk door de tekening naar de apparatuur erachter en naar de trap aan het uiteinde van de zaal.'],
 [89,'De 101 afzonderlijke toetsen volgen verschillende rijprofielen. De wonderlijke volgorde van een deel van de letters is terug te zien op de setfoto’s.'],
 [129,'De hoorn ligt op twee steunen. De toetsplaat is los van de rode kap opgebouwd. De productfoto is een vormreferentie voor het type toestel. De fabrikant van de settelefoon is onzeker.'],
 [26,'De twee consoles in de poortzaal hebben verschillende functies en bedieningsvlakken. Let op de naad tussen het paneel en het schuine chassis.'],
 [73,'De donkere liftdeuren dragen samen het nummer 28. Achter de gele en zwarte omlijsting staan afzonderlijke stijlen. De lift blijft in deze versie dicht.'],
 [72,'Kijk vanaf de kruising terug naar C-1. Let op de richting van de leidingen in de bocht, de lage verlichte vakken en de vertakking van de vloerbanen.'],
 [17,'De deuropening van C-1 is het begin van de begaanbare route. Het bronbeeld toont de verwante doorgang C-2. De schaal en de aansluiting op de wand zijn hieruit afgeleid.'],
 [109,'Het centrale scherm toont de gekozen bestemming, de voortgang van de zeven vergrendelingen en de toestand van de Iris. Het scherm, de knoppen en de lezer volgen dezelfde klok.'],
 [92,'Het raam blijft vrij tussen de monitoren. Vergelijk de ringmaat met de rand van de ruit. De gesloten rozet vangt nog licht van boven. Onderaan blijft een brede, donkere schaduw zichtbaar.'],
 [68,'Dit beeld uit Point of View staat ook linksonder op je screenshot. De ribvoet, de glans op de binnenbocht en de bouten zijn de bruikbaarste ijkpunten. De speelstand is lichter dan dit shot.'],
 [74,'Op de bovenroute verandert de doorsnede. De hoeken zijn schuin, de lichtbak is smaller en er staan stijgleidingen. De beschikbare gang is korter dan op de setfoto.'],
 [69,'Deze tegenrichting toont hoe de asymmetrische bundels van kant wisselen. De voorgrond is lichter dan in Singularity. De afstand tot C-1 hangt samen met de compacte plattegrond.']
];
const val=n=>read('docs/validation4/'+n+'.json');
const run=val('walk4'),bench=val('routes').runs;
const refs=text('docs/SOURCE_INDEX.md').split(/\r?\n/).filter(l=>/^\| \d\d\d /.test(l)).map(l=>{
 const [,id,kind,confidence,link,what]=l.split('|').map(z=>z.trim());
 const m=link.match(/^\[(.+?)\]\((.+)\)$/);
 if(!m||!m[2].startsWith('https://')&&!m[2].startsWith('http://'))throw Error(link);
 return {id,kind,confidence,label:m[1],url:m[2],what};
});
assert.equal(refs.length,129);
const num=n=>String(n).padStart(2,'0');
const pack=async(f,w,q=88)=>{
 const b=await sharp(f).resize({width:w,withoutEnlargement:true}).webp({quality:q,effort:3}).toBuffer();
 return 'data:image/webp;base64,'+b.toString('base64')
};
(async()=>{
const views=[];
for(let i=0;i<shots.length;i++){
 const id=num(i+1),img='qa/ultra4/'+id+'.png',meta=await sharp(img).metadata();
 assert.equal(meta.width,3840);assert.equal(meta.height,2160);
 views.push({name:shots[i].name,fov:shots[i].fov,idx:notes[i][0]-1,note:notes[i][1],
  prior:await pack('qa/v3match4/'+id+'.jpg',1600,88),now:await pack(img,1920,91),tiny:await pack(img,256,77)})
}
const checks=[];
for(let i=1;i<=50;i++)checks.push(await pack('qa/inspect4final/'+num(i)+'.jpg',1152,88));
const data={views,checks,refs,bench,run:run.profile};
const output='outputs/Stargate-Command-v4.0-Verslag.html';
fs.writeFileSync(output,text('tools/report4.html').replace('/*DATA*/',()=>JSON.stringify(data).replaceAll('<','\\u003c')));
console.log(output,fs.statSync(output).size);
})().catch(err=>{console.error(err);process.exitCode=1});

