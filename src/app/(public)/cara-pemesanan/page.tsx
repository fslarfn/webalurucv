import type { Metadata } from 'next'
import Link from 'next/link'
import { OrderPlanner } from '@/components/order/OrderPlanner'
import { OrderExamples } from '@/components/order/OrderExamples'
import { WA_URL } from '@/lib/constants'
import styles from './order.module.css'

export const metadata: Metadata = {
  title: 'Cara Pemesanan Jendela Aluminium Custom',
  description: 'Pilih bentuk jendela aluminium, isi kebutuhan awal, dan konsultasikan ukuran serta penawaran dengan tim Alucurv di Jabodetabek.',
  alternates: { canonical: '/cara-pemesanan' },
}

const steps = [
  ['Konsultasi kebutuhan', 'Pilih bentuk, kirim lokasi dan foto bukaan jendela melalui WhatsApp. Tim membantu membahas pilihan desain.'],
  ['Survei dan pengukuran lokasi', 'Jadwalkan pengukuran bukaan di lokasi. Tim membahas ukuran, pilihan kaca, dan penawaran sebelum produksi.'],
  ['DP dan produksi', 'Setelah spesifikasi dan harga disepakati, lakukan DP sesuai kesepakatan. Produk dibuat di workshop.'],
  ['Pengecekan dan pelunasan', 'Tim mengirim foto hasil produksi. Pelunasan dilakukan sebelum pengiriman sesuai kesepakatan.'],
  ['Pengiriman dan pemasangan', 'Tim mengatur pengiriman dan pemasangan sesuai jadwal yang disepakati. Biaya survei dan pemasangan dikonfirmasi saat konsultasi.'],
]

function HeroDrawing() {
  return (
    <svg viewBox="0 0 400 340" role="img" aria-label="Ilustrasi teknis kusen jendela lengkung aluminium" className={styles.figure}>
      <defs>
        <pattern id="hero-grid" width="18" height="18" patternUnits="userSpaceOnUse"><path d="M18 0H0V18" stroke="#a9ccc6" fill="none" strokeWidth=".8" /></pattern>
        <linearGradient id="hero-glass" x2="1" y2="1"><stop stopColor="#f5fffd" /><stop offset="1" stopColor="#91cfc6" /></linearGradient>
      </defs>
      <rect width="400" height="340" rx="18" fill="url(#hero-grid)" />
      <g fill="none" stroke="#7daea5" strokeDasharray="5 5">
        <path d="M200 26V300 M42 160H358" />
      </g>
      <path d="M110 254V140 A90 90 0 0 1 290 140 V254 Z" fill="url(#hero-glass)" stroke="#294744" strokeWidth="12" strokeLinejoin="round" />
      <path d="M120 244V140 A80 80 0 0 1 280 140 V244 Z M120 145H280 M200 62V244" fill="none" stroke="#527d77" strokeWidth="4" />
      <g fill="none" stroke="#16877f" strokeWidth="1.5">
        <path d="M110 280H290 M110 270V290 M290 270V290 M78 50V254 M68 50H88 M68 254H88" />
      </g>
      <g fill="#216e68" fontFamily="Arial, sans-serif" fontSize="12">
        <text x="200" y="300" textAnchor="middle">Lebar custom</text>
        <text x="55" y="152" transform="rotate(-90 55 152)" textAnchor="middle">Tinggi custom</text>
        <text x="200" y="325" textAnchor="middle">Ilustrasi kusen aluminium</text>
      </g>
    </svg>
  )
}

export default function CaraPemesananPage() {
  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <div>
            <p className={styles.kicker}>Panduan pemesanan Alucurv</p>
            <h1>Layanan ukur dan pasang jendela aluminium</h1>
            <p>Alucurv membantu pengukuran di lokasi, produksi sesuai ukuran, pengiriman, dan pemasangan jendela aluminium custom di Jabodetabek.</p>
            <div className={styles.actions}>
              <a className={styles.primary} href="#rencana">Mulai rencana pesanan</a>
              <Link className={styles.secondary} href="/galeri">Lihat proyek</Link>
            </div>
          </div>
          <HeroDrawing />
        </div>
      </section>
      <nav className={styles.nav} aria-label="Bagian panduan">
        <div className={styles.navInner}>
          <a href="#rencana">Pilih bentuk & ukuran</a>
          <a href="#tahapan">Tahapan pemesanan</a>
          <a href="#proyek">Dokumentasi proyek</a>
        </div>
      </nav>
      <section id="rencana" className={styles.section}>
        <h2>Rencanakan jendela Anda</h2>
        <p className={styles.intro}>Coba pilihan bentuk untuk melihat ilustrasinya. Isi ukuran jika sudah tersedia, lalu kirim kebutuhan awal melalui WhatsApp.</p>
        <OrderPlanner />
      </section>
      <section id="tahapan" className={styles.section}>
        <h2>Dari pengukuran sampai pemasangan</h2>
        <p className={styles.intro}>Lima tahap layanan jendela custom Alucurv.</p>
        <ol className={styles.steps}>
          {steps.map(([title, desc], i) => (
            <li className={styles.step} key={title}>
              <span className={styles.num}>{String(i + 1).padStart(2, '0')}</span>
              <div><h3>{title}</h3><p>{desc}</p></div>
            </li>
          ))}
        </ol>
      </section>
      <section id="proyek" className={styles.section}>
        <h2>Inspirasi produk Alucurv</h2>
        <p className={styles.intro}>Lihat contoh produk untuk memilih bentuk dan detail jendela. Dokumentasi pemasangan tersedia di galeri.</p>
        <OrderExamples />
        <div className={styles.projects}>
          <Link href="/galeri">Galeri proyek</Link>
          <Link href="/katalog">Katalog produk</Link>
          <a href={WA_URL} target="_blank" rel="noopener noreferrer">Chat langsung</a>
        </div>
      </section>
    </div>
  )
}
