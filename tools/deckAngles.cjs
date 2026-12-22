// Additional ramp and floor views for inspections. Uses tools/check.cjs.
const fsDeck = require('node:fs');
const viewsDeck = [
 [[.24,.972,5.67],[.503,.781,4.732],44,0], // Grating
 [[-.394,.39,4.291],[.117,.59,.229],61,0], // Frame and drive
 [[-.56,1.76,5.194],[-1.204,1.473,4.284],44,0], // Lamp and sleeve
 [[1.662,.62,9.24],[0,.223,7.19],50,0], // Entry and floor
 [[2.262,2.411,4.731],[1.637,.911,3.664],46,0], // Stair
 [[3.5,2.23,1.9],[2.996,2.96,0],39,0], // Clamp
 [[2.445,.75,5.821],[.82,.363,5.071],49,0], // Side
 [[.644,2.67,1.02],[0,1.31,-.15],49,0], // Gap
 [[3.688,.78,11.922],[.944,.03,10.22],57,95], // Floor, active
 [[.199,.89,5.287],[.488,.89,4.635],49,95], // Grating, grazing
 [[-2.85,1.5,9.644],[.1,1.01,5.124],53,0], // Rail side
 [[-.098,.752,2.279],[.072,.445,.414],54,0], // Drive train
 [[2.882,1.986,9.527],[-.378,3.496,0],33.414,0], // RDA gate2 projection
 [[-.1,1.36,7.059],[.227,1.34,.222],59,0], // Lamp slope
 [[-2.125,1.33,4.099],[-.35,1.2,1.22],61,0], // Stairs
 [[-.594,1.727,-3.804],[.518,1.77,.151],63,0], // Back
 [[-1.71,.78,-3.973],[-.155,.974,-1.471],54,0], // Rear stair
 [[-.25,1.61,9.011],[1.134,.115,7.601],60,0], // Safety
 [[2.93,5.189,1.672],[2.726,5.185,0],34,0], // Upper right jaw
 [[1.768,2.261,13.50],[-.509,2.961,0],34.242,0], // RDA gate1
 [[3.19,2.919,3.682],[2.185,4.993,0],17.92,0], // RDA gate4
 [[.05,3.61,-4.35],[-.05,2.78,0],51.58,0], // Reverse slope
 [[-2.95,1.115,7.848],[-.68,.945,4.113],57,0], // Steps side
 [[.03,1.906,5.615],[-.23,1.755,1.254],50,0], // Grating full
 [[-1.715,2.336,13.814],[1.005,.148,7.313],64,0] // Floor
].map(([position,target,fov,time],i)=>({position,target,fov,time,name:'Deck '+(i+1)}));
if(!process.argv[5])process.argv[5]=viewsDeck.map((v,i)=>i+1).join(',');
const codeDeck=fsDeck.readFileSync('tools/check.cjs','utf8').replace('window.shot=(i)=>{','rig.views.splice(0,rig.views.length,...'+JSON.stringify(viewsDeck)+');window.shot=(i)=>{');
new Function('require','process',codeDeck)(require,process);
