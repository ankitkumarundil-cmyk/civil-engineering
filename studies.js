import * as T from './three.js'
const root=document.querySelector('#studies')
if(root){
 const observer=new IntersectionObserver(([entry])=>{
  if(!entry.isIntersecting)return
  observer.disconnect()
  start(root)
 },{rootMargin:'300px'})
 observer.observe(root)
}
function start(root){
 const canvas=root.querySelector('canvas'),gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
 if(!gl){canvas.replaceWith('Enable WebGL 2 to explore the rotating models.');return}
 const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true,alpha:true})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.1,100)
 scene.add(new T.HemisphereLight(0xfff4e3,0x769bd7,1.75))
 for(const [x,y,z,color] of [[5,8,3,0xffcc86],[-4,2,-6,0x54ceff]]){
  const sun=new T.DirectionalLight(color,3.1)
  sun.position.set(x,y,z);scene.add(sun)
 }
 const obj=new T.Object3D(),up=new T.Vector3(0,1,0),tint=new T.Color()
 function batch(geometry,material,count=600){
  const mesh=new T.InstancedMesh(geometry,material,count)
  mesh.frustumCulled=false;scene.add(mesh)
  return mesh
 }
 const mat=new T.MeshStandardMaterial({metalness:.41,roughness:.34})
 const boxes=batch(new T.BoxGeometry(),mat),rods=batch(new T.CylinderGeometry(1,1,1,12),mat)
 const bulbs=batch(new T.SphereGeometry(1,12,8),new T.MeshBasicMaterial(),140)
 const a=new T.Vector3(),b=new T.Vector3()
 function put(mesh,x,y,z,w,h,d,c,axis){
  obj.position.set(x,y,z);obj.scale.set(w,h,d)
  if(axis)obj.quaternion.setFromUnitVectors(up,axis)
  else obj.quaternion.identity()
  obj.updateMatrix();mesh.setMatrixAt(mesh.count,obj.matrix);mesh.setColorAt(mesh.count++,tint.set(c))
 }
 const box=(...args)=>put(boxes,...args)
 function bar(x,y,z,u,v,w,r,c){
  a.set(x,y,z);b.set(u,v,w).sub(a)
  const len=b.length()
  if(len>.001)put(rods,x+b.x/2,y+b.y/2,z+b.z/2,r,len,r,c,b.normalize())
 }
 const light=(x,y,z,r,c=0xffe596)=>put(bulbs,x,y,z,r,r,r,c)
 const brass=0xffad44,steel=0x96cbdf,stone=0xa7abbb,navy=0x22354e,red=0xdf4e27,ice=0x69ecff
 const sides=[-1,1]
 const plinth=new T.Mesh(new T.CylinderGeometry(3.5,3.65,.26,96),mat.clone())
 plinth.material.color.setHex(0x182138);plinth.position.y=-2.6;scene.add(plinth)
 for(const radius of [3.28,3.46]){
  const trim=new T.Mesh(new T.TorusGeometry(radius,.015,6,100),new T.MeshBasicMaterial({color:brass}))
  trim.rotation.x=Math.PI/2;trim.position.y=-2.46;scene.add(trim)
 }
 const stars=new T.BufferGeometry()
 stars.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:1350},()=>Math.random()*15-7.5),3))
 const sky=new T.Points(stars,new T.PointsMaterial({color:0xffdb97,size:.024,transparent:true,opacity:.65}))
 scene.add(sky)
 function pavement(t){
  const slope=Number(root.dataset.crossfall??2)*.05
  const drop=2.5*slope
  box(0,-1.2,0,5.4,.72,3.6,0x87452a)
  box(0,-.53,0,5.25,.59,3.54,0xb88053)
  box(0,.05,0,5.13,.51,3.45,0xa2a6ad)
  box(0,.42,0,5,.22,3.4,0x707783)
  for(const s of sides){
   const y=.69+drop/2
   put(boxes,1.25*s,y,0,2.5*Math.hypot(1,slope),.32,3.4,0x202436,a.set(s*slope,1,0).normalize())
   box(s*2.37,.884+.13*slope,0,.048,.03,3.34,0xffffff)
   for(let j=0;j<5;j++)for(let k=0;k<6;k++){
    const x=2.5*((j*.2+t*slope*2+.06*k)%1)
    light(s*x,.913+(2.5-x)*slope,k*.54-1.34,.054,ice)
   }
  }
  for(let i=-2;i<=2;i++)box(0,.9+drop,i*.68,.055,.035,.39,brass)
 }
 function bridge(q,t){
  box(0,-.43,0,6.4,.21,1.26,navy)
  for(const z of [-.57,.57]){
   const cable=x=>Math.abs(x)<=2?.14+.49*x*x:2.1-(Math.abs(x)-2)*2
   for(let j=-15;j<15;j++){
    const x=j/5
    bar(x,cable(x),z,x+.2,cable(x+.2),z,.034,brass)
    bar(x,-.36,z,x,cable(x),z,.013,steel)
    bar(x,-.56,z,x+.2,-.34,z,.022,red)
    light(x,-.25,z,.022)
   }
   for(const s of sides){
    box(s*2,-.05,z,.17,4.64,.21,red)
    box(s*2,2.24,z,.24,.1,.28,brass)
    box(s*2,-2.21,0,.8,.46,1.74,stone)
    for(const y of [1.2,1.98,-.66])box(s*2,y,0,.14,.15,1.2,red)
    box(s*3,-1.4,z,.3,2.1,.34,navy)
   }
   const x=(q-.5)*4,h=Math.round(x*5)/5
   for(const s of sides)for(let j=0;j<11;j++){
    const u=(t*.68-j*.014+1)%1,r=.065-j*.004
    if(u<.26)light(h,-.32+(cable(h)+.32)*u/.26,z,r)
    else if(u<.63){const v=h+(2*s-h)*(u-.26)/.37;light(v,cable(v),z,r)}
    else light(2*s,2.1-4.36*(u-.63)/.37,z,r)
   }
  }
  box((q-.5)*4,-.17,0,.48,.21,.38,brass)
  box((q-.5)*4,-.03,0,.27,.12,.35,steel)
 }
 function frame(x,ground,drift,brace,spread){
  const y=j=>-2.18+j*(.51+spread*.24),cx=j=>x+ground+drift*(j/6)**1.45
  box(cx(0),-2.33,0,1.94,.24,1.94,stone)
  for(let j=1;j<=6;j++){
   const top=y(j),bot=y(j-1)
   box(cx(j),top,0,1.55,.094,1.55,navy)
   for(const s of sides){
    box(cx(j),top,s*.76,1.55,.052,.035,brass)
    for(const d of sides){
     const l=cx(j-1)+s*.67,r=cx(j)+s*.67
     bar(l,bot,d*.67,r,top,d*.67,.051,steel)
     if(brace)bar(l,bot,d*.67,cx(j)-s*.67,top,d*.67,.032,brass)
     light(r,top,d*.67,.033,ice)
    }
   }
  }
 }
 function cage(q){
  box(0,-2.23,0,2.7,.44,2.7,stone)
  const height=3.98*(1-q)
  if(height>.001)box(0,-2+height/2,0,1.86,height,1.86,stone)
  for(const s of sides){
   for(let j=-1;j<=1;j++){
    bar(.66*s,-2,.66*j,.66*s,2.23,.66*j,.062,red)
    if(!j)bar(0,-2,.66*s,0,2.23,.66*s,.062,red)
   }
   for(let y=-1.94;y<2;y+=.27){
    bar(.75*s,y,-.75,.75*s,y,.75,.027,brass)
    bar(-.75,y,.75*s,.75,y,.75*s,.027,brass)
   }
  }
 }
 function piles(q,t){
  box(0,1.51,0,1,2,1,stone)
  box(0,.44,0,3.4,.56,3.4,steel)
  for(let j=0;j<4;j++){
   const depth=4.6-q*4.5
   box(0,-.18-j*.65,-2.3+depth/2,4.6,.63,depth,[0x8c5642,0x694644,0x433343,0x2d3546][j])
  }
  for(const x of sides)for(const z of sides){
   bar(x,.16,z,x,-2.4,z,.24,stone)
   for(let j=0;j<6;j++){
    const y=-2.32+((t*.55+j*.31)%2.4)
    light(x+.26,y,z,.041,ice);light(x-.26,y,z,.041,ice)
   }
   box(x,-2.39,z,.55,.1,.55,brass)
  }
 }
 function column(x,len,t){
  const bow=.24*len*len/16*(.6+.4*Math.sin(2*t))
  for(let i=0;i<28;i++){
   const dx=j=>x+bow*Math.sin(j/28*Math.PI)
   bar(dx(i),-2.1+i*len/28,0,dx(i+1),-2.1+(i+1)*len/28,0,.088,steel)
  }
  for(const y of [-2.1,len-2.1])light(x,y,0,.14)
  box(x,-2.32,0,1,.24,1,navy);box(x,len-1.82,0,.8,.25,.8,brass)
 }
 let angle=.35,t=.7,last=0,visible=false,id=0,paused=matchMedia('(prefers-reduced-motion: reduce)').matches
 function draw(ms){
  id=0
  if(!visible||document.hidden)return
  if(!paused)t+=Math.min(.06,(ms-last)/1000)
  last=ms
  const i=+root.dataset.study,q=root.dataset.amount/100
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(w&&h){
   if(renderer.getPixelRatio()!==Math.min(devicePixelRatio,1.55))renderer.setPixelRatio(Math.min(devicePixelRatio,1.55));if(canvas.width!==Math.floor(w*renderer.getPixelRatio())||canvas.height!==Math.floor(h*renderer.getPixelRatio()))renderer.setSize(w,h,false)
   camera.aspect=w/h;camera.updateProjectionMatrix()
   const r=10.7*Math.max(1,1.14/camera.aspect),az=angle+.16*Math.sin(t*.32)
   camera.position.set(r*Math.sin(az),r*.24,r*Math.cos(az));camera.lookAt(0,-.12,0)
   for(const m of [boxes,rods,bulbs])m.count=0
   if(i===0)bridge(q,t)
   if(i===6)pavement(t)
   if(i===1){
    const g=.28*q*Math.sin(3*t)
    frame(-1.39,g,g*1.52,false,.52);frame(1.39,g,g*.33,true,.52)
   }
   if(i===2)frame(0,0,0,true,q)
   if(i===3)cage(q)
   if(i===4)piles(q,t)
   if(i===5){column(-1.2,2,t);column(1.2,2+2*q,t)}
   for(const m of [boxes,rods,bulbs]){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
   sky.rotation.y=t*.025
   renderer.render(scene,camera)
  }
  if(!paused)request()
 }
 function request(){if(!id)id=requestAnimationFrame(draw)}
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;request()}).observe(canvas)
 new ResizeObserver(request).observe(canvas)
 new MutationObserver(request).observe(root,{attributes:true})
 document.addEventListener('visibilitychange',request)
 let from=null
 canvas.onpointerdown=e=>{from=e.clientX;canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{if(from!==null){angle+=(from-e.clientX)*.012;from=e.clientX;request()}}
 canvas.onlostpointercapture=()=>from=null
 const [left,right,hold]=root.querySelectorAll('.orbit button')
 left.onclick=()=>{angle-=.43;request()}
 right.onclick=()=>{angle+=.43;request()}
 function label(){hold.textContent=paused?'Play':'Pause'}
 hold.onclick=()=>{paused=!paused;label();request()}
 label()
}
