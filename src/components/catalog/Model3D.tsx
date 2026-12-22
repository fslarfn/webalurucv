'use client'

import { useRef, useState } from 'react'
import type { ModelShape as Shape, ModelOpening as Opening, ModelLayout as Layout } from '@/lib/aluminium-models'
import styles from './Model3D.module.css'

type Point = [number, number]
type Vec = [number, number, number]

function clipAxis(points:Point[], axis:0|1, edge:number, greater:boolean):Point[] {
  const out:Point[]=[]
  for(let i=0;i<points.length;i++){
    const a=points[i], b=points[(i+1)%points.length]
    const inside=(p:Point)=>greater ? p[axis]>=edge : p[axis]<=edge
    if(inside(a)) out.push(a)
    if(inside(a)!==inside(b)){
      const t=(edge-a[axis])/(b[axis]-a[axis])
      out.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])])
    }
  }
  return out
}

function clipPolygon(subject:Point[], boundary:Point[]):Point[] {
  let result=subject
  const area=boundary.reduce((s,a,i)=>{const b=boundary[(i+1)%boundary.length];return s+a[0]*b[1]-b[0]*a[1]},0)
  const sign=area>=0 ? 1 : -1
  for(let i=0;i<boundary.length && result.length;i++){
    const a=boundary[i], b=boundary[(i+1)%boundary.length], input=result
    const side=(p:Point)=>sign*((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]))
    result=[]
    for(let j=0;j<input.length;j++){
      const p=input[j], q=input[(j+1)%input.length], sp=side(p), sq=side(q)
      if(sp>=-1e-7) result.push(p)
      if((sp>=-1e-7)!==(sq>=-1e-7)){
        const t=sp/(sp-sq)
        result.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])])
      }
    }
  }
  return result
}

function outline(shape: Shape, w: number, h: number): Point[] {
  if (shape === 'circle' || shape === 'oval') {
    return Array.from({ length: 64 }, (_, i) => {
      const t = 2 * Math.PI * i / 64
      return [w / 2 * Math.cos(t), h / 2 * Math.sin(t)]
    })
  }
  if (shape === 'capsule') {
    const r = Math.min(w,h)/2
    return Array.from({length:64},(_,i) => {
      const t=2*Math.PI*i/64, c=Math.cos(t), s=Math.sin(t)
      return [Math.sign(c)*(w/2-r)+r*c, Math.sign(s)*(h/2-r)+r*s]
    })
  }
  if (shape === 'arch' || shape === 'half' || shape === 'segmental' || shape === 'gothic') {
    const rise = shape === 'half' ? h : shape === 'segmental' ? Math.min(w*.22,h*.35) : Math.min(w / 2, h * .45)
    const bottom = -h / 2
    const spring = h / 2 - rise
    const arc: Point[] = Array.from({ length: 33 }, (_, i) => {
      const t = Math.PI * i / 32
      const x=w/2*Math.cos(t)
      return [x, spring + rise * (shape === 'gothic' ? Math.pow(1-Math.abs(x)/(w/2),.7) : Math.sin(t))]
    })
    return [[-w / 2, bottom], [w / 2, bottom], ...arc]
  }
  return [[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]]
}

