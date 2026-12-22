import * as T from './lib/three.module.min.js'
import {RoundedBoxGeometry} from './lib/round.js'
import {Raster,rendererFor} from './raster.js'
export function makeRenderer(canvas){
 const backend=rendererFor(canvas)
 return backend instanceof Raster?backend:new T.WebGLRenderer({canvas,...backend.opts,context:backend.context})
}
const pi=Math.PI, H=.60
function texture(w,h,draw){
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 draw(canvas.getContext('2d'),w,h)
 const map=new T.CanvasTexture(canvas)
 map.anisotropy=4
 return map
}
export function studio(){
 const env=texture(512,256,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h)
  for(const [n,color] of [[0,'#e6edff'],[.42,'#8490a8'],[.48,'#313237'],[.55,'#282930'],[.8,'#888787'],[1,'#eee']])g.addColorStop(n,color)
  c.fillStyle=g;c.fillRect(0,0,w,h)
  c.fillStyle='#fff';for(const x of [12,167,300,410])c.fillRect(x,52,56,61)
  c.fillRect(0,134,w,5)
 })
 env.mapping=T.EquirectangularReflectionMapping
 env.colorSpace=T.SRGBColorSpace
 return env
}
const grain=texture(256,256,(ctx,w,h)=>{
 const im=ctx.createImageData(w,h)
 let seed=1223
 for(let i=0;i<im.data.length;i+=4){
  seed=(seed*16807)%2147483647
  im.data[i]=im.data[i+1]=im.data[i+2]=seed%256;im.data[i+3]=255
 }
 ctx.putImageData(im,0,0)
})
grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(3,2)
const basePaint=new T.MeshStandardMaterial({roughness:.38,metalness:.025,bumpMap:grain,bumpScale:.00014,envMapIntensity:.43})
const iron=new T.MeshStandardMaterial({color:0x11151c,metalness:.72,roughness:.265})
const steel=new T.MeshStandardMaterial({color:0xaab2c2,metalness:.8,roughness:.29})
const black=new T.MeshStandardMaterial({color:0x070709,roughness:.77})
export function product(id,compact=false){
 const paint=basePaint.clone()
 const root=new T.Group(),w=id/1000,r=.048,third=(w-2*r)/3,divider=third/2
 const bar=id!==1800
 const map=texture(2048,640,(c,W,Y)=>{
  c.fillStyle='#fff';c.fillRect(0,0,W,Y)
  c.scale(W/w,Y/H);c.translate(w/2,H/2)
  function shade(x,y,b,h,blur,offset,alpha){
   c.save();c.shadowColor='rgba(0,0,0,'+alpha+')';c.shadowBlur=blur*1000;c.shadowOffsetY=offset*1000
   c.fillStyle='white';c.fillRect(x-b/2,y-h/2,b,h);c.restore()
  }
  for(let s of [-1,1]){
   shade(0,s*(H-r)/2,w,r,.032,.021,.8)
   shade(s*(w-r)/2,0,r,H,.04,.005,.76)
   shade(s*divider,0,r,H-r,.027,.007,.52)
   for(const t of [.078,.166])shade(0,t*s,w-r,.032,.022,.016,.8)
   shade(s*(w/2-.236),0,.084,.07,.026,.013,.67)
   if(bar)shade(s*(w/2-.209),0,.33,.013,.017,.023,.72)
  }
  if(id===2340){
   c.strokeStyle='#999';c.lineWidth=.0018;c.strokeRect(-.111,-.022,.222,.044)
   c.scale(.001,.001);c.font='bold 42px Arial';c.textAlign='center';c.textBaseline='middle'
   c.strokeStyle='#999';c.lineWidth=1.6;c.strokeText('AVIANTO',0,2,191)
  }
 })
 map.colorSpace=T.SRGBColorSpace
 const inset=paint.clone();inset.map=map
 function part(g,x,y,z,m=paint){
  const obj=new T.Mesh(g,m);obj.position.set(x,y,z);root.add(obj);return obj
 }
 function box(x,y,z,a,b,d,radius=.003,m){
  return part(compact?new T.BoxGeometry(a,b,d):new RoundedBoxGeometry(a,b,d,2,radius),x,y,z,m)
 }
 function cyl(x,y,z,r,l,m,axis='x',n=32){
  const obj=part(new T.CylinderGeometry(r,r,l,compact?Math.min(n,10):n),x,y,z,m)
  if(axis==='x')obj.rotation.z=pi/2
  if(axis==='z')obj.rotation.x=pi/2
  return obj
 }
 box(0,0,-.019,w-.026,H-.022,.022,.005)
 part(new T.PlaneGeometry(w,H),0,0,-.0078,inset)
 for(const s of [-1,1]){
  box(0,s*(H-r)/2,0,w,r,.063,.004)
  box(s*(w-r)/2,0,0,r,H-2*r+.001,.063,.004)
  box(s*divider,0,.009,r,H-2*r,.046,.0036)
  for(let j=-1;j<=1;j++){
   for(const y of [.078,.166]){
    box(j*third,s*y,.006,third-r+.005,.033,.033,.003)
   }
  }
  // The back plate returns into the top and bottom rails.
  box(0,s*.219,-.031,w-.072,.042,.005,.002)
  // Latch plate and retaining hardware
  const x=s*(w/2-.232)
  box(x,0,-.003,.062,.065,.013,.004,iron)
  for(let t of [-1,1]){
   box(x,t*.024,.001,.084,.025,.011,.005,iron)
   for(let k of [-1,1]){
    cyl(x+k*.030,t*.024,.007,.007,.004,black,'z')
    cyl(x+k*.030,t*.024,.010,.0055,.004,steel,'z',6)
    cyl(x+k*.030,t*.024,.0121,.002,.0006,iron,'z',6)
   }
   box(x+t*.013,0,.017,.006,.053,.046,.002,iron)
   box(x+t*.013,0,.041,.006,.042,.016,.002,iron)
  }
  if(bar){
   const u=s*(w/2-.066)
   cyl(s*(w/2-.216),0,.024,.008,.335,iron)
   box(u,0,.002,.032,.061,.021,.004,iron)
   cyl(u,0,.023,.013,.033,iron,'z')
   cyl(u,0,.041,.008,.004,steel,'z',6)
   cyl(u,0,.043,.006,.003,iron,'z',6)
   const start=s*(w/2-.066)
   cyl(start,.303,0,.019,.009,iron,'y')
   const path=new T.CurvePath()
   const pt=(a,b)=>new T.Vector3(start+s*a,.3+b,0)
   path.add(new T.LineCurve3(pt(0,0),pt(0,.020)))
   path.add(new T.QuadraticBezierCurve3(pt(0,.020),pt(0,.039),pt(.019,.039)))
   path.add(new T.LineCurve3(pt(.019,.039),pt(.087,.039)))
   part(new T.TubeGeometry(path,compact?7:36,.0086,compact?6:20,false),0,0,0,iron)
   cyl(start+s*.087,.339,0,.0085,.002,black)
  }else box(s*(w/2-.069),.132,.004,.017,.233,.034,.002)
 }
 for(const x of [0,w/2-.169,-w/2+.169]){
  box(x,-.308,-.006,.077,.036,.046,.007)
  cyl(x,-.322,-.006,.023,.077,paint)
  for(const s of [-1,1]){
   cyl(x+s*.039,-.322,-.006,.012,.002,iron)
   cyl(x+s*.040,-.322,-.006,.0085,.002,black)
  }
 }
 return {root,w,inset,paint,setColor(color){paint.color.set(color);inset.color.copy(paint.color)},dispose(){
  root.traverse(o=>o.geometry?.dispose());map.dispose();inset.dispose();paint.dispose()
 }}
}
export function lights(scene){
 scene.add(new T.HemisphereLight(0xfffcff,0xe0dce1,1.06))
 function add(x,y,z,power,tint){
  const light=new T.DirectionalLight(tint,power);light.position.set(x,y,z);scene.add(light)
 }
 add(-2,4,2.8,2.28,0xfff9f4);add(3,1,-2,2.75,0xe8f1ff)
 add(1.2,-1,3,.4,0xffffff)
}
export function createViewer(canvas,overlay){
 const renderer=makeRenderer(canvas)
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(25,1,.05,20),pivot=new T.Group()
 scene.add(pivot);scene.environment=studio();lights(scene)
 const cache=new Map()
 function getModel(n){
  if(!cache.has(n))cache.set(n,product(n))
  return cache.get(n)
 }
 const idle=window.requestIdleCallback?.bind(window)||((fn)=>setTimeout(fn,140))
 idle(()=>{getModel(1500);idle(()=>{getModel(1800);idle(()=>getModel(2340))})})
 let flight=null,tint=null,lastColor,photos=false,lastTruck,lastZone
 const previousPivot=new T.Group()
 scene.add(previousPivot)
 const shadow=document.querySelector('.shadow')
 const smooth=u=>u*u*(3-2*u)
 function finishFlight(){
  previousPivot.clear();pivot.position.set(0,0,0);pivot.scale.setScalar(1)
  flight=null;shadow.style.opacity=''
 }
 function travel(now){
  let a=0
  if(flight){
   const f=flight
   f.start??=now
   const t=Math.min(1,(now-f.start)/790),out=smooth(Math.min(1,t/.93)),arrival=Math.min(1,Math.max(0,(t-.025)/.975))
   const rest=(1-arrival)**3*(1+3*arrival)-.042*Math.sin(Math.PI*arrival)**2
   // Keep the entry and exit beyond the frustum, even in a wide, short window.
   const edge=camera.aspect*(camera.position.z+1.65)*Math.tan(camera.fov*pi/360)+model.w*.85
   const path=u=>f.sign*(f.span*u+Math.max(0,edge-f.span)*u**5)
   previousPivot.position.set(-path(out),.08*Math.sin(out*Math.PI),-.58*out)
   previousPivot.rotation.set(f.pitch-.13*out,f.yaw-f.sign*.94*out,f.roll+f.sign*.23*out)
   pivot.position.set(path(rest),-.065*Math.sin(rest*Math.PI),-.6*rest)
   a=rest*f.sign
   shadow.style.opacity=String(1-.65*Math.sin(t*Math.PI))
   if(t===1)finishFlight()
  }
  if(tint){
   tint.start??=now
   const t=Math.min(1,(now-tint.start)/490)
   model.paint.color.lerpColors(tint.from,tint.to,smooth(t));model.inset.color.copy(model.paint.color)
   a+=.17*Math.sin(Math.PI*t)
   if(t===1)tint=null
  }
  return a
 }
 let model,id,im=0,request,previous=0,spin=false,visible=true,hold=false
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let yaw=reduced?.44:1.05,target=.44,pitch=.21,tilt=.21,velocity=0,roll=.117
 const pins=[...document.querySelectorAll('.pin')]
 const points=[new T.Vector3(),new T.Vector3(),new T.Vector3()]
 function placePins(){
  const s=model.w
  points[0].set(-s/2+.23,0,.055)
  points[1].set(s/2-.066,.315,0)
  points[2].set(s/2-.17,-.32,0)
  pins.forEach((el,i)=>{
   const p=points[i].applyMatrix4(pivot.matrixWorld).project(camera)
   el.style.left=(p.x+1)*50+'%'
   el.style.top=(1-p.y)*50+'%'
   el.hidden=!!flight||!!tint||!!hold||spin||Math.abs(yaw-target)>.035||Math.cos(yaw)<.64||(i===1&&id===1800)
  })
 }
 function draw(now){
  request=0
  if(!visible||!model)return
  let dt=Math.min(40,now-previous)/16.67;previous=now
  if(!hold){
   target+=(spin?.008:velocity)*dt;velocity*=Math.pow(.927,dt)
  }
  yaw+=(target-yaw)*(1-Math.pow(.83,dt))
  pitch+=(tilt-pitch)*(1-Math.pow(.8,dt))
  const drift=travel(now)
  renderer.motion=!!flight||!!tint||spin||Math.abs(yaw-target)+Math.abs(pitch-tilt)+Math.abs(velocity)>.001
  pivot.rotation.set(pitch,yaw+drift*.94,roll-.17*drift,'XYZ')
  renderer.render(scene,camera);placePins()
  document.querySelector('.shadow').style.scale=(.15+.85*Math.abs(Math.cos(yaw)))+' 1'
  if(flight||tint||spin||Math.abs(yaw-target)+Math.abs(pitch-tilt)+Math.abs(velocity)>.00015)queue()
 }
 function queue(){if(!request)request=requestAnimationFrame(draw)}
 let bufferKey
 function resize(){
  if(!model)return
  const W=canvas.clientWidth,Y=canvas.clientHeight,mobile=W<=820,big=canvas.closest('.large')
  const fraction=big?.84:mobile?.91:.662
  const width=Math.min(W*fraction,Y*(big?1.98:mobile?1.46:1.75)*Math.pow(model.w/2.34,.84))
  if(!W||!Y)return
  const dpr=Math.min(devicePixelRatio*1.25,2.3,3250/W),key=W+'x'+Y+'x'+dpr
  if(bufferKey!==key){
   renderer.setPixelRatio(dpr);renderer.setSize(W,Y,false);bufferKey=key
  }
  camera.aspect=W/Y;camera.position.z=model.w*2.04
  camera.fov=2*Math.atan(model.w*Y/(width*2*camera.position.z))*180/pi
  camera.updateProjectionMatrix()
  camera.projectionMatrix.elements[9]=big?0:mobile?.08:.043
  queue()
 }
 function play(val){
  spin=val
  const b=document.querySelector('#play')
  b.setAttribute('aria-pressed',spin);b.textContent=spin?'Ⅱ':'▶'
  b.title=spin?'Pausar':'Giro automático';velocity=0;queue()
 }
 function reset(){roll=.117;
  play(false);target=Math.round(yaw/(2*pi))*2*pi+.44;tilt=.21;queue()
 }
 document.querySelector('#play').onclick=()=>play(!spin)
 canvas.onpointerdown=e=>{
  if(!e.isPrimary)return
  finishFlight()
  canvas.setPointerCapture(e.pointerId);play(false)
  queue();hold={x:e.clientX,y:e.clientY,tilt,time:performance.now()}
 }
 canvas.onpointermove=e=>{
  if(!hold||!e.isPrimary)return
  const dx=(e.clientX-hold.x)*5.8/canvas.clientWidth,now=performance.now()
  target+=dx;velocity=T.MathUtils.clamp(dx*15/Math.max(8,now-hold.time),-.11,.11)
  tilt=T.MathUtils.clamp(hold.tilt+(e.clientY-hold.y)*.004,-.58,.58)
  hold.x=e.clientX;hold.time=now;queue()
 }
 canvas.onlostpointercapture=()=>{if(hold&&performance.now()-hold.time>70)velocity=0;hold=false;queue()}
 canvas.ondblclick=reset
 canvas.onkeydown=e=>{
  if(e.key===' '){play(!spin);e.preventDefault()}
  if(e.key==='Home'){reset();e.preventDefault()}
  if(e.key.startsWith('Arrow')){
   play(false);e.preventDefault()
   target+=({ArrowRight:1,ArrowLeft:-1}[e.key]||0)*pi/8
   tilt=T.MathUtils.clamp(tilt+({ArrowUp:-1,ArrowDown:1}[e.key]||0)*.12,-.58,.58)
   queue()
  }
 }
 new ResizeObserver(resize).observe(canvas)
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)queue();else{finishFlight();if(tint){model.setColor(lastColor);tint=null}}}).observe(canvas)
 // Map the 3D face to four measured corners of each truck panel.
 let simulator
 const ortho=new T.OrthographicCamera(-1,1,1,-1,.01,10)
 ortho.position.z=2
 function project(truck,zone){
  if(!simulator){
   simulator=makeRenderer(overlay)
   simulator.autoClear=false
  }
  let [W,Y]=truck.size
  simulator.setSize(W*2,Y*2,false);simulator.clear()
  const old=pivot.rotation.clone(),pos=pivot.position.clone();pivot.position.set(0,0,0);pivot.rotation.set(0,0,0);previousPivot.visible=false
  truck.faces.forEach(([side,...pts])=>{
   if(zone!=='Todo'&&zone!==side)return
   const [a,b,c,d,e,f,g,h]=pts.map((v,i)=>i%2?1-2*v/Y:2*v/W-1)
   const det=(c-e)*(h-f)-(g-e)*(d-f)
   const u=((a-c+e-g)*(h-f)-(b-d+f-h)*(g-e))/det
   const v=((b-d+f-h)*(c-e)-(a-c+e-g)*(d-f))/det
   const map=new T.Matrix4().set(c*(1+u)-a,g*(1+v)-a,0,a,d*(1+u)-b,h*(1+v)-b,0,b,0,0,-.2,-.4,u,v,0,1)
   const norm=new T.Matrix4().set(1/model.w,0,0,.5,0,-1/H,0,.5,0,0,1,0,0,0,0,1)
   ortho.projectionMatrix.copy(map.multiply(norm))
   simulator.clearDepth();simulator.render(scene,ortho)
  })
  pivot.position.copy(pos);pivot.rotation.copy(old);previousPivot.visible=true;queue()
 }
 return {set(n,color,truck,zone,showPhotos=false){
  const changed=id!==n, recolor=color!==lastColor
  if(changed){
   const old=model,dir=n>id?1:-1
   const lastFov=Math.tan(camera.fov*pi/360)
   if(old){
    finishFlight();pivot.remove(old.root)
    if(visible&&!reduced){
     previousPivot.add(old.root)
     flight={yaw,pitch,roll,sign:dir,span:n/1000*1.18}
    }
    play(false);yaw=target=.44;pitch=tilt=.21;roll=.117
   }
   model=getModel(n);pivot.add(model.root);id=n;tint=null;model.setColor(color);resize()
   if(flight)previousPivot.scale.setScalar((model.w/old.w)*Math.tan(camera.fov*pi/360)/lastFov)
  }else if(recolor){
   if(!reduced&&visible&&!showPhotos)tint={from:model.paint.color.clone(),to:new T.Color(color)}
   else {tint=null;model.setColor(color)}
   queue()
  }
  if(showPhotos&&(changed||recolor||!photos||lastTruck!==truck||lastZone!==zone)){
   cancelAnimationFrame(im)
   im=requestAnimationFrame(()=>{if(photos){model.setColor(color);project(truck,zone)}})
  }
  lastColor=color;photos=showPhotos;lastTruck=truck;lastZone=zone
 },resize,reset,pose(mode){
  play(false);const turn=Math.round(yaw/(2*pi))*2*pi
  target=turn+({front:0,back:pi,side:pi/2,perspective:.44}[mode]||0)
  roll=mode==='perspective'?.117:0;tilt=mode==='perspective'?.21:0
  if(reduced){yaw=target;pitch=tilt}
  queue()
 }}
}

