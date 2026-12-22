'use client'

import { useState } from 'react'
import styles from './WindowModel.module.css'

export type WindowShape = 'bulat' | 'lengkung' | 'setengah' | 'oval' | 'custom'

const outlines: Record<WindowShape, string> = {
  bulat: 'M150 38 A92 92 0 1 1 150 222 A92 92 0 1 1 150 38 Z',
  oval: 'M150 60 A116 70 0 1 1 150 200 A116 70 0 1 1 150 60 Z',
  lengkung: 'M65 225 V120 A85 85 0 0 1 235 120 V225 Z',
  setengah: 'M40 207 A110 110 0 0 1 260 207 Z',
  custom: 'M55 220 V120 Q135 20 220 75 Q250 95 250 140 V220 Z',
}
const parts = [
  { name:'Kaca', description:'Jenis dan ketebalan kaca dibahas sesuai kebutuhan bukaan.' },
  { name:'Seal', description:'Seal membantu menutup celah antara kaca dan rangka.' },
  { name:'Kusen aluminium', description:'Rangka mengikuti bentuk dan ukuran bukaan yang disepakati.' },
]

export function WindowModel({ shape }: { shape: WindowShape }) {
  const [angle, setAngle] = useState(24)
  const [expanded, setExpanded] = useState(false)
  const [part, setPart] = useState(2)
  const path = outlines[shape]
  const colors = ['#a5ded9', '#4b746e', '#284c48']
  const spacing = expanded ? 46 : 12
  return (
    <div className={styles.model}>
      <div className={styles.stage}>
        <div className={styles.scene} style={{ transform:`rotateX(-12deg) rotateY(${angle}deg)` }}>
          {[2, 1, 0].map(index => (
            <div key={index} className={styles.plane} style={{ transform:`translateZ(${(2-index)*spacing - spacing}px)` }}>
              <svg viewBox="0 0 300 260" aria-hidden="true">
                {index === 2 && Array.from({length:7}, (_,i) => (
                  <path key={i} d={path} fill="none" stroke={i % 2 ? '#355c56' : '#244640'} strokeWidth="12"
                    style={{ transform:`translate(${i * .65}px,${i * .3}px)` }} />
                ))}
                <path d={path} fill={index === 0 ? '#9ad7d3' : 'none'} fillOpacity=".8" stroke={colors[index]}
                  strokeWidth={index === 2 ? 9 : index === 1 ? 4 : 2} />
              </svg>
            </div>
          ))}
        </div>
      </div>
      <div className={styles.controls}>
        <div className={styles.controlRow}>
          <button type="button" aria-pressed={expanded} onClick={() => setExpanded(!expanded)}>{expanded ? 'Rapatkan komponen' : 'Urai komponen'}</button>
          <label>Sudut pandang <input type="range" min="-55" max="55" value={angle} onChange={e => setAngle(Number(e.target.value))} /></label>
        </div>
        <div className={styles.parts}>
          {parts.map((p,i) => <button type="button" key={p.name} aria-pressed={part === i} onClick={() => { setPart(i); setExpanded(true) }}>{p.name}</button>)}
        </div>
        <p className={styles.description} aria-live="polite">{parts[part].description}</p>
        <p className={styles.caption}>Ilustrasi 3D konseptual, bukan gambar kerja.</p>
      </div>
    </div>
  )
}
