import {envelope} from './shape.js'
import {district} from './district.js'
import {makeTower,citySky} from './highrise.js'
import {stone,trails,makeWildlife,lens} from './effects.js'
import {atmosphere} from './ambience.js?v=2'
import * as T from './three.js'
// Defer the outdoor GPU scene when a shared link opens straight into a flat.
const initialTour=document.querySelector("dialog.tour[open]")
if(initialTour)await new Promise(resolve=>initialTour.addEventListener("close",resolve,{once:true}))
const $=s=>document.querySelector(s), reduce=matchMedia('(prefers-reduced-motion: reduce)')
const sky=$('#sky'),world=$('#world')
const eclipse=new Image()
eclipse.src='/civil-engineering/dusk.webp'
eclipse.alt=''
eclipse.style.cssText='position:absolute;max-width:none;left:50%;top:0;width:max(100%,177.7vh);height:auto;mask-image:linear-gradient(black 85%,transparent);pointer-events:none'
sky.after(eclipse)
const ctx=sky.getContext('2d')
let W,H,mobile
// Seeded value noise with octave detail for the mountains.
const noiseTable=Float32Array.from({length:65536},(_,i)=>Math.sin(i*739.371+13)*43758%1)
function noise(x,y){
 const a=Math.floor(x),b=Math.floor(y),i=a+b*257
 x-=a;y-=b;x=x*x*(3-2*x);y=y*y*(3-2*y)
 const row=k=>noiseTable[k&65535]*(1-x)+noiseTable[(k+1)&65535]*x
 return row(i)*(1-y)+row(i+257)*y
}
function fb(x,y){
 let f=0
 for(let a=.5;a>.012;a*=.53){f+=a*noise(x,y);x=x*2.08+13;y=y*2.08+31}
 return f
}
function landscape(){
 W=innerWidth;H=innerHeight;mobile=W<=760
 const w=sky.width=Math.min(2200,W*1.3),h=sky.height=H*w/W
 const sunX=w*(mobile?.37:.64),sunY=h*(mobile?.69:.51),r=Math.min(w,h)*.115
 const grad=ctx.createLinearGradient(0,0,0,h)
 ;['#100e34','#49246d','#b54a86','#ff8055','#ffc17a','#883f62','#17132e'].forEach((v,i)=>grad.addColorStop([0,.24,.42,.55,.68,.79,1][i],v))
 ctx.fillStyle=grad;ctx.fillRect(0,0,w,h)
 const glow=ctx.createRadialGradient(sunX,sunY,r*.7,sunX,sunY,r*4)
 glow.addColorStop(0,'#ffde8a');glow.addColorStop(.35,'#ff7936aa');glow.addColorStop(1,'#ff643000')
 ctx.fillStyle=glow;ctx.fillRect(0,0,w,h)
 ctx.fillStyle='#ffefd0';ctx.beginPath();ctx.arc(sunX,sunY,r,0,7);ctx.fill()
 for(let j=0;j<5;j++){
 ctx.fillStyle=['#c5626688','#9e455eaa','#703054','#401e44','#21152f'][j]
 ctx.beginPath();ctx.moveTo(0,h)
 for(let x=0;x<=w;x++)ctx.lineTo(x,h*((mobile?.77:.63)+j*.047+.18*fb(x/w*6,23*j+8)))
 ctx.lineTo(w,h);ctx.fill()
 }
 const data=ctx.getImageData(0,0,w,h)
 for(let y=0,k=0;y<h;y++)for(let x=0;x<w;x++,k+=4){
 let n=16*(Math.random()-.5)+26*fb(x/w*5,y/h*24)
 for(let i=0;i<3;i++)data.data[k+i]+=n
 }
 ctx.putImageData(data,0,0)
 for(let i=0;i<450;i++){ctx.fillStyle='rgba(255,235,207,'+Math.random()*.65+')';ctx.fillRect(Math.random()*w,Math.random()*h*.45,1.6,1.6)}
}
landscape()
const gl=world.getContext("webgl2",{alpha:true,antialias:true})
const renderer=gl?new T.WebGLRenderer({canvas:world,context:gl,antialias:true,alpha:true}):null
if(!gl)world.style.background='center / cover url(/civil-engineering/bridge.webp)'
const scene=new T.Scene(),cam=new T.PerspectiveCamera(45,1,.1,220)
scene.fog=new T.FogExp2(0xf28976,.016)
scene.add(new T.HemisphereLight(0xffceec,0x40288e,1.35))
const sun=new T.DirectionalLight(0xffae57,4)
sun.position.set(8,3,2);scene.add(sun)
const rim=new T.DirectionalLight(0xfb5478,1.9)
rim.position.set(-9,3,-5);scene.add(rim)
const bridge=new T.Group(),tower=new T.Group()
scene.add(bridge,tower)
const cube=new T.BoxGeometry(),obj=new T.Object3D(),up=new T.Vector3(0,1,0)
let parts=[]
function block(x,y,z,w,h,l,color,rotation){
 obj.position.set(x,y,z);obj.scale.set(w,h,l)
 obj.rotation.set(0,0,0)
 if(rotation)obj.quaternion.copy(rotation)
 obj.updateMatrix();parts.push([obj.matrix.clone(),new T.Color(color)])
}
function beam(a,b,w,color){
 const u=new T.Vector3(...a),v=new T.Vector3(...b),dir=v.clone().sub(u)
 block(...u.lerp(v,.5).toArray(),w,dir.length()+.01,w,color,new T.Quaternion().setFromUnitVectors(up,dir.normalize()))
}
function assemble(group){
 const mesh=new T.InstancedMesh(cube,new T.MeshStandardMaterial({roughness:.58,metalness:.23}),parts.length)
 parts.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
 group.add(mesh);parts=[]
}
const red=0xb43421,dark=0x27152c,gold=0xff9342
block(0,-.19,-10,3,.38,60,dark)
for(const z of [0,-21]){
 block(0,-5,z,4.6,1.6,2.4,dark)
 for(const x of [-1.52,1.52]){
 block(x,1,z,.45,14,.72,red)
 for(const dx of [-.21,0,.21])block(x+dx,1,z+.38,.055,14,.09,red)
 for(const y of [7.8,8])block(x,y,z,.56,.12,.86,gold)
 block(x,8.15,z,.15,.18,.15,0xffedb1)
 }
 for(const y of [-3,-.55,3.25,5.45,7.4]){
 block(0,y,z,3,.32,.53,red)
 for(const x of [-1,1])beam([x*1.4,y-.55,z],[x*.85,y,z],.16,red)
 }
}
for(const x of [-1.48,1.48]){
 // Side spans descend to the anchors at each end of the deck.
 const cable=z=>{
  if(z<-21)return .12+7.86*((z+40)/19)**2
  if(z>0)return .12+7.86*((20-z)/20)**2
  return .68+7.3*((z+10.5)/10.5)**2
 }
 for(let i=-160;i<80;i++){
 const z=i*.25
 if(i%2===0)block(x,cable(z),z,.148,.148,.075,gold)
 beam([x,cable(z),z],[x,cable(z+.25),z+.25],.115,red)
 if(i%2===0){
 block(x,cable(z)/2,z,.026,cable(z),.026,dark)
 beam([x,-.55,z],[x,0,z+.5],.045,red)
 block(x,.12,z,.045,.3,.045,red)
 }
 if(i%8===0){
 block(x,.44,z,.035,.88,.035,dark)
 block(x,.91,z,.09,.09,.09,0xffe99b)
 }
 }
 for(let y of [-.55,0,.24])block(x,y,-10,.09,.08,60,red)
 block(x*.81,.01,-10,.045,.02,60,gold)
}
for(let z=-39;z<20;z++)block(0,.006,z,.024,.009,.49,0xffdeb1)
// A tiled road surface with aggregate, wheel tracks and reflected amber light.
const asphalt=document.createElement('canvas')
asphalt.width=512;asphalt.height=512
const pen=asphalt.getContext('2d'),pixels=pen.createImageData(512,512)
for(let y=0;y<512;y++)for(let x=0;x<512;x++){
 const k=4*(512*y+x),d=Math.abs(x-256)
 const track=Math.exp(-(((Math.abs(d-101)-20)/10)**2))
 const grit=16*noise(x,y)+8*noise(x*.3,y*.04)
 const shine=(.5+.5*noise(x*.07,y*.6))*Math.exp(-(((d-194)/27)**2))
 pixels.data.set([47+grit+shine*114-track*10,36+grit+shine*49-track*9,54+grit+shine*14-track*9,255],k)
}
pen.putImageData(pixels,0,0)
const pavement=new T.CanvasTexture(asphalt)
pavement.colorSpace=T.SRGBColorSpace
pavement.wrapT=T.RepeatWrapping;pavement.repeat.y=20;pavement.anisotropy=4
const road=new T.Mesh(new T.PlaneGeometry(3,60),new T.MeshBasicMaterial({map:pavement}))
road.rotation.x=-Math.PI/2;road.position.set(0,.001,-10);bridge.add(road)