export type ModelView = '3D' | 'Depan' | 'Belakang' | 'Samping' | 'Atas'
export function Model3D({ shape, opening, layout, width, height, open, label, view }: {
  shape: Shape; opening: Opening; layout: Layout; width: number; height: number; open: boolean; label: string; view: ModelView
}) {
  const [storedYaw, setYaw] = useState(28)
  const [storedPitch, setPitch] = useState(-12)
  const yaw = view === '3D' ? storedYaw : view === 'Belakang' ? 180 : view === 'Samping' ? 90 : 0
  const pitch = view === '3D' ? storedPitch : view === 'Atas' ? 90 : 0
  const drag = useRef<{ x:number; y:number; yaw:number; pitch:number } | null>(null)
  const ratio = Math.max(width, height, 1)
  const w = Math.max(45, 170 * width / ratio)
  const h = Math.max(45, 170 * height / ratio)
  const depth = Math.max(8, Math.min(w,h) * .09)
  const thickness = Math.max(3, Math.min(w,h) * .045)
  const outer = outline(shape,w,h)
  const inner = outline(shape,w-2*thickness,h-2*thickness)
  const rad = (a:number) => a * Math.PI / 180
  function project([x,y,z]:Vec): Vec {
    const a=rad(yaw), b=rad(pitch)
    const xx=x*Math.cos(a)+z*Math.sin(a)
    const zz=-x*Math.sin(a)+z*Math.cos(a)
    return [180+xx, 142-y*Math.cos(b)+zz*Math.sin(b), y*Math.sin(b)+zz*Math.cos(b)]
  }
  const faces: { points: Vec[]; fill:string; stroke:string }[] = []
  const add = (points:Vec[], fill:string, stroke='#34554f') => faces.push({points:points.map(project),fill,stroke})
  const detailed = ['fan-double','gothic-double','capsule-fan','circle-double'].includes(layout)
  const count = layout === 'double' ? 2 : layout === 'triple' ? 3 : layout === 'quad' ? 4 : 1
  const ring = (points:Point[], z:number, moving=false, panel=0):Vec[] => points.map(([x,y]) => {
    if (!moving || !open || opening === 'fixed') return [x,y,z]
    if (opening === 'slide') return [x+(panel%2 ? -1 : 1)*w/count*.65,y,z+depth*.3]
    if (opening === 'awning') {
      const a=rad(-35), hinge=h/2
      return [x,hinge+(y-hinge)*Math.cos(a)-z*Math.sin(a),(y-hinge)*Math.sin(a)+z*Math.cos(a)]
    }
    const hinge = opening === 'pivot' ? 0 : panel%2 && opening !== 'fold' ? -w/2+(panel+1)*w/count : -w/2+panel*w/count
    const a = rad(opening === 'pivot' ? 58 : panel%2 && opening !== 'fold' ? 48 : -48)
    return [hinge+(x-hinge)*Math.cos(a)+z*Math.sin(a),y,-(x-hinge)*Math.sin(a)+z*Math.cos(a)]
  })
  function sides(a:Vec[], b:Vec[], fill:string) {
    for(let i=0;i<a.length;i++) { const j=(i+1)%a.length; add([a[i],a[j],b[j],b[i]],fill) }
  }
  const back=ring(outer,-depth/2), front=ring(outer,depth/2)
  const innerBack=ring(inner,-depth/2), innerFront=ring(inner,depth/2)
  sides(back,front,detailed ? '#26333a' : '#345951')
  sides(innerBack,innerFront,detailed ? '#48565e' : '#53766d')
  function rim(a:Vec[],b:Vec[]) {
    for(let i=0;i<a.length;i++){const j=(i+1)%a.length;add([a[i],a[j],b[j],b[i]],detailed ? '#303d45' : '#486e65',detailed ? '#202c34' : '#35554e')}
  }
  rim(back,innerBack); rim(front,innerFront)
  if(detailed){
    const metal='#303d45', edge='#202c34', glass='#acd5df'
    function pane(boundary:Point[], hinge?:number, direction=1, decoration?: (bar:(a:Point,b:Point,thick:number)=>void)=>void){
      if(boundary.length<3) return
      const xs=boundary.map(p=>p[0]), ys=boundary.map(p=>p[1])
      const minX=Math.min(...xs), maxX=Math.max(...xs), minY=Math.min(...ys), maxY=Math.max(...ys)
      const cx=(minX+maxX)/2, cy=(minY+maxY)/2
      const sx=Math.max(.7,1-2*thickness/(maxX-minX)), sy=Math.max(.7,1-2*thickness/(maxY-minY))
      const inset=boundary.map(([x,y]):Point=>[cx+(x-cx)*sx,cy+(y-cy)*sy])
      function transform(points:Point[],z:number):Vec[]{
        const angle=rad(open && hinge!==undefined ? -48*direction : 0)
        return points.map(([x,y])=> hinge===undefined ? [x,y,z] :
          [hinge+(x-hinge)*Math.cos(angle)+z*Math.sin(angle),y,-(x-hinge)*Math.sin(angle)+z*Math.cos(angle)])
      }
      const a=transform(boundary,depth*.18), b=transform(inset,depth*.18)
      const rear=transform(boundary,-depth*.18)
      sides(rear,a,metal)
      for(let i=0;i<a.length;i++){
        const j=(i+1)%a.length
        add([a[i],a[j],b[j],b[i]],metal,edge)
      }
      add(transform(inset,0),glass,'#678e9b')
      const reflection=clipPolygon([[minX,minY+(maxY-minY)*.23],[minX,minY+(maxY-minY)*.34],
        [maxX,minY+(maxY-minY)*.82],[maxX,minY+(maxY-minY)*.71]],inset)
      if(reflection.length>=3) add(transform(reflection,depth*.02),'#c9e6eb','#c9e6eb')
      const bar=(p:Point[],z=depth*.2)=>{
        const clipped=clipPolygon(p,inset)
        if(clipped.length>=3) add(transform(clipped,z),metal,edge)
      }
      const strip=(p:Point,q:Point,t:number)=>{
        const len=Math.hypot(q[0]-p[0],q[1]-p[1]) || 1
        const dx=-(q[1]-p[1])*t/(2*len), dy=(q[0]-p[0])*t/(2*len)
        bar([[p[0]+dx,p[1]+dy],[q[0]+dx,q[1]+dy],[q[0]-dx,q[1]-dy],[p[0]-dx,p[1]-dy]])
      }
      decoration?.(strip)
      if(hinge!==undefined){
        const x=direction>0 ? maxX-thickness*1.8 : minX+thickness*1.8
        const y=cy
        add(transform([[x,y],[x+thickness*.45,y],[x+thickness*.45,y-thickness*2.2],[x,y-thickness*2.2]],depth*.24),'#b09a6c',edge)
      }
    }
    type Strip = (a:Point,b:Point,thick:number)=>void
    const grid=(columns:number,rows:number)=>(strip:Strip)=>{
      for(let i=1;i<columns;i++){const x=-w/2+w*i/columns;strip([x,-h],[x,h],thickness*.75)}
      for(let i=1;i<rows;i++){const y=-h/2+h*i/rows;strip([-w,y],[w,y],thickness*.75)}
    }
    const fan=(center:number,up:boolean)=>(strip:Strip)=>{
      const radius=w*.24, start=up ? 0 : Math.PI
      for(const f of [0.25,0.5,0.75]){
        const t=start+Math.PI*f
        strip([radius*Math.cos(t),center+radius*Math.sin(t)],[w*Math.cos(t),center+w*Math.sin(t)],thickness*.8)
      }
      for(let i=0;i<32;i++){
        const t=start+Math.PI*i/32, u=start+Math.PI*(i+1)/32
        strip([radius*Math.cos(t),center+radius*Math.sin(t)],[radius*Math.cos(u),center+radius*Math.sin(u)],thickness*.8)
      }
    }
    const below=(y:number)=>clipAxis(inner,1,y,false)
    const above=(y:number)=>clipAxis(inner,1,y,true)
    if(layout==='fan-double' || layout==='gothic-double'){
      const spring=h/2-Math.min(w/2,h*.45)
      pane(above(spring),undefined,1,layout==='fan-double' ? fan(spring,true) : undefined)
      const lower=below(spring)
      pane(clipAxis(lower,0,0,false),-w/2,1,layout==='fan-double' ? grid(4,4) : undefined)
      pane(clipAxis(lower,0,0,true),w/2,-1,layout==='fan-double' ? grid(4,4) : undefined)
    } else if(layout==='capsule-fan'){
      const cap=h/2-w/2
      pane(above(cap),undefined,1,fan(cap,true))
      pane(below(-cap),undefined,1,fan(-cap,false))
      pane(clipAxis(above(-cap),1,cap,false),-w/2,1,grid(2,2))
    } else {
      pane(clipAxis(inner,0,0,false),-w/2,1,grid(4,3))
      pane(clipAxis(inner,0,0,true),w/2,-1,grid(4,3))
    }
  } else {
  function clip(points:Point[], edge:number, keepRight:boolean):Point[] {
    const out:Point[]=[]
    for(let i=0;i<points.length;i++){
      const a=points[i], b=points[(i+1)%points.length]
      const inside=(p:Point)=>keepRight ? p[0]>=edge : p[0]<=edge
      if(inside(a)) out.push(a)
      if(inside(a)!==inside(b)) out.push([edge,a[1]+(b[1]-a[1])*(edge-a[0])/(b[0]-a[0])])
    }
    return out
  }
  for(let panel=0;panel<count;panel++){
    const left=-w/2+panel*w/count, right=left+w/count
    const section=(p:Point[])=>clip(clip(p,left,true),right,false)
    const pane=section(inner)
    if(pane.length<3) continue
    const leafFront=ring(pane,depth*.13,true,panel)
    if(open && opening !== 'fixed'){
      const leafBack=ring(pane,-depth*.13,true,panel)
      sides(leafBack,leafFront,'#41675d')
    }
    add(leafFront,layout==='frame' ? '#e5f6f3' : '#a6dcd5','#49766c')
    const reflection=section([[-w*.24,-h*.17],[-w*.12,-h*.28],[w*.22,h*.14],[w*.12,h*.24]])
    if(layout!=='frame' && reflection.length>=3) add(ring(reflection,depth*.15,true,panel),'#c9eee8','#c9eee8')
    const bar=(x1:number,y1:number,x2:number,y2:number,fill='#486e65')=>{
      const p=section([[x1,y1],[x2,y1],[x2,y2],[x1,y2]])
      if(p.length>=3) add(ring(p,depth*.18,true,panel),fill)
    }
    if(count>1 && panel>0) bar(left,-h/2,left+thickness,h/2)
    if(layout==='grid'){
      for(const f of [-1/6,1/6]) { bar(w*f-thickness/2,-h/2,w*f+thickness/2,h/2); bar(-w/2,h*f-thickness/2,w/2,h*f+thickness/2) }
    }
    if(layout==='transom' || layout==='arch-transom') bar(-w/2,h*.23,w/2,h*.23+thickness)
    if(layout==='lower') bar(-w/2,-h*.2,w/2,-h*.2+thickness)
    if(layout==='panel') bar(-w/2,-h/2,w/2,-h*.04,'#72978a')
    if(layout==='louver') for(let y=-h*.43;y<h*.43;y+=h/10) bar(-w/2,y,w/2,y+thickness*.65)
    if(layout==='bay') for(const f of [-.25,.25]) bar(w*f-thickness/2,-h/2,w*f+thickness/2,h/2)
  }
  if(opening === 'pivot') {
    for(const sign of [-1,1]) {
      const y=sign*h/2, r=thickness*.5
      add([[-r,y-r,depth/2],[r,y-r,depth/2],[r,y+r,depth/2],[-r,y+r,depth/2]],'#bdad78')
    }
  }
  if(shape === 'arch' && opening === 'swing' || shape === 'rect' && opening !== 'fixed') {
    const x=w*.32, y=-h*.08
    add(ring([[x,y],[x+2,y],[x+2,y-12],[x,y-12]],depth*.2,true),'#b9a16d')
  }
  }
  faces.sort((a,b) => a.points.reduce((s,p)=>s+p[2],0)/a.points.length - b.points.reduce((s,p)=>s+p[2],0)/b.points.length)
  return (
    <div className={styles.model}>
      <svg viewBox="0 0 360 290" role="img" aria-label={`Model 3D konseptual ${label}`}
        onPointerDown={e=>{if(view!=='3D') return; drag.current={x:e.clientX,y:e.clientY,yaw,pitch};e.currentTarget.setPointerCapture(e.pointerId)}}
        onPointerMove={e=>{if(drag.current){setYaw(Math.max(-160,Math.min(160,drag.current.yaw+(e.clientX-drag.current.x)*.7)));setPitch(Math.max(-55,Math.min(55,drag.current.pitch-(e.clientY-drag.current.y)*.5)))}}}
        onPointerUp={()=>{drag.current=null}} onPointerCancel={()=>{drag.current=null}}>
        <defs><pattern id="model3d-grid" width="18" height="18" patternUnits="userSpaceOnUse"><path d="M18 0H0V18" fill="none" stroke="#b5d4cd" strokeWidth=".7" /></pattern></defs>
        <rect width="360" height="290" fill="url(#model3d-grid)" />
        <ellipse cx="180" cy="246" rx={w*.52} ry="8" fill="#42675b" opacity=".12" />
        {faces.map((face,i)=><polygon key={i} points={face.points.map(p=>`${p[0]},${p[1]}`).join(' ')} fill={face.fill} stroke={face.stroke} strokeWidth=".55" strokeLinejoin="round" />)}
        {open && opening === 'pivot' && (() => {
          const a=project([0,-h/2,0]), b=project([0,h/2,0])
          return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#9d7437" strokeWidth="2" strokeDasharray="4 3" />
        })()}
        <text x="180" y="278" textAnchor="middle" fill="#28564e" fontSize="12">{view === '3D' ? 'Ilustrasi 3D konseptual' : 'Tampak ' + view.toLowerCase()}</text>
      </svg>
      {view === '3D' && <><div className={styles.controls}>
        <label>Putar horizontal<input type="range" min="-160" max="160" value={storedYaw} onChange={e=>setYaw(Number(e.target.value))} /></label>
        <label>Putar vertikal<input type="range" min="-55" max="55" value={storedPitch} onChange={e=>setPitch(Number(e.target.value))} /></label>
        <button type="button" onClick={()=>{setYaw(28);setPitch(-12)}}>Reset</button>
      </div>
      <p>Geser model atau gunakan pengatur sudut.</p></>}
    </div>
  )
}
