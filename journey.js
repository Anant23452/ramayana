const el=id=>document.getElementById(id)
const stage=el('stage'), panels=['intro','folio','city','palace','birth'].map(el)
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
const state={progress:0,x:0,y:0,hover:false}
let smooth
if(!reduce){
  // Sample the calligraphy once. The shaft, stroke and impact share a clock
  // even when the document takes several seconds to load its artwork.
  for(const trace of document.querySelectorAll('.trace')){
    const length=trace.getTotalLength()
    const frames=Array.from({length:121},(_,i)=>{
      const at=length*i/120
      const a=trace.getPointAtLength(at), b=trace.getPointAtLength(Math.max(0,at-12))
      const angle=Math.atan2(a.y-b.y,a.x-b.x)*180/Math.PI
      return {offset:.21+.27*i/120,transform:'translate('+a.x+'px,'+a.y+'px) rotate('+angle+'deg)'}
    })
    const clock=trace.getAnimations()[0]
    const motion=trace.nextElementSibling.animate([
      {...frames[0],offset:0},...frames,{...frames.at(-1),offset:1}
    ],{duration:7000,iterations:Infinity})
    if(clock)clock.ready.then(()=>{motion.startTime=clock.startTime})
  }
  import('https://cdn.jsdelivr.net/npm/locomotive-scroll@5.0.0/+esm')
    .then(({default:Scroll})=>{
      smooth=new Scroll({lenisOptions:{lerp:.085,smoothWheel:true}})
      stage.dataset.scroll='locomotive'
    }).catch(()=>{stage.dataset.scroll='native'})
  import('./world.js').then(m=>m.start(state,stage)).catch(()=>{stage.dataset.renderer='svg'})
}

