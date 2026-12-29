import * as T from './three.js'

// Rounded, concentric routes keep walkers and traffic on their own paths.
function circuit(r,corner,turn){
 const a=r-corner,L=2*a+corner*Math.PI/2
 const d=((turn%1)+1)%1*4,j=Math.floor(d),u=(d-j)*L
 const k=Math.max(0,u-2*a)/corner,c=Math.cos(j*Math.PI/2),s=Math.sin(j*Math.PI/2)
 const x=u<2*a?u-a:a+corner*Math.sin(k),z=a+corner*Math.cos(k)
 return [x*c+z*s,z*c-x*s,Math.PI/2+j*Math.PI/2+k]
}
export function district(root){
 const axis=new T.Vector3(0,1,0),object=new T.Object3D(),rot=new T.Quaternion(),v=new T.Vector3(),tint=new T.Color()
 const black=0x191b29,white=0xfff1cf,gold=0xffb12e,red=0xeb4631,teal=0x228b87,brown=0x905531
 const materials=[new T.MeshStandardMaterial({roughness:.7}),new T.MeshBasicMaterial()]
 const shapes=[new T.BoxGeometry(),new T.SphereGeometry(.5,9,6),new T.CylinderGeometry(.5,.5,1,10)]
 const group=new T.Group()
 group.position.y=-6.49;root.add(group)
 function batch(sizes){
  return sizes.map((n,i)=>{
   const m=new T.InstancedMesh(shapes[i%3],materials[i>2?1:0],n)
   m.count=0;m.frustumCulled=false;group.add(m);return m
  })
 }
 const moving=batch([460,490,620,120,10]),fixed=batch([2600,150,60,1800,100])
 let pool=fixed
 function set(x=0,y=0,z=0,angle=0){
  origin.set(x,y,z);rot.setFromAxisAngle(axis,angle)
 }
 const origin=new T.Vector3()
 function part(i,x,y,z,w,h,d,color,rx=0,rz=0){
  const mesh=pool[i]
  object.position.set(x,y,z).applyQuaternion(rot).add(origin)
  object.rotation.set(rx,0,rz);object.quaternion.premultiply(rot)
  object.scale.set(w,h,d);object.updateMatrix()
  mesh.setMatrixAt(mesh.count,object.matrix)
  mesh.setColorAt(mesh.count++,tint.set(color))
 }
 const box=(...args)=>part(0,...args),oval=(...args)=>part(1,...args),beam=(...args)=>part(2,...args),lamp=(...args)=>part(3,...args)
 const sides=[-1,1]
 // Street frontages, shop windows, striped canopies and a tree-lined outer pavement.
 for(let j=0;j<4;j++){
  const angle=j*Math.PI/2
  set(Math.sin(angle)*10.2,0,Math.cos(angle)*10.2,angle)
  box(0,.042,1.12,14,.084,2.3,0xc5a789)
  for(let i=-2;i<=2;i++){
   const x=i*2.68,h=2.25+((i+2+j*3)%5)*.53,col=[teal,red,brown,0x485680,gold][i+2]
   box(x,h/2,3.3,2.62,h,3.2,[0x98533f,0x82786d,0x536776,0xbd915f,0x635465][i+2])
   box(x,h,3.3,2.73,.115,3.25,0xead8ba)
   box(x,h+.16,3.04,.86,.28,.78,0x595050)
   box(x,.49,1.67,2.48,.85,.08,black)
   for(let a=-2;a<=2;a++){
    lamp(x+a*.47,.49,1.622,.408,.64,.012,a===0?0x654839:0xffc083)
    box(x+a*.47,.72,1.61,.433,.021,.022,black)
   }
   for(let n=0;n<11;n++)box(x+(n-5)*.224,.98,1.49,.224,.065,.48,n%2?white:col,-.22)
   for(let y=1.38;y<h-.15;y+=.52){
    for(let k=-2;k<=2;k++){
     const lit=Math.sin(x*13+y*35+k*7+j)>.25
     part(lit?3:0,x+k*.47,y,1.682,.29,.32,.035,lit?0xffce89:0x243747)
    }
    box(x,y-.18,1.66,2.5,.035,.12,0xd9bf99)
   }
   beam(x,.52,.35,.074,.9,.074,brown)
   oval(x,1.22,.35,.74,.96,.74,0x39744a)
   box(x,.18,.35,.54,.22,.55,0x76564b)
  }
 }
 // Produce stand facing the main street.
 set(0,.055,5.55)
 for(const side of sides){
  beam(side*.5,.34,0,.032,.68,.032,brown)
  box(side*.49,.16,0,.055,.31,.49,brown)
 }
 box(0,.13,.11,1.03,.25,.24,0x955533)
 box(0,.253,.11,1.12,.035,.31,0xe1ac6a)
 for(let i=-5;i<=5;i++){
  const color=i%2?0xb5291d:0xffeed2
  box(i*.106,.655,0,.106,.04,.74,color,.14)
  box(i*.106,.573,.35,.106,.081,.024,color)
  for(let j=0;j<3;j++)oval(i*.085,.292+(j===1?.016:0),.04+j*.084,.083,.078,.08,i<-1?0xff9526:i<2?0x81b142:0xd6351b)
 }
 for(let k=-1;k<=1;k++)part(4,k*.32,.524,.32,.047,.047,.047,0xffdf8d)
 for(const x of [-.72,.73])for(let i=0;i<2;i++){
  box(x,.079+i*.16,.01,.28,.152,.29,brown)
  for(let j=0;j<3;j++)box(x,.024+j*.05+i*.16,.165,.29,.038,.018,0xd89d5a)
 }
 for(const s of sides){
  set(s*5.58,.055,0,Math.PI/2*s)
  for(const z of [-.7,.72]){
   box(0,.132,z,.22,.05,.63,brown);box(-.1,.226,z,.04,.18,.64,brown)
   for(const k of sides)box(0,.06,z+k*.24,.17,.11,.044,black)
  }
 }
 pool=moving
 const colors=[0x1ba6a0,0xffbd35,0xd24627,0xe2e9ec,0x344ba2,0x882d51]
 function car(turn,lane,i){
  const [x,z,yaw]=circuit(lane===1?7.94:9.35,lane===1?.82:2.23,turn)
  set(x,.031,z,yaw+(lane===1?0:Math.PI))
  const paint=colors[i%6],van=i%4===0
  oval(0,.002,0,.53,.006,1.1,0x141520)
  box(0,.19,0,.432,.184,.943,paint)
  box(0,.32,-.042,.38,.145,.605,0x192e47)
  box(0,.407,-.044,.402,.038,.61,paint)
  if(van)box(0,.41,-.178,.449,.329,.6,white)
  for(const k of sides){
   box(.19*k,.325,0,.028,.16,.032,paint)
   for(const end of sides){
    beam(.216*k,.108,.304*end,.202,.056,.202,black,0,Math.PI/2)
    beam(.247*k,.108,.304*end,.103,.01,.103,0xaba7a0,0,Math.PI/2)
    lamp(.137*k,.197,end*.476,.11,.061,.016,end===1?0xfff4be:0xff2612)
   }
  }
 }
 function person(x,z,angle,i,t,role='walk',base=.063){
  set(x,base,z,angle)
  const still=role==='seller'||role==='sweep'||role==='shop',step=still?0:Math.sin(t*7+i),bob=Math.abs(step)*.009
  const skin=[0x99553c,0xe7a374,0x6c3f30,0xd98056][i%4],shirt=role==='sweep'?gold:colors[i%6]
  oval(0,.001,0,.175,.004,.218,0x5f4841)
  oval(0,.265+bob,0,.133,.183,.105,shirt)
  beam(0,.23+bob,0,.114,.099,.114,shirt)
  oval(0,.397+bob,0,.105,.124,.109,skin)
  oval(0,.432+bob,-.012,.112,.08,.117,black)
  if(role==='sweep'||role==='seller'){
   oval(0,.45,-.002,.122,.063,.131,white)
   box(0,.444,.061,.115,.012,.055,white)
  }
  for(const k of sides){
   oval(k*.021,.406+bob,.051,.009,.011,.008,black)
   const swing=k*step*.068,up=Math.max(0,Math.cos(t*7+i)*k)*.021*(still?0:1)
   beam(.032*k,.108+up/2+bob/2,swing/2,.047,.19-up,.047,0x17213a,Math.atan2(-swing,.18))
   box(.032*k,.019+up,swing+.014,.05,.038,.083,black)
   const reach=role==='parcel'?.115:role==='seller'?.087+.044*Math.sin(t*3+k):role==='sweep'?.12+.06*Math.sin(t*3):role==='dog'&&k===-1?.09:-swing
   const a=Math.asin(reach/.19)
   beam(.075*k,.315+bob-.048*Math.cos(a),reach*.26,.045,.103,.045,shirt,-a)
   beam(.075*k,.315+bob-.14*Math.cos(a),reach*.74,.037,.092,.037,skin,-a)
   oval(.075*k,.315+bob-.18*Math.cos(a),reach,.043,.045,.043,skin)
  }
  if(role==='parcel'){
   box(0,.218+bob,.132,.15,.132,.137,0xd0985c)
   box(0,.22+bob,.132,.024,.134,.14,0xf9d697)
  }
  if(role==='sweep'){
   const swing=.35*Math.sin(t*3)
   beam(.062,.192,.143,.013,.398,.013,brown,swing)
   box(.062,.018,.143-.184*Math.sin(swing),.183,.037,.054,teal)
  }
 }
 function pet(x,z,angle,t,cat=false){
  set(x,.063,z,angle)
  const fur=cat?0xee963c:0xb2662f,r=cat?.69:1
  oval(0,.003,0,.137,.005,.308,0x664938)
  oval(0,.122*r,0,.112*r,.122*r,.249*r,fur)
  oval(0,.187*r,.11*r,.126*r,.135*r,.13*r,fur)
  oval(0,.161*r,.166*r,.084*r,.061*r,.07*r,white)
  oval(0,.175*r,.196*r,.035*r,.024*r,.023*r,black)
  for(const k of sides){
   oval(k*.03*r,.203*r,.165*r,.015*r,.019*r,.014*r,black)
   if(cat)box(k*.041*r,.245*r,.099*r,.042*r,.057*r,.046*r,fur,0,.27*k)
   else oval(k*.066,.186,.087,.038,.106,.066,0x4a2920)
   for(const s of sides){
    const leg=k*s*Math.sin(t*11)*.46
    beam(k*.032*r,.056*r,(.078*s-.026*leg)*r,.034*r,.107*r,.034*r,fur,leg)
   }
  }
  beam(.02*Math.sin(t*7),.167*r,-.143*r,.024,.137,.024,fur,cat?-.23:-.72,-.36*Math.sin(t*7))
  if(!cat)box(0,.155,.069,.118,.024,.053,red)
 }
 function animate(t){
  for(const m of moving)m.count=0
  for(const k of sides){
   for(let i=0;i<11;i++)car(i/11+k*t/(k===1?23:27),k,i+(k===1?2:0))
   for(let i=0;i<10;i++){
    const [x,z,a]=circuit(k===1?6.33:4.67,k===1?1.24:.63,i/10+k*t/(k===1?119:87))
    person(x,z,a+(k===1?0:Math.PI),i+(k===1?0:5),t,i%5===0&&k===1?'dog':i%3===1?'parcel':'walk')
   }
  }
  const [x,z,a]=circuit(6.33,1.24,t/119)
  const dx=Math.cos(a),dz=-Math.sin(a)
  for(const start of [0,.5]){
   const [u,w,yaw]=circuit(6.33,1.24,t/119+start)
   set(u,.063,w,yaw)
   v.set(-.197,0,.19).applyQuaternion(rot).add(origin)
   pet(v.x,v.z,yaw,t)
   set(u,.063,w,yaw)
   box(-.136,.157,.137,.166,.009,.009,0xf63227,.02,.64)
  }
  // Shoppers walk the clear strip between trees and shopfronts.
  for(let side=0;side<4;side++)for(let j=0;j<5;j++){
   const along=5.9*Math.sin(t*.086+j*1.2566+side)
   const direction=Math.cos(t*.086+j*1.2566+side)>0?1:-1
   set(0,0,0,side*Math.PI/2)
   v.set(along,0,11.12+direction*.16).applyQuaternion(rot)
   person(v.x,v.z,(side+direction)*Math.PI/2,j+side,t,j===1?'parcel':'walk',.092)
  }
  person(0,5.395,0,2,t,'seller')
  person(-1.04,5.36,0,1,t,'sweep')
  person(.38,5.995,Math.PI+.17,5,t,'shop')
  for(let j=0;j<4;j++){
   const u=t*.42+j*1.5
   set(0,0,0,j*Math.PI/2)
   v.set(-.38+.32*Math.sin(u),0,5.95).applyQuaternion(rot)
   pet(v.x,v.z,j*Math.PI/2+Math.PI/2*Math.sign(Math.cos(u)),t,true)
  }
  for(const m of moving){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
  return [x,z,dx,dz]
 }
 return animate
}
