/* Distances in metres. The sea lies along -Z. No textures or network requests. */
const $=id=>document.getElementById(id);
window.addEventListener('error',()=>{$('failure').hidden=false});
const T=THREE, scene=new T.Scene(), cam=new T.PerspectiveCamera(54,1,.08,260);
const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.shadowMap.enabled=true; renderer.shadowMap.type=T.PCFSoftShadowMap;
$('stage').appendChild(renderer.domElement);
function resize(){const lite=$('lite').checked;cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();renderer.setPixelRatio(Math.min(lite?1:1.5,devicePixelRatio,Math.sqrt((lite?1050000:2600000)/(innerWidth*innerHeight))));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=!lite}
resize(); addEventListener('resize',resize);
const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),pi=Math.PI,tau=2*pi,clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
let seed=829;function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
const pick=list=>list[Math.floor(rand()*list.length)];
function group(parent,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g}
const scenery=group(scene),materials=new Map();
const cube=new T.BoxGeometry(),sphere=new T.DodecahedronGeometry(.5),round=new T.IcosahedronGeometry(.5,1),tube=new T.CylinderGeometry(.5,.5,1,10),cone=new T.ConeGeometry(.5,1,9);
function paint(c){if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,flatShading:true,roughness:1}));return materials.get(c)}
function shape(parent,geo,c,x,y,z,a,b,d){const m=new T.Mesh(geo,typeof c==='number'?paint(c):c);m.position.set(x,y,z);m.scale.set(a,b,d);m.castShadow=m.receiveShadow=true;parent.add(m);return m}
const box=(p,c,...args)=>shape(p,cube,c,...args),ball=(p,c,...args)=>shape(p,round,c,...args),rock=(p,c,...args)=>shape(p,sphere,c,...args);
function rod(p,c,x,y,z,w,h,w2=w){return shape(p,tube,c,x,y,z,w,h,w2)}
const glow=new T.MeshBasicMaterial({color:0xffeb90}),chalk=0xfff2ce,bark=0x73462b,wood=0xa9693d,terra=0xbe5236;
scene.background=new T.Color(0xffefd2);scene.fog=new T.FogExp2(0xffedca,.0125);
const skyTone={night:{value:0},dusk:{value:0},time:{value:0}};
const sky=new T.Mesh(new T.SphereGeometry(210,48,22),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:skyTone,
 vertexShader:`varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 v;uniform float night,dusk,time;
 void main(){
  vec3 d=normalize(v); float h=max(d.y,0.);
  vec3 day=mix(vec3(1.,.84,.62),vec3(.085,.52,.87),smoothstep(.0,.32,h));
  vec3 eve=mix(vec3(1.,.43,.14),vec3(.34,.18,.38),smoothstep(.04,.52,h));
  vec3 color=mix(day,eve,dusk);
  float s=distance(d,normalize(vec3(.31,.175-.09*dusk,-1.)));
  color+=vec3(1.,.72,.32)*(.78*exp(-s*6.)+1.-smoothstep(.044,.047,s));
  if(night>0.){
   vec3 blue=mix(vec3(.165,.134,.234),vec3(.009,.017,.065),smoothstep(0.,.55,h));
   vec2 cell=vec2(atan(d.x,d.z)*60.,h*60.);
   float seed=fract(sin(dot(floor(cell),vec2(43.54,18.26)))*1437.8);
   float star=1.-smoothstep(.01,.099,length(fract(cell)-.5));
   blue+=step(.937,seed)*star*(.65+.24*sin(seed*263.+time*1.8))*smoothstep(.02,.18,h);
   float moon=distance(d,normalize(vec3(-.267,.34,-1.)));
   blue+=vec3(.94,.91,.74)*(1.-smoothstep(.045,.047,moon)+.31*exp(-moon*10.));
   color=mix(color,blue,night);
  }
  gl_FragColor=vec4(color,1.);
 #include <colorspace_fragment>
 }`}));scene.add(sky);
