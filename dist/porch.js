import {V} from './engine.js';

// All targets are in the car porch. The ceiling course can be run by holding
// right from spawn, then dropping back to the tiles and turning towards the gate.
export const games={
 hunt:{seconds:50,goal:12,points:[[0,.98,9.6],[-3.6,1.05,8],[3.2,1.1,8.6],[0,1.05,11.7]]},
 relay:{seconds:60,goal:7,points:[[2,.05,9.6],[4.81,1.65,9.6],[3.4,3.53,9.6],[0,3.53,9.6],[-3.8,3.53,9.6],[-3.8,.05,9.6],[0,.05,11.9]]},
 oyen:{seconds:45,goal:6,points:[[-2,.08,10],[1,.08,7.3],[3.8,.08,10.4],[0,.08,12],[-3.6,.08,8],[2,.08,9.6]]}
};
export const pals=[
 {name:'Kaya',home:0,p:[-4.86,.46,2.85],color:[.6,.79,.43]},
 {name:'Milo',home:0,p:[4.86,.72,10.5],color:[.69,.43,.26]},
 {name:'Pandan',home:1,p:[-4.86,.85,8.3],color:[.32,.71,.57]},
 {name:'Teh Tarik',home:1,p:[4.86,1.36,-4.7],color:[.97,.67,.33]},
 {name:'Susu',home:2,p:[4.86,.65,8.6],color:[.94,.91,.76]},
 {name:'Kopi',home:2,p:[-4.86,1.18,2.45],color:[.48,.37,.32]}
];
export function pet(m,buddy,pose,time){
 const {p,n,f}=pose,r=V.norm(V.cross(f,n)),c=buddy.color;
 const at=(x,y,z)=>V.add(p,V.add(V.mul(n,y),V.add(V.mul(f,z),V.mul(r,x))));
 const a=at(0,.028,-.08),b=at(0,.032,.07),tip=at(.04*Math.sin(time*6),.014,-.21);
 m.tube(a,b,.029,c,6,.026);m.tube(a,tip,.021,c,5,.01);m.tube(tip,at(.055*Math.sin(time*6-.7),.01,-.32),.01,c,4,.001);
 m.tube(b,at(0,.028,.15),.046,c,6,.016);
 for(const side of [-1,1]){
  m.sphere(at(side*.031,.054,.102),[.009,.009,.009],[.09,.09,.05],4,3);
  for(const end of [-1,1]){
   const knee=at(side*.06,.036,end*.032);
   m.tube(at(0,.03,end*.05),knee,.011,c,4);
   m.tube(knee,at(side*.08,.008,end*.083+side*end*Math.sin(time*13)*.015),.009,c,4,.005)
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
 if(mode!=='oyen')return;
 const fish=V.add(goal,[0,.12+.04*Math.sin(time*5),0]);
 m.sphere(fish,[.23,.068,.065],[.98,.92,.66],8,4);
 m.tube(V.add(fish,[-.15,0,0]),V.add(fish,[-.3,0,0]),.02,gold,4,.105);
 const {cat,aim,phase}=round;
 if(phase==='warn')hoop(m,aim,.97,[1,.17,.08]);
 const f=V.norm(V.sub(aim,cat)),front=V.len(f)>.1?f:[0,0,1],right=V.cross(front,[0,1,0]);
 const at=(x,y,z)=>V.add(cat,V.add([0,y,0],V.add(V.mul(front,z),V.mul(right,x))));
 const fur=[.92,.49,.16],cream=[1,.86,.63],stripe=[.51,.24,.11];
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
