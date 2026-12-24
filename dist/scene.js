import {Mesh,V} from './engine.js';
const C={wall:[.72,.73,.61],trim:[.28,.4,.34],wood:[.33,.23,.15],dark:[.12,.2,.19],tile:[.57,.58,.48],metal:[.31,.39,.37],cream:[.81,.78,.61],green:[.29,.42,.29]};
export const obstacles=[];
function solid(m,p,s,c,collision=true,yaw=0){m.box(p,s,c,yaw);if(collision&&p[1]-s[1]/2<.4)obstacles.push({x:p[0],z:p[2],w:s[0]/2+.13,d:s[2]/2+.13,h:p[1]+s[1]/2})}
export function buildHouse(home=0,arcade=false){
 obstacles.length=0;
 const m=new Mesh(),accent=[[.69,.29,.2],[.15,.51,.47],[.35,.4,.69]][home];
 C.wall=[[.84,.75,.6],[.65,.79,.72],[.76,.75,.87]][home];
 C.trim=accent;
 const hand=home===1?-1:1;
 // Cool wet outdoors, kept deliberately simple.
 m.box([0,-.2,13],[50,.2,22],[.17,.24,.24]);m.box([0,-.09,9.8],[28,.05,3.8],[.23,.28,.27]);
 for(let x of [-14,-8,8,14]){m.box([x,2,13],[5,4,5],[.48,.53,.46]);m.box([x,4.1,13],[5.4,.3,5.4],[.3,.34,.31]);m.box([x,1.25,10.45],[2,2.5,.1],[.24,.32,.29]);for(let i=-2;i<=2;i++)m.box([x+i*.34,1.25,10.3],[.035,2.4,.04],C.metal)}
 for(let z=-5.5;z<6;z++)for(let x=-4.5;x<5;x++){let porch=z>3;let alt=(Math.round(x+z)%2===0)?0:.025;m.box([x,-.055,z],[.985,.1,.985],porch?[.48+alt,.35+alt,.26+alt]:[.66+alt,.67+alt,.57+alt])}
 // Outer envelope. Windows are actual openings in the walls.
 m.box([-5.04,1.88,0],[.15,3.76,12],C.wall);m.box([5.04,.58,0],[.15,1.16,12],C.wall);m.box([5.04,3.25,0],[.15,1.02,12],C.wall);
 for(let z of [-5.65,-1,3.6,5.8])m.box([5.04,1.9,z],[.15,1.5,.4],C.wall);
 m.box([0,1.88,-6.04],[10,3.76,.15],C.wall);
 m.box([0,3.82,-1.5],[10.2,.14,9.1],[.65,.67,.57]);m.box([0,3.74,4.5],[10.4,.14,3.1],[.34,.39,.31]);
 for(let x=-4.8;x<5;x+=.8)m.box([x,3.6,4.5],[.06,.15,3.1],C.wood);
 for(let side of [-1,1]){m.box([side*4.93,.14,0],[.08,.28,12],C.trim);if(side<0)m.box([0,.14,side*5.94],[10,.28,.08],C.trim)}
 // Interior arch between kitchen and sitting room.
 solid(m,[-3.5,1.85,-1.5],[3,3.7,.15],C.wall);solid(m,[3.5,1.85,-1.5],[3,3.7,.15],C.wall);m.box([0,3.35,-1.5],[4, .7,.15],C.wall);
 // Kitchen window louvres and bars.
 for(let z=-5.4;z<3.5;z+=.4){m.box([5,1.8,z],[.045,1.6,.035],C.metal);for(let y=1.3;y<2.7;y+=.32)m.box([5.02,y,z],[.15,.03,.36],[.47,.61,.57],.12)}
 // Entry doorway, grille, porch gate and pillars.
 solid(m,[-3.6,1.85,3.5],[2.8,3.7,.18],C.wall);solid(m,[3.6,1.85,3.5],[2.8,3.7,.18],C.wall);m.box([0,3.35,3.5],[4.4,.7,.18],C.wall);
 for(let x of [-2.2,2.2])m.box([x,1.55,3.5],[.08,3.1,.15],C.trim);
 for(let x=-2.05;x<-1.25;x+=.16)m.box([x,1.5,3.49],[.035,2.95,.05],C.dark);
 for(let x=-4.9;x<5;x+=.42)m.box([x,1.05,12.95],[.035,2.1,.045],C.metal);m.box([0,2.08,12.95],[10,.05,.05],C.metal);m.box([0,.7,12.95],[10,.05,.05],C.metal);
 // Entry hall opens through a second grille into a covered parking bay.
 for(let side of [-1,1]){
  solid(m,[side*3.45,1.85,6],[3.1,3.7,.16],C.wall);
  m.box([side*5.04,1.85,9.5],[.15,3.7,7],C.wall);
  m.box([side*1.9,1.48,6],[.08,2.96,.2],accent);
  for(let i=0;i<9;i++)m.box([side*(2+i*.33),1.5,6.11],[.04,2.96,.04],C.dark);
 }
 m.box([0,3.35,6],[3.8,.7,.17],accent);
 m.box([0,3.74,9.5],[10.2,.14,7],C.cream);
 for(let z=6.5;z<13;z++)for(let x=-4.5;x<5;x++)m.box([x,-.055,z],[.98,.1,.98],(x+z)%2?[.54,.54,.5]:[.61,.61,.56]);
 for(let z=6.3;z<13;z+=1.25)m.box([0,3.58,z],[10,.14,.09],C.trim);
 // Compact hatchback, wheels and window pillars.
 if(!arcade){
 const car=hand*2.55,paint=[[.68,.18,.13],[.72,.78,.79],[.2,.38,.56]][home];
 solid(m,[car,.58,9.6],[1.95,.69,4.05],paint);
 m.box([car,1.1,9.36],[1.73,.77,2.45],[.13,.23,.27]);
 m.box([car,1.48,9.36],[1.78,.09,2.54],paint);
 for(let side of [-1,1]){
  for(let z of [8.2,9.38,10.52])m.box([car+side*.87,1.17,z],[.06,.58,.09],paint);
  for(let z of [8.25,10.93]){
   let x=car+side*.91;
   m.tube([x,.36,z],[x+side*.15,.36,z],.35,[.09,.11,.11],12);
   m.tube([x+side*.15,.36,z],[x+side*.17,.36,z],.19,C.metal,8)
  }
  m.box([car+side*.65,.68,11.64],[.47,.16,.05],[1,.9,.64]);
  m.box([car+side*.65,.7,7.56],[.44,.14,.05],[.81,.13,.08]);
 }
 m.box([car,.49,11.65],[.68,.17,.045],C.dark);
 }
 m.box([0,.01,5.49],[2,.025,.64],accent);
 for(let i=0;i<6;i++)m.box([-.85+i*.34,.029,5.49],[.045,.01,.54],C.cream);
 if(home===0){
  for(const x of [-1.48,1.48]){
   m.tube([x,3.53,6.4],[x,3.06,6.4],.014,C.dark);
   m.sphere([x,2.85,6.4],[.2,.26,.2],[.86,.2,.12],10,5);
   m.tube([x,2.6,6.4],[x,2.4,6.4],.025,[.98,.73,.2]);
  }
  solid(m,[-4.4,.39,9],[.72,.78,2.7],C.wood);
  for(let i=0;i<4;i++)m.tube([-4.4,.8,8+i*.61],[-4.4,1.1,8+i*.61],.14,accent);
 }else if(home===1){
  for(let x of [2,4.4])m.tube([x,0,10],[x,2.2,10],.03,C.metal);
  m.tube([2,2.15,10],[4.4,2.15,10],.03,C.metal);
  for(let i=0;i<4;i++)m.box([2.38+i*.55,1.65,10],[.49,.96,.03],i%2?accent:C.cream);
  for(let z of [0,1.2,2.4])m.box([1.57,.005,z],[1.3,.01,1.15],accent);
 }else{
  solid(m,[-3.65,.38,9.6],[1.6,.76,1.1],C.wood);
  for(let i=0;i<7;i++)m.tube([-4.24+i*.2,.8,9.6],[-4.24+i*.2,1,9.6],.083,i%2?accent:C.cream);
  for(let i=0;i<12;i++){let a=i*Math.PI/6;m.sphere([Math.cos(a)*.52,.02,6.85+Math.sin(a)*.52],[.128,.016,.128],i%2?accent:[.97,.64,.23],6,3)}
 }
 // Sofa and television.
 solid(m,[-4,.28,1],[1.5,.5,2.1],accent);m.box([-4.6,.8,1],[.3,1.1,2.3],[.24,.34,.28]);for(let z of [-.05,2.05])m.box([-4,.58,z],[1.5,.55,.2],[.24,.34,.28]);
 solid(m,[4,.4,1],[1.25,.8,2.3],C.wood);m.box([4.2,1.3,1],[.12,1,1.7],C.dark);m.box([4.12,1.32,1],[.03,.8,1.45],[.24,.42,.43]);
 // Separate family spaces while keeping the center path accessible.
 if(home===1){
  solid(m,[2.35,.36,.4],[.65,.72,1.3],C.wood);
  for(let z of [.08,.42,.76])m.tube([2.35,.72,z],[2.35,1.04,z],.115,C.cream);
  m.box([-4.86,2.1,-3.35],[.07,1,1.2],accent);
  for(let j=0;j<6;j++)m.box([-4.81,2.1,-3.85+j*.2],[.04,.94,.045],C.cream)
 }else if(home===2){
  solid(m,[3.55,.39,4.95],[1.7,.78,.54],accent);
  for(let i=0;i<6;i++)m.box([2.95+i*.23,.93,4.95],[.18,.3,.23],i%2?C.wood:C.cream);
  for(let i=0;i<7;i++)m.box([-4.85,1.65+i*.12,1],[.05,.05,1.65],i%2?accent:C.cream);
 }
 // Coffee table and tiny cups.
 const tableX=[-1,-2,1.45][home],tableZ=[1,1.65,.36][home];
 solid(m,[tableX,.38,tableZ],[1.1,.12,1.6],C.wood);
 for(let dx of [-.4,.4])for(let dz of [-.6,.6])m.box([tableX+dx,.17,tableZ+dz],[.08,.35,.08],C.wood);
 m.tube([tableX,.45,tableZ],[tableX,.59,tableZ],.08,C.cream);
 // Kitchen counter, sink, backsplash.
 solid(m,[4.4,.45,-4],[1.05,.9,3.2],[.4,.47,.39]);m.box([4.4,.95,-4],[1.15,.12,3.3],[.73,.73,.63]);m.box([4.3,1.02,-4.3],[.74,.02,.65],C.metal);m.tube([4.65,1.02,-4.3],[4.65,1.35,-4.3],.035,C.metal);m.tube([4.65,1.35,-4.3],[4.35,1.35,-4.3],.035,C.metal);
 m.tube([4.4,1.02,-3.3],[4.4,1.3,-3.3],.14,[.22,.38,.25]);m.tube([4.3,1.02,-5],[4.3,1.26,-5],.17,[.58,.61,.57]);m.box([4.3,1.29,-5],[.2,.08,.13],C.dark);
 // Fridge, dining table, mesh food cover.
 solid(m,[-4.25,.9,-5],[1.15,1.8,1.25],[.63,.67,.61]);m.box([-4.25,1.25,-4.35],[1.04,.02,.02],C.dark);m.box([-3.8,1.5,-4.32],[.04,.3,.06],C.dark);
 solid(m,[-1.1,.85,-3.5],[2.3,.13,1.5],C.wood);for(let x of [-2,-.2])for(let z of [-4,-3])m.box([x,.4,z],[.09,.8,.09],C.wood);
 m.sphere([-1,.96,-3.5],[.42,.2,.34],[.63,.36,.26],12,4);m.tube([-1,1.13,-3.5],[-1,1.19,-3.5],.035,C.dark);
 for(let pos of [[-.9,-2.25],[-2.9,-3.3],[.65,-3.5]]){solid(m,[pos[0],.43,pos[1]],[.6,.1,.62],[.66,.65,.47]);for(let a of [-.21,.21])for(let b of [-.21,.21])m.box([pos[0]+a,.2,pos[1]+b],[.05,.42,.05],[.63,.62,.43]);m.box([pos[0],.76,pos[1]+.26],[.6,.56,.06],[.66,.65,.47])}
 // Slippers and shoe cabinet.
 solid(m,[3.9,.32,4.3],[1.45,.64,.55],C.wood);for(let x of [-.8,-.35,.7,1.15]){m.sphere([x,.055,4.35],[.1,.04,.23],x<0?[.59,.31,.3]:[.25,.35,.33],8,4);m.box([x,.11,4.35],[.16,.03,.06],C.cream)}
 // Plastic porch chair.
 solid(m,[-3.8,.5,4.8],[.75,.1,.72],[.6,.65,.58]);m.box([-3.8,.95,5.1],[.75,.85,.08],[.6,.65,.58]);for(let x of [-4.08,-3.52])for(let z of [4.55,5.04])m.box([x,.24,z],[.065,.5,.065],[.57,.61,.53]);
 // Plants along the porch; simple leaf geometry.
 for(let x of [-4.55,4.55]){m.tube([x,0,5.2],[x,.44,5.2],.24,[.48,.28,.18],8,.31);for(let i=0;i<7;i++){let a=i*2.4,tip=[x+Math.cos(a)*.38,.7+i*.08,5.2+Math.sin(a)*.34];m.tube([x,.35,5.2],tip,.018,C.green,4);m.sphere(tip,[.12,.21,.065],[.25,.42,.24],6,4)}}
 // Safe-corner cabinet / gecko gap.
 solid(m,[-4.2,.45,-.6],[1.1,.75,1.1],C.wood);m.box([-4.2,.09,-.6],[1.1,.18,1.1],C.dark);
 // Ceiling fan with blades animated separately.
 m.tube([0,3.72,.5],[0,3.35,.5],.04,C.dark);m.sphere([0,3.35,.5],[.18,.07,.18],C.metal,8,4);
 // Wall lamp housings / frames.
 for(let p of [[4.75,1.8,-4.7],[-4.75,1.6,4.6]]){m.box([p[0],p[1],p[2]],[.15,.44,.35],C.dark);m.box([p[0]+(p[0]>0?-.1:.1),p[1],p[2]],[.04,.29,.24],[1,.86,.5])}
 // Simple warm wall art, switches, and an empty tin.
 m.box([-4.92,2.25,1],[.04,.85,1.2],C.wood);m.box([-4.88,2.25,1],[.02,.71,1.06],[.45,.57,.4]);m.box([1.95,1.2,3.4],[.12,.2,.04],C.cream);
 taman(m,home);return m}
