import * as T from './lib/three.module.min.js'
import {RoundedBoxGeometry} from './lib/round.js'
import {product,lights,studio,makeRenderer} from './product.js'

// Illustrative cab profiles, in scene units. No homologation data.
export const fleet=[
 {name:'Mercedes-Benz Accelo 1016',length:4.72,r:.405,width:2.06,height:2.55,cab:1.84},
 {name:'Volkswagen Delivery 11.180',length:5.36,r:.442,width:2.16,height:2.68,cab:1.96},
 {name:'IVECO Tector 170E28',length:6.02,r:.515,width:2.33,height:3.04,cab:2.19}
]
export const finishes={Blanco:'#f2f3f5',Grafito:'#393e4a',Plata:'#acb6be',Rojo:'#cc241c',Azul:'#14519c'}
const pi=Math.PI,half=pi/2
const material=(color,metalness=.15,roughness=.44)=>new T.MeshStandardMaterial({color,metalness,roughness})
const steel=material('#a8b2bd',.64,.34),chrome=material('#e0e6ec',.72,.2),rubber=material('#202127',.02,.89),tread=material('#2b2c30',.04,.8),trim=material('#262b33'),dark=material('#11141b'),frame=material('#3e4651'),amber=material('#ff9916'),red=material('#ed3021'),white=material('#fefefe'),glass=material('#233849',.55,.19),reflection=material('#425968',.55,.17)
function mesh(parent,geo,m,x,y,z){
 const o=new T.Mesh(geo,m)
 o.position.set(x,y,z);parent.add(o);return o
}
function box(g,m,x,y,z,w,h,d,r=0){
 return mesh(g,r?new RoundedBoxGeometry(w,h,d,1,Math.min(w/2,h/2,d/2,r)):new T.BoxGeometry(w,h,d),m,x,y,z)
}
function cyl(g,m,x,y,z,r,h,n=28,axis='z'){
 const o=mesh(g,new T.CylinderGeometry(r,r,h,n),m,x,y,z)
 if(axis==='z')o.rotation.x=half
 if(axis==='x')o.rotation.z=half
 return o
}
function rod(g,m,a,b,r){
 const p=new T.Vector3(...a),q=new T.Vector3(...b),mid=p.clone().lerp(q,.5)
 const obj=cyl(g,m,mid.x,mid.y,mid.z,r,p.distanceTo(q),8,'y')
 obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),q.sub(p).normalize())
}
function polygon(g,m,pts,z){
 const shape=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)))
 const geo=new T.ShapeGeometry(shape)
 if(z<0){const a=geo.index.array;for(let i=0;i<a.length;i+=3){const swap=a[i];a[i]=a[i+2];a[i+2]=swap}geo.computeVertexNormals()}
 mesh(g,geo,m,0,0,z)
}
// Bake fixed parts per material. Wheels, grille and running gear share draw calls.
function batch(g){
 const groups=new Map()
 g.updateMatrixWorld(true)
 g.traverse(o=>{
  if(!o.isMesh)return
  const m=o.material
  if(!groups.has(m))groups.set(m,{p:[],n:[],i:[],uv:[]})
  const a=groups.get(m),geo=o.geometry.clone().applyMatrix4(o.matrixWorld),offset=a.p.length/3
  a.p.push(...geo.attributes.position.array);a.n.push(...geo.attributes.normal.array)
  if(m.map)a.uv.push(...geo.attributes.uv.array)
  for(let i=0;i<(geo.index?.count||geo.attributes.position.count);i++)a.i.push(offset+(geo.index?geo.index.array[i]:i))
  geo.dispose()
 })
 g.clear()
 for(const [m,a] of groups){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(a.p,3));geo.setAttribute('normal',new T.Float32BufferAttribute(a.n,3))
  if(m.map)geo.setAttribute('uv',new T.Float32BufferAttribute(a.uv,2))
  geo.setIndex(a.i);mesh(g,geo,m,0,0,0)
 }
 return g
}
function tire(g,x,r,s,rear){
 const z=s*1.015,face=z+s*.121
 if(rear)cyl(g,rubber,x,r,s*.769,r,.228,36)
 cyl(g,rubber,x,r,z,r*.99,.232,40)
 const circle=(mat,offset,radius,depth,n=32)=>cyl(g,mat,x,r,face+s*offset,r*radius,depth,n)
 circle(tread,-.003,.935,.023);circle(rubber,.006,.86,.016)
 circle(steel,.013,.61,.024);circle(frame,.026,.53,.013);circle(steel,.034,.462,.014)
 circle(chrome,.05,.245,.045);circle(rear?frame:steel,.09,.166,.06)
 for(let k=0;k<8;k++){
  const a=k*pi/4,dx=Math.cos(a)*r,dy=Math.sin(a)*r
  cyl(g,dark,x+dx*.394,r+dy*.394,face+s*.044,r*.063,.008,10)
  cyl(g,chrome,x+dx*.218,r+dy*.218,face+s*.072,.015,.022,6)
 }
 for(let k=0;k<40;k++){
  const a=k*pi/20
  box(g,tread,x+Math.cos(a)*r*.977,r+Math.sin(a)*r*.977,z,.022,r*.137,.214).rotation.z=a
 }
}
function cabin(g,index,body,front){
 const {width,height,cab,r}=fleet[index],q=width*.5,base=r*.85,B=front-cab
 const top=height-.12,low=height*.66,split=r*2.25
 function part(m,x,y,z,w,h,d,round=0){return box(g,m,front+x,y,z,w,h,d,round)}
 // Formed shell and swept windscreen
 part(body,-cab/2,(top+split)/2,0,cab,top-split,width,.136)
 part(body,-cab/2-.055,top,0,cab-.1,.194,width-.04,.09)
 part(body,-.29,(split+base)/2,0,.58,split-base+.15,width-.04,.075)
 part(body,-cab+.125,split-.123,0,.25,.38,width-.05,.035)
 const pitch=index===0?.085:index===1?.14:.115
 const windshield=(m,offset,y,h,d,r)=>{const o=part(m,.008+offset,y,0,.058,h,d,r);o.rotation.z=pitch;return o}
 windshield(dark,.045,(top+low)/2,top-low-.045,width-.125,.026)
 windshield(glass,.061,(top+low)/2+.013,top-low-.128,width-.205,.026)
 part(dark,-.026,top-.026,0,.18,.079,width-.14,.026)
 part(trim,.09,low+.048,0,.053,.073,width-.216,.012)
 part(body,-cab-.007,top-.4,0,.024,.755,width-.17,.012)
 part(dark,-cab-.026,top-.44,0,.031,.492,width*.57,.015)
 part(glass,-cab-.044,top-.44,0,.012,.445,width*.54)
 for(let i=0;i<5;i++)part(steel,-cab-.048,top-.96,-.66+i*.33,.016,.31,.018)
 for(const s of [-1,1]){
  // Side glass, pressed door seams and mirror stays
  const win=[[B+.16,top-.112],[front-.17,top-.112],[front-.084,low+.023],[front-.58,low-.095],[B+.16,low-.095]]
  polygon(g,dark,win,s*(q+.003))
  const center=[front-cab*.54,(top+low)/2]
  const inn=win.map(([x,y])=>[x*.927+center[0]*.073,y*.905+center[1]*.095])
  polygon(g,glass,inn,s*(q+.009))
  polygon(g,reflection,[inn[0],inn[1],[inn[1][0]+.014,inn[1][1]-.085],[inn[0][0],inn[0][1]-.262]],s*(q+.011))
  part(trim,-cab+.404,(top+low)/2-.042,s*(q+.017),.043,top-low-.053,.02)
  part(frame,-cab+.126,(top+split)/2,s*q,.009,top-split-.18,.009)
  part(frame,-.113,(low+split)/2,s*q,.01,low-split-.045,.012)
  part(trim,-cab+.319,low-.224,s*(q+.015),.216,.064,.038,.014)
  part(steel,-cab+.319,low-.214,s*(q+.038),.168,.02,.012)
  part(amber,-.222,split+.105,s*q,.12,.048,.04,.009)
  part(body,-cab*.5,split+.02,s*(q-.036),cab-.24,.091,.112,.03)
  for(let k=0;k<2;k++)rod(g,trim,[front-.213,low+.19+k*.41,s*q],[front-.049,low+.17+k*.404,s*(q+.221)],.018)
  part(trim,-.04,low+.38,s*(q+.23),.139,.37,.197,.04)
  part(steel,-.117,low+.38,s*(q+.23),.01,.30,.143)
  part(trim,-.04,low+.087,s*(q+.235),.134,.147,.177,.025)
  const z=s*q*.49
  rod(g,dark,[front+.14,low+.058,z-.28],[front+.127,low+.156,z+.08],.012)
  rod(g,trim,[front+.131,low+.145,z-.244],[front+.131,low+.161,z+.328],.015)
  part(white,-.083,top+.062,s*(q-.22),.098,.05,.125,.017)
  part(trim,-.37,base+.061,s*(q-.12),.44,.1,.286,.026)
  for(let k=0;k<2;k++)part(steel,-.4,base+.1+k*.226,s*(q-.026),.366,.044,.191)
 }
 // Three fascia layouts with different grille, lights and bumper profiles
 const grilleW=width*(index===0?.59:index===1?.86:.733)
 part(index===0?trim:dark,.024,(low+split)/2,0,.085,low-split-.093,grilleW,.042)
 const rows=[3,4,5][index]
 for(let k=0;k<rows;k++)part(index===1?chrome:frame,.071,split+.111+k*(low-split-.211)/(rows-1),0,.049,index===1?.039:.054,grilleW-.083-k*.016,.012)
 const grilleY=(low+split)/2
 if(index!==2){
  cyl(g,chrome,front+.114,grilleY,0,.154,.036,32,'x')
  cyl(g,trim,front+.137,grilleY,0,.132,.023,32,'x')
  if(index===0)for(let k=0;k<3;k++)rod(g,chrome,[front+.154,grilleY,0],[front+.154,grilleY+.125*Math.cos(k*2*pi/3),.125*Math.sin(k*2*pi/3)],.012)
  else for(const s of [-1,1]){
   rod(g,chrome,[front+.154,grilleY+.084,.059*s],[front+.154,grilleY-.018,0],.013)
   rod(g,chrome,[front+.154,grilleY+.036,.114*s],[front+.154,grilleY-.082,.05*s],.014)
   rod(g,chrome,[front+.154,grilleY-.082,.05*s],[front+.154,grilleY-.011,0],.014)
  }
 }else{
  part(steel,.103,grilleY+.127,0,.049,.109,.52,.018)
  part(trim,.128,grilleY+.127,0,.008,.067,.475)
 }
 part(index===2?frame:body,-.061,base+.233,0,.33,.471,width+.026,.078)
 part(trim,.104,base+.212,0,.05,.248,width*.52,.023)
 part(white,.137,base+.22,0,.012,.12,.393)
 part(trim,-.021,base-.013,0,.266,.084,width-.14,.022)
 for(const s of [-1,1]){
  const y=base+(index===0?.324:.356)
  part(trim,.101,y,s*q*.772,.067,.232,.419,.03)
  part(chrome,.138,y,s*q*.772,.028,.163,.374,.014)
  for(let j=0;j<2;j++)cyl(g,white,front+.156,y,s*(q*.77-.104+j*.14),.06,.015,16,'x')
  part(amber,.159,y,s*(q*.772+.153),.028,.14,.062)
  part(dark,.106,base+.073,s*q*.802,.029,.1,.251)
  part(white,.122,base+.073,s*q*.802,.015,.061,.143)
 }
}
function build(index){
 const {length:L,r,cab,width,height}=fleet[index]
 const body=material('#f2f3f5',.23,.27)
 const g=new T.Group(),end=-(L+cab+.22)/2,start=end+L,front=start+cab+.22
 const deck=2*r+.274,axles=[end+L*.31,front-cab*.58]
 box(g,dark,start+.12,deck-.28,0,.20,.32,1.72)
 for(const x of axles)cyl(g,dark,x,r,0,.096,2.08)
 for(const s of [-1,1]){
  box(g,trim,-.05,deck-.259,s*.45,front-end-.28,.312,.143)
  for(let j=0;j<2;j++){
   const x=axles[j]
   tire(g,x,r,s,j===0)
   for(let k=0;k<12;k++){
    const a=(k+.5)*pi/12
    box(g,j?body:trim,x+Math.cos(a)*(r+.076),r+Math.sin(a)*(r+.076),s*.967,.084,.29*r+.03,.396).rotation.z=a
   }
   box(g,dark,x-r-.08,r*.69,s*.97,.045,r*.94,.336)
  }
  const center=(axles[0]+axles[1])/2
  box(g,steel,center,deck-.441,s*.714,1.26,.493,.555,.08)
  for(const x of [-.406,.406])box(g,trim,center+x,deck-.441,s*.714,.072,.512,.572)
  for(let j=0;j<2;j++)box(g,steel,center-.17,deck-.704+j*.206,s*1.067,start-axles[0]-.746,.09,.06)
  box(g,frame,end+.543,deck-.391,s*.756,.76,.393,.479,.028)
  box(g,steel,end+.543,deck-.391,s*.996,.675,.303,.021)
  box(g,white,end+L/2,deck-.056,s*1.174,L,.115,.065)
  for(let k=0;k<L-.1;k+=.4)box(g,red,end+k+.1,deck-.056,s*1.21,.174,.064,.008)
  for(const x of [end,start])box(g,frame,x,deck+.314,s*1.164,.066,.69,.071)
  box(g,trim,start+.044,(height+deck)/2-.027,s*1.094,.095,height-deck-.025,.089)
  box(g,trim,end+.26,deck-.503,s*.739,.119,.211,.677,.03)
  for(let j=0;j<3;j++){
   box(g,[red,white,amber][j],end+.188,deck-.503,s*(.529+.204*j),.037,.126,.179,.016)
  }
  box(g,frame,end+.286,deck-.421,s*.48,.105,.775,.087)
 }
 box(g,frame,end+L/2,deck-.101,0,L,.167,2.32)
 for(let k=0;k<15;k++)box(g,steel,end+L/2,deck-.016,(k-7)*.152,L-.06,.018,.148)
 box(g,white,end-.039,deck-.054,0,.075,.12,2.389)
 box(g,steel,end+.191,deck-.783,0,.122,.125,2.22)
 for(let k=-3;k<=3;k++){
  box(g,red,end-.079,deck-.054,k*.334,.009,.064,.166)
  box(g,red,end+.127,deck-.783,k*.312,.009,.071,.165)
 }
 box(g,dark,end+.191,deck-.48,0,.072,.175,.432)
 box(g,white,end+.145,deck-.48,0,.026,.109,.365)
 box(g,trim,start+.053,deck+.431,0,.082,.861,2.21)
 box(g,trim,start+.053,height-.162,0,.082,.239,2.21)
 for(let i=-5;i<=5;i++)box(g,frame,start+.053,(height+deck)/2,i*.192,.061,height-deck-.21,.031)
 cabin(g,index,body,front)
 const root=batch(g)
 return {root,body,L,end,start,deck,axles}
}


