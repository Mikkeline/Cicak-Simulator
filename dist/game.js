import {cases,levelText,evidenceMesh} from './levels.js';
import {games,pals,pet,drawRound,roam} from './porch.js';
import {Renderer,Mesh,V,clamp,project} from './engine.js';
import {buildHouse,gecko,human,insects,LIGHTS,obstacles} from './scene.js';
import {UI,PEOPLE,STORIES,CHATS} from './data.js';

Object.assign(UI,levelText);
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const STORE='cicak-stories-v1';let stored={};try{stored=JSON.parse(localStorage.getItem(STORE)||'{}')}catch{}
const settings={ui:'zh',sub:'zh',dual:true,voice:true,sound:true,quality:'low',sensitivity:.7,...stored.settings};
if(!['zh','en','ms','ta'].includes(settings.ui))settings.ui='zh';if(!['zh','en','ms','ta'].includes(settings.sub))settings.sub='zh';
let state={level:0,caught:0,clues:[],solved:false,collection:[],...stored.state};
state.level=stored.state?.level??stored.state?.night??0;
delete state.night;
if(stored.state && !state.edition && (state.level||state.caught||state.clues?.length||state.solved||state.collection?.length)){
 state.level+=3;state.collection=(state.collection||[]).map(i=>i+3)
}
state.edition=2;
state.level=Number.isInteger(state.level)?clamp(state.level,0,STORIES.length-1):0;state.clues=Array.isArray(state.clues)?state.clues.filter(x=>PEOPLE.some(p=>p.id===x)):[];state.collection=Array.isArray(state.collection)?state.collection:[];state.caught=clamp(Number(state.caught)||0,0,999);
let active=false,screen='welcome',returnScreen='welcome',dialogue=null,t=0,last=0,frames=0,fpsElapsed=0,fpsValue=60;
let p=[0,.04,2.6],n=[0,1,0],floorF=[0,0,-1],ceilF=[0,0,1],heading=[0,0,-1],first=false,yaw=0,pitch=.12;
let danger=0,hidden=0,distracted=0,lastCatch=-10,lastChirp=-10,lastTail=-999,tail=true,droppedTail=null,toastUntil=0,tongue=null,moved=false,moveAmount=0,light=0,endingShown=false,currentTarget=null;
let cameraEye=[0,1.5,4.6],cameraTarget=[0,.1,2],keys=new Set(),drag=null,voiceWarned=new Set(),insectPos=[];
let audio=null,rainGain=null,rainNode=null,voices=[],eatenIndex=-1,eatenUntil=0;
const tr=(key,vars={})=>{let s=(UI[key]?.[settings.ui]??key);for(let [k,v] of Object.entries(vars))s=s.replaceAll('{'+k+'}',v);return s};
const txt=(obj,lang=settings.ui)=>obj?.[lang]??obj?.en??'';
const story=()=>STORIES[state.level];
if(!state.slots){
 state.slots={};
 // Older saves kept completed stories as a collection without per-level slots.
 for(const i of state.collection){
  if(Number.isInteger(i)&&STORIES[i]&&i!==state.level)state.slots[i]={solved:true,finds:[0,1,2],clues:STORIES[i].key.slice(),caught:0}
 }
}
state.finds=state.solved?[0,1,2]:state.finds||[];
function stashLevel(){
 state.slots[state.level]={clues:state.clues.slice(),finds:state.finds.slice(),caught:state.caught,solved:state.solved,home:state.home??0};
}
function progress(i=state.level,slot=state){
 const heard=Math.min(2,STORIES[i].key.filter(k=>slot.clues?.includes(k)).length);
 const explored=slot.finds?.length||0,narrative=heard+Number(!!slot.solved);
 return {heard,explored,narrative,percent:Math.round((explored+narrative)*100/6)}
}
function addressHint(item){
 const z=item.p[2],room=levelText.rooms[z< -1.5?0:z<3.5?1:z<6?2:3];
 return '#'+(12+item.home*2)+' '+txt(room)+' · '+txt(item.name)
}
function remaining(id=home){
 return cases[state.level].filter((item,i)=>item.home===id&&!state.finds.includes(i))
}
function collect(item){
 const index=cases[state.level].indexOf(item);
 if(index<0||state.finds.includes(index))return;
 state.finds.push(index);effect('catch');save();updateHud();
 toast('◆ '+txt(item.note,settings.sub),6)
}
function showLevels(){
 if(dialogue)closeDialogue(false);
 stashLevel();active=false;setScreen('levels');
 $('#levelGrid').replaceChildren(...STORIES.map((st,i)=>{
  const slot=state.slots[i]||{},info=progress(i,slot);
  const btn=document.createElement('button'),name=document.createElement('b'),desc=document.createElement('small'),meter=document.createElement('span');
  name.textContent=String(i+1).padStart(2,'0')+'   '+txt(st.title);
  desc.textContent=slot.solved?'✓ '+tr('doneCase')+' · '+tr('reset'):tr('taskMeal')+' '+info.explored+'/3   ·   '+tr('taskClues')+' '+info.narrative+'/3';
  meter.style.width=info.percent+'%';btn.className='caseCard'+(slot.solved?' solved':'');
  btn.append(name,desc,meter);btn.onclick=()=>enterLevel(i);return btn
 }))
}
function enterLevel(i){
 if(dialogue)closeDialogue(false);
 stashLevel();const slot=state.slots[i];state.level=i;
 Object.assign(state,{clues:[],finds:[],caught:0,solved:false,home:cases[i][0].home},slot&&!slot.solved?slot:{});
 endingShown=false;tail=true;light=i%2;active=true;danger=0;hidden=t+3;distracted=0;
 visit(state.home);start()
}
function drawEvidenceList(){
 $('#evidenceList').replaceChildren(...cases[state.level].map((item,i)=>{
  const row=document.createElement('div'),got=state.finds.includes(i);
  row.className='proof'+(got?' found':'');
  row.textContent=(got?'✓ ':'◆ ')+addressHint(item);
  if(got||item.action!=='inspect'){
   const hint=document.createElement('small');
   hint.textContent=got?txt(item.note,settings.sub):tr(item.action==='wall'?'wallFind':'chirpFind');row.append(hint)
  }
  return row
 }))
}

function save(){stashLevel();try{localStorage.setItem(STORE,JSON.stringify({settings,state}))}catch{if(!save.warned){save.warned=true;toast(tr('savedFail'))}}}
function toast(text,seconds=3.5){$('#toast').textContent=text;$('#toast').classList.add('visible');toastUntil=t+seconds}
function updateText(){document.documentElement.lang=({zh:'zh-Hans',en:'en',ms:'ms',ta:'ta'})[settings.ui];all('[data-i]').forEach(el=>{let s=tr(el.dataset.i);if(el.dataset.i==='intro')el.innerHTML=s;else el.textContent=s});$('#voiceNote').textContent=tr('voiceNote');showTakes();$('#uiLanguage').value=settings.ui;$('#subLanguage').value=settings.sub;$('#dualSubs').checked=settings.dual;$('#voiceEnabled').checked=settings.voice;$('#soundEnabled').checked=settings.sound;$('#quality').value=settings.quality;$('#sensitivity').value=settings.sensitivity;updateHud();if(dialogue)renderDialogue();if(screen==='journal')renderJournal()}
function setScreen(s){screen=s;for(let id of ['welcome','settings','pause','journal','ending','street','arcade','result','levels'])$('#'+id).classList.toggle('hidden',id!==s);$('#hud').classList.toggle('hidden',!active);keys.clear();carry=null;drag=null;releasePad();stopVoice();if(s==='settings')loadVoices();if(s==='journal')renderJournal();if(s==='play'&&dialogue)renderDialogue();if(s==='play'&&round)roundHud();updateAudio()}
function updateHud(){$('#crewCount').textContent=tr('squad')+' · '+state.pals.length+'/'+pals.length;$('.edition').textContent='EP. '+String(state.level+1).padStart(2,'0')+' · '+txt(story().title);$('#streetBtn').textContent=homes[home]+' · M';const st=story();$('#dayLabel').textContent=tr('day',{n:state.level+1});$('#missionTitle').textContent=txt(st.title);const {explored,narrative,percent,heard}=progress();
 $('#dayLabel').textContent+=' · '+percent+'%';
 const tasks=[['taskMeal',explored===3,explored+'/3'],['taskClues',narrative===3,narrative+'/3']];
 const next=remaining()[0]||cases[state.level].find((item,i)=>!state.finds.includes(i));
 const witness=st.key.find(k=>!state.clues.includes(k));
 $('#lead').textContent=next?'◆ '+addressHint(next):heard<2?'✧ #'+(12+2*address[witness])+' '+PEOPLE.find(b=>b.id===witness).name:tr(state.solved?'doneCase':'taskSolve');
 $('#tasks').replaceChildren(...tasks.map(([key,complete,count])=>{let d=document.createElement('div');d.className='task'+(complete?' complete':'');let c=document.createElement('span');c.className='check';c.textContent=complete?'✓':'';let text=document.createElement('span');text.textContent=tr(key)+(count?' · '+count:'');d.append(c,text);return d}));$('#mealStat').textContent=tr('meal')+' '+state.caught;$('#tailStat').textContent=tr(tail?'tailReady':'tailGrowing');$('#viewStat').textContent=tr(first?'first':'third');$('#surfaceLabel').textContent=tr(n[1]>.5?'floor':n[1]<-.5?'ceiling':'wall')}

