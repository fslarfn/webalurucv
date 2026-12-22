import { buildSimpleUrl } from '@/lib/whatsapp'

export function ProjectConsultation() {
  const contact = buildSimpleUrl('Halo Alucurv, saya ingin mengirim spesifikasi / BOQ proyek aluminium. Mohon arahan penawaran dan pemasangan.')
  return (
    <section id="konsultasi-proyek" className="bg-tosca-light border border-[#c4dfd8] rounded-2xl p-6 md:p-9 my-8 scroll-mt-24">
      <h2 className="text-2xl md:text-3xl font-bold text-ink">Untuk kontraktor dan pemilik proyek</h2>
      <p className="text-gray-700 mt-3 max-w-2xl leading-relaxed">
        Sudah punya gambar kerja, spesifikasi, atau daftar kebutuhan unit? Hubungi tim Alucurv untuk membahas ukuran, material, dan pemasangan di lokasi.
      </p>
      <p className="text-gray-600 text-sm mt-2">Unduh lembar kebutuhan jika Anda ingin merangkum unit dan material terlebih dahulu.</p>
      <div className="flex flex-wrap gap-3 mt-5">
        <a href={contact} target="_blank" rel="noopener noreferrer" className="bg-tosca-dark text-white font-semibold rounded-full px-5 py-3">Kirim spesifikasi / BOQ</a>
        <a href="/lembar-kebutuhan-proyek-alucurv.pdf" download className="bg-white border border-[#83aaa2] text-ink font-semibold rounded-full px-5 py-3">Unduh lembar PDF</a>
      </div>
    </section>
  )
}
