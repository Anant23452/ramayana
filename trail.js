// Perspective stage. All distances use metres. The trail runs along +X.
const {sin,cos,PI}=Math
const ease=(x,a,b)=>{const v=Math.max(0,Math.min(1,(x-a)/(b-a)));return v*v*(3-2*v)}
function randomStream(seed){
 return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
}
function surface(T,w,h){
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 const texture=new T.CanvasTexture(canvas)
 texture.colorSpace=T.SRGBColorSpace
 return [canvas.getContext('2d'),texture]
}
// Generate branching sal trees with irregular leaf clusters, aerial roots
// and etched bark. Instances share a small set of seeded silhouettes.
function tree(T,seed){
 const [c,map]=surface(T,768,1024),r=randomStream(seed)
 function branch(x,y,a,length,width,depth){
   const x1=x+length*sin(a),y1=y-length*cos(a),dx=(r()-.5)*length*.36
   c.beginPath();c.moveTo(x,y)
   c.quadraticCurveTo((x+x1)/2+dx,(y+y1)/2,x1,y1)
   c.lineWidth=width;c.strokeStyle='#594841';c.lineCap='round';c.stroke()
   if(width>6)for(let i=0;i<9;i++){
     const shift=(r()-.5)*width
     c.beginPath();c.moveTo(x+shift,y)
     c.quadraticCurveTo((x+x1)/2+dx+shift,(y+y1)/2,x1+shift*.5,y1)
     c.lineWidth=.3+r()*2;c.strokeStyle=r()>.5?'#a3845a77':'#110d0f77';c.stroke()
   }
   if(depth>0){
     branch(x1,y1,a*.7+(r()-.5)*.46,length*.78,width*.69,depth-1)
     for(const side of [-1,1])branch(x1,y1,a*.53+side*(.46+r()*.96),length*(.43+.41*r()),width*.44,depth-1)
   }else{
     c.fillStyle=['#8a884c','#898252','#565f38','#68744a'][Math.floor(r()*4)]
     for(let j=0;j<53;j++){
       const d=r()*49,b=r()*PI*2
       c.beginPath();c.ellipse(x1+cos(b)*d,y1+sin(b)*d*.63,2+r()*8,1+r()*3,r()*PI,0,PI*2);c.fill()
     }
   }
 }
 for(let i=0;i<9;i++){
   c.beginPath();c.moveTo(384,928);c.quadraticCurveTo(382,1010,240+r()*290,1024)
   c.lineWidth=6+r()*18;c.strokeStyle='#584239';c.stroke()
 }
 branch(384,1034,(r()-.5)*.28,253,58,6)
 for(let i=0;i<12;i++){
   const x=110+550*r(),h=250+r()*250
   c.beginPath();c.moveTo(x,305);c.quadraticCurveTo(x-22,h,x+6,h+90)
   c.lineWidth=r()*2;c.strokeStyle='#414432a0';c.stroke()
 }
 c.globalCompositeOperation='destination-in'
 const mask=c.createLinearGradient(0,0,768,0)
 mask.addColorStop(0,'transparent');mask.addColorStop(.2,'white')
 mask.addColorStop(.8,'white');mask.addColorStop(1,'transparent')
 c.fillStyle=mask;c.fillRect(0,0,768,1024)
 const top=c.createLinearGradient(0,0,0,154)
 top.addColorStop(0,'transparent');top.addColorStop(1,'white')
 c.fillStyle=top;c.fillRect(0,0,768,1024)
 // Break up the edge threshold with leaf-scale variation.
 const image=c.getImageData(0,0,768,1024)
 for(let y=0;y<1024;y+=3)for(let x=0;x<768;x+=3){
   const border=Math.min(x,767-x,y)
   if(border>145)continue
   const opacity=ease(border,1,145)
   const alpha=opacity>r()?1:0
   for(let j=y;j<y+3;j++)for(let i=x;i<x+3;i++){
     const k=4*(j*768+i)+3
     if(image.data[k])image.data[k]=alpha*255
   }
 }
 c.putImageData(image,0,0)
 return map
}
const skyCode=`
 varying vec2 v;
 uniform float day,clock,aspect,travel;
 float hash(vec2 p){return fract(sin(dot(p,vec2(41.4,73.8)))*42131.1);}
 float noise(vec2 p){
   vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
   return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
 }
 float ridge(vec2 p){return noise(p)*.56+noise(p*2.2)*.24+noise(p*5.)*.13+noise(p*14.)*.07;}
 void main(){
   float dusk=smoothstep(.22,.59,day),night=smoothstep(.54,.79,day);
   vec2 uv=vec2((v.x-.5)*aspect,v.y);
   vec3 upper=mix(mix(vec3(.25,.48,.56),vec3(.43,.25,.33),dusk),vec3(.015,.046,.13),night);
   vec3 low=mix(mix(vec3(1.,.81,.52),vec3(1.,.46,.19),dusk),vec3(.23,.44,.59),night);
   vec3 col=mix(low,upper,smoothstep(.4,1.,v.y));
   vec2 sun=vec2(.09*min(aspect,1.4),.5+.32*sin(.12+min(day,.62)*4.68));
   vec2 moon=vec2(.08*min(aspect,1.5),.4+.42*smoothstep(.6,.95,day));
   float d=distance(uv,sun),m=distance(uv,moon);
   col+=vec3(1.,.72,.35)*(.53*exp(-5.*d)+.24*exp(-19.*d))*(1.-night);
   float cloud=ridge(vec2(uv.x*3.+clock*.018,uv.y*20.));
   col=mix(col,low,.36*smoothstep(.37,.82,cloud));
   col+=vec3(1.,.93,.64)*(1.-smoothstep(.038,.042,d))*(1.-night);
   vec2 star=uv*200.;
   col+=night*step(.994,hash(floor(star)))*(1.-smoothstep(0.,.25,length(fract(star)-.5)))*.62;
   col+=night*(vec3(.32,.52,.8)*exp(-10.*m)+vec3(.8,.91,1.)*(1.-smoothstep(.03,.032,m)));
   for(int i=0;i<4;i++){
     float k=float(i);
     float x=uv.x*(3.+k*.92)+travel*(.018+.012*k);
     float height=.49-k*.064+ridge(vec2(x,k*7.))*.22+noise(vec2(x*70.,k))*.012;
     vec3 mountain=mix(low,vec3(.032,.084,.118),.24+.16*k);
     col=mix(col,mountain,smoothstep(-.002,.002,height-v.y));
     col+=low*.09*exp(-abs(v.y-height+.063)*28.);
   }
   gl_FragColor=vec4(col,1.);
 }`

