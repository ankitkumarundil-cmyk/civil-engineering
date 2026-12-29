import {shapeMaterial} from './shape.js'
import {plaza} from './plaza.js'
import * as T from './three.js'
const {smoothstep:s,lerp}=T.MathUtils
const axis=new T.Vector3(0,1,0)
const tmp=new T.Object3D(),cube=new T.BoxGeometry()

// Separate batches let the steel, plates, reinforcement and facade move independently.
export function makeTower(root){
 plaza(root)
 const parts=[]
 const mat=new T.MeshStandardMaterial({metalness:.29,roughness:.48})
 const concrete=new T.MeshStandardMaterial({transparent:true,color:0xffffff})
 const panes=new T.MeshStandardMaterial({metalness:.38,roughness:.16})
 const lights=new T.MeshBasicMaterial({color:0xffdc9a,transparent:true,depthWrite:false})
 function add(kind,x,y,z,w,h,d,tint,floor=0,angle=null){
  parts.push({kind,x,y,z,w,h,d,tint,floor,angle})
 }
 const steel=0xc38348, graphite=0x32314a
 // A cutaway site block keeps the pile toes embedded while the slab is cast.
 add('soil',0,-9.55,0,8.6,2.64,8.6,0x39253b)
 add('soil',0,-8.72,0,8.64,.075,8.64,0xd18c5e)
 add('soil',0,-10.11,0,8.65,.36,8.65,0x6a4744)
 add('soil',0,-8.25,0,8.7,.13,8.7,0x996150)
 add('grade',0,-7.42,0,8.6,1.66,8.6,0x493044)
 add('grade',0,-6.52,0,8.72,.18,8.72,0x897168)
 add('grade',0,-6.39,0,7.69,.12,7.69,0xb7957d)
 add('grade',0,-6.29,0,7.12,.11,7.12,0x6f6a78)
 for(let x of [-1.9,0,1.9])for(let z of [-1.9,0,1.9]){
  add('piles',x,-7.5,z,.38,2,.38,graphite)
  add('foot',x,-6.55,z,1.32,.42,1.32,0xc09e92)
 }
 add('foot',0,-6.24,0,5.55,.33,5.55,0x967369)
 for(let n=0;n<=36;n++){
  const y=-6+n*.42
  add('slab',0,y,0,4.24,.073,4.24,0xdaccc0,n)
  // Double mat with perpendicular bars in each plate
  for(let j=-5;j<=5;j++){
   add('bars',j*.37,y+.015,0,.021,.022,4,0xff6a30,n)
   add('bars',0,y-.015,j*.37,4,.022,.021,0xff6a30,n)
  }
  if(n===36)break
  add('core',0,y+.21,0,1.05,.425,1.05,0x5b4b5c,n)
  for(const face of [-1,1])for(const swap of [false,true]){
   const side=(x,z)=>swap?[z,x]:[x,z]
   function rect(kind,x,z,length,thickness,cy,height,color){
    const [a,b]=side(x,z),[w,d]=side(length,thickness)
    add(kind,a,cy,b,w,height,d,color,n)
   }
   rect('beam',0,face*2.12,4.32,.105,y,.086,steel)
   for(let j=-2;j<2;j++)rect('post',j*1.06,face*2.12,.092,.095,y+.21,.43,steel)
   for(let j=0;j<8;j++){
    const x=(j-3.5)*.53
    const variation=Math.sin(n*4.94+j*43+face*5+(swap?46:0))
    rect('glass',x,face*2.13,.499,.025,y+.21,.341,variation>.6?0x66a7ae:0x245364)
    if(variation>-.03)rect('lit',x,face*2.148,.446,.012,y+.21,.274,variation>.6?0xffeac2:0xe18f57)
   }
   if(n%9===0)for(const sign of [-1,1]){
    const [a,b]=side(0,face*2.2),[dx,dz]=side(sign*4.24,0)
    const v=new T.Vector3(dx,3.78,dz)
    add('cross',a,y+1.89,b,.115,v.length(),.115,0xffca81,n,new T.Quaternion().setFromUnitVectors(axis,v.normalize()))
   }
  }
 }
 // Lantern crown with a stepped bronze parapet.
 for(let j=0;j<3;j++){
  const span=3.9-j*.62
  add('lantern',0,9.26+.25*j,0,span,.24,span,0x18516a,36)
  add('rim',0,9.38+.25*j,0,span+.1,.055,span+.1,0xffbc62,36)
 }
 for(const side of [-1,1])for(const axis of [0,1])for(let j=-6;j<=6;j++){
  const h=.36+.76*(1-Math.abs(j)/6)
  add('rim',axis?side*2:j*.31,9.14+h/2,axis?j*.31:side*2,.052,h,.052,0xffcb81,36)
 }
 const batches=[]
 for(const [keys,material] of [[['soil','grade','piles','foot','beam','post','core','lantern'],mat],[['cross'],mat],[['rim'],new T.MeshStandardMaterial({emissive:0xa3571b})],[['slab'],concrete],[['bars'],new T.MeshBasicMaterial()],[['glass'],panes],[['lit'],lights]]){
  const list=parts.filter(p=>keys.includes(p.kind))
  shapeMaterial(material)
  const mesh=new T.InstancedMesh(keys[0]==='cross'?new T.BoxGeometry(1,1,1,1,12,1):cube,material,list.length)
  list.forEach((p,i)=>mesh.setColorAt(i,new T.Color(p.tint)))
  mesh.frustumCulled=false
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  root.add(mesh)
  batches.push({list,mesh})
 }
 let previous=-1
 return function assemble(t){
  if(t===previous)return
  previous=t
  const spread=s(t,5.09,5.51)*(1-s(t,5.61,6.01))
  const night=s(t,6.78,7.41)
  concrete.opacity=1-.83*spread
  concrete.depthWrite=spread<.02
  lights.opacity=night
  panes.emissive.setRGB(.025*(1-night),.019,.045)
  for(const {list,mesh} of batches){
   const type=list[0].kind
   mesh.visible=!(type==='bars'&&spread<.01||type==='glass'&&t<5.94||type==='lit'&&night===0)
   if(!mesh.visible)continue
   list.forEach(({kind,x,y,z,w,h,d,floor,angle},i)=>{
    const time=3.98+floor*.027
    let progress=s(t,time,time+.115)
    const skin=kind==='glass'||kind==='lit'
    if(kind==='soil')progress=1
    if(kind==='grade'){
     progress=s(t,4.04,4.43)
     y-=2*(1-progress)
    }
    if(kind==='piles')progress=s(t,3.49,3.83)
    if(kind==='foot')progress=s(t,3.76,3.98)
    if(kind==='cross')progress=s(t,time+.215,time+.34)
    if(skin){
     const arrival=5.94+floor*.017+((i*37)%29)*.004
     progress=s(t,arrival,arrival+.19)
     if(kind==='lit')progress=s(t,6.78+((i*97)%223)*.002,7.04+((i*97)%223)*.002)
     const fly=kind==='lit'?0:(1-progress)*6
     if(Math.abs(x)>2)x+=Math.sign(x)*fly
     else z+=Math.sign(z)*fly
    }
    if(kind==='cross'||kind==='beam'||kind==='post'){
     if(Math.abs(x)>2)x+=Math.sign(x)*spread*(kind==='cross'?2.85:1.42)
     if(Math.abs(z)>2)z+=Math.sign(z)*spread*(kind==='cross'?2.85:1.42)
    }
    if(kind==='slab'||kind==='bars')y+=spread*(floor-18)*.118
    if(kind==='piles')y-=2*(1-progress)
    if(kind==='foot')y+=.7*(1-progress)
    if(kind==='post'||kind==='core')y-=.21*(1-progress)
    tmp.position.set(x,y,z)
    if(angle)tmp.quaternion.copy(angle)
    else tmp.rotation.set(0,skin?(1-progress)*.93:0,0)
    tmp.scale.set(w*progress,h*progress,d*progress)
    tmp.updateMatrix()
    mesh.setMatrixAt(i,tmp.matrix)
   })
   mesh.instanceMatrix.needsUpdate=true
  }
 }
}

