import * as T from './three.js'
import data from './beam-data.js'
const $=q=>document.querySelector(q)
const beam='A fixed 5 m cantilever has a solid 0.4 m wide × 0.5 m deep section and E = 200 GPa. Analytical Euler–Bernoulli results are sampled on the PyVista mesh. Shear deformation and self-weight are omitted. '
const panels=[
 ['stress','Stress','Bending stress','Tip load','kN',0,120,5,80,'The upper fibres stretch and the lower fibres compress. Stress peaks at the fixed end and falls to zero at the free tip.',beam+'Normal stress = P(L − x)y/I with I = bh³/12. The colour scale stays fixed as the load changes.','Show deflection'],
 ['deflection','Deflection','Beam deflection','Tip load','kN',0,120,5,80,'Follow the tip as you change the downward force. The fine gold outline shows the unloaded beam. Movement is magnified 130×.',beam+'Tip displacement = PL³/(3EI). PyVista warped the node positions at maximum load. The slider scales that linear displacement field.','Show stress'],
 ['modes','Vibration','Vibration modes','Mode number','',1,6,1,1,'Compare the six natural vibration patterns. As the mode number rises, more floors move in opposite directions.','A fixed-base shear building has six equal 200 tonne floor masses and 80 MN/m storey stiffness. Eigenvalues of the mass-normalised stiffness matrix give natural frequencies. Mode shapes have arbitrary amplitude and slowed playback. Earthquake response also depends on damping and excitation.','Next mode'],
 ['soil','Settlement','Soil settlement','Peak settlement','mm',0,60,2,32,'The footing settles furthest near its centre. Compare the soil surface with the original level marked in gold. Movement is magnified 30×.','An illustrative radial profile prescribes s(r) = s₀ exp(−r²/8), with radius in metres. This is a visual example without measured soil properties or a geotechnical prediction.','Compare at zero'],
 ['flow','Pier flow','Pier streamlines','Approach speed','m/s',.5,4,.25,2,'Water slows at the front of the pier and accelerates around its sides. The moving dots trace the flow. Speed peaks on the flanks.','Ideal 2D potential flow around a circular pier of radius 1 m. Streamlines follow ψ/U = y(1 − 1/r²). The theoretical surface maximum is 2U. The model excludes viscosity, wake turbulence and scour.','View from above'],
 ['section','Section','Internal section','From fixed end','m',.25,4.75,.5,2.25,'Move the cut along the beam. The highlighted face exposes the stress gradient through the depth. The neutral axis runs through the centre.',beam+'A fixed 120 kN load is used. PyVista sliced the grid at ten stations. Peak stress on each cut is the largest sampled tensile stress on its face.','Look into cut'],
 ['mesh','Mesh','Element inspection','Element number','',1,40,1,17,'The gold cell is one eight-node hexahedron. Separate the cells to see how neighbouring elements share corners.','PyVista read the supplied hexbeam.vtk file. Each cell measures 0.50 × 0.25 × 0.20 m. A scaled Jacobian of 1 indicates orthogonal, positively oriented corners. Mesh quality alone cannot establish analysis accuracy.','Separate cells']
]
const canvas=$('canvas'),gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
const renderer=gl?new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true}):null
if(!gl)$('#tag').textContent='WebGL 2 unavailable · Readouts active'
renderer?.setPixelRatio(Math.min(devicePixelRatio,1.75))
const scene=new T.Scene(),group=new T.Group(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,150)
scene.add(group,new T.HemisphereLight(0xfff7df,0x8db6e4,1.85))
const key=new T.DirectionalLight(0xffe6c4,2.5);key.position.set(4,8,5);scene.add(key)
const gold=0xffc165,dark=0x18314b,cyan=0x51cde6,silver=0xb9cbda
const vec=(...args)=>new T.Vector3(...args),unit=vec(0,1,0)
const thermal=['#3567ff','#18cce1','#ecf4cd','#ffad36','#ff4545'],vel=['#164987','#16bfdf','#92e7cd','#ffce58','#ff7038']
function color(t,ramp=thermal){
 const k=Math.max(0,Math.min(4,t*4)),a=Math.min(3,Math.floor(k))
 return new T.Color(ramp[a]).lerp(new T.Color(ramp[a+1]),k-a)
}
const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,10,8),mats=new Map()
function item(g,c,x=0,y=0,z=0){
 if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,metalness:.2,roughness:.44}))
 const m=new T.Mesh(g,mats.get(c));m.position.set(x,y,z);group.add(m);return m
}
function box(c,x,y,z,w,h,d){const m=item(cube,c,x,y,z);m.scale.set(w,h,d);return m}
function join(m,a,b,r){const d=b.clone().sub(a);m.position.lerpVectors(a,b,.5);m.scale.set(r,d.length(),r);m.quaternion.setFromUnitVectors(unit,d.normalize())}
function rod(a,b,r,c){const m=item(cube,c);join(m,a,b,r);return m}
function lines(pts,c,loop=false){
 const g=new T.BufferGeometry().setFromPoints(pts)
 const l=new (loop?T.LineLoop:T.Line)(g,new T.LineBasicMaterial({color:c}));group.add(l);return l
}
let pos=[],rgb=[]
function face(pts,colors){
 for(const j of [0,1,2,0,2,3]){pos.push(...pts[j]);rgb.push(...colors[j].toArray())}
}
function flush(){
 if(!pos.length)return
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 group.add(new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})))
 pos=[];rgb=[]
}
let i=0,x=80,yaw,pitch,side=false,spread=false,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,clock=0,animate=null,raf=0
const fmt=n=>Number(n.toFixed(3)).toLocaleString('en-US',{maximumFractionDigits:3})
function metrics(a,b,c,d){$('#metrics').innerHTML='<div>'+a+'<strong>'+b+'</strong></div><div>'+c+'<strong>'+d+'</strong></div>'}
function legend(a,b,c,ramp=thermal){
 $('#scale').style.background='linear-gradient(90deg,'+ramp.join(',')+')'
 $('#legend').innerHTML=[a,b,c].map(t=>'<span>'+t+'</span>').join('')
}
function drawBeam(){
 const bend=i===1,cut=i===5,mesh=i===6,load=cut?120:x
 const dy=t=>bend?-.78*load/120*t*t*(3-t)/2:0
 box(dark,-2.67,0,0,.32,1.25,1.1)
 for(let j=-2;j<=2;j++)box(gold,-2.5,j*.24,0,.034,.028,1.12)
 if(mesh){
  for(const [j,cell] of data.cells.entries()){
   const centre=cell.reduce((a,n)=>a.add(vec(...data.points[n])),vec()).multiplyScalar(.125)
   const f=spread?1.37:1
   const m=box(j===x-1?gold:dark,(centre.x-2.5)*(spread?1.13:1),centre.y*f,centre.z*f,.483,.238,.19)
   if(j===x-1)m.scale.multiplyScalar(1.09)
   const edges=new T.LineSegments(new T.EdgesGeometry(cube),new T.LineBasicMaterial({color:j===x-1?gold:cyan}))
   edges.position.copy(m.position);edges.scale.copy(m.scale);group.add(edges)
  }
  metrics('Scaled Jacobian',fmt(data.quality[x-1]),'Cell volume','0.025 m³')
  legend('99 nodes','40 cells','8 nodes / cell',['#49b0dc','#ffc165']);return
 }
 const limit=cut?x:5
 const stations=data.points.map(([a,b,c],n)=>[a-2.5,b+(bend?(data.warped[n][1]-b)*load/120:0),c])
 const col=n=>bend?color(Math.abs(stations[n][1]-data.points[n][1])/.78,vel):color(.5+data.stress[n]*load/8640)
 const quads=[[0,1,2,3],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]]
 for(const cell of data.cells){
  if(data.points[cell[0]][0]>=limit)continue
  for(const quad of quads){
   const ids=quad.map(j=>cell[j])
   const pts=ids.map(n=>{const [a,b,c]=stations[n];return [Math.min(a,limit-2.5),b,c]})
   const cols=ids.map(n=>cut?color(.5+data.points[n][1]*(5-Math.min(data.points[n][0],limit))*.4):col(n))
   face(pts,cols)
  }
 }
 flush()
 if(cut){
  const end=x-2.5
  lines([vec(end,-.25,-.2),vec(end,-.25,.2),vec(end,.25,.2),vec(end,.25,-.2)],gold,true)
  for(const y of [-.25,.25])rod(vec(end,y,-.21),vec(end,y,.21),.023,gold)
  for(const z of [-.2,.2])rod(vec(end,-.25,z),vec(end,.25,z),.023,gold)
  rod(vec(end+.008,0,-.2),vec(end+.008,0,.2),.009,dark)
  metrics('Peak stress',fmt(data.sections[Math.round((x-.25)*2)][1])+' MPa','Moment',fmt(120*(5-x))+' kN·m')
 }else{
  if(bend)for(const z of [-.2,.2])lines([vec(-2.5,.25,z),vec(2.5,.25,z),vec(2.5,-.25,z),vec(-2.5,-.25,z)],gold,true)
  if(load){
   const y=.28+dy(1)
   box(gold,2.5,y+.26+load/480,0,.05,.28+load/240,.05)
   item(new T.ConeGeometry(.115,.2,12),gold,2.5,y+.1,0).rotation.z=Math.PI
  }
  metrics(bend?'Tip deflection':'Peak stress',bend?fmt(x*.05)+' mm':fmt(x*.3)+' MPa','Root moment',fmt(5*x)+' kN·m')
 }
 if(bend)legend('0 mm','3 mm','6 mm',vel)
 else legend('−36 MPa','0','+36 MPa')
}
function modes(){
 const shape=[0,...data.modes[x-1]],floors=[],posts=[]
 for(let j=0;j<=6;j++){
  floors.push(box(j?gold:dark,0,j*.8-2.4,0,2,.12,1.5))
  if(j)for(const a of [-.85,.85])for(const b of [-.58,.58])posts.push([item(cube,cyan),a,b,j])
 }
 for(const a of [-.85,.85])lines([vec(a,-2.4,0),vec(a,2.4,0)],silver)
 animate=t=>{
  floors.forEach((m,j)=>m.position.x=.62*shape[j]*Math.cos(t*2.5))
  for(const [m,a,b,j] of posts)join(m,vec(a+floors[j-1].position.x,(j-1)*.8-2.4,b),vec(a+floors[j].position.x,j*.8-2.4,b),.075)
 }
 const f=data.freq[x-1]
 metrics('Frequency',fmt(f)+' Hz','Period',fmt(1/f)+' s')
 legend('Fixed base','Slowed motion','Free roof',['#2cb3e5','#ffb859'])
}
function soil(){
 function point(a,b){
  const v=x*Math.exp(-(a*a+b*b)/8)
  return [[a,-.03*v,b],color(v/60,vel)]
 }
 for(let j=-20;j<20;j++)for(let k=-20;k<20;k++){
  const ps=[[j,k],[j+1,k],[j+1,k+1],[j,k+1]].map(([a,b])=>point(a/4,b/4))
  face(ps.map(p=>p[0]),ps.map(p=>p[1]))
 }
 flush()
 for(let j=-5;j<=5;j+=1)for(const swap of [0,1]){
  lines(Array.from({length:41},(_,k)=>{const [a,h,b]=point(...(swap?[j,k/4-5]:[k/4-5,j]));return vec(a,h+.012,b)}),dark)
 }
 lines([vec(-5,0,-5),vec(5,0,-5),vec(5,0,5),vec(-5,0,5)],gold,true)
 box(silver,0,.2-.03*x,0,1.7,.4,1.7)
 box(gold,0,1.35-.03*x,0,.65,2,.65)
 metrics('At centre',x+' mm','At 2 m radius',fmt(x*Math.exp(-.5))+' mm')
 legend('0 mm','30 mm','60 mm',vel)
}
function flow(){
 item(new T.CylinderGeometry(1,1,2.4,48),silver,0,.55,0)
 item(new T.CylinderGeometry(1.17,1.17,.18,48),gold,0,1.8,0)
 box(dark,0,-.4,0,11,.3,6.5)
 const dots=[]
 for(const sign of [-1,1])for(const y of [.07,.21,.43,.72,1.1,1.55,2.06,2.65]){
  const path=[],times=[0],colors=[]
  for(let j=0;j<=200;j++){
   const a=j/20-5
   let lo=y,hi=y+1.2
   for(let k=0;k<24;k++){
    const mid=(lo+hi)/2
    if(mid*(1-1/(a*a+mid*mid))<y)lo=mid;else hi=mid
   }
   const b=hi*sign,r=a*a+b*b
   const speed=Math.hypot(1-(a*a-b*b)/(r*r),2*a*b/(r*r))
   const p=vec(a,0,b)
   if(j)times.push(times[j-1]+p.distanceTo(path[j-1])/speed)
   colors.push(...color(speed*x/8,vel).toArray());path.push(p)
  }
  const l=lines(path,0xffffff);l.material.vertexColors=true
  l.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  for(let j=0;j<4;j++)dots.push([item(ball,0xb1ffff),path,times,j/4])
 }
 animate=t=>{
  for(const [m,path,times,offset] of dots){
   const end=times.at(-1),time=(offset*end+t*x)%end
   let k=1;while(times[k]<time)k++
   m.scale.setScalar(.048);m.position.lerpVectors(path[k-1],path[k],(time-times[k-1])/(times[k]-times[k-1]))
  }
 }
 metrics('Approach',x+' m/s','Surface peak',2*x+' m/s')
 legend('0 m/s','4 m/s','8 m/s',vel)
}
const presets=[[.42,.32],[.35,.27],[.48,.26],[.53,.63],[.28,.88],[1.04,.34],[.65,.48]]
function home(){[yaw,pitch]=presets[i];side=false;$('#camera').textContent='Side view'}
function draw(){
 if(!renderer)return
 const w=canvas.clientWidth,h=canvas.clientHeight
 const [a,b]=[yaw,pitch],c=i===5?x/2-2.5:0
 const horizontal=[6.6,6.6,4.3,15,12,x+1.6,7.3][i]
 const vertical=[3.3,3.8,7.2,12,9,2.3,3.4][i]
 const width=Math.abs(Math.cos(a))*horizontal+Math.abs(Math.sin(a))*[1.2,1.2,2,14,7,1.15,1.1][i]
 const depth=Math.abs(Math.sin(a))*horizontal+Math.abs(Math.cos(a))*[1.2,1.2,2,14,7,1.15,1.1][i]
 const projected=Math.abs(Math.sin(b))*depth+Math.cos(b)*[2.6,2.6,5.7,5,4,1.55,1.5][i]
 const r=Math.max(vertical,projected,Math.max(width,2.2)*h/w)*.52
 cam.left=-(cam.right=r*w/h);cam.bottom=-(cam.top=r)
 cam.position.set(c+25*Math.sin(a)*Math.cos(b),25*Math.sin(b),25*Math.cos(a)*Math.cos(b))
 cam.lookAt(c,0,0);cam.updateProjectionMatrix();renderer.render(scene,cam)
}
let last=0
function tick(t){
 raf=0
 if(!animate||paused||!renderer||document.hidden)return
 clock+=Math.min(.07,(t-last)/1000);last=t;animate(clock);draw();raf=requestAnimationFrame(tick)
}
function sync(){
 cancelAnimationFrame(raf)
 $('#play').hidden=!animate;$('#play').textContent=paused?'Play':'Pause'
 if(animate)raf=requestAnimationFrame(tick)
}
function update(){
 animate=null
 for(const m of group.children){
  if(m.geometry!==cube&&m.geometry!==ball)m.geometry.dispose()
  if(m.isLine||m.material.vertexColors)m.material.dispose()
 }
 group.clear()
 if(i===2)modes();else if(i===3)soil();else if(i===4)flow();else drawBeam()
 if(animate)animate(clock)
 $('output').textContent=x+' '+panels[i][4];$('#amount').value=x
 if(i===6)$('#extra').textContent=spread?'Join cells':'Separate cells'
 if(i===3)$('#extra').textContent=x?'Compare at zero':'Restore settlement'
 sync();draw()
}
function select(j,value=panels[j][8]){
 i=j;x=value;spread=false;clock=0;home()
 const [id,,title,label,,min,max,step,,desc,method,extra]=panels[i]
 $('h2').textContent=title;$('#label').textContent=label;$('#method').textContent=method;$('#description').textContent=desc
 $('#extra').textContent=extra;$('details').open=false
 $('#source').textContent='0'+(i+1)+' / '+['Beam theory','Beam theory','Shear building','Illustrative profile','Ideal flow','PyVista slice','PyVista grid'][i]
 if(gl)$('#tag').textContent=['Blue compression · Red tension','Movement ×130','Normalised amplitudes','Movement ×30','Velocity magnitude','120 kN · Stress','40 hexahedra'][i]
 Object.assign($('#amount'),{min,max,step})
 document.querySelectorAll('nav button').forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)))
 history.replaceState(null,'','#'+id);update()
}
panels.forEach((p,j)=>{const b=document.createElement('button');b.textContent=p[1];b.onclick=()=>select(j);$('nav').append(b)})
let saved=32
$('#extra').onclick=()=>{
 if(i<=1)return select(1-i,x)
 if(i===2)x=x%6+1
 if(i===3){if(x){saved=x;x=0}else x=saved}
 if(i===4){yaw=0;pitch=1.57}
 if(i===5){yaw=Math.PI/2;pitch=0}
 if(i===6)spread=!spread
 update()
}
$('#reset').onclick=()=>select(i)
$('#play').onclick=()=>{paused=!paused;sync()}
$('#amount').oninput=e=>{x=+e.target.value;update()}
$('#camera').onclick=()=>{if(side)home();else{side=true;yaw=pitch=0;$('#camera').textContent='3D view'}draw()}
for(const j of [1,3])$('#views button:nth-child('+j+')').onclick=()=>{yaw+=(j-2)*.38;draw()}
let px,py
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);px=e.clientX;py=e.clientY}
canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId)){yaw+=(px-e.clientX)*.01;pitch=T.MathUtils.clamp(pitch+(e.clientY-py)*.01,-1.56,1.56);px=e.clientX;py=e.clientY;draw()}}
document.addEventListener('visibilitychange',sync)
window.addEventListener('hashchange',()=>select(Math.max(0,panels.findIndex(p=>'#'+p[0]===location.hash))))
select(Math.max(0,panels.findIndex(p=>'#'+p[0]===location.hash)))
new ResizeObserver(()=>{renderer?.setSize(canvas.clientWidth,canvas.clientHeight,false);draw()}).observe(canvas)