// Original-language speech stays independent of interface/subtitle selection.
const accents={
 mei:['zh-MY','zh-SG','zh-TW','zh-CN'],lin:['zh-CN','zh-SG','zh-TW','zh-MY'],
 aina:['ms-MY','ms'],ravi:['ta-MY','ta-SG','ta-IN'],oliver:['en-GB','en-MY','en-AU']
};
const rates={mei:1.02,aina:1.03,lin:1,ravi:.97,oliver:.96};
settings.cast??={};
const voiceKey=v=>v.voiceURI||v.name+'@'+v.lang;
function ranked(person){
 const tags=accents[person.id].map(x=>x.toLowerCase());
 function score(v){
  const tag=v.lang.replaceAll('_','-').toLowerCase();
  const idx=tags.indexOf(tag);
  return (idx<0?0:80-idx*16)+(/natural|premium|enhanced|neural/i.test(v.name)?14:0)-(/compact|espeak|legacy/i.test(v.name)?12:0)
 }
 return voices.filter(v=>v.lang.slice(0,2).toLowerCase()===person.lang.slice(0,2)&&!/yue|cantonese|zh[-_]hk/i.test(v.lang+' '+v.name)).sort((a,b)=>score(b)-score(a))
}
function chosen(person){
 const choices=ranked(person);
 return choices.find(v=>voiceKey(v)===settings.cast[person.id])||choices[0]
}
function loadVoices(){
 voices=window.speechSynthesis?.getVoices()||[];
 const rows=PEOPLE.map(person=>{
  const line=document.createElement('div'),name=document.createElement('span'),select=document.createElement('select'),play=document.createElement('button');
  line.className='castRow';name.textContent=person.name;
  const choices=ranked(person);
  function option(label,id){const item=document.createElement('option');item.value=id;item.textContent=label;select.append(item)}
  option(choices.length?'Auto · '+choices[0].lang+' · '+choices[0].name:tr('noVoice'),'');
  for(const v of choices)option(v.lang+' · '+v.name,voiceKey(v));
  select.value=choices.some(v=>voiceKey(v)===settings.cast[person.id])?settings.cast[person.id]:'';
  const recorded=!!lineUrl(person.id+'-'+story().clip)||(story().clip<=3&&recordings.has(person.id));
  select.disabled=!choices.length;play.disabled=!recorded&&!choices.length;
  if(recorded){
   select.children[0].textContent=tr('recorded');select.value='';select.disabled=true
  }play.textContent='▶';play.title=person.name;
  select.onchange=()=>{settings.cast[person.id]=select.value;save();stopVoice();readLine(person,original(person))};
  play.onclick=()=>speak(person,original(person),story().clip-1,true);
  line.append(name,select,play);return line
 });
 $('#cast').replaceChildren(...rows)
}
let speechTurn=0;
function readLine(person,text){
 const voice=chosen(person);
 if(!voice){toast(tr('noVoice'));return}
 const token=speechTurn;
 // Keep code-switching in captions. Give speech engines pronounceable words.
 const spoken=person.id==='mei'?text.replace(/Uncle/g,'安哥').replace(/park/g,'泊车').replace(/「|」/g,''):text;
 const bits=spoken.match(/[^。！？.!?]+[。！？.!?]*/gu)||[text];
 function play(i){
  if(token!==speechTurn||i>=bits.length)return;
  const part=bits[i].trim();if(!part)return play(i+1);
  const u=new SpeechSynthesisUtterance(part);u.voice=voice;u.lang=voice.lang;
  const punchline=i===bits.length-1&&i>0;
  u.rate=rates[person.id]*(punchline?.94:1);
  u.pitch=/[？?]$/.test(part)?1.04:1;u.volume=.95;
  u.onend=()=>{if(i+1<bits.length)setTimeout(()=>play(i+1),/[？?！!]$/.test(part)?230:(i+2===bits.length?180:110))};
  u.onerror=()=>{if(token===speechTurn)toast(tr('noVoice'))};
  window.speechSynthesis.speak(u)
 }
 play(0)
}

// Timings in the five original voice recordings, in character order.
const voiceTakes=[{"name":"music-31s-945f119d0d25.wav","bytes":5952044,"seconds":[9,9,9,4]},{"name":"music-25s-213d98ebb1ea.wav","bytes":4800044,"seconds":[9,8,8]},{"name":"music-29s-41c0fe82e73a.wav","bytes":5568044,"seconds":[9,10,10]},{"name":"music-25s-7796b057395c.wav","bytes":4800044,"seconds":[8,9,8]},{"name":"music-34s-b4b9dfff7bb6.wav","bytes":6528044,"seconds":[10,12,12]}];
const recordings=new Map(),lineAudio=new Map(),hostedAudio=new Set();
if(typeof location!=='undefined'&&/^https?:$/.test(location.protocol)){
 fetch('./audio/manifest.json').then(r=>r.ok?r.json():[]).then(files=>{
  for(const file of files)if(/^(mei|ravi|lin|aina|oliver)-[1-7]\.(mp3|wav|m4a|ogg)$/i.test(file))hostedAudio.add(file);
  showTakes()
 }).catch(()=>{})
}
function lineUrl(key){
 if(lineAudio.has(key))return lineAudio.get(key);
 const file=[...hostedAudio].find(f=>f.startsWith(key+'.'));
 return file?'./audio/'+file:null
}
function putClip(key,file){
 const map=key.includes('-')?lineAudio:recordings;
 if(map.has(key))URL.revokeObjectURL(map.get(key));
 map.set(key,URL.createObjectURL(file))
}
let voiceDB=null;
if(typeof indexedDB!=='undefined'){
 try{
 const request=indexedDB.open('cicak-voice-v1',1);
 request.onupgradeneeded=()=>request.result.createObjectStore('clips');
 request.onsuccess=()=>{
  voiceDB=request.result;
  const cursor=voiceDB.transaction('clips').objectStore('clips').openCursor();
  cursor.onsuccess=()=>{const c=cursor.result;if(c){if(!lineAudio.has(c.key)&&!recordings.has(c.key))putClip(c.key,c.value);c.continue()}else showTakes()}
 }
 }catch{}
}
let activeTake=null;
function stopVoice(){speechTurn++;
 if(activeTake){activeTake.pause();activeTake.removeAttribute('src');activeTake=null}
 if('speechSynthesis' in window) speechSynthesis.cancel()
}
function showTakes(){
 if(screen==='settings')loadVoices();
 let count=0;
 for(const [i,person] of PEOPLE.entries())[1,2,3,5,6,7,...(i===0?[4]:[])].forEach(j=>{if((j<=4&&recordings.has(person.id))||lineUrl(person.id+'-'+j))count++});
 $('#voiceCount').textContent=count+' / 31 · '+(count?tr('recorded'):tr('deviceVoice'))
}
$('#voiceFiles').onchange=event=>{
 stopVoice();let skipped=0;
 for(const file of event.target.files){
  const i=voiceTakes.findIndex(v=>v.name===file.name&&v.bytes===file.size);
  const part=/^((?:mei|ravi|lin|aina|oliver)-[123567]|mei-4)\.(?:wav|mp3|m4a|ogg)$/i.exec(file.name);
  if(i<0&&!part){skipped++;continue}
  const key=i>=0?PEOPLE[i].id:part[1].toLowerCase();
  putClip(key,file);
  try{if(voiceDB)voiceDB.transaction('clips','readwrite').objectStore('clips').put(file,key)}catch{}
 }
 showTakes();if(skipped)$('#voiceCount').textContent+=' · '+tr('unmatched')+' '+skipped;event.target.value=''
};
function speak(person,text,index=story().clip-1,preview=false){
 stopVoice();if(!settings.voice&&!preview)return;
 const path=lineUrl(person.id+'-'+(index+1));
 if(path){
  const clip=activeTake=new Audio(path);
  clip.play().catch(()=>{if(clip===activeTake){stopVoice();readLine(person,text)}});
  return
 }
 if(index<4&&recordings.has(person.id)){
  const times=voiceTakes[PEOPLE.indexOf(person)].seconds;
  const offset=times.slice(0,index).reduce((a,b)=>a+b,0),end=offset+times[index];
  const clip=activeTake=new Audio(recordings.get(person.id));
  clip.currentTime=offset;
  clip.ontimeupdate=()=>{if(clip===activeTake&&clip.currentTime>=end-.12)stopVoice()};
  clip.play().catch(()=>{if(clip===activeTake){stopVoice();readLine(person,text)}});
  return
 }
 if(!voices.length)loadVoices();
 readLine(person,text)
}
function audioStart(){if(audio){audio.resume().catch(()=>{});return}try{audio=new(window.AudioContext||window.webkitAudioContext)();let buffer=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate),data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*.5;rainNode=audio.createBufferSource();rainNode.buffer=buffer;rainNode.loop=true;let filter=audio.createBiquadFilter();filter.type='lowpass';filter.frequency.value=2300;rainGain=audio.createGain();rainGain.gain.value=0;rainNode.connect(filter).connect(rainGain).connect(audio.destination);rainNode.start();updateAudio()}catch{}}
function updateAudio(){if(rainGain&&audio)rainGain.gain.setTargetAtTime(settings.sound&&active&&screen==='play'?.045:0,audio.currentTime,.25)}
function effect(type){if(!settings.sound||!audio)return;let times=type==='chirp'?[0,.12,.25]:[0];for(let delay of times){let o=audio.createOscillator(),g=audio.createGain(),start=audio.currentTime+delay;o.type=type==='catch'?'sine':'triangle';o.frequency.setValueAtTime(type==='chirp'?2600:type==='catch'?550:140,start);o.frequency.exponentialRampToValueAtTime(type==='chirp'?1400:type==='catch'?900:50,start+.075);g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(.035,start+.008);g.gain.exponentialRampToValueAtTime(.0001,start+.11);o.connect(g).connect(audio.destination);o.start(start);o.stop(start+.12)}}

