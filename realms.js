import * as T from './three.js'
const $=q=>document.querySelector(q),sky=$('#sky'),canvas=$('canvas'),audio=$('audio')
const scripts=[["The cable pulls too hard. Give it more sag.","The tension is within the limit. Your bridge holds.","You found the shortest cable within the limit. Well done."],["The riverbed is intact. The piles lie deep in the sand.","The current has stripped away soil. See the exposed piles.","The scour runs deep. Less soil remains to support the piles."]]
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
let deep=location.hash==='#deep',paused=reduced,cycle=false,hour=17.5,sag=12,scour=2,voice='',clip='',time=0,light=0,orbit=0
let found=0,stage=0,invalidate=()=>{}
try{found=Number(localStorage.getItem('relics-v1'))||0}catch{}
const relics=['Feather of the sky serpent','Spark of the forge','Pearl of the deep']
function hint(text){$('#hint span').textContent=text;$('#hint').hidden=false}
$('#hint button').onclick=()=>$('#hint').hidden=true
$('#relics').onclick=()=>hint(found===7?'All three relics found. The guardians have lit the golden halo.':!(found&1)?'Look for the glowing star around the bridge in daylight.':!(found&2)?'Call lightning and look near the tower for a spark.':'Dive below the bridge and search the sand.')
function count(){ $('#relics').textContent='✧ '+relics.filter((_,j)=>found&1<<j).length+' / 3';$('#relics').setAttribute('aria-label','Discoveries and hints '+$('#relics').textContent)}
$('#shard').onclick=()=>{found|=1<<stage;try{localStorage.setItem('relics-v1',found)}catch{}count();hint(relics[stage]+' found.'+(found===7?' The golden halo is yours.':' Tap the counter for another clue.'));invalidate()}
function status(){ $('#listen').textContent=(!audio.paused?'Ⅱ Pause ':'▶ Hear ')+voice }
audio.onplay=audio.onpause=audio.onended=status
$('#listen').onclick=()=>{if(!audio.paused)return audio.pause();audio.play().catch(()=>hint('Voice unavailable. The dialogue is printed below.'))}
function update(){
 const i=+deep,j=deep?(scour===0?0:scour<4?1:2):sag<14.5?0:sag===14.5?2:1
 voice=deep?'Poseidon':'Atlas'
 const id=''+i+j
 if(clip!==id){audio.pause();clip=id;audio.src='/civil-engineering/voices/r'+id+'.mp3'}
 $('#quote').textContent='“'+scripts[i][j]+'”'
 $('#number').textContent=(deep?scour:sag)+' m'
 $('#reading').textContent=deep?(12-scour)+' m embedded':Math.round(Math.hypot(25000/sag,1000)).toLocaleString('en-US')+' kN'
 status();invalidate()
}
function switchView(d){
 deep=d;light=0;orbit=0;$('#hint').hidden=true
 $('#surface').setAttribute('aria-pressed',!deep);$('#dive').setAttribute('aria-pressed',deep)
 $('#storm').hidden=deep;$('#dive').textContent=d?'Below water':'Dive ↓'
 $('h1').textContent=deep?'The deep':'Sky bridge'
 $('#variable').textContent=deep?'Scour depth':'Cable sag'
 $('#notes').textContent=deep?'The bed drops around piles initially embedded 12 m. Remaining embedment = 12 m − scour. This illustration does not predict pile capacity.':'Ideal 100 m span, 20 kN/m per cable. Peak tension = √[(25,000 / sag)² + 1,000²] kN. Find the smallest half-metre sag under 2,000 kN. The display is schematic, not a safety assessment.'
 Object.assign($('#value'),{min:d?0:5,max:d?8:20,step:.5,value:d?scour:sag})
 history.replaceState(null,'',d?'#deep':'#sky')
 update()
}
$('#value').oninput=e=>{if(deep)scour=+e.target.value;else sag=+e.target.value;update()}
$('#surface').onclick=()=>switchView(false);$('#dive').onclick=()=>switchView(true)
$('#storm').onclick=()=>{light=1;invalidate()}
function controls(){
 $('#pause').textContent=paused?'Play':'Pause'
 $('#cycle').textContent=cycle?'Stop cycle':'Run day cycle'
 $('#hour').value=hour
 $('#time').textContent=String(Math.floor(hour)%24).padStart(2,'0')+':'+String(Math.floor(hour*60)%60).padStart(2,'0')
}
$('#pause').onclick=()=>{paused=!paused;controls();invalidate()}
$('#cycle').onclick=()=>{cycle=!cycle;if(cycle){paused=false;if(hour>=23.99)hour=6};controls();invalidate()}
$('#hour').oninput=e=>{cycle=false;hour=+e.target.value;controls();invalidate()}
switchView(deep);count();controls()
const gl=canvas.getContext('webgl2',{antialias:true,alpha:true})
if(!gl)$('#error').hidden=false
else start()
function start(){
 const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(42,1,.2,1200)
 const V=(...x)=>new T.Vector3(...x),C=c=>new T.Color(c),pi=Math.PI
 let seed=41
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 const above=new T.Group(),below=new T.Group(),bridge=new T.Group()
 scene.add(above,below,bridge)
 const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,12,8),cone=new T.ConeGeometry(1,1,7),mats=new Map()
 function mesh(parent,g,c,x,y,z,a=1,b=1,d=1){
  if(!mats.has(c))mats.set(c,c.isMaterial?c:new T.MeshStandardMaterial({color:c,metalness:.22,roughness:.53}))
  const m=new T.Mesh(g,mats.get(c));m.position.set(x,y,z);m.scale.set(a,b,d);parent.add(m);return m
 }
 const basic=c=>new T.MeshBasicMaterial({color:c})
 const box=(p,...a)=>mesh(p,cube,...a)
 const up=V(0,1,0)
 function span(m,a,b,r){const v=b.clone().sub(a);m.position.lerpVectors(a,b,.5);m.scale.set(r,v.length(),r);m.quaternion.setFromUnitVectors(up,v.normalize())}
 function rod(p,c,a,b,r){const m=box(p,c,0,0,0);span(m,V(...a),V(...b),r);return m}
 const gold=0xffb34d,steel=0x8d392d,stone=0x455367,lamp=basic(0xffca75),pearl=basic(0xfff3ce)
 const hemi=new T.HemisphereLight(0xfff0da,0x6076aa,2),sun=new T.DirectionalLight(0xffc083,3)
 sun.position.set(-70,60,30);scene.add(hemi,sun)
 const halo=mesh(scene,new T.TorusGeometry(1,.018,6,64),lamp,0,0,0)
 const roads=[],wire=new T.MeshStandardMaterial({color:gold,emissive:0x3a1308})
 box(bridge,stone,0,11,0,230,2,10)
 for(const z of [-5,5]){
  box(bridge,steel,0,10,z,230,1.8,.6)
  box(bridge,lamp,0,12,z,230,.23,.28)
  for(let x=-110;x<=110;x+=5)rod(bridge,gold,[x,9,z],[x+2.5,11,z],.24)
  for(const s of [-1,1]){
   const x=s*50
   box(bridge,steel,x,21,z,3,44,3)
   box(bridge,gold,x,21,z+1.54,1,44,.22)
   box(bridge,lamp,x,43,z,3.3,.6,3.3)
   mesh(bridge,cone,gold,x,46,z,1.8,6,1.8)
   rod(bridge,wire,[x,42,z],[s*110,12,z],.58)
   for(let n=1;n<12;n++)box(bridge,gold,x+s*5*n,27-1.25*n,z,.19,30-2.5*n,.19)
  }
  for(let j=-50;j<50;j+=2)roads.push([j,z,box(bridge,wire,0,0,0),j%4===0?box(bridge,wire,0,0,0):null])
 }
 let lastSag
 function cables(){
  if(sag===lastSag)return
  lastSag=sag
  for(const [j,z,m,h] of roads){
   const p=x=>V(x,42-sag*(1-(x/50)**2),z)
   span(m,p(j),p(j+2),.62);if(h)span(h,p(j),V(j,12,z),.21)
  }
 }
 for(const s of [-50,50]){
  for(const y of [4,32,40])box(bridge,steel,s,y,0,3,2,13)
  for(const k of [-1,1])rod(bridge,gold,[s,33,k*5],[s,39,-k*5],.52)
  box(bridge,stone,s,0,0,10,5,18)
  for(const dx of [-3,0,3])for(const z of [-6,0,6]){
   mesh(bridge,new T.CylinderGeometry(1,1,26,14),stone,s+dx,-14,z)
   for(let j=1;j<=6;j++)mesh(below,new T.CylinderGeometry(1.02,1.02,.14,14),lamp,s+dx,-2-3*j,z)
  }
 }
 const cars=Array.from({length:9},(_,j)=>box(above,j%2?lamp:pearl,0,12.6,j%2?-2:2,2,.83,1.1))
 const disc=mesh(above,new T.SphereGeometry(1,48,24),pearl,-54,58,-140,18,18,18)
 function haze(){
  const c=document.createElement('canvas');c.width=c.height=128
  const ctx=c.getContext('2d'),g=ctx.createRadialGradient(64,64,1,64,64,63)
  g.addColorStop(0,'white');g.addColorStop(.35,'#ffffff84');g.addColorStop(1,'#ffffff00')
  ctx.fillStyle=g;ctx.fillRect(0,0,128,128);return new T.CanvasTexture(c)
 }
 const soft=haze()
 function mist(p,x,y,z,w,h,c,o){
  const m=new T.Sprite(new T.SpriteMaterial({map:soft,color:c,transparent:true,opacity:o,depthWrite:false}))
  m.position.set(x,y,z);m.scale.set(w,h,1);p.add(m);return m
 }
 const glow=mist(above,-54,58,-141,135,135,0xffb654,.8)
 const clouds=Array.from({length:58},()=>mist(above,rand()*510-255,31+rand()*51,-20-rand()*112,38+rand()*80,11+rand()*23,0xffd1b5,.46))
 // Three ridges of fractured basalt, with finer relief at their crests.
 for(let k=0;k<3;k++){
  const g=new T.PlaneGeometry(740,80,360,12)
  const attr=g.attributes.position
  for(let j=0;j<attr.count;j++){
   const x=attr.getX(j),u=(attr.getY(j)+40)/80
   const h=9+(2-k)*10+Math.abs(Math.sin(x*.037+k))*14+6*Math.sin(.1*x)+4*Math.cos(.29*x)+rand()*5
   attr.setXYZ(j,x,(h+5)*u-5,Math.sin(x*.19)*4+rand()*3+20*(1-u))
  }
  g.computeVertexNormals()
  mesh(above,g,new T.MeshStandardMaterial({color:[0x765174,0x563d52,0x28283a][k],flatShading:true,side:T.DoubleSide}),0,0,-167+k*42)
 }
 const dust=(p,n,r,color)=>{
  const g=new T.BufferGeometry().setFromPoints(Array.from({length:n},()=>V((rand()-.5)*r,rand()*r*.44,(rand()-.5)*r)))
  const m=new T.Points(g,new T.PointsMaterial({color,size:r/580,transparent:true}));p.add(m);return m
 }
 const stars=dust(above,1700,550,0xffecce),bubbles=dust(below,960,55,0x91e7fe);bubbles.position.set(50,-23,0)
 const water=mesh(above,new T.PlaneGeometry(640,520),new T.ShaderMaterial({
  uniforms:{t:{value:0},light:{value:1}},
  vertexShader:'varying vec2 xy; void main(){xy=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 xy; uniform float t,light;
  void main(){vec2 p=xy;float v=sin(p.y*3.+sin(p.x*.4+t)+t*2.)*.5+.5;
  float w=sin(p.y*1.31+p.x*.17-t+v)*.5+.5;
  float f=exp(-abs(p.x+27.+w*9.)*.06);
  vec3 col=mix(vec3(.035,.12,.23),vec3(.12,.46,.51),light)*(.8+.3*w+.12*v);
  col+=vec3(1.,.61,.32)*f*(.22+pow(v*w,3.))*(.4+light);
  gl_FragColor=vec4(col,1.);}`}),0,-.2,0)
 water.rotation.x=-pi/2
 // A tapered spine, paired swept horns, articulated scales and whiskers.
 function serpent(offset,scale){
  const g=new T.Group();above.add(g);g.scale.setScalar(scale)
  const segments=[]
  for(let j=0;j<42;j++){
   const r=3.6*(1-j/45)
   const p=new T.Group();g.add(p);segments.push(p)
   mesh(p,sphere,j%4?0x184651:0xbd7638,0,0,0,3.5,r,r)
   mesh(p,cone,gold,-.7,r*1.25,0,r*.31,r*1.65,r*.24).rotation.z=.7
  }
  const head=segments[0]
  mesh(head,sphere,0x175060,2,0,0,5.9,3.9,4.4)
  mesh(head,sphere,0x235664,7,-1,0,4.5,2.1,3.1)
  mesh(head,sphere,gold,6,-3,0,4.6,.5,2.5)
  for(const s of [-1,1]){
   mesh(head,sphere,lamp,5,.95,s*3.32,1.16,.41,.57).rotation.z=-.24
   mesh(head,cone,gold,-2,5,2*s,1.3,12,1.3).rotation.z=.92
   rod(head,gold,[1,2,3*s],[6,1.5,3.5*s],.8)
   const path=new T.CatmullRomCurve3([[9,-1,s*2],[12,-3,s*4],[4,-7,s*6],[-6,-5,s*7]].map(a=>V(...a)))
   mesh(head,new T.TubeGeometry(path,24,.16,6),gold,0,0,0)
  }
  return t=>{
   g.position.set(36+Math.sin(t*.12+offset)*38+offset*24,62+Math.sin(t*.34)*6+offset*9,-76-offset*28)
   segments.forEach((m,j)=>{
    const a=t*.68+j*.23+offset
    m.position.set(-j*3,Math.sin(a)*10,Math.cos(a)*12)
    m.rotation.z=-Math.cos(a)*.59
   })
  }
 }
 const dragons=[serpent(0,1),serpent(-3,.49)]
 const bedGeo=new T.PlaneGeometry(85,75,88,82);bedGeo.rotateX(-pi/2)
 const bed=mesh(below,bedGeo,0x347c83,50,0,0)
 let old
 function dig(){
  if(old===scour)return;old=scour
  const p=bedGeo.attributes.position
  for(let j=0;j<p.count;j++){
   const x=p.getX(j),z=p.getZ(j),r=Math.hypot(x,z*.72)
   p.setY(j,-15-scour*(1-T.MathUtils.smoothstep(r,6,15))+T.MathUtils.smoothstep(r,6,13)*Math.sin(z*2+x)*.16)
  }
  p.needsUpdate=true;bedGeo.computeVertexNormals();bedGeo.computeBoundingSphere()
 }
 for(let j=0;j<72;j++){
  const a=rand()*pi*2,r=18+rand()*12,h=.35+rand()*(Math.sin(a)>.1?.59:2.4)
  mesh(below,sphere,j%3?0x154555:0x87524a,50+Math.cos(a)*r,-15,Math.sin(a)*r,h,h*.75,h)
 }
 const fish=Array.from({length:25},(_,j)=>{
  const g=new T.Group();below.add(g)
  const c=j%3?0x32b7cf:lamp
  mesh(g,sphere,c,0,0,0,.52,.19,.12)
  mesh(g,cone,c,-.53,0,0,.2,.38,.07).rotation.z=-pi/2
  mesh(g,sphere,0x102133,.32,.055,.094,.035,.035,.035)
  return g
 })
 const beams=[]
 for(let j=0;j<9;j++){
  const ray=mesh(below,cone,new T.MeshBasicMaterial({color:0x56ecff,transparent:true,opacity:.055,depthWrite:false}),35+j*4,-7,-8-rand()*7,2,31,2)
  ray.rotation.z=-.32;beams.push(ray)
 }
 const bolts=new T.Group();above.add(bolts)
 let x=50
 for(let j=0;j<15;j++){
  const a=x;x+=rand()*12-6
  rod(bolts,pearl,[a,47+j*4,5],[x,51+j*4,5],.54)
  if(j%4===1)rod(bolts,pearl,[a,47+j*4,5],[x-11,58+j*4,5],.24)
 }
 const flash=new T.PointLight(0x83ceff,0,125);flash.position.set(39,43,18);above.add(flash)
 let dive=deep?1:0,request=0,last=0
 const day=C(0x66c5ed),night=C(0x0a1031),sunset=C(0xfb8053),tint=C(0x123355)
 const fog=new T.FogExp2();scene.fog=fog
 let prev
 canvas.onpointerdown=e=>{prev=e.clientX;canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{if(!canvas.hasPointerCapture(e.pointerId))return;orbit=T.MathUtils.clamp(orbit+(prev-e.clientX)*.005,-.6,.6);prev=e.clientX;invalidate()}
 function paint(now){
  request=0
  if(document.hidden)return
  const dt=Math.min(.06,(now-last)/1000);last=now
  if(!paused){
   time+=dt
   if(cycle){hour+=dt*.65;if(hour>=24){hour=24;cycle=false}controls()}
  }
  const goal=+deep
  if(reduced||paused)dive=goal
  else dive=T.MathUtils.clamp(dive+Math.sign(goal-dive)*dt*.61,0,1)
  const p=T.MathUtils.smoothstep(dive,0,1)
  const daylight=1-T.MathUtils.smoothstep(hour,16,21),dusk=Math.exp(-((hour-18)**2)/2)
  const underwater=p>.80
  above.visible=!underwater;below.visible=underwater
  cables();dig()
  const width=canvas.clientWidth,h=canvas.clientHeight,aspect=width/h
  const dist=Math.max(130,164/aspect),sub=Math.max(35,39/aspect)
  const a=.24+orbit
  cam.position.set(dist*Math.sin(a),30,dist*Math.cos(a)).lerp(V(50+sub*Math.sin(.49+orbit),-7,sub*Math.cos(.49+orbit)),p)
  cam.lookAt(V(0,29,0).lerp(V(50,-11,0),p))
  const top=C(0x122045).lerp(day,daylight).lerp(C(0x714783),dusk)
  tint.copy(night).lerp(C(0xffebb9),daylight).lerp(sunset,dusk)
  const sea=C(0x041731).lerp(C(0x075365),.35+daylight*.65)
  sky.style.background=underwater?'linear-gradient(#2395ac,#00213c 65%,#031621)':'linear-gradient(#'+top.getHexString()+',#'+tint.getHexString()+' 67%,#131829)'
  fog.color.copy(underwater?sea:tint)
  fog.density=underwater?.019:.0024
  hemi.intensity=underwater?1.55:1+daylight*1.55
  sun.color.setHex(underwater?0x62e6ff:0xffc276)
  sun.intensity=underwater?1.5+daylight:1.1+daylight*2.1
  stars.material.opacity=1-daylight
  clouds.forEach((m,j)=>{m.position.x+=paused?0:dt*(1+j%5)*.52;if(m.position.x>260)m.position.x=-260;m.material.color.copy(tint).lerp(C(0xbab8e2),.44)})
  dragons.forEach(fn=>fn(time))
  disc.position.y=glow.position.y=43+Math.abs(hour-18)*8
  pearl.color.setHex(daylight<.3?0xbdeaff:0xffebbf)
  glow.material.color.setHex(daylight<.3?0x8bbdff:0xffaa42)
  water.material.uniforms.t.value=time;water.material.uniforms.light.value=daylight
  cars.forEach((m,j)=>m.position.x=((time*9+j*24)%220-110)*(j%2?-1:1))
  fish.forEach((m,j)=>m.position.set(50+(time*1.8+j*7)%35-17,-6-j%7+Math.sin(time+j)*.4,8+Math.sin(j)*3))
  bubbles.position.y=-24+(time*.52%4)
  bolts.visible=light>.56&&!reduced
  flash.intensity=light**5*(reduced?150:6000)
  wire.emissive.setRGB(.2+light,.055+light,.015+light)
  stage=deep?2:light>0?1:0
  halo.visible=found===7;halo.position.copy(deep?V(50,-10,0):disc.position);halo.scale.setScalar(deep?12:22);halo.lookAt(cam.position)
  const spot=[V(-50,32,5),V(50,41,5),V(54,-14-scour,6)][stage]
  cam.updateMatrixWorld();spot.project(cam)
  const star=$('#shard')
  star.hidden=!!(found&1<<stage)||p!==goal||(!deep&&stage===0&&hour>19)
  star.style.left=(spot.x+1)*width/2+'px';star.style.top=(1-spot.y)*h/2+'px'
  renderer.render(scene,cam)
  if(light>0){light=Math.max(0,light-dt*.24);if(!light)invalidate()}
  if(!paused||dive!==goal||light>0)invalidate()
 }
 invalidate=()=>{if(!request)request=requestAnimationFrame(paint)}
 new ResizeObserver(()=>{
  const w=sky.clientWidth,h=sky.clientHeight
  renderer.setPixelRatio(Math.min(1.6,devicePixelRatio,Math.sqrt(1400000/(w*h))));renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();invalidate()
 }).observe(sky)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)audio.pause();else invalidate()})
}