// Draw a single illuminated detail in the lens, never a full portrait.
// Coordinates are local to a 480 x 480 drawing surface.
function paintDetail(ctx,zone,t,drift,open){
 const {sin,cos,PI}=Math
 const c=ctx
 function ramp(gradient,colors){
   colors.forEach((v,i)=>gradient.addColorStop(i/(colors.length-1),v))
   return gradient
 }
 const wash=(x,y,r,...colors)=>ramp(c.createRadialGradient(x,y,0,x,y,r),colors)
 const gold=ramp(c.createLinearGradient(-160,-120,140,90),['#984f24','#ffedac','#b57b39','#fff2c0','#b77329'])
 function path(d,fill,stroke,w=1){
   const p=new Path2D(d)
   if(fill){c.fillStyle=fill;c.fill(p)}
   if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}
   return p
 }
 function dot(x,y,r,color){
   c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill()
 }
 c.save()
 c.translate(240,240)
 c.lineCap='round'
 const blue=zone===0
 c.fillStyle=blue?wash(85,-40,260,'#558cb3','#213e62','#0e192e','#03050b'):
   wash(-75,-30,275,'#a85a3b','#50202c','#1b0a19','#050208')
 c.fillRect(-240,-240,480,480)
 c.translate(drift*32,0)
 if(zone===1){
   c.fillStyle=wash(0,10,215,'#ffc77a','#86233a','#290e28','#070313')
   c.fillRect(-300,-300,600,600)
   c.translate(0,28)
   c.rotate(.1*sin(t*.9))
   for(let layer=0;layer<3;layer++){
     const count=12-layer*2
     for(let j=0;j<count;j++){
       c.save()
       c.rotate(j*2*PI/count+layer*.31)
       const reach=(175-42*layer)*(open*.33+.72+.06*sin(t*1.55+j*1.2))
       c.scale(1-layer*.16,reach/175)
       const silk=ramp(c.createLinearGradient(-30,-10,20,-178),['#460c21','#9b1e43','#eb5268','#ffb18c','#fff1ae'])
       path('M0 8 Q-76 -73 -16 -141 L0 -175 C8 -142 87 -76 0 8',silk,'#ffbb78',1.35)
       for(let k=-4;k<=4;k++)path('M0 0 Q'+k*13+' -89 0 -169',null,'#ffe0ab3a',.9)
       c.restore()
     }
   }
   dot(0,0,34,wash(0,0,34,'#fffbd0','#f6a339','#762318'))
   for(let i=0;i<54;i++){
     const a=i*2.4,r=8+Math.sqrt(i)*4.6
     dot(r*cos(a),r*sin(a),2.1,gold)
   }
 }else if(zone===3){
   c.rotate(-.12)
   c.translate(0,18)
   path('M-182 -6 Q-116 5 -30 -32 Q-17 -37 3 -27 Q20 -41 44 -30 Q101 -10 166 -17 Q83 -2 10 9 Q-94 27 -182 -6','#841c2d','#ffb078',1.6)
   path('M-170 0 Q-39 12 16 -2 Q106 -9 166 -17 Q108 50 23 58 Q-85 57 -170 0',wash(4,23,134,'#ff967d','#c6374a','#610c2b','#360a1e'))
   path('M-171 -4 Q-90 21 10 4 Q95 -9 168 -16',null,'#350717',4)
   path('M-51 35 Q-10 46 36 31',null,'#ffc399',2)
   path('M-54 -104 Q-5 -73 18 -100 Q29 -111 45 -102',null,'#481225',5)
   c.beginPath();c.arc(-97,-88,61,-1.75,3.55);c.strokeStyle=gold;c.lineWidth=4;c.stroke()
   for(let j=0;j<7;j++)dot(-97+61*cos(j*.19+.92),-88+61*sin(j*.19+.92),j===3?7:4,gold)
 }else{
   if(!blue)c.scale(-1,1)
   c.rotate(.075)
   c.translate(-13,14)
   const blink=Math.pow(Math.max(0,cos(t*1.35+.9)),110)
   const lift=1-.99*blink
   path('M-180 -76 Q-110 -158 18 -113 Q62 -99 119 -78 Q119 -56 72 -72 Q-83 -133 -180 -76','#0a0711')
   path('M-156 -50 Q-40 -117 97 -45',null,blue?'#accfff87':'#ffc8869c',2)
   c.save()
   c.scale(1,lift)
   const outline='M-154 -21 Q-26 -95 106 17 Q-22 89 -154 -21'
   const eye=path(outline,wash(7,14,142,'#fff8d8',blue?'#93acbc':'#e1b597','#503a3c'))
   c.save();c.clip(eye)
   const x=11+12*sin(.92*t)-drift*9
   dot(x,-3,54,'#100a10')
   dot(x,-3,50,wash(x,9,52,'#211211','#b76924','#553021','#120c0b'))
   for(let i=0;i<117;i++){
     const a=i*2.4
     c.beginPath();c.moveTo(x+cos(a)*26,sin(a)*26-3);c.lineTo(x+cos(a)*(38+7*sin(i)),sin(a)*44-3)
     c.strokeStyle=i%3?'#ffcf7538':'#19091577';c.lineWidth=1.2;c.stroke()
   }
   dot(x,-3,27,'#060308')
   dot(x+12,-10,23,wash(x+12,-10,23,'#ffc14b','#ff883300'))
   path('M'+(x+10)+' -29 q14 24 1 27 q-8 -3 -1 -27','#fff4b1')
   dot(x-17,11,3,'#ffe0af')
   c.restore()
   path('M-190 -51 Q-155 -22 -126 -34 Q-16 -94 106 17 Q-20 -73 -142 -15 Z','#080511')
   path('M-155 -21 Q-22 89 106 17',null,'#180d16',4)
   path('M-102 21 Q-18 75 83 38',null,gold,1.6)
   if(!blue)for(let i=0;i<14;i++){
     const xx=-140+i*9,yy=-25-i*1.5
     path('M'+xx+' '+yy+' q-24 -4 -33 -25',null,'#100713',2)
   }
   c.restore()
   if(blue)path('M141 -200 L151 -100 Q170 -41 185 -100 L192 -199 L183 -95 Q167 -30 146 -95Z',gold,gold,4)
   else{
     dot(162,-97,19,gold);dot(162,-97,16,'#950e27')
     for(let i=0;i<8;i++)dot(162,-126-i*10,3.5,gold)
   }
   path('M-167 7 Q-97 104 43 71',null,blue?'#67aece6b':'#fdb47555',1.7)
 }
 c.restore()
}

