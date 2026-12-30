const el=id=>document.getElementById(id)
const stage=el('stage'), panels=['intro','folio','city'].map(el)
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
const state={progress:0,x:0,y:0,hover:false}
let smooth
if(!reduce){
  import('https://cdn.jsdelivr.net/npm/locomotive-scroll@5.0.0/+esm')
    .then(({default:Scroll})=>{
      smooth=new Scroll({lenisOptions:{lerp:.085,smoothWheel:true}})
      stage.dataset.scroll='locomotive'
    }).catch(()=>{stage.dataset.scroll='native'})
  import('./world.js').then(m=>m.start(state,stage)).catch(()=>{stage.dataset.renderer='svg'})
}
function reveal(on){
  state.hover=on
  stage.classList.toggle('show',on)
  el('reveal').setAttribute('aria-pressed',on)
}
const target=el('reveal'), universe=el('universe')
let selection=0
function explore(x,y){
 const bounds=universe.getBoundingClientRect()
 const frame=stage.getBoundingClientRect()
 state.x=(x-frame.left)/frame.width-.5
 state.y=(y-frame.top)/frame.height-.5
 const radius=Math.min(bounds.width*.155,bounds.height*.27)
 universe.style.setProperty('--px',(x-bounds.left)+'px')
 universe.style.setProperty('--py',(y-bounds.top)+'px')
 universe.style.setProperty('--radius',radius+'px')
 reveal(true)
}
target.onpointermove=e=>{
 if(e.pointerType!=='touch'||e.buttons)explore(e.clientX,e.clientY)
}
target.onpointerdown=e=>explore(e.clientX,e.clientY)
target.onpointerleave=e=>{if(e.pointerType!=='touch')reveal(false)}
target.onpointercancel=target.onblur=()=>reveal(false)
function visit(i){
 const b=universe.getBoundingClientRect()
 selection=(i+3)%3
 explore(b.left+b.width*[.22,.5,.8][selection],b.top+b.height*.54)
}
target.onclick=e=>{if(e.detail===0)visit(state.hover?selection+1:selection)}
target.onkeydown=e=>{
 if(e.key==='Escape')reveal(false)
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
   e.preventDefault()
   visit(selection+(e.key==='ArrowRight'?1:-1))
 }
}
const max=()=>document.documentElement.scrollHeight-innerHeight
const clamp=v=>Math.max(0,Math.min(1,v))
function fade(x){
 const v=clamp((x-.18)/.64)
 return v*v*(3-2*v)
}
function sync(){
 const p=state.progress=2*clamp(scrollY/max())
 const a=fade(p),b=fade(p-1),index=Math.round(p)
 const visibility=[1-a,a*(1-b),b]
 panels.forEach((panel,i)=>{
   panel.style.opacity=visibility[i]
   panel.style.visibility=visibility[i]?'visible':'hidden'
   panel.setAttribute('aria-hidden',i!==index)
 })
 if(!reduce){
   panels[0].style.transform='none'
   panels[1].style.transform='scale('+(1+.09*(1-a)+.52*b)+')'
   panels[2].style.transform='scale('+(1+.13*(1-b))+')'
 }
 el('river').style.strokeDashoffset=1-clamp((p-.58)*2)
 stage.classList.toggle('opening',index===0)
 el('reveal').hidden=index!==0
 el('next').setAttribute('aria-label',['Scroll to begin','Enter Ayodhya','Return to opening'][index])
 if(index)reveal(false)
}
addEventListener('scroll',sync,{passive:true})
addEventListener('resize',sync)
sync()
const menu=document.querySelector('dialog')
function go(i){
 if(menu.open) menu.close()
 const target=max()*i/2
 if(smooth?.scrollTo) smooth.scrollTo(target,{duration:1.65})
 else window.scrollTo({top:target,behavior:reduce?'instant':'smooth'})
}
el('home').onclick=()=>go(0)
el('next').onclick=()=>go((Math.round(state.progress)+1)%3)
el('chapters').onclick=()=>{smooth?.stop();menu.showModal()}
menu.onclose=()=>smooth?.start()
el('close').onclick=()=>menu.close()
menu.onclick=e=>{if(e.target===menu)menu.close()}
menu.querySelectorAll('[data-go]').forEach(btn=>btn.onclick=()=>{menu.close();smooth?.start();go(+btn.dataset.go)})
let audio
el('sound').onclick=async()=>{
 if(!audio){
   audio=new AudioContext()
   const buf=audio.createBuffer(1,audio.sampleRate*6,audio.sampleRate)
   const samples=buf.getChannelData(0)
   for(let i=0;i<samples.length;i++)samples[i]=(Math.random()-.5)*.23
   const breeze=audio.createBufferSource(),filter=audio.createBiquadFilter()
   breeze.buffer=buf
   breeze.loop=true
   filter.type='lowpass'
   filter.frequency.value=490
   breeze.connect(filter).connect(audio.destination)
   breeze.start()
   const wave=audio.createOscillator(),gain=audio.createGain()
   wave.frequency.value=.14
   gain.gain.value=240
   wave.connect(gain).connect(filter.frequency)
   wave.start()
 }else if(audio.state==='running')await audio.suspend()
 else await audio.resume()
 el('sound').setAttribute('aria-pressed',audio.state==='running')
}