// Shared instanced light sources keep the whole span in a single draw call.
const lights=[]
for(const side of [-1,1]){
 const x=side*1.48
 for(let i=0;i<60;i++){
  const z=i-40
  block(x*.91,.065,z,.13,.13,1,0x542c34)
  block(x*.91,.14,z,.14,.018,1,0xd07545)
  block(x,.34,z,.026,.025,1,gold)
  block(x,.19,z,.035,.34,.035,dark)
  lights.push([side*1.27,.09,z,.012,.027,.12])
  if(i%2===0){
   const tip=side*1.08
   beam([x,.86,z],[tip,1.06,z],.027,dark)
   beam([x,.68,z],[tip,1.06,z],.012,gold)
   block(tip,1.06,z,.19,.04,.09,dark)
   lights.push([tip,1.03,z,.16,.026,.075])
  }
 }
 for(const z of [0,-21]){
  for(const y of [3.25,5.45,7.4]){
   for(const dy of [-.14,.14])block(0,y+dy,z+.28,2.72,.034,.046,gold)
   for(let i=-4;i<=4;i++)beam([.27*i-.135,y-.12,z+.28],[.27*i+.135,y+.12,z+.28],.033,dark)
   for(const dx of [-.14,.14])block(side*1.52+dx,y-1,z+.39,.034,1.98,.05,gold)
   for(let j=0;j<5;j++)block(side*1.52,y-.4*j,z+.39,.43,.045,.07,0x7b2524)
   lights.push([side*1.28,y-1,z+.389,.018,1.86,.03])
  }
  for(const dir of [-1,1]){
   const crest=new T.Mesh(new T.TorusGeometry(.19,.025,8,36),new T.MeshBasicMaterial({color:0xffbf50}))
   crest.position.set(0,3.25,z+dir*.36);bridge.add(crest)
   block(0,3.25,z+dir*.33,.34,.34,.04,dark,new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),Math.PI/4))
   lights.push([0,3.25,z+dir*.37,.085,.085,.02])
  }
 }
}
const bulbs=new T.InstancedMesh(cube,new T.MeshBasicMaterial({color:0xffcf79}),lights.length)
lights.forEach(([x,y,z,w,h,l],i)=>{
 obj.rotation.set(0,0,0);obj.position.set(x,y,z);obj.scale.set(w,h,l);obj.updateMatrix()
 bulbs.setMatrixAt(i,obj.matrix)
})
bridge.add(bulbs)
assemble(bridge)
const traffic=[]
for(let i=0;i<10;i++){
 const car=new T.Group(),side=i%2?1:-1
 const paint=[0xffd19a,0x478baa,0xd74723,0xe9e4d7,0x67739f][i%5]
 block(0,.09,0,.29,.098,.61,paint)
 block(0,.17,.025,.245,.076,.34,0x15172b)
 block(0,.212,.025,.248,.019,.33,paint)
 block(0,.006,0,.33,.006,.66,0x100b1a)
 for(const x of [-.12,.12]){
  for(const z of [-.19,.19])block(x,.052,z,.064,.099,.106,0x100d17)
  block(x,.17,.025,.017,.085,.023,paint)
  for(const dir of [-1,1]){
   const lamp=new T.Mesh(cube,new T.MeshBasicMaterial({color:dir===1?0xff2910:0xfff5be}))
   lamp.scale.set(.067,.033,.017);lamp.position.set(x*.88,.106,dir*.31);car.add(lamp)
  }
 }
 assemble(car);bridge.add(car)
 car.position.x=side*.59;car.rotation.y=side===1?0:Math.PI
 traffic.push(car)
}
function drive(seconds){
 traffic.forEach((car,i)=>{
  const phase=(Math.floor(i/2)*12+seconds*2.65+(i%2?4:8))%60
  car.position.z=i%2?20-phase:phase-40
 })
}
// Two backlit banks of mist separate at the building's screen position.
const clouds=[-1,1].map(side=>{
 const layer=document.createElement('canvas')
 $('#shade').before(layer)
 const c=layer.getContext('2d'),w=layer.width=640,h=layer.height=480
 const img=c.createImageData(w,h)
 for(let j=0;j<w*h;j++){
  const x=j%w/w,y=Math.floor(j/w)/h
  const u=x*4+side*11,v=y*4
  const f=fb(u,v),detail=fb(u*2+f,v*2+f)
  const edge=side*(x-.5)+.21+.21*f+.09*detail
  const light=.48+.55*f+.22*detail+.21*Math.sin(y*4)
  img.data.set([117+165*light,75+141*light,116+79*light,255*edge*9],j*4)
 }
 c.putImageData(img,0,0)
 return {layer,side}
})
const smooth=(x,a,b)=>T.MathUtils.smoothstep(x,a,b)

