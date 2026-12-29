import * as T from './three.js'

// Apartment coordinates are in metres. The south side is a clear circulation aisle.
export function interior(canvas,floor){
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
 sun.castShadow=true;sun.shadow.mapSize.set(1536,1536)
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
 const stops={
  Lounge:[.73,1.57,3.77,-.68,1.05,-.95],
  Kitchen:[-2.66,1.58,3.36,-4.38,1.33,-.18],
  Window:[.16,1.55,-1.94,.1,1.4,-6],
  Bedroom:[2.85,1.57,2.8,4.43,1.09,-.91]
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let room='',pose=[1,1.54,4.01,-.2,1.31,-2],target=pose,stepStart=0,origin=pose,route=[]
 let yaw=0,pitch=0,zoom=0,frame=0,drag=null,day=-1
 function request(){if(!frame&&!closed)frame=requestAnimationFrame(render)}
 function startStep(now){
  origin=pose;target=route.shift();stepStart=now
 }
 function move(where,minutes){
  const time=(minutes-420)/660
  if(time!==day){
   day=time
   sun.position.set(-7+day*15,3.6+Math.sin(day*Math.PI)*9,-9)
   sun.color.setHex(0xffdbab).lerp(new T.Color(0xff8742),day)
   sun.intensity=2.8+Math.sin(day*Math.PI)*1.5
   fill.intensity=1.62+.3*Math.sin(day*Math.PI)-day*.6
   backdrop.color.setHex(0xffffff).lerp(new T.Color(0xff9869),day)
   renderer.shadowMap.needsUpdate=true
  }
  if(where!==room){
   route=[]
   if(pose[2]<2&&where!=='Window')route.push(stops.Lounge)
   if(where==='Window'&&(room!=='Lounge'||pose[0]>1.4||pose[0]<-1))route.push(stops.Lounge)
   route.push(stops[where]);room=where
   yaw=pitch=zoom=0;startStep(performance.now())
  }
  request()
 }
 function render(now){
  frame=0
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  if(target!==pose){
   const f=reduced.matches?1:T.MathUtils.smoothstep(now-stepStart,0,route.length?740:1150)
   pose=f===1?target:target.map((n,i)=>origin[i]+f*(n-origin[i]))
   if(f===1&&route.length)startStep(now)
   request()
  }
  camera.aspect=w/h;camera.fov=60+Math.max(0,1.3-w/h)*17
  camera.updateProjectionMatrix()
  camera.position.fromArray(pose)
  camera.lookAt(...pose.slice(3))
  camera.rotation.reorder('YXZ')
  camera.rotation.y+=yaw;camera.rotation.x+=pitch
  camera.position.addScaledVector(new T.Vector3(pose[3]-pose[0],0,pose[5]-pose[2]).normalize(),zoom)
  renderer.render(scene,camera)
 }
 const limit=T.MathUtils.clamp
 function adjust(key){
  if(key==='↺')yaw=pitch=zoom=0
  if(key==='+'||key==='−')zoom=limit(zoom+(key==='+'?.32:-.32),-.24,room==='Window'?.95:room==='Kitchen'?.85:1.32)
  if(key==='ArrowLeft')yaw+=.17
  if(key==='ArrowRight')yaw-=.17
  if(key==='ArrowUp')pitch+=.1
  if(key==='ArrowDown')pitch-=.1
  yaw=limit(yaw,-1.3,1.3);pitch=limit(pitch,-.65,.55);request()
 }
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,yaw,pitch]}
 canvas.onlostpointercapture=()=>drag=null
 canvas.onpointermove=e=>{
  if(!drag)return
  yaw=limit(drag[2]+(e.clientX-drag[0])*.005,-1.3,1.3)
  pitch=limit(drag[3]+(e.clientY-drag[1])*.004,-.65,.55)
  request()
 }
 canvas.onkeydown=e=>{
  if(e.key.startsWith('Arrow')||['+','=','-','Home'].includes(e.key)){
   e.preventDefault();adjust(({Home:'↺','=':'+','-':'−'})[e.key]||e.key)
  }
 }
 const resize=new ResizeObserver(()=>{
  renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);request()
 })
 resize.observe(canvas)
 function dispose(){
  closed=true;resize.disconnect();cancelAnimationFrame(frame)
  const materials=new Set()
  scene.traverse(m=>{if(m.material)materials.add(m.material)})
  for(const resource of [...materials,...geos.values(),...maps])resource.dispose()
  sun.shadow.dispose();renderer.dispose()
 }
 return {move,adjust,dispose}
}
