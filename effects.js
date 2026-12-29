import * as T from './three.js'
const sm=T.MathUtils.smoothstep
const transparent={transparent:true,depthWrite:false,side:T.DoubleSide}

export function makeWildlife(bridge,guardian,noise){
 const wing=new T.BufferGeometry()
 wing.setAttribute('position',new T.Float32BufferAttribute([0,0,0,.45,.06,-.1,.2,0,.13,.45,.06,-.1,.66,-.06,-.06,.2,0,.13],3))
 const feather=new T.MeshBasicMaterial({color:0x221531,side:T.DoubleSide})
 const birds=Array.from({length:9},(_,i)=>{
  const group=new T.Group()
  for(const sign of [-1,1]){
   const mesh=new T.Mesh(wing,feather)
   mesh.scale.x=sign;group.add(mesh)
  }
  group.rotation.y=1.12;group.scale.setScalar(.45+i*.025)
  bridge.add(group)
  return group
 })
 // Layers of sunlit vapor drift at different distances below the roadway.
 const cloud=document.createElement('canvas')
 cloud.width=256;cloud.height=128
 const ctx=cloud.getContext('2d')
 // Integrate a noise volume into an impostor once. Each bank then drifts
 // through the actual scene with perspective, atmospheric fog and occlusion.
 const vapor=ctx.createImageData(256,128)
 const volume=(x,y,z)=>{
  const slice=Math.floor(z),f=z-slice
  return noise(x+slice*49,y)*(1-f)+noise(x+(slice+1)*49,y)*f
 }
 for(let v=0;v<128;v++)for(let u=0;u<256;u++){
  const x=(u-128)/120,y=(v-64)/61
  let transmission=1,lighting=0
  for(let j=0;j<21;j++){
   const z=1-j*.1
   const edge=.76-x*x-1.25*y*y-z*z
   if(edge<-.35)continue
   const f=volume(4*x,3*y,z*4)*.45+volume(11*x,6*y,9*z)*.23+volume(x*24,y*14,16*z)*.09
   const alpha=sm(edge+f,0,.62)*.28
   lighting+=transmission*alpha*(.5-y*.53+f*.42)
   transmission*=1-alpha
  }
  const l=lighting/Math.max(.0001,1-transmission)
  vapor.data.set([126+155*l,72+136*l,119+81*l,(1-transmission)*232],(u+v*256)*4)
 }
 ctx.putImageData(vapor,0,0)
 const tex=new T.CanvasTexture(cloud);tex.colorSpace=T.SRGBColorSpace
 const fog=Array.from({length:16},(_,i)=>{
  const sprite=new T.Sprite(new T.SpriteMaterial({...transparent,map:tex,opacity:.35}))
  sprite.scale.set(26+i%4*5,9+i%3,1)
  bridge.add(sprite)
  return sprite
 })
 const chip=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),new T.MeshStandardMaterial({color:0x6a3d2c}),64)
 chip.frustumCulled=false;guardian.add(chip)
 const grit=new Float32Array(260*3)
 const gritGeo=new T.BufferGeometry()
 gritGeo.setAttribute('position',new T.BufferAttribute(grit,3))
 const particles=new T.Points(gritGeo,new T.PointsMaterial({color:0xffce83,transparent:true,size:.16,opacity:.84,blending:T.AdditiveBlending,depthWrite:false}))
 particles.frustumCulled=false;guardian.add(particles)
 const tmp=new T.Object3D()
 function debris(i,time,dust){
  const f=i%5
  const age=(time*(dust?.24:.4)+(i*.618)%1)%1
  const x=(f===4?-4:9+1.7*Math.sin(i*9))+age*(noise(i,2)*7-6)
  const y=[5,9,12,10,6][f]-(dust?15:28)*age*age+noise(i,7)*2
  const z=[-12,-5,3,11,18][f]+noise(i,5)*(1+age*8)
  if(dust){grit.set([x,y,z],i*3);return}
  tmp.position.set(x,y,z);tmp.rotation.set(age*7,i,age*9)
  const r=(.05+.19*Math.abs(noise(i,19)))*Math.sin(age*Math.PI)
  tmp.scale.set(r,.75*r,1.34*r);tmp.updateMatrix();chip.setMatrixAt(i,tmp.matrix)
 }
 return (time,phase)=>{
  birds.forEach((bird,i)=>{
   const sweep=(time*2.43+i*.86+4.2)%26
   bird.position.set(11-sweep,2.1+Math.abs(noise(i,4))*2+Math.sin(time+i)*.24,-11+noise(i,8)*4+.16*sweep)
   bird.children.forEach((child,j)=>child.rotation.z=(j?1:-1)*(.21+.64*Math.sin(time*6+i*2)))
  })
  fog.forEach((sprite,i)=>{
   sprite.position.set((i%2?1:-1)*(15+5*(i%4))+Math.sin(time*.15+i)*6,-7-i%6*3,-38+(i*19+time*1.1)%60)
   sprite.material.opacity=.39*sm(phase,.04,.23)*(1-.42*sm(phase,.65,1))
  })
  if(phase>.02){
   for(let i=0;i<64;i++)debris(i,time,false)
   chip.instanceMatrix.needsUpdate=true
   for(let i=0;i<260;i++)debris(i,time,true)
   gritGeo.attributes.position.needsUpdate=true
  }
 }
}