const construct=makeTower(tower)
const city=district(tower)
const nightSky=citySky(noise)
world.before(nightSky)
nightSky.style.opacity=0
const atmosphereAt=atmosphere()
const showTrails=trails(traffic)
const surface=stone()
const renderLens=renderer?lens(renderer,cam,scene):null
// The bridge and guardian share a pivot so the feet stay on the palm.
const guardian=new T.Group()
guardian.position.z=-10.5
bridge.add(guardian)
const cuff=new T.MeshStandardMaterial({color:0x844529,metalness:.52,roughness:.38})
const trim=new T.MeshStandardMaterial({color:0xffbc56,metalness:.43,roughness:.32})
function ornament(geo,mat,x,y,z){
 const mesh=new T.Mesh(geo,mat)
 mesh.position.set(x,y,z);guardian.add(mesh)
 return mesh
}
function ring(y,r,h,mat){
 const band=ornament(new T.CylinderGeometry(r,r*.985,h,48),mat,-5,y,0)
 band.scale.z=1.23
}
// Tapered vambrace continues below the frame even on narrow screens.
const arm=ornament(new T.CylinderGeometry(5.9,10,60,36),cuff,-5,-55,0)
arm.scale.z=1.22
for(let i=0;i<16;i++){
 const a=i*Math.PI/8
 const ridge=ornament(new T.CylinderGeometry(.075,.16,42,5),trim,-5+7.3*Math.sin(a),-46,8.9*Math.cos(a))
 ridge.quaternion.setFromUnitVectors(up,new T.Vector3(-.068*Math.sin(a),1,-.083*Math.cos(a)).normalize())
}
for(const [x,y,z,r] of [[13.78,3.25,-4.55,2.53],[13.68,2.85,8.7,2.64]]){
 for(const dy of [-.65,0,.65]){
  const band=ornament(new T.CylinderGeometry(r,r+.04,dy?.15:1.14,36),dy?trim:cuff,x,y+dy,z)
  band.rotation.z=.055
 }
}
ring(-22,6.25,8,cuff)
for(const y of [-26,-25.3,-19.2,-18.4])ring(y,6.5,.38,trim)
for(let i=0;i<24;i++){
 const a=i*Math.PI/12
 const tile=ornament(cube,trim,-5+6.26*Math.sin(a),-22.25,7.68*Math.cos(a))
 tile.rotation.y=a;tile.rotateZ(Math.PI/4);tile.scale.set(1.17,1.17,.19)
}
const fire=new T.MeshBasicMaterial({color:0xff982c})
const jewel=ornament(new T.OctahedronGeometry(2.7),fire,-11.36,-22,0)
jewel.scale.set(.42,1,.72)
const edgeLight=new T.DirectionalLight(0xffbb77,2.6)
edgeLight.position.set(-4,12,7)
scene.add(edgeLight)
const life=makeWildlife(bridge,guardian,noise)
let phase=0
function motion(seconds){
 drive(seconds)
 const time=seconds
 surface.animate(time,phase)
 showTrails(!paused&&!reduce.matches)
 life(time,phase)
 const lift=phase*(.86*Math.sin(time*.85)+.46*noise(time*.66,51))
 bridge.position.y=lift
 bridge.rotation.z=phase*.018*Math.sin(time*.65)
 bridge.rotation.x=phase*.012*Math.sin(time*.83)
 edgeLight.intensity=phase*2.6
 guardian.visible=phase>.015
}
async function sculpt(){
 const response=await fetch('/civil-engineering/guardian.bin')
 if(!response.ok)throw Error('Guardian mesh unavailable')
 const data=await response.arrayBuffer(),count=new DataView(data).getUint32(0,true)
 const xyz=Float32Array.from(new Int16Array(data,4,count*3),v=>v/512)
 const faces=new Uint16Array(data,4+count*6)
 const geo=new T.BufferGeometry()
 const colors=new Float32Array(xyz.length)
 for(let i=0;i<xyz.length;i+=3){
  const x=xyz[i],y=xyz[i+1],z=xyz[i+2]
  const grain=fb((x+z*.52)*.35,y*.43-z*.2)
  const seam=Math.abs(noise(x*.22+grain,z*.19+y*.21+grain*.25))
  const vein=seam<.042&&grain>.03?1:0
  const v=.23+grain*.24+noise(z*6+x,y*8)*.038
  colors.set([v+vein*.9,v*.73+vein*.32,v*.68+vein*.04],i)
 }
 geo.setAttribute('position',new T.BufferAttribute(xyz,3))
 geo.setAttribute('color',new T.BufferAttribute(colors,3))
 geo.setIndex(new T.BufferAttribute(faces,1));geo.computeVertexNormals()
 ornament(geo,surface.mat,0,0,0)
 draw()
}

