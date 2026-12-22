import {createDrawing} from './drawing.js'
import {catalog,palette,trucks,features,galleries} from './catalog.js'
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const img=id=>'img/'+id+'.webp'
const tel='5693412639357'
let model=2340,color='Rojo',truck=trucks[0],zone='Trasera',compare=false,viewer,offline=false
const renderPlan=createDrawing()
let spinPreview,prior=''
const scenes={Rojo:'#ffffff',Azul:'#aedaff','Azul oscuro':'#9abeed',Negro:'#c5cad6',Blanco:'#b4cce0',Gris:'#d6dbdf',Amarillo:'#ffe577',Naranja:'#ffc48c','Verde lima':'#def58b',Verde:'#99e4c3','Verde oliva':'#d7daa3',Violeta:'#d7bbff'}
function paintScene(){
 if(prior===model+color)return
 const stage=$('#miniatures'),colors=Object.keys(catalog[model]),current=colors.indexOf(color)
 const changed=prior!==''
 prior=model+color
 document.documentElement.style.setProperty('--scene',scenes[color])
 stage.replaceChildren()
 for(let shift=-2;shift<=2;shift++){
  const c=colors[(current+shift+colors.length)%colors.length],id=catalog[model][c]
  const b=button(stage,'',()=>{
   if(shift===0){open(Object.values(catalog[model]),current);return}
   color=c;compare=false;sync()
  },!shift)
  b.title=shift?c:'Ver imagen original en '+c.toLowerCase()
  b.setAttribute('aria-label',b.title)
  b.style.setProperty('--rot',shift*6+'deg')
  b.style.setProperty('--drop',Math.abs(shift)*3+'px')
  b.innerHTML='<img draggable="false" src="mini/'+id+'.webp" alt="">'
 }
 if(changed&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  stage.animate?.([{opacity:.72,transform:'translateY(6px) scale(.96)'},{opacity:1,transform:'none'}],{duration:450,easing:'ease-out'})
 }
}
function stepColor(delta){
 const colors=Object.keys(catalog[model])
 color=colors[(colors.indexOf(color)+delta+colors.length)%colors.length]
 compare=false;sync()
}
$('#prevColor').onclick=()=>stepColor(-1)
$('#nextColor').onclick=()=>stepColor(1)
$('#miniatures').onkeydown=e=>{
 if(!['ArrowLeft','ArrowRight'].includes(e.key))return
 e.preventDefault();stepColor(e.key==='ArrowRight'?1:-1)
 $('#miniatures [aria-pressed=true]').focus({preventScroll:true})
}
let down
$('#miniatures').ontouchstart=e=>{down=e.touches[0].clientX}
$('#miniatures').ontouchend=e=>{
 const dx=e.changedTouches[0].clientX-down
 if(Math.abs(dx)>32){if(e.cancelable)e.preventDefault();stepColor(dx<0?1:-1)}
}
$('#recenter').onclick=()=>viewer?.reset()
function button(parent,label,onClick,pressed){
 const b=document.createElement('button')
 b.textContent=label;b.onclick=onClick
 if(pressed!==undefined)b.setAttribute('aria-pressed',pressed)
 parent.append(b);return b
}
function fill(node,values,current,select,decorator){
 const key=values.join("|")
 if(node.dataset.list===key){[...node.children].forEach((b,i)=>b.setAttribute("aria-pressed",current===values[i]));return}
 node.dataset.list=key;node.replaceChildren()
 for(const val of values){
  const b=button(node,val,()=>{select(val);compare=false;sync();[...node.children][values.indexOf(val)]?.focus({preventScroll:true})},current===val)
  decorator?.(b,val)
 }
}
let photos=false,currentCab='Blanco',fleetIndex=0,vehicle,fleet=[],finishes,createFleet,near=false
function configure(){
 if(!createFleet||photos||!near)return
 if(!vehicle)vehicle=createFleet($('#fleet'),$('#floor'))
 vehicle.set(fleetIndex,model,palette[color],finishes[currentCab])
}
function switchMode(usePhotos){
 photos=usePhotos
 $('#photoMode').hidden=!photos;$('#threeMode').hidden=photos;$('#fleetSettings').hidden=photos
 $('#mode3d').setAttribute('aria-pressed',!photos);$('#modePhoto').setAttribute('aria-pressed',photos)
 sync()
 if(!reduce)(photos?$('#photoMode'):$('#threeMode')).animate?.([{opacity:.12,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:320,easing:'ease-out'})
}
function setupFleet(lib){
 ;({fleet,finishes,createFleet}=lib)
 fleet.forEach(({name},i)=>{
  const opt=document.createElement('option')
  opt.textContent=name;opt.value=i;$('#vehicle').append(opt)
 })
 $('#vehicle').onchange=e=>{fleetIndex=Number(e.target.value);sync()}
 $('#mode3d').onclick=()=>switchMode(false)
 $('#modePhoto').onclick=()=>switchMode(true)
 $('#fleet').addEventListener('turning',({detail:on})=>{
  $('#auto').setAttribute('aria-pressed',on);$('#auto').textContent=on?'Ⅱ':'▶'
  $('#auto').title=on?'Pausar giro':'Giro automático'
 })
 $('#auto').onclick=()=>vehicle?.spin($('#auto').getAttribute('aria-pressed')!=='true')
 $('#homeView').onclick=()=>vehicle?.view(.72)
 $('#less').onclick=()=>vehicle?.magnify(-.16)
 $('#plus').onclick=()=>vehicle?.magnify(.16)
 all('[data-view]').forEach(b=>b.onclick=()=>vehicle?.view(Number(b.dataset.view)))
 $('#unfold').onclick=e=>{
  const b=e.currentTarget,on=b.getAttribute('aria-pressed')!=='true'
  b.setAttribute('aria-pressed',on);b.textContent=on?'Cerrar compuertas':'Abrir compuertas'
  vehicle?.unfold(on)
 }
 new IntersectionObserver(([e])=>{near=e.isIntersecting;configure()},{rootMargin:'100px 0px'}).observe($('#simulador'))
}
function syncFleet(){
 if(!finishes)return
 fill($('#cabColors'),Object.keys(finishes),currentCab,c=>currentCab=c,(b,c)=>{
  b.textContent='';b.title=c;b.setAttribute('aria-label','Cabina · '+c);b.style.backgroundColor=finishes[c]
 })
 $('#cabName').textContent=currentCab
 configure()
}
let lastPlan
function sync(){
 syncFleet()
 all('.models').forEach(el=>fill(el,[1500,1800,2340],model,n=>{
  model=n;if(!catalog[n][color])color='Rojo'
 }))
 all('.colors').forEach(el=>fill(el,Object.keys(catalog[model]),color,c=>color=c,(b,c)=>{
  b.textContent='';b.title=c;b.setAttribute('aria-label',c);b.style.backgroundColor=palette[c]
 }))
 all('.tone').forEach(el=>el.textContent=color)
 const zones=[...new Set(truck.faces.map(q=>q[0]))]
 if(zones.length>1)zones.push('Todo')
 if(!zones.includes(zone))zone=zones[0]
 fill($('#zones'),zones,zone,z=>zone=z)
 $('#zones').parentElement.hidden=!photos||offline||zones.length===1
 $('#truckName').textContent=truck.title+' · '+(offline||compare?'Imagen original':'Simulación '+model+' en '+color.toLowerCase())
 $('#overlay').hidden=compare
 $('#compare').textContent=compare?'Ver simulación':'Ver original'
 $('#compare').setAttribute('aria-pressed',compare)
 all('.rail button').forEach((b,i)=>b.setAttribute('aria-pressed',truck===trucks[i]))
 $('#poster').src='mini/'+catalog[model][color]+'.webp';$('#poster').alt='Avianto '+model+' · '+color
 const msg='Hola, Avianto. Quisiera consultar por la compuerta '+model+' en color '+color.toLowerCase()+'. ¿Me pasan precio y disponibilidad?'
 const setup=photos?' Vi la vista «'+truck.title+'» ('+zone.toLowerCase()+').':fleet.length?' Me interesa para un '+fleet[fleetIndex].name+' con cabina en color '+currentCab.toLowerCase()+'.':''
 all('.cta').forEach(a=>a.href='https://wa.me/'+tel+'?text='+encodeURIComponent(msg+(a.closest('.options')?setup:'')))
 paintScene()
 if(model!==lastPlan){lastPlan=model;renderPlan(model)}
 spinPreview?.(model);viewer?.set(model,palette[color],truck,zone,photos)
}
for(const item of trucks){
 const b=button($('.rail'),'',()=>{
  truck=item;compare=false
  $('#truck').src=img(item.id);$('#truck').alt=item.title
  b.scrollIntoView({block:'nearest',inline:'nearest'});sync()
 })
 b.title=item.title;b.innerHTML='<img loading="lazy" src="'+img(item.id)+'" alt="'+item.title+'">'
}
$('#compare').onclick=()=>{compare=!compare;sync()}
function sizeHeading(){
 const head=$('h1')
 const scale=innerWidth<=820?.94:.895
 head.style.transform='translateX(-50%) scaleX('+(document.documentElement.clientWidth*scale/head.offsetWidth)+')'
}
document.fonts.ready.then(sizeHeading);addEventListener('resize',sizeHeading);sizeHeading()
function menu(open){
 $('nav').classList.toggle('open',open)
 $('#menu').setAttribute('aria-expanded',open)
}
$('#menu').onclick=()=>menu(!$('nav').classList.contains('open'))
$('header').addEventListener('click',e=>{if(e.target.closest('a'))menu(false)})
const links=all('nav a')
function navState(){
 let current=links.filter(a=>$(a.hash).getBoundingClientRect().top<=innerHeight*.33).pop()||links[0]
 links.forEach(a=>a.classList.toggle('current',a===current))
}
addEventListener('scroll',navState,{passive:true});navState()
function expand(on){
 $('.stage').classList.toggle('large',on)
 $('#full').setAttribute('aria-label',on?'Cerrar visor':'Ampliar visor')
 $('#full').title=on?'Cerrar visor':'Ampliar visor'
 $('#full').innerHTML=on?'✕':'<svg><use href="#expand"/></svg>'
 document.body.style.overflow=on?'hidden':''
 if(on){$('#producto').style.overflow='visible';$('#model').focus({preventScroll:true})}
 else $('#producto').style.overflow=''
}
$('#full').onclick=()=>expand(!$('.large'))
let selected=0
function feature(i){
 selected=i
 all('#features button').forEach((b,k)=>{
  b.setAttribute('aria-expanded',i===k);b.nextElementSibling.hidden=i!==k
 })
 $('#detail').src=img(features[i][2]);$('#detail').alt=features[i][0]
}
features.forEach(([name,desc],i)=>{
 const b=button($('#features'),name,()=>feature(i))
 const p=document.createElement('p');p.textContent=desc;p.id='part'+i
 b.setAttribute('aria-controls',p.id);$('#features').append(p)
})
feature(0)
const pop=$('#focusPart'), pins=all('.pin')
let anchor=null
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
function dismiss(refocus=false){
 if(!anchor)return
 const old=anchor
 anchor=null;old.setAttribute('aria-expanded','false')
 pop.hidden=true
 if(refocus)old.focus({preventScroll:true})
}
function positionPart(){
 if(!anchor)return
 const area=$('.stage').getBoundingClientRect(),r=anchor.getBoundingClientRect()
 const x=r.left+r.width/2-area.left,y=r.top+r.height/2-area.top
 const w=pop.offsetWidth,h=pop.offsetHeight
 const clamp=(v,max)=>Math.max(10,Math.min(v,max-10))
 const right=x+w+40<area.width,left=x>w+40
 const X=right?x+32:left?x-w-32:clamp(x-w*.5,area.width-w)
 const Y=clamp(right||left?y-h/2:y+h+39<area.height?y+26:y-h-26,area.height-h)
 pop.style.left=X+'px';pop.style.top=Y+'px';pop.style.transformOrigin=(x-X)+'px '+(y-Y)+'px'
}
pins.forEach((pin,i)=>{
 pin.setAttribute('aria-controls','focusPart');pin.setAttribute('aria-expanded','false')
 pin.onclick=()=>{
  if(anchor===pin)return dismiss(true)
  dismiss()
  feature(i)
  anchor=pin;anchor.setAttribute('aria-expanded','true')
  const [name,desc,id]=features[i]
  $('#partName').textContent=name;$('#partText').textContent=desc
  $('#partPhoto img').src=img(id);$('#partPhoto img').alt=name
  pop.hidden=false
  positionPart()
  if(!reduce)pop.animate?.([{opacity:0,transform:'scale(.14)'},{opacity:1,transform:'scale(1.035)',offset:.78},{opacity:1,transform:'scale(1)'}],{duration:390,easing:'cubic-bezier(.18,.78,.28,1)'})
  $('#partClose').focus({preventScroll:true})
 }
})
new ResizeObserver(positionPart).observe(pop)
addEventListener('resize',()=>requestAnimationFrame(()=>requestAnimationFrame(positionPart)))
$('#partClose').onclick=()=>dismiss(true)
$('#partPhoto').onclick=()=>open(features.map(f=>f[2]),selected)
for(const type of ['pointerdown','focusin'])document.addEventListener(type,e=>{
 if(!e.target.closest('#focusPart,.pin,#lightbox')&&!modal.open)dismiss()
})
$('figure button').onclick=()=>open(features.map(f=>f[2]),selected)
let group='Taller',count=0,active=[],pos=0
const modal=$('#lightbox')
const caption=id=>{
 if(id===114)return 'Compuerta azul en movimiento'
 const category=Object.keys(galleries).find(k=>galleries[k].includes(id))
 const color=Object.keys(catalog[category]||{}).find(c=>catalog[category][c]===id)
 return trucks.find(t=>t.id===id)?.title||features.find(f=>f[2]===id)?.[0]||
 (catalog[category]?'Modelo '+category+(color?' · '+color:''):'Avianto · '+category)
}
function open(list,i){
 active=list;pos=(i+list.length)%list.length
 const id=list[pos]
 $('#media').innerHTML=id===114?'<video controls autoplay muted playsinline src="movement.mp4"></video>':'<img alt="'+caption(id)+'" src="'+img(id)+'">'
 $('#lightbox p').textContent=caption(id)+' · '+(pos+1)+' / '+list.length+(list.length===features.length?' — '+features[pos][1]:'')
 if(!modal.open)modal.showModal()
}
modal.onclose=()=>$('#media').replaceChildren()
$('#lightbox .close').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal)modal.close()}
$('.next').onclick=()=>open(active,pos+1)
$('.prev').onclick=()=>open(active,pos-1)
addEventListener('keydown',e=>{
 if($('#sheetDialog').open)return
 if(modal.open){
  if(e.key==='ArrowRight')open(active,pos+1)
  if(e.key==='ArrowLeft')open(active,pos-1)
 }else if(e.key==='Escape'){if(anchor)return dismiss(true);menu(false);if($('.large'))expand(false)}
})
function more(){
 const list=galleries[group]
 const stop=Math.min(count+6,list.length)
 for(let i=count;i<stop;i++){
  const id=list[i],b=button($('#photos'),'',()=>open(list,i))
  b.innerHTML='<img loading="lazy" class="'+(id>=60&&id<=93||id>=101&&id<=110||id===125||id===126?'contain':'')+'" src="'+img(id===114?60:id)+'" alt="'+caption(id)+'">'+(id===114?'<span class="film">▶ Video</span>':'')
 }
 count=stop;$('#more').hidden=count===list.length
}
function gallery(){
 all('#categories button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===group))
 $('#photos').replaceChildren();count=0;more()
}
for(const name in galleries)button($('#categories'),name,()=>{group=name;gallery()})
$('#more').onclick=more;gallery()
sync()
try{
 const {createViewer,technicalPreview}=await import('./product.js')
 spinPreview=technicalPreview($('#metal'))
 viewer=createViewer($('#model'),$('#overlay'))
 sync();$('#poster').hidden=true
 const preload=()=>Object.values(catalog).forEach(map=>Object.values(map).forEach(id=>{
  const image=document.createElement('img');image.src='mini/'+id+'.webp'
 }))
 if(window.requestIdleCallback)window.requestIdleCallback(preload);else setTimeout(preload,500)
}catch(error){
 console.error(error)
 offline=true;viewer=null;$('.tools').hidden=true;all('.pin').forEach(p=>p.hidden=true);$('#model').hidden=true
 $('.gesture').textContent='Vista fotográfica · 3D requiere WebGL 2'
 $('#compare').hidden=true;$('#overlay').hidden=true
 $('#zones').parentElement.hidden=true
 $('#truckName').textContent=truck.title+' · Imagen original'
}
try{
 if(offline)throw Error('Visor 3D no disponible')
 setupFleet(await import('./fleet.js'));sync()
}catch(error){
 console.error(error);$('#mode3d').hidden=true;switchMode(true)
}
