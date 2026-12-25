const hero=traveller(),player={x:0,z:0},sheep=[lamb(-2.2,-5),lamb(-9,-8.5),lamb(10,-9),lamb(-10,-18.4),lamb(13.5,-22.6)];
sheep[2].state='sleep';sheep[3].state='lost';
const hill={x:13,z:-22},exit={x:1.55,z:-29},gap={x:-6,z:-17.7};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),dir=(a,b)=>Math.atan2(b.x-a.x,a.z-b.z),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const keys=new Set(),down=k=>keys.has(k),collected=s=>s.state==='follow'||s.state==='arrived',count=()=>sheep.filter(collected).length;
const canvas=renderer.domElement,menu=$('menu'),marker=$('marker');
let yaw=0,pitch=.185,facing=0,t=0,gait=0,first=true,heardWind=false,wind=0,paused=false,ending=0,charge=-1,cool=0,showCount=0,lineEnd=0,activeTime=0,stickX=0,stickY=0,dragger,lastTap=0,autoHelp=0;
let audio,master,muted=false,ambience;
let greeting=true,zoom=4.05,distance=zoom,whistlingUntil=0;
function audioStart(){
 if(!window.AudioContext)return;
 if(!audio){audio=new AudioContext();master=audio.createGain();master.gain.value=muted?0:.24;master.connect(audio.destination);
  const n=audio.sampleRate*3,buf=audio.createBuffer(1,n,audio.sampleRate),samples=buf.getChannelData(0);let f=0;
  for(let i=0;i<n;i++){f=f*.978+.022*(rand()*2-1);samples[i]=f*Math.sin(pi*i/n)}
  const source=audio.createBufferSource();source.buffer=buf;source.loop=true;ambience=audio.createBiquadFilter();ambience.frequency.value=1350;source.connect(ambience).connect(master);source.start();
 }if(audio.state==='suspended')audio.resume().catch(()=>{});
}
function tone(from,to,length,volume=.3,delay=0){if(!audio||muted)return;const o=audio.createOscillator(),v=audio.createGain(),now=audio.currentTime+delay;
 o.frequency.setValueAtTime(from,now);o.frequency.exponentialRampToValueAtTime(to,now+length);v.gain.setValueAtTime(.001,now);v.gain.linearRampToValueAtTime(volume,now+.026);v.gain.exponentialRampToValueAtTime(.001,now+length);o.connect(v).connect(master);o.start(now);o.stop(now+length+.02)}
