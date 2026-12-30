const el=id=>document.getElementById(id)
const stage=el('stage'), panels=['intro','folio','city','palace','birth','ashram','mithila','exile','lanka','search','meeting'].map(el)
const end=panels.length-1
const labels=['Scroll to begin','Enter Ayodhya','The Royal Palace','The Birth of Rama','The First Arrow','Mithila','Into the Forest','The Abduction','Rama’s Vow','The chamber','Return to opening']
const duelAnimations=[]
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
    const motion=trace.nextElementSibling.animate([
      {...frames[0],offset:0},...frames,{...frames.at(-1),offset:1}
    ],{duration:7000,iterations:Infinity})
    motion.pause()
  }
  for(const track of document.querySelector('.duel').getAnimations({subtree:true})){
    track.pause()
    duelAnimations.push(track)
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
     vec3 light=mix(vec3(.44,.8,1.),vec3(.37,.63,1.),.5+.5*sin(a+time*.45));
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
let lens,selection=0,raf=0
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
 if(scrollY>0&&!reduce)return
 const rect=universe.getBoundingClientRect()
 px=cx-rect.left;py=cy-rect.top
 if(k<.01){x=px;y=py;zone=x<rect.width*.35?0:x<rect.width*.65?1:y<rect.height*.66?2:3}
 reveal(true)
}
target.onpointermove=e=>{if(e.pointerType!=='touch'||e.buttons)explore(e.clientX,e.clientY)}
target.onpointerdown=e=>explore(e.clientX,e.clientY)
target.onpointerup=e=>{if(e.pointerType==='touch')reveal(false)}
target.onpointerleave=e=>{if(e.pointerType!=='touch')reveal(false)}
target.onpointercancel=target.onblur=()=>reveal(false)
window.addEventListener('blur',()=>reveal(false))
window.addEventListener('resize',()=>reveal(false))
function visit(i){
 const b=universe.getBoundingClientRect()
 selection=(i+4)%4
 explore(b.left+b.width*[.23,.5,.78,.78][selection],b.top+b.height*(selection===3?.76:.56))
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
// Extra scroll ranges hold the chapter while the camera changes shots.
// Chapter links and native scroll both use this same distance map.
const openingSpan=reduce?0:.74
const holds=[0,0,0,0,0,0,reduce?0:1,reduce?1:3.5,3.85,1.24,reduce?1:2.82]
const stops=panels.map((_,i)=>i+(i?openingSpan:0)+holds.slice(0,i).reduce((sum,x)=>sum+x,0))
const distance=stops[end]+holds[end]
const cues={
 7:reduce?[[1,'Turn the page']]:[[.41,'Sunrise'],[.68,'Sunset'],[1,'Moonrise']],
 8:[[.35,'Jatayu'],[.57,'The fall'],[.93,'Lanka']],
 9:[[1,'The pursuit']],
 10:reduce?[[1,'Hanuman']]:[[.35,'The guardian'],[.62,'The gada'],[1,'Hanuman']]
}
document.querySelector('main').style.height=(100+145*distance)+'svh'
const ease=(x,a,b)=>{const q=clamp((x-a)/(b-a));return q*q*(3-2*q)}
const verseSets=[...document.querySelectorAll('.verses')].map(node=>[...node.children])
function narrate(lines,weights){
 lines.forEach((line,i)=>{
   const weight=weights[i]
   line.style.opacity=weight
   line.setAttribute('aria-hidden',weight<.5)
   if(!reduce)line.style.transform='translateY('+((1-weight)*10)+'px)'
 })
}
function marriage(u){
 if(!reduce)el('silk').style.transform='scale('+(1.24-.24*u)+')'
}

// Paint in the artboard's coordinates, before object-fit crops the view.
function atmosphere(id,paint){
 const photo=el(id),layer=document.createElement('canvas')
 layer.className='motion'
 layer.width=1672;layer.height=941
 layer.setAttribute('aria-hidden','true')
 const c=layer.getContext('2d')
 return t=>{
   if(!photo.naturalWidth)return
   if(!layer.isConnected)photo.after(layer)
   layer.style.transform=photo.style.transform
   layer.style.opacity=photo.style.opacity
   c.drawImage(photo,0,0,1672,941)
   c.save();paint(c,photo,t);c.restore()
 }
}
function halo(c,x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,color);g.addColorStop(1,'transparent')
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
}
const hearth=atmosphere('silk',(c,img,t)=>{
 const flicker=Math.sin(11*t)+.6*Math.sin(17*t)+.4*Math.sin(26*t)
 // Each ribbon rises independently, remaining anchored at the brazier.
 for(const [x,w,s] of [[746,129,1],[875,223,3]]){
   for(let y=0;y<228;y+=2){
     const h=1-y/228
     const dx=h*(16*Math.sin(y*.036+t*8+s)+9*Math.sin(y*.087+t*13)+12*Math.sin(t*5+s))
     const dy=h*(18*flicker+13*Math.sin(t*6+y*.025+s))
     c.drawImage(img,x+dx,Math.max(0,y+dy),w,2.5,x,y,w,2)
   }
 }
 c.globalCompositeOperation='lighter'
 c.globalAlpha=.22+.055*flicker
 halo(c,927,217,458,'#ff7a0a')
 halo(c,924,490,310,'#ff650d')
 for(let i=1;i<=38;i++){
   const q=(i*.618+t*(.41+.21*Math.sin(i)))%1
   const x=924+110*Math.sin(43*i)+q*30*Math.cos(t*4+i),y=229-265*q
   c.globalAlpha=Math.sin(Math.PI*q)*.76
   halo(c,x,y,7,'#ff7300')
   c.fillStyle='#ffeeb0';c.fillRect(x,y,1.8,3.6)
 }
})
const pathLight=atmosphere('valley',(c,img,t)=>{
 const u=state.day||0,night=ease(u,.49,.76),rise=ease(u,0,.22),moon=ease(u,.66,.98)
 // Let the wind catch robes and the edge of Sita's veil, keeping feet planted.
 for(const [x,w,y] of [[951,140,440],[1090,115,432],[1207,116,434]]){
   for(let j=0;j<310;j+=3){
     const sway=Math.sin(Math.PI*j/310)*(2*Math.sin(2*t+x+j*.012)+3*Math.sin(u*10+x))
     c.drawImage(img,x+sway,y+j,w,3,x,y+j,w,3)
   }
 }
 c.globalCompositeOperation='multiply'
 c.fillStyle='rgba(255,122,65,'+(.6*Math.sin(Math.PI*ease(u,.34,.73)))+')'
 c.fillRect(0,0,1672,941)
 const dusk=Math.max(.65*(1-rise),night)
 c.fillStyle='rgba(24,58,101,'+dusk+')';c.fillRect(0,0,1672,941)
 c.globalCompositeOperation='source-over'
 c.fillStyle='rgba(6,18,41,'+(.22*dusk)+')';c.fillRect(0,0,1672,941)
 c.globalCompositeOperation='lighter'
 const sx=650+540*u,sy=196-108*Math.sin(Math.PI*Math.min(1,u/.59))
 c.globalAlpha=rise*(1-ease(u,.46,.59))
 halo(c,sx,sy,270,'#ff8f39');halo(c,sx,sy,92,'#ffd283')
 c.fillStyle='#fff9db';c.beginPath();c.arc(sx,sy,21,0,7);c.fill()
 const mx=1000-110*moon,my=174-88*moon
 c.globalAlpha=moon
 halo(c,mx,my,196,'#648dc5');halo(c,mx,my,64,'#aaccef')
 c.fillStyle='#e5effe';c.beginPath();c.arc(mx,my,24,0,7);c.fill()
 for(let i=1;i<115;i++){
   const x=457+(i*193.74)%1070+26*Math.sin(t*.49+i),y=545+233*Math.sin(i*48)+34*Math.cos(i+t*.67)
   c.globalAlpha=night*Math.pow(.5+.5*Math.sin(i*32+t*(1.1+i%4*.28)),3)
   halo(c,x,y,9+i%13,'#b8e760')
   c.fillStyle='#fff9b2';c.beginPath();c.arc(x,y,1+i%3*.61,0,7);c.fill()
 }
})
function lightFrame(ms){
 const p=state.progress
 if(p>5&&p<6.52)hearth(ms/1000)
 if(p>=6.52&&p<8)pathLight(ms/1000)
 requestAnimationFrame(lightFrame)
}
if(!reduce)requestAnimationFrame(lightFrame)
function exile(u){
 const blend=reduce?Number(u>.5):ease(u,.08,.31)
 state.day=clamp((u-.27)/.73)
 el('valley').style.opacity=blend
 el('exilebook').style.opacity=1-ease(blend,.8,1)
 if(!reduce){
   el('exilebook').style.transform='scale('+(1+.65*ease(u,0,.32))+')'
   el('valley').style.transform='scale('+(1.21-.21*ease(u,.23,.7)+.09*ease(u,.7,1))+')'
 }
}
function meeting(u){
 const hero=reduce?Number(u>.26):ease(u,.18,.34)
 const orbit=reduce?0:ease(u,.36,.47)*(1-ease(u,.83,.96))
 const backdrop=el('guardian')
 el('shadow').style.opacity=1-hero
 backdrop.style.opacity=hero
 el('orbit').style.opacity=orbit
 state.orbit=orbit
 state.angle=clamp((u-.4)/.5)
 if(!reduce){
   el('shadow').style.transform='scale('+(1+.45*ease(u,0,.35))+')'
   backdrop.style.transform='scale('+(1+.35*ease(u,.2,.45)-.35*ease(u,.84,1))+')'
 }
 const label=el('meeting').querySelector('h2')
 const title=u<.27?'A Shadow':'Hanuman'
 if(label.textContent!==title)label.textContent=title
 narrate(verseSets[2],[1-hero,hero])
}
function crossing(u){
 const cut=(a,b)=>reduce?Number(u>(a+b)/2):ease(u,a,b)
 const attack=cut(.205,.285), fall=cut(.435,.51), coast=cut(.628,.69)
 const push=cut(.045,.286), impact=cut(.27,.446), descent=cut(.47,.68)
 el('gaze').style.opacity=1-ease(attack,.84,1)
 el('clash').style.opacity=attack*(1-ease(fall,.84,1))
 el('fallen').style.opacity=fall*(1-ease(coast,.84,1))
 el('arrival').style.opacity=coast
 state.cloud=cut(.645,.93)
 state.shot=u
 if(!reduce){
   el('gaze').style.transform=`scale(${1+4.4*push*push})`
   el('clash').style.transform=`scale(${1.32-.29*impact}) rotate(${-5+5*impact}deg)`
   el('fallen').style.transform=`scale(${1.17-.17*descent})`
   el('island').style.transform=`scale(${1.15-.15*state.cloud})`
 }
 narrate(verseSets[0],[1-attack,attack-fall,fall-coast,cut(.76,.88)])
 const title=el('lanka').querySelector('h2')
 const name=u>.73?'Lanka':'The Abduction'
 if(title.textContent!==name)title.textContent=name
}
function forest(u){
 const reveal=reduce?Number(u>.51):ease(u,.37,.67)
 el('leaves').style.opacity=1-ease(reveal,.84,1)
 el('vow').style.opacity=reveal
 el('wind').style.opacity=reveal
 if(!reduce){
   const enter=ease(u,.07,.68)
   el('leaves').style.transform=`scale(${1+enter*1.45}) rotate(${enter*3}deg)`
   el('vow').style.transform=`scale(${1+.23*ease(u,.46,1)})`
   el('wind').style.transform='translateX('+(-22*u)+'%)'
 }
 narrate(verseSets[1],[1-reveal,reveal])
}
function scrollDuel(raw){
 const amount=clamp(raw/openingSpan)
 if(raw>0)reveal(false)
 el('intro').classList.toggle('resting',raw===0)
 const time=7000*(.13+amount*.65)
 for(const animation of duelAnimations)animation.currentTime=time
 el('intro').style.setProperty('--light',fade(amount*1.65))
}
function sync(){
 const raw=distance*clamp(scrollY/Math.max(1,max()))
 const progress=i=>holds[i]?clamp((raw-stops[i])/holds[i]):1
 const p=state.progress=clamp((Math.max(0,raw-openingSpan)-holds.reduce((n,h,i)=>n+h*progress(i),0))/end)*end
 if(!reduce&&p<1)scrollDuel(raw)
 if(p>5.1&&p<6.9)marriage(progress(6))
 if(p>6.1&&p<7.9)exile(progress(7))
 if(p>7.1&&p<8.9)crossing(progress(8))
 if(p>8.1&&p<9.9)forest(progress(9))
 if(p>9.1)meeting(progress(10))
 state.turn=clamp((p-(p<8?6.5:8.5))/.47)
 const a=fade(p),b=fade(p-1),index=Math.round(p)
 const c=fade((p-2-.23)*1.44),d=fade((p-3-.18)*1.56)
 const visibility=[1-a,a*(1-b),b*(1-c),c*(1-d),d*(1-fade(p-4))]
 for(let i=5;i<=end;i++){
   const panel=panels[i],local=p-i
   const alpha=fade(local+1)*(1-fade(local))
   visibility.push((i===6||i===8)?alpha*(1-ease(local,.29,.5)):(i===7||i===9)?alpha*ease(local,-.5,-.32):alpha)
   panel.classList.toggle("arrived",Math.abs(local)<.5)
   panel.querySelector(".caption").style.opacity=clamp((.48-Math.abs(local))*6)
   if(alpha&&!reduce&&i<6)panel.querySelector(".vista").style.transform=`scale(${1.055+.063*local})`
 }
 if(visibility[5])startLesson()
 state.crossing=clamp((p-2.34)/1.4)
 state.arrival=d
 stage.classList.toggle('later',index>=3)
 el('palace').querySelector('.caption').style.opacity=clamp((p-2.78)*5)*clamp((3.31-p)*5)
 el('birth').classList.toggle('arrived',p>3.6)
 el('birth').querySelector('.caption').style.opacity=clamp((p-3.59)*3.8)*clamp((4.48-p)*6)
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
 const beat=cues[index]?.find(([q])=>q*holds[index]>raw-stops[index]+.09)
 state.nextBeat=beat?stops[index]+beat[0]*holds[index]:undefined
 el('next').setAttribute('aria-label',beat?.[1]||labels[index])
 if(index)reveal(false)
}
addEventListener('scroll',sync,{passive:true})
addEventListener('resize',sync)
const menu=document.querySelector('dialog')
function go(i,at=stops[i]){
 if(menu.open) menu.close()
 const target=max()*at/distance
 if(smooth?.scrollTo) smooth.scrollTo(target,{duration:1.65})
 else window.scrollTo({top:target,behavior:reduce?'instant':'smooth'})
}
el('home').onclick=()=>go(0)
el('next').onclick=()=>go((Math.round(state.progress)+1)%panels.length,state.nextBeat)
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