export function citySky(seed){
 const sky=document.createElement('canvas')
 const w=sky.width=1440,h=sky.height=960,c=sky.getContext('2d')
 const color=c.createLinearGradient(0,0,0,h)
 color.addColorStop(0,'#030614');color.addColorStop(.44,'#142455');color.addColorStop(.78,'#9c5266');color.addColorStop(1,'#080b2a')
 c.fillStyle=color;c.fillRect(0,0,w,h)
 for(let i=1;i<1300;i++){
  c.fillStyle='rgba(255,255,235,'+(.4+.35*seed(i,.7))+')'
  c.fillRect((i*.618%1)*w,Math.abs(seed(.46,i))*h*.76,1.8,1.8)
 }
 for(let layer=0;layer<3;layer++){
  for(let x=0;x<w;){
   const width=10+Math.abs(seed(x,layer))*46
   const start=670+layer*101-Math.abs(seed(x+7,layer))*144
   c.fillStyle=['#302344','#161834','#0b0e24'][layer];c.fillRect(x,start,width,500)
   for(let i=x+4;i<x+width-2;i+=7)for(let j=start+6;j<h;j+=9){
    if(seed(i,j)<.32)continue
    c.fillStyle=seed(j,i)>.1?'#ffb66d99':'#8dc3ed77'
    c.fillRect(i,j,3,4)
   }
   x+=width+2
  }
 }
 return sky
}
