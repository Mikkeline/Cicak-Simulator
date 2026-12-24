// Logic tests with mocked DOM/WebGL. These do not substitute for visual browser QA.
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
let buffers=0;
const gl=new Proxy({getShaderParameter:()=>true,getProgramParameter:()=>true,getAttribLocation:()=>0,getUniformLocation:()=>({}),createShader:()=>({}),createProgram:()=>({}),createBuffer:()=>({}),bufferData:(_,data)=>{assert.ok([...data].every(Number.isFinite));buffers++}}, {get:(t,k)=>k in t?t[k]:k.toUpperCase()===k?1:()=>{}});
class Element{constructor(){this.children=[];this.style={setProperty(k,v){this[k]=v}};this.classList={add(){},remove(){},toggle(){}};this.dataset={};this.clientWidth=1280;this.clientHeight=720;this.width=1280;this.height=720;this.textContent='';this.value='';this.type=''}append(...x){this.children.push(...x)}replaceChildren(...x){this.children=x}setPointerCapture(){}getBoundingClientRect(){return {left:0,top:0,width:120,height:120}}
addEventListener(name,fn){(this.handlers??={})[name]=fn}
getContext(type){return type==='2d'?new Proxy({},{get:()=>()=>{}}):gl}}
const elements=new Map();const document={documentElement:{},querySelector(s){if(!elements.has(s))elements.set(s,new Element());return elements.get(s)},querySelectorAll(){return[]},createElement(){return new Element()},createTextNode(text){return text},addEventListener(){}};
const store=new Map();let playing;
class FakeAudio{constructor(src){this.src=src;playing=this}play(){return Promise.resolve()}pause(){this.paused=true}removeAttribute(){}}
const context={Audio:FakeAudio,URL:{createObjectURL:f=>f.name,revokeObjectURL(){}},document,window:{addEventListener(){}},console,devicePixelRatio:1,localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},requestAnimationFrame(){},setTimeout(){},confirm:()=>true};
let spoken=[];
const speechSynthesis={getVoices:()=>['zh-CN','zh-MY','zh-HK','en-GB','ms-MY','ta-MY'].map(lang=>({lang,name:lang})),cancel(){},speak:u=>spoken.push(u),addEventListener(){}};
context.speechSynthesis=context.window.speechSynthesis=speechSynthesis;
context.SpeechSynthesisUtterance=class{constructor(text){this.text=text}};
const source=['engine','data','scene','porch','levels','game'].map(name=>readFileSync(`dist/${name}.js`,'utf8').replace(/^import .*?;\s*$/gm,'').replace(/^export /gm,'')).join('\n');
vm.createContext(context);vm.runInContext(source+`\n globalThis.test={beginRound,clearRound,arcade,pals,roam,residents,followers,get:()=>({p,n,tail,screen,state,first,light,home,locals,round,trail,yaw,vp:renderer.vp,eye:cameraEye,obs:obstacles.length}),visit,position:(a,b)=>{p=a;n=b;carry=partition=null},hold:k=>keys.add(k),release:()=>keys.clear(),turn:a=>yaw=a,move:surfaceMove,start,render:(x=1)=>render(x,.016),tick:(d)=>update(d),catch:catchBug,open:openDialogue,close:closeDialogue,people:PEOPLE,settings,stories:STORIES,journal:renderJournal,interact,chirp,drop:dropTail,respawn,next:nextLevel,enterLevel,cases,progress,showLevels,blocked,action,targets,ui:updateText};`,context);
const g=context.test;
g.start();assert.equal(g.get().screen,'play');
g.render();assert.ok(buffers>=3);
g.position([0,.04,-5.84],[0,1,0]);g.move([0,0,-.1]);assert.equal(g.get().n[2],1);
g.move([0,3.7,0]);assert.equal(g.get().n[1],-1);
g.move([0,0,19]);assert.equal(g.get().n[2],-1);
g.move([0,-4,0]);assert.equal(g.get().n[1],1);
g.position([-3,.04,1],[0,1,0]);g.move([-.4,0,0]);assert.equal(g.get().p[0],-3);
g.position([-3,.04,-1.2],[0,1,0]);g.move([0,0,-.5]);assert.equal(g.get().n[2],1);g.action('f');assert.equal(g.get().n[1],1);
for(const z of [-1.5,3.5,6])for(const side of [-1,1]){
 g.position([3,.04,z+.35*side],[0,1,0]);g.turn(0);g.hold(side>0?'w':'s');
 for(let frame=0;frame<30;frame++)g.tick(.016);
 assert.equal(g.get().n[2],side);assert.ok(g.get().p[1]>.35);g.release();g.tick(.016);
 g.hold('s');for(let frame=0;frame<60;frame++)g.tick(.016);g.release();g.tick(.016);
 assert.equal(g.get().n[1],1);assert.ok((g.get().p[2]-z)*side>.2);
}
g.position([3.3,.04,-4], [0,1,0]);g.action('f');assert.equal(g.get().n[0],-1);g.action('f');assert.equal(g.get().n[1],1);assert.ok(g.get().p[0]<3.74);