export function gecko(m,p,n,f,time,moving=true,tail=true,scale=.7,reveal=false){let right=V.norm(V.cross(f,n));let gap=n[1]===1?.036:n[1]===-1?(p[2]>3?.046:.124):0;
 if(reveal)gap=.04;else if(n[0])gap=Math.max(0,4.95-Math.abs(p[0]));
 if(n[2])gap=(p[2]<-5||p[2]>12.5)?.092:.121;
 const anchor=V.sub(p,V.mul(n,gap));m.transform=q=>V.add(anchor,V.add(V.mul(right,q[0]*scale),V.add(V.mul(n,q[1]*scale),V.mul(f,q[2]*scale))));m.normalTransform=q=>V.add(V.mul(right,q[0]),V.add(V.mul(n,q[1]),V.mul(f,q[2])));const skin=[.71,.61,.48],light=[.82,.73,.6],spot=[.51,.42,.33];
 // Cross sections follow the hips, narrow neck, cheekbones and pointed snout.
 const profile=[[-.19,.025,.018],[-.135,.055,.031],[-.04,.063,.035],[.082,.051,.03],[.135,.039,.026],[.196,.079,.036],[.25,.068,.03],[.31,.026,.013],[.32,.001,.001]];
 let lastRing;
 for(const [z,w,h] of profile){
  const ring=Array.from({length:10},(_,i)=>[w*Math.cos(i*Math.PI/5),.04+h*Math.sin(i*Math.PI/5),z]);
  if(lastRing)for(let i=0;i<10;i++){
   let j=(i+1)%10;m.quad(lastRing[i],lastRing[j],ring[j],ring[i],i>=5?light:skin)
  }
  lastRing=ring
 }
 for(let side of [-1,1]){
  let x=side*.059;
  m.sphere([x,.061,.235],[.019,.018,.022],[.77,.62,.34],8,4);
  m.sphere([x+side*.009,.07,.245],[.008,.013,.01],[.09,.07,.05],6,4);
  for(let end of [-1,1]){
   const phase=time*15+side*end*1.57,step=moving?Math.sin(phase)*.038:0;
   let a=[side*.038,.04,end*.112],b=[side*.112,.031,end*.071+step*.4],c=[side*.157,.012,end*.148+step];
   m.tube(a,b,.019,skin,5,.014);m.tube(b,c,.014,skin,5,.008);
   for(let toe=-2;toe<=2;toe++){
    let angle=toe*.49+end*.36,tip=[c[0]+side*.043*Math.cos(angle),.005,c[2]+.043*Math.sin(angle)];
    m.tube(c,tip,.0035,light,3,.006)
   }
  }
 }
 if(tail){let last=[0,.04,-.177];for(let i=1;i<=9;i++){
  let u=i/9,next=[Math.sin(time*(moving?5:1.5)-u*4)*u*(moving?.055:.026),.04-.03*u,-.177-u*.49];
  m.tube(last,next,.028*(1-(i-1)/9),i%3===0?spot:skin,6,.028*(1-u)+.001);last=next
 }}
 for(let i=0;i<9;i++){let x=Math.sin(i*2.4)*.023,z=-.13+i*.028;m.sphere([x,.069+.005*Math.cos((z+.04)*16)-Math.abs(x)*.15,z],[.007,.002,.01],spot,5,3)}
 m.transform=null;m.normalTransform=null}
