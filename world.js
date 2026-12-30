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
 // Specular highlights on a perspective grid at the waterline.
 const water=new T.Mesh(new T.PlaneGeometry(18,6,110,80),new T.ShaderMaterial({
   transparent:true,depthWrite:false,uniforms:{time:{value:0},amount:{value:0}},
   vertexShader:`uniform float time;varying vec2 st;
   void main(){st=position.xy;vec3 p=position;
   p.z=.009*sin(p.y*23.+time*2.+sin(9.*p.x));
   gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
   fragmentShader:`uniform float time,amount;varying vec2 st;
   void main(){float x=st.x+.32,y=st.y;
   float wave=sin(124.*y+2.*time+sin(13.*x+time)+sin(32.*y-7.*x));
   float glint=pow(max(0.,wave),12.)*pow(max(0.,sin(x*26.+y*56.-time)),3.);
   gl_FragColor=vec4(1.,.73,.32,glint*amount*exp(-x*x*5.)*.65);}`
 }))
 water.rotation.x=-Math.PI/2
 water.position.set(0,-.79,.5)
 world.add(water)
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
   water.material.uniforms.time.value=t
   water.material.uniforms.amount.value=Math.max(0,p-1.45)*1.8
   renderer.render(world,camera)
 })
}
