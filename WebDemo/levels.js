const beat=(area,x,z,name,text,kind='talk',intro='')=>({area,x,z,name,text,kind,intro});
const routes=[null,[{area:'valley'}],[
 beat('port',-4,-4,'合上羊圈门栓','朋友接过绳索，替我看守羊群。今天还有时间，先换一本书吧。','talk','海峡的另一边就是非洲。先安顿好羊群。'),
 beat('port',4,-9,'在旧书摊换书','摊主找给我一本更厚的书。隔壁面包师说，他年轻时也想远行，后来把路费全花在了这间铺子上。'),
 beat('port',-6,-13,'穿过珠帘，重述梦境','老妇人握住我的手。梦里的画面，是按什么顺序出现的？','dream'),
 beat('port',3,-17,'坐在广场长椅上','老人用树枝在尘土中写下我父母的名字。他自称撒冷王，要用十分之一的羊，换一条寻宝的线索。','talk','长按空格，看看老人斗篷下的光。'),
 beat('port',3,-17,'听两滴油的寓言','端稳两滴油，也别错过长廊两旁的风景。','oil'),
 beat('port',-4,-4,'交出羊群与牧羊杖','六只羊给撒冷王，其余的托付给朋友。我把牧羊杖留在了栅栏边。','talk','次日清晨，再去羊圈看它们一眼。'),
 beat('port',2,-24,'接过乌陵与土明','撒冷王把一黑一白两块石头放入我手中。黑石代表是，白石代表否。','stones','试着再按一次 F。然后去码头找撒冷王。'),
 beat('port',0,-28,'登上渡船','白色的塔里法越来越远。我的口袋里有卖羊的钱，还有两块石头。')
],[
 beat('shop',-3,-4,'与西语青年交谈','周围的人都在说我听不懂的话。只有他听懂了我，还愿意帮我买骆驼。我把钱袋交给他。','talk','◇　△　◇　□　○　……　有人听得懂我的话吗？'),
 beat('shop',4,-9,'凝视镶宝石的剑','我只看了那把剑一会儿。回过头，人群里已经找不到他了。','sword'),
 beat('shop',-2,-12,'捡起滑落的宝石','口袋破了，两块石头落在石阶上。我可以只记得自己被骗，也可以记得，自己本来就是来冒险的。','lost','夜幕落下，钱袋和青年都消失了。'),
 beat('shop',0,-21,'推开水晶店的门','我能替你擦杯子，换一顿饭吗？老板递来一块布。','talk','天亮了。坡顶有一家蒙尘的小店。'),
 beat('shop',-3,-24,'擦亮水晶杯','杯子刚擦亮，就有人进门。老板留下我做帮工。','clean'),
 beat('shop',-5,-21,'搭起展示架','路过的人开始驻足。盘缠攒到了四成。','build','几个月过去。◇ 好看 △　水晶杯 □'),
 beat('shop',-3,-24,'擦亮雕花瓶','老板望着麦加的画像。他说，自己怕实现了朝圣的梦想，往后就没有盼头了。','clean'),
 beat('shop',5,-21,'支起薄荷茶摊','爬坡的客人正好口渴，水晶杯里的薄荷茶成了招牌。','build','客人：这一路 □　真想喝杯茶……'),
 beat('shop',-3,-24,'擦亮水晶灯','十一个月。盘缠已经足够买回一百二十只羊。我终于能听懂街上的每一句话。','clean','客人：这里的薄荷茶真好喝！'),
 beat('shop',2,-25,'收拾行囊','桌上放着一张回乡的船票和一张沙漠地图。老板默默倒了最后一杯茶。','map'),
 beat('shop',8,-30,'加入商队','我回头看了最后一眼。茶摊还在冒着热气。驼铃响了。')
],[
 beat('caravan',-3,-5,'结识英国人','他带了一整箱书，正在找一名炼金术士。我借来一本，他却看上了我的两块石头。','talk','穿过沙海，前往法尤姆。'),
 beat('caravan',1,-31,'坐到篝火旁','赶驼人：地震带走了我的果园。今天有一堆火，明天有一条路，这就够了。','talk','按 Tab 翻开典籍，再合上它听驼铃。'),
 beat('caravan',0,-57,'翻过沙丘','沙丘背后出现第一片绿色。法尤姆到了。'),
 beat('oasis',2,-8,'走到水井边','陶罐里的水滴落。她告诉我，她叫法蒂玛。那一刻，四周的声音都远了。'),
 beat('oasis',2,-8,'次日，重返水井','我开始想，能不能在这里留下来。也许这片绿洲就是我的宝藏。'),
 beat('oasis',2,-8,'第三日，听她的回答','法蒂玛：我知道沙漠的风会远行。去吧，我会每天来井边打水。'),
 beat('oasis',-7,-15,'观察双鹰','暗红色沙尘中，骑兵冲进了棕榈林！必须立刻去找长老。','hawks','西侧沙丘有两只鹰盘旋。'),
 beat('oasis',5,-21,'向长老陈述预言','长老：明天我们会拿起武器。若没有敌人，你将为这句话付出生命。'),
 beat('oasis',-2,-26,'直面黑衣骑士','弯刀放下了。骑士说：明天日落，到沙漠南边来找我。','still','月色里，白马挡住了去路。')
],[
 beat('camp',0,-6,'听首领的赌约','我们被士兵截下。炼金术士向首领许诺：三天之后，这个少年能化作一阵风。'),
 beat('camp',0,-14,'与万物共鸣','向沙漠、风、太阳借一口气。','breath','第三天正午，走向悬崖。'),
 beat('giza',0,-6,'翻过最后一道沙丘','终于，金字塔就在眼前。泪水落在沙地上，一只金甲虫从那里爬了出来。'),
 beat('giza',0,-20,'跟随金甲虫挖沙','强盗抢走了黄金。头目笑道：我还梦见西班牙有座废教堂，树下藏着宝贝呢。谁会为一个梦跑那么远？','dig'),
 beat('giza',0,-20,'想起无花果树','我在沙坑里笑了。那棵树下，曾经是我的枕边。'),
 beat('home',-3.55,2.45,'挖开无花果树根旁的土','箱子里盛着金币和宝石。我把乌陵与土明轻轻放在上面。'),
 beat('home',-3.55,2.45,'留下一枚金币','还记得塔里法那位老妇人吗？我答应过，要留给她十分之一。'),
 beat('home',0,5,'迎向海峡吹来的风','穿过拱门，听见树叶在风中轻响。')
]];