export function human(m,person,time,alert=false){let p=person.pos;let bob=Math.sin(time*.9+p[0])*.009,skin=person.skin,shirt=person.shirt,hair=person.hair,base=p[1];m.transform=q=>[q[0]+p[0],q[1]+base+bob,q[2]+p[2]];
 m.tube([-.13,.12,0],[-.13,.76,0],.095,[.21,.25,.22],7);m.tube([.13,.12,0],[.13,.76,0],.095,[.21,.25,.22],7);m.sphere([-.13,.08,-.055],[.12,.055,.2],[.15,.19,.16],7,4);m.sphere([.13,.08,-.055],[.12,.055,.2],[.15,.19,.16],7,4);
 m.tube([0,.7,0],[0,1.26,0],.23,shirt,8,.27);m.tube([0,1.2,0],[0,1.4,0],.09,skin,7);if(person.hijab)m.sphere([0,1.49,.035],[.21,.31,.19],hair,9,6);
 m.sphere([0,1.54,-.015],[.17,.21,.16],skin,10,6);if(!person.hijab){m.sphere([0,1.68,.025],[.18,.095,.16],hair,10,4);m.box([0,1.57,.12],[.3,.2,.07],hair)}
 m.sphere([0,1.54,-.172],[.035,.045,.035],skin,6,4);for(let x of [-.064,.064])m.sphere([x,1.58,-.155],[.017,.013,.01],[.07,.075,.06],6,3);
 let sway=Math.sin(time*2+person.pos[0])*.07;for(let s of [-1,1]){let a=[s*.25,1.18,0],b=[s*.34,.95,-.07],c=alert&&s===1?[.38,1.52,-.28]:[s*.25,.93+sway,-.3];m.tube(a,b,.068,shirt,6);m.tube(b,c,.052,skin,6);m.sphere(c,[.055,.065,.04],skin,6,4);if(alert&&s===1)m.sphere([.38,1.6,-.28],[.1,.16,.035],[.3,.41,.31],8,4)}
 m.transform=null}
