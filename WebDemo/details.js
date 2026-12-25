// A single instanced draw per primitive keeps small details inexpensive on integrated GPUs.
function scatter(root){
 const groups=new Map();
 root.traverse(o=>{
  if(!o.isMesh)return;
  if(!groups.has(o.geometry))groups.set(o.geometry,[]);
  groups.get(o.geometry).push(o);
 });
 root.updateMatrixWorld(true);
 const inverse=root.matrixWorld.clone().invert();
 root.clear();
 for(const [geometry,items] of groups){
  const mesh=new T.InstancedMesh(geometry,paint(0xffffff),items.length);
  items.forEach((o,i)=>{
   mesh.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld));
   mesh.setColorAt(i,o.material.color);
  });
  mesh.castShadow=mesh.receiveShadow=true;
  root.add(mesh);level.owned.push(mesh);
 }
}

function decorateArea(){
 const fixed=group(level.root),market=area==='port'||area==='shop';
 if(market){
  const port=area==='port';
  // Sun-bleached stone paving, flower jars, cloth pennants and a few trading goods.
  for(let i=0;i<310;i++){
   const x=rand()*18-9,z=3-rand()*(port?27:15);
   box(fixed,pick(port?[0xd8bc97,0xefd3ac,0xe0bf97]:[0xc88452,0xe19a60,0xca804b]),x,.004,z,.32+rand()*.67,.015,.23+rand()*.19).rotation.y=rand()*.13;
  }
  for(let side of [-1,1])for(let i=0;i<5;i++){
   const x=side*8.7,z=.3-i*5.5,y=height(x,z);
   ball(fixed,terra,x,y+.41,z,.78,.92,.78);rod(fixed,wood,x,y+.77,z,.63,.15);
   for(let j=0;j<8;j++){
    const a=rand()*tau;
    rock(fixed,pick([0x52814a,0x679e57]),x+.24*Math.sin(a),y+.97,z+.24*Math.cos(a),.47,.55,.51);
    ball(fixed,pick([0xef5974,0xffb938,0xfff8ce]),x+.28*Math.sin(a),y+1.19+rand()*.18,z+.23*Math.cos(a),.21,.2,.18);
   }
   for(let j=0;j<4;j++)rod(fixed,bark,side*9.24,y+3.2,z+j*.8,.09,.5,.1).rotation.z=pi/2;
  }
  for(const z of [-6.5,-18]){
   const roof=height(0,z)+4.18;
   for(let i=-11;i<=11;i++){
    const x=i*.84,drop=x*x*.012;
    box(fixed,bark,x,roof+drop,z,.87,.026,.026).rotation.z=.024*x;
    const pennant=shape(fixed,cone,pick([teal,terra,0xeca332,chalk,0xb54b52]),x,roof+drop-.29,z,.57,.62,.063);
    pennant.rotation.z=pi+x*.024;
   }
  }
  if(port){
   for(const side of [-1,1]){
    for(let i=0;i<8;i++){
     const x=side*(4+i*.67),z=-24.5;
     box(fixed,0xd8be8c,x,.41,z,.6,.83,.64);box(fixed,chalk,x,.85,z,.7,.1,.71);
    }
    for(let i=0;i<4;i++){
     const x=side*(12+i*4),z=-52-i*5;
     rock(fixed,0x496f7b,x,0,z,10,6+i*2,13);
     box(fixed,chalk,x,3+i,z,3,3,3);shape(fixed,cone,terra,x,5+i,z,4.6,1.9,4.6);
    }
   }
   const crate=at(-1.14,-24,fixed);box(crate,wood,0,.43,0,.88,.86,.91);
   for(const s of [-1,1])box(crate,bark,0,.43,.47,.12,1.1,.07).rotation.z=s*.78;
  }else{
   for(let i=0;i<42;i++)ball(fixed,pick([0xe96817,0xffc52a,0xc63f2b]),-5.24+rand()*2.5,1.05+rand()*.1,-5+rand()*.73,.24,.26,.23);
   for(let j=-2;j<=2;j++){
    box(fixed,teal,j*2.35,4.82,-26.8,1.97,2.98,.15);
    for(let k=0;k<3;k++){
     box(fixed,bark,j*2.35,3.72+k*.88,-26.5,2.16,.11,.6);
     for(let i=-2;i<=2;i++){
      const x=j*2.35+i*.36,y=3.98+k*.88;
      ball(fixed,pick([0x72d2d5,0xb5e7e5,0x83bccc]),x,y,-26.43,.32,.45,.34);
      rod(fixed,chalk,x,y+.22,-26.43,.14,.22);
     }
    }
   }
   level.glass=group(level.root);
   for(let i=0;i<7;i++){
    const sparkle=rock(level.glass,glow,-4.1+i*.37,4.22,-24,.035,.13,.035);
    level.animated.push(()=>{sparkle.scale.y=.04+Math.max(0,Math.sin(t*3+i))* .18});
   }
   for(let j=0;j<5;j++){
    const steam=ball(level.tea,chalk,0,0,0,.055,.09,.055);
    level.animated.push(()=>{const a=(t*.47+j/5)%1;steam.position.set(.14*Math.sin(t*2+j),1.79+a*.62,0);steam.scale.setScalar(.105*(1-a))});
   }
  }
 }
 if(area==='valley'||area==='home'){
  // A direction sign and scattered field stones tie the final return to the opening.
  const sign=at(-2.85,-25,fixed);
  rod(sign,bark,0,.86,0,.17,1.82);box(sign,wood,0,1.42,0,1.87,.43,.16);
  box(sign,chalk,.06,1.42,.094,1.14,.07,.016);
  for(let side of [-1,1])box(sign,chalk,.55,1.42+side*.07,.097,.24,.066,.018).rotation.z=-side*.65;
  if(area==='home')level.coin=rod(level.root,glow,-3.23,height(-3.23,2)+.068,2,.23,.04);
  for(let i=0;i<145;i++){
   const z=-rand()*27,x=road(z)+(rand()<.5?1:-1)*(1.17+rand()*.43);
   rock(fixed,pick([0xb0875d,0xd3b377,0xf4d18a]),x,height(x,z)+.057,z,.1+rand()*.23,.08,.13);
  }
 }else if(!market){
  const oasis=area==='oasis';
  for(let i=0;i<440;i++){
   const x=rand()*38-19,z=5-rand()*(area==='caravan'?65:35);
   if(oasis){
    if(Math.abs(x)>7)rock(fixed,pick([0x508947,0x6da449,0xc6b64f]),x,.12,z,.38,.59,.41);
   }else box(fixed,i%2?0xdaa759:0xf0bf73,x,.007,z,rand()*2+.25,.008,.042).rotation.y=.15*Math.sin(z*.65);
  }
  if(oasis){
   for(let side of [-1,1])rod(fixed,bark,side*1.39,1.63,-8,.16,3.26);
   box(fixed,wood,0,3.24,-8,3.38,.22,.29);rod(fixed,bark,.45,2.4,-8,.04,1.6);rod(fixed,wood,.45,1.63,-8,.46,.49);
   for(let i=0;i<15;i++){
    const a=tau*i/15;box(fixed,i%2?chalk:0xdbb387,1.32*Math.sin(a),1.05,-8+1.32*Math.cos(a),.54,.18,.32).rotation.y=a;
   }
  }
  if(area==='camp')for(const side of [-1,1])for(let i=0;i<5;i++){
   const x=side*(9+i);box(fixed,bark,x,.76,-6*i+1.69,.91,1.63,.084);
   rod(fixed,wood,x,4,-6*i,.067,1.62);box(fixed,terra,x+.42,4.6,-6*i,.89,.45,.09);
  }
 }
 scatter(fixed);
}