export function trails(traffic){
 const canvas=document.createElement('canvas')
 canvas.width=128;canvas.height=16
 const ctx=canvas.getContext('2d')
 const gradient=ctx.createLinearGradient(0,0,128,0)
 gradient.addColorStop(0,'#fff');gradient.addColorStop(.35,'#ff5737aa');gradient.addColorStop(1,'#ff282800')
 ctx.fillStyle=gradient;ctx.fillRect(0,0,128,16)
 const map=new T.CanvasTexture(canvas)
 const mat=new T.MeshBasicMaterial({...transparent,map,blending:T.AdditiveBlending,opacity:.78})
 const shape=new T.PlaneGeometry(1.5,.044)
 for(const car of traffic){
  for(const x of [-.106,.106]){
   const tail=new T.Mesh(shape,mat)
   tail.rotation.y=-Math.PI/2
   tail.position.set(x,.105,1.06);car.add(tail)
   const streak=tail.clone()
   streak.rotateX(Math.PI/2)
   streak.scale.set(1.4,1.3,1)
   streak.position.set(x,.015,1.36)
   car.add(streak)
  }
 }
 return on=>mat.visible=on
}

// Deform above the first knuckles only. The bridge seats and jewelry stay fixed.
export function stone(){
 const wave={value:0},clock={value:0}
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.8})
 mat.onBeforeCompile=shader=>{
  shader.uniforms.awake=wave;shader.uniforms.clock=clock
  shader.vertexShader='uniform float awake,clock; varying float fissure;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   float thumb=1.-step(0.,position.x);
   float flex=smoothstep(mix(3.9,.1,thumb),mix(11.,6.,thumb),position.y);
   float curl=awake*flex*(.77+.46*sin(clock*1.4+position.z*.25));
   transformed.x+=mix(-2.3,1.2,thumb)*curl;
   transformed.y-=curl*.55;
   transformed.z-=thumb*curl*.9;
   fissure=smoothstep(.23,.64,color.r-color.g)*awake*(.65+.35*sin(position.y*.65-clock*2.7));`)
  shader.fragmentShader='varying float fissure;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   totalEmissiveRadiance+=vec3(2.4,.62,.045)*fissure;`)
 }
 return {mat,animate(t,p){wave.value=sm(p,.24,.96);clock.value=t}}
}

// Variable blur from the depth buffer plus a small additive halo on highlights.
export function lens(renderer,cam,scene){
 const target=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1)})
 const gl=renderer.getContext(),info=gl.getExtension('WEBGL_debug_renderer_info')
 const software=info&&/SwiftShader|llvmpipe/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))
 if(!software)target.samples=2
 const uniforms={picture:{value:target.texture},depthMap:{value:target.depthTexture},
  pixel:{value:new T.Vector2()},distanceToSubject:{value:8},strength:{value:1}}
 const pass=new T.Scene(),lensCamera=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const material=new T.ShaderMaterial({
  uniforms,transparent:true,premultipliedAlpha:true,depthTest:false,depthWrite:false,
  vertexShader:'varying vec2 xy;void main(){xy=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`varying vec2 xy;
  uniform sampler2D picture,depthMap;
  uniform vec2 pixel;
  uniform float distanceToSubject,strength;
  void main(){
   vec4 center=texture2D(picture,xy);
   float z=texture2D(depthMap,xy).r;
   float dist=22./(220.-z*219.9);
   float blur=smoothstep(.42,1.1,abs(dist-distanceToSubject)/distanceToSubject)*strength;
   vec4 sum=center*2.;
   vec3 bloom=vec3(0.);
   vec2 d=vec2(1.,0.);
   for(int i=0;i<8;i++){
    d=mat2(.707,.707,-.707,.707)*d;
    vec4 tap=texture2D(picture,xy+d*pixel*mix(1.,2.6,blur));
    sum+=tap;
    vec3 high=texture2D(picture,xy+d*pixel*4.).rgb;
    bloom+=max(tap.rgb-.64,vec3(0.))+max(high-.74,vec3(0.));
   }
   gl_FragColor=mix(center,sum*.1,.76*blur);
   gl_FragColor.rgb+=bloom*.14;
   #include <colorspace_fragment>
  }`
 })
 pass.add(new T.Mesh(new T.PlaneGeometry(2,2),material))
 return (focus,amount)=>{
  const {width,height}=renderer.domElement
  target.setSize(width,height)
  uniforms.pixel.value.set(1/width,1/height)
  uniforms.distanceToSubject.value=focus;uniforms.strength.value=amount
  renderer.setRenderTarget(target);renderer.render(scene,cam)
  renderer.setRenderTarget(null);renderer.render(pass,lensCamera)
 }
}