// Hold down through landing, including at furniture and after camera rotation.
for(const [pos,normal] of [[[0,1,12.86],[0,0,-1]],[[0,1,-5.86],[0,0,1]],[[4.86,1,-4],[-1,0,0]],[[-4.86,1,1],[1,0,0]]]){
 g.position(pos,normal);g.turn(0);g.hold('s');
 for(let frame=0;frame<100;frame++)g.tick(.016);
 g.release();assert.equal(g.get().n[1],1,'floor after descent from '+pos);assert.equal(g.get().p[1],.04);
 g.position(pos,normal);g.turn(Math.PI/2);g.hold('arrowdown');
 for(let frame=0;frame<100;frame++)g.tick(.016);
 g.release();assert.equal(g.get().n[1],1,'rotated wall controls');
}
// Go around either jamb without dropping from the wall, both directions.
for(const z of [-1.5,3.5,6])for(const face of [-1,1])for(const side of [-1,1]){
 g.position([side*3,.04,z+.35*face],[0,1,0]);g.move([0,0,-face*.18]);g.move([0,1.3,0]);
 g.hold(side*face>0?'a':'d');
 for(let frame=0;frame<122;frame++){g.tick(.016);assert.equal(g.get().n[1],0);assert.ok(g.get().p[1]>1)}
 g.release();g.tick(.016);assert.equal(g.get().n[2],-face);assert.ok((g.get().p[2]-z)*face<0);
}
g.position([4.86,1,0],[-1,0,0]);g.hold('a');
for(let frame=0;frame<460;frame++){g.tick(.016);assert.equal(g.get().n[1],0)}
g.release();g.tick(.016);assert.ok(g.get().p[2]<-1.7,'continuous side wall to kitchen');
g.action('c');assert.equal(g.get().first,true);g.render();g.action('c');assert.equal(g.get().first,false);
g.position([4.72,1.8,-4.7],[-1,0,0]);g.render();for(let i=0;i<5;i++){g.tick(.6);g.render();g.catch()}assert.equal(g.get().state.caught,5);
g.settings.ui='en';g.settings.sub='zh';g.ui();const aina=g.people.find(x=>x.id==='aina');g.open(aina);assert.equal(elements.get('#translation').textContent,g.stories[0].lines.aina.zh);assert.equal(elements.get('#spoken').textContent,g.stories[0].lines.aina.ms);g.close(false);assert.equal(g.get().state.clues.length,0);
for(const person of g.people.filter(x=>g.stories[0].key.includes(x.id))){g.open(person);g.close(true)}assert.equal(g.get().state.clues.length,3);g.journal();assert.equal(elements.get('#deduction').children.length,1);
 for(const item of g.cases[0]){
  g.visit(item.home);g.position(item.p.slice(),item.action==='wall'?[1,0,0]:[0,1,0]);g.interact()
 }
 g.visit(0);g.journal();const deduction=elements.get('#deduction');deduction.children[1+g.stories[0].correct].onclick();assert.equal(g.get().state.solved,true);
