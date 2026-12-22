'use client'

import { useState } from 'react'
import { buildSimpleUrl } from '@/lib/whatsapp'
import { aluminiumModels, type ModelGroup } from '@/lib/aluminium-models'
import { Model3D, type ModelView } from './Model3D'
import styles from './ModelExplorer.module.css'

const groups: ModelGroup[] = ['Jendela','Pintu','Bentuk']
const views: ModelView[] = ['3D','Depan','Belakang','Samping','Atas']

export function ModelExplorer() {
  const [group, setGroup] = useState<ModelGroup>('Jendela')
  const [index, setIndex] = useState(0)
  const [view, setView] = useState<ModelView>('3D')
  const [open, setOpen] = useState(false)
  const [width, setWidth] = useState<number | ''>(800)
  const [height, setHeight] = useState<number | ''>(800)
  const filtered = aluminiumModels.filter(m => m.group === group)
  const model = filtered[index]
  function selectModel(i:number, nextGroup:ModelGroup = group) {
    const next = aluminiumModels.filter(m => m.group === nextGroup)[i]
    if (!next) return
    setGroup(nextGroup); setIndex(i); setOpen(false); setView('3D')
    setWidth(next.width); setHeight(next.height)
  }
  const message = 'Halo Alucurv, saya ingin konsultasi ' + model.name + ' (' + model.id + '). Ukuran rencana ' + (width || model.width) + ' x ' + (height || model.height) + ' mm. Mohon informasi produksi dan pemasangan.'
  return (
    <section id="model-interaktif" className={styles.explorer}>
      <div className={styles.heading}>
        <div><p className={styles.eyebrow}>Katalog interaktif Alucurv</p><h2>Jelajahi model aluminium</h2>
          <p>Pilih model, putar tampilan 3D, dan coba bukaannya. Alucurv melayani pengukuran, pembuatan custom, dan pemasangan di lokasi.</p>
        </div>
        <div className={styles.tabs} aria-label="Kategori model">
          {groups.map(g => <button key={g} aria-pressed={group === g} onClick={() => selectModel(0,g)}>{g === 'Bentuk' ? 'Bentuk lengkung' : g}</button>)}
        </div>
      </div>
      <div className={styles.workspace}>
        <div className={styles.index}>
          <p className={styles.indexTitle}>Indeks {group.toLowerCase()} <span>{index+1} / {filtered.length}</span></p>
          <label className={styles.mobileSelect}>Pilih model
            <select value={index} onChange={e => selectModel(Number(e.target.value))}>
              {filtered.map((m,i) => <option key={m.id} value={i}>{String(i+1).padStart(2,'0')} · {m.name}</option>)}
            </select>
          </label>
          <div className={styles.indexList}>
            {filtered.map((m,i) => <button key={m.id} aria-pressed={i === index} onClick={() => selectModel(i)}><span>{String(i+1).padStart(2,'0')}</span><strong>{m.name}</strong><small>{m.id}</small></button>)}
          </div>
        </div>
        <div className={styles.detail}>
          <div className={styles.detailHead}><strong>{model.name}</strong><span>{model.id}</span></div>
          <div className={styles.tabs} aria-label="Tampilan model">
            {views.map(v => <button key={v} aria-pressed={view === v} onClick={() => setView(v)}>{v}</button>)}
          </div>
          <div className={styles.diagram}>
            <Model3D key={model.id} shape={model.shape} opening={model.opening} layout={model.layout} view={view}
              width={width || model.width} height={height || model.height} open={open} label={model.name} />
          </div>
          <div className={styles.controls}>
            <button type="button" disabled={model.opening === 'fixed'} onClick={() => setOpen(!open)}>{model.opening === 'fixed' ? 'Model tetap' : open ? 'Tutup' : 'Coba buka'}</button>
            <label>{model.shape === 'circle' ? 'Diameter (mm)' : 'Lebar (mm)'}<input type="number" min="100" max="5000" value={width}
              onChange={e => { const n = e.target.value ? Math.min(5000, Number(e.target.value)) : ''; setWidth(n); if (model.shape === 'circle') setHeight(n) }}
              onBlur={() => { const n = Math.max(100, width || model.width); setWidth(n); if (model.shape === 'circle') setHeight(n) }} /></label>
            {model.shape !== 'circle' && <label>Tinggi (mm)<input type="number" min="100" max="5000" value={height}
              onChange={e => setHeight(e.target.value ? Math.min(5000, Number(e.target.value)) : '')}
              onBlur={() => setHeight(Math.max(100, height || model.height))} /></label>}
          </div>
          <p className={styles.note}>Ilustrasi dan ukuran bersifat konseptual. Tim Alucurv mengonfirmasi spesifikasi, mekanisme bukaan, dan ukuran akhir saat survei.</p>
          <a className={styles.cta} href={buildSimpleUrl(message)} target="_blank" rel="noopener noreferrer">Konsultasikan model ini</a>
        </div>
      </div>
    </section>
  )
}