const ambientLight=new T.HemisphereLight(0xfffaff,0xffdbac,1.63);scene.add(ambientLight);
const sun=new T.DirectionalLight(0xffe2a1,2.32);sun.position.set(25,29,-39);sun.target.position.set(0,0,-12);scene.add(sun,sun.target);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-35,right:35,top:34,bottom:-34,near:.5,far:100});sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00035;sun.shadow.normalBias=.027;
const meadowHeight=(x,z)=>.24*Math.sin(.29*x+.19*z)+.17*Math.sin(.34*z)+3.3*Math.exp(-((x-13)**2+(z+22)**2)/52)+1.5*Math.exp(-((x+16)**2+(z+12)**2)/72);
let height=meadowHeight;
const road=z=>1.5*Math.sin(z*.22)+.9*Math.sin(z*.39);
function triangles(parent,coords,colors,shadow=false){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(coords,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true}));m.receiveShadow=true;m.castShadow=shadow;parent.add(m);return m}
function patch(){let pts=[],colors=[];return {tri(a,b,c,tint){pts.push(...a,...b,...c);let col=new T.Color(tint);for(let i=0;i<3;i++)colors.push(col.r,col.g,col.b)},finish(){triangles(scene,pts,colors)}}}
const meadow=patch(),grass=patch(),path=patch();
const point=(x,z,y=0)=>[x,height(x,z)+y,z];
for(let x=-33;x<33;x++)for(let z=-37;z<13;z++){
 const a=point(x,z),b=point(x+1,z),c=point(x,z+1),d=point(x+1,z+1);
 const col=new T.Color(0xa1b952).lerp(new T.Color(0xe1bc56),clamp(.33+.3*Math.sin(.28*x+.23*z)+.21*Math.sin(.55*z)+rand()*.15,0,1));
 meadow.tri(a,c,b,col);meadow.tri(b,c,d,col);
}
meadow.finish();
for(let z=-37;z<8;z+=.5){let a=road(z),b=road(z+.5);for(let side=-1;side<=0;side++){
 const r=(s,y)=>s*(1.35+.14*Math.sin(3*y));let u=point(a+r(side,z),z,.046),v=point(a+r(side+1,z),z,.046),q=point(b+r(side,z+.5),z+.5,.046),p=point(b+r(side+1,z+.5),z+.5,.046);
 path.tri(u,q,v,0xeec17a);path.tri(q,p,v,0xeec17a);
}}path.finish();
for(let i=0;i<21000;i++){
 let x=rand()*49-24.5,z=rand()*39-32,y=height(x,z),size=.085+rand()*.24;
 if(Math.abs(x-road(z))<1.32+rand()*.38) continue;
 grass.tri([x-.04,y-.035,z],[x+.04,y-.035,z],[x-.03+rand()*.14,y+size,z+.04],pick([0xc5c660,0x89a443,0xe9ce69,0xe8de78,0x6a9238]));
 if(i%9===0){const c=pick([0xfffbeb,0xf58c34,0xfff5cf,0xe95f37]);grass.tri([x-.07,y+size,z],[x+.07,y+size,z],[x,y+size+.115,z-.07],c);grass.tri([x-.05,y+size,z+.055],[x+.05,y+size,z-.04],[x,y+size+.105,z+.06],c)}
}grass.finish();
const water=box(scenery,0x43adbf,0,-2.9,-65,285,.26,215);water.receiveShadow=false;
for(let i=0;i<135;i++)box(scenery,0xc9eddf,rand()*150-75,-2.73,-38-rand()*62,.6+rand()*6,.018,.1);
for(let i=0;i<37;i++){
 const x=rand()*180-90,z=-94-rand()*18,h=10+Math.abs(x)*.33+rand()*10;
 rock(scenery,0x649ba2,x,-7,z,35,h,30);
}
for(let side of [-1,1])for(let i=0;i<11;i++)rock(scenery,pick([0x708b67,0x73916d,0xa8ae73]),side*(38+rand()*9),-3,-43+i*6,26,16+rand()*12,29);
for(let i=0;i<26;i++){
 const x=rand()*160-80,z=-54-rand()*42,y=10+rand()*25;
 for(let j=-2;j<=2;j++)rock(scenery,0xfff8e5,x+j*3,y+(2-Math.abs(j))*.57,z,7,1.3+rand()*2,5).castShadow=false;
}
const blocks=[];
function block(x,z,w,d,h){blocks.push({x,z,w:w/2,d:d/2,top:height(x,z)+h})}
function tree(x,z,s=1,pine=false,solid=true){
 const root=group(scenery,x,height(x,z),z);root.scale.setScalar(s);
 if(solid)block(x,z,.48*s,.48*s,3*s);
 rod(root,bark,0,1.45,0,.38,3.4);
 if(pine){rock(root,pick([0x285e46,0x326c4e,0x3e7156]),0,3.2,0,1.45,6,1.45);return}
 for(let i=0;i<9;i++){
  let a=tau*i/9,rad=1+rand(),xx=Math.cos(a)*rad,zz=Math.sin(a)*rad;
  if(i%2===0){const stick=rod(root,bark,xx/2,2.27,zz/2,.2,2.2);stick.quaternion.setFromUnitVectors(vec(0,1,0),vec(xx,1.2,zz).normalize())}
  rock(root,pick([0x67923e,0x87aa42,0x799838,0x517e3a]),xx,3.3+rand()*.65,zz,3.2,2.6,3).rotation.y=a;
 }rock(root,0x98b846,0,4.9,0,4.3,2.5,4);
}
tree(-9,-4,1.05);tree(10.8,-11,1.18);tree(-4,3,1.35);
for(let i=0;i<46;i++){let x=pick([-1,1])*(22+rand()*9),z=8-rand()*43;tree(x,z,.75+rand()*.55,i%3!==0,false)}
for(let [x,z] of [[-17,-19],[-15,-21],[16,-4],[17,-15],[-7,-27],[8,-30],[6,-28.8]])tree(x,z,1+rand()*.45,true);
// Chapel ruins straddle the start. The open arch frames the valley when looking back.
function wall(x,z,w,d,h){let y=height(x,z);box(scenery,0xeac898,x,y+h*.5-.17,z,w,h+.34,d);block(x,z,w,d,h);box(scenery,0xffe4ac,x,y+h,z,w+.12,.2,d+.12)}
for(let s of [-1,1]){
 wall(s*4.45,5.6,3.4,.77,4.4);wall(s*5,8.1,.8,4.8,3.1);
 for(let i=0;i<4;i++)wall(s*(5.4+i*1.15),.5-i*.42,1.14,.91,2.9-i*.62);
 for(let i=0;i<9;i++){let x=s*(4+i*2),z=-29+Math.sin(i*.62);let y=height(x,z);rod(scenery,bark,x,y+.73,z,.2,1.8);for(let j=0;j<2;j++)box(scenery,wood,x-s,y+.54+j*.55,z,2.2,.14,.16);block(x,z,2,.2,1.45)}
}
for(let i=0;i<13;i++){const a=(i+.5)*pi/13;box(scenery,i%2?0xffebc3:0xf6d7ad,Math.cos(a)*3.01,2.56+3.01*Math.sin(a),5.6,.68,.78,.88).rotation.z=a}
for(let i=0;i<4;i++)wall(-13.5+i*1.9,-16.2,1.9,.85,1.3+rand()*.5);
for(let i=0;i<8;i++)rock(scenery,0x66823a,-14+i,height(-14+i,-16.8)+.55,-16.8+rand()*.44,1.6,1.35,1.4);
const trough=group(scenery,-11,height(-11,-8),-8);box(trough,0xaf9879,0,.37,0,3,.74,1.4);box(trough,0x45b3b2,0,.75,0,2.68,.03,1.1);block(-11,-8,3,1.4,.8);
for(let i=0;i<3;i++){let x=12+i*.8;box(scenery,0xeab647,x,height(x,-10)+.43,-10,.82,.88,1.25)}block(12.8,-10,2.4,1.2,1);
for(let i=0;i<85;i++){let x=pick([-1,1])*(17+rand()*6),z=-rand()*32;rock(scenery,pick([0xc9b58a,0x969373,0xe2ce99]),x,height(x,z),z,.6+rand(),.55+rand(),1.6)}
for(let i=0;i<13;i++){
 let x=-23+(i%5)*2.5,z=-32+Math.floor(i/5)*1.8,y=height(x,z)+1.6+rand()*1.5;
 box(scenery,chalk,x,y/2,z,2.5,y,2.7);shape(scenery,cone,terra,x,y+.6,z,3.9,1.4,3.9);box(scenery,0x36505a,x,y-.7,z+1.36,.5,.85,.05);
}
for(let x of [-2,2])rod(scenery,bark,x,height(0,-29)+.95,-29,.3,2.2);
const gate=group(scene,-2,height(0,-29),-29);
for(let i=0;i<7;i++)box(gate,wood,.43+i*.5,.85,0,.43,1.55,.14);
for(let i=0;i<2;i++)box(gate,bark,2,.48+.78*i,.08,3.95,.16,.14);
const latch=box(gate,0x725339,3.7,1.12,.21,.56,.25,.13);
// Batch static meshes into one draw call with vertex colours.
function batch(root){root.updateMatrixWorld(true);const coords=[],normals=[],colors=[];
 root.traverse(o=>{if(!o.isMesh)return;const g=o.geometry,idx=g.index,normalMatrix=new T.Matrix3().getNormalMatrix(o.matrixWorld),v=vec(),color=o.material.color;
  for(let k=0;k<(idx?idx.count:g.attributes.position.count);k++){const i=idx?idx.getX(k):k;v.fromBufferAttribute(g.attributes.position,i).applyMatrix4(o.matrixWorld);coords.push(v.x,v.y,v.z);v.fromBufferAttribute(g.attributes.normal,i).applyNormalMatrix(normalMatrix);normals.push(v.x,v.y,v.z);colors.push(color.r,color.g,color.b)}
 });const mesh=triangles(scene,coords,colors,true);mesh.geometry.setAttribute('normal',new T.Float32BufferAttribute(normals,3));scene.remove(root);root.clear()}
