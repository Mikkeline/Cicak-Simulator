const lang=(zh,en,ms,ta)=>({zh,en,ms,ta});
export const levelText={
 start:lang('选择关卡','Choose a level','Pilih tahap','நிலையைத் தேர்ந்தெடு'),
 day:lang('第 {n} 关','Level {n}','Tahap {n}','நிலை {n}'),
 intro:lang('一条街，六桩怪事。<br>爬到人看不到的地方，找出真相。','One street. Six mysteries.<br>Go where the neighbours can’t.','Satu jalan, enam misteri.<br>Siasat tempat yang jiran tak nampak.','ஒரு தெரு. ஆறு புதிர்கள்.<br>மனிதர்களுக்குத் தெரியாத இடங்களைத் தேடு.'),
 introHelp:lang('探索现场 50% · 邻里故事 50%','50% exploration · 50% story','50% teroka · 50% cerita','50% தேடல் · 50% கதை'),
 taskMeal:lang('现场探索','Explore','Teroka','தேடல்'),
 taskClues:lang('邻里故事','Story','Cerita','கதை'),
 taskSolve:lang('打开手帐推理','Solve in journal','Jawab dalam jurnal','பதிவில் பதில் சொல்'),
 endingTitle:lang('破案了，壁虎侦探！','Case closed, detective!','Kes selesai!','புதிர் தீர்ந்தது!'),
 nextNight:lang('下一关','Next level','Tahap seterusnya','அடுத்த நிலை'),
 finishedAll:lang('六关全破，整条街都瞒不过你！','All six cases solved!','Enam kes selesai!','ஆறு புதிர்களும் தீர்ந்தன!'),
 reset:lang('重玩本关','Replay level','Ulang tahap','மீண்டும் விளையாடு'),
 storageReset:lang('清除本关进度？伙伴和已解锁群聊会保留。','Reset this level? Crew and chats stay.','Set semula tahap ini? Geng dan sembang kekal.','இந்த நிலையை மீட்டமைக்கவா? நண்பர்களும் உரையாடல்களும் இருக்கும்.'),
 notEnough:lang('找齐 3 件证据，听任意 2 位 ✧ 邻居的说法。','Find 3 pieces of evidence and hear any 2 ✧ neighbours.','Cari 3 bukti dan dengar 2 jiran ✧.','3 தடயங்கள் தேடி 2 ✧ அயலவர்களிடம் கேள்.'),
 tutorial:lang('金色 ◆ 是证据，靠近按 E。M 换屋，J 看手帐，F 上墙或落地。','Gold ◆ marks evidence. E to inspect, M for houses, J for journal, F to climb.','◆ emas ialah bukti. E periksa, M tukar rumah, J jurnal, F panjat.','◆ தடயம். E ஆய்வு, M வீடு, J பதிவு, F ஏறு.'),
 doneCase:lang('已破案','Solved','Selesai','தீர்ந்தது'),
 streetHelp:lang('◆ 现场证据 · ✧ 关键人物 · ✓ 已听过。选门牌前往车棚。','◆ Evidence · ✧ Witness · ✓ Heard. Pick a porch.','◆ Bukti · ✧ Saksi · ✓ Didengar. Pilih rumah.','◆ தடயம் · ✧ சாட்சி · ✓ கேட்டது. வீடு தேர்ந்தெடு.'),
 caught:lang('水蚂蚁 +1','Termite +1','Kelkatu +1','ஈசல் +1'),
 wallFind:lang('爬上墙再调查','Climb the wall to inspect','Panjat untuk periksa','சுவரில் ஏறிப் பார்'),
 chirpFind:lang('啧啧两声试试 · Q','Try a chirp · Q','Cuba berbunyi · Q','குரல் கொடு · Q'),
 rooms:[
 lang('厨房','Kitchen','Dapur','சமையலறை'),lang('客厅','Lounge','Ruang tamu','கூடம்'),lang('前厅','Foyer','Ruang depan','முன்வாசல்'),lang('车棚','Porch','Anjung','வாசல்')
 ]
};
const item=(home,kind,p,name,note,action='inspect')=>({home,kind,p,name,note,action});
export const cases=[
 [
 item(0,'cup',[-.7,.53,1.42],lang('美禄冰','Milo ais','Milo ais','மைலோ ஐஸ்'),lang('杯身写着「😂 少冰」。谁用表情当名字？','The cup says “😂 less ice”. Who signs with an emoji?','Cawan tulis “😂 kurang ais”. Nama siapa tu?','கோப்பையில் “😂 ஐஸ் கம்மி”. இது யார் பெயர்?')),
 item(1,'phone',[2.35,.82,.98],lang('群聊手机','Group chat','Telefon jiran','குழு அரட்டை'),lang('消息下面 38 个表情，只有 4 个人回了「要」。','38 reactions. Only 4 people wrote yes.','38 reaksi. Cuma 4 orang tulis nak.','38 எதிர்வினைகள். 4 பேர் மட்டுமே ஆம் என்றனர்.')),
 item(2,'slip',[-4.82,1.95,8.1],lang('风吹上墙的单据','Windblown receipt','Resit di dinding','சுவர் ரசீது'),lang('嘛嘛档单据写着 38 杯，最后一杯的名字是「？」。','The mamak billed 38 drinks. The last customer is “?”.','Resit mamak ada 38 cawan. Pelanggan akhir “?”.','38 பானங்கள். கடைசி வாடிக்கையாளர் பெயர் “?”.'),'wall')
 ],[
 item(0,'sensor',[4.8,2.22,7.12],lang('感应灯','Motion sensor','Lampu sensor','உணரி விளக்கு'),lang('你爬过，灯就亮。幸好电费单没写你名字。','You move, it lights up. Good thing you don’t pay the bill.','Kau gerak, lampu menyala. Nasib baik bukan kau bayar bil.','நீ நகர்ந்ததும் விளக்கு எரிகிறது. நல்லவேளை நீ பில் கட்ட வேண்டாம்.'),'wall'),
 item(1,'paw',[.62,.06,8.5],lang('湿脚印','Wet prints','Jejak basah','ஈரத் தடம்'),lang('四个肉垫印，方向是 12 号。','Four toe pads, heading towards No. 12.','Empat jari kaki menuju rumah 12.','நான்கு விரல் தடம் 12 ஆம் வீடு நோக்கி.')),
 item(0,'bowl',[-1.26,.09,7.35],lang('猫碗','Cat bowl','Mangkuk kucing','பூனைக்கிண்ணம்'),lang('碗边勾着橘毛。你叫一声，铁闸外有尾巴动了。','Ginger fur on the rim. A tail twitches outside the gate.','Ada bulu oren. Ekor bergerak di luar pagar.','ஆரஞ்சு முடி. கதவுக்கு வெளியே ஒரு வால் அசைகிறது.'),'chirp')
 ],[
 item(0,'chair',[1,.1,9],lang('红胶椅','Red chair','Kerusi merah','சிவப்பு நாற்காலி'),lang('座位被擦干了，旁边还放着一把扇子。','Dry seat. A hand fan waits beside it.','Kerusi kering. Ada kipas tangan di sisi.','இருக்கை உலர்ந்துள்ளது. அருகில் விசிறி.')),
 item(1,'slip',[4.8,1.8,11.15],lang('校车时间表','Bus times','Jadual bas sekolah','பள்ளிப் பேருந்து நேரம்'),lang('五点半，校车就在转角停。','School bus, 5:30, just round the corner.','Bas sekolah berhenti di selekoh pukul 5.30.','5:30 மணிக்கு மூலையில் பள்ளிப் பேருந்து.'),'wall'),
 item(2,'bag',[.55,.1,4.9],lang('旧布袋','Cloth bag','Beg kain','துணிப்பை'),lang('两包咖椰面包，一包写着「给孙子」。','Two kaya buns. One says “for my grandson”.','Dua roti kaya. Satu bertulis “untuk cucu”.','இரண்டு காயா பன். ஒன்று பேரனுக்கு.'))
 ],[
 item(1,'box',[.95,.16,7.2],lang('神秘包裹','Parcel','Bungkusan','பார்சல்'),lang('盒子写着「请保持水平」。里面有人在搬家吗？','“Keep level.” Is someone moving house inside?','“Jangan senget.” Siapa pindah dalam kotak tu?','“சாய்க்காதே.” பெட்டிக்குள் யார் வீடு மாறுகிறார்?')),
 item(2,'cake',[1.72,.55,.8],lang('班兰蛋糕','Pandan cake','Kek pandan','பாண்டான் கேக்'),lang('插蜡烛的小孔已经戳好了。','Tiny holes for candles.','Lubang lilin dah siap.','மெழுகுவர்த்திக்கான துளைகள் தயார்.')),
 item(0,'slip',[-4.83,2.2,-2.85],lang('厨房便条','Kitchen note','Nota dapur','சமையல் குறிப்பு'),lang('「Mei 一进来就关灯。」落款是 Uncle。','“Lights off when Mei walks in.” Signed, Uncle.','“Tutup lampu bila Mei masuk.” Daripada Uncle.','“மேய் வந்ததும் விளக்கை அணை.” அங்கிள்.'),'wall')
 ],[
 item(0,'bowl',[.4,.1,7.2],lang('空果篮','Fruit basket','Bakul buah','பழக்கூடை'),lang('地上没有果壳，只有一条通往屋里的水痕。','No husk. A wet trail leads indoors.','Tiada kulit. Kesan air menghala ke dalam.','தோல் இல்லை. ஈரத் தடம் வீட்டுக்குள் செல்கிறது.')),
 item(2,'durian',[.6,.13,4.55],lang('榴莲壳样本','Durian husk','Kulit durian','துரியான் தோல்'),lang('这是塑料摆设！Ravi 家连假榴莲都喷了香水。','Plastic! Ravi even perfumed his fake durian.','Plastik! Durian palsu Ravi pun pakai minyak wangi.','பிளாஸ்டிக்! போலித் துரியானுக்கும் வாசனைத் திரவியம்.')),
 item(1,'box',[-3.64,.72,-4.82],lang('冰箱门缝','Fridge door','Pintu peti sejuk','குளிர்சாதனக் கதவு'),lang('你一叫，Oliver 就把冰箱门按紧了。味道还是出来了。','Oliver pushes the fridge shut. The smell gets out anyway.','Oliver tekan pintu peti sejuk. Bau tetap keluar.','ஆலிவர் கதவை அழுத்தியும் வாசனை வெளியே வந்தது.'),'chirp')
 ],[
 item(1,'chair',[.75,.1,10.6],lang('叠起来的椅子','Stacked chairs','Kerusi bertindan','அடுக்கிய நாற்காலிகள்'),lang('椅脚贴着社区礼堂的编号。','Community hall numbers under the seats.','Ada nombor dewan komuniti di bawah kerusi.','நாற்காலியில் சமூக மண்டப எண்கள்.')),
 item(2,'bag',[.35,.14,4.82],lang('打包袋','Takeaway bag','Beg bungkus','உணவுப் பை'),lang('四十包椰浆饭，辣椒另外包了四十一份。','40 nasi lemak packets and 41 sambals.','40 nasi lemak, 41 bungkus sambal.','40 நாசி லெமாக், 41 சம்பல் பொட்டலம்.')),
 item(0,'slip',[4.82,2.04,7.4],lang('邻里通告','Notice','Notis taman','குடியிருப்பு அறிவிப்பு'),lang('「Potluck，卸完椅子请立刻移车。」','“Potluck. Please move your car after unloading chairs.”','“Jamuan potluck. Alih kereta selepas turunkan kerusi.”','“விருந்து. நாற்காலிகளை இறக்கியதும் காரை நகர்த்தவும்.”'),'wall')
 ]
];
export function evidenceMesh(m,item,t){
 const {kind,p:[x,y,z]}=item,red=[.91,.21,.12],gold=[1,.78,.24],cream=[1,.93,.77],green=[.26,.58,.24],ink=[.16,.22,.21];
 const at=(a,b,c)=>[x+a,y+b,z+c],box=(a,b,c,w,h,d,col)=>m.box(at(a,b,c),[w,h,d],col);
 let height=.38;
 switch(kind){
 case 'cup':
  m.tube(at(0,-.08,0),at(0,.18,0),.085,[.48,.25,.1],9,.115);
  box(0,.2,0,.23,.03,.23,cream);box(.04,.29,0,.018,.22,.018,red);break;
 case 'phone':
  box(0,0,0,.29,.055,.49,ink);box(0,.03,0,.25,.01,.42,green);
  for(let i=0;i<3;i++)box(i%2?.03:-.03,.04,.12-i*.12,.15,.01,.07,cream);break;
 case 'sensor':
  box(0,0,0,.2,.36,.51,ink);box(-.11,0,0,.04,.23,.41,gold);break;
 case 'slip':
  box(0,0,0,.04,.64,.44,cream);
  for(let j=0;j<5;j++)box(-Math.sign(x)*.026,.2-j*.1,0,.01,.035,.3-j*.03,j?ink:red);height=.53;break;
 case 'paw':
  for(let i=0;i<3;i++){let a=(i%2)*.2;
   m.sphere(at(a,-.035,i*.34),[.09,.018,.068],ink,6,3);
   for(let j=-1;j<=1;j++)m.sphere(at(a+.07*j,-.035,i*.34-.105),[.028,.018,.042],ink,5,3)
  }break;
 case 'chair':
  for(let i=0;i<=(item.home===1?2:0);i++){
   box(0,.37+i*.09,0,.72,.09,.65,red);box(0,.75+i*.09,-.31,.72,.7,.06,red);
   for(const side of [-1,1])for(const k of [-1,1])box(side*.29,.13+i*.09,.25*k,.07,.46,.07,red)
  }height=1.5;break;
 case 'durian':
  m.sphere(at(0,.14,0),[.25,.24,.23],green,9,5);
  for(let i=0;i<15;i++){let a=i*2.4,b=i*.105;m.tube(at(0,.14,0),at(.32*Math.cos(a)*Math.cos(b),.14+.32*Math.sin(b),.32*Math.sin(a)*Math.cos(b)),.16,[.6,.66,.17],4,.001)}
  height=.65;break;
 case 'cake':
  m.tube(at(0,-.1,0),at(0,.16,0),.26,green,12);m.tube(at(0,.16,0),at(0,.2,0),.27,cream,12);
  for(let i=-1;i<=1;i++)box(i*.1,.25,0,.03,.15,.03,red);height=.5;break;
 case 'bowl':m.tube(at(0,-.075,0),at(0,.07,0),.15,red,10,.24);m.tube(at(0,.07,0),at(0,.08,0),.195,ink,10);break;
 case 'bag':m.tube(at(0,-.08,0),at(0,.26,0),.27,green,4,.08);box(0,.26,0,.26,.04,.04,gold);break;
 default:box(0,.05,0,.5,.38,.44,[.82,.55,.32]);box(0,.05,0,.08,.4,.46,cream);height=.46
 }
 const h=height+.06*Math.sin(t*3);
 for(const sign of [-1,1])m.tube(at(0,h,0),at(0,h+sign*.16,0),.11,gold,4,.001)
}