g.drop();assert.equal(g.get().tail,false);assert.equal(g.get().p[0],-4.78);g.tick(181);assert.equal(g.get().tail,true);
g.next();assert.equal(g.get().state.level,1);assert.equal(g.get().state.caught,0);assert.equal(g.get().state.clues.length,0);assert.equal(g.get().state.solved,false);assert.ok(g.get().state.collection.includes(0));
g.position([1.9,.04,3.35],[0,1,0]);let before=g.get().light;g.interact();assert.notEqual(g.get().light,before);
g.position([.9,.04,-2.15],[0,1,0]);assert.equal(g.targets().kind,'tin');g.interact();
g.position(g.pals[0].p.slice(),[1,0,0]);assert.equal(g.targets().kind,'friend');g.interact();
for(const lang of ['zh','en','ms','ta']){g.settings.ui=lang;g.ui();assert.ok(elements.get('#voiceNote').textContent.length>10)}
g.action('escape');assert.equal(g.get().screen,'pause');g.action('escape');assert.equal(g.get().screen,'play');
assert.ok(store.size>0);
elements.get('#voiceFiles').onchange({target:{files:[{name:'music-31s-945f119d0d25.wav',size:5952044}]}});
g.open(g.people[0]);assert.equal(playing,undefined);g.close(false);
g.chirp();assert.equal(playing.currentTime,27);
elements.get('#voiceFiles').onchange({target:{files:[{name:'ravi-6.mp3',size:4291}]}});
g.open(g.people[2]);assert.equal(playing.src,'ravi-6.mp3');g.close(false);assert.ok(playing.paused);
const clues=g.get().state.clues.length;
for(let i of [0,1,2,0]){
 g.visit(i);assert.equal(g.get().home,i);assert.equal(g.get().state.clues.length,clues);
 assert.equal(g.get().locals[0].id,['mei','aina','ravi'][i]);
 g.hold('w');for(let j=0;j<405;j++)g.tick(.016);g.release();g.tick(.016);
 assert.ok(g.get().p[2]<4.6);assert.equal(g.get().n[1],1);
 g.position([0,.04,12],[0,1,0]);g.interact();assert.equal(g.get().screen,'street');g.action('escape');
}
for(let surface of [[1,0,0],[0,1,0],[0,-1,0]]){
 g.position([0,1.6,0],surface);
 const eyes=[];
 for(let angle of [0,Math.PI/2,Math.PI,Math.PI*1.5]){
  g.turn(angle);g.render();eyes.push(g.get().eye.map(v=>v.toFixed(3)).join(','))
 }
 assert.equal(new Set(eyes).size,4)
}
console.log('PASS: three house entrances, camera angles, door frames in twelve directions, continuous traverse, imported clip selection and interruption with mock audio');
console.log('PASS: finite render buffers, floor/wall/ceiling transitions, furniture/partition collision, both camera modes, bug catches, independent original/subtitle languages, clue collection, deduction, tail escape/regrowth, next-level reset, lamp/tin/friend interactions, four UI languages, pause/resume, persistence.');
console.log('NOT VERIFIED: real GPU output, device frame rate, touch behavior, device voices, deployed hosting.');