export const LIGHTS=[[4.72,1.8,-4.7],[-4.72,1.6,4.6]];
export function insects(m,time,light,low,skip=-1,center=LIGHTS[light]){let count=low?16:25;let positions=[];for(let i=0;i<count;i++){if(i===skip)continue;let a=time*(.8+i%3*.18)+i*2.4,r=.28+(i%5)*.11,p=[center[0]+Math.cos(a)*r,center[1]+Math.sin(a*1.7+i)*.48,center[2]+Math.sin(a)*r];p[0]=Math.max(-4.85,Math.min(4.85,p[0]));positions.push(p);let col=[.89,.81,.53];m.tube(V.add(p,[0,0,-.025]),V.add(p,[0,0,.025]),.008,[.32,.26,.16],4);let wing=.045+Math.sin(time*32+i)*.012;m.quad(V.add(p,[-wing,0,-.04]),V.add(p,[wing,0,-.04]),V.add(p,[.02,.009,.035]),V.add(p,[-.02,.009,.035]),col)}return positions}

// Static details share the existing house buffer and add no extra draw calls.
function taman(m,home){
 const red=[.83,.16,.1],cream=[1,.87,.63],green=[.16,.49,.24],teal=[.06,.38,.38],yellow=[.98,.71,.14],steel=[.49,.58,.59];
 const box=(x,y,z,w,h,d,c)=>m.box([x,y,z],[w,h,d],c);
 // Roadside gerai across the monsoon drain, with a striped canopy and air balang.
 for(const x of [-1.85,1.85])for(const z of [15.4,17.5])box(x,1.2,z,.06,2.4,.06,steel);
 for(let i=0;i<12;i++){
  const x=-1.98+i*.36,c=i%2?cream:[red,teal,green][home];
  box(x,2.46,16.4,.36,.12,2.9,c);box(x,2.3,15,.36,.25,.07,c)
 }
 box(0,.5,16,3.45,1,.82,teal);box(0,1,16,3.6,.1,.93,steel);
 for(let i=0;i<3;i++){
  let x=.48+i*.45;
  m.tube([x,1.06,16],[x,1.61,16],.18,[red,green,yellow][i],8,.2);
  m.tube([x,1.61,16],[x,1.66,16],.22,cream,8);
  box(x,1.19,15.78,.055,.06,.14,steel)
 }
 for(let i=0;i<5;i++)m.tube([-1.4+i*.32,1.06,16],[-1.4+i*.32,1.33,16],.21,green,4,.02);
 for(const x of [-2.5,2.6,3.9]){
  box(x,.43,15.2,.48,.08,.48,red);
  for(const a of [-.18,.18])for(const b of [-.18,.18])box(x+a,.21,15.2+b,.06,.42,.06,red)
 }
 box(0,-.055,13.35,10,.08,.51,[.07,.11,.12]);
 for(let i=-12;i<=12;i++)box(i*.4,-.01,13.35,.055,.06,.58,steel);
 // House number plates, drawn as seven-segment enamel digits.
 box(-2.4,1.6,6.19,.81,.56,.06,teal);
 const digits={1:[1,2],2:[0,1,6,4,3],4:[5,6,1,2],6:[0,5,6,4,3,2]};
 for(const [i,digit] of [1,2+home*2].entries()){
  for(const j of digits[digit]){
   const [dx,dy]=[[0,2],[1,1],[1,-1],[0,-2],[-1,-1],[-1,1],[0,0]][j];
   box(-2.57+i*.34+dx*.1,1.6+dy*.1,6.23,dx?.035:.2,dx?.2:.035,.02,cream)
  }
 }
 // A different food and entryway detail at each home.
 if(home===0){
  for(let i=0;i<3;i++){
   const x=-4.52+i*.16;
   m.tube([x,1.18,8],[x,1.6,8],.016,green,4);
   m.sphere([x,1.61,8],[.09,.09,.09],yellow,6,4)
  }
  for(let i=0;i<4;i++)box(-1.16+i*.11,.49,.6,.1,.09,.19,i%2?yellow:green)
 }else if(home===1){
  for(let i=0;i<5;i++){
   let x=-1.2+i*.6,y=2.92+Math.abs(i-2)*.09;
   box(x,3.3,6.3,.018,.66,.02,cream);
   m.tube([x,y-.17,6.3],[x,y,6.3],.01,green,4,.15);
   m.tube([x,y,6.3],[x,y+.17,6.3],.15,yellow,4,.01);
   for(let a of [-1,1])box(x+a*.036,y-.24,6.3,.044,.22,.02,green)
  }
  for(let i=0;i<3;i++)m.tube([-2.25+i*.23,.45,1.23],[-2.25+i*.23,.67,1.23],.15,green,4,.01)
 }else{
  for(let i=0;i<18;i++)m.sphere([-1.62+i*.19,2.81+.17*Math.cos(i*Math.PI/4),6.24],[.102,.104,.095],i%3?yellow:red,6,3);
  box(1.25,.46,-.09,.62,.025,.46,green);
  for(let i=0;i<4;i++)m.tube([1.25,.48+i*.026,-.09],[1.25,.504+i*.026,-.09],.19,cream,9)
 }
}
