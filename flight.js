// Lanka burns away to reveal the empty hut at Panchavati. The cloud bank
// and shafts of light share the noise field so movement survives a pause.
const sky=`
 varying vec2 v;
 uniform float time,shot,ratio,temple,burn;
 uniform sampler2D page;
 float hash(vec2 a){
   vec3 b=fract(a.xyx*vec3(.103,.113,.097));
   b+=dot(b,b.yzx+33.33);
   return fract((b.x+b.y)*b.z);
 }
 float noise(vec2 p){
   vec2 s=floor(p),q=fract(p);q=q*q*(3.-2.*q);
   return mix(mix(hash(s),hash(s+vec2(1,0)),q.x),mix(hash(s+vec2(0,1)),hash(s+1.),q.x),q.y);
 }
 float field(vec2 p){
   mat2 m=mat2(1.74,-1.2,1.2,1.74);
   return noise(p)*.55+noise(m*p)*.28+noise(m*m*p)*.12+noise(m*m*m*p)*.05;
 }
 void main(){
   vec2 p=(v-.5)*vec2(ratio,1.);
   if(temple>.5){
     vec2 from=vec2(.3*ratio,.57)-p;
     float ray=from.x/from.y;
     float shafts=field(vec2(ray*6.+time*.07,time*.11));
     float light=exp(-length(from)*1.7)*smoothstep(.15,.89,shafts);
     float fog=field(p*3.+vec2(-time*.09,time*.03));
     gl_FragColor=vec4(1.,.74,.34,light*.76+fog*fog*.19);
     return;
   }
   if(burn>0.){
     vec2 uv=(v-.5)*vec2(min(1.,ratio/1.777),min(1.,1.777/ratio))+.5;
     vec3 paper=texture2D(page,uv).rgb*mix(vec3(1.),vec3(1.,.57,.39),smoothstep(0.,.32,burn));
     float r=length((v-vec2(.52,.49))*vec2(1.,.82));
     float grain=field(p*8.);
     float fire=field(vec2(p.x*21.,p.y*9.-time*2.9));
     float edge=r+.16*(grain-.5)+.094-burn*.96+.019*sin(time*5.);
     float tongue=edge+.093*(fire-.5);
     float heat=exp(-abs(tongue)*32.);
     vec3 flame=mix(vec3(1.,.12,.012),vec3(1.,.93,.44),pow(heat,2.));
     vec3 col=paper*smoothstep(0.,.085,tongue)+flame*heat*1.65;
     col+=vec3(.57,.12,.01)*exp(-abs(edge)*7.)*(.7+fire);
     gl_FragColor=vec4(col,smoothstep(-.043,-.012,tongue));
     return;
   }
   float flight=smoothstep(.24,.303,shot)*(1.-smoothstep(.421,.49,shot));
   float flash=exp(-abs(shot-.464)*132.);
   vec2 wind=p*vec2(2.45,3.2)+vec2(shot*6.+time*.092,-shot*2.);
   float cloud=field(wind+field(wind*.66));
   float light=exp(-length(p-vec2(.12,.11))*2.7);
   vec3 col=mix(vec3(.043,.044,.087),vec3(.54,.29,.17),cloud);
   col+=vec3(1.,.65,.28)*light*(.32+smoothstep(.32,.82,cloud));
   col+=vec3(1.,.86,.58)*pow(light,8.);
   float bolt=pow(max(0.,sin(time*3.4)),46.);
   col+=vec3(.6,.72,.93)*bolt*cloud*.58;
   gl_FragColor=vec4(mix(col,vec3(1.,.8,.49),flash),max(flight,flash));
 }`

function makeBird(T){
 const sin=Math.sin
 const bird=new T.Group(),wings=[]
 const paint=color=>new T.MeshStandardMaterial({color,roughness:.87,side:T.DoubleSide})
 const brown=paint(0x3e2219),beak=paint(0xc17b2a),crown=paint(0x906341)
 const shades=[0x221920,0x3a2521,0x5f3726,0x704832].map(paint)
 const ball=new T.SphereGeometry(1,18,12)
 function place(parent,geo,mat,x,y,z,w,h,d){
   const part=new T.Mesh(geo,mat)
   parent.add(part);part.position.set(x,y,z);part.scale.set(w,h,d);return part
 }
 place(bird,ball,brown,0,0,0,.27,.26,.78)
 place(bird,ball,crown,0,.11,-.62,.18,.19,.32)
 place(bird,ball,beak,0,.09,-.91,.094,.084,.17)
 const outline=new T.Shape()
 outline.moveTo(0,0);outline.bezierCurveTo(-.13,.28,-.16,.85,0,1)
 outline.bezierCurveTo(.16,.76,.09,.23,0,0)
 const feather=new T.ShapeGeometry(outline,9)
 feather.rotateX(Math.PI/2)
 for(let i=-5;i<=5;i++){
   const quill=place(bird,feather,shades[1],0,0,.35,1.18,1,.94-.02*Math.abs(i))
   quill.rotation.y=i*.086
 }
 for(const dir of [-1,1]){
   const arm=new T.Group(),tip=new T.Group()
   arm.scale.x=dir;bird.add(arm);arm.add(tip);tip.position.set(1.45,0,-.27)
   place(arm,ball,brown,.76,.01,-.18,.94,.13,.37).rotation.y=.13
   place(tip,ball,brown,.43,0,0,.78,.078,.26)
   for(let i=0;i<21;i++){
     const q=i/20
     const vane=place(arm,feather,shades[i%3],.08+1.42*q,-.018,-.24-.15*q,1.63,1,1.11-.28*q)
     vane.rotation.y=.11+q*.31;vane.rotation.x=-.055*sin(i)
   }
   for(let i=0;i<16;i++){
     const q=i/15
     const vane=place(tip,feather,shades[i%3],q*.81,.016,-.15,1.7,1,.96+q*.64)
     vane.rotation.y=.34+q*1.19;vane.rotation.x=.05+q*.1
   }
   wings.push({arm,tip})
 }
 return {bird,beat(t){
   for(const {arm,tip} of wings){
     arm.rotation.z=arm.scale.x*(.16+.46*sin(t))
     tip.rotation.z=.39*sin(t-.98)-.07
     tip.rotation.y=.1*sin(t-.8)
   }
   bird.position.y=.12*sin(t-.86)
 }}
}

