import Link from 'next/link'
import { ProjectConsultation } from '@/components/catalog/ProjectConsultation'

const services = [
  ['01', 'Survei dan ukur', 'Tim membantu mengukur bukaan jendela di lokasi dan membahas kebutuhan desain.'],
  ['02', 'Produksi custom', 'Kusen aluminium dibuat mengikuti ukuran dan spesifikasi yang disepakati.'],
  ['03', 'Kirim dan pasang', 'Pengiriman dan pemasangan dijadwalkan bersama tim Alucurv.'],
]

export function ServiceOverview() {
  return (
    <section className="max-w-6xl mx-auto px-5 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold">Layanan ukur hingga pasang</h2>
          <p className="text-gray-600 mt-2">Jendela aluminium custom untuk proyek di Jabodetabek.</p>
        </div>
        <Link href="/cara-pemesanan" className="bg-tosca-dark text-white rounded-full px-5 py-3 font-semibold text-sm">Lihat alur layanan</Link>
      </div>
      <div className="grid md:grid-cols-3 gap-4">
        {services.map(([num, title, desc]) => (
          <div key={num} className="border-t-2 border-tosca-dark bg-tosca-light p-5 rounded-b-xl">
            <span className="text-tosca-dark font-bold">{num}</span>
            <h3 className="font-bold text-lg mt-2">{title}</h3>
            <p className="text-gray-600 text-sm mt-1">{desc}</p>
          </div>
        ))}
      </div>
      <ProjectConsultation />
      <Link href="/katalog" className="inline-block mt-6 text-tosca-dark font-semibold underline">Buka katalog semua produk</Link>
    </section>
  )
}