batch(scenery);
const valleyMeshes=scene.children.filter(o=>o!==sky&&!o.isLight&&o!==sun.target);
const valleyBlocks=blocks.slice();
function shepherdHead(body){
 const head=group(body,0,1.607,0),eyes=[];
 const hair=0x48251e,ink=0x321a1b,skin=0xef9966;
 const face=shape(head,new T.SphereGeometry(.5,24,16),skin,0,0,0,.607,.615,.56);
 face.material=new T.MeshStandardMaterial({color:skin,roughness:1,emissive:0x542510});
 // The forward axis of the model is -Z. Follow the curved face even at the temples.
 const zAt=(x,y)=>-.28*Math.sqrt(1-(x/.3035)**2-(y/.3075)**2);
 function stroke(points,radius,color){
  const curve=new T.CatmullRomCurve3(points.map(([x,y])=>vec(x,y,zAt(x,y)-.006)));
  return shape(head,new T.TubeGeometry(curve,10,radius,6,false),color,0,0,0,1,1,1);
 }
 const sparkle=new T.MeshBasicMaterial({color:0xfff9dc});
 for(const s of [-1,1]){
  ball(head,skin,s*.292,-.032,0,.117,.152,.095);
  ball(head,0xc46349,s*.305,-.034,-.033,.062,.082,.038);
  const eye=group(head,s*.111,.006,zAt(.111,.006)-.004);
  eye.rotation.y=-s*.36;eyes.push(eye);
  ball(eye,0xffecd6,0,0,0,.096,.099,.029);
  ball(eye,ink,-s*.004,.003,-.014,.072,.096,.023);
  ball(eye,sparkle,.009,.022,-.027,.021,.022,.01);
  stroke([[s*.064,.088],[s*.116,.108],[s*.166,.089]],.012,hair);
  ball(head,0xe77857,s*.169,-.064,zAt(.169,-.064),.096,.044,.026).rotation.y=-s*.62;
 }
 ball(head,0xdf7952,0,-.051,-.273,.067,.058,.065);
 const smile=stroke([[-.072,-.108],[-.042,-.128],[0,-.133],[.042,-.128],[.072,-.108]],.011,0x792f27);
 const lips=ball(head,0x692b21,0,-.12,zAt(0,-.12)-.006,.056,.061,.026);
 rock(head,hair,0,.081,.086,.668,.594,.555);
 for(let i=0;i<=8;i++){
  const a=i*pi/8;
  rock(head,hair,.258*Math.cos(a),.048+.034*Math.cos(3*a),.196*Math.sin(a)-.03,.186,.258,.21);
 }
 for(let i=-2;i<=2;i++){
  const x=i*.102,y=.222-.022*Math.abs(i)-.016*Math.sin(i*3.8);
  rock(head,i%2?0x5c3021:hair,x,y,zAt(x,y),.189,.133,.154).rotation.z=-.37;
 }
 const hat=group(head,0,.266,.027);hat.rotation.x=.107;
 rod(hat,0xe2a74c,0,0,0,1.09,.064);rod(hat,0xf6c765,0,.125,0,.685,.265);rod(hat,0xad4c2d,0,.078,0,.698,.095);
 return function animateFace(time,whistling){
  const blink=clamp(Math.abs(time%3.85-2.68)/.092,.075,1);
  for(const eye of eyes)eye.scale.y=blink;
  smile.visible=!whistling;lips.visible=whistling;
  head.rotation.x=(whistling?.165:.065)+.025*Math.sin(time*2.2);
  head.rotation.y=.055*Math.sin(time*1.34);
 };
}
function traveller(){const root=group(scene),body=group(root),legs=[],arms=[];
 for(let s of [-1,1]){
  const leg=group(body,.15*s,.67,0);legs.push(leg);rod(leg,0x574139,0,-.26,0,.21,.54);box(leg,0x482d21,0,-.54,-.05,.24,.24,.36);
  rod(leg,0x84472e,0,-.38,0,.245,.085);box(leg,0x38271c,0,-.637,-.05,.246,.052,.365);
  const arm=group(body,.34*s,1.24,0);arms.push(arm);rod(arm,0xffe5af,0,-.26,0,.185,.5);ball(arm,0xef9966,0,-.54,0,.18,.2,.18);
 }
 shape(body,new T.CylinderGeometry(.27,.41,.82,10),0x257678,0,.94,0,1,1,1);rod(body,bark,0,.82,0,.77,.12);
 rod(body,0x255455,0,.568,0,.823,.082);rod(body,0xe4b259,0,.606,0,.81,.024);
 box(body,0xffbe57,0,.82,-.39,.16,.105,.035);box(body,bark,0,.82,-.41,.09,.05,.02);
 for(const side of [-1,1]){
  box(body,0x814627,side*.236,1.09,-.2,.068,.46,.055).rotation.z=-side*.15;
  rod(arms[side===1?1:0],0xc48744,0,-.434,0,.199,.056);
 }
 const animateFace=shepherdHead(body);
 ball(body,0xd94b29,0,1.32,0,.87,.27,.71);const scarf=box(body,0xed5b26,.18,1.06,.4,.18,.64,.07);scarf.rotation.z=.29;
 box(body,0x944825,-.11,.99,.365,.47,.45,.19);box(body,wood,-.11,1.09,.46,.52,.21,.08);box(body,0xffc157,-.11,1.01,.52,.1,.1,.06);
 const staff=group(body,.435,1.01,-.07);rod(staff,0x70442d,0,0,0,.065,1.95);staff.rotation.z=-.055;
 for(let i=0;i<4;i++)rod(staff,i%2?0xf6c862:0xad4520,0,.61+i*.046,0,.078,.048);
 shape(staff,new T.TorusGeometry(.11,.036,6,14,pi*1.25),0x70442d,-.11,.97,0,1,1,1);
 const shadow=contact(root,.96,.62);
 return {root,body,arms,legs,staff,scarf,animateFace,shadow}}