export function vision(T){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(42,1,.05,60)
 const map=new T.Texture(document.getElementById('island'))
 map.image.decode().then(()=>map.needsUpdate=true).catch(()=>{})
 const uniforms={burn:{value:0},time:{value:0},shot:{value:0},ratio:{value:1},page:{value:map},temple:{value:0}}
 const material=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,depthTest:false,
   vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',fragmentShader:sky})
 const back=new T.Mesh(new T.PlaneGeometry(2,2),material)
 back.frustumCulled=false;back.renderOrder=-1;scene.add(back)
 const {bird,beat}=makeBird(T)
 scene.add(bird,new T.HemisphereLight(0xecd5c8,0x482720,1.15))
 const rim=new T.DirectionalLight(0xffb657,5)
 rim.position.set(1,2,-4);scene.add(rim)
 const sparks=new T.BufferGeometry()
 sparks.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:1200},()=>Math.random()*2-1),3))
 const dust=new T.Points(sparks,new T.ShaderMaterial({uniforms,transparent:true,blending:T.AdditiveBlending,depthWrite:false,
   vertexShader:`uniform float shot,time,temple,burn; varying float alpha;
    void main(){
      float id=position.z;
      float isFire=step(.001,burn);
      float speed=mix(.08,.53,isFire);
      vec2 p=position.xy+vec2(.06*sin(time+36.*id),time*speed*(.52+abs(id)));
      float fit=1.+(shot-.31)*2.*(1.-temple);
      p=fract((p*fit+1.)*.5)*2.-1.;
      alpha=(.5+.46*sin(id*72.+time*2.))*(.54+.46*isFire);
      gl_Position=vec4(p,0.,1.);gl_PointSize=2.+6.*abs(id);
    }`,
   fragmentShader:`varying float alpha;void main(){float d=length(gl_PointCoord-.5);
    gl_FragColor=vec4(1.,.61,.19,alpha*exp(-8.*d));}`}))
 dust.frustumCulled=false;dust.renderOrder=2;scene.add(dust)
 return (renderer,t,node,u,temple,burn=0)=>{
   uniforms.burn.value=burn;dust.visible=temple||burn>0||u>.24
   uniforms.time.value=t;uniforms.shot.value=u;uniforms.temple.value=Number(temple)
   uniforms.ratio.value=cam.aspect=node.clientWidth/node.clientHeight
   cam.updateProjectionMatrix()
   const q=Math.max(0,Math.min(1,(u-.28)/.185))
   bird.visible=!temple&&q>0&&q<1
   if(bird.visible){
     const span=Math.min(1,cam.aspect)
     const size=span*Math.min(1,q*9,(1-q)*8)
     bird.scale.setScalar(size)
     beat(t*4.7+q*6)
     bird.rotation.set(-.14+.35*q,.35*Math.cos(q*5),.48*Math.sin(6*q))
   }
   // Arc above the wing on the bank, then rush past it into the collision.
   cam.position.set(2.15*Math.sin(q*5.1),1.1+2.85*Math.sin(Math.PI*q),9.3-6.35*q)
   cam.lookAt(0,.08,0)
   // Transparent sky must be drawn before the opaque articulated body.
   back.visible=(!bird.visible||u<.303||u>.421)
   if(bird.visible){
     back.visible=true
     renderer.render(sceneBackground(),cam)
     renderer.autoClear=false
     back.visible=false;bird.visible=true;dust.visible=true
     renderer.render(scene,cam);renderer.autoClear=true
   }else renderer.render(scene,cam)
   function sceneBackground(){
     bird.visible=false;dust.visible=false
     return scene
   }
 }
}

