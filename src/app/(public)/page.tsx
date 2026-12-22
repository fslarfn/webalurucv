import { ServiceOverview } from '@/components/home/ServiceOverview'
import type { Metadata } from 'next'
import { HeroSection } from '@/components/home/HeroSection'
import { BenefitStrip } from '@/components/home/BenefitStrip'
import { PromoBanner } from '@/components/home/PromoBanner'
import { DeliverySection } from '@/components/home/DeliverySection'
import { VideoShowcase } from '@/components/home/VideoShowcase'
import { Testimonials } from '@/components/home/Testimonials'
import { ModelExplorer } from '@/components/catalog/ModelExplorer'

export const metadata: Metadata = {
  alternates: { canonical: '/' },
}

// ISR: cache 5 menit agar TTFB cepat tanpa query Supabase per request
export const revalidate = 300

export default function BerandaPage() {
  return (
    <>
      <HeroSection />
      <BenefitStrip />
      <div className="max-w-6xl mx-auto px-5">
        <ModelExplorer />
      </div>
      <ServiceOverview />

      <PromoBanner />
      <DeliverySection />
      <VideoShowcase />
      <Testimonials />
    </>
  )
}
