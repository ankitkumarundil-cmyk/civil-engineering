import {trials,minimum} from './challenges.js'
import {createArena} from './arena.js'
const scripts=["Carry my convoy across the gorge. Choose the cable sag and strength wisely.","When the ground moves, your tower must stand. Brace the frame and limit its drift.","The flood will scour the riverbed. Sink your piles deep.","Choose the metal and its area to resist the pull.","Build six floors within your budget. Choose your columns and their spacing with care.","Keep the column light. Shorten its unbraced length before it bows.","Thor sends a storm. Narrow your tower and stiffen its frame.","Olympus awaits. Protect the city from flood, earthquake and wind before the gold runs out."]
const $=s=>document.querySelector(s), audio=$('audio'),roman=['I','II','III','IV','V','VI','VII','VIII']
const key='form-force.trials.1',reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
let scores=[],current,values=[],timer,paused=reduce,testing=false
try{const arr=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(arr))for(const v of arr.slice(0,8)){if(!Number.isInteger(v)||v<1||v>100)break;scores.push(v)}}catch{}
$('#save').textContent='Best scores save on this device'
const arena=createArena($('canvas'))
const scene=$('#scene'),consult=$('#consult'),counsel=$('#counsel')
function dismiss(){
 scene.removeAttribute('data-consulting');counsel.hidden=true;consult.setAttribute('aria-expanded','false')
}
function pose(index){
 scene.dataset.pose=index
 const name=current===7?'Zeus':trials[current][0]
 consult.setAttribute('aria-label',name+' '+['greets you','inspects your design','looks concerned','smiles in approval'][index]+'. Ask for a hint.')
}
consult.onclick=()=>{
 if(!counsel.hidden){dismiss();return}
 const t=trials[current],r=t[6](...values),problem=r.tests.find(c=>!c.ok)
 $('#counsel small').textContent=current===7?'Zeus':t[0]
 $('#counsel p').textContent=problem?problem.advice:r.cost>t[3]?'The structure meets the limits. Save '+(r.cost-t[3])+' gold to finish within budget.':r.cost>minimum[current]?'Your design meets the limits. Can you spend less and still pass?':'Every piece serves a purpose. Test this design to earn the highest score.'
 scene.setAttribute('data-consulting','');counsel.hidden=false;consult.setAttribute('aria-expanded','true')
}
$('#counsel button').onclick=()=>{dismiss();consult.focus({preventScroll:true})}
document.addEventListener('keydown',e=>{if(e.key==='Escape')dismiss()})
function progress(){
 $('#progress').textContent=scores.length+' / 8  ·  '+scores.reduce((s,v)=>s+v,0)+' pts'
 $('#crown').hidden=scores.length<8
 $('nav').replaceChildren()
 trials.forEach(([name],j)=>{
  const b=document.createElement('button')
  b.innerHTML='<span>'+roman[j]+(scores[j]?' ✦':j>scores.length?' ◇':'')+'</span>'+name
  b.setAttribute('aria-current',j===current)
  b.disabled=j>scores.length
  b.title=scores[j]?'Best score '+scores[j]+'/100':b.disabled?'Complete the previous trial':'Play'
  b.onclick=()=>choose(j);$('nav').append(b)
 })
}
function speakUI(){ $('#voice').textContent=audio.paused?'▶ Hear trial':'Ⅱ Pause' }
audio.onplay=audio.onpause=audio.onended=speakUI
$('#voice').onclick=()=>audio.paused?audio.play().catch(()=>$('#voice').textContent='Retry voice'):audio.pause()
document.addEventListener('visibilitychange',()=>{if(document.hidden)audio.pause()})
function setMotion(){
 $('#motion').textContent=paused?'Play motion':'Pause motion'
 document.body.classList.toggle('still',paused)
 if(paused)scene.getAnimations({subtree:true}).forEach(a=>a.cancel())
 arena.pause(paused)
}
$('#motion').onclick=()=>{paused=!paused;setMotion();if(testing&&paused)finish()}
function choose(j,doors=true){
 clearTimeout(timer);testing=false;audio.pause();current=j
 const [name,title,art,budget,goal,params]=trials[j]
 document.body.style.setProperty('--sheet','url(/civil-engineering/guardian-faces-'+Math.floor(j/4)+'.webp)')
 document.body.style.setProperty('--row',(j%4)*100/3+'%')
 scene.style.setProperty('--mist',['#65251b','#12225f','#006477','#8b2600','#5a2820','#32204f','#082458','#816425'][j])
 $('#task').textContent=title;$('h2').textContent=name;$('#number').textContent='Trial '+roman[j]+' / VIII'
 $('#speech').textContent='“'+scripts[j]+'”';$('#goal').textContent=goal
 $('#math').textContent=trials[j][7]+' A passing design earns 70–100 points. The least expensive passing design scores 100. Gold represents illustrative costs.'
 $('details').open=false;audio.src='/civil-engineering/voices/trial'+j+'.mp3';speakUI()
 values=params.map(p=>p[4]);$('#inputs').replaceChildren()
 params.forEach(([label,lo,hi,step,start,unit],k)=>{
  const title=document.createElement('label'),input=document.createElement('input'),out=document.createElement('output')
  input.type='range';input.id='choice'+k;title.htmlFor=input.id
  title.textContent=label;title.append(out);out.textContent=start+' '+unit
  Object.assign(input,{min:lo,max:hi,step,value:start})
  input.oninput=()=>{values[k]=+input.value;out.textContent=input.value+' '+unit;design();scene.style.setProperty('--lean',(3*(input.value-lo)/(hi-lo))+'%');pose(1)}
  $('#inputs').append(title,input)
 })
 progress();design()
 if(doors&&!paused)document.querySelectorAll('.door').forEach((d,k)=>d.animate([{transform:'rotateY(0deg)',visibility:'visible'},{transform:'rotateY('+(k?100:-100)+'deg)',visibility:'visible'}],{duration:1100,easing:'cubic-bezier(.4,0,.15,1)'}))
}
function design(){
 dismiss();pose(0)
 clearTimeout(timer);testing=false
 const t=trials[current],r=t[6](...values)
 $('#gold').textContent=r.cost+' / '+t[3];$('#gold').className=r.cost>t[3]?'over':''
 $('meter').max=t[3];$('meter').value=r.cost
 $('#run').disabled=false;$('#run').textContent='Run trial'
 $('#next').hidden=$('#report').hidden=true
 $('#state').textContent=arena.ready?'Design':'Text mode'
 arena.build(current,values)
}
function finish(){
 clearTimeout(timer);testing=false
 const t=trials[current],r=t[6](...values),ok=r.tests.every(c=>c.ok)&&r.cost<=t[3]
 const score=ok?100-Math.round(30*(r.cost-minimum[current])/Math.max(1,t[3]-minimum[current])):0
 const report=$('#report')
 report.className=ok?'pass':''
 report.innerHTML='<b>'+(ok?t[8]+' '+score+'/100':'Revise your design')+'</b>'+r.tests.map(c=>(c.ok?'✓ ':'✕ ')+c.name+' '+Number(c.value.toFixed(2)).toLocaleString('en-US')+' '+c.unit+'. '+(c.ok?'':c.advice)).join('<br>')+(r.cost>t[3]?'<br>Over budget by '+(r.cost-t[3])+' gold. Reduce cost.':'')
 dismiss();pose(ok?3:2)
 const portrait=document.createElement('span');portrait.className='replyFace'
 portrait.style.setProperty('--column',ok?'100%':'66.66667%')
 portrait.setAttribute('aria-hidden','true');report.prepend(portrait)
 report.hidden=false;$('#state').textContent=ok?'Seal earned':'Try again'
 $('#run').disabled=false;$('#run').textContent='Replay test'
 if(ok){
  scores[current]=Math.max(scores[current]||0,score)
  try{localStorage.setItem(key,JSON.stringify(scores))}catch{$('#save').textContent='Progress only available until reload'}
  progress()
  $('#next').hidden=false;$('#next').textContent=current===7?'Play again from Atlas':'Next · '+trials[current+1][0]+' →'
 }
 if(innerWidth<=860)report.scrollIntoView({block:'nearest',behavior:paused?'instant':'smooth'})
}
$('#run').onclick=()=>{
 if(testing)return
 const t=trials[current],r=t[6](...values)
 $('#state').textContent='Testing';$('#run').disabled=true;$('#report').hidden=$('#next').hidden=true
 dismiss();pose(1);scene.style.setProperty('--lean','0%')
 testing=true;audio.pause()
 const fail=r.tests.findIndex(c=>!c.ok)
 arena.run(fail,r.cost>t[3])
 if(innerWidth<=860)$('#scene').scrollIntoView({block:'start',behavior:paused?'instant':'smooth'})
 if(paused||!arena.ready)finish();else timer=setTimeout(finish,3400)
}
$('#next').onclick=()=>{choose((current+1)%8);window.scrollTo({top:0,behavior:'instant'})}
$('#reset').onclick=()=>choose(current,false)
document.querySelectorAll('.camera button').forEach((b,j)=>b.onclick=()=>arena.rotate(j?.35:-.35))
setMotion();choose(Math.min(scores.length,7))