export function createFleet(canvas,shadow){
 const renderer=makeRenderer(canvas),scene=new T.Scene(),camera=new T.PerspectiveCamera(28,1,.1,55)
 const root=new T.Group(),body=new T.Group(),gates=new T.Group()
 const leaving=new T.Group()
 root.add(body,gates);scene.add(root,leaving);scene.environment=studio();lights(scene)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const vehicles=new Map(),products=new Map(),hinges=[]
 let car,model,index,gate,cabColor,visible=false,open=false,drag,frameId=0,auto=false,time=0,swap=0,tint
 let turn=.72,angle=turn,tilt=.295,pitch=tilt,zoom=1,size=1,opening=0,inertia=0,span=14
 function selectModel(id){
  if(!products.has(id)){
   const m=product(id,true)
   batch(m.root);products.set(id,m)
  }
  return products.get(id)
 }
 function mount(){
  gates.clear();hinges.length=0
  const {L,deck,end}=car
  const n=Math.round(L/model.w),step=L/n
  function fit(x,z,yaw,width){
   const carrier=new T.Group(),pivot=new T.Group(),part=model.root.clone()
   part.position.y=.322;part.scale.x=width/model.w
   carrier.position.set(x,deck+.02,z);carrier.rotation.y=yaw
   pivot.add(part);carrier.add(pivot);gates.add(carrier)
   hinges.push(pivot)
  }
  for(const s of [-1,1])for(let i=0;i<n;i++)
   fit(end+(i+.5)*step,1.164*s,s>0?0:pi,step-.034)
  fit(end-.019,0,-half,2.288)
 }
 const ctx=shadow.getContext('2d')
 function floor(group,truck,clear){
  const w=shadow.width,h=shadow.height
  if(clear)ctx.clearRect(0,0,w,h)
  const p=new T.Vector3()
  function spot(x,z,r,opacity){
   p.set(x,.01,z).applyMatrix4(group.matrixWorld).project(camera)
   const X=(1+p.x)*w*.5,Y=(1-p.y)*h*.5
   ctx.save();ctx.translate(X,Y);ctx.scale(1,Math.max(.12,Math.sin(pitch)))
   const size=Math.max(2,r*w*zoom/9.6),grad=ctx.createRadialGradient(0,0,0,0,0,size)
   grad.addColorStop(0,'rgba(12,18,34,'+opacity+')');grad.addColorStop(1,'rgba(12,18,34,0)')
   ctx.fillStyle=grad;ctx.fillRect(-size,-size,size*2,size*2);ctx.restore()
  }
  for(let x=truck.end+.32;x<-truck.end;x+=.5)spot(x,0,1.93,.091)
  for(const x of truck.axles)for(const s of [-1,1])spot(x,s, .64,.49)
 }
 function resize(){
  const W=canvas.clientWidth,H=canvas.clientHeight
  if(!W||!H)return
  camera.aspect=W/H
  renderer.setPixelRatio(Math.min(2,devicePixelRatio*1.3,2400/W));renderer.setSize(W,H,false)
  shadow.width=W;shadow.height=H;queue()
 }
 function queue(){if(!frameId&&visible&&car)frameId=requestAnimationFrame(draw)}
 function draw(now){
  frameId=0;if(!visible||!car)return
  const dt=Math.min(45,now-time);time=now
  const t=reduced?1:1-Math.exp(-dt/72)
  if(!drag){
   angle+=(auto?.00052:inertia)*dt;inertia*=Math.exp(-dt/165)
  }
  turn+=(angle-turn)*t;pitch+=(tilt-pitch)*t;zoom+=(size-zoom)*t
  opening+=((open?1:0)-opening)*t*(reduced?1:.58)
  for(const o of hinges)o.rotation.x=opening*1.68
  let dip=0,base=index
  if(swap){
   swap.start??=now
   const k=Math.min(1,(now-swap.start)/790),v=1-k
   const out=k*k*(3-2*k),travel=swap.sign*12/zoom
   dip=v**3*(1+3*k)
   base=swap.previous+(index-swap.previous)*out
   leaving.position.set(-travel*(.72*out+.28*out**3),-1.39,-1.5*out)
   leaving.rotation.y=turn-swap.sign*.4*out
   root.position.set(travel*(.72*dip+.28*dip**3),-1.39,-1.5*dip)
   if(k===1){leaving.clear();swap=null}
  }
  if(tint){
   const k=T.MathUtils.clamp((now-tint.start)/400,0,1)
   car.body.color.lerpColors(tint.body,tint.to,k)
   model.paint.color.lerpColors(tint.gate,tint.end,k);model.inset.color.copy(model.paint.color)
   if(k===1)tint=null
  }
  root.rotation.y=turn+dip*.35;root.position.y=-1.39
  camera.position.set(0,Math.sin(pitch)*span,Math.cos(pitch)*span);camera.lookAt(0,0,0)
  // Allow for the longer wheelbase, open rear panel and steep viewing angles.
  const fit=(1+.066*base+.115*opening)*(1+.38*Math.max(0,Math.sin(pitch)-.3))
  camera.fov=2*Math.atan(Math.max(4.82/camera.aspect,2.91)*fit/(span*zoom))*180/pi
  camera.updateProjectionMatrix()
  const moving=auto||!!swap||!!tint||Math.abs(angle-turn)+Math.abs(tilt-pitch)+Math.abs(zoom-size)+Math.abs(Number(open)-opening)>.0009||Math.abs(inertia)>.00001
  renderer.motion=moving
  renderer.render(scene,camera);floor(root,car,true)
  if(swap)floor(leaving,swap.truck,false)
  if(moving)queue()
 }
 function set(i,n,color,cab){
  if(i===index&&n===gate&&color===model?.hex&&cab===cabColor)return
  const changed=i!==index,variant=n!==gate
  if(changed){
   if(!vehicles.has(i))vehicles.set(i,build(i))
   leaving.clear();swap=null;root.position.set(0,-1.39,0)
   if(index!=null&&!reduced&&visible){
    leaving.add(car.root,...gates.children.slice())
    swap={truck:car,previous:index,sign:i>index?1:-1}
   }
   car=vehicles.get(i);body.clear();body.add(car.root)
   index=i
  }
  if(variant){model=selectModel(n);gate=n}
  if(changed||variant)mount()
  if(reduced||!visible||changed||variant){
   tint=null;model.setColor(color);car.body.color.set(cab)
  }else tint={start:performance.now(),body:car.body.color.clone(),to:new T.Color(cab),gate:model.paint.color.clone(),end:new T.Color(color)}
  model.hex=color;cabColor=cab;queue()
 }
 function spin(on){auto=on;inertia=0;canvas.dispatchEvent(new CustomEvent('turning',{detail:on}));queue()}
 function view(target){
  spin(false)
  angle+=Math.atan2(Math.sin(target-angle),Math.cos(target-angle));tilt=.295;size=1;queue()
 }
 function magnify(delta){size=T.MathUtils.clamp(size+delta,.74,1.65);queue()}
 canvas.onpointerdown=e=>{
  if(!e.isPrimary)return
  canvas.setPointerCapture(e.pointerId);spin(false)
  drag={x:e.clientX,y:e.clientY,tilt,time:performance.now()}
 }
 canvas.onpointermove=e=>{
  if(!drag||!e.isPrimary)return
  const dx=(e.clientX-drag.x)*6.4/canvas.clientWidth,now=performance.now()
  angle+=dx;inertia=T.MathUtils.clamp(dx/Math.max(10,now-drag.time),-.004,.004)
  tilt=T.MathUtils.clamp(drag.tilt+(e.clientY-drag.y)*.005,.045,1.13)
  drag.x=e.clientX;drag.time=now;queue()
 }
 canvas.onlostpointercapture=()=>{if(drag&&performance.now()-drag.time>55)inertia=0;drag=null;queue()}
 canvas.ondblclick=()=>view(.72)
 canvas.onkeydown=e=>{
  if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home',' ','+','-'].includes(e.key)){
   e.preventDefault()
   if(e.key===' ')return spin(!auto)
   if(e.key==='Home')return view(.72)
   if(e.key==='+'||e.key==='-')return magnify(e.key==='+'?.16:-.16)
   spin(false);angle+=({ArrowLeft:-1,ArrowRight:1}[e.key]||0)*pi/8
   tilt=T.MathUtils.clamp(tilt+({ArrowUp:1,ArrowDown:-1}[e.key]||0)*.12,.045,1.13)
   queue()
  }
 }
 new ResizeObserver(resize).observe(canvas)
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible){resize();queue()}}).observe(canvas)
 resize()
 return {set,view,spin,magnify,unfold(v){open=v;queue()},resize}
}
