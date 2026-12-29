export const points=[],faces=[]
for(let j=0;j<=4;j++)for(let i=0;i<=12;i++){
 const x=5*i-30,z=5*j-10,k=points.length
 points.push([x,100.45+2.14*Math.sin(x/10+.3)+.098*z+.46*Math.cos(z/5+x/6),z])
 // On a rectangular grid either diagonal satisfies the Delaunay criterion.
 if(i&&j)faces.push(...((i+j)%2?[[k-14,k-13,k],[k-14,k,k-1]]:[[k-14,k-13,k-1],[k-1,k-13,k]]))
}