// Articulated profiles. The planted foot moves backwards in local space
// at walking speed. The knee follows the ankle using a two-link chain.
function traveller(T,index){
 const [c,map]=surface(T,384,512),sita=index===1
 map.generateMipmaps=false;map.minFilter=T.LinearFilter
 const gold='#f5bd63',skin=['#253443','#703a29','#603329'][index],hair='#171316'
 const cloth=['#b74c17','#ac2123','#96511c'][index]
 const edge=['#ffb457','#ff8164','#ffc577'][index]
 function stroke(path,color,w=2){
   c.strokeStyle=color;c.lineWidth=w;c.stroke(typeof path==='string'?new Path2D(path):path)
 }
 function form(d,color,border,width=1.4){
   const p=new Path2D(d);c.fillStyle=color;c.fill(p);if(border)stroke(p,border,width)
 }
 function oval(x,y,a,b,color){
   c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI);c.fill()
 }
 return {map,pose(distance,time,pace){
   c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,384,512)
   c.translate(184,491);c.lineCap='round';c.lineJoin='round'
   const phase=distance/1.32+index*.33,b=2*PI*phase,swing=cos(b)*pace
   const hip=-200+5*cos(b*2),lift=hip+200
   function leg(side){
     const u=(phase+side*.5)%1,q=(u-.5)*2
     const ankle=(u<.5?76-u*304:-76+152*ease(q,0,1))*pace+(side?-24:24)*(1-pace)
     const y=-12-(u<.5?0:39*sin(PI*q))*pace
     const dx=ankle,dy=y-hip,len=Math.hypot(dx,dy)
     const bend=Math.sqrt(Math.max(0,(96+9*pace)**2-len**2/4))
     const knee=dx/2+bend*dy/len,ky=hip+dy/2-bend*dx/len
     const limb=side?'#341f1b':skin
     const shin='M'+knee+' '+ky+' L'+ankle+' '+y
     stroke(shin,limb,19)
     stroke('M'+knee+' '+ky+'l'+(ankle-knee)*.43+' '+(y-ky)*.43,limb,26)
     stroke('M'+ankle+' '+y+'l-2 6 31 1 -15 -5Z',limb,9)
     stroke('M'+(ankle-8)+' '+(y-8)+'h15',gold,3)
     if(!sita){
       const thigh='M0 '+hip+'Q'+knee*.3+' '+(hip+34)+' '+knee+' '+ky
       stroke(thigh,side?'#572517':cloth,51)
       stroke(thigh,side?'#713619':'#df6e25',30)
       stroke(thigh,'#f2a244',3)
       stroke('M'+(knee-19)+' '+(ky+4)+'l37 -6',gold,4)
     }
   }
   leg(1);leg(0)
   c.translate(0,lift)
   // Quiver and fletching
   if(!sita){
     for(let i=0;i<6;i++){
       c.save();c.translate(-49,-304);c.rotate(-.26-i*.05)
       stroke('M0 30V-93','#2b1916',3);form('M0 -60L-4 -82L0 -97L4 -82Z','#d08c46');c.restore()
     }
     form('M-83 -352L-40 -363L-12 -221L-40 -220Z','#492722',gold)
     stroke('M-81 -345l40 -12',gold,5)
   }
   const wind=7*sin(time*4+index)
   if(sita){
     form('M-20 -226Q-42 -140 '+(-67+wind)+' -37Q-2 -15 66 -34Q41 -124 26 -226Z',cloth,gold,3)
     for(let i=-4;i<5;i++)stroke('M3 -206Q'+i*8+' -120 '+i*14+' -37',i%2?'#6d191b':'#e85630',4)
     stroke('M-58 -43Q4 -27 59 -43',gold,5)
   }
   const armX=56*swing
   stroke('M8 -335Q'+(9-armX*.5)+' -272 '+(26-armX)+' -211','#3a2019',19)
   c.save();c.rotate(.025*sin(b))
   form('M-34 -344Q-19 -355 -10 -359L-10 -385H16L18 -359Q57 -347 36 -300L24 -248L32 -208H-29L-24 -260Z',skin,edge)
   form('M-21 -405Q-11 -440 21 -422L29 -398L36 -386L29 -384Q29 -362 14 -368L-9 -373Z',skin,edge)
   form('M26 -412Q-8 -454 -29 -416Q-42 -361 -66 -321Q-27 -309 -13 -371L3 -393L5 -409Z',hair,'#91512c')
   if(!sita){
     oval(-11,-430,19,16,hair);stroke('M-30 -421l33 -5',gold,3)
     for(let j=0;j<4;j++)stroke('M-22 -400Q-24 -346 '+(-64-j*5+wind)+' '+(-321+j*8),hair,4)
   }
   oval(3,-389,5,8,skin);oval(4,-379,3,7,gold)
   stroke('M-13 -354Q16 -300 42 -338','#e9af59',3)
   stroke('M-8 -354Q20 -316 39 -341','#5f3624',5)
   form('M-17 -357Q27 -319 28 -242L-23 -229Q2 -287 -41 -338Z',cloth,gold,3)
   if(sita){
     form('M29 -405Q-16 -459 -39 -394Q-44 -330 '+(-105+wind)+' -211Q-65 -194 -22 -246Q-8 -344 -6 -392Q9 -410 29 -405Z','#ce3824',gold,3)
     stroke('M-25 -406Q-23 -331 -82 -219','#f4803b',4)
     for(let i=0;i<7;i++)oval(-29-i*5,-326+i*13,1.8,2,gold)
   }
   form('M-33 -246L34 -234L33 -212L-35 -222Z',cloth,gold,3)
   form('M-33 -238Q-59 -188 '+(-115+wind)+' -198Q-90 -155 -48 -188L-18 -227Z',cloth,edge)
   const handX=sita?23+armX*.6:78+armX*.25,handY=sita?-213:-249+8*sin(b)
   const ex=sita?armX*.48:5+armX*.28
   const arm='M-14 -331L'+ex+' -265L'+handX+' '+handY
   stroke(arm,'#391e1a',27);stroke(arm,skin,22)
   stroke('M-28 -310l26 -5',gold,4)
   c.translate(handX,handY);c.rotate(.08*sin(b))
   if(!sita){
     stroke('M-19 -168Q54 -75 9 0Q54 82 -19 166','#482616',8)
     stroke('M-19 -168Q54 -75 9 0Q54 82 -19 166',gold,2)
     stroke('M-19 -166V166','#f8d094',1)
     for(const k of [-1,1])oval(-19,167*k,4,6,gold)
   }
   oval(2,0,13,10,skin);stroke('M-11 -10L-14 7',gold,4)
   c.restore()
   c.globalCompositeOperation='source-atop'
   const shade=c.createLinearGradient(-70,-310,51,-260)
   shade.addColorStop(0,'#130b12c9');shade.addColorStop(.75,'#32120e33');shade.addColorStop(1,'#ffbe6b22')
   c.fillStyle=shade;c.fillRect(-180,-490,380,510)
   c.globalCompositeOperation='source-over';map.needsUpdate=true
 }}
}