const oldNight=g.get().state.level;
g.settings.voice=true;
for(const [i,episode] of g.stories.entries()){
 const state=g.get().state;
 state.level=i;state.collection=[i];state.solved=true;
 for(const sub of ['zh','en','ms','ta']){
  g.settings.sub=sub;g.journal();
  const thread=elements.get('#chatArchive').children[1];
  assert.ok(thread.open&&thread.children.length>=4);
  for(const item of thread.children.slice(1))assert.ok(item.children.at(-1).length);
  for(const person of g.people)assert.ok(episode.lines[person.id][sub]);
 }
}
g.get().state.level=0;
for(const person of g.people){
 g.open(person);assert.equal(spoken.at(-1).lang,person.lang);
 const before=spoken.length;
 elements.get('#replaySlot').children[0].onclick({stopPropagation(){}});
 assert.equal(spoken.length,before+1);g.close(false)
}
g.get().state.level=oldNight;
console.log('PASS: six chat reveals, four subtitle languages, original-language speech selection and replay with mock voices');
// Exercise free roaming on all three actual collision maps, including pauses.
let seed=72;
const random=()=>((seed=seed*16807%2147483647)/2147483647);
for(let id=0;id<3;id++){
 g.visit(id);
 const group=g.pals.filter(b=>b.home===id).map(b=>({...b,p:b.origin.slice()}));
 assert.equal(group.length,5);
 for(let j=0;j<900;j++){
  g.roam(group,.04,[10,0,0],g.blocked,g.get().locals,random);
  for(const b of group){
   if(b.floor)assert.ok(!g.blocked(b.p[0],b.p[2]),b.name);
   else assert.equal(b.p[0],b.origin[0]);
   if(b.moving)b.walked=true;else if(b.walked)b.paused=true;
  }
 }
 for(const b of group)assert.ok(b.walked&&b.paused,b.name);
 const near=group[0].p.slice();g.roam(group,.04,near,g.blocked,[],random);
 assert.deepEqual([...group[0].p],[...near])
}
// Isolate recruitment from overlapping investigation targets.
const pendingFinds=g.get().state.finds;
g.get().state.finds=[0,1,2];
for(const b of g.pals){
 if(g.get().state.pals.includes(b.name))continue;
 g.visit(b.home);g.position(b.p.slice(),b.n.slice());
 assert.equal(g.targets()?.buddy?.name,b.name);g.interact()
}
g.get().state.finds=pendingFinds;assert.equal(g.get().state.pals.length,15);assert.equal(g.followers().length,4);
g.visit(0);g.hold('w');for(let i=0;i<208;i++)g.tick(.02);g.release();g.render();
assert.ok(g.get().trail.length>=49);
g.get().state.caught=0;g.get().state.solved=false;
g.position([4.72,1.8,-4.7],[-1,0,0]);g.render();g.tick(.1);assert.equal(g.get().state.caught,1);
const episode=()=>JSON.stringify({...g.get().state,records:null});
const snapshot=episode();
g.arcade();g.beginRound('relay');g.hold('d');
for(let i=0;i<460&&g.get().round.count<5;i++){
 g.tick(.02);
 if(i%8===0){g.render();assert.ok(g.get().vp[5]>0);assert.equal(g.get().vp[4],0)}
}
g.release();assert.equal(g.get().round.count,5);g.action('f');g.tick(.02);
assert.equal(g.get().round.count,6);
g.hold('s');g.hold('d');for(let i=0;i<80&&g.get().screen==="play";i++)g.tick(.02);g.release();
g.hold('d');for(let i=0;i<50&&g.get().screen==='play';i++)g.tick(.02);g.release();
assert.equal(g.get().screen,'result');assert.equal(g.get().round.count,7);
g.beginRound('hunt');
for(let i=0;i<12;i++){
 const [x,,z]=g.get().round.target;g.position([x,.04,z],[0,1,0]);g.tick(.62);g.render();g.catch()
}
assert.equal(g.get().screen,'result');assert.equal(g.get().round.count,12);
g.beginRound('oyen');g.tick(2.7);g.render();assert.equal(g.get().round.phase,'warn');
g.chirp();g.tick(.36);assert.equal(g.get().round.phase,'stalk');
g.tick(2);g.tick(1.2);g.tick(.36);assert.equal(g.get().p[0],-4.25);
for(let i=0;i<6;i++){g.position(g.get().round.target.slice(),[0,1,0]);g.tick(.02);g.render()}
assert.equal(g.get().screen,'result');assert.equal(g.get().round.count,6);
g.beginRound('duo');
const duo=g.get().round,grey=duo.partner;
g.tick(1.61);g.render();assert.equal(duo.phase,'warn');assert.equal(grey.phase,'stalk');
g.chirp();g.tick(.36);g.tick(.8);g.render();assert.equal(grey.phase,'warn');
assert.ok(Math.abs(Math.hypot(grey.aim[0],grey.aim[2]-11)-1.65)<.01);
g.chirp();assert.equal(grey.phase,'warn');
g.position([grey.aim[0]+.55,.04,grey.aim[2]+.28],[0,1,0]);g.tick(.97);g.tick(.35);assert.equal(g.get().p[0],-4.25);
const afterClaw=duo.left;duo.aim=g.get().p.slice();duo.phase='pounce';duo.wait=.01;duo.from=duo.cat.slice();
g.tick(.02);assert.ok(duo.left>afterClaw-.03);
for(let i=0;i<6;i++){g.position(duo.target.slice(),[0,1,0]);g.tick(.02)}
const wait=grey.wait;g.tick(.1);assert.ok(wait-grey.wait>.11);
for(let i=6;i<9;i++){g.position(duo.target.slice(),[0,1,0]);g.tick(.02)}
assert.equal(g.get().screen,'result');assert.equal(duo.count,9);
elements.get('#retry').onclick();assert.equal(g.get().round.partner.phase,'stalk');assert.equal(g.get().round.count,0);
console.log('PASS: duo intercept, shared chirp cooldown, respawn protection, final sprint and retry');
g.beginRound('hunt');g.tick(51);assert.equal(g.get().screen,'result');g.clearRound();
assert.equal(episode(),snapshot);
g.start();
for(const fp of [false,true]){
 if(g.get().first!==fp)g.action('c');
 for(const angle of [0,1.13,-2.5,Math.PI]){
  g.turn(angle);g.position([0,.04,-5.84],[0,1,0]);
  for(const step of [[0,0,-.1],[0,3.7,0],[0,0,19],[0,-4,0]]){
   g.move(step);g.render();const {vp,yaw}=g.get();
   assert.equal(yaw,angle);assert.equal(Math.abs(vp[4]),0);assert.ok(vp[5]>0)
  }
 }
}
console.log('PASS: both upright cameras, 15 recruits, trail and auto-catch, all three challenges, timeout, episode isolation');
// Find a reachable inspection spot instead of putting the player inside furniture.
g.showLevels();assert.equal(elements.get('#levelGrid').children.length,6);
g.get().state.slots={};g.get().state.solved=true;
for(let index=0;index<6;index++){
 g.enterLevel(index);
 assert.equal(g.progress().percent,0);
 for(const item of g.cases[index]){
  g.visit(item.home);
  const [x,y,z]=item.p;let reached=false;
  if(item.action==='wall'){
   g.position([Math.sign(x)*4.86,y,z],[-Math.sign(x),0,0]);reached=g.targets()?.item===item
  }else{
   for(let i=0;i<32&&!reached;i++){
    const a=i*Math.PI/16,X=x+.84*Math.cos(a),Z=z+.84*Math.sin(a);
    if(Math.abs(X)>4.85||g.blocked(X,Z))continue;
    g.position([X,.04,Z],[0,1,0]);reached=g.targets()?.item===item
   }
  }
  assert.ok(reached,item.name.en);g.render();
  if(item.action==='chirp')g.chirp();else g.interact()
 }
 assert.equal(g.progress().percent,50);
 if(index===0){g.enterLevel(2);g.enterLevel(0);assert.equal(g.progress().percent,50)}
 const st=g.stories[index];
 for(const id of st.key.slice(0,2)){g.open(g.people.find(b=>b.id===id));g.close(true)}
 assert.equal(g.progress().percent,83);
 g.journal();elements.get('#deduction').children[1+st.correct].onclick();
 assert.equal(g.progress().percent,100);assert.equal(g.get().state.caught,0);
 elements.get('#journalClose').onclick();assert.equal(g.get().screen,'ending')
}
g.next();assert.equal(g.get().screen,'levels');
console.log('PASS: 18 evidence interactions, 50/50 scoring, switching levels, all six endings without bug quota');
const oldRecords={...g.get().state.records};
for(const tier of [0,1,2]){
 g.arcade();elements.get('#difficulty').children[tier].onclick();
 for(const mode of ['hunt','relay','oyen','duo','mothHunt','wallTrail','nestGuard']){
  g.beginRound(mode);const a=g.get().round;
  assert.equal(a.rule.tier,tier);
  assert.equal(a.rule.key,tier===1?mode:mode+'-'+tier);
  if(!a.rule.mini){g.tick(a.left+1);assert.equal(g.get().screen,'result');continue}
  g.action('escape');assert.equal(g.get().screen,'pause');g.action('escape');
  if(mode==='mothHunt'){const old=a.left;g.action(' ');assert.equal(a.left,old-2)}
  if(mode==='nestGuard'){assert.notEqual(a.ant,4);g.tick(1.6/a.rule.speed);assert.equal(a.chain,0);assert.ok(a.left<a.rule.seconds-1.6/a.rule.speed-1.9);g.tick(.22);const old=a.left;a.buttons[(a.ant+1)%9].onclick();assert.equal(a.left,old-2)}
  for(let j=0;j<a.rule.goal;j++){
   if(mode==='mothHunt'){
    for(let f=0;f<120&&(a.cool>0||Math.abs(a.cursor-a.center)>a.width/2);f++)g.tick(.02);
    g.action(' ')
   }else if(mode==='wallTrail'){
    assert.ok(a.show);assert.ok(a.order.slice(1).every((v,i)=>[1,2].includes(v^a.order[i])));a.buttons[a.order[0]].onclick();assert.equal(a.index,0);
    g.tick(.4+a.beat*a.order.length);
    for(const i of a.order.slice())g.action(String(i+1))
   }else{g.tick(.22);a.buttons[a.ant].onclick()}
   assert.equal(a.count,j+1)
  }
  assert.equal(g.get().screen,'result');assert.ok(g.get().state.records[a.rule.key]>0);
  elements.get('#retry').onclick();assert.equal(g.get().round.rule.tier,tier);assert.equal(g.get().round.count,0)
 }
}
g.arcade();elements.get('#difficulty').children[1].onclick();
assert.ok(g.get().state.records.hunt>=oldRecords.hunt);
console.log('PASS: seven challenges across three difficulty tiers, penalties, memory input lock, retry and records');

