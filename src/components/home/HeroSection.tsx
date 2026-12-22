import Link from 'next/link'
import { createPublicClient } from '@/lib/supabase/public'
import { buildSimpleUrl } from '@/lib/whatsapp'
import { HeroCarousel } from './HeroCarousel'
import type { HeroSlide } from '@/types'
import styles from './HeroSection.module.css'

type SlidePreview = Pick<HeroSlide, 'id' | 'image_url' | 'judul' | 'link_tujuan'>

async function fetchSlides(): Promise<SlidePreview[]> {
  try {
    const supabase = createPublicClient()
    const { data, error } = await supabase.from('hero_slides')
      .select('id, image_url, judul, link_tujuan')
      .eq('is_active', true).order('urutan', { ascending: true })
    return error ? [] : data ?? []
  } catch {
    return []
  }
}

export async function HeroSection() {
  const slides = await fetchSlides()
  const surveyUrl = buildSimpleUrl('Halo Alucurv, saya ingin konsultasi survei dan pemasangan aluminium untuk proyek saya.')
  return (
    <section className={styles.hero}>
      <div className={styles.inner}>
        <div className={styles.copy}>
          <p className={styles.brand}>Alucurv · Layanan aluminium custom</p>
          <h1>Kusen, pintu, dan jendela aluminium untuk rumah &amp; proyek</h1>
          <p className={styles.description}>
            Dari pengukuran di lokasi hingga pemasangan, tim Alucurv membantu mewujudkan kebutuhan aluminium custom Anda di Jabodetabek.
          </p>
          <div className={styles.actions}>
            <a href={surveyUrl} target="_blank" rel="noopener noreferrer" className={styles.primary}>Jadwalkan survei</a>
            <Link href="/katalog" className={styles.secondary}>Lihat katalog</Link>
          </div>
        </div>
        <div className={styles.visual}>
          <div className={styles.frame}>
            {slides.length ? <HeroCarousel slides={slides} /> : (
              <div className={styles.fallback}>
                <svg viewBox="0 0 240 160" role="img" aria-label="Ilustrasi kusen lengkung aluminium">
                  <path d="M65 142V72a55 55 0 0 1 110 0v70z" fill="#b5e2da" stroke="#285a52" strokeWidth="7" />
                  <path d="M120 19v123 M66 78h108" fill="none" stroke="#285a52" strokeWidth="4" />
                </svg>
              </div>
            )}
          </div>
          <div className={styles.caption}><span>Alucurv</span><span>Jendela &amp; kusen custom</span></div>
        </div>
      </div>
      <div className={styles.services}>
        <div className={styles.serviceInner}>
          <span><b>01</b> Survei &amp; ukur</span>
          <span><b>02</b> Produksi custom</span>
          <span><b>03</b> Pasang di lokasi</span>
          <Link href="/cara-pemesanan">Alur layanan <span aria-hidden="true">↗</span></Link>
        </div>
      </div>
    </section>
  )
}