// Hit-test the actual facade in camera space. The preview shell follows the
// selected storey, independent of screen size, camera angle and scroll offset.
const stage=$('.stage'),mouse=new T.Vector2(),drift=new T.Vector2()
const tourLink=$('#towerTitle .tourLink')
const streetStyle=document.createElement('link')
streetStyle.rel='stylesheet';streetStyle.href='/civil-engineering/street.css';document.head.append(streetStyle)
const visit=document.createElement('button')
visit.id='streetOpen';visit.className='tourLink';visit.textContent='Street life ↓';visit.hidden=true
tourLink.after(visit)
const streetUI=document.createElement('div')
streetUI.id='neighbourhood';streetUI.hidden=true
streetUI.innerHTML='<h2>Harbour Square</h2><button class="returnCity">↑ Tower view</button><div class="stops"><button>Market</button><button>Dog walk</button><button>Boulevard</button></div>'
stage.append(streetUI)
const stops=streetUI.querySelectorAll('.stops button')
let street=-1,cityTime=0
function selectStreet(i){
 street=i
 stage.classList.toggle('onStreet',i>=0)
 streetUI.hidden=i<0
 stops.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
 if(i>=0)stops[i].focus({preventScroll:true})
 draw()
}
visit.onclick=()=>selectStreet(0)
stops.forEach((b,i)=>b.onclick=()=>selectStreet(i))
streetUI.querySelector('button').onclick=()=>{selectStreet(-1);visit.focus({preventScroll:true})}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&street>=0)selectStreet(-1)})