export function makeTrail(T){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(39,1,.04,85)
 const r=randomStream(4121)
 const uniforms={day:{value:0},clock:{value:0},travel:{value:0},aspect:{value:1}}
 const sky=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
   uniforms,depthTest:false,depthWrite:false,
   vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,.999,1.);}',
   fragmentShader:skyCode
 }))
 sky.frustumCulled=false;sky.renderOrder=-10;scene.add(sky)
 scene.fog=new T.FogExp2(0xffd391,.046)
 function mesh(geo,mat,x,y,z){
   const node=new T.Mesh(geo,mat);scene.add(node);node.position.set(x,y,z);return node
 }
 const plane=new T.PlaneGeometry(1,1)
 const basic=(color,extra={})=>new T.MeshBasicMaterial({color,...extra})
 const ground=basic(0x58452b),rock=basic(0x36372b),grass=basic(0x3f4c22)
 const box=new T.BoxGeometry(),stone=new T.DodecahedronGeometry(1,0)
 function bank(x,width){
   mesh(box,ground,x,-.38,-.2).scale.set(width,.76,4.8)
 }
 bank(-3,20);bank(24,21)
 const bridge=basic(0x7c4927)
 for(let i=0;i<31;i++){
   mesh(box,bridge,7+.215*i,-.06,0).scale.set(.209,.12,1.91+r()*.15)
 }
 for(let i=0;i<5;i++){
   mesh(box,rock,7.1+1.58*i,-.35,.79).scale.set(.13,1.25,.16)
   if(i<4){
     const points=[]
     for(let k=0;k<=12;k++)points.push(new T.Vector3(7.1+1.58*(i+k/12),.24-.14*sin(k*PI/12),.79))
     mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),14,.012,4,false),bridge,0,0,0)
   }
 }
 const water=new T.ShaderMaterial({uniforms,
   vertexShader:'varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
   fragmentShader:`varying vec3 p;uniform float day,clock,travel;
    void main(){
     float n=smoothstep(.56,.84,day);
     float z=p.z*34.+clock*2.;
     float ripple=sin(z+sin(p.x*7.+clock))+sin(z*1.8+p.x*4.+clock);
     float strip=exp(-abs(p.x-travel-2.+ripple*.37)*1.3)*smoothstep(-.5,1.8,ripple);
     vec3 base=mix(vec3(.32,.36,.31),vec3(.03,.12,.19),n);
     gl_FragColor=vec4(base+exp(-abs(p.z)*.17)*((.035*ripple)+strip*mix(vec3(1.,.68,.36),vec3(.52,.84,1.),n)),1.);
    }`})
 const lake=mesh(plane,water,10,-.49,-8);lake.rotation.x=-PI/2;lake.scale.set(85,26,1)
 // A clearing opens around the stream. The near bank sweeps past the lens.
 const barks=[tree(T,38),tree(T,172),tree(T,54)]
 const woods=barks.map(map=>basic(0x908264,{map,alphaTest:.42,side:T.DoubleSide}))
 for(const [z,count,height] of [[-21,32,13],[-12,22,10],[-5,17,8],[-2.3,12,6.9],[2.4,5,8.9]]){
   for(let i=0;i<count;i++){
     let x=-14+i*55/count+r()*1.7
     if(z>0)x=[-7,-2.8,4.7,15.5,25][i]
     if(z<=0&&z>=-12&&((x>3&&x<16)||(x>17&&x<28)))continue
     const h=(z===-21?5.4:height)*(.8+.55*r())
     const trunk=mesh(plane,woods[i%3],x,h/2-.54,z-r()*.48)
     trunk.scale.set(h*.75*(i%2?1:-1),h,1)
   }
 }
 const dummy=new T.Object3D()
 function scatter(geo,mat,count,place){
   const group=new T.InstancedMesh(geo,mat,count)
   for(let i=0;i<count;i++){place(dummy,i);dummy.updateMatrix();group.setMatrixAt(i,dummy.matrix)}
   scene.add(group)
 }
 scatter(stone,rock,600,(obj,i)=>{
   const x=r()*36-7,z=(i%2?1:-1)*(.85+r()*1.48),a=.04+r()**3*.42
   obj.position.set(x,x>7&&x<13.5?-.61:-.04,z)
   obj.scale.set(a*1.6,a*.64,a);obj.rotation.set(r(),r(),r())
 })
 scatter(new T.ConeGeometry(.025,1,3),grass,5800,(obj,i)=>{
   const x=r()*34-6,h=.04+r()**2*.47
   obj.position.set(x,x>7&&x<13.5?-2:h*.36,(i%2?1:-1)*(.87+r()*1.16))
   obj.rotation.set(r()-.5,r(),r()*1.6-.8);obj.scale.set(.41+r(),h,1)
 })
 const people=[0,1,2].map(i=>{
   const {map,pose}=traveller(T,i)
   const material=basic(0xffffff,{map,transparent:true,alphaTest:.04,depthWrite:false,fog:false})
   const actor=mesh(plane,material,0,0,0),height=[2.14,1.95,2.06][i]
   actor.scale.set(.75*height,height,1)
   const shadow=mesh(new T.CircleGeometry(1,24),basic(0x100701,{transparent:true,opacity:.48}),0,.013,0)
   shadow.rotation.x=-PI/2;shadow.scale.set(.55,.14,1)
   return {actor,pose,height,shadow}
 })
 const sparks=new T.BufferGeometry(),dots=new Float32Array(3*300)
 sparks.setAttribute('position',new T.BufferAttribute(dots,3))
 const motes=new T.Points(sparks,new T.ShaderMaterial({uniforms,transparent:true,blending:T.AdditiveBlending,depthWrite:false,
   vertexShader:`uniform float clock;varying float glow;
   void main(){vec4 p=modelViewMatrix*vec4(position,1.);
   glow=.5+.5*sin(position.x*17.+position.z*8.+clock*2.);
   gl_PointSize=clamp(95./-p.z,2.,44.);gl_Position=projectionMatrix*p;}`,
   fragmentShader:`uniform float day;varying float glow;void main(){
   float d=length(gl_PointCoord-.5);
   float n=smoothstep(.5,.85,day);
   gl_FragColor=vec4(mix(vec3(1.,.78,.39),vec3(.84,1.,.42),n),(.18+.82*n)*glow*(exp(-d*11.)+.74*(1.-smoothstep(.013,.076,d))));}`}))
 motes.frustumCulled=false;scene.add(motes)
 const palette=[[ground,0x604022,0x151b23],[grass,0x53602b,0x0b2024],[bridge,0x94633c,0x364355],[rock,0x473b31,0x101926],
   ...woods.map(mat=>[mat,0x9c926d,0x243553])].map(([mat,a,b])=>[mat,new T.Color(a),new T.Color(b)])
 const sunrise=new T.Color(0xffdca3),dusk=new T.Color(0xff9559),blue=new T.Color(0x426987)
 const book=document.getElementById('exilebook'),fallback=document.getElementById('valley')
 let elapsed=0,last=-1,travel=0
 const replay=document.getElementById('replay')
 replay.onclick=()=>{travel=elapsed=0;replay.hidden=true}
 return (renderer,t,node,progress)=>{
   const gap=t-last
   if(gap>1.5||last<0){elapsed=0;travel=0}
   last=t
   const dt=Math.min(.24,gap)
   elapsed+=dt
   const aspect=node.clientWidth/node.clientHeight
   const mobile=aspect<1.2
   const pull=ease(elapsed,.25,1.9)
   node.style.opacity=pull;book.style.transform='scale('+(1+.48*pull)+')'
   fallback.style.visibility='hidden'
   travel+=dt*(1.23+.34*progress)
   const day=Math.min(1,Math.max(0,(travel-1)/18)+progress*.07)
   const night=ease(day,.54,.82)
   // Hold the moonlit clearing once the walk finishes.
   const x=Math.min(21,travel)
   replay.hidden=x<21||document.getElementById('exile').getAttribute('aria-hidden')==='true'
   const pace=Math.min(1,(21-x)/.9)
   uniforms.day.value=day;uniforms.clock.value=t;uniforms.travel.value=x;uniforms.aspect.value=aspect
   scene.fog.color.copy(sunrise).lerp(dusk,ease(day,.15,.54)).lerp(blue,night)
   for(const [mat,a,b] of palette)mat.color.copy(a).lerp(b,night)
   people.forEach(({actor,pose,height,shadow},i)=>{
     const x1=x+(1-i)*1.34
     actor.position.set(x1,height*.459,[0,.14,-.12][i])
     shadow.position.x=x1;shadow.position.z=actor.position.z
     actor.material.color.setRGB(1-.68*night,1-.49*night,1-.24*night)
     if(pace||!actor.userData.rest){pose(x,t,pace);actor.userData.rest=!pace}
   })
   for(let i=0;i<dots.length;i+=3){
     dots[i]=(i*17.72)%36-7+sin(t*.63+i)*.39
     dots[i+1]=.12+(i*3.628)%2.8+.19*cos(t*.7+i)
     dots[i+2]=(i*3.47)%7-4
   }
   sparks.attributes.position.needsUpdate=true
   camera.aspect=aspect;camera.updateProjectionMatrix()
   const clearing=ease(x,5,10)-ease(x,11,16)
   const radius=Math.max(5.4+clearing*2.15+1.3*(1-pull),6.6/aspect)
   const focus=x-(mobile?0:radius*aspect*.098)
   camera.position.set(focus+1.1*sin(x*.32),1.13+clearing*1.12+.15*cos(x*.55),radius)
   camera.lookAt(focus,mobile?.34:1.04+clearing*.25,0)
   renderer.render(scene,camera)
 }
}