// Render only a small patch around the pointer. A moving normal field bends
// the light at the rim and gives the lens an asymmetric trailing edge.
function waterLens(T,source){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:false,premultipliedAlpha:false})
 renderer.setSize(512,512,false)
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,2)
 camera.position.z=1
 const art=new T.CanvasTexture(source)
 art.generateMipmaps=false
 art.minFilter=T.LinearFilter
 const uniforms={art:{value:art},time:{value:0},velocity:{value:new T.Vector2()},amount:{value:0}}
 const material=new T.ShaderMaterial({uniforms,transparent:true,depthTest:false,
   vertexShader:`varying vec2 v;
   void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
   fragmentShader:`varying vec2 v;
   uniform sampler2D art;
   uniform vec2 velocity;
   uniform float amount,time;
   void main(){
     vec2 p=(v-.5)*2.;
     float a=atan(p.y,p.x);
     float wave=.043*sin(3.*a+time*2.)+.022*sin(6.*a-time*2.65)+.017*cos(9.*a+time);
     wave+=.066*pow(max(0.,sin(a+.13*sin(time*4.))),14.)*sin(time*3.);
     float trail=max(0.,-dot(normalize(p+.001),velocity));
     float radius=.715+wave+trail*trail*.14;
     float dist=length(p)/radius;
     float d=dist;
     // Small beads travel along the boundary, then merge with the lens.
     for(int i=0;i<5;i++){
       float n=float(i),theta=n*2.39+time*.46;
       vec2 q=vec2(cos(theta),sin(theta))*(.76+.14*sin(time*1.9+n));
       float e=1.+(length(p-q)-.026-.018*cos(n*3.+time))/.65;
       float h=max(.14-abs(d-e),0.)/.14;
       d=min(d,e)-.035*h*h;
     }
     if(d>1.14)discard;
     float edge=smoothstep(.63,1.,dist);
     float ripple=.017*sin(27.*dist-time*5.+2.*sin(4.*a+time));
     vec2 uv=.5+p*(.49-edge*.12+ripple*edge);
     uv+=.012*vec2(sin(time+p.y*8.),cos(p.x*9.+time))*dist;
     vec3 color=texture2D(art,uv).rgb;
     color.r=mix(color.r,texture2D(art,uv+.01*p).r,edge);
     color.b=mix(color.b,texture2D(art,uv-.012*p).b,edge);
     float glint=pow(abs(cos(a+.7+.27*sin(3.*a+time))),8.);
     float spec=exp(-abs(d-.979)*78.)*(.47+glint*1.9);
     spec+=exp(-abs(d-.904)*39.)*glint*.72;
     float caustic=.82+.045*sin(5.*a-time*2.)+.024*sin(9.*a+time*3.);
     spec+=exp(-abs(d-caustic)*65.)*pow(.5+.5*sin(4.*a-time*3.),3.)*.8;
     vec3 light=mix(vec3(.44,.8,1.),vec3(1.,.78,.41),.5+.5*sin(a+time*.45));
     color*=1.-.57*smoothstep(.72,1.,d);
     color+=light*(spec+glint*.17*edge);
     float opacity=1.-smoothstep(.98,1.025,d);
     opacity+=.17*exp(-abs(d-1.05)*48.);
     gl_FragColor=vec4(color,clamp(opacity,0.,1.)*amount);
   }`})
 scene.add(new T.Mesh(new T.PlaneGeometry(2,2),material))
 return {canvas:renderer.domElement,draw(time,x,y,k){
   uniforms.time.value=time
   uniforms.amount.value=k
   uniforms.velocity.value.set(x,-y)
   art.needsUpdate=true
   renderer.render(scene,camera)
 }}
}
const target=el('reveal'), universe=el('universe')
const ink=document.createElement('canvas')
ink.width=ink.height=480
const brush=ink.getContext('2d')
ink.style.clipPath='circle(36% at center)'
universe.append(ink)
let lens,selection=0,raf=0,fadeTimer
if(!reduce)import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js').then(T=>{
 lens=waterLens(T,ink)
 ink.replaceWith(lens.canvas)
}).catch(()=>{}) // Circular canvas fallback when WebGL is unavailable.
let px=0,py=0,x=0,y=0,k=0,zone=0,last=0
let wakeTime=0
function wake(cx,cy,speed){
 const bead=document.createElement('span')
 const radius=4+Math.min(12,speed*26)
 bead.className='wake'
 bead.style.cssText='left:'+cx+'px;top:'+cy+'px;width:'+radius+'px;height:'+radius+'px'
 universe.prepend(bead)
 const motion=bead.animate([
   {transform:'translate(-50%,-50%) scale(.35)',opacity:0},
   {transform:'translate(-50%,-70%) scale(1)',opacity:.65,offset:.23},
   {transform:'translate(-50%,-195%) scale(1.9)',opacity:0}
 ],{duration:570,easing:'ease-out'})
 motion.onfinish=()=>bead.remove()
}
function draw(now){
 raf=0
 const t=reduce?0:now/1000
 const dt=Math.min(48,now-last)
 last=now
 const follow=reduce?1:1-Math.exp(-dt/39)
 const w=universe.clientWidth,h=universe.clientHeight
 const size=Math.min(w*.48,h*.52,435)
 const dx=(px-x)/size,dy=(py-y)/size
 const speed=Math.hypot(dx,dy)
 if(!reduce&&state.hover&&k>.55&&speed>.045&&now-wakeTime>50){
   const lag=.32*size*k/speed
   wake(x-dx*lag,y-dy*lag,speed)
   wakeTime=now
 }
 x+=(px-x)*follow;y+=(py-y)*follow
 const next=px<w*.35?0:px<w*.65?1:py<h*.66?2:3
 const desired=state.hover&&zone===next?1:0
 k=reduce?Number(state.hover):k+(desired-k)*(1-Math.exp(-dt/(desired?115:52)))
 if(zone!==next&&(k<.09||reduce))zone=next
 const canvas=lens?.canvas||ink
 canvas.style.width=canvas.style.height=size+'px'
 canvas.style.transform='translate3d('+(x-size/2)+'px,'+(y-size/2)+'px,0) scale('+(.48+.52*k)+')'
 canvas.style.opacity=lens?1:k
 paintDetail(brush,zone,t,px/w-.5,k)
 if(lens)lens.draw(t,Math.tanh(dx*3),Math.tanh(dy*3),k)
 if(!reduce&&(state.hover||k>.005))raf=requestAnimationFrame(draw)
 else if(!state.hover){k=0;canvas.style.opacity=0}
}
function reveal(on){
 if(!on&&!state.hover)return
 if(!on)universe.querySelectorAll('.wake').forEach(bead=>bead.remove())
 state.hover=on
 target.setAttribute('aria-pressed',on)
 if(!raf)raf=requestAnimationFrame(draw)
}
function explore(cx,cy){
 const rect=universe.getBoundingClientRect()
 px=cx-rect.left;py=cy-rect.top
 if(k<.01){x=px;y=py;zone=x<rect.width*.35?0:x<rect.width*.65?1:y<rect.height*.66?2:3}
 clearTimeout(fadeTimer)
 reveal(true)
 fadeTimer=setTimeout(()=>reveal(false),2500)
}
target.onpointermove=e=>{if(e.pointerType!=='touch'||e.buttons)explore(e.clientX,e.clientY)}
target.onpointerdown=e=>explore(e.clientX,e.clientY)
target.onpointerup=e=>{if(e.pointerType==='touch')fadeTimer=setTimeout(()=>reveal(false),1350)}
target.onpointerleave=e=>{if(e.pointerType!=='touch')reveal(false)}
target.onpointercancel=target.onblur=()=>reveal(false)
window.addEventListener('blur',()=>reveal(false))
window.addEventListener('resize',()=>reveal(false))
function visit(i){
 const b=universe.getBoundingClientRect()
 selection=(i+4)%4
 explore(b.left+b.width*[.23,.5,.78,.78][selection],b.top+b.height*(selection===3?.76:.56))
 clearTimeout(fadeTimer)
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
 const p=state.progress=4*clamp(scrollY/max())
 const a=fade(p),b=fade(p-1),index=Math.round(p)
 const c=fade((p-2-.23)*1.44),d=fade((p-3-.18)*1.56)
 const visibility=[1-a,a*(1-b),b*(1-c),c*(1-d),d]
 state.crossing=clamp((p-2.34)/1.4)
 state.arrival=d
 stage.classList.toggle('later',index>=3)
 el('palace').querySelector('.caption').style.opacity=clamp((p-2.78)*5)*clamp((3.31-p)*5)
 el('birth').classList.toggle('arrived',p>3.6)
 el('birth').querySelector('.caption').style.opacity=clamp((p-3.59)*3.8)
 panels.forEach((panel,i)=>{
   panel.style.opacity=visibility[i]
   panel.style.visibility=visibility[i]?'visible':'hidden'
   panel.setAttribute('aria-hidden',i!==index)
 })
 if(!reduce){
   panels[0].style.transform='none'
   panels[1].style.transform='scale('+(1+.09*(1-a)+.52*b)+')'
   const push=clamp((p-2.02)*1.26)
   panels[2].style.transformOrigin='63% 25%'
   panels[2].style.transform='scale('+(1+.13*(1-b)+1.62*push*push)+')'
   el('palace').querySelector('img').style.transform='scale('+(1+state.crossing*1.5)+')'
   el('birth').querySelector('img').style.transform='scale('+(1+.075*clamp((p-3.42)*1.72))+')'
 }
 el('river').style.strokeDashoffset=1-clamp((p-.58)*2)
 stage.classList.toggle('opening',index===0)
 el('reveal').hidden=index!==0
 el('next').setAttribute('aria-label',['Scroll to begin','Enter Ayodhya','The Royal Palace','The Birth of Rama','Return to opening'][index])
 if(index)reveal(false)
}
addEventListener('scroll',sync,{passive:true})
addEventListener('resize',sync)
sync()
const menu=document.querySelector('dialog')
function go(i){
 if(menu.open) menu.close()
 const target=max()*i/4
 if(smooth?.scrollTo) smooth.scrollTo(target,{duration:1.65})
 else window.scrollTo({top:target,behavior:reduce?'instant':'smooth'})
}
el('home').onclick=()=>go(0)
el('next').onclick=()=>go((Math.round(state.progress)+1)%5)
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