const homes=['12 · Mei & Lin','14 · Aina & Oliver','16 · Ravi'];
const address={mei:0,lin:0,aina:1,oliver:1,ravi:2};
let home=Number.isInteger(state.home)?clamp(state.home,0,2):0,locals=[],zoom=1.85,renderer;
// Challenge rounds never mutate episode progress.
let round=null,trail=[],assistAt=0,previousPlay=null;
state.pals=[...new Set(Array.isArray(state.pals)?state.pals:[])].filter(name=>pals.some(b=>b.name===name));
state.records=state.records||{};
function wild(){return pals.filter(b=>b.home===home&&!state.pals.includes(b.name))}
function followers(){return state.pals.slice(settings.quality==='low'?-4:-6)}
function residents(){
 const team=followers();
 return pals.filter(b=>{
  if(b.home!==home)return false;
  const index=team.indexOf(b.name);
  return index<0||!trail[(index+1)*8]
 })
}
function trackCrew(){
 if(!state.pals.length)return;
 const d=trail.length?V.len(V.sub(p,trail[0].p)):Infinity;
 if(d>1)trail=[];
 if(d>.075){
  trail.unshift({p:p.slice(),n:n.slice(),f:heading.slice()});
  if(trail.length>50)trail.pop()
 }
 if(!round&&!dialogue&&t>=assistAt&&state.caught<5&&insectPos.some(x=>V.len(V.sub(x,p))<1.75)){
  assistAt=t+Math.max(3,8-state.pals.length);
  state.caught++;toast(followers()[state.caught%followers().length]+' '+tr('assist'));effect('catch');save();updateHud();checkEnding()
 }
}
function drawCrew(m,time){
 if(!round)for(const b of residents()){
  if(V.len(V.sub(p,b.p))<6)pet(m,b,b,b.moving?b.step:time*.24+b.step)
 }
 followers().forEach((name,i)=>{
  const pose=trail[(i+1)*8];
  if(pose&&V.len(V.sub(pose.p,p))>.36)pet(m,pals.find(b=>b.name===name),{...pose,moving:moveAmount>0},time*(moveAmount?1:.24)+i)
 })
}
function clearRound(){
 if(!round)return;
 round=null;trail=[];insectPos=[];tongue=null;
 $('#mini').classList.add('hidden');$('#pauseGames').classList.add('hidden');$('#hud').classList.remove('tableGame');
 $('#touchCatch').classList.remove('hidden');$('#touchChirp').classList.remove('hidden');
 ({p,n,heading,partition,floorF,ceilF,yaw,pitch,zoom,first,danger}=previousPlay);
 previousPlay=null;loadHome();dividers=obstacles.filter(o=>o.h>3);
 if(partition)partition=dividers.find(o=>o.x===partition.x&&o.z===partition.z)||null;
 $('#hud').classList.remove('racing');$('#raceHud').classList.add('hidden');
 $('#resetBtn').classList.remove('hidden');$('#toast').classList.remove('visible');updateHud()
}
const tiers=['easyGame','normalGame','hardGame'];
if(![0,1,2].includes(settings.tier))settings.tier=1;
function rules(mode,tier=settings.tier){
 const base=games[mode];
 return {...base,tier,seconds:Math.round(base.seconds*[1.4,1,.75][tier]),key:tier===1?mode:mode+'-'+tier,
  radius:[1.1,.88,.68][tier],reach:[2.15,1.85,1.48][tier],speed:[.74,1,1.32][tier]}
}
function paintMini(){
 const a=round,grid=$('#miniGrid'),mode=a.mode;
 grid.className=mode;$('#miniTitle').textContent=tr(mode)+' · '+tr(tiers[a.rule.tier]);
 $('#timing').classList.toggle('hidden',mode!=='mothHunt');
 $('#miniFeedback').textContent='';
 a.buttons=Array.from({length:mode==='mothHunt'?1:mode==='wallTrail'?4:9},(_,i)=>{
  const btn=document.createElement('button');
  if(mode==='mothHunt')btn.textContent='🦎';
  else {
   const label=document.createElement('small');label.textContent=String(i+1);btn.append(label)
  }
  btn.title=mode==='mothHunt'?tr('pounce'):String(i+1);btn.onclick=()=>miniInput(i);return btn
 });
 grid.replaceChildren(...a.buttons);
 a.clock=0;a.cool=0;a.feedback=0;
 nextMini()
}
function nextMini(){
 const a=round,k=a.rule.tier;
 a.clock=0;
 if(a.mode==='mothHunt'){
  a.width=[.41,.29,.19][k];a.center=.29+Math.random()*.42;a.cursor=0;
  $('#sweetSpot').style.width=a.width*100+'%';$('#sweetSpot').style.left=(a.center-a.width/2)*100+'%';
  $('#needle').style.left='0%';$('#miniPrompt').textContent=tr('pounce')
 }else if(a.mode==='wallTrail'){
  a.order=[Math.floor(Math.random()*4)];
  // Each step crosses one edge of the 2 × 2 wall.
  while(a.order.length<2+k+Math.floor(a.count/2)){
   a.order.push(a.order[a.order.length-1]^(Math.random()<.5?1:2))
  }
  a.index=0;a.show=true;a.beat=[.88,.7,.55][k];a.lastLit=-1;
  a.buttons.forEach(b=>b.classList.remove('lit'));
  $('#miniPrompt').textContent=tr('watchTrail')
 }else{
  const edges=[0,1,2,3,5,6,7,8].filter(i=>i!==a.ant);
  a.ant=edges[Math.floor(Math.random()*edges.length)];
  a.buttons.forEach((b,i)=>{
   const token=document.createElement('span');
   token.textContent=i===4?'🥚':i===a.ant?'🐜':'';
   if(i===a.ant)a.intruder=token;
   const label=document.createElement('small');label.textContent=String(i+1);
   b.replaceChildren(token,label)
  });
  $('#miniPrompt').textContent=tr('defendNest')
 }
}
function miniInput(i){
 const a=round;
 if(screen!=='play'||!a?.rule.mini||!a.buttons[i]||a.cool>0||a.show)return;
 let hit;
 if(a.mode==='mothHunt')hit=Math.abs(a.cursor-a.center)<=a.width/2;
 if(a.mode==='nestGuard')hit=i===a.ant;
 if(a.mode==='wallTrail'){
  hit=i===a.order[a.index];
  if(hit){
   a.buttons.forEach(b=>b.classList.remove('lit'));a.index++;a.buttons[i].classList.add('lit');a.flash=.14;
   if(a.index<a.order.length){$('#miniPrompt').textContent=tr('retrace')+' · '+a.index+'/'+a.order.length;return}
  }
 }
 if(a.mode==='nestGuard')moveGuard(a,hit?i:4);
 a.feedback=.6;
 if(!hit){
  a.chain=0;a.left-=2;$('#miniFeedback').textContent=tr('penalty');
  if(a.left<=0){finishRound(false);return}
 }else{
  scoreRound();if(screen!=='play')return;
  $('#miniFeedback').textContent='+'+100*a.chain
 }
 a.cool=.18;nextMini();roundHud();
 if(a.mode==='mothHunt'&&hit)a.buttons[0].classList.add('lit')
}
function moveGuard(a,i){
 a.buttons[4].style.setProperty('--reach',i===4?'translate(-22%,-12%)':'translate('+((i%3-1)*80)+'%,'+((Math.floor(i/3)-1)*80)+'%)')
}
function tickMini(dt){
 const a=round;
 a.cool=Math.max(0,a.cool-dt);a.clock+=dt;
 if(a.feedback>0&&(a.feedback-=dt)<=0)$('#miniFeedback').textContent='';
 if(a.mode==='mothHunt'){
  const v=a.clock*a.rule.speed*1.02%2;
  a.cursor=v>1?2-v:v;$('#needle').style.left=a.cursor*100+'%';
  if(!a.cool)a.buttons[0].classList.remove('lit')
 }else if(a.mode==='wallTrail'){
  if(a.show){
   const pos=(a.clock-.35)/a.beat;
   const lit=pos>=0&&pos%1<.73?a.order[Math.floor(pos)]??-1:-1;
   if(a.lastLit!==lit){a.buttons.forEach((b,i)=>b.classList.toggle('lit',i===lit));a.lastLit=lit}
   if(pos>=a.order.length){a.show=false;$('#miniPrompt').textContent=tr('retrace')+' · 0/'+a.order.length}
  }else if(a.flash>0&&(a.flash-=dt)<=0)a.buttons.forEach(b=>b.classList.remove('lit'))
 }else{
  if(!a.cool)moveGuard(a,4);
  const progress=Math.min(1,a.clock*a.rule.speed/1.55);
  a.intruder.style.transform='translate('+((1-a.ant%3)*progress*70)+'%,'+((1-Math.floor(a.ant/3))*progress*70)+'%)';
  if(progress>=1)miniInput(4)
 }
 if(Math.floor(t*10)!==Math.floor((t-dt)*10))roundHud()
}

