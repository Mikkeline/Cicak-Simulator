import {V} from './engine.js';

// All targets are in the car porch. The ceiling course can be run by holding
// right from spawn, then dropping back to the tiles and turning towards the gate.
export const games={
 hunt:{seconds:50,goal:12,points:[[0,.98,9.6],[-3.6,1.05,8],[3.2,1.1,8.6],[0,1.05,11.7]]},
 relay:{seconds:60,goal:7,points:[[2,.05,9.6],[4.81,1.65,9.6],[3.4,3.53,9.6],[0,3.53,9.6],[-3.8,3.53,9.6],[-3.8,.05,9.6],[0,.05,11.9]]},
 mothHunt:{seconds:24,goal:6,mini:true},
 wallTrail:{seconds:48,goal:4,mini:true},
 nestGuard:{seconds:26,goal:10,mini:true},
 duo:{seconds:40,goal:9,points:[[-2,.08,10],[1,.08,7.3],[3.8,.08,10.4],[-1,.08,11.9],[-3.6,.08,8],[2,.08,9.6],[-3.6,.08,11.4],[3,.08,7.5],[0,.08,11.7]]},
 oyen:{seconds:45,goal:6,points:[[-2,.08,10],[1,.08,7.3],[3.8,.08,10.4],[0,.08,12],[-3.6,.08,8],[2,.08,9.6]]}
};
export const pals=[
 {name:'Kaya',home:0,p:[-4.86,.46,2.85],color:[.6,.79,.43]},
 {name:'Milo',home:0,p:[4.86,.72,10.5],color:[.69,.43,.26]},
 {name:'Pandan',home:1,p:[-4.86,.85,8.3],color:[.32,.71,.57]},
 {name:'Teh Tarik',home:1,p:[4.86,.76,2.38],color:[.97,.67,.33]},
 {name:'Susu',home:2,p:[4.86,.65,8.6],color:[.94,.91,.76]},
 {name:'Kopi',home:2,p:[-4.86,1.18,2.68],color:[.48,.37,.32]}
];
for(const [home,names] of [
 [0,['Cendol','Kacang','Lemongrass']],
 [1,['Sambal','Bandung','Gula Melaka']],
 [2,['Murukku','Lassi','Kari']]
]){
 const colors=[[.47,.81,.64],[.76,.56,.39],[.78,.8,.37],[.85,.35,.21],[.91,.58,.6],[.44,.29,.22],[.84,.59,.24],[.9,.85,.61],[.85,.46,.2]];
 names.forEach((name,i)=>pals.push({name,home,p:[[.18,.034,2.28],[1.8,.034,-4.8],[-.7,.034,9.45]][i],floor:true,color:colors[home*3+i]}))
}
for(const [i,b] of pals.entries()){
 b.origin=b.p.slice();b.n=b.floor?[0,1,0]:[-Math.sign(b.p[0]),0,0];
 b.f=b.floor?[0,0,-1]:[0,1,0];b.speed=.48+.12*(i%5);
 b.rest=.15+i%4*.14;b.left=0;b.step=i;b.moving=false;
}
// A short straight dash followed by a pause. Test every step against the
// existing house colliders, so a new target never teleports through a wall.
export function roam(buddies,dt,player,blocked,people,random=Math.random){
 for(const b of buddies){
  b.moving=false;
  const d=Math.hypot(...V.sub(b.p,player));
  if(d<1.22)continue;
  if(b.rest>0){b.rest-=dt;continue}
  if(b.left<=0){
   const angle=random()*Math.PI*2;
   b.f=b.floor?[Math.cos(angle),0,Math.sin(angle)]:[0,Math.cos(angle),Math.sin(angle)];
   b.left=.45+random()*1.8
  }
  const step=Math.min(b.left,b.speed*dt,.06);
  const next=V.add(b.p,V.mul(b.f,step)),[x,y,z]=next;
  const stop=b.floor?
   Math.abs(x)>4.55||z< -5.48||z>11.42||blocked(x,z)||Math.hypot(x-1.9,z-3.35)<1.4||Math.hypot(x-.9,z+2.15)<1.05||people.some(h=>Math.hypot(x-h.pos[0],z-h.pos[2])<.42):
   y<.32||y>1.42||Math.abs(z-b.origin[2])>.95||z< -5.74||
   z>11.45||
   (x<0&&z<2.42&&z>-.48&&y<1.29)||[-1.5,3.5,6].some(w=>Math.abs(z-w)<.38)||(x>0&&z<6&&y>1.03);
  if(stop||buddies.some(o=>o!==b&&V.len(V.sub(o.p,next))<.48)){
   b.rest=.12+random()*.31;b.left=0;continue
  }
  b.p=next;b.left-=step;b.step+=step*1.6;b.moving=true;
  if(b.left<=0)b.rest=.45+random()*2.25
 }
}
export function pet(m,buddy,pose,time){
 const {p,n,f}=pose,r=V.norm(V.cross(f,n)),c=buddy.color;
 const at=(x,y,z)=>V.add(p,V.add(V.mul(n,y),V.add(V.mul(f,z),V.mul(r,x))));
 const walk=pose.moving===false?0:Math.sin(time*13);
 const glance=pose.moving===false?.018*Math.sin(time*2):0;
 const a=at(0,.028,-.08),b=at(0,.032,.07),tip=at(.04*Math.sin(time*6),.014,-.21);
 m.tube(a,b,.029,c,6,.026);m.tube(a,tip,.021,c,5,.01);m.tube(tip,at(.055*Math.sin(time*6-.7),.01,-.32),.01,c,4,.001);
 m.tube(b,at(glance,.028,.15),.046,c,6,.016);
 for(const side of [-1,1]){
  m.sphere(at(side*.031+glance*.6,.054,.102),[.009,.009,.009],[.09,.09,.05],4,3);
  for(const end of [-1,1]){
   const knee=at(side*.06,.036,end*.032);
   m.tube(at(0,.03,end*.05),knee,.011,c,4);
   m.tube(knee,at(side*.08,.008,end*.083+side*end*walk*.015),.009,c,4,.005)
  }
 }
 for(let i=0;i<=buddy.home;i++)m.tube(at(-.019,.053,-i*.026),at(.019,.053,-i*.026),.005,[.24,.23,.19],4)
}
function hoop(m,center,radius,color,axis=1){
 const point=i=>{let a=i*Math.PI/8,q=center.slice();q[(axis+1)%3]+=radius*Math.cos(a);q[(axis+2)%3]+=radius*Math.sin(a);return q};
 for(let i=0;i<16;i++)m.tube(point(i),point(i+1),.026,color,4)
}
export function drawRound(m,round,time){
 const goal=round.target,mode=round.mode,gold=[1,.81,.22];
 hoop(m,goal,.52+.04*Math.sin(time*5),gold,goal[0]>4.7?0:1);
 if(mode==='hunt')m.tube([goal[0],.03,goal[2]],goal,.018,gold,5);
 if(mode!=='oyen'&&mode!=='duo')return;
 const fish=V.add(goal,[0,.12+.04*Math.sin(time*5),0]);
 m.sphere(fish,[.23,.068,.065],[.98,.92,.66],8,4);
 m.tube(V.add(fish,[-.15,0,0]),V.add(fish,[-.3,0,0]),.02,gold,4,.105);
 drawCat(m,round,time);
 if(round.partner)drawCat(m,round.partner,time)
}
function drawCat(m,hunter,time){
 const {cat,aim,phase,intercept}=hunter;
 if(phase==='warn'||phase==='pounce'){
  const color=intercept?[.55,.45,1]:[1,.17,.08];
  hoop(m,aim,.97,color);
  if(intercept)hoop(m,aim,.83,color)
 }
 const f=V.norm(V.sub(aim,cat)),front=V.len(f)>.1?f:[0,0,1],right=V.cross(front,[0,1,0]);
 const at=(x,y,z)=>V.add(cat,V.add([0,y,0],V.add(V.mul(front,z),V.mul(right,x))));
 const fur=intercept?[.46,.51,.62]:[.92,.49,.16],cream=[1,.86,.63],stripe=intercept?[.15,.18,.25]:[.51,.24,.11];
 const y=phase==='warn'?.23:.34;
 m.tube(at(0,y,-.31),at(0,y,.29),.21,fur,9,.19);
 m.sphere(at(0,y+.16,.32),[.255,.23,.25],fur,10,6);
 for(let side of [-1,1]){
  m.tube(at(side*.14,y+.31,.3),at(side*.185,y+.5,.32),.105,fur,4,.012);
  m.sphere(at(side*.09,y+.205,.55),[.026,.042,.026],[.11,.12,.05],6,4);
  m.sphere(at(side*.052,y+.11,.548),[.067,.049,.045],cream,6,4);
  for(let k of [-1,1])m.tube(at(side*.13,y,k*.22),at(side*.13,.045,k*.22+side*k*.06*Math.sin(time*10)),.074,fur,6,.051)
 }
 const bend=at(.13*Math.sin(time*3),.57,-.61);
 m.tube(at(0,y,-.26),bend,.052,fur,6);m.tube(bend,at(.21*Math.sin(time*3),.81,-.58),.046,stripe,6,.03);
 for(let z of [-.16,0,.16])m.tube(at(0,y,z),at(0,y,z+.038),.215,stripe,9)
}
