// A single dial for the opening and the recorded walkthrough.
export function drawPrelude(canvas,t,progress,release){
 const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height
 const unit=Math.min(w/760,h/720),tau=2*Math.PI
 c.setTransform(1,0,0,1,0,0)
 c.fillStyle='#02060e';c.fillRect(0,0,w,h)
 c.translate(w/2,h*.41);c.scale(unit,unit)
 function glow(x,y,r,color){
   const g=c.createRadialGradient(x,y,0,x,y,r)
   g.addColorStop(0,color);g.addColorStop(1,'transparent')
   c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }
 function path(d,color,size=1){
   c.lineWidth=size;c.strokeStyle=color;c.stroke(new Path2D(d))
 }
 function ring(radius,color,width=1,fraction=1){
   c.beginPath();c.arc(0,0,radius,-tau/4,tau*fraction-tau/4)
   c.lineWidth=width;c.strokeStyle=color;c.stroke()
 }
 function line(text,y,size,tracking,color,font='Georgia'){
   c.font=size+'px '+font;c.textAlign='center';c.letterSpacing=tracking+'px'
   c.fillStyle=color;c.fillText(text+ ' ',tracking/2,y)
 }
 glow(0,0,630,'#133457a8')
 for(let i=0;i<490;i++){
   const x=Math.sin(i*141.619)*1420,y=880-((i*397+t*(6+i%11))%1760)
   c.fillStyle='rgba(255,216,151,'+(.27+.24*Math.cos(t*2+i))+')'
   c.fillRect(x,y,1+i%3*.5,1+i%3*.5)
 }
 c.save()
 c.scale(1+.09*release,1+.09*release)
 glow(0,0,245,'#a6592544')
 for(const r of [78,86,118,131,139,160])ring(r,'#c888453d',r===139?2:1)
 c.save();c.rotate(t*.035)
 for(let i=0;i<96;i++){
   c.rotate(tau/96)
   path('M0 -142V-'+(i%8?148:158),'#e2aa626e',i%8?1:2)
   if(i%4===0)path('M0 -85Q-19 -97 0 -130Q19 -97 0 -85M0 -100L0 -124','#e4ab5c75')
 }
 c.restore()
 ring(160,'#ffd18b',2,progress)
 const a=tau*(progress-.25),x=160*Math.cos(a),y=160*Math.sin(a)
 glow(x,y,32,'#ffad44');glow(x,y,9,'#fff')
 for(const sign of [-1,1]){
   c.save();c.scale(sign,1)
   path('M0 -19C45 -23 55 -68 95 -48Q112 -41 119 -57Q100 -49 86 -59C55 -74 31 -34 0 -35','#f6ba64',2.6)
   path('M0 -27C45 -32 54 -73 99 -52M119 -57L0 77','#edc487',1.2)
   path('M0 -138L-10 -104L0 -113L0 101L-9 111L0 81','#ffdd9a',2)
   c.restore()
 }
 glow(0,-24,91,'#fc911680');glow(0,-26,29,'#ffd576')
 c.restore()
 c.save();c.globalAlpha=1-release
 line('T H E   R A M A Y A N A',-206,15,4,'#e9bd80')
 line('A journey through the ages',248,48,0,'#ffebc9')
 const k=240*progress
 path('M-240 300H240','#ab895159')
 path('M-240 300H'+(2*k-240),'#ffce80',2)
 glow(2*k-240,300,14,'#ffae57')
 line(progress<1?'PREPARING THE JOURNEY   '+String(Math.floor(progress*100)).padStart(2,'0')+'%':'IT’S TIME TO BEGIN',349,15,3,'#f2cf97','Arial')
 c.restore()
 glow(0,-28,300+release*680,'rgba(255,186,88,'+(release*.85)+')')
}
export function begin(tasks,reduced){
 const canvas=document.createElement('canvas'),stage=document.querySelector('main')
 canvas.id='prelude';canvas.setAttribute('role','progressbar')
 canvas.setAttribute('aria-label','Preparing the Ramayana')
 canvas.style.cssText='position:fixed;inset:0;z-index:2000;width:100vw;height:100dvh;pointer-events:auto;touch-action:none'
 document.body.append(canvas)
 stage.inert=true
 const extra=['opening','duality','devotees'].map(name=>{
   const img=new Image();img.src='art/'+name+'.png';return img.decode()
 })
 const queue=[...tasks,...extra,document.fonts.ready,...Array.from(document.images,img=>img.decode())]
 let count=0,ready=0,shown=0,removed=false
 const start=performance.now()
 function done(){
   if(removed)return
   removed=true;stage.inert=false;canvas.remove()
   document.documentElement.classList.remove('preparing')
 }
 document.documentElement.classList.add('preparing')
 const timer=setTimeout(done,30000)
 for(const task of queue)Promise.resolve(task).then(finish,finish)
 function finish(){if(++count===queue.length)ready=performance.now()}
 function frame(now){
   if(removed)return
   const t=(now-start)/1000
   const ratio=Math.min(2,devicePixelRatio)
   const w=Math.round(innerWidth*ratio),h=Math.round(innerHeight*ratio)
   if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
   const remaining=ready?(now-Math.max(start+(reduced?0:1450),ready))/1000:-1
   shown=reduced?count/queue.length:Math.min(count/queue.length,t/1.45)
   const release=Math.min(1,Math.max(0,(remaining-.62)/.74))
   canvas.setAttribute('aria-valuenow',Math.floor(shown*100))
   drawPrelude(canvas,reduced?0:t,shown,release)
   canvas.style.opacity=1-release*release
   if(release===1||(ready&&reduced)){clearTimeout(timer);done()}
   else requestAnimationFrame(frame)
 }
 frame(start)
}
