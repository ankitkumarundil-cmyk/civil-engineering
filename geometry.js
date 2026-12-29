import * as T from './three.js'
import {points,faces} from './survey.js'
import {coefficients} from './profile.js'
const root=document.querySelector('#geometry')
const watcher=new IntersectionObserver(([e])=>{if(e.isIntersecting){watcher.disconnect();init()}},{rootMargin:'180px'})
watcher.observe(root)
function init(){
 const canvas=root.querySelector('canvas')
 if(!canvas.getContext('webgl2',{alpha:true,antialias:true})){
  canvas.replaceWith('Enable WebGL 2 for the 3D view. The calculations still work.')
  return
 }
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.75))
 const scene=new T.Scene(),model=new T.Group(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,1200)
 scene.add(model,new T.HemisphereLight(0xfff6ed,0x92b6ea,1.9))
 for(const [x,z,c] of [[6,4,0xffd7a5],[-5,-5,0x79ccff]]){
  const sun=new T.DirectionalLight(c,2.3);sun.position.set(x,8,z);scene.add(sun)
 }
 const gold=0xffb557,blue=0x37c7ec,red=0xff423a,ink=0x172f47,grey=0x98abbd,rock=0x9c6241
 const mats=new Map(),cube=new T.BoxGeometry(),up=new T.Vector3(0,1,0)
 const V=(a)=>new T.Vector3(...a)
 function mesh(geo,c,x=0,y=0,z=0){
  if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,side:T.DoubleSide,roughness:.55,metalness:.18}))
  const m=new T.Mesh(geo,mats.get(c));m.position.set(x,y,z);model.add(m);return m
 }
 function box(c,x,y,z,w,h,d){const m=mesh(cube,c,x,y,z);m.scale.set(w,h,d);return m}
 function rod(c,a,b,r){
  const v=V(b).sub(V(a)),p=V(a).lerp(V(b),.5)
  const m=box(c,p.x,p.y,p.z,r,v.length(),r)
  m.quaternion.setFromUnitVectors(up,v.normalize())
 }
 function polygon(c,...pts){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3))
  g.setIndex(pts.length===3?[0,1,2]:[0,1,2,0,2,3]);g.computeVertexNormals();mesh(g,c)
 }
 const ring=(a,b,y)=>[[-a,y,-b],[a,y,-b],[a,y,b],[-a,y,b]]
 function rim(c,pts,r){pts.forEach((p,j)=>rod(c,p,pts[(j+1)%pts.length],r))}
 function wall(a,b,c){for(let j=0;j<4;j++){const k=(j+1)%4;polygon(c,a[j],a[k],b[k],b[j])}}
 function tower(n){
  box(ink,0,-2,0,45,4,45)
  box(grey,0,n*1.6,0,8,n*3.2,8)
  let prev
  for(let j=0;j<=n;j++){
   const [a,b]=coefficients.reduceRight(([r,s],[c,d])=>[c+r*j/36,d+s*j/36],[0,0])
   const y=j*3.2,w=Math.hypot(a,b)*32,angle=Math.atan2(b,a)
   const plate=ring(16,16,y).map(([x,h,z])=>[x*a+z*b,h,z*a-x*b])
   box(j===n?0xc0c8c9:0x235272,0,y-.26,0,w,.52,w).rotation.y=angle
   rim(j===n?gold:0x77aac2,plate,j===n?.8:.31)
   if(prev)for(let k=0;k<4;k++){
    rod(gold,prev[k],plate[k],.72)
    const mid=(p,t)=>V(p[k]).lerp(V(p[(k+1)%4]),t).toArray()
    for(let l=1;l<4;l++)rod(grey,mid(prev,l/4),mid(plate,l/4),.34)
    const t=(j-1)%9/9
    for(const s of [0,1])rod(gold,mid(prev,Math.abs(s-t)),mid(plate,Math.abs(s-t-1/9)),.4)
   }
   prev=plate
  }
  box(ink,0,n*3.2+.17,0,8,.36,8)
  rim(blue,ring(4,4,n*3.2+.4),.48)
  for(let k=0;k<4;k++)rod(ink,[0,n*3.2+.08,0],V(prev[k]).lerp(V(prev[(k+1)%4]),.5).toArray(),.23)
 }
 function terrain(step){
  const map=([x,h,z])=>[x,(h-100)*2.5,z]
  for(const f of faces){
   const tri=f.map(i=>points[i]),avg=tri.reduce((s,p)=>s+p[1],0)/3
   polygon(new T.Color(0x134161).lerp(new T.Color(0x41b796),(avg-96)/8).getHex(),...tri.map(map))
   for(let h=96;h<=104;h+=step){
    const hits=[]
    tri.forEach((p,j)=>{
     const q=tri[(j+1)%3]
     if((p[1]<h)!==(q[1]<h)){
      const a=V(p).lerp(V(q),(h-p[1])/(q[1]-p[1]));a.y+=.06;hits.push(map(a.toArray()))
     }
    })
    if(hits.length===2)rod(h===100?0xffffff:gold,...hits,h===100?.24:.14)
   }
  }
  points.forEach(p=>box(ink,...map(p),.34,.34,.34))
 }
 function tunnel(x){
  // Extrude the section itself so the exposed rock face remains solid.
  function block(bored,d,z,c){
   if(d<=0)return
   const shape=new T.Shape()
   shape.moveTo(-9,-6);shape.lineTo(-9,5);shape.lineTo(-4,7);shape.lineTo(0,8)
   if(bored){
    shape.lineTo(0,3)
    shape.absarc(0,0,3,Math.PI/2,Math.PI*1.5,false)
   }
   shape.lineTo(0,-6);shape.closePath()
   mesh(new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false,curveSegments:36}),c,0,0,z)
  }
  block(false,40-x,-20,rock)
  block(true,x,20-x,0x875637)
  for(let j=0;j<=x;j+=4)mesh(new T.TorusGeometry(2.95,.075,6,48),grey,0,0,20-j+.05)
  mesh(new T.TorusGeometry(2.93,.17,8,48),gold,0,0,20-x+.16)
  for(const h of [-5,4,5.4])rod(0xc58958,[.04,h,-20],[.04,h,20],.08)
  if(x)rod(gold,[0,-3,20],[0,-3,20-x],.22)
  if(x<40)mesh(new T.CircleGeometry(2.96,48),0x573424,0,0,20-x+.02)
 }
 function bridge(f){
  box(0x174a69,0,-6,0,128,1,26)
  box(ink,0,0,0,118,1.5,10)
  for(let j=-55;j<=55;j+=5)box(gold,j,.8,0,2,.1,.22)
  for(const x of [-50,50]){
   box(grey,x,-4,0,6,3,16)
   box(gold,x,22,0,2,1.5,13)
   box(grey,x,9,0,2,1,13)
  }
  for(const z of [-5.6,5.6]){
   for(const x of [-50,50])box(grey,x,10,z,2,27,2)
   const pt=x=>[x,22-f*(1-(x/50)**2),z]
   for(let j=-50;j<50;j+=2.5){
    rod(f<14.5?red:gold,pt(j),pt(j+2.5),.66)
    if(j%5===0&&j!==-50)rod(blue,[j,0,z],pt(j),.26)
   }
   box(grey,0,0,z,116,1.4,1.25)
  }
 }
 function clash(d){
  box(gold,0,0,0,2350,500,360)
  box(blue,0,d,0,300,300,2100)
  const lo=Math.max(-250,d-150),hi=Math.min(250,d+150)
  if(hi>lo){
   box(red,0,(lo+hi)/2,0,308,hi-lo+4,368)
   const m=mesh(new T.EdgesGeometry(cube),red)
   model.remove(m)
   const frame=new T.LineSegments(m.geometry,new T.LineBasicMaterial({color:red,depthTest:false}))
   frame.material.userData.temporary=true;frame.renderOrder=10
   frame.position.y=(lo+hi)/2;frame.scale.set(300,hi-lo,360);model.add(frame)
  }else rod(0x6affe1,[0,Math.sign(d)*250,0],[0,d-Math.sign(d)*150,0],24)
 }
 function pit(d){
  const base=ring(6,4,-d),top=ring(6+d,4+d,0),edge=ring(15,13,0)
  wall(top,edge,0x527c67);wall(edge,ring(15,13,-7),rock)
  polygon(0x624535,...base)
  for(let i=0;i<d;i++){
   const next=Math.min(i+1,d)
   wall(ring(6+i,4+i,i-d),ring(6+next,4+next,next-d),i%2?0xb17648:0xcd925f)
  }
  rim(gold,top,.18);rim(blue,base,.22)
  for(let i=0;i<4;i++)rod(ink,top[i],base[i],.09)
  for(let x=-6;x<=6;x+=3)rod(grey,[x,-d,-4],[x,-d,4],.055)
 }
 const key=document.createElement('div')
 key.style.cssText='position:absolute;left:0;top:6%;width:100%;font:13px Arial;color:#ffe0a3;text-align:center;pointer-events:none'
 root.querySelector('.model').append(key)
 const builders=[tower,terrain,tunnel,bridge,clash,pit]
 let mode=-1,angle,elevation,center,size,plan=false
 function home(){angle=[.64,.48,1.01,.31,.58,.48][mode];elevation=[.52,.72,.39,.32,.39,.76][mode]}
 function draw(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h||!size)return
  const a=plan?0:angle,b=plan?Math.PI/2-.0001:elevation
  cam.position.set(Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b)).multiplyScalar(350).add(center)
  cam.lookAt(center);cam.updateMatrixWorld()
  const ext=new T.Box3().setFromObject(model).applyMatrix4(cam.matrixWorldInverse).getSize(new T.Vector3())
  const r=Math.max(ext.y,ext.x*h/w)*.56
  cam.left=-(cam.right=r*w/h);cam.bottom=-(cam.top=r);cam.updateProjectionMatrix()
  renderer.render(scene,cam)
 }
 function refresh(){
  const i=+canvas.dataset.index
  if(i!==mode){mode=i;home()}
  plan=canvas.dataset.plan==='true'
  key.textContent=['Gold perimeter · Blue core','White contour 100 m · Higher ground in green','Longitudinal section · 6 m bore','100 m span · 20 kN/m per cable','Gold fixed · Blue movable','Blue base · Gold rim'][i]
  for(const m of model.children){
   if(m.geometry!==cube)m.geometry.dispose()
   if(m.material.userData.temporary)m.material.dispose()
  }
  model.clear();model.scale.setScalar(i===4?.03:1);builders[i](+canvas.dataset.value)
  const bounds=new T.Box3().setFromObject(model)
  center=bounds.getCenter(new T.Vector3());size=bounds.getSize(new T.Vector3())
  draw()
 }
 let x,y
 canvas.onpointerdown=e=>{x=e.clientX;y=e.clientY;canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{
  if(!canvas.hasPointerCapture(e.pointerId))return
  angle+=(x-e.clientX)*.012;elevation=T.MathUtils.clamp(elevation+(e.clientY-y)*.008,.06,1.52)
  x=e.clientX;y=e.clientY
  if(plan)root.querySelector('.orbit button:nth-child(2)').click()
  draw()
 }
 canvas.addEventListener('home',()=>{home();draw()})
 const controls=root.querySelectorAll('.orbit button')
 for(const k of [0,2])controls[k].onclick=()=>{angle+=(k-1)*.42;if(plan)controls[1].click();draw()}
 new MutationObserver(refresh).observe(canvas,{attributes:true,attributeFilter:['data-index','data-value','data-plan']})
 new ResizeObserver(()=>{renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);draw()}).observe(canvas)
 refresh()
}
