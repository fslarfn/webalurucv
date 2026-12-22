import Image from 'next/image'
import Link from 'next/link'
import { createPublicClient } from '@/lib/supabase/public'
import styles from './OrderExamples.module.css'

export async function OrderExamples() {
  const supabase = createPublicClient()
  const { data } = await supabase.from('products')
    .select('slug, name, images')
    .eq('is_active', true)
    .order('sort_order')
    .limit(6)
  const products = (data ?? []).filter(p => p.images?.[0]).slice(0, 3)
  if (!products.length) return null
  return (
    <div className={styles.grid}>
      {products.map(p => (
        <Link href={`/produk/${p.slug}`} key={p.slug} className={styles.card}>
          <div className={styles.photo}>
            <Image src={p.images[0]} alt={p.name} fill sizes="(max-width: 640px) 90vw, 33vw" style={{ objectFit: 'cover' }} />
          </div>
          <span>{p.name}</span>
        </Link>
      ))}
    </div>
  )
}