function arcade(){
 clearRound();active=false;setScreen('arcade');
 $('#difficulty').replaceChildren(...tiers.map((key,i)=>{
  const btn=document.createElement('button');btn.textContent=tr(key);btn.className=i===settings.tier?'picked':'';
  btn.onclick=()=>{settings.tier=i;save();arcade()};return btn
 }));
 $('#events').replaceChildren(...['hunt','relay','oyen','duo','mothHunt','wallTrail','nestGuard'].map((mode,i)=>{
  const btn=document.createElement('button'),name=document.createElement('b'),info=document.createElement('small'),best=document.createElement('span');
  const rule=rules(mode);
  name.textContent='0'+(i+1)+'  '+tr(mode);info.textContent=tr(mode+'Tip').replace(String(games[mode].seconds),String(rule.seconds));
  if(window.matchMedia?.('(any-pointer: coarse)').matches)info.textContent=info.textContent.replace(/Space|空格/g,tr('catch')).replace(/\bQ\b/g,tr('chirp')).replace(/\bF\b/g,tr('climb'));best.textContent=rule.seconds+'s · '+tr('bestRun')+' '+(state.records[rule.key]||'—');
  btn.append(best,name,info);btn.onclick=()=>beginRound(mode);return btn
 }))
}
function beginRound(mode){
 const rule=rules(mode);
 $('#touchCatch').classList.toggle('hidden',mode!=='hunt');
 $('#touchChirp').classList.toggle('hidden',mode!=='oyen'&&mode!=='duo');
 if(!round)previousPlay={p,n,heading,partition,floorF,ceilF,yaw,pitch,zoom,first,danger};
 round={mode,rule,left:rule.seconds,count:0,score:0,chain:0,last:-10,target:rule.points?.[0]||[0,0,0],
 cat:[3,.04,7],phase:'stalk',wait:2.6,aim:[0,.04,11],lure:0};
 if(mode==='duo'){
  round.wait=1.6;
  round.partner={intercept:true,cat:[-3,.04,7],aim:[0,.04,11],phase:'stalk',wait:2.75};
  round.safeUntil=0
 }
 $('#mini').classList.toggle('hidden',!rule.mini);
 $('#pauseGames').classList.remove('hidden');$('#hud').classList.toggle('tableGame',!!rule.mini);
 if(rule.mini)paintMini();
 active=true;if(!rule.mini)loadHome();dividers=obstacles.filter(o=>o.h>3);
 p=mode==='relay'?[0,.04,9.6]:[0,.04,11];n=[0,1,0];heading=floorF=[0,0,-1];
 yaw=0;pitch=defaultPitch();zoom=3;first=false;danger=0;partition=carry=tongue=null;insectPos=[];trail=[];eatenUntil=0;lastCatch=-1;
 $('#hud').classList.add('racing');$('#raceHud').classList.remove('hidden');$('#resetBtn').classList.add('hidden');
 $('#toast').classList.remove('visible');$('#suspicion').classList.add('hidden');
 audioStart();setScreen('play');roundHud()
}
function finishRound(win){
 const a=round;
 if(win)a.score+=Math.ceil(a.left)*10;
 state.records[a.rule.key]=Math.max(state.records[a.rule.key]||0,a.score);save();
 $('#roundName').textContent=tr(a.mode)+' · '+tr(tiers[a.rule.tier]);$('#verdict').textContent=tr(win?'wonRun':'lostRun');
 $('#roundScore').textContent=(win?'★'.repeat(a.left>a.rule.seconds*.45?3:a.left>8?2:1)+' · ':'')+a.count+'/'+a.rule.goal+' · '+a.score+' pts · '+tr('bestRun')+' '+state.records[a.rule.key];
 setScreen('result')
}
function scoreRound(){
 const a=round,rule=a.rule;
 a.count++;a.chain=t-a.last<2?Math.min(4,a.chain+1):1;a.last=t;
 a.score+=100*a.chain;effect('catch');
 if(a.count===rule.goal){finishRound(true);return}
 if(rule.mini)return;
 const target=rule.points[a.mode==='hunt'?Math.floor(a.count/3):a.count];
 if(target!==a.target){a.target=target;insectPos=[];eatenUntil=0}
 toast('+'+100*a.chain+(a.chain>1?'  ×'+a.chain:''),.65);roundHud()
}
function roundHud(){
 const a=round,q=V.sub(a.target,p),angle=Math.atan2(q[0],-q[2])-yaw;
 const arrow=['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(angle*4/Math.PI)%8+8)%8];
 const near=V.len(q);
 $('#raceTime').textContent=Math.ceil(a.left)+'s';
 $('#raceProgress').textContent=a.count+'/'+a.rule.goal+'   ·   '+a.score+' pts';
 if(a.rule.mini)return;
 const blocking=a.partner?.phase==='warn',warning=a.phase==='warn'||blocking;
 const alertKey=blocking?(a.phase==='warn'?'doubleWarn':'ambush'):'dodge';
 const touch=window.matchMedia?.('(any-pointer: coarse)').matches;
 if(touch&&(a.mode==='oyen'||a.partner)){
  const btn=$('#touchChirp');
  btn.dataset.wait=String(Math.max(0,Math.ceil(a.lure-t)));
  btn.classList.toggle('cooling',a.lure>t)
 }
 const chirpKey=touch?tr('chirp'):'Q',catchKey=touch?tr('catch'):'Space',dropKey=touch?tr('climb'):'F';
 $('#raceNav').style.color=warning?'#ff9978':'#c4f4d0';
 $('#raceNav').textContent=warning?(a.partner?arrow+' ':'')+'⚠ '+tr(alertKey)+(a.lure<=t?' · '+chirpKey:a.partner?' · '+Math.ceil(a.lure-t)+'s':''):a.mode==='hunt'&&near<a.rule.reach?catchKey+' · '+tr('catchHint'):
  arrow+' '+near.toFixed(1)+'m'+(q[1]>1.1?' · '+tr('upRun'):q[1]<-1.2?' · '+dropKey+' '+tr('downRun'):'')
}
function tickRound(dt){
 const a=round;
 a.left-=dt;if(a.left<=0){finishRound(false);return}
 if(a.rule.mini){tickMini(dt);return}
 if(a.mode!=='hunt'&&V.len(V.sub(p,a.target))<a.rule.radius){scoreRound();if(screen!=='play')return}
 if(a.mode==='oyen'||a.partner){
  advanceCat(a,a,dt);
  if(a.partner)advanceCat(a,a.partner,dt);
  if(a.left<=0){finishRound(false);return}
 }
 if(Math.floor(t*10)!==Math.floor((t-dt)*10))roundHud()
}
function launchCat(hunter){
 hunter.phase='pounce';hunter.wait=.34;hunter.from=hunter.cat.slice()
}
function advanceCat(a,hunter,dt){
 const rush=a.partner&&a.count>=a.rule.goal-3;
 const step=dt*a.rule.speed*(rush?1.2:1);
 hunter.wait-=step;
 if(hunter.phase==='stalk'){
  const here=[p[0],.04,p[2]];
  hunter.aim=here;
  if(hunter.intercept){
   // Lock onto a point along the route, leaving room to dodge sideways.
   const path=[a.target[0]-p[0],0,a.target[2]-p[2]];
   hunter.aim=V.add(here,V.mul(V.norm(path),Math.min(1.65,V.len(path))))
  }
  const delta=V.sub(hunter.aim,hunter.cat),dist=V.len(delta);
  if(dist>1.6)hunter.cat=V.add(hunter.cat,V.mul(delta,step*.9/dist));
  if(hunter.wait<=0){hunter.phase='warn';hunter.wait=a.partner ? .96 : 1.12;effect('chirp')}
 }else if(hunter.phase==='warn'&&hunter.wait<=0)launchCat(hunter);
 else if(hunter.phase==='pounce'){
  hunter.cat=V.mix(hunter.from,hunter.aim,clamp(1-hunter.wait/.34,0,1));
  if(hunter.wait>0)return;
  if(V.len(V.sub(hunter.aim,p))<.97&&t>=(a.safeUntil||0)){
   p=[-4.25,.04,11.9];n=[0,1,0];heading=floorF=[0,0,-1];partition=carry=null;trail=[];keys.clear();
   if(a.partner){a.safeUntil=t+1.25;a.chain=0}
   a.left=Math.max(0,a.left-3);toast(tr('claw')+'  −3s',1.5);effect('thud')
  }
  hunter.phase='stalk';hunter.wait=a.partner?(hunter.intercept?1.48:1.21):1.8-.14*a.count
 }
}
$('#pauseGames').onclick=arcade;$('#arcadeBtn').onclick=arcade;$('#arcadeBack').onclick=()=>setScreen('welcome');
$('#retry').onclick=()=>beginRound(round.mode);$('#moreGames').onclick=arcade;

function loadHome(){
 locals=PEOPLE.filter(person=>address[person.id]===home);
 const house=buildHouse(home,!!round);
 locals.forEach(person=>human(house,person,0));
 renderer.setStatic(house)
}
function visit(id){
 if(dialogue)closeDialogue(false);
 trail=[];home=state.home=id;loadHome();dividers=obstacles.filter(o=>o.h>3);
 p=[0,.04,11.52];n=[0,1,0];heading=floorF=[0,0,-1];partition=carry=droppedTail=tongue=null;
 keys.clear();yaw=0;pitch=.12;danger=0;insectPos=[];cameraEye=[0,1.2,12.75];cameraTarget=[0,.24,10.6];
 save();setScreen('play');updateHud();toast(homes[id])
}
function street(){
 if(round||!active||screen!=='play')return;
 if(dialogue)closeDialogue(false);
 const list=$('#houses');list.replaceChildren();
 homes.forEach((name,id)=>{
  const btn=document.createElement('button');btn.className='answer';
  btn.textContent=(home===id?'● ':'')+name+'   ·   '+PEOPLE.filter(person=>address[person.id]===id).map(person=>state.clues.includes(person.id)?'✓':story().key.includes(person.id)?'✧':'○').join(' ');
  btn.textContent+='  '+remaining(id).map(item=>'◆ '+txt(item.name)).join(' ');btn.onclick=()=>visit(id);list.append(btn)
 });
 setScreen('street')
}
$('#streetBtn').onclick=street;$('#streetClose').onclick=()=>setScreen('play');
try{renderer=new Renderer($('#world'));loadHome()}catch(e){$('#boot').textContent='需要支持 WebGL 的浏览器。Please enable WebGL and reload. '+e.message;throw e}
$('#world').addEventListener('webglcontextlost',e=>{e.preventDefault();active=false;$('#boot').style.display='grid';$('#boot').textContent='图形暂时中断，进度已保存。请刷新页面。Graphics paused. Reload to resume.';save()});
$('#boot').style.display='none';
const labels=document.createElement('div');labels.id='npcLabels';labels.style.cssText='position:absolute;inset:0;pointer-events:none';$('#hud').append(labels);
const nameLabels=PEOPLE.map(person=>{let d=document.createElement('div');d.style.cssText='position:absolute;transform:translate(-50%,-100%);font-size:11px;white-space:nowrap;color:#f0e9ce;background:#152f27c9;padding:5px 8px;border:1px solid #b8ddaf44;border-radius:3px;';labels.append(d);return d});

function basis(){if(n[1]>.5)return{f:floorF,r:V.norm(V.cross(floorF,n))};if(n[1]<-.5)return{f:[0,0,-1],r:[1,0,0]};let f=[0,1,0];return{f,r:V.norm(V.cross(f,n))}}
const limits=[4.86,3.62,5.86];
const limit=(axis,value)=>axis===2&&value>0?12.86:limits[axis];
let dividers=obstacles.filter(o=>o.h>3);
let partition=null,carry=null;
function blocked(x,z){return obstacles.some(o=>Math.abs(x-o.x)<o.w&&Math.abs(z-o.z)<o.d)}
function land(){
 // Search outward only when a piece of furniture occupies the landing.
 let best=Infinity,spot;
 for(let i=-16;i<=16;i++)for(let j=-16;j<=16;j++){
  const x=p[0]+i*.15,z=p[2]+j*.15;
  if(Math.abs(x)>4.64||z< -5.64||z>12.64||blocked(x,z))continue;
  let dist=i*i+j*j;
  if(n[1]===0 && i*n[0]+j*n[2]<1)continue;
  if(partition && n[2] && (z-partition.z)*n[2]<partition.d)continue;
  if(dist<best){best=dist;spot=[x,.04,z]}
 }
 p=spot||[0,.04,2.6]; heading=n[1]===0?n.slice():[0,0,-1];
 n=[0,1,0];partition=null;floorF=[0,0,-1];carry=null;
}
function attach(axis,sign,edge,divider=null){
 const fromAbove=n[1]<0;
 p[axis]=edge;n=[0,0,0];n[axis]=-sign;
 partition=divider;p[1]=fromAbove?3.54:.13;heading=[0,fromAbove?-1:1,0];
}
function surfaceMove(delta){
 const old=p.slice();p=V.add(p,delta);
 if(n[1]===0){
  if(partition&&n[0])p[1]=Math.min(p[1],2.9);
  if(p[1]>=3.62){
   p[1]=3.62;ceilF=n.slice();heading=ceilF.slice();n=[0,-1,0];partition=null;return;
  }
  if(p[1]<=.04){land();return}
  // Follow the wall perimeter, including both faces and the narrow door reveal.
  function turn(normal,forward){
   n=normal;heading=forward
  }
  if(partition){
   const o=partition,side=Math.sign(o.x),edge=Math.abs(o.x)-o.w+.13;
   if(n[2]&&delta[0]*side<0)p[1]=Math.min(p[1],2.9+Math.max(0,side*p[0]-edge)*.8);
   if(n[0]){
    // The lintel is solid above the opening.
    p[1]=Math.min(p[1],2.9);
    if(Math.abs(p[2]-o.z)>=o.d){
     const face=Math.sign(p[2]-o.z);
     p[2]=o.z+face*o.d;p[0]=side*edge;
     turn([0,0,face],[side,0,0])
    }
   }else if(side*p[0]<edge){
    // Round the top corner just below the lintel when coming from higher up.
    const face=n[2];p[1]=Math.min(p[1],2.9);p[0]=side*(edge-.045);
    p[2]=o.z+face*(o.d-.005);
    turn([-side,0,0],[0,0,-face])
   }else if(Math.abs(p[0])>=limits[0]){
    let face=n[2];p[0]=side*limits[0];partition=null;
    turn([-side,0,0],[0,0,face])
   }
   return
  }
  if(n[0]){
   for(const o of dividers){
    if(o.x*p[0]<0)continue;
    const face=Math.sign(old[2]-o.z);
    if(Math.abs(old[2]-o.z)>=o.d-1e-6 && face*(p[2]-o.z)<o.d-1e-6){
     partition=o;p[2]=o.z+face*o.d;p[0]=Math.sign(o.x)*(limits[0]-.005);
     turn([0,0,face],[-Math.sign(o.x),0,0]);return
    }
   }
  }
  for(let axis of [0,2])if(!n[axis]&&Math.abs(p[axis])>limit(axis,p[axis])){
   const sign=Math.sign(p[axis]);p[axis]=sign*limit(axis,p[axis]);
   let next=[0,0,0];next[axis]=-sign;turn(next,n.slice());break
  }
  return
 }
 if(n[1]>0){
  for(let o of dividers){
   if(Math.abs(p[0]-o.x)>=o.w||Math.abs(p[2]-o.z)>=o.d)continue;
   if(Math.abs(old[2]-o.z)>=o.d){
    let sign=Math.sign(o.z-old[2]);attach(2,sign,o.z-sign*o.d,o);return
   }
   p[0]=old[0];
  }
  if(blocked(p[0],p[2])){
   if(!blocked(old[0],p[2]))p[0]=old[0];
   else if(!blocked(p[0],old[2]))p[2]=old[2];
   else p=old;
  }
 }
 for(let axis of [0,2])if(Math.abs(p[axis])>=limit(axis,p[axis])&&delta[axis]){
  let sign=Math.sign(p[axis]);attach(axis,sign,sign*limit(axis,p[axis]));return
 }
}
function climbKey(){
 carry=null;keys.clear();
 if(n[1]<=0){land();updateHud();return}
 const walls=[0,2].flatMap(axis=>[-1,1].map(sign=>({axis,sign,edge:sign*limit(axis,sign)})));
 for(let o of dividers)if(Math.abs(p[0]-o.x)<o.w){
  let sign=Math.sign(o.z-p[2]);walls.push({axis:2,sign,edge:o.z-sign*o.d,o})
 }
 for(let w of walls)w.d=Math.abs(w.edge-p[w.axis]);
 const w=walls.sort((a,b)=>a.d-b.d)[0];
 if(w.d>1.75){toast(tr('nearWall'));return}
 attach(w.axis,w.sign,w.edge,w.o);p[1]=Math.max(.45,...obstacles.filter(o=>o.h<3&&Math.abs(p[0]-o.x)<o.w&&Math.abs(p[2]-o.z)<o.d).map(o=>o.h+.15));updateHud()
}
function respawn(message){trail=[];partition=carry=null;p=[-4.78,.04,2.85];n=[0,1,0];floorF=[0,0,-1];heading=floorF.slice();yaw=-.45;pitch=.12;danger=0;hidden=t+5;distracted=t+5;if(dialogue)closeDialogue(false);toast(message,4);effect('thud');updateHud()}
function catchBug(){if(round&&round.mode!=='hunt')return;if(screen!=='play'||dialogue||t-lastCatch<.55)return;lastCatch=t;let nearest=insectPos.map((x,i)=>({p:x,i,d:V.len(V.sub(x,p))})).sort((a,b)=>a.d-b.d)[0];if(nearest&&nearest.d<(round?.rule.reach??1.85)){if(!round)state.caught++;eatenIndex=nearest.i;eatenUntil=t+1.2;tongue={start:V.add(p,V.mul(n,.08)),end:nearest.p.slice(),until:t+.16};if(round){scoreRound();return}effect('catch');toast(tr('caught'),1.4);save();updateHud();checkEnding()}else toast(tr('miss'),2)}
function chirp(){
 if(!round&&screen==='play'&&!dialogue){
  const target=targets();if(target?.item?.action==='chirp'){effect('chirp');collect(target.item);return}
 }
 if(round){
  const hunter=[round,round.partner].filter(h=>h?.phase==='warn').sort((x,y)=>x.wait-y.wait)[0];
  if(screen==='play'&&hunter&&t>=round.lure){
   hunter.aim=[p[0]>0?-4:4,.04,8];launchCat(hunter);round.lure=t+6;effect('chirp');toast(tr('decoy'),1)
  }return
 }
 if(screen!=='play'||dialogue||t-lastChirp<2)return;lastChirp=t;effect('chirp');if(home===0){toast(tr('chirpReply'),3.5);speak(PEOPLE[0],'你看，壁虎都同意咯！',3)}else{toast(tr('friendReply'),3.5);distracted=t+4}if(t>distracted)danger=clamp(danger+.15,0,1);hidden=0}
function dropTail(){if(screen!=='play'||dialogue)return;if(!tail){toast(tr('noTail'));return}tail=false;lastTail=t;droppedTail={p:p.slice(),n:n.slice(),f:heading.slice(),until:t+7};respawn(tr('drop'));updateHud()}
function targets(){if(p[2]>11.7)return {kind:'visit'};let list=[];
 for(const item of remaining()){
  const d=V.len(V.sub(item.p,p));
  if(d<(item.action==='wall'?1.14:1.38))list.push({kind:'proof',item,d,priority:d-1.5})
 }
 for(const buddy of wild()){
  const d=V.len(V.sub(buddy.p,p));if(d<1.45)list.push({kind:'friend',buddy,d,priority:d-.5})
 }locals.forEach(person=>{let d=V.len(V.sub([person.pos[0],1.2,person.pos[2]],p));if(d<2.55)list.push({kind:'person',person,d,priority:d-.1})});for(let item of [{kind:'lamp',p:[1.9,1.15,3.35],r:1.65},{kind:'tin',p:[.9,.12,-2.15],r:1.1}]){let d=V.len(V.sub(item.p,p));if(d<item.r)list.push({...item,d,priority:d-(item.kind==='lamp'?1.35:.6)})}return list.sort((a,b)=>a.priority-b.priority)[0]}
function interact(){if(round)return;if(screen!=='play')return;if(dialogue){if(t-dialogue.opened>.45)closeDialogue(true);return}const target=targets();if(!target)return;if(target.item){
  if(target.item.action==='chirp'){toast(tr('chirpFind'));return}
  if(target.item.action==='wall'&&n[1]!==0){toast(tr('wallFind'));return}
  collect(target.item);return
 }if(target.kind==='visit'){street();return}if(target.kind==='person'){openDialogue(target.person);return}if(target.kind==='lamp'){light=1-light;toast(tr('lightReply'));distracted=t+4;effect('catch')}if(target.kind==='tin'){distracted=t+12;danger=0;toast(tr('tinReply'));effect('thud');tinTilt=t+4}if(target.kind==='friend'){hidden=t+8;danger=0;state.pals.push(target.buddy.name);save();updateHud();
 toast(target.buddy.name+' '+tr('joined'),4);effect('chirp')}}
const original=person=>story().lines[person.id][person.lang.slice(0,2)];
function replay(person){speak(person,original(person))}
function replayButton(person){
 const button=document.createElement('button');
 button.className='replay';button.textContent='↻ '+tr('replay');
 button.onclick=e=>{e.stopPropagation();replay(person)};
 return button
}
function openDialogue(person){releasePad();drag=null;dialogue={person,opened:t};$('#hint').classList.add('hidden');$('#subtitle').classList.remove('hidden');keys.clear();renderDialogue();replay(person)}
function renderDialogue(){if(!dialogue)return;const person=dialogue.person,line=story().lines[person.id],sourceLang=person.lang.startsWith('zh')?'zh':person.lang.startsWith('ms')?'ms':person.lang.startsWith('ta')?'ta':'en';$('#speaker').textContent=person.name;$('#speakerLang').textContent=person.label;$('#spoken').textContent=txt(line,sourceLang);$('#spoken').classList.toggle('hidden',!settings.dual||sourceLang===settings.sub);$('#translation').textContent=txt(line,settings.sub);$('#subNext').textContent=tr('nextLine');$('#replaySlot').replaceChildren(...(settings.voice?[replayButton(person)]:[]))}
function closeDialogue(collect){if(!dialogue)return;if(collect&&!state.clues.includes(dialogue.person.id)){state.clues.push(dialogue.person.id);toast(tr('clueAdded'));save();updateHud()}dialogue=null;$('#subtitle').classList.add('hidden');stopVoice()}
function renderChats(){
 const archive=$('#chatArchive');archive.replaceChildren();
 const unlocked=STORIES.map((st,i)=>({st,i})).filter(({i})=>state.collection.includes(i));
 if(!unlocked.length)return;
 const label=document.createElement('div');label.className='eyebrow';label.textContent=tr('archive');archive.append(label);
 unlocked.sort((a,b)=>Number(b.i===state.level)-Number(a.i===state.level));
 for(const {st,i} of unlocked){
  const thread=document.createElement('details'),title=document.createElement('summary');
  thread.className='thread';thread.open=i===state.level&&state.solved;
  title.textContent=tr('neighbours')+' · '+txt(st.title);thread.append(title);
  for(const [id,msg] of CHATS[st.clip]){
   const person=PEOPLE.find(p=>p.id===id),lang=person.lang.slice(0,2);
   const bubble=document.createElement('div'),name=document.createElement('b');
   name.textContent=person.name;bubble.append(name);
   const translation=txt(msg,settings.sub);
   if(settings.dual&&lang!==settings.sub&&txt(msg,lang)!==translation){
    const originalLine=document.createElement('small');originalLine.textContent=txt(msg,lang);bubble.append(originalLine)
   }
   bubble.append(document.createTextNode(translation));thread.append(bubble)
  }
  archive.append(thread)
 }
}
function renderJournal(){drawEvidenceList();
 $('#roster').textContent=tr('crewTip')+'\n'+pals.map(b=>(state.pals.includes(b.name)?'✓ ':'○ ')+b.name+' #'+(12+2*b.home)).join('  ·  ');
 renderChats();const st=story();$('#clueList').replaceChildren(...PEOPLE.map(person=>{let d=document.createElement('div'),heard=state.clues.includes(person.id);d.className='clue'+(heard?'':' locked');let h=document.createElement('h3');h.textContent='#'+(12+address[person.id]*2)+'  '+(heard?'✓ ':'○ ')+person.name+(st.key.includes(person.id)?' ✧':'');let p=document.createElement('p');p.textContent=heard?txt(st.lines[person.id],settings.sub):tr('locked');d.append(h,p);if(heard&&settings.voice)d.append(replayButton(person));return d}));let ded=$('#deduction');ded.replaceChildren();if(state.solved){let h=document.createElement('h3');h.textContent=tr('correct');let p=document.createElement('p');p.style.cssText='line-height:1.8;font-size:14px';p.textContent=txt(st.reveal,settings.sub);ded.append(h,p)}else if(progress().explored===3&&progress().heard===2){let h=document.createElement('h3');h.textContent=txt(st.question,settings.sub);ded.append(h);st.answers.forEach((answer,i)=>{let btn=document.createElement('button');btn.className='answer';btn.textContent=txt(answer,settings.sub);btn.onclick=()=>{if(i===st.correct){state.solved=true;if(!state.collection.includes(state.level))state.collection.push(state.level);save();updateHud();renderJournal();effect('catch')}else{btn.style.borderColor='#d99f70';btn.textContent=tr('wrong');setTimeout(()=>{btn.style.borderColor='';btn.textContent=txt(answer,settings.sub)},2300)}};ded.append(btn)})}else{let p=document.createElement('p');p.className='fine';p.textContent=tr('notEnough');ded.append(p)}}
function checkEnding(){if(state.solved&&!endingShown){endingShown=true;$('#nextDay').classList.toggle('hidden',STORIES.every((_,i)=>state.slots[i]?.solved));$('#endingText').textContent=txt(story().reveal,settings.sub)+(state.collection.length===STORIES.length?' '+tr('finishedAll'):'');setScreen('ending')}}
let tinTilt=-10;
function nextLevel(){
 const next=STORIES.map((_,k)=>(state.level+1+k)%STORIES.length).find(i=>!state.slots[i]?.solved);
 if(next===undefined)showLevels();else enterLevel(next)
}
$('#chooseBtn').onclick=showLevels;$('#levelBack').onclick=()=>setScreen('welcome');
function start(){if(dialogue)closeDialogue(false);active=true;audioStart();setScreen('play');loadVoices();toast(tr('tutorial'),7);updateHud()}
$('#startBtn').onclick=showLevels;$('#welcomeSettings').onclick=()=>{returnScreen='welcome';setScreen('settings')};$('#pauseSettings').onclick=()=>{returnScreen='pause';setScreen('settings')};$('#settingsClose').onclick=()=>{save();setScreen(returnScreen)};$('#pauseBtn').onclick=()=>setScreen('pause');$('#resumeBtn').onclick=()=>setScreen('play');$('#homeBtn').onclick=()=>{clearRound();active=false;setScreen('welcome')};$('#journalBtn').onclick=()=>{if(dialogue)closeDialogue(false);setScreen('journal')};$('#journalClose').onclick=()=>{setScreen('play');checkEnding()};$('#subtitle').onclick=()=>{if(t-dialogue?.opened>.45)closeDialogue(true)};$('#nextDay').onclick=nextLevel;$('#keepPlaying').onclick=()=>setScreen('play');$('#resetBtn').onclick=()=>{if(confirm(tr('storageReset'))){state.caught=0;state.finds=[];state.clues=[];state.solved=false;endingShown=false;tail=true;save();updateHud();if(active){respawn(tr('tutorial'));setScreen('play')}else setScreen('welcome')}};
for(let [id,key,event] of [['uiLanguage','ui','change'],['subLanguage','sub','change'],['dualSubs','dual','change'],['voiceEnabled','voice','change'],['soundEnabled','sound','change'],['quality','quality','change'],['sensitivity','sensitivity','input']])$('#'+id).addEventListener(event,e=>{settings[key]=e.target.type==='checkbox'?e.target.checked:e.target.type==='range'?Number(e.target.value):e.target.value;if(key==='voice'&&!settings.voice)stopVoice();updateAudio();updateText();save()});
function action(key){if(key==='escape'){if(screen==='result'){arcade();return}if(screen==='arcade'){setScreen('welcome');return}if(screen==='levels'){setScreen('welcome');return}if(dialogue){closeDialogue(false);return}if(screen==='play')setScreen('pause');else if(screen==='pause')setScreen('play');else if(screen==='journal'){setScreen('play');checkEnding()}else if(screen==='street')setScreen('play');else if(screen==='settings')setScreen(returnScreen);return}if(screen!=='play')return;if(round?.rule.mini){
  if(key===' '&&round.mode==='mothHunt')miniInput(0);
  else if(/^[1-9]$/.test(key))miniInput(Number(key)-1);
  return
 }if(round&&['m','j','t','e'].includes(key))return;if(key==='m')street();else if(key==='r'){yaw=0;pitch=.12;zoom=1.85}else if(key==='f')climbKey();else if(key==='e')interact();else if(key===' ')catchBug();else if(key==='q')chirp();else if(key==='c'){first=!first;updateHud()}else if(key==='t')dropTail();else if(key==='j'){if(dialogue)closeDialogue(false);setScreen('journal')}}
window.addEventListener('keydown',e=>{if(['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName))return;let k=e.key.toLowerCase();if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();if(!e.repeat)action(k);if(screen==='play'&&!dialogue)keys.add(k)});window.addEventListener('keyup',e=>{keys.delete(e.key.toLowerCase());carry=null});window.addEventListener('blur',()=>{keys.clear();if(active&&screen==='play')setScreen('pause')});document.addEventListener('visibilitychange',()=>{if(document.hidden&&active&&screen==='play')setScreen('pause')});
const pad=$('#movePad'),knob=$('#moveKnob');
const stick={id:null,fw:0,side:0};
function defaultPitch(){
 return window.matchMedia?.('(any-pointer: coarse)').matches&&['oyen','duo'].includes(round?.mode)?-.24:.12
}
function releasePad(){
 stick.id=null;stick.fw=stick.side=0;knob.style.transform='';carry=null
}
function steer(e){
 if(stick.id!==e.pointerId)return;
 const x=e.clientX-stick.x,y=e.clientY-stick.y,d=Math.hypot(x,y),r=stick.radius;
 const scale=Math.min(1,r/(d||1));
 knob.style.transform='translate('+x*scale+'px,'+y*scale+'px)';
 const power=clamp((d/r-.12)/.75,0,1)/(d||1);
 stick.side=x*power;stick.fw=-y*power
}
pad.addEventListener('pointerdown',e=>{
 if(screen!=='play'||dialogue||stick.id!==null)return;
 e.preventDefault();pad.setPointerCapture(e.pointerId);
 const rect=pad.getBoundingClientRect();
 Object.assign(stick,{id:e.pointerId,x:rect.left+rect.width/2,y:rect.top+rect.height/2,radius:rect.width*.30});
 steer(e)
});
pad.addEventListener('pointermove',steer);
let canvas=$('#world');
canvas.addEventListener('pointerdown',e=>{
 if(screen!=='play'||dialogue||drag||round?.rule.mini)return;
 drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId)
});
canvas.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y,touch=e.pointerType==='touch';
 yaw+=dx*(touch ? .008:.012)*settings.sensitivity;
 pitch=clamp(pitch-dy*(touch ? .005:.009)*settings.sensitivity,-1.47,1.47);
 drag.x=e.clientX;drag.y=e.clientY
});
for(const ev of ['pointerup','pointercancel','lostpointercapture']){
 pad.addEventListener(ev,e=>{if(e.pointerId===stick.id)releasePad()});
 canvas.addEventListener(ev,e=>{if(e.pointerId===drag?.id)drag=null})
}
window.addEventListener('resize',()=>{releasePad();drag=null});
$('#centerView').onclick=()=>{yaw=0;pitch=defaultPitch();carry=null};
canvas.addEventListener('wheel',e=>{if(screen!=='play'||first)return;e.preventDefault();zoom=clamp(zoom*Math.exp(e.deltaY*.0016),.58,3.7)},{passive:false});
canvas.addEventListener('contextmenu',e=>e.preventDefault());
$('#touchClimb').onclick=()=>action('f');$('#touchCatch').onclick=catchBug;$('#touchInteract').onclick=interact;$('#touchCamera').onclick=()=>action('c');$('#touchChirp').addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&round){e.preventDefault();chirp()}});
$('#touchChirp').onclick=e=>{if(!round||e.pointerType!=='touch')chirp()};