const tour=$('.tour')
const pickRay=new T.Raycaster(),hit=new T.Vector3()
const outline=new T.Mesh(envelope(0,36,2.18),new T.MeshBasicMaterial({side:T.DoubleSide}))
const bands=Array.from({length:36},(_,i)=>envelope(i,1,2.28))
const floorLight=new T.Mesh(bands[0],new T.MeshBasicMaterial({color:0xffce4d,opacity:.82,transparent:true,depthWrite:false}))
floorLight.visible=false
tower.add(floorLight)
let selectable=false,over=0
function atFloor(event){
 if(street>=0||!selectable||!gl||tour.open)return 0
 const rect=world.getBoundingClientRect()
 pickRay.setFromCamera(new T.Vector2(2*(event.clientX-rect.left)/rect.width-1,1-2*(event.clientY-rect.top)/rect.height),cam)
 const result=pickRay.intersectObject(outline,false)[0];if(!result)return 0;hit.copy(result.point)
 return clamp(1+Math.floor((hit.y+6)/.42),1,36)
}
function highlight(floor){
 if(over===floor)return
 over=floor;floorLight.visible=!!floor
 if(floor)floorLight.geometry=bands[floor-1]
 stage.style.cursor=floor?'pointer':''
 if(selectable)tourLink.textContent=floor?'Open floor '+floor+' →':'Explore floors →'
 draw()
}
stage.addEventListener('pointermove',event=>{
 if(event.pointerType==='mouse')highlight(event.target.closest('button,a,input')?0:atFloor(event))
})
stage.addEventListener('pointerleave',()=>highlight(0))
stage.addEventListener('click',event=>{
 if(event.target.closest('button,a,input'))return
 const floor=atFloor(event)
 if(floor)window.dispatchEvent(new CustomEvent('open-tour',{detail:floor}))
})
window.addEventListener('tour-change',()=>{highlight(0);atmosphereAt();draw()})
const annotation=$('.buildNote')
function describe(t){
 if(!annotation)return
 const words=t<4?'Piles anchor the foundation.':t<5.14?'Steel rises floor by floor.':t<5.97?'Braces separate. Concrete fades to reveal the steel inside.':t<6.85?'Glass panels close the façade.':'The façade turns 45° over 36 floors.'
 if(words!==annotation.textContent)annotation.textContent=words
}
const screenPanel=$('#display')

