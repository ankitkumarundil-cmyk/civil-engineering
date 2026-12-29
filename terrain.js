import * as T from './three.js'
const root=document.querySelector('#earthworks'), $=s=>root.querySelector(s)
import {points,faces} from './survey.js'
let level=100,graded=false,angle=.49,render=()=>{}
const area=([a,b,c])=>Math.abs((b[0]-a[0])*(c[2]-a[2])-(c[0]-a[0])*(b[2]-a[2]))/2
const tris=faces.map(f=>f.map(i=>points[i]))
const mean=tris.reduce((s,t)=>s+area(t)*t.reduce((a,p)=>a+p[1],0)/3,0)/1200
function split(t,sign){
 const out=[]
 t.forEach((a,i)=>{
  const b=t[(i+1)%3],u=a[1]-level,v=b[1]-level
  if(sign*u>=0)out.push(a)
  if(u*v<0)out.push([a[0]+(b[0]-a[0])*u/(u-v),level,a[2]+(b[2]-a[2])*u/(u-v)])
 })
 return out.slice(2).map((p,i)=>[out[0],out[i+1],p])
}
const fmt=v=>v.toLocaleString('en-US',{maximumFractionDigits:1,minimumFractionDigits:1})+' m³'
function update(h){
 level=h
 $('#grade').value=h
 $('#elevation').textContent=h.toFixed(2)+' m'
 const [cut,fill]=[1,-1].map(sign=>tris.flatMap(t=>split(t,sign)).reduce((v,t)=>v+area(t)*t.reduce((s,p)=>s+Math.abs(p[1]-level),0)/3,0))
 $('#cut').textContent=fmt(cut);$('#fill').textContent=fmt(fill)
 $('#balance').textContent=Math.abs(cut-fill)<.05?'Cut and fill balance at the exact mean elevation ('+level.toFixed(4)+' m).':fmt(Math.abs(cut-fill))+(cut>fill?' surplus excavation':' additional fill needed')
 $('#surface').textContent=graded?'Show original ground':'Show graded road'
 $('#surface').setAttribute('aria-pressed',String(graded))
 render()
}
$('#grade').oninput=e=>update(+e.target.value)
$('#surface').onclick=()=>{graded=!graded;update(level)}
$('#equalize').onclick=()=>update(mean)
$('#restart').onclick=()=>{angle=.49;graded=false;update(100)}
update(100)
const obs=new IntersectionObserver(([e])=>{if(e.isIntersecting){obs.disconnect();init()}},{rootMargin:'140px'})
obs.observe(root)
function init(){
 const canvas=$('canvas')
 if(!canvas.getContext('webgl2',{alpha:true,antialias:true})){canvas.replaceWith('Enable WebGL 2 to see the terrain. The volume controls still work.');return}
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio,2))
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-40,40,30,-30,.1,300)
 const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true})
 const solid=new T.Mesh(new T.BufferGeometry(),mat),lines=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial({vertexColors:true}))
 scene.add(solid,lines,new T.HemisphereLight(0xfff4ea,0x99b5ea,1.9))
 const sun=new T.DirectionalLight(0xffedce,2.35);sun.position.set(-3,6,4);scene.add(sun)
 const y=h=>(h-100)*2.5
 function view(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  const r=Math.max(26,37*h/w)
  cam.left=-(cam.right=r*w/h);cam.bottom=-(cam.top=r)
  cam.position.set(95*Math.sin(angle),66,95*Math.cos(angle));cam.lookAt(0,-2,0);cam.updateProjectionMatrix()
  renderer.render(scene,cam)
 }
 render=()=>{
  const pos=[],colors=[],edges=[],ink=[]
  function line(a,b,c){edges.push(...a,...b);const rgb=new T.Color(c).toArray();ink.push(...rgb,...rgb)}
  function face(t,c){const rgb=new T.Color(c).toArray();for(const p of t){pos.push(...p);colors.push(...rgb)}}
  const top=([x,h,z])=>[x,y(graded?level:h),z]
  const H=y(level)
  for(const t of tris){
   if(graded)face(t.map(top),0x455065)
   else for(const s of [1,-1])for(const part of split(t,s)){
    const d=part.reduce((v,p)=>v+Math.abs(level-p[1]),0)/3
    face(part.map(top),new T.Color(s===1?0xff8941:0x19bcea).multiplyScalar(.44+.15*d))
    const border=part.filter(p=>p[1]===level)
    if(border.length===2)line(...border.map(([x,h,z])=>[x,H+.08,z]),0xffffff)
   }
   t.forEach((p,i)=>{
    const q=t[(i+1)%3],a=top(p),b=top(q)
    if(!graded)line(a,b,0x25364b)
    if(p[0]===q[0]&&Math.abs(p[0])===30||p[2]===q[2]&&Math.abs(p[2])===10){
     const u=[a[0],-13,a[2]],v=[b[0],-13,b[2]]
     face([a,b,u],0x674236);face([u,v,b],0x674236)
     line(u,v,0xad7961);line([a[0]*1.003,H,a[2]*1.01],[b[0]*1.003,H,b[2]*1.01],0xffdc80)
    }
   })
  }
  if(!graded){
   for(let x=-30;x<=30;x+=5)line([x,H,-10],[x,H,10],0xffdb86)
   for(let z=-10;z<=10;z+=5)line([-30,H,z],[30,H,z],0xffdb86)
  }else{
   for(const z of [-8,8])line([-30,H+.08,z],[30,H+.08,z],0xffffff)
   for(let x=-30;x<30;x+=5)line([x,H+.08,0],[x+3,H+.08,0],0xffcc58)
  }
  for(const [m,v,c] of [[solid,pos,colors],[lines,edges,ink]]){
   m.geometry.dispose();const g=m.geometry=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(v,3))
   g.setAttribute('color',new T.Float32BufferAttribute(c,3))
   if(m===solid)g.computeVertexNormals()
  }
  view()
 }
 let start
 canvas.onpointerdown=e=>{start=e.clientX;canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId)){angle+=(start-e.clientX)*.012;start=e.clientX;view()}}
 root.querySelectorAll('.orbit button').forEach((b,i)=>b.onclick=()=>{angle+=i?.35:-.35;view()})
 new ResizeObserver(()=>{renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);view()}).observe(canvas)
 render()
}