function minimap(){if(round)return;const c=$('#minimap'),ctx=c.getContext('2d'),w=c.width,h=c.height;ctx.clearRect(0,0,w,h);const xy=pos=>[14+(pos[0]+5)/10*(w-28),14+(pos[2]+6)/19*(h-33)];ctx.strokeStyle='#b8cdb277';ctx.lineWidth=1;ctx.strokeRect(14,14,w-28,h-33);const roomLine=z=>{let a=xy([-5,0,z]),b=xy([5,0,z]);ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(a[0]+(b[0]-a[0])*.3,a[1]);ctx.moveTo(a[0]+(b[0]-a[0])*.7,a[1]);ctx.lineTo(...b);ctx.stroke()};roomLine(-1.5);roomLine(3.5);roomLine(6);ctx.fillStyle='#afc5a6';ctx.font='11px system-ui';ctx.textAlign='center';const roomNames={zh:['厨房','客厅','前厅','车棚'],en:['KITCHEN','LOUNGE','FOYER','CAR PORCH'],ms:['DAPUR','TAMU','ANJUNG','PORCH'],ta:['சமையல்','கூடம்','வாசல்','கார்']}[settings.ui];[-5.4,-.9,4.65,9.5].forEach((z,i)=>ctx.fillText(roomNames[i],w/2,xy([0,0,z])[1]+4));locals.forEach(person=>{let [x,y]=xy(person.pos);ctx.beginPath();ctx.arc(x,y,3.5,0,Math.PI*2);ctx.fillStyle=state.clues.includes(person.id)?'#9fb79c':'#ecc179';ctx.fill()});for(const item of remaining()){
 const [mx,my]=xy(item.p);ctx.fillStyle='#ffd05b';ctx.beginPath();ctx.moveTo(mx,my-6);ctx.lineTo(mx+5,my);ctx.lineTo(mx,my+6);ctx.lineTo(mx-5,my);ctx.fill()
 }for(const b of wild()){
 const [bx,by]=xy(b.p);ctx.fillStyle='#55ffdf';ctx.beginPath();ctx.arc(bx,by,4,0,Math.PI*2);ctx.fill()
 }let lp=xy(LIGHTS[light]);ctx.fillStyle='#ffe1a1';ctx.fillRect(lp[0]-3,lp[1]-3,6,6);const [x,y]=xy(p);ctx.fillStyle='#c9edb7';ctx.beginPath();ctx.arc(x,y,4.5,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#c9edb7';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+heading[0]*9,y+heading[2]*9);ctx.stroke()}
function update(dt){t+=dt;if(round?.rule.mini){tickRound(dt);return}hidden=Math.max(0,hidden);if(!tail&&t-lastTail>180){tail=true;toast(tr('regrown'));updateHud()}if(t>toastUntil)$('#toast').classList.remove('visible');
 let b=basis(),f=b.f,r=b.r;moveAmount=0;
 if(!dialogue){let fw=(keys.has('w')||keys.has('arrowup')?1:0)-(keys.has('s')||keys.has('arrowdown')?1:0),side=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0);const analog=stick.id!==null;
 if(analog){fw=stick.fw;side=stick.side}
 const speed=analog?Math.min(1,Math.hypot(fw,side)):1;
 // Keep the surface transition stable despite small thumb movements.
 const input=analog?'pad':fw+','+side;
 if(analog&&carry&&(!speed||carry.fw*fw+carry.side*side<.94*speed))carry=null;
 if(carry&&carry.input!==input)carry=null;
 
 if(fw||side){
  hidden=0;const angle=n[1]===0?0:analog?viewYaw:yaw;
  let cf=V.add(V.mul(f,Math.cos(angle)),V.mul(r,Math.sin(angle))),cr=V.add(V.mul(r,Math.cos(angle)),V.mul(f,-Math.sin(angle)));
  let dir=carry?.dir||V.norm(V.add(V.mul(cf,fw),V.mul(cr,side))),oldN=n.slice();
  heading=dir;surfaceMove(V.mul(dir,dt*speed*(round?2.1:keys.has('shift')?1.65:1.1)));
  if(V.dot(oldN,n)<.5){
   carry=(oldN[1]===0&&n[1]===0)?null:{input,fw:fw/speed,side:side/speed,dir:heading.slice()};updateHud()
  }
  moveAmount=1;moved=true
 }}
 if(round&&p[2]<6.45){p[2]=6.45;if(partition)land()}
 trackCrew();
 if(!round&&!dialogue)roam(residents(),dt,p,blocked,locals);
 if(round){tickRound(dt);return}
 let near=locals.reduce((a,b)=>V.len(V.sub(a.pos,p))<V.len(V.sub(b.pos,p))?a:b);let nd=Math.hypot(near.pos[0]-p[0],near.pos[2]-p[2]);let threatened=n[1]>.5&&p[1]<.3&&nd<1.25&&t>distracted&&t>hidden&&!dialogue;if(threatened)danger+=dt*.28;else danger-=dt*.19;danger=clamp(danger,0,1);if(danger>=1)respawn(tr('chased'));$('#suspicion').classList.toggle('hidden',danger<.07||dialogue!==null);$('#dangerBar').style.width=danger*100+'%';
 currentTarget=dialogue?null:targets();const nearestBug=insectPos.reduce((a,b)=>Math.min(a,V.len(V.sub(b,p))),100);let hint=$('#hint');if(!dialogue&&partition&&!currentTarget){hint.classList.remove('hidden');hint.textContent=tr('aroundDoor')}else if(!dialogue&&currentTarget){hint.classList.remove('hidden');let text=currentTarget.item?txt(currentTarget.item.name):currentTarget.kind==='person'?tr('listen')+' · '+currentTarget.person.name+(state.clues.includes(currentTarget.person.id)?' ✓':''):currentTarget.buddy?tr('join')+' '+currentTarget.buddy.name:tr(currentTarget.kind);hint.replaceChildren();let b=document.createElement('b');b.textContent=currentTarget.item?.action==='chirp'?'Q':'E';hint.append(b,document.createTextNode(text))}else if(!dialogue&&nearestBug<1.85){hint.classList.remove('hidden');hint.textContent='Space · '+tr('catchHint')}else hint.classList.add('hidden');
 $('#weatherText').textContent=tr(t%100>73?'rain':'weather');const minute=42+Math.floor(t/12);$('#clock').textContent=String(19+Math.floor(minute/60)).padStart(2,'0')+':'+String(minute%60).padStart(2,'0');
}
// World-up never follows the gecko's feet. Interpolate angles rather than
// lerping opposing eye offsets through zero at the floor/ceiling transition.
let tilt=-.55,viewYaw=0,shoulder=[0,0,0];
function render(time,dt){
 const blend=1-Math.exp(-dt*10);
 const desired=clamp(pitch-.12+(first?0:-.57*n[1]),-1.35,1.35);
 tilt+=clamp((desired-tilt)*blend,-dt*1.65,dt*1.65);
 viewYaw+=Math.atan2(Math.sin(yaw-viewYaw),Math.cos(yaw-viewYaw))*blend;
 const f=[Math.sin(viewYaw),0,-Math.cos(viewYaw)],r=[Math.cos(viewYaw),0,Math.sin(viewYaw)];
 // A shallow side offset shows the back of a wall-clinging gecko without rolling.
 const side=n[1]===0&&!first?V.mul(n,.38*zoom*(1-Math.abs(V.dot(n,f)))):[0,0,0];
 shoulder=V.mix(shoulder,side,1-Math.exp(-dt*5));
 const view=[f[0]*Math.cos(tilt),Math.sin(tilt),f[2]*Math.cos(tilt)];
 let eye,target;
 if(!active){eye=[.35,1.45,12.55];target=[.3,.95,4.1]}
 else if(first){
  eye=V.add(p,V.mul(n,.155));target=V.add(eye,view)
 }else{
  target=V.add(p,V.mul(n,.055));
  eye=V.add(V.sub(target,V.mul(view,zoom)),shoulder)
 }
 cameraEye=eye;cameraTarget=target;
 let m=new Mesh();
 // People are baked into the static world; avoid rebuilding five meshes each frame.
 if(danger>.2){const person=locals.find(person=>Math.hypot(person.pos[0]-p[0],person.pos[2]-p[2])<2);if(person)m.sphere([person.pos[0]+.4,1.5,person.pos[2]-.3],[.1,.16,.035],[.3,.41,.31],8,4)}
 if(!first||!active)gecko(m,p,n,heading,time,moveAmount>0,tail,.54,!!partition&&!!n[0]);else{for(let side of [-1,1]){let foot=V.add(p,V.add(V.mul(r,side*.11),V.add(V.mul(f,.22),V.mul(n,.025))));m.sphere(foot,[.025,.012,.03],[.75,.7,.52],6,3)}}
 if(active&&!round)for(const item of remaining())evidenceMesh(m,item,time);
 drawCrew(m,time);if(round)drawRound(m,round,time);
 if(droppedTail&&t<droppedTail.until){let a=droppedTail.p,dir=droppedTail.f;m.tube(a,V.add(a,V.mul(dir,-.3)),.025,[.66,.63,.47],6,.002)}
 if(tongue&&t<tongue.until)m.tube(tongue.start,tongue.end,.008,[.72,.35,.31],5);
 insectPos=round&&round.mode!=='hunt'?[]:insects(m,time,light,settings.quality==='low',t<eatenUntil?eatenIndex:-1,round?.target);
 for(let i=0;i<3;i++){let a=time*1.4+i*Math.PI*2/3;m.box([Math.cos(a)*.45,3.34,.5+Math.sin(a)*.45],[.9,.025,.13],[.29,.37,.3],-a)}
 m.tube([.9,.04,-2.15],[.9+(t<tinTilt?.18:0),t<tinTilt?.12:.27,-2.15],.11,[.36,.5,.36],8);m.tube([2.2,0,5.4],[2.2,.35,5.4],.2,[.38,.5,.49],8,.24);
 const lines=[];let count=settings.quality==='low'?60:115;for(let i=0;i<count;i++){let x=Math.sin(i*51.3)*12,z=13.2+((i*1.73)%8),y=4.8-((time*(t%100>73?3.5:2.3)+i*.37)%5);let c=[.43,.58,.57];lines.push(x,y,z,0,1,0,...c,x-.035,y-.24,z,0,1,0,...c)}
 renderer.pixelCap=settings.quality==='low'?1:1.5;renderer.render(cameraEye,cameraTarget,m,lines,[0,1,0],active&&!first?p:null,n);
 if(active){PEOPLE.forEach((person,i)=>{let d=V.len(V.sub(person.pos,p)),pos=project([person.pos[0],1.94,person.pos[2]],renderer.vp,renderer.width,renderer.height),el=nameLabels[i];let visible=!round&&address[person.id]===home&&!dialogue&&pos&&d<4.5&&Math.hypot(pos[0]-renderer.width*.5,pos[1]-renderer.height*.5)>90&&pos[0]>15&&pos[0]<renderer.width-15&&pos[1]>70&&pos[1]<renderer.height-100;el.style.display=visible?'block':'none';if(visible){el.style.left=pos[0]+'px';el.style.top=pos[1]+'px';el.textContent=(state.clues.includes(person.id)?'✓ ':'◌ ')+person.name}})}
}
let mapElapsed=0;
function loop(now){const realDt=(now-last)/1000||.016,dt=Math.min(realDt,.05);last=now;const play=active&&screen==='play';if(play)update(dt);let anim=play?t:active?t:now/1000*.3;try{if((play&&!round?.rule.mini)||screen==='welcome')render(anim,dt)}catch(e){console.error(e);$('#boot').style.display='grid';$('#boot').textContent='画面暂时中断，请刷新。Please reload. '+e.message;return}mapElapsed+=dt;if(mapElapsed>.12){mapElapsed=0;if(play&&!round)minimap()}fpsElapsed+=realDt;frames++;if(fpsElapsed>1){fpsValue=Math.round(frames/fpsElapsed);$('#fps').textContent=`${fpsValue} FPS · ${renderer.draws} draws · ${Math.round(renderer.vertices/3/1000)}k tris`;fpsElapsed=0;frames=0}requestAnimationFrame(loop)}
if('speechSynthesis' in window){loadVoices();speechSynthesis.addEventListener('voiceschanged',loadVoices)}
updateText();requestAnimationFrame(loop);
