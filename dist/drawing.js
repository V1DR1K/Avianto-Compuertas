// Reference drawing only. Proportions follow the product viewer.
const specs=[
 ['Vistas y perfil','La vista frontal muestra los refuerzos de la compuerta. El corte A–A permite ver el perfil hueco del panel.'],
 ['Ejes y medidas','Las cotas estimadas corresponden al cuerpo de plástico, sin herrajes. Confirmá el ancho útil de la caja antes de elegir el modelo.'],
 ['Cierres y apoyos','Las dos placas de cierre se fijan al panel. Los tres apoyos inferiores comparten el eje de apertura.'],
 ['Material y terminación','El plástico reforzado es más liviano que el hierro. No se oxida ni necesita pintura. El material del panel es reciclable.']
]
const line=(x,y,a,b,cls='')=>`<path class="${cls}" d="M${x} ${y}L${a} ${b}"/>`
const box=(x,y,w,h,r=0,cls='')=>`<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`
const txt=(x,y,s,cls='',anchor='middle')=>`<text text-anchor="${anchor}" class="${cls}" x="${x}" y="${y}">${s}</text>`
const dot=(x,y,r,cls='')=>`<circle cx="${x}" cy="${y}" r="${r}" class="${cls}"/>`
const list=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
function front(id){
 let s=box(0,0,id,600,7)+box(48,48,id-96,504,3)
 const sep=(id-96)/3
 for(const x of [id/2-sep/2,id/2+sep/2])s+=box(x-24,48,48,504,2)
 for(const y of [134,222,378,466]){
  for(let k=0;k<3;k++){
   const x=48+k*sep+(k?24:0)
   s+=box(x,y-16,sep-(k===1?48:24),32,3)
  }
 }
 for(const x of [169,id/2,id-169])s+=box(x-38,600,76,45,4)+line(x-38,623,x+38,623)
 for(const x of [232,id-232]){
  s+=box(x-42,266,84,68,7)+box(x-13,278,26,44,3)
  for(const a of [-30,30])for(const b of [-23,23])s+=dot(x+a,300+b,5)
  const dir=x===232?1:-1
  if(id!==1800){
   s+=box(x-dir*166-12,273,24,54,4)+box(x-168,292,336,16,6,'paper')
   s+='<path d="M'+(x-dir*166-8)+' 0v-23q0 -16 '+(-dir*17)+' -16h'+(-dir*62)+'v16h'+dir*63+'v23Z"/>'
  }
 }
 if(id===2340)s+=box(id/2-111,278,222,44,3)+txt(id/2,313,'AVIANTO','emboss')
 return s
}
function sheet(id){
 const k=.336,w=id*k,x=455-w/2,y=137,H=600*k,b=y+H
 const panel=front(id)
 const places=[x+169*k,455,x+w-169*k]
 const iso=(left,top,reverse=false)=>{
  const a=Math.min(310/id,.162),c=reverse?-.18:.18;left+=(310-id*a)/2
  return `<g transform="translate(${left} ${top+(reverse?id*a*.18:0)}) matrix(${a} ${a*c} 0 ${a} 0 0)">`
   +'<path d="M0 0l48 -39h'+id+'v600l-48 39V0Z" class="hatch"/>'+line(id,0,id+48,-39)
   +(reverse?box(0,0,id,600,4,'paper')+line(0,62,id,62)+line(0,538,id,538)+[169,id/2,id-169].map(t=>box(t-38,600,76,45)).join(''):panel)+'</g>'
 }
 const dim=(u,v,a,t)=>line(u,a,v,a,'measure')+txt((u+v)/2,a-10,t,'amount')
 return `<svg viewBox="0 0 1120 750" role="img" aria-label="Plano orientativo de la compuerta ${id}, con vistas de frente, planta, perfil y corte">
 <defs>
 <pattern id="hatches" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 6L6 0" stroke="#58686a" stroke-width=".7"/></pattern>
 <marker id="end" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path d="M0 2L10 5 0 8Z" fill="#22383d"/></marker>
 </defs>
 <g class="sheetFrame">${box(10,10,1100,730)+box(20,20,1080,710)+list(53,i=>line(30+i*20,10,30+i*20,i%5?14:20)+line(30+i*20,740,30+i*20,i%5?736:730))+list(35,i=>line(10,30+i*20,i%5?14:20,30+i*20)+line(1110,30+i*20,i%5?1106:1100,30+i*20))}</g>
 <g class="trace base">
 <g transform="translate(${x} ${y}) scale(${k})">${panel}</g>
 ${txt(455,416,'VISTA FRONTAL','view')+txt(455,105,'PLANTA','view')}
 ${box(x,50,w,21,1)+line(x,58,x+w,58)+places.map(t=>box(t-13,54,26,15)).join('')}
 ${[x+78,x+w-78].map(t=>box(t-14,71,28,11,2)).join('')}
 ${box(933,y,21,H,2)+line(943,y,943,b)+dot(944,b+7,8)+box(925,y+89,8,23)+txt(944,416,'PERFIL','view')}
 <g transform="translate(1019 137) scale(.337)">
 <path class="hatch" fill-rule="evenodd" d="M0 0H63V48L24 62V118H50V150H24V206H50V238H24V362H50V394H24V450H50V482H24V540L63 552V600H0Z M6 6H57V43L18 57V124H44V144H18V212H44V232H18V368H44V388H18V456H44V476H18V545L57 557V594H6Z"/>
 </g>${txt(1033,416,'CORTE A–A','view')}
 ${iso(76,462)+iso(462,462,true)}
 ${txt(228,646,'PERSPECTIVA FRONTAL','view')+txt(616,646,'PERSPECTIVA POSTERIOR','view')}
 </g>
 <g class="trace axes">
 ${line(x-16,y+H/2,x+w+16,y+H/2,'axis')+places.map(t=>line(t,y-25,t,b+23,'axis')).join('')+line(x-20,b+7,x+w+20,b+7,'axis')}
 ${line(x,b+7,x,b+58,'thin')+line(x+w,b+7,x+w,b+58,'thin')+dim(x,x+w,b+54,'≈ '+id+' mm')}
 ${line(x-5,y,33,y,'thin')+line(x-5,b,33,b,'thin')+line(40,y,40,b,'measure')}
 <g transform="translate(36 238) rotate(-90)">${txt(0,0,'≈ 600 mm','amount')}</g>
 ${line(933,y-7,933,87,'thin')+line(954,y-7,954,87,'thin')+dim(933,954,96,'≈ 63 mm')}
 ${line(514,117,514,b+15,'section')+txt(514,113,'A','amount')+txt(514,b+27,'A','amount')}
 </g>
 <g class="trace fittings">
 ${line(x+78,y+101,x+121,y+53)+line(x+121,y+53,x+175,y+53)+dot(x+78,y+101,22,'accent')+txt(x+147,y+46,'B','amount')}
 ${places.map(t=>dot(t,b+6,18,'accent')).join('')}
 ${dot(950,532,99,'thin')+box(886,483,128,98,10)+box(922,498,56,68,8)+box(937,515,26,34,6)}
 ${[901,999].map(t=>dot(t,499,7)+dot(t,565,7)+dot(t,565,4)+dot(t,499,4)).join('')}
 ${line(834,532,1066,532,'axis')+line(950,423,950,637,'axis')+txt(950,646,'DETALLE B · CIERRE','view')}
 </g>
 <g class="notes">
 ${line(20,666,1100,666)+line(415,666,415,730)+line(695,666,695,730)+line(947,666,947,730)}
 ${txt(35,685,'APLICACIÓN','view','start')+txt(35,712,'Carrocerías y semirremolques','note','start')+txt(431,685,'MATERIAL','view','start')+txt(431,712,'Plástico reforzado','note','start')+txt(714,685,'AVIANTO COMPUERTAS S.R.L.','view','start')+txt(714,712,'MODELO '+id,'title','start')+txt(1022,685,'ESCALA','view')+txt(1022,712,'S/E','note')}
 </g></svg>`
}
export function createDrawing(){
 const $=s=>document.querySelector(s),paper=$('#sheet'),stage=$('#drawing')
 let selected,phase=0,timer,visible=false,paused=matchMedia('(prefers-reduced-motion: reduce)').matches
 const play=$('#drawPlay')
 function update(n){
  phase=n
  paper.dataset.step=n
  ;[...$('#steps').children].forEach((el,i)=>el.setAttribute('aria-pressed',String(n===i)))
  $('#stepText').textContent=specs[n][1]
  play.textContent=paused?'Reproducir secuencia':'Pausar secuencia'
  clearTimeout(timer)
  if(visible&&!paused)timer=setTimeout(()=>{if(phase===3){paused=true;update(3)}else update(phase+1)},4200)
 }
 specs.forEach(([name],i)=>{
  const b=document.createElement('button')
  b.innerHTML='<span>0'+(i+1)+'</span>'+name
  b.onclick=()=>{paused=true;update(i)}
  $('#steps').append(b)
 })
 play.onclick=()=>{paused=!paused;update(!paused&&phase===3?0:phase)}
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update(phase)},{threshold:.12}).observe(stage)
 $('#drawExpand').onclick=()=>{
  const d=$('#sheetDialog');d.querySelector('.copy').innerHTML=paper.innerHTML.replaceAll('hatches','zoomHatches').replaceAll('id="end"','id="zoomEnd"')
  d.showModal()
 }
 $('#sheetDialog button').onclick=()=>$('#sheetDialog').close()
 return id=>{
  if(id===selected)return
  selected=id;paper.innerHTML=sheet(id)
  $('#drawingId').textContent=id
  update(paused?3:0)
 }
}
