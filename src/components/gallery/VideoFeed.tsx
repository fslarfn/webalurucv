'use client'

import { useEffect, useRef, useState } from 'react'
import { tiktokVideoUrl, type TikTokVideo } from '@/lib/videos'

export function VideoFeed({ videos }: { videos: TikTokVideo[] }) {
  const cards = useRef<(HTMLElement | null)[]>([])
  const visibility = useRef(new Map<number, number>())
  const selected = useRef<number | null>(null)
  const [active, setActive] = useState<number | null>(null)
  const [paused, setPaused] = useState(false)
  const [auto, setAuto] = useState(true)

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updatePreference = () => setAuto(!preference.matches)
    updatePreference()
    preference.addEventListener('change', updatePreference)
    return () => preference.removeEventListener('change', updatePreference)
  }, [])

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const index = cards.current.indexOf(entry.target as HTMLElement)
        if (index >= 0) visibility.current.set(index, entry.intersectionRatio)
      }
      const visible = [...visibility.current.entries()].filter(([, ratio]) => ratio >= 0.55)
      if (selected.current !== null && visible.some(([i]) => i === selected.current)) return
      if (selected.current !== null) setPaused(false)
      selected.current = null
      visible.sort((a,b) => b[1] - a[1] || a[0] - b[0])
      setActive(auto && visible.length ? visible[0][0] : null)
    }, { threshold: [0, 0.25, 0.55, 0.75, 1] })
    cards.current.forEach(card => { if (card) observer.observe(card) })
    return () => observer.disconnect()
  }, [auto])

  function play(index: number) {
    selected.current = index
    setPaused(false)
    setActive(index)
  }

  return (
    <div className="flex flex-wrap gap-6 justify-center lg:justify-between">
      {videos.map((video, index) => (
        <figure key={video.id} ref={el => { cards.current[index] = el }} className="w-[260px] sm:w-[280px] max-w-full shrink-0">
          <div className="relative aspect-[9/16] rounded-xl overflow-hidden bg-[#163c37]">
            {active === index && !paused ? (
              <iframe
                src={`https://www.tiktok.com/player/v1/${video.id}?autoplay=1&muted=1&loop=1&description=0&music_info=0&rel=0`}
                title={video.label}
                allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
                allowFullScreen
                className="absolute inset-0 w-full h-full border-0"
              />
            ) : (
              <button type="button" onClick={() => play(index)} aria-label={`Putar video ${video.label}`}
                className="absolute inset-0 w-full h-full flex flex-col items-center justify-center gap-5 text-white bg-gradient-to-b from-[#22665d] to-[#163c37]">
                <svg viewBox="0 0 120 120" className="w-24 h-24 opacity-40" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M24 105V56a36 36 0 0 1 72 0v49z M32 97V56a28 28 0 0 1 56 0v41z M60 28v69 M32 61h56" />
                </svg>
                <span className="flex items-center justify-center w-14 h-14 rounded-full bg-white text-[#176e68]">
                  <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
                </span>
                <span className="text-xs font-semibold tracking-wide">Dokumentasi Alucurv</span>
              </button>
            )}
          </div>
          <figcaption className="mt-2">
            <p className="text-sm font-medium leading-snug">{video.label}</p>
            <div className="flex gap-3 items-center text-xs mt-1">
              {active === index && !paused && <button type="button" className="text-tosca-dark underline" onClick={() => { setPaused(true); selected.current = index }}>Jeda video</button>}
              <a href={tiktokVideoUrl(video.id)} target="_blank" rel="noopener noreferrer" className="text-gray-600 hover:underline">Tonton di TikTok ›</a>
            </div>
          </figcaption>
        </figure>
      ))}
    </div>
  )
}