const shadeMap=document.createElement('canvas');shadeMap.width=shadeMap.height=64;
const shadeCtx=shadeMap.getContext('2d'),falloff=shadeCtx.createRadialGradient(32,32,0,32,32,32);
falloff.addColorStop(0,'rgba(52,30,18,.46)');falloff.addColorStop(1,'rgba(52,30,18,0)');shadeCtx.fillStyle=falloff;shadeCtx.fillRect(0,0,64,64);
const shadowPlane=new T.PlaneGeometry(1,1),contactMat=new T.MeshBasicMaterial({map:new T.CanvasTexture(shadeMap),transparent:true,depthWrite:false});
function contact(root,w,d){const m=shape(root,shadowPlane,contactMat,0,.025,0,w,d,1);m.rotation.x=-pi/2;m.castShadow=m.receiveShadow=false;return m}
function lamb(x,z){const root=group(scene,x,height(x,z),z),body=group(root),head=group(body,0,.78,-.43),legs=[],ears=[];
 ball(body,0xfff9e9,0,.65,0,.9,.87,1.21);
 for(let i=0;i<9;i++)rock(body,i%3?0xfff9eb:0xfff4de,Math.sin(2.4*i)*.235,.74+Math.cos(4*i)*.12,Math.cos(2.4*i)*.33,.54,.57,.56);
 ball(head,0x483634,0,0,-.145,.49,.51,.46);rock(head,0xfff3d5,0,.21,-.13,.54,.32,.49);ball(body,chalk,0,.71,.57,.28,.31,.31);
 for(let s of [-1,1]){for(let j of [-1,1])legs.push(rod(body,0x42342c,s*.21,.25,.33*j,.125,.46));
  ears.push(ball(head,0x473233,s*.26,.086,-.13,.29,.15,.15));ball(head,0xfffdf0,s*.114,.025,-.34,.065,.072,.054)}
 rod(head,0xbf532d,0,-.2,-.095,.38,.07);ball(head,0xf9b341,0,-.27,-.22,.115,.145,.115);
 const shadow=contact(root,1.4,1.7);
 return {root,body,head,legs,ears,shadow,x,z,homeX:x,homeZ:z,state:'graze',alert:0,wait:0,path:[]}}