// The figure is registered in portrait pixels. Shoulder, wrist and nock
// share this space so the string stays attached throughout the draw.
const prince=new Image()
prince.src='art/prince.png'
const lesson=el('ashram').querySelector('canvas').getContext('2d')
let playing=false
function startLesson(){
 if(playing)return
 playing=true
 const began=performance.now()
 function frame(now){
   if(Math.abs(state.progress-5)>.83){playing=false;return}
   if(prince.naturalWidth){
     drawLesson(reduce?3.1:((now-began)/1000)%7)
     if(reduce){playing=false;return}
   }
   requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}
function drawLesson(t){
 const c=lesson
 const phase=(a,b)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
 const lift=phase(.25,1.96)-phase(4.56,6.55)
 const pull=phase(1.3,3)-phase(3.76,3.85)
 const recoil=phase(3.76,3.93)-phase(4.3,5.42)
 const flex=pull+.036*Math.sin(68*(t-3.85))*Math.exp(-11*Math.max(0,t-3.85))*Number(t>3.85)
 const rise=5*Math.sin(t*2.5)-9*lift
 const gripX=975+144*lift, gripY=603-294*lift+rise+22*recoil
 const tipX=gripX-136-flex*174,span=661-flex*72
 const nock=tipX-245*pull
 const handX=gripX-136-419*(phase(1.3,3)-phase(4.72,6.42))-78*recoil
 const handY=gripY-37+108*(phase(4.8,5.48)-phase(5.55,6.44))
 c.clearRect(0,0,1672,941)
 c.save()
 c.translate(577,322)
 c.scale(.28,.28)
 c.lineCap='round'
 const shape=(d,fill,stroke,width=1)=>{
   const path=new Path2D(d)
   if(fill){c.fillStyle=fill;c.fill(path)}
   if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke(path)}
 }
 const oval=(x,y,w,h,color)=>{
   c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=color;c.fill()
 }
 // Rounded tapered limbs. Light falls on the upper edge.
 function arm(x,y,u,v,r,s,band){
   c.save();c.translate(x,y);c.rotate(Math.atan2(v-y,u-x))
   const d=Math.hypot(v-y,u-x),g=c.createLinearGradient(0,-r,0,r)
   ;['#ffb850','#884015','#4d200b','#2e1006','#210d05'].forEach((color,i)=>g.addColorStop([0,.08,.37,.71,1][i],color))
   shape(`M0 ${-r} Q${d*.44} ${-r-4} ${d} ${-s} A${s} ${s} 0 0 1 ${d} ${s} Q${d*.45} ${r+7} 0 ${r} A${r} ${r} 0 0 1 0 ${-r}`,g)
   if(band){
     const a=d*.7,w=r*.3+s*.7
     for(const offset of [-8,0,8])shape(`M${a+offset} ${-w} q13 ${w} 0 ${2*w}`,null,offset?'#693005':'#c58127',7)
   }
   c.restore()
 }
 oval(475,1510,557,39,'#17080390')
 oval(475,1508,525,18,'#0d0503b8')
 // Far arm behind the sash.
 const jointX=(gripX+603)/2, jointY=(gripY+370)/2+72-55*lift
 arm(598,371+rise,jointX,jointY,54,37,true)
 arm(jointX,jointY,gripX,gripY,39,24,true)
 c.save()
 c.translate(0,1510)
 c.scale(1,1-rise/1510)
 c.translate(0,-1510)
 c.clip(new Path2D('M330 0H630V275L690 343L610 461L604 552L634 632L712 794L748 995L806 1178L869 1397L1024 1490V1536H783L753 1382L552 1180L445 1151L186 1392L160 1536H0V1470L95 1390L172 1100L273 871L349 682L375 576L346 465L302 370L350 325L407 310L337 307Z'))
 c.drawImage(prince,0,0,1024,1536)
 c.restore()
 // Bow limbs bend under tension and ring briefly after release.
 for(const dir of [-1,1]){
   const end=gripY+dir*span
   shape(`M${gripX} ${gripY} C${gripX+36} ${gripY+dir*356} ${tipX-40} ${end-dir*107} ${tipX} ${end} l-8 ${dir*21} Q${tipX-51} ${end-dir*62} ${gripX-130} ${gripY+dir*409} Q${gripX-5} ${gripY+dir*205} ${gripX-24} ${gripY}Z`,'#381509','#ffc86b',3)
   shape(`M${tipX} ${end} L${nock} ${gripY-37}`,null,'#49280e',3)
   oval(tipX,end,10,13,'#a8641d')
 }
 oval(gripX-7,gripY,35,47,'#481b07')
 for(let i=-2;i<2;i++)arm(gripX-8,gripY+i*18,gripX+17,gripY+i*18+2,11,8,false)
 // Project the pulling elbow back as the hand reaches the cheek.
 const elbowX=548-402*(phase(1.18,3)-phase(4.35,6.5))-38*recoil
 const elbowY=635-314*lift+100*(1-phase(1.18,3))*lift+rise
 arm(363,379+rise,elbowX,elbowY,57,36,true)
 arm(elbowX,elbowY,handX-28,handY,38,26,true)
 oval(handX-13,handY,44,31,'#50200b')
 if(t<4.35||t>6.1){
   c.save()
   c.globalAlpha=t>6?phase(6.1,6.7):1
   const flight=Math.max(0,t-3.85)
   c.translate(nock+6800*flight,gripY-37+220*flight*flight)
   shape('M0 0H710',null,'#361b08',8)
   shape('M744 0L690 -14L699 0L690 14Z','#392211','#ffdba4',2)
   shape('M24 0L-4 -17H66L92 0L66 16H-4Z','#b16420','#ffcb75',2)
   c.restore()
 }
 c.restore()
}
if(!reduce){
 for(let i=0;i<26;i++){
   const leaf=document.createElement('i')
   leaf.style.cssText='left:'+(i*37%99)+'%;top:'+(i*67%97)+'%;animation-delay:-'+i*1.3+'s;animation-duration:'+(4+i%5)+'s'
   el('wind').append(leaf)
 }
 for(let i=0;i<16;i++){
   const petal=document.createElement('i')
   petal.style.cssText='left:'+(17+i*37%88)+'%;animation-delay:-'+i*2.47+'s;animation-duration:'+(7+i%6)+'s;opacity:'+(i%3+1)*.24
   el('mithila').querySelector('.vista').append(petal)
 }
}

// Start once all chapter controls have been bound.
sync()
