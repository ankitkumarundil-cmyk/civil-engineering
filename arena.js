import * as T from './three.js'
export function createArena(canvas){
 const gl=canvas.getContext('webgl2',{antialias:true,alpha:true})
 if(!gl)return {ready:false,build(){},run(){},pause(){},rotate(){}}
 const render=new T.WebGLRenderer({canvas,context:gl,antialias:true,alpha:true})
 render.setPixelRatio(Math.min(devicePixelRatio,1.65))
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-8,8,6,-6,.1,200)
 const model=new T.Group(),base=new T.Group(),fx=new T.Group()
 scene.add(base,model,fx,new T.HemisphereLight(0xffecd0,0x709aed,1.75))
 for(const [x,y,z,c] of [[6,9,4,0xffcb89],[-6,3,-4,0x58d5ff]]){
  const l=new T.DirectionalLight(c,3.5);l.position.set(x,y,z);scene.add(l)
 }
 const cube=new T.BoxGeometry(),cone=new T.ConeGeometry(1,1,8),rock=new T.DodecahedronGeometry(1),cylinder=new T.CylinderGeometry(.5,.5,1,40),ring=new T.TorusGeometry(1,.006,6,110)
 const gold=0xe9a54a,dark=0x162338,glass=0x256687,cream=0xd5c2a5,soil=0x764431,up=new T.Vector3(0,1,0)
 const lit=c=>new T.MeshBasicMaterial({color:c}),amber=lit(0xffd67e),blue=lit(0x70defd),red=lit(0xff452b),jade=lit(0x6bffce)
 const mats=new Map(),V=(...a)=>new T.Vector3(...a)
 let parent=base
 function add(g,c,x,y,z,w,h,d){
  if(!mats.has(c))mats.set(c,c.isMaterial?c:new T.MeshStandardMaterial({color:c,metalness:.32,roughness:.43,flatShading:true}))
  const m=new T.Mesh(g,mats.get(c));m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m
 }
 const box=(...a)=>add(cube,...a)
 function span(m,a,b,r){
  const v=b.clone().sub(a);m.position.lerpVectors(a,b,.5);m.scale.set(r,v.length(),r)
  m.quaternion.setFromUnitVectors(up,v.normalize())
 }
 function rod(c,a,b,r){const m=box(c,0,0,0);span(m,V(...a),V(...b),r);return m}
 function rim(c,x,y,z,r){const m=add(ring,c,x,y,z,r,r,r);m.rotation.x=Math.PI/2;return m}
 const seal=rim(amber,0,-2.98,0,5.95)
 rim(gold,0,-3,0,5.62)
 const runes=new T.Group();base.add(runes);parent=runes
 for(let j=0;j<60;j++){
  const a=j*Math.PI/30
  const m=box(j%5?gold:amber,5.78*Math.sin(a),-3,5.78*Math.cos(a),.04,.035,j%5?.13:.27)
  m.rotation.y=a
 }
 parent=base
 add(cylinder,dark,0,-3.23,0,10.65,.42,10.65)
 add(cylinder,gold,0,-3.44,0,10.28,.09,10.28)
 for(let j=0;j<22;j++){
  const a=j*2.4,r=4.15-j*.16
  const m=add(rock,j%2?0x353045:dark,r*Math.sin(a),-4.35-j*.058,r*Math.cos(a),1.04,.92+(j%4)*.27,1.04)
  m.rotation.set(j,.7,j*3)
 }
 const dust=new T.Points(new T.BufferGeometry().setFromPoints(Array.from({length:230},()=>V(Math.random()*17-8.5,Math.random()*13-6,Math.random()*12-6))),new T.PointsMaterial({size:.031,color:0xffcc78,transparent:true,opacity:.72}))
 scene.add(dust)
 const trophy=new T.Group();scene.add(trophy);parent=trophy
 rim(amber,0,0,0,.83);rim(amber,0,.23,0,.83)
 add(cylinder,gold,0,.12,0,1.65,.22,1.65)
 for(let j=0;j<9;j++){
  const a=j*Math.PI*2/9
  add(cone,gold,.66*Math.sin(a),.41,.66*Math.cos(a),.27,.76,.27)
  add(rock,amber,.66*Math.sin(a),.8,.66*Math.cos(a),.067,.067,.067)
 }
 trophy.visible=false
 const waterMat=new T.MeshStandardMaterial({color:0x19bce5,transparent:true,opacity:.31,depthWrite:false})
 const updates=[]
 let i=0,angle=.52,phase=-1,failed=-1,over=false,paused=false,time=0,last=0,request=0
 function track(fn){updates.push(fn)}
 function bridge([s,r]){
  const posts=[-3.9,3.9]
  for(const x of posts){
   box(cream,x,-2.5,0,1,1,2.4)
   for(const z of [-.93,.93]){
    box(0xa13c23,x,.46,z,.32,5.4,.32)
    box(gold,x,3.19,z,.46,.32,.46)
    add(cone,amber,x,3.64,z,.2,.7,.2)
   }
   for(const y of [-1,2.68])box(gold,x,y,0,.33,.24,2)
  }
  const delta=(j,p)=>failed===0?Math.sin(Math.PI*j/24)*p*1.67:0
  const truck=box(gold,-5,.05,0,1.1,.55,.56)
  const cab=box(cream,0,0,0,.43,.43,.55)
  const wheels=[-.37,.47].map(()=>{const w=add(cylinder,dark,0,0,0,.28,.68,.28);w.rotation.x=Math.PI/2;return w})
  track((t,p)=>{
   const x=-4.95+9.9*Math.min(1,t*1.35),y=-.11-delta(Math.min(24,Math.max(0,(x+3.9)/7.8*24)),p)
   truck.position.set(x,y,0);cab.position.set(x+.66,y-.05,0)
   wheels.forEach((w,j)=>w.position.set(x+(j?.58:-.32),y-.31,0))
  })
  for(const z of [-.93,.93]){
   for(const x of posts)rod(gold,[x,3,z],[Math.sign(x)*5.3,-.53,z],.09)
   const pt=(j,p)=>V(-3.9+7.8*j/24,3-4*s*.113*j*(24-j)/576-delta(j,p),z)
   for(let j=0;j<24;j++){
    const m=box(gold,0,0,0),h=box(cream,0,0,0)
    track((t,p)=>{
     const a=pt(j,p),b=pt(j+1,p)
     span(m,a,b,r/26000);m.material=failed===0&&p>.06?red:mats.get(gold)
     span(h,a,V(a.x,-.58-delta(j,p),z),.036)
    })
   }
  }
  for(const x of [-4.66,4.66])box(dark,x,-.66,0,1.55,.24,2)
  for(let j=0;j<24;j++){
   const m=box(glass,0,0,0,.335,.24,2)
   track((t,p)=>{m.position.set(-3.9+(j+.5)*.325,-.66-delta(j+.5,p),0);m.rotation.z=(delta(j,p)-delta(j+1,p))/.325})
  }
 }
 function tower(x,z,w,h,n,b,cols,thick,kind){
  const plates=[],bars=[],length=w/(cols-1)
  for(let k=0;k<=n;k++){
   plates.push(box(k===n?gold:cream,x,0,z,w+.25,.12,w+.25))
   if(k===n)break
   for(let j=0;j<cols;j++)for(let l=0;l<cols;l++)bars.push([k,x-w/2+j*length,z-w/2+l*length,0,box(glass,0,0,0)])
   if(b>0)for(let j=0;j<4;j++)if(j<b){
    const side=j%2?-1:1
    for(const a of [-1,1]){
     const start=j<2?[x+a*w/2,z+side*w/2]:[x+side*w/2,z+a*w/2]
     const end=j<2?[x-a*w/2,z+side*w/2]:[x+side*w/2,z-a*w/2]
     bars.push([k,...start,end,box(amber,0,0,0)])
    }
   }
  }
  const core=kind===1?box(dark,x,0,z,thick*3,1,thick*3):null
  track((t,p)=>{
   const storm=kind===6||kind===7,collapse=kind===4&&failed>=0
   const lean=(storm?Math.sin(t*Math.PI):Math.sin(6*Math.PI*t))*(storm?.52:.34)/(1+.22*b)+p*(failed>=0&&!collapse?1.9:0)
   const dx=k=>lean*(k/n)**1.36
   const y=k=>-2.93+k*h/n*(1-(collapse?p*.61:0))-(kind===7&&failed===0?p*1.2:0)
   plates.forEach((m,k)=>{m.position.set(x+dx(k),y(k),z);m.rotation.z=collapse?p*Math.sin(k)*.09:0})
   if(core)span(core,V(x,y(0),z),V(x+dx(n),y(n),z),thick*3)
   for(const [k,a,c,end,m] of bars){
    const [u,v]=end||[a,c]
    span(m,V(a+dx(k),y(k),c),V(u+dx(k+1),y(k+1),v),end?.055:thick)
    if(!end)m.material=p>.15&&failed>=0?red:mats.get(glass)
   }
  })
 }
 function flood([l,a]){
  const bed=box(soil,0,-.8,0,7,1,5)
  const water=box(waterMat,0,.64,0,7,.14,5)
  const cap=box(cream,0,1.58,0,5,.62,3)
  for(const x of [-1.9,0,1.9])for(const z of [-1,1])add(cylinder,glass,x,1.28-(l*.2+1.03)/2,z,.44,l*.2+1.03,.44)
  const rocks=Array.from({length:a*11},(_,k)=>add(rock,gold,Math.sin(k*2.4)*2.74,0,Math.cos(k*2.4)*1.86,.33,.2,.26))
  const waves=Array.from({length:14},(_,k)=>box(blue,0,0,k*.34-2.2,.73,.03,.04))
  track((t,p)=>{
   const y=.25-t*(8-a)*.2
   bed.scale.y=y+3;bed.position.y=(y-3)/2
   rocks.forEach(m=>m.position.y=y)
   water.position.y=.7+.45*t
   waves.forEach((m,k)=>{m.position.y=water.position.y+.09;m.position.x=((k*1.23+time*1.4)%6)-3})
   cap.rotation.z=failed===0?p*.3:0
  })
 }
 function forge([y,a]){
  const width=Math.sqrt(a/1500)*.54
  const c=[0x827680,0x9d7863,0xbdaab3,0xe3ba76,0xffdb9b][(y-250)/50]
  for(const x of [-2,2])box(steel,x,.17,0,.5,6.25,.75)
  box(gold,0,3,0,5,.58,1.2)
  const bar=add(cylinder,c,0,0,0,width,4,width)
  const load=box(glass,0,-1.7,0,2.55,1.2,1.9)
  const band=box(amber,0,-1.7,0,2.6,.18,1.94)
  track((t,p)=>{
   const h=3.7+.2*t+(failed===0?p*.95:0)
   bar.position.y=2.7-h/2;bar.scale.set(width*(1-.18*p),h,width*(1-.18*p))
   bar.material=p>.05&&failed===0?red:mats.get(c)
   load.position.y=band.position.y=2.1-h
  })
 }
 function column([b,I]){
  const n=b+1
  for(let j=0;j<=n;j++){
   const y=-2.85+6*j/n
   box(gold,0,y,0,j===0||j===n?2.2:4,.2,1.1)
   if(j>0&&j<n)for(const s of [-1,1])rod(dark,[2*s,y,0],[2*s,-3,0],.19)
  }
  for(let j=0;j<36;j++){
   const m=box(glass,0,0,0)
   track((t,p)=>{
    const pt=k=>V(Math.sin(n*Math.PI*k/36)*(.13*t+(failed===0?p*1.5:0)),-2.85+k/6,0)
    span(m,pt(j),pt(j+1),.22+I*.034);m.material=failed===0&&p>.1?red:mats.get(glass)
   })
  }
  add(cone,amber,0,3.68,0,.28,.65,.28).rotation.z=Math.PI
 }
 const steel=0x56657b
 function build(j,v){
  model.clear();fx.clear();updates.length=0;parent=model;i=j;phase=-1;failed=-1;angle=i===0?.29:.52
  if(j===0)bridge(v)
  if(j===1)tower(0,0,3.6,6,5,v[0],2,.1+v[1]/370,1)
  if(j===2)flood(v)
  if(j===3)forge(v)
  if(j===4)tower(0,0,4.4,6.1,6,0,v[0],v[1]/1350,4)
  if(j===5)column(v)
  if(j===6)tower(0,0,v[0]*.24,6.5,7,2,2,.08+v[1]/80,6)
  if(j===7){
   tower(0,-1,v[2]*.19,6.8,7,v[1],2,.22,7)
   for(const s of [-1,1])tower(2.9*s,1,1.5,3.4,4,v[1],2,.14,7)
   for(let k=-3;k<=3;k++)add(cylinder,gold,k,-3.2,2.7,.26,v[0]*.13,.26)
   box(blue,0,-2.62,3,6,.08,1)
  }
  if(j===6){
   for(const s of [-1,1]){
    const bolt=[[4.4,5],[3.4,3],[4.1,3.15],[2.97,1.3],[3.57,1.5],[2.5,-.3]]
    for(let k=1;k<bolt.length;k++){
     const seg=rod(blue,[s*bolt[k-1][0],bolt[k-1][1],-2],[s*bolt[k][0],bolt[k][1],-2],.06)
     track(t=>{seg.scale.x=seg.scale.z=.044+.05*Math.sin(t*Math.PI)})
    }
   }
  }
  if(j===6||j===7)for(let k=0;k<24;k++){
   const m=box(blue,0,k%8*.8-2.6,k%3-1,.88,.025,.025)
   track(t=>{m.visible=t>0&&t<1;m.position.x=(k*1.39+t*24)%10-5})
  }
  invalidate()
 }
 function run(f,budget){failed=f;over=budget;phase=paused?1:0;started=performance.now();invalidate()}
 let started=0
 function frame(ms){
  request=0
  const dt=Math.min(.07,(ms-last)/1000);last=ms
  if(!paused)time+=dt
  if(phase>=0&&phase<1)phase=paused?1:Math.min(1,Math.max(0,(ms-started)/3100))
  const t=Math.max(0,phase),p=failed<0?0:T.MathUtils.smoothstep(t,.42,.94)
  trophy.visible=i===7&&t>.77&&failed<0&&!over
  trophy.position.y=4.12+.07*Math.sin(time*2)
  trophy.rotation.y=time*.52
  for(const fn of updates)fn(t,p)
  seal.material=t<.5?amber:failed>=0||over?red:jade
  runes.rotation.y=time*.08;dust.rotation.y=time*.031
  const w=canvas.clientWidth,h=canvas.clientHeight
  const r=Math.max(7.5,6.9*h/w)
  cam.left=-(cam.right=r*w/h);cam.bottom=-(cam.top=r)
  cam.position.set(24*Math.sin(angle),i===2?5:7.5,24*Math.cos(angle));cam.lookAt(0,1.54,0);cam.updateProjectionMatrix()
  render.render(scene,cam)
  if(!paused)invalidate()
 }
 function invalidate(){if(!request)request=requestAnimationFrame(frame)}
 let lastX
 canvas.onpointerdown=e=>{lastX=e.clientX;canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId)){angle+=(lastX-e.clientX)*.01;lastX=e.clientX;invalidate()}}
 new ResizeObserver(()=>{render.setSize(canvas.clientWidth,canvas.clientHeight,false);invalidate()}).observe(canvas)
 return {ready:true,build,run,pause(b){paused=b;invalidate()},rotate(a){angle+=a;invalidate()}}
}
