const check=(v,target,name,unit,advice,max=false)=>({ok:max?v<=target:v>=target,value:v,name,unit,advice})
const result=(cost,...tests)=>({cost,tests})
export const trials=[
 ['Atlas','The crossing','titan',110,'Keep peak tension below or equal to the cable rating.',[['Cable sag',8,18,1,9,'m'],['Cable rating',1500,3000,100,1700,'kN']],
 (s,r)=>result(2*s+r/25,check(Math.hypot(25000/s,1000),r,'Tension','kN','Increase sag or choose a higher cable rating.',true)),
 'A 100 m parabolic cable carries a uniform 20 kN/m equivalent convoy load. Support tension = √[(25,000 / sag)² + 1,000²] kN. Gold = twice the sag plus rating / 25.','The convoy has crossed.'],
 ['Shiva','The moving earth','shiva',55,'Keep storey drift at or below 15 mm.',[['Braced bays',0,4,1,1,''],['Core stiffness',20,60,5,20,'MN/m']],
 (b,k)=>result(10*b+k-10,check(900/(k+12*b),15,'Drift','mm','Stiffen the core or brace more bays.',true)),
 'For a simplified equivalent lateral force of 900 kN, drift = force / stiffness. Each braced bay adds 12 MN/m. The limit is 0.5% of a 3 m storey. Gold = 10 per bay plus core stiffness − 10.','The frame moves within its limit.'],
 ['Poseidon','The riverbed','poseidon',94,'Leave at least 10 m of pile embedded after scour.',[['Initial embedment',10,22,1,12,'m'],['Rock protection',0,4,1,1,'layers']],
 (l,a)=>result(5*l+6*a,check(l-8+a,10,'Remaining depth','m','Lengthen the piles or add rock protection.')),
 'The scenario assumes 8 m of scour. Each rock layer reduces that by 1 m in this game. Remaining depth = initial depth − scour. Gold = 5 per metre plus 6 per layer.','The foundations still reach deep enough.'],
 ['Hephaestus','The hanging load','hephaestus',72,'Resist a 600 kN pull without exceeding yield stress.',[['Steel yield strength',250,450,50,250,'MPa'],['Bar area',1000,3000,100,1400,'mm²']],
 (y,a)=>result(a/50+(y-250)/5,check(600000/a,y,'Axial stress','MPa','Increase the bar area or the yield strength.',true)),
 'Stress = 600,000 N / area in mm². The limit is first yield under pure axial tension. Gold = area / 50 plus (yield strength − 250) / 5.','The forge has earned its seal.'],
 ['Vishwakarma','The six floors','vishwakarma',158,'Carry 5,400 kN with no more than 8 MPa in each column.',[['Columns per side',3,5,1,3,''],['Square column width',150,350,25,175,'mm']],
 (n,w)=>result(Math.round(n*n*(4+(w/100)**2)),check(5400000/(n*n*w*w),8,'Compression','MPa','Add columns or widen their cross section.',true)),
 'Six floors of 900 kN each share load equally among n² columns on a fixed footprint. Stress = 5,400,000 / (n² × width²). Gold = n² × [4 + (width / 100)²], rounded.','All six floors stand.'],
 ['Athena','The slender column','athena',72,'Reach an ideal buckling load of at least 850 kN.',[['Lateral supports',0,3,1,0,''],['Second moment of area',2,12,1,5,'million mm⁴']],
 (b,I)=>result(18*b+6*I,check(Math.PI**2*200000*I*1000/(8000/(b+1))**2,850,'Buckling load','kN','Add intermediate support or increase the second moment of area.')),
 'An ideal pinned 8 m steel column has E = 200 GPa. Supports divide it into equal lengths L. Euler load = π²EI / L². Gold = 18 per support plus 6 per unit of I.','You mastered the unsupported length.'],
 ['Thor','The storm','dusk',56,'Limit roof movement to 48 mm in a 1.5 kPa wind.',[['Exposed width',8,18,1,16,'m'],['Lateral stiffness',5,18,1,6,'MN/m']],
 (w,k)=>result(2*(18-w)+3*k,check(36*w/k,48,'Roof movement','mm','Reduce exposed width or stiffen the tower.',true)),
 'A 24 m façade receives 1.5 kN/m². The idealised roof spring moves by total force / stiffness. Gold = twice the width reduction from 18 m plus 3 per stiffness unit.','The tower has weathered the storm.'],
 ['Olympus','The final city','griffin',123,'Meet all three limits within budget. Keep 10 m embedment, drift ≤ 15 mm and wind movement ≤ 48 mm.',[['Pile depth',12,22,1,14,'m'],['Braced bays',0,4,1,1,''],['Tower width',8,18,1,18,'m']],
 (l,b,w)=>result(3*l+12*b+2*(18-w),check(l-8,10,'Embedment','m','Deepen the piles for 8 m of scour.'),check(900/(24+12*b),15,'Drift','mm','Add bracing for the earthquake.',true),check(36*w/(4+2*b),48,'Wind movement','mm','Narrow the tower or add bracing.',true)),
 'The city combines three separate checks using the earlier loads. Braced bays increase storey stiffness to 24 + 12b and roof stiffness to 4 + 2b MN/m. Gold = 3 per metre of pile plus 12 per bay plus twice the width reduction from 18 m.','Olympus stands. Wear the crown of the builders.']
]
export const minimum=trials.map(t=>{
 let min=Infinity
 function visit(a){
  if(a.length===t[5].length){
   const r=t[6](...a)
   if(r.tests.every(c=>c.ok))min=Math.min(min,r.cost)
   return
  }
  const [,low,high,step]=t[5][a.length]
  for(let v=low;v<=high;v+=step)visit([...a,v])
 }
 visit([])
 return min
})
