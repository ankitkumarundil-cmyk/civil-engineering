import * as T from './three.js'

// Continuous ground surrounding the excavation. The animated foundation fills the opening.
export function plaza(root){
 const groups=[[],[],[]],base=-6.49
 function piece(x,y,z,w,h,d,c,g=0){groups[g].push([x,y+h/2+base,z,w,h,d,c])}
 for(const s of [-1,1]){
  piece(0,-3,s*62.15,240,3,115.7,0x304b44)
  piece(s*62.15,-3,0,115.7,3,8.6,0x304b44)
  for(const swap of [false,true]){
   function put(x,y,z,w,h,d,c,g){piece(swap?z:x,y,swap?x:z,swap?d:w,h,swap?w:d,c,g)}
   put(s*5.7,0,0,2.8,.055,14.2,0xab967c)
   put(s*7,0,0,.16,.12,14.2,0xe0c29e)
   put(s*8.6,.003,0,3,.024,125,0x283240)
   for(let j=-24;j<=24;j++){
    if(Math.abs(Math.abs(j)-4)<1)continue
    put(s*8.6,.033,j*2,.048,.01,1,0xf0ca87)
   }
   for(const j of [-1,1])for(let k=0;k<8;k++)put(s*(7.34+k*.35),.043,6.37*j,.17,.012,.74,0xe5d4b6)
   for(let j=-6;j<=6;j++){
    put(s*5.7,.055,j,.022+2.7,.01,.016,0x735c54)
    if(Math.abs(j)<2||j%2)continue
    put(s*5.62,.064,j,1.25,.23,1.75,0x735746)
    put(s*5.62,.297,j,1.15,.08,1.64,0x44694b)
    put(s*5.62,.35,j,.115,.76,.115,0x472a1d)
    for(const k of [-1,0,1])put(s*5.62+k*.22,.8+(k===0?.26:0),j+k*.15,.95,.86+(j+6)%3*.13,.93,k===0?0x648650:0x345b46,1)
    put(s*6.72,.09,j,.04,1.31,.04,0x202330)
    put(s*6.72,1.39,j,.13,.18,.13,0xffdf95,2)
   }
   for(let j=-28;j<=28;j+=3){
    const h=1.6+Math.abs(Math.sin(j*1.29+s))*4.3
    const x=s*(16+Math.abs(j)%4)
    if(Math.abs(j)<11)continue
    put(x,0,j,2.6,h,2.5,0x384655)
    put(x,h,j,2.66,.09,2.56,0x71645a)
    for(let y=.43;y<h-.22;y+=.55)put(x-s*1.31,y,j,.02,.155,2.2,0x839099)
   }
  }
 }
 // A distant urban shoreline visible between the closer blocks.
 for(let i=0;i<100;i++){
  const angle=i*2.4,r=45+i%5*6,x=r*Math.cos(angle),z=r*Math.sin(angle)
  const h=3+Math.abs(Math.sin(i*3.73))*10
  piece(x,0,z,3.2,h,3.2,0x405267)
  for(let j=1;j<h;j+=1.2){
   piece(x,j,z-Math.sign(z)*1.61,2.8,.14,.03,0x927863)
   piece(x-Math.sign(x)*1.61,j,z,.03,.14,2.8,0x927863)
  }
 }
 const lamps=new T.MeshBasicMaterial()
 const rock=new T.BoxGeometry(),tree=new T.DodecahedronGeometry(.53)
 const m=new T.Object3D()
 groups.forEach((batch,g)=>{
  const mesh=new T.InstancedMesh(g===1?tree:rock,g===2?lamps:new T.MeshStandardMaterial({roughness:.9}),batch.length)
  batch.forEach(([x,y,z,w,h,d,c],i)=>{
   m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.y=g===1?i*1.1:0;m.updateMatrix()
   mesh.setMatrixAt(i,m.matrix);mesh.setColorAt(i,new T.Color(c))
  })
  root.add(mesh)
 })
}
