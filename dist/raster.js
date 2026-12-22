// Software rendering for devices without WebGL 2. Same Three.js scene, camera,
// geometry, material and UVs. Depth-tested triangles with perspective-correct UVs.
import {Matrix4,Matrix3,Color} from './lib/three.module.min.js'
const textures=new WeakMap()
function sampleSource(map){
 if(!map)return null
 if(!textures.has(map)){
  const {width:w,height:h}=map.image
  textures.set(map,{w,h,p:map.image.getContext('2d').getImageData(0,0,w,h).data})
 }
 return textures.get(map)
}
const clamp=x=>Math.max(0,Math.min(1,x))
export class Raster {
 constructor({canvas}){
  this.el=canvas;this.ctx=canvas.getContext('2d')
  this.ratio=1;this.autoClear=true;this.motion=false
 }
 setPixelRatio(r){this.ratio=r}
 setSize(w,h){this.w=w;this.h=h;this.clear()}
 clear(){
  const scale=Math.min(this.ratio,(this.motion?850:2250)/this.w)
  const w=Math.max(1,Math.round(this.w*scale)),h=Math.max(1,Math.round(this.h*scale))
  if(this.el.width!==w||this.el.height!==h||!this.frame){
   this.el.width=w;this.el.height=h;this.depth=new Float32Array(w*h)
   this.frame=this.ctx.createImageData(w,h)
  }
  this.frame.data.fill(0);this.clearDepth()
 }
 clearDepth(){this.depth.fill(Infinity)}
 render(scene,cam){
  if(this.autoClear)this.clear()
  scene.updateMatrixWorld();cam.updateMatrixWorld()
  const vp=new Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
  const W=this.el.width,H=this.el.height,buf=this.frame.data,depth=this.depth
  const coord=new Matrix4(),normal=new Matrix3(),col=new Color()
  scene.traverseVisible(mesh=>{
   if(!mesh.isMesh)return
   const geo=mesh.geometry,mat=mesh.material
   const m=coord.multiplyMatrices(vp,mesh.matrixWorld).elements,n=normal.getNormalMatrix(mesh.matrixWorld).elements
   const coords=geo.attributes.position.array,normals=geo.attributes.normal.array,uv=geo.attributes.uv?.array
   const indices=geo.index?.array,tex=sampleSource(mat.map)
   col.copy(mat.color).convertLinearToSRGB()
   const cr=col.r*255,cg=col.g*255,cb=col.b*255,metal=mat.metalness>.3
   const count=coords.length/3,span=indices?.length||count
   const v=this.tmp?.length>=count*8?this.tmp:(this.tmp=new Float32Array(count*8))
   for(let j=0;j<count;j++){
    const i=j*3,k=j*8,x=coords[i],y=coords[i+1],z=coords[i+2]
    const iw=1/(m[3]*x+m[7]*y+m[11]*z+m[15])
    v[k]=W*.5*(1+(m[0]*x+m[4]*y+m[8]*z+m[12])*iw)
    v[k+1]=H*.5*(1-(m[1]*x+m[5]*y+m[9]*z+m[13])*iw)
    v[k+2]=(m[2]*x+m[6]*y+m[10]*z+m[14])*iw
    let nx=n[0]*normals[i]+n[3]*normals[i+1]+n[6]*normals[i+2]
    let ny=n[1]*normals[i]+n[4]*normals[i+1]+n[7]*normals[i+2]
    let nz=n[2]*normals[i]+n[5]*normals[i+1]+n[8]*normals[i+2]
    const inv=1/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1)
    nx*=inv;ny*=inv;nz*=inv
    const key=clamp(-.44*nx+.78*ny+.45*nz),fill=clamp(.84*nx+.46*ny-.23*nz)
    const spec=clamp(-.257*nx+.46*ny+.85*nz),rim=clamp(.69*nx+.28*ny+.666*nz)
    v[k+3]=.48+.66*key+.38*fill+.10*nz+.05*ny
    v[k+4]=(metal?176:31)*(spec**32+rim**44)+Math.max(0,ny)*12+clamp(1-nz)**4*(metal?35:9)
    if(tex){v[k+5]=uv[j*2]*iw;v[k+6]=(1-uv[j*2+1])*iw;v[k+7]=iw}
   }
   for(let j=0;j<span;j+=3){
    const a=8*(indices?indices[j]:j),b=8*(indices?indices[j+1]:j+1),c=8*(indices?indices[j+2]:j+2)
    const ax=v[a],ay=v[a+1],bx=v[b],by=v[b+1],cx=v[c],cy=v[c+1]
    const den=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy)
    if(den>=-.00001)continue
    const left=Math.max(0,Math.floor(Math.min(ax,bx,cx))),right=Math.min(W-1,Math.floor(Math.max(ax,bx,cx)))
    const top=Math.max(0,Math.floor(Math.min(ay,by,cy))),bot=Math.min(H-1,Math.floor(Math.max(ay,by,cy)))
    if(left>right||top>bot)continue
    const da=(by-cy)/den,db=(cy-ay)/den,ea=(cx-bx)/den,eb=(ax-cx)/den
    for(let y=top;y<=bot;y++){
     let u=da*(left+.5-cx)+ea*(y+.5-cy),t=db*(left+.5-cx)+eb*(y+.5-cy)
     for(let x=left;x<=right;x++,u+=da,t+=db){
      const h=1-u-t
      if(u<-.00001||t<-.00001||h<-.00001)continue
      const pos=y*W+x,z=u*v[a+2]+t*v[b+2]+h*v[c+2]
      if(z>depth[pos])continue
      depth[pos]=z
      let light=u*v[a+3]+t*v[b+3]+h*v[c+3]
      const glare=u*v[a+4]+t*v[b+4]+h*v[c+4]+(((x*13+y*71+x*y*3)&7)-3.5)*.44
      if(tex){
       const r=1/(u*v[a+7]+t*v[b+7]+h*v[c+7])
       const tx=clamp((u*v[a+5]+t*v[b+5]+h*v[c+5])*r)*(tex.w-1)|0
       const ty=clamp((u*v[a+6]+t*v[b+6]+h*v[c+6])*r)*(tex.h-1)|0
       light*=tex.p[(ty*tex.w+tx)*4]/255
      }
      const off=pos*4
      buf[off]=cr*light+glare;buf[off+1]=cg*light+glare;buf[off+2]=cb*light+glare;buf[off+3]=255
     }
    }
   }
  })
  this.ctx.putImageData(this.frame,0,0)
 }
}
export function rendererFor(canvas){
 const opts={antialias:true,alpha:true,powerPreference:'high-performance'}
 const context=canvas.getContext('webgl2',opts)
 if(!context)return new Raster({canvas})
 return {context,opts}
}
