import * as T from './three.js'

// Apartment coordinates are in metres. The south side is a clear circulation aisle.
export function interior(canvas,floor,report){
 const gl=canvas.getContext('webgl2',{antialias:true})
 if(!gl)throw Error('WebGL unavailable')
 const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.shadowMap.autoUpdate=false
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(65,1,.035,85)
 scene.background=new T.Color(0xd3e1ed)
 const sun=new T.DirectionalLight(0xffdeb2,2.6)
 sun.castShadow=true;sun.shadow.mapSize.set(1024,1024)
 Object.assign(sun.shadow.camera,{left:-9,right:9,top:7,bottom:-7,near:.1,far:35})
 sun.shadow.normalBias=.013;sun.shadow.bias=-.00018
 const fill=new T.HemisphereLight(0xfff4eb,0xe4c7ad,1.65)
 scene.add(sun,fill)
 const wood=0x8e5737,oak=0xc59462,walnut=0x552e1e,cream=0xf5e3c4,linen=0xe8d2af,
  terra=0xb45632,green=0x35584f,metal=0xba8641,black=0x202431,stone=0xd5c7b7
 const geos=new Map(),mats=new Map(),maps=new Set()
 function geometry(key,fn){if(!geos.has(key))geos.set(key,fn());return geos.get(key)}
 function paint(c){
  if(typeof c==='object')return c
  if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:c===metal?.34:.84,metalness:c===metal?.48:0}))
  return mats.get(c)
 }
 function obj(geo,c,x,y,z,w,h,d,shade=true){
  const m=new T.Mesh(geo,paint(c));m.position.set(x,y,z);m.scale.set(w,h,d)
  m.castShadow=shade;m.receiveShadow=shade;scene.add(m);return m
 }
 const cube=geometry('box',()=>new T.BoxGeometry()),ball=geometry('round',()=>new T.SphereGeometry(1,18,12))
 const box=(x,y,z,w,h,d,c,shade)=>obj(cube,c,x,y,z,w,h,d,shade)
 const orb=(x,y,z,w,h,d,c)=>obj(ball,c,x,y,z,w,h,d)
 function cyl(x,y,z,r,h,c,top=1){
  return obj(geometry('c'+top,()=>new T.CylinderGeometry(top,1,1,32)),c,x,y,z,r,h,r)
 }
 // Bevel all upholstery edges so cushions catch the moving light.
 function pad(x,y,z,w,h,d,c,r=.06){
  const shape=new T.Shape(),a=w/2-r,b=d/2-r
  shape.moveTo(-a,-b);shape.lineTo(a,-b);shape.lineTo(a,b);shape.lineTo(-a,b);shape.closePath()
  const geo=geometry([w,h,d,r].join(),()=>new T.ExtrudeGeometry(shape,{depth:h-2*r,bevelThickness:r,bevelSize:r,bevelSegments:4,steps:1}).center())
  const m=obj(geo,c,x,y,z,1,1,1);m.rotation.x=-Math.PI/2
  return m
 }
 function texture(fn){
  const c=document.createElement('canvas');c.width=1024;c.height=512;fn(c.getContext('2d'))
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;maps.add(tex);return tex
 }
 const boards=texture(c=>{
  for(let i=0;i<24;i++)for(let j=-1;j<5;j++){
   const x=j*256+(i%3)*86,y=i*22
   c.fillStyle=['#c69568','#cd9d72','#bd8c60','#c89364'][(i+j+4)%4]
   c.fillRect(x,y,256,22);c.strokeStyle='#5d301e80';c.strokeRect(x,y,256,22)
   for(let k=0;k<35;k++){
    c.fillStyle=k%2?'#fff0cd28':'#502a191a'
    c.fillRect(x+Math.random()*125,y+Math.random()*22,Math.random()*129,.8)
   }
  }
 })
 const cloth=texture(c=>{
  c.fillStyle='#eadabe';c.fillRect(0,0,1024,512)
  for(let i=0;i<40000;i++){c.fillStyle='#8d67462a';c.fillRect(Math.random()*1024,Math.random()*512,6,1)}
  for(const n of [12,18,33,45]){c.strokeStyle='#967056';c.lineWidth=n===33?6:2;c.strokeRect(n,n,1024-2*n,512-2*n)}
 })
 const timber=new T.MeshStandardMaterial({map:boards,roughness:.66})
 const rug=new T.MeshStandardMaterial({map:cloth})
 const lit=new T.MeshBasicMaterial({color:0xffedbb})
 const backdrop=new T.MeshBasicMaterial({color:0xffffff})
 const sky=obj(geometry('sky',()=>new T.PlaneGeometry(1,1)),backdrop,0,1.6,-15,41,23,1,false)
 let closed=false
 const panorama=new T.TextureLoader().load(floor<11?'/civil-engineering/low.webp':'/civil-engineering/view.webp',im=>{
  if(closed)return
  im.colorSpace=T.SRGBColorSpace
  // Frame the horizon without stretching the portrait-format source.
  sky.scale.y=41*im.image.height/im.image.width
  sky.position.y=1.6+sky.scale.y*(floor<11?.11:.01)-(floor-19)*.035
  backdrop.map=im;backdrop.needsUpdate=true;request()
 })
 maps.add(panorama)
 box(0,-.08,.45,12.4,.16,7.9,timber)
 box(0,3.23,.45,12.4,.12,7.9,cream,false)
 for(const x of [-6.1,6.1,2.24])box(x,1.59,x===2.24?-1.05:.45,.16,3.18,x===2.24?4.9:7.9,cream)
 box(0,1.6,4.4,12.4,3.2,.12,cream)
 for(const x of [-6,-4.6,-3.2,-1.8,-.4,1,2.24,3.5,4.8,6])box(x,1.58,-3.38,.06,3.16,.1,black)
 for(const y of [.06,2.76,3.13])box(0,y,-3.36,12,.085,.1,black)
 box(0,.015,-4.45,12.4,.1,2.1,stone)
 for(const x of [-6,-4,-2,0,2,4,6])box(x,.54,-5.4,.042,1.08,.04,black)
 box(0,1.08,-5.4,12.2,.045,.055,black)
 for(const x of [-5.7,1.93,2.55,5.68])for(let j=0;j<7;j++)cyl(x+(j-3)*.091,1.56,-3.15+.045*Math.cos(j*3),.073,3.08,j%2?linen:cream)
 for(const x of [-5.4,-3.2,-1,.9,3.1,5.1])for(const z of [-2.1,.8,3.1])cyl(x,3.16,z,.065,.03,lit)
 function plant(x,z,size){
  cyl(x,size*.19,z,size*.17,size*.38,stone,1.27)
  for(let i=0;i<14;i++){
   const a=i*2.4,h=size*(.34+.11*(i%5)),r=.15*size
   const leaf=orb(x+Math.cos(a)*r,size*.35+h*.5,z+Math.sin(a)*r,.08*size,h*.56,.044*size,[0x365341,0x577045,0x234d3d][i%3])
   leaf.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(Math.cos(a)*.31,h/size,Math.sin(a)*.31).normalize())
  }
 }
 function pendant(x,z,y,r){
  cyl(x,(3.16+y)/2,z,.011,3.16-y,metal)
  cyl(x,y,z,r,.23,metal,.44);cyl(x,y-.115,z,r*.96,.014,lit)
 }
 function lamp(x,z,y){
  cyl(x,y+.04,z,.12,.06,metal);cyl(x,y+.24,z,.02,.45,metal)
  cyl(x,y+.46,z,.21,.26,lit,.8)
 }
 // Living space, slatted media wall and low stone table.
 box(-.42,.014,-.38,4.1,.025,3.85,rug)
 for(let j=0;j<29;j++)box(2.13,1.55,-2.64+j*.133,.09,3.1,.098,j%2?wood:oak)
 box(2,1.49,-.76,.11,1.16,2.08,black)
 box(1.76,.3,-.7,.64,.36,3,wood)
 for(let i=0;i<4;i++)box(1.42,.29,-1.81+i*.74,.05,.32,.714,oak)
 plant(1.54,-2.64,1.53)
 box(-1.78,.054,-.3,.92,.106,3.02,walnut)
 pad(-1.78,.23,-.3,1.06,.34,3.15,linen)
 pad(-2.2,.63,-.3,.26,.77,3.15,linen)
 for(const z of [-1.26,-.3,.66]){
  pad(-1.68,.47,z,.88,.21,.94,cream,.086)
  pad(-1.99,.79,z,.29,.67,.91,cream,.105).rotation.z=.13
 }
 for(const s of [-1,1]){
  pad(-1.73,.51,-.3+s*1.81,1.08,.54,.34,linen,.1)
  const cushion=pad(-1.76,.8,-.3+s*1.26,.31,.58,.59,s<0?terra:green,.13)
  cushion.rotation.z=.37;cushion.rotation.x+=s*.24
 }
 for(const z of [-.64,.38]){
  const x=z<0?-.25:.38,r=z<0?.64:.48,h=z<0?.37:.29
  cyl(x,h/2,z,r*.57,h,walnut);cyl(x,h,z,r,.08,z<0?stone:wood)
 }
 box(-.2,.44,-.6,.39,.055,.29,green).rotation.y=.31
 cyl(-.54,.53,-.86,.09,.25,terra,.73)
 orb(-.53,.68,-.86,.16,.155,.16,green)
 cyl(-2.02,.32,1.99,.29,.62,wood);lamp(-2.02,1.99,.64)
 // Kitchen island, bar stools, work surface and illuminated joinery.
 for(let j=0;j<8;j++){
  const z=-2.42+j*.69
  box(-5.67,.46,z,.68,.92,.674,green)
  box(-5.32,.78,z,.035,.045,.37,metal)
  box(-5.8,2.35,z,.44,1.09,.67,wood)
  box(-5.76,1.79,z,.46,.028,.68,lit)
 }
 box(-5.62,.94,0,.8,.08,5.56,stone)
 box(-5.62,1.39,0,.73,.78,5.56,linen)
 box(-3.93,.47,-.15,.9,.94,2.95,wood)
 box(-3.93,.99,-.15,1.18,.11,3.2,cream)
 for(const z of [-1.68,1.38])box(-3.93,.5,z,1.18,1,.1,cream)
 for(const z of [-1,.01,1]){
  cyl(-3.02,.38,z,.06,.69,metal);cyl(-3.02,.075,z,.24,.075,black)
  cyl(-3.02,.74,z,.27,.1,terra);pendant(-3.95,z,2.22,.21)
 }
 cyl(-3.94,1.13,.64,.19,.15,green,1.5)
 for(let j=0;j<6;j++)orb(-3.94+.14*Math.cos(j*1.2),1.23,.64+.13*Math.sin(j*1.2),.088,.09,.09,0xe38a1d)
 box(-4,1.08,-.85,.72,.055,.5,black)
 plant(-5.07,-2.76,1.36)
 // Bedroom with layered linens, upholstered headboard and paired nightstands.
 box(4.36,.023,-.62,3.14,.04,3.4,rug)
 box(4.76,.062,-.62,2.33,.122,1.91,walnut)
 pad(4.76,.25,-.62,2.45,.39,2.04,walnut)
 pad(4.76,.55,-.62,2.37,.32,2.04,cream,.115)
 for(let j=0;j<8;j++)pad(5.89,.92,-1.96+j*.38,.18,1.6,.373,wood,.055)
 pad(4.39,.737,-.62,1.68,.17,2.12,cream,.077)
 pad(3.88,.833,-.62,.58,.08,2.14,terra,.03)
 for(const s of sides()){
  pad(5.42,.84,-.62+s*.49,.67,.31,.88,cream,.14).rotation.z=.2
  pad(5.1,.9,-.62+s*.45,.38,.36,.68,linen,.14).rotation.z=.4
  const z=-.62+s*1.46
  box(5.57,.32,z,.7,.59,.65,wood);lamp(5.55,z,.615)
 }
 function sides(){return [-1,1]}
 plant(3,-2.6,1.28)
 box(2.355,1.66,-.82,.055,1.52,1.16,metal)
 const art=new T.TextureLoader().load('/civil-engineering/dusk.webp',request);art.colorSpace=T.SRGBColorSpace;maps.add(art)
 box(2.39,1.66,-.82,.025,1.43,1.08,new T.MeshStandardMaterial({map:art}))
 // Soft, static contact shadows complement the directional window shadows.
 const shade=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:texture(c=>{
  const g=c.createRadialGradient(512,256,0,512,256,256)
  g.addColorStop(0,'#1b0800b0');g.addColorStop(.55,'#210f0677');g.addColorStop(1,'#1e0c0000')
  c.scale(2,1);c.translate(-256,0);c.fillStyle=g;c.fillRect(256,0,512,512)
 })})
 function contact(x,z,w,d,y=.033){
  const m=obj(geometry('plane',()=>new T.PlaneGeometry()),shade,x,y,z,w,d,1,false)
  m.rotation.x=-Math.PI/2
 }
 contact(-1.76,-.35,2,5.3);contact(-.25,-.64,1.55,1.55);contact(.38,.38,1.15,1.15)
 contact(4.76,-.62,4.18,3.68,.05);contact(-3.93,-.15,2,4.6,.01)
 for(const z of [-1,0,1])contact(-3.02,z,.91,.91,.01)
 for(const z of [-2.08,.84])contact(5.58,z,1.25,1.25,.05)
 contact(1.54,-2.64,.93,.93,.015)
 contact(-.2,-.6,.86,.7,.414)
 for(let j=0;j<10;j++)box(1.51,.53+j*.038,-1.24,.31,.036,.38,[wood,cream,green,walnut][j%4]).rotation.y=Math.sin(j)*.21
 for(let j=0;j<3;j++)box(.35,.35+j*.043,.37,.35,.041,.24,[linen,walnut,terra][j]).rotation.y=.25+j*.12
 for(let j=0;j<7;j++)box(-5.56,2.56,-2.075+j*.69,.04,.66,.015,walnut)
 for(let j=0;j<12;j++)box(3.66+j*.04,.88,-.62,.012,.008,2.08,j%4?0xaf5231:0xe6b68c)
 // Entry wall, fluted wardrobe and balcony returns
 for(let i=0;i<7;i++){
  const x=2.56+i*.49
  box(x,1.45,4.09,.48,2.9,.43,i%2?oak:wood)
  box(x+.17,1.31,3.85,.022,.56,.035,metal)
 }
 box(-.48,1.26,4.26,1.36,2.52,.15,walnut)
 for(let j=0;j<9;j++)box(-1+j*.13,1.26,4.17,.115,2.43,.038,wood)
 box(.02,1.15,4.11,.04,.51,.08,metal)
 for(const s of [-1,1]){
  box(s*6.05,1.08,-4.42,.055,.055,2,black)
  box(s*6.05,.54,-4.42,.035,1.08,2,new T.MeshStandardMaterial({color:0xabcada,transparent:true,opacity:.22}))
 }
 // Batch repeated static furnishings without touching the dynamic background.
 const batches=new Map()
 for(const m of scene.children){
  if(!m.isMesh||m.material.transparent||m===sky)continue
  const key=[m.geometry.id,m.material.id,m.castShadow].join()
  if(!batches.has(key))batches.set(key,[])
  batches.get(key).push(m)
 }
 for(const group of batches.values()){
  if(group.length<3)continue
  const first=group[0],mesh=new T.InstancedMesh(first.geometry,first.material,group.length)
  mesh.castShadow=first.castShadow;mesh.receiveShadow=first.receiveShadow
  group.forEach((m,i)=>{m.updateMatrix();mesh.setMatrixAt(i,m.matrix);scene.remove(m)})
  scene.add(mesh)
 }
 const stops={
  Lounge:[.73,3.77,-.68,-.95,-.16],
  Kitchen:[-2.66,3.36,-4.38,-.18,-.17],
  Balcony:[.26,-4.42,.1,-9,-.12],
  Bedroom:[2.85,2.8,4.43,-.91,-.19]
 }
 const obstacles=[
  [2.14,2.34,-3.48,1.4],[1.43,2.2,-2.2,.8],[1.21,1.89,-2.97,-2.3],
  [-2.36,-1.18,-2.3,1.74],[-2.31,-1.73,1.7,2.28],
  [-.89,.39,-1.28,0],[-.1,.86,-.1,.86],
  [-6,-5.2,-2.8,2.8],[-5.4,-4.75,-3.1,-2.42],[-4.52,-3.34,-1.75,1.45],
  [3.52,6,-1.69,.45],[2.68,3.32,-2.92,-2.28],[2.24,6,3.84,4.4]
 ]
 for(const z of [-1,0,1])obstacles.push([-3.29,-2.75,z-.27,z+.27])
 for(const z of [-2.08,.84])obstacles.push([5.2,6,z-.34,z+.34])
 for(const x of [-5.7,1.93,2.55,5.68])obstacles.push([x-.36,x+.36,-3.3,-3])
 // Open sliding doors at the living room and the foot of the bed.
 for(const [a,b] of [[-6,-.4],[1,2.24],[3.5,6]])obstacles.push([a,b,-3.43,-3.33])
 function clear(x,z){
  return Math.abs(x)<5.78&&z<3.94&&z> -5.14&&!obstacles.some(([a,b,c,d])=>x>a-.18&&x<b+.18&&z>c-.18&&z<d+.18)
 }
 // Each keyframe holds position, gaze target and pitch.
 const path=[
  [0,stops.Lounge,'Lounge'],[3,[1.14,1.5,-1.6,-1,-.25]],
  [6,[1.11,-1.61,-.4,-3.7,-.1]],[8,[.27,-2.61,.26,-6,-.04]],
  [11,stops.Balcony,'Balcony'],[13,[.26,-4.42,-3,-8,-.13]],
  [16,[.26,-4.42,-.35,-1,-.18]],[19,[.27,-2.35,-1,.2,-.23],'Lounge'],
  [21,[1.11,-1.61,-1,.45,-.28]],[25,[1.15,1.8,-2,0,-.19]],
  [28,[-.7,3.24,-3.5,0,-.13]],[31,stops.Kitchen,'Kitchen'],
  [34,[-2.66,3.36,1,1.81,-.11]],[39,[2.06,2.55,4.6,2,-.08]],
  [42,stops.Bedroom,'Bedroom'],[46,[3,1.03,4.8,-1.13,-.23]],
  [49,[3,.44,3.25,-4,-.13]]
 ]
 const keys=new Set(),limit=T.MathUtils.clamp
 let x,z,yaw,pitch,time=0,last=0,frame=0,drag=null,room='',state='Start',day=-1
 function pose([x,z,a,b,p]){return [x,z,Math.atan2(x-a,z-b),p]}
 function update(name,mode){
  if(room===name&&state===mode)return
  room=name;state=mode;report(room,state)
 }
 function request(){if(!frame&&!closed)frame=requestAnimationFrame(render)}
 function jump(name){
  keys.clear();time=0
  ;[x,z,yaw,pitch]=pose(stops[name])
  update(name,'Start');request()
 }
 function lighting(minutes){
  const t=(minutes-420)/660
  if(day===t)return
  day=t
  sun.position.set(-7+t*15,3.6+Math.sin(t*Math.PI)*9,-9)
  sun.color.setHex(0xffdbab).lerp(new T.Color(0xff8742),t)
  sun.intensity=2.8+Math.sin(t*Math.PI)*1.5
  fill.intensity=1.62+.3*Math.sin(t*Math.PI)-t*.6
  backdrop.color.setHex(0xffffff).lerp(new T.Color(0xff9869),t)
  renderer.shadowMap.needsUpdate=true;request()
 }
 function guide(){
  if(state==='Pause'){update(room,'Resume');return}
  if(state!=='Resume')jump('Lounge')
  keys.clear();last=performance.now();update(room,'Pause');request()
 }
 function advance(dt){
  time=Math.min(49,time+dt)
  let i=0
  while(i<path.length-2&&time>=path[i+1][0])i++
  const [start,a,name]=path[i],[end,b]=path[i+1]
  const t=T.MathUtils.smoothstep(time,start,end),u=pose(a),v=pose(b)
  const angle=v[2]-u[2]
  v[2]=u[2]+Math.atan2(Math.sin(angle),Math.cos(angle))
  ;[x,z,yaw,pitch]=u.map((n,j)=>n+(v[j]-n)*t)
  update(name||room,time===49?'Replay':'Pause')
 }
 function walk(side,forward){
  const dx=side*Math.cos(yaw)-forward*Math.sin(yaw),dz=-side*Math.sin(yaw)-forward*Math.cos(yaw)
  const n=Math.ceil(Math.hypot(dx,dz)/.05)
  for(let i=0;i<n;i++){
   if(clear(x+dx/n,z))x+=dx/n
   if(clear(x,z+dz/n))z+=dz/n
  }
  update(z< -3.4?'Balcony':x>2.24?'Bedroom':x< -2.5?'Kitchen':'Lounge','Start')
  request()
 }
 function render(now){
  frame=0
  const w=canvas.clientWidth,h=canvas.clientHeight,dt=Math.min(.15,Math.max(0,(now-last)/1000));last=now
  if(!w||!h)return
  if(state==='Pause'){advance(dt);request()}
  if(keys.size){
   const a=Number(keys.has('d'))-Number(keys.has('a')),b=Number(keys.has('w'))-Number(keys.has('s'))
   const r=dt*1.65/Math.max(1,Math.hypot(a,b))
   walk(a*r,b*r)
  }
  camera.aspect=w/h;camera.fov=64+Math.max(0,1.3-w/h)*20
  camera.updateProjectionMatrix()
  camera.position.set(x,1.56,z);camera.rotation.set(pitch,yaw,0,'YXZ')
  renderer.render(scene,camera)
 }
 function hold(key,on){
  if(!on){keys.delete(key);return}
  if(!keys.size)last=performance.now()
  update(room,'Start');keys.add(key);request()
 }
 canvas.onpointerdown=e=>{
  canvas.focus();canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY];update(room,'Start')
 }
 canvas.onpointermove=e=>{
  if(!drag||!canvas.hasPointerCapture(e.pointerId))return
  yaw+=(e.clientX-drag[0])*.005
  pitch=limit(pitch+(e.clientY-drag[1])*.005,-1.35,1.35)
  drag=[e.clientX,e.clientY];request()
 }
 canvas.onlostpointercapture=()=>drag=null
 const mapping={ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d'}
 function key(e){
  if(!canvas.closest('dialog[open]')||e.target.type==='range'||e.metaKey||e.ctrlKey||e.altKey)return
  const k=mapping[e.key]||e.key.toLowerCase()
  if(['w','a','s','d'].includes(k)){e.preventDefault();if(!e.repeat)hold(k,e.type==='keydown')}
 }
 function release(){keys.clear();drag=null}
 window.addEventListener('keydown',key);window.addEventListener('keyup',key);window.addEventListener('blur',release)
 jump('Lounge');lighting(960)
 const resize=new ResizeObserver(()=>{
  renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);request()
 })
 resize.observe(canvas)
 function dispose(){
  window.removeEventListener("keydown",key);window.removeEventListener("keyup",key);window.removeEventListener("blur",release)
  closed=true;resize.disconnect();cancelAnimationFrame(frame)
  const materials=new Set()
  scene.traverse(m=>{if(m.isInstancedMesh)m.dispose();if(m.material)materials.add(m.material)})
  for(const resource of [...materials,...geos.values(),...maps])resource.dispose()
  sun.shadow.dispose();renderer.dispose()
 }
 return {jump,guide,lighting,hold,dispose,step:k=>walk(k==="a"?-.32:k==="d"?.32:0,k==="w"?.32:k==="s"?-.32:0)}
}