const distanceToCar=new T.Vector3()
const twilight=new T.Color(0xe5987b),dusk=new T.Color(0xf28976),midnight=new T.Color(0x11132e)
const warm=new T.Color(0xffae57),cold=new T.Color(0x839bff)
let paused=false,last=0,elapsed=0,previous=0,requested=0,height=1
const clamp=T.MathUtils.clamp
function resize(){
 height=stage.offsetHeight
 if(W!==innerWidth||H!==innerHeight)landscape()
 // Keep the depth and glow passes within the pixel budget on high-DPI screens.
 renderer?.setPixelRatio(Math.min(devicePixelRatio,1.5,Math.sqrt(1450000/(W*H))))
 renderer?.setSize(W,H,false)
 cam.aspect=W/H
 draw()
}
function frame(ms){
 requested=0
 const dt=Math.min(.085,(ms-last)/1000)
 last=ms
 const raw=scrollY/height
 const p=reduce.matches?0:clamp(raw,0,7.5)
 const moving=!paused&&!reduce.matches&&!document.hidden
 const streetReady=gl&&raw>=5.94&&raw<7.65&&!reduce.matches
 if(street>=0&&!streetReady)selectStreet(-1)
 visit.hidden=!streetReady
 selectable=raw>=5.94&&raw<8.4&&!reduce.matches&&street<0
 tourLink.hidden=!selectable
 if((!selectable||previous!==p)&&over)highlight(0)
 const visible=raw<8.5&&!tour.open
 if(!visible){atmosphereAt(raw);return}
 const building=p>=3.5
 if(moving&&visible&&p>.9&&p<3.64)elapsed+=dt
 if(moving)drift.lerp(mouse,1-Math.exp(-dt*6))
 else drift.set(0,0)
 const px=drift.x,py=drift.y
 const t=clamp((p-1)*.6,0,1.5)
 const night=smooth(p,6.74,7.39)
 const fade=smooth(p,3.28,3.49)*(1-smooth(p,3.54,3.91))
 for(const {layer,side} of clouds){
  layer.hidden=fade===0
  layer.style.opacity=Math.min(1,fade*2.5)
  layer.style.transform='translateX('+((1-fade)*side*105+fade*(1-fade)*(mobile?10:48))+'%)'
 }
 // Align the corona with the vanishing point, then reveal the valley on ascent.
 const lift=smooth(p,1.42,2.54)
 const backdropWidth=Math.max(W,H*1.777)
 const shift=Math.min((backdropWidth-W)/2,W*(mobile?.05:.22))
 eclipse.style.transform='translate3d('+(-backdropWidth/2+shift*(1-lift))+'px,'+(H*((mobile?.537:.36)-lift*.1)-backdropWidth*.298)+'px,0)'
 eclipse.style.opacity=String(1-smooth(p,3.31,3.49))
 nightSky.style.opacity=String(night)
 bridge.visible=!building;tower.visible=building
 if(!gl)world.style.backgroundImage=building?'url(/civil-engineering/tower.webp)':'url(/civil-engineering/bridge.webp)'
 phase=building?0:smooth(t,.31,.95)
 scene.fog.density=building?.011+.004*night:.016-.012*phase
 scene.fog.color.copy(building?twilight:dusk).lerp(midnight,night)
 sun.color.copy(warm).lerp(cold,night)
 if(building)sun.color.lerp(cold,.26*(1-night))
 sun.intensity=4-night*3
 rim.intensity=1.9-night*1.36
 let near=0,focus=9
 if(!building){
  const forward=smooth(t,-.12,.66),rise=smooth(t,.28,.69),side=smooth(t,.48,.91)
  const dist=mobile?Math.max(105,46*H/W):61
  const angle=1.08-1.34*smooth(t,.49,1.49)+px*.095
  // The CSS laptop screen grows from landscape to the actual viewport.
  const filmHeight=p<1.02?screenPanel.clientHeight:height
  const intro=1-smooth(p,.1,.98)
  const offsetX=(mobile?.05-.05*phase:.22-.105*phase)*(1-.82*intro)
  const offsetY=(mobile?.27-.17*phase:.09-.09*phase)*(1-.73*intro)
  cam.setViewOffset(W,filmHeight,-W*offsetX,-filmHeight*offsetY,W,filmHeight)
  cam.position.set(-.14+forward*.28-side*dist*Math.cos(angle)+px*.13,
   .49+rise*10+phase*3+smooth(t,1.16,1.49)*13+py*(.08+2*side),
   (mobile?12-4*intro:8)-forward*(mobile?20:16)+side*(dist*Math.sin(angle)-2.5))
  motion(elapsed)
  for(const car of traffic){
   near=Math.max(near,1-smooth(distanceToCar.copy(car.position).distanceTo(cam.position),.5,2.6))
  }
  if(moving)cam.position.y+=near*.009*Math.sin(elapsed*50)
  cam.lookAt(0,1.15+rise*2-phase*8,-12-6*forward+phase*7.5)
  focus=8+(dist-8)*side
 }else{
  edgeLight.intensity=0
  construct(p)
  describe(p)
  const high=smooth(p,3.88,5.22)
  const separate=smooth(p,5,5.54)*(1-smooth(p,5.64,6.1))
  const orbit=.77+(p-3.5)*.52+px*.12
  const dist=(mobile?19:14)+(mobile?19:13)*high+separate*(mobile?10:6)
  const y=-7.45+high*8.12
  cam.setViewOffset(W,H,-W*(mobile?0:.203),-H*(mobile?.105:0),W,H)
  cam.position.set(-Math.sin(orbit)*dist,y+9-high*4.3+py*2,Math.cos(orbit)*dist)
  cam.lookAt(0,y,0)
  focus=dist
  if(moving)cityTime+=dt
  const [x,z,dx,dz]=city(cityTime)
  if(street>=0){
   cam.clearViewOffset()
   const back=mobile?1.48:1
   if(street===0){
    cam.position.set(-.74*back+px*.14,-5.72+py*.07,5.64+1.58*back)
    cam.lookAt(0,mobile?-6.17:-6.25,5.64);focus=1.78*back
   }else if(street===1){
    const offset=mobile?1.21:1.52
    cam.position.set(x-.24*dx-dz*offset,-5.88,z-.24*dz+dx*offset)
    cam.lookAt(x-dx*.10-dz*.08,-6.31,z-dz*.10+dx*.08);focus=offset+.12
   }else{
    cam.position.set(-5.78+px*.15,-4.98+py*.15,7.34)
    cam.lookAt(-1.3,-6.15,8.65);focus=4.5
   }
   sun.intensity=3.4-night*1.32
   sun.color.setHex(0xffe3b9)
   rim.intensity=1.32
  }
 }
 atmosphereAt(p);previous=p

 if(street>=0)renderer.render(scene,cam)
 else if(renderLens)renderLens(focus,building?.52:.86)
 if(moving&&((p>.9&&raw<7.8)||mouse.distanceTo(drift)>.002))draw()
}
function draw(){
 if(!requested)requested=requestAnimationFrame(frame)
}
addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||reduce.matches||paused)return
 mouse.set(e.clientX/W*2-1,e.clientY/H*2-1)
 if(scrollY<height*8.5)draw()
})
document.addEventListener('pointerleave',()=>{mouse.set(0,0);draw()})
addEventListener('freeze',event=>{paused=event.detail;draw()})
if(typeof ResizeObserver!=='undefined')new ResizeObserver(draw).observe(screenPanel)
addEventListener('resize',resize)
addEventListener('scroll',draw,{passive:true})
document.addEventListener('visibilitychange',draw)
reduce.addEventListener('change',resize)
resize()
if(renderer)sculpt().catch(console.error)

// A direct link lets reviewers start at a particular floor without scrubbing.
if(!reduce.matches&&new URLSearchParams(location.search).get('tower')==='1'){
 window.scrollTo({top:height*7.5,behavior:'instant'})
 draw()
}
const entry=Number(new URLSearchParams(location.search).get('floor'))
if(Number.isInteger(entry)&&entry>0&&entry<=36){
 window.dispatchEvent(new CustomEvent('open-tour',{detail:entry}))
}
import './studies.js'

if(gl&&!reduce.matches&&new URLSearchParams(location.search).get('city')==='1'&&!entry){
 window.scrollTo({top:stage.clientHeight*6.8,behavior:'instant'})
 selectStreet(0)
}