let level={};
const ocean=0x278baf,sand=0xe8b260,teal=0x216574;
function sceneLight(night=false,sunset=false){
 level.night=Number(night);level.dusk=Number(sunset);
}
const fogDay=new T.Color(0xffedca),fogDusk=new T.Color(0xffb67b),fogNight=new T.Color(0x344063);
const sunDay=new T.Color(0xffe2a1),sunDusk=new T.Color(0xffa55d),sunNight=new T.Color(0x8ba7ff);
function lightTick(dt){
 const blend=1-Math.exp(-dt*2.2);
 const n=skyTone.night.value+=(level.night-skyTone.night.value)*blend;
 const d=skyTone.dusk.value+=(level.dusk-skyTone.dusk.value)*blend;
 skyTone.time.value=t;
 scene.fog.color.copy(fogDay).lerp(fogDusk,d).lerp(fogNight,n);
 sun.color.copy(sunDay).lerp(sunDusk,d).lerp(sunNight,n);
 sun.intensity=2.32+.58*d-1.64*n;ambientLight.intensity=1.63-.52*d-.98*n;
 sun.position.y=29-d*18;
 // Keep the directional light's shadow map centred on the travelling caravan.
 const z=area==='caravan'?player.z-4:-12;
 sun.position.z=z-27;sun.target.position.z=z;
}
function loadArea(id){
 if(level.root){
  if(level.pen)for(const s of sheep)scene.add(s.root);
  scene.remove(level.root);
  // Only dispose resources allocated for this region, not shared primitive geometry.
  for(const item of level.owned)item.dispose();
 }
 area=id;level={root:group(scene),owned:[],animated:[]};
 const valley=id==='valley'||id==='home';
 valleyMeshes.forEach(o=>o.visible=valley);blocks.length=0;
 Object.assign(bounds,{width:21,front:-29,back:6});
 yaw=facing=0;pitch=id==='giza'?.012:.185;player.x=player.z=0;distance=zoom=chapter===1&&greeting?4.05:5.3;
 sceneLight(false,id==='home');
 height=valley?meadowHeight:id==='shop'?(x,z)=>clamp((-z-13)*.4,0,2.8):()=>0;
 if(valley)blocks.push(...valleyBlocks);
 if(id==='port'||id==='shop')town(id==='port');
 else if(id!=='valley')wilderness(id);
 cameraLength=distance;
 decorateArea();
 level.light=rock(level.root,glow,0,0,0,.29,.49,.29);level.light.visible=chapter>1;
 if(chapter>1){$('veil').animate([{opacity:1},{opacity:0}],{duration:850});activeTime=t}
}
function at(x,z,parent=level.root){return group(parent,x,height(x,z),z)}
function person(x,z,cloth,headdress,beard=false){
 const g=at(x,z);g.rotation.y=pi;
 const head=group(g,0,1.55,0),arms=[],phase=rand()*tau;
 for(let s of [-1,1]){
  box(g,bark,.13*s,.24,0,.18,.48,.22);
  const arm=group(g,s*.32,1.26,0);arms.push(arm);rod(arm,cloth,0,-.24,0,.17,.55);ball(arm,0xbf723e,0,-.56,0,.16,.16,.16);
  ball(head,0x301d19,.103*s,.01,-.223,.06,.078,.04);
  ball(head,chalk,.103*s+.008,.024,-.245,.015,.019,.012);
  ball(head,0x492c20,.108*s,.083,-.213,.085,.024,.025).rotation.z=-s*.18;
 }
 const gown=new T.CylinderGeometry(.27,.42,.99,9);level.owned.push(gown);
 shape(g,gown,cloth,0,.84,0,1,1,1);ball(head,0xd78a59,0,0,0,.53,.57,.5);
 ball(head,headdress,0,.21,.03,.64,.39,.61);rod(head,headdress,0,.14,0,.68,.103);rod(g,headdress,0,1.29,0,.7,.145);
 rod(g,wood,0,.85,0,.7,.104);rod(g,0xe3b464,0,.39,0,.837,.05);
 ball(head,0xbb6746,0,-.049,-.244,.059,.062,.06);
 if(beard)rock(head,headdress,0,-.21,-.135,.43,.28,.28);
 else box(head,bark,0,-.09,-.229,.101,.024,.019);
 contact(g,1.06,.8);
 level.animated.push(dt=>{
  if(!g.visible)return;
  const close=dist(g.position,player)<4.5;
  const turn=close?clamp(wrap(-dir(g.position,player)-g.rotation.y),-.93,.93):.18*Math.sin(t+phase);
  head.rotation.y+=(turn-head.rotation.y)*(1-Math.exp(-dt*5));
  head.rotation.x=Math.sin(t*2+phase)*.045;
  arms[0].rotation.x=close?.72+.22*Math.cos(3*t+phase):.08*Math.cos(t+phase);
  arms[1].rotation.x=.11*Math.sin(t+phase);
 });
 return g;
}
function stall(x,z,col,parent=level.root){const g=at(x,z,parent);
 box(g,wood,0,.43,0,3,.86,1.2);box(g,bark,0,.9,0,3.32,.12,1.3);
 for(let s of [-1,1])rod(g,bark,s*1.48,1.32,0,.095,2.64);
 for(let i=-4;i<=4;i++){
  box(g,i%2?col:chalk,i*.39,2.55,0,.39,.11,2.41).rotation.x=.14;
  box(g,i%2?col:chalk,i*.39,2.27,1.18,.39,.29,.09);
 }
 return g;
}
function cups(g){for(let i=-3;i<=3;i++){
 const c=i%2?0x76dfed:0xc0f3ff;rod(g,c,i*.37,1.16,.06,.25,.41);rod(g,chalk,i*.37,1.36,.06,.27,.05);
}}
function house(x,z,col,roof){const g=at(x,z),h=3+rand()*3;
 box(g,col,0,h*.5-.6,0,5,h+1.2,5);box(g,roof,0,h,0,5.4,.3,5.4);
 for(const side of [-1,1]){
  box(g,teal,side*2.51,1.17,0,.07,2.34,1.3);
  for(let i of [-1,1]){box(g,teal,side*2.51,h-.9,1.4*i,.08,.92,.88);box(g,chalk,side*2.57,h-1.4,1.4*i,.3,.14,1.15)}
 }block(x,z,5,5,h);
}
function town(port){
 const g=level.root;bounds.width=10;bounds.front=port?-29.6:-32;
 box(g,port?0xe6c9a3:0xd38b53,0,-.3,port?-9:-4,29,.6,port?33:18);
 if(port){
  box(g,ocean,0,-.51,-65,180,.34,91);
  for(let i=0;i<70;i++)box(g,chalk,rand()*100-50,-.32,-27-rand()*32,.8+rand()*4,.03,.09);
  for(let i=0;i<18;i++)box(g,wood,0,.025,-24-i*.35,4,.1,.32);
  for(let s of [-1,1]){
   block(s*6.6,-27.7,9,4.4,0);
   rod(g,bark,s*1.9,1,-28,.16,2);rod(g,bark,s*1.9,1,-25,.16,2);
  }
  ball(g,bark,0,-.1,-31,6.4,1.7,3.2);rod(g,bark,0,3,-31,.16,6);
  const sail=new T.BufferGeometry();level.owned.push(sail);sail.setAttribute('position',new T.Float32BufferAttribute([-.05,5.9,0,-2.75,1.3,0,-.05,1.3,0,.12,5.45,0,.12,1.32,0,2.1,1.32,0],3));sail.computeVertexNormals();shape(g,sail,chalk,0,0,-31,1,1,1);
  for(let i=0;i<6;i++){
   rod(g,bark,-6.5+i,.59,-5,.12,1.18);box(g,wood,-6.5+i,.71,-5,1,.15,.12);
  }block(-4,-5,6,.24,1);
  const pen=level.pen=group(g);
  sheep.forEach((s,i)=>{s.root.visible=true;s.root.position.set(-6+i%3*1.35,0,-6.2-Math.floor(i/3)*1.35);s.root.rotation.y=pi+i*.15;pen.add(s.root)});
  level.animated.push(()=>{if(pen.visible)sheep.forEach((s,i)=>poseLamb(s,i,0,'graze'))});
  const books=stall(4,-10,teal);block(4,-10,3,1.2,1);
  for(let i=0;i<6;i++)box(books,i%2?0x9b392c:chalk,.5*(i%3)-.5,1+i*.072,0,.52,.12,.69).rotation.y=i*.31;
  const room=at(-6,-14);box(room,0x641d2d,0,1.86,0,4,3.8,.34);block(-6,-14,4,.4,3.8);
  for(let i=-7;i<=7;i++)rod(room,i%2?0xcb9849:terra,i*.25,1.53,.23,.07,3.1);
  scatter(books);scatter(room);person(-6,-13,0x9f3642,0xe3a543);
  box(g,wood,3,.44,-17.45,3,.26,.79);box(g,bark,3,.74,-17.76,3,.78,.13);block(3,-17.45,3,.8,1);
  level.king=person(4.9,-17,0x735751,chalk,true);level.armor=ball(level.king,glow,0,1,-.33,.4,.4,.13);
 }else{
  for(let i=0;i<14;i++)box(g,0xe9b476,0,.1*i-.02,-13.25-.5*i,21,.2*(i+1),.5);
  box(g,0xdca96b,0,1.3,-28,23,3,16);
  scatter(stall(-4,-5,0xd95c2c));block(-4,-5,3,1.2,1);
  level.guide=person(-2,-4,teal,0x432717);
  const sword=stall(4,-10,0x783f61);block(4,-10,3,1.2,1);
  box(sword,0xdffaff,0,1.57,.16,.14,1.42,.14).rotation.z=.92;box(sword,glow,.58,1.2,.16,.1,.65,.18).rotation.z=-.65;
  const shop=at(0,-27);box(shop,0xf2d093,0,2,0,14,4,.35);box(shop,terra,0,4,2,15,.35,6);
  for(let s of [-1,1])rod(shop,bark,s*6.6,2,4,.26,4);
  person(2,-25,teal,chalk,true);const shelf=at(-3,-24);box(shelf,wood,0,.5,0,3,1,1.15);cups(shelf);block(-3,-24,3,1.15,1);
  // Leave a broad passage on either side to the caravan.
  block(0,-27,14,.35,4);level.rack=stall(-5,-21,0x349f96);cups(level.rack);
  level.tea=stall(5,-21,0xc64628);cups(level.tea);ball(level.tea,0xf9bc45,0,1.44,0,.75,.72,.75);
  scatter(shelf);scatter(level.rack);scatter(level.tea);
  level.buyers=[person(-6,-20,0x466daa,0x944928),person(6,-20,0xf3bc43,0xfaf0d4)];
 }
 for(let s of [-1,1])for(let i=0;i<(port?5:6);i++)house(s*11.8,2-i*5.6,port?chalk:pick([0xbb633e,0xe29b5e,0xe7a75f]),port?terra:bark);
}
function syncLevel(){
 sceneLight((area==='shop'&&step===2)||area==='giza'||(area==='oasis'&&objective().kind==='still'),area==='home'||(area==='port'&&step===5));
 if(area==='port'){
  level.pen.visible=step<=5;level.king.visible=step>=3;
  if(step>=6)level.king.position.set(2,0,-24);
 }
 if(area==='shop'){
  level.guide.visible=step<=1;level.rack.visible=step>=6;level.tea.visible=step>=8;
  level.glass.visible=step>=5;
  level.buyers[0].visible=level.rack.visible;level.buyers[1].visible=level.tea.visible;
 }
 if(area==='home'){level.chest.visible=step>routes[5].length-3;level.coin.visible=step===routes[5].length-1}
}
function tickLevel(dt){
 level.light.visible=!trial&&!reading&&dist(player,objective())>2.35;level.light.rotation.y=t*2;level.light.position.y=height(objective().x,objective().z)+2.35+.13*Math.sin(t*3);
 if(area==='port')level.armor.visible=wind>.4;
 if(area==='shop'&&step===1)level.guide.position.lerp(vec(2,0,-9),1-Math.exp(-dt*.8));
}

