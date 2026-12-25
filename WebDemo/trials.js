const panel=$('trial'),art=$('art'),choices=$('choices'),meter=panel.querySelector('progress'),promptText=panel.querySelector('p');
let castReady=0,casts=0;
function clearTrial(){
 for(const a of art.getAnimations())a.cancel();
 trial=null;panel.hidden=true;panel.className='';art.replaceChildren();choices.replaceChildren();
 meter.hidden=true;meter.value=0;$('touch').classList.remove('locked');
 cam.fov=54;cam.updateProjectionMatrix();document.body.classList.remove('omen');
}
function option(label,action){const b=document.createElement('button');b.textContent=label;b.onclick=()=>{if(!paused)action()};choices.append(b);return b}
function holdControl(label,key){const b=option(label,()=>{});b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);press(key)};b.onlostpointercapture=()=>release(key);return b}
function bar(value){meter.hidden=false;meter.value=clamp(value,0,1)}
function result(text){
 panel.className='dialogue';art.replaceChildren();choices.replaceChildren();meter.hidden=true;promptText.textContent=text;
 trial.kind='talk';option('继续　E',finishTrial);tone(795,1010,.42,.13);
}
function finishTrial(){if(trial.side){clearTrial();resetInput()}else advance()}
function startTrial(goal){
 if(goal.kind==='oracle'&&t<castReady){say('让石头休息一会儿。',1.5);return}
 resetInput();clearTrial();wind=0;lineEnd=0;
 trial={kind:goal.kind,side:goal.kind==='oracle',elapsed:0,amount:0,index:0,goal};
 panel.hidden=false;panel.className=goal.kind;panel.querySelector('small').textContent=chapters[chapter][0];
 panel.querySelector('h2').textContent=goal.name;promptText.textContent=goal.text||'';
 $('touch').classList.add('locked');
 switch(goal.kind){
  case 'talk':result(goal.text);break;
  case 'sword':art.innerHTML='<svg class="sword-art" viewBox="0 0 260 86"><path fill="#daf7fa" d="M22 20l30-7 125 30-4 18L49 32z"/><path fill="#6599a9" d="M22 20l153 31-2 10L49 32z"/><path fill="#e6b15f" d="M179 23l10 2-14 53-10-2zM178 46l62 14-3 12-62-14z"/><circle cx="178" cy="52" r="12" fill="#eab34c"/><path fill="#217c75" d="M170 52l8-8 8 8-8 8z"/></svg>';promptText.textContent='剑柄上的宝石映出集市的灯火……';break;
  case 'lost':option('俯身拾起两块石头',()=>result(goal.text));art.innerHTML='<b class="black"></b><b></b>';break;
  case 'dream':{
   const fragments=['牧场上的羊群','玩耍的孩童','金字塔与宝藏'];
   for(const i of [2,0,1]){
    const b=option(fragments[i],()=>{
     if(i!==trial.index){promptText.textContent='画面还不连贯，再想想看。';return}
     b.disabled=true;trial.index++;tone(510+95*i,570+95*i,.31);art.textContent=fragments.slice(0,trial.index).join(' → ');
     if(trial.index===3){choices.replaceChildren();trial.kind='oath';promptText.textContent='老妇人：若你找到宝藏，就分我十分之一。';holdControl('长按 E 立誓','KeyE');bar(0)}
    });
   }break;
  }
  case 'oil':
   trial.tilt=trial.glance=trial.garden=0;
   art.innerHTML='<div id="hall"><div id="colonnade"></div><div id="spoon"><i></i><i></i></div></div><output id="balance"></output>';
   for(let i=0;i<7;i++)$('colonnade').append(document.createElement('i'));
   promptText.textContent='按住 W 前进，A / D 或左右拖动调整勺子。倾角超过 25° 会洒。';
   holdControl('左倾 A','KeyA');holdControl('前进 W','KeyW');holdControl('右倾 D','KeyD');
   dragAcross($('hall'),dx=>{trial.tilt+=dx*.14;trial.glance+=dx});bar(0);break;
  case 'stones':case 'oracle':
   art.innerHTML='<b class="black"></b><b></b>';promptText.textContent='乌陵 · 是　／　土明 · 否。按住再松开，看看落入掌心的石头。';
   holdControl('长按再松开　E','KeyE');bar(0);break;
  case 'clean':startCleaning();break;
  case 'build':{
   const items=step===5?['固定木架','陈列水晶瓶']:['搭遮阳棚','摆放茶壶'];
   promptText.textContent='按顺序完成布置。';art.textContent='◇　◇';
   for(const i of [1,0]){
    const b=option(items[i],()=>{if(i!==trial.index){promptText.textContent='先把支撑搭好。';return}
     trial.index++;b.disabled=true;art.textContent='◆　◇';tone(312,415,.22);
     if(trial.index===2)result(goal.text);
    });
   }break;
  }
  case 'map':option('回乡船票',()=>{promptText.textContent='我可以回去买羊。但还没走到金字塔，我真的甘心吗？'});option('拿起沙漠地图',()=>result('老板：我不会去麦加，你也不会回去买羊。去吧。'));break;
  default:beginDesertTrial(goal);
 }
}
function dragAcross(node,move){
 let last=null;
 node.onpointerdown=e=>{node.setPointerCapture(e.pointerId);last=e.clientX};
 node.onpointermove=e=>{if(!paused&&node.hasPointerCapture(e.pointerId)&&last!==null){move(e.clientX-last,e);last=e.clientX}};
 node.onlostpointercapture=()=>last=null;
}
function startCleaning(){
 const c=document.createElement('canvas');c.width=320;c.height=170;art.append(c);
 const ctx=c.getContext('2d',{willReadFrequently:true});
 // A transparent mask defines both the drawing and its cleanable area. The canvas
 // itself stays rectangular so long strokes can start outside a narrow bottle neck.
 const silhouette=new Path2D(step===4?
  'M63 12 Q160 1 257 12 L239 117 Q235 140 170 141 L170 149 L222 155 L222 162 H98 V155 L150 149 L150 141 Q85 140 81 117 Z':step===6?
  'M128 6 H192 V20 H183 V47 Q183 53 217 64 L241 89 L232 150 L211 162 H109 L88 150 L79 89 L103 64 Q137 53 137 47 V20 H128Z':
  'M160 2 L179 22 L228 37 L276 96 H243 L237 121 L231 96 H199 L191 130 L183 96 H171 V140 L205 151 V161 H115 V151 L149 140 V96 H137 L129 130 L121 96 H89 L83 121 L77 96 H44 L92 37 L141 22Z');
 const glass=document.createElement('canvas');glass.width=c.width;glass.height=c.height;const base=glass.getContext('2d');
 base.clip(silhouette);const color=base.createLinearGradient(60,0,263,0);
 for(const [n,tint] of [[0,'#4783a0'],[.21,'#efffff'],[.42,'#69bfc1'],[.58,'#bce9f0'],[.77,'#628db4'],[.95,'#fff7c9']])color.addColorStop(n,tint);
 base.fillStyle=color;base.fillRect(0,0,320,170);base.strokeStyle='#ffffff99';base.lineWidth=1.5;
 for(let x=0;x<340;x+=28){base.beginPath();base.moveTo(x,0);base.lineTo(160+(x-160)*.7,115);base.lineTo(x,170);base.stroke()}
 for(let y of [15,23,89,96,146]){base.beginPath();base.ellipse(160,y,116,10,0,0,tau);base.stroke()}
 c.style.background=`center/contain no-repeat url(${glass.toDataURL()})`;
 ctx.clip(silhouette);ctx.fillStyle='#99795b';ctx.fillRect(0,0,c.width,c.height);
 for(let i=0;i<800;i++){ctx.fillStyle=i%2?'#d8a96765':'#513b2d38';ctx.fillRect(rand()*320,rand()*170,rand()*5,rand()*4)}
 function opaque(){const data=ctx.getImageData(0,0,c.width,c.height).data;let remaining=0;
  for(let i=3;i<data.length;i+=4)if(data[i]>=100)remaining++;
  return remaining;
 }
 const total=opaque();
 ctx.globalCompositeOperation='destination-out';ctx.lineWidth=46;ctx.lineCap='round';
 promptText.textContent='按住拖动，擦去器皿上的灰尘。';bar(0);
 const status=document.createElement('output');art.append(status);status.textContent='擦净 0%　/　目标 90%';
 let last=null,activePointer=null;
 function wipe(e){
  if(paused||activePointer!==e.pointerId||trial?.kind!=='clean')return;
  const r=c.getBoundingClientRect(),x=(e.clientX-r.left)*c.width/r.width,y=(e.clientY-r.top)*c.height/r.height;
  ctx.beginPath();ctx.moveTo(last?.x??x+.01,last?.y??y);ctx.lineTo(x,y);ctx.stroke();last={x,y};trial.dirty=true;
 }
 c.onpointerdown=e=>{activePointer=e.pointerId;c.setPointerCapture(e.pointerId);last=null;wipe(e)};c.onpointermove=wipe;
 c.onpointerup=c.onpointercancel=c.onlostpointercapture=()=>{activePointer=null;last=null};
 trial.measure=()=>{
  bar(1-opaque()/total);trial.dirty=false;status.textContent=`擦净 ${Math.floor(meter.value*100)}%　/　目标 90%`;
  if(meter.value>=.9){tone(1450,1420,.85);result(objective().text)}
 };
}
function trialKey(k){
 if(trial.kind==='talk'&&k==='KeyE')finishTrial();
 else if(trial.kind==='dig'&&k==='KeyE')dig();
}
function trialRelease(k){
 if(!trial)return;
 if(k==='KeyE'&&['stones','oracle'].includes(trial.kind)){
  const yes=!trial.side||rand()<.5;castReady=t+5;casts++;
  const chosen=art.children[yes?0:1];chosen.style.border='3px solid #fcd07c';
  for(const stone of art.children)stone.animate([{transform:'translateY(0)'},{transform:`translateY(-${20+trial.amount*34}px) rotate(220deg)`},{transform:'translateY(0) rotate(360deg)'}],{duration:740});
  choices.replaceChildren();trial.kind='toss';trial.elapsed=0;trial.answer=(yes?'乌陵 · 是':'土明 · 否')+(casts%4===0?'。记得自己做决定。':trial.side?'。最后的决定仍在你手中。':'。老人把两块石头交给我。');
 }else if(k==='Space'&&trial.kind==='breath'&&trial.index<3){
  if(breathMatch(trial.amount)){tone(410+trial.index*140,620+trial.index*140,.64);trial.index++;trial.retry=''}
  else{tone(215,160,.18);trial.retry=trial.amount<1.6?'松得太早了，再等一会儿。':'松得太晚了，下次早一点。'}
  trial.amount=0;
 }
}
function updateTrial(dt){
 const q=trial;q.elapsed+=dt;
 switch(q.kind){
  case 'sword':bar(q.elapsed/3);if(q.elapsed>=3){level.guide.visible=false;result(q.goal.text)}break;
  case 'oath':q.amount=down('KeyE')?q.amount+dt:0;bar(q.amount/1.2);if(q.amount>=1.2)result('老妇人只说：去埃及的金字塔吧。\n这算什么解梦？我早知道是金字塔！');break;
  case 'oil':{
   const steer=Number(down('KeyD'))-Number(down('KeyA'));
   const sway=11*Math.sin(q.elapsed*1.18)+4*Math.cos(q.elapsed*.8);
   q.tilt+=dt*(32*steer+($('assist').checked?.48:1)*sway);q.glance=clamp(q.glance+steer*dt*80,-100,100);
   q.amount=clamp(q.amount+(Number(down('KeyW'))-Number(down('KeyS')))*dt,0,30);
   if(Math.abs(q.tilt)>25){q.amount=Math.min(15,q.amount);q.tilt=q.glance=0;tone(230,150,.45);promptText.textContent='油洒了。端平勺子，继续按 W 前进。'}
   if(Math.abs(q.tilt)<=15&&Math.abs(q.glance)>25&&down('KeyW'))q.garden+=dt;
   $('colonnade').style.transform=`translateX(${q.glance*.24}px)`;
   Array.from($('colonnade').children).forEach((arc,i)=>{
    const depth=((i+q.amount*.5)%7)/7;
    arc.style.transform=`scale(${.16+depth*depth*1.7})`;arc.style.opacity=Math.min(1,depth*3);
   });
   const warning=Math.abs(q.tilt)>15;
   if(warning&&!q.warned)tone(510,410,.26,.15);q.warned=warning;
   $('balance').textContent=`${Math.floor(q.amount)} / 30 秒　·　${warning?(q.tilt>0?'向左调平':'向右调平'):'平稳'}　${Math.round(Math.abs(q.tilt))}°`;
   $('spoon').style.transform=`rotate(${q.tilt}deg)`;$('spoon').classList.toggle('danger',Math.abs(q.tilt)>15);bar(q.amount/30);
   if(q.amount>=30)result(q.garden>=8?'油还在，花园也留在了记忆里。':'油一滴没洒。可是，我记得走廊两边的风景吗？');break;
  }
  case 'clean':if(q.dirty)q.measure();break;
  case 'oracle':case 'stones':q.amount=down('KeyE')?Math.min(q.amount+dt,1.2):0;bar(q.amount/1.2);break;
  case 'toss':if(q.elapsed>=.8)result(q.answer);break;
  case 'talk':case 'map':case 'build':case 'lost':case 'dream':break;
  default:desertTrial(q,dt);
 }
}