export function technicalPreview(canvas){
 const renderer=new Raster({canvas}),camera=new T.PerspectiveCamera(29,1,.02,15)
 const scene=new T.Scene(),group=new T.Group()
 scene.add(group)
 let requested,current,selected,visible=false,raf=0,angle=-.65,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,last=0
 const silver=basePaint.clone();silver.color.set('#c0d2e1')
 function animate(now){
  raf=0
  if(!visible||!current)return
  if(!paused&&now-last<50){schedule();return}
  if(!paused)angle+=Math.min(70,now-last)*.00047
  last=now;group.rotation.set(.29,angle,.09);renderer.render(scene,camera)
  if(!paused)schedule()
 }
 function schedule(){if(!raf)raf=requestAnimationFrame(animate)}
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)refresh();schedule()}).observe(canvas)
 canvas.onclick=()=>{paused=!paused;schedule();canvas.setAttribute('aria-pressed',String(!paused))}
 canvas.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();canvas.click()}}
 canvas.setAttribute('aria-pressed',String(!paused))
 function refresh(){
  if(!visible||!requested||requested===selected)return
  const id=requested
  if(current){group.remove(current.root);current.dispose()}
  selected=id;current=product(id,true)
  current.root.traverse(p=>{if(p.material===current.paint)p.material=silver})
  current.inset.color.copy(silver.color)
  group.add(current.root)
  renderer.setSize(570,280);camera.aspect=570/280
  camera.position.z=current.w*1.19;camera.updateProjectionMatrix()
  schedule()
 }
 return id=>{requested=id;refresh()}
}
