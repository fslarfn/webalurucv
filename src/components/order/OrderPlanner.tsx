'use client'

import { useState } from 'react'
import { WindowModel } from './WindowModel'
import { AREAS, WA_NUMBER } from '@/lib/constants'
import styles from './OrderPlanner.module.css'

const models = [
  { id: 'bulat', label: 'Bulat' },
  { id: 'lengkung', label: 'Lengkung' },
  { id: 'setengah', label: 'Setengah lingkaran' },
  { id: 'oval', label: 'Oval' },
  { id: 'custom', label: 'Custom' },
] as const
type Model = typeof models[number]['id']

export function OrderPlanner() {
  const [model, setModel] = useState<Model>('bulat')
  const [width, setWidth] = useState('')
  const [height, setHeight] = useState('')
  const [area, setArea] = useState('')
  const [quantity, setQuantity] = useState('1')
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!area.trim()) { setError('Isi lokasi pemasangan terlebih dahulu.'); return }
    setError('')
    const message = [
      'Halo Alucurv, saya ingin konsultasi dan meminta penawaran.',
      `Bentuk: ${models.find(m => m.id === model)?.label}`,
      ...(width ? [`Lebar/diameter: ${width} cm`] : []),
      ...(height ? [`Tinggi: ${height} cm`] : []),
      `Lokasi: ${area}`, `Jumlah: ${quantity}`,
      ...(note.trim() ? [`Catatan: ${note.trim()}`] : []),
    ].join('\n')
    window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer')
  }
  return (
    <form onSubmit={submit} className={styles.planner}>
      <div className={styles.visual}>
        <WindowModel shape={model} />
      </div>
      <div className={styles.fields}>
        <fieldset>
          <legend>1. Pilih bentuk jendela</legend>
          <div className={styles.options}>
            {models.map(m => <button type="button" key={m.id} aria-pressed={model === m.id} onClick={() => setModel(m.id)}>{m.label}</button>)}
          </div>
        </fieldset>
        <div className={styles.fieldGroup}>
          <p className={styles.legend}>2. Isi kebutuhan awal</p>
          <p className={styles.hint}>Ukuran boleh dikosongkan jika belum diukur.</p>
          <div className={styles.row}>
            <label>Lebar / diameter (cm)<input type="number" min="1" value={width} onChange={e => setWidth(e.target.value)} placeholder="Contoh 80" /></label>
            <label>Tinggi (cm)<input type="number" min="1" value={height} onChange={e => setHeight(e.target.value)} placeholder="Contoh 100" /></label>
          </div>
          <div className={styles.row}>
            <label>Lokasi pemasangan<input list="order-areas" value={area} onChange={e => setArea(e.target.value)} placeholder="Kota / kecamatan" required /></label>
            <datalist id="order-areas">{AREAS.map(a => <option key={a} value={a} />)}</datalist>
            <label>Jumlah<input type="number" min="1" required value={quantity} onChange={e => setQuantity(e.target.value)} /></label>
          </div>
          <label>Catatan tambahan<textarea value={note} onChange={e => setNote(e.target.value)} placeholder="Warna, jenis kaca, atau kebutuhan lain" rows={2} /></label>
        </div>
        {error && <p role="alert">{error}</p>}
        <button className={styles.submit} type="submit">Kirim permintaan ke WhatsApp</button>
        <p className={styles.hint}>Pesan akan terbuka di WhatsApp untuk Anda kirim ke tim Alucurv.</p>
      </div>
    </form>
  )
}