const crew=[...g.get().state.pals];
g.enterLevel(3);assert.equal(g.progress().percent,0);assert.deepEqual([...g.get().state.pals],crew);assert.equal(g.get().state.collection.length,6);
context.window.matchMedia=()=>({matches:true});
g.beginRound('duo');
const finger=(selector,name,id,x,y)=>elements.get(selector).handlers[name]({pointerId:id,clientX:x,clientY:y,pointerType:'touch',preventDefault(){}});
const padEvent=(name,x,y)=>finger('#movePad',name,7,x,y);
const distanceFrom=origin=>Math.hypot(...g.get().p.map((v,i)=>v-origin[i]));
const spawn=g.get().p.slice();
padEvent('pointerdown',61,60);g.tick(.1);assert.equal(distanceFrom(spawn),0);
padEvent('pointermove',60,44);g.tick(.1);assert.ok(distanceFrom(spawn)>.06&&distanceFrom(spawn)<.14);
const slowEnd=g.get().p.slice();
padEvent('pointermove',105,15);g.tick(.1);
assert.ok(Math.abs(distanceFrom(slowEnd)-.21)<.001);
finger('#world','pointerdown',8,180,150);
finger('#world','pointermove',8,215,155);
assert.ok(g.get().yaw>0);
finger('#movePad','pointerup',8,0,0);
const moving=g.get().p.slice();g.tick(.1);assert.ok(distanceFrom(moving)>.2);
padEvent('pointercancel',0,0);const stop=g.get().p.slice();g.tick(.1);assert.equal(distanceFrom(stop),0);
elements.get('#centerView').onclick();assert.equal(g.get().yaw,0);
padEvent('pointerdown',60,12);g.action('escape');g.action('escape');g.tick(.1);assert.equal(distanceFrom(stop),0);
g.tick(1.1);assert.equal(g.get().round.phase,'warn');
finger('#touchChirp','pointerdown',9,0,0);assert.equal(g.get().round.phase,'pounce');
g.clearRound();delete context.window.matchMedia;
console.log('PASS: simulated dual-touch, dead zone, analog speed, cancellation, pause, recenter and chirp');
let legacy={state:{night:4,edition:2,collection:[0,1],pals:['Kaya'],clues:['mei'],caught:2}};
const legacyContext=vm.createContext({...context,localStorage:{getItem:()=>JSON.stringify(legacy),setItem(){}}});
vm.runInContext(source+'\nglobalThis.migrated=state;',legacyContext);
const migrated=legacyContext.migrated;
assert.equal(migrated.level,4);assert.ok(migrated.slots[1].solved);assert.equal(migrated.pals[0],'Kaya');assert.equal(migrated.clues[0],'mei');
console.log('PASS: legacy save migration, replay retains companions and unlocked chats');
// Load the actual offline bundle with the mock browser. A module import or
// missing bundled dependency should fail here even if the source tests passed.
const standalone=readFileSync('dist/Cicak-Stories.html','utf8');
const bundle=standalone.match(/<script>([\s\S]*?)<\/script>/)[1];
const offline=vm.createContext({...context,localStorage:{getItem(){return null},setItem(){}}});
vm.runInContext(bundle,offline);
elements.get('#arcadeBtn').onclick();
assert.equal(elements.get('#events').children.length,7);
elements.get('#events').children[0].onclick();
assert.ok(elements.get('#raceTime').textContent.includes('50'));
console.log('PASS: offline HTML boot and challenge menu in mock browser');
