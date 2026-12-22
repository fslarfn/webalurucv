'use client'

import { useRef, useState } from 'react'
import type { ModelShape as Shape, ModelOpening as Opening, ModelLayout as Layout } from '@/lib/aluminium-models'
import styles from './Model3D.module.css'

type Point = [number, number]
type Vec = [number, number, number]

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
  sides(back,front,'#345951')
  sides(innerBack,innerFront,'#53766d')
  function rim(a:Vec[],b:Vec[]) {
    for(let i=0;i<a.length;i++){const j=(i+1)%a.length;add([a[i],a[j],b[j],b[i]],'#486e65','#35554e')}
  }
  rim(back,innerBack); rim(front,innerFront)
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