function beginDesertTrial(goal){
 switch(goal.kind){
  case 'hawks':
    art.innerHTML='<div id="skywatch"><i></i><b></b><b></b><span>◎</span></div><output id="hawkStatus"></output>';
   trial.aim=.5;trial.lock=0;trial.cycle=-1;
   promptText.textContent='按住空格看轨迹。鼠标、拖动或 A / D 对准交汇处，听到鹰啼后按住 E。';
   $('skywatch').onpointermove=e=>{if(trial?.kind==='hawks'&&!paused){const r=e.currentTarget.getBoundingClientRect();trial.aim=clamp((e.clientX-r.left)/r.width,0,1)}};
   holdControl('预兆 · 空格','Space');holdControl('锁定 · E','KeyE');bar(0);break;
  case 'still':promptText.textContent='松开方向键，保持静止四秒。';art.textContent='◇';trial.pulse=0;bar(0);break;
  case 'breath':
   art.innerHTML='<div id="breath"><i></i><span></span></div>';
   holdControl('长按空格','Space');bar(0);break;
  case 'dig':promptText.textContent='长按或连续按 E，挖开金甲虫身下的沙地。';holdControl('刨沙　E','KeyE');trial.next=0;bar(0);break;
 }
}
function dig(){if(trial.elapsed<trial.next)return;trial.next=trial.elapsed+.44;trial.index++;tone(155,56,.28,.21);bar(trial.index/6);
 art.textContent=`第 ${trial.index} 捧　·　${(trial.index*.15).toFixed(2)} 米`;
 if(trial.index===6)result(trial.goal.text);
}
function takeFlight(){
 resetInput();trial={kind:'flight',elapsed:0,pos:vec(0,7,-14)};panel.hidden=true;$('touch').classList.remove('locked');
 level.stream.visible=true;level.pillar.visible=true;hero.root.visible=false;
 yaw=0;pitch=-.2;say('拖动转向，Shift 加速。升上天空，化作一阵风。',6);
}
function fly(q,dt){
 const boost=down('ShiftLeft')||down('ShiftRight'),speed=boost?28:18;
 const p=q.pos,edge=Math.hypot(p.x,p.z);
 yaw+=(Number(down('KeyD'))-Number(down('KeyA'))+stickX)*dt*1.6;
 pitch=clamp(pitch+(Number(down('KeyS'))-Number(down('KeyW'))-stickY)*dt,-.9,.78);
 if(edge>121||q.elapsed>=30){
  const target=q.elapsed>=30?level.pillar.position:{x:0,z:0};
  yaw+=clamp(wrap(dir(p,target)-yaw),-dt*2,dt*2);
  if(q.elapsed>=30&&!q.notice){q.notice=true;say('跟着风的方向，穿过金色光柱。',6)}
 }
 if(p.y<10)pitch=Math.min(pitch,-.12);if(p.y>55)pitch=Math.max(.16,pitch);
 const forward=vec(Math.sin(yaw)*Math.cos(pitch),-Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch));
 p.addScaledVector(forward,dt*speed);p.x=clamp(p.x,-158,158);p.z=clamp(p.z,-158,158);
 level.stream.position.copy(p);level.stream.rotation.y=-yaw;
 level.stream.children.forEach((s,i)=>{const a=i*2.4+t*5,r=.33+i*.019;s.position.set(r*Math.cos(a),r*Math.sin(a),i*.063)});
 cam.position.copy(p).addScaledVector(forward,-7);cam.position.y+=1;cam.lookAt(p);sky.position.copy(cam.position);
 cam.fov+=((boost?85:65)-cam.fov)*dt*4;cam.updateProjectionMatrix();
 if(ambience)ambience.frequency.value=speed*125;
 if((q.elapsed>=30&&dist(p,level.pillar.position)<13)||q.elapsed>=45){
  hero.root.visible=true;level.stream.visible=level.pillar.visible=false;cam.fov=54;cam.updateProjectionMatrix();yaw=0;pitch=.18;panel.hidden=false;
  result('风停了，首领放我们离开。修道院外，炼金术士把黄金分给我，独自策马远去。');
 }
}
function breathMatch(amount){return Math.abs(amount-1.6)<=($('assist').checked?.45:.25)}
function desertTrial(q,dt){
 switch(q.kind){
  case 'hawks':{
   const cycle=Math.floor(q.elapsed/8),phase=q.elapsed%8-4,center=cycle%2?.64:.38;
   const watching=down('Space'),windowOpen=phase>=0&&phase<($('assist').checked?3.5:2.5);
   q.aim=clamp(q.aim+dt*(Number(down('KeyD'))-Number(down('KeyA')))*.42,0,1);
   const watch=$('skywatch');watch.classList.toggle('watching',watching);watch.classList.toggle('crossing',windowOpen);
   watch.querySelector('i').style.left=`${100*q.aim}%`;watch.querySelector('span').style.left=`${100*center}%`;
   watch.querySelectorAll('b').forEach((b,i)=>{const s=i?1:-1;b.style.left=(center*100+s*phase*8)+'%';b.style.top=(50+Math.sin(phase)*s*23)+'%'});
   if(windowOpen&&cycle!==q.cycle){q.cycle=cycle;tone(1420,498,.65)}
   const aimed=Math.abs(q.aim-center)<($('assist').checked?.17:.1);
   $('hawkStatus').textContent=!watching?'按住空格显现风轨':!aimed?(q.aim>center?'向左对准交汇点':'向右对准交汇点'):windowOpen?'现在按住 E 锁定':phase<0?'已对准，等候交汇':'错过了，双鹰即将折返';
   q.lock=watching&&windowOpen&&aimed&&down('KeyE')?q.lock+dt:0;bar(q.lock/.6);
   if(q.lock>=.6)result(q.goal.text);break;
  }
  case 'still':
   if(['KeyA','KeyD','KeyW','KeyS','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].some(down))q.amount=0;else q.amount+=dt;
   if(q.elapsed>=q.pulse){tone(105,56,.31,.37);q.pulse=q.elapsed+.5+.125*q.amount;art.animate([{transform:'scale(1.4)'},{transform:'scale(1)'}],{duration:350})}
   bar(q.amount/4);if(q.amount>=4)result(q.goal.text);break;
  case 'dig':if(down('KeyE'))dig();break;
  case 'breath':{
   q.amount=down('Space')?q.amount+dt:0;
   const last=q.index===3,match=breathMatch(q.amount);
   $('breath').querySelector('span').textContent=['沙漠','风','太阳','合一'][q.index];
   $('breath').querySelector('i').style.transform=`scale(${last?1:Math.max(.36,1.8-q.amount*.5)})`;
   $('breath').classList.toggle('aligned',match||last);
   promptText.textContent=last?'最后，长按空格两秒，融入风中。':match?'现在松开！':q.amount>1.85?'松开后再试一次。':!q.amount&&q.retry?q.retry:'按住空格，两圈重合时松开。';
   bar(last?q.amount/2:q.index/4);if(last&&q.amount>=2)takeFlight();break;
  }
  case 'flight':fly(q,dt);break;
 }
}
