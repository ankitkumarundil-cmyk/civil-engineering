import * as T from './three.js'
import {coefficients} from './profile.js'

// Same PyGeM polynomial in the vertex shader and the interactive floor envelopes.
const terms=coefficients.map(([a,b])=>'vec2('+a.toFixed(9)+','+b.toFixed(9)+')')
const fn=`vec2 profileAt(float y){
 float u=clamp((y+6.0)/15.12,0.0,1.0);
 return ${terms.reduceRight((v,c)=>c+'+u*('+v+')')};
}
mat2 twist(vec2 v){return mat2(v.x,-v.y,v.y,v.x);}
`
export function shapeMaterial(material){
 material.onBeforeCompile=shader=>{
  const projection=T.ShaderChunk.project_vertex.replace('mvPosition = modelViewMatrix','mvPosition.xz = twist(profileAt(mvPosition.y))*mvPosition.xz;\nmvPosition = modelViewMatrix')
  const normal=T.ShaderChunk.defaultnormal_vertex.replace('transformedNormal = normalMatrix',`
   vec3 pt=(instanceMatrix*vec4(position,1.)).xyz;
   vec2 ab=profileAt(pt.y);
   vec2 slope=(profileAt(pt.y+.005)-profileAt(pt.y-.005))*100.;
   transformedNormal.xz=twist(ab)*transformedNormal.xz/dot(ab,ab);
   transformedNormal.y-=dot(transformedNormal.xz,twist(slope)*pt.xz);
   transformedNormal = normalMatrix`)
  shader.vertexShader=fn+shader.vertexShader.replace('#include <project_vertex>',projection).replace('#include <defaultnormal_vertex>',normal)
 }
 material.customProgramCacheKey=()=>'harbour-ffd'
}
export function envelope(floor,count,radius){
 const geo=new T.BoxGeometry(2*radius,.42*count,2*radius,1,count,1)
 const pos=geo.attributes.position
 for(let j=0;j<pos.count;j++){
  const x=pos.getX(j),z=pos.getZ(j),level=floor+count/2+pos.getY(j)/.42
  const [a,b]=coefficients.reduceRight(([p,q],[c,d])=>[c+p*level/36,d+q*level/36],[0,0])
  pos.setXYZ(j,a*x+b*z,level*.42-6,a*z-b*x)
 }
 return geo
}
