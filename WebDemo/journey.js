// Save only complete interactions. Each chapter keeps its own checkpoint for free selection.
const chapters=[null,
 ['第一章　/　安达卢西亚','风铃山谷','轻按 F 唤回眼前的羊，长按可唤醒睡羊。绕过断墙，在海边高坡按住空格倾听。集齐五只羊，面向木门按 E。'],
 ['第二章　/　塔里法','风起直布罗陀','在羊圈安顿羊群，换书、解梦，去广场找老人。交出羊群后，试试 F 和 Q。'],
 ['第三章　/　丹吉尔','蒙尘的水晶与薄荷茶','失去钱袋后，走到石阶边按 Q。爬上山坡，在水晶店擦亮器皿、搭架卖茶，选择下一段旅途。'],
 ['第四章　/　撒哈拉','沙海与双鹰预兆','按 Tab 借阅或收起典籍。到绿洲后，倾听井边的故事，在沙丘上观察双鹰，然后去向长老报告。'],
 ['第五章　/　吉萨与归途','化身为风与归途','在军营悬崖完成呼吸共鸣，迎风飞行。循着金甲虫的指引挖沙，然后回到旅程开始的地方。']];
const storeKey='windbell.web.v2',bounds={width:21,front:-29,back:6};
const baseControls=$('controls').innerHTML,touchAction=document.querySelector('[data-key="KeyF"]');
let chapter=1,step=0,area='',trial=null,reading=false,complete=false,progressBook={},storageOK=true,entered=0,savedUntil=0;
function applyOptions(){
 document.body.style.setProperty('--type-scale',$('typeSize').value);
 $('mute').style.display=muted?'':'none';$('sound').setAttribute('aria-pressed',String(!muted));resize();
}
function saveOptions(){
 try{localStorage.setItem('windbell.options',JSON.stringify({type:$('typeSize').value,assist:$('assist').checked,lite:$('lite').checked,muted}))}catch{storageOK=false}
}
try{
 const opts=JSON.parse(localStorage.getItem('windbell.options')||'{}');
 if(['1','1.23','1.46'].includes(opts.type))$('typeSize').value=opts.type;
 $('assist').checked=!!opts.assist;$('lite').checked=!!opts.lite;muted=!!opts.muted;
}catch{storageOK=false}
applyOptions();$('settings').onchange=()=>{applyOptions();saveOptions()};
function checkpoint(notify=false){
 progressBook[chapter]={step,complete,x:player.x,z:player.z,yaw,wind:heardWind,sheep:sheep.map(collected)};
 progressBook.last=chapter;
 try{localStorage.setItem(storeKey,JSON.stringify(progressBook))}catch{storageOK=false}
 if(notify){$('saved').textContent=storageOK?'✓　已保存':'仅本次有效';savedUntil=t+1.65}
}
addEventListener('pagehide',()=>{if(!trial&&!ending&&!complete)checkpoint()});
function pause(kind){
 if(ending)return;
 paused=true;resetInput();if(audio)audio.suspend();
 if(trial){
  if(['breath','stones','oracle','oath','still'].includes(trial.kind))trial.amount=0;
  trial.lock=0;
  for(const a of panel.getAnimations({subtree:true}))a.pause();
 }
 if(!trial)checkpoint();
 const browsing=kind==='chapters',done=complete&&!browsing;
 $('settings').hidden=browsing||done;
 menu.querySelector('small').textContent=chapters[chapter][0];
 menu.querySelector('h2').textContent=browsing?'旅途篇章':done?'风又吹回了起点':kind==='help'?'牧羊手记':'歇一会儿';
 menu.querySelector('p').textContent=browsing?'可直接进入任意一章，每章单独记住进度。':done?'少年将一枚金币放在树根旁，记下对老妇人的承诺。南风拂过脸颊。\n“我来了，法蒂玛。”\n\n五章完　·　原著：保罗·柯艾略':chapters[chapter][2]+'\n\nWASD / 方向键移动，Shift 小跑，拖动环视，滚轮缩放。按 H 指路，靠近光点按 E。';
 if(!storageOK)menu.querySelector('p').textContent+='\n浏览器禁止本地存储，仅本次打开期间保留进度。';
 $('list').replaceChildren();
 if(browsing)for(let i=1;i<=5;i++){
  const b=document.createElement('button'),save=progressBook[i];
  b.textContent=`${'ⅠⅡⅢⅣⅤ'[i-1]}　${chapters[i][1]}`;
  const mark=document.createElement('small');mark.textContent=save?.complete?'重玩':i===chapter?'当前':save?'继续':'进入';b.append(mark);
  if(i===chapter)b.setAttribute('aria-current','step');
  b.onclick=()=>i===chapter&&!complete?resume():enter(i,!save?.complete);$('list').append(b);
 }
 $('resume').hidden=complete;$('browse').hidden=browsing;$('restart').hidden=browsing;
 $('restart').textContent=done?'再走一遍':'重玩本章';
 $('restart').onclick=()=>{
  if(done){enter(1);return}
  $('restart').textContent='确认重玩本章？';$('restart').onclick=()=>enter(chapter);
 };
 if(!menu.open)menu.showModal();
}
function resume(){if(complete){pause('end');return}menu.close();paused=false;audioStart();activeTime=t;
 for(const a of panel.getAnimations({subtree:true}))a.play();
}
$('chapters').onclick=$('browse').onclick=()=>pause('chapters');
function enter(number,restore=false){
 const save=restore?progressBook[number]:null;
 clearTrial();menu.close();paused=complete=reading=false;resetInput();if(audio)audio.resume();
 chapter=number;step=save&&Number.isInteger(save.step)&&save.step>=0&&save.step<routes[chapter].length?save.step:0;
 ending=wind=cool=showCount=lineEnd=autoHelp=whistlingUntil=savedUntil=castReady=casts=gait=0;charge=-1;
 hero.body.rotation.set(0,0,0);hero.arms[0].rotation.set(0,0,0);
 first=greeting=chapter===1&&(!save||(!save.wind&&!save.sheep?.some(Boolean)&&!save.x&&!save.z));distance=zoom=greeting?4.05:5.3;pitch=.185;
 heardWind=chapter!==1||!!save?.wind;
 for(const {line} of ripples){scene.remove(line);line.geometry.dispose();line.material.dispose()}ripples.length=0;
 sheep.forEach((s,i)=>{
  Object.assign(s,{x:s.homeX,z:s.homeZ,state:save?.sheep?.[i]?'follow':i===2?'sleep':i===3?'lost':'graze',alert:0,wait:0,path:[]});
  s.root.rotation.y=0;
  s.root.visible=chapter===1;
 });
 gate.rotation.y=0;marker.textContent='';$('book').hidden=true;$('gauge').style.opacity=0;
 document.body.classList.remove('omen');
 $('chapter').querySelector('small').textContent=chapters[chapter][0];$('chapter').querySelector('h1').textContent=chapters[chapter][1];
 $('controls').innerHTML=chapter===1?baseControls:'<span><kbd>WASD</kbd> 移动</span><span><kbd>E</kbd> 交互</span><span><kbd>H</kbd> 指路</span><span><kbd>空格</kbd> 预兆</span><span>拖动鼠标 · 环视</span>';
 document.title=chapters[chapter][1]+' · 牧羊少年的奇幻之旅';
 loadArea(objective().area);refreshBeat();
 if(save&&Number.isFinite(save.x)&&Number.isFinite(save.z)&&clearPoint(save.x,save.z,.35)){
  player.x=save.x;player.z=save.z;if(Number.isFinite(save.yaw))yaw=facing=save.yaw;
  if(chapter===1)sheep.forEach((s,i)=>{
   if(!collected(s))return;
   const a=yaw+(i-2)*.54,x=player.x-Math.sin(a)*3,z=player.z+Math.cos(a)*3;
   if(clearPoint(x,z,.48)){s.x=x;s.z=z}
  });
 }
 hero.root.rotation.y=greeting?pi:-facing;walk(0);camera(0);activeTime=t;
 if(chapter===1&&save)score();
 if(save?.complete&&chapter===5){complete=true;pause('end')}
 else checkpoint();
}
function objective(){return routes[chapter][step]}
function guidePoint(){
 const goal=objective();
 if(area==='port'&&step===6&&player.z>-5.5&&player.x<-.6)return {x:0,z:-4,name:'绕过羊圈'};
 if(area==='port'&&step===6&&player.z>-19)return {x:0,z:-20,name:'沿主街去码头'};
 if(area==='port'&&step===5&&player.z<-6)return {x:0,z:-4,name:'沿主街回羊圈'};
 if(area==='shop'&&step===10&&player.z>-27.5&&player.x<7.5)return {x:8,z:-25,name:'绕过水晶店'};
 return goal;
}
function refreshBeat(){
 entered=t;autoHelp=t+4;
 const armed=chapter===1||(chapter===2&&step<=5);
 hero.staff.visible=armed;
 touchAction.dataset.key=armed?'KeyF':area==='caravan'?'Tab':'KeyQ';
 touchAction.textContent=armed?'口哨':area==='caravan'?'典籍':'宝石';
 if(chapter>1){
  const goal=objective();
  level.light.position.set(goal.x,height(goal.x,goal.z)+1.65,goal.z);
  if(goal.intro)say(goal.intro,5);
  syncLevel();
 }else autoHelp=0;
}
function advance(){
 const old=objective();clearTrial();resetInput();reading=false;$('book').hidden=true;
 if(step+1===routes[chapter].length){
  complete=true;checkpoint();
  if(chapter===5){pause('end');return}
  const next=chapter+1;
  enter(next,!progressBook[next]?.complete);return;
 }
 step++;const goal=objective();
 if(old.area!==goal.area)loadArea(goal.area);
 refreshBeat();checkpoint(true);tone(740,960,.35,.11);
}
function storyKey(k){
 if(trial){trialKey(k);return}
 if(k==='KeyH'){autoHelp=t+4;return}
 if(k==='Tab'&&area==='caravan'){
  if(!step){say('先向英国人借一本书。');return}
  reading=!reading;$('book').hidden=!reading;tone(324,183,.22);return;
 }
 if(reading){say('按 Tab 合上书，看看身边的沙漠。',2);return}
 const goal=objective(),near=dist(player,goal)<=2.35;
 if(k==='KeyF'){
  whistlingUntil=t+.55;tone(1040,810,.55);
  if(hero.staff.visible)say('羊都在朋友的围栏里。');else say('它们不再属于我了。');return;
 }
 if(k==='KeyQ'&&!(near&&goal.kind==='stones')){
  if(hero.staff.visible)say('现在手中只有牧羊杖。');
  else if(near&&goal.kind==='lost')startTrial(goal);
  else if(goal.kind==='stones')say('去码头的木箱旁接过宝石。');
  else startTrial({kind:'oracle',name:'乌陵与土明'});
  return;
 }
 if(k!=='KeyE'&&!(near&&k==='KeyQ'&&goal.kind==='stones'))return;
 if(!near){autoHelp=t+4;say('再走近些：'+goal.name,1.8);return}
 startTrial(goal);
}
$('book').onclick=()=>{reading=false;$('book').hidden=true};
function journeyHUD(){
 if(trial||reading){marker.textContent='';$('controls').style.opacity=0;$('chapter').style.opacity=0;$('hint').style.opacity=0;return}
 const goal=objective(),near=dist(player,goal)<=2.35;
 if(near||t-activeTime<4&&!down('KeyH'))$('hint').style.opacity=0;
 const v=level.light.position.clone();v.y+=.3;v.project(cam);
 const onScreen=v.z<1&&Math.abs(v.x)<.86&&Math.abs(v.y)<.8;
 placeLabel(v,near||!onScreen);
 const text=near?`<kbd>${goal.kind==='stones'||goal.kind==='lost'?'Q / E':'E'}</kbd> ${goal.name}`:onScreen&&dist(player,goal)<13?goal.name:'';
 if(marker.innerHTML!==text)marker.innerHTML=text;
 if(!near&&t-entered>9&&wind<.1)autoHelp=t+.2;
}
try{const saved=JSON.parse(localStorage.getItem(storeKey));if(saved&&Number.isInteger(saved.last)&&chapters[saved.last])progressBook=saved}catch{storageOK=false}
enter(progressBook.last||1,true);
requestAnimationFrame(frame);