function palm(x,z){const g=at(x,z);rod(g,bark,0,2,0,.34,4);
 for(let i=0;i<8;i++){
  const branch=group(g,0,4,0);branch.rotation.y=tau*i/8;
  rock(branch,i%2?0x378467:0x609448,0,.12,1.05,.85,.41,3.45).rotation.x=.16*Math.cos(i);
 }
 block(x,z,.38,.38,4);
}
function mount(parent,x,z,color,camel){
 const g=group(parent,x,0,z);ball(g,color,0,1.22,0,.95,1.11,2.1);
 const legs=[];
 for(const side of [-1,1])for(const end of [-1,1]){
  const leg=group(g,.31*side,1.12,.68*end);legs.push(leg);rod(leg,color,0,-.54,0,.17,1.08);box(leg,bark,0,-1.04,-.04,.19,.17,.26);
 }
 ball(g,color,0,1.95,-.94,.42,1.75,.53).rotation.x=-.35;ball(g,color,0,2.74,-1.38,.48,.48,.89);
 ball(g,0x352624,.2,2.81,-1.46,.11,.11,.11);box(g,terra,0,1.52,.1,1, .54,1.23);
 contact(g,1.78,3);
 if(camel){
  rock(g,color,0,1.82,0,.7,.8,.91);
  for(let side of [-1,1]){box(g,teal,side*.49,1.3,.22,.26,.55,.78);box(g,sand,side*.49,1.33,.22,.28,.086,.81)}
  let stride=x*5,previous=parent.position.z,amplitude=0;
  level.animated.push(dt=>{
   const delta=parent.position.z-previous;previous=parent.position.z;stride+=Math.abs(delta)*2.9;
   amplitude+=(Math.min(.42,Math.abs(delta)/Math.max(.01,dt)*.22)-amplitude)*(1-Math.exp(-dt*8));
   legs.forEach((leg,i)=>leg.rotation.x=amplitude*Math.sin(stride+(i===0||i===3?pi:0)));
   g.position.y=.016+.06*amplitude*Math.abs(Math.cos(stride));
  });
 }return g;
}
function wilderness(id){
 const g=level.root;
 if(id==='home'){
  player.z=-1;yaw=facing=pi;
  level.chest=at(-3.55,2.45);box(level.chest,wood,0,.3,0,1.3,.6,.78);
  box(level.chest,bark,0,.81,-.34,1.3,.53,.13).rotation.x=-.32;
  for(let i=0;i<16;i++)rod(level.chest,glow,rand()-.5,.63+rand()*.08,rand()*.6-.3,.19,.065);
  return;
 }
 const flying=id==='camp';
 bounds.front=id==='caravan'?-61:-30;
 box(g,id==='oasis'?0xc6bd66:sand,0,-.35,-24,flying?460:210,.7,flying?460:150);
 for(let i=0;i<(flying?90:28);i++){
  const side=i%2?1:-1,x=side*(19+rand()*(flying?162:22)),z=flying?(rand()-.5)*310:8-rand()*92;
  rock(g,pick([0xe0a253,0xf1c272,0xd88640]),x,-3,z,22+rand()*11,10+rand()*8,36);
 }
 if(id==='caravan'){
  person(-3,-5,teal,0x633824);person(1,-31,0xa14525,chalk,true);
  const train=group(g,5,0,-6);
  for(let i=0;i<5;i++)mount(train,Math.sin(i),-i*3.8,0xb36c34,true);
  const fire=at(0,-31);for(let i=0;i<6;i++)rock(fire,i%2?glow:terra,rand()-.5,.3,rand()-.5,.32,rand()+.4,.32);
  const warmth=new T.PointLight(0xff7722,6,9);warmth.position.set(0,1,-31);g.add(warmth);
  level.animated.push(dt=>{train.position.z+=(Math.max(-43,player.z-4)-train.position.z)*(1-Math.exp(-dt*3));train.position.x=4+Math.sin(train.position.z*.2);fire.scale.y=.93+.17*Math.sin(t*14);warmth.intensity=fire.scale.y*8;
   const campDist=Math.abs(player.z+31);level.night=clamp((19-campDist)/14,0,1);level.dusk=clamp(1-Math.abs(campDist-17)/10,0,1)});
  for(let i=-2;i<=2;i++)palm(i*4,-63+rand()*2);
 }else if(id==='oasis'){
  for(let i=0;i<12;i++)palm((i%2?-1:1)*(10+rand()*5),3-i*3);
  rod(g,0xba8050,0,.49,-8,2.85,1);rod(g,ocean,0,1.02,-8,2.56,.1);block(0,-8,2.6,2.6,1);
  person(2,-8,0x117b79,0xffab55);ball(g,terra,2.48,.82,-7.94,.54,.68,.53);
  shape(g,cone,0x9e3e2b,5,2.75,-24,10,5.5,9);person(5,-21,0x6c3552,chalk,true);
  const horse=mount(g,-2,-26,chalk,false);horse.rotation.y=pi;
  const rider=person(-2,-26,0x262030,0x251a22);rider.position.y=1.36;
  level.animated.push(()=>{horse.visible=rider.visible=objective().kind==='still'});
  for(let i of [-1,1]){
   const bird=group(g);for(let s of [-1,1])box(bird,0x33262b,s*.62,0,0,1.4,.12,.41).rotation.z=.27*s;
   level.animated.push(()=>{bird.position.set(-7+i*Math.sin(t*.88)*7,7+i*Math.sin(1.76*t),-22+Math.cos(t*.88)*4);bird.rotation.z=i*.29*Math.sin(t)})
  }
 }else if(flying){
  for(const side of [-1,1])for(let i=0;i<5;i++){
   shape(g,cone,i%2?terra:chalk,side*(9+i),2,-i*6,6,4,6);person(side*5,-i*6,0xa33621,0x682913);
  }
  person(2,-6,0x282032,0x2d2333,true);person(-2,-6,0xe8a235,chalk);
  level.pillar=rod(g,glow,0,35,-89,4.7,70);level.pillar.visible=false;
  level.stream=group(g);level.stream.visible=false;
  for(let i=0;i<50;i++)rock(level.stream,glow,0,0,0,.16,.14,.4);
 }else{
  const pyramid=new T.ConeGeometry(.5,1,4);level.owned.push(pyramid);
  for(let i=-1;i<=1;i++){
   const size=i===0?22:14;shape(g,pyramid,0xe5ab66,i*26,size*.49,-58+Math.abs(i)*10,size*2,size,size*2).rotation.y=pi/4+.18;
  }
  ball(g,glow,.5,.18,-20,.3,.23,.44);
  level.pit=rod(g,bark,0,.015,-20,.19,.03);
  level.animated.push(()=>{const r=step>3?1.8:trial?.kind==='dig'?.2+trial.index*.26:.2;level.pit.scale.set(r,.025,r)})
 }
}
