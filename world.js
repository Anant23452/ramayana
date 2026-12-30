import {vision} from './flight.js?v=south4'
import {makeTrail} from './trail.js'
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js'

export function start(state,stage){
 const renderer=new T.WebGLRenderer({canvas:document.getElementById('effects'),alpha:true,antialias:true})
 const camera=new T.PerspectiveCamera(38,1672/941,.1,50)
 camera.position.z=1/Math.tan(19*Math.PI/180)
 const world=new T.Scene()
 world.add(new T.HemisphereLight(0xffedd6,0x743008,1.7))
 const light=new T.PointLight(0xffb03a,4)
 light.position.set(0,-.27,.64)
 world.add(light)
 const resize=()=>{
   const w=stage.clientWidth,h=Math.min(stage.clientHeight,w/1.2)
   renderer.setSize(w,h,false)
   renderer.setPixelRatio(Math.min(1.5,devicePixelRatio))
   renderer.domElement.style.height=h+'px'
   renderer.domElement.style.margin='auto'
 }
 new ResizeObserver(resize).observe(stage)
 resize()
 const hall=document.getElementById('palace')
 const passage=palacePass()
 const sea=islandPass(), arrival=document.getElementById('arrival')
 const orbit=document.getElementById('orbit')
 const trail=document.getElementById('trail')
 const storm=document.getElementById('storm'),rays=document.getElementById('rays')
 let walk, mace, visionPass
 const frame=renderer.domElement
 const wings=[]
 for(let i=0;i<3;i++){
   const butterfly=new T.Group()
   world.add(butterfly)
   const shape=new T.Shape()
   shape.moveTo(0,0)
   shape.bezierCurveTo(.09,.13,.103,.015,.048,0)
   shape.bezierCurveTo(.074,-.051,.02,-.072,0,0)
   const g=new T.ShapeGeometry(shape)
   const pair=[-1,1].map(side=>{
     const wing=new T.Mesh(g,new T.MeshStandardMaterial({color:i===0?0xffbb48:0xffde92,side:T.DoubleSide,transparent:true}))
     wing.scale.x=side
     butterfly.add(wing)
     return wing
   })
   butterfly.scale.setScalar(.44+i*.09)
   wings.push({butterfly,pair})
 }
 let riverFrame
 const riverReady=buildAyodhya().then(frame=>{riverFrame=frame}).catch(console.warn)
 // Model a page as a flexible sheet turning around its binding.
 const sheet=new T.Mesh(new T.PlaneGeometry(2.45,1.31,96,16),new T.ShaderMaterial({
   side:T.DoubleSide,transparent:true,depthWrite:false,
   uniforms:{turn:{value:0},alpha:{value:0}},
   vertexShader:`varying vec2 st; varying float lit; uniform float turn;
   void main(){
     st=uv;
     float a=3.14*turn;
     float bend=sin(a)*(.94*uv.x+.21*uv.y);
     float r=uv.x*2.45;
     vec3 p=vec3(-1.06+r*cos(a-bend),position.y-.14*uv.x+.06,
       .46*r*sin(a-bend));
     p.x+=.36*position.y;
     lit=.58+.35*cos(a-2.*bend)+.18*sin(a);
     gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
   fragmentShader:`varying vec2 st; varying float lit; uniform float alpha;
   void main(){
     vec2 d=min(st,1.-st)*vec2(1.8,1.);
     float edge=min(d.x,d.y);
     float grain=fract(sin(dot(floor(st*950.),vec2(34.12,82.23)))*19487.);
     vec3 paper=vec3(.98,.73,.43)*(.91+.09*grain);
     if(abs(edge-.043)<.003||abs(edge-.081)<.003)paper=vec3(.65,.19,.06);
     if(abs(edge-.062)<.012)paper*=.82+.15*sin((st.x*1.8+st.y)*190.);
     gl_FragColor=vec4(paper*lit,alpha);
   }`
 }))
 world.add(sheet)
 stage.dataset.renderer='three'

 renderer.setAnimationLoop(ms=>{
   const t=ms*.001,p=state.progress
   const turn=p>6?state.turn:Math.min(1,Math.max(0,(p-.32)/.61))
   sheet.visible=turn>0&&turn<1
   sheet.material.uniforms.turn.value=turn
   sheet.material.uniforms.alpha.value=Math.sin(Math.PI*turn)**2
   wings.forEach(({butterfly,pair},i)=>{
     butterfly.position.set(.12+i*.42+.27*Math.cos(t*.57+i*3),.26*Math.sin(t*.81+i*5)+.24-i*.15,.25)
     butterfly.rotation.z=Math.cos(t*.7+i)
     pair.forEach((w,k)=>{
       w.rotation.y=(k?1:-1)*(.84+.69*Math.sin(28*t+i))
       w.material.opacity=Math.max(0,1-Math.abs(1-p)*1.7)*.9
     })
   })
   if(p>1.17&&p<2.82) riverFrame?.(t)
   const inside=p>2.34&&p<3.74
   if(p>5.5&&!walk)walk=makeTrail(T)
   const layer=p>=6.97&&p<7.84?trail:
     p>=7.84&&p<8.48?(state.shot>.62&&!state.burn?arrival:storm):
     p>=8.48?(state.orbit>0?orbit:rays):null
   if(layer){
     if(frame.parentNode!==layer)layer.append(frame)
     if(frame.width!==Math.floor(layer.clientWidth*renderer.getPixelRatio())||
        frame.height!==Math.floor(layer.clientHeight*renderer.getPixelRatio())){
       renderer.setSize(layer.clientWidth,layer.clientHeight,false)
     }
     frame.hidden=false
     if(layer===trail)walk(renderer,t,trail,state.trail||0)
     else if(layer===storm||layer===rays){
       visionPass??=vision(T)
       visionPass(renderer,t,layer,layer===rays?state.angle:state.shot||0,layer===rays,layer===storm?state.burn:0)
     }
     else if(layer===arrival)sea(renderer,t,layer,state.cloud)
     else{mace??=gadaPass(); mace(renderer,t,layer,state.angle)}
     return
   }
   if(inside&&frame.parentNode!==hall){
     hall.insertBefore(frame,hall.querySelector('.caption'))
     renderer.setSize(stage.clientWidth,stage.clientHeight,false)
   }else if(!inside&&frame.parentNode!==stage){
     stage.insertBefore(frame,document.getElementById('reveal'))
     resize()
   }
   frame.hidden=!inside&&!sheet.visible&&(p>=1.8||p<.18)
   if(inside)passage(renderer,t,state.crossing)
   else if(!frame.hidden)renderer.render(world,camera)
 })
 return riverReady
}
// Camera units match the 1672 x 941 artboard. The canvas follows the image
// through the chapter transition, including its portrait crop.
async function buildAyodhya(){
 const picture=document.querySelector('#city img')
 const backdrop=new Image()
 backdrop.src='./art/devotees.png'
 await backdrop.decode()
 const render=new T.WebGLRenderer({alpha:true,antialias:true})
 const canvas=render.domElement
 canvas.setAttribute('aria-hidden','true')
 canvas.id='ghats'
 const scene=new T.Scene()
 const camera=new T.OrthographicCamera(0,1672,941,0,1,3000)
 camera.position.z=1500
 const sunlight=new T.DirectionalLight(0xffcc83,3.6)
 sunlight.position.set(-5,3,-2)
 scene.add(sunlight,new T.HemisphereLight(0xffe3c5,0xa27353,1.1))
 const V=T.Vector3, sin=Math.sin,cos=Math.cos
 function group(parent,x=0,y=0,z=0){
   const g=new T.Group()
   g.position.set(x,y,z)
   parent.add(g)
   return g
 }
 const paints=new Map()
 function solid(parent,geometry,color,x=0,y=0,z=0){
   if(!paints.has(color))paints.set(color,new T.MeshStandardMaterial({color,side:T.DoubleSide}))
   const m=new T.Mesh(geometry,paints.get(color))
   parent.add(m)
   m.position.set(x,y,z)
   return m
 }
 const sphere=new T.SphereGeometry(1,12,10)
 function oval(parent,c,x,y,z,w,h,d){
   const m=solid(parent,sphere,c,x,y,z)
   m.scale.set(w,h,d)
   return m
 }
 const unit=new T.CylinderGeometry(.84,1,1,8)
 const up=new V(0,1,0)
 function join(m,a,b,r){
   const delta=new V().subVectors(b,a)
   m.position.lerpVectors(a,b,.5)
   m.scale.set(r,delta.length()+r*.45,r)
   m.quaternion.setFromUnitVectors(up,delta.normalize())
 }
 const span=(parent,c)=>solid(parent,unit,c)
 // Each banner is anchored at the hoist. Two travelling folds move out
 // towards the free end with a slower shared gust.
 const banners=[[1433,87,135,26],[1511,160,57,16],[1308,279,50,14],
 [1151,302,43,13],[1210,333,35,10],[730,330,39,12],[655,415,29,9],[799,421,24,8]]
 .map(([x,y,w,h],k)=>{
   const cloth=solid(scene,new T.PlaneGeometry(1,1,32,5),k%3===1?0xd14a1d:0xb9240d,x,941-y,20)
   const {position,uv}=cloth.geometry.attributes
   cloth.frustumCulled=false
   return t=>{
     const gust=.5+.5*sin(t*1.14+x*.003)
     for(let j=0;j<position.count;j++){
       const u=uv.getX(j),v=1-uv.getY(j),phase=10*u-t*5.4+k
       const wave=sin(phase)+.34*sin(phase*1.8+v)
       position.setXYZ(j,w*u*(.92+.065*gust)+h*v*u*.21,
        -h*v*(1-.79*u)-w*u*(.41-.24*gust)+h*u*.49*wave,h*u*.6*cos(phase+v*.5))
     }
     position.needsUpdate=true
     cloth.geometry.computeVertexNormals()
   }
 })
 // Hinged wings, with independent glide intervals and banking.
 const flock=Array.from({length:16},(_,i)=>{
   const body=group(scene)
   const dark=0x38271d
   oval(body,dark,0,0,0,3,1,1)
   const halves=[-1,1].map(s=>{
     const wing=group(body)
     const shape=new T.Shape()
     shape.moveTo(0,0);shape.quadraticCurveTo(4,5,12,2)
     shape.quadraticCurveTo(6,2,1,-1)
     solid(wing,new T.ShapeGeometry(shape),dark)
     wing.scale.x=s
     return wing
   })
   const n=i%8
   body.scale.setScalar(.48+(i*17%11)*.045)
   return t=>{
     const x=(t*(i<8?44:31)+655+n*42+(i>=8?890:0))%1870-90
     body.position.set(x,615+x*.104+sin(n*4)*29+sin(.67*t+i)*9+(i>=8?30:0),45)
     body.rotation.z=sin(i+t)*.18
     const beat=sin(10*t+i*4)*(.15+.85*Math.max(0,sin(t*1.4+i)))
     halves.forEach((w,j)=>w.rotation.z=(j?1:-1)*(.52*beat-.07))
   }
 })
 // Model the silhouette and fabric folds of each person in local units.
 const skin=0x65351e,hair=0x201413
 function person(parent,cloth,veil=false){
   const root=group(parent),torso=group(root,0,40)
   const head=group(torso,0,31)
   oval(head,skin,0,0,0,5,6.4,5.6)
   oval(head,veil?cloth:hair,0,3,-1,5.5,4.8,5.8)
   if(veil)oval(head,cloth,0,-4,-4,7,12,5)
   oval(torso,skin,0,23,0,3.7,6,4)
   const chest=new T.LatheGeometry([[7,-2],[7.1,5],[8.2,11],[10,17],[9.4,21],[4,24],[3.4,25]].map(([x,y])=>new T.Vector2(x,y)),18)
   solid(torso,chest,cloth).scale.z=.67
   oval(head,skin,0,-.3,5.2,1.25,1.45,1.3)
   for(let i=0;i<3;i++)oval(root,0xb28b54,0,40+i*1.25,0,8.1,1.6,6.7).rotation.z=.09*i
   const skirt=new T.CylinderGeometry(7.8,veil?12:9,36,32,6)
   const verts=skirt.attributes.position
   for(let j=0;j<verts.count;j++){
     const a=Math.atan2(verts.getZ(j),verts.getX(j))
     const f=1+.078*sin(10*a+verts.getY(j)*.087)
     verts.setX(j,verts.getX(j)*f)
     verts.setZ(j,verts.getZ(j)*f*.78)
   }
   skirt.computeVertexNormals()
   solid(root,skirt,cloth,0,24)
   oval(root,cloth,0,39,0,7.7,5.8,6.7)
   const sash=oval(torso,veil?0xe99b32:0x885126,0,12,5,1.3,16,1)
   sash.rotation.z=-.54
   const limbs=[-1,1].map(s=>({
     palm:oval(torso,skin,0,0,0,1.65,2.15,1.7),
     s,upper:span(torso,skin),lower:span(torso,skin),leg:span(root,skin),
     foot:oval(root,skin,0,0,0,3.2,1.5,2)
   }))
   function pose(t,walk,prayer,oar){
     const swing=sin(t)*walk
     torso.rotation.z=.035*sin(t*.5)+.10*prayer
     head.rotation.z=prayer*.35+.045*sin(t)
     for(const {s,upper,lower,leg,foot,palm} of limbs){
       const hand=oar?oar(s):
         new V(s*(10-9*prayer)-swing*9, -2+25*prayer,4+prayer*6)
       const shoulder=new V(s*8,21,0)
       const axis=hand.clone().sub(shoulder)
       const distance=axis.length()
       axis.normalize()
       const bend=new V(s*.48,-1,-.38)
       bend.addScaledVector(axis,-bend.dot(axis)).normalize()
       const elbow=shoulder.clone().lerp(hand,.5).addScaledVector(bend,Math.sqrt(Math.max(0,14**2-distance**2/4)))
       palm.position.copy(hand)
       join(upper,shoulder,elbow,2.55)
       join(lower,elbow,hand,1.92)
       foot.position.set(s*4+swing*6,1+Math.max(0,s*cos(t)*walk)*3,s*2)
       join(leg,new V(s*4,13,0),foot.position,2.5)
     }
   }
   return {root,pose,torso,head}
 }
 const colors=[0xb33118,0xffd895,0xf58116,0x812017,0xf5e0b9,0x345148]
 const devotees=[
 [1414,525,.61],[1150,632,.48],[1010,630,.33],[894,647,.27],
 [1320,555,.49],[941,637,.28],[1165,600,.43],[837,653,.21]
 ].map(([x,y,size],i)=>{
   const {root,pose}=person(scene,colors[i%6],i%3===0||i===17)
   const moving=i%4===1||i%4===3
   root.scale.setScalar(size)
   oval(root,0x482611,4,0,-3,13,1.3,3)
   return t=>{
     const phase=t*.36+i*3.8
     const dx=moving?size*19*sin(phase):0
     root.position.set(x+dx,941-y+dx*.11,60+y*.1)
     root.rotation.y=moving?.95*Math.tanh(5*cos(phase)):-.54
     pose(t*(moving?4:1.4)+i,moving?Math.abs(cos(phase)):0,moving?0:.68+.32*sin(t*1.25+i))
   }
 })

 const boat=group(scene)
 // Tapered clinker planking on transverse stations, keel to gunwale.
 function station(u,v,side){
   const flare=.43+.57*Math.sqrt(v)
   return new V(u*(65+9*v),-5+24*v+(8+7*v)*u**4,
       side*22*(1-u*u)*flare)
 }
 for(const side of [-1,1]){
   for(let n=0;n<7;n++){
     const plank=new T.PlaneGeometry(1,1,48,3)
     const {position,uv}=plank.attributes
     for(let j=0;j<position.count;j++){
       const p=station(uv.getX(j)*2-1,(n+uv.getY(j))/7,side)
       position.setXYZ(j,p.x,p.y,p.z+side*.52*uv.getY(j))
     }
     plank.computeVertexNormals()
     solid(boat,plank,[0x1b1712,0x32281c,0x382216,0x492e21,0x513221,0x2c211b,0x624123][n])
   }
   for(const v of [.63,1]){
     const rail=Array.from({length:49},(_,j)=>station(j/24-1,v,side))
     solid(boat,new T.TubeGeometry(new T.CatmullRomCurve3(rail),48,v===1?1.25:.53,6),v===1?0xad7945:0x1f1915)
   }
   const stem=span(boat,0x56311b)
   join(stem,new V(side*64,2,0),new V(side*75,37,0),2.2)
 }
 for(let i=-3;i<=3;i++){
   solid(boat,new T.BoxGeometry(8,2,38*(1-(i/4)**2)),0x583923,i*17,15,0)
 }
 boat.rotation.x=.139
 boat.rotation.y=-.22
 const rower=person(boat,0x58402a)
 rower.root.position.set(5,14,0)
 rower.root.rotation.y=1.07
 oval(rower.head,0x967247,0,3,0,6.1,2.5,6.6)
 oval(rower.head,hair,-1,6,-3,2.8,2.5,2.7)
 const pole=span(boat,0x40291b)
 const blade=span(boat,0x744328)
 // Render the live scene into a reflection texture before the water pass.
 const mirror=new T.WebGLRenderTarget(1024,576)
 const uniforms={clock:{value:0},vessel:{value:new V()},oar:{value:new V()},
   reflection:{value:mirror.texture},bank:{value:new T.Texture(backdrop)}}
 uniforms.bank.value.needsUpdate=true
 // A tessellated surface and moving short waves catch the rising sun.
 // The shore and fixed navigation are excluded from the water pass.
 const surface=new T.Mesh(new T.PlaneGeometry(1672,288,190,76),new T.ShaderMaterial({
   transparent:true,depthWrite:false,uniforms,
   vertexShader:`uniform float clock;varying vec2 p;
   void main(){
     vec3 q=position;
     float depth=1.-uv.y;
     q.z=depth*3.*sin(q.y*.23+clock*2.+q.x*.03);
     q.y+=q.z*.43;
     p=q.xy+vec2(836.,144.);
     gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
   }`,
   fragmentShader:`varying vec2 p;
   uniform float clock;uniform vec3 vessel,oar;
   uniform sampler2D reflection,bank;
   float ripple(vec2 a,float t){
     return sin(a.y*.82+t*2.2+sin(a.x*.089+t)+.85*sin(a.x*.034+a.y*.39-t))
     +.64*sin(a.y*1.41-t*1.9+sin(a.x*.15+a.y*.05+t*.5))
     +.43*sin(a.x*.25-a.y*.74+t*2.1);
   }
   void main(){
     float shore=275.-max(0.,p.x-770.)*.059;
     float depth=shore-p.y;
     float mask=smoothstep(0.,11.,depth);
     if(mask<=0.|| (p.x<258.&&p.y<86.) || (abs(p.x-836.)<12.&&p.y<116.))discard;
     vec2 a=vec2(p.x,360.*log(1.+depth*.005));
     float w=ripple(a,clock);
     float sun=exp(-pow(abs(p.x-685.+w*21.)/(50.+depth*.46),2.));
     float glitter=smoothstep(1.04,1.88,w);
     vec3 shade=mix(vec3(.025,.12,.134),vec3(.78,.44,.18),sun*.72);
     vec3 c=mix(shade,vec3(1.,.81,.45),glitter*(sun*.88+.12));
     float alpha=.32+.22*sin(w*2.)+.36*glitter;
     vec2 off=p-vessel.xy;
     float shoreY=shore+depth*.71+3.*w;
     vec3 bankColor=texture2D(bank,vec2(p.x+5.*w,shoreY)/vec2(1672.,941.)).rgb;
     c=mix(c,bankColor*vec3(.78,.72,.64),.61*smoothstep(830.,1140.,p.x)*exp(-depth*.008));
     float spread=clamp(-off.y*.06,0.,8.);
     vec2 reflected=vec2(p.x+w*(1.+spread),vessel.y-off.y*1.19+w*(1.+spread*.45));
     vec4 hull=texture2D(reflection,reflected/vec2(1672.,941.));
     float strength=hull.a*step(off.y,0.)*exp(-abs(off.y)*.014)*(1.-smoothstep(85.,112.,abs(off.x)));
     c=mix(c,sqrt(max(vec3(0.),hull.rgb))*.83,strength);
     alpha+=strength*.88;
     float ring=length((p-oar.xy)*vec2(.46,1.));
     float splash=exp(-abs(ring-oar.z*23.)*1.5)*(1.-oar.z);
     float wake=exp(-abs(abs(off.y+.9*w)-abs(off.x)*.094)*.78)*exp(-abs(off.x)/109.);
     float light=clamp(wake+splash,0.,1.);
     c=mix(c,vec3(1.,.88,.61),light*.84);
     gl_FragColor=vec4(c,mask*min(.98,alpha+light));
   }`
 }))
 surface.position.set(836,144,-30)
 scene.add(surface)
 // Keep cloud motion above the palace roof and clear of the tree canopy.
 const dawn=new T.Mesh(new T.PlaneGeometry(800,450),new T.ShaderMaterial({
   transparent:true,depthWrite:false,uniforms:{bank:uniforms.bank,time:{value:0}},
   vertexShader:`varying vec2 pixel;
    void main(){pixel=vec2(580.,0.)+vec2(uv.x,1.-uv.y)*vec2(800.,450.);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 pixel;uniform sampler2D bank;uniform float time;
    void main(){
      vec2 p=pixel;
      float clouds=1.-smoothstep(.34,1.,length((p-vec2(1070.,119.))/vec2(265.,56.)));
      float rise=1.-exp(-time*.12);
      vec2 sun=p-vec2(683.,350.);
      float disc=1.-smoothstep(27.,39.,abs(sun.x));
      disc*=1.-smoothstep(49.,58.,abs(sun.y));
      vec2 source=p+vec2(39.*sin(.115*time)*clouds,18.*rise*disc);
      vec3 col=texture2D(bank,vec2(source.x,941.-source.y)/vec2(1672.,941.)).rgb;
      sun.y+=18.*rise;
      float halo=exp(-dot(sun,sun)/6400.);
      float veil=sin(p.y*.17+sin(p.x*.029-time*.32)+time*.23);
      col+=vec3(1.,.68,.31)*halo*(.1+.045*veil+.045*sin(time*.8));
      gl_FragColor=vec4(col,max(max(disc,clouds),smoothstep(.03,.66,halo)));
    }`
 }))
 dawn.position.set(980,716,-31)
 scene.add(dawn)
 function size(){
   const w=picture.clientWidth,h=picture.clientHeight
   if(!w||!h)return
   render.setPixelRatio(Math.min(1.45,devicePixelRatio))
   render.setSize(w,h,false)
   Object.assign(canvas.style,{width:w+'px',height:h+'px',top:picture.offsetTop+'px',left:picture.offsetLeft+'px',margin:'0',pointerEvents:'none'})
 }
 new ResizeObserver(size).observe(picture)
 addEventListener('resize',size)
 picture.after(canvas)
 picture.src=backdrop.src
 picture.parentElement.classList.add('live')
 size()
 let elapsed=0,last=0,stroke=0,flow=0,vx=0,vy=0,boatX,boatY=234
 const steering={active:false,x:0,y:0,boost:0,at:0}
 function steer(event){
   const r=picture.getBoundingClientRect()
   if(!r.width||!r.height||picture.parentElement.getAttribute('aria-hidden')==='true')return
   const px=(event.clientX-r.left)*1672/r.width
   const py=(r.bottom-event.clientY)*941/r.height
   if(py<0||py>275-Math.max(0,px-770)*.059){
     steering.active=false
     return
   }
   const now=performance.now()
   const speed=Math.hypot(px-steering.x,py-steering.y)/Math.max(12,now-steering.at)
   if(steering.active)steering.boost=Math.min(1,Math.max(steering.boost,speed*.5))
   Object.assign(steering,{active:true,x:px,y:py,at:now})
 }
 window.addEventListener('pointermove',steer,{passive:true})
 window.addEventListener('pointerdown',steer,{passive:true})
 document.addEventListener('pointerleave',()=>{steering.active=false})
 return now=>{
   const dt=Math.min(.06,now-last)
   elapsed+=dt
   last=now
   const t=elapsed
   banners.forEach(update=>update(t))
   flock.forEach(update=>update(t))
   devotees.forEach(update=>update(t))
   const mobile=picture.offsetLeft<0
   if(performance.now()-steering.at>3800)steering.active=false
   steering.boost*=Math.exp(-1.16*dt)
   const idleX=mobile?1040+125*sin(.096*t):640+231*sin(.065*t)
   boatX??=idleX
   const tx=steering.active?Math.min(1570,Math.max(mobile?888:95,steering.x)):idleX
   const ty=steering.active?Math.min(243-Math.max(boatX,tx,770)*.022,Math.max(47,steering.y)):234-.027*(boatX-648)
   const limit=steering.active?175+235*steering.boost:74
   const response=1-Math.exp(-3.6*dt)
   vx+=(T.MathUtils.clamp((tx-boatX)*1.28,-limit,limit)-vx)*response
   vy+=(T.MathUtils.clamp((ty-boatY)*1.16,-limit*.43,limit*.43)-vy)*response
   boatX+=vx*dt
   boatY+=vy*dt
   const speed=Math.min(1.6,Math.hypot(vx,vy)*.004+steering.boost)
   stroke+=dt*(1.82+1.7*speed)
   flow+=dt*(1+2.2*speed)
   const x=boatX+.94*sin(stroke)
   const y=boatY+1.25*sin(t*2.14)
   boat.scale.setScalar(1+(234-y)*.0013)
   boat.rotation.y=-.22+.14*Math.tanh(vx/105)
   boat.position.set(x,y,180)
   boat.rotation.z=.018*sin(1.7*t)+.012*sin(stroke)
   boat.rotation.x=.139+.019*cos(stroke)
   const drive=sin(stroke),lift=Math.max(0,-cos(stroke))
   rower.torso.rotation.x=.12+.21*drive
   rower.torso.rotation.y=.17*drive
   rower.torso.position.y=38-.9*drive*drive
   const grip=new V(19+6*drive,67-3*drive+3*lift,9)
   const dir=new V(.48-.31*drive,-1,.25).normalize()
   const tip=grip.clone().addScaledVector(dir,(grip.y+4-13*lift)/-dir.y)
   join(pole,grip.clone().addScaledVector(dir,-18),tip,1.33)
   join(blade,tip.clone().addScaledVector(dir,-14),tip,2.8)
   rower.pose(stroke,0,0,side=>{
     const hand=grip.clone().addScaledVector(dir,side*6)
     return rower.torso.worldToLocal(boat.localToWorld(hand))
   })
   uniforms.clock.value=flow
   uniforms.vessel.value.set(x,y,0)
   const dip=boat.localToWorld(tip.clone())
   uniforms.oar.value.set(dip.x,dip.y,(stroke/(2*Math.PI)+.25)%1)
   dawn.material.uniforms.time.value=t
   dawn.visible=surface.visible=false
   render.setRenderTarget(mirror)
   render.render(scene,camera)
   render.setRenderTarget(null)
   dawn.visible=surface.visible=true
   render.render(scene,camera)
 }
}
// Reconstruct a perspective passage from the converging architecture.
// Project the artwork from the entry viewpoint, then dolly the camera
// through a floor, ceiling, side walls and distant doorway.
function palacePass(){
 const scene=new T.Scene()
 const camera=new T.PerspectiveCamera(54,1672/941,.01,75)
 const hall=document.getElementById('palace')
 const plate=hall.querySelector('img')
 const map=new T.Texture(plate)
 let ready=false
 plate.decode().then(()=>{map.needsUpdate=true;ready=true}).catch(()=>{})
 const stone=new T.ShaderMaterial({
   uniforms:{map:{value:map},time:{value:0}},side:T.DoubleSide,
   vertexShader:`varying vec3 initial;
   void main(){
     initial=position;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
   fragmentShader:`uniform sampler2D map;uniform float time;varying vec3 initial;
   // Wick positions and flame heights in the original perspective projection.
   vec3 nearestLamp(float x){
     if(x<836.){
       if(x<377.)return vec3(304.,750.,29.);
       if(x<513.)return vec3(451.,701.,17.);
       if(x<612.)return vec3(575.,673.,11.);
       if(x<670.)return vec3(649.,661.,9.);
       if(x<704.)return vec3(691.,653.,7.);
       return vec3(718.,648.,5.);
     }
     if(x>1296.)return vec3(1374.,754.,30.);
     if(x>1164.)return vec3(1219.,701.,17.);
     if(x>1064.)return vec3(1109.,682.,13.);
     if(x>996.)return vec3(1019.,665.,10.);
     if(x>961.)return vec3(974.,656.,8.);
     return vec3(949.,651.,6.);
   }
   void main(){
     vec2 coord=initial.xy/(-initial.z*vec2(1.8107,1.01905))+vec2(.5,.37);
     vec2 size=vec2(1672.,941.);
     vec2 p=vec2(coord.x,1.-coord.y)*size;
     vec3 lamp=nearestLamp(p.x);
     vec2 d=(p-lamp.xy)/lamp.z;
     float phase=time*7.+lamp.x;
     float flutter=sin(phase)+.48*sin(phase*2.37)+.31*sin(time*26.+lamp.y);
     float height=clamp(-d.y,0.,1.3);
     float wick=(1.-smoothstep(.26,.56,abs(d.x)))*(1.-smoothstep(1.,1.5,height));
     vec2 bend=vec2(.15*sin(phase*.73+height*2.)+.08*flutter,.16*flutter);
     coord+=bend*height*wick*lamp.z/size;
     vec3 color=texture2D(map,coord).rgb;
     vec2 flame=d+vec2(0.,.45);
     float warmth=exp(-1.45*dot(flame,flame));
     vec2 floorGlow=(d-vec2(0.,5.4))*vec2(3.,.39);
     warmth+=.45*exp(-dot(floorGlow,floorGlow));
     color+=vec3(1.,.47,.1)*warmth*(.26+.105*flutter);
     float ray=p.y-.48*p.x-40.+14.*sin(time*.36);
     float shaft=exp(-ray*ray/3800.)*smoothstep(260.,370.,p.x)*(1.-smoothstep(400.,1100.,p.x));
     float glow=exp(-length((p-vec2(835.,594.))*vec2(1.6,1.))*.012);
     color+=vec3(1.,.73,.37)*(shaft*(.12+.06*sin(time*.82+ray*.086))+glow*(.15+.11*sin(time*.59)));
     gl_FragColor=vec4(color,1.);
   }`
 })
 // Front and back rectangles are joined by four continuous surfaces.
 const room=new T.BufferGeometry()
 const corners=[]
 for(const z of [0.05,18]){
   for(const [x,y] of [[-.66,-.42],[.66,-.42],[.66,1.24],[-.66,1.24]])corners.push(x,y,-z)
 }
 room.setAttribute('position',new T.Float32BufferAttribute(corners,3))
 room.setIndex([0,1,5,0,5,4, 1,2,6,1,6,5, 2,3,7,2,7,6, 3,0,4,3,4,7, 4,5,6,4,6,7])
 scene.add(new T.Mesh(room,stone))
 const dust=new T.BufferGeometry()
 const motes=Array.from({length:500},()=>[Math.random()*1.26-.63,Math.random()*1.47-.35,-Math.random()*8])
 dust.setAttribute('position',new T.Float32BufferAttribute(motes.flat(),3))
 const particles=new T.Points(dust,new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{time:{value:0}},
  vertexShader:`uniform float time;varying float power;
  void main(){
    vec3 p=position;
    p.x+=.021*sin(time*.78+p.z*83.);
    p.y+=.042*cos(time*.69+p.x*57.);
    vec4 q=modelViewMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*q;
    gl_PointSize=clamp(3./-q.z,1.5,10.);
    power=(.28+.2*sin(p.z*32.+time))*smoothstep(.05,.32,-q.z);
  }`,
  fragmentShader:`varying float power;
  void main(){
    vec2 d=gl_PointCoord-.5;
    gl_FragColor=vec4(1.,.79,.42,power*exp(-14.*dot(d,d)));
  }`
 }))
 scene.add(particles)
 return (renderer,t,p)=>{
   if(!ready)return
   const aspect=hall.clientWidth/hall.clientHeight
   const span=Math.min(1,aspect/(1672/941))
   camera.setViewOffset(1672,941,836*(1-span),-122,1672*span,941)
   camera.position.set(.012*Math.sin(p*6.28),.009*Math.sin(p*12.56),-p*(.94+2.2*p))
   stone.uniforms.time.value=t
   particles.material.uniforms.time.value=t
   renderer.render(scene,camera)
 }
}

// The two cascades use positions on the original 1672 x 941 plate.
// Their flow stays locked to the cliffs when the camera pulls back.
function islandPass(){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,2)
 camera.position.z=1
 const plate=document.getElementById('island')
 const art=new T.Texture(plate)
 let ready=false
 plate.decode().then(()=>{art.needsUpdate=true;ready=true}).catch(()=>{})
 const uniforms={art:{value:art},time:{value:0},open:{value:0},aspect:{value:1}}
 const mat=new T.ShaderMaterial({uniforms,transparent:true,
  vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`varying vec2 st;
  uniform sampler2D art;
  uniform float time,open,aspect;
  float hash(vec2 v){
    vec3 a=fract(vec3(v.xyx)*vec3(.103,.113,.097));
    a+=dot(a,a.yzx+33.33);
    return fract((a.x+a.y)*a.z);
  }
  float noise(vec2 v){
    vec2 i=floor(v),w=fract(v);
    w=w*w*(3.-2.*w);
    return mix(mix(hash(i),hash(i+vec2(1,0)),w.x),
      mix(hash(i+vec2(0,1)),hash(i+1.),w.x),w.y);
  }
  float vapor(vec2 v){
    float n=0.;
    for(int j=0;j<5;j++){
      n+=noise(v)*exp2(-float(j)-1.);
      v=mat2(1.63,1.23,-1.23,1.63)*v+4.7;
    }
    return n;
  }
  float cascade(vec2 d,float height,float width,float drift){
    float k=d.y/height;
    if(k<-.1||k>1.36)return 0.;
    float x=d.x-drift*k*k;
    float edge=1.-smoothstep(.48,1.,abs(x)/(width*(1.+.45*k)));
    float bands=noise(vec2(x*.28,d.y*.042-time*5.));
    float flow=edge*smoothstep(0.,.08,k)*(1.-smoothstep(.86,1.06,k))*bands;
    float spray=exp(-pow(abs(k-1.)*7.,2.)-x*x/2200.)*noise(d*.06-time*1.6);
    return flow*.43+spray*.39;
  }
  void main(){
    vec2 q=st-.5;
    float ratio=aspect/1.777;
    vec2 uv=q*vec2(min(1.,ratio),min(1.,1./ratio))/(1.21-.21*open)+.5;
    if(ratio<.8)uv=q*vec2(.84,.84/ratio)/(1.24-.24*open)+vec2(.5,.44);
    vec2 p=vec2(uv.x,1.-uv.y)*vec2(1672.,941.);
    float ocean=smoothstep(682.,724.,p.y)*(1.-smoothstep(813.,898.,p.y));
    float wave=sin(p.y*.55+time*2.8+sin(p.x*.08))+sin(p.y*.23-time*1.6+p.x*.021);
    vec3 col=texture2D(art,uv+ocean*vec2(.002,.0015)*wave).rgb;
    col+=vec3(1.,.79,.46)*ocean*.13*smoothstep(1.45,2.,wave);
    float froth=cascade(p-vec2(421,459),122.,21.,-29.)+cascade(p-vec2(1104,492),158.,27.,10.);
    col=mix(col,vec3(1.,.96,.87),froth);
    vec2 v=q*vec2(aspect,1.);
    float haze=vapor(v*3.+vec2(open*1.2+time*.025,-open));
    col*=.61+.39*smoothstep(.18,.69,haze+open*.33);
    float border=smoothstep(0.,.09,uv.y)*(1.-smoothstep(.9,1.,uv.y));
    vec3 sky=mix(vec3(.035,.06,.09),vec3(.99,.58,.21),smoothstep(.43,1.,st.y));
    col=mix(sky*(.36+haze*.63),col,border);
    if(open<.999){
      float n=vapor(v*(3.1-open*1.2)+vec2(time*.04,-open*2.1));
      float shade=.42*haze+.58*n;
      vec3 clouds=mix(vec3(.15,.16,.21),vec3(1.,.83,.62),smoothstep(.22,.78,shade));
      float edge=length(v*vec2(.66,1.))*.42;
      col=mix(col,clouds,smoothstep(-.12,.12,shade+edge+.06-open*1.34));
    }
    gl_FragColor=vec4(col,1.);
  }`
 })
 scene.add(new T.Mesh(new T.PlaneGeometry(2,2),mat))
 return (renderer,t,node,progress)=>{
   if(!ready){renderer.clear();return}
   uniforms.time.value=t
   uniforms.open.value=progress
   uniforms.aspect.value=node.clientWidth/node.clientHeight
   renderer.render(scene,camera)
 }
}
// A full revolution around a fluted gada. The camera stays below the
// shoulder so the cut back to the rear portrait never exposes a face.
function gadaPass(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(43,1,.05,45)
 const gold=new T.MeshStandardMaterial({color:0xa66a2c,metalness:.63,roughness:.31})
 const old=new T.MeshStandardMaterial({color:0x935326,metalness:.48,roughness:.44})
 const bright=new T.MeshStandardMaterial({color:0xffca69,metalness:.55,roughness:.28})
 const stone=new T.MeshStandardMaterial({color:0x72100b,roughness:.19})
 const gada=new T.Group()
 scene.add(gada)
 gada.rotation.z=.42
 function part(geometry,material,y=0){
   const m=new T.Mesh(geometry,material)
   m.position.y=y
   gada.add(m)
   return m
 }
 const form=new T.SphereGeometry(.91,288,96)
 const pos=form.attributes.position
 for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
   const a=Math.atan2(x,z)
   const rib=1+.083*Math.cos(a*16+Math.abs(y)*1.65)*Math.pow(Math.abs(y),.33)
   pos.setXYZ(i,x*rib,y*.94,z*rib)
 }
 form.computeVertexNormals()
 part(form,gold)
 const turn=(profile,metal)=>part(new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),96),metal)
 turn([[.001,-1.29],[.19,-1.06],[.16,-1.01],[.32,-.98],[.36,-.9],[.27,-.8],[.34,-.74],[.43,-.72],[.48,-.65]],gold)
 turn([[.52,.66],[.48,.75],[.32,.84],[.4,.91],[.33,1],[.27,1.04],[.19,1.42],[.14,1.47],[.125,3.75],[.22,3.82],[.24,3.95],[.001,4.17]],old)
 turn([[.92,-.14],[.96,-.12],[.964,.12],[.92,.14]],old)
 for(const [y,r,w] of [[-.95,.32,.035],[-.8,.43,.04],[-.71,.54,.035],[-.15,.945,.04],[.15,.945,.04],[.7,.55,.038],[.8,.43,.035],[.96,.365,.028],[1.44,.205,.032],[1.53,.15,.03],[3.75,.15,.03]]){
   part(new T.TorusGeometry(r,w,12,96),bright,y).rotation.x=Math.PI/2
 }
 const gem=new T.OctahedronGeometry(.085),bead=new T.SphereGeometry(.026,10,8)
 for(let i=0;i<48;i++){
   const a=i*Math.PI/24
   const jewel=part(i%2?bead:gem,i%2?bright:i%6?gold:stone)
   jewel.position.set(.968*Math.sin(a),0,.968*Math.cos(a))
   jewel.rotation.y=a
   jewel.scale.y=1.26
 }
 const helix=[]
 for(let i=0;i<=500;i++){
   const phi=i*.21
   helix.push(new T.Vector3(.137*Math.cos(phi),1.54+i*.00437,.137*Math.sin(phi)))
 }
 part(new T.TubeGeometry(new T.CatmullRomCurve3(helix),550,.016,7,false),bright)
 scene.add(new T.HemisphereLight(0xffd6ad,0x241414,.62))
 for(const [x,y,z,p,c] of [[3,3,1,55,0xffcd83],[-2,2,-2,48,0xff893a],[-3,-1,2,20,0xffdaa3]]){
   const light=new T.PointLight(c,p)
   light.position.set(x,y,z)
   scene.add(light)
 }
 const points=new T.BufferGeometry()
 points.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:1950},()=>Math.random()*12-6),3))
 const dust=new T.Points(points,new T.PointsMaterial({size:.016,color:0xffbf63,transparent:true,opacity:.64}))
 scene.add(dust)
 return (renderer,t,node,angle)=>{
   const theta=angle*Math.PI*2
   const aspect=node.clientWidth/node.clientHeight
   camera.aspect=aspect
   const r=(4.65-.98*Math.cos(theta))/Math.min(1,aspect)
   camera.position.set(Math.sin(theta)*r,1.55*Math.sin(theta-.74),Math.cos(theta)*r)
   camera.lookAt(0,.12+.68*angle,0)
   camera.setViewOffset(1000,1000,aspect>1.2?-154:0,0,1000,1000)
   camera.aspect=aspect
   camera.updateProjectionMatrix()
   dust.rotation.y=t*.021
   renderer.render(scene,camera)
 }
}
