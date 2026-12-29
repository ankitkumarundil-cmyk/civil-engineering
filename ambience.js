// Only the temple resonance plays after sound opt-in.
export function atmosphere(){
 let temple,audio,enabled=false
 async function activate(event){
  enabled=event.detail
  try{
   if(!audio){
    audio=new AudioContext()
    const track=new Audio('/civil-engineering/resonance.mp3')
    track.loop=true
    const level=audio.createGain()
    temple=level.gain
    temple.value=0
    audio.createMediaElementSource(track).connect(level).connect(audio.destination)
    track.play().catch(()=>window.dispatchEvent(new Event('audio-failed')))
   }
   if(enabled)await audio.resume()
   update()
  }catch{window.dispatchEvent(new Event('audio-failed'))}
 }
 let chapter=0
 function update(t=chapter){
  chapter=t
  if(!audio)return
  const on=enabled&&!document.hidden&&!document.querySelector(".tour[open]")&&scrollY<innerHeight*8.48
  temple.setTargetAtTime(on?(.74-.28*Math.min(1,t)):0,audio.currentTime,.25)
 }
 document.addEventListener('visibilitychange',()=>update())
 window.addEventListener('ambience',activate)
 if(document.querySelector('.player button[aria-pressed=true]'))activate({detail:true})
 return update
}