function say(text,seconds=3.4){$('line').textContent=text;lineEnd=t+seconds}
function score(seconds=3){showCount=t+seconds;$('flock').innerHTML=sheep.map(s=>`<svg viewBox="0 0 36 32" style="fill:${collected(s)?'#fff5d4':'#23433a55'}"><path d="M7 23 Q1 22 5 15 Q3 8 10 9 Q14 2 20 8 Q26 5 28 12 Q35 12 32 19 L28 21 L26 20 Q25 24 20 23H7 Z M10 23v5 M22 23v5"/></svg>`).join('')}
function clearPoint(x,z,r){return Math.abs(x)<bounds.width-r&&z<bounds.back-r&&z>bounds.front+r&&blocks.every(b=>Math.abs(x-b.x)>=b.w+r||Math.abs(z-b.z)>=b.d+r)}
function move(a,x,z,r){if(clearPoint(a.x+x,a.z,r))a.x+=x;if(clearPoint(a.x,a.z+z,r))a.z+=z}
function visible(a,b,r=.08){const steps=Math.ceil(dist(a,b)*4);for(let i=1;i<steps;i++){let k=i/steps;if(!clearPoint(a.x+(b.x-a.x)*k,a.z+(b.z-a.z)*k,r))return false}return true}
// Breadth-first routing is used only when a wall separates a sheep and its slot.
function route(start,end){const id=(x,z)=>x+22+(z+30)*46;
 const queue=[{x:Math.round(start.x),z:Math.round(start.z),prev:null}],used=new Set(); let best=queue[0];
 for(let i=0;i<queue.length;i++){
  const n=queue[i];if(dist(n,end)<dist(best,end))best=n;if(dist(n,end)<1)break;
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
   let x=n.x+dx,z=n.z+dz,key=id(x,z);if(used.has(key)||!clearPoint(x,z,.48))continue;
   used.add(key);queue.push({x,z,prev:n});
  }
 }const path=[];while(best.prev){path.unshift(best);best=best.prev}return path
}
const ripples=[];
function ripple(radius,long,delay=0){let pts=[];for(let i=0;i<=120;i++)pts.push(vec());const line=new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:long?0xffcf4b:0xffffff,transparent:true,depthWrite:false}));line.frustumCulled=false;scene.add(line);ripples.push({line,x:player.x,z:player.z,radius,start:t+delay})}
function whistle(){
 if(charge<0)return;const seconds=t-charge,long=seconds>=.4,radius=8+14*clamp((seconds-.4)/1.1,0,1);
 charge=-1;cool=t+(long?2.5:1);whistlingUntil=t+(long?1.03:.32);lastTap=t;score();ripple(radius,long);
 tone(1050,long?1620:1400,long?.68:.29,.52);if(long){tone(1510,1130,.71,.38,.41);ripple(radius,true,.16)}
 let hits=0,reason='';sheep.forEach((s,i)=>{
  if(collected(s)||s.state==='alert'||dist(player,s)>radius)return;
  const screen=s.root.position.clone().add(vec(0,.7)).project(cam);
  const seen=Math.abs(screen.x)<1&&Math.abs(screen.y)<1&&screen.z<1&&visible(player,s);
  if(i===2&&!long){reason='树下的小家伙在打盹。长按 F，再松开。';s.wait=t+2;return}
  if(i===3&&!(visible(player,s)&&(player.z< -16.5||player.x> -6.5||player.x< -14.6))&&!(long&&height(player.x,player.z)>1.1)){reason='声音被断墙挡住了，绕到缺口再吹。';return}
  if(!long&&!seen)return;
  s.state='alert';s.alert=t+.8;s.root.rotation.y=-dir(s,player);hits++;
 });
 if(!hits)say(reason||'再走近些，或长按 F 让声音传得更远。',2.2);
}
function poseLamb(s,i,speed,state){
 const phase=t*2.5+i*1.73,sleep=state==='sleep',alert=state==='alert';
 const lift=state==='graze'?Math.max(0,Math.cos(phase*.28))**6:1;
 const twitch=sleep&&s.wait>t?.52*Math.sin(t*26):Math.max(0,Math.sin(phase*.67))**16*.34;
 s.body.position.y=(sleep?-.24:0)+.012*Math.sin(phase)+speed*.009*Math.abs(Math.sin(t*10+i));
 s.head.rotation.x=sleep?-.76:alert?.25:-(1-lift)*.84+.07*Math.sin(phase);
 s.head.rotation.y=Math.sin(phase*.56)*lift*(alert?.04:.29);
 s.head.rotation.z=sleep?.19:Math.cos(phase*.43)*.05;
 s.ears.forEach((ear,j)=>ear.rotation.z=(j?1:-1)*(.31+twitch+(alert?.4:0)));
 s.legs.forEach((leg,j)=>leg.rotation.x=sleep?.86:Math.sin(t*11+i+((j===1||j===2)?pi:0))*Math.min(.48,speed*.14));
}
function updateSheep(dt){sheep.forEach((s,i)=>{
 if(s.state==='alert'&&s.alert<=t){s.state='follow';checkpoint();score();tone(710+i*43,710+i*43,.55,.19);if(count()===1)say('羊铃响了。循着草坡，去找走散的伙伴吧。');if(count()===5)say(heardWind?'五只都到了，去木门吧。':'羊群到齐了。去海边高坡听听风吧。')}
 let speed=0,goal;
 if(s.state==='graze'){const a=t*.38+i*3;goal={x:s.homeX+Math.sin(a)*.62,z:s.homeZ+Math.cos(a)*.63};speed=.32}
 if(collected(s)){
  const a=facing+(i-2)*.5,gather=dist(player,exit)<6;
  let dest=gather?{x:(i-2)*1.55,z:-26.8}:{x:player.x-Math.sin(a)*3.45,z:player.z+Math.cos(a)*3.45};
  if(!clearPoint(dest.x,dest.z,.52))dest=player;
  if(visible(s,dest,.43)){goal=dest;s.path=[]}
  else{if(t>s.wait){s.path=route(s,dest);s.wait=t+.65}while(s.path.length&&dist(s,s.path[0])<.48)s.path.shift();goal=s.path[0]||dest}
  s.state=gather&&dist(s,dest)<.7?'arrived':'follow';speed=clamp((dist(s,goal)-.18)*3.5,0,5.4);
 }
 if(goal){let a=dir(s,goal),dx=Math.sin(a)*speed,dz=-Math.cos(a)*speed;
  for(const other of [...sheep,player]){let d=dist(other,s);if(d>0&&d<1.16){dx+=(s.x-other.x)/d*(1.16-d)*4;dz+=(s.z-other.z)/d*(1.16-d)*4}}
  move(s,dx*dt,dz*dt,.39);if(speed>.08)s.root.rotation.y+=wrap(-a-s.root.rotation.y)*Math.min(1,dt*6)
 }
 s.root.position.set(s.x,height(s.x,s.z)+.035,s.z);poseLamb(s,i,speed,s.state);
})}
const motes=Array.from({length:55},()=>{let m=ball(scene,glow,0,0,0,.075,.065,.22);m.castShadow=false;return m});
function target(){
 if(chapter>1)return guidePoint();
 if(!heardWind&&count()>=4)return {...hill,name:'海风高坡'};
 const next=sheep.filter(s=>!collected(s)).sort((a,b)=>dist(a,player)-dist(b,player))[0];
 if(!next)return {...exit,name:'出口木门'};
 if(next===sheep[3]&&player.z> -16.6&&player.x< -6.55&&player.x> -14.6)return {...gap,name:'断墙缺口'};
 return {x:next.x,z:next.z,name:['拱门外','饮水槽','大树下','断墙后','海风高坡'][sheep.indexOf(next)]};
}
function updateEffects(){
 for(let i=ripples.length-1;i>=0;i--){let {line,x,z,radius,start}=ripples[i],p=t-start;line.visible=p>=0;if(p<0)continue;
  if(p>=1){line.geometry.dispose();line.material.dispose();scene.remove(line);ripples.splice(i,1);continue}
  let a=line.geometry.attributes.position;line.material.opacity=1-p*p;for(let j=0;j<a.count;j++){let u=tau*j/(a.count-1),xx=x+radius*p*Math.sin(u),zz=z+radius*p*Math.cos(u);a.setXYZ(j,xx,height(xx,zz)+.14,zz)}a.needsUpdate=true;
 }
 const goal=target(),show=!trial&&!reading&&!ending&&(down('KeyH')||autoHelp>t||wind>.1);
 if(show){let angle=wrap(dir(player,goal)-yaw);$('hint').textContent=`${Math.abs(angle)<.27?'↑':angle<0?'←':'→'}　${goal.name}　${Math.round(dist(player,goal))} m`}
 $('hint').style.opacity=show?1:0;
 motes.forEach((m,i)=>{m.visible=show;if(!show)return;const k=(i/motes.length+t*.27)%1,x=player.x+(goal.x-player.x)*k+.27*Math.sin(k*24+t),z=player.z+(goal.z-player.z)*k+.2*Math.cos(k*26+t);m.position.set(x,height(x,z)+.52+.24*Math.sin(k*17+t*2),z);m.rotation.y=-dir(player,goal);m.scale.y=.045+.06*wind});
 if(ambience&&trial?.kind!=='flight')ambience.frequency.value=reading?250:1350-1060*wind;
}
function canExit(){return dist(player,exit)<1.8&&Math.abs(wrap(dir(player,exit)-facing))<=pi/3}
function interact(){
 if(!canExit()){say('走到木门前，面向金色门闩再按 E。',2.4);return}
 if(count()<5||!heardWind){say(count()<5?'还有羊落在了后面。':'先登上海边高坡，长按空格倾听。');score();autoHelp=t+5;return}
 ending=t||.01;tone(826,826,1);say('木门开了。下一站，塔里法。',3.7);resetInput();
}
function press(k){if(paused||ending||keys.has(k))return;audioStart();keys.add(k);first=false;activeTime=t;
 if(chapter>1){storyKey(k);return}
 if(k==='KeyF'){if(t>=cool)charge=t;else say('稍等片刻，再吹一次。',.8)}
 if(k==='KeyE')interact();
 if(k==='KeyH')autoHelp=t+2.8;
 if(k==='Space'&&!heardWind&&dist(player,hill)>3.5)say('到海边高坡上，就能听懂风的声音。',2)
}
function release(k){if(!keys.delete(k)||paused||ending)return;if(chapter>1)trialRelease(k);else if(k==='KeyF')whistle()}
function resetInput(){keys.clear();charge=-1;dragger=null;stickX=stickY=0;$('pad').firstChild.style.transform=''}
$('pause').onclick=()=>pause('pause');$('help').onclick=()=>pause('help');$('resume').onclick=()=>resume();menu.oncancel=e=>{e.preventDefault();resume()};
$('sound').onclick=()=>{audioStart();muted=!muted;if(master)master.gain.value=muted?0:.24;$('mute').style.display=muted?'':'none';$('sound').setAttribute('aria-pressed',String(!muted));saveOptions()};
addEventListener('keydown',e=>{if(e.code==='Escape'){e.preventDefault();if(!e.repeat)paused?resume():pause('pause');return}if(paused||e.ctrlKey||e.altKey||e.metaKey)return;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Tab'].includes(e.code))e.preventDefault();if(!e.repeat)press(e.code)});
addEventListener('keyup',e=>release(e.code));addEventListener('blur',()=>{resetInput();if(!first)pause('pause')});
canvas.oncontextmenu=e=>e.preventDefault();canvas.onpointerdown=e=>{audioStart();canvas.setPointerCapture(e.pointerId);if(e.button===2)press('Space');else dragger={x:e.clientX,y:e.clientY,id:e.pointerId}};
canvas.onwheel=e=>{if(paused||ending)return;e.preventDefault();zoom=clamp(zoom+Math.sign(e.deltaY)*.45,1.6,7)};
canvas.onpointermove=e=>{if(dragger?.id!==e.pointerId||paused||ending)return;yaw+=(e.clientX-dragger.x)*.005;pitch=clamp(pitch+(e.clientY-dragger.y)*.004,trial?.kind==='flight'?-.92:area==='giza'?-.15:.06,.82);dragger.x=e.clientX;dragger.y=e.clientY};
canvas.onlostpointercapture=e=>{if(dragger?.id===e.pointerId)dragger=null;else release('Space')};
for(const button of document.querySelectorAll('[data-key]')){button.onpointerdown=e=>{button.setPointerCapture(e.pointerId);const key=button.dataset.key;button.onlostpointercapture=()=>release(key);press(key)}}
const pad=$('pad');pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);first=false;audioStart();pad.onpointermove(e)};
pad.onpointermove=e=>{if(!pad.hasPointerCapture(e.pointerId))return;let r=pad.getBoundingClientRect();stickX=clamp((e.clientX-r.left-r.width/2)/37,-1,1);stickY=clamp((r.top+r.height/2-e.clientY)/37,-1,1);pad.firstChild.style.transform=`translate(${stickX*32}px,${-stickY*32}px)`};pad.onlostpointercapture=()=>{stickX=stickY=0;pad.firstChild.style.transform=''};
function walk(dt){
 let x=Number(down('KeyD')||down('ArrowRight'))-Number(down('KeyA')||down('ArrowLeft'))+stickX;
 let y=Number(down('KeyW')||down('ArrowUp'))-Number(down('KeyS')||down('ArrowDown'))+stickY;
 const mag=Math.hypot(x,y),speed=reading?1.2:down('ShiftLeft')||down('ShiftRight')||Math.hypot(stickX,stickY)>.94?4.5:2.2;
 if(mag>.09&&!ending){
  if(greeting){greeting=false;zoom=5.3}
  const desired=yaw+Math.atan2(x,y),oldX=player.x,oldZ=player.z;
  facing+=wrap(desired-facing)*(1-Math.exp(-dt*16));move(player,Math.sin(desired)*speed*dt,-Math.cos(desired)*speed*dt,.35);
  const oldStride=Math.floor(gait/pi);gait+=Math.hypot(player.x-oldX,player.z-oldZ)*3.3;
  if(Math.floor(gait/pi)!==oldStride){
   const stone=area==='port'||area==='shop',sandStep=['camp','giza','caravan'].includes(area);
   tone(stone?176:sandStep?80:117,52,stone?.095:.14,stone?.1:.059);
  }
 }
 const walking=mag>.09&&!ending,swing=walking?Math.sin(gait)*.55:0;
 hero.root.position.set(player.x,height(player.x,player.z)+.046,player.z);
 // The greeting is visual only: flock slots and gate checks keep their gameplay direction.
 if(greeting)hero.root.rotation.y=pi;
 else hero.root.rotation.y+=wrap(-facing-hero.root.rotation.y)*(1-Math.exp(-dt*13));
 const calling=charge>=0||t<whistlingUntil,blend=1-Math.exp(-dt*14);
 hero.animateFace(t,calling);
 hero.body.position.y=Math.abs(swing)*.095+Math.sin(t*2.5)*.012;
 hero.body.rotation.z=.028*swing;hero.body.rotation.x=walking&&speed>3?-.073:0;
 hero.legs.forEach((leg,i)=>leg.rotation.x=i?swing:-swing);
 const arm=hero.arms[0];arm.rotation.x+=((calling?2.02:swing*.75)-arm.rotation.x)*blend;
 arm.rotation.y+=((calling?-.53:0)-arm.rotation.y)*blend;
 hero.arms[1].rotation.x=hero.staff.visible?.14:-swing*.75;
 hero.staff.rotation.x=.065*Math.sin(gait)+(charge>=0?.15:0);hero.scarf.rotation.x=-.31-.16*Math.sin(4*t)-Math.abs(swing)*.55;
 if(charge>=0&&t-charge>=1.5)whistle();
 const onHill=dist(player,hill)<3.5;
 wind=clamp(wind+dt*(!reading&&down('Space')&&(onHill||heardWind)?1:-1)/.6,0,1);document.body.classList.toggle('omen',wind>.23);
 if(chapter!==1)return;
 if(wind>=1&&onHill&&!heardWind){heardWind=true;checkpoint(true);tone(904,940,1.5,.26);say('风从海的另一边吹来，顺着草坡，吹向木门。',4.2)}
 latch.material=heardWind&&count()===5?glow:paint(0x725339);
}
let cameraLength=0;
function camera(dt){
 const end=ending?clamp((t-ending)/4,0,1):0;
 distance+=(zoom-distance)*(1-Math.exp(-dt*5));
 const a=yaw+end*.7,angle=pitch+.39*end,arm=distance+end*6;
 let pivot=hero.root.position.clone().add(vec(0,1.25+.31*clamp((3.5-arm)/1.9,0,1))),offset=vec(-Math.sin(a)*Math.cos(angle),Math.sin(angle),Math.cos(a)*Math.cos(angle));
 let length=arm;
 for(let i=.45;i<arm;i+=.14){const sample=pivot.clone().addScaledVector(offset,i);if(height(sample.x,sample.z)+.24>sample.y||blocks.some(b=>sample.y<b.top+.18&&Math.abs(sample.x-b.x)<b.w+.15&&Math.abs(sample.z-b.z)<b.d+.15)){length=Math.max(.42,i-.16);break}}
 // Retract immediately at an obstacle, then ease out once the sightline clears.
 cameraLength=!dt||cameraLength>length?length:cameraLength+(length-cameraLength)*(1-Math.exp(-dt*6));
 cam.position.copy(pivot).addScaledVector(offset,cameraLength);cam.lookAt(pivot);hero.root.visible=cameraLength>.92;sky.position.copy(cam.position);cam.updateMatrixWorld();
 if(ending){gate.rotation.y=Math.min(1.5,(t-ending)*1.25);if(end>=1)advance()}
}
function placeLabel(projected,dock=false){
 const edge=Math.min(.43,124/innerWidth);
 const overHero=Math.abs(projected.x)<.21&&Math.abs(projected.y)<.41;
 const fixed=dock||overHero||innerWidth<560;
 marker.classList.toggle('docked',fixed);
 marker.style.left=(fixed?50:clamp((projected.x+1)/2,edge,1-edge)*100)+'%';
 marker.style.top=(fixed?(innerWidth<560?27:67):clamp((1-projected.y)*50,25,67))+'%';
}
function hud(){
 const idle=first||t-activeTime<5;
 $('saved').style.opacity=t<savedUntil&&!trial?1:0;
 $('chapter').style.opacity=idle?1:0;$('controls').style.opacity=idle&&!ending?1:0;$('line').style.opacity=t<lineEnd?1:0;$('flock').style.opacity=t<showCount?1:0;
 if(chapter>1){journeyHUD();return}
 $('gauge').style.opacity=charge>=0||cool>t?.94:0;
 $('gauge').firstChild.style.width=(100*(charge>=0?(t-charge)/1.5:cool>t?(t-lastTap)/(cool-lastTap):0))+'%';
 $('gauge').firstChild.style.background=charge>=0&&t-charge>.4?'#ffdc60':'#fffbe5';
 let label='',anchor;
 if(dist(player,exit)<4){anchor=vec(exit.x,height(exit.x,exit.z)+1.7,exit.z);label=canExit()?'<kbd>E</kbd> 推开木门':'靠近并面向门闩'}
 else if(!heardWind&&dist(player,hill)<3.5){anchor=hero.root.position.clone().add(vec(0,2.55));label='<kbd>空格</kbd> 长按倾听'}
 else {const s=sheep.filter(v=>!collected(v)).sort((a,b)=>dist(player,a)-dist(player,b))[0];if(s&&dist(player,s)<8.5){anchor=s.root.position.clone().add(vec(0,1.52));label=s.state==='alert'?'♪':s.state==='sleep'?'Zzz　长按 F':s.state==='lost'&&player.z> -16.5?'断墙缺口 →':'<kbd>F</kbd> 轻吹口哨'}}
 if(anchor&&!ending){anchor.project(cam);if(anchor.z>1||Math.abs(anchor.x)>.94||Math.abs(anchor.y)>.9)label='';placeLabel(anchor)}
 if(ending)label='';
 if(marker.innerHTML!==label)marker.innerHTML=label;
}
let prev=performance.now();function frame(now){const dt=Math.max(0,Math.min(.09,(now-prev)*.001));prev=now;if(!paused){
 t+=dt;if(!trial)walk(dt);else updateTrial(dt);
 if(chapter===1)updateSheep(dt);else tickLevel(dt);
 for(const animate of level.animated)animate(dt);
 lightTick(dt);
 if(trial?.kind!=='flight')camera(dt);
 updateEffects();hud();renderer.render(scene,cam)
}requestAnimationFrame(frame)}
