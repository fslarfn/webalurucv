import Link from 'next/link'
import { TIKTOK_VIDEOS } from '@/lib/videos'
import { VideoFeed } from '@/components/gallery/VideoFeed'

export function VideoShowcase() {
  return (
    <section className="bg-gray-50 py-16">
      <div className="max-w-6xl mx-auto px-5">
        <div className="flex flex-wrap items-end justify-between gap-2 mb-2">
          <h2 className="text-2xl font-bold">Video Proyek Kami</h2>
          <Link href="/galeri" className="text-tosca-dark text-sm font-medium hover:underline">Lihat Galeri Lengkap</Link>
        </div>
        <p className="text-gray-600 text-sm mb-8">Dokumentasi pemasangan Alucurv. Video diputar otomatis tanpa suara saat terlihat.</p>
        <VideoFeed videos={TIKTOK_VIDEOS} />
      </div>
    </section>
  )
}
