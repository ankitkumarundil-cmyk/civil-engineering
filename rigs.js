import * as T from './three.js'
const canvas=document.querySelector('#tests canvas')
const observer=new IntersectionObserver(([entry])=>{
 if(!entry.isIntersecting)return
 observer.disconnect()
 if(canvas.getContext('webgl2',{alpha:true,antialias:true}))init()
 else canvas.replaceWith('Enable WebGL 2 to view equipment. Calculations remain available.')
},{rootMargin:'160px'})
observer.observe(canvas)
function init(){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.75))
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-3,3,3,-3,.1,50)
 scene.add(new T.HemisphereLight(0xfff4e0,0x739ace,1.85))
 for(const [x,y,z,color] of [[4,6,5,0xffd79a],[-4,2,-3,0x59cdff]]){
  const l=new T.DirectionalLight(color,3.3);l.position.set(x,y,z);scene.add(l)
 }
 const blue=0x214769,gold=0xffae42,silver=0xc0d0df,coal=0x15202c,stone=0x9d958c,soil=0xa5542b
 const box=new T.BoxGeometry(),round=new T.CylinderGeometry(.5,.5,1,48),pebble=new T.DodecahedronGeometry(.5)
 const cone=new T.CylinderGeometry(.39,.78,2.34,48,1,true)
 const pool=[],materials=new Map()
 let n=0,angle=.54,old=-1
 function mesh(shape,c,x,y,z,w,h,d,rz=0){
  if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.39,metalness:[stone,soil].includes(c)?0:.49,side:T.DoubleSide}))
  if(!pool[n]){pool[n]=new T.Mesh();scene.add(pool[n])}
  const m=pool[n++];m.visible=true;m.geometry=shape;m.material=materials.get(c)
  m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.set(0,0,rz)
  return m
 }
 const cyl=(c,y,d,h,x=0,z=0)=>mesh(round,c,x,y,z,d,h,d)
 const bar=(c,y,w,h,d,x=0)=>mesh(box,c,x,y,0,w,h,d)
 function draw(){
  const {rig,progress,reading}=canvas.dataset,i=+rig,p=+progress,v=+reading
  if(old!==i){old=i;angle=.54}
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  if(canvas.width!==Math.floor(w*renderer.getPixelRatio())||canvas.height!==Math.floor(h*renderer.getPixelRatio()))renderer.setSize(w,h,false)
  const r=Math.max(3.1,2.66*h/w)
  cam.left=-(cam.right=r*w/h);cam.bottom=-(cam.top=r);cam.updateProjectionMatrix()
  cam.position.set(10*Math.sin(angle),5.25,10*Math.cos(angle));cam.lookAt(0,2,0)
  n=0
  cyl(coal,-.19,4.84,.32);cyl(gold,-.045,4.78,.045);cyl(blue,0,4.7,.07)
  for(let k=0;k<48;k++){
   const a=k*Math.PI/24
   mesh(box,k%4? silver:gold,2.2*Math.sin(a),.04,2.2*Math.cos(a),.022,.012,k%4?.08:.2).rotation.y=a
  }
  if(i!==1){
   bar(blue,.22,3.5,.36,1.92)
   for(const x of [-1.44,1.44]){
    cyl(silver,2.2,.19,3.8,x);cyl(gold,.48,.34,.16,x);cyl(coal,4.25,.3,.18,x)
   }
   bar(blue,4,3.52,.38,1);bar(gold,3.83,3.5,.045,1.02)
   cyl(coal,3.62,.88,.4);cyl(gold,3.43,.91,.08)
  }
  function piston(y,d=.52){cyl(silver,(3.46+y)/2,d,3.46-y)}
  if(i===0){
   const f=Math.max(0,(p-.84)/.16),y=1.91+.34*Math.max(0,1-4*p)-.045*f
   cyl(silver,.5,2.2,.2);bar(stone,1.25-.0225*f,1.3,1.3-.045*f,1.3)
   piston(y);cyl(coal,y+.12,2.24,.24);cyl(gold,y+.03,2.25,.045)
   if(f)for(const s of [-1,1])for(let k=0;k<8;k++){
    const x=s*(.32-.04*k+.046*(k%2)),z=.655
    mesh(box,coal,x,1.81-.155*k,z,.045*f,.18,.012,k%2?-.52*s:.05)
    mesh(box,coal,z,1.81-.155*k,x,.012,.18,.045*f).rotation.x=k%2?.52*s:-.05
   }
  }else if(i===1){
   const lift=Math.min(p*1.7,1),drop=Math.max(0,(p-.22)/.78)*(300-v)*.0078
   cyl(coal,.1,3.85,.15)
   for(let j=0;j<50;j++){
    const t=j/50,h=(2.34-drop)/50
    cyl(stone,.18+(j+.5)*h,(1.56-.78*t)*Math.sqrt(2.34/(2.34-drop)),h+.002)
   }
   const y=.18+lift*2.46
   mesh(cone,gold,0,y+1.17,0,1,1,1)
   for(const s of [-1,1]){bar(gold,y+.05,.46,.07,.26,.9*s);bar(gold,y+1.51,.34,.09,.14,.64*s)}
   bar(silver,1.36,.09,2.5,.1,1.52)
   for(let k=0;k<=30;k++)bar(gold,.18+.078*k,k%5?.13:.28,.019,.11,1.52)
   bar(gold,2.52-drop,.95,.035,.1,1.09)
  }else if(i===2){
   for(const s of [-1,1]){
    const y=1.95+s*(.82+.36*p)
    cyl(coal,y,.95,.52);cyl(gold,y-s*.23,.97,.09)
    if(s===1)piston(y);else cyl(silver,(y+.4)/2,.54,y-.4)
   }
   for(let j=0;j<40;j++){
    const t=(j+.5)/40
    cyl(silver,1.95+(t-.5)*(1.64+.72*p),.31-.16*p*Math.exp(-((t-.5)**2)*150),.061)
   }
   for(const s of [-1,1])cyl(gold,1.95+s*(.32+.19*p),.32,.035)
  }else if(i===3){
   cyl(blue,1.11,2.06,1.42);cyl(gold,1.77,2.1,.12);cyl(soil,1.84,1.92,.05)
   mesh(newRing, silver,0,1.98,0,1,1,1).rotation.x=Math.PI/2
   const y=2.35-.48*Math.min(1,p*4)-.28*p
   piston(y,.64);cyl(gold,y+.72,.69,.06)
   bar(silver,2.4,.09,1.1,.1,1.08)
   for(let k=0;k<11;k++)bar(gold,2.01+k*.08,.19,.02,.11,1.08)
  }else if(i===4){
   const x=-.28+.56*p
   bar(silver,.61,1.8,.42,1.8,x);bar(soil,.94,1.71,.24,1.71,x)
   bar(soil,1.19,1.71,.24,1.71);bar(blue,1.53,1.8,.44,1.8)
   bar(gold,1.84,1.58,.18,1.58);piston(1.93)
   bar(gold,.63,1.1,.17,.18,x-1.45);bar(silver,1.53,.55,.18,.2,1.17)
  }else{
   const a=p*15%1,y=1.45+(p===1?0:1-a*a)*1.29
   cyl(blue,.8,1.86,.8);cyl(gold,1.17,1.89,.1)
   for(let j=0;j<52;j++){
    const r=.102*Math.sqrt(j)
    mesh(pebble,j%2?stone:soil,r*Math.sin(j*2.4),1.23-.16*p,r*Math.cos(j*2.4),.27,.32,.29,j)
   }
   piston(y,.22);cyl(silver,y+.31,1.59,.62);cyl(gold,y+.1,1.61,.11)
  }
  for(let k=n;k<pool.length;k++)pool[k].visible=false
  renderer.render(scene,cam)
 }
 const newRing=new T.RingGeometry(.43,.92,48)
 let last
 canvas.onpointerdown=e=>{last=e.clientX;canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId)){angle-=(e.clientX-last)*.012;last=e.clientX;draw()}}
 canvas.addEventListener('turn',e=>{angle+=e.detail;draw()})
 new ResizeObserver(draw).observe(canvas)
 new MutationObserver(draw).observe(canvas,{attributes:true,attributeFilter:['data-rig','data-progress','data-reading']})
 draw()
}
