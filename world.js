import * as T from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js'

export function start(state,stage){
 const renderer=new T.WebGLRenderer({canvas:document.querySelector('canvas'),alpha:true,antialias:true})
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
 // Curved, translucent petals with a central crease.
 const geo=new T.PlaneGeometry(.085,.042,12,8)
 const pos=geo.attributes.position
 for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),y=pos.getY(i)
   pos.setXYZ(i,x,y*Math.sqrt(Math.max(0,1-(x/.04251)**2)),x*x*9+Math.abs(y)*.38)
 }
 geo.computeVertexNormals()
 function mesh(g,c){
   const m=new T.Mesh(g,new T.MeshStandardMaterial({color:c,side:T.DoubleSide,transparent:true,roughness:.6}))
   world.add(m)
   return m
 }
 const petals=Array.from({length:9},(_,i)=>mesh(geo,i%2?0xff9119:0xe4660c))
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
     const wing=mesh(g,i===0?0xffbb48:0xffde92)
     wing.scale.x=side
     butterfly.add(wing)
     return wing
   })
   butterfly.scale.setScalar(.44+i*.09)
   wings.push({butterfly,pair})
 }
 let riverFrame
 buildAyodhya().then(frame=>{riverFrame=frame}).catch(console.warn)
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
 let intensity=0
 renderer.setAnimationLoop(ms=>{
   const t=ms*.001,p=state.progress
   const turn=Math.min(1,Math.max(0,(p-.32)/.61))
   sheet.visible=turn>0&&turn<1
   sheet.material.uniforms.turn.value=turn
   sheet.material.uniforms.alpha.value=Math.sin(Math.PI*turn)**2
   intensity+=((state.hover?1:0)-intensity)*.04
   light.intensity=4+.45*Math.sin(t*8)
   petals.forEach((m,i)=>{
     const u=(t*.069+i*.381)%1
     m.position.set((i%2?1:-1)*(.78+i%6*.14)+.19*Math.sin(t+i)+state.x*.25,1.2-2.4*u+state.y*.15,.27*Math.cos(i))
     m.rotation.set(t+i,t*.7+i,4*u+i)
     m.material.opacity=Math.max(0,1-p*1.6)*intensity*Math.sin(u*Math.PI)*.86
   })
   wings.forEach(({butterfly,pair},i)=>{
     butterfly.position.set(.12+i*.42+.27*Math.cos(t*.57+i*3),.26*Math.sin(t*.81+i*5)+.24-i*.15,.25)
     butterfly.rotation.z=Math.cos(t*.7+i)
     pair.forEach((w,k)=>{
       w.rotation.y=(k?1:-1)*(.84+.69*Math.sin(28*t+i))
       w.material.opacity=Math.max(0,1-Math.abs(1-p)*1.7)*.9
     })
   })
   if(p>1.17) riverFrame?.(t)
   renderer.domElement.hidden=p>=1.8
   if(p<1.8)renderer.render(world,camera)
 })
}
// Camera units match the 1672 x 941 artboard. The canvas follows the image
// through the chapter transition, including its portrait crop.
async function buildAyodhya(){
 const picture=document.querySelector('#city img')
 const backdrop=new Image()
 backdrop.src='./art/river.png'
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
   oval(head,skin,0,0,0,5.9,7.5,6)
   oval(head,veil?cloth:hair,0,3,-1,6.4,5.8,6.5)
   if(veil)oval(head,cloth,0,-4,-4,7,12,5)
   oval(torso,skin,0,23,0,3.7,6,4)
   oval(torso,cloth,0,12,0,9.5,15,6)
   const skirt=new T.CylinderGeometry(7.8,veil?12:9,34,32,6)
   const verts=skirt.attributes.position
   for(let j=0;j<verts.count;j++){
     const a=Math.atan2(verts.getZ(j),verts.getX(j))
     const f=1+.078*sin(10*a+verts.getY(j)*.087)
     verts.setX(j,verts.getX(j)*f)
     verts.setZ(j,verts.getZ(j)*f*.78)
   }
   skirt.computeVertexNormals()
   solid(root,skirt,cloth,0,24)
   const sash=oval(torso,veil?0xe99b32:0x885126,0,12,5,1.3,16,1)
   sash.rotation.z=-.54
   const limbs=[-1,1].map(s=>({
     s,upper:span(torso,skin),lower:span(torso,skin),leg:span(root,skin),
     foot:oval(root,skin,0,0,0,3.2,1.5,2)
   }))
   function pose(t,walk,prayer,oar){
     const swing=sin(t)*walk
     torso.rotation.z=.035*sin(t*.5)+.10*prayer
     head.rotation.z=prayer*.35+.045*sin(t)
     for(const {s,upper,lower,leg,foot} of limbs){
       const hand=oar?oar.clone().addScaledVector(new V(1,-1.6,0),s*4):
         new V(s*(10-9*prayer)-swing*9, -2+25*prayer,4+prayer*6)
       const elbow=new V(s*11-swing*4,9,3)
       if(oar)elbow.lerp(oar,.41)
       join(upper,new V(s*8,21,0),elbow,2.7)
       join(lower,elbow,hand,2.1)
       foot.position.set(s*4+swing*6,1+Math.max(0,s*cos(t)*walk)*3,s*2)
       join(leg,new V(s*4,13,0),foot.position,2.5)
     }
   }
   return {root,pose,torso}
 }
 const colors=[0xb33118,0xffd895,0xf58116,0x812017,0xf5e0b9,0x345148]
 const devotees=[
 [1547,705,1.27],[1465,622,1.02],[1377,676,1.03],[1290,645,.88],
 [1419,525,.65],[1504,518,.72],[1267,567,.59],[1165,611,.49],
 [1095,673,.61],[1009,637,.41],[1236,601,.62],[1359,545,.61],
 [873,644,.27],[925,648,.31],[978,619,.32],[1088,619,.44],
 [1178,612,.51],[1252,675,.94],[1380,612,.84],[1588,563,1.01],
 [1326,570,.69],[1031,664,.44],[907,629,.31],[1128,594,.41]
 ].map(([x,y,size],i)=>{
   const {root,pose}=person(scene,colors[i%6],i%3===0||i===17)
   const moving=i%4===1||i%4===3
   root.scale.setScalar(size)
   oval(root,0x482611,4,0,-3,13,1.3,3)
   return t=>{
     const phase=t*.36+i*3.8
     const dx=moving?size*25*sin(phase):0
     root.position.set(x+dx,941-y+dx*.11,60+y*.1)
     root.rotation.y=moving?.95*Math.tanh(5*cos(phase)):-.54
     pose(t*(moving?4:1.4)+i,moving?Math.abs(cos(phase)):0,moving?0:.68+.32*sin(t*1.25+i))
   }
 })

 const boat=group(scene)
 const hull=new T.SphereGeometry(1,40,12,0,Math.PI*2,Math.PI/2,Math.PI/2)
 const hp=hull.attributes.position
 for(let j=0;j<hp.count;j++){
   const x=hp.getX(j)
   hp.setXYZ(j,x*61,20+hp.getY(j)*24+11*x*x,hp.getZ(j)*21)
 }
 hull.computeVertexNormals()
 solid(boat,hull,0x372116)
 oval(boat,0x170f09,0,19,0,57,2,20)
 for(const s of [-1,1]){
   for(let l=0;l<3;l++){
     const rail=Array.from({length:21},(_,j)=>{
       const x=j*.1-1
       return new V(x*(61-l*3),20+11*x*x-l*5,s*21*Math.sqrt(1-x*x))
     })
     solid(boat,new T.TubeGeometry(new T.CatmullRomCurve3(rail),32,l?.6:1.7,6),l?0x583420:0x986036)
   }
 }
 const rower=person(boat,0x765235)
 rower.root.position.set(7,16,0)
 rower.root.rotation.y=.52
 const pole=span(boat,0x422b19)
 const blade=span(boat,0x5a3621)
 const uniforms={clock:{value:0},vessel:{value:new V()},oar:{value:new V()}}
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
     float shadow=exp(-pow(abs(off.x+7.*w)/52.,2.))*exp(-abs(off.y)*.041)*step(off.y,0.);
     c=mix(c,vec3(.045,.036,.025),shadow);
     alpha+=shadow*.93;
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
 let elapsed=0,last=0
 return now=>{
   elapsed+=Math.min(.05,now-last)
   last=now
   const t=elapsed
   banners.forEach(update=>update(t))
   flock.forEach(update=>update(t))
   devotees.forEach(update=>update(t))
   const stroke=t*1.74
   const mobile=picture.offsetLeft<0
   const x=mobile?1002+136*sin(.097*t):648+232*sin(.067*t)
   const y=234+2.2*sin(t*2.14)-.03*(x-648)
   boat.position.set(x,y,180)
   boat.rotation.z=.025*sin(1.7*t)
   const angle=.51+.32*sin(stroke)
   const grip=new V(22+9*sin(stroke),68+4*cos(stroke),11)
   const dir=new V(sin(angle),-cos(angle),.12)
   const tip=grip.clone().addScaledVector(dir,(grip.y-8*Math.max(0,-cos(stroke)))/cos(angle))
   join(pole,grip.clone().addScaledVector(dir,-24),tip,1.55)
   join(blade,tip.clone().addScaledVector(dir,-13),tip,3.2)
   rower.pose(stroke,0,0,new V(grip.x-7,grip.y-56,9))
   rower.torso.rotation.z=-.13*sin(stroke)
   uniforms.clock.value=t
   uniforms.vessel.value.set(x,y,0)
   uniforms.oar.value.set(x+tip.x,y,(stroke/(2*Math.PI)+.25)%1)
   render.render(scene,camera)
 }
}
