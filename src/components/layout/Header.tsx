'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'

const links = [
  ['/katalog', 'Katalog Produk'],
  ['/cara-pemesanan', 'Ukur & Pasang'],
  ['/galeri', 'Galeri Proyek'],
  ['/tentang-kami', 'Tentang Kami'],
  ['/kontak', 'Kontak'],
]

export function Header() {
  const pathname = usePathname()
  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-200">
      <nav aria-label="Navigasi utama" className="max-w-6xl mx-auto px-5 h-16 md:h-20 flex items-center justify-between gap-3">
        <Link href="/" className="shrink-0">
          <Image src="/logo.jpeg" alt="Alucurv" width={140} height={42} style={{ width:'auto', height:'40px' }} priority />
        </Link>
        <div className="hidden lg:flex items-center gap-5 text-sm font-semibold">
          {links.map(([href, label]) => (
            <Link key={href} href={href} aria-current={pathname === href || pathname.startsWith(href + '/') ? 'page' : undefined}
              className={pathname === href || pathname.startsWith(href + '/') ? 'text-tosca-dark' : 'text-ink hover:text-tosca-dark'}>{label}</Link>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <Link href="/penawaran" className="bg-tosca-dark text-white text-sm font-semibold px-3 sm:px-5 py-2.5 rounded-full">Minta Penawaran</Link>
          <details className="lg:hidden relative">
            <summary className="cursor-pointer list-none border border-gray-200 rounded-lg px-3 py-2 text-sm font-semibold">Menu</summary>
            <div className="absolute right-0 top-full mt-2 w-48 bg-white border border-gray-200 rounded-xl shadow-lg p-2">
              {links.map(([href, label]) => <Link key={href} href={href} onClick={e => e.currentTarget.closest('details')?.removeAttribute('open')} className="block px-3 py-2 text-sm text-ink hover:bg-tosca-light rounded-lg">{label}</Link>)}
            </div>
          </details>
        </div>
      </nav>
    </header>
  )
}
